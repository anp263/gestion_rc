// src/data/postesBudgetairesReelles.js
// Extrait les postes uniques des 4 fichiers de trésorerie 2026.

async function fetchCSV(name) {
    const res = await fetch('/data/' + name, { cache: 'no-store' });
    if (!res.ok) throw new Error(`Erreur chargement ${name}: ${res.status}`);
    return res.text();
}

function normName(s) {
    return String(s || '').trim().normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
}
function slug(s) {
    return String(s || '').trim().toLowerCase()
        .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

// Mapping vers postes système existants
const SYSTEM_MAP = {
    'retrait liquide': 'Retrait en liquide',
    'transfert entre caisse': 'Transfert entre caisses',
    'change': 'Change',
};

// Noms de tous les postes système (à ne pas recréer)
const SYSTEM_NAMES = new Set([
    'solde initial', 'annulation ecriture anterieure', 'annulation ecriture a justifier',
    'transfert entre caisses', 'change', 'recuperation sur justification',
    'regularisation justification', 'retrait en liquide', 'depot en liquide',
    // Variantes singulier / pluriel / abrégées
    'retrait liquide', 'depot liquide',
    'transfert entre caisse', 'transfert caisse',
    // Variantes bancaires
    'retrait rawbank', 'depot rawbank', 'retrait banque', 'depot banque',
    'retrait bancaire', 'depot bancaire', 'retrait cash', 'depot cash',
    'transfert rawbank', 'transfert banque', 'transfert bancaire',
]);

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

const isEntree = (nom) => {
    const np = normName(nom);
    return np.includes('vente huile') || np.includes('vente de palmier') || np === 'vente palmier'
        || np === 'don' || np.includes('transfert as');
};

export async function loadPostesBudgetaires(db) {
    console.log('📥 loadPostesBudgetaires');

    const years = [2025, 2026];
    const existing = await db.postes_budgetaires.toArray();
    const existingByYearNom = new Map();
    for (const p of existing) {
        let annee = p.annee;
        if (!annee && p.id) {
            const m = p.id.match(/^poste-(\d{4})-/);
            if (m) annee = Number(m[1]);
        }
        if (annee) {
            existingByYearNom.set(`${annee}|${normName(p.nom)}`, p);
        }
    }

    // Placeholder 2026
    const placeholder = await db.postes_budgetaires.get('poste-vente-huile');
    if (placeholder && normName(placeholder.nom) === 'vente huile') {
        await db.postes_budgetaires.update('poste-vente-huile', {
            nom: 'Vente huile de palme',
            annee: 2026,
        });
        existingByYearNom.set(`2026|${normName('Vente huile de palme')}`, { ...placeholder, nom: 'Vente huile de palme', annee: 2026 });
        existingByYearNom.delete(`2026|${normName('Vente huile')}`);
        console.log('  → placeholder "Vente huile" renommé en "Vente huile de palme"');
    }

    for (const year of years) {
        // 1) Budget d'abord (pour l'ordre de référence)
        const orderedPostes = [];
        const seen = new Set();
        try {
            const csv = await fetchCSV(`budget-${year}.csv`);
            const rows = parseCSV(csv);
            for (let i = 1; i < rows.length; i++) {
                const r = rows[i];
                if (!r) continue;
                const p = (r[0] || '').trim();
                if (!p) continue;
                if (!seen.has(p)) { seen.add(p); orderedPostes.push(p); }
            }
        } catch (e) { /* fichier absent */ }

        // 2) Puis trésorerie, pour les postes non présents dans le budget
        const trFiles = [
            `operation-banque-${year}.csv`,
            `entree-caisse-${year}.csv`,
            `sortie-caisse-${year}.csv`,
        ];
        for (const f of trFiles) {
            try {
                const csv = await fetchCSV(f);
                const rows = parseCSV(csv);
                for (let i = 1; i < rows.length; i++) {
                    const p = (rows[i]?.[2] || '').trim();
                    if (!p) continue;
                    if (!seen.has(p)) { seen.add(p); orderedPostes.push(p); }
                }
            } catch (e) { /* fichier absent */ }
        }

        const toCreate = [];
        let ordreCounter = 1;
        let skippedSystem = 0, skippedSolde = 0, skippedExisting = 0;
        const ordreMap = new Map();

        for (const p of orderedPostes) {
            const np = normName(p);
            if (np === `solde ${year - 1}` || np === `solde ${year}`) { skippedSolde++; continue; }
            if (SYSTEM_NAMES.has(np)) { skippedSystem++; continue; }
            const key = `${year}|${np}`;
            if (existingByYearNom.has(key)) { skippedExisting++; continue; }
            toCreate.push(p);
            ordreMap.set(p, ordreCounter++);
        }

        const postes = toCreate.map(p => ({
            id: `poste-${year}-${slug(p)}`,
            nom: p,
            type: isEntree(p) ? 'entree' : 'sortie',
            lieFacture: normName(p).includes('vente huile de palme'),
            estRetraitBancaire: false,
            actif: true,
            systeme: false,
            annee: year,
            ordre: ordreMap.get(p) || 999,
        }));

        if (postes.length > 0) await db.postes_budgetaires.bulkAdd(postes);
        console.log(`  → ${year}: ${postes.length} postes créés (${skippedSystem} système, ${skippedSolde} solde, ${skippedExisting} déjà existants)`);
    }

    console.log('✅ loadPostesBudgetaires terminé');
}