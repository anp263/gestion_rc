<template>
  <div class="container-fluid">
    <h2 class="mb-4" style="color: #ED1C24;">Gestion Bancaire</h2>

    <ul class="nav nav-tabs mb-3">
      <li class="nav-item">
        <a class="nav-link" :class="{ active: ongletActif === 'ecritures' }" href="#" @click.prevent="ongletActif = 'ecritures'; chargerToutesLesEcritures()">
          <i class="bi bi-list-ul"></i> Écritures bancaires
        </a>
      </li>
      <li class="nav-item">
        <a class="nav-link" :class="{ active: ongletActif === 'imports' }" href="#" @click.prevent="ongletActif = 'imports'">
          <i class="bi bi-upload"></i> Imports CSV
        </a>
      </li>
    </ul>

    <!-- ONGLET ÉCRITURES -->
    <div v-show="ongletActif === 'ecritures'">
      <div class="card mb-3">
        <div class="card-body">
          <div class="row align-items-end">
            <div class="col-md-3">
              <label>Compte bancaire</label>
              <select class="form-select" v-model="compteActifId" @change="chargerToutesLesEcritures">
                <option v-for="c in comptes" :key="c.id" :value="c.id">{{ c.nom }} ({{ c.devise }})</option>
              </select>
            </div>
            <div class="col-md-3">
              <label>Filtrer par poste</label>
              <select class="form-select" v-model="filtrePosteId" @change="chargerToutesLesEcritures">
                <option value="">Tous les postes</option>
                <option value="non_attribue">⚠ Non attribués</option>
                <option v-for="p in postesBudget" :key="p.id" :value="p.id">{{ p.nom }}</option>
              </select>
            </div>
            <div class="col-md-3">
              <label>Statut</label>
              <select class="form-select" v-model="filtreStatut" @change="chargerToutesLesEcritures">
                <option value="">Tous</option>
                <option value="brouillon">Brouillon</option>
                <option value="valide">Validé</option>
              </select>
            </div>
            <div class="col-md-3">
              <button class="btn btn-success w-100" @click="sauvegarderAttributions" :disabled="!aDesModifications">
                <i class="bi bi-save"></i> Enregistrer les modifications
              </button>
            </div>
          </div>
        </div>
      </div>

      <div class="card">
        <div class="card-body p-0">
          <div class="table-responsive">
            <table class="table table-hover table-sm mb-0">
              <thead class="table-light">
                <tr>
                  <th>Date</th>
                  <th>Libellé</th>
                  <th>Type</th>
                  <th class="text-end">Montant</th>
                  <th>Poste budgétaire</th>
                  <th>Sous-budget</th>
                  <th>Caisse (si retrait/dépôt)</th>
                  <th>Statut</th>
                  <th>Rapprochement</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="mvt in ecrituresBancairesFiltrees" :key="mvt.id" :class="!mvt.poste_id ? 'table-warning' : ''">
                  <td>{{ formatDate(mvt.date_operation) }}</td>
                  <td>{{ mvt.libelle }}</td>
                  <td>
                    <span class="badge" :class="mvt.type === 'credit' ? 'bg-success' : 'bg-danger'">
                      {{ mvt.type === 'credit' ? 'Crédit' : 'Débit' }}
                    </span>
                  </td>
                  <td class="text-end fw-bold">{{ formatMontant(mvt.montant, mvt.devise) }} {{ mvt.devise }}</td>
                  <td>
                    <select class="form-select form-select-sm" v-model="mvt.poste_id" @change="onPosteChange(mvt)">
                      <option value="">-- Non attribué --</option>
                      <option v-for="p in postesFiltresParType(mvt.type)" :key="p.id" :value="p.id">{{ p.nom }}</option>
                    </select>
                  </td>
                  <td>
                    <select class="form-select form-select-sm" v-model="mvt.sousBudgetId" @change="aDesModifications = true">
                      <option value="">-- Non attribué --</option>
                      <option v-for="sb in sousBudgets" :key="sb.id" :value="sb.id">{{ sb.nom }}</option>
                    </select>
                  </td>
                  <td>
                    <select class="form-select form-select-sm" v-model="mvt.caisse_id" :disabled="!isRetraitOuDepot(mvt.poste_id)" @change="onCaisseChange(mvt)">
                      <option value="">-- Aucune --</option>
                      <option v-for="c in caisses" :key="c.id" :value="c.id">{{ c.nom }}</option>
                    </select>
                  </td>
                  <td>
                    <span class="badge" :class="mvt.statut === 'valide' ? 'bg-success' : 'bg-secondary'">{{ mvt.statut }}</span>
                  </td>
                  <td>
                    <template v-if="mvt.estTransfertInterne">
                      <span v-if="mvt.pairedCaisseMvtId" class="badge bg-success">🔗 Apparié</span>
                      <template v-else>
                        <span v-if="(rapprochementInfos[mvt.id]?.candidatesCount || 0) > 1" class="badge bg-warning text-dark">⚠ Ambigu</span>
                        <span v-else-if="(rapprochementInfos[mvt.id]?.candidatesCount || 0) === 0" class="badge bg-danger">❌ Non apparié</span>
                        <span v-else class="badge bg-info">Candidat unique</span>
                        <button class="btn btn-sm btn-outline-primary ms-1" @click="ouvrirModalAppariement(mvt)" title="Apparier manuellement">
                          <i class="bi bi-link-45deg"></i>
                        </button>
                      </template>
                    </template>
                    <span v-else class="text-muted">—</span>
                  </td>
                </tr>
                <tr v-if="ecrituresBancairesFiltrees.length === 0">
                  <td colspan="8" class="text-center py-3 text-muted">Aucune écriture trouvée.</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>

    <!-- ONGLET IMPORTS (Ancien contenu) -->
    <div v-show="ongletActif === 'imports'">
    <div class="card mb-3">
      <div class="card-body">
        <div class="row">
          <div class="col-md-3">
            <label>Compte bancaire</label>
            <select class="form-select" v-model="compteActifId" @change="chargerImports">
              <option v-for="c in comptes" :key="c.id" :value="c.id">{{ c.nom }} ({{ c.devise }})</option>
            </select>
          </div>
          <div class="col-md-3">
            <label>Semaine</label>
            <select class="form-select" v-model="semaineId" @change="chargerMouvements">
              <option v-for="s in semaines" :key="s.id" :value="s.id">{{ formatDate(s.dateDebut) }} → {{ formatDate(s.dateFin) }}</option>
            </select>
          </div>
          <div class="col-md-3">
            <button class="btn btn-primary mt-4" @click="ouvrirImport">Importer CSV</button>
          </div>
        </div>
      </div>
    </div>

    <div class="card mb-3">
      <div class="card-header">Imports existants</div>
      <div class="card-body">
        <table class="table table-sm">
          <thead><tr><th>Date import</th><th>Fichier</th><th>Statut</th><th>Actions</th></tr></thead>
          <tbody>
            <tr v-for="imp in imports" :key="imp.id">
              <td>{{ formatDate(imp.date_import) }}</td>
              <td>{{ imp.nom_fichier }}</td>
              <td>{{ imp.statut }}</td>
              <td><button class="btn btn-sm btn-info" @click="editerImport(imp)">Détails</button></td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
    </div>
    <!-- ═══ Fin ONGLET Imports ═══ -->

    <!-- Modal d'import CSV -->
    <div v-if="showImportModal" class="modal" style="display: block; background: rgba(0,0,0,0.5);">
      <div class="modal-dialog modal-lg">
        <div class="modal-content">
          <div class="modal-header">
            <h5 class="modal-title">Importer un relevé CSV</h5>
            <button type="button" class="btn-close" @click="showImportModal = false"></button>
          </div>
          <div class="modal-body">
            <div class="row mb-3">
              <div class="col-md-6">
                <label>Fichier CSV</label>
                <input type="file" class="form-control" @change="onFileChange" accept=".csv">
              </div>
              <div class="col-md-3">
                <label>Ligne des en-têtes</label>
                <input type="number" class="form-control" v-model.number="ligneEnTete" min="0" max="20" @change="genererApercu">
                <small class="text-muted">0 = pas d'en-tête</small>
              </div>
              <div class="col-md-3">
                <label>Nombre de lignes à importer</label>
                <input type="number" class="form-control" v-model.number="nbLignes" min="1">
                <small class="text-muted">Laissez 0 pour tout importer</small>
              </div>
            </div>

            <div v-if="colonnesFichier.length">
              <h6>Mapping des colonnes</h6>
              <div class="row mb-2" v-for="(col, idx) in colonnesFichier" :key="idx">
                <div class="col-md-4">{{ col }}</div>
                <div class="col-md-6">
                  <select class="form-select" v-model="mapping[col]">
                    <option value="">-- Ignorer --</option>
                    <option value="date_operation">Date opération</option>
                    <option value="date_valeur">Date valeur</option>
                    <option value="libelle">Désignation / Libellé</option>
                    <option value="montant_credit">Montant crédit</option>
                    <option value="montant_debit">Montant débit</option>
                    <option value="solde">Solde</option>
                  </select>
                </div>
              </div>
              <button class="btn btn-primary" @click="previsualiser">Prévisualiser</button>
            </div>

            <div v-if="lignesApercu.length" class="mt-3">
              <h6>Aperçu ({{ lignesApercu.length }} lignes)</h6>
              <div class="table-responsive">
                <table class="table table-sm">
                  <thead>
                    <tr><th>Date op.</th><th>Date valeur</th><th>Libellé</th><th>Montant</th><th>Devise</th><th>Type</th><th>Solde</th></tr>
                  </thead>
                  <tbody>
                    <tr v-for="l in lignesApercu" :key="l.index">
                      <td>{{ l.date_op }}</td>
                      <td>{{ l.date_val }}</td>
                      <td>{{ l.libelle }}</td>
                      <td>{{ formatMontant(l.montant, deviseCompte) }}</td>
                      <td>{{ deviseCompte }}</td>
                      <td>{{ l.type === 'credit' ? 'Crédit' : 'Débit' }}</td>
                      <td>{{ l.solde }}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <button class="btn btn-success" @click="validerImport">Importer ces lignes</button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Modal d'édition d'import (affectation des postes) -->
    <div v-if="showEditionImport" class="modal" style="display: block; background: rgba(0,0,0,0.5);">
      <div class="modal-dialog modal-xl">
        <div class="modal-content">
          <div class="modal-header">
            <h5 class="modal-title">Affectation des postes - Import du {{ formatDate(importEnCours.date_import) }}</h5>
            <button type="button" class="btn-close" @click="showEditionImport = false"></button>
          </div>
          <div class="modal-body">
            <div class="table-responsive">
              <table class="table table-bordered table-sm">
                <thead>
                  <tr>
                    <th>Date op.</th><th>Date valeur</th><th>Libellé</th><th>Montant</th><th>Devise</th><th>Type</th>
                    <th>Poste budgétaire</th><th>Caisse (si retrait/dépôt)</th><th>Vérification</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="(mvt, idx) in mouvementsTemp" :key="idx">
                    <td>{{ formatDate(mvt.date_operation) }}</td>
                    <td>{{ formatDate(mvt.date_valeur) }}</td>
                    <td>{{ mvt.libelle }}</td>
                    <td>{{ formatMontant(mvt.montant, mvt.devise) }}</td>
                    <td>{{ mvt.devise }}</td>
                    <td>{{ mvt.type === 'credit' ? 'Crédit' : 'Débit' }}</td>
                    <td>
                      <select class="form-select" v-model="mvt.poste_id" @change="verifierMouvement(mvt)">
                        <option value="">-- Sélectionner --</option>
                        <option v-for="p in postesBudget" :key="p.id" :value="p.id">{{ p.nom }} {{ p.systeme ? '(système)' : '' }}</option>
                      </select>
                    </td>
                    <td>
                      <select class="form-select" v-model="mvt.caisse_id" :disabled="!isRetraitOuDepot(mvt.poste_id)">
                        <option value="">-- Aucune --</option>
                        <option v-for="c in caisses" :key="c.id" :value="c.id">{{ c.nom }}</option>
                      </select>
                    </td>
                    <td>
                      <span v-if="mvt.verification === 'ok'" class="text-success">✓ OK</span>
                      <span v-else-if="mvt.verification === 'warning'" class="text-warning">⚠ Avertissement</span>
                      <span v-else class="text-danger">✗ Non vérifié</span>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
            <!-- Panneau de vérification du solde -->
            <div class="card mt-3" :class="ecartSolde === 0 ? 'border-success' : 'border-warning'">
              <div class="card-header" :class="ecartSolde === 0 ? 'bg-success text-white' : 'bg-warning text-dark'">
                <strong>
                  <i class="bi" :class="ecartSolde === 0 ? 'bi-check-circle-fill' : 'bi-exclamation-triangle-fill'"></i>
                  Vérification du solde
                </strong>
              </div>
              <div class="card-body">
                <div class="row align-items-center g-3">
                  <div class="col-md-4">
                    <small class="text-muted d-block">Solde calculé (import)</small>
                    <span class="fs-5 fw-bold">{{ formatMontant(soldeCalcule, deviseCompte) }} {{ deviseCompte }}</span>
                  </div>
                  <div class="col-md-4">
                    <small class="text-muted d-block">Solde du relevé bancaire</small>
                    <div class="input-group input-group-sm">
                      <input type="text" class="form-control" v-model="soldeReleveSaisi"
                             @change="updateSoldeReleve"
                             :disabled="verificationIgnoree">
                      <span class="input-group-text">{{ deviseCompte }}</span>
                    </div>
                  </div>
                  <div class="col-md-4 text-end">
                    <small class="text-muted d-block">Écart</small>
                    <span class="fs-5 fw-bold" :class="ecartSolde === 0 ? 'text-success' : 'text-danger'">
                      {{ ecartSolde > 0 ? '+' : '' }}{{ formatMontant(ecartSolde, deviseCompte) }} {{ deviseCompte }}
                    </span>
                  </div>
                </div>
                <div v-if="ecartSolde !== 0 && !verificationIgnoree" class="alert alert-warning mt-3 mb-0">
                  <i class="bi bi-info-circle"></i>
                  Le solde calculé ne correspond pas au solde du relevé. Vérifiez qu'il ne manque pas de lignes dans l'import.
                  <button class="btn btn-sm btn-outline-secondary ms-2" @click="verificationIgnoree = true">
                    Ignorer cette vérification
                  </button>
                </div>
                <div v-else-if="verificationIgnoree" class="alert alert-secondary mt-3 mb-0">
                  <i class="bi bi-info-circle"></i>
                  Vérification ignorée. Vous pouvez valider l'import.
                  <button class="btn btn-sm btn-outline-secondary ms-2" @click="verificationIgnoree = false">
                    Rétablir la vérification
                  </button>
                </div>
              </div>
            </div>

            <!-- Bouton de validation -->
            <div class="mt-3">
              <button class="btn btn-primary" 
                      @click="validerAffectation" 
                      :disabled="!affectationComplete || (ecartSolde !== 0 && !verificationIgnoree)">
                <i class="bi bi-check-circle"></i> Valider l'import
              </button>
              <small v-if="!affectationComplete" class="text-muted ms-2">
                Attribuez un poste à toutes les lignes pour continuer.
              </small>
              <small v-else-if="ecartSolde !== 0 && !verificationIgnoree" class="text-muted ms-2">
                Acceptez ou ignorez l'écart de solde pour continuer.
              </small>
            </div>
          </div>
        </div>
      </div>
    </div>
        <!-- Modal appariement manuel -->
    <div v-if="showPairingModal" class="modal" style="display: block; background: rgba(0,0,0,0.5);">
      <div class="modal-dialog modal-lg">
        <div class="modal-content">
          <div class="modal-header">
            <h5 class="modal-title">Apparier le mouvement bancaire</h5>
            <button type="button" class="btn-close" @click="showPairingModal = false"></button>
          </div>
          <div class="modal-body">
            <p v-if="pairingMvt">
              <strong>{{ formatDate(pairingMvt.date_operation) }}</strong> — {{ pairingMvt.libelle }} —
              {{ formatMontant(pairingMvt.montant, pairingMvt.devise) }} {{ pairingMvt.devise }}
            </p>
            <table class="table table-sm" v-if="pairingCandidates.length">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Sous-caisse</th>
                  <th class="text-end">Montant</th>
                  <th class="text-end">Devise</th>
                  <th>Semaine</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="c in pairingCandidates" :key="c.id">
                  <td>{{ formatDate(c.date) }}</td>
                  <td>{{ c.sousCaisseId }}</td>
                  <td class="text-end">{{ formatMontant(c.montant, c.devise) }}</td>
                  <td class="text-end">{{ c.devise }}</td>
                  <td>{{ c.semaineId }}</td>
                  <td>
                    <button class="btn btn-sm btn-success" @click="confirmerAppariement(c)">Apparier</button>
                  </td>
                </tr>
              </tbody>
            </table>
            <div v-else class="alert alert-warning">Aucun mouvement caisse candidat trouvé.</div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { db } from '../db';
