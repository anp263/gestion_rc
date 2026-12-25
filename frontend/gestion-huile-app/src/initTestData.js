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
import { loadVentes } from './data/ventesReelles';
import { loadTravailleurs, loadAvances, loadPrimes, loadPresence, loadPaiementsSalairesPasses, loadValidationsPresence } from './data/rhReelles';
import { loadPostesBudgetaires } from './data/postesBudgetairesReelles';
import { loadBanque, loadChanges, loadEntreesCaisse, loadSortiesCaisse, pairInternalTransfers, } from './data/tresorerieReelles';
import { loadBudget, loadObjectifs } from './data/budgetReels';
import { convertirMontants } from './utils/taux';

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
// UTILITAIRES DE NORMALISATION
// ─────────────────────────────────────────────────────────────────────────────

/** Normalise un libellé pour comparaison insensible à la casse/accents/espaces. */
function normName(s) {
    return String(s || '')
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/\s+/g, ' ')
        .trim();
}

/** Slug ASCII simple pour générer des identifiants déterministes. */
function slug(s) {
    return normName(s).replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
}

// ─────────────────────────────────────────────────────────────────────────────
// VIDAGE DES TABLES
// ─────────────────────────────────────────────────────────────────────────────

const TABLES_A_VIDER = [
    'postes_budgetaires', 'budget_versions', 'budget_repartitions', 'taux_change_mensuel', 'taux_change',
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
// 4) POST-TRAITEMENT CAISSE
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Apparie les mouvements "Vente huile de palme" (issus du CSV trésorerie) aux
 * factures correspondantes.
 * Stratégie par ordre de priorité :
 *   1. Numéro exact F{NNN}/{YY} trouvé dans la désignation → correspondance facture.numero
 *   2. Numéro courant (sans année) + devise + date proche
 *   3. Sinon factureId reste null (fallback)
 */
async function linkFacturesToMouvements() {
    console.log('📥 linkFacturesToMouvements');
    const mvts = await db.mouvementsCaisse
        .where('posteBudgetaire').equals('Vente huile de palme')
        .toArray();
    const candidats = mvts.filter(m => !m.factureId && !m.annule && !m.remplaceParCorrection);
    const factures = await db.factures.toArray();

    const normalizeNum = (s) => String(s || '').replace(/\s+/g, '').toUpperCase();
    const byExact = new Map();
    const byCourant = new Map();
    for (const f of factures) {
        const n = normalizeNum(f.numero);
        if (n) byExact.set(n, f);
        const m = n.match(/^[A-Z]*\s*(\d+)(?:\/(\d+))?$/);
        if (m) {
            const courant = parseInt(m[1], 10).toString();
            if (!byCourant.has(courant)) byCourant.set(courant, []);
            byCourant.get(courant).push(f);
        }
    }

    const extractNumero = (designation) => {
        if (!designation) return null;
        const s = designation.toUpperCase();
        // Format F441/25 (avec année)
        let m = s.match(/\bF\s*N?[°O]?\s*0*(\d+)\s*\/\s*(\d{2,4})\b/);
        if (m) {
            const year = m[2].length === 2 ? '20' + m[2] : m[2];
            return { courant: parseInt(m[1], 10).toString(), annee: year };
        }
        // Format F n°662 / FN013 / F 020 / F383 / kam F n 355 / mutebaF105 (sans année)
        m = s.match(/F\s*N?[°O]?\s*0*(\d+)\b/);
        if (m) return { courant: parseInt(m[1], 10).toString(), annee: null };
        return null;
    };

    let matchedExact = 0, matchedCourant = 0, unmatched = 0;
    const unmatchedSamples = [];

    for (const mvt of candidats) {
        const parsed = extractNumero(mvt.designation || '');
        let facture = null;

        if (parsed) {
            // 1. Match exact (numéro + année si présente dans la désignation)
            const ySuffix = mvt.date.slice(2, 4); // "26" pour 2026
            const exactKeys = [
                `F${parsed.courant}/${parsed.annee ? parsed.annee.slice(2) : ySuffix}`,
                `F${parsed.courant.padStart(3, '0')}/${parsed.annee ? parsed.annee.slice(2) : ySuffix}`,
            ];
            if (parsed.annee) {
                exactKeys.push(
                    `F${parsed.courant}/${parsed.annee.slice(2)}`,
                    `F${parsed.courant.padStart(3, '0')}/${parsed.annee.slice(2)}`
                );
            }
            for (const k of exactKeys) {
                if (byExact.has(k)) { facture = byExact.get(k); break; }
            }
            if (facture) matchedExact++;

            // 2. Match par numéro courant + devise + date proche
            if (!facture) {
                const normDev = (d) => d === 'US$' ? 'USD' : (d === 'FC' ? 'CDF' : d);
                const cands = (byCourant.get(parsed.courant) || []).filter(f => normDev(f.devise) === mvt.devise);
                if (cands.length === 1) {
                    facture = cands[0]; matchedCourant++;
                } else if (cands.length > 1) {
                    const mvtTime = new Date(mvt.date).getTime();
                    cands.sort((a, b) => {
                        const da = Math.abs(new Date(a.dateFacture || a.date || 0).getTime() - mvtTime);
                        const db_ = Math.abs(new Date(b.dateFacture || b.date || 0).getTime() - mvtTime);
                        return da - db_;
                    });
                    facture = cands[0]; matchedCourant++;
                }
            }
        }

        if (facture) {
            await db.mouvementsCaisse.update(mvt.id, { factureId: facture.id });
        } else {
            unmatched++;
            if (unmatchedSamples.length < 15) {
                unmatchedSamples.push({ date: mvt.date, designation: mvt.designation, montant: mvt.montant, devise: mvt.devise });
            }
        }
    }

    console.log(`  → ${candidats.length} candidats`);
    console.log(`  → ${matchedExact} exacts, ${matchedCourant} par numéro courant, ${unmatched} non appariés`);
    if (unmatchedSamples.length) {
        console.log('  → échantillon non appariés :');
        console.table(unmatchedSamples);
    }
}

/**
 * Fallback : apparie les mouvements "Vente huile de palme" restants (sans
 * factureId) aux factures via paiements_factures, par (devise, montant, date)
 * avec désambiguïsation par nom de client si plusieurs candidats.
 */
async function linkFacturesByPaiement() {
    console.log('📥 linkFacturesByPaiement');
    const vh = await db.mouvementsCaisse
        .where('posteBudgetaire').equals('Vente huile de palme')
        .toArray();
    const candidats = vh.filter(m => !m.factureId && !m.annule && !m.remplaceParCorrection);
    if (candidats.length === 0) {
        console.log('  → aucun candidat (tous déjà liés)');
        return;
    }

    const normDev = (d) => d === 'US$' ? 'USD' : (d === 'FC' ? 'CDF' : d);
    const paiements = await db.paiements_factures.toArray();
    const factures = await db.factures.toArray();
    const facturesById = new Map(factures.map(f => [f.id, f]));

    const sameAmount = (a, b, devise) => {
        const tol = devise === 'CDF' ? 1 : 0.1;
        return Math.abs((Number(a) || 0) - (Number(b) || 0)) <= tol;
    };
    const sameDate = (d1, d2, tol) => {
        const t1 = new Date(d1).getTime();
        const t2 = new Date(d2).getTime();
        return Math.abs(t1 - t2) <= tol * 86400000;
    };

    // 1. Claim des paiements déjà appariés par les 401 mouvements avec factureId
    const paiementsByFacture = new Map();
    for (const p of paiements) {
        if (!paiementsByFacture.has(p.factureId)) paiementsByFacture.set(p.factureId, []);
        paiementsByFacture.get(p.factureId).push(p);
    }

    const claimed = new Set();
    const mvtWithFact = vh.filter(m => m.factureId);
    for (const m of mvtWithFact) {
        const list = paiementsByFacture.get(m.factureId) || [];
        for (const p of list) {
            if (claimed.has(p.id)) continue;
            const dev = normDev(m.devise);
            if (normDev(p.devise) !== dev) continue;
            if (!sameAmount(p.montant, m.montant, dev)) continue;
            if (!sameDate(p.date, m.date, 3)) continue;
            claimed.add(p.id);
        }
    }
    console.log(`  → ${claimed.size} paiements claimés par les mouvements déjà liés`);

    const normStr = (s) => String(s || '').toLowerCase()
        .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-z0-9]/g, '');

    let matchedUnique = 0, matchedClient = 0, unmatched = 0;
    const unmatchedList = [];

    for (const mvt of candidats) {
        const dev = normDev(mvt.devise);
        const cands = paiements.filter(p =>
            !claimed.has(p.id) &&
            normDev(p.devise) === dev &&
            sameAmount(p.montant, mvt.montant, dev) &&
            sameDate(p.date, mvt.date, 5)
        );

        let chosen = null;
        if (cands.length === 1) {
            chosen = cands[0];
            matchedUnique++;
        } else if (cands.length > 1) {
            const mvtClient = normStr(mvt.designation || '');
            const scored = cands.map(p => {
                const pClient = normStr(p.clientNom || facturesById.get(p.factureId)?.clientNom || '');
                const score = (pClient.length >= 3 && mvtClient.includes(pClient.slice(0, 4))) ? 1 : 0;
                return { p, score };
            }).sort((a, b) => b.score - a.score);
            if (scored[0].score > 0) matchedClient++;
            chosen = scored[0].p;
        }

        if (chosen) {
            await db.mouvementsCaisse.update(mvt.id, { factureId: chosen.factureId });
            claimed.add(chosen.id);
        } else {
            unmatched++;
            if (unmatchedList.length < 20) {
                unmatchedList.push({
                    date: mvt.date, designation: mvt.designation,
                    montant: mvt.montant, devise: mvt.devise
                });
            }
        }
    }

    console.log(`  → ${candidats.length} candidats`);
    console.log(`  → ${matchedUnique} appariés (unique), ${matchedClient} désambiguïsés par client, ${unmatched} non appariés`);
    if (unmatchedList.length) {
        console.log('  → échantillon non appariés :');
        console.table(unmatchedList);
    }
}

