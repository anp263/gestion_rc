<template>
  <div class="container-fluid">
    <h2 class="mb-4" style="color: #ED1C24;">Analyse des coûts</h2>

    <!-- Sélecteurs -->
    <div class="card mb-3">
      <div class="card-body">
        <div class="row g-3 align-items-end">
          <div class="col-md-2">
            <label class="form-label">Année</label>
            <select v-model.number="annee" class="form-select" @change="chargerEtCalculer">
              <option v-for="a in anneesDispo" :key="a" :value="a">{{ a }}</option>
            </select>
          </div>
          <div class="col-md-3">
            <label class="form-label">Projet</label>
            <select v-model="projetId" class="form-select" @change="chargerEtCalculer">
              <option :value="null">— Tous —</option>
              <option v-for="p in projets" :key="p.id" :value="p.id">{{ p.nom }}</option>
            </select>
          </div>
          <div class="col-md-3">
            <label class="form-label">Département</label>
            <select v-model="departement" class="form-select" @change="chargerEtCalculer">
              <option value="">— Tous —</option>
              <option v-for="d in departements" :key="d" :value="d">{{ d }}</option>
            </select>
          </div>
          <div class="col-md-2">
            <label class="form-label">Devise</label>
            <div class="btn-group w-100" role="group">
              <button type="button" class="btn" :class="devise === 'USD' ? 'btn-primary' : 'btn-outline-primary'" @click="devise = 'USD'; chargerEtCalculer()">USD</button>
              <button type="button" class="btn" :class="devise === 'CDF' ? 'btn-primary' : 'btn-outline-primary'" @click="devise = 'CDF'; chargerEtCalculer()">CDF</button>
            </div>
          </div>
          <div class="col-md-2">
            <button class="btn btn-primary w-100" @click="chargerEtCalculer">
              <i class="bi bi-arrow-clockwise"></i> Recalculer
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Tableau 1 : Analyse mensuelle -->
    <div class="card mb-3" id="cardAnalyseMensuelle">
      <div class="card-header d-flex justify-content-between align-items-center">
        <span><i class="bi bi-table"></i> Analyse mensuelle — {{ annee }} ({{ devise }})</span>
        <div class="btn-group btn-group-sm" role="group">
          <button class="btn btn-light" @click="exporterPNG('cardAnalyseMensuelle', 'analyse_couts_mensuelle')" title="Exporter PNG"><i class="bi bi-file-earmark-image"></i></button>
          <button class="btn btn-light" @click="exporterCSV('cardAnalyseMensuelle', 'analyse_couts_mensuelle')" title="Exporter CSV"><i class="bi bi-filetype-csv"></i></button>
        </div>
      </div>
      <div class="card-body p-0">
        <div class="table-responsive">
          <table class="table table-sm table-bordered mb-0 analyse-table">
            <thead class="table-light">
              <tr>
                <th style="min-width: 280px;">Rubrique</th>
                <th v-for="(m, i) in moisNoms" :key="i" class="text-end">{{ m }}</th>
                <th class="text-end">Total</th>
              </tr>
            </thead>
            <tbody>
              <!-- REVENUS -->
              <tr class="table-active fw-bold"><td :colspan="14">REVENUS</td></tr>
              <tr>
                <td class="ps-3 fw-bold">CA</td>
                <td v-for="m in 12" :key="'ca-'+m" class="text-end">{{ fmt(analyse.ca[m-1]) }}</td>
                <td class="text-end fw-bold">{{ fmt(totalOf(analyse.ca)) }}</td>
              </tr>
              <tr class="text-muted small">
                <td class="ps-5">Volume huile vendu (L)</td>
                <td v-for="m in 12" :key="'vol-'+m" class="text-end">{{ fmtVol(analyse.volumeVendu[m-1]) }}</td>
                <td class="text-end">{{ fmtVol(totalOf(analyse.volumeVendu)) }}</td>
              </tr>
              <tr v-for="cond in conditionnements" :key="'cac-'+cond.id" class="text-muted small">
                <td class="ps-5">CA {{ cond.nom }} ({{ cond.capaciteL }}L)</td>
                <td v-for="m in 12" :key="'cac-'+cond.id+'-'+m" class="text-end">{{ fmt(analyse.caParContenant[cond.id]?.[m-1] || 0) }}</td>
                <td class="text-end">{{ fmt(totalOf(analyse.caParContenant[cond.id] || [])) }}</td>
              </tr>

              <!-- CHARGES VARIABLES -->
              <tr class="table-active fw-bold"><td :colspan="14">CHARGES VARIABLES</td></tr>
              <tr v-for="cat in categoriesVar" :key="'var-'+cat.code">
                <td class="ps-3 fw-bold">{{ cat.label }}</td>
                <td v-for="m in 12" :key="'var-'+cat.code+'-'+m" class="text-end">{{ fmt(analyse.varParCat[cat.code]?.[m-1] || 0) }}</td>
                <td class="text-end fw-bold">{{ fmt(totalOf(analyse.varParCat[cat.code] || [])) }}</td>
              </tr>
              <tr class="text-muted small">
                <td class="ps-5">Volume huile produit (L)</td>
                <td v-for="m in 12" :key="'vp-'+m" class="text-end">{{ fmtVol(analyse.volumeProduit[m-1]) }}</td>
                <td class="text-end">{{ fmtVol(totalOf(analyse.volumeProduit)) }}</td>
              </tr>
              <tr class="text-muted small">
                <td class="ps-5">Variation de stock (L)</td>
                <td v-for="m in 12" :key="'vs-'+m" class="text-end">{{ fmtVol(analyse.variationStockL[m-1]) }}</td>
                <td class="text-end">{{ fmtVol(totalOf(analyse.variationStockL)) }}</td>
              </tr>
              <tr class="fst-italic">
                <td class="ps-5">Variation de stock valorisée</td>
                <td v-for="m in 12" :key="'vsv-'+m" class="text-end">{{ fmt(analyse.variationStockVal[m-1]) }}</td>
                <td class="text-end">{{ fmt(totalOf(analyse.variationStockVal)) }}</td>
              </tr>
              <tr class="fw-bold border-top border-dark">
                <td class="ps-3">TOTAL CHARGES VARIABLES</td>
                <td v-for="m in 12" :key="'tv-'+m" class="text-end">{{ fmt(analyse.totalVar[m-1]) }}</td>
                <td class="text-end">{{ fmt(totalOf(analyse.totalVar)) }}</td>
              </tr>
              <tr class="table-success fw-bold">
                <td>MARGE BRUTE</td>
                <td v-for="m in 12" :key="'mb-'+m" class="text-end">{{ fmt(analyse.margeBrute[m-1]) }}</td>
                <td class="text-end">{{ fmt(totalOf(analyse.margeBrute)) }}</td>
              </tr>

              <!-- CHARGES FIXES -->
              <tr class="table-active fw-bold"><td :colspan="14">CHARGES FIXES</td></tr>
              <tr v-for="cat in categoriesFixe" :key="'fix-'+cat.code">
                <td class="ps-3 fw-bold">{{ cat.label }}</td>
                <td v-for="m in 12" :key="'fix-'+cat.code+'-'+m" class="text-end">{{ fmt(analyse.fixeParCat[cat.code]?.[m-1] || 0) }}</td>
                <td class="text-end fw-bold">{{ fmt(totalOf(analyse.fixeParCat[cat.code] || [])) }}</td>
              </tr>
              <tr class="fw-bold border-top border-dark">
                <td class="ps-3">TOTAL CHARGES FIXES</td>
                <td v-for="m in 12" :key="'tf-'+m" class="text-end">{{ fmt(analyse.totalFixe[m-1]) }}</td>
                <td class="text-end">{{ fmt(totalOf(analyse.totalFixe)) }}</td>
              </tr>

              <!-- RÉSULTAT -->
              <tr class="table-danger fw-bold">
                <td>RÉSULTAT OPÉRATIONNEL</td>
                <td v-for="m in 12" :key="'ro-'+m" class="text-end">{{ fmt(analyse.resultat[m-1]) }}</td>
                <td class="text-end">{{ fmt(totalOf(analyse.resultat)) }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <!-- Tableau 2 : Coûts unitaires -->
    <div class="card mb-3" id="cardCoutsUnitaires">
      <div class="card-header d-flex justify-content-between align-items-center">
        <span><i class="bi bi-calculator"></i> Coûts unitaires — {{ annee }} ({{ devise }})</span>
        <div class="btn-group btn-group-sm" role="group">
          <button class="btn btn-light" @click="exporterPNG('cardCoutsUnitaires', 'couts_unitaires')" title="Exporter PNG"><i class="bi bi-file-earmark-image"></i></button>
          <button class="btn btn-light" @click="exporterCSV('cardCoutsUnitaires', 'couts_unitaires')" title="Exporter CSV"><i class="bi bi-filetype-csv"></i></button>
        </div>
      </div>
      <div class="card-body p-0">
        <div class="table-responsive">
          <table class="table table-sm table-bordered mb-0 analyse-table">
            <thead class="table-light">
              <tr>
                <th style="min-width: 280px;">Indicateur</th>
                <th v-for="(m, i) in moisNoms" :key="i" class="text-end">{{ m }}</th>
                <th class="text-end">Total</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Coût de revient production ({{ devise }}/L)</td>
                <td v-for="m in 12" :key="'crp-'+m" class="text-end">{{ fmtPrix(analyse.coutRevientProd[m-1]) }}</td>
                <td class="text-end">{{ fmtPrix(analyse.coutRevientProdTotal) }}</td>
              </tr>
              <tr>
                <td>Coût de revient vente ({{ devise }}/L)</td>
                <td v-for="m in 12" :key="'crv-'+m" class="text-end">{{ fmtPrix(analyse.coutRevientVente[m-1]) }}</td>
                <td class="text-end">{{ fmtPrix(analyse.coutRevientVenteTotal) }}</td>
              </tr>
              <tr>
                <td>Prix moyen de vente ({{ devise }}/L)</td>
                <td v-for="m in 12" :key="'pmv-'+m" class="text-end">{{ fmtPrix(analyse.prixMoyenVente[m-1]) }}</td>
                <td class="text-end">{{ fmtPrix(analyse.prixMoyenVenteTotal) }}</td>
              </tr>
              <tr class="table-active fw-bold"><td :colspan="14">Coût de revient par contenant ({{ devise }}/unité)</td></tr>
              <tr v-for="cond in conditionnements" :key="'cuc-'+cond.id">
                <td class="ps-3">{{ cond.nom }} ({{ cond.capaciteL }}L)</td>
                <td v-for="m in 12" :key="'cuc-'+cond.id+'-'+m" class="text-end">{{ fmtPrix(analyse.coutParContenant[cond.id]?.[m-1] || 0) }}</td>
                <td class="text-end">{{ fmtPrix(analyse.coutParContenantTotal?.[cond.id] || 0) }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { db } from '../db';
import html2canvas from 'html2canvas';
import {
  getMouvementsBudget12Mois,
  getVentesFactureesMensuelles,
  getObjectifMensuel
} from '../utils/financeUtils';

export default {
  name: 'AnalyseCouts',
  data() {
    const now = new Date();
    return {
      annee: now.getFullYear(),
      anneesDispo: [2024, 2025, 2026, 2027, 2028, 2029, 2030],
      moisNoms: ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Juin', 'Juil', 'Aoû', 'Sep', 'Oct', 'Nov', 'Déc'],
      projetId: null,
      projets: [],
      departement: '',
      departements: [],
      devise: 'USD',
      conditionnements: [],
      categoriesVar: [],
      categoriesFixe: [],
      mouvements12Mois: {},
      analyse: this.analyseVide(),
    };
  },
  computed: {
    moisCourant() {
      const now = new Date();
      if (now.getFullYear() > this.annee) return 12;
      if (now.getFullYear() < this.annee) return 0;
      return now.getMonth() + 1;
    }
  },
  async mounted() {
    await this.chargerReferentiels();
    await this.chargerEtCalculer();
  },
  methods: {
    analyseVide() {
      const z = () => Array(12).fill(0);
      return {
        ca: z(), volumeVendu: z(), caParContenant: {},
        varParCat: {}, fixeParCat: {},
        totalVar: z(), totalFixe: z(), margeBrute: z(), resultat: z(),
        volumeProduit: z(), variationStockL: z(), variationStockVal: z(),
        coutRevientProd: z(), coutRevientVente: z(), prixMoyenVente: z(),
        coutParContenant: {},
        coutRevientProdTotal: 0, coutRevientVenteTotal: 0, prixMoyenVenteTotal: 0,
        coutParContenantTotal: {}
      };
    },

    totalOf(arr) {
      if (!Array.isArray(arr)) return 0;
      return arr.reduce((s, v) => s + (v || 0), 0);
    },
    fmt(v) {
      if (v == null || isNaN(v)) v = 0;
      return new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 0 }).format(Math.round(v));
    },
    fmtVol(v) {
      if (v == null || isNaN(v)) v = 0;
      return new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 0 }).format(Math.round(v));
    },
    fmtPrix(v) {
      if (v == null || isNaN(v)) v = 0;
      return new Intl.NumberFormat('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(v);
    },

    async chargerReferentiels() {
      // Projets
      const p = await db.projets.toArray();
      this.projets = p.filter(x => x.actif);

      // Départements (repris de la table réglages ou travailleurs)
      const depReg = await db.reglages.where('cle').equals('departements').first();
      this.departements = (depReg && Array.isArray(depReg.valeur)) ? depReg.valeur : [];

      // Conditionnements
      this.conditionnements = await db.conditionnements.toArray();

      // Catégories analytiques (paramétrées dans Settings)
      const catsReg = await db.reglages.where('cle').equals('categories_analytiques').first();
      const cats = (catsReg && Array.isArray(catsReg.valeur)) ? catsReg.valeur
        : [
            { code: 'achat_mp', label: 'Achats MP', nature: 'variable' },
            { code: 'production', label: 'Production', nature: 'variable' },
            { code: 'vente_admin', label: 'Vente + Admin', nature: 'variable' },
            { code: 'emballage', label: 'Emballages', nature: 'variable' },
            { code: 'fixe_achat', label: 'Fixes Achats', nature: 'fixe' },
            { code: 'fixe_production', label: 'Fixes Production', nature: 'fixe' },
            { code: 'fixe_autre', label: 'Fixes Autres', nature: 'fixe' }
          ];
      this.categoriesVar = cats.filter(c => c.nature === 'variable');
      this.categoriesFixe = cats.filter(c => c.nature === 'fixe');
    },

    async chargerEtCalculer() {
      this.mouvements12Mois = await getMouvementsBudget12Mois(this.annee);
      await this.calculerAnalyse();
    },

    async calculerAnalyse() {
      const annee = this.annee;
      const devise = this.devise;
      const a = this.analyseVide();
      const mc = this.moisCourant;

      // Taux de change mensuels pour conversion
      const taux = Array(12).fill(2500);
      const tcm = await db.taux_change_mensuel.where('annee').equals(annee).toArray();
      tcm.forEach(t => taux[t.mois - 1] = t.taux || 2500);

      // --- 1) VENTES / CA par mois + par contenant ---
      const ventes = await getVentesFactureesMensuelles(annee);
      const condMap = {};
      this.conditionnements.forEach(c => { condMap[c.id] = c; a.caParContenant[c.id] = Array(12).fill(0); a.coutParContenant[c.id] = Array(12).fill(0); });

      for (let m = 1; m <= 12; m++) {
        const v = ventes[m - 1] || { caUSD: 0, caCDF: 0, volumeL: 0 };
        a.ca[m - 1] = devise === 'CDF' ? v.caCDF : v.caUSD;
        a.volumeVendu[m - 1] = v.volumeL || 0;

        // CA par contenant
        const debut = new Date(annee, m - 1, 1).toISOString().slice(0, 10);
        const fin = new Date(annee, m, 0, 23, 59, 59).toISOString().slice(0, 10);
        const factures = await db.factures.where('date').between(debut, fin, true, true).toArray();
        for (const f of factures.filter(x => !x.annulee && x.typeFacture !== 'autre')) {
          const lignes = await db.facture_lignes.where('factureId').equals(f.id).toArray();
          for (const l of lignes) {
            if (!condMap[l.conditionnementId]) continue;
            const montant = devise === 'CDF'
              ? (l.prixTotalCDF || l.prixTotal || 0)
              : (l.prixTotalUSD || (l.prixTotal || 0) / (taux[m - 1] || 2500));
            a.caParContenant[l.conditionnementId][m - 1] += montant;
          }
        }
      }

      // --- 2) CHARGES VARIABLES + FIXES depuis les mouvements + paramètres analytiques ---
      const postes = await db.postes_budgetaires.where('annee').equals(annee).toArray();
      const paramsAll = await db.parametres_analytiques.where('annee').equals(annee).toArray();

      // Filtrer selon projet / département sélectionnés
      const paramsFiltres = paramsAll.filter(p => {
        if (this.projetId && p.projetId !== this.projetId) return false;
        if (this.departement && p.departement && p.departement !== this.departement) return false;
        return true;
      });

      this.categoriesVar.forEach(c => a.varParCat[c.code] = Array(12).fill(0));
      this.categoriesFixe.forEach(c => a.fixeParCat[c.code] = Array(12).fill(0));

      // Map posteId → paramètre analytique (premier trouvé)
      const paramParPoste = {};
      paramsFiltres.forEach(p => { if (!paramParPoste[p.posteId]) paramParPoste[p.posteId] = p; });

      // Pour chaque poste, on lit les mouvements des 12 mois + le budget
      for (const poste of postes) {
        const param = paramParPoste[poste.id];
        if (!param) continue;
        const catCode = param.categorie_cout || param.categorie_analytique || (param.nature_charge === 'fixe' ? 'fixe_autre' : 'production');
        const pourcentage = (param.pourcentage || 100) / 100;

        // Budget mensuel (issu de la version active)
        const versions = await db.budget_versions.where('annee').equals(annee).reverse().sortBy('version');
        const budgetData = versions.length ? versions[0].donnees : {};
        const budgetMoisCDF = budgetData[poste.id] || Array(12).fill(0);

        for (let m = 1; m <= 12; m++) {
          let montantMois = 0;
          if (m <= mc) {
            // RÉALISÉ : somme des mouvements du mois
            const mm = this.mouvements12Mois[m] || { caisse: [], banque: [], manuelles: [] };
            const sumCaisse = mm.caisse.filter(x => x.poste === poste.nom).reduce((s, x) => s + (devise === 'CDF' ? (x.montantCdf || 0) : (x.montantUsd || 0)), 0);
            const sumBanque = mm.banque.filter(x => x.posteId === poste.id).reduce((s, x) => s + (devise === 'CDF' ? (x.montantCdf || 0) : (x.montantUsd || 0)), 0);
            const sumManu = mm.manuelles.filter(x => x.poste === poste.nom).reduce((s, x) => s + (devise === 'CDF' ? (x.montantCdf || 0) : (x.montantUsd || 0)), 0);
            montantMois = Math.abs(sumCaisse + sumBanque + sumManu);
          } else {
            // PROJETÉ : budget mensuel converti
            const bCDF = budgetMoisCDF[m - 1] || 0;
            montantMois = devise === 'CDF' ? bCDF : bCDF / (taux[m - 1] || 2500);
          }
          const part = montantMois * pourcentage;

          if (a.varParCat[catCode]) a.varParCat[catCode][m - 1] += part;
          else if (a.fixeParCat[catCode]) a.fixeParCat[catCode][m - 1] += part;
          else {
            // Catégorie non mappée → variable par défaut
            if (!a.varParCat['production']) a.varParCat['production'] = Array(12).fill(0);
            a.varParCat['production'][m - 1] += part;
          }
        }
      }

      // --- 3) VOLUME PRODUIT + VARIATION DE STOCK ---
      const semainesProd = await db.semaines_production.toArray();
      const lots = await db.production_lot.toArray();
      const semIdsMois = {};
      for (let m = 1; m <= 12; m++) {
        const debut = new Date(annee, m - 1, 1).toISOString().slice(0, 10);
        const fin = new Date(annee, m, 0, 23, 59, 59).toISOString().slice(0, 10);
        semIdsMois[m] = semainesProd
          .filter(s => s.dateDebut >= debut && s.dateDebut <= fin)
          .map(s => s.id);
      }
      for (let m = 1; m <= 12; m++) {
        a.volumeProduit[m - 1] = lots
          .filter(l => semIdsMois[m].includes(l.semaineProdId))
          .reduce((s, l) => s + (l.volumeHuileL || 0), 0);
        a.variationStockL[m - 1] = a.volumeProduit[m - 1] - a.volumeVendu[m - 1];
      }

      // Valorisation variation de stock = variation L × coût de revient production du mois
      for (let m = 1; m <= 12; m++) {
        const achats = (a.varParCat['achat_mp']?.[m - 1] || 0);
        const prod = (a.varParCat['production']?.[m - 1] || 0);
        const coutProdMois = achats + prod;
        const crp = a.volumeProduit[m - 1] > 0 ? coutProdMois / a.volumeProduit[m - 1] : 0;
        a.coutRevientProd[m - 1] = crp;
        a.variationStockVal[m - 1] = a.variationStockL[m - 1] * crp;
      }

      // --- 4) AGRÉGATION CHARGES VARIABLES / FIXES / MARGE / RÉSULTAT ---
      for (let m = 1; m <= 12; m++) {
        let tv = 0;
        Object.values(a.varParCat).forEach(arr => tv += (arr[m - 1] || 0));
        // On ajoute la variation de stock valorisée aux charges variables
        tv += a.variationStockVal[m - 1] || 0;
        a.totalVar[m - 1] = tv;

        let tf = 0;
        Object.values(a.fixeParCat).forEach(arr => tf += (arr[m - 1] || 0));
        a.totalFixe[m - 1] = tf;

        a.margeBrute[m - 1] = (a.ca[m - 1] || 0) - tv;
        a.resultat[m - 1] = a.margeBrute[m - 1] - tf;
      }

      // --- 5) COÛT DE REVIENT VENTE + PRIX MOYEN ---
      for (let m = 1; m <= 12; m++) {
        const vol = a.volumeVendu[m - 1];
        const totalCoutsVente = (a.varParCat['achat_mp']?.[m - 1] || 0)
          + (a.varParCat['production']?.[m - 1] || 0)
          + (a.varParCat['vente_admin']?.[m - 1] || 0)
          + (a.varParCat['emballage']?.[m - 1] || 0)
          + (a.variationStockVal[m - 1] || 0);
        a.coutRevientVente[m - 1] = vol > 0 ? totalCoutsVente / vol : 0;
        a.prixMoyenVente[m - 1] = vol > 0 ? a.ca[m - 1] / vol : 0;
      }

      // --- 6) COÛT PAR CONTENANT (coût revient vente × capacité + emballage unitaire) ---
      // Emballage : on répartit le total emballage au prorata des volumes par contenant
      for (let m = 1; m <= 12; m++) {
        const totalEmballage = a.varParCat['emballage']?.[m - 1] || 0;
        const volTotal = a.volumeVendu[m - 1] || 0;
        if (volTotal > 0) {
          this.conditionnements.forEach(c => {
            // Volume approximatif du contenant = CA contenant / prix moyen global par L
            const caC = a.caParContenant[c.id]?.[m - 1] || 0;
            const pmL = a.prixMoyenVente[m - 1] || 0;
            const volC = pmL > 0 ? caC / pmL : 0;
            const unitésC = c.capaciteL > 0 ? volC / c.capaciteL : 0;
            const coutEmballageC = volTotal > 0 ? totalEmballage * (volC / volTotal) : 0;
            const coutEmbUnit = unitésC > 0 ? coutEmballageC / unitésC : 0;
            a.coutParContenant[c.id][m - 1] = (a.coutRevientVente[m - 1] || 0) * c.capaciteL + coutEmbUnit;
          });
        }
      }

      // --- 7) TOTAUX ANNUELS ---
      const sumArr = arr => Array.isArray(arr) ? arr.reduce((s, v) => s + (v || 0), 0) : 0;
      const volProdTotal = sumArr(a.volumeProduit);
      const volVenduTotal = sumArr(a.volumeVendu);
      const caTotal = sumArr(a.ca);
      const totalCoutsVarProd = this.categoriesVar
        .filter(c => c.code === 'achat_mp' || c.code === 'production')
        .reduce((s, c) => s + sumArr(a.varParCat[c.code] || []), 0);
      const totalCoutsVente = this.categoriesVar.reduce((s, c) => s + sumArr(a.varParCat[c.code] || []), 0) + sumArr(a.variationStockVal);

      a.coutRevientProdTotal = volProdTotal > 0 ? totalCoutsVarProd / volProdTotal : 0;
      a.coutRevientVenteTotal = volVenduTotal > 0 ? totalCoutsVente / volVenduTotal : 0;
      a.prixMoyenVenteTotal = volVenduTotal > 0 ? caTotal / volVenduTotal : 0;

      // Coût contenant total (moyenne pondérée)
      this.conditionnements.forEach(c => {
        const sumCouts = sumArr(a.coutParContenant[c.id]);
        const nbMoisValides = a.coutParContenant[c.id].filter(v => v > 0).length;
        a.coutParContenantTotal[c.id] = nbMoisValides > 0 ? sumCouts / nbMoisValides : 0;
      });

      this.analyse = a;
    },

    // ---- Exports ----
    async exporterPNG(elementId, nomFichier) {
      const el = document.getElementById(elementId);
      if (!el) return alert('Élément introuvable');
      try {
        const canvas = await html2canvas(el, { scale: 2, backgroundColor: '#ffffff' });
        const link = document.createElement('a');
        link.download = `${nomFichier}_${this.annee}.png`;
        link.href = canvas.toDataURL('image/png');
        link.click();
      } catch (e) {
        console.error(e);
        alert('Erreur export PNG');
      }
    },

    exporterCSV(elementId, nomFichier) {
      const el = document.getElementById(elementId);
      if (!el) return alert('Élément introuvable');
      const table = el.querySelector('table');
      if (!table) return alert('Table introuvable');
      const rows = [];
      for (const tr of table.querySelectorAll('tr')) {
        const cells = [];
        for (const td of tr.querySelectorAll('th, td')) {
          cells.push('"' + (td.textContent || '').trim().replace(/"/g, '""') + '"');
        }
        rows.push(cells.join(';'));
      }
      const csv = rows.join('\n');
      const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.download = `${nomFichier}_${this.annee}.csv`;
      link.click();
      URL.revokeObjectURL(link.href);
    }
  }
};
</script>

<style scoped>
.analyse-table td, .analyse-table th { font-size: 0.82rem; padding: 0.35rem 0.5rem; }
.analyse-table thead th { position: sticky; top: 0; background: #f8f9fa; z-index: 1; }
</style>