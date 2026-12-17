import { db } from '../db';

export async function getTauxPourDate(dateStr) {
    if (!dateStr) dateStr = new Date().toISOString().slice(0, 10);

    const exact = await db.taux_change.where('date').equals(dateStr).first();
    if (exact) return exact.taux;

    const before = await db.taux_change.where('date').below(dateStr).last();
    const after = await db.taux_change.where('date').above(dateStr).first();

    // Si on a un taux avant et un taux après, on prend le plus proche
    if (before && after) {
        const target = new Date(dateStr).getTime();
        const distBefore = target - new Date(before.date).getTime();
        const distAfter = new Date(after.date).getTime() - target;
        return distBefore <= distAfter ? before.taux : after.taux;
    }
    if (before) return before.taux;
    if (after) return after.taux;

    // Fallback final
    return 1000;
}

export async function convertirMontants(montant, deviseSource, dateStr) {
    const taux = await getTauxPourDate(dateStr);
    let montant_cdf = 0, montant_usd = 0;
    if (deviseSource === 'CDF') {
        montant_cdf = montant;
        montant_usd = montant / taux;
    } else {
        montant_usd = montant;
        montant_cdf = montant * taux;
    }
    return { montant_cdf, montant_usd };
}

export async function recalculerEcrituresDate(dateStr, nouveauTaux) {
    const mouvementsCaisse = await db.mouvementsCaisse.where('date').equals(dateStr).toArray();
    for (let mvt of mouvementsCaisse) {
        let montant_cdf, montant_usd;
        if (mvt.devise === 'CDF') {
            montant_cdf = mvt.montant;
            montant_usd = mvt.montant / nouveauTaux;
        } else {
            montant_usd = mvt.montant;
            montant_cdf = mvt.montant * nouveauTaux;
        }
        await db.mouvementsCaisse.update(mvt.id, { montant_cdf, montant_usd });
    }

    const mouvementsBanque = await db.mouvements_bancaires.where('date_operation').equals(dateStr).toArray();
    for (let mvt of mouvementsBanque) {
        let montant_cdf, montant_usd;
        if (mvt.devise === 'CDF') {
            montant_cdf = mvt.montant;
            montant_usd = mvt.montant / nouveauTaux;
        } else {
            montant_usd = mvt.montant;
            montant_cdf = mvt.montant * nouveauTaux;
        }
        await db.mouvements_bancaires.update(mvt.id, { montant_cdf, montant_usd });
    }

    const ecrituresManuelles = await db.ecritures_manuelles.where('date').equals(dateStr).toArray();
    for (let mvt of ecrituresManuelles) {
        let montant_cdf, montant_usd;
        if (mvt.devise === 'CDF') {
            montant_cdf = mvt.montant;
            montant_usd = mvt.montant / nouveauTaux;
        } else {
            montant_usd = mvt.montant;
            montant_cdf = mvt.montant * nouveauTaux;
        }
        await db.ecritures_manuelles.update(mvt.id, { montant_cdf, montant_usd });
    }

    // ✅ Recalcul des statuts de paiement des factures (Strategy A) :
    //    un changement de taux rend le statut stocké obsolète, on le réaligne.
    await recalculerStatutsFactures();
}

// ============================================================
// Strategy A — recalcul des paiements à la lecture
// ============================================================

/**
 * Convertit un montant d'une devise vers la devise d'une facture,
 * au taux de la date indiquée (cascade via getTauxPourDate).
 * Sert pour les paiements : convertit chaque paiement dans la devise
 * de la facture au taux du JOUR DU PAIEMENT (pas de la facture).
 */
export async function convertToFactureCurrency(montant, deviseFrom, deviseFacture, dateStr) {
    if (deviseFrom === deviseFacture) return montant;
    const taux = await getTauxPourDate(dateStr);
    if (deviseFacture === 'CDF') return montant * taux;
    return montant / taux;
}

/**
 * Total payé sur une facture, EN DEVISE FACTURE, recalculé depuis les
 * paiements bruts (Strategy A). Robuste aux ajouts/modifs de taux
 * a posteriori et aux corrections de montant de mouvement.
 * Filtre les mouvements annulés ou remplacés par correction.
 */
export async function totalPayeFacture(factureId, factureDevise) {
    const paiements = await db.mouvementsCaisse
        .where({ factureId, type: 'entree', status: 'validé' })
        .toArray();
    let total = 0;
    for (const p of paiements) {
        if (p.annule || p.remplaceParCorrection) continue;
        total += await convertToFactureCurrency(p.montant, p.devise, factureDevise, p.date);
    }
    return total;
}

/**
 * Variante à partir de paiements déjà chargés (évite une requête).
 */
export async function totalPayeFactureFromPaiements(paiements, factureDevise) {
    let total = 0;
    for (const p of paiements) {
        if (p.annule || p.remplaceParCorrection) continue;
        total += await convertToFactureCurrency(p.montant, p.devise, factureDevise, p.date);
    }
    return total;
}

/**
 * Recalcule le statut de paiement des factures ayant au moins un paiement validé.
 * Appelé automatiquement quand un taux change (via recalculerEcrituresDate)
 * ou manuellement si besoin.
 */
export async function recalculerStatutsFactures() {
    const tousPaiements = await db.mouvementsCaisse
        .where('type').equals('entree')
        .and(m => !!m.factureId && m.status === 'validé' && !m.annule && !m.remplaceParCorrection)
        .toArray();
    const factureIds = [...new Set(tousPaiements.map(p => p.factureId))];
    const factures = (await Promise.all(factureIds.map(id => db.factures.get(id)))).filter(Boolean);

    for (const f of factures) {
        const totalPaye = await totalPayeFacture(f.id, f.devise);
        let nouveauStatut = 'en_attente';
        if (totalPaye >= (f.totalHT || 0) - 0.01) nouveauStatut = 'payée';
        else if (totalPaye > 0.01) nouveauStatut = 'partiel';
        if (f.statutPaiement !== nouveauStatut) {
            await db.factures.update(f.id, { statutPaiement: nouveauStatut });
        }
    }
}