/**
 * Normalise les devises des mouvements (US$ → USD, FC → CDF) pour harmoniser
 * avec les sous-caisses (dont devise est désormais normalisée).
 */
async function normalizeDevisesMouvements() {
    console.log('📥 normalizeDevisesMouvements');
    const map = { 'US$': 'USD', 'FC': 'CDF' };
    let updated = 0;
    await db.mouvementsCaisse.toCollection().modify(m => {
        const newDev = map[m.devise];
        if (newDev && newDev !== m.devise) {
            m.devise = newDev;
            updated++;
        }
    });
    console.log(`  → ${updated} mouvements normalisés`);
}

/**
 * Crée les mouvements "Solde initial" dans la première semaine de 2026 de chaque caisse
 * pour chaque sous-caisse dont `solde_initial > 0` (soldes au 1er janvier 2026).
 */
async function ensureSoldeInitialMouvements() {
    console.log('📥 ensureSoldeInitialMouvements');
    const caisses = await db.caisses.toArray();
    const sousCaisses = await db.sous_caisses.toArray();
    let created = 0;
    const years = [2025, 2026];

    for (const caisse of caisses) {
        const semaines = await db.semaines_caisse.where('caisseId').equals(caisse.id).toArray();
        if (semaines.length === 0) continue;
        semaines.sort((a, b) => new Date(a.dateDebut) - new Date(b.dateDebut));

        const scs = sousCaisses.filter(sc => sc.caisseId === caisse.id);

        for (const year of years) {
            const dateRef = `${year}-01-01`;
            const targetWeekDate = lundiDe(dateRef);
            let targetWeek = semaines.find(s => s.dateDebut === targetWeekDate);

            if (!targetWeek) {
                // Fallback : première semaine qui chevauche l'année
                const candidates = semaines
                    .filter(s => s.dateFin >= dateRef && s.dateDebut <= `${year}-12-31`)
                    .sort((a, b) => new Date(a.dateDebut) - new Date(b.dateDebut));
                if (candidates.length === 0) continue;
                targetWeek = candidates[0];
            }

            for (const sc of scs) {
                // Déterminer le solde initial pour cette année
                let montantInit = 0;
                if (sc.soldes_initiaux && typeof sc.soldes_initiaux[year] === 'number') {
                    montantInit = sc.soldes_initiaux[year];
                } else if (year === 2026 && sc.solde_initial) {
                    montantInit = sc.solde_initial;   // fallback ancien format
                }
                if (montantInit === 0) continue;

                const existing = await db.mouvementsCaisse
                    .where('semaineId').equals(targetWeek.id)
                    .filter(m =>
                        m.sousCaisseId === sc.id &&
                        m.posteBudgetaire === 'Solde initial' &&
                        m.date === dateRef
                    )
                    .first();
                if (existing) continue;

                const { montant_cdf, montant_usd } = await convertirMontants(montantInit, sc.devise, dateRef);

                await db.mouvementsCaisse.add({
                    id: `mvtsoldeinit-${sc.id}-${year}`,
                    caisseId: caisse.id,
                    sousCaisseId: sc.id,
                    semaineId: targetWeek.id,
                    date: dateRef,
                    type: 'entree',
                    montant: montantInit,
                    devise: sc.devise,
                    montant_cdf,
                    montant_usd,
                    posteBudgetaire: 'Solde initial',
                    designation: `Solde initial ${year}`,
                    justificatif: `Solde initial au 1er janvier ${year}`,
                    status: 'validé',
                    aJustifier: false,
                    estCorrection: false,
                    typeCorrection: null,
                    remplaceParCorrection: false,
                    annule: false,
                    parentId: null,
                    correctionParentId: null,
                    factureId: null,
                    commentaire: null,
                    montant_converti_facture: null,
                    dateCreation: new Date().toISOString(),
                });
                created++;
            }
        }
    }
    console.log(`  → ${created} mouvements "Solde initial" créés`);
}

