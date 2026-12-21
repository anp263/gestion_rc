<template>
  <div class="container-fluid">
    <h2 class="mb-4" style="color: #ED1C24;">Gestion des récoltes <HelpLink topic="recolte" /></h2>

    <ul class="nav nav-tabs mb-3">
      <li class="nav-item">
        <a class="nav-link" :class="{ active: ongletActif === 'saisie' }" href="#"
           @click.prevent="ongletActif = 'saisie'">
          <i class="bi bi-pencil-square"></i> Saisie
        </a>
      </li>
      <li class="nav-item">
        <a class="nav-link" :class="{ active: ongletActif === 'historique' }" href="#"
           @click.prevent="ongletActif = 'historique'">
          <i class="bi bi-list"></i> Historique
        </a>
      </li>
      <li class="nav-item">
        <a class="nav-link" :class="{ active: ongletActif === 'parcelles' }" href="#"
           @click.prevent="ongletActif = 'parcelles'; calculerSuiviParcelles()">
          <i class="bi bi-geo-alt"></i> Parcelles
        </a>
      </li>
      <li class="nav-item">
        <a class="nav-link" :class="{ active: ongletActif === 'mensuel' }" href="#"
           @click.prevent="ongletActif = 'mensuel'; calculerRecapMensuel()">
          <i class="bi bi-calendar-month"></i> Récap mensuel
        </a>
      </li>
    </ul>

    <!-- ══════════ ONGLET SAISIE ══════════ -->
    <div v-show="ongletActif === 'saisie'">
      <div class="card mb-4">
        <div class="card-header"><i class="bi bi-calendar-week"></i> Choisir une semaine</div>
        <div class="card-body">
          <select class="form-select" v-model="semaineSelectionnee" @change="onSemaineChange">
            <option v-for="s in semainesDisponibles" :key="s.dateDebut" :value="s.dateDebut">{{ s.label }}</option>
          </select>
        </div>
      </div>

      <div v-if="semaineEnCours" class="card mb-4" ref="formulaireRecolte">
        <div class="card-header d-flex justify-content-between align-items-center">
          <span><i class="bi bi-pencil-square"></i> Saisie — semaine du {{ formatDate(semaineEnCours.dateDebut) }} <HelpLink topic="recolte.saisie" /></span>
          <span class="badge" :class="joursRemplis === lignesParJour.length ? 'bg-success' : 'bg-secondary'">
            {{ joursRemplis }}/{{ lignesParJour.length }} jours
          </span>
        </div>
        <div class="card-body p-0">
          <div v-for="jour in lignesParJour" :key="jour.date" class="day-block">
            <button type="button"
                    class="day-header btn w-100 text-start d-flex align-items-center gap-2 py-2 px-3"
                    :class="{ 'bg-light': estJourOuvert(jour.date) }"
                    @click="toggleJour(jour.date)">
              <i class="bi" :class="estJourOuvert(jour.date) ? 'bi-chevron-down' : 'bi-chevron-right'"></i>
              <i class="bi" :class="jourStatut(jour) === 'rempli' ? 'bi-check-circle-fill text-success' : 'bi-circle text-muted'"></i>
              <span class="flex-grow-1 fw-medium">{{ formatDateJour(jour.date) }}</span>
              <span class="text-muted small d-none d-md-inline">
                <template v-if="jour.lignes.length > 0">{{ jour.lignes.length }} ligne(s) · {{ totalRegimesJour(jour) }} régimes</template>
                <template v-else>(vide)</template>
              </span>
            </button>
            <div v-show="estJourOuvert(jour.date)" class="day-body p-3 bg-white">
              <div v-if="jour.lignes.length === 0" class="text-muted small fst-italic mb-2">Aucune ligne pour ce jour.</div>
              <div v-for="ligne in jour.lignes" :key="ligne._uid" class="ligne-item border rounded p-2 mb-2">
                <div class="row g-2 align-items-end">
                  <div class="col-md-4">
                    <label class="form-label small text-muted mb-1">Parcelle</label>
                    <select class="form-select form-select-sm" v-model="ligne.parcelle">
                      <option value="" disabled hidden>-- Sélectionner --</option>
                      <option v-for="p in parcelles" :key="p.nom" :value="p.nom">{{ p.nom }}</option>
                    </select>
                  </div>
                  <div class="col-6 col-md-2">
                    <label class="form-label small text-muted mb-1">Nb travailleurs</label>
                    <input type="number" class="form-control form-control-sm" v-model.number="ligne.nbTravailleurs" min="0">
                  </div>
                  <div class="col-6 col-md-2">
                    <label class="form-label small text-muted mb-1">Palmiers récoltés</label>
                    <input type="number" class="form-control form-control-sm" v-model.number="ligne.nbPalmiersRecoltes" min="0">
                  </div>
                  <div class="col-6 col-md-2">
                    <label class="form-label small text-muted mb-1">Palmiers entretenus</label>
                    <input type="number" class="form-control form-control-sm" v-model.number="ligne.nbPalmiersEntretenus" min="0">
                  </div>
                  <div class="col-6 col-md-2">
                    <label class="form-label small text-muted mb-1">Nb régimes</label>
                    <div class="d-flex gap-1">
                      <input type="number" class="form-control form-control-sm" v-model.number="ligne.nbRegimes" min="0">
                      <button type="button" class="btn btn-sm btn-outline-danger" @click="supprimerLigne(ligne)" title="Supprimer">
                        <i class="bi bi-x-lg"></i>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
              <button type="button" class="btn btn-sm btn-outline-primary" @click="ajouterLignePourJour(jour.date)">
                <i class="bi bi-plus-lg"></i> Ajouter une ligne
              </button>
            </div>
          </div>
        </div>
      </div>

      <div v-if="semaineEnCours" class="card mb-4">
        <div class="card-header"><i class="bi bi-clipboard-data"></i> Récapitulatif de la semaine</div>
        <div class="card-body">
          <div class="row g-3">
            <div class="col-md-4">
              <label class="form-label">Poids total des régimes (kg) <span class="text-danger">*</span></label>
              <input type="number" step="0.1" class="form-control" v-model.number="semaineEnCours.poidsRegimesTotal" min="0" required>
              <div class="form-text">Obligatoire pour enregistrer la semaine.</div>
            </div>
            <div class="col-md-8">
              <label class="form-label">Totaux calculés</label>
              <div class="d-flex flex-wrap gap-4">
                <div class="stat-mini"><div class="stat-value">{{ nbRegimesTotalCalc }}</div><div class="stat-label">régimes</div></div>
                <div class="stat-mini"><div class="stat-value">{{ nbPalmiersRecoltesCalc }}</div><div class="stat-label">palmiers récoltés</div></div>
                <div class="stat-mini"><div class="stat-value">{{ nbPalmiersEntretenusCalc }}</div><div class="stat-label">palmiers entretenus</div></div>
                <div class="stat-mini"><div class="stat-value">{{ nbTravailleursCalc }}</div><div class="stat-label">hj</div></div>
                <div v-if="poidsMoyenRegimeCalc !== null" class="stat-mini">
                  <div class="stat-value">{{ poidsMoyenRegimeCalc.toFixed(1) }}</div>
                  <div class="stat-label">kg / régime</div>
                </div>
              </div>
            </div>
          </div>
          <hr>
          <div class="d-flex justify-content-end">
            <button type="button" class="btn btn-success btn-lg" @click="enregistrerSemaine">
              <i class="bi bi-check-circle"></i> Enregistrer la semaine
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- ══════════ ONGLET HISTORIQUE ══════════ -->
    <div v-show="ongletActif === 'historique'">
      <div class="card">
        <div class="card-header d-flex justify-content-between align-items-center">
          <span><i class="bi bi-list"></i> Historique des semaines de récolte <HelpLink topic="recolte.historique" /></span>
          <div>
            <label class="me-2">Année :</label>
            <select class="form-select w-auto d-inline-block" v-model="anneeHistorique" @change="mettreAJourHistorique">
              <option v-for="a in anneesDisponiblesHistorique" :key="a" :value="a">{{ a }}</option>
            </select>
          </div>
        </div>
        <div class="card-body">
          <div class="table-responsive">
            <table class="table table-hover align-middle">
              <thead>
                <tr>
                  <th @click="tri('dateDebut')" style="cursor: pointer;">Semaine</th>
                  <th class="text-center" @click="tri('poidsRegimesTotal')" style="cursor: pointer;">Poids total (kg)</th>
                  <th class="text-center" @click="tri('surfaceRecoltee')" style="cursor: pointer;">Surf. récoltée (ha)</th>
                  <th class="text-center" @click="tri('surfaceEntretenue')" style="cursor: pointer;">Surf. entretenue (ha)</th>
                  <th class="text-center" @click="tri('nbRegimesTotal')" style="cursor: pointer;">Nb régimes</th>
                  <th class="text-center" @click="tri('poidsMoyenRegime')" style="cursor: pointer;">Poids moyen (kg)</th>
                  <th class="text-center" @click="tri('productiviteHJ')" style="cursor: pointer;">Productivité (hj/t)</th>
                  <th class="text-center" @click="tri('productiviteRegimeHJ')" style="cursor: pointer;">Productivité (rég/hj)</th>
                  <th class="text-center" @click="tri('tauxFruit')" style="cursor: pointer;">Taux fruit/régime (%)</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="semaine in semainesTriees" :key="semaine.id">
                  <td>{{ formatDate(semaine.dateDebut) }}</td>
                  <td class="text-center">{{ formatPoids(semaine.poidsRegimesTotal) }}</td>
                  <td class="text-center">{{ surfaceRecoltee(semaine).toFixed(1) }}</td>
                  <td class="text-center">{{ surfaceEntretenue(semaine).toFixed(1) }}</td>
                  <td class="text-center">{{ semaine.nbRegimesTotal || 0 }}</td>
                  <td class="text-center">{{ semaine.poidsMoyenRegime ? semaine.poidsMoyenRegime.toFixed(1) : '-' }}</td>
                  <td class="text-center">{{ productiviteHJ(semaine) }}</td>
                  <td class="text-center">{{ productiviteRegimeHJ(semaine) }}</td>
                  <td class="text-center">{{ tauxFruit(semaine) }}</td>
                  <td>
                    <button class="btn btn-sm btn-outline-primary me-1" @click="modifierSemaine(semaine)">
                      <i class="bi bi-pencil"></i>
                    </button>
                    <button class="btn btn-sm btn-outline-danger" @click="supprimerSemaine(semaine.id)">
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

    <!-- ══════════ ONGLET PARCELLES ══════════ -->
    <div v-show="ongletActif === 'parcelles'">
      <div class="card">
        <div class="card-header d-flex justify-content-between align-items-center">
          <span><i class="bi bi-geo-alt"></i> Suivi des parcelles <HelpLink topic="recolte.parcelles" /></span>
          <div>
            <label class="me-2">Année :</label>
            <select class="form-select w-auto d-inline-block" v-model="anneeSuivi" @change="calculerSuiviParcelles">
              <option v-for="a in anneesDisponibles" :key="a" :value="a">{{ a }}</option>
            </select>
          </div>
        </div>
        <div class="card-body">
          <div class="table-responsive">
            <table class="table table-bordered">
              <thead>
                <tr>
                  <th>Parcelle</th>
                  <th class="text-end">Surface (ha)</th>
                  <th class="text-end">Récolte totale (t)</th>
                  <th class="text-center">Nb passages</th>
                  <th class="text-end">Rendement (t/ha)</th>
                  <th class="text-end">Surface entretenue (ha/an)</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="p in suiviParcelles" :key="p.nom">
                  <td class="fw-medium">{{ p.nom }}</td>
                  <td class="text-end">{{ p.surface_ha }}</td>
                  <td class="text-end">{{ p.totalTonnes }}</td>
                  <td class="text-center">{{ p.nbPassages }}</td>
                  <td class="text-end">{{ p.rendement }}</td>
                  <td class="text-end">{{ p.surfaceEntretenue }}</td>
                </tr>
                <tr v-if="suiviParcelles.length === 0">
                  <td colspan="6" class="text-center">Aucune donnée pour cette année</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>

    <!-- ══════════ ONGLET RÉCAP MENSUEL ══════════ -->
    <div v-show="ongletActif === 'mensuel'">
      <div class="card">
        <div class="card-header d-flex justify-content-between align-items-center">
          <span><i class="bi bi-calendar-month"></i> Récapitulatif mensuel <HelpLink topic="recolte.recap-mensuel" /></span>
          <div>
            <label class="me-2">Année :</label>
            <select class="form-select w-auto d-inline-block" v-model="anneeRecap" @change="calculerRecapMensuel">
              <option v-for="a in anneesDisponibles" :key="a" :value="a">{{ a }}</option>
            </select>
          </div>
        </div>
        <div class="card-body">

          <div class="table-responsive">
            <table class="table table-bordered table-hover align-middle mb-0">
              <thead class="table-light">
                <tr>
                  <th style="width: 36px;"></th>
                  <th>Mois</th>
                  <th class="text-end">Régimes (kg)</th>
                  <th class="text-end">Fruits transformés (kg)</th>
                  <th class="text-end">Taux fruit (%)</th>
                  <th class="text-end">Surface récoltée (ha)</th>
                  <th class="text-center">Nb régimes</th>
                  <th class="text-end">Huile attribuée (L)</th>
                  <th class="text-end">Taux global (%)</th>
                </tr>
              </thead>
              <tbody>
                <template v-for="r in recapMensuel" :key="r.mois">
                  <tr @click="toggleMois(r.mois)" style="cursor: pointer;">
                    <td class="text-center">
                      <i class="bi" :class="estMoisOuvert(r.mois) ? 'bi-chevron-down' : 'bi-chevron-right'"></i>
                    </td>
                    <td class="fw-medium">{{ r.moisLabel }}</td>
                    <td class="text-end">{{ r.poidsRegimes.toLocaleString('fr-FR') }}</td>
                    <td class="text-end">{{ r.fruitsKg.toLocaleString('fr-FR') }}</td>
                    <td class="text-end">{{ r.tauxFruit !== null ? r.tauxFruit.toFixed(1) + '%' : '-' }}</td>
                    <td class="text-end">{{ r.surfaceRecoltee.toFixed(1) }}</td>
                    <td class="text-center">{{ r.nbRegimes }}</td>
                    <td class="text-end">{{ r.huileAttribueeL.toFixed(1) }}</td>
                    <td class="text-end">{{ r.tauxGlobal !== null ? r.tauxGlobal.toFixed(2) + '%' : '-' }}</td>
                  </tr>
                  <tr v-if="estMoisOuvert(r.mois)" class="table-active">
                    <td></td>
                    <td colspan="8" class="p-2">
                      <table class="table table-sm mb-0">
                        <thead>
                          <tr class="small text-muted">
                            <th>Semaine (lundi)</th>
                            <th class="text-end">Régimes (kg)</th>
                            <th class="text-end">Fruits (kg)</th>
                            <th class="text-end">Taux fruit</th>
                            <th class="text-end">Huile attrib. (L)</th>
                            <th class="text-end">Taux global</th>
                          </tr>
                        </thead>
                        <tbody>
                          <tr v-for="w in r.semaines" :key="w.id">
                            <td>{{ formatDate(w.dateDebut) }}</td>
                            <td class="text-end">{{ w.poidsRegimes.toLocaleString('fr-FR') }}</td>
                            <td class="text-end">{{ w.fruitsKg.toLocaleString('fr-FR') }}</td>
                            <td class="text-end">{{ w.tauxFruit !== null ? w.tauxFruit.toFixed(1) + '%' : '-' }}</td>
                            <td class="text-end">{{ w.huileAttribueeL.toFixed(1) }}</td>
                            <td class="text-end">{{ w.tauxGlobal !== null ? w.tauxGlobal.toFixed(2) + '%' : '-' }}</td>
                          </tr>
                          <tr v-if="r.semaines.length === 0">
                            <td colspan="6" class="text-center text-muted small">Aucune semaine de récolte dans ce mois</td>
                          </tr>
                        </tbody>
                      </table>
                    </td>
                  </tr>
                </template>
                <tr class="table-light fw-bold">
                  <td></td>
                  <td>Total annuel</td>
                  <td class="text-end">{{ totalRecap.poidsRegimes.toLocaleString('fr-FR') }}</td>
                  <td class="text-end">{{ totalRecap.fruitsKg.toLocaleString('fr-FR') }}</td>
                  <td class="text-end">{{ totalRecap.tauxFruit !== null ? totalRecap.tauxFruit.toFixed(1) + '%' : '-' }}</td>
                  <td class="text-end">{{ totalRecap.surfaceRecoltee.toFixed(1) }}</td>
                  <td class="text-center">{{ totalRecap.nbRegimes }}</td>
                  <td class="text-end">{{ totalRecap.huileAttribueeL.toFixed(1) }}</td>
                  <td class="text-end">{{ totalRecap.tauxGlobal !== null ? totalRecap.tauxGlobal.toFixed(2) + '%' : '-' }}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { db } from '../db';
