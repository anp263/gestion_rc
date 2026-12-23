// src/initTestData.js
// Orchestration uniquement : vidage + chargement des modules de données.
// ⚠️ Aucune donnée n'est générée (plus de Math.random, plus de crypto.randomUUID
// pour les données métier). Toutes les UUID sont DÉTERMINISTES et codées dans
// les modules (ou fournies par les données réelles).
//
// ORDRE DE CHARGEMENT :
//   1. referentiel (sites, conditionnements, articles, carburants, modes paiement…)
//   2. recolte (semaines_recolte + poidsRegimesTotal)
//   3. production (semaines_production, consommations, carburants, lots, stocks)
//   4. ventes (à venir — skeleton)
//   5. caisses (à venir — skeleton)
//   6. rh (à venir — skeleton)
//   7. budget (à venir — skeleton)

import { db } from './db';
import { RECOLTE_REELLE } from './data/recolteReelle';
import { PRODUCTION_HEBDO_REELLE, PRODUCTION_TRAVAIL_REELLE } from './data/productionReelle';
import {
    SITES, CONDITIONNEMENTS, ARTICLES_FOURNITURE, CONDITIONNEMENT_COMPOSANTS,
    CARBURANT_TYPES, CARBURANT_UTILISATIONS, MODES_PAIEMENT,
    TYPES_CLIENTS, UTILISATEURS, REGLAGES_DETERMINISTES,
    CAISSES, SOUS_CAISSES, DEPARTEMENTS, POSTES_TRAVAIL, VILLES, SECTEURS, TARIFS,
} from './data/referentiel';
import { loadTaux } from './data/tauxReels';
import { loadVentes, loadPaiementsMouvements } from './data/ventesReelles';
import { loadTravailleurs, loadAvances, loadPrimes, loadPresence, loadPaiementsSalairesPasses, loadValidationsPresence } from './data/rhReelles';

// ─────────────────────────────────────────────────────────────────────────────
// UTILITAIRES DE DATE
// ─────────────────────────────────────────────────────────────────────────────

/** Serial Excel → 'YYYY-MM-DD' (référence : 45658 = 2025-01-01). */
function serialToIso(serial) {
    if (!serial || serial < 45000) return null;
    const ref = Date.UTC(2025, 0, 1);
    const d = new Date(ref + (serial - 45658) * 86400000);
    return d.toISOString().slice(0, 10);
}

/** 'YYYY-MM-DD' → lundi de la semaine contenant cette date. */
function lundiDe(iso) {
    const d = new Date(iso + 'T00:00:00Z');
    const dow = d.getUTCDay();               // 0=dimanche
    const diff = dow === 0 ? -6 : 1 - dow;
    d.setUTCDate(d.getUTCDate() + diff);
    return d.toISOString().slice(0, 10);
}

/** 'YYYY-MM-DD' (lundi) → dimanche suivant. */
function dimancheDe(isoLundi) {
    const d = new Date(isoLundi + 'T00:00:00Z');
    d.setUTCDate(d.getUTCDate() + 6);
    return d.toISOString().slice(0, 10);
}

// ─────────────────────────────────────────────────────────────────────────────
// VIDAGE DES TABLES
// ─────────────────────────────────────────────────────────────────────────────

