// src/utils/financeUtils.js
import { db } from '../db';
import { getTauxPourDate } from './taux'; // <-- IMPORT DU NOUVEAU TAUX.JS

const POSTES_EXCLUS_BUDGET = [
    'Transfert entre caisses',
    'Change',
    'Solde initial',
    'Annulation écriture antérieure',
    'Annulation écriture à justifier',
    'Récupération sur justification',
    'Régularisation justification'
];

function mouvementCaisseRetenu(m) {
    return !m.annule && !m.remplaceParCorrection && !m.aJustifier && !m.correctionComptable;
}

function mouvementBanqueRetenu(m) {
    return !m.correctionComptable;
}

async function getSemainesClotureesIds() {
    const semaines = await db.semaines_caisse.toArray();
    return semaines.filter(s => s.estCloturee === true).map(s => s.id);
}

function convertir(montant, deviseSource, deviseCible, taux) {
    if (deviseSource === deviseCible) return montant;
    if (deviseSource === 'USD' && deviseCible === 'CDF') return montant * taux;
    if (deviseSource === 'CDF' && deviseCible === 'USD') return montant / taux;
    return montant;
}

async function getMontantPayeFacture(factureId, deviseFacture) {
    const paiements = await db.mouvementsCaisse
        .where({ factureId, type: 'entree', status: 'validé' })
        .toArray();
    return paiements.reduce((sum, p) => sum + (p.montant_converti_facture || 0), 0);
}

// ✨ Nouveau : paiements reçus AVANT ou À une date donnée (snapshot historique)
async function getMontantPayeFactureAvantDate(factureId, dateLimite) {
    const paiements = await db.mouvementsCaisse
        .where({ factureId, type: 'entree', status: 'validé' })
        .toArray();
    return paiements
        .filter(p => !p.date || p.date <= dateLimite)
        .reduce((sum, p) => sum + (p.montant_converti_facture || 0), 0);
}

// ==================== NOYAU CENTRAL ====================
export async function getEcrituresBudget(annee, mois) {
    const debut = new Date(annee, mois - 1, 1);
    const fin = new Date(annee, mois, 0);
    const debutStr = debut.toISOString().slice(0, 10);
    const finStr = fin.toISOString().slice(0, 10);
    const idsSemainesCloturees = await getSemainesClotureesIds();

    const tousMvtsCaisse = await db.mouvementsCaisse.where('status').equals('validé').and(mouvementCaisseRetenu).toArray();
    const mvtsCaisse = tousMvtsCaisse.filter(m => idsSemainesCloturees.includes(m.semaineId) && m.date >= debutStr && m.date <= finStr);

    const tousMvtsBanque = await db.mouvements_bancaires.where('statut').equals('valide').and(mouvementBanqueRetenu).toArray();
    const mvtsBanque = tousMvtsBanque.filter(m => m.date_operation >= debutStr && m.date_operation <= finStr);

    const ecrituresManuelles = await db.ecritures_manuelles.where('date').between(debutStr, finStr, true, true).toArray();

    return {
        caisse: mvtsCaisse.map(m => ({
            id: m.id, date: m.date, type: m.type, poste: m.posteBudgetaire, montant: m.montant, devise: m.devise, montantCdf: m.montant_cdf || 0, montantUsd: m.montant_usd || 0, source: 'caisse', sousBudgetId: m.sousBudgetId || null
        })),
        banque: mvtsBanque.map(m => ({
            id: m.id, date: m.date_operation, type: m.type === 'credit' ? 'entree' : 'sortie', poste: null, posteId: m.poste_id, montant: m.montant, devise: m.devise, montantCdf: m.montant_cdf || 0, montantUsd: m.montant_usd || 0, source: 'banque', sousBudgetId: m.sousBudgetId || null
        })),
        manuelles: ecrituresManuelles.map(m => ({
            id: m.id, date: m.date, type: m.type, poste: m.posteBudgetaire, montant: m.montant, devise: m.devise, montantCdf: m.montant_cdf || 0, montantUsd: m.montant_usd || 0, source: 'manuelle', sousBudgetId: m.sousBudgetId || null
        }))
    };
}



