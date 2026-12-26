// src/db.js
import Dexie from 'dexie';

export const db = new Dexie('GestionHuileDB_v4');

db.version(1).stores({
    // ==================== TABLES CONSERVÉES ====================
    utilisateurs: 'id, nom, login, role, travailleur_id',
    reglages: 'id, cle, valeur',
    semaines_recolte: 'id, dateDebut, dateFin',
    recolte_journaliere: 'id, semaineId, date',
    semaines_production: 'id, dateDebut, dateFin',
    production_consommation: 'id, semaineProdId, date',
    production_lot: 'id, semaineProdId, lotId, date, volumeHuileL, conditionnementId',
    lots: 'id, numero, semaineProdId, dateCreation',
    sites: 'id, nom, estProduction',
    stocks: 'id, siteId, lotId, conditionnementId, quantite',
    mouvements: 'id, type, date, description, statut, notes',
    mouvement_lignes: 'id, mouvementId, lotId, conditionnementId, quantite, siteSource, siteDestination',
    transferts: 'id, numero, dateCreation, siteSource, siteDestination, statut, createurId, notes',
    transfert_lignes: 'id, transfertId, lotId, conditionnementId, quantite, quantiteRecue',
    inventaires: 'id, siteId, date, statut',
    inventaire_lignes: 'id, inventaireId, lotId, conditionnementId, quantiteTheorique, quantiteReelle, ecart, justification',
    reconditionnements: 'id, siteId, date, lotId, conditionnementSource, quantiteSource, conditionnementDestination, quantiteDestination, remarques',
    clients: 'id, nom, type, secteur, telephone, email, produitsAchetes, notes',
    types_clients: 'id, nom, description',
    tarifs: 'id, code, devise, prixParConditionnement, note', // stocke un objet {conditionnementId: prix}
    factures: 'id, numero, date, echeance, dateEcheance, clientId, vendeurId, siteId, devise, tarif, remise, remiseMontant, remiseType, totalHT, montant_cdf, montant_usd, statutLivraison, statutPaiement, bonLivraisonId, typeFacture, notes, dateCreation, datePaiement, blSelectionne',
    facture_lignes: 'id, factureId, conditionnementId, quantite, prixUnitaire, prixTotal, remiseLigne, libelle',
    bons_livraison: 'id, numero, factureId, date, siteId, statut, vendeurId, superviseurValidation, notes',
    bl_lignes: 'id, blId, lotId, conditionnementId, quantiteLivree',
    caisses: 'id, nom, active',
    sous_caisses: 'id, caisseId, nom, devise, solde_initial, typePaiement, actif',
    mouvementsCaisse: 'id, caisseId, sousCaisseId, semaineId, date, type, montant, devise, montant_cdf, montant_usd, posteBudgetaire, status, aJustifier, estCorrection, typeCorrection, remplaceParCorrection, annule, parentId, correctionParentId, factureId, justificatif, commentaire, designation, dateCreation, montant_converti_facture, correctionComptable',
    operationsChange: 'id, caisseId, sousCaisseSource, sousCaisseDestination, date, montantSource, deviseSource, montantDestination, deviseDestination, taux, status',
    erreurs_caisse: 'id, semaineId, caisseId, sousCaisseId, date, soldeDeclare, devise, ecart, type',
    clotures_sous_caisse: 'id, semaineId, sousCaisseId, dateCloture, soldeDeclare, ecart, type',
    caisse_utilisateurs: 'id, caisseId, utilisateurId',
    semaines_caisse: 'id, caisseId, dateDebut, dateFin, soldeOuvertureUSD, soldeOuvertureCDF, soldeClotureUSD, soldeClotureCDF, estCloturee, dateCloture, commentaireCloture',
    modes_paiement: 'id, nom, actif',
    postes_budgetaires: 'id, nom, type, lieFacture, estRetraitBancaire, actif, systeme, annee, typeFacturation, typeComptable, numero_compte, affectation_stock, [annee+actif]',
    budget_versions: 'id, annee, version, date_creation, utilisateur_id, utilisateur_nom, donnees',
    taux_change_mensuel: 'id, annee, mois, taux',
    comptes_bancaires: 'id, nom, titulaire, numero, devise, solde_initial',
    imports_bancaires: 'id, compte_id, semaine_id, date_import, statut, nom_fichier',
    mouvements_bancaires: 'id, import_id, compte_id, date_operation, libelle, montant, devise, montant_cdf, montant_usd, type, poste_id, statut, verification, caisse_id, correctionComptable',
    regles_affectation: 'id, compte_id, mot_cle, poste_id, actif',
    taux_change: 'id, date, taux',
    travailleurs: 'id, nom, postnom, prenom, date_naissance, date_debut, departement, poste_travail_id, salaire_actuel, devise_salaire, actif, nb_personnes_charge, salaire_net_total, salaire_brut_calcule, soumis_ipr, soumis_cnss',
    salaires_historique: 'id, travailleur_id, date_effet, montant',
    presence_suspension: 'id, travailleur_id, annee, mois, jours_vacances, jours_suspension, motif',
    avances: 'id, travailleur_id, type, mois_concerne, montant, date_avance, statut, nb_mois_remboursement, mouvementCaisseId',
    remboursements_avances: 'id, avance_id, mois_remboursement, montant_rembourse',
    primes: 'id, travailleur_id, annee, mois, montant, libelle, payee',
    messages: 'id, expediteurId, destinataireId, destinataireRole, type, dateEnvoi, lu, titre, contenu, contexte',
    presence_suspension_archive: 'id, travailleur_id, annee_archive',
    avances_archive: 'id, travailleur_id, annee_archive',
    primes_archive: 'id, travailleur_id, annee_archive',
    objectifs_mensuels: 'id, annee, domaine, vendeur_id, donnees, [annee+domaine+vendeur_id], [annee+domaine]',
    projets: 'id, nom, actif',
    affectations_analytiques: 'id, posteId, projetId, departement, pourcentage, [posteId+projetId], [posteId+departement]',
    charges_abonnement: 'id, description, montant_total, date_debut, date_fin, projetId, ecritureId',
    parametres_analytiques: 'id, annee, type_analyse, posteId, projetId, pourcentage, nature_charge, [projetId+annee]',
    plan_comptable: 'id, numero_compte, intitule, type',
    poste_compte: 'id, posteId, compteId',
    repartitions_ecritures: 'id, ecritureId, date_debut, date_fin, montant_par_periode, pourcentage, type_periode',
    parametres_export: 'id, cle, valeur',
    journaux: 'id, code, libelle, type',
    ecritures_manuelles: 'id, date, type, posteBudgetaire, designation, montant, devise, montant_cdf, montant_usd, justificatif, sousCaisseId, source, dateCreation, typeCorrection, parentId',
    acces_sites: 'id, role, siteId, niveau, [role+siteId]',
    consignations: 'id, factureId, clientId, conditionnementId, quantite_attendue, quantite_retournee, dateLivraison, statut',
    carburant_types: 'id, nom, unite, facteur_co2',
    carburant_type_sites: 'id, carburant_type_id, site_id',
    carburant_utilisations: 'id, nom, departement',
    carburant_stocks: 'id, carburant_type_id, site_id, quantite',
    carburant_mouvements: 'id, carburant_type_id, site_id, date, type, quantite, utilisation_id, source, reference_id',
    production_consommation_carburant: 'id, semaineProdId, date, carburant_type_id, quantite, utilisation_id',
    journal_audit: 'id, date, utilisateurId, utilisateurNom, entite, action, details',
    travailleurs_historique: 'id, travailleur_id, date_modification, champ, ancien_valeur, nouvelle_valeur',
    archive_annee: 'id, annee, date, presence, avances, primes',
    regles_emissions_indirectes: 'id, posteId, methode, actif',

    // ==================== NOUVELLES TABLES (CONDITIONNEMENTS & FOURNITURES) ====================
    conditionnements: 'id, nom, code, capaciteL, retour_possible, actif, ordre',
    articles_fourniture: 'id, nom, type, unite, seuil_alerte, actif',
    conditionnement_composants: 'id, conditionnement_id, article_fourniture_id, quantite',
    stocks_fournitures: 'id, site_id, article_id, quantite',
    mouvements_fournitures: 'id, type_id, site_id, date, type, quantite, source, reference_id, commentaire',
});