import apiService from '../services/api';
import HelpLink from './HelpLink.vue';

export default {
  name: 'Recolte',
  components: { HelpLink },
  data() {
    return {
      ongletActif: ['saisie', 'historique', 'parcelles', 'mensuel'].includes(this.$route?.query?.tab) ? this.$route.query.tab : 'saisie',
      semaines: [],
      semainesDisponibles: [],
      semaineSelectionnee: '',
      semaineEnCours: null,
      saisieLignes: [],
      joursSemaine: [],
      parcelles: [],
      consommations: [],
      saisieLignesAll: [],
      moyenneGlissante: 0.6,
      triColonne: 'dateDebut',
      triOrdre: 'desc',
      tauxMap: {},
      definitiveMap: {},
      suiviParcelles: [],
      anneeSuivi: new Date().getFullYear(),
      anneeHistorique: new Date().getFullYear(),
      anneeRecap: new Date().getFullYear(),
      joursOuverts: {},
      recapMensuel: [],
      moisOuverts: {},
    };
  },
  computed: {
    semainesTriees() {
      let r = [...this.semaines].filter(s => new Date(s.dateDebut).getFullYear() === this.anneeHistorique);
      const c = this.triColonne, o = this.triOrdre;
      const cmp = (vA, vB) => o === 'asc' ? vA - vB : vB - vA;
      if (c === 'surfaceRecoltee') r.sort((a, b) => cmp(this.surfaceRecoltee(a), this.surfaceRecoltee(b)));
      else if (c === 'surfaceEntretenue') r.sort((a, b) => cmp(this.surfaceEntretenue(a), this.surfaceEntretenue(b)));
      else if (c === 'productiviteHJ') r.sort((a, b) => cmp(parseFloat(this.productiviteHJ(a)) || 0, parseFloat(this.productiviteHJ(b)) || 0));
      else if (c === 'productiviteRegimeHJ') r.sort((a, b) => cmp(parseFloat(this.productiviteRegimeHJ(a)) || 0, parseFloat(this.productiviteRegimeHJ(b)) || 0));
      else if (c === 'tauxFruit') r.sort((a, b) => cmp(parseFloat(this.tauxFruit(a)) || 0, parseFloat(this.tauxFruit(b)) || 0));
      else if (c === 'dateDebut') r.sort((a, b) => o === 'asc' ? new Date(a.dateDebut) - new Date(b.dateDebut) : new Date(b.dateDebut) - new Date(a.dateDebut));
      else r.sort((a, b) => cmp(a[c] || 0, b[c] || 0));
      return r;
    },
    anneesDisponibles() {
      const a = new Set();
      this.semaines.forEach(s => a.add(new Date(s.dateDebut).getFullYear()));
      const c = new Date().getFullYear();
      if (!a.has(c)) a.add(c);
      return Array.from(a).sort();
    },
    anneesDisponiblesHistorique() { return this.anneesDisponibles; },
    lignesParJour() {
      const m = {};
      for (const j of this.joursSemaine) m[j.date] = { date: j.date, lignes: [] };
      for (const l of this.saisieLignes) {
        if (!m[l.date]) m[l.date] = { date: l.date, lignes: [] };
        m[l.date].lignes.push(l);
      }
      return Object.values(m).sort((a, b) => new Date(a.date) - new Date(b.date));
    },
    joursRemplis() { return this.lignesParJour.filter(j => this.jourStatut(j) === 'rempli').length; },
    nbRegimesTotalCalc() { return this.saisieLignes.reduce((s, l) => s + (l.nbRegimes || 0), 0); },
    nbPalmiersRecoltesCalc() { return this.saisieLignes.reduce((s, l) => s + (l.nbPalmiersRecoltes || 0), 0); },
    nbPalmiersEntretenusCalc() { return this.saisieLignes.reduce((s, l) => s + (l.nbPalmiersEntretenus || 0), 0); },
    nbTravailleursCalc() { return this.saisieLignes.reduce((s, l) => s + (l.nbTravailleurs || 0), 0); },
    poidsMoyenRegimeCalc() {
      if (!this.semaineEnCours) return null;
      const p = this.semaineEnCours.poidsRegimesTotal || 0, n = this.nbRegimesTotalCalc;
      return (!n || !p) ? null : p / n;
    },
    totalRecap() {
      const t = { poidsRegimes: 0, surfaceRecoltee: 0, surfaceEntretenue: 0, nbRegimes: 0, huileAttribueeL: 0, totalHJ: 0, fruitsKg: 0 };
      for (const r of this.recapMensuel) {
        t.poidsRegimes += r.poidsRegimes;
        t.surfaceRecoltee += r.surfaceRecoltee;
        t.surfaceEntretenue += r.surfaceEntretenue;
        t.nbRegimes += r.nbRegimes;
        t.huileAttribueeL += r.huileAttribueeL;
        t.totalHJ += r.totalHJ;
        t.fruitsKg += r.fruitsKg;
      }
      t.productivite = t.poidsRegimes > 0 ? t.totalHJ / (t.poidsRegimes / 1000) : null;
      t.tauxFruit = t.poidsRegimes > 0 ? (t.fruitsKg / t.poidsRegimes) * 100 : null;
      t.tauxGlobal = t.poidsRegimes > 0 ? ((t.huileAttribueeL * 0.9) / t.poidsRegimes) * 100 : null;
      return t;
    },
  },
  async mounted() {
    await this.chargerParcelles();
    await this.chargerSemaines();
    await this.chargerConsommations();
    await this.chargerSaisieLignesAll();
    await this.calculerMoyenneGlissante();
    await this.mettreAJourTauxMap();
    this.genererSemainesDisponibles();
    this.selectionnerSemaineCourante();
    this.calculerSuiviParcelles();
    if (this.anneesDisponibles.length) {
      const c = new Date().getFullYear();
      this.anneeSuivi = this.anneesDisponibles.includes(c) ? c : this.anneesDisponibles[this.anneesDisponibles.length - 1];
      this.anneeHistorique = this.anneeSuivi;
      this.anneeRecap = this.anneeSuivi;
    }
    // ✅ Si l'URL demandait l'onglet mensuel, on calcule le récap
    if (this.ongletActif === 'mensuel') this.calculerRecapMensuel();
  },
  watch: {
    ongletActif(val) {
      // ✅ Reflète l'onglet dans l'URL (replace → pas d'entrée d'historique)
      if (this.$route.query.tab !== val) {
        this.$router.replace({ query: { ...this.$route.query, tab: val } });
      }
    },
    async semaineSelectionnee(nv) { if (nv) await this.chargerOuCreerSemaine(nv); },
  },
  methods: {
    toggleJour(d) { this.joursOuverts = { ...this.joursOuverts, [d]: !this.joursOuverts[d] }; },
    estJourOuvert(d) { return !!this.joursOuverts[d]; },
    jourStatut(j) {
      const r = j.lignes.some(l => l.parcelle || l.nbTravailleurs || l.nbPalmiersRecoltes || l.nbPalmiersEntretenus || l.nbRegimes);
      return r ? 'rempli' : 'vide';
    },
    totalRegimesJour(j) { return j.lignes.reduce((s, l) => s + (l.nbRegimes || 0), 0); },
    async chargerParcelles() {
      const reg = await db.reglages.where('cle').equals('parcelles').first();
      if (reg && Array.isArray(reg.valeur) && reg.valeur.length > 0) {
        if (typeof reg.valeur[0] === 'string') this.parcelles = reg.valeur.map(nom => ({ nom, surface_m2: 0, gps: '', annee_plantation: null, notes: '' }));
        else this.parcelles = reg.valeur;
      } else this.parcelles = [{ nom: 'Parcelle A', surface_m2: 0, gps: '', annee_plantation: null, notes: '' }];
    },
    async chargerSemaines() {
      this.semaines = await db.semaines_recolte.toArray() || [];
      this.semaines.sort((a, b) => new Date(b.dateDebut) - new Date(a.dateDebut));
    },
    async chargerConsommations() { this.consommations = await db.production_consommation.toArray() || []; },
    async chargerSaisieLignesAll() { this.saisieLignesAll = await db.recolte_journaliere.toArray() || []; },
    async existeProductionApres(dS) {
      const l = new Date(dS); l.setDate(l.getDate() + 14);
      const p = await db.semaines_production.where('dateDebut').aboveOrEqual(l.toISOString().slice(0, 10)).first();
      return !!p;
    },
    async estDefinitive(s) { return await this.existeProductionApres(s.dateDebut); },
    async calculerTaux(s) {
      const tF = this.consommations.filter(c => c.semaineRecolteId === s.id).reduce((a, c) => a + (c.fruitsTransformesKg || 0), 0);
      if (!s.poidsRegimesTotal) return 0;
      const tR = tF / s.poidsRegimesTotal;
      if (await this.estDefinitive(s)) return tR * 100;
      return tF === 0 ? this.moyenneGlissante * 100 : tR * 100;
    },
    async mettreAJourTauxMap() {
      const nT = {}, nD = {};
      for (const s of this.semaines) { nD[s.id] = await this.estDefinitive(s); nT[s.id] = (await this.calculerTaux(s)).toFixed(1); }
      this.tauxMap = nT; this.definitiveMap = nD;
    },
    async calculerMoyenneGlissante() {
      const d = [];
      for (const sr of this.semaines) {
        if (await this.estDefinitive(sr) && sr.poidsRegimesTotal > 0) {
          const tF = this.consommations.filter(c => c.semaineRecolteId === sr.id).reduce((a, c) => a + (c.fruitsTransformesKg || 0), 0);
          d.push({ dateDebut: sr.dateDebut, taux: tF / sr.poidsRegimesTotal });
        }
      }
      d.sort((a, b) => new Date(b.dateDebut) - new Date(a.dateDebut));
      const r = d.slice(0, 4);
      this.moyenneGlissante = r.length === 0 ? 0.6 : r.reduce((a, x) => a + x.taux, 0) / r.length;
    },
    genererSemainesDisponibles() {
      const auj = new Date(); const diff = auj.getDay() === 0 ? 6 : auj.getDay() - 1;
      const lc = new Date(auj); lc.setDate(auj.getDate() - diff);
      const arr = [];
      for (let i = -10; i <= 0; i++) {
        const l = new Date(lc); l.setDate(lc.getDate() + i * 7);
        const d = l.toISOString().slice(0, 10);
        arr.push({ dateDebut: d, label: this.formatDate(d) });
      }
      this.semainesDisponibles = arr;
    },
    selectionnerSemaineCourante() {
      const auj = new Date(); const diff = auj.getDay() === 0 ? 6 : auj.getDay() - 1;
      const lc = new Date(auj); lc.setDate(auj.getDate() - diff);
      const dc = lc.toISOString().slice(0, 10);
      if (this.semainesDisponibles.some(s => s.dateDebut === dc)) this.semaineSelectionnee = dc;
      else if (this.semainesDisponibles.length > 0) {
        const idx = this.semainesDisponibles.findIndex(s => s.dateDebut >= dc);
        this.semaineSelectionnee = idx >= 0 ? this.semainesDisponibles[idx].dateDebut : this.semainesDisponibles[0].dateDebut;
      }
    },
    async chargerOuCreerSemaine(dD) {
      const sE = await db.semaines_recolte.where('dateDebut').equals(dD).first();
      const dF = this.getDateFinFromDateDebut(dD);
      const l = new Date(dD);
      this.joursSemaine = [];
      for (let i = 0; i < 7; i++) { const d = new Date(l); d.setDate(l.getDate() + i); this.joursSemaine.push({ date: d.toISOString().slice(0, 10) }); }
      if (sE) {
        this.semaineEnCours = { ...sE };
        const lignes = await db.recolte_journaliere.where('semaineId').equals(sE.id).toArray();
        this.saisieLignes = lignes.map(x => ({ ...x, _uid: x.id || crypto.randomUUID() }));
      } else {
        this.semaineEnCours = { id: null, dateDebut: dD, dateFin: dF, poidsRegimesTotal: 0, nbRegimesTotal: 0, nbPalmiersEntretenusTotal: 0, nbPalmiersVisitesTotal: 0, poidsMoyenRegime: 0, poidsRegimeParPalmier: 0 };
        this.saisieLignes = [];
      }
      this.joursOuverts = {};
      const auj = new Date().toISOString().slice(0, 10);
      if (this.joursSemaine.some(j => j.date === auj)) this.joursOuverts[auj] = true;
      else if (this.joursSemaine.length) this.joursOuverts[this.joursSemaine[0].date] = true;
    },
    getDateFinFromDateDebut(d) { const l = new Date(d); const dm = new Date(l); dm.setDate(l.getDate() + 6); return dm.toISOString().slice(0, 10); },
    onSemaineChange() {},
    ajouterLignePourJour(d) {
      this.saisieLignes.push({ _uid: crypto.randomUUID(), date: d, parcelle: '', nbTravailleurs: 0, nbPalmiersRecoltes: 0, nbPalmiersEntretenus: 0, nbRegimes: 0 });
      this.joursOuverts = { ...this.joursOuverts, [d]: true };
    },
    supprimerLigne(l) { const i = this.saisieLignes.indexOf(l); if (i >= 0) this.saisieLignes.splice(i, 1); },
    async enregistrerSemaine() {
      if (!this.semaineEnCours.poidsRegimesTotal || this.semaineEnCours.poidsRegimesTotal <= 0) {
        alert('Le poids total des régimes est obligatoire.'); return;
      }
      let nR = 0, nPE = 0, nPV = 0;
      for (const l of this.saisieLignes) { nR += l.nbRegimes || 0; nPE += l.nbPalmiersEntretenus || 0; nPV += l.nbPalmiersRecoltes || 0; }
      const sD = {
        id: this.semaineEnCours.id || undefined,
        dateDebut: this.semaineEnCours.dateDebut, dateFin: this.semaineEnCours.dateFin,
        poidsRegimesTotal: this.semaineEnCours.poidsRegimesTotal, nbRegimesTotal: nR,
        nbPalmiersEntretenusTotal: nPE, nbPalmiersVisitesTotal: nPV,
        poidsMoyenRegime: nR > 0 ? this.semaineEnCours.poidsRegimesTotal / nR : 0,
        poidsRegimeParPalmier: nPV > 0 ? this.semaineEnCours.poidsRegimesTotal / nPV : 0,
      };
      try {
        let sId;
        if (sD.id) {
          // F3 : si le poids change en modification → avertir
          const ancienne = await db.semaines_recolte.get(sD.id);
          const ancienPoids = ancienne?.poidsRegimesTotal || 0;
          if (ancienPoids !== sD.poidsRegimesTotal) {
            const ok = confirm(
              `⚠️ Le poids total des régimes change (${ancienPoids.toLocaleString('fr-FR')} → ${sD.poidsRegimesTotal.toLocaleString('fr-FR')} kg).\n\n` +
              "Tous les taux de récolte (taux fruit, taux global) et les attributions d'huile " +
              "calculés à partir de cette semaine seront recalculés.\n\n" +
              "Continuer ?"
            );
            if (!ok) return;
          }
          await apiService.modifier('semaines_recolte', sD.id, sD);
          sId = sD.id;
          await db.recolte_journaliere.where('semaineId').equals(sId).delete();
        } else sId = await apiService.ajouter('semaines_recolte', sD, { audit: true });
        for (const l of this.saisieLignes) {
          if (l.parcelle || l.nbTravailleurs || l.nbPalmiersRecoltes || l.nbPalmiersEntretenus || l.nbRegimes) {
            await apiService.ajouter('recolte_journaliere', {
              semaineId: sId, date: l.date, parcelle: l.parcelle || '',
              nbTravailleurs: l.nbTravailleurs || 0, nbPalmiersRecoltes: l.nbPalmiersRecoltes || 0,
              nbPalmiersEntretenus: l.nbPalmiersEntretenus || 0, nbRegimes: l.nbRegimes || 0,
            }, { audit: true });
          }
        }
        await this.chargerSemaines();
        await this.chargerConsommations();
        await this.chargerSaisieLignesAll();
        await this.calculerMoyenneGlissante();
        await this.mettreAJourTauxMap();
        this.calculerSuiviParcelles();
        if (this.ongletActif === 'mensuel') this.calculerRecapMensuel();
        alert('Semaine enregistrée');
      } catch (e) { console.error(e); alert('Erreur lors de l\'enregistrement'); }
    },
    async supprimerSemaine(id) {
      try {
        // ── F1 : bloquer si la semaine est utilisée par la production ──
        const consosLiees = await db.production_consommation
          .filter(c => c.semaineRecolteId === id)
          .toArray();
        if (consosLiees.length > 0) {
          const nbSemainesProd = new Set(consosLiees.map(c => c.semaineProdId)).size;
          alert(
            "🚫 Suppression impossible.\n\n" +
            `Cette semaine de récolte est utilisée par ${nbSemainesProd} semaine(s) de production ` +
            `(${consosLiees.length} ligne(s) de consommation liée(s)).\n\n` +
            "Pour la supprimer, il faut d'abord détacher ces productions " +
            "(modifier les semaines de production concernées ou les supprimer)."
          );
          return;
        }

        // ── F2 : informer si la semaine est définitive (sans bloquer) ──
        const semaine = await db.semaines_recolte.get(id);
        if (semaine && await this.estDefinitive(semaine)) {
          const ok = confirm(
            "⚠️ Cette semaine est « définitive » (plus de 14 jours + production en aval).\n\n" +
            "Sa suppression va fausser les taux globaux historiques et la moyenne glissante.\n\n" +
            "Supprimer quand même ?"
          );
          if (!ok) return;
        } else {
          if (!confirm('Supprimer cette semaine de récolte ?')) return;
        }

        // ── Suppression (inchangée) ──
        await db.recolte_journaliere.where('semaineId').equals(id).delete();
        await apiService.supprimer('semaines_recolte', id, { audit: true });
        await this.chargerSemaines();
        await this.chargerConsommations();
        await this.chargerSaisieLignesAll();
        await this.calculerMoyenneGlissante();
        await this.mettreAJourTauxMap();
        this.calculerSuiviParcelles();
      } catch (e) { console.error(e); alert('Erreur lors de la suppression'); }
    },
    modifierSemaine(s) {
      this.ongletActif = 'saisie';
      // Ajouter la semaine au sélecteur si absente (historique ancien)
      if (!this.semainesDisponibles.some(w => w.dateDebut === s.dateDebut)) {
        this.semainesDisponibles = [
          ...this.semainesDisponibles,
          { dateDebut: s.dateDebut, label: this.formatDate(s.dateDebut) },
        ].sort((a, b) => new Date(a.dateDebut) - new Date(b.dateDebut));
      }
      this.semaineSelectionnee = s.dateDebut;
      // Scroll robuste (attend que le formulaire soit monté)
      const tryScroll = (attempts = 30) => {
        this.$nextTick(() => {
          const el = this.$refs.formulaireRecolte;
          if (el) {
            el.scrollIntoView({ behavior: 'smooth', block: 'start' });
          } else if (attempts > 0) {
            setTimeout(() => tryScroll(attempts - 1), 50);
          }
        });
      };
      tryScroll();
    },
    formatPoids(kg) { return Math.round(kg).toLocaleString('fr-FR'); },
    surfaceRecoltee(s) {
      const l = this.saisieLignesAll.filter(x => x.semaineId === s.id);
      return l.reduce((a, x) => a + (x.nbPalmiersRecoltes || 0), 0) / 143;
    },
    surfaceEntretenue(s) {
      const l = this.saisieLignesAll.filter(x => x.semaineId === s.id);
      return l.reduce((a, x) => a + (x.nbPalmiersEntretenus || 0), 0) / 143;
    },
    productiviteHJ(s) {
      const l = this.saisieLignesAll.filter(x => x.semaineId === s.id);
      const h = l.reduce((a, x) => a + (x.nbTravailleurs || 0), 0);
      const t = (s.poidsRegimesTotal || 0) / 1000;
      return t === 0 ? '-' : (h / t).toFixed(1);
    },
    productiviteRegimeHJ(s) {
      const l = this.saisieLignesAll.filter(x => x.semaineId === s.id);
      const h = l.reduce((a, x) => a + (x.nbTravailleurs || 0), 0);
      return (!h || !s.nbRegimesTotal) ? '-' : (s.nbRegimesTotal / h).toFixed(1);
    },
    tauxFruit(s) {
      const f = this.consommations.filter(c => c.semaineRecolteId === s.id).reduce((a, c) => a + (c.fruitsTransformesKg || 0), 0);
      return (!f || !s.poidsRegimesTotal) ? '-' : ((f / s.poidsRegimesTotal) * 100).toFixed(1);
    },
    calculerSuiviParcelles() {
      const map = {};
      for (const p of this.parcelles) map[p.nom] = { nom: p.nom, surface_ha: p.surface_m2 ? (p.surface_m2 / 10000).toFixed(2) : 0, totalKg: 0, nbPassages: 0, surfaceEntretenueHa: 0 };
      const sA = this.semaines.filter(s => new Date(s.dateDebut).getFullYear() === this.anneeSuivi);
      for (const sem of sA) {
        const lS = this.saisieLignesAll.filter(l => l.semaineId === sem.id);
        const pS = {};
        for (const l of lS) {
          if (!pS[l.parcelle]) pS[l.parcelle] = { r: 0, e: 0, reg: 0 };
          pS[l.parcelle].r += l.nbPalmiersRecoltes || 0;
          pS[l.parcelle].e += l.nbPalmiersEntretenus || 0;
          pS[l.parcelle].reg += l.nbRegimes || 0;
        }
        for (const [nom, d] of Object.entries(pS)) {
          if (map[nom]) {
            if (d.r > 0) map[nom].nbPassages++;
            const tot = Object.values(pS).reduce((s, x) => s + x.reg, 0);
            if (tot > 0) map[nom].totalKg += sem.poidsRegimesTotal * (d.reg / tot);
            map[nom].surfaceEntretenueHa += d.e / 143;
          }
        }
      }
      this.suiviParcelles = Object.values(map).map(p => ({
        ...p,
        totalTonnes: (p.totalKg / 1000).toFixed(1),
        rendement: p.surface_ha > 0 ? ((p.totalKg / 1000) / p.surface_ha).toFixed(2) : '-',
        surfaceEntretenue: p.surfaceEntretenueHa.toFixed(1),
      }));
    },
    tri(c) { if (this.triColonne === c) this.triOrdre = this.triOrdre === 'asc' ? 'desc' : 'asc'; else { this.triColonne = c; this.triOrdre = 'desc'; } },
    formatDate(d) { if (!d) return ''; return new Date(d).toLocaleDateString('fr-FR', { year: 'numeric', month: 'long', day: 'numeric' }); },
    formatDateJour(d) { if (!d) return ''; return new Date(d).toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric', month: 'short' }); },
    mettreAJourHistorique() {},
    toggleMois(mois) { this.moisOuverts = { ...this.moisOuverts, [mois]: !this.moisOuverts[mois] }; },
    estMoisOuvert(mois) { return !!this.moisOuverts[mois]; },

    // ══════════ RÉCAP MENSUEL ══════════
    async calculerRecapMensuel() {
      const annee = this.anneeRecap;
      const lots = await db.production_lot.toArray();
      const consos = this.consommations;
      const recoltes = this.semaines;
      const recJ = this.saisieLignesAll;

      const cByP = {}, lByP = {}, cByR = {};
      for (const c of consos) {
        (cByP[c.semaineProdId] = cByP[c.semaineProdId] || []).push(c);
        if (c.semaineRecolteId) (cByR[c.semaineRecolteId] = cByR[c.semaineRecolteId] || []).push(c);
      }
      for (const l of lots) (lByP[l.semaineProdId] = lByP[l.semaineProdId] || []).push(l);

      const moisNoms = ['Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin', 'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'];
      const recap = [];

      const pad2 = (n) => String(n).padStart(2, '0');
      for (let m = 1; m <= 12; m++) {
        // Bornes du mois en date locale (YYYY-MM-DD) — évite le décalage UTC de toISOString()
        const dS = `${annee}-${pad2(m)}-01`;
        const dernierJour = new Date(annee, m, 0).getDate();
        const fS = `${annee}-${pad2(m)}-${pad2(dernierJour)}`;

        // Régimes : semaines de récolte dont le lundi (dateDebut) est dans le mois
        // Triées par ordre chronologique croissant
        const recM = recoltes
          .filter(r => r.dateDebut >= dS && r.dateDebut <= fS)
          .sort((a, b) => new Date(a.dateDebut) - new Date(b.dateDebut));
        const poidsRegimes = recM.reduce((s, r) => s + (r.poidsRegimesTotal || 0), 0);
        const nbRegimes = recM.reduce((s, r) => s + (r.nbRegimesTotal || 0), 0);

        // Détails journaliers
        const idsM = recM.map(r => r.id);
        const lM = recJ.filter(l => idsM.includes(l.semaineId));
        const nbPR = lM.reduce((s, l) => s + (l.nbPalmiersRecoltes || 0), 0);
        const nbPE = lM.reduce((s, l) => s + (l.nbPalmiersEntretenus || 0), 0);
        const totalHJ = lM.reduce((s, l) => s + (l.nbTravailleurs || 0), 0);

        // Huile attribuée aux récoltes du mois (proportionnelle)
        let huileAttribueeL = 0;
        for (const r of recM) {
          const cR = cByR[r.id] || [];
          for (const c of cR) {
            const pF = c.fruitsTransformesKg || 0; if (!pF) continue;
            const cP = cByP[c.semaineProdId] || [];
            const tFP = cP.reduce((s, cc) => s + (cc.fruitsTransformesKg || 0), 0);
            if (!tFP) continue;
            const lP2 = lByP[c.semaineProdId] || [];
            const hPL = lP2.reduce((s, l) => s + (l.volumeHuileL || 0), 0);
            huileAttribueeL += (pF / tFP) * hPL;
          }
        }
        const huileAttribueeKg = huileAttribueeL * 0.9;

        // ★ Fruits HARVEST : par semaine de RÉCOLTE (lien direct avec le mois)
        const recIdsMois = new Set(recM.map(r => r.id));
        const fruitsHarvest = consos
          .filter(c => recIdsMois.has(c.semaineRecolteId))
          .reduce((s, c) => s + (c.fruitsTransformesKg || 0), 0);

        // ★ Détail des semaines de RÉCOLTE du mois (pour dépliage)
        const semaines = recM.map(r => {
          const lotsR = (cByR[r.id] || []);
          // Quote-part de cette récolte dans l'huile attribuée
          let huileR = 0;
          for (const c of lotsR) {
            const pF = c.fruitsTransformesKg || 0; if (!pF) continue;
            const cP = cByP[c.semaineProdId] || [];
            const tFP = cP.reduce((s, cc) => s + (cc.fruitsTransformesKg || 0), 0);
            if (!tFP) continue;
            const lP2 = lByP[c.semaineProdId] || [];
            const hPL = lP2.reduce((s, l) => s + (l.volumeHuileL || 0), 0);
            huileR += (pF / tFP) * hPL;
          }
          const fruitsR = lotsR.reduce((s, c) => s + (c.fruitsTransformesKg || 0), 0);
          return {
            id: r.id,
            dateDebut: r.dateDebut,
            poidsRegimes: r.poidsRegimesTotal || 0,
            nbRegimes: r.nbRegimesTotal || 0,
            fruitsKg: fruitsR,
            tauxFruit: r.poidsRegimesTotal > 0 ? (fruitsR / r.poidsRegimesTotal) * 100 : null,
            huileAttribueeL: huileR,
            tauxGlobal: r.poidsRegimesTotal > 0 ? ((huileR * 0.9) / r.poidsRegimesTotal) * 100 : null,
          };
        });

        recap.push({
          mois: m,
          moisLabel: moisNoms[m - 1],
          poidsRegimes,
          surfaceRecoltee: nbPR / 143,
          surfaceEntretenue: nbPE / 143,
          nbRegimes,
          totalHJ,
          productivite: poidsRegimes > 0 ? totalHJ / (poidsRegimes / 1000) : null,
          fruitsKg: fruitsHarvest,
          tauxFruit: poidsRegimes > 0 ? (fruitsHarvest / poidsRegimes) * 100 : null,
          huileAttribueeL,
          huileAttribueeKg,
          tauxGlobal: poidsRegimes > 0 ? (huileAttribueeKg / poidsRegimes) * 100 : null,
          semaines,
        });
      }
      this.recapMensuel = recap;
    },
  },
};
</script>

<style scoped>
::placeholder { color: #6c757d !important; opacity: 1; font-size: 0.95rem !important; }
select.placeholder-visible, select:has(option[value=""]:checked) { color: #6c757d !important; }
option[value=""][disabled] { color: #6c757d; }
.form-select { padding-right: 2.5rem !important; text-overflow: ellipsis; overflow: hidden; white-space: nowrap; min-width: 140px; }
.form-select-sm { padding-right: 2rem !important; min-width: 110px; font-size: 0.875rem !important; }
.form-control, .form-select { font-size: 0.95rem !important; padding-top: 0.4rem; padding-bottom: 0.4rem; }
.form-control-sm { font-size: 0.875rem !important; padding-top: 0.3rem; padding-bottom: 0.3rem; }
.day-block { border-bottom: 1px solid #e9ecef; }
.day-block:last-child { border-bottom: 0; }
.day-header { border: 0; background: transparent; transition: background 0.15s; }
.day-header:hover { background: #f8f9fa !important; }
.ligne-item { background: #fafbfc; transition: background 0.15s; }
.ligne-item:hover { background: #f1f3f5; }
.ligne-item .form-label { font-size: 0.78rem; letter-spacing: 0.02em; }
.stat-mini { min-width: 90px; }
.stat-value { font-size: 1.4rem; font-weight: 600; color: #495057; line-height: 1.1; }
.stat-label { font-size: 0.78rem; color: #6c757d; }
.table td { vertical-align: middle; padding: 0.6rem 0.5rem; }
.table th { vertical-align: middle; }
</style>