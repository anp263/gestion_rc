// src/data/referentiel.js
// Référentiel réel 2025-2026.
// IDs FIXES pour garantir les références croisées.
// ⚠️ Plan comptable & journaux SUPPRIMÉS (plus utilisés).

export const SITES = [
    { id: 'site-kapangu', nom: 'Huilerie Kapangu', estProduction: true },
    { id: 'site-entrepot', nom: 'Entrepôt Kinshasa', estProduction: false },
];

export const CONDITIONNEMENTS = [
    { id: 'cond-B25', nom: 'Bidon 25L', code: 'B25', capaciteL: 25, retour_possible: true, actif: true, ordre: 1 },
    { id: 'cond-B5', nom: 'Bidon 5L', code: 'B5', capaciteL: 5, retour_possible: true, actif: true, ordre: 2 },
    { id: 'cond-B1', nom: 'Bidon 1L', code: 'B1', capaciteL: 1, retour_possible: true, actif: true, ordre: 3 },
];

export const ARTICLES_FOURNITURE = [
    { id: 'art-bidon-25', nom: 'Bidon vide 25L', type: 'contenant_vide', unite: 'pièce', seuil_alerte: 30, actif: true },
    { id: 'art-bidon-5', nom: 'Bidon vide 5L', type: 'contenant_vide', unite: 'pièce', seuil_alerte: 50, actif: true },
    { id: 'art-etq-5', nom: 'Étiquette 5L', type: 'etiquette', unite: 'pièce', seuil_alerte: 100, actif: true },
    { id: 'art-bidon-1', nom: 'Bidon vide 1L', type: 'contenant_vide', unite: 'pièce', seuil_alerte: 50, actif: true },
    { id: 'art-etq-1', nom: 'Étiquette 1L', type: 'etiquette', unite: 'pièce', seuil_alerte: 100, actif: true },
];

export const CONDITIONNEMENT_COMPOSANTS = [
    { id: 'cc-B25-1', conditionnement_id: 'cond-B25', article_fourniture_id: 'art-bidon-25', quantite: 1 },
    { id: 'cc-B5-1', conditionnement_id: 'cond-B5', article_fourniture_id: 'art-bidon-5', quantite: 1 },
    { id: 'cc-B5-2', conditionnement_id: 'cond-B5', article_fourniture_id: 'art-etq-5', quantite: 1 },
    { id: 'cc-B1-1', conditionnement_id: 'cond-B1', article_fourniture_id: 'art-bidon-1', quantite: 1 },
    { id: 'cc-B1-2', conditionnement_id: 'cond-B1', article_fourniture_id: 'art-etq-1', quantite: 1 },
];

export const CARBURANT_TYPES = [
    { id: 'carb-gasoi', nom: 'Gasoil', unite: 'L', facteur_co2: 2.68 },
    { id: 'carb-essence', nom: 'Essence', unite: 'L', facteur_co2: 2.31 },
];

export const CARBURANT_UTILISATIONS = [
    { id: 'carbu-presse', nom: 'Presse', departement: 'Production' },
    { id: 'carbu-transport', nom: 'Transport des régimes', departement: 'Achat' }, // ← à confirmer (Logistique/Achat)
];

export const MODES_PAIEMENT = [
    { id: 'mp-liquide', nom: 'Liquide', actif: true },
    { id: 'mp-mpesa', nom: 'Mpesa', actif: true },
    { id: 'mp-virement', nom: 'Virement bancaire', actif: true },
];

export const TYPES_CLIENTS = [
    { id: 'tc-prive', nom: 'Privé' },
    { id: 'tc-boutique', nom: 'Boutique' },
    { id: 'tc-supermarche', nom: 'Supermarché' },
    { id: 'tc-autres', nom: 'Autres (hôtel, site internet, etc.)' },
];

// ══════════ DÉPARTEMENTS ══════════
export const DEPARTEMENTS = ['Achat', 'Production', 'Vente', 'Admin'];

// ══════════ POSTES DE TRAVAIL (dédoublonné) ══════════
export const POSTES_TRAVAIL = [
    { id: 'poste-chef-eq-huil', nom: "Chef d'équipe huilerie" },
    { id: 'poste-chef-eq-adj-huil', nom: "Chef d'équipe adjoint huilerie" },
    { id: 'poste-cuisiniere', nom: 'Cuisinière' },
    { id: 'poste-gardien', nom: 'Gardien' },
    { id: 'poste-ouvrier-huil', nom: 'Ouvrier huilerie' },
    { id: 'poste-chauffeur', nom: 'Chauffeur' },
    { id: 'poste-ouvrier-recolte', nom: 'Ouvrier récolte' },
    { id: 'poste-caissiere', nom: 'Caissière' },
    { id: 'poste-superviseur', nom: 'Superviseur' },
    { id: 'poste-commerciale', nom: 'Commerciale' },
    { id: 'poste-assist-logistique', nom: 'Assistant logistique' },
    { id: 'poste-comptable', nom: 'Responsable comptable' },
    { id: 'poste-mecanicien', nom: 'Mécanicien' },
    { id: 'poste-resp-vente', nom: 'Responsable vente huile Kinshasa' },
];