// ==================== v2 : Paie & validations présences ====================
db.version(2).stores({
    // Paiements de salaire (verrouille un mois pour un travailleur)
    paiements_salaires: 'id, travailleur_id, annee, mois, date_paiement, mouvementCaisseId, [travailleur_id+annee+mois]',
    // Validations de présence par département et par mois
    validations_presences: 'id, departement, annee, mois, dateValidation, validePar, [departement+annee+mois]',
});

// ==================== v3 : champs supplémentaires ====================
db.version(3).stores({
    presence_suspension: 'id, travailleur_id, annee, mois, [travailleur_id+annee+mois]',
    travailleurs_historique: 'id, travailleur_id, date_modification, champ, [travailleur_id+date_modification]',
});

// ==================== v4 : Manuel utilisateur ====================
db.version(4).stores({
    manuel: 'id, parent_id, categorie, titre, ordre, actif, [categorie+ordre]',
    presence_suspension: 'id, travailleur_id, annee, mois, [travailleur_id+annee+mois]',
    travailleurs_historique: 'id, travailleur_id, date_modification, champ, [travailleur_id+date_modification]',
});

// ==================== v5 : Analyse analytique enrichie ====================
db.version(5).stores({
    parametres_analytiques: 'id, annee, type_analyse, posteId, projetId, pourcentage, nature_charge, categorie_cout, departement, [projetId+annee], [categorie_cout]',
});