const TABLES_A_VIDER = [
    'postes_budgetaires', 'budget_versions', 'taux_change_mensuel', 'taux_change',
    'travailleurs', 'salaires_historique', 'presence_suspension', 'avances',
    'remboursements_avances', 'primes',
    'sites', 'stocks', 'lots', 'mouvements', 'mouvement_lignes',
    'transferts', 'transfert_lignes', 'inventaires', 'inventaire_lignes', 'reconditionnements',
    'semaines_recolte', 'recolte_journaliere',
    'semaines_production', 'production_consommation', 'production_lot',
    'production_consommation_carburant',
    'clients', 'types_clients', 'tarifs', 'factures', 'facture_lignes',
    'bons_livraison', 'bl_lignes',
    'objectifs_mensuels', 'projets', 'charges_abonnement', 'parametres_analytiques',
    'ecritures_manuelles', 'plan_comptable', 'poste_compte', 'repartitions_ecritures',
    'conditionnements', 'articles_fourniture', 'conditionnement_composants',
    'stocks_fournitures', 'mouvements_fournitures',
    'carburant_types', 'carburant_type_sites', 'carburant_utilisations',
    'carburant_stocks', 'carburant_mouvements',
    'consignations', 'messages', 'mouvementsCaisse', 'semaines_caisse',
    'sous_caisses', 'caisses', 'caisse_utilisateurs',
    'comptes_bancaires', 'imports_bancaires', 'mouvements_bancaires', 'regles_affectation',
    'travailleurs_historique', 'journal_audit', 'regles_emissions_indirectes',
    'acces_sites', 'operationsChange', 'erreurs_caisse',
    'paiements_salaires', 'validations_presences',
    'utilisateurs', 'reglages', 'modes_paiement',
    'paiements_factures', 'sous_caisses', 'caisse_utilisateurs', 'taux_change',
];

async function safeClear(tableName) {
    try { await db[tableName].clear(); } catch (e) { /* ignorée */ }
}

async function safeBulkAdd(tableName, data) {
    if (!data || data.length === 0) return;
    try {
        await db[tableName].bulkAdd(data);
        console.log(`✅ ${tableName} : ${data.length} élément(s)`);
    } catch (error) {
        console.error(`❌ ${tableName} :`, error);
    }
}

// ─────────────────────────────────────────────────────────────────────────────
// 1) RÉFÉRENTIEL
// ─────────────────────────────────────────────────────────────────────────────

async function loadReferentiel() {
    await safeBulkAdd('sites', SITES);
    await safeBulkAdd('conditionnements', CONDITIONNEMENTS);
    await safeBulkAdd('articles_fourniture', ARTICLES_FOURNITURE);
    await safeBulkAdd('conditionnement_composants', CONDITIONNEMENT_COMPOSANTS);
    await safeBulkAdd('carburant_types', CARBURANT_TYPES);
    await safeBulkAdd('carburant_utilisations', CARBURANT_UTILISATIONS);
    await safeBulkAdd('modes_paiement', MODES_PAIEMENT);
    await safeBulkAdd('types_clients', TYPES_CLIENTS);
    await safeBulkAdd('caisses', CAISSES);
    await safeBulkAdd('sous_caisses', SOUS_CAISSES);
    await safeBulkAdd('tarifs', TARIFS);

    // Stocks initiaux (assez pour que le formulaire production accepte de créer des lots)
    const stocksFourn = [];
    for (const site of SITES) {
        for (const art of ARTICLES_FOURNITURE) {
            stocksFourn.push({
                id: `stockf-${site.id}-${art.id}`,
                site_id: site.id, article_id: art.id, quantite: 1000,
            });
        }
    }
    await safeBulkAdd('stocks_fournitures', stocksFourn);

    const carbStocks = [];
    for (const ct of CARBURANT_TYPES) {
        for (const site of SITES) {
            carbStocks.push({
                id: `stockc-${ct.id}-${site.id}`,
                carburant_type_id: ct.id, site_id: site.id, quantite: 5000,
            });
        }
    }
    await safeBulkAdd('carburant_stocks', carbStocks);

    // Utilisateurs (placeholder — Q6 : à remplacer par les vrais)
    await safeBulkAdd('utilisateurs', UTILISATEURS);
    // Réglages
    await safeBulkAdd('reglages', REGLAGES_DETERMINISTES.map(r => ({
        id: `regl-${r.cle}`, cle: r.cle, valeur: r.valeur,
    })));
}

// ─────────────────────────────────────────────────────────────────────────────
// 2) RÉCOLTE → semaines_recolte
// ─────────────────────────────────────────────────────────────────────────────

async function loadRecolte() {
    // Union des semaines de RECOLTE_REELLE + serials référencés dans les
    // données journalières (au cas où une semaine de récolte n'apparaîtrait
    // que dans les consommations).
    const semainesSet = new Set(Object.keys(RECOLTE_REELLE));
    for (const row of PRODUCTION_TRAVAIL_REELLE) {
        const iso = serialToIso(row[1]);
        if (iso) semainesSet.add(iso);
    }

    const rows = Array.from(semainesSet).sort().map(monday => ({
        id: `sr-${monday}`,
        dateDebut: monday,
        dateFin: dimancheDe(monday),
        poidsRegimesTotal: RECOLTE_REELLE[monday] || 0,
    }));

    await safeBulkAdd('semaines_recolte', rows);
}

