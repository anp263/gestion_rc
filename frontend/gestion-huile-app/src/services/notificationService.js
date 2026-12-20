// src/services/notificationService.js
import { db } from '../db';
import { getTauxPourDate } from '../utils/taux';

const CONFIG_PAR_DEFAUT = {
    facture_retard: {
        actif: true,
        destinataires: ['superviseur_vente', 'superviseur'],
        modele: 'Facture {numero} du client {client} en retard de {jours_retard} jours. Montant : {montant} {devise}.',
        seuils: {}
    },
    facture_livree_impayee: {
        actif: true,
        destinataires: ['superviseur_vente'],
        modele: 'Facture {numero} livrée mais impayée. Client : {client}.',
        seuils: {}
    },
    facture_paiement_partiel: {
        actif: true,
        destinataires: ['superviseur_vente'],
        modele: 'Paiement partiel reçu pour facture {numero}. Payé : {montant_paye} {devise}, reste : {reste_a_payer} {devise}.',
        seuils: {}
    },
    nouvelle_facture: {
        actif: true,
        destinataires: ['superviseur_vente'],
        modele: 'Nouvelle facture {numero} pour {client} d\'un montant de {total} {devise}.',
        seuils: {}
    },
    livraison_en_attente: {
        actif: true,
        destinataires: ['superviseur_vente', 'superviseur_huilerie'],
        modele: 'Livraison en attente pour facture {numero} (client {client}).',
        seuils: { jours_attente: 2 }
    },
    stock_faible: {
        actif: true,
        destinataires: ['superviseur_huilerie', 'superviseur'],
        modele: 'Stock faible : {contenant} sur {site} - Quantité restante : {quantite} (seuil : {seuil}).',
        seuils: { par_defaut: 10 }
    },
    stock_rupture: {
        actif: true,
        destinataires: ['superviseur_huilerie', 'superviseur'],
        modele: 'RUPTURE DE STOCK : {contenant} sur {site}.',
        seuils: {}
    },
    transfert_en_attente: {
        actif: true,
        destinataires: ['superviseur_huilerie'],
        modele: 'Transfert {numero} en attente depuis {jours_attente} jours.',
        seuils: { jours_attente: 2 }
    },
    ecart_inventaire: {
        actif: true,
        destinataires: ['superviseur'],
        modele: 'Écart d\'inventaire sur {site} : lot {lot}, contenant {contenant}. Théorique : {theorique}, Réel : {reel}.',
        seuils: {}
    },
    ecart_reconditionnement: {
        actif: true,
        destinataires: ['superviseur_huilerie'],
        modele: 'Perte lors du reconditionnement du {date} : {perte} L.',
        seuils: {}
    },
    ecart_transfert: {
        actif: true,
        destinataires: ['superviseur_huilerie', 'superviseur'],
        modele: 'Écart lors du transfert {numero} : {ecart} unités manquantes.',
        seuils: {}
    },
    semaine_non_cloturee: {
        actif: true,
        destinataires: ['caissier', 'superviseur'],
        modele: 'Semaine du {date_debut} non clôturée depuis {jours} jours.',
        seuils: { jours_attente: 3 }
    },
    ecart_caisse: {
        actif: true,
        destinataires: ['superviseur'],
        modele: 'Écart de caisse détecté : {caisse} - écart de {ecart} {devise}.',
        seuils: { seuil_ecart: 0 }
    },
    taux_extraction_bas: {
        actif: true,
        destinataires: ['superviseur_huilerie'],
        modele: 'Taux d\'extraction {type} faible ({taux}%) pour la semaine du {semaine}.',
        seuils: {
            taux_fruit_regime: 60,
            taux_huilerie: 22,
            taux_global: 20
        }
    },
    production_manquante: {
        actif: true,
        destinataires: ['superviseur_huilerie'],
        modele: 'Saisie de production manquante pour la semaine du {semaine}.',
        seuils: { jours_attente: 3 }
    },
    recolte_manquante: {
        actif: true,
        destinataires: ['superviseur_huilerie'],
        modele: 'Saisie de récolte manquante pour la semaine du {semaine}.',
        seuils: { jours_attente: 3 }
    },
    taux_change_manquant: {
        actif: true,
        destinataires: ['superviseur'],
        modele: 'Taux de change manquant pour le {date}.',
        seuils: {}
    },
    depassement_budget: {
        actif: true,
        destinataires: ['superviseur'],
        modele: 'Dépassement budgétaire : poste {poste} - mois {mois}/{annee} - prévu {prevu} {devise}, réalisé {realise} {devise}.',
        seuils: {}
    },
    stock_faible_carburant: {
        actif: true,
        destinataires: ['superviseur_huilerie', 'superviseur'],
        modele: 'Stock carburant faible : {type} sur {site} - {quantite} L restants (seuil {seuil}).',
        seuils: { par_defaut: 50 }
    },
    stock_faible_emballage: {
        actif: true,
        destinataires: ['superviseur_huilerie', 'superviseur'],
        modele: 'Stock emballage faible : {nom} sur {site} - {quantite} restant(s).',
        seuils: { par_defaut: 10 }
    },
    transfert_emballage_recu: {
        actif: true,
        destinataires: ['superviseur_huilerie'],
        modele: 'Nouveau transfert d\'emballage {numero} de {source} vers {destination}. Veuillez confirmer réception.'
    },
    transfert_emballage_confirme: {
        actif: true,
        destinataires: ['superviseur_huilerie'],
        modele: 'Transfert d\'emballage {numero} confirmé.'
    },
    presences_manquantes: {
        actif: true,
        destinataires: [],  // Sera complété automatiquement avec les responsables du département
        modele: 'Le suivi des présences du mois {mois}/{annee} n\'a pas été validé pour le département {departement}. Le paiement du solde de {travailleur} est bloqué.',
        seuils: {}
    }
};

