<template>
  <div>
    <div class="d-flex justify-content-end mb-3">
      <div class="btn-group" role="group">
        <button type="button" class="btn"
          :class="deviseAffichage === 'USD' ? 'btn-primary' : 'btn-outline-secondary'"
          @click="changerDevise('USD')">USD ($)</button>
        <button type="button" class="btn"
          :class="deviseAffichage === 'CDF' ? 'btn-primary' : 'btn-outline-secondary'"
          @click="changerDevise('CDF')">CDF (FC)</button>
      </div>
    </div>

    <div v-if="postesBudgetaires.length === 0" class="alert alert-warning">
      <i class="bi bi-exclamation-triangle"></i>
      Aucun poste budgétaire pour {{ anneeBudget }}. Créez-en dans <strong>Postes budgétaires</strong> avant de saisir le budget.
    </div>

    <template v-else>
      <div class="row mb-3">
        <div class="col-md-4">
          <div class="card border-success">
            <div class="card-body py-2">
              <small class="text-muted">Total revenus prévus</small>
              <h4 class="text-success mb-0 kpi-montant">{{ formatMontant(totalRevenusAffichage) }} {{ deviseAffichage }}</h4>
            </div>
          </div>
        </div>
        <div class="col-md-4">
          <div class="card border-warning">
            <div class="card-body py-2">
              <small class="text-muted">Total dépenses prévues</small>
              <h4 class="text-warning mb-0 kpi-montant">{{ formatMontant(totalDepensesAffichage) }} {{ deviseAffichage }}</h4>
            </div>
          </div>
        </div>
        <div class="col-md-4">
          <div class="card" :class="soldeTotalAffichage >= 0 ? 'border-success' : 'border-danger'">
            <div class="card-body py-2">
              <small class="text-muted">Variation de trésorerie</small>
              <h4 class="mb-0 kpi-montant" :class="soldeTotalAffichage >= 0 ? 'text-success' : 'text-danger'">
                {{ formatMontant(soldeTotalAffichage) }} {{ deviseAffichage }}
              </h4>
            </div>
          </div>
        </div>
      </div>

      <div class="card">
        <div class="card-header d-flex justify-content-between align-items-center flex-wrap">
          <span>
            <i class="bi bi-pencil-square"></i> Budget annuel {{ anneeBudget }}
            <span v-if="versionBudgetEditee" class="badge bg-primary ms-2">
              {{ versionBudgetEditee.nom }} {{ versionBudgetEditee.estBase ? '⭐' : '' }}
            </span>
          </span>
          <div class="d-flex gap-2 align-items-center">
            <select v-model="anneeBudget" class="form-select form-select-sm w-auto">
              <option v-for="a in anneesDisponibles" :key="a" :value="a">{{ a }}</option>
            </select>
            <button class="btn btn-sm btn-light" @click="sauvegarderBudget" title="Enregistrer">
              <i class="bi bi-save"></i> Enregistrer
            </button>
            <button class="btn btn-sm btn-light" @click="chargerHistorique" title="Historique">
              <i class="bi bi-clock-history"></i>
            </button>
            <div class="btn-group btn-group-sm" role="group">
              <button class="btn btn-light" @click="exporterTableau('budget-table-wrapper', 'budget_annuel')" title="Exporter en PNG">
                <i class="bi bi-file-earmark-image"></i>
              </button>
              <button class="btn btn-light" @click="exporterTableauCSV('budget-table-wrapper', 'budget_annuel')" title="Exporter en CSV">
                <i class="bi bi-filetype-csv"></i>
              </button>
            </div>
          </div>
        </div>
        <div class="card-body p-0">
          <div class="budget-table-wrapper" ref="budgetTableWrapper" id="budget-table-wrapper">
            <table class="table budget-input-table">
              <thead>
                <tr class="header-row">
                  <th class="col-poste">Poste</th>
                  <th class="col-total text-center">Total</th>
                  <th v-for="m in 12" :key="m" class="text-center col-mois">{{ moisNoms[m-1] }}</th>
                </tr>
              </thead>
              <tbody>
                <tr class="row-taux">
                  <td class="col-poste fw-bold"><i class="bi bi-currency-exchange"></i> Taux USD → CDF</td>
                  <td class="col-total text-center text-muted">—</td>
                  <td v-for="m in 12" :key="m" class="col-mois">
                    <input type="text" class="form-control form-control-sm text-end"
                      :value="formatMontant(tauxMensuels[m-1])"
                      @focus="$event.target.select()"
                      @blur="updateTauxValue(m-1, $event.target.value)">
                  </td>
                </tr>

                <tr class="section-header section-depenses">
                  <td colspan="14"><i class="bi bi-cart-dash"></i> DÉPENSES</td>
                </tr>
                <tr v-for="poste in postesDepenses" :key="poste.id" class="row-poste">
                  <td class="fw-bold col-poste"><i class="bi bi-dot text-warning"></i>{{ poste.nom }}</td>
                  <td class="text-end fw-bold col-total bg-light">{{ formatBudgetMontant(totalParPosteAffichage[poste.id], deviseAffichage) }}</td>
                  <td v-for="m in 12" :key="m" class="col-mois">
                    <input type="text" class="form-control form-control-sm text-end"
                      :data-poste-id="poste.id" :data-mois="m-1"
                      @focus="$event.target.select()"
                      @input="onCellInput(poste.id, m-1, $event)"
                      @blur="onCellBlur(poste.id, m-1, $event)"
                      @keydown.enter.prevent="onCellBlur(poste.id, m-1, $event)">
                  </td>
                </tr>
                <tr class="total-row total-depenses">
                  <td class="col-poste fw-bold">TOTAL DÉPENSES</td>
                  <td class="col-total text-end fw-bold">{{ formatBudgetMontant(totalDepensesAffichage, deviseAffichage) }}</td>
                  <td v-for="m in 12" :key="m" class="text-end fw-bold col-mois">{{ formatBudgetMontant(totalDepensesMoisAffichage[m-1], deviseAffichage) }}</td>
                </tr>

                <tr class="section-header section-revenus">
                  <td colspan="14"><i class="bi bi-cart-plus"></i> REVENUS</td>
                </tr>
                <tr v-for="poste in postesRevenus" :key="poste.id" class="row-poste">
                  <td class="fw-bold col-poste"><i class="bi bi-dot text-success"></i>{{ poste.nom }}</td>
                  <td class="text-end fw-bold col-total bg-light">{{ formatBudgetMontant(totalParPosteAffichage[poste.id], deviseAffichage) }}</td>
                  <td v-for="m in 12" :key="m" class="col-mois">
                    <input type="text" class="form-control form-control-sm text-end"
                      :data-poste-id="poste.id" :data-mois="m-1"
                      @focus="$event.target.select()"
                      @input="onCellInput(poste.id, m-1, $event)"
                      @blur="onCellBlur(poste.id, m-1, $event)"
                      @keydown.enter.prevent="onCellBlur(poste.id, m-1, $event)">
                  </td>
                </tr>
                <tr class="total-row total-revenus">
                  <td class="col-poste fw-bold">TOTAL REVENUS</td>
                  <td class="col-total text-end fw-bold">{{ formatBudgetMontant(totalRevenusAffichage, deviseAffichage) }}</td>
                  <td v-for="m in 12" :key="m" class="text-end fw-bold col-mois">{{ formatBudgetMontant(totalRevenusMoisAffichage[m-1], deviseAffichage) }}</td>
                </tr>

                <tr class="total-row total-variation">
                  <td class="col-poste fw-bold">VARIATION TRÉSORERIE</td>
                  <td class="col-total text-end fw-bold" :class="soldeTotalAffichage >= 0 ? 'text-success' : 'text-danger'">{{ formatBudgetMontant(soldeTotalAffichage, deviseAffichage) }}</td>
                  <td v-for="m in 12" :key="m" class="text-end fw-bold col-mois"
                    :class="soldeMoisAffichage[m-1] >= 0 ? 'text-success' : 'text-danger'">
                    {{ formatBudgetMontant(soldeMoisAffichage[m-1], deviseAffichage) }}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </template>

    <div v-if="showHistorique" class="modal" style="display: block; background: rgba(0,0,0,0.5);">
      <div class="modal-dialog modal-lg">
        <div class="modal-content">
          <div class="modal-header">
            <h5 class="modal-title">Historique des versions ({{ anneeBudget }})</h5>
            <button type="button" class="btn-close" @click="showHistorique = false"></button>
          </div>
          <div class="modal-body">
            <p class="text-muted small">
              Chaque sauvegarde crée une nouvelle version. La version marquée ⭐ est utilisée par défaut pour les calculs.
              Restaurer copie les données dans le tableau actuel <strong>en mémoire uniquement</strong> ; n'oubliez pas de cliquer sur 💾 Enregistrer pour valider.
            </p>
            <table class="table table-sm">
              <thead>
                <tr><th>Version</th><th>Date</th><th>Utilisateur</th><th>Actions</th></tr>
              </thead>
              <tbody>
                <tr v-for="v in versions" :key="v.version" :class="v.estBase ? 'table-success' : ''">
                  <td>
                    {{ v.nom }}
                    <span v-if="v.estBase" class="badge bg-success ms-1">⭐ Base</span>
                    <span v-else class="badge bg-secondary ms-1">V{{ v.version }}</span>
                  </td>
                  <td>{{ formatDate(v.date_creation) }}</td>
                  <td>{{ v.utilisateur_nom || '-' }}</td>
                  <td>
                    <button class="btn btn-sm btn-primary me-1" @click="restaurerVersion(v)">
                      <i class="bi bi-arrow-counterclockwise"></i> Restaurer
                    </button>
                    <button class="btn btn-sm btn-danger" @click="supprimerVersion(v)" title="Supprimer">
                      <i class="bi bi-trash"></i>
                    </button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>

    <div v-if="showSaveModal" class="modal" style="display: block; background: rgba(0,0,0,0.5);">
      <div class="modal-dialog">
        <div class="modal-content">
          <div class="modal-header">
            <h5 class="modal-title">Enregistrer le budget</h5>
            <button type="button" class="btn-close" @click="showSaveModal = false"></button>
          </div>
          <div class="modal-body">
            <div class="mb-3">
              <label>Nom du budget (optionnel)</label>
              <input type="text" class="form-control" v-model="saveForm.nom" placeholder="Ex: Budget initial, Révision...">
            </div>
            <div class="mb-3">
              <label>Date</label>
              <input type="date" class="form-control" v-model="saveForm.date">
            </div>
            <div class="form-check mb-3">
              <input class="form-check-input" type="checkbox" id="chkBaseSave" v-model="saveForm.estBase">
              <label class="form-check-label" for="chkBaseSave">Définir comme budget de base (⭐)</label>
            </div>
          </div>
          <div class="modal-footer">
            <button class="btn btn-secondary" @click="showSaveModal = false">Annuler</button>
            <button class="btn btn-primary" @click="confirmerSauvegarde">Enregistrer</button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { db } from '../db';
