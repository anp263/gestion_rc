// src/initTestData.js
import { db } from './db';
import apiService from './services/api';

async function safeBulkAdd(tableName, data) {
    if (!data || data.length === 0) return;
    try {
        await db[tableName].bulkAdd(data);
        console.log(`✅ ${tableName} : ${data.length} élément(s)`);
    } catch (error) {
        console.error(`❌ Erreur dans ${tableName} :`, error);
    }
}
async function safeClear(tableName) {
    try { await db[tableName].clear(); } catch (e) { /* ignorée */ }
}
function isoDate(d) {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const j = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${j}`;
}
function getLundisEntre(dateDebut, dateFin) {
    const lundis = [];
    const d = new Date(dateDebut);
    d.setHours(0, 0, 0, 0);
    d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
    while (d <= dateFin) {
        lundis.push(new Date(d));
        d.setDate(d.getDate() + 7);
    }
    return lundis;
}
function trouverSemaineDansMap(mapSemainesParLundi, dateStr) {
    const d = new Date(dateStr);
    const j = d.getDay();
    const diff = j === 0 ? 6 : j - 1;
    const lundi = new Date(d);
    lundi.setDate(d.getDate() - diff);
    return mapSemainesParLundi[isoDate(lundi)] || null;
}
function genererAdressesLivraison(nomClient, nb) {
    const adresses = [];
    const villes = ['Kinshasa', 'Matadi', 'Lubumbashi', 'Goma', 'Bukavu'];
    const references = ['Livrer à l\'entrée principale', 'Livrer avant 14h', 'Contacter le gardien', 'Accès par la rue arrière'];
    for (let i = 0; i < nb; i++) {
        const v = villes[i % villes.length];
        adresses.push({
            id: crypto.randomUUID(),
            nom: i === 0 ? 'Magasin principal' : `Dépôt ${v}`,
            adresse: `${10 + i * 7} Avenue ${v}`,
            ville: v,
            reference: references[i % references.length],
            actif: true
        });
    }
    return adresses;
}
function genererContacts(nomClient, nbContacts) {
    const contacts = [];
    const noms = ['Jean Kabila', 'Marie Tshisekedi', 'Paul Mukendi', 'Anne Ilunga', 'Direction commerciale'];
    const fonctions = ['Gérant', 'Responsable logistique', 'Comptable', 'Assistant commercial', 'Direction'];
    for (let i = 0; i < nbContacts; i++) {
        contacts.push({
            id: crypto.randomUUID(),
            nom: noms[i % noms.length],
            fonction: fonctions[i % fonctions.length],
            telephone: `08${20000000 + i * 111111}`,
            email: `contact${i}@${nomClient.toLowerCase().replace(/\s/g, '')}.cd`
        });
    }
    return contacts;
}

export async function initTestData() {
    const confirmation = confirm(
        "⚠️ Réinitialisation complète des données de test.\n\n" +
        "• 3 années (N-2, N-1, N) jusqu'à AUJOURD'HUI\n" +
        "• Clients + responsable + adresses + contacts\n" +
        "• Factures, mouvements caisse détaillés, production, RH...\n\n" +
        "Continuer ?"
    );
    if (!confirmation) return;

    const maintenant = new Date();
    const ANNEE_COURANTE = maintenant.getFullYear();
    const NB_ANNEES = 3;
    const ANNEES = [];
    for (let i = NB_ANNEES - 1; i >= 0; i--) ANNEES.push(ANNEE_COURANTE - i);
    const facteurAnnee = {};
    ANNEES.forEach((a, idx) => { facteurAnnee[a] = 0.7 + idx * 0.15; });
    console.log(`🚀 Génération jusqu'au ${isoDate(maintenant)}`);

    // ===== VIDAGE =====
    const tablesAEffacer = [
        'postes_budgetaires', 'budget_versions', 'taux_change_mensuel', 'taux_change',
        'travailleurs', 'salaires_historique', 'presence_suspension', 'avances', 'remboursements_avances', 'primes',
        'sites', 'stocks', 'lots', 'mouvements', 'mouvement_lignes',
        'transferts', 'transfert_lignes', 'inventaires', 'inventaire_lignes', 'reconditionnements',
        'semaines_recolte', 'recolte_journaliere',
        'semaines_production', 'production_consommation', 'production_lot', 'production_consommation_carburant',
        'clients', 'types_clients', 'tarifs', 'factures', 'facture_lignes', 'bons_livraison', 'bl_lignes',
        'objectifs_mensuels', 'projets', 'charges_abonnement', 'parametres_analytiques',
        'ecritures_manuelles', 'plan_comptable', 'poste_compte', 'repartitions_ecritures',
        'conditionnements', 'articles_fourniture', 'conditionnement_composants', 'stocks_fournitures', 'mouvements_fournitures',
        'carburant_types', 'carburant_type_sites', 'carburant_utilisations', 'carburant_stocks', 'carburant_mouvements',
        'consignations', 'messages', 'mouvementsCaisse', 'semaines_caisse', 'sous_caisses', 'caisses', 'caisse_utilisateurs',
        'comptes_bancaires', 'imports_bancaires', 'mouvements_bancaires', 'regles_affectation',
        'travailleurs_historique', 'journal_audit', 'regles_emissions_indirectes', 'acces_sites', 'operationsChange', 'erreurs_caisse',
        'paiements_salaires', 'validations_presences', 'salaires_historique'
    ];
    for (const t of tablesAEffacer) await safeClear(t);

    // ===== UTILISATEURS =====
    await db.utilisateurs.clear();
    const adminUser = {
        id: crypto.randomUUID(), nom: 'Admin', login: 'admin', mot_de_passe: 'admin123', role: 'superviseur',
        permissions: { recolte: 'ecriture', production: 'ecriture', stocks: 'ecriture', clients: 'ecriture', caisses: 'ecriture_apres_cloture', budgets: 'ecriture', analyse_couts: 'ecriture', reglages: 'ecriture', factures: 'ecriture', travailleurs: 'ecriture', banque: 'ecriture', ventes: 'ecriture', comptabilite: 'ecriture' },
        groupes: { admin: 'ecriture', production: 'ecriture', stock: 'ecriture', ventes: 'ecriture', finance: 'ecriture', travailleurs: 'ecriture' },
        caissesAccessibles: {}, accesSites: {}, clientGroups: { '*': 'ecriture' },
        travailleursDepartements: { '*': 'ecriture' }  // Accès à tous les départements
    };
    const vendeur1Id = crypto.randomUUID();
    const vendeur2Id = crypto.randomUUID();

    const vendeur1 = {
        id: vendeur1Id, nom: 'Marie Vente', login: 'vente', mot_de_passe: 'vente', role: 'superviseur_vente',
        permissions: { recolte: 'lecture', production: 'lecture', stocks: 'ecriture', clients: 'ecriture', caisses: 'ecriture', budgets: 'lecture', reglages: 'lecture', factures: 'ecriture', travailleurs: 'ecriture', banque: 'aucun', ventes: 'ecriture', comptabilite: 'lecture' },
        groupes: { ventes: 'ecriture', finance: 'lecture' },
        caissesAccessibles: {}, accesSites: {},
        clientGroups: { [vendeur1Id]: 'ecriture', [vendeur2Id]: 'lecture' },
        travailleursDepartements: { Vente: 'ecriture', Logistique: 'lecture' }
    };
    const vendeur2 = {
        id: vendeur2Id, nom: 'Pierre Commercial', login: 'pierre', mot_de_passe: 'pierre', role: 'vendeur',
        permissions: { recolte: 'aucun', production: 'aucun', stocks: 'lecture', clients: 'ecriture', caisses: 'aucun', budgets: 'aucun', reglages: 'aucun', factures: 'lecture', travailleurs: 'lecture', banque: 'aucun', ventes: 'lecture', comptabilite: 'aucun' },
        groupes: {}, caissesAccessibles: {}, accesSites: {},
        clientGroups: { [vendeur2Id]: 'ecriture' },
        travailleursDepartements: { Vente: 'lecture' }
    };
    const caissier = {
        id: crypto.randomUUID(), nom: 'Jean Caissier', login: 'caissier', mot_de_passe: 'caisse', role: 'caissier',
        permissions: { recolte: 'aucun', production: 'aucun', stocks: 'lecture', clients: 'lecture', caisses: 'ecriture', budgets: 'lecture', reglages: 'aucun', factures: 'lecture', travailleurs: 'aucun', banque: 'aucun', ventes: 'lecture', comptabilite: 'aucun' },
        groupes: { finance: 'lecture' }, caissesAccessibles: {}, accesSites: {}, clientGroups: {},
        travailleursDepartements: {}
    };
    const prod = {
        id: crypto.randomUUID(), nom: 'Paul Production', login: 'prod', mot_de_passe: 'prod', role: 'superviseur_huilerie',
        permissions: { recolte: 'lecture', production: 'ecriture', stocks: 'ecriture', clients: 'lecture', caisses: 'lecture', budgets: 'lecture', reglages: 'lecture', factures: 'lecture', travailleurs: 'ecriture', banque: 'aucun', ventes: 'lecture', comptabilite: 'lecture' },
        groupes: { production: 'ecriture', stock: 'ecriture' }, caissesAccessibles: {}, accesSites: {}, clientGroups: {},
        travailleursDepartements: { Production: 'ecriture', Logistique: 'ecriture', Administration: 'lecture' }
    };
    await safeBulkAdd('utilisateurs', [adminUser, vendeur1, vendeur2, caissier, prod]);

    // ===== RÉGLAGES =====
    await db.reglages.clear();
    const reglagesToAdd = [
        {
            cle: 'parcelles', valeur: [
                { nom: 'Parcelle Nord', surface_m2: 85000, gps: '-4.32154, 15.32145', annee_plantation: 2010, notes: 'Zone productive' },
                { nom: 'Parcelle Sud', surface_m2: 72000, gps: '-4.33568, 15.31022', annee_plantation: 2012, notes: '' }
            ]
        },
        { cle: 'secteurs', valeur: ['Centre-ville', 'Est', 'Ouest', 'Nord'] },
        { cle: 'coordonnees', valeur: { nom: 'Huilerie du Congo SARL', adresse: '123 Avenue de la Paix, Kinshasa', telephone: '+243 123 456 789', email: 'contact@huilerie.cd', logo: '', legalInfo: 'RC 12345' } },
        { cle: 'postes_travail', valeur: ['Ouvrier agricole', 'Opérateur machine', 'Comptable', 'Vendeur', 'Superviseur', 'Chauffeur'] },
        { cle: 'departements', valeur: ['Production', 'Comptabilité', 'Vente', 'Logistique', 'Administration'] },
        { cle: 'params_conges', valeur: { joursVacancesAnnuels: 26, plafondAvanceMois: 80, joursOuvrablesMois: 26 } },
        { cle: 'facteurs_emission', valeur: { gasoil_kg_co2_par_l: 2.68, essence_kg_co2_par_l: 2.31 } },
        { cle: 'taux_conversion', valeur: { huile_l_kg: 0.9, fruits_l_kg: 10 / 12 } },
        { cle: 'tolerance_paiement', valeur: { mode: 'pourcentage', valeur_pourcentage: 0.5, valeur_usd: 1, valeur_cdf: 500 } },
        {
            cle: 'parametres_charges_sociales', valeur: {
                taux: { cnss_salarial: 0.05, cnss_patronal: 0.13, inpp: 0.02, onem: 0.005 },
                indemnites_fixes: { transport: 50000, logement: 50000 },
                bareme_ipr_annuel: [
                    { plafond: 1944000, taux: 0.03 }, { plafond: 21600000, taux: 0.15 },
                    { plafond: 43200000, taux: 0.30 }, { plafond: null, taux: 0.40 }
                ]
            }
        },
        {
            // Catégories analytiques enrichies (avec nature pour AnalyseCouts.vue)
            cle: 'categories_analytiques', valeur: [
                { code: 'achat_mp', label: 'Achats MP', couleur: '#0d6efd', nature: 'variable' },
                { code: 'production', label: 'Production', couleur: '#fd7e14', nature: 'variable' },
                { code: 'vente_admin', label: 'Vente + Admin', couleur: '#28a745', nature: 'variable' },
                { code: 'emballage', label: 'Emballages', couleur: '#e83e8c', nature: 'variable' },
                { code: 'fixe_achat', label: 'Fixes Achats', couleur: '#6c757d', nature: 'fixe' },
                { code: 'fixe_production', label: 'Fixes Production', couleur: '#17a2b8', nature: 'fixe' },
                { code: 'fixe_autre', label: 'Fixes Autres', couleur: '#6f42c1', nature: 'fixe' }
            ]
        },

        { cle: 'migration_pdv_done', valeur: true },
        { cle: 'migration_role_caisses', valeur: true },
        { cle: 'migration_user_permissions', valeur: true }
    ];
    for (const r of reglagesToAdd) await db.reglages.add({ id: crypto.randomUUID(), cle: r.cle, valeur: r.valeur });

    // ===== SITES / COND / ARTICLES =====
    const sites = [
        { id: crypto.randomUUID(), nom: 'Huilerie principale', estProduction: true },
        { id: crypto.randomUUID(), nom: 'Entrepôt Kinshasa', estProduction: false },
        { id: crypto.randomUUID(), nom: 'Dépôt Matadi', estProduction: false }
    ];
    await safeBulkAdd('sites', sites);

    const conditionnements = [
        { id: crypto.randomUUID(), nom: 'Bidon 1L', code: 'B1', capaciteL: 1, retour_possible: true, actif: true, ordre: 1 },
        { id: crypto.randomUUID(), nom: 'Bidon 5L', code: 'B5', capaciteL: 5, retour_possible: true, actif: true, ordre: 2 },
        { id: crypto.randomUUID(), nom: 'Bidon 25L', code: 'B25', capaciteL: 25, retour_possible: true, actif: true, ordre: 3 },
        { id: crypto.randomUUID(), nom: 'Fût 200L', code: 'F200', capaciteL: 200, retour_possible: false, actif: true, ordre: 4 }
    ];
    await safeBulkAdd('conditionnements', conditionnements);

    const articlesFourniture = [
        { id: crypto.randomUUID(), nom: 'Bidon vide 1L', type: 'contenant_vide', unite: 'pièce', seuil_alerte: 50, actif: true },
        { id: crypto.randomUUID(), nom: 'Bidon vide 5L', type: 'contenant_vide', unite: 'pièce', seuil_alerte: 50, actif: true },
        { id: crypto.randomUUID(), nom: 'Bidon vide 25L', type: 'contenant_vide', unite: 'pièce', seuil_alerte: 30, actif: true },
        { id: crypto.randomUUID(), nom: 'Étiquette 1L', type: 'etiquette', unite: 'pièce', seuil_alerte: 100, actif: true },
        { id: crypto.randomUUID(), nom: 'Étiquette 5L', type: 'etiquette', unite: 'pièce', seuil_alerte: 100, actif: true },
        { id: crypto.randomUUID(), nom: 'Étiquette 25L', type: 'etiquette', unite: 'pièce', seuil_alerte: 50, actif: true },
        { id: crypto.randomUUID(), nom: 'Bouchon standard', type: 'bouchon', unite: 'pièce', seuil_alerte: 200, actif: true }
    ];
    await safeBulkAdd('articles_fourniture', articlesFourniture);

    const comps = [];
    for (const cond of conditionnements) {
        if (cond.code === 'B1') {
            comps.push({ id: crypto.randomUUID(), conditionnement_id: cond.id, article_fourniture_id: articlesFourniture[0].id, quantite: 1 });
            comps.push({ id: crypto.randomUUID(), conditionnement_id: cond.id, article_fourniture_id: articlesFourniture[3].id, quantite: 1 });
            comps.push({ id: crypto.randomUUID(), conditionnement_id: cond.id, article_fourniture_id: articlesFourniture[6].id, quantite: 1 });
        } else if (cond.code === 'B5') {
            comps.push({ id: crypto.randomUUID(), conditionnement_id: cond.id, article_fourniture_id: articlesFourniture[1].id, quantite: 1 });
            comps.push({ id: crypto.randomUUID(), conditionnement_id: cond.id, article_fourniture_id: articlesFourniture[4].id, quantite: 1 });
            comps.push({ id: crypto.randomUUID(), conditionnement_id: cond.id, article_fourniture_id: articlesFourniture[6].id, quantite: 1 });
        } else if (cond.code === 'B25') {
            comps.push({ id: crypto.randomUUID(), conditionnement_id: cond.id, article_fourniture_id: articlesFourniture[2].id, quantite: 1 });
            comps.push({ id: crypto.randomUUID(), conditionnement_id: cond.id, article_fourniture_id: articlesFourniture[5].id, quantite: 1 });
            comps.push({ id: crypto.randomUUID(), conditionnement_id: cond.id, article_fourniture_id: articlesFourniture[6].id, quantite: 1 });
        }
    }
    await safeBulkAdd('conditionnement_composants', comps);

    const stocksFournitures = [];
    for (const site of sites) for (const art of articlesFourniture) {
        stocksFournitures.push({ id: crypto.randomUUID(), site_id: site.id, article_id: art.id, quantite: 500 + Math.floor(Math.random() * 500) });
    }
    await safeBulkAdd('stocks_fournitures', stocksFournitures);

    // ===== CARBURANTS =====
    const carburantTypes = [
        { id: crypto.randomUUID(), nom: 'Gasoil', unite: 'L', facteur_co2: 2.68 },
        { id: crypto.randomUUID(), nom: 'Essence', unite: 'L', facteur_co2: 2.31 }
    ];
    await safeBulkAdd('carburant_types', carburantTypes);

    const carburantTypeSites = [];
    for (const ct of carburantTypes) for (const site of sites) {
        carburantTypeSites.push({ id: crypto.randomUUID(), carburant_type_id: ct.id, site_id: site.id });
    }
    await safeBulkAdd('carburant_type_sites', carburantTypeSites);

    const carburantUtilisations = [
        { id: crypto.randomUUID(), nom: 'Transport régimes', departement: 'Logistique' },
        { id: crypto.randomUUID(), nom: 'Groupes électrogènes', departement: 'Production' },
        { id: crypto.randomUUID(), nom: 'Véhicules de service', departement: 'Administration' },
        { id: crypto.randomUUID(), nom: 'Tronçonneuses', departement: 'Production' }
    ];
    await safeBulkAdd('carburant_utilisations', carburantUtilisations);

    const carburantStocks = [];
    for (const ct of carburantTypes) for (const site of sites) {
        carburantStocks.push({ id: crypto.randomUUID(), carburant_type_id: ct.id, site_id: site.id, quantite: 800 + Math.floor(Math.random() * 500) });
    }
    await safeBulkAdd('carburant_stocks', carburantStocks);

    // ===== MODES PAIEMENT =====
    await safeBulkAdd('modes_paiement', [
        { id: crypto.randomUUID(), nom: 'Liquide', actif: true },
        { id: crypto.randomUUID(), nom: 'Orange Money', actif: true },
        { id: crypto.randomUUID(), nom: 'Airtel Money', actif: true },
        { id: crypto.randomUUID(), nom: 'Virement', actif: true }
    ]);

    // ===== POSTES BUDGÉTAIRES =====
    const postesTemplate = [
        { nom: 'Vente huile', type: 'entree', lieFacture: true, actif: true, systeme: false, typeFacturation: 'huile', typeComptable: 'produit', numero_compte: '701501' },
        { nom: 'Transport régimes', type: 'sortie', lieFacture: false, actif: true, systeme: false, typeComptable: 'charge', numero_compte: '624101' },
        { nom: 'Carburant', type: 'sortie', lieFacture: false, actif: true, systeme: false, typeComptable: 'charge', numero_compte: '624201', affectation_stock: 'carburant' },
        { nom: 'Salaire - Production', type: 'sortie', lieFacture: false, actif: true, systeme: true, typeComptable: 'charge', numero_compte: '641101' },
        { nom: 'Salaire - Comptabilité', type: 'sortie', lieFacture: false, actif: true, systeme: true, typeComptable: 'charge', numero_compte: '641102' },
        { nom: 'Salaire - Vente', type: 'sortie', lieFacture: false, actif: true, systeme: true, typeComptable: 'charge', numero_compte: '641103' },
        { nom: 'Salaire - Logistique', type: 'sortie', lieFacture: false, actif: true, systeme: true, typeComptable: 'charge', numero_compte: '641104' },
        { nom: 'Maintenance', type: 'sortie', lieFacture: false, actif: true, systeme: false, typeComptable: 'charge', numero_compte: '615201' },
        { nom: 'Loyer', type: 'sortie', lieFacture: false, actif: true, systeme: false, typeComptable: 'charge', numero_compte: '613201' },
        { nom: 'Fournitures bureau', type: 'sortie', lieFacture: false, actif: true, systeme: false, typeComptable: 'charge', numero_compte: '606401', affectation_stock: 'emballage' },
        { nom: 'Honoraires comptables', type: 'sortie', lieFacture: false, actif: true, systeme: false, typeComptable: 'charge', numero_compte: '622601' }
    ];
    const postesBudgetParAnnee = {};
    for (const annee of ANNEES) {
        const postesAnnee = postesTemplate.map(p => ({ ...p, id: crypto.randomUUID(), annee }));
        await safeBulkAdd('postes_budgetaires', postesAnnee);
        postesBudgetParAnnee[annee] = postesAnnee;
    }

    await safeBulkAdd('plan_comptable', [
        { id: crypto.randomUUID(), numero_compte: '701501', intitule: 'Ventes huile', type: 'produit' },
        { id: crypto.randomUUID(), numero_compte: '624101', intitule: 'Transport régimes', type: 'charge' },
        { id: crypto.randomUUID(), numero_compte: '624201', intitule: 'Carburant', type: 'charge' },
        { id: crypto.randomUUID(), numero_compte: '641101', intitule: 'Salaires Production', type: 'charge' }
    ]);

    await safeBulkAdd('journaux', [
        { id: crypto.randomUUID(), code: 'BQ1', libelle: 'Banque Rawbank USD', type: 'banque' },
        { id: crypto.randomUUID(), code: 'CKI', libelle: 'Caisse Kinshasa USD', type: 'caisse' },
        { id: crypto.randomUUID(), code: 'CAI', libelle: 'Caisse Kinshasa CDF', type: 'caisse' },
        { id: crypto.randomUUID(), code: 'OD', libelle: 'Opérations diverses', type: 'manuel' }
    ]);

    await safeBulkAdd('types_clients', [
        { id: crypto.randomUUID(), nom: 'Boutique', description: 'Petit commerce' },
        { id: crypto.randomUUID(), nom: 'Supermarché', description: 'Grande surface' },
        { id: crypto.randomUUID(), nom: 'Privé', description: 'Particulier' },
        { id: crypto.randomUUID(), nom: 'Distributeur', description: 'Gros' }
    ]);

    // ===== CLIENTS =====
    const clientsBase = [
        { nom: 'Supermarché Kin Marché', type: 'Supermarché', nbLiv: 2, secteur: 'Centre-ville', ville: 'Kinshasa', tel: '0812345678', email: 'contact@kinmarche.cd', notes: 'Bon client', responsableId: vendeur1.id },
        { nom: 'Boutique Mama Jeanne', type: 'Boutique', nbLiv: 1, secteur: 'Est', ville: 'Kinshasa', tel: '0823456789', email: '', notes: '', responsableId: vendeur2.id },
        { nom: 'Distributeur Saphir', type: 'Distributeur', nbLiv: 3, secteur: 'Ouest', ville: 'Matadi', tel: '0834567890', email: 'saphir@distrib.cd', notes: 'Livraison hebdo', responsableId: vendeur1.id },
        { nom: 'Client Privé M. Kabila', type: 'Privé', nbLiv: 1, secteur: 'Nord', ville: 'Kinshasa', tel: '0845678901', email: '', notes: '', responsableId: vendeur2.id },
        { nom: 'Épicerie du Coin', type: 'Boutique', nbLiv: 1, secteur: 'Centre-ville', ville: 'Kinshasa', tel: '0856789012', email: '', notes: '', responsableId: vendeur1.id },
        { nom: 'Marché Central SARL', type: 'Supermarché', nbLiv: 2, secteur: 'Centre-ville', ville: 'Kinshasa', tel: '0867890123', email: '', notes: '', responsableId: vendeur1.id },
        { nom: 'Grossiste Matadi', type: 'Distributeur', nbLiv: 2, secteur: 'Ouest', ville: 'Matadi', tel: '0878901234', email: '', notes: '', responsableId: vendeur2.id }
    ];
    const clients = clientsBase.map(base => {
        const adressesLivraison = genererAdressesLivraison(base.nom, base.nbLiv);
        const nbContacts = Math.max(2, base.nbLiv + 1);
        const contacts = genererContacts(base.nom, nbContacts);

        // Assigner 1 à 2 contacts à chaque adresse de livraison
        adressesLivraison.forEach((adr, idx) => {
            adr.contactIds = [contacts[idx % contacts.length].id];
            if (contacts.length > 1) {
                adr.contactIds.push(contacts[(idx + 1) % contacts.length].id);
            }
        });

        // Adresse de facturation : 1 ou 2 contacts
        const adresseFacturation = {
            adresse: adressesLivraison[0].adresse,
            ville: adressesLivraison[0].ville,
            contactIds: [contacts[0].id]
        };

        const maintenantClient = new Date().toISOString();
        return {
            id: crypto.randomUUID(),
            nom: base.nom, type: base.type, secteur: base.secteur,
            produitsAchetes: '', notes: base.notes,
            responsableId: base.responsableId,
            adresseFacturation, adressesLivraison, contacts,
            dateCreation: maintenantClient, updatedAt: maintenantClient
        };
    });
    await safeBulkAdd('clients', clients);

    // ===== TARIFS =====
    await safeBulkAdd('tarifs', [
        { id: crypto.randomUUID(), code: 'A', devise: 'USD', prixParConditionnement: { [conditionnements[0].id]: 2.5, [conditionnements[1].id]: 11, [conditionnements[2].id]: 50, [conditionnements[3].id]: 380 }, note: 'Standard USD', dateCreation: new Date().toISOString() },
        { id: crypto.randomUUID(), code: 'B', devise: 'CDF', prixParConditionnement: { [conditionnements[0].id]: 6000, [conditionnements[1].id]: 27500, [conditionnements[2].id]: 125000, [conditionnements[3].id]: 950000 }, note: 'CDF', dateCreation: new Date().toISOString() }
    ]);

    // ===== TRAVAILLEURS =====
    const travailleurs = [
        { id: crypto.randomUUID(), nom: 'Mbala', postnom: 'Kongo', prenom: 'Jean', date_naissance: '1985-03-15', date_debut: `${ANNEE_COURANTE - 2}-01-01`, departement: 'Production', poste_travail_id: 'Ouvrier agricole', salaire_actuel: 150000, devise_salaire: 'CDF', actif: true, nb_personnes_charge: 3, salaire_net_total: 150000, salaire_brut_calcule: 180000, soumis_ipr: true, soumis_cnss: true },
        { id: crypto.randomUUID(), nom: 'Mukendi', postnom: 'Tshilombo', prenom: 'Marie', date_naissance: '1990-07-22', date_debut: `${ANNEE_COURANTE - 2}-02-01`, departement: 'Vente', poste_travail_id: 'Vendeur', salaire_actuel: 200000, devise_salaire: 'CDF', actif: true, nb_personnes_charge: 1, salaire_net_total: 200000, salaire_brut_calcule: 240000, soumis_ipr: true, soumis_cnss: true },
        { id: crypto.randomUUID(), nom: 'Kabongo', postnom: 'Ilunga', prenom: 'Pierre', date_naissance: '1988-11-05', date_debut: `${ANNEE_COURANTE - 2}-03-01`, departement: 'Logistique', poste_travail_id: 'Chauffeur', salaire_actuel: 180000, devise_salaire: 'CDF', actif: true, nb_personnes_charge: 4, salaire_net_total: 180000, salaire_brut_calcule: 216000, soumis_ipr: true, soumis_cnss: true },
        { id: crypto.randomUUID(), nom: 'Tshibangu', postnom: 'Mwamba', prenom: 'Joseph', date_naissance: '1992-05-10', date_debut: `${ANNEE_COURANTE - 2}-06-01`, departement: 'Comptabilité', poste_travail_id: 'Comptable', salaire_actuel: 300000, devise_salaire: 'CDF', actif: true, nb_personnes_charge: 2, salaire_net_total: 300000, salaire_brut_calcule: 360000, soumis_ipr: true, soumis_cnss: true },
        { id: crypto.randomUUID(), nom: 'Nkulu', postnom: 'Banza', prenom: 'Albert', date_naissance: '1987-09-18', date_debut: `${ANNEE_COURANTE - 3}-04-01`, departement: 'Production', poste_travail_id: 'Superviseur', salaire_actuel: 250000, devise_salaire: 'CDF', actif: true, nb_personnes_charge: 5, salaire_net_total: 250000, salaire_brut_calcule: 300000, soumis_ipr: true, soumis_cnss: true }
    ];
    await safeBulkAdd('travailleurs', travailleurs);
    await db.utilisateurs.update(vendeur1.id, { travailleur_id: travailleurs[1].id });
    await db.utilisateurs.update(vendeur2.id, { travailleur_id: travailleurs[1].id });

    // ===== HISTORIQUE DES SALAIRES =====
    // 1 ligne d'historique par travailleur, datée à son embauche (date_debut)
    // + 1 augmentation pour le 1er travailleur (pour tester la lecture historique)
    const salairesHistorique = [];
    for (const t of travailleurs) {
        const dateEmbauche = t.date_debut || `${ANNEE_COURANTE - 2}-01-01`;
        salairesHistorique.push({
            id: crypto.randomUUID(),
            travailleur_id: t.id,
            date_effet: dateEmbauche,
            montant: t.salaire_net_total,
            motif: 'Salaire initial'
        });
    }
    // Augmentation exemple : Mbala (+30%) il y a 6 mois
    const ilYaSixMois = new Date(maintenant.getFullYear(), maintenant.getMonth() - 6, 1)
        .toISOString().slice(0, 10);
    const mbala = travailleurs[0];
    salairesHistorique.push({
        id: crypto.randomUUID(),
        travailleur_id: mbala.id,
        date_effet: ilYaSixMois,
        montant: Math.round((mbala.salaire_net_total || 0) * 1.30),
        motif: 'Augmentation annuelle'
    });
    // Met à jour le salaire actuel du travailleur pour refléter la dernière augmentation
    await db.travailleurs.update(mbala.id, { salaire_net_total: Math.round((mbala.salaire_net_total || 0) * 1.30) });
    await safeBulkAdd('salaires_historique', salairesHistorique);

    // ===== VALIDATIONS PRÉSENCES : mois précédent validé pour tous les départements =====
    // Permet de tester le paiement du mois précédent sans blocage.
    // Le mois en cours reste à valider → testera le blocage.
    const maintenantV = new Date();
    const moisPrecDate = new Date(maintenantV.getFullYear(), maintenantV.getMonth() - 1, 1);
    const moisPrec = { annee: moisPrecDate.getFullYear(), mois: moisPrecDate.getMonth() + 1 };
    const departementsInit = ['Production', 'Comptabilité', 'Vente', 'Logistique', 'Administration'];
    const validationsInit = departementsInit.map(dept => ({
        id: crypto.randomUUID(),
        departement: dept,
        annee: moisPrec.annee,
        mois: moisPrec.mois,
        dateValidation: new Date(moisPrec.annee, moisPrec.mois, 0).toISOString(),
        validePar: adminUser.id
    }));
    await safeBulkAdd('validations_presences', validationsInit);

    const projetPalme = { id: crypto.randomUUID(), nom: 'Huile de Palme', actif: true };
    const projetCoco = { id: crypto.randomUUID(), nom: 'Huile de Coco', actif: false };
    await safeBulkAdd('projets', [projetPalme, projetCoco]);

    const compteBancaire = { id: crypto.randomUUID(), nom: 'Rawbank USD', titulaire: 'Huilerie du Congo SARL', numero: '00123456789', devise: 'USD', solde_initial: 10000 };
    await safeBulkAdd('comptes_bancaires', [compteBancaire]);

    const caisseId = crypto.randomUUID();
    await safeBulkAdd('caisses', [{ id: caisseId, nom: 'Caisse Principale', active: true }]);
    const sousCaisseUSD = { id: crypto.randomUUID(), caisseId, nom: 'Espèces USD', devise: 'USD', solde_initial: 5000, typePaiement: '1', actif: true };
    const sousCaisseCDF = { id: crypto.randomUUID(), caisseId, nom: 'Espèces CDF', devise: 'CDF', solde_initial: 2000000, typePaiement: '1', actif: true };
    await safeBulkAdd('sous_caisses', [sousCaisseUSD, sousCaisseCDF]);
    await safeBulkAdd('caisse_utilisateurs', [
        { id: crypto.randomUUID(), caisseId, utilisateurId: adminUser.id, peutCloturer: true },
        { id: crypto.randomUUID(), caisseId, utilisateurId: caissier.id, peutCloturer: false }
    ]);

    // ============================================================
    // BOUCLE ANNUELLE
    // ============================================================
    const toutesSemainesCaisse = [];
    const toutesFactures = [];
    const toutesFactureLignes = [];
    const tousMouvementsCaisse = [];
    const tousBonsLivraison = [];
    const tousBLLignes = [];
    const toutesPrimes = [];
    const toutesPresences = [];
    const tousLots = [];
    const toutesSemainesRecolte = [];
    const toutesSemainesProd = [];
    const toutesProdConsos = [];
    const toutesProdLots = [];
    const toutesConsosCarb = [];
    const tousMouvementsBancaires = [];
    const tousObjectifs = [];
    const produitsParClient = {};

    for (const annee of ANNEES) {
        const estCourante = annee === ANNEE_COURANTE;
        const facteur = facteurAnnee[annee];
        console.log(`📅 Année ${annee} (facteur ${facteur.toFixed(2)})...`);

        const postesAnneeCourante = postesBudgetParAnnee[annee];
        const postesSortieAnnee = postesAnneeCourante.filter(p => p.type === 'sortie' && !p.systeme);
        const posteVenteHuileAnnee = postesAnneeCourante.find(p => p.nom === 'Vente huile');

        // ---------- TAUX MENSUELS ----------
        const tauxMensuels = [];
        for (let m = 1; m <= 12; m++) tauxMensuels.push({ id: crypto.randomUUID(), annee, mois: m, taux: 2450 + Math.floor(Math.random() * 100) });
        await safeBulkAdd('taux_change_mensuel', tauxMensuels);

        // ---------- TAUX JOURNALIERS ----------
        const dateDebutAnnee = new Date(annee, 0, 1);
        const dateFinAnnee = estCourante ? new Date(maintenant) : new Date(annee, 11, 31);
        const tauxJournaliers = [];
        const dTaux = new Date(dateDebutAnnee);
        while (dTaux <= dateFinAnnee) {
            tauxJournaliers.push({ id: crypto.randomUUID(), date: isoDate(dTaux), taux: 2450 + Math.floor(Math.random() * 100) });
            dTaux.setDate(dTaux.getDate() + 1);
        }
        await safeBulkAdd('taux_change', tauxJournaliers);

        // ---------- BUDGET ----------
        const budgetData = {};
        for (const p of postesAnneeCourante) budgetData[p.id] = Array(12).fill(0);
        const budgetMensuelBase = {
            'Vente huile': 5000000, 'Transport régimes': 400000, 'Carburant': 250000,
            'Salaire - Production': 450000, 'Salaire - Comptabilité': 300000, 'Salaire - Vente': 200000,
            'Salaire - Logistique': 180000, 'Maintenance': 150000, 'Loyer': 100000,
            'Fournitures bureau': 80000, 'Honoraires comptables': 50000
        };
        for (const p of postesAnneeCourante) {
            const base = (budgetMensuelBase[p.nom] || 0) * facteur;
            for (let m = 0; m < 12; m++) {
                if (p.nom === 'Vente huile') budgetData[p.id][m] = Math.round(base * (1 + m * 0.015));
                else if (p.nom.includes('Salaire') || p.nom === 'Loyer' || p.nom === 'Honoraires comptables') budgetData[p.id][m] = Math.round(base);
                else budgetData[p.id][m] = Math.round(base * (0.9 + Math.random() * 0.2));
            }
        }
        await db.budget_versions.add({
            id: crypto.randomUUID(), annee, version: 1,
            date_creation: new Date(annee, 0, 1).toISOString(),
            utilisateur_id: adminUser.id, utilisateur_nom: adminUser.nom, donnees: budgetData
        });

        // ---------- SEMAINES CAISSE ----------
        const lundisAnnee = getLundisEntre(dateDebutAnnee, dateFinAnnee);
        const mapSemainesLocales = {};
        for (let i = 0; i < lundisAnnee.length; i++) {
            const lundi = lundisAnnee[i];
            const dimanche = new Date(lundi); dimanche.setDate(lundi.getDate() + 6);
            const estCloturee = !estCourante || dimanche < maintenant;
            const semaine = {
                id: crypto.randomUUID(), caisseId,
                dateDebut: isoDate(lundi), dateFin: isoDate(dimanche),
                soldeOuvertureUSD: 5000, soldeOuvertureCDF: 2000000,
                soldeClotureUSD: 0, soldeClotureCDF: 0,
                estCloturee, dateCloture: estCloturee ? isoDate(dimanche) : null,
                commentaireCloture: estCloturee ? 'Clôture auto' : ''
            };
            toutesSemainesCaisse.push(semaine);
            mapSemainesLocales[isoDate(lundi)] = semaine;
        }

        // ---------- LOTS ----------
        const lotsAnnee = [];
        const nbLots = Math.round(40 * facteur) + 10;
        for (let i = 1; i <= nbLots; i++) {
            const date = new Date(annee, 0, 5 + i * 7);
            if (date > dateFinAnnee) break;
            lotsAnnee.push({ id: crypto.randomUUID(), numero: `LOT-${annee}-${String(i).padStart(3, '0')}`, dateCreation: date.toISOString() });
        }
        tousLots.push(...lotsAnnee);

        // ---------- SEMAINES RÉCOLTE + PROD ----------
        const semainesRecolteAnnee = [];
        const semainesProdAnnee = [];
        for (let i = 0; i < lundisAnnee.length; i++) {
            const lundi = lundisAnnee[i];
            const dimanche = new Date(lundi); dimanche.setDate(lundi.getDate() + 6);
            if (lundi > dateFinAnnee) break;
            const facteurSaison = 1.0 + Math.sin(i / 6) * 0.15;
            const poidsRegimes = Math.round(5000 * facteur * facteurSaison + Math.random() * 500);
            semainesRecolteAnnee.push({
                id: crypto.randomUUID(), dateDebut: isoDate(lundi), dateFin: isoDate(dimanche),
                poidsRegimesTotal: poidsRegimes,
                nbRegimesTotal: Math.round(poidsRegimes / 25),
                nbPalmiersEntretenusTotal: 400 + Math.floor(Math.random() * 100),
                nbPalmiersVisitesTotal: 500 + Math.floor(Math.random() * 100),
                poidsMoyenRegime: 25, poidsRegimeParPalmier: 50
            });
            semainesProdAnnee.push({
                id: crypto.randomUUID(), dateDebut: isoDate(lundi), dateFin: isoDate(dimanche),
                consoGasoilTotal: Math.round(200 * facteur), consoEssenceTotal: Math.round(50 * facteur)
            });
        }
        toutesSemainesRecolte.push(...semainesRecolteAnnee);
        toutesSemainesProd.push(...semainesProdAnnee);

        // ---------- PRODUCTION CONSO + LOTS + CARBURANT ----------
        // ═══ ROUTAGE RÉCOLTES → PRODUCTIONS ═══
        // Scénarios générés (déterministes via i % 10) :
        //   r < 3       : récolte i → prod i          (même semaine)
        //   r < 6       : récolte i → prod i+1        (décalage 1 semaine)
        //   r < 7       : récolte i → prod i+2        (décalage 2 semaines)
        //   r < 9       : MIX → 3j prod i + 3j prod i+1 (multi-semaines)
        //   r = 9       : fallback décalage 1 semaine
        // Certaines semaines de PROD reçoivent ainsi 2-3 récoltes différentes,
        // ce qui déclenche la répartition proportionnelle de l'huile.
        const harvestRouting = {};
        for (let i = 0; i < semainesRecolteAnnee.length; i++) {
            const r = i % 10;
            if (r < 3) {
                harvestRouting[i] = [{ prodIdx: i, jours: 6 }];
            } else if (r < 6 && i + 1 < semainesProdAnnee.length) {
                harvestRouting[i] = [{ prodIdx: i + 1, jours: 6 }];
            } else if (r < 7 && i + 2 < semainesProdAnnee.length) {
                harvestRouting[i] = [{ prodIdx: i + 2, jours: 6 }];
            } else if (r < 9 && i + 1 < semainesProdAnnee.length) {
                harvestRouting[i] = [
                    { prodIdx: i, jours: 3 },
                    { prodIdx: i + 1, jours: 3 }
                ];
            } else if (i + 1 < semainesProdAnnee.length) {
                harvestRouting[i] = [{ prodIdx: i + 1, jours: 6 }];
            } else {
                harvestRouting[i] = [{ prodIdx: i, jours: 6 }];
            }
        }

        // Inverser : pour chaque PROD, lister les récoltes sources
        const prodSources = {};
        for (let i = 0; i < semainesProdAnnee.length; i++) prodSources[i] = [];
        for (const [hIdx, dests] of Object.entries(harvestRouting)) {
            for (const dest of dests) {
                if (!prodSources[dest.prodIdx]) prodSources[dest.prodIdx] = [];
                prodSources[dest.prodIdx].push({ harvestIdx: parseInt(hIdx), jours: dest.jours });
            }
        }

        for (let i = 0; i < semainesProdAnnee.length; i++) {
            const semaine = semainesProdAnnee[i];
            const dateSem = new Date(semaine.dateDebut);
            const sources = prodSources[i] || [];

            // Cap à 6 jours (semaine ouvrée) si plusieurs sources
            const totalJours = sources.reduce((s, x) => s + x.jours, 0);
            if (totalJours > 6) {
                const factor = 6 / totalJours;
                sources.forEach(s => { s.jours = Math.max(1, Math.floor(s.jours * factor)); });
            }

            // Tableau jour-par-jour : [harvestIdx, harvestIdx, ...]
            const jourHarvest = [];
            for (const src of sources) {
                for (let k = 0; k < src.jours; k++) jourHarvest.push(src.harvestIdx);
            }

            // Total fruits de la semaine conservé (~4800 kg), redistribué sur les jours
            const totalFruitsSemaine = Math.round(4800 * facteur);
            const nbJours = jourHarvest.length;
            const fruitsParJour = nbJours > 0 ? totalFruitsSemaine / nbJours : 0;

            for (let d = 0; d < nbJours; d++) {
                const dateJour = new Date(dateSem); dateJour.setDate(dateSem.getDate() + d);
                if (dateJour > dateFinAnnee) break;
                const harvestWeekId = semainesRecolteAnnee[jourHarvest[d]]?.id || null;
                toutesProdConsos.push({
                    id: crypto.randomUUID(), semaineProdId: semaine.id, date: isoDate(dateJour),
                    fruitsTransformesKg: Math.round(fruitsParJour * (0.9 + Math.random() * 0.2)),
                    consoGasoil: Math.round(20 * facteur), consoEssence: Math.round(5 * facteur),
                    semaineRecolteId: harvestWeekId,
                    nbTravailleurs: 4 + Math.floor(Math.random() * 4)
                });
                toutesConsosCarb.push({
                    id: crypto.randomUUID(), semaineProdId: semaine.id, date: isoDate(dateJour),
                    carburant_type_id: carburantTypes[0].id,
                    quantite: Math.round(20 * facteur + Math.random() * 5),
                    utilisation_id: carburantUtilisations[0].id
                });
                toutesConsosCarb.push({
                    id: crypto.randomUUID(), semaineProdId: semaine.id, date: isoDate(dateJour),
                    carburant_type_id: carburantTypes[1].id,
                    quantite: Math.round(5 * facteur + Math.random() * 2),
                    utilisation_id: carburantUtilisations[2].id
                });
            }

            // Lots : chaque lot référence une source de récolte différente
            for (let j = 0; j < 2; j++) {
                const lot = lotsAnnee[(i * 2 + j) % lotsAnnee.length];
                if (!lot) continue;
                const cond = conditionnements[j % 3];
                const volumeL = Math.round((180 + Math.random() * 100) * facteur);
                const src = sources.length > 0 ? sources[j % sources.length] : null;
                const harvestWeek = src ? semainesRecolteAnnee[src.harvestIdx] : null;
                toutesProdLots.push({
                    id: crypto.randomUUID(), semaineProdId: semaine.id,
                    numeroLot: lot.numero, date: semaine.dateDebut,
                    fruitsTransformesKg: Math.round(volumeL * 4.5),
                    semaineRecolteId: harvestWeek?.id,
                    volumeHuileL: volumeL, conditionnementId: cond.id, lotId: lot.id,
                    tauxAcidite: 0.5 + Math.random() * 0.3,
                    noteGout: 7 + Math.floor(Math.random() * 3), noteOdeur: 8, noteCouleur: 9
                });
            }
        }

        // ---------- FACTURES ----------
        const moisFin = estCourante ? maintenant.getMonth() + 1 : 12;
        for (let mois = 0; mois < moisFin; mois++) {
            const nbFactures = 5 + Math.floor(Math.random() * 3);
            for (let i = 0; i < nbFactures; i++) {
                const client = clients[Math.floor(Math.random() * clients.length)];
                const adressesActives = client.adressesLivraison.filter(a => a.actif);
                if (adressesActives.length === 0) continue;
                const adresseLiv = adressesActives[Math.floor(Math.random() * adressesActives.length)];
                const contactIdsAdr = adresseLiv.contactIds || [];
                const contactsAdr = client.contacts.filter(c => contactIdsAdr.includes(c.id));
                const contactLiv = contactsAdr.length > 0
                    ? contactsAdr[Math.floor(Math.random() * contactsAdr.length)]
                    : null;
                const vendeur = [vendeur1, vendeur2].find(v => v.id === client.responsableId) || vendeur1;

                const jourMax = (estCourante && mois === maintenant.getMonth()) ? maintenant.getDate() : new Date(annee, mois + 1, 0).getDate();
                const jour = 1 + Math.floor(Math.random() * jourMax);
                const date = `${annee}-${String(mois + 1).padStart(2, '0')}-${String(jour).padStart(2, '0')}`;
                if (new Date(date) > maintenant) continue;

                const factureId = crypto.randomUUID();
                const devise = Math.random() > 0.5 ? 'CDF' : 'USD';
                const totalHT = Math.round((devise === 'CDF' ? 100000 + Math.random() * 300000 : 40 + Math.random() * 200) * facteur);
                const rand = Math.random();
                let statutPaiement;
                if (rand < 0.7) statutPaiement = 'payée';
                else if (rand < 0.9) statutPaiement = 'partiel';
                else statutPaiement = 'en_attente';

                const adresseFacturationSnapshot = [client.adresseFacturation?.adresse, client.adresseFacturation?.ville]
                    .filter(Boolean).join(', ');
                const adresseLivraisonSnapshot = `${adresseLiv.adresse}, ${adresseLiv.ville}${adresseLiv.reference ? ' · ' + adresseLiv.reference : ''}`;

                toutesFactures.push({
                    id: factureId,
                    numero: `F${annee.toString().slice(-2)}${String(mois * 10 + i + 1).padStart(3, '0')}`,
                    date, echeance: '30j',
                    dateEcheance: new Date(new Date(date).getTime() + 30 * 86400000).toISOString().slice(0, 10),
                    clientId: client.id,
                    adresseLivraisonId: adresseLiv.id,
                    adresseFacturationSnapshot,
                    adresseLivraisonSnapshot,
                    contactLivraisonId: contactLiv ? contactLiv.id : null,
                    vendeurId: vendeur.id,
                    siteId: sites[0].id, devise,
                    tarif: devise === 'CDF' ? 'B' : 'A',
                    remise: 0, remiseMontant: 0, remiseType: 'amount',
                    totalHT, statutLivraison: 'livrée', statutPaiement,
                    typeFacture: 'huile', blSelectionne: true, dateLivraison: date,
                    datePaiement: null,   // sera défini dans la boucle paiement (avec délai)
                    notes: '', dateCreation: new Date().toISOString(),
                    updatedAt: new Date().toISOString()
                });

                if (!produitsParClient[client.id]) produitsParClient[client.id] = new Set();
                for (let j = 0; j < 2; j++) {
                    const cond = conditionnements[j];
                    const qte = 5 + Math.floor(Math.random() * 15);
                    const pu = devise === 'CDF' ? (cond.capaciteL === 1 ? 6000 : 27500) : (cond.capaciteL === 1 ? 2.5 : 11);
                    toutesFactureLignes.push({
                        id: crypto.randomUUID(), factureId,
                        conditionnementId: cond.id, quantite: qte,
                        prixUnitaire: pu, prixTotal: qte * pu, remiseLigne: 0
                    });
                    produitsParClient[client.id].add(cond.nom);
                }
            }
        }

        // ---------- MOUVEMENTS CAISSE (détail complet) ----------
        const facturesAnnee = toutesFactures.filter(f => f.date.startsWith(String(annee)));

        for (let mois = 0; mois < moisFin; mois++) {
            // A. DÉPENSES par poste budgétaire (plusieurs mouvements par poste)
            for (const p of postesSortieAnnee) {
                const budgetMois = budgetData[p.id][mois];
                const estDepassement = Math.random() < 0.3;
                const ratio = estDepassement ? 1.15 + Math.random() * 0.35 : 0.8 + Math.random() * 0.35;
                const totalMois = Math.round(budgetMois * ratio);
                const nbMvts = 1 + Math.floor(Math.random() * 3);
                let reste = totalMois;

                for (let i = 0; i < nbMvts; i++) {
                    let montant;
                    if (i === nbMvts - 1) montant = reste;
                    else {
                        montant = Math.round(reste / (nbMvts - i) * (0.6 + Math.random() * 0.8));
                        if (montant > reste) montant = reste;
                    }
                    reste -= montant;
                    if (montant <= 0) continue;

                    const jourMax = new Date(annee, mois + 1, 0).getDate();
                    const jour = 1 + Math.floor(Math.random() * jourMax);
                    const date = `${annee}-${String(mois + 1).padStart(2, '0')}-${String(jour).padStart(2, '0')}`;
                    if (new Date(date) > maintenant) continue;

                    const semaine = trouverSemaineDansMap(mapSemainesLocales, date);
                    if (!semaine || !semaine.estCloturee) continue;

                    tousMouvementsCaisse.push({
                        id: crypto.randomUUID(), caisseId, sousCaisseId: sousCaisseCDF.id,
                        semaineId: semaine.id, date, type: 'sortie',
                        montant, devise: 'CDF', montant_cdf: montant, montant_usd: montant / 2500,
                        posteBudgetaire: p.nom, factureId: null,
                        justificatif: `Dépense ${p.nom}`,
                        commentaire: '', designation: `Dépense ${p.nom}`,
                        status: 'validé', aJustifier: false, estCorrection: false,
                        typeCorrection: null, remplaceParCorrection: false, annule: false,
                        parentId: null, correctionParentId: null,
                        dateCreation: new Date().toISOString()
                    });
                }
            }

            // B. PAIEMENTS liés aux factures — avec DÉLAI pour créer des paiements différés
            //    (indispensable pour que la "barre verte" des encaissements antérieurs
            //     apparaisse dans les graphiques Débiteurs de Ventes.vue et Dashboard.vue)
            const facturesMois = facturesAnnee.filter(f => {
                const d = new Date(f.date);
                return d.getFullYear() === annee && d.getMonth() === mois;
            });
            for (const f of facturesMois) {
                if (f.statutPaiement === 'en_attente') continue;
                const montantPaye = f.statutPaiement === 'payée' ? f.totalHT : f.totalHT * 0.5;

                // Délai aléatoire : facture payée → 0–30 j, facture partielle → 15–60 j
                const delaiMin = f.statutPaiement === 'payée' ? 0 : 15;
                const delaiMax = f.statutPaiement === 'payée' ? 30 : 60;
                const delai = delaiMin + Math.floor(Math.random() * (delaiMax - delaiMin + 1));
                const datePaiementObj = new Date(f.date);
                datePaiementObj.setDate(datePaiementObj.getDate() + delai);

                // Si le paiement tombe dans le futur → la facture reste impayée
                if (datePaiementObj > maintenant) {
                    f.statutPaiement = 'en_attente';
                    f.datePaiement = null;
                    continue;
                }
                const datePaiementStr = isoDate(datePaiementObj);

                // La semaine caisse doit correspondre à la DATE DE PAIEMENT (pas à la date facture)
                const semaine = trouverSemaineDansMap(mapSemainesLocales, datePaiementStr);
                if (!semaine || !semaine.estCloturee) {
                    f.statutPaiement = 'en_attente';
                    f.datePaiement = null;
                    continue;
                }

                const sc = f.devise === 'USD' ? sousCaisseUSD : sousCaisseCDF;
                const tauxJour = 2500;
                const montantCDF = f.devise === 'CDF' ? montantPaye : montantPaye * tauxJour;
                const montantUSD = f.devise === 'USD' ? montantPaye : montantPaye / tauxJour;

                tousMouvementsCaisse.push({
                    id: crypto.randomUUID(), caisseId, sousCaisseId: sc.id,
                    semaineId: semaine.id, date: datePaiementStr, type: 'entree',
                    montant: montantPaye, devise: f.devise,
                    montant_cdf: montantCDF, montant_usd: montantUSD,
                    posteBudgetaire: 'Vente huile', factureId: f.id,
                    justificatif: `Paiement facture ${f.numero}`,
                    commentaire: f.statutPaiement === 'partiel' ? 'Paiement partiel' : 'Paiement complet',
                    designation: `Paiement facture ${f.numero}`,
                    status: 'validé', aJustifier: false, estCorrection: false,
                    typeCorrection: null, remplaceParCorrection: false, annule: false,
                    parentId: null, correctionParentId: null,
                    montant_converti_facture: montantPaye,
                    dateCreation: new Date().toISOString()
                });

                // Met à jour la facture avec la vraie date de paiement
                f.datePaiement = datePaiementStr;
            }

            // C. COMPLÉMENT ventes comptoir (comble l'objectif de CA)
            const totalRevenusMois = facturesMois
                .filter(f => f.statutPaiement !== 'en_attente')
                .reduce((sum, f) => {
                    const mp = f.statutPaiement === 'payée' ? f.totalHT : f.totalHT * 0.5;
                    return sum + (f.devise === 'CDF' ? mp : mp * 2500);
                }, 0);
            const objectifRevenu = Math.round(budgetData[posteVenteHuileAnnee.id][mois] * (0.9 + Math.random() * 0.25));
            const manque = Math.max(0, objectifRevenu - totalRevenusMois);

            if (manque > 0) {
                const jourMax = new Date(annee, mois + 1, 0).getDate();
                const jour = 1 + Math.floor(Math.random() * jourMax);
                const date = `${annee}-${String(mois + 1).padStart(2, '0')}-${String(jour).padStart(2, '0')}`;
                const semaine = trouverSemaineDansMap(mapSemainesLocales, date);
                if (semaine && semaine.estCloturee && new Date(date) <= maintenant) {
                    tousMouvementsCaisse.push({
                        id: crypto.randomUUID(), caisseId, sousCaisseId: sousCaisseCDF.id,
                        semaineId: semaine.id, date, type: 'entree',
                        montant: manque, devise: 'CDF', montant_cdf: manque, montant_usd: manque / 2500,
                        posteBudgetaire: 'Vente huile', factureId: null,
                        justificatif: 'Ventes comptoir', commentaire: '',
                        designation: 'Ventes comptoir', status: 'validé',
                        aJustifier: false, estCorrection: false, typeCorrection: null,
                        remplaceParCorrection: false, annule: false,
                        parentId: null, correctionParentId: null,
                        dateCreation: new Date().toISOString()
                    });
                }
            }
        }

        // ---------- BL (distribués sur toute l'année) ----------
        const nbBL = Math.min(25, facturesAnnee.length);
        const pasBL = Math.max(1, Math.floor(facturesAnnee.length / nbBL));
        const indicesBL = [];
        for (let k = 0; k < nbBL; k++) {
            const idx = Math.min(facturesAnnee.length - 1, k * pasBL + Math.floor(Math.random() * pasBL));
            if (!indicesBL.includes(idx)) indicesBL.push(idx);
        }
        for (let i = 0; i < indicesBL.length; i++) {
            const fact = facturesAnnee[indicesBL[i]];
            if (!fact) continue;
            const blId = crypto.randomUUID();
            tousBonsLivraison.push({
                id: blId,
                numero: `BL${annee.toString().slice(-2)}${String(i + 1).padStart(3, '0')}`,
                factureId: fact.id, date: fact.date,
                siteId: sites[0].id, statut: 'livré',
                vendeurId: fact.vendeurId,
                contactLivraisonId: fact.contactLivraisonId,
                superviseurValidation: null, notes: ''
            });
            const lignesFact = toutesFactureLignes.filter(l => l.factureId === fact.id);
            for (let j = 0; j < lignesFact.length; j++) {
                const lot = lotsAnnee[j % lotsAnnee.length];
                if (!lot) continue;
                tousBLLignes.push({
                    id: crypto.randomUUID(), blId, lotId: lot.id,
                    conditionnementId: lignesFact[j].conditionnementId,
                    quantiteLivree: lignesFact[j].quantite
                });
            }
        }

        // ---------- OBJECTIFS ----------
        const objectifsBase = {
            Regimes: 5500, TauxFruits: 62, TauxExtraction: 22, TauxGlobal: 13.6,
            Huile: 1200, VolumeVentes: 1000, PrixMoyenVente: 2600, Ventes: 2600000,
            Qualite: 7.8, Acidite: 0.55, ConsoGasoil: 200, ConsoEssence: 50
        };
        for (const [domaine, base] of Object.entries(objectifsBase)) {
            tousObjectifs.push({ id: crypto.randomUUID(), annee, domaine, vendeur_id: null, donnees: Array(12).fill(base * facteur) });
        }
        for (const v of [vendeur1, vendeur2]) {
            tousObjectifs.push({ id: crypto.randomUUID(), annee, domaine: 'BonusVolumeMin', vendeur_id: v.id, donnees: Array(12).fill(200 * facteur) });
            tousObjectifs.push({ id: crypto.randomUUID(), annee, domaine: 'BonusPrixMin', vendeur_id: v.id, donnees: Array(12).fill(2500) });
            tousObjectifs.push({ id: crypto.randomUUID(), annee, domaine: 'BonusParLitre', vendeur_id: v.id, donnees: Array(12).fill(50) });
        }

        // ---------- PRÉSENCES + PRIMES ----------
        for (const t of travailleurs) {
            for (let m = 1; m <= moisFin; m++) {
                toutesPresences.push({
                    id: crypto.randomUUID(), travailleur_id: t.id, annee, mois: m,
                    jours_vacances: Math.floor(Math.random() * 3),
                    jours_maladie: Math.floor(Math.random() * 2),
                    jours_suspension: Math.floor(Math.random() * 2), motif: ''
                });
                if (Math.random() > 0.7) {
                    toutesPrimes.push({
                        id: crypto.randomUUID(), travailleur_id: t.id, annee, mois: m,
                        montant: Math.round((10000 + Math.random() * 30000) * facteur),
                        libelle: `Prime ${t.departement}`,
                        payee: Math.random() > 0.5
                    });
                }
            }
        }

        // ---------- MOUVEMENTS BANCAIRES ----------
        const importId = crypto.randomUUID();
        await db.imports_bancaires.add({
            id: importId, compte_id: compteBancaire.id, semaine_id: null,
            date_import: new Date(annee, 0, 5).toISOString(),
            nom_fichier: `releve_${annee}.csv`, statut: 'valide'
        });
        for (let m = 0; m < moisFin; m++) {
            for (let i = 0; i < 3; i++) {
                const jour = 1 + Math.floor(Math.random() * 28);
                const date = `${annee}-${String(m + 1).padStart(2, '0')}-${String(jour).padStart(2, '0')}`;
                if (new Date(date) > maintenant) continue;
                const montant = Math.round((500 + Math.random() * 2000) * facteur);
                tousMouvementsBancaires.push({
                    id: crypto.randomUUID(), import_id: importId, compte_id: compteBancaire.id,
                    date_operation: date, date_valeur: date,
                    libelle: i % 2 === 0 ? 'Virement client' : 'Frais bancaires',
                    montant, devise: 'USD', montant_cdf: montant * 2500, montant_usd: montant,
                    type: i % 2 === 0 ? 'credit' : 'debit',
                    poste_id: null, caisse_id: null,
                    statut: 'brouillon', verification: 'pending'
                });
            }
        }

        // ---------- PARAMÈTRES ANALYTIQUES (démo) ----------
        // Mappe chaque poste budgétaire de l'année vers sa catégorie analytique
        // + nature (variable/fixe) + département. Utilisé par AnalyseCouts.vue.
        const mappingAnalytique = {
            'Vente huile': { type_analyse: 'vente', categorie_cout: 'vente_admin', nature_charge: null, departement: 'Vente' },
            'Transport régimes': { type_analyse: 'charge', categorie_cout: 'achat_mp', nature_charge: 'variable', departement: 'Logistique' },
            'Carburant': { type_analyse: 'charge', categorie_cout: 'production', nature_charge: 'variable', departement: 'Production' },
            'Salaire - Production': { type_analyse: 'charge', categorie_cout: 'production', nature_charge: 'variable', departement: 'Production' },
            'Salaire - Comptabilité': { type_analyse: 'charge', categorie_cout: 'fixe_autre', nature_charge: 'fixe', departement: 'Comptabilité' },
            'Salaire - Vente': { type_analyse: 'charge', categorie_cout: 'vente_admin', nature_charge: 'variable', departement: 'Vente' },
            'Salaire - Logistique': { type_analyse: 'charge', categorie_cout: 'production', nature_charge: 'variable', departement: 'Logistique' },
            'Maintenance': { type_analyse: 'charge', categorie_cout: 'fixe_production', nature_charge: 'fixe', departement: 'Production' },
            'Loyer': { type_analyse: 'charge', categorie_cout: 'fixe_autre', nature_charge: 'fixe', departement: 'Administration' },
            'Fournitures bureau': { type_analyse: 'charge', categorie_cout: 'vente_admin', nature_charge: 'variable', departement: 'Administration' },
            'Honoraires comptables': { type_analyse: 'charge', categorie_cout: 'fixe_autre', nature_charge: 'fixe', departement: 'Comptabilité' }
        };
        for (const poste of postesBudgetParAnnee[annee]) {
            const m = mappingAnalytique[poste.nom];
            if (!m) continue;
            await db.parametres_analytiques.add({
                id: crypto.randomUUID(),
                annee,
                projetId: projetPalme.id,
                posteId: poste.id,
                type_analyse: m.type_analyse,
                categorie_cout: m.categorie_cout,
                nature_charge: m.nature_charge,
                departement: m.departement,
                pourcentage: 100
            });
        }
    }

    // ============================================================
    // MOUVEMENTS HUILE (production + livraisons)
    // ============================================================
    const siteProdId = sites.find(s => s.estProduction)?.id || sites[0].id;
    const tousMouvements = [];
    const tousMouvementLignes = [];

    // 1. Production → mouvements d'entrée
    for (const pl of toutesProdLots) {
        if (!pl.volumeHuileL || pl.volumeHuileL <= 0) continue;
        const cond = conditionnements.find(c => c.id === pl.conditionnementId);
        const quantite = Math.round(pl.volumeHuileL / (cond?.capaciteL || 1));
        if (quantite <= 0) continue;

        const mouvementId = crypto.randomUUID();
        tousMouvements.push({
            id: mouvementId,
            type: 'production',
            date: new Date(pl.date).toISOString(),
            description: `Production semaine du ${pl.date}`,
            statut: 'validé',
            siteId: siteProdId,
            semaineId: pl.semaineProdId
        });
        tousMouvementLignes.push({
            id: crypto.randomUUID(),
            mouvementId,
            lotId: pl.lotId,
            conditionnementId: pl.conditionnementId,
            quantite,
            siteSource: null,
            siteDestination: siteProdId
        });
    }

    // 2. Livraisons → mouvements de sortie
    const facturesById = {};
    for (const f of toutesFactures) facturesById[f.id] = f;
    const clientsById = {};
    for (const c of clients) clientsById[c.id] = c;

    for (const bl of tousBonsLivraison) {
        const lignes = tousBLLignes.filter(l => l.blId === bl.id);
        if (lignes.length === 0) continue;
        const facture = facturesById[bl.factureId];
        if (!facture) continue;
        const client = clientsById[facture.clientId];

        const mouvementId = crypto.randomUUID();
        tousMouvements.push({
            id: mouvementId,
            type: 'livraison',
            date: new Date(bl.date).toISOString(),
            description: `Livraison facture ${facture.numero}`,
            statut: 'validé',
            siteId: bl.siteId,
            notes: `Client : ${client?.nom || 'Inconnu'}`
        });
        for (const l of lignes) {
            tousMouvementLignes.push({
                id: crypto.randomUUID(),
                mouvementId,
                lotId: l.lotId,
                conditionnementId: l.conditionnementId,
                quantite: l.quantiteLivree,
                siteSource: bl.siteId,
                siteDestination: null
            });
        }
    }
    console.log(`📦 Mouvements huile : ${tousMouvements.length} mvts, ${tousMouvementLignes.length} lignes`);

    // ============================================================
    // INSERTION FINALE
    // ============================================================
    console.log("💾 Insertion...");
    await safeBulkAdd('semaines_caisse', toutesSemainesCaisse);
    await safeBulkAdd('lots', tousLots);
    await safeBulkAdd('semaines_recolte', toutesSemainesRecolte);
    await safeBulkAdd('semaines_production', toutesSemainesProd);
    await safeBulkAdd('production_consommation', toutesProdConsos);
    await safeBulkAdd('production_lot', toutesProdLots);
    await safeBulkAdd('production_consommation_carburant', toutesConsosCarb);
    await safeBulkAdd('factures', toutesFactures);
    await safeBulkAdd('facture_lignes', toutesFactureLignes);
    await safeBulkAdd('mouvementsCaisse', tousMouvementsCaisse);
    await safeBulkAdd('bons_livraison', tousBonsLivraison);
    await safeBulkAdd('bl_lignes', tousBLLignes);
    await safeBulkAdd('mouvements', tousMouvements);
    await safeBulkAdd('mouvement_lignes', tousMouvementLignes);
    await safeBulkAdd('objectifs_mensuels', tousObjectifs);
    await safeBulkAdd('presence_suspension', toutesPresences);
    await safeBulkAdd('primes', toutesPrimes);
    await safeBulkAdd('mouvements_bancaires', tousMouvementsBancaires);

    // Mise à jour produitsAchetes
    for (const client of clients) {
        const prods = produitsParClient[client.id];
        if (prods && prods.size > 0) {
            await db.clients.update(client.id, { produitsAchetes: [...prods].join(', ') });
        }
    }

    // Stocks huile
    const stocksFinal = [];
    for (const site of sites) for (const lot of tousLots.slice(0, 20)) for (const cond of conditionnements) {
        stocksFinal.push({ id: crypto.randomUUID(), siteId: site.id, lotId: lot.id, conditionnementId: cond.id, quantite: 50 + Math.floor(Math.random() * 150) });
    }
    await safeBulkAdd('stocks', stocksFinal);

    // Carburant mouvements
    const carbMvts = [];
    for (const c of toutesConsosCarb) {
        carbMvts.push({ id: crypto.randomUUID(), carburant_type_id: c.carburant_type_id, site_id: sites[0].id, date: c.date, type: 'sortie', quantite: c.quantite, utilisation_id: c.utilisation_id, source: 'production', reference_id: c.semaineProdId });
    }
    await safeBulkAdd('carburant_mouvements', carbMvts);

    // ============================================================
    // VÉRIFICATION
    // ============================================================
    const maxDate = (arr, field = 'date') => {
        if (!arr.length) return '—';
        return arr.reduce((max, x) => (x[field] > max ? x[field] : max), arr[0][field]);
    };
    const minDate = (arr, field = 'date') => {
        if (!arr.length) return '—';
        return arr.reduce((min, x) => (x[field] < min ? x[field] : min), arr[0][field]);
    };
    console.log('=== 📊 VÉRIFICATION DES DATES ===');
    console.log(`Factures : ${minDate(toutesFactures)} → ${maxDate(toutesFactures)} (${toutesFactures.length})`);
    console.log(`Mouvements caisse : ${minDate(tousMouvementsCaisse)} → ${maxDate(tousMouvementsCaisse)} (${tousMouvementsCaisse.length})`);
    console.log(`Semaines caisse : ${minDate(toutesSemainesCaisse, 'dateDebut')} → ${maxDate(toutesSemainesCaisse, 'dateFin')} (${toutesSemainesCaisse.length})`);
    console.log(`BL : ${minDate(tousBonsLivraison)} → ${maxDate(tousBonsLivraison)} (${tousBonsLivraison.length})`);
    console.log(`Présences : ${minDate(toutesPresences, 'mois')} max mois ${maxDate(toutesPresences, 'mois')}`);

    // ============================================================
    // SYNCHRONISATION VERS LE SERVEUR (obligatoire)
    // ============================================================
    console.log("📤 Synchronisation vers le serveur...");
    try {
        await apiService.syncToServer();
        console.log('✅ Synchronisé avec le serveur');
    } catch (e) {
        console.warn('⚠️ Sync serveur échouée:', e.message);
        alert("⚠️ Les données locales sont prêtes, MAIS la synchronisation serveur a échoué.\n\n" +
            "Vérifiez que le backend est lancé, puis allez dans\n" +
            "Paramètres → Synchronisation → et cliquez sur 'Envoyer vers serveur' (à ajouter)\n\n" +
            "En attendant, vous pouvez tester en local avec le compte admin.");
    }

    // Forcer la reconnexion (vide la session)
    localStorage.removeItem('currentUser');

    alert(
        "✅ Données générées jusqu'au " + isoDate(maintenant) + " !\n\n" +
        `• ${clients.length} clients\n` +
        `• ${toutesFactures.length} factures (max ${maxDate(toutesFactures)})\n` +
        `• ${tousMouvementsCaisse.length} mouvements caisse (max ${maxDate(tousMouvementsCaisse)})\n` +
        `• ${toutesSemainesCaisse.length} semaines caisse\n` +
        `• ${tousBonsLivraison.length} bons de livraison\n` +
        `• ${toutesProdConsos.length} consommations prod\n\n` +
        "Comptes : admin/admin123, vente/vente, pierre/pierre, caissier/caisse, prod/prod\n\n" +
        "🔐 Reconnectez-vous pour voir les nouvelles données."
    );
    window.location.href = '/login';
}