// ==================== DÉPENSES / REVENUS ====================
export async function getDepensesReellesUnifiees(annee, mois, deviseAffichage) {
    const { caisse, banque, manuelles } = await getEcrituresBudget(annee, mois);
    const tousLesPostes = await db.postes_budgetaires.toArray();
    const nomParId = {};
    tousLesPostes.forEach(p => { nomParId[p.id] = p.nom; });
    const postesDepenses = tousLesPostes.filter(p => p.type === 'sortie' && p.actif && !p.systeme);
    let total = 0;

    for (const m of caisse) {
        if (m.type !== 'sortie' || POSTES_EXCLUS_BUDGET.includes(m.poste)) continue;
        if (!postesDepenses.find(p => p.nom === m.poste)) continue;
        total += (deviseAffichage === 'CDF' ? (m.montantCdf || 0) : (m.montantUsd || 0));
    }
    for (const m of banque) {
        if (m.type !== 'sortie') continue;
        const nom = nomParId[m.posteId];
        if (!nom || POSTES_EXCLUS_BUDGET.includes(nom) || !postesDepenses.find(p => p.nom === nom)) continue;
        total += (deviseAffichage === 'CDF' ? (m.montantCdf || 0) : (m.montantUsd || 0));
    }
    for (const m of manuelles) {
        if (m.type !== 'sortie' || POSTES_EXCLUS_BUDGET.includes(m.poste)) continue;
        if (!postesDepenses.find(p => p.nom === m.poste)) continue;
        total += (deviseAffichage === 'CDF' ? (m.montantCdf || 0) : (m.montantUsd || 0));
    }
    return total;
}

export async function getDepensesReelles(annee, mois, deviseAffichage) {
    return getDepensesReellesUnifiees(annee, mois, deviseAffichage);
}

export async function getRevenusReelsUnifies(annee, mois, deviseAffichage) {
    const { caisse, banque, manuelles } = await getEcrituresBudget(annee, mois);
    const tousLesPostes = await db.postes_budgetaires.toArray();
    const nomParId = {};
    tousLesPostes.forEach(p => { nomParId[p.id] = p.nom; });
    const postesRevenus = tousLesPostes.filter(p => p.type === 'entree' && p.actif && !p.systeme);
    let total = 0;

    for (const m of caisse) {
        if (m.type !== 'entree' || POSTES_EXCLUS_BUDGET.includes(m.poste) || !postesRevenus.some(p => p.nom === m.poste)) continue;
        total += (deviseAffichage === 'CDF' ? (m.montantCdf || 0) : (m.montantUsd || 0));
    }
    for (const m of banque) {
        if (m.type !== 'entree') continue;
        const nom = nomParId[m.posteId];
        if (!nom || POSTES_EXCLUS_BUDGET.includes(nom) || !postesRevenus.some(p => p.nom === nom)) continue;
        total += (deviseAffichage === 'CDF' ? (m.montantCdf || 0) : (m.montantUsd || 0));
    }
    for (const m of manuelles) {
        if (m.type !== 'entree' || POSTES_EXCLUS_BUDGET.includes(m.poste) || !postesRevenus.some(p => p.nom === m.poste)) continue;
        total += (deviseAffichage === 'CDF' ? (m.montantCdf || 0) : (m.montantUsd || 0));
    }
    return total;
}

export async function getRevenusReelles(annee, mois, deviseAffichage) {
    return getRevenusReelsUnifies(annee, mois, deviseAffichage);
}

// ==================== VENTES FACTURÉES (Taux Quotidien) ====================
async function getFacturesPeriode(debutStr, finStr) {
    const toutes = await db.factures.where('date').between(debutStr, finStr, true, true).toArray();
    return toutes.filter(f => !f.annulee);
}