let configCache = null;

// Convertit les anciens destinataires (noms de rôles) en IDs utilisateurs
async function migrerDestinataires(conf, utilisateurs) {
    if (!conf || !conf.destinataires) return conf;
    const nouveaux = [];
    for (const d of conf.destinataires) {
        // Si c'est déjà un ID utilisateur existant → on garde
        if (utilisateurs.some(u => u.id === d)) {
            nouveaux.push(d);
        } else {
            // Sinon c'est un ancien nom de rôle → on cherche les utilisateurs dont la fonction correspond
            const usersRole = utilisateurs.filter(u => u.role === d);
            for (const u of usersRole) {
                if (!nouveaux.includes(u.id)) nouveaux.push(u.id);
            }
        }
    }
    conf.destinataires = [...new Set(nouveaux)];
    return conf;
}

export async function getConfig() {
    if (configCache) return configCache;
    const reg = await db.reglages.where('cle').equals('notifications_config').first();
    let config;
    if (reg && reg.valeur) {
        config = reg.valeur;
    } else {
        config = JSON.parse(JSON.stringify(CONFIG_PAR_DEFAUT));
        await db.reglages.add({
            id: crypto.randomUUID(),
            cle: 'notifications_config',
            valeur: config
        });
    }

    // Migration : si des destinataires sont encore des noms de rôles (non-UUID), on les convertit
    const utilisateurs = await db.utilisateurs.toArray();
    let migrationNeeded = false;
    for (const type in config) {
        const conf = config[type];
        if (conf.destinataires && conf.destinataires.some(d => !utilisateurs.some(u => u.id === d))) {
            migrationNeeded = true;
            break;
        }
    }
    if (migrationNeeded) {
        for (const type in config) {
            config[type] = await migrerDestinataires(config[type], utilisateurs);
        }
        if (reg) {
            await db.reglages.update(reg.id, { valeur: config });
        } else {
            // Si la config vient d'être créée, on l'a déjà ajoutée sans migration
            await db.reglages.where('cle').equals('notifications_config').delete();
            await db.reglages.add({ id: crypto.randomUUID(), cle: 'notifications_config', valeur: config });
        }
        console.log('✅ Destinataires notifications migrés (rôles → utilisateurs)');
    }
    configCache = config;
    return configCache;
}

export async function envoyerMessageSysteme(type, contexte, destinataireSupplementaire = null) {
    const config = await getConfig();
    const conf = config[type];
    if (!conf || !conf.actif) return;

    let contenu = conf.modele;
    for (const [key, value] of Object.entries(contexte)) {
        contenu = contenu.replace(new RegExp(`{${key}}`, 'g'), value);
    }

    const destinataires = [...(conf.destinataires || [])];

    // Accepte un string OU un tableau
    const extras = Array.isArray(destinataireSupplementaire)
        ? destinataireSupplementaire
        : (destinataireSupplementaire ? [destinataireSupplementaire] : []);

    for (const userId of extras) {
        if (userId && userId !== 'system' && !destinataires.includes(userId)) {
            destinataires.push(userId);
        }
    }

    for (const userId of destinataires) {
        const message = {
            id: crypto.randomUUID(),
            expediteurId: 'system',
            destinataireId: userId,
            type: 'systeme',
            dateEnvoi: new Date().toISOString(),
            lu: false,
            titre: `[${type}]`,
            contenu,
            contexte: JSON.stringify(contexte)
        };
        await db.messages.add(message);
    }
}