import Papa from 'papaparse';
import { convertirMontants } from '../utils/taux';
import { hasPermission } from '../utils/permissions';
import apiService from '../services/api';

export default {
  name: 'Banque',
  data() {
    return {
      comptes: [],
      semaines: [],
      compteActifId: null,
      semaineId: null,
      imports: [],
      mouvementsBancaires: [],
      showImportModal: false,
      showEditionImport: false,
      importEnCours: null,
      colonnesFichier: [],
      mapping: {},
      fichierData: null,
      ligneEnTete: 1,
      nbLignes: 0, // 0 = tout importer
      lignesApercu: [],
      deviseCompte: '',
      mouvementsTemp: [],
      postesBudget: [],
      caisses: [],
      sousBudgets: [],
      soldeCalcule: 0,
      soldeReleve: 0,
      verificationIgnoree: false,
      soldeReleveSaisi: '',
      ongletActif: 'ecritures',
      ecrituresBancaires: [],
      filtrePosteId: '',
      filtreStatut: '',
      aDesModifications: false,
      rapprochementInfos: {},
      showPairingModal: false,
      pairingMvt: null,
      pairingCandidates: [],
    };
  },
  computed: {
    affectationComplete() {
      return this.mouvementsTemp.every(m => m.poste_id);
    },
    ecartSolde() {
      return Math.round((this.soldeCalcule - this.soldeReleve) * 100) / 100;
    },
    ecrituresBancairesFiltrees() {
      if (!this.ecrituresBancaires) return [];
      let result = this.ecrituresBancaires;
      if (this.filtreStatut) result = result.filter(m => m.statut === this.filtreStatut);
      if (this.filtrePosteId === 'non_attribue') result = result.filter(m => !m.poste_id);
      else if (this.filtrePosteId) result = result.filter(m => m.poste_id === this.filtrePosteId);
      return [...result].sort((a, b) => new Date(b.date_operation) - new Date(a.date_operation));
    }
  },
  async mounted() {
    const user = JSON.parse(localStorage.getItem('currentUser') || '{}');
    const peutAcceder = await hasPermission(user, 'banque', 'lecture');
    if (!peutAcceder) {
      this.$router.push('/');
      return;
    }
    await this.chargerComptes();
    await this.chargerSemaines();
    await this.chargerPostes();
    await this.chargerCaisses();
    await this.chargerSousBudgets();
    if (this.comptes.length > 0) {
      this.compteActifId = this.comptes[0].id;
      await this.chargerToutesLesEcritures();
    }
  },
  methods: {
    formatDate(dateStr) { return dateStr ? new Date(dateStr).toLocaleDateString('fr-FR') : ''; },
    formatMontant(montant, devise) {
    if (montant === undefined || montant === null) return '0';
    if (devise === 'CDF') {
        let formatted = new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 0, useGrouping: true }).format(Math.round(montant));
        return formatted.replace(/\s/g, "'");
    } else {
        let formatted = new Intl.NumberFormat('fr-FR', { minimumFractionDigits: 1, maximumFractionDigits: 1, useGrouping: true }).format(montant);
        return formatted.replace(/\s/g, "'");
    }
    },
    async chargerComptes() { this.comptes = await db.comptes_bancaires.toArray(); },
    async chargerSemaines() { this.semaines = await db.semaines_caisse.toArray(); },
    async chargerPostes() { this.postesBudget = await db.postes_budgetaires.toArray(); },
    async chargerCaisses() { this.caisses = await db.caisses.toArray(); },
    async chargerSousBudgets() {
      try {
        this.sousBudgets = await db.sous_budgets.filter(r => !r.deleted_at).toArray() || [];
      } catch (e) {
        console.warn('[Banque] Chargement sous-budgets échoué', e);
        this.sousBudgets = [];
      }
    },
    async getSousBudgetAutoBanque(posteId, caisseId, dateMvt) {
      try {
        if (!posteId) return '';
        const poste = this.postesBudget.find(p => p.id === posteId);
        if (!poste) return '';
        const estSalaire = (poste.nom || '').startsWith('Salaire - ');
        if (poste.systeme && !estSalaire) return '';

        const annee = dateMvt ? new Date(dateMvt).getFullYear() : new Date().getFullYear();

        // 1. Sous-budget dont le montant alloué = budget total du poste
        try {
          const versions = await db.budget_versions
            .where('annee').equals(annee)
            .sortBy('version');
          if (versions.length > 0) {
            const baseVersion = versions.find(v => v.estBase) || versions[versions.length - 1];
            const budgetPoste = baseVersion.donnees?.[posteId] || [];
            const totalBudget = budgetPoste.reduce((s, v) => s + (Number(v) || 0), 0);

            if (totalBudget > 0) {
              const reps = await db.budget_repartitions
                .where('[annee+posteId]')
                .equals([annee, posteId])
                .toArray();
              const nonZero = reps.filter(r => (r.montant || 0) > 0);
              if (nonZero.length === 1 && Math.abs((nonZero[0].montant || 0) - totalBudget) < 0.01) {
                return nonZero[0].sousBudgetId || '';
              }
            }
          }
        } catch (e) { /* ignore */ }

        // 2. Caisse (retrait/dépôt uniquement)
        if (caisseId) {
          const c = this.caisses.find(c => c.id === caisseId);
          if (c?.sousBudgetId) return c.sousBudgetId;
        }
        return '';
      } catch (e) {
        console.warn('[getSousBudgetAutoBanque] Erreur', e);
        return '';
      }
    },
    async onCaisseChange(mvt) {
      this.aDesModifications = true;
      const sbId = await this.getSousBudgetAutoBanque(mvt.poste_id, mvt.caisse_id, mvt.date_operation);
      mvt.sousBudgetId = sbId || '';
    },
    async chargerImports() { this.imports = await db.imports_bancaires.where('compte_id').equals(this.compteActifId).toArray(); },
    async chargerMouvements() { this.mouvementsBancaires = await db.mouvements_bancaires.where({ compte_id: this.compteActifId, semaine_id: this.semaineId }).toArray(); },
    ouvrirImport() { this.showImportModal = true; this.colonnesFichier = []; this.mapping = {}; this.lignesApercu = []; this.fichierData = null; this.ligneEnTete = 1; this.nbLignes = 0; },
    onFileChange(event) {
      const file = event.target.files[0];
      if (!file) return;
      Papa.parse(file, {
        encoding: "UTF-8",
        complete: (results) => {
            this.fichierData = results.data;
            this.genererApercu();
        }
        });
    },
    genererApercu() {
    if (!this.fichierData || this.fichierData.length === 0) return;
    const headerIndex = this.ligneEnTete - 1;
    if (this.ligneEnTete === 0 || headerIndex < 0 || headerIndex >= this.fichierData.length) {
        const maxCols = Math.max(...this.fichierData.slice(0, 5).map(row => row.length));
        this.colonnesFichier = Array.from({ length: maxCols }, (_, i) => `Col${i+1}`);
    } else {
        this.colonnesFichier = this.fichierData[headerIndex];
    }
    const debutData = headerIndex + 1;
    let lignesData = this.fichierData.slice(debutData);
    if (this.nbLignes > 0) lignesData = lignesData.slice(0, this.nbLignes);

    const dateOpCol = Object.keys(this.mapping).find(k => this.mapping[k] === 'date_operation');
    const dateValCol = Object.keys(this.mapping).find(k => this.mapping[k] === 'date_valeur');
    const libelleCol = Object.keys(this.mapping).find(k => this.mapping[k] === 'libelle');
    const creditCol = Object.keys(this.mapping).find(k => this.mapping[k] === 'montant_credit');
    const debitCol = Object.keys(this.mapping).find(k => this.mapping[k] === 'montant_debit');
    const soldeCol = Object.keys(this.mapping).find(k => this.mapping[k] === 'solde'); // ← ajout

    this.lignesApercu = lignesData.slice(0, 10).map((row, idx) => {
        let date_op = dateOpCol ? row[this.colonnesFichier.indexOf(dateOpCol)] : '';
        let date_val = dateValCol ? row[this.colonnesFichier.indexOf(dateValCol)] : '';
        let libelle = libelleCol ? row[this.colonnesFichier.indexOf(libelleCol)] : '';
        let credit = creditCol ? parseFloat((row[this.colonnesFichier.indexOf(creditCol)] || '0').replace(',', '.')) : 0;
        let debit = debitCol ? parseFloat((row[this.colonnesFichier.indexOf(debitCol)] || '0').replace(',', '.')) : 0;
        let montant = credit || debit;
        let type = credit ? 'credit' : 'debit';
        let solde = soldeCol ? parseFloat(row[this.colonnesFichier.indexOf(soldeCol)]) : null;
        return { index: idx, date_op, date_val, libelle, montant, type, solde };
    });
    if (soldeCol && lignesData.length) {
        const derniere = lignesData[lignesData.length-1];
        this.soldeReleve = parseFloat(derniere[this.colonnesFichier.indexOf(soldeCol)]);
    }
    },
    previsualiser() { this.genererApercu(); },
    async validerImport() {
      const headerIndex = this.ligneEnTete - 1;
      const headers = (this.ligneEnTete !== 0 && headerIndex >=0 && headerIndex < this.fichierData.length) ? this.fichierData[headerIndex] : [];
      const debutData = headerIndex + 1;
      let lignesData = this.fichierData.slice(debutData);
      if (this.nbLignes > 0) lignesData = lignesData.slice(0, this.nbLignes);
      
      // Extraire le solde final du CSV (dernière ligne avec valeur de solde non vide)
      let soldeReleveFinal = null;
      const soldeCol = Object.keys(this.mapping).find(k => this.mapping[k] === 'solde');
      if (soldeCol) {
        for (let i = lignesData.length - 1; i >= 0; i--) {
          const idxSolde = headers.length ? headers.indexOf(soldeCol) : -1;
          if (idxSolde >= 0) {
            const val = parseFloat((lignesData[i][idxSolde] || '').replace(',', '.'));
            if (!isNaN(val)) { soldeReleveFinal = val; break; }
          }
        }
      }

      const importId = await db.imports_bancaires.add({
        id: crypto.randomUUID(),
        compte_id: this.compteActifId,
        semaine_id: this.semaineId,
        date_import: new Date().toISOString(),
        nom_fichier: 'import.csv',
        statut: 'brouillon',
        solde_releve_final: soldeReleveFinal    // ← AJOUT
      });
      
      const mouvements = [];
      for (let row of lignesData) {
        const getVal = (field) => {
          const colKey = Object.keys(this.mapping).find(k => this.mapping[k] === field);
          if (!colKey) return '';
          const idx = headers.length ? headers.indexOf(colKey) : -1;
          return idx >=0 ? row[idx] : '';
        };
        const date_op = getVal('date_operation');
        const date_val = getVal('date_valeur');
        const libelle = getVal('libelle');
        const credit = parseFloat((getVal('montant_credit') || '0').replace(',', '.')) || 0;
        const debit = parseFloat((getVal('montant_debit') || '0').replace(',', '.')) || 0;
        const montant = credit || debit;
        const type = credit ? 'credit' : 'debit';
        mouvements.push({
          id: crypto.randomUUID(),
          import_id: importId,
          compte_id: this.compteActifId,
          date_operation: date_op,
          date_valeur: date_val,
          libelle: libelle,
          montant: montant,
          devise: this.comptes.find(c => c.id === this.compteActifId).devise,
          type: type,
          poste_id: null,
          caisse_id: null,
          statut: 'brouillon',
          verification: 'pending'
        });
      }
      await db.mouvements_bancaires.bulkAdd(mouvements);
      this.showImportModal = false;
      this.editerImport({ id: importId });
    },
    async editerImport(imp) {
      this.importEnCours = imp;
      this.mouvementsTemp = await db.mouvements_bancaires.where('import_id').equals(imp.id).toArray();
      const compte = this.comptes.find(c => c.id === this.compteActifId);
      
      // Calcul du solde théorique après import
      const mouvementsPrecedents = await db.mouvements_bancaires.where({ compte_id: this.compteActifId, statut: 'valide' }).toArray();
      let solde = compte.solde_initial;
      for (let m of mouvementsPrecedents) {
        if (m.type === 'credit') solde += m.montant;
        else solde -= m.montant;
      }
      for (let m of this.mouvementsTemp) {
        if (m.type === 'credit') solde += m.montant;
        else solde -= m.montant;
      }
      this.soldeCalcule = solde;
      
      // Récupération automatique du solde relevé (stocké lors de l'import)
      this.soldeReleve = imp.solde_releve_final !== undefined && imp.solde_releve_final !== null
        ? imp.solde_releve_final
        : solde;  // fallback : considérer égaux si pas d'info
      this.soldeReleveSaisi = this.soldeReleve.toString().replace('.', ',');
      this.verificationIgnoree = false;
      
      this.showEditionImport = true;
    },
    updateSoldeReleve() {
      const val = parseFloat((this.soldeReleveSaisi || '').replace(',', '.'));
      if (!isNaN(val)) {
        this.soldeReleve = val;
      }
    },
    isRetraitOuDepot(posteId) {
      const poste = this.postesBudget.find(p => p.id === posteId);
      return poste && poste.estRetraitBancaire === true;
    },
    async verifierMouvement(mvt) {
      const poste = this.postesBudget.find(p => p.id === mvt.poste_id);
      if (!poste) return;
      
      // Si le poste est marqué comme retrait/dépôt bancaire ET qu'une caisse est sélectionnée
      if (poste.estRetraitBancaire === true && mvt.caisse_id) {
        // Le type du poste détermine ce qu'on cherche dans la caisse :
        // - poste 'entree' (retrait banque) → on cherche une ENTRÉE dans la caisse
        // - poste 'sortie' (dépôt banque) → on cherche une SORTIE dans la caisse
        const typeAChercher = poste.type === 'entree' ? 'entree' : 'sortie';
        const mouvementsCaisse = await db.mouvementsCaisse
          .where({ sousCaisseId: mvt.caisse_id, type: typeAChercher, status: 'validé' })
          .toArray();
        const correspondant = mouvementsCaisse.find(m => 
          Math.abs(m.montant - mvt.montant) < 0.01 && 
          new Date(m.date).toDateString() === new Date(mvt.date_operation).toDateString()
        );
        mvt.verification = correspondant ? 'ok' : 'warning';
      } else {
        mvt.verification = 'ok';
      }
      const sbId = await this.getSousBudgetAutoBanque(mvt.poste_id, mvt.caisse_id, mvt.date_operation);
      mvt.sousBudgetId = sbId || null;
      await db.mouvements_bancaires.update(mvt.id, {
        poste_id: mvt.poste_id,
        caisse_id: mvt.caisse_id,
        verification: mvt.verification,
        sousBudgetId: sbId || null
      });
    },
    async chargerToutesLesEcritures() {
      if (!this.compteActifId) return;
      this.ecrituresBancaires = await db.mouvements_bancaires.where('compte_id').equals(this.compteActifId).toArray();
      this.aDesModifications = false;
      await this.chargerInfosRapprochement();
    },
    async chargerInfosRapprochement() {
      const infos = {};
      const normDev = (d) => {
        const s = String(d || '').trim().toUpperCase();
        if (s === 'FC' || s === 'CDF') return 'CDF';
        if (s === 'US$' || s === 'USD' || s === 'US') return 'USD';
        return s;
      };
      const caisseMvts = await db.mouvementsCaisse
        .filter(m =>
          m.estTransfertInterne === true &&
          (m.status === 'validé' || m.status === 'valide') &&
          !m.annule &&
          !m.remplaceParCorrection &&
          !m.pairedBanqueMvtId
        )
        .toArray();
      for (const bank of this.ecrituresBancaires) {
        if (!bank.estTransfertInterne) continue;
        if (bank.pairedCaisseMvtId) { infos[bank.id] = { paired: true }; continue; }
        const dev = normDev(bank.devise);
        const bankTime = new Date(bank.date_operation).getTime();
        const bankIsCredit = (bank.type === 'credit' || bank.type === 'entree');
        const expectedType = bankIsCredit ? 'sortie' : 'entree';
        const count = caisseMvts.filter(c => {
          if (c.pairedBanqueMvtId) return false;
          if (normDev(c.devise) !== dev) return false;
          if (c.type !== expectedType) return false;
          if (Math.abs((Number(c.montant) || 0) - (Number(bank.montant) || 0)) > 0.01) return false;
          const t = new Date(c.date).getTime();
          return Math.abs(t - bankTime) <= 3 * 86400000;
        }).length;
        infos[bank.id] = { paired: false, candidatesCount: count };
      }
      this.rapprochementInfos = infos;
    },
    async ouvrirModalAppariement(mvt) {
      this.pairingMvt = mvt;
      const normDev = (d) => {
        const s = String(d || '').trim().toUpperCase();
        if (s === 'FC' || s === 'CDF') return 'CDF';
        if (s === 'US$' || s === 'USD' || s === 'US') return 'USD';
        return s;
      };
      const dev = normDev(mvt.devise);
      const bankTime = new Date(mvt.date_operation).getTime();
      const bankIsCredit = (mvt.type === 'credit' || mvt.type === 'entree');
      const expectedType = bankIsCredit ? 'sortie' : 'entree';
      const allCaisse = await db.mouvementsCaisse
        .filter(m =>
          m.estTransfertInterne === true &&
          (m.status === 'validé' || m.status === 'valide') &&
          !m.annule &&
          !m.remplaceParCorrection
        )
        .toArray();
      this.pairingCandidates = allCaisse.filter(c => {
        if (c.pairedBanqueMvtId) return false;
        if (normDev(c.devise) !== dev) return false;
        if (c.type !== expectedType) return false;
        if (Math.abs((Number(c.montant) || 0) - (Number(mvt.montant) || 0)) > 0.01) return false;
        const t = new Date(c.date).getTime();
        return Math.abs(t - bankTime) <= 3 * 86400000;
      });
      this.showPairingModal = true;
    },
    async confirmerAppariement(caisseMvt) {
      const nowIso = new Date().toISOString();
      await db.mouvements_bancaires.update(this.pairingMvt.id, {
        pairedCaisseMvtId: caisseMvt.id,
        pairedAt: nowIso,
      });
      await db.mouvementsCaisse.update(caisseMvt.id, {
        pairedBanqueMvtId: this.pairingMvt.id,
        pairedAt: nowIso,
      });
      this.showPairingModal = false;
      this.pairingMvt = null;
      this.pairingCandidates = [];
      await this.chargerToutesLesEcritures();
    },
    postesFiltresParType(typeMvt) {
      const typeRequis = typeMvt === 'credit' ? 'entree' : 'sortie';
      return this.postesBudget.filter(p => p.type === typeRequis);
    },
    async onPosteChange(mvt) {
      this.aDesModifications = true;
      const sbId = await this.getSousBudgetAutoBanque(mvt.poste_id, mvt.caisse_id, mvt.date_operation);
      mvt.sousBudgetId = sbId || '';
    },
    async sauvegarderAttributions() {
      let count = 0;
      for (let mvt of this.ecrituresBancaires) {
        if (!mvt.poste_id) continue;
        
        const { montant_cdf, montant_usd } = await convertirMontants(mvt.montant, mvt.devise, mvt.date_operation);
        
        // Auto-fill si vide
        let sbId = mvt.sousBudgetId || '';
        if (!sbId) {
          sbId = await this.getSousBudgetAutoBanque(mvt.poste_id, mvt.caisse_id, mvt.date_operation) || '';
        }
        
        await db.mouvements_bancaires.update(mvt.id, {
          poste_id: mvt.poste_id,
          caisse_id: mvt.caisse_id || null,
          sousBudgetId: sbId || null,
          montant_cdf,
          montant_usd,
          statut: 'valide'
        });
        count++;
      }
      this.aDesModifications = false;
      alert(`${count} écriture(s) validée(s) et intégrée(s) aux rapports financiers.`);
      await this.chargerToutesLesEcritures();
    },
    async validerAffectation() {
      // Plus de confirm : le bouton est désactivé si l'écart n'est pas accepté
      await apiService.modifier('imports_bancaires', this.importEnCours.id, { statut: 'valide' }, { audit: true });
      for (let m of this.mouvementsTemp) {
        const { montant_cdf, montant_usd } = await convertirMontants(m.montant, m.devise, m.date_operation);
        let sbId = m.sousBudgetId || '';
        if (!sbId) {
          sbId = await this.getSousBudgetAutoBanque(m.poste_id, m.caisse_id, m.date_operation) || '';
        }
        await apiService.modifier('mouvements_bancaires', m.id, { 
          statut: 'valide',
          montant_cdf,
          montant_usd,
          sousBudgetId: sbId || null
        }, { audit: true });
      }
      alert("Import validé");
      this.showEditionImport = false;
      await this.chargerImports();
    }
  }
};
</script>