export async function getVentesFacturees(annee, mois) {
    const debut = new Date(annee, mois - 1, 1);
    const fin = new Date(annee, mois, 0, 23, 59, 59);
    const debutStr = debut.toISOString().slice(0, 10);
    const finStr = fin.toISOString().slice(0, 10);

    const factures = await getFacturesPeriode(debutStr, finStr);
    const conditionnements = await db.conditionnements.toArray();
    const capMap = {};
    conditionnements.forEach(c => { capMap[c.id] = c.capaciteL || 0; });

    let caCDF = 0, caUSD = 0;
    let caHuileCDF = 0, caHuileUSD = 0;
    let caAutreCDF = 0, caAutreUSD = 0;
    let volumeL = 0;

    for (const f of factures) {
        const tauxJour = await getTauxPourDate(f.date); // TAUX QUOTIDIEN
        const caFactureCDF = convertir(f.totalHT, f.devise, 'CDF', tauxJour);
        const caFactureUSD = convertir(f.totalHT, f.devise, 'USD', tauxJour);

        caCDF += caFactureCDF;
        caUSD += caFactureUSD;

        if (f.typeFacture === 'autre') {
            caAutreCDF += caFactureCDF;
            caAutreUSD += caFactureUSD;
        } else {
            caHuileCDF += caFactureCDF;
            caHuileUSD += caFactureUSD;
        }

        if (f.typeFacture !== 'autre') {
            const lignes = await db.facture_lignes.where('factureId').equals(f.id).toArray();
            for (const l of lignes) {
                if (l.conditionnementId && capMap[l.conditionnementId]) volumeL += (l.quantite || 0) * capMap[l.conditionnementId];
            }
        }
    }
    return {
        caCDF, caUSD,
        caHuileCDF, caHuileUSD,
        caAutreCDF, caAutreUSD,
        volumeL, nbFactures: factures.length,
        prixMoyenCDF: volumeL > 0 ? caHuileCDF / volumeL : 0,
        prixMoyenUSD: volumeL > 0 ? caHuileUSD / volumeL : 0
    };
}

export async function getVentesFactureesCumul(annee, jusquMois) {
    let caCDF = 0, caUSD = 0;
    let caHuileCDF = 0, caHuileUSD = 0;
    let caAutreCDF = 0, caAutreUSD = 0;
    let volumeL = 0, nbFactures = 0;
    for (let m = 1; m <= jusquMois; m++) {
        const v = await getVentesFacturees(annee, m);
        caCDF += v.caCDF; caUSD += v.caUSD;
        caHuileCDF += v.caHuileCDF; caHuileUSD += v.caHuileUSD;
        caAutreCDF += v.caAutreCDF; caAutreUSD += v.caAutreUSD;
        volumeL += v.volumeL; nbFactures += v.nbFactures;
    }
    return {
        caCDF, caUSD,
        caHuileCDF, caHuileUSD,
        caAutreCDF, caAutreUSD,
        volumeL, nbFactures,
        prixMoyenCDF: volumeL > 0 ? caHuileCDF / volumeL : 0,
        prixMoyenUSD: volumeL > 0 ? caHuileUSD / volumeL : 0
    };
}

export async function getVentesFactureesAnnee(annee) { return getVentesFactureesCumul(annee, 12); }

export async function getVentesFactureesMensuelles(annee) {
    const resultats = [];
    for (let m = 1; m <= 12; m++) {
        const v = await getVentesFacturees(annee, m);
        resultats.push({ mois: m, ...v });
    }
    return resultats;
}