/**
 * Envoie une notification de présences manquantes à :
 *  - les utilisateurs ayant `travailleursDepartements[departement] === 'ecriture'`
 *  - les destinataires configurés pour `presences_manquantes` dans Settings
 * Limite : 1 notification par jour par (travailleur, destinataire) pour éviter le spam.
 */
export async function notifierPresencesManquantes(departement, annee, mois, travailleur, moisLibelle) {
    const config = await getConfig();
    const conf = config.presences_manquantes;
    if (!conf || !conf.actif) return;

    // 1. Trouver les responsables du département
    const utilisateurs = await db.utilisateurs.toArray();
    const responsablesDept = utilisateurs
        .filter(u => u.travailleursDepartements && u.travailleursDepartements[departement] === 'ecriture')
        .map(u => u.id);

    const destinataires = [...new Set([...(conf.destinataires || []), ...responsablesDept])];
    if (destinataires.length === 0) return;

    // 2. Anti-spam : ne pas envoyer plus d'1 notification par jour par destinataire
    const aujourdhui = new Date().toISOString().slice(0, 10);
    const messagesExistants = await db.messages
        .filter(m => m.type === 'systeme'
            && (m.titre || '').startsWith('[presences_manquantes]')
            && (m.dateEnvoi || '').startsWith(aujourdhui))
        .toArray();

    let contenu = conf.modele;
    contenu = contenu.replace(/{departement}/g, departement);
    contenu = contenu.replace(/{annee}/g, annee);
    contenu = contenu.replace(/{mois}/g, moisLibelle);
    contenu = contenu.replace(/{travailleur}/g, `${travailleur.nom} ${travailleur.prenom}`);

    for (const userId of destinataires) {
        const dejaEnvoye = messagesExistants.some(m => m.destinataireId === userId && (m.contexte || '').includes(`"travailleurId":"${travailleur.id}"`));
        if (dejaEnvoye) continue;

        await db.messages.add({
            id: crypto.randomUUID(),
            expediteurId: 'system',
            destinataireId: userId,
            type: 'systeme',
            dateEnvoi: new Date().toISOString(),
            lu: false,
            titre: '[presences_manquantes]',
            contenu,
            contexte: JSON.stringify({ departement, annee, mois, travailleurId: travailleur.id })
        });
    }
}

export async function envoyerMessageDirect(expediteurId, destinataireId, titre, contenu) {
    const message = {
        id: crypto.randomUUID(),
        expediteurId,
        destinataireId,
        type: 'direct',
        dateEnvoi: new Date().toISOString(),
        lu: false,
        titre,
        contenu
    };
    await db.messages.add(message);
    return message;
}

export async function getMessagesNonLusCount(user) {
    if (!user) return 0;
    // On récupère tous les messages et on filtre manuellement
    // pour éviter les erreurs d'indexation si "lu" est mal formaté
    const messages = await db.messages.toArray();
    return messages.filter(msg =>
        !msg.lu && ((msg.destinataireRole === user.role) || (msg.destinataireId === user.id))
    ).length;
}

// ============================================================
// VÉRIFICATIONS PÉRIODIQUES
// ============================================================

export async function verifierTousLesMessages() {
    await verifierStocksFaibles();
    await verifierSemainesNonCloturees();
    await verifierTauxChangeManquants();
    await verifierTransfertsEnAttente();
    await verifierProductionsManquantes();
    await verifierRecoltesManquantes();
    await verifierDepassementsBudget();
    await verifierTauxExtractionBas();
    await verifierLivraisonsEnAttente();
    await verifierFacturesEnRetard();
    await genererPrimesBonusAutomatiques();
}