/**
 * Chaîne les soldes semaine après semaine : pour chaque semaine N+1, crée un
 * mouvement "Report solde" par sous-caisse = solde de clôture de N.
 * Le solde d'ouverture des semaines reste donc à 0 et tout est porté par
 * les mouvements — cohérent avec le calcul `soldeOuverture + Σ mouvements`.
 */
async function chainSemaineSoldes() {
    console.log('📥 chainSemaineSoldes');
    const caisses = await db.caisses.toArray();
    const sousCaisses = await db.sous_caisses.toArray();
    let created = 0;

    for (const caisse of caisses) {
        const semaines = await db.semaines_caisse.where('caisseId').equals(caisse.id).toArray();
        if (semaines.length < 2) continue;
        semaines.sort((a, b) => new Date(a.dateDebut) - new Date(b.dateDebut));

        const scs = sousCaisses.filter(sc => sc.caisseId === caisse.id);
        const soldes = {};
        for (const sc of scs) soldes[sc.id] = 0;

        for (let i = 0; i < semaines.length; i++) {
            const semaine = semaines[i];
            const mvts = await db.mouvementsCaisse.where('semaineId').equals(semaine.id).toArray();

            // 1. Détecter un mouvement "Solde initial" dans cette semaine → reset pour cette sous-caisse
            //    (nouvelle année = nouveau départ)
            for (const m of mvts) {
                if (m.posteBudgetaire === 'Solde initial' && !m.annule && !m.remplaceParCorrection) {
                    if (Object.prototype.hasOwnProperty.call(soldes, m.sousCaisseId)) {
                        soldes[m.sousCaisseId] = 0;
                    }
                }
            }

            // 2. Ajouter les mouvements de la semaine (y compris le Solde initial)
            for (const m of mvts) {
                if (m.annule || m.remplaceParCorrection) continue;
                if (m.posteBudgetaire === 'Report solde') continue;
                if (!Object.prototype.hasOwnProperty.call(soldes, m.sousCaisseId)) continue;
                const sign = m.type === 'entree' ? 1 : (m.type === 'sortie' ? -1 : 0);
                if (!sign) continue;
                soldes[m.sousCaisseId] += sign * m.montant;
            }

            // 3. Créer le "Report solde" pour la semaine suivante (sauf si elle a son propre Solde initial)
            if (i < semaines.length - 1) {
                const nextSemaine = semaines[i + 1];
                const nextMvts = await db.mouvementsCaisse.where('semaineId').equals(nextSemaine.id).toArray();
                const nextInitialScs = new Set();
                for (const m of nextMvts) {
                    if (m.posteBudgetaire === 'Solde initial' && !m.annule && !m.remplaceParCorrection) {
                        nextInitialScs.add(m.sousCaisseId);
                    }
                }

                for (const sc of scs) {
                    if (nextInitialScs.has(sc.id)) continue;   // le Solde initial va reset → pas de report
                    const solde = soldes[sc.id];
                    if (solde === 0) continue;

                    const existing = await db.mouvementsCaisse
                        .where('semaineId').equals(nextSemaine.id)
                        .filter(m => m.sousCaisseId === sc.id && m.posteBudgetaire === 'Report solde')
                        .first();
                    if (existing) continue;

                    const type = solde >= 0 ? 'entree' : 'sortie';
                    const montant = Math.abs(solde);
                    const dateRef = nextSemaine.dateDebut;
                    const { montant_cdf, montant_usd } = await convertirMontants(montant, sc.devise, dateRef);

                    await db.mouvementsCaisse.add({
                        id: `mvtreport-${sc.id}-${dateRef}`,
                        caisseId: caisse.id,
                        sousCaisseId: sc.id,
                        semaineId: nextSemaine.id,
                        date: dateRef,
                        type,
                        montant,
                        devise: sc.devise,
                        montant_cdf,
                        montant_usd,
                        posteBudgetaire: 'Report solde',
                        designation: 'Report solde semaine précédente',
                        justificatif: `Report du ${semaine.dateFin}`,
                        status: 'validé',
                        aJustifier: false,
                        estCorrection: false,
                        typeCorrection: null,
                        remplaceParCorrection: false,
                        annule: false,
                        parentId: null,
                        correctionParentId: null,
                        factureId: null,
                        commentaire: null,
                        montant_converti_facture: null,
                        dateCreation: new Date().toISOString(),
                    });
                    created++;
                }
            }
        }
    }
    console.log(`  → ${created} mouvements "Report solde" créés`);
}