// ══════════ VILLES ══════════
export const VILLES = ['Kinshasa', 'Kimpese'];

// ══════════ SECTEURS (Kinshasa) ══════════
export const SECTEURS = [
    'Gombe', 'Ngaliema', 'Limete', 'Bandal', 'Kintambo', 'Masina', 'Victoire',
    'Mimosa', 'Selembao', 'Mont-Ngafula', 'Lingwala', 'Barumbu', 'Matonge',
    'Yolo', 'Kigansani', 'Matete', 'Makala', 'Lemba', 'Ndjili', 'Kinkole',
    'Maluku', 'Kasa Vubu', 'Bumbu', 'Ngaba',
];

// ══════════ CAISSES ══════════
// Kinshasa (ex-vente Kin, renommé) — Gloriane (superviseur vente)
// Kapangu — Arlette (caissière)
export const CAISSES = [
    { id: 'caisse-kinshasa', nom: 'Kinshasa', active: true, actif: true, type: 'principale', responsable_id: 'user-gloriane' },
    { id: 'caisse-kapangu', nom: 'Kapangu', active: true, actif: true, type: 'principale', responsable_id: 'user-arlette' },
];

export const SOUS_CAISSES = [
    // Kinshasa (4 sous-caisses)
    {
        id: 'sc-kinshasa-fc', caisseId: 'caisse-kinshasa', nom: 'FC', devise: 'CDF',
        solde_initial: 735800, soldes_initiaux: { 2025: 426500, 2026: 735800 },
        typePaiement: 'especes', actif: true
    },
    {
        id: 'sc-kinshasa-usd', caisseId: 'caisse-kinshasa', nom: 'US$', devise: 'USD',
        solde_initial: 174, soldes_initiaux: { 2025: 2560.38, 2026: 174 },
        typePaiement: 'especes', actif: true
    },
    {
        id: 'sc-kinshasa-mpesa-fc', caisseId: 'caisse-kinshasa', nom: 'Mpesa FC', devise: 'CDF',
        solde_initial: 0, soldes_initiaux: { 2025: 0, 2026: 0 },
        typePaiement: 'mobile', actif: true
    },
    {
        id: 'sc-kinshasa-mpesa-usd', caisseId: 'caisse-kinshasa', nom: 'Mpesa US$', devise: 'USD',
        solde_initial: 77, soldes_initiaux: { 2025: 0, 2026: 77 },
        typePaiement: 'mobile', actif: true
    },
    // Kapangu (2 sous-caisses)
    {
        id: 'sc-kapangu-fc', caisseId: 'caisse-kapangu', nom: 'FC', devise: 'CDF',
        solde_initial: 551100, soldes_initiaux: { 2025: 1505000, 2026: 551100 },
        typePaiement: 'especes', actif: true
    },
    {
        id: 'sc-kapangu-usd', caisseId: 'caisse-kapangu', nom: 'US$', devise: 'USD',
        solde_initial: 0, soldes_initiaux: { 2025: 7500, 2026: 0 },
        typePaiement: 'especes', actif: true
    },
];