// ============================================================
// GÉNÉRATION AUTOMATIQUE DES PRIMES DE BONUS
// ============================================================
/**
 * À chaque fin de mois, génère automatiquement les primes de bonus
 * pour tous les vendeurs ayant atteint leurs objectifs le mois précédent.
 * Idempotent : si une prime existe déjà pour un vendeur/mois, on ne recrée pas.
 */
export async function genererPrimesBonusAutomatiques() {
    const maintenant = new Date();
    // On génère pour le mois précédent
    const moisPrec = new Date(maintenant.getFullYear(), maintenant.getMonth() - 1, 1);
    const annee = moisPrec.getFullYear();
    const mois = moisPrec.getMonth() + 1;

    const conditionnements = await db.conditionnements.toArray();
    const capMap = {};
    conditionnements.forEach(c => { capMap[c.id] = c.capaciteL || 0; });

    // Récupérer les vendeurs (utilisateurs avec perm clients en écriture et liés à un travailleur)
    const utilisateurs = await db.utilisateurs.toArray();
    const vendeurs = [];
    for (const u of utilisateurs) {
        if (!u.travailleur_id) continue;
        const perms = u.permissions || {};
        // ✅ clientsFactures (nouveau) avec fallback clients (legacy)
        const level = perms.clientsFactures || perms.clients || 'aucun';
        if (level === 'ecriture' || level === 'ecriture_apres_cloture') {
            vendeurs.push(u);
        }
    }

    for (const vendeur of vendeurs) {
        // Si une prime existe déjà pour ce vendeur/mois, on ne recrée pas
        const existante = await db.primes
            .where('travailleur_id').equals(vendeur.travailleur_id)
            .filter(p => p.annee === annee && p.mois === mois)
            .first();
        if (existante) continue;

        const debut = new Date(annee, mois - 1, 1);
        const fin = new Date(annee, mois, 0, 23, 59, 59);
        const debutStr = debut.toISOString().slice(0, 10);
        const finStr = fin.toISOString().slice(0, 10);

        const paiementsMois = await db.mouvementsCaisse
            .where('date').between(debutStr, finStr, true, true)
            .and(m => m.type === 'entree' && m.status === 'validé')
            .toArray();

        let caEncaisse = 0;
        let volEncaisse = 0;
        const facturesTraitees = new Set();

        // ✅ Lire la devise des objectifs Bonus* du vendeur
        const objVolMinRec = await db.objectifs_mensuels.where('annee').equals(annee)
            .filter(o => o.domaine === 'BonusVolumeMin' && o.vendeur_id === vendeur.id).first();
        const objPrixMinRec = await db.objectifs_mensuels.where('annee').equals(annee)
            .filter(o => o.domaine === 'BonusPrixMin' && o.vendeur_id === vendeur.id).first();
        const objBonusLRec = await db.objectifs_mensuels.where('annee').equals(annee)
            .filter(o => o.domaine === 'BonusParLitre' && o.vendeur_id === vendeur.id).first();
        const bonusDevise = objBonusLRec?.devise || objPrixMinRec?.devise || 'CDF';

        // ✅ Option A strict : uniquement factures ENTIÈREMENT payées
        for (const p of paiementsMois) {
            if (!p.factureId) continue;
            const facture = await db.factures.get(p.factureId);
            if (!facture || facture.vendeurId !== vendeur.id) continue;
            if (facturesTraitees.has(p.factureId)) continue;
            facturesTraitees.add(p.factureId);

            const tousPaiements = await db.mouvementsCaisse
                .where({ factureId: p.factureId, type: 'entree', status: 'validé' })
                .toArray();
            let totalPaye = 0;
            for (const x of tousPaiements) {
                if (x.annule || x.remplaceParCorrection) continue;
                const tx = await getTauxPourDate(x.date);
                totalPaye += x.devise === facture.devise
                    ? x.montant
                    : (facture.devise === 'CDF' ? x.montant * tx : x.montant / tx);
            }
            if (totalPaye < facture.totalHT - 0.01) continue;

            // Facture entièrement payée → compte totalHT converti au taux de la FACTURE
            const txFacture = await getTauxPourDate(facture.date);
            caEncaisse += facture.devise === bonusDevise
                ? facture.totalHT
                : (bonusDevise === 'CDF' ? facture.totalHT * txFacture : facture.totalHT / txFacture);

            if (facture.typeFacture !== 'autre') {
                const lignes = await db.facture_lignes.where('factureId').equals(facture.id).toArray();
                for (const l of lignes) {
                    if (l.conditionnementId && capMap[l.conditionnementId]) {
                        volEncaisse += (l.quantite || 0) * capMap[l.conditionnementId];
                    }
                }
            }
        }

        const prixL = volEncaisse > 0 ? caEncaisse / volEncaisse : 0;

        // Objectifs du vendeur pour ce mois
        const getObjVendeur = async (domaine) => {
            const arr = await db.objectifs_mensuels
                .where('annee').equals(annee)
                .filter(o => o.domaine === domaine && o.vendeur_id === vendeur.id)
                .toArray();
            return arr[0]?.donnees?.[mois - 1] || 0;
        };
        const objVolMin = await getObjVendeur('BonusVolumeMin');
        const objPrixMin = await getObjVendeur('BonusPrixMin');
        const objBonusL = await getObjVendeur('BonusParLitre');

        let bonus = 0;
        if (objVolMin > 0 && volEncaisse >= objVolMin && prixL >= objPrixMin) {
            bonus = (volEncaisse - objVolMin) * objBonusL;
        }

        if (bonus > 0) {
            // ✅ Prime stockée dans la devise de l'objectif (bonusDevise)
            //    Le taux de conversion vers USD/CDF sera appliqué au JOUR DU PAIEMENT (Caisses.vue)
            const montantArrondi = bonusDevise === 'USD'
                ? Math.round(bonus * 100) / 100
                : Math.round(bonus);
            await db.primes.add({
                id: crypto.randomUUID(),
                travailleur_id: vendeur.travailleur_id,
                annee, mois,
                montant: montantArrondi,
                devise: bonusDevise,
                libelle: `Bonus ventes ${new Date(annee, mois - 1).toLocaleDateString('fr-FR', { month: 'long', year: '2-digit' })}`,
                payee: false,
                source: 'auto'
            });
            console.log(`💰 Prime bonus générée pour ${vendeur.nom} : ${montantArrondi} ${bonusDevise}`);
        }
    }
}

