// src/services/helpContenu.js
import { db } from '../db';

export const MANUEL_CONTENU_VERSION = 3;

export const ARTICLES_CONTENU = [
  // ═════════════════════════════════════════════════════════════
  // ACCUEIL
  // ═════════════════════════════════════════════════════════════
  {
    id: 'accueil',
    titre: "Manuel de l'utilisateur",
    categorie: 'accueil',
    parent_id: null,
    ordre: 0,
    actif: true,
    contenu_markdown: `# Bienvenue dans le manuel RougeCongo

Ce manuel décrit chaque écran de l'application.

## Comment l'utiliser

Cliquez sur l'icône **?** à côté d'un titre de page, d'un titre de section ou d'un champ pour ouvrir l'article correspondant.

Vous pouvez aussi :
- Cliquer sur l'icône **📖** en bas de la barre latérale pour ouvrir ce manuel
- Naviguer par catégorie ci-dessous

## Sommaire

### Production
- [Récolte](#recolte) — saisir et suivre les récoltes
- [Production](#production) — transformer les fruits en huile

### Ventes
- [Clients](#clients)
- [Factures](#factures)
- [Ventes](#ventes)

### Finance
- [Caisses](#caisses)
- [Banque](#banque)
- [Budgets](#budgets)
- [Analyse des coûts](#analyse_couts)

### Travailleurs
- [Travailleurs](#travailleurs)

### Réglages
- [Réglages](#reglages)

## Autres pages
- [Tableau de bord](#dashboard)
- [Profil](#profil)
- [Messagerie](#messages)

> *V1 — les articles détaillés sont en cours de rédaction.*`,
  },

  // ═════════════════════════════════════════════════════════════
  // RÉCOLTE
  // ═════════════════════════════════════════════════════════════
  {
    id: 'recolte',
    titre: "Récolte — vue d'ensemble",
    categorie: 'production',
    parent_id: 'cat-production',
    ordre: 10,
    actif: true,
    contenu_markdown: `# La page Récolte — vue d'ensemble

## À quoi sert cette page ?

Cette page permet de **saisir et consulter la récolte des fruits de palme** sur vos parcelles. Chaque semaine, vous enregistrez :

- le **poids total des régimes** récoltés (en kg),
- le **nombre de palmiers récoltés** et **entretenus**,
- le **nombre de travailleurs** mobilisés (hj = hommes-jours).

À partir de ces données, l'application calcule automatiquement le poids moyen d'un régime, la productivité, la surface récoltée et le taux de fruit.

## Les 4 onglets

| Onglet | Rôle |
|---|---|
| **Saisie** | Entrer les données de la semaine en cours |
| **Historique** | Voir et modifier les semaines déjà enregistrées |
| **Parcelles** | Suivi cumulé par parcelle (tonnage, passages) |
| **Récap mensuel** | Synthèse mois par mois |

## Ce que vous devez savoir avant de commencer

> ⚠️ **La récolte est la donnée source** de toute la chaîne. Les taux de production (taux fruit, taux global) en dépendent. Modifier le poids d'une semaine **déjà utilisée** par la production recalcule tous les taux liés.

## Enchaînement logique

<pre><code>1. Récolte (vous êtes ici)
2. ↓ Production (transformation fruits → huile)
3. ↓ Stock (bidons prêts à vendre)
4. ↓ Ventes (factures)</code></pre>

**Ordre de saisie obligatoire** : Récolte → Production → Ventes. Vous ne pouvez pas saisir une production si la récolte n'existe pas.

## Voir aussi

- [Saisie de la récolte](#recolte.saisie)
- [Historique des récoltes](#recolte.historique)
- [Suivi des parcelles](#recolte.parcelles)
- [Récap mensuel des récoltes](#recolte.recap-mensuel)`,
  },

  {
    id: 'recolte.saisie',
    titre: 'Saisie de la récolte',
    categorie: 'production',
    parent_id: 'recolte',
    ordre: 11,
    actif: true,
    contenu_markdown: `# Saisie de la récolte

## À quoi sert cet onglet ?

Enregistrer la récolte de la semaine : jour par jour, parcelle par parcelle.

## Étape 1 — Choisir la semaine

En haut de la page, un menu déroulant liste les **11 dernières semaines** (du lundi au dimanche). La semaine en cours est présélectionnée. Pour saisir une semaine ancienne : sélectionnez-la dans la liste.

## Étape 2 — Remplir les jours

La semaine est présentée comme 7 blocs (un par jour), **repliés par défaut**. Cliquez sur un jour pour l'**ouvrir**.

### Ajouter une ligne

Cliquez sur **➕ Ajouter une ligne** dans le jour ouvert, puis renseignez :

| Champ | Ce que c'est | Exemple |
|---|---|---|
| **Parcelle** | Nom de la parcelle (défini dans Réglages → Production → Parcelles) | Parcelle Nord |
| **Nb travailleurs** | Personnes ayant travaillé ce jour (**hj** = hommes-jours) | 5 |
| **Palmiers récoltés** | Nombre de palmiers dont les régimes ont été coupés | 120 |
| **Palmiers entretenus** | Palmiers nettoyés/taillés | 40 |
| **Nb régimes** | Nombre total de régimes coupés ce jour | 45 |

> 💡 **Une ligne = une parcelle pour un jour**. Si vous avez travaillé sur 2 parcelles lundi, faites 2 lignes.

> 💬 **Vocabulaire** : un « régime » est un bouquet de fruits de palme (25 kg en moyenne). Un « hj » (homme-jour) = 1 personne × 1 journée de travail.

## Étape 3 — Le poids total (obligatoire)

En bas de page, dans la carte **Récapitulatif de la semaine** :

> 🔴 **Champ obligatoire** — Le **poids total des régimes** (en kg) doit être renseigné. Sans lui, impossible d'enregistrer la semaine.

C'est le seul poids que vous devez saisir « à la main » — les autres totaux sont calculés automatiquement à partir des lignes.

## Étape 4 — Enregistrer

Cliquez sur **✅ Enregistrer la semaine**.

### Ce qui se passe

- **Nouvelle semaine** → créée dans l'historique.
- **Semaine existante modifiée** → si le poids total change, un message d'avertissement vous prévient que tous les taux dérivés seront recalculés. Cliquez **OK** si vous êtes sûr.

## Indicateurs calculés (affichés en direct)

| Indicateur | Formule |
|---|---|
| **Régimes** | Somme de tous les <code>nb régimes</code> |
| **Palmiers récoltés** | Somme des palmiers coupés |
| **Palmiers entretenus** | Somme des palmiers entretenus |
| **hj** | Somme des <code>nb travailleurs</code> |
| **kg / régime** | Poids total ÷ nb de régimes |

## Erreurs courantes

| Message | Cause | Solution |
|---|---|---|
| *Le poids total des régimes est obligatoire* | Champ poids non rempli | Remplir avant d'enregistrer |
| *Le poids total des régimes change…* | Modification d'une semaine avec un poids différent | Cliquer OK pour confirmer (les taux seront recalculés) |

## Bonnes pratiques

- 🕐 Saisir **chaque semaine**, idéalement le lundi matin pour la semaine précédente
- ⚖️ **Vérifier le poids** avec le pèse avant de saisir (pas d'estimation)
- ✏️ **Corriger immédiatement** une erreur via l'onglet Historique`,
  },

  {
    id: 'recolte.historique',
    titre: 'Historique des récoltes',
    categorie: 'production',
    parent_id: 'recolte',
    ordre: 12,
    actif: true,
    contenu_markdown: `# Historique des récoltes

## À quoi sert cet onglet ?

Afficher **toutes les semaines de récolte déjà enregistrées** pour l'année choisie, avec leurs indicateurs clés. Vous pouvez consulter, modifier ou supprimer une semaine.

## Les colonnes

| Colonne | Signification |
|---|---|
| **Semaine** | Date du lundi de la semaine |
| **Poids total (kg)** | Poids des régimes récoltés |
| **Surf. récoltée (ha)** | Palmiers récoltés ÷ 143 |
| **Surf. entretenue (ha)** | Palmiers entretenus ÷ 143 |
| **Nb régimes** | Total des régimes |
| **Poids moyen (kg)** | Poids total ÷ nb régimes |
| **Productivité (hj/t)** | Hommes-jours ÷ tonnes récoltées |
| **Productivité (rég/hj)** | Régimes ÷ hommes-jours |
| **Taux fruit (%)** | Fruits transformés ÷ poids régimes × 100 |

> 💡 **Cliquez sur un en-tête de colonne** pour trier (croissant / décroissant).

> 💬 **Pourquoi 143 ?** C'est la densité moyenne de plantation : 1 hectare contient environ 143 palmiers. Donc 143 palmiers récoltés ≈ 1 hectare récolté.

## Modifier une semaine

1. Cliquez sur l'icône **✏️** (crayon) à droite de la ligne.
2. Vous êtes redirigé vers l'onglet **Saisie**, sur la semaine choisie.
3. Modifiez les valeurs.
4. Cliquez sur **✅ Enregistrer la semaine**.

> ⚠️ Si vous modifiez le **poids total**, un avertissement vous prévient que tous les taux dérivés seront recalculés.

## Supprimer une semaine

Cliquez sur **🗑️** (poubelle). Deux cas :

### Cas 1 — La semaine n'est **pas utilisée** par la production
👉 Confirmation simple. La semaine est supprimée.

### Cas 2 — La semaine **est utilisée** par la production
👉 ⛔ **Suppression bloquée**. Un message vous explique combien de semaines de production dépendent de cette récolte.

**Pourquoi ce blocage ?** Parce que la production calcule le **taux de fruit** et **l'huile attribuée** à partir de cette récolte. Supprimer la récolte casserait ces calculs.

**Solution** : d'abord détacher la production (modifier ou supprimer les semaines de production concernées), puis supprimer la récolte.

## Filtre par année

En haut à droite, un sélecteur d'**année** filtre le tableau. Utile pour consulter les années précédentes.`,
  },

  {
    id: 'recolte.parcelles',
    titre: 'Suivi des parcelles',
    categorie: 'production',
    parent_id: 'recolte',
    ordre: 13,
    actif: true,
    contenu_markdown: `# Suivi des parcelles

## À quoi sert cet onglet ?

Vue **annuelle par parcelle** : tonnage récolté, nombre de passages, rendement, surface entretenue. C'est l'outil pour **comparer les parcelles** entre elles et repérer celles qui sous-performent.

## Les colonnes

| Colonne | Signification | Formule |
|---|---|---|
| **Parcelle** | Nom de la parcelle | — |
| **Surface (ha)** | Surface totale | <code>surface_m2 ÷ 10 000</code> (défini dans Réglages → Parcelles) |
| **Récolte totale (t)** | Tonnage récolté dans l'année | Voir ci-dessous |
| **Nb passages** | Nombre de semaines où la parcelle a été récoltée | — |
| **Rendement (t/ha)** | Tonnes par hectare | <code>Récolte totale ÷ Surface</code> |
| **Surface entretenue (ha/an)** | Surface entretenue cumulée | <code>Palmiers entretenus ÷ 143</code> |

## Comment est calculée la « Récolte totale » par parcelle ?

> 💡 **Répartition proportionnelle** : l'application ne pèse pas chaque parcelle séparément (trop lourd). Elle suppose que **tous les régimes pèsent le même poids moyen**. Elle répartit donc le poids total de la semaine au prorata du nombre de régimes de chaque parcelle.

### Exemple concret

Une semaine, vous récoltez 30 régimes sur la Parcelle Nord et 70 régimes sur la Parcelle Sud (total 100 régimes). Le poids total de la semaine est 2500 kg.

- **Parcelle Nord** → 2500 × (30/100) = **750 kg**
- **Parcelle Sud** → 2500 × (70/100) = **1750 kg**

## Utilisation pratique

- 📊 **Comparer** deux parcelles de même surface pour voir laquelle produit le plus
- 🌱 **Repérer** les parcelles avec peu de passages (sous-exploitées)
- 🔧 **Planifier** l'entretien (colonne « surface entretenue »)

## Filtre par année

En haut à droite, sélectionnez l'**année** pour voir les statistiques correspondantes.`,
  },

  {
    id: 'recolte.recap-mensuel',
    titre: 'Récap mensuel des récoltes',
    categorie: 'production',
    parent_id: 'recolte',
    ordre: 14,
    actif: true,
    contenu_markdown: `# Récapitulatif mensuel des récoltes

## À quoi sert cet onglet ?

Il **regroupe les récoltes par mois** (janvier à décembre) pour l'année choisie, avec les principaux indicateurs. C'est l'outil de **pilotage mensuel** — idéal pour un rapport de direction.

## Les colonnes

| Colonne | Signification |
|---|---|
| **Mois** | Janvier à Décembre |
| **Régimes (kg)** | Total des poids de régimes du mois |
| **Fruits transformés (kg)** | Fruits passés à l'huilerie et liés à ces récoltes |
| **Taux fruit (%)** | <code>Fruits ÷ Régimes × 100</code> |
| **Surface récoltée (ha)** | Palmiers récoltés ÷ 143 |
| **Nb régimes** | Total régimes |
| **Huile attribuée (L)** | Part d'huile produite imputée à ces récoltes |
| **Taux global (%)** | <code>(Huile × 0,9) ÷ Régimes × 100</code> |

## Déplier un mois

Cliquez sur une ligne pour voir le **détail par semaine** : chaque semaine du mois avec ses propres taux.

## Ligne « Total annuel »

En bas du tableau, une ligne récapitule **l'année entière** avec les taux globaux recalculés.

## D'où viennent « Fruits transformés » et « Huile attribuée » ?

C'est le point le plus subtil de cette page :

### 🍊 Fruits transformés (kg)
- Viennent de la **page Production** (semaines de production).
- Chaque semaine de production peut consommer des fruits de **plusieurs semaines de récolte**.
- L'application **répartit proportionnellement** la consommation de fruits vers chaque récolte source.
- Pour le mois M, on ne compte que les **semaines de récolte dont le lundi est dans le mois M**.

### 🛢️ Huile attribuée (L)
- Même principe : l'huile produite par une semaine de production est **répartie** entre les récoltes qui l'ont alimentée, au prorata des fruits.
- **Taux global** = <code>(huile attribuée × 0,9) ÷ régimes × 100</code>.

> 💡 **Pourquoi × 0,9 ?** 1 litre d'huile pèse environ 0,9 kg. Donc pour comparer huile (litres) et régimes (kg), on convertit l'huile en kg en multipliant par 0,9.

> 🎯 **Repère industriel** : le taux global (OER) se situe normalement entre **20 et 24 %** (standard SNI 2901:2021). Un taux autour de **22 %** est considéré comme **bon**. En dessous de 17 %, vérifie la maturité des fruits et les paramètres de l'huilerie.

## Utilisation pratique

- 📈 **Suivre** l'évolution mensuelle (comparer les mois)
- 🎯 **Objectifs** — comparer avec les objectifs mensuels (Réglages → Production → Objectifs)
- 📋 **Rapport mensuel** — noter les totaux pour la direction

## Filtre par année

En haut à droite, choisissez l'année.`,
  },

  // ═════════════════════════════════════════════════════════════
  // PRODUCTION
  // ═════════════════════════════════════════════════════════════
  {
    id: 'production',
    titre: "Production — vue d'ensemble",
    categorie: 'production',
    parent_id: 'cat-production',
    ordre: 20,
    actif: true,
    contenu_markdown: `# La page Production — vue d'ensemble

## À quoi sert cette page ?

Cette page gère la **transformation des fruits en huile**. Chaque semaine, vous enregistrez :

- la **consommation de fruits** par jour (et de quelle semaine de récolte ils viennent),
- la **consommation de carburant** (gasoil, essence) par jour,
- les **lots d'huile** produits (volume, conditionnement, qualité).

L'application calcule alors le **taux d'extraction**, la **productivité**, le **taux global**.

## Les 4 onglets

| Onglet | Rôle |
|---|---|
| **Saisie** | Entrer la semaine (fruits, carburant, lots) |
| **Historique** | Voir et modifier les semaines enregistrées |
| **Taux global** | Voir le taux global par semaine de récolte |
| **Récap mensuel** | Synthèse mensuelle de la production |

## La chaîne de production

<pre><code>Récolte (régimes → fruits)
    ↓
Production (vous êtes ici : fruits → huile)
    ↓
Lots (huile → conditionnements)
    ↓
Stock (bidons/fûts prêts à vendre)</code></pre>

Chaque étape utilise la précédente. **Une erreur dans la récolte se propage à la production.**

## Ce que vous devez savoir avant de commencer

> ⚠️ **Les semaines de récolte disponibles** dans les menus déroulants sont limitées aux **3 dernières** avec un poids > 0. Vous devez donc saisir la récolte **avant** la production qui la consomme.

> 💡 **Un lot d'huile = un groupe de conditionnements identiques**. Vous pouvez créer plusieurs lots par semaine (ex : 100 bidons de 5L + 50 bidons de 1L).

## Voir aussi

- [Saisie de la production](#production.saisie)
- [Historique de la production](#production.historique)
- [Taux global par récolte](#production.taux-global)
- [Récap mensuel de production](#production.recap-mensuel)`,
  },

  {
    id: 'production.saisie',
    titre: 'Saisie de la production',
    categorie: 'production',
    parent_id: 'production',
    ordre: 21,
    actif: true,
    contenu_markdown: `# Saisie de la production

## À quoi sert cet onglet ?

Enregistrer la semaine de production : **fruits transformés**, **carburant consommé**, **lots d'huile produits**.

## Structure du formulaire

Le formulaire a **3 sections** :

1. **7 jours repliables** — chaque jour contient :
   - Nb travailleurs
   - Fruits transformés (plusieurs lignes possibles)
   - Carburant (plusieurs lignes possibles)
2. **Production de la semaine** — liste des lots (chacun avec ses conditionnements + qualité)
3. **Bouton ✅ Enregistrer la semaine**

## Étape 1 — Choisir la semaine

En haut, sélectionnez la semaine dans le menu déroulant (11 dernières semaines).

## Étape 2 — Remplir les jours

### 2.a — Nb travailleurs

Dans chaque jour ouvert, le champ **Nb travailleurs** est **obligatoire dès qu'il y a des fruits ou du carburant** sur ce jour.

### 2.b — Fruits transformés

Cliquez sur **➕ Ajouter** dans la sous-section « Fruits transformés », puis :

| Champ | Description |
|---|---|
| **Quantité (kg)** | Poids de fruits transformés ce jour |
| **Semaine de récolte** | De quelle semaine viennent ces fruits ? |

> ⚠️ **Le menu déroulant n'affiche que les 3 dernières semaines de récolte** avec un poids > 0. Vous devez donc saisir la récolte avant la production.

> 💡 **Plusieurs lignes possibles** : si lundi vous avez transformé des fruits de la semaine A (2000 kg) et de la semaine B (800 kg), créez 2 lignes. Cela permet à l'application de calculer les taux par récolte source.

### 2.c — Carburant

Cliquez sur **➕ Ajouter** dans « Carburant », puis :

| Champ | Description |
|---|---|
| **Type** | Gasoil, Essence… (définis dans Réglages → Production → Carburant) |
| **Quantité (L)** | Litres consommés |
| **Utilisation** | Transport régimes, Groupes électrogènes… (définis dans Réglages) |

**L'application décrémente automatiquement** le stock de carburant à l'enregistrement.

## Étape 3 — Créer les lots d'huile

Dans la carte **Production de la semaine** :

### 3.a — Créer un lot

Cliquez sur **➕ Nouveau lot**. Le numéro est généré automatiquement (<code>LOT - JJMMAA - N</code>, N = ordre incrémental).

### 3.b — Ajouter les conditionnements

Dans le lot ouvert, cliquez sur **➕ Ajouter** dans « Conditionnements », puis :

| Champ | Description |
|---|---|
| **Conditionnement** | Bidon 1L, 5L, 25L, Fût 200L… |
| **Quantité** | Nombre de bidons/fûts remplis |

> 💡 **Le sélecteur n'affiche que les conditionnements disponibles** selon les stocks de fournitures (bidons vides, étiquettes, bouchons). Si un conditionnement n'apparaît pas, c'est que les fournitures manquent (voir Réglages → Stock → Articles de fourniture).

### 3.c — Qualité (optionnel)

Vous pouvez noter :
- **Taux d'acidité** (ex : 0,5) — plus bas = meilleure qualité
- **Note goût** (1 à 10)
- **Note odeur** (1 à 10)
- **Note couleur** (1 à 10)

Ces notes servent au contrôle qualité. Non obligatoires.

## Étape 4 — Enregistrer

Cliquez sur **✅ Enregistrer la semaine**.

### Ce qui se passe à l'enregistrement

1. **Lignes de fruits** → créées dans <code>production_consommation</code>
2. **Carburant** → décrémenté du stock (mouvement <code>sortie</code>)
3. **Chaque conditionnement** crée :
   - Une ligne de lot (<code>production_lot</code>) avec le volume calculé (<code>quantité × capacitéL</code>)
   - Un mouvement d'**entrée en stock** pour les bidons prêts à vendre
   - Un mouvement de **sortie sur les fournitures** (bidons vides, étiquettes, bouchons)
4. **Un mouvement de production** global est créé pour la traçabilité

## Erreurs courantes

| Message | Cause | Solution |
|---|---|---|
| *jour : nombre de travailleurs obligatoire* | Ligne de fruits/carburant sans travailleurs | Remplir « Nb travailleurs » |
| *jour : semaine de récolte obligatoire* | Ligne de fruits sans semaine source | Sélectionner une semaine de récolte |
| *jour : type de carburant obligatoire* | Ligne de carburant sans type | Sélectionner un type |
| *jour : utilisation du carburant obligatoire* | Ligne de carburant sans utilisation | Sélectionner une utilisation |

## Indicateurs calculés

| Indicateur | Formule |
|---|---|
| **Volume du lot (L)** | Somme de <code>quantité × capacité conditionnement</code> |
| **Taux d'extraction (%)** | <code>(huile L × 0,9 ÷ fruits kg) × 100</code> |
| **Productivité (L/hj)** | <code>huile L ÷ hommes-jours</code> |

## Bonnes pratiques

- 🕐 **Saisir chaque semaine** dès la fin du dimanche
- ⚖️ **Peser les fruits** avant transformation (pas d'estimation)
- 🔢 **Vérifier le volume total des lots** (doit correspondre approximativement à l'huile obtenue)
- 📦 **Créer un lot par type de bidon** si possible (plus facile à tracer)
- 🧪 **Noter la qualité** pour les gros lots

## Piège à éviter

> ❌ **Ne pas saisir deux fois la même semaine**. Si vous réenregistrez une semaine existante, l'application **remplace** les données (pas de doublon). C'est volontaire.

> ✅ **Pour corriger** : sélectionnez la semaine dans l'onglet **Historique** puis cliquez sur ✏️ Modifier. Le formulaire se recharge avec les données existantes.`,
  },

  {
    id: 'production.historique',
    titre: 'Historique de la production',
    categorie: 'production',
    parent_id: 'production',
    ordre: 22,
    actif: true,
    contenu_markdown: `# Historique de la production

## À quoi sert cet onglet ?

Afficher **toutes les semaines de production** de l'année choisie, avec leurs indicateurs clés. Vous pouvez consulter, modifier ou supprimer une semaine.

## Les colonnes

| Colonne | Signification |
|---|---|
| **Semaine** | Date du lundi |
| **Poids fruit transformé (kg)** | Total des fruits transformés dans la semaine |
| **Volume huile produit (L)** | Total des lots de la semaine |
| **Conso. [carburant] (L)** | Une colonne par type de carburant utilisé |
| **Taux extract. (%)** | <code>(huile L × 0,9 ÷ fruits kg) × 100</code> |
| **Productivité (L/hj)** | <code>huile L ÷ hommes-jours</code> |

> 💡 **Cliquez sur un en-tête** pour trier.

## Modifier une semaine

Cliquez sur **✏️** → vous basculez sur l'onglet **Saisie**, formulaire pré-rempli.

## Supprimer une semaine

Cliquez sur **🗑️**. Confirmation demandée. À la suppression, l'application **remet en stock** :

- L'huile produite (mouvement inverse sur les stocks)
- Le carburant consommé
- Les fournitures utilisées (bidons, étiquettes, bouchons)

Un **mouvement de traçabilité** <code>production_annulee</code> est créé pour garder une trace dans l'historique des stocks.

> ⚠️ **Les semaines de récolte associées ne sont PAS supprimées** — elles restent dans l'historique Récolte. Seule la production est annulée.

## Filtre par année

En haut à droite, un sélecteur d'**année** filtre le tableau.`,
  },

  {
    id: 'production.taux-global',
    titre: 'Taux global par récolte',
    categorie: 'production',
    parent_id: 'production',
    ordre: 23,
    actif: true,
    contenu_markdown: `# Taux global par semaine de récolte

## À quoi sert cet onglet ?

Voir, pour **chaque semaine de récolte** de l'année, **combien d'huile** elle a produit et son **taux global**. C'est la vue qui relie Récolte → Production.

## Les colonnes

| Colonne | Signification |
|---|---|
| **Semaine de récolte** | Date du lundi |
| **Poids récolté (kg)** | Poids des régimes de cette récolte |
| **Huile obtenue (L)** | Huile produite à partir de cette récolte |
| **Taux global (%)** | <code>(huile en kg ÷ poids régimes) × 100</code> |
| **Répartition par semaine de production** | Détail : quelle(s) semaine(s) de production ont utilisé cette récolte |

## Le taux global — la formule complète

<pre><code>Taux global (%) = (huile attribuée en kg) ÷ (poids des régimes en kg) × 100
                = (huile attribuée en L × 0,9) ÷ (poids des régimes) × 100</code></pre>

### Pourquoi « attribuée » ?

Une semaine de récolte peut alimenter **plusieurs semaines de production** (décalage dans le temps). À l'inverse, une semaine de production peut consommer des fruits de **plusieurs semaines de récolte**.

L'application **répartit proportionnellement** l'huile produite par une semaine de production entre ses récoltes sources, au prorata des fruits transformés.

### Exemple concret

- **Semaine de récolte A** : 1000 kg de régimes
- **Semaine de production P** : transforme 600 kg de fruits de A + 400 kg de fruits de B (= 1000 kg au total), et produit **200 L d'huile**

Répartition de l'huile de P :
- **A** reçoit 200 × (600/1000) = **120 L**
- **B** reçoit 200 × (400/1000) = **80 L**

Taux global de A = (120 × 0,9) ÷ 1000 × 100 = **10,8 %**

## Interpréter le taux global

> 💡 **Référence industrielle** : le taux global (huile ÷ régimes × 100) correspond à l'**Oil Extraction Rate (OER)** de l'industrie du palmier à huile. Les normes internationales (SNI 2901:2021, pratiques Malaisie/Indonésie) situent le **bon niveau autour de 22 %**, avec une plage normale de **20 – 24 %**.

| Plage | Interprétation |
|---|---|
| **22 – 24 %** | **Excellent** — niveau standard industriel (SNI 2901:2021) |
| **20 – 22 %** | **Bon** — performance normale, marge d'amélioration possible |
| **17 – 20 %** | **Acceptable** — fruits mûrs mais extraction non optimale (vérifier stérilisation, maturité) |
| **15 – 17 %** | **Faible** — probablement fruits pas assez mûrs ou problèmes d'huilerie |
| **< 15 %** | **Anormal** — vérifier en priorité : maturité des fruits, saisies de récolte/production, fonctionnement de l'huilerie |
| **> 24 %** | **Très élevé** — possible mais vérifier les saisies (poids récolte, consommation fruits, volumes d'huile) |

> ⚠️ **Facteurs qui font baisser le taux** : fruits récoltés trop tôt (immatures), délai trop long entre récolte et transformation, stérilisation insuffisante, pertes en huilerie.

> 🌴 **Pourquoi ces valeurs ?** Un régime de palme contient environ 25 % de fruits, et les fruits contiennent environ 45–50 % d'huile en pulpe. Après pertes en huilerie, le rendement réel est autour de **22 %** du poids total des régimes.

## Colonne « Répartition »

Affiche pour chaque récolte la liste des semaines de production qui l'ont utilisée avec la part d'huile correspondante. Utile pour comprendre un taux anormal.

## Filtre par année

En haut à droite, choisissez l'année.`,
  },

  {
    id: 'production.recap-mensuel',
    titre: 'Récap mensuel de production',
    categorie: 'production',
    parent_id: 'production',
    ordre: 24,
    actif: true,
    contenu_markdown: `# Récapitulatif mensuel de production

## À quoi sert cet onglet ?

Regrouper les **semaines de production par mois** pour l'année choisie, avec les indicateurs clés. Outil de pilotage mensuel.

## Les colonnes

| Colonne | Signification |
|---|---|
| **Mois** | Janvier à Décembre |
| **Huile produite (L)** | Somme des lots dont la date est dans le mois |
| **Fruits transformés (kg)** | Somme des fruits des semaines de production du mois |
| **Taux extraction (%)** | <code>(huile × 0,9 ÷ fruits) × 100</code> |
| **Régimes récolte associés (kg)** | Régimes des semaines de récolte liées |
| **Taux global récolte (%)** | <code>(huile attribuée × 0,9 ÷ régimes) × 100</code> |

## Déplier un mois

Cliquez sur une ligne pour voir le **détail par semaine** : chaque semaine de production du mois avec huile, fruits, taux.

## Ligne « Total annuel »

En bas du tableau, une ligne récapitule l'année entière.

## Comprendre les différences entre les colonnes

### 🛢️ Huile produite (L)
- **Source** : les lots de production (page Production → Saisie → Lots)
- **Règle** : on compte les lots dont la **date du lundi de la semaine** est dans le mois

### 🍊 Fruits transformés (kg)
- **Source** : les consommations de fruits
- **Règle** : on compte les consommations des **semaines de production dont le lundi est dans le mois**

### 🌴 Régimes récolte associés (kg)
- **Source** : les semaines de récolte liées aux semaines de production du mois
- Attention : ce ne sont **pas** les régimes du mois calendaire — ce sont les régimes des **semaines de récolte** qui ont alimenté les productions du mois
- D'où la possibilité d'un décalage avec le Récap mensuel des récoltes

> 💡 **Pour comparer avec les objectifs** : utilisez plutôt le Récap mensuel des récoltes (côté Récolte) qui est aligné sur les semaines de récolte du mois.

## Utilisation pratique

- 📈 **Suivre** la production mensuelle (comparer les mois)
- 🎯 **Objectifs** — comparer avec les objectifs mensuels (Réglages → Production → Objectifs)
- 📋 **Rapport mensuel** — noter les totaux

## Filtre par année

En haut à droite, choisissez l'année.`,
  },

  // ═════════════════════════════════════════════════════════════
  // DASHBOARD
  // ═════════════════════════════════════════════════════════════
  {
    id: 'dashboard',
    titre: 'Tableau de bord',
    categorie: 'general',
    parent_id: null,
    ordre: 70,
    actif: true,
    contenu_markdown: `# Le tableau de bord

## À quoi sert cette page ?

Le tableau de bord est la **page d'accueil** après connexion. Il donne une **vue d'ensemble** de l'activité :

- Production d'huile
- Ventes (chiffre d'affaires)
- Dépenses
- Émissions de CO₂

En un coup d'œil, vous voyez si l'entreprise atteint ses objectifs.

## Les commandes en haut de page

### Vue Mois / Cumul / Année

Trois boutons pour choisir la période d'analyse :

| Mode | Signification |
|---|---|
| **Mois** | Données du mois sélectionné uniquement |
| **Cumul** | Données depuis janvier jusqu'au mois sélectionné |
| **Année** | Total de l'année entière |

### Sélecteur de mois

Visible uniquement en mode Mois ou Cumul. Détermine le mois de référence pour les KPI.

### Sélecteur d'année

Détermine l'année de référence pour les KPI et les graphiques.

### Devise (CDF / USD)

Bascule l'affichage entre **Francs Congolais** et **Dollars US**. La conversion utilise le **taux de change mensuel** (défini dans Réglages → Finance → Taux de change).

## Les 4 cartes KPI (indicateurs clés)

En haut de la page, 4 cartes colorées donnent les chiffres clés.

### 🛢️ Production huile

- **Valeur** : volume d'huile produite (en L)
- **Objectif** : issu des objectifs mensuels (Réglages → Production → Objectifs)
- **Barre colorée** : % de l'objectif atteint
  - 🟢 Vert : ≥ 100 %
  - 🟡 Jaune : 75 – 99 %
  - 🔴 Rouge : < 75 %

### 🛒 Ventes (CA)

Chiffre d'affaires HT facturé sur la période. Même logique de couleurs.

### 💰 Dépenses

Somme des dépenses réelles (mouvements de caisse + banque + écritures manuelles). La barre devient :
- 🟢 Vert : ≤ 100 % du budget
- 🟡 Jaune : 101 – 110 %
- 🔴 Rouge : > 110 %

### ☁️ Émissions CO₂

Émissions totales de CO₂ en kg :
- **Directes** : carburant (gasoil, essence) × facteur CO₂
- **Indirectes** : règles paramétrées dans Réglages → Production → Émissions indirectes

La barre suit la même logique que les dépenses (🟢 si ≤ objectif).

## Les 4 onglets (partie basse)

### 🌳 Production
8 graphiques : Régimes récoltés, Huile produite, Taux global, Taux de fruits, Taux d'extraction huilerie, Consommation carburant, Qualité moyenne, Taux d'acidité.

Chaque graphique a un bouton **📥** pour l'exporter en **PNG**.

### 🛒 Ventes
6 graphiques : CA, Volume vendu, Prix moyen par contenant, Débiteurs (encours), Clients actifs, Top 5 clients.

### 💰 Finances
3 sections :
- **Suivi budget** : prévu vs réalisé par poste budgétaire
- **Suivi trésorerie** : solde début → encaissements/décaissements → solde fin
- **Analyse financière** : marges, coût de revient, seuil de rentabilité

Chaque section a des boutons d'export **📥 PNG** et **📊 CSV**.

### 🌍 Environnement & Stocks
- Stock d'huile par site (L)
- Émissions CO₂ par département (kg)

## Comparer plusieurs années

Au-dessus des graphiques, des **cases à cocher** permettent de sélectionner plusieurs années (jusqu'à 5).

Deux modes d'affichage :
- **Superposition** : une ligne colorée par année sur le même axe (idéal pour comparer)
- **À la suite** : les années bout à bout (janvier N, ..., décembre N, janvier N+1, ..., décembre N+1) — idéal pour voir les tendances sur plusieurs années

## Bon à savoir

- **Objectifs** : issus de Réglages → Production → Objectifs de production (et Objectifs commerciaux pour les ventes)
- **Taux globaux** : cohérents avec les pages Récolte et Production (répartition proportionnelle de l'huile)
- **Trésorerie** : utilise le solde d'ouverture calculé ou le solde initial paramétré (Réglages → Finance)
- **Analyse financière** : nécessite que les postes budgétaires soient **mappés** dans Réglages → Finance → Analyse analytique (sinon coûts à 0)

## Voir aussi

- [Récolte](#recolte)
- [Production](#production)
- [Budgets](#budgets)`,
  },
  // ═════════════════════════════════════════════════════════════
  // STOCKS
  // ═════════════════════════════════════════════════════════════
  {
    id: 'stocks',
    titre: "Stocks — vue d'ensemble",
    categorie: 'stock',
    parent_id: 'cat-stock',
    ordre: 10,
    actif: true,
    contenu_markdown: `# La page Stocks — vue d'ensemble

## À quoi sert cette page ?

Cette page suit les **quantités en stock sur chaque site** :
- **Huile** (par lot × conditionnement)
- **Carburant** (gasoil, essence…)
- **Emballages** (bidons vides, étiquettes, bouchons)

Elle regroupe aussi tous les **mouvements** qui font varier le stock : productions, livraisons, transferts, inventaires, reconditionnements.

## Les 4 onglets principaux

| Onglet | Rôle |
|---|---|
| **Résumé** | Vue d'ensemble : stock total par site, toutes catégories |
| **Huile** | Stocks, mouvements, transferts, inventaires, reconditionnements |
| **Carburant** | Stocks et mouvements du carburant |
| **Emballage** | Stocks et mouvements des fournitures (bidons, étiquettes…) |

## Le sélecteur de site

En haut de chaque onglet, un **menu déroulant « Site »** permet de choisir le site à consulter. La plupart des données affichées dépendent du site sélectionné.

> ⚠️ **Vous ne voyez que les sites auxquels vous avez accès.** Si un site manque, demandez à l'administrateur de vous ajouter dans les permissions (Réglages → Profils d'accès).

> 💡 **Certains boutons disparaissent** si vous n'avez que le droit de **lecture** sur le site → vérifiez la clé « Écriture » dans vos permissions <code>stocks</code>.

## L'onglet Huile — les 6 sous-onglets

| Sous-onglet | Rôle |
|---|---|
| **État des stocks** | Stock actuel par lot et par conditionnement + évolution 12 mois |
| **Mouvements** | Tous les mouvements (production, livraison, transfert, inventaire…) avec le solde après chaque mouvement |
| **Transferts** | Déplacer de l'huile d'un site à un autre |
| **Inventaires** | Compter physiquement et ajuster le stock |
| **Reconditionnements** | Transvaser d'un conditionnement vers un autre |
| **Rapports** | Écarts, manquants, pertes |

## L'onglet Rapports

Regroupe les anomalies détectées :
- **Écarts d'inventaire** (théorique vs réel)
- **Manquants lors des transferts** (quantité reçue < quantité envoyée)
- **Pertes lors des reconditionnements** (volume source > volume destination)
- **Lots créés hors production** (via inventaire)

## Vocabulaire

- **Conditionnement** : type d'emballage (bidon 1 L, 5 L, 25 L, fût 200 L…)
- **Lot** : groupe d'huile issu d'une même production
- **Stock théorique** : quantité supposée en base, calculée à partir des mouvements
- **Stock réel** : quantité comptée physiquement

## La chaîne logique du stock d'huile

<pre><code>Production (fait entrer l'huile)
    ↓
Stock (vous êtes ici)
    ↓
Livraison client (fait sortir l'huile)
    ↓
Facture</code></pre>

Trois autres opérations **ne changent pas le volume total** mais le **répartissent** :
- **Transfert** → déplace d'un site à l'autre
- **Reconditionnement** → change de type de bidon
- **Inventaire** → corrige l'écart entre stock théorique et stock réel

## Voir aussi

- [Transferts](#stocks.transferts)
- [Inventaires](#stocks.inventaires)
- [Reconditionnements](#stocks.reconditionnements)`,
  },

  {
    id: 'stocks.transferts',
    titre: 'Transferts de stock',
    categorie: 'stock',
    parent_id: 'stocks',
    ordre: 11,
    actif: true,
    contenu_markdown: `# Transferts de stock

## À quoi sert cet onglet ?

Un **transfert** déplace de l'huile d'un **site source** vers un **site destination**. Il se passe en 2 temps :

1. **Création** (par le site source) → le transfert est en statut **en cours**
2. **Confirmation de réception** (par le site destination) → le stock est réellement ajusté

> 💡 **Le stock n'est modifié qu'à la confirmation.** Tant que le transfert est « en cours », les bidons sont considérés « en transit » — ni sur le site source, ni sur le site destination.

## Créer un transfert

Cliquez sur **Nouveau transfert** (bouton visible si vous avez le droit Écriture sur le site actif).

### En-tête

| Champ | Description |
|---|---|
| **Site d'origine** | Site qui envoie l'huile (par défaut : site actif) |
| **Site destination** | Site qui reçoit (doit être différent) |
| **Date** | Date du transfert |

### Lignes de transfert

Cliquez sur **Ajouter une ligne**, puis :

| Champ | Description |
|---|---|
| **Lot** | Lot d'huile à transférer (limité aux lots présents sur le site source) |
| **Conditionnement** | Type de bidon (limité aux lots avec stock > 0) |
| **Quantité** | Nombre de bidons (**max** = stock disponible, affiché dans le menu) |

> 🔴 **Validation** : le stock doit être suffisant pour chaque ligne. Sinon, la création est bloquée.

Cliquez sur **Enregistrer**. Un numéro est généré automatiquement : <code>TR + YYYYMMDD + 4 chiffres aléatoires</code> (ex : <code>TR20241115-0427</code>).
## Le statut du transfert

| Statut | Signification |
|---|---|
| **en cours** | Créé, en attente de confirmation par le site destination |
| **confirmé** | Réception confirmée → **stocks ajustés** |
| **annulé** | Annulé avant confirmation → aucun mouvement |

## Confirmer la réception

Seul un utilisateur du **site destination** avec le droit **Écriture** peut confirmer.

1. Dans la liste, trouvez la ligne avec statut « en cours »
2. Cliquez sur **Confirmer réception**
3. Pour chaque ligne, saisissez la **quantité reçue** (par défaut : quantité envoyée)
4. Si une quantité est **inférieure** à l'envoyée :
   - Le champ **« Raison de l'écart »** devient obligatoire
   - Expliquez la cause (casse, perte, vol, erreur…)
5. Cliquez sur **Confirmer**

### Ce qui se passe à la confirmation

- **Stock source** : diminué de la **quantité envoyée**
- **Stock destination** : augmenté de la **quantité reçue**
- **Mouvement** de type <code>transfert</code> créé (traçabilité)
- **Les manquants** sont enregistrés dans les **Rapports**

## Annuler un transfert

Cliquez sur **Annuler** à côté d'un transfert **en cours**.
- Statut passe à **annulé**
- **Aucun mouvement de stock** n'est créé (normal, rien n'avait bougé)

## Erreurs courantes

| Message | Cause | Solution |
|---|---|---|
| *Stock insuffisant pour le lot…* | Quantité demandée > stock disponible | Réduire la quantité ou vérifier le stock actuel |
| *Quantité reçue dépasse l'envoyé…* | Saisie > quantité envoyée | Corriger la quantité reçue |
| *Veuillez indiquer une raison pour l'écart* | Quantité reçue < envoyée sans justification | Remplir le champ raison |

## Bonnes pratiques

- ✅ **Créer le transfert le jour du départ** des bidons
- ✅ **Confirmer le jour de l'arrivée** — pas d'attente
- ✅ **Raison d'écart précise** — utile pour l'audit et la comptabilité
- ⚠️ **Ne jamais annuler un transfert déjà physiquement parti** (créer un transfert inverse à la place)

## Voir aussi

- [Stocks — vue d'ensemble](#stocks)
- [Inventaires](#stocks.inventaires)
- [Reconditionnements](#stocks.reconditionnements)`,
  },

  {
    id: 'stocks.inventaires',
    titre: 'Inventaires',
    categorie: 'stock',
    parent_id: 'stocks',
    ordre: 12,
    actif: true,
    contenu_markdown: `# Inventaires

## À quoi sert cet onglet ?

Un **inventaire** consiste à **compter physiquement** les stocks et à **ajuster** le stock théorique (calculé par l'application) en fonction du stock réel compté.

- Si vous comptez **plus** que le stock théorique → **entrée** (gain)
- Si vous comptez **moins** que le stock théorique → **sortie** (perte)

> 💡 **Un inventaire ne crée pas d'huile.** Il corrige un écart (erreur de saisie, casse, vol, évaporation…). L'écart est conservé dans les Rapports.

## Créer un inventaire

Cliquez sur **Nouvel inventaire** (bouton visible si droit Écriture sur le site actif).

### En-tête

| Champ | Description |
|---|---|
| **Site** | Site à inventorier (par défaut : site actif) |
| **Date** | Date du comptage |

### Lignes d'inventaire

À la sélection du site, l'application **pré-remplit automatiquement** les lignes avec le stock actuel :

| Champ | Description |
|---|---|
| **Lot** | Lot à compter (pré-rempli) |
| **Conditionnement** | Bidon 1 L, 5 L, 25 L, fût 200 L… (pré-rempli) |
| **Quantité théorique** | Stock calculé par l'application (lecture seule) |
| **Quantité réelle** | **Ce que vous avez compté physiquement** |
| **Justification** | Obligatoire si écart ≠ 0 |

Vous pouvez aussi ajouter une ligne **« Nouveau lot »** pour les lots découverts physiquement mais **absents de la base** (par exemple un lot créé manuellement et non tracé par production).

### Validation des lignes

- 🔴 **Écart ≠ 0 sans justification** → validation bloquée
- ✅ **Écart = 0** → pas de justification nécessaire

Cliquez sur **Valider l'inventaire**.

## Ce qui se passe à la validation

1. Un enregistrement d'**inventaire** est créé
2. Un **mouvement** de type <code>inventaire</code> est créé
3. Pour chaque ligne avec écart :
   - **Stock ajusté** : <code>stock += écart</code> (positif → entrée, négatif → sortie)
   - **Ligne de mouvement** créée pour la traçabilité
4. Les **nouveaux lots** sont créés dans la table <code>lots</code>

## Consulter un inventaire

Cliquez sur **Détails** à côté d'un inventaire dans la liste. Vous voyez :
- Date, site, statut
- Toutes les lignes (théorique / réel / écart / justification)

## Les écarts d'inventaire

Tous les écarts apparaissent dans l'onglet **Rapports** :
- **Total** des écarts en litres
- **Liste détaillée** (date, site, lot, conditionnement, théorique, réel, écart, justification)

> 💡 **Un gros écart n'est pas normal.** Si vous voyez 100 L de moins que prévu, vérifiez :
> - Y a-t-il eu des livraisons non enregistrées ?
> - Y a-t-il eu des pertes en huilerie ?
> - Y a-t-il eu des erreurs de saisie dans les mouvements ?

## Bonnes pratiques

- 📅 **Inventaire mensuel** minimum, idéalement en fin de mois
- 👥 **2 personnes minimum** pour compter (4 yeux)
- 📸 **Photo des bidons** si écart important (preuve)
- ✏️ **Justification précise** : « Casse lors du transport », « Perte huilerie »…

## Voir aussi

- [Stocks — vue d'ensemble](#stocks)
- [Transferts](#stocks.transferts)
- [Reconditionnements](#stocks.reconditionnements)`,
  },

  {
    id: 'stocks.reconditionnements',
    titre: 'Reconditionnements',
    categorie: 'stock',
    parent_id: 'stocks',
    ordre: 13,
    actif: true,
    contenu_markdown: `# Reconditionnements

## À quoi sert cet onglet ?

Un **reconditionnement** consiste à **transvaser de l'huile d'un type de bidon vers un autre** sur le même site. Exemple : transvaser 5 bidons de 25 L (= 125 L) en 125 bidons de 1 L.

> 💡 **Le volume d'huile ne change pas** (à une petite perte près). Seul le **conditionnement** change — d'où le nom « reconditionnement ».

## Créer un reconditionnement

Cliquez sur **Nouveau reconditionnement** (bouton visible si droit Écriture sur le site actif).

### En-tête

| Champ | Description |
|---|---|
| **Site** | Site où se passe le reconditionnement |
| **Date** | Date de l'opération |

### Source (à vider)

| Champ | Description |
|---|---|
| **Lot** | Lot d'huile à reconditionner (limité aux lots avec stock > 0) |
| **Conditionnement source** | Bidon d'origine (affiche <code>restant : N</code> pour indiquer le max) |
| **Quantité source** | Nombre de bidons à vider (max = stock actuel) |

### Destination (à remplir)

| Champ | Description |
|---|---|
| **Conditionnement destination** | Nouveau bidon (limité aux capacités ≤ capacité source) |
| **Quantité destination** | Nombre de bidons remplis |

> 🔴 **Règle d'équivalence** : les **volumes totaux** doivent être égaux :
> - Volume source = <code>quantité source × capacité source</code>
> - Volume destination = <code>quantité destination × capacité destination</code>
> - Si **volumes différents** → **remarque obligatoire** (expliquer la perte/le gain)

**Exemple** : vider 5 bidons de 25 L (= 125 L) → remplir 125 bidons de 1 L. Les volumes sont égaux → pas de remarque nécessaire.

Si vous ne remplissez que 122 bidons de 1 L (122 L → 3 L perdus), indiquez la perte dans **Remarques** : « 3 L perdus lors du transvasement ».

Cliquez sur **Enregistrer**.

## Ce qui se passe à l'enregistrement

1. **Stock d'huile source** : diminué de <code>quantité source</code>
2. **Stock d'huile destination** : augmenté de <code>quantité destination</code>
3. **Mouvement** de type <code>reconditionnement</code> créé
4. **Retour des bidons vides source** :
   - Les bidons vides de la source sont **remis en stock** (les emballages se réutilisent)
   - Traçable dans les mouvements **Emballage** (<code>source: reconditionnement_source</code>)
5. **Consommation des emballages destination** :
   - Les bidons vides, étiquettes, bouchons de la destination sont **déduits**
   - Traçable (<code>source: reconditionnement_destination</code>)

## Les pertes

Les pertes (volume source − volume destination > 0,01 L) sont calculées et visibles dans les **Rapports** sous **« Pertes lors des reconditionnements »**.

## Erreurs courantes

| Message | Cause | Solution |
|---|---|---|
| *Stock source insuffisant* | Quantité source > stock disponible | Réduire ou vérifier le stock |
| *Volumes source et destination ne correspondent pas* | Pas de remarque | Ajouter une remarque |
| *Le stock des bidons vides source augmente* — ce n'est pas une erreur | Les bidons vides sont remis en stock | Comportement normal |

## Cas d'usage typiques

- 🛢️ **Vendre en petits formats** : transvaser un fût 200 L en 200 bidons 1 L
- 🧴 **Rebranding** : mettre en nouveaux bidons (étiquettes, marque)
- 🔧 **Réparation** : récupérer l'huile d'un bidon abîmé

## Bonnes pratiques

- 📅 **Créer le reconditionnement immédiatement** (avant/après l'opération)
- ⚖️ **Peser les bidons destination** — l'équivalence des volumes n'est jamais parfaite
- 📝 **Toujours noter la perte** dans les remarques (transparence)
- 🔢 **Vérifier les emballages** : si les bidons source ne sont pas remis en stock, c'est qu'il y a eu une perte

## Voir aussi

- [Stocks — vue d'ensemble](#stocks)
- [Inventaires](#stocks.inventaires)
- [Transferts](#stocks.transferts)`,
  },

];