// ══════════ UTILISATEURS ══════════
// ⚠️ Plus de `groupes` (confirmé : tout passe par `permissions`).
// ⚠️ Mots de passe à confirmer. Proposition : changeme pour tous.
// ⚠️ Rôles d'Antoine (superviseur technique) et Marie-Hélène (Directrice) à valider.
export const UTILISATEURS = [
    {
        id: 'user-marie-helene', nom: 'Marie-Hélène', login: 'marie-helene',
        mot_de_passe: 'changeme', role: 'superviseur',
        permissions: {
            recolte: 'ecriture', production: 'ecriture', stocks: 'ecriture',
            clientsFactures: 'ecriture', caisses: 'ecriture_apres_cloture',
            budgets: 'ecriture', analyse_couts: 'ecriture', reglages: 'ecriture',
            travailleurs: 'ecriture', banque: 'ecriture', ventes: 'ecriture',
            comptabilite: 'ecriture',
        },
        caissesAccessibles: {}, accesSites: {},
        clientGroups: { '*': 'ecriture' }, travailleursDepartements: { '*': 'ecriture' },
    },
    {
        id: 'user-antoine', nom: 'Antoine', login: 'antoine',
        mot_de_passe: 'changeme', role: 'superviseur_technique',
        permissions: {
            recolte: 'lecture', production: 'ecriture', stocks: 'ecriture',
            clientsFactures: 'lecture', caisses: 'lecture', budgets: 'lecture',
            analyse_couts: 'ecriture', reglages: 'ecriture', travailleurs: 'ecriture',
            banque: 'aucun', ventes: 'lecture', comptabilite: 'lecture',
        },
        caissesAccessibles: {}, accesSites: {},
        clientGroups: {}, travailleursDepartements: {},
    },
    {
        id: 'user-riguene', nom: 'Riguene', login: 'riguene',
        mot_de_passe: 'changeme', role: 'superviseur_huilerie',
        permissions: {
            recolte: 'ecriture', production: 'ecriture', stocks: 'ecriture',
            clientsFactures: 'lecture', caisses: 'lecture', budgets: 'lecture',
            analyse_couts: 'ecriture', reglages: 'lecture', travailleurs: 'ecriture',
            banque: 'aucun', ventes: 'lecture', comptabilite: 'lecture',
        },
        caissesAccessibles: {}, accesSites: {},
        clientGroups: {}, travailleursDepartements: {},
    },
    {
        id: 'user-gloriane', nom: 'Gloriane', login: 'gloriane',
        mot_de_passe: 'changeme', role: 'superviseur_vente',
        permissions: {
            recolte: 'lecture', production: 'lecture', stocks: 'ecriture',
            clientsFactures: 'ecriture', caisses: 'ecriture', budgets: 'lecture',
            analyse_couts: 'lecture', reglages: 'lecture', travailleurs: 'ecriture',
            banque: 'aucun', ventes: 'ecriture', comptabilite: 'lecture',
        },
        caissesAccessibles: {
            'caisse-kinshasa': 'ecriture',
        }, accesSites: { 'site-entrepot': 'ecriture' },
        clientGroups: {}, travailleursDepartements: {},
    },
    {
        id: 'user-glodie', nom: 'Glodie', login: 'glodie',
        mot_de_passe: 'changeme', role: 'vendeur',
        permissions: {
            recolte: 'aucun', production: 'aucun', stocks: 'lecture',
            clientsFactures: 'ecriture', caisses: 'aucun', budgets: 'aucun',
            analyse_couts: 'aucun', reglages: 'aucun', travailleurs: 'lecture',
            banque: 'aucun', ventes: 'ecriture', comptabilite: 'aucun',
        },
        caissesAccessibles: {}, accesSites: {},
        clientGroups: {}, travailleursDepartements: {},
    },
    {
        id: 'user-deborah', nom: 'Deborah', login: 'deborah',
        mot_de_passe: 'changeme', role: 'vendeur',
        permissions: {
            recolte: 'aucun', production: 'aucun', stocks: 'lecture',
            clientsFactures: 'ecriture', caisses: 'aucun', budgets: 'aucun',
            analyse_couts: 'aucun', reglages: 'aucun', travailleurs: 'lecture',
            banque: 'aucun', ventes: 'ecriture', comptabilite: 'aucun',
        },
        caissesAccessibles: {}, accesSites: {},
        clientGroups: {}, travailleursDepartements: {},
    },
    {
        id: 'user-lois', nom: 'Loïs', login: 'lois',
        mot_de_passe: 'changeme', role: 'vendeur',
        permissions: {
            recolte: 'aucun', production: 'aucun', stocks: 'lecture',
            clientsFactures: 'ecriture', caisses: 'aucun', budgets: 'aucun',
            analyse_couts: 'aucun', reglages: 'aucun', travailleurs: 'lecture',
            banque: 'aucun', ventes: 'ecriture', comptabilite: 'aucun',
        },
        caissesAccessibles: {}, accesSites: {},
        clientGroups: {}, travailleursDepartements: {},
    },
    {
        id: 'user-diane', nom: 'Diane', login: 'diane',
        mot_de_passe: 'changeme', role: 'vendeur',
        permissions: {
            recolte: 'aucun', production: 'aucun', stocks: 'lecture',
            clientsFactures: 'ecriture', caisses: 'aucun', budgets: 'aucun',
            analyse_couts: 'aucun', reglages: 'aucun', travailleurs: 'lecture',
            banque: 'aucun', ventes: 'ecriture', comptabilite: 'aucun',
        },
        caissesAccessibles: {}, accesSites: {},
        clientGroups: {}, travailleursDepartements: {},
    },
    {
        id: 'user-arlette', nom: 'Arlette', login: 'arlette',
        mot_de_passe: 'changeme', role: 'caissier',
        permissions: {
            recolte: 'aucun', production: 'aucun', stocks: 'lecture',
            clientsFactures: 'lecture', caisses: 'ecriture', budgets: 'lecture',
            analyse_couts: 'aucun', reglages: 'aucun', travailleurs: 'aucun',
            banque: 'aucun', ventes: 'lecture', comptabilite: 'aucun',
        },
        caissesAccessibles: {
            'caisse-kapangu': 'ecriture',
        },
        accesSites: { 'site-kapangu': 'ecriture' },
        clientGroups: {}, travailleursDepartements: {},
    },
];

