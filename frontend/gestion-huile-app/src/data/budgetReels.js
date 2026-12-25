// src/data/budgetReels.js
// Charge le budget 2026 (CSV : 48 postes × 12 mois en USD) et les objectifs 2025/2026.

function serialToIso(serial) {
    const s = num(serial);
    if (!s || s < 45000) return null;
    const ref = Date.UTC(2025, 0, 1);
    return new Date(ref + (s - 45658) * 86400000).toISOString().slice(0, 10);
}

async function fetchCSV(name) {
    const res = await fetch('/data/' + name, { cache: 'no-store' });
    if (!res.ok) throw new Error(`Erreur chargement ${name}: ${res.status}`);
    return res.text();
}

function parseCSV(text) {
    const rows = []; let cur = [], field = '', inQuotes = false;
    for (let i = 0; i < text.length; i++) {
        const c = text[i];
        if (inQuotes) {
            if (c === '"') { if (text[i + 1] === '"') { field += '"'; i++; } else inQuotes = false; }
            else field += c;
        } else {
            if (c === '"') inQuotes = true;
            else if (c === ',') { cur.push(field); field = ''; }
            else if (c === '\n') { cur.push(field); rows.push(cur); cur = []; field = ''; }
            else if (c === '\r') { /* skip */ }
            else field += c;
        }
    }
    if (field !== '' || cur.length) { cur.push(field); rows.push(cur); }
    return rows;
}

function num(v) {
    if (v === null || v === undefined) return 0;
    const s = String(v).trim().replace(/\s/g, '').replace(',', '.');
    if (!s) return 0;
    const n = parseFloat(s);
    return isNaN(n) ? 0 : n;
}

function normName(s) {
    return String(s || '').trim().normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
        .replace(/[^a-z0-9]/g, '');
}

export async function loadBudget(db) {
    console.log('📥 loadBudget');

    // Calcul des taux mensuels pour 2025 et 2026
    const tauxMensuel = {};
    const allTauxMens = await db.taux_change_mensuel.toArray();
    for (const t of allTauxMens) {
        tauxMensuel[`${t.annee}-${String(t.mois).padStart(2, '0')}`] = t.taux;
    }
    const getTauxMois = async (annee, mois) => {
        const key = `${annee}-${String(mois).padStart(2, '0')}`;
        if (tauxMensuel[key]) return tauxMensuel[key];
        const dailyTaux = await db.taux_change.where('date').startsWith(key).toArray();
        if (dailyTaux.length > 0) {
            const avg = dailyTaux.reduce((a, b) => a + b.taux, 0) / dailyTaux.length;
            return Math.round(avg * 100) / 100;
        }
        return 2500;
    };

    const tauxParMois = {};
    for (const year of [2025, 2026]) {
        tauxParMois[year] = [];
        for (let m = 1; m <= 12; m++) {
            tauxParMois[year].push(await getTauxMois(year, m));
        }
    }

    // Persister les taux mensuels manquants
    for (const year of [2025, 2026]) {
        for (let m = 1; m <= 12; m++) {
            const existe = await db.taux_change_mensuel.where({ annee: year, mois: m }).first();
            if (!existe && tauxParMois[year][m - 1] > 0) {
                await db.taux_change_mensuel.add({
                    id: `tauxm-${year}-${String(m).padStart(2, '0')}`,
                    annee: year,
                    mois: m,
                    taux: tauxParMois[year][m - 1]
                });
            }
        }
    }

    const postes = await db.postes_budgetaires.toArray();
    const postesByYearName = new Map();
    for (const p of postes) {
        if (p.annee) {
            postesByYearName.set(`${p.annee}|${normName(p.nom)}`, p);
        }
    }

    // ---- 2026 ----
    {
        const csv = await fetchCSV('budget-2026.csv');
        const rows = parseCSV(csv);
        if (rows.length > 1) {
            const donnees = {};
            const unmatched = [];
            for (let i = 1; i < rows.length; i++) {
                const row = rows[i];
                if (!row || !row[0]) continue;
                const nom = row[0];
                const poste = postesByYearName.get(`2026|${normName(nom)}`);
                if (!poste) { unmatched.push(nom); continue; }
                const montantsCDF = [];
                for (let k = 0; k < 12; k++) {
                    const usd = num(row[k + 2]);
                    montantsCDF.push(usd * tauxParMois[2026][k]);
                }
                donnees[poste.id] = montantsCDF;
            }
            console.log(`  → 2026: ${Object.keys(donnees).length} postes mappés, ${unmatched.length} non mappés`);
            if (unmatched.length) console.log('  → non mappés 2026 :', unmatched);
            await db.budget_versions.add({
                id: 'budget-2026-v1',
                annee: 2026,
                version: 1,
                estBase: true,
                nom: 'Budget 2026 (validé 10/2025)',
                date_creation: '2026-01-01T00:00:00.000Z',
                donnees
            });
        }
    }

    // ---- 2025 (3 versions) ----
    {
        const csv = await fetchCSV('budget-2025.csv');
        const rows = parseCSV(csv);
        if (rows.length > 1) {
            const versions = [
                { version: 1, nom: 'Budget 2025 – 10/24', totalCol: 1, monthlyStart: null },
                { version: 2, nom: 'Budget 2025 04/25', totalCol: 2, monthlyStart: null },
                { version: 3, nom: 'Budget 2025 – 08/25', totalCol: 3, monthlyStart: 4 },
            ];
            const donneesByVersion = versions.map(() => ({}));
            const unmatched = [];
            for (let i = 1; i < rows.length; i++) {
                const row = rows[i];
                if (!row || !row[0]) continue;
                const nom = row[0];
                const poste = postesByYearName.get(`2025|${normName(nom)}`);
                if (!poste) { unmatched.push(nom); continue; }
                for (let vIdx = 0; vIdx < versions.length; vIdx++) {
                    const v = versions[vIdx];
                    let montantsCDF = Array(12).fill(0);
                    if (v.monthlyStart !== null) {
                        for (let k = 0; k < 12; k++) {
                            const usd = num(row[v.monthlyStart + k]);
                            montantsCDF[k] = usd * tauxParMois[2025][k];
                        }
                    } else {
                        const totalUSD = num(row[v.totalCol]);
                        const perMonthUSD = totalUSD / 12;
                        for (let k = 0; k < 12; k++) {
                            montantsCDF[k] = perMonthUSD * tauxParMois[2025][k];
                        }
                    }
                    donneesByVersion[vIdx][poste.id] = montantsCDF;
                }
            }
            console.log(`  → 2025: ${Object.keys(donneesByVersion[0]).length} postes mappés, ${unmatched.length} non mappés`);
            if (unmatched.length) console.log('  → non mappés 2025 :', unmatched);
            for (let vIdx = 0; vIdx < versions.length; vIdx++) {
                const v = versions[vIdx];
                await db.budget_versions.add({
                    id: `budget-2025-v${v.version}`,
                    annee: 2025,
                    version: v.version,
                    estBase: v.version === 3,
                    nom: v.nom,
                    date_creation: '2025-01-01T00:00:00.000Z',
                    donnees: donneesByVersion[vIdx]
                });
            }
        }
    }

    console.log('✅ loadBudget terminé');
}