// ============================================================
// AUTRES VÉRIFICATIONS
// ============================================================
async function verifierStocksFaibles() {
    const config = await getConfig();
    const stocks = await db.stocks.toArray();
    const typesContenants = await db.typesContenants?.toArray() || [];
    const sites = await db.sites.toArray();
    const seuil = config.stock_faible?.seuils?.par_defaut || 10;

    const messagesSysteme = await db.messages.where('type').equals('systeme').toArray();
    const unJourAvant = Date.now() - 24 * 3600 * 1000;

    for (const stock of stocks) {
        const tc = typesContenants.find(t => t.id === stock.typeContenantId);
        const site = sites.find(s => s.id === stock.siteId);
        if (!tc || !site) continue;

        if (stock.quantite <= seuil) {
            const typeMsg = stock.quantite === 0 ? 'stock_rupture' : 'stock_faible';
            const recent = messagesSysteme.filter(msg =>
                msg.titre.includes(typeMsg) && new Date(msg.dateEnvoi).getTime() > unJourAvant
            ).length;
            if (recent > 0) continue;

            await envoyerMessageSysteme(typeMsg, {
                contenant: tc.nom,
                site: site.nom,
                quantite: stock.quantite,
                seuil
            });
        }
    }
}

async function verifierSemainesNonCloturees() {
    const config = await getConfig();
    if (!config.semaine_non_cloturee?.actif) return;
    const joursAttente = config.semaine_non_cloturee.seuils?.jours_attente || 3;

    const semaines = await db.semaines_caisse.where('estCloturee').equals(false).toArray();
    const aujourdhui = new Date();
    const messagesSysteme = await db.messages.where('type').equals('systeme').toArray();
    const unJourAvant = Date.now() - 24 * 3600 * 1000;

    for (const semaine of semaines) {
        const dateDebut = new Date(semaine.dateDebut);
        const diffJours = Math.floor((aujourdhui - dateDebut) / (1000 * 3600 * 24));
        if (diffJours >= joursAttente) {
            const recent = messagesSysteme.filter(msg =>
                msg.contenu.includes(semaine.dateDebut) && new Date(msg.dateEnvoi).getTime() > unJourAvant
            ).length;
            if (recent > 0) continue;
            await envoyerMessageSysteme('semaine_non_cloturee', {
                date_debut: semaine.dateDebut,
                jours: diffJours
            });
        }
    }
}