// ══════════ TARIFS ══════════
// ⚠️ La clé d'unicité d'un tarif est (annee, code, devise).
// ⚠️ Le champ `enVrac` (prix par litre) n'existe qu'en 2025-A → à utiliser si tu as
//    des ventes « en vrac », sinon ignoré.
export const TARIFS = [
    // 2025 — CDF
    {
        id: 'tarif-2025-A-FC', annee: 2025, code: 'A25CDF', devise: 'CDF',
        libelle: 'Kinshasa trimestre 1',
        prixParConditionnement: { 'cond-B1': 7000, 'cond-B5': 25000, 'cond-B25': 75000 },
        enVrac: 3000
    },
    {
        id: 'tarif-2025-B-FC', annee: 2025, code: 'B25CDF', devise: 'CDF',
        libelle: 'Kapangu trimestre 1',
        prixParConditionnement: { 'cond-B1': 8000, 'cond-B5': 23500, 'cond-B25': 75000 }
    },
    {
        id: 'tarif-2025-C-FC', annee: 2025, code: 'C25CDF', devise: 'CDF',
        libelle: 'Kinshasa trimestre 2 (25L)',
        prixParConditionnement: { 'cond-B25': 90000 }
    },
    {
        id: 'tarif-2025-D-FC', annee: 2025, code: 'D25CDF', devise: 'CDF',
        libelle: 'Utmost',
        prixParConditionnement: { 'cond-B1': 5000, 'cond-B5': 20000 }
    },
    {
        id: 'tarif-2025-E-FC', annee: 2025, code: 'E25CDF', devise: 'CDF',
        libelle: 'Kapangu trimestre 2',
        prixParConditionnement: { 'cond-B1': 8000, 'cond-B5': 25000, 'cond-B25': 80000 }
    },
    {
        id: 'tarif-2025-F-FC', annee: 2025, code: 'F25CDF', devise: 'CDF',
        libelle: 'Hyper saro',
        prixParConditionnement: { 'cond-B1': 4200, 'cond-B5': 19600 }
    },
    {
        id: 'tarif-2025-G-FC', annee: 2025, code: 'G25CDF', devise: 'CDF',
        libelle: 'G (à définir — jamais utilisé dans le facturier)',
        prixParConditionnement: { 'cond-B1': 5000, 'cond-B5': 20000 }
    },
    // 2026 — CDF
    {
        id: 'tarif-2026-A-FC', annee: 2026, code: 'A26CDF', devise: 'CDF',
        libelle: 'Tarif A 2026',
        prixParConditionnement: { 'cond-B1': 5000, 'cond-B5': 20000, 'cond-B25': 80000 }
    },
    {
        id: 'tarif-2026-B-FC', annee: 2026, code: 'B26CDF', devise: 'CDF',
        libelle: 'Tarif B 2026',
        prixParConditionnement: { 'cond-B1': 7000, 'cond-B5': 25000, 'cond-B25': 90000 }
    },
    // 2026 — USD
    {
        id: 'tarif-2026-A-USD', annee: 2026, code: 'A26USD', devise: 'USD',
        libelle: 'Tarif A 2026 (USD)',
        prixParConditionnement: { 'cond-B1': 1.50, 'cond-B5': 7.00, 'cond-B25': 40.00 }
    },
    {
        id: 'tarif-2026-B-USD', annee: 2026, code: 'B26USD', devise: 'USD',
        libelle: 'Tarif B 2026 (USD)',
        prixParConditionnement: { 'cond-B1': 1.65, 'cond-B5': 7.50, 'cond-B25': 45.00 }
    },
    {
        id: 'tarif-2026-C-USD', annee: 2026, code: 'C26USD', devise: 'USD',
        libelle: 'Tarif C 2026 (USD)',
        prixParConditionnement: { 'cond-B1': 1.79, 'cond-B5': 8.00 }
    },
];

export const REGLAGES_DETERMINISTES = [
    { cle: 'departements', valeur: DEPARTEMENTS },
    { cle: 'postes_travail', valeur: POSTES_TRAVAIL },
    { cle: 'villes', valeur: VILLES },
    { cle: 'secteurs', valeur: SECTEURS },
    { cle: 'params_conges', valeur: { joursVacancesAnnuels: 26, plafondAvanceMois: 80, joursOuvrablesMois: 26 } },
    { cle: 'facteurs_emission', valeur: { gasoil_kg_co2_par_l: 2.68, essence_kg_co2_par_l: 2.31 } },
    { cle: 'taux_conversion', valeur: { huile_l_kg: 0.9, fruits_l_kg: 10 / 12 } },
    { cle: 'migration_pdv_done', valeur: true },
];