// ==================== v6 : Transferts de carburant ====================
db.version(6).stores({
    transferts_carburant: 'id, numero, dateCreation, siteSource, siteDestination, statut, createurId, notes, dateConfirmation',
    transfert_carburant_lignes: 'id, transfertId, carburant_type_id, quantite, quantiteRecue',
});

// ==================== v7 : Transferts de fournitures ====================
db.version(7).stores({
    transferts_fournitures: 'id, numero, dateCreation, siteSource, siteDestination, statut, createurId, notes, dateConfirmation',
    transfert_fourniture_lignes: 'id, transfertId, article_id, quantite, quantiteRecue',
});

// ==================== v8 : Table budgets (renommage postes) ====================
db.version(8).stores({
    budgets: 'id, poste, annee, mois',
});

// ==================== v9 : Paiements factures + caisses enrichies + tarifs + champs factures ====================
db.version(9).stores({
    paiements_factures: 'id, factureId, date, clientNom, devise, vendeurId, annee',
    caisses: 'id, nom, active, actif, devise, type, responsable_id',
    tarifs: 'id, annee, code, devise, note',
    factures: 'id, numero, annee, date, echeance, dateEcheance, clientId, clientNom, vendeurId, siteId, devise, tarif, tarifCode, remise, remiseMontant, remiseType, totalHT, total, sousTotal, fraisLivraison, montant_cdf, montant_usd, statut, statutLivraison, statutPaiement, modePaiement, lieuVente, bonLivraisonId, typeFacture, notes, dateCreation, datePaiement, blSelectionne',
});

// ==================== v10 : Sous-budgets (attribution budgétaire) ====================
// - Nouvelle table `sous_budgets` : entités nommées (Transport, Carburant, ...)
//   avec un responsable (texte libre) + couleur + ordre + actif
// - Nouvelle table `budget_repartitions` : répartition d'un poste entre plusieurs
//   sous-budgets pour une année donnée (% par défaut + overrides par mois)
// - Champ `sousBudgetId` ajouté (indexé) sur :
//     mouvementsCaisse, mouvements_bancaires, ecritures_manuelles,
//     caisses, sous_caisses
// ⚠️ Ne pas confondre avec `caisses.responsable_id` (superviseur de caisse) :
//    ce sont deux concepts indépendants (droits de clôture vs rattachement budget)
db.version(10).stores({
    sous_budgets: 'id, nom, actif, ordre',
    budget_repartitions: 'id, annee, posteId, sousBudgetId, [annee+posteId]',
    mouvementsCaisse: 'id, caisseId, sousCaisseId, semaineId, date, type, montant, devise, montant_cdf, montant_usd, posteBudgetaire, status, aJustifier, estCorrection, typeCorrection, remplaceParCorrection, annule, parentId, correctionParentId, factureId, justificatif, commentaire, designation, dateCreation, montant_converti_facture, correctionComptable, sousBudgetId',
    mouvements_bancaires: 'id, import_id, compte_id, date_operation, libelle, montant, devise, montant_cdf, montant_usd, type, poste_id, statut, verification, caisse_id, correctionComptable, sousBudgetId',
    ecritures_manuelles: 'id, date, type, posteBudgetaire, designation, montant, devise, montant_cdf, montant_usd, justificatif, sousCaisseId, source, dateCreation, typeCorrection, parentId, sousBudgetId',
    caisses: 'id, nom, active, actif, devise, type, responsable_id, sousBudgetId',
    sous_caisses: 'id, caisseId, nom, devise, solde_initial, typePaiement, actif, sousBudgetId'
});