/**
 * Déverrouille la dernière semaine de chaque caisse pour qu'elle soit ouverte
 * et sélectionnable dans l'UI après initTestData.
 */
async function unlockLastWeekPerCaisse() {
    console.log('📥 unlockLastWeekPerCaisse');
    const caisses = await db.caisses.toArray();
    let unlocked = 0;

    for (const caisse of caisses) {
        const semaines = await db.semaines_caisse.where('caisseId').equals(caisse.id).toArray();
        if (semaines.length === 0) continue;
        semaines.sort((a, b) => new Date(b.dateDebut) - new Date(a.dateDebut));
        const last = semaines[0];
        if (last.estCloturee) {
            await db.semaines_caisse.update(last.id, {
                estCloturee: false,
                dateCloture: null,
                commentaireCloture: null,
            });
            unlocked++;
        }
    }
    console.log(`  → ${unlocked} semaines déverrouillées`);
}

// ─────────────────────────────────────────────────────────────────────────────
// POINT D'ENTRÉE
// ─────────────────────────────────────────────────────────────────────────────

async function ensureSystemPostes(db) {
    const SYSTEM = [
        { nom: 'Solde initial', type: 'entree' },
        { nom: 'Retrait en liquide', type: 'entree' },
        { nom: 'Dépôt en liquide', type: 'sortie' },
        { nom: 'Transfert entre caisses', type: 'sortie' },
        { nom: 'Change', type: 'sortie' },
        { nom: 'Annulation écriture antérieure', type: 'sortie' },
    ];
    const existing = await db.postes_budgetaires.toArray();
    const byNom = new Map(existing.map(p => [normName(p.nom), p]));
    const toAdd = [];
    for (const s of SYSTEM) {
        if (!byNom.has(normName(s.nom))) {
            toAdd.push({
                id: `poste-sys-${slug(s.nom)}`,
                nom: s.nom,
                type: s.type,
                lieFacture: false,
                estRetraitBancaire: false,
                actif: true,
                systeme: true,
                annee: null,
            });
        }
    }
    if (toAdd.length > 0) await db.postes_budgetaires.bulkAdd(toAdd);
    console.log(`  → ${toAdd.length} poste(s) système créé(s)`);
}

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

    // 1. Vidage (préserve les postes système dans postes_budgetaires)
    for (const t of TABLES_A_VIDER) {
        if (t === 'postes_budgetaires') {
            const all = await db.postes_budgetaires.toArray();
            const nonSysteme = all.filter(p => !p.systeme);
            if (nonSysteme.length > 0) await db.postes_budgetaires.bulkDelete(nonSysteme.map(p => p.id));
        } else {
            await safeClear(t);
        }
    }
    console.log('🗑️  Tables vidées (postes système préservés)');

    // 2. Chargement dans l'ordre des dépendances
    await loadReferentiel();
    await loadRecolte();
    await loadProduction();
    await loadTaux(db);        // ✅ avant loadVentes : nécessaire pour FX mixte
    await loadVentes(db);
    await ensureSystemPostes(db);
    await loadPostesBudgetaires(db);
    await loadBudget(db);
    await loadObjectifs(db);
    await loadBanque(db);
    await loadChanges(db);
    await loadEntreesCaisse(db);
    await loadSortiesCaisse(db);
    await pairInternalTransfers();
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

    // 4. Post-traitement caisse (normalisation, soldes initiaux, chaînage, déverrouillage)
    await normalizeDevisesMouvements();
    await linkFacturesToMouvements();
    await linkFacturesByPaiement();
    await ensureSoldeInitialMouvements();
    await chainSemaineSoldes();
    await unlockLastWeekPerCaisse();

    console.log('✅ initTestData terminé');
}