// ==================== DÉBITEURS (Taux Quotidien) ====================
// Encours À FIN DE MOIS des factures émises DANS ce mois (= "nouveaux impayés du mois").
// Les paiements reçus après la fin du mois sont ignorés → snapshot historique correct.
export async function getMontantNonSolde(annee, mois) {
    const debut = new Date(annee, mois - 1, 1);
    const fin = new Date(annee, mois, 0, 23, 59, 59);
    const debutStr = debut.toISOString().slice(0, 10);
    const finStr = fin.toISOString().slice(0, 10);
    const factures = await getFacturesPeriode(debutStr, finStr);

    let totalCDF = 0, totalUSD = 0, nbFacturesNonSoldees = 0;

    for (const f of factures) {
        // Paiements reçus AVANT/AU dernier jour du mois analysé
        const paye = await getMontantPayeFactureAvantDate(f.id, finStr);
        const reste = (f.totalHT || 0) - paye;
        if (reste > 0.01) {
            const tauxJour = await getTauxPourDate(f.date);
            totalCDF += convertir(reste, f.devise, 'CDF', tauxJour);
            totalUSD += convertir(reste, f.devise, 'USD', tauxJour);
            nbFacturesNonSoldees++;
        }
    }
    return { totalCDF, totalUSD, nbFacturesNonSoldees };
}

// ✨ Vrai encours cumulé à fin M : toutes les factures émises depuis le 1er janvier
// (voire N-1 si non soldées) dont le reste dû à fin M est > 0. Ce chiffre redescend
// quand les clients paient → contrairement à l'ancien cumul naïf.
export async function getMontantNonSoldeCumul(annee, jusquMois) {
    const fin = new Date(annee, jusquMois, 0, 23, 59, 59);
    const finStr = fin.toISOString().slice(0, 10);
    // On remonte à N-1 pour capter les créances antérieures non encore soldées
    const debutStr = `${annee - 1}-01-01`;

    const toutes = await db.factures.where('date').between(debutStr, finStr, true, true).toArray();
    const factures = toutes.filter(f => !f.annulee);

    let totalCDF = 0, totalUSD = 0, nbFacturesNonSoldees = 0;

    for (const f of factures) {
        const paye = await getMontantPayeFactureAvantDate(f.id, finStr);
        const reste = (f.totalHT || 0) - paye;
        if (reste > 0.01) {
            const tauxJour = await getTauxPourDate(f.date);
            totalCDF += convertir(reste, f.devise, 'CDF', tauxJour);
            totalUSD += convertir(reste, f.devise, 'USD', tauxJour);
            nbFacturesNonSoldees++;
        }
    }
    return { totalCDF, totalUSD, nbFacturesNonSoldees };
}

export async function getMontantNonSoldeAnnee(annee) { return getMontantNonSoldeCumul(annee, 12); }

// ==================== TOP CLIENTS (Taux Quotidien) ====================
export async function getTopClientsMois(annee, mois, limite = 5) {
    const debut = new Date(annee, mois - 1, 1);
    const fin = new Date(annee, mois, 0, 23, 59, 59);
    const debutStr = debut.toISOString().slice(0, 10);
    const finStr = fin.toISOString().slice(0, 10);
    const factures = await getFacturesPeriode(debutStr, finStr);
    const conditionnements = await db.conditionnements.toArray();
    const capMap = {};
    conditionnements.forEach(c => { capMap[c.id] = c.capaciteL || 0; });
    const parClient = {};

    for (const f of factures) {
        if (!f.clientId) continue;
        if (!parClient[f.clientId]) parClient[f.clientId] = { clientId: f.clientId, caCDF: 0, caUSD: 0, volumeL: 0 };
        const tauxJour = await getTauxPourDate(f.date); // TAUX QUOTIDIEN
        parClient[f.clientId].caCDF += convertir(f.totalHT, f.devise, 'CDF', tauxJour);
        parClient[f.clientId].caUSD += convertir(f.totalHT, f.devise, 'USD', tauxJour);

        if (f.typeFacture !== 'autre') {
            const lignes = await db.facture_lignes.where('factureId').equals(f.id).toArray();
            for (const l of lignes) {
                if (l.conditionnementId && capMap[l.conditionnementId]) parClient[f.clientId].volumeL += (l.quantite || 0) * capMap[l.conditionnementId];
            }
        }
    }
    const clients = await db.clients.toArray();
    const nomParId = {};
    clients.forEach(c => { nomParId[c.id] = c.nom; });

    return Object.values(parClient).map(c => ({ ...c, nom: nomParId[c.clientId] || 'Inconnu' })).sort((a, b) => b.caCDF - a.caCDF).slice(0, limite);
}