// ==================== v11 : Colonnes de synchronisation sur sous_budgets ====================
// Ajoute les colonnes nécessaires à la synchronisation :
//   - rev         : numéro de révision serveur (0 = jamais poussé)
//   - updated_at  : horodatage de la dernière modif (info / tri)
//   - deleted_at  : suppression logique (tombstone pour propager les suppressions)
//   - _dirty      : 1 = modification locale à pousser, 0 = synchronisé
db.version(11).stores({
    sous_budgets: 'id, nom, actif, ordre, rev, updated_at, deleted_at'
}).upgrade(tx => {
    return tx.table('sous_budgets').toCollection().modify(record => {
        if (record.rev === undefined) record.rev = 0;
        if (record.updated_at === undefined) record.updated_at = new Date().toISOString();
        if (record.deleted_at === undefined) record.deleted_at = null;
        if (record._dirty === undefined) record._dirty = 1;
    });
});

// ─── Hooks : marquer automatiquement les écritures locales comme "à synchroniser" ───
// Ces hooks s'attachent APRÈS la déclaration des versions.
// Ils ne se déclenchent PAS lors des écritures de synchronisation (qui passent _dirty: 0).
db.sous_budgets.hook('creating', function (primKey, obj) {
    if (obj._dirty === undefined) obj._dirty = 1;
    if (obj.rev === undefined) obj.rev = 0;
    if (obj.deleted_at === undefined) obj.deleted_at = null;
});

// Drapeau interne : true pendant les écritures de synchronisation (pull/push/resolve)
db._isSyncing = false;

// Drapeau interne : true pendant les écritures de synchronisation (pull/push/resolve)
db._isSyncing = false;

db.sous_budgets.hook('updating', function (mods) {
    if (db._isSyncing) return; // écriture de sync → ne jamais marquer dirty
    if (mods && (mods._dirty !== undefined || mods._conflict !== undefined || mods.rev !== undefined)) return;
    return { _dirty: 1 };
});