async function verifierTauxChangeManquants() {
    const config = await getConfig();
    if (!config.taux_change_manquant?.actif) return;
    const aujourdhui = new Date();
    aujourdhui.setHours(0, 0, 0, 0);
    const dateStr = aujourdhui.toISOString().slice(0, 10);
    const taux = await db.taux_change.where('date').equals(dateStr).first();
    if (!taux) {
        await envoyerMessageSysteme('taux_change_manquant', { date: dateStr });
    }
}

async function verifierTransfertsEnAttente() {
    const config = await getConfig();
    if (!config.transfert_en_attente?.actif) return;
    const joursAttente = config.transfert_en_attente.seuils?.jours_attente || 2;

    const transferts = await db.transferts.where('statut').equals('en cours').toArray();
    const aujourdhui = new Date();

    for (const transfert of transferts) {
        const dateCreation = new Date(transfert.dateCreation);
        const diffJours = Math.floor((aujourdhui - dateCreation) / (1000 * 3600 * 24));
        if (diffJours >= joursAttente) {
            await envoyerMessageSysteme('transfert_en_attente', {
                numero: transfert.numero,
                jours_attente: diffJours
            });
        }
    }
}

async function verifierProductionsManquantes() {
    const config = await getConfig();
    if (!config.production_manquante?.actif) return;
    const joursAttente = config.production_manquante.seuils?.jours_attente || 3;

    const toutesSemaines = await db.semaines_production.toArray();
    const aujourdhui = new Date();
    const lundiCourant = new Date(aujourdhui);
    lundiCourant.setDate(aujourdhui.getDate() - (aujourdhui.getDay() === 0 ? 6 : aujourdhui.getDay() - 1));
    lundiCourant.setHours(0, 0, 0, 0);
    const dateDebutCourante = lundiCourant.toISOString().slice(0, 10);

    const semaineExistante = toutesSemaines.find(s => s.dateDebut === dateDebutCourante);
    if (!semaineExistante) {
        const diffJours = Math.floor((aujourdhui - lundiCourant) / (1000 * 3600 * 24));
        if (diffJours >= joursAttente) {
            await envoyerMessageSysteme('production_manquante', {
                semaine: new Date(dateDebutCourante).toLocaleDateString('fr-FR')
            });
        }
    }
}

async function verifierRecoltesManquantes() {
    const config = await getConfig();
    if (!config.recolte_manquante?.actif) return;
    const joursAttente = config.recolte_manquante.seuils?.jours_attente || 3;

    const toutesSemaines = await db.semaines_recolte.toArray();
    const aujourdhui = new Date();
    const lundiCourant = new Date(aujourdhui);
    lundiCourant.setDate(aujourdhui.getDate() - (aujourdhui.getDay() === 0 ? 6 : aujourdhui.getDay() - 1));
    lundiCourant.setHours(0, 0, 0, 0);
    const dateDebutCourante = lundiCourant.toISOString().slice(0, 10);

    const semaineExistante = toutesSemaines.find(s => s.dateDebut === dateDebutCourante);
    if (!semaineExistante) {
        const diffJours = Math.floor((aujourdhui - lundiCourant) / (1000 * 3600 * 24));
        if (diffJours >= joursAttente) {
            await envoyerMessageSysteme('recolte_manquante', {
                semaine: new Date(dateDebutCourante).toLocaleDateString('fr-FR')
            });
        }
    }
}

async function verifierDepassementsBudget() {
    const config = await getConfig();
    if (!config.depassement_budget?.actif) return;

    const annee = new Date().getFullYear();
    const mois = new Date().getMonth() + 1;
    const versions = await db.budget_versions.where('annee').equals(annee).reverse().sortBy('version');
    if (!versions.length) return;
    const budgetData = versions[0].donnees;
    const postes = await db.postes_budgetaires.where('annee').equals(annee).toArray();
    const mouvementsCaisse = await db.mouvementsCaisse.where('status').equals('validé').toArray();
    const mouvementsBancaires = await db.mouvements_bancaires.where('statut').equals('valide').toArray();

    for (const poste of postes) {
        const prevuMensuel = (budgetData[poste.id] || [])[mois - 1] || 0;
        const realCaisse = mouvementsCaisse
            .filter(m => new Date(m.date).getMonth() === mois - 1 && m.posteBudgetaire === poste.nom)
            .reduce((sum, m) => sum + (m.type === 'entree' ? m.montant : -m.montant), 0);
        const realBanque = mouvementsBancaires
            .filter(m => new Date(m.date_operation).getMonth() === mois - 1 && m.poste_id === poste.id)
            .reduce((sum, m) => sum + (m.type === 'credit' ? m.montant : -m.montant), 0);
        const totalReal = realCaisse + realBanque;
        if (totalReal > prevuMensuel) {
            await envoyerMessageSysteme('depassement_budget', {
                poste: poste.nom,
                mois: mois,
                annee: annee,
                prevu: prevuMensuel.toFixed(2),
                realise: totalReal.toFixed(2),
                devise: 'CDF'
            });
        }
    }
}

