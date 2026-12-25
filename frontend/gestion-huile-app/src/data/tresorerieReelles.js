// src/data/tresorerieReelles.js
// Charge banque, changes, entrées caisse et sorties caisse 2026.

async function fetchCSV(name) {
    const res = await fetch('/data/' + name, { cache: 'no-store' });
    if (!res.ok) throw new Error(`Erreur chargement ${name}: ${res.status}`);
    return res.text();
}

function normName(s) {
    return String(s || '').trim().normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
}
function num(v) {
    if (v === null || v === undefined) return 0;
    const s = String(v).trim().replace(/\s/g, '').replace(',', '.');
    if (!s) return 0;
    const n = parseFloat(s);
    return isNaN(n) ? 0 : n;
}
function serialToIso(serial) {
    const s = num(serial);
    if (!s || s < 1) return null;
    const ref = Date.UTC(2025, 0, 1);
    return new Date(ref + (s - 45658) * 86400000).toISOString().slice(0, 10);
}
function lundiDe(iso) {
    const d = new Date(iso + 'T00:00:00Z');
    const dow = d.getUTCDay();
    const diff = dow === 0 ? -6 : 1 - dow;
    d.setUTCDate(d.getUTCDate() + diff);
    return d.toISOString().slice(0, 10);
}
function dimancheDe(isoLundi) {
    const d = new Date(isoLundi + 'T00:00:00Z');
    d.setUTCDate(d.getUTCDate() + 6);
    return d.toISOString().slice(0, 10);
}
function normDevise(d) {
    const s = String(d || '').trim();
    if (s === 'US$' || s === 'USD') return 'USD';
    if (s === 'FC' || s === 'CDF') return 'CDF';
    return s;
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

// Mapping postes CSV → postes système
const SYSTEM_MAP = {
    'retrait liquide': 'Retrait en liquide',
    'retrait en liquide': 'Retrait en liquide',
    'depot liquide': 'Dépôt en liquide',
    'depot en liquide': 'Dépôt en liquide',
    'transfert entre caisse': 'Transfert entre caisses',
    'transfert entre caisses': 'Transfert entre caisses',
    'change': 'Change',
    'retrait rawbank': 'Retrait en liquide',
    'retrait banque': 'Retrait en liquide',
    'retrait bancaire': 'Retrait en liquide',
    'retrait cash': 'Retrait en liquide',
    'depot rawbank': 'Dépôt en liquide',
    'depot banque': 'Dépôt en liquide',
    'depot bancaire': 'Dépôt en liquide',
    'depot cash': 'Dépôt en liquide',
    'transfert rawbank': 'Transfert entre caisses',
    'transfert banque': 'Transfert entre caisses',
    'transfert bancaire': 'Transfert entre caisses',
};

// Détecte caisse + sous-caisse depuis Compte + Désignation + Devise
function detectCaisse(compte, designation, devise) {
    const c = normName(compte);
    const d = normName(designation);
    if (c.includes('alphaseed')) return { type: 'as' };

    const caisseId = c.includes('kapangu') ? 'caisse-kapangu' : 'caisse-kinshasa';
    const isMpesa = d.includes('mpesa') || d.includes('m-pesa') || d.includes('m pesa');
    const dev = normDevise(devise);

    let sousCaisseId;
    if (caisseId === 'caisse-kinshasa') {
        if (isMpesa) sousCaisseId = dev === 'USD' ? 'sc-kinshasa-mpesa-usd' : 'sc-kinshasa-mpesa-fc';
        else sousCaisseId = dev === 'USD' ? 'sc-kinshasa-usd' : 'sc-kinshasa-fc';
    } else {
        sousCaisseId = dev === 'USD' ? 'sc-kapangu-usd' : 'sc-kapangu-fc';
    }
    return { caisseId, sousCaisseId, isMpesa };
}

// Cache postes par nom (rempli au 1er appel)
let _posteByName = null;
async function getPosteLookup(db) {
    if (_posteByName) return _posteByName;
    const all = await db.postes_budgetaires.toArray();
    const map = {};
    for (const p of all) map[normName(p.nom)] = p;
    _posteByName = map;
    return map;
}
function resetPosteCache() { _posteByName = null; }

// ─────────────────────────────────────────────────────────────────────
// BANQUE
// ─────────────────────────────────────────────────────────────────────
export async function loadBanque(db) {
    console.log('📥 loadBanque');
    const lookup = await getPosteLookup(db);

    const fichiers = [
        { nom: 'operation-banque-2025.csv', importId: 'import-banque-2025-01' },
        { nom: 'operation-banque-2026.csv', importId: 'import-banque-2026-01' },
    ];

    let soldeInitial = 25081.06;
    const fichiersRows = [];

    // 1. Lire tous les fichiers et extraire le solde initial du premier
    for (const f of fichiers) {
        try {
            const csv = await fetchCSV(f.nom);
            const r = parseCSV(csv);
            fichiersRows.push({ ...f, rows: r });

            if (f.nom.includes('2025') && r.length > 1) {
                const first = r[1];
                if (first && first.length >= 5) {
                    const designation = (first[1] || '').trim();
                    const posteName = (first[2] || '').trim();
                    if (normName(designation) === 'solde 2024' || normName(posteName) === 'solde 2024') {
                        const credit = num(first[3]);
                        if (credit > 0) soldeInitial = credit;
                    }
                }
            }
        } catch (e) {
            console.warn(`  → ${f.nom} introuvable, ignoré`);
        }
    }

    // 2. Créer le compte bancaire unique
    const compte = {
        id: 'banque-rawbank-usd',
        nom: 'Rawbank USD',
        titulaire: 'Huilerie du Congo',
        numero: 'N/A',
        devise: 'US$',
        solde_initial: soldeInitial,
    };
    await db.comptes_bancaires.add(compte);

    // 3. Créer les imports + mouvements
    const mouvements = [];
    let idx = 0;
    let skippedSolde = 0;

    for (const f of fichiersRows) {
        await db.imports_bancaires.add({
            id: f.importId,
            compte_id: compte.id,
            semaine_id: null,
            date_import: new Date().toISOString(),
            statut: 'valide',
            nom_fichier: f.nom,
        });

        for (let i = 1; i < f.rows.length; i++) {
            const r = f.rows[i];
            if (!r || r.length < 5) continue;
            const dateIso = serialToIso(r[0]);
            if (!dateIso) continue;

            const designation = (r[1] || '').trim();
            const posteName = (r[2] || '').trim();
            const credit = num(r[3]);
            const debit = num(r[4]);

            const np = normName(posteName);
            if (np === 'solde 2025' || np === 'solde 2024' ||
                normName(designation) === 'solde 2025' || normName(designation) === 'solde 2024') {
                skippedSolde++;
                continue;
            }
            const isEntree = credit > 0;
            const montant = isEntree ? credit : debit;
            if (montant === 0) continue;

            const posteObj = SYSTEM_MAP[np] ? lookup[normName(SYSTEM_MAP[np])] : lookup[np];
            const canonicalName = SYSTEM_MAP[np] || (posteObj ? posteObj.nom : null);
            const estTransfertInterne = canonicalName === 'Retrait en liquide' || canonicalName === 'Dépôt en liquide';

            mouvements.push({
                id: `mvtbq-${idx++}`,
                import_id: f.importId,
                compte_id: compte.id,
                date_operation: dateIso,
                libelle: designation,
                montant,
                devise: 'US$',
                montant_cdf: null,
                montant_usd: montant,
                type: isEntree ? 'entree' : 'sortie',
                poste_id: posteObj ? posteObj.id : null,
                estTransfertInterne,
                statut: 'valide',
                verification: null,
                caisse_id: null,
                correctionComptable: null,
            });
        }
    }

    await db.mouvements_bancaires.bulkAdd(mouvements);
    console.log(`  → 1 compte bancaire, ${mouvements.length} mouvements (${skippedSolde} solde skip)`);
    console.log('✅ loadBanque terminé');
}

// ─────────────────────────────────────────────────────────────────────
// CHANGE
// ─────────────────────────────────────────────────────────────────────
export async function loadChanges(db) {
    console.log('📥 loadChanges');
    const csv = await fetchCSV('operation-change-2026.csv');
    const rows = parseCSV(csv);

    // Charger les taux pour les montants miroirs (montant_cdf / montant_usd)
    const tauxRows = await db.taux_change.toArray();
    const tauxByDate = {};
    for (const t of tauxRows) tauxByDate[t.date] = t.taux;
    const sortedDates = Object.keys(tauxByDate).sort();
    const getTaux = (iso) => {
        if (tauxByDate[iso]) return tauxByDate[iso];
        for (let i = sortedDates.length - 1; i >= 0; i--) if (sortedDates[i] <= iso) return tauxByDate[sortedDates[i]];
        return 2500;
    };

    const ops = [];
    const mouvements = [];
    const semainesSet = new Set();
    let idx = 0;
    let mvIdx = 0;

    for (let i = 1; i < rows.length; i++) {
        const r = rows[i];
        if (!r || r.length < 5) continue;
        const dateIso = serialToIso(r[0]);
        if (!dateIso) continue;

        const montantUsd = num(r[1]);
        const taux = num(r[2]);
        const compte = (r[3] || '').trim();
        const montantFc = num(r[4]);
        if (montantUsd === 0) continue;

        const isKapangu = normName(compte).includes('kapangu');
        const caisseId = isKapangu ? 'caisse-kapangu' : 'caisse-kinshasa';
        const scSource = isKapangu ? 'sc-kapangu-usd' : 'sc-kinshasa-usd';
        const scDest = isKapangu ? 'sc-kapangu-fc' : 'sc-kinshasa-fc';

        ops.push({
            id: `change-${idx++}`,
            caisseId,
            sousCaisseSource: scSource,
            sousCaisseDestination: scDest,
            date: dateIso,
            montantSource: montantUsd,
            deviseSource: 'USD',
            montantDestination: montantFc,
            deviseDestination: 'CDF',
            taux,
            status: 'valide',
        });

        // Créer les 2 mouvements de caisse (sortie USD + entrée CDF liées par parentId)
        const lundi = lundiDe(dateIso);
        const semaineId = `sem-${caisseId}-${lundi}`;
        semainesSet.add(`${caisseId}|${lundi}`);
        const t = getTaux(dateIso);

        const sortieId = `mvtc-change-${mvIdx++}-out`;
        const entreeId = `mvtc-change-${mvIdx++}-in`;
        const justif = `Change ${montantUsd} USD → ${montantFc} CDF (taux ${taux})`;

        mouvements.push({
            id: sortieId,
            caisseId, sousCaisseId: scSource, semaineId, date: dateIso,
            type: 'sortie',
            montant: montantUsd, devise: 'USD',
            montant_cdf: montantUsd * t, montant_usd: montantUsd,
            posteBudgetaire: 'Change',
            status: 'validé',
            aJustifier: false, estCorrection: false, typeCorrection: null,
            remplaceParCorrection: null, annule: false,
            parentId: null, correctionParentId: null,
            factureId: null,
            justificatif: justif,
            commentaire: null,
            designation: 'Change USD → CDF',
            dateCreation: new Date().toISOString(),
            montant_converti_facture: null,
            correctionComptable: null,
        });
        mouvements.push({
            id: entreeId,
            caisseId, sousCaisseId: scDest, semaineId, date: dateIso,
            type: 'entree',
            montant: montantFc, devise: 'CDF',
            montant_cdf: montantFc, montant_usd: montantFc / t,
            posteBudgetaire: 'Change',
            status: 'validé',
            aJustifier: false, estCorrection: false, typeCorrection: null,
            remplaceParCorrection: null, annule: false,
            parentId: sortieId, correctionParentId: null,
            factureId: null,
            justificatif: justif,
            commentaire: null,
            designation: 'Change USD → CDF',
            dateCreation: new Date().toISOString(),
            montant_converti_facture: null,
            correctionComptable: null,
        });
    }

    await db.operationsChange.bulkAdd(ops);
    await db.mouvementsCaisse.bulkAdd(mouvements);
    await upsertSemainesCaisse(db, semainesSet);
    console.log(`  → ${ops.length} opérations de change (${mouvements.length} mouvements)`);
    console.log('✅ loadChanges terminé');
}

// ─────────────────────────────────────────────────────────────────────
// Helper : semaines_caisse (create/update)
// ─────────────────────────────────────────────────────────────────────
async function upsertSemainesCaisse(db, semainesSet) {
    const now = new Date();
    const nowLundi = lundiDe(now.toISOString().slice(0, 10));
    let created = 0, updated = 0;

    for (const key of semainesSet) {
        const [caisseId, lundi] = key.split('|');
        const semaineId = `sem-${caisseId}-${lundi}`;
        const dim = dimancheDe(lundi);
        const isPast = dim < nowLundi;

        const existing = await db.semaines_caisse.get(semaineId);
        if (existing) {
            if (existing.estCloturee !== isPast) {
                await db.semaines_caisse.update(semaineId, {
                    estCloturee: isPast,
                    dateCloture: isPast ? `${dim}T23:59:59.000Z` : null,
                });
                updated++;
            }
        } else {
            await db.semaines_caisse.add({
                id: semaineId,
                caisseId,
                dateDebut: lundi,
                dateFin: dim,
                soldeOuvertureUSD: 0,
                soldeOuvertureCDF: 0,
                soldeClotureUSD: null,
                soldeClotureCDF: null,
                estCloturee: isPast,
                dateCloture: isPast ? `${dim}T23:59:59.000Z` : null,
                commentaireCloture: null,
            });
            created++;
        }
    }
    if (created > 0 || updated > 0) console.log(`  → semaines_caisse : +${created} créées, ${updated} maj estCloturee`);
}

// ─────────────────────────────────────────────────────────────────────
// ENTRÉES CAISSE
// ─────────────────────────────────────────────────────────────────────
export async function loadEntreesCaisse(db) {
    console.log('📥 loadEntreesCaisse');

    const fichiers = ['entree-caisse-2025.csv', 'entree-caisse-2026.csv'];
    const allRows = [];
    for (const nom of fichiers) {
        try {
            const csv = await fetchCSV(nom);
            const r = parseCSV(csv);
            for (let i = 1; i < r.length; i++) allRows.push(r[i]);
        } catch (e) {
            console.warn(`  → ${nom} introuvable, ignoré`);
        }
    }
    const rows = allRows;
    const lookup = await getPosteLookup(db);

    const tauxRows = await db.taux_change.toArray();
    const tauxByDate = {};
    for (const t of tauxRows) tauxByDate[t.date] = t.taux;
    const sortedDates = Object.keys(tauxByDate).sort();
    const getTaux = (iso) => {
        if (tauxByDate[iso]) return tauxByDate[iso];
        for (let i = sortedDates.length - 1; i >= 0; i--) if (sortedDates[i] <= iso) return tauxByDate[sortedDates[i]];
        return 2500;
    };

    const mouvements = [];
    const semainesSet = new Set();
    let idx = 0, skippedAS = 0, skippedTransfertNonMpesa = 0;

    for (let i = 0; i < rows.length; i++) {
        const r = rows[i];
        if (!r || r.length < 7) continue;
        const dateIso = serialToIso(r[0]);
        if (!dateIso) continue;

        const designation = (r[1] || '').trim();
        const posteName = (r[2] || '').trim();
        const montant = num(r[3]);
        const commentaire = (r[4] || '').trim();
        const devise = normDevise((r[5] || 'FC').trim());
        const compte = (r[6] || '').trim();

        if (!designation && !posteName && !compte) continue;
        const np = normName(posteName);

        if (normName(compte).includes('alphaseed')) { skippedAS++; continue; }

        const isTransfert = np === 'transfert entre caisse';
        const isMpesaDesignation = normName(designation).includes('mpesa');
        if (isTransfert && !isMpesaDesignation) { skippedTransfertNonMpesa++; continue; }

        const { caisseId, sousCaisseId } = detectCaisse(compte, designation, devise);
        const lundi = lundiDe(dateIso);
        const semaineId = `sem-${caisseId}-${lundi}`;
        semainesSet.add(`${caisseId}|${lundi}`);

        // Résoudre le poste (nom)
        let posteObj;
        if (isTransfert) posteObj = lookup[normName('Transfert entre caisses')];
        else if (np === 'retrait liquide') posteObj = lookup[normName('Retrait en liquide')];
        else posteObj = lookup[np];
        const posteNom = posteObj ? posteObj.nom : null;

        const taux = getTaux(dateIso);
        const montant_cdf = devise === 'USD' ? montant * taux : montant;
        const montant_usd = devise === 'USD' ? montant : montant / taux;

        const estTransfertInterne = posteNom === 'Retrait en liquide' || posteNom === 'Dépôt en liquide';

        mouvements.push({
            id: `mvtc-ent-${idx++}`,
            estTransfertInterne,
            caisseId, sousCaisseId, semaineId, date: dateIso,
            type: 'entree',
            montant, devise, montant_cdf, montant_usd,
            posteBudgetaire: posteNom,
            status: 'validé',
            aJustifier: false, estCorrection: false, typeCorrection: null,
            remplaceParCorrection: null, annule: false,
            parentId: null, correctionParentId: null,
            factureId: null, justificatif: null,
            commentaire: commentaire || null,
            designation: designation || null,
            dateCreation: new Date().toISOString(),
            montant_converti_facture: null,
            correctionComptable: null,
        });

        if (isTransfert && isMpesaDesignation && caisseId === 'caisse-kinshasa') {
            const mpesaSousCaisse = devise === 'USD' ? 'sc-kinshasa-mpesa-usd' : 'sc-kinshasa-mpesa-fc';
            mouvements.push({
                id: `mvtc-ent-${idx++}-mpesa-counterpart`,
                caisseId, sousCaisseId: mpesaSousCaisse, semaineId, date: dateIso,
                type: 'sortie',
                montant, devise, montant_cdf, montant_usd,
                posteBudgetaire: posteNom,
                status: 'validé',
                aJustifier: false, estCorrection: false, typeCorrection: null,
                remplaceParCorrection: null, annule: false,
                parentId: null, correctionParentId: null,
                factureId: null, justificatif: null,
                commentaire: `Contrepartie Mpesa de "${designation}"`,
                designation,
                dateCreation: new Date().toISOString(),
                montant_converti_facture: null,
                correctionComptable: null,
            });
        }
    }

    if (mouvements.length > 0) await db.mouvementsCaisse.bulkAdd(mouvements);
    await upsertSemainesCaisse(db, semainesSet);

    console.log(`  → ${mouvements.length} mouvements entree`);
    console.log(`  → ${skippedAS} AS skip, ${skippedTransfertNonMpesa} transfert non-Mpesa → écriture manuelle (à faire)`);
    console.log('✅ loadEntreesCaisse terminé');
}

// ─────────────────────────────────────────────────────────────────────
// SORTIES CAISSE
// ─────────────────────────────────────────────────────────────────────
async function pairInternalTransfers() {
    console.log('📥 pairInternalTransfers');
    const normDev = (d) => {
        const s = String(d || '').trim().toUpperCase();
        if (s === 'FC' || s === 'CDF') return 'CDF';
        if (s === 'US$' || s === 'USD' || s === 'US') return 'USD';
        return s;
    };
    const parseDate = (d) => {
        if (!d) return null;
        const t = new Date(d).getTime();
        return isNaN(t) ? null : t;
    };
    const withinDays = (d1, d2, maxDays) => {
        if (!d1 || !d2) return false;
        return Math.abs(d1 - d2) <= maxDays * 86400000;
    };

    // 1. Mouvements bancaires internes non appariés, validés
    const bankMvts = await db.mouvements_bancaires
        .filter(m => m.estTransfertInterne === true && m.statut === 'valide' && !m.pairedCaisseMvtId)
        .toArray();

    // 2. Mouvements caisse internes non appariés, validés
    const caisseMvts = await db.mouvementsCaisse
        .filter(m =>
            m.estTransfertInterne === true &&
            (m.status === 'validé' || m.status === 'valide') &&
            !m.annule &&
            !m.remplaceParCorrection &&
            !m.pairedBanqueMvtId
        )
        .toArray();

    // Index par devise pour accélérer
    const caisseByDev = {};
    for (const c of caisseMvts) {
        const dev = normDev(c.devise);
        if (!caisseByDev[dev]) caisseByDev[dev] = [];
        caisseByDev[dev].push(c);
    }

    let paired = 0, ambiguous = 0, unpaired = 0;
    const nowIso = new Date().toISOString();

    for (const bank of bankMvts) {
        const dev = normDev(bank.devise);
        const bankTime = parseDate(bank.date_operation);
        // Bank 'entree'/'credit' => dépôt (caisse sortie)
        // Bank 'sortie'/'debit'   => retrait (caisse entree)
        const bankIsCredit = (bank.type === 'credit' || bank.type === 'entree');
        const expectedCaisseType = bankIsCredit ? 'sortie' : 'entree';

        const candidates = (caisseByDev[dev] || []).filter(c => {
            if (c.type !== expectedCaisseType) return false;
            if (c.pairedBanqueMvtId) return false;
            if (Math.abs((Number(c.montant) || 0) - (Number(bank.montant) || 0)) > 0.01) return false;
            const cTime = parseDate(c.date);
            if (!withinDays(bankTime, cTime, 3)) return false;
            return true;
        });

        if (candidates.length === 1) {
            const c = candidates[0];
            await db.mouvements_bancaires.update(bank.id, {
                pairedCaisseMvtId: c.id,
                pairedAt: nowIso,
            });
            await db.mouvementsCaisse.update(c.id, {
                pairedBanqueMvtId: bank.id,
                pairedAt: nowIso,
            });
            paired++;
        } else if (candidates.length === 0) {
            unpaired++;
        } else {
            ambiguous++;
        }
    }

    console.log(`  → banque interne : ${bankMvts.length} mvt(s) | ${paired} apparié(s), ${ambiguous} ambigu(s), ${unpaired} non apparié(s)`);
}

export async function loadSortiesCaisse(db) {
    console.log('📥 loadSortiesCaisse');

    const fichiers = ['sortie-caisse-2025.csv', 'sortie-caisse-2026.csv'];
    const allRows = [];
    for (const nom of fichiers) {
        try {
            const csv = await fetchCSV(nom);
            const r = parseCSV(csv);
            for (let i = 1; i < r.length; i++) allRows.push(r[i]);
        } catch (e) {
            console.warn(`  → ${nom} introuvable, ignoré`);
        }
    }
    const rows = allRows;
    const lookup = await getPosteLookup(db);

    const tauxRows = await db.taux_change.toArray();
    const tauxByDate = {};
    for (const t of tauxRows) tauxByDate[t.date] = t.taux;
    const sortedDates = Object.keys(tauxByDate).sort();
    const getTaux = (iso) => {
        if (tauxByDate[iso]) return tauxByDate[iso];
        for (let i = sortedDates.length - 1; i >= 0; i--) if (sortedDates[i] <= iso) return tauxByDate[sortedDates[i]];
        return 2500;
    };

    const mouvements = [];
    const semainesSet = new Set();
    let idx = 0, skippedAS = 0, skippedTransfertNonMpesa = 0, flippedNeg = 0;

    for (let i = 0; i < rows.length; i++) {
        const r = rows[i];
        if (!r || r.length < 8) continue;
        const dateIso = serialToIso(r[0]);
        if (!dateIso) continue;

        const designation = (r[1] || '').trim();
        const posteName = (r[2] || '').trim();
        const montant = num(r[3]);
        const justificatifs = (r[4] || '').trim();
        const commentaire = (r[5] || '').trim();
        const devise = normDevise((r[6] || 'FC').trim());
        const compte = (r[7] || '').trim();

        if (!designation && !posteName && !compte) continue;
        const np = normName(posteName);

        if (normName(compte).includes('alphaseed')) { skippedAS++; continue; }

        const isTransfert = np === 'transfert entre caisse';
        const isMpesaDesignation = normName(designation).includes('mpesa');
        if (isTransfert && !isMpesaDesignation) { skippedTransfertNonMpesa++; continue; }

        const { caisseId, sousCaisseId } = detectCaisse(compte, designation, devise);
        const lundi = lundiDe(dateIso);
        const semaineId = `sem-${caisseId}-${lundi}`;
        semainesSet.add(`${caisseId}|${lundi}`);

        let posteObj;
        if (isTransfert) posteObj = lookup[normName('Transfert entre caisses')];
        else posteObj = lookup[np];
        const posteNom = posteObj ? posteObj.nom : null;

        const taux = getTaux(dateIso);

        let type = 'sortie';
        let montantAbs = montant;
        if (montant < 0) { type = 'entree'; montantAbs = Math.abs(montant); flippedNeg++; }
        const cdfAbs = devise === 'USD' ? montantAbs * taux : montantAbs;
        const usdAbs = devise === 'USD' ? montantAbs : montantAbs / taux;

        const estTransfertInterne = posteNom === 'Retrait en liquide' || posteNom === 'Dépôt en liquide';

        mouvements.push({
            id: `mvtc-sort-${idx++}`,
            estTransfertInterne,
            caisseId, sousCaisseId, semaineId, date: dateIso,
            type,
            montant: montantAbs, devise,
            montant_cdf: cdfAbs, montant_usd: usdAbs,
            posteBudgetaire: posteNom,
            status: 'validé',
            aJustifier: false, estCorrection: false, typeCorrection: null,
            remplaceParCorrection: null, annule: false,
            parentId: null, correctionParentId: null,
            factureId: null,
            justificatif: justificatifs || null,
            commentaire: commentaire || null,
            designation: designation || null,
            dateCreation: new Date().toISOString(),
            montant_converti_facture: null,
            correctionComptable: null,
        });

        if (isTransfert && isMpesaDesignation && caisseId === 'caisse-kinshasa') {
            const mpesaSousCaisse = devise === 'USD' ? 'sc-kinshasa-mpesa-usd' : 'sc-kinshasa-mpesa-fc';
            mouvements.push({
                id: `mvtc-sort-${idx++}-mpesa-counterpart`,
                caisseId, sousCaisseId: mpesaSousCaisse, semaineId, date: dateIso,
                type: 'entree',
                montant: montantAbs, devise,
                montant_cdf: cdfAbs, montant_usd: usdAbs,
                posteBudgetaire: posteNom,
                status: 'validé',
                aJustifier: false, estCorrection: false, typeCorrection: null,
                remplaceParCorrection: null, annule: false,
                parentId: null, correctionParentId: null,
                factureId: null, justificatif: null,
                commentaire: `Contrepartie Mpesa de "${designation}"`,
                designation,
                dateCreation: new Date().toISOString(),
                montant_converti_facture: null,
                correctionComptable: null,
            });
        }
    }

    if (mouvements.length > 0) await db.mouvementsCaisse.bulkAdd(mouvements);
    await upsertSemainesCaisse(db, semainesSet);

    console.log(`  → ${mouvements.length} mouvements sortie (${flippedNeg} négatifs flip entrée)`);
    console.log(`  → ${skippedAS} AS skip, ${skippedTransfertNonMpesa} transfert non-Mpesa → écriture manuelle (à faire)`);
    console.log('✅ loadSortiesCaisse terminé');
}