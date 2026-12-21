<template>
  <div class="container-fluid">
    <h2 class="mb-4" style="color: #ED1C24;">Gestion de la production <HelpLink topic="production" /></h2>

    <!-- Onglets -->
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
        <a class="nav-link" :class="{ active: ongletActif === 'taux' }" href="#"
           @click.prevent="ongletActif = 'taux'; calculerSuiviTauxGlobal()">
          <i class="bi bi-graph-up"></i> Taux global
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
        <div class="card-header"><i class="bi bi-calendar-week"></i> Choisir une semaine de production <HelpLink topic="production.saisie" /></div>
        <div class="card-body">
          <select class="form-select" v-model="semaineSelectionnee" @change="onSemaineChange">
            <option v-for="s in semainesDisponibles" :key="s.dateDebut" :value="s.dateDebut">{{ s.label }}</option>
          </select>
        </div>
      </div>

      <div v-if="semaineEnCours" class="card mb-4" ref="formulaireProduction">
        <div class="card-header d-flex justify-content-between align-items-center">
          <span><i class="bi bi-list-check"></i> Suivi quotidien — semaine du {{ formatDate(semaineEnCours.dateDebut) }} <HelpLink topic="production.saisie" /></span>
          <span class="badge" :class="joursRemplis === joursSuivi.length ? 'bg-success' : 'bg-secondary'">
            {{ joursRemplis }}/{{ joursSuivi.length }} jours
          </span>
        </div>
        <div class="card-body p-0">
          <div v-for="(jour, jIdx) in joursSuivi" :key="jour.date" class="day-block">
            <button type="button"
                    class="day-header btn w-100 text-start d-flex align-items-center gap-2 py-2 px-3"
                    :class="{ 'bg-light': estJourOuvert(jour.date) }"
                    @click="toggleJour(jour.date)">
              <i class="bi" :class="estJourOuvert(jour.date) ? 'bi-chevron-down' : 'bi-chevron-right'"></i>
              <i class="bi" :class="jourStatut(jour) === 'rempli' ? 'bi-check-circle-fill text-success'
                                : jourStatut(jour) === 'partiel' ? 'bi-circle-half text-warning'
                                : 'bi-circle text-muted'"></i>
              <span class="flex-grow-1 fw-medium">{{ formatDateJour(jour.date) }}</span>
              <span class="text-muted small d-none d-md-inline">
                <template v-if="jourStatut(jour) !== 'vide'">
                  {{ jour.nbTravailleurs || 0 }} pers ·
                  {{ totalFruitsJour(jour).toLocaleString('fr-FR') }} kg ·
                  {{ (jour.carburants || []).length }} carb.
                </template>
                <template v-else>(vide)</template>
              </span>
            </button>
            <div v-show="estJourOuvert(jour.date)" class="day-body p-3 bg-white">
              <div class="row g-3 mb-3">
                <div class="col-md-3">
                  <label class="form-label small text-muted mb-1">Nb travailleurs <span class="text-danger">*</span></label>
                  <input type="number" class="form-control" v-model.number="jour.nbTravailleurs"
                         min="0" step="1" required>
                </div>
              </div>

              <div class="sub-section mb-3">
                <div class="d-flex justify-content-between align-items-center mb-2">
                  <span class="fw-medium small text-uppercase text-muted">Fruits transformés</span>
                  <button type="button" class="btn btn-sm btn-outline-primary" @click="ajouterFruit(jIdx)">
                    <i class="bi bi-plus-lg"></i> Ajouter
                  </button>
                </div>
                <div v-for="(fruit, fIdx) in jour.fruits" :key="fIdx" class="entry-row entry-row-labeled">
                  <div class="entry-field">
                    <label class="form-label small text-muted mb-1">Quantité (kg) <span class="text-danger">*</span></label>
                    <input type="number" step="1" class="form-control"
                           v-model.number="fruit.fruitsTransformesKg" min="0" placeholder="kg" required>
                  </div>
                  <div class="entry-field">
                    <label class="form-label small text-muted mb-1">Semaine de récolte <span class="text-danger">*</span></label>
                    <select class="form-select" v-model="fruit.semaineRecolteId"
                            :class="{ 'placeholder-visible': !fruit.semaineRecolteId }" required>
                      <option value="" disabled hidden>-- Sélectionner --</option>
                      <option v-for="sr in semainesRecolteRecent" :key="sr.id" :value="sr.id">
                        {{ formatDate(sr.dateDebut) }}
                      </option>
                    </select>
                  </div>
                  <div class="entry-field-auto">
                    <label class="form-label small text-muted mb-1 d-block" style="visibility: hidden;">.</label>
                    <button type="button" class="btn btn-outline-danger"
                            @click="supprimerFruit(jIdx, fIdx)" title="Supprimer">
                      <i class="bi bi-x-lg"></i>
                    </button>
                  </div>
                </div>
                <div v-if="jour.fruits.length === 0" class="text-muted small fst-italic">Aucun fruit saisi pour ce jour.</div>
              </div>

              <div class="sub-section mb-3">
                <div class="d-flex justify-content-between align-items-center mb-2">
                  <span class="fw-medium small text-uppercase text-muted">Carburant</span>
                  <button type="button" class="btn btn-sm btn-outline-primary" @click="ajouterCarburant(jIdx)">
                    <i class="bi bi-plus-lg"></i> Ajouter
                  </button>
                </div>
                <div v-for="(carb, cIdx) in jour.carburants" :key="cIdx" class="entry-row entry-row-labeled">
                  <div class="entry-field">
                    <label class="form-label small text-muted mb-1">Type <span class="text-danger">*</span></label>
                    <select class="form-select" v-model="carb.carburant_type_id" required>
                      <option value="" disabled hidden>-- Sélectionner --</option>
                      <option v-for="ct in carburantTypes" :key="ct.id" :value="ct.id">{{ ct.nom }}</option>
                    </select>
                  </div>
                  <div class="entry-field" style="flex: 0 0 110px;">
                    <label class="form-label small text-muted mb-1">Quantité (L) <span class="text-danger">*</span></label>
                    <input type="number" step="1" class="form-control"
                           v-model.number="carb.quantite" min="0" placeholder="L" required>
                  </div>
                  <div class="entry-field">
                    <label class="form-label small text-muted mb-1">Utilisation <span class="text-danger">*</span></label>
                    <select class="form-select" v-model="carb.utilisation_id" required>
                      <option value="" disabled hidden>-- Sélectionner --</option>
                      <option v-for="u in carburantUtilisations" :key="u.id" :value="u.id">{{ u.nom }}</option>
                    </select>
                  </div>
                  <div class="entry-field-auto">
                    <label class="form-label small text-muted mb-1 d-block" style="visibility: hidden;">.</label>
                    <button type="button" class="btn btn-outline-danger"
                            @click="supprimerCarburant(jIdx, cIdx)" title="Supprimer">
                      <i class="bi bi-x-lg"></i>
                    </button>
                  </div>
                </div>
                <div v-if="jour.carburants.length === 0" class="text-muted small fst-italic">Aucun carburant saisi pour ce jour.</div>
              </div>

              <div class="d-flex justify-content-end mt-2">
                <button type="button" class="btn btn-sm btn-link text-danger p-0" @click="supprimerJourSuivi(jIdx)">
                  <i class="bi bi-trash"></i> Supprimer ce jour
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div v-if="semaineEnCours" class="card mb-4">
        <div class="card-header d-flex justify-content-between align-items-center">
          <span><i class="bi bi-box-seam"></i> Production de la semaine <HelpLink topic="production.saisie" /></span>
          <div class="d-flex gap-2 align-items-center">
            <span class="badge bg-secondary">{{ lots.length }} lot(s)</span>
            <button type="button" class="btn btn-sm btn-primary" @click="ajouterLot">
              <i class="bi bi-plus-lg"></i> Nouveau lot
            </button>
          </div>
        </div>
        <div class="card-body p-0">
          <div v-if="lots.length === 0" class="p-4 text-center text-muted">
            <i class="bi bi-inbox fs-3 d-block mb-2"></i> Aucun lot créé pour cette semaine.
          </div>
          <div v-for="(lot, index) in lots" :key="lot.numeroLot" class="lot-block">
            <div class="lot-header btn w-100 text-start d-flex align-items-center gap-2 py-2 px-3"
                 :class="{ 'bg-light': estLotOuvert(lot.numeroLot) }"
                 @click="toggleLot(lot.numeroLot)">
              <i class="bi" :class="estLotOuvert(lot.numeroLot) ? 'bi-chevron-down' : 'bi-chevron-right'"></i>
              <span class="fw-semibold">Lot {{ lot.numeroLot }}</span>
              <span class="badge bg-primary">{{ calculerVolumeLot(lot) }} L</span>
              <span class="flex-grow-1"></span>
              <span v-if="lot.tauxAcidite != null" class="small text-muted d-none d-md-inline">Ac. {{ lot.tauxAcidite }}</span>
              <span v-if="lot.noteGout != null" class="small text-muted d-none d-md-inline">Goût {{ lot.noteGout }}/10</span>
              <button type="button" class="btn btn-sm btn-outline-danger"
                      @click.stop="supprimerLot(index)" title="Supprimer le lot">
                <i class="bi bi-trash"></i>
              </button>
            </div>
            <div v-show="estLotOuvert(lot.numeroLot)" class="lot-body p-3 bg-white">
              <div class="sub-section mb-3">
                <div class="d-flex justify-content-between align-items-center mb-2">
                  <span class="fw-medium small text-uppercase text-muted">Conditionnements</span>
                  <button type="button" class="btn btn-sm btn-outline-primary" @click="ajouterLigneLot(index)">
                    <i class="bi bi-plus-lg"></i> Ajouter
                  </button>
                </div>
                <div v-for="(ligne, lIdx) in lot.conditionnementLignes" :key="lIdx" class="entry-row">
                  <select class="form-select form-select-sm" v-model="ligne.conditionnementId" required>
                    <option v-for="cond in conditionnementsDisponibles" :key="cond.id" :value="cond.id">
                      {{ cond.nom }} ({{ cond.capaciteL }}L)
                    </option>
                  </select>
                  <input type="number" class="form-control" v-model.number="ligne.quantite"
                         min="1" step="1" placeholder="Qté" style="max-width: 100px;">
                  <button type="button" class="btn btn-outline-danger"
                          @click="supprimerLigneLot(index, lIdx)" title="Supprimer">
                    <i class="bi bi-x-lg"></i>
                  </button>
                </div>
                <div v-if="lot.conditionnementLignes.length === 0" class="text-muted small fst-italic">Aucun conditionnement ajouté.</div>
              </div>
              <div class="sub-section">
                <span class="fw-medium small text-uppercase text-muted d-block mb-2">Qualité</span>
                <div class="row g-3">
                  <div class="col-md-3">
                    <label class="form-label small text-muted mb-1">Taux acidité</label>
                    <input type="number" step="0.1" class="form-control" v-model.number="lot.tauxAcidite" min="0">
                  </div>
                  <div class="col-md-3">
                    <label class="form-label small text-muted mb-1">Note goût (1-10)</label>
                    <input type="number" class="form-control" v-model.number="lot.noteGout" min="1" max="10">
                  </div>
                  <div class="col-md-3">
                    <label class="form-label small text-muted mb-1">Note odeur (1-10)</label>
                    <input type="number" class="form-control" v-model.number="lot.noteOdeur" min="1" max="10">
                  </div>
                  <div class="col-md-3">
                    <label class="form-label small text-muted mb-1">Note couleur (1-10)</label>
                    <input type="number" class="form-control" v-model.number="lot.noteCouleur" min="1" max="10">
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div v-if="semaineEnCours" class="mb-4">
        <button type="button" class="btn btn-success btn-lg" @click="enregistrerSemaine">
          <i class="bi bi-check-circle"></i> Enregistrer la semaine
        </button>
      </div>
    </div>

    <!-- ══════════ ONGLET HISTORIQUE ══════════ -->
    <div v-show="ongletActif === 'historique'">
      <div class="card">
        <div class="card-header d-flex justify-content-between align-items-center">
          <span><i class="bi bi-list"></i> Historique des semaines de production <HelpLink topic="production.historique" /></span>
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
                  <th class="text-center" @click="tri('poidsFruits')" style="cursor: pointer;">Poids fruit<br>transformé (kg)</th>
                  <th class="text-center" @click="tri('volumeHuile')" style="cursor: pointer;">Volume huile<br>produit (L)</th>
                  <th v-for="ct in carburantsUtilises" :key="ct.id" class="text-center"
                      @click="tri('conso_' + ct.id)" style="cursor: pointer;">{{ ct.nom }} (L)</th>
                  <th class="text-center" @click="tri('tauxHuilerie')" style="cursor: pointer;">Taux extract.<br>(%)</th>
                  <th class="text-center" @click="tri('productivite')" style="cursor: pointer;">Productivité<br>(L/hj)</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="s in historiqueAffiche" :key="s.id">
                  <td>{{ formatDate(s.dateDebut) }}</td>
                  <td class="text-center">{{ totalFruitsParSemaine[s.id] || 0 }}</td>
                  <td class="text-center">{{ totalHuileParSemaine[s.id] || 0 }}</td>
                  <td v-for="ct in carburantsUtilises" :key="ct.id" class="text-center">
                    {{ consoCarburantParSemaine[ct.id]?.[s.id] || 0 }}
                  </td>
                  <td class="text-center">{{ tauxHuilerieParSemaine[s.id] || '-' }}</td>
                  <td class="text-center">{{ productiviteParSemaine[s.id] || '-' }}</td>
                  <td>
                    <button class="btn btn-sm btn-outline-primary me-1" @click="modifierSemaine(s)">
                      <i class="bi bi-pencil"></i>
                    </button>
                    <button class="btn btn-sm btn-outline-danger" @click="supprimerSemaine(s.id)">
                      <i class="bi bi-trash"></i>
                    </button>
                  </td>
                </tr>
                <tr v-if="historiqueAffiche.length === 0">
                  <td :colspan="6 + carburantsUtilises.length" class="text-center">Aucune semaine pour cette année</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>

    <!-- ══════════ ONGLET TAUX GLOBAL ══════════ -->
    <div v-show="ongletActif === 'taux'">
      <div class="card">
        <div class="card-header d-flex justify-content-between align-items-center">
          <span><i class="bi bi-graph-up"></i> Taux global par semaine de récolte <HelpLink topic="production.taux-global" /></span>
          <div>
            <label class="me-2">Année :</label>
            <select class="form-select w-auto d-inline-block" v-model="anneeSuiviTaux" @change="calculerSuiviTauxGlobal">
              <option v-for="a in anneesDisponiblesHistorique" :key="a" :value="a">{{ a }}</option>
            </select>
          </div>
        </div>
        <div class="card-body">
          <div class="table-responsive">
            <table class="table table-bordered table-hover">
              <thead>
                <tr>
                  <th>Semaine de récolte</th>
                  <th class="text-end">Poids récolté (kg)</th>
                  <th class="text-end">Huile obtenue (L)</th>
                  <th class="text-end">Taux global (%)
                    <i class="bi bi-info-circle ms-1" style="cursor: help;"
                       title="(Huile en kg / Poids des régimes) × 100. 1 L d'huile ≈ 0,9 kg. Répartition proportionnelle."></i>
                  </th>
                  <th>Répartition par semaine de production</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="row in tauxAffiche" :key="row.semaineRecolteId">
                  <td>{{ formatDate(row.dateDebut) }}</td>
                  <td class="text-end">{{ row.poidsRegimes.toLocaleString('fr-FR') }}</td>
                  <td class="text-end">{{ row.huileTotale.toFixed(1) }}</td>
                  <td class="text-end">{{ row.tauxGlobal !== null ? row.tauxGlobal.toFixed(2) + '%' : '-' }}</td>
                  <td>
                    <span v-if="row.details && row.details.length">
                      <span v-for="(d, idx) in row.details" :key="d.semaineProdId">
                        {{ formatDate(d.dateDebut) }} ({{ d.huile.toFixed(1) }} L){{ idx < row.details.length - 1 ? ', ' : '' }}
                      </span>
                    </span>
                    <span v-else class="text-muted">Aucune production liée</span>
                  </td>
                </tr>
                <tr v-if="tauxAffiche.length === 0">
                  <td colspan="5" class="text-center">Aucune donnée pour cette année</td>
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
          <span><i class="bi bi-calendar-month"></i> Récapitulatif mensuel <HelpLink topic="production.recap-mensuel" /></span>
          <div>
            <label class="me-2">Année :</label>
            <select class="form-select w-auto d-inline-block" v-model="anneeRecap" @change="calculerRecapMensuel">
              <option v-for="a in anneesDisponiblesHistorique" :key="a" :value="a">{{ a }}</option>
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
                  <th class="text-end">Huile produite (L)</th>
                  <th class="text-end">Fruits transformés (kg)</th>
                  <th class="text-end">Taux extraction (%)</th>
                  <th class="text-end">Régimes récolte associés (kg)</th>
                  <th class="text-end">Taux global récolte (%)</th>
                </tr>
              </thead>
              <tbody>
                <template v-for="r in recapMensuel" :key="r.mois">
                  <tr @click="toggleMois(r.mois)" style="cursor: pointer;">
                    <td class="text-center">
                      <i class="bi" :class="estMoisOuvert(r.mois) ? 'bi-chevron-down' : 'bi-chevron-right'"></i>
                    </td>
                    <td class="fw-medium">{{ r.moisLabel }}</td>
                    <td class="text-end">{{ r.huileL.toLocaleString('fr-FR') }}</td>
                    <td class="text-end">{{ r.fruitsKg.toLocaleString('fr-FR') }}</td>
                    <td class="text-end">{{ r.tauxExtraction !== null ? r.tauxExtraction.toFixed(1) + '%' : '-' }}</td>
                    <td class="text-end">{{ r.regimesKg.toLocaleString('fr-FR') }}</td>
                    <td class="text-end">{{ r.tauxGlobal !== null ? r.tauxGlobal.toFixed(2) + '%' : '-' }}</td>
                  </tr>
                  <tr v-if="estMoisOuvert(r.mois)" class="table-active">
                    <td></td>
                    <td colspan="6" class="p-2">
                      <table class="table table-sm mb-0">
                        <thead>
                          <tr class="small text-muted">
                            <th>Semaine (lundi)</th>
                            <th class="text-end">Huile (L)</th>
                            <th class="text-end">Fruits (kg)</th>
                            <th class="text-end">Taux ext.</th>
                          </tr>
                        </thead>
                        <tbody>
                          <tr v-for="w in r.semaines" :key="w.id">
                            <td>{{ formatDate(w.dateDebut) }}</td>
                            <td class="text-end">{{ w.huileL.toLocaleString('fr-FR') }}</td>
                            <td class="text-end">{{ w.fruitsKg.toLocaleString('fr-FR') }}</td>
                            <td class="text-end">{{ w.tauxExtraction !== null ? w.tauxExtraction.toFixed(1) + '%' : '-' }}</td>
                          </tr>
                          <tr v-if="r.semaines.length === 0">
                            <td colspan="4" class="text-center text-muted small">Aucune semaine de production dans ce mois</td>
                          </tr>
                        </tbody>
                      </table>
                    </td>
                  </tr>
                </template>
                <tr class="table-light fw-bold">
                  <td></td>
                  <td>Total annuel</td>
                  <td class="text-end">{{ totalRecap.huileL.toLocaleString('fr-FR') }}</td>
                  <td class="text-end">{{ totalRecap.fruitsKg.toLocaleString('fr-FR') }}</td>
                  <td class="text-end">{{ totalRecap.tauxExtraction !== null ? totalRecap.tauxExtraction.toFixed(1) + '%' : '-' }}</td>
                  <td class="text-end">{{ totalRecap.regimesKg.toLocaleString('fr-FR') }}</td>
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
  name: 'Production',
  components: { HelpLink },
  data() {
    return {
      ongletActif: ['saisie', 'historique', 'taux', 'mensuel'].includes(this.$route?.query?.tab) ? this.$route.query.tab : 'saisie',
      semaines: [],
      semainesRecolte: [],
      semainesDisponibles: [],
      semaineSelectionnee: '',
      semaineEnCours: null,
      joursSemaine: [],
      joursSuivi: [],
      lots: [{ numeroLot: '', conditionnementLignes: [], tauxAcidite: null, noteGout: null, noteOdeur: null, noteCouleur: null }],
      carburantTypes: [],
      carburantUtilisations: [],
      totalFruitsParSemaine: {},
      totalHuileParSemaine: {},
      tauxHuilerieParSemaine: {},
      consoCarburantParSemaine: {},
      productiviteParSemaine: {},
      sites: [],
      moyenneGlissante: 0.6,
      triColonne: 'dateDebut',
      triOrdre: 'desc',
      conditionnements: [],
      articlesFourniture: [],
      stocksFournitures: [],
      conditionnementComposants: [],
      conditionnementsDisponibles: [],
      anneeHistorique: new Date().getFullYear(),
      anneeSuiviTaux: new Date().getFullYear(),
      anneeRecap: new Date().getFullYear(),
      suiviTauxGlobal: [],
      consosCarburantParSemaineAll: [],

      joursOuverts: {},
      lotsOuverts: {},
      recapMensuel: [],
      moisOuverts: {},
    };
  },
  computed: {
    semainesRecolteRecent() {
      return [...this.semainesRecolte].filter(sr => sr.poidsRegimesTotal > 0)
        .sort((a, b) => new Date(b.dateDebut) - new Date(a.dateDebut)).slice(0, 3);
    },
    siteProductionId() {
      const prod = this.sites.find(s => s.estProduction);
      return prod ? prod.id : null;
    },
    carburantsUtilises() {
      const ids = new Set();
      const semainesAnnee = this.semaines.filter(s => new Date(s.dateDebut).getFullYear() === this.anneeHistorique);
      for (const semaine of semainesAnnee) {
        const consos = this.consosCarburantParSemaineAll.filter(c => c.semaineProdId === semaine.id);
        consos.forEach(c => ids.add(c.carburant_type_id));
      }
      return this.carburantTypes.filter(ct => ids.has(ct.id));
    },
    anneesDisponiblesHistorique() {
      const annees = new Set();
      this.semaines.forEach(s => annees.add(new Date(s.dateDebut).getFullYear()));
      this.semainesRecolte.forEach(s => annees.add(new Date(s.dateDebut).getFullYear()));
      const anneeCourante = new Date().getFullYear();
      if (!annees.has(anneeCourante)) annees.add(anneeCourante);
      return Array.from(annees).sort();
    },
    historiqueComplet() {
      return [...this.semaines]
        .filter(s => new Date(s.dateDebut).getFullYear() === this.anneeHistorique)
        .sort((a, b) => new Date(b.dateDebut) - new Date(a.dateDebut));
    },
    historiqueAffiche() { return this.historiqueComplet; },
    tauxComplet() {
      return [...this.suiviTauxGlobal]
        .filter(r => new Date(r.dateDebut).getFullYear() === this.anneeSuiviTaux)
        .sort((a, b) => new Date(b.dateDebut) - new Date(a.dateDebut));
    },
    tauxAffiche() { return this.tauxComplet; },
    joursRemplis() { return this.joursSuivi.filter(j => this.jourStatut(j) !== 'vide').length; },
    totalRecap() {
      const t = { huileL: 0, fruitsKg: 0, regimesKg: 0 };
      for (const r of this.recapMensuel) {
        t.huileL += r.huileL;
        t.fruitsKg += r.fruitsKg;
        t.regimesKg += r.regimesKg;
      }
      t.tauxExtraction = t.fruitsKg > 0 ? (t.huileL * 0.9 / t.fruitsKg) * 100 : null;
      t.tauxGlobal = t.regimesKg > 0 ? (this.totalHuileAttribueeKg / t.regimesKg) * 100 : null;
      return t;
    },
    totalHuileAttribueeKg() {
      return this.recapMensuel.reduce((s, r) => s + (r.huileAttribueeKg || 0), 0);
    },
  },
  async mounted() {
    await this.chargerSites();
    await this.chargerCarburant();
    await this.chargerConditionnements();
    await this.chargerDonnees();
    this.genererSemainesDisponibles();
    this.selectionnerSemaineCourante();
    const annees = this.anneesDisponiblesHistorique;
    const courante = new Date().getFullYear();
    this.anneeHistorique = annees.includes(courante) ? courante : (annees.length ? annees[annees.length - 1] : courante);
    this.anneeSuiviTaux = this.anneeHistorique;
    this.anneeRecap = this.anneeHistorique;
    this.calculerSuiviTauxGlobal();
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
    async semaineSelectionnee(newVal) {
      if (newVal) await this.chargerOuCreerSemaine(newVal);
    },
  },
  methods: {
    // ─── Accordéon ───
    toggleJour(date) { this.joursOuverts = { ...this.joursOuverts, [date]: !this.joursOuverts[date] }; },
    estJourOuvert(date) { return !!this.joursOuverts[date]; },
    jourStatut(jour) {
      const aFruits = (jour.fruits || []).some(f => f.fruitsTransformesKg > 0);
      const aCarb = (jour.carburants || []).some(c => c.quantite > 0);
      const aTrav = (jour.nbTravailleurs || 0) > 0;
      if (!aFruits && !aCarb && !aTrav) return 'vide';
      if (aFruits && (aCarb || aTrav)) return 'rempli';
      return 'partiel';
    },
    totalFruitsJour(jour) { return (jour.fruits || []).reduce((s, f) => s + (f.fruitsTransformesKg || 0), 0); },
    toggleLot(n) { this.lotsOuverts = { ...this.lotsOuverts, [n]: !this.lotsOuverts[n] }; },
    estLotOuvert(n) { return !!this.lotsOuverts[n]; },

    // ─── Chargement ───
    async chargerCarburant() {
      this.carburantTypes = await db.carburant_types.toArray();
      this.carburantUtilisations = await db.carburant_utilisations.toArray();
    },
    async chargerSites() { this.sites = await db.sites.toArray() || []; },
    async chargerDonnees() {
      this.semaines = await db.semaines_production.toArray() || [];
      this.semaines.sort((a, b) => new Date(b.dateDebut) - new Date(a.dateDebut));
      this.semainesRecolte = await db.semaines_recolte.toArray() || [];
      this.consosCarburantParSemaineAll = await db.production_consommation_carburant.toArray() || [];
      await this.calculerMoyenneGlissante();
      await this.calculerTousLesTaux();
    },
    async chargerConditionnements() {
      this.conditionnements = await db.conditionnements.toArray();
      this.articlesFourniture = await db.articles_fourniture.toArray();
      this.stocksFournitures = await db.stocks_fournitures.toArray();
      this.conditionnementComposants = await db.conditionnement_composants.toArray();
      await this.chargerConditionnementsDisponibles();
    },
    async existeProductionApres(dateDebutStr) {
      const limitDate = new Date(dateDebutStr);
      limitDate.setDate(limitDate.getDate() + 14);
      const prod = await db.semaines_production.where('dateDebut').aboveOrEqual(limitDate.toISOString().slice(0, 10)).first();
      return !!prod;
    },
    async estDefinitiveRecolte(sr) { return await this.existeProductionApres(sr.dateDebut); },
    async calculerMoyenneGlissante() {
      const toutesConsos = await db.production_consommation.toArray();
      const definitives = [];
      for (const sr of this.semainesRecolte) {
        if (await this.estDefinitiveRecolte(sr) && sr.poidsRegimesTotal > 0) {
          const tf = toutesConsos.filter(c => c.semaineRecolteId === sr.id).reduce((a, c) => a + (c.fruitsTransformesKg || 0), 0);
          definitives.push({ dateDebut: sr.dateDebut, taux: tf / sr.poidsRegimesTotal });
        }
      }
      definitives.sort((a, b) => new Date(b.dateDebut) - new Date(a.dateDebut));
      const recentes = definitives.slice(0, 4);
      this.moyenneGlissante = recentes.length === 0 ? 0.6 : recentes.reduce((a, r) => a + r.taux, 0) / recentes.length;
    },
    async calculerTousLesTaux() {
      const totalFruits = {}, totalHuile = {}, tauxHuilerie = {}, consoCarburant = {}, productivite = {};
      const toutesConsos = await db.production_consommation.toArray() || [];
      const tousLots = await db.production_lot.toArray() || [];
      const consosFruitsBySemaine = {};
      for (const c of toutesConsos) { (consosFruitsBySemaine[c.semaineProdId] = consosFruitsBySemaine[c.semaineProdId] || []).push(c); }
      const lotsBySemaine = {};
      for (const l of tousLots) { (lotsBySemaine[l.semaineProdId] = lotsBySemaine[l.semaineProdId] || []).push(l); }
      for (const semaine of this.semaines) {
        const consos = consosFruitsBySemaine[semaine.id] || [];
        const lots = lotsBySemaine[semaine.id] || [];
        const fruits = consos.reduce((a, c) => a + (c.fruitsTransformesKg || 0), 0);
        const huileL = lots.reduce((a, l) => a + (l.volumeHuileL || 0), 0);
        totalFruits[semaine.id] = fruits;
        totalHuile[semaine.id] = huileL;
        tauxHuilerie[semaine.id] = fruits > 0 ? ((huileL * 0.9 / fruits) * 100).toFixed(1) : '-';
        const totalHJ = consos.reduce((a, c) => a + (c.nbTravailleurs || 0), 0);
        productivite[semaine.id] = totalHJ > 0 ? (huileL / totalHJ).toFixed(1) : '-';
        const consosCarb = this.consosCarburantParSemaineAll.filter(c => c.semaineProdId === semaine.id);
        for (const c of consosCarb) {
          if (!consoCarburant[c.carburant_type_id]) consoCarburant[c.carburant_type_id] = {};
          consoCarburant[c.carburant_type_id][semaine.id] = (consoCarburant[c.carburant_type_id][semaine.id] || 0) + c.quantite;
        }
      }
      this.totalFruitsParSemaine = totalFruits;
      this.totalHuileParSemaine = totalHuile;
      this.tauxHuilerieParSemaine = tauxHuilerie;
      this.consoCarburantParSemaine = consoCarburant;
      this.productiviteParSemaine = productivite;
    },
    genererSemainesDisponibles() {
      const auj = new Date();
      const diff = auj.getDay() === 0 ? 6 : auj.getDay() - 1;
      const lundiC = new Date(auj); lundiC.setDate(auj.getDate() - diff);
      const arr = [];
      for (let i = -10; i <= 0; i++) {
        const l = new Date(lundiC); l.setDate(lundiC.getDate() + i * 7);
        const d = l.toISOString().slice(0, 10);
        arr.push({ dateDebut: d, label: this.formatDate(d) });
      }
      arr.sort((a, b) => new Date(a.dateDebut) - new Date(b.dateDebut));
      arr[arr.length - 1].label += ' (courante)';
      this.semainesDisponibles = arr;
    },
    selectionnerSemaineCourante() {
      const auj = new Date();
      const diff = auj.getDay() === 0 ? 6 : auj.getDay() - 1;
      const lundiC = new Date(auj); lundiC.setDate(auj.getDate() - diff);
      const dc = lundiC.toISOString().slice(0, 10);
      if (this.semainesDisponibles.some(s => s.dateDebut === dc)) this.semaineSelectionnee = dc;
      else if (this.semainesDisponibles.length > 0) this.semaineSelectionnee = this.semainesDisponibles[this.semainesDisponibles.length - 1].dateDebut;
    },
    async chargerOuCreerSemaine(dateDebut) {
      const dateFin = this.getDateFinFromDateDebut(dateDebut);
      const lundi = new Date(dateDebut);
      this.joursSemaine = [];
      for (let i = 0; i < 7; i++) { const d = new Date(lundi); d.setDate(lundi.getDate() + i); this.joursSemaine.push({ date: d.toISOString().slice(0, 10) }); }
      const sem = await db.semaines_production.where('dateDebut').equals(dateDebut).first();
      if (sem) {
        this.semaineEnCours = { ...sem };
        const cF = await db.production_consommation.where('semaineProdId').equals(sem.id).toArray() || [];
        const cC = await db.production_consommation_carburant.where('semaineProdId').equals(sem.id).toArray() || [];
        const map = new Map();
        for (const js of this.joursSemaine) map.set(js.date, { date: js.date, nbTravailleurs: null, fruits: [], carburants: [] });
        for (const c of cF) {
          if (!map.has(c.date)) map.set(c.date, { date: c.date, nbTravailleurs: null, fruits: [], carburants: [] });
          const j = map.get(c.date);
          j.nbTravailleurs = c.nbTravailleurs || j.nbTravailleurs;
          j.fruits.push({ fruitsTransformesKg: c.fruitsTransformesKg, semaineRecolteId: c.semaineRecolteId });
        }
        for (const c of cC) {
          if (!map.has(c.date)) map.set(c.date, { date: c.date, nbTravailleurs: null, fruits: [], carburants: [] });
          map.get(c.date).carburants.push({ carburant_type_id: c.carburant_type_id, quantite: c.quantite, utilisation_id: c.utilisation_id });
        }
        this.joursSuivi = Array.from(map.values());
        const lE = await db.production_lot.where('semaineProdId').equals(sem.id).toArray() || [];
        this.lots = lE.map(lp => ({
          numeroLot: lp.numeroLot,
          conditionnementLignes: [{ conditionnementId: lp.conditionnementId, quantite: Math.round(lp.volumeHuileL / (this.conditionnements.find(c => c.id === lp.conditionnementId)?.capaciteL || 1)) }],
          tauxAcidite: lp.tauxAcidite, noteGout: lp.noteGout, noteOdeur: lp.noteOdeur, noteCouleur: lp.noteCouleur,
        }));
      } else {
        this.semaineEnCours = { id: null, dateDebut, dateFin, consoGasoilTotal: 0, consoEssenceTotal: 0 };
        this.joursSuivi = this.joursSemaine.map(js => ({ date: js.date, nbTravailleurs: null, fruits: [], carburants: [] }));
        this.lots = [];
      }
      this.joursOuverts = {};
      const auj = new Date().toISOString().slice(0, 10);
      const idx = this.joursSuivi.findIndex(j => j.date === auj);
      if (idx >= 0) this.joursOuverts[this.joursSuivi[idx].date] = true;
      this.lotsOuverts = {};
    },
    getDateFinFromDateDebut(d) { const l = new Date(d); const dm = new Date(l); dm.setDate(l.getDate() + 6); return dm.toISOString().slice(0, 10); },
    onSemaineChange() {},
    ajouterFruit(jIdx) { this.joursSuivi[jIdx].fruits.push({ fruitsTransformesKg: null, semaineRecolteId: '' }); },
    supprimerFruit(jIdx, fIdx) { this.joursSuivi[jIdx].fruits.splice(fIdx, 1); },
    ajouterCarburant(jIdx) { this.joursSuivi[jIdx].carburants.push({ carburant_type_id: '', quantite: null, utilisation_id: '' }); },
    supprimerCarburant(jIdx, cIdx) { this.joursSuivi[jIdx].carburants.splice(cIdx, 1); },
    supprimerJourSuivi(jIdx) { this.joursSuivi.splice(jIdx, 1); },
    ajouterLot() {
      const d = new Date(this.semaineEnCours.dateDebut);
      const base = `${d.getDate().toString().padStart(2, '0')}${(d.getMonth() + 1).toString().padStart(2, '0')}${d.getFullYear().toString().slice(2)}`;
      const prefix = `LOT - ${base} - `;
      const existingNums = this.lots
        .filter(l => l.numeroLot && l.numeroLot.startsWith(prefix))
        .map(l => parseInt(l.numeroLot.slice(prefix.length), 10) || 0);
      const maxN = existingNums.length > 0 ? Math.max(...existingNums) : 0;
      const n = `${prefix}${maxN + 1}`;
      this.lots.push({ numeroLot: n, conditionnementLignes: [], tauxAcidite: null, noteGout: null, noteOdeur: null, noteCouleur: null });
      this.lotsOuverts = { ...this.lotsOuverts, [n]: true };
    },
    ajouterLigneLot(i) { this.lots[i].conditionnementLignes.push({ conditionnementId: '', quantite: null }); },
    supprimerLigneLot(i, j) { this.lots[i].conditionnementLignes.splice(j, 1); },
    supprimerLot(i) {
      const lot = this.lots[i];
      if (lot?.numeroLot) { const n = { ...this.lotsOuverts }; delete n[lot.numeroLot]; this.lotsOuverts = n; }
      this.lots.splice(i, 1);
    },
    async enregistrerSemaine() {
      // ═══ Validation des champs obligatoires ═══
      const erreurs = [];
      for (const jour of this.joursSuivi) {
        const jourLabel = this.formatDateJour(jour.date);
        const aFruits = (jour.fruits || []).some(f => (f.fruitsTransformesKg || 0) > 0 || f.semaineRecolteId);
        const aCarb = (jour.carburants || []).some(c => (c.quantite || 0) > 0 || c.carburant_type_id || c.utilisation_id);

        // Nb travailleurs obligatoire dès qu'une ligne de donnée existe
        if ((aFruits || aCarb) && (!jour.nbTravailleurs || jour.nbTravailleurs <= 0)) {
          erreurs.push(`${jourLabel} : nombre de travailleurs obligatoire`);
        }

        // Fruits : toute ligne active doit être complète
        for (const fruit of jour.fruits || []) {
          const active = (fruit.fruitsTransformesKg || 0) > 0 || fruit.semaineRecolteId;
          if (!active) continue;
          if (!fruit.fruitsTransformesKg || fruit.fruitsTransformesKg <= 0) {
            erreurs.push(`${jourLabel} : quantité de fruits (kg) manquante`);
          }
          if (!fruit.semaineRecolteId) {
            erreurs.push(`${jourLabel} : semaine de récolte obligatoire (${fruit.fruitsTransformesKg || 0} kg de fruits)`);
          }
        }

        // Carburants : toute ligne active doit être complète
        for (const carb of jour.carburants || []) {
          const active = (carb.quantite || 0) > 0 || carb.carburant_type_id || carb.utilisation_id;
          if (!active) continue;
          if (!carb.carburant_type_id) {
            erreurs.push(`${jourLabel} : type de carburant obligatoire`);
          }
          if (!carb.quantite || carb.quantite <= 0) {
            erreurs.push(`${jourLabel} : quantité de carburant (L) obligatoire`);
          }
          if (!carb.utilisation_id) {
            erreurs.push(`${jourLabel} : utilisation du carburant obligatoire`);
          }
        }
      }

      if (erreurs.length > 0) {
        const lignes = erreurs.slice(0, 10).join('\n• ');
        const suite = erreurs.length > 10 ? `\n... et ${erreurs.length - 10} autre(s) erreur(s)` : '';
        alert(`Impossible d'enregistrer :\n\n• ${lignes}${suite}`);
        return;
      }

      const sd = { id: this.semaineEnCours.id || undefined, dateDebut: this.semaineEnCours.dateDebut, dateFin: this.semaineEnCours.dateFin, consoGasoilTotal: 0, consoEssenceTotal: 0 };
      try {
        let semaineId;
        if (sd.id) {
          // 1. Reversal huile + fournitures (inchangé)
          const aL = await db.production_lot.where('semaineProdId').equals(sd.id).toArray();
          for (const a of aL) {
            if (a.conditionnementId) {
              const cond = this.conditionnements.find(c => c.id === a.conditionnementId);
              const q = Math.round(a.volumeHuileL / (cond?.capaciteL || 1));
              const comps = this.conditionnementComposants.filter(c => c.conditionnement_id === cond.id);
              for (const cp of comps) await this.ajusterStockFourniture(cp.article_fourniture_id, this.siteProductionId, q * cp.quantite);
              await this.modifierStock(this.siteProductionId, a.lotId, cond.id, -q);
            }
          }
          // 1-bis. Supprimer les anciens mouvements fournitures de production
          const oldFournMvts = await db.mouvements_fournitures
            .filter(fm => fm.source === 'production' && fm.reference_id === sd.id)
            .toArray();
          for (const fm of oldFournMvts) await db.mouvements_fournitures.delete(fm.id);
          // 2. Reversal carburant : remettre en stock + supprimer les anciens carburant_mouvements
          const oldCarbMvts = await db.carburant_mouvements
            .filter(cm => cm.source === 'production' && cm.reference_id === sd.id)
            .toArray();
          for (const cm of oldCarbMvts) {
            await this.ajusterStockCarburant(cm.carburant_type_id, cm.site_id, cm.quantite);
            await db.carburant_mouvements.delete(cm.id);
          }
          // 3. Suppression de l'ancien mouvement production (+ lignes éventuelles)
          const oldProdMvts = await db.mouvements
            .where('description').equals(`Production semaine du ${sd.dateDebut}`)
            .toArray();
          for (const m of oldProdMvts) {
            const oldLines = await db.mouvement_lignes.where('mouvementId').equals(m.id).toArray();
            for (const ln of oldLines) await db.mouvement_lignes.delete(ln.id);
            await db.mouvements.delete(m.id);
          }
          // 4. Suppression des données de production (inchangé)
          await db.production_consommation.where('semaineProdId').equals(sd.id).delete();
          await db.production_consommation_carburant.where('semaineProdId').equals(sd.id).delete();
          await db.production_lot.where('semaineProdId').equals(sd.id).delete();
          await apiService.modifier('semaines_production', sd.id, sd);
          semaineId = sd.id;
        } else {
          semaineId = await apiService.ajouter('semaines_production', sd, { audit: true });
        }
        for (const jour of this.joursSuivi) {
          for (const fruit of jour.fruits) {
            if (fruit.fruitsTransformesKg || fruit.semaineRecolteId) {
              await apiService.ajouter('production_consommation', {
                semaineProdId: semaineId, date: jour.date, fruitsTransformesKg: fruit.fruitsTransformesKg || 0,
                consoGasoil: 0, consoEssence: 0, semaineRecolteId: fruit.semaineRecolteId || null, nbTravailleurs: jour.nbTravailleurs,
              }, { audit: true });
            }
          }
          for (const carb of jour.carburants) {
            if (carb.carburant_type_id && carb.quantite > 0) {
              await apiService.ajouter('production_consommation_carburant', { semaineProdId: semaineId, date: jour.date, carburant_type_id: carb.carburant_type_id, quantite: carb.quantite, utilisation_id: carb.utilisation_id });
              await apiService.ajouter('carburant_mouvements', { id: crypto.randomUUID(), carburant_type_id: carb.carburant_type_id, site_id: this.siteProductionId, date: jour.date, dateCreation: new Date().toISOString(), type: 'sortie', quantite: carb.quantite, utilisation_id: carb.utilisation_id, source: 'production', reference_id: semaineId }, { audit: true });
              await this.ajusterStockCarburant(carb.carburant_type_id, this.siteProductionId, -carb.quantite);
            }
          }
        }
        const mouvementLignes = [];
        for (const lot of this.lots) {
          if (!lot.numeroLot) continue;
          let lR = await db.lots.where('numero').equals(lot.numeroLot).first();
          if (!lR) {
            const id = await apiService.ajouter('lots', { numero: lot.numeroLot, semaineProdId: semaineId, dateCreation: new Date().toISOString() });
            lR = { id, numero: lot.numeroLot };
          }
          for (const ligne of lot.conditionnementLignes) {
            if (!ligne.conditionnementId || (ligne.quantite || 0) <= 0) continue;
            const cond = this.conditionnements.find(c => c.id === ligne.conditionnementId);
            if (!cond) continue;
            const vT = ligne.quantite * cond.capaciteL;
            await apiService.ajouter('production_lot', {
              semaineProdId: semaineId, numeroLot: lot.numeroLot, date: this.semaineEnCours.dateDebut,
              fruitsTransformesKg: 0, semaineRecolteId: null, volumeHuileL: vT,
              conditionnementId: cond.id, lotId: lR.id,
              tauxAcidite: lot.tauxAcidite || null, noteGout: lot.noteGout || null, noteOdeur: lot.noteOdeur || null, noteCouleur: lot.noteCouleur || null,
            });
            await this.modifierStock(this.siteProductionId, lR.id, cond.id, ligne.quantite);
            mouvementLignes.push({ lotId: lR.id, conditionnementId: cond.id, quantite: ligne.quantite });
            const comps = this.conditionnementComposants.filter(c => c.conditionnement_id === cond.id);
            for (const cp of comps) {
              const qteConso = ligne.quantite * cp.quantite;
              await this.ajusterStockFourniture(cp.article_fourniture_id, this.siteProductionId, -qteConso);
              await apiService.ajouter('mouvements_fournitures', {
                id: crypto.randomUUID(),
                type_id: cp.article_fourniture_id,
                site_id: this.siteProductionId,
                date: new Date().toISOString().slice(0, 10),
                dateCreation: new Date().toISOString(),
                type: 'sortie',
                quantite: qteConso,
                source: 'production',
                reference_id: semaineId,
                commentaire: `Consommation production semaine du ${this.semaineEnCours.dateDebut} (lot ${lot.numeroLot}, ${cond.nom})`
              }, { audit: true });
            }
          }
        }
        const mouvementId = await apiService.ajouter('mouvements', {
          type: 'production',
          date: new Date().toISOString().slice(0, 10),
          dateCreation: new Date().toISOString(),
          description: `Production semaine du ${this.semaineEnCours.dateDebut}`,
          statut: 'validé',
          siteId: this.siteProductionId,
          semaineId: semaineId
        });
        for (const ml of mouvementLignes) {
          await apiService.ajouter('mouvement_lignes', {
            mouvementId,
            lotId: ml.lotId,
            conditionnementId: ml.conditionnementId,
            quantite: ml.quantite,
            siteSource: null,
            siteDestination: this.siteProductionId
          });
        }
        await this.chargerDonnees();
        this.calculerSuiviTauxGlobal();
        if (this.ongletActif === 'mensuel') this.calculerRecapMensuel();
        alert('Semaine enregistrée');
      } catch (e) { console.error(e); alert('Erreur lors de l\'enregistrement'); }
    },
    async ajusterStockCarburant(tId, sId, d) {
      let st = await db.carburant_stocks.where({ carburant_type_id: tId, site_id: sId }).first();
      if (st) { st.quantite = Math.max(0, st.quantite + d); await db.carburant_stocks.update(st.id, st); }
      else if (d > 0) await db.carburant_stocks.add({ id: crypto.randomUUID(), carburant_type_id: tId, site_id: sId, quantite: d });
    },
    async modifierStock(sId, lId, cId, d) {
      if (!sId) return;
      let st = await db.stocks.where({ siteId: sId, lotId: lId, conditionnementId: cId }).first();
      if (st) { st.quantite = Math.max(0, st.quantite + d); await apiService.modifier('stocks', st.id, st); }
      else if (d > 0) await apiService.ajouter('stocks', { siteId: sId, lotId: lId, conditionnementId: cId, quantite: d });
    },
    async ajusterStockFourniture(aId, sId, d) {
      let st = this.stocksFournitures.find(s => s.article_id === aId && s.site_id === sId);
      if (st) { st.quantite = Math.max(0, st.quantite + d); await db.stocks_fournitures.update(st.id, { quantite: st.quantite }); }
      else if (d > 0) { const n = { id: crypto.randomUUID(), article_id: aId, site_id: sId, quantite: d }; await db.stocks_fournitures.add(n); this.stocksFournitures.push(n); }
    },
    async chargerConditionnementsDisponibles() {
      const sId = this.siteProductionId;
      if (!sId) { this.conditionnementsDisponibles = []; return; }
      const sS = this.stocksFournitures.filter(s => s.site_id === sId);
      this.conditionnementsDisponibles = this.conditionnements.map(cond => {
        const comps = this.conditionnementComposants.filter(c => c.conditionnement_id === cond.id);
        if (comps.length === 0) return { ...cond, max: Infinity };
        const max = Math.min(...comps.map(cp => {
          const s = sS.find(x => x.article_id === cp.article_fourniture_id);
          return (!s || s.quantite <= 0) ? 0 : Math.floor(s.quantite / cp.quantite);
        }));
        return { ...cond, max };
      }).filter(c => c.max > 0);
    },
    calculerSuiviTauxGlobal() {
      Promise.all([db.production_consommation.toArray(), db.production_lot.toArray()]).then(([cF, tL]) => {
        const lP = {}, cByP = {};
        for (const l of tL) (lP[l.semaineProdId] = lP[l.semaineProdId] || []).push(l);
        for (const c of cF) (cByP[c.semaineProdId] = cByP[c.semaineProdId] || []).push(c);
        const recs = this.semainesRecolte.filter(s => new Date(s.dateDebut).getFullYear() === this.anneeSuiviTaux);
        const result = [];
        for (const rec of recs) {
          const cR = cF.filter(c => c.semaineRecolteId === rec.id);
          if (!cR.length) { result.push({ semaineRecolteId: rec.id, dateDebut: rec.dateDebut, poidsRegimes: rec.poidsRegimesTotal || 0, huileTotale: 0, tauxGlobal: null, details: [] }); continue; }
          let hTL = 0, hTK = 0; const details = [];
          for (const c of cR) {
            const pF = c.fruitsTransformesKg || 0; if (!pF) continue;
            const cP = cByP[c.semaineProdId] || [];
            const tFP = cP.reduce((s, cc) => s + (cc.fruitsTransformesKg || 0), 0);
            if (!tFP) continue;
            const lP2 = lP[c.semaineProdId] || [];
            const hPL = lP2.reduce((s, l) => s + (l.volumeHuileL || 0), 0);
            const hA = (pF / tFP) * hPL;
            hTL += hA; hTK += hA * 0.9;
            const sP = this.semaines.find(s => s.id === c.semaineProdId);
            if (sP) details.push({ semaineProdId: c.semaineProdId, dateDebut: sP.dateDebut, huile: hA });
          }
          const t = rec.poidsRegimesTotal > 0 ? (hTK / rec.poidsRegimesTotal) * 100 : null;
          result.push({ semaineRecolteId: rec.id, dateDebut: rec.dateDebut, poidsRegimes: rec.poidsRegimesTotal || 0, huileTotale: hTL, tauxGlobal: t, details: details.sort((a, b) => new Date(a.dateDebut) - new Date(b.dateDebut)) });
        }
        this.suiviTauxGlobal = result.sort((a, b) => new Date(b.dateDebut) - new Date(a.dateDebut));
      });
    },

    calculerVolumeLot(lot) {
      return lot.conditionnementLignes.reduce((s, l) => {
        if (!l.conditionnementId || !l.quantite) return s;
        const c = this.conditionnements.find(x => x.id === l.conditionnementId);
        return s + (c ? l.quantite * c.capaciteL : 0);
      }, 0);
    },
    async supprimerSemaine(id) {
      try {
        const semaine = await db.semaines_production.get(id);
        if (!semaine) { alert('Semaine introuvable.'); return; }

        // === Vérification usages aval ===
        const lpCheck = await db.production_lot.where('semaineProdId').equals(id).toArray();
        const lotIds = [...new Set(lpCheck.map(l => l.lotId).filter(Boolean))];
        const usages = [];
        for (const lotId of lotIds) {
          // Mouvements postérieurs (livraison, transfert validé)
          const ml = await db.mouvement_lignes.where('lotId').equals(lotId).toArray();
          for (const line of ml) {
            const mvt = await db.mouvements.get(line.mouvementId);
            if (mvt && ['livraison', 'transfert'].includes(mvt.type) && mvt.statut === 'validé') {
              usages.push(`${mvt.type} — ${mvt.description || lotId}`);
            }
          }
          // Transferts confirmés
          const trLignes = await db.transfert_lignes.where('lotId').equals(lotId).toArray();
          for (const tl of trLignes) {
            const tr = await db.transferts.get(tl.transfertId);
            if (tr && tr.statut === 'confirmé') {
              usages.push(`Transfert ${tr.numero}`);
            }
          }
          // Reconditionnements postérieurs
          const reconds = await db.reconditionnements.where('lotId').equals(lotId).toArray();
          for (const r of reconds) {
            if (r.date && new Date(r.date) >= new Date(semaine.dateDebut)) {
              usages.push(`Reconditionnement du ${r.date}`);
            }
          }
        }
        if (usages.length > 0) {
          const uniqUsages = [...new Set(usages)];
          alert(
            "🚫 Suppression impossible.\n\n" +
            "Cette semaine de production a des lots utilisés en aval :\n\n• " +
            uniqUsages.slice(0, 8).join('\n• ') +
            (uniqUsages.length > 8 ? `\n• … et ${uniqUsages.length - 8} autre(s)` : '') +
            "\n\n→ Détachez d'abord ces documents (annuler livraisons, transférer/annuler transferts, etc.)."
          );
          return;
        }

        if (!confirm('Supprimer cette semaine de production ?')) return;
        if (!semaine) { alert('Semaine introuvable.'); return; }
        const lp = await db.production_lot.where('semaineProdId').equals(id).toArray();
        const lignesPourTrace = [];

        // 1. Reversal huile + fournitures + collecte pour trace
        const fournLignesPourTrace = [];
        for (const l of lp) {
          if (l.conditionnementId) {
            const c = this.conditionnements.find(x => x.id === l.conditionnementId);
            const q = Math.round(l.volumeHuileL / (c?.capaciteL || 1));
            const comps = this.conditionnementComposants.filter(x => x.conditionnement_id === c.id);
            for (const cp of comps) {
              const qteRetour = q * cp.quantite;
              await this.ajusterStockFourniture(cp.article_fourniture_id, this.siteProductionId, qteRetour);
              fournLignesPourTrace.push({ article_id: cp.article_fourniture_id, quantite: qteRetour });
            }
            await this.modifierStock(this.siteProductionId, l.lotId, c.id, -q);
            lignesPourTrace.push({ lotId: l.lotId, conditionnementId: l.conditionnementId, quantite: q });
          }
        }
        // Supprimer les anciens mouvements fournitures de production
        const oldFournMvts = await db.mouvements_fournitures
          .filter(fm => fm.source === 'production' && fm.reference_id === id)
          .toArray();
        for (const fm of oldFournMvts) await db.mouvements_fournitures.delete(fm.id);
        // Créer les mouvements d'annulation pour traçabilité
        for (const fl of fournLignesPourTrace) {
          await apiService.ajouter('mouvements_fournitures', {
            id: crypto.randomUUID(),
            type_id: fl.article_id,
            site_id: this.siteProductionId,
            date: new Date().toISOString().slice(0, 10),
            dateCreation: new Date().toISOString(),
            type: 'entree',
            quantite: fl.quantite,
            source: 'production_annulee',
            reference_id: id,
            commentaire: `Annulation production semaine du ${semaine.dateDebut}`
          }, { audit: true });
        }

        // 2. Reversal carburant : remettre en stock + tracer
        const oldCarbMvts = await db.carburant_mouvements
          .filter(cm => cm.source === 'production' && cm.reference_id === id)
          .toArray();
        for (const cm of oldCarbMvts) {
          await this.ajusterStockCarburant(cm.carburant_type_id, cm.site_id, cm.quantite);
          await db.carburant_mouvements.delete(cm.id);
          await apiService.ajouter('carburant_mouvements', {
            id: crypto.randomUUID(),
            carburant_type_id: cm.carburant_type_id,
            site_id: cm.site_id,
            date: new Date().toISOString().slice(0, 10),
            type: 'entree',
            quantite: cm.quantite,
            utilisation_id: cm.utilisation_id || null,
            source: 'production_annulee',
            reference_id: id
          }, { audit: true });
        }

        // 3. Supprimer l'ancien mouvement production (+ lignes éventuelles)
        const oldProdMvts = await db.mouvements
          .where('description').equals(`Production semaine du ${semaine.dateDebut}`)
          .toArray();
        for (const m of oldProdMvts) {
          const oldLines = await db.mouvement_lignes.where('mouvementId').equals(m.id).toArray();
          for (const ln of oldLines) await db.mouvement_lignes.delete(ln.id);
          await db.mouvements.delete(m.id);
        }

        // 4. Créer le mouvement de traçabilité « production_annulee »
        if (lignesPourTrace.length > 0) {
          const mouvementId = await apiService.ajouter('mouvements', {
            type: 'production_annulee',
            date: new Date().toISOString().slice(0, 10),
            dateCreation: new Date().toISOString(),
            description: `Annulation production semaine du ${semaine.dateDebut}`,
            statut: 'validé',
            siteId: this.siteProductionId,
            semaineId: id
          });
          for (const ml of lignesPourTrace) {
            await apiService.ajouter('mouvement_lignes', {
              mouvementId,
              lotId: ml.lotId,
              conditionnementId: ml.conditionnementId,
              quantite: ml.quantite,
              siteSource: this.siteProductionId,
              siteDestination: null
            });
          }
        }

        // 5. Suppression des données de production (inchangé)
        await db.production_consommation.where('semaineProdId').equals(id).delete();
        await db.production_consommation_carburant.where('semaineProdId').equals(id).delete();
        await db.production_lot.where('semaineProdId').equals(id).delete();
        await apiService.supprimer('semaines_production', id, { audit: true });
        await this.chargerDonnees();
        this.calculerSuiviTauxGlobal();
        alert('Semaine supprimée');
      } catch (e) { console.error(e); alert('Erreur lors de la suppression'); }
    },
    modifierSemaine(s) {
      // 1) Basculer sur l'onglet Saisie
      this.ongletActif = 'saisie';
      // 2) Ajouter la semaine au sélecteur si elle n'y est pas (semaine ancienne)
      if (!this.semainesDisponibles.some(w => w.dateDebut === s.dateDebut)) {
        this.semainesDisponibles = [
          ...this.semainesDisponibles,
          { dateDebut: s.dateDebut, label: this.formatDate(s.dateDebut) },
        ].sort((a, b) => new Date(a.dateDebut) - new Date(b.dateDebut));
      }
      // 3) Déclencher le chargement via le watcher
      this.semaineSelectionnee = s.dateDebut;
      // 4) Scroller vers le formulaire une fois qu'il est monté
      const tryScroll = (attempts = 30) => {
        this.$nextTick(() => {
          const el = this.$refs.formulaireProduction;
          if (el) {
            el.scrollIntoView({ behavior: 'smooth', block: 'start' });
          } else if (attempts > 0) {
            setTimeout(() => tryScroll(attempts - 1), 50);
          }
        });
      };
      tryScroll();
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
      const consos = await db.production_consommation.toArray();
      const recoltes = this.semainesRecolte;
      const semainesProdAll = await db.semaines_production.toArray();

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
        const debutStr = `${annee}-${pad2(m)}-01`;
        const dernierJour = new Date(annee, m, 0).getDate();
        const finStr = `${annee}-${pad2(m)}-${pad2(dernierJour)}`;

        // Huile produite : lots dont date dans le mois
        const lotsM = lots.filter(l => l.date >= debutStr && l.date <= finStr);
        const huileL = lotsM.reduce((s, l) => s + (l.volumeHuileL || 0), 0);

        // Fruits transformés : semaines de PRODUCTION dont le lundi est dans le mois
        const semProdMois = semainesProdAll
          .filter(s => s.dateDebut >= debutStr && s.dateDebut <= finStr)
          .map(s => s.id);
        const semProdSet = new Set(semProdMois);
        const cM = consos.filter(c => semProdSet.has(c.semaineProdId));
        const fruitsKg = cM.reduce((s, c) => s + (c.fruitsTransformesKg || 0), 0);

        // Régimes : semaines de récolte dont dateDebut dans le mois
        const recM = recoltes.filter(r => r.dateDebut >= debutStr && r.dateDebut <= finStr);
        const regimesKg = recM.reduce((s, r) => s + (r.poidsRegimesTotal || 0), 0);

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

        // ★ Liste des semaines de PRODUCTION du mois (pour dépliage)
        const semP = semainesProdAll
          .filter(s => s.dateDebut >= debutStr && s.dateDebut <= finStr)
          .sort((a, b) => new Date(a.dateDebut) - new Date(b.dateDebut));
        const semaines = semP.map(s => {
          const lotsS = lots.filter(l => l.semaineProdId === s.id);
          const huileS = lotsS.reduce((a, l) => a + (l.volumeHuileL || 0), 0);
          const cS = consos.filter(c => c.semaineProdId === s.id);
          const fruitsS = cS.reduce((a, c) => a + (c.fruitsTransformesKg || 0), 0);
          return {
            id: s.id,
            dateDebut: s.dateDebut,
            huileL: huileS,
            fruitsKg: fruitsS,
            tauxExtraction: fruitsS > 0 ? (huileS * 0.9 / fruitsS) * 100 : null,
          };
        });

        recap.push({
          mois: m,
          moisLabel: moisNoms[m - 1],
          huileL,
          fruitsKg,
          tauxExtraction: fruitsKg > 0 ? (huileL * 0.9 / fruitsKg) * 100 : null,
          regimesKg,
          huileAttribueeKg,
          tauxGlobal: regimesKg > 0 ? (huileAttribueeKg / regimesKg) * 100 : null,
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
.entry-row { display: flex; gap: 0.5rem; align-items: center; margin-bottom: 0.4rem; }
.entry-row > .form-control, .entry-row > .form-select { flex: 1 1 auto; min-width: 0; }
.entry-row > .btn { flex-shrink: 0; padding: 0.25rem 0.55rem; }

/* Variante avec labels au-dessus des champs */
.entry-row.entry-row-labeled { align-items: flex-end; margin-bottom: 0.75rem; }
.entry-row.entry-row-labeled > .entry-field { flex: 1 1 0; min-width: 0; }
.entry-row.entry-row-labeled > .entry-field-auto { flex: 0 0 auto; }
.entry-row.entry-row-labeled .form-label { font-size: 0.75rem; }
.day-block { border-bottom: 1px solid #e9ecef; }
.day-block:last-child { border-bottom: 0; }
.day-header { border: 0; background: transparent; transition: background 0.15s; }
.day-header:hover { background: #f8f9fa !important; }
.lot-block { border-bottom: 1px solid #e9ecef; }
.lot-block:last-child { border-bottom: 0; }
.lot-header { border: 0; background: transparent; transition: background 0.15s; cursor: pointer; }
.lot-header:hover { background: #f8f9fa !important; }
.sub-section { border-left: 3px solid #e9ecef; padding-left: 0.75rem; }
.table td { vertical-align: middle; padding: 0.6rem 0.5rem; }
.table th { vertical-align: middle; }
</style>