export async function getTopClientsCumul(annee, jusquMois, limite = 5) {
    const debutStr = `${annee}-01-01`;
    const fin = new Date(annee, jusquMois, 0, 23, 59, 59);
    const finStr = fin.toISOString().slice(0, 10);
    const factures = await getFacturesPeriode(debutStr, finStr);
    const conditionnements = await db.conditionnements.toArray();
    const capMap = {};
    conditionnements.forEach(c => { capMap[c.id] = c.capaciteL || 0; });
    const parClient = {};

    for (const f of factures) {
        if (!f.clientId) continue;
        if (!parClient[f.clientId]) parClient[f.clientId] = { clientId: f.clientId, caCDF: 0, caUSD: 0, volumeL: 0 };
        const tauxJour = await getTauxPourDate(f.date); // TAUX QUOTIDIEN
        parClient[f.clientId].caCDF += convertir(f.totalHT, f.devise, 'CDF', tauxJour);
        parClient[f.clientId].caUSD += convertir(f.totalHT, f.devise, 'USD', tauxJour);

        if (f.typeFacture !== 'autre') {
            const lignes = await db.facture_lignes.where('factureId').equals(f.id).toArray();
            for (const l of lignes) {
                if (l.conditionnementId && capMap[l.conditionnementId]) parClient[f.clientId].volumeL += (l.quantite || 0) * capMap[l.conditionnementId];
            }
        }
    }
    const clients = await db.clients.toArray();
    const nomParId = {};
    clients.forEach(c => { nomParId[c.id] = c.nom; });

    return Object.values(parClient).map(c => ({ ...c, nom: nomParId[c.clientId] || 'Inconnu' })).sort((a, b) => b.caCDF - a.caCDF).slice(0, limite);
}

// ==================== COMPATIBILITÉ BUDGET (Gardé en CDF) ====================
export async function getMouvementsBudget(annee, mois) {
    const data = await getEcrituresBudget(annee, mois);
    const filterPoste = (posteNom) => !POSTES_EXCLUS_BUDGET.includes(posteNom);
    return { caisse: data.caisse.filter(m => filterPoste(m.poste)), banque: data.banque, manuelles: data.manuelles.filter(m => filterPoste(m.poste)) };
}

export async function getBudgetMensuelDepenses(annee, mois) {
    const budgetVersion = (await db.budget_versions.where('annee').equals(annee).reverse().sortBy('version'))[0];
    if (!budgetVersion) return 0;
    const budgetData = budgetVersion.donnees;
    const tousLesPostes = await db.postes_budgetaires.toArray();
    const nomParId = {};
    tousLesPostes.forEach(p => { nomParId[p.id] = p.nom; });
    const postesDepenses = tousLesPostes.filter(p => p.type === 'sortie' && p.actif && !p.systeme);
    let total = 0;
    for (const poste of postesDepenses) {
        const posteIdDansBudget = Object.keys(budgetData).find(id => nomParId[id] === poste.nom);
        if (posteIdDansBudget) total += (budgetData[posteIdDansBudget] || Array(12).fill(0))[mois - 1] || 0;
    }
    return total;
}