import html2canvas from 'html2canvas';

export default {
  name: 'SaisieBudget',
  emits: ['budget-saved'],
  data() {
    const maintenant = new Date();
    return {
      deviseAffichage: 'CDF',
      anneesDisponibles: [2024, 2025, 2026, 2027, 2028, 2029, 2030],
      anneeBudget: maintenant.getFullYear(),
      moisNoms: ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Juin', 'Juil', 'Aoû', 'Sep', 'Oct', 'Nov', 'Déc'],
      postesBudgetaires: [],
      budgetData: {},
      tauxMensuels: Array(12).fill(2500),
      versions: [],
      showHistorique: false,
      saveAsBase: false,
      versionBudgetEditee: null,
      showSaveModal: false,
      saveForm: { nom: '', date: new Date().toISOString().slice(0, 10), estBase: false },
    };
  },
  computed: {
    postesDepenses() { return this.postesBudgetaires.filter(p => p.type === 'sortie'); },
    postesRevenus() { return this.postesBudgetaires.filter(p => p.type === 'entree'); },
    totalDepensesMoisAffichage() {
      const totalCDF = Array(12).fill(0);
      for (let p of this.postesDepenses) {
        const arr = this.budgetData[p.id] || Array(12).fill(0);
        for (let i = 0; i < 12; i++) totalCDF[i] += arr[i];
      }
      if (this.deviseAffichage === 'CDF') return totalCDF;
      return totalCDF.map((val, idx) => val / (this.tauxMensuels[idx] || 2500));
    },
    totalRevenusMoisAffichage() {
      const totalCDF = Array(12).fill(0);
      for (let p of this.postesRevenus) {
        const arr = this.budgetData[p.id] || Array(12).fill(0);
        for (let i = 0; i < 12; i++) totalCDF[i] += arr[i];
      }
      if (this.deviseAffichage === 'CDF') return totalCDF;
      return totalCDF.map((val, idx) => val / (this.tauxMensuels[idx] || 2500));
    },
    soldeMoisAffichage() { return this.totalRevenusMoisAffichage.map((v, i) => v - this.totalDepensesMoisAffichage[i]); },
    totalDepensesAffichage() { return this.totalDepensesMoisAffichage.reduce((a, b) => a + b, 0); },
    totalRevenusAffichage() { return this.totalRevenusMoisAffichage.reduce((a, b) => a + b, 0); },
    soldeTotalAffichage() { return this.totalRevenusAffichage - this.totalDepensesAffichage; },
    totalParPosteAffichage() {
      const totals = {};
      for (let p of this.postesBudgetaires) {
        const arrCDF = this.budgetData[p.id] || Array(12).fill(0);
        if (this.deviseAffichage === 'CDF') totals[p.id] = arrCDF.reduce((a, b) => a + b, 0);
        else {
          let sum = 0;
          for (let i = 0; i < 12; i++) sum += arrCDF[i] / (this.tauxMensuels[i] || 2500);
          totals[p.id] = sum;
        }
      }
      return totals;
    },
  },
  watch: {
    anneeBudget() {
      this.chargerPostes();
      this.chargerBudget();
      this.chargerTauxMensuels();
      this.$nextTick(() => this.rafraichirTousLesInputs());
    },
    deviseAffichage() { this.$nextTick(() => this.rafraichirTousLesInputs()); },
    tauxMensuels: { deep: true, handler() { this.$nextTick(() => this.rafraichirTousLesInputs()); } },
    budgetData: { deep: true, handler() { this.$nextTick(() => this.rafraichirTousLesInputs()); } },
  },
  async mounted() {
    await this.chargerPostes();
    await this.chargerBudget();
    await this.chargerTauxMensuels();
    this.$nextTick(() => this.rafraichirTousLesInputs());
  },
  methods: {
    formatMontant(montant) {
      if (montant === undefined || montant === null || isNaN(montant)) montant = 0;
      return new Intl.NumberFormat('fr-FR', { useGrouping: true, maximumFractionDigits: 0, minimumFractionDigits: 0 }).format(Math.round(montant));
    },
    formatBudgetMontant(montant, devise) {
      if (montant === undefined || montant === null || isNaN(montant)) montant = 0;
      if (devise === 'CDF') {
        return new Intl.NumberFormat('fr-FR', { useGrouping: true, maximumFractionDigits: 0, minimumFractionDigits: 0 }).format(Math.round(montant / 1000));
      }
      return new Intl.NumberFormat('fr-FR', { useGrouping: true, maximumFractionDigits: 0, minimumFractionDigits: 0 }).format(Math.round(montant));
    },
    formatDate(dateStr) { return dateStr ? new Date(dateStr).toLocaleDateString('fr-FR') : ''; },
    changerDevise(devise) {
      if (devise === this.deviseAffichage) return;
      this.deviseAffichage = devise;
    },
    parseMontantBudget(value) {
      if (!value) return 0;
      let str = value.toString().replace(/'/g, '').replace(/,/g, '.');
      return parseFloat(str) || 0;
    },
    onCellInput(posteId, moisIndex, event) {
      const input = event.target;
      const cleaned = input.value.replace(/'/g, '').replace(/\s/g, '').replace(/,/g, '.');
      let number = parseFloat(cleaned);
      if (isNaN(number)) number = 0;
      let valeurCDF;
      if (this.deviseAffichage === 'USD') valeurCDF = number * (this.tauxMensuels[moisIndex] || 2500);
      else valeurCDF = number * 1000;
      if (!this.budgetData[posteId]) this.budgetData[posteId] = Array(12).fill(0);
      this.budgetData[posteId][moisIndex] = valeurCDF;
      this.budgetData = { ...this.budgetData };
    },
    onCellBlur(posteId, moisIndex, event) {
      const input = event.target;
      const valeurCDF = (this.budgetData[posteId] || [])[moisIndex] || 0;
      if (valeurCDF === 0) { input.value = ''; return; }
      if (this.deviseAffichage === 'CDF') {
        input.value = this.formatBudgetMontant(valeurCDF, 'CDF');
      } else {
        const taux = this.tauxMensuels[moisIndex] || 2500;
        input.value = this.formatBudgetMontant(valeurCDF / taux, 'USD');
      }
    },
    rafraichirTousLesInputs() {
      const wrapper = this.$refs.budgetTableWrapper;
      if (!wrapper) return;
      const inputs = wrapper.querySelectorAll('input[data-poste-id]');
      inputs.forEach(input => {
        const posteId = input.getAttribute('data-poste-id');
        const moisIndex = parseInt(input.getAttribute('data-mois'), 10);
        if (!posteId || isNaN(moisIndex)) return;
        const valeurCDF = (this.budgetData[posteId] || [])[moisIndex] || 0;
        let affichage;
        if (valeurCDF === 0) affichage = '';
        else if (this.deviseAffichage === 'CDF') affichage = this.formatBudgetMontant(valeurCDF, 'CDF');
        else {
          const taux = this.tauxMensuels[moisIndex] || 2500;
          affichage = this.formatBudgetMontant(valeurCDF / taux, 'USD');
        }
        if (input.value !== affichage) input.value = affichage;
      });
    },
    updateTauxValue(moisIndex, valeurSaisieStr) {
      let valeurSaisie = this.parseMontantBudget(valeurSaisieStr);
      this.tauxMensuels[moisIndex] = valeurSaisie;
      this.sauvegarderTauxMensuels();
      this.$nextTick(() => this.rafraichirTousLesInputs());
    },
    async getTauxPourDate(dateStr) {
      const exact = await db.taux_change.where('date').equals(dateStr).first();
      if (exact) return exact.taux;
      const before = await db.taux_change.where('date').below(dateStr).last();
      const after = await db.taux_change.where('date').above(dateStr).first();
      if (before && after) {
        const target = new Date(dateStr).getTime();
        const distBefore = target - new Date(before.date).getTime();
        const distAfter = new Date(after.date).getTime() - target;
        return distBefore <= distAfter ? before.taux : after.taux;
      }
      if (before) return before.taux;
      if (after) return after.taux;
      return 1000;
    },
    async chargerTauxMensuels() {
      const tauxData = await db.taux_change_mensuel.where('annee').equals(this.anneeBudget).toArray();
      const tauxParMois = Array(12).fill(null);
      for (let t of tauxData) tauxParMois[t.mois - 1] = t.taux;
      for (let i = 0; i < 12; i++) {
        if (tauxParMois[i] === null) {
          const dateStr = `${this.anneeBudget}-${String(i + 1).padStart(2, '0')}-01`;
          try { tauxParMois[i] = await this.getTauxPourDate(dateStr); }
          catch (e) { tauxParMois[i] = 1000; }
        }
      }
      this.tauxMensuels = tauxParMois;
    },
    async sauvegarderTauxMensuels() {
      for (let i = 0; i < 12; i++) {
        const mois = i + 1;
        const existant = await db.taux_change_mensuel.where({ annee: this.anneeBudget, mois }).first();
        if (existant) await db.taux_change_mensuel.update(existant.id, { taux: this.tauxMensuels[i] });
        else await db.taux_change_mensuel.add({ id: crypto.randomUUID(), annee: this.anneeBudget, mois, taux: this.tauxMensuels[i] });
      }
    },
    async chargerPostes() {
      this.postesBudgetaires = await db.postes_budgetaires.where('annee').equals(this.anneeBudget).toArray();
    },
    async chargerBudget() {
      const versions = await db.budget_versions.where('annee').equals(this.anneeBudget).reverse().sortBy('version');
      if (versions.length === 0) {
        this.budgetData = {};
        for (let p of this.postesBudgetaires) this.budgetData[p.id] = Array(12).fill(0);
        this.versionBudgetEditee = null;
      } else {
        this.budgetData = JSON.parse(JSON.stringify(versions[0].donnees));
        this.versionBudgetEditee = versions[0];
      }
    },
    sauvegarderBudget() {
      this.saveForm.estBase = this.saveAsBase;
      this.showSaveModal = true;
    },
    async confirmerSauvegarde() {
      const user = JSON.parse(localStorage.getItem('currentUser') || '{}');
      const versions = await db.budget_versions.where('annee').equals(this.anneeBudget).toArray();
      const nouvelleVersion = versions.length + 1;
      const estPremiereVersion = versions.length === 0;
      const doitEtreBase = this.saveForm.estBase || estPremiereVersion;

      if (doitEtreBase) {
        for (const v of versions) {
          if (v.estBase) await db.budget_versions.update(v.id, { estBase: false });
        }
      }

      await db.budget_versions.add({
        id: crypto.randomUUID(),
        annee: this.anneeBudget,
        version: nouvelleVersion,
        nom: this.saveForm.nom || `Version ${nouvelleVersion}`,
        date_creation: this.saveForm.date,
        utilisateur_id: user.id,
        utilisateur_nom: user.nom,
        estBase: doitEtreBase,
        donnees: JSON.parse(JSON.stringify(this.budgetData))
      });
      this.saveAsBase = false;
      this.showSaveModal = false;
      alert(`Budget ${this.anneeBudget} version ${nouvelleVersion} sauvegardé ${doitEtreBase ? '(Défini comme Base)' : ''}`);
      this.chargerHistorique();
      this.$emit('budget-saved', { annee: this.anneeBudget, version: nouvelleVersion });
    },
    async chargerHistorique() {
      this.versions = await db.budget_versions.where('annee').equals(this.anneeBudget).reverse().sortBy('version');
      this.showHistorique = true;
    },
    restaurerVersion(version) {
      if (confirm(`Restaurer la version ${version.version} ?\n\nLes données seront chargées en mémoire. N'oubliez pas de cliquer sur 💾 Enregistrer.`)) {
        this.budgetData = JSON.parse(JSON.stringify(version.donnees));
        this.showHistorique = false;
        this.$nextTick(() => this.rafraichirTousLesInputs());
      }
    },
    async supprimerVersion(version) {
      if (confirm(`Supprimer définitivement la version ${version.version} (${version.nom || 'sans nom'}) ?`)) {
        await db.budget_versions.delete(version.id);
        await this.chargerHistorique();
      }
    },
    async exporterTableau(elementId, nomFichier) {
      const container = document.getElementById(elementId);
      if (!container) { alert("Élément introuvable pour l'export."); return; }
      const originalStyles = { maxHeight: container.style.maxHeight, overflow: container.style.overflow, height: container.style.height };
      container.style.maxHeight = 'none';
      container.style.overflow = 'visible';
      container.style.height = 'auto';
      try {
        await new Promise(r => setTimeout(r, 300));
        const canvas = await html2canvas(container, {
          scale: 3,
          backgroundColor: '#ffffff',
          useCORS: true,
          logging: false,
          windowWidth: Math.max(container.scrollWidth, document.documentElement.offsetWidth),
          windowHeight: container.scrollHeight + 200
        });
        const link = document.createElement('a');
        link.download = `${nomFichier}.png`;
        link.href = canvas.toDataURL('image/png', 1.0);
        link.click();
      } catch (error) {
        console.error('Erreur export tableau:', error);
        alert("Impossible d'exporter le tableau.");
      } finally {
        container.style.maxHeight = originalStyles.maxHeight;
        container.style.overflow = originalStyles.overflow;
        container.style.height = originalStyles.height;
      }
    },
    exporterTableauCSV(elementId, nomFichier) {
      const container = document.getElementById(elementId);
      if (!container) { alert("Élément introuvable."); return; }
      const table = container.tagName === 'TABLE' ? container : container.querySelector('table');
      if (!table) { alert("Aucun tableau trouvé dans cet élément."); return; }
      const rows = table.querySelectorAll('tr');
      const data = [];
      rows.forEach(tr => {
        const cells = [];
        tr.querySelectorAll('th, td').forEach(cell => {
          const colspan = parseInt(cell.getAttribute('colspan') || '1', 10);
          const input = cell.querySelector('input');
          let value = input ? input.value : cell.innerText;
          value = (value || '').replace(/\r?\n/g, ' ').replace(/\s+/g, ' ').trim();
          cells.push(value);
          for (let i = 1; i < colspan; i++) cells.push('');
        });
        data.push(cells);
      });
      const maxCols = Math.max(...data.map(r => r.length), 0);
      const padded = data.map(r => {
        const c = [...r];
        while (c.length < maxCols) c.push('');
        return c;
      });
      const escape = (val) => {
        const s = String(val == null ? '' : val);
        if (s.includes(';') || s.includes('"') || s.includes('\n')) {
          return '"' + s.replace(/"/g, '""') + '"';
        }
        return s;
      };
      const csv = padded.map(row => row.map(escape).join(';')).join('\n');
      const blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8;' });
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.download = `${nomFichier}.csv`;
      link.click();
    },
  },
};
</script>

<style scoped>
.budget-table-wrapper {
  overflow-x: auto;
  overflow-y: visible;
  border-radius: 8px;
  border: 1px solid #dee2e6;
  margin: 0 12px 12px 12px;
  min-width: 0;
  max-width: 100%;
}
.budget-input-table {
  border-collapse: separate;
  border-spacing: 0;
  font-size: 0.85rem;
  margin-bottom: 0;
  width: 100%;
  table-layout: fixed;
  min-width: 950px;
}
.budget-input-table th, .budget-input-table td {
  vertical-align: middle;
  padding: 0.35rem 0.4rem;
  white-space: nowrap;
  border-color: #e5e5e5;
}
.budget-input-table .header-row th {
  background-color: #f1f3f5;
  font-weight: 600;
  color: #495057;
  position: sticky;
  top: 0;
  z-index: 20;
  border-bottom: 2px solid #adb5bd;
}
.col-poste {
  width: 160px;
  position: sticky;
  left: 0;
  background-color: #ffffff;
  z-index: 10;
  box-shadow: 2px 0 4px -2px rgba(0, 0, 0, 0.1);
  text-align: left;
}
.col-total {
  width: 80px;
  position: sticky;
  left: 160px;
  background-color: #ffffff;
  z-index: 10;
  box-shadow: 2px 0 4px -2px rgba(0, 0, 0, 0.1);
}
.col-mois { width: 60px; text-align: right; }
.row-taux td { background-color: #f8f9fa; font-size: 0.8rem; border-bottom: 2px solid #adb5bd; }
.row-taux .col-poste, .row-taux .col-total { background-color: #f8f9fa; }
.section-header td { padding: 0.6rem 0.8rem !important; font-weight: 700; font-size: 0.9rem; letter-spacing: 0.5px; }
.section-depenses td { background-color: #f8d7da; color: #721c24; border-top: 3px solid #dc3545; border-bottom: 2px solid #dc3545; }
.section-revenus td { background-color: #d4edda; color: #155724; border-top: 3px solid #28a745; border-bottom: 2px solid #28a745; }
.row-poste td { background-color: #ffffff; }
.row-poste .col-poste, .row-poste .col-total { background-color: #ffffff; }
.row-poste:hover td { background-color: #f1f3f5; }
.row-poste:hover .col-poste, .row-poste:hover .col-total { background-color: #f1f3f5; }
.total-row td { font-weight: 700; padding: 0.55rem 0.4rem !important; font-size: 0.85rem; }
.total-depenses td { background-color: #f8d7da; border-top: 2px solid #dc3545; border-bottom: 2px solid #dc3545; color: #721c24; }
.total-depenses .col-poste, .total-depenses .col-total { background-color: #f8d7da; }
.total-revenus td { background-color: #d4edda; border-top: 2px solid #28a745; border-bottom: 2px solid #28a745; color: #155724; }
.total-revenus .col-poste, .total-revenus .col-total { background-color: #d4edda; }
.total-variation td { background-color: #cfe2ff; border-top: 2px solid #0d6efd; border-bottom: 2px solid #0d6efd; color: #084298; }
.total-variation .col-poste, .total-variation .col-total { background-color: #cfe2ff; }
.budget-input-table input.form-control {
  text-align: right;
  padding: 0.2rem 0.1rem;
  font-size: 0.75rem;
  border-radius: 4px;
  border: 1px solid transparent;
  background-color: transparent;
  transition: border-color 0.15s;
}
.budget-input-table input.form-control:hover { border-color: #dee2e6; background-color: #fff; }
.budget-input-table input.form-control:focus { border-color: #ED1C24; background-color: #fff; box-shadow: 0 0 0 2px rgba(237, 28, 36, 0.1); }
.kpi-montant { font-size: 1.25rem; line-height: 1.2; word-break: break-all; }
select.form-select {
  padding-right: 2.25rem !important;
  padding-left: 0.75rem !important;
  background-position: right 0.5rem center !important;
  background-size: 12px 10px !important;
  width: auto !important;
  min-width: 150px;
}
</style>