// ─────────────────────────────────────────────────────────────────────────────
// 3) PRODUCTION
// ─────────────────────────────────────────────────────────────────────────────

async function loadProduction() {
    // 3.1 — Regroupement journalier par semaine de PRODUCTION (lundi de la date)
    const parSemaine = new Map();
    for (const row of PRODUCTION_TRAVAIL_REELLE) {
        const [date, serial, quantite, nbTrav, hDeb, hFin, gasoil, essence] = row;
        const lundi = lundiDe(date);
        if (!parSemaine.has(lundi)) parSemaine.set(lundi, []);
        parSemaine.get(lundi).push({ date, serial, quantite, nbTrav, hDeb, hFin, gasoil, essence });
    }

    // 3.2 — Index des fruits hebdo (source de vérité pour la répartition)
    const hebdoMap = new Map();
    for (const h of PRODUCTION_HEBDO_REELLE) {
        hebdoMap.set(h[0], {
            poidsFruits: h[1], bidon1L: h[2], bidon5L: h[3], bidon25L: h[4],
            totalHuileL: h[5], odeur: h[6], couleur: h[7], gout: h[8], acidite: h[9],
        });
    }

    // 3.3 — Création des semaines de production
    const semainesProd = [];
    for (const [lundi, days] of parSemaine.entries()) {
        const gasoil = days.reduce((s, d) => s + (d.gasoil || 0), 0);
        const essence = days.reduce((s, d) => s + (d.essence || 0), 0);
        semainesProd.push({
            id: `sp-${lundi}`,
            dateDebut: lundi,
            dateFin: dimancheDe(lundi),
            consoGasoilTotal: gasoil,
            consoEssenceTotal: essence,
        });
    }
    await safeBulkAdd('semaines_production', semainesProd);

    // 3.4 — production_consommation + production_consommation_carburant
    // Les fruits hebdo sont répartis ÉGALEMENT sur tous les jours de la semaine.
    const conso = [];
    const consoCarb = [];
    let compteurConso = 0;
    let compteurCarb = 0;

    for (const [lundi, days] of parSemaine.entries()) {
        const semaineId = `sp-${lundi}`;

        for (const day of days) {
            const semaineRecolteIso = day.serial ? serialToIso(day.serial) : null;
            const semaineRecolteId = semaineRecolteIso ? `sr-${semaineRecolteIso}` : null;

            conso.push({
                id: `pc-${day.date}-${semaineRecolteId || 'none'}-${compteurConso++}`,
                semaineProdId: semaineId,
                date: day.date,
                fruitsTransformesKg: day.quantite || 0,
                // ⚠️ consoGasoil / consoEssence conservés à 0 (champs legacy).
                //    Le carburant réel est dans production_consommation_carburant.
                consoGasoil: 0,
                consoEssence: 0,
                semaineRecolteId,
                nbTravailleurs: day.nbTrav !== null ? day.nbTrav : null,
                // ⚠️ heureDebut/heureFin ne figurent pas dans le formulaire actuel,
                //    mais on les conserve pour traçabilité (import CSV).
                heureDebut: day.hDeb,
                heureFin: day.hFin,
            });

            // ✅ Règle métier : gasoil → Presse, essence → Transport des régimes
            if (day.gasoil > 0) {
                consoCarb.push({
                    id: `pcc-${day.date}-gasoi-${compteurCarb++}`,
                    semaineProdId: semaineId,
                    date: day.date,
                    carburant_type_id: 'carb-gasoi',
                    quantite: day.gasoil,
                    utilisation_id: 'carbu-presse',   // ⬅️ Presse
                });
            }
            if (day.essence > 0) {
                consoCarb.push({
                    id: `pcc-${day.date}-essence-${compteurCarb++}`,
                    semaineProdId: semaineId,
                    date: day.date,
                    carburant_type_id: 'carb-essence',
                    quantite: day.essence,
                    utilisation_id: 'carbu-transport',  // ⬅️ Transport des régimes
                });
            }
        }
    }
    await safeBulkAdd('production_consommation', conso);
    await safeBulkAdd('production_consommation_carburant', consoCarb);

    // 3.5 — Lots physiques + production_lot + stocks
    // Un lot par semaine qui a au moins un conditionnement > 0.
    const lotsData = [];
    const prodLots = [];
    const stocks = [];

    for (const h of PRODUCTION_HEBDO_REELLE) {
        const [monday, , b1, b5, b25, , odeur, couleur, gout, acidite] = h;
        if ((b1 || 0) === 0 && (b5 || 0) === 0 && (b25 || 0) === 0) continue;

        const semaineId = `sp-${monday}`;
        const dd = new Date(monday + 'T00:00:00Z');
        const numeroLot = `LOT - ${String(dd.getUTCDate()).padStart(2, '0')}${String(dd.getUTCMonth() + 1).padStart(2, '0')}${String(dd.getUTCFullYear()).slice(2)} - 1`;
        const lotId = `lot-${monday}`;

        lotsData.push({
            id: lotId,
            numero: numeroLot,
            semaineProdId: semaineId,
            dateCreation: monday,
        });

        const conds = [
            { id: 'cond-B1', qty: b1 || 0, cap: 1 },
            { id: 'cond-B5', qty: b5 || 0, cap: 5 },
            { id: 'cond-B25', qty: b25 || 0, cap: 25 },
        ];

        for (const c of conds) {
            if (c.qty <= 0) continue;
            prodLots.push({
                id: `pl-${monday}-${c.id}`,
                semaineProdId: semaineId,
                numeroLot,
                date: monday,
                fruitsTransformesKg: 0,
                semaineRecolteId: null,
                volumeHuileL: c.qty * c.cap,
                conditionnementId: c.id,
                lotId,
                tauxAcidite: acidite,
                noteGout: gout,
                noteOdeur: odeur,
                noteCouleur: couleur,
            });
            stocks.push({
                id: `stock-${lotId}-${c.id}`,
                siteId: 'site-huilerie',
                lotId,
                conditionnementId: c.id,
                quantite: c.qty,
            });
        }
    }

    await safeBulkAdd('lots', lotsData);
    await safeBulkAdd('production_lot', prodLots);
    await safeBulkAdd('stocks', stocks);
}

