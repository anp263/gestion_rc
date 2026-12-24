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

    const files = ['operation-banque-2026.csv', 'entree-caisse-2026.csv', 'sortie-caisse-2026.csv'];
    const csvs = await Promise.all(files.map(fetchCSV));

    // 1. Extraire tous les postes uniques
    const posteSet = new Set();
    for (const csv of csvs) {
        const rows = parseCSV(csv);
        for (let i = 1; i < rows.length; i++) {
            const p = (rows[i][2] || '').trim();
            if (p) posteSet.add(p);
        }
    }

    // 2. Postes existants (système + éventuel placeholder "poste-vente-huile")
    const existing = await db.postes_budgetaires.toArray();
    const existingByNom = {};
    for (const p of existing) existingByNom[normName(p.nom)] = p;

    // 3. Renommer placeholder "poste-vente-huile" → "Vente huile de palme" (cohérence)
    const placeholder = await db.postes_budgetaires.get('poste-vente-huile');
    if (placeholder && normName(placeholder.nom) === 'vente huile') {
        await db.postes_budgetaires.update('poste-vente-huile', {
            nom: 'Vente huile de palme',
            annee: 2026,
        });
        existingByNom['vente huile de palme'] = { ...placeholder, nom: 'Vente huile de palme' };
        delete existingByNom['vente huile'];
        console.log('  → placeholder "Vente huile" renommé en "Vente huile de palme"');
    }

    // 4. Créer les postes manquants
    const toCreate = [];
    let skippedSystem = 0, skippedSolde = 0, skippedExisting = 0;

    for (const p of posteSet) {
        const np = normName(p);
        if (np === 'solde 2025' || np === 'solde 2024') { skippedSolde++; continue; }
        if (SYSTEM_NAMES.has(np)) { skippedSystem++; continue; }
        if (existingByNom[np]) { skippedExisting++; continue; }
        toCreate.push(p);
    }

    const postes = toCreate.map(p => ({
        id: `poste-2026-${slug(p)}`,
        nom: p,
        type: isEntree(p) ? 'entree' : 'sortie',
        lieFacture: normName(p).includes('vente huile de palme'),
        estRetraitBancaire: false,
        actif: true,
        systeme: false,
        annee: 2026,
    }));

    if (postes.length > 0) await db.postes_budgetaires.bulkAdd(postes);
    console.log(`  → ${postes.length} postes créés (${skippedSystem} système, ${skippedSolde} solde, ${skippedExisting} déjà existants)`);
    console.log('✅ loadPostesBudgetaires terminé');
}