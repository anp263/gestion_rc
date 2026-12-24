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
    const csv = await fetchCSV('budget-2026.csv');
    const rows = parseCSV(csv);
    if (rows.length < 2) { console.warn('  → CSV vide'); return; }

    const anneeBudget = 2026;

    // ── 1. Taux mensuels : taux_change_mensuel → fallback moyenne quotidienne → 2500
    const tauxMensuel = Array(12).fill(0);
    const tauxMensData = await db.taux_change_mensuel.where('annee').equals(anneeBudget).toArray();
    for (let t of tauxMensData) tauxMensuel[t.mois - 1] = t.taux;

    let dejaEnBase = 0, calcules = 0, fallback = 0;
    for (let m = 0; m < 12; m++) {
        if (tauxMensuel[m] && tauxMensuel[m] > 0) { dejaEnBase++; continue; }
        const key = `${anneeBudget}-${String(m + 1).padStart(2, '0')}`;
        const dailyTaux = await db.taux_change.where('date').startsWith(key).toArray();
        if (dailyTaux.length > 0) {
            const avg = dailyTaux.reduce((a, b) => a + b.taux, 0) / dailyTaux.length;
            tauxMensuel[m] = Math.round(avg * 100) / 100;
            calcules++;
        } else {
            tauxMensuel[m] = 2500;
            fallback++;
        }
    }
    console.log(`  → taux mensuels : ${dejaEnBase} déjà en base, ${calcules} calculés (moyenne quotidienne), ${fallback} fallback 2500`);
    console.log(`  → valeurs utilisées (CDF/USD) : ${tauxMensuel.map(t => Math.round(t)).join(', ')}`);

    // ── 2. Persister les taux manquants (pour cohérence SaisieBudget + Objectifs)
    for (let m = 0; m < 12; m++) {
        const existe = await db.taux_change_mensuel.where({ annee: anneeBudget, mois: m + 1 }).first();
        if (!existe && tauxMensuel[m] > 0) {
            await db.taux_change_mensuel.add({
                id: `tauxm-${anneeBudget}-${String(m + 1).padStart(2, '0')}`,
                annee: anneeBudget,
                mois: m + 1,
                taux: tauxMensuel[m]
            });
        }
    }

    // ── 3. Conversion USD → CDF des valeurs du CSV
    const postes = await db.postes_budgetaires.toArray();
    const postesByName = new Map(postes.map(p => [normName(p.nom), p]));

    const donnees = {};
    const unmatched = [];

    for (let i = 1; i < rows.length; i++) {
        const row = rows[i];
        if (!row || !row[0]) continue;
        const nom = row[0];
        // ⚠️ Les montants du CSV sont en USD → on stocke en CDF (× taux mensuel)
        const montantsCDF = [];
        for (let k = 0; k < 12; k++) {
            const usd = num(row[k + 2]);
            montantsCDF.push(usd * tauxMensuel[k]);
        }

        const poste = postesByName.get(normName(nom));
        if (!poste) {
            unmatched.push(nom);
            continue;
        }
        donnees[poste.id] = montantsCDF;
    }

    console.log(`  → ${Object.keys(donnees).length} postes mappés, ${unmatched.length} non mappés`);
    if (unmatched.length) console.log('  → non mappés :', unmatched);

    await db.budget_versions.add({
        id: 'budget-2026-v1',
        annee: anneeBudget,
        version: 1,
        estBase: true,
        nom: 'Budget 2026 (validé 10/2025)',
        date_creation: '2026-01-01T00:00:00.000Z',
        donnees
    });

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

    const objectifs = {};   // objectifs[annee][domaine] = [12 values]

    // ── 1. Production ───────────────────────────────────────────────────────
    // On importe UNIQUEMENT : Volume (Huile L), TauxFruits (%), TauxExtraction (%)
    // Colonnes CSV : [0]=Mois, [1]=Objectif de production (l), [2]=% acidité,
    //                [3]=taux extraction global, [4]=récolte (t),
    //                [5]=taux extraction huilerie, [6]=taux fruit sur régime
    // Le reste (acidité, taux global, récolte) est IGNORÉ.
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

            if (!objectifs[annee]) objectifs[annee] = {};
            const initDom = (d) => { if (!objectifs[annee][d]) objectifs[annee][d] = Array(12).fill(0); };
            initDom('Huile'); initDom('TauxFruits'); initDom('TauxExtraction');

            objectifs[annee]['Huile'][mois - 1] = num(r[1]);   // L (Volume produit)
            objectifs[annee]['TauxFruits'][mois - 1] = num(r[6]);   // %
            objectifs[annee]['TauxExtraction'][mois - 1] = num(r[5]);   // %
            parsed++;
        }
        console.log(`  → production : ${parsed} mois parsés`);
    }

    // ── 2. Ventes ───────────────────────────────────────────────────────────
    // VolumeVentes (L) + PrixMoyenVente (CDF/L) = CA / Volume × taux_mois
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

            if (!objectifs[annee]) objectifs[annee] = {};
            const initDom = (d) => { if (!objectifs[annee][d]) objectifs[annee][d] = Array(12).fill(0); };
            initDom('VolumeVentes'); initDom('PrixMoyenVente');

            const volume = num(r[1]);
            const ca = num(r[2]);   // USD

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
        console.log(`  → ventes : ${parsed} mois parsés (${skippedCA} sans CA → PrixMoyenVente=0)`);
    }

    // ── 3. Insertion en base ────────────────────────────────────────────────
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