/**
 * Injecte le contenu des articles dans la table manuel.
 * - Crée les articles manquants
 * - Met à jour les articles existants
 * - Pose un flag dans localStorage (survit à initTestData)
 */
export async function injecterContenuManuel(force = false) {
  const installedVersion = parseInt(localStorage.getItem('manuelContenuVersion') || '0', 10);

  if (!force && installedVersion >= MANUEL_CONTENU_VERSION) {
    console.log(`[helpContenu] v${MANUEL_CONTENU_VERSION} déjà installée (local: ${installedVersion}). Skip.`);
    return;
  }

  let nbCreat = 0, nbMaj = 0, nbErr = 0;
  for (const art of ARTICLES_CONTENU) {
    try {
      const existe = await db.manuel.get(art.id);
      if (existe) {
        await db.manuel.update(art.id, art);
        nbMaj++;
      } else {
        await db.manuel.add(art);
        nbCreat++;
      }
    } catch (e) {
      console.error(`[helpContenu] Erreur article "${art.id}":`, e);
      nbErr++;
    }
  }

  localStorage.setItem('manuelContenuVersion', String(MANUEL_CONTENU_VERSION));
  console.log(`[helpContenu] ✅ v${MANUEL_CONTENU_VERSION} : ${nbCreat} créés, ${nbMaj} mis à jour${nbErr > 0 ? `, ${nbErr} erreurs` : ''}`);
}

/**
 * Expose une commande console pour forcer la réimportation.
 */
export function activerConsole() {
  window.reimporterManuel = async () => {
    console.log('[helpContenu] 🔄 Réimportation forcée…');
    await injecterContenuManuel(true);
    window.location.reload();
  };
  console.log('[helpContenu] 💡 Tapez "reimporterManuel()" dans la console pour forcer la réimportation');
}