async function verifierTauxExtractionBas() {
    const config = await getConfig();
    if (!config.taux_extraction_bas?.actif) return;
    const seuils = config.taux_extraction_bas.seuils;

    const semainesProd = await db.semaines_production.toArray();
    const consos = await db.production_consommation.toArray();
    const lots = await db.production_lot.toArray();
    const typesContenants = await db.typesContenants?.toArray() || [];
    const conditionnements = await db.conditionnements.toArray();

    for (const semaine of semainesProd.slice(-1)) {
        const consosSem = consos.filter(c => c.semaineProdId === semaine.id);
        const fruitsTransformes = consosSem.reduce((s, c) => s + (c.fruitsTransformesKg || 0), 0);
        const lotsSem = lots.filter(l => l.semaineProdId === semaine.id);
        let volumeHuile = 0;
        for (const lot of lotsSem) {
            if (lot.conditionnementId) {
                const cond = conditionnements.find(c => c.id === lot.conditionnementId);
                if (cond) volumeHuile += (lot.volumeHuileL || 0);
            } else {
                const contenants = JSON.parse(lot.contenants || '{}');
                for (const [tcId, qte] of Object.entries(contenants)) {
                    const tc = typesContenants.find(t => t.id === tcId);
                    if (tc) volumeHuile += qte * tc.capaciteL;
                }
            }
        }
        const huileKg = volumeHuile * 0.9;
        const tauxHuilerie = fruitsTransformes ? (huileKg / fruitsTransformes) * 100 : 0;
        if (tauxHuilerie < seuils.taux_huilerie) {
            await envoyerMessageSysteme('taux_extraction_bas', {
                type: 'huilerie',
                taux: tauxHuilerie.toFixed(1),
                semaine: semaine.dateDebut
            });
        }
    }
}

async function verifierLivraisonsEnAttente() {
    const config = await getConfig();
    if (!config.livraison_en_attente?.actif) return;
    const joursAttente = config.livraison_en_attente.seuils?.jours_attente || 2;

    const factures = await db.factures.where('statutLivraison').equals('a_livrer').toArray();
    const aujourdhui = new Date();

    for (const facture of factures) {
        const dateFacture = new Date(facture.date);
        const diffJours = Math.floor((aujourdhui - dateFacture) / (1000 * 3600 * 24));
        if (diffJours >= joursAttente) {
            const client = await db.clients.get(facture.clientId);
            await envoyerMessageSysteme('livraison_en_attente', {
                numero: facture.numero,
                client: client?.nom || 'Inconnu'
            });
        }
    }
}

async function verifierFacturesEnRetard() {
    const config = await getConfig();
    if (!config.facture_retard?.actif) return;

    const factures = await db.factures.where('statutPaiement').notEqual('payée').toArray();
    const aujourdhui = new Date();

    for (const facture of factures) {
        let dateEcheance;
        if (facture.echeance === 'livraison') {
            if (facture.statutLivraison !== 'livrée') continue;
            dateEcheance = new Date(facture.dateLivraison);
        } else {
            dateEcheance = new Date(facture.dateEcheance);
        }
        if (!dateEcheance || dateEcheance > aujourdhui) continue;

        const joursRetard = Math.floor((aujourdhui - dateEcheance) / (1000 * 3600 * 24));
        const client = await db.clients.get(facture.clientId);
        await envoyerMessageSysteme('facture_retard', {
            numero: facture.numero,
            client: client?.nom || 'Inconnu',
            jours_retard: joursRetard,
            montant: facture.totalHT,
            devise: facture.devise
        });
    }
}

export default {
    getConfig,
    envoyerMessageSysteme,
    envoyerMessageDirect,
    getMessagesNonLusCount,
    verifierTousLesMessages,
    genererPrimesBonusAutomatiques
};