// ─────────────────────────────────────────────────────────────────────────────
// POINT D'ENTRÉE
// ─────────────────────────────────────────────────────────────────────────────

export async function initTestData() {
    const confirmation = confirm(
        "⚠️ Réinitialisation complète des données.\n\n" +
        "Modules chargés :\n" +
        "  ✓ Référentiel (sites, conditionnements, carburants, modes paiement, plan comptable…)\n" +
        "  ✓ Récolte réelle (semaines + poids régimes)\n" +
        "  ✓ Production réelle (hebdo + journalier + lots + stocks)\n" +
        "  ✓ Ventes réelles (clients + factures + lignes)\n" +
        "  ⏳ Ventes / Caisses / RH / Budget : squelettes vides (à venir)\n\n" +
        "Continuer ?"
    );
    if (!confirmation) return;

    console.log('🚀 initTestData — démarrage');

    // 1. Vidage
    for (const t of TABLES_A_VIDER) await safeClear(t);
    console.log('🗑️  Tables vidées');

    // 2. Chargement dans l'ordre des dépendances
    await loadReferentiel();
    await loadRecolte();
    await loadProduction();
    await loadTaux(db);        // ✅ avant loadVentes : nécessaire pour FX mixte
    await loadVentes(db);
    await loadPaiementsMouvements(db);
    await loadTravailleurs(db);
    await loadAvances(db);
    await loadPrimes(db);
    await loadPresence(db);
    await loadValidationsPresence(db);
    await loadPaiementsSalairesPasses(db);

    // 3. Modules à venir (décommenter au fur et à mesure)
    // await loadVentes();
    // await loadCaisses();
    // await loadRH();
    // await loadBudget();

    console.log('✅ initTestData terminé');
}