export async function getBudgetMensuelRevenus(annee, mois) {
    const budgetVersion = (await db.budget_versions.where('annee').equals(annee).reverse().sortBy('version'))[0];
    if (!budgetVersion) return 0;
    const budgetData = budgetVersion.donnees;
    const tousLesPostes = await db.postes_budgetaires.toArray();
    const nomParId = {};
    tousLesPostes.forEach(p => { nomParId[p.id] = p.nom; });
    const postesRevenus = tousLesPostes.filter(p => p.type === 'entree' && p.actif && !p.systeme);
    let total = 0;
    for (const poste of postesRevenus) {
        const posteIdDansBudget = Object.keys(budgetData).find(id => nomParId[id] === poste.nom);
        if (posteIdDansBudget) total += (budgetData[posteIdDansBudget] || Array(12).fill(0))[mois - 1] || 0;
    }
    return total;
}

// ==================== ★ NOUVEAU : HELPERS DASHBOARD ====================

/** Retourne les 12 valeurs mensuelles d'un objectif (vendeur_id = null). */
export async function getObjectifMensuel(annee, domaine, vendeurId = null) {
    const objs = await db.objectifs_mensuels.where({ annee, domaine }).toArray();
    const obj = objs.find(o => (o.vendeur_id ?? null) === vendeurId);
    return obj?.donnees || Array(12).fill(0);
}

/** Catégories analytiques (achat/production/vente/admin) configurables. */
export async function getCategoriesAnalytiques() {
    const reg = await db.reglages.where('cle').equals('categories_analytiques').first();
    return reg?.valeur || [
        { code: 'achat', label: 'Achats', couleur: '#0d6efd' },
        { code: 'production', label: 'Production', couleur: '#fd7e14' },
        { code: 'vente', label: 'Vente', couleur: '#28a745' },
        { code: 'admin', label: 'Administration', couleur: '#6c757d' }
    ];
}

/** Paramètres analytiques d'un projet pour une année. */
export async function getParametresAnalytiques(projetId, annee) {
    if (!projetId) return [];
    return db.parametres_analytiques.where('[projetId+annee]').equals([projetId, annee]).toArray();
}

/** Charge les 12 mois de mouvements budgétaires (pour le suivi budget). */
export async function getMouvementsBudget12Mois(annee) {
    const result = {};
    for (let m = 1; m <= 12; m++) {
        result[m] = await getMouvementsBudget(annee, m);
    }
    return result;
}

/** Solde d'ouverture trésorerie : clôture N-1 (caisses + banques) sinon null. */
export async function calculerSoldeOuverture(annee, deviseAffichage) {
    const anneePrec = annee - 1;
    const dateFinPrec = `${anneePrec}-12-31`;
    const dateDebut = `${annee}-01-01`;

    let tauxDebut;
    try {
        tauxDebut = await getTauxPourDate(dateDebut);
    } catch (e) { tauxDebut = 1000; }

    const caisses = await db.caisses.toArray();
    const comptes = await db.comptes_bancaires.toArray();
    let totalCDF = 0, totalUSD = 0;

    for (const caisse of caisses) {
        const mvts = await db.mouvementsCaisse
            .where('caisseId').equals(caisse.id)
            .filter(m => m.date <= dateFinPrec && m.status === 'validé' && !m.annule)
            .toArray();
        for (const mvt of mvts) {
            if (mvt.devise === 'CDF') totalCDF += (mvt.type === 'entree' ? mvt.montant : -mvt.montant);
            else totalUSD += (mvt.type === 'entree' ? mvt.montant : -mvt.montant);
        }
    }
    for (const compte of comptes) {
        const mvts = await db.mouvements_bancaires
            .where('compte_id').equals(compte.id)
            .filter(m => m.date_operation <= dateFinPrec && m.statut === 'valide')
            .toArray();
        let solde = compte.solde_initial || 0;
        for (const mvt of mvts) solde += (mvt.type === 'credit' ? mvt.montant : -mvt.montant);
        if (compte.devise === 'CDF') totalCDF += solde;
        else totalUSD += solde;
    }

    if (deviseAffichage === 'CDF') return totalCDF + totalUSD * tauxDebut;
    return (totalCDF / tauxDebut) + totalUSD;
}