// ─────────────────────────────────────────────────────────────────────────────
// OBJECTIFS 2025 + 2026 (production + ventes)
// ─────────────────────────────────────────────────────────────────────────────

export async function loadObjectifs(db) {
    console.log('📥 loadObjectifs');

    // Taux mensuels : lus depuis taux_change_mensuel (saisis dans Budget → Saisie budget).
    // Fallback : moyenne des taux quotidiens du mois (taux_change).
    const tauxMensuel = {};
    const allTauxMens = await db.taux_change_mensuel.toArray();
    for (const t of allTauxMens) {
        tauxMensuel[`${t.annee}-${String(t.mois).padStart(2, '0')}`] = t.taux;
    }
    const getTauxMois = async (annee, mois) => {
        const key = `${annee}-${String(mois).padStart(2, '0')}`;
        if (tauxMensuel[key]) return tauxMensuel[key];
        const dailyTaux = await db.taux_change.where('date').startsWith(key).toArray();
        if (dailyTaux.length > 0) {
            const avg = dailyTaux.reduce((a, b) => a + b.taux, 0) / dailyTaux.length;
            return Math.round(avg * 100) / 100;
        }
        return 2500;
    };

    const objectifs = {};

    // ── 1. Production 2026 (filtrer annee === 2026) ───────────────────────────
    {
        const csv = await fetchCSV('objectifs-production-2026.csv');
        const rows = parseCSV(csv);
        let parsed = 0;
        for (let i = 1; i < rows.length; i++) {
            const r = rows[i];
            if (!r || !r[0]) continue;
            const m = String(r[0]).trim().match(/^(\d{1,2})\/(\d{1,2})\/(\d{2,4})$/);
            if (!m) continue;
            const mois = parseInt(m[2], 10);
            let annee = parseInt(m[3], 10);
            if (annee < 100) annee += 2000;
            if (annee !== 2026) continue;   // ← n'importe que 2026

            if (!objectifs[annee]) objectifs[annee] = {};
            const initDom = (d) => { if (!objectifs[annee][d]) objectifs[annee][d] = Array(12).fill(0); };
            initDom('Huile'); initDom('TauxFruits'); initDom('TauxExtraction');

            objectifs[annee]['Huile'][mois - 1] = num(r[1]);
            objectifs[annee]['TauxFruits'][mois - 1] = num(r[6]);
            objectifs[annee]['TauxExtraction'][mois - 1] = num(r[5]);
            parsed++;
        }
        console.log(`  → production 2026 : ${parsed} mois parsés`);
    }

    // ── 2. Ventes 2026 (filtrer annee === 2026) ───────────────────────────────
    {
        const csv = await fetchCSV('objectifs-vente-2026.csv');
        const rows = parseCSV(csv);
        let parsed = 0, skippedCA = 0;
        for (let i = 1; i < rows.length; i++) {
            const r = rows[i];
            if (!r || !r[0]) continue;
            const serial = parseInt(r[0], 10);
            if (isNaN(serial) || serial < 45000) continue;
            const iso = serialToIso(serial);
            if (!iso) continue;
            const [anneeStr, moisStr] = iso.split('-');
            const annee = Number(anneeStr);
            const mois = Number(moisStr);
            if (annee !== 2026) continue;   // ← n'importe que 2026

            if (!objectifs[annee]) objectifs[annee] = {};
            const initDom = (d) => { if (!objectifs[annee][d]) objectifs[annee][d] = Array(12).fill(0); };
            initDom('VolumeVentes'); initDom('PrixMoyenVente');

            const volume = num(r[1]);
            const ca = num(r[2]);

            objectifs[annee]['VolumeVentes'][mois - 1] = volume;

            if (ca > 0 && volume > 0) {
                const prixUsd = ca / volume;
                const taux = await getTauxMois(annee, mois);
                objectifs[annee]['PrixMoyenVente'][mois - 1] = prixUsd * taux;
            } else {
                skippedCA++;
            }
            parsed++;
        }
        console.log(`  → ventes 2026 : ${parsed} mois parsés (${skippedCA} sans CA → PrixMoyenVente=0)`);
    }

    // ── 3. Objectifs 2025 (fichier hybride) ───────────────────────────────────
    {
        try {
            const csv = await fetchCSV('objectifs-2025.csv');
            const rows = parseCSV(csv);
            let parsed = 0;
            for (let i = 1; i < rows.length; i++) {
                const r = rows[i];
                if (!r || !r[0]) continue;
                const serial = parseInt(r[0], 10);
                if (isNaN(serial) || serial < 45000) continue;
                const iso = serialToIso(serial);
                if (!iso) continue;
                const [anneeStr, moisStr] = iso.split('-');
                const annee = Number(anneeStr);
                const mois = Number(moisStr);
                if (annee !== 2025) continue;

                if (!objectifs[annee]) objectifs[annee] = {};
                const initDom = (d) => { if (!objectifs[annee][d]) objectifs[annee][d] = Array(12).fill(0); };
                initDom('VolumeVentes'); initDom('PrixMoyenVente'); initDom('Huile'); initDom('TauxFruits'); initDom('TauxExtraction');

                // Colonnes : 0=Mois, 1=VolumeVentes (L), 2=CA (USD), 3=TauxFruits (fraction), 4=TauxExtraction régime (ignoré), 5=TauxExtraction fruit (fraction), 6=Volume produit (L)
                const volume = num(r[1]);
                const ca = num(r[2]);
                const tauxFruits = num(r[3]) * 100;
                const tauxExtraction = num(r[5]) * 100;
                const huile = num(r[6]);

                objectifs[annee]['VolumeVentes'][mois - 1] = volume;
                objectifs[annee]['TauxFruits'][mois - 1] = tauxFruits;
                objectifs[annee]['TauxExtraction'][mois - 1] = tauxExtraction;
                objectifs[annee]['Huile'][mois - 1] = huile;

                if (ca > 0 && volume > 0) {
                    const prixUsd = ca / volume;
                    const taux = await getTauxMois(annee, mois);
                    objectifs[annee]['PrixMoyenVente'][mois - 1] = prixUsd * taux;
                } else {
                    objectifs[annee]['PrixMoyenVente'][mois - 1] = 0;
                }
                parsed++;
            }
            console.log(`  → objectifs 2025 : ${parsed} mois parsés`);
        } catch (e) {
            console.warn('  → objectifs-2025.csv introuvable ou erreur', e);
        }
    }

    // ── 4. Insertion en base ──────────────────────────────────────────────────
    await db.objectifs_mensuels.clear();

    let count = 0;
    for (const annee of Object.keys(objectifs).sort()) {
        for (const domaine of Object.keys(objectifs[annee])) {
            await db.objectifs_mensuels.add({
                id: `obj-${annee}-${domaine}`,
                annee: Number(annee),
                domaine,
                vendeur_id: null,
                donnees: objectifs[annee][domaine]
            });
            count++;
        }
    }

    console.log(`  → ${count} entrées objectifs_mensuels (années : ${Object.keys(objectifs).sort().join(', ')})`);
    console.log('✅ loadObjectifs terminé');
}