// ==================== POPULATE : Données initiales ====================
db.on('populate', async () => {
    console.log("Première ouverture de la base v4 – initialisation");

    // Postes système
    const postesSysteme = [
        { nom: 'Solde initial', type: 'entree', lieFacture: false, estRetraitBancaire: false, actif: true, systeme: true, annee: new Date().getFullYear() },
        { nom: 'Annulation écriture antérieure', type: 'sortie', lieFacture: false, estRetraitBancaire: false, actif: true, systeme: true, annee: new Date().getFullYear() },
        { nom: 'Annulation écriture à justifier', type: 'sortie', lieFacture: false, estRetraitBancaire: false, actif: true, systeme: true, annee: new Date().getFullYear() },
        { nom: 'Transfert entre caisses', type: 'sortie', lieFacture: false, estRetraitBancaire: false, actif: true, systeme: true, annee: new Date().getFullYear() },
        { nom: 'Change', type: 'sortie', lieFacture: false, estRetraitBancaire: false, actif: true, systeme: true, annee: new Date().getFullYear() },
        { nom: 'Récupération sur justification', type: 'entree', lieFacture: false, estRetraitBancaire: false, actif: true, systeme: true, annee: new Date().getFullYear() },
        { nom: 'Régularisation justification', type: 'sortie', lieFacture: false, estRetraitBancaire: false, actif: true, systeme: true, annee: new Date().getFullYear() },
        // ▼▼▼ NOUVEAUX POSTES ▼▼▼
        { nom: 'Retrait en liquide', type: 'entree', lieFacture: false, estRetraitBancaire: true, actif: true, systeme: true, annee: new Date().getFullYear() },
        { nom: 'Dépôt en liquide', type: 'sortie', lieFacture: false, estRetraitBancaire: true, actif: true, systeme: true, annee: new Date().getFullYear() }
    ];
    for (const p of postesSysteme) {
        const exist = await db.postes_budgetaires.where('nom').equals(p.nom).first();
        if (!exist) await db.postes_budgetaires.add(p);
    }

    // Modes de paiement
    await db.modes_paiement.bulkAdd([
        { id: crypto.randomUUID(), nom: 'Liquide', actif: true },
        { id: crypto.randomUUID(), nom: 'Orange Money', actif: true },
        { id: crypto.randomUUID(), nom: 'Airtel Money', actif: true },
        { id: crypto.randomUUID(), nom: 'Carte bancaire', actif: true },
        { id: crypto.randomUUID(), nom: 'Virement', actif: true }
    ]);

    // Types de clients
    await db.types_clients.bulkAdd([
        { id: crypto.randomUUID(), nom: 'Boutique', description: '' },
        { id: crypto.randomUUID(), nom: 'Supermarché', description: '' },
        { id: crypto.randomUUID(), nom: 'Privé', description: '' },
        { id: crypto.randomUUID(), nom: 'Autre', description: '' }
    ]);

    // Journaux
    await db.journaux.bulkAdd([
        { id: crypto.randomUUID(), code: 'BQ1', libelle: 'Banque Rawbank USD', type: 'banque' },
        { id: crypto.randomUUID(), code: 'CKI', libelle: 'Caisse Kinshasa USD', type: 'caisse' },
        { id: crypto.randomUUID(), code: 'CAI', libelle: 'Caisse Kinshasa CDF', type: 'caisse' },
        { id: crypto.randomUUID(), code: 'CKA', libelle: 'Caisse Kapangu USD', type: 'caisse' },
        { id: crypto.randomUUID(), code: 'CK$', libelle: 'Caisse Kapangu CDF', type: 'caisse' },
        { id: crypto.randomUUID(), code: 'OD', libelle: 'Opérations diverses', type: 'manuel' }
    ]);

    // Paramètres d'export
    await db.parametres_export.bulkAdd([
        { id: crypto.randomUUID(), cle: 'separateur', valeur: ';' },
        { id: crypto.randomUUID(), cle: 'colonnes', valeur: ['numero', 'journal', 'date', 'compte', 'libelle', 'debit', 'credit'] },
        { id: crypto.randomUUID(), cle: 'comptes_tresorerie', valeur: { BQ1: '521500', CKI: '571200', CAI: '571100', CKA: '572100', 'CK$': '572200' } }
    ]);

    // Utilisateur admin (permissions explicites — modèle per-user)
    await db.utilisateurs.add({
        id: crypto.randomUUID(),
        nom: 'Admin',
        login: 'admin',
        mot_de_passe: 'admin123',
        role: 'superviseur',
        permissions: {
            recolte: 'ecriture',
            production: 'ecriture',
            stocks: 'ecriture',
            clientsFactures: 'ecriture',
            ventes: 'ecriture',
            caisses: 'ecriture_apres_cloture',
            budgets: 'ecriture',
            analyse_couts: 'ecriture',
            reglages: 'ecriture',
            travailleurs: 'ecriture',
            banque: 'ecriture',
            manuel: 'ecriture'
        },
        groupes: {
            admin: 'ecriture', production: 'ecriture', stock: 'ecriture',
            ventes: 'ecriture', finance: 'ecriture', travailleurs: 'ecriture'
        },
        caissesAccessibles: { '*': 'ecriture' },
        accesSites: {},
        clientGroups: { '*': 'ecriture' },
        travailleursDepartements: { '*': 'ecriture' }
    });
});

// ==================== CATÉGORIES ANALYTIQUES ====================
db.on('ready', async () => {
    try {
        const existe = await db.reglages.where('cle').equals('categories_analytiques').first();
        if (!existe) {
            await db.reglages.add({
                id: crypto.randomUUID(),
                cle: 'categories_analytiques',
                valeur: [
                    { code: 'achat', label: 'Achats', couleur: '#0d6efd' },
                    { code: 'production', label: 'Production', couleur: '#fd7e14' },
                    { code: 'vente', label: 'Vente', couleur: '#28a745' },
                    { code: 'admin', label: 'Administration', couleur: '#6c757d' }
                ]
            });
        }
    } catch (e) {
        console.warn('Init categories_analytiques échouée (probablement déjà faite)', e);
    }
});

export const initData = async () => {
    console.log("Base de données prête (GestionHuileDB_v4)");
};