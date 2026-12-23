<template>
  <div class="container-fluid">
    <h2 class="mb-4" style="color: #ED1C24;">Gestion des travailleurs</h2>

    <!-- Sélecteur d'année -->
    <div class="card mb-3">
      <div class="card-body">
        <div class="w-25">
          <label>Année de travail</label>
          <select class="form-select" v-model="anneeSelectionnee" @change="changerAnnee">
            <option v-for="a in anneesDisponibles" :key="a" :value="a">{{ a }}</option>
          </select>
        </div>
      </div>
    </div>

    <ul class="nav nav-tabs">
      <li class="nav-item"><a class="nav-link" :class="{ active: onglet === 'liste' }" href="#" @click.prevent="onglet = 'liste'">📋 Liste</a></li>
      <li class="nav-item"><a class="nav-link" :class="{ active: onglet === 'presence' }" href="#" @click.prevent="onglet = 'presence'">📆 Suivi présence</a></li>
      <li class="nav-item"><a class="nav-link" :class="{ active: onglet === 'avances-salaire' }" href="#" @click.prevent="onglet = 'avances-salaire'">💰 Avances salaire</a></li>
      <li class="nav-item"><a class="nav-link" :class="{ active: onglet === 'prets' }" href="#" @click.prevent="onglet = 'prets'">🏦 Prêts</a></li>
      <li class="nav-item"><a class="nav-link" :class="{ active: onglet === 'primes' }" href="#" @click.prevent="onglet = 'primes'">🎁 Primes</a></li>
      <li class="nav-item"><a class="nav-link" :class="{ active: onglet === 'decompte' }" href="#" @click.prevent="onglet = 'decompte'">📊 Décompte mensuel</a></li>
      <li class="nav-item"><a class="nav-link" :class="{ active: onglet === 'fiche' }" href="#" @click.prevent="onglet = 'fiche'">📄 Fiche de paie</a></li>
      <li class="nav-item"><a class="nav-link" :class="{ active: onglet === 'impots' }" href="#" @click.prevent="onglet = 'impots'">📊 Impôts et charges</a></li>
      <li class="nav-item"><a class="nav-link" :class="{ active: onglet === 'historique' }" href="#" @click.prevent="onglet = 'historique'">📜 Historique</a></li>
    </ul>

    <!-- ==================== ONGLET LISTE ==================== -->
    <div v-show="onglet === 'liste'" class="mt-3">
      <div class="card">
        <div class="card-header d-flex justify-content-between">
          <span><i class="bi bi-people"></i> Travailleurs</span>
          <button class="btn btn-sm btn-success" @click="nouveauTravailleur" :disabled="departementsEcriture.length === 0">➕ Nouveau</button>
        </div>
        <div class="card-body">
          <div class="table-responsive">
          <table class="table table-hover">
            <thead>
              <tr>
                <th class="sortable" @click="basculerTri('liste', 'nom')">Nom <span class="tri-arrow">{{ triIcone('liste', 'nom') }}</span></th>
                <th class="sortable" @click="basculerTri('liste', 'postnom')">Postnom <span class="tri-arrow">{{ triIcone('liste', 'postnom') }}</span></th>
                <th class="sortable" @click="basculerTri('liste', 'prenom')">Prénom <span class="tri-arrow">{{ triIcone('liste', 'prenom') }}</span></th>
                <th class="sortable" @click="basculerTri('liste', 'departement')">Département <span class="tri-arrow">{{ triIcone('liste', 'departement') }}</span></th>
                <th class="sortable" @click="basculerTri('liste', 'poste')">Poste <span class="tri-arrow">{{ triIcone('liste', 'poste') }}</span></th>
                <th class="sortable" @click="basculerTri('liste', 'salaire')">Salaire net <span class="tri-arrow">{{ triIcone('liste', 'salaire') }}</span></th>
                <th class="sortable" @click="basculerTri('liste', 'vacances')">Vacances rest. <span class="tri-arrow">{{ triIcone('liste', 'vacances') }}</span></th>
                <th class="sortable" @click="basculerTri('liste', 'actif')">Actif <span class="tri-arrow">{{ triIcone('liste', 'actif') }}</span></th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="t in travailleursFiltresTries" :key="t.id">
                <td class="text-start">{{ t.nom }}</td>
                <td class="text-start">{{ t.postnom || '-' }}</td>
                <td class="text-start">{{ t.prenom }}</td>
                <td class="text-start">{{ t.departement }}</td>
                <td class="text-start">{{ getNomPosteTravail(t.poste_travail_id) }}</td>
                <td class="text-start">{{ formatMontant(t.salaire_net_total, 'CDF') }}</td>
                <td class="text-center">{{ getJoursVacancesRestants(t) }}</td>
                <td class="text-center"><input type="checkbox" v-model="t.actif" @change="sauvegarderActifTravailleur(t)"></td>
                <td class="text-nowrap">
                  <button class="btn btn-sm btn-outline-primary" @click="voirDetailsTravailleur(t)">👁️</button>
                  <button v-if="peutEcrireDepartement(t.departement)" class="btn btn-sm btn-info ms-1" @click="editerTravailleur(t)">✏️</button>
                  <button v-if="peutEcrireDepartement(t.departement)" class="btn btn-sm btn-danger ms-1" @click="supprimerTravailleur(t.id)">🗑️</button>
                </td>
              </tr>
            </tbody>
          </table>
          </div>
        </div>
      </div>

      <!-- Modal édition travailleur -->
      <div v-if="showTravailleurModal" class="modal" style="display: block; background: rgba(0,0,0,0.5);">
        <div class="modal-dialog modal-lg">
          <div class="modal-content">
            <div class="modal-header">
              <h5 class="modal-title">{{ editionTravailleur.id ? 'Modifier' : 'Nouveau' }} travailleur</h5>
              <button type="button" class="btn-close" @click="showTravailleurModal = false"></button>
            </div>
            <div class="modal-body">
              <form @submit.prevent="sauvegarderTravailleur">
                <div v-if="!estNouveauTravailleur" class="alert alert-info py-2 mb-3">
                  <i class="bi bi-info-circle"></i>
                  <small>
                    Les modifications de <strong>salaire, poste, département, personnes à charge, IPR et CNSS</strong>
                    seront effectives au <strong>1er du mois suivant</strong>. Les autres champs sont immédiats.
                  </small>
                </div>

                <div class="row">
                  <div class="col-md-4 mb-2"><label>Nom</label><input type="text" class="form-control" v-model="editionTravailleur.nom" required></div>
                  <div class="col-md-4 mb-2"><label>Postnom</label><input type="text" class="form-control" v-model="editionTravailleur.postnom"></div>
                  <div class="col-md-4 mb-2"><label>Prénom</label><input type="text" class="form-control" v-model="editionTravailleur.prenom" required></div>
                </div>
                <div class="row">
                  <div class="col-md-4 mb-2"><label>Date naissance</label><input type="date" class="form-control" v-model="editionTravailleur.date_naissance"></div>
                  <div class="col-md-4 mb-2"><label>Date début</label><input type="date" class="form-control" v-model="editionTravailleur.date_debut" :min="estNouveauTravailleur ? new Date().toISOString().slice(0,10) : null"></div>
                  <div class="col-md-4 mb-2">
                    <label>Département <span v-if="champsModifies.departement && !estNouveauTravailleur" class="badge bg-warning text-dark">⏱️ différé</span></label>
                    <select class="form-select" v-model="editionTravailleur.departement" @change="onChampChange('departement')">
                      <option v-for="dep in departements" :key="dep" :value="dep">{{ dep }}</option>
                    </select>
                  </div>
                </div>
                <div class="row">
                  <div class="col-md-4 mb-2">
                    <label>Poste (fonction) <span v-if="champsModifies.poste_travail_id && !estNouveauTravailleur" class="badge bg-warning text-dark">⏱️ différé</span></label>
                    <select class="form-select" v-model="editionTravailleur.poste_travail_id" @change="onChampChange('poste_travail_id')">
                      <option v-for="pt in postesTravail" :key="pt.id" :value="pt.id">{{ pt.nom }}</option>
                    </select>
                  </div>
                  <div class="col-md-4 mb-2">
                    <label>Nb personnes à charge <span v-if="champsModifies.nb_personnes_charge && !estNouveauTravailleur" class="badge bg-warning text-dark">⏱️ différé</span></label>
                    <input type="number" class="form-control" v-model.number="editionTravailleur.nb_personnes_charge" min="0" max="9" @change="onChampChange('nb_personnes_charge')">
                  </div>
                  <div class="col-md-4 mb-2">
                    <label>Salaire net mensuel total (CDF) <span v-if="champsModifies.salaire_net_total && !estNouveauTravailleur" class="badge bg-warning text-dark">⏱️ différé</span></label>
                    <input type="text" class="form-control" :value="salaireFieldValue" @input="onSalaireInput" @blur="onSalaireBlur" required>
                    <small v-if="!estNouveauTravailleur" class="text-muted">Effectif au 1er du mois suivant</small>
                  </div>
                </div>
                <div class="row">
                  <div class="col-md-6 mb-2">
                    <label>Soumis Impôts <span v-if="champsModifies.soumis_ipr && !estNouveauTravailleur" class="badge bg-warning text-dark">⏱️ différé</span></label>
                    <input type="checkbox" v-model="editionTravailleur.soumis_ipr" @change="onChampChange('soumis_ipr')">
                  </div>
                  <div class="col-md-6 mb-2">
                    <label>Soumis Charges sociales <span v-if="champsModifies.soumis_cnss && !estNouveauTravailleur" class="badge bg-warning text-dark">⏱️ différé</span></label>
                    <input type="checkbox" v-model="editionTravailleur.soumis_cnss" @change="onChampChange('soumis_cnss')">
                  </div>
                </div>
                <div class="row">
                  <div class="col-md-4 mb-2"><label>Actif</label><input type="checkbox" v-model="editionTravailleur.actif" @change="onChampChange('actif')"></div>
                </div>

                <!-- Historique des changements (uniquement si le travailleur existe) -->
                <div v-if="!estNouveauTravailleur" class="card bg-light mb-3">
                  <div class="card-header"><strong><i class="bi bi-clock-history me-1"></i>Historique des changements</strong></div>
                  <div class="card-body p-2">
                    <table v-if="historiqueChangements.length > 0" class="table table-sm mb-0">
                      <thead>
                        <tr>
                          <th>Date de modification</th>
                          <th>Champ</th>
                          <th>Ancienne valeur</th>
                          <th>Nouvelle valeur</th>
                          <th>Effectif au</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr v-for="h in historiqueChangements" :key="h.id">
                          <td><small>{{ formatDateHeure(h.date_modification) }}</small></td>
                          <td><small>{{ getChampLabel(h.champ) }}</small></td>
                          <td class="text-danger"><small>{{ formatValeurChamp(h.champ, h.ancien_valeur) }}</small></td>
                          <td class="text-success"><small>{{ formatValeurChamp(h.champ, h.nouvelle_valeur) }}</small></td>
                          <td><small>{{ h.date_effet ? formatDate(h.date_effet) : '—' }}</small></td>
                        </tr>
                      </tbody>
                    </table>
                    <div v-else class="text-muted small">Aucun changement enregistré.</div>
                  </div>
                </div>

                <button type="submit" class="btn btn-success">Enregistrer</button>
              </form>
            </div>
          </div>
        </div>
      </div>

      <!-- Modal détails travailleur -->
      <div v-if="showDetailsModal" class="modal" style="display: block; background: rgba(0,0,0,0.5);">
        <div class="modal-dialog">
          <div class="modal-content">
            <div class="modal-header">
              <h5 class="modal-title">Détails du travailleur</h5>
              <button type="button" class="btn-close" @click="showDetailsModal = false"></button>
            </div>
            <div class="modal-body">
              <p><strong>Nom complet :</strong> {{ detailsTravailleur.nom }} {{ detailsTravailleur.postnom }} {{ detailsTravailleur.prenom }}</p>
              <p><strong>Département :</strong> {{ detailsTravailleur.departement }}</p>
              <p><strong>Poste :</strong> {{ getNomPosteTravail(detailsTravailleur.poste_travail_id) }}</p>
              <p><strong>Salaire net mensuel :</strong> {{ formatMontant(detailsTravailleur.salaire_net_total, 'CDF') }} CDF</p>
              <p><strong>Personnes à charge :</strong> {{ detailsTravailleur.nb_personnes_charge || 0 }}</p>
              <p><strong>Soumis Impôts :</strong> {{ detailsTravailleur.soumis_ipr ? 'Oui' : 'Non' }}</p>
              <p><strong>Soumis Charges sociales :</strong> {{ detailsTravailleur.soumis_cnss ? 'Oui' : 'Non' }}</p>
              <p><strong>Date d'entrée :</strong> {{ detailsTravailleur.date_debut ? formatDate(detailsTravailleur.date_debut) : 'Non renseignée' }}</p>
            </div>
          </div>
        </div>
      </div>
          </div>

    <!-- ==================== ONGLET SUIVI PRÉSENCE ==================== -->
    <div v-show="onglet === 'presence'" class="mt-3">
      <div class="card">
        <div class="card-header d-flex justify-content-between align-items-center">
          <span>Suivi mensuel des présences</span>
          <select class="form-select w-auto" v-model="moisPresence" @change="chargerPresenceTableau">
            <option v-for="m in moisDisponiblesPresence" :key="m.valeur" :value="m.valeur">{{ m.libelle }}</option>
            </select>
        </div>
        <div class="card-body">
          <div v-for="(lignes, dept) in presenceTableauParDeptTrie" :key="dept" class="mb-4">
            <div class="d-flex justify-content-between align-items-center mb-2">
              <h5 class="mb-0">
                <i class="bi bi-building me-1"></i>{{ dept }}
                <small class="text-muted">({{ lignes.length }} travailleur{{ lignes.length > 1 ? 's' : '' }})</small>
              </h5>
              <div>
                <span v-if="estValide(dept)" class="text-success small me-2">
                  <i class="bi bi-check-circle-fill"></i> Validé le {{ formatDate(getDateValidation(dept)) }}
                </span>
                <button
                  v-if="!estValide(dept) && peutEcrireDepartement(dept)"
                  class="btn btn-sm btn-success"
                  @click="validerPresences(dept)">
                  ✅ Valider les présences
                </button>
                <button
                  v-else-if="estValide(dept) && peutEcrireDepartement(dept)"
                  class="btn btn-sm btn-outline-warning"
                  @click="corrigerPresences(dept)">
                  🔓 Corriger
                </button>
              </div>
            </div>
            <table class="table table-sm table-bordered mb-0">
              <thead class="table-light">
                <tr>
                  <th class="sortable" @click="basculerTri('presence', 'nom')">Nom <span class="tri-arrow">{{ triIcone('presence', 'nom') }}</span></th>
                  <th class="sortable" style="width: 120px;" @click="basculerTri('presence', 'vacances')">Jours de vacances <span class="tri-arrow">{{ triIcone('presence', 'vacances') }}</span></th>
                  <th class="sortable" style="width: 120px;" @click="basculerTri('presence', 'maladie')">Jours de maladie <span class="tri-arrow">{{ triIcone('presence', 'maladie') }}</span></th>
                  <th class="sortable" style="width: 120px;" @click="basculerTri('presence', 'suspension')">Jours d'absence/suspension <span class="tri-arrow">{{ triIcone('presence', 'suspension') }}</span></th>
                  <th class="sortable" @click="basculerTri('presence', 'motif')">Motif <span class="tri-arrow">{{ triIcone('presence', 'motif') }}</span></th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="ligne in lignes" :key="ligne.travailleur_id">
                  <td>{{ ligne.nom }}</td>
                  <td><input type="number" class="form-control form-control-sm" v-model.number="ligne.jours_vacances" min="0" :max="paramsConges.joursVacancesAnnuels" :disabled="estValide(dept)"></td>
                  <td><input type="number" class="form-control form-control-sm" v-model.number="ligne.jours_maladie" min="0" :disabled="estValide(dept)"></td>
                  <td><input type="number" class="form-control form-control-sm" v-model.number="ligne.jours_suspension" min="0" :max="paramsConges.joursOuvrablesMois" :disabled="estValide(dept)"></td>
                  <td><input type="text" class="form-control form-control-sm" v-model="ligne.motif" :disabled="estValide(dept)"></td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>

    <!-- ==================== ONGLET AVANCES SALAIRE ==================== -->
    <div v-show="onglet === 'avances-salaire'" class="mt-3">
      <div class="card">
        <div class="card-header">
          <h5 class="mb-0">Avances salaire</h5>
        </div>
        <div class="card-body">
          <div class="row mb-3">
            <div class="col-md-4">
              <label class="form-label">Filtrer par travailleur</label>
              <select class="form-select" v-model="avanceMensFiltreTravailleur">
                <option value="">Tous</option>
                <option v-for="t in travailleurs" :key="t.id" :value="t.id">{{ t.nom }} {{ t.prenom }}</option>
              </select>
            </div>
            <div class="col-md-8 d-flex align-items-end">
              <span class="text-muted small">
                {{ avancesMensuellesFiltrees.length }} avance(s) · Total : {{ formatMontant(totalAvancesMensuelles, 'CDF') }} CDF
              </span>
            </div>
          </div>
          <table class="table table-sm table-hover">
            <thead>
              <tr>
                <th class="sortable" @click="basculerTri('avanceSalaire', 'travailleur')">Travailleur <span class="tri-arrow">{{ triIcone('avanceSalaire', 'travailleur') }}</span></th>
                <th class="sortable" @click="basculerTri('avanceSalaire', 'mois')">Mois <span class="tri-arrow">{{ triIcone('avanceSalaire', 'mois') }}</span></th>
                <th class="sortable text-end" @click="basculerTri('avanceSalaire', 'montant')">Montant <span class="tri-arrow">{{ triIcone('avanceSalaire', 'montant') }}</span></th>
                <th class="sortable text-end" @click="basculerTri('avanceSalaire', 'salaire')">Salaire du mois <span class="tri-arrow">{{ triIcone('avanceSalaire', 'salaire') }}</span></th>
                <th class="sortable text-end" @click="basculerTri('avanceSalaire', 'pourcent')">% du salaire <span class="tri-arrow">{{ triIcone('avanceSalaire', 'pourcent') }}</span></th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="av in avancesMensuellesTriees" :key="av.id">
                <td>{{ getNomTravailleur(av.travailleur_id) }}</td>
                <td>{{ formatMoisAnnee(av.mois_concerne) }}</td>
                <td class="text-end">{{ formatMontant(av.montant, 'CDF') }}</td>
                <td class="text-end">{{ formatMontant(salairesParAvance[av.id] || 0, 'CDF') }}</td>
                <td class="text-end">{{ getPourcentSalaire(av) }} %</td>
                <td>
                  <button class="btn btn-sm btn-outline-primary" @click="voirDetailAvanceMois(av)">👁️</button>
                </td>
              </tr>
              <tr v-if="avancesMensuellesTriees.length === 0">
                <td colspan="6" class="text-center text-muted">Aucune avance salaire</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <!-- ==================== ONGLET PRÊTS ==================== -->
    <div v-show="onglet === 'prets'" class="mt-3">
      <div class="card">
        <div class="card-header">
          <h5 class="mb-0">Prêts</h5>
        </div>
        <div class="card-body">
          <div class="row mb-3">
            <div class="col-md-4">
              <label class="form-label">Filtrer par travailleur</label>
              <select class="form-select" v-model="avanceLTFiltreTravailleur">
                <option value="">Tous</option>
                <option v-for="t in travailleurs" :key="t.id" :value="t.id">{{ t.nom }} {{ t.prenom }}</option>
              </select>
            </div>
            <div class="col-md-8 d-flex align-items-end">
              <span class="text-muted small">
                {{ avancesLongTermeFiltrees.length }} prêt(s) · Total : {{ formatMontant(totalAvancesLongTerme, 'CDF') }} CDF
              </span>
            </div>
          </div>
          <table class="table table-sm table-hover">
            <thead>
              <tr>
                <th class="sortable" @click="basculerTri('pret', 'travailleur')">Travailleur <span class="tri-arrow">{{ triIcone('pret', 'travailleur') }}</span></th>
                <th class="sortable" @click="basculerTri('pret', 'date')">Date de l'avance <span class="tri-arrow">{{ triIcone('pret', 'date') }}</span></th>
                <th class="sortable text-end" @click="basculerTri('pret', 'montant')">Montant <span class="tri-arrow">{{ triIcone('pret', 'montant') }}</span></th>
                <th class="sortable text-end" @click="basculerTri('pret', 'rembourse')">Remboursé <span class="tri-arrow">{{ triIcone('pret', 'rembourse') }}</span></th>
                <th class="sortable text-end" @click="basculerTri('pret', 'reste')">Reste <span class="tri-arrow">{{ triIcone('pret', 'reste') }}</span></th>
                <th class="sortable" @click="basculerTri('pret', 'statut')">Statut <span class="tri-arrow">{{ triIcone('pret', 'statut') }}</span></th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="av in avancesLongTermeTriees" :key="av.id">
                <td>{{ getNomTravailleur(av.travailleur_id) }}</td>
                <td>{{ formatDate(av.date_avance) }}</td>
                <td class="text-end">{{ formatMontant(av.montant, 'CDF') }}</td>
                <td class="text-end text-success">{{ formatMontant(rembsParAvance[av.id] || 0, 'CDF') }}</td>
                <td class="text-end" :class="(av.montant - (rembsParAvance[av.id] || 0)) > 0 ? 'text-danger' : ''">
                  {{ formatMontant(av.montant - (rembsParAvance[av.id] || 0), 'CDF') }}
                </td>
                <td>
                  <span :class="getStatutAvance(av) === 'rembourse' ? 'badge bg-success' : 'badge bg-warning text-dark'">
                    {{ getStatutAvance(av) === 'rembourse' ? 'Remboursé' : 'En cours' }}
                  </span>
                </td>
                <td>
                  <button class="btn btn-sm btn-primary" @click="ouvrirEcheancierAvance(av)">📅 Échéancier</button>
                </td>
              </tr>
              <tr v-if="avancesLongTermeTriees.length === 0">
                <td colspan="7" class="text-center text-muted">Aucun prêt</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Modal échéancier modifiable -->
      <div v-if="showEcheancierModal" class="modal" style="display: block; background: rgba(0,0,0,0.5);">
        <div class="modal-dialog modal-lg">
          <div class="modal-content">
            <div class="modal-header">
              <h5 class="modal-title">
                Échéancier de remboursement
                <small class="text-muted d-block">
                  {{ avanceActive ? getNomTravailleur(avanceActive.travailleur_id) : '' }}
                  — avance du {{ avanceActive ? formatDate(avanceActive.date_avance) : '' }}
                </small>
              </h5>
              <button type="button" class="btn-close" @click="showEcheancierModal = false"></button>
            </div>
            <div class="modal-body">
              <table class="table table-sm">
                <thead>
                  <tr>
                    <th>Mois</th>
                    <th>Montant</th>
                    <th style="width: 120px;">Statut</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="(echeance, idx) in echeancier" :key="idx">
                    <td>{{ formatMoisAnnee(echeance.mois) }}</td>
                    <td>
                      <input v-if="!echeance.locked" type="text" class="form-control"
                             v-model="echeance.montant"
                             @input="formatInputNumberLive($event, 'CDF')"
                             @blur="formatInputNumberBlur($event, 'CDF'); calculerTotalEcheancier()">
                      <span v-else class="form-control-plaintext">
                        {{ echeance.montant || '0' }}
                      </span>
                    </td>
                    <td>
                      <span v-if="echeance.locked" class="badge bg-success">🔒 Payé</span>
                      <span v-else class="badge bg-secondary">✏️ Modifiable</span>
                    </td>
                  </tr>
                </tbody>
              </table>
              <p class="mt-2">Total : {{ formatMontant(totalEcheancier, 'CDF') }} / {{ formatMontant(montantAvanceEncours, 'CDF') }}</p>
            </div>
            <div class="modal-footer">
              <button class="btn btn-secondary" @click="showEcheancierModal = false">Annuler</button>
              <button class="btn btn-primary" @click="sauvegarderEcheancier">Enregistrer</button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Modal détail avances du mois -->
    <div v-if="showAvanceMoisDetailModal" class="modal" style="display: block; background: rgba(0,0,0,0.5);">
      <div class="modal-dialog">
        <div class="modal-content">
          <div class="modal-header">
            <h5 class="modal-title">
              Détail des avances du mois
              <small class="text-muted d-block">
                {{ avanceMoisDetail ? getNomTravailleur(avanceMoisDetail.travailleur_id) : '' }}
                — {{ avanceMoisDetail ? formatMoisAnnee(avanceMoisDetail.mois_concerne) : '' }}
              </small>
            </h5>
            <button type="button" class="btn-close" @click="showAvanceMoisDetailModal = false"></button>
          </div>
          <div class="modal-body" v-if="avanceMoisDetail">
            <table class="table table-sm">
              <thead>
                <tr>
                  <th>Date</th>
                  <th class="text-end">Montant</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="(d, idx) in avanceMoisDetail.details" :key="idx">
                  <td>{{ formatDate(d.date) }}</td>
                  <td class="text-end">{{ formatMontant(d.montant, 'CDF') }}</td>
                </tr>
                <tr v-if="avanceMoisDetail.details.length === 0">
                  <td colspan="2" class="text-center text-muted">Aucun détail disponible</td>
                </tr>
                <tr class="fw-bold">
                  <td>Total</td>
                  <td class="text-end">{{ formatMontant(avanceMoisDetail.montant_total, 'CDF') }}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>

    <!-- ==================== ONGLET PRIMES ==================== -->
    <div v-show="onglet === 'primes'" class="mt-3">
      <div class="card">
        <div class="card-header">Attribution de primes</div>
        <div class="card-body">
          <div class="row mb-3">
            <div class="col-md-3">
              <label>Mode</label>
              <select class="form-select" v-model="primeForm.mode">
                <option value="individuel">Individuel</option>
                <option value="collectif_montant">Collectif (montant fixe)</option>
                <option value="collectif_pourcent">Collectif (% du salaire net)</option>
              </select>
            </div>
            <div class="col-md-3">
              <label>Mois</label>
              <select class="form-select" v-model="primeForm.moisStr">
                <option v-for="m in moisDisponibles" :key="m.valeur" :value="m.valeur">{{ m.libelle }}</option>
              </select>
            </div>
            <div class="col-md-3">
              <label>{{ primeForm.mode === 'collectif_pourcent' ? 'Pourcentage (%)' : 'Montant (CDF)' }}</label>
              <input type="number" class="form-control" v-model.number="primeForm.valeur" min="0">
            </div>
            <div class="col-md-3">
              <label>Libellé</label>
              <input type="text" class="form-control" v-model="primeForm.libelle">
            </div>
          </div>
          <div v-if="primeForm.mode === 'individuel'">
            <label>Travailleur</label>
            <select class="form-select w-50" v-model="primeForm.travailleur_id">
              <option v-for="t in travailleursActifs" :key="t.id" :value="t.id">{{ t.nom }} {{ t.prenom }}</option>
            </select>
          </div>
          <div v-else>
            <label>Sélectionner les bénéficiaires</label>
            <div v-for="t in travailleursActifs" :key="t.id" class="form-check">
              <input class="form-check-input" type="checkbox" :value="t.id" v-model="primeForm.beneficiaires">
              <label class="form-check-label">{{ t.nom }} {{ t.prenom }}</label>
            </div>
          </div>
          <button class="btn btn-success mt-3" @click="attribuerPrimes">Attribuer</button>
          <hr>
          <h5>Historique des primes</h5>
          <table class="table table-sm">
                <thead>
                    <tr>
                      <th class="sortable" @click="basculerTri('prime', 'travailleur')">Travailleur <span class="tri-arrow">{{ triIcone('prime', 'travailleur') }}</span></th>
                      <th class="sortable" @click="basculerTri('prime', 'mois')">Mois <span class="tri-arrow">{{ triIcone('prime', 'mois') }}</span></th>
                      <th class="sortable" @click="basculerTri('prime', 'montant')">Montant <span class="tri-arrow">{{ triIcone('prime', 'montant') }}</span></th>
                      <th class="sortable" @click="basculerTri('prime', 'libelle')">Libellé <span class="tri-arrow">{{ triIcone('prime', 'libelle') }}</span></th>
                      <th class="sortable" @click="basculerTri('prime', 'payee')">Payée <span class="tri-arrow">{{ triIcone('prime', 'payee') }}</span></th>
                      <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    <tr v-for="p in primesTriees" :key="p.id">
                    <td>{{ getNomTravailleur(p.travailleur_id) }}</td>
                    <td>{{ formatMoisAnnee(p.annee + '-' + String(p.mois).padStart(2,'0')) }}</td>
                    <td>{{ formatMontant(p.montant, 'CDF') }}</td>
                    <td>{{ p.libelle }}</td>
                    <td>{{ p.payee ? 'Oui' : 'Non' }}</td>
                    <td>
                        <button v-if="!p.payee" class="btn btn-sm btn-danger" @click="supprimerPrime(p.id)">🗑️</button>
                    </td>
                    </tr>
                </tbody>
            </table>
        </div>
      </div>
    </div>

    <!-- ==================== ONGLET DÉCOMPTE MENSUEL ==================== -->
    <div v-show="onglet === 'decompte'" class="mt-3">
      <div class="card">
        <div class="card-header d-flex justify-content-between">
          <span>Décompte mensuel</span>
          <select class="form-select w-auto" v-model="moisDecompte" @change="chargerDecompte">
            <option v-for="m in moisDisponibles" :key="m.valeur" :value="m.valeur">{{ m.libelle }}</option>
          </select>
        </div>
        <div class="card-body">
          <div class="table-responsive">
            <table class="table table-bordered">
              <thead>
                <tr>
                  <th class="sortable" @click="basculerTri('decompte', 'travailleur')">Travailleur <span class="tri-arrow">{{ triIcone('decompte', 'travailleur') }}</span></th>
                  <th class="sortable" @click="basculerTri('decompte', 'salaire')">Salaire net <span class="tri-arrow">{{ triIcone('decompte', 'salaire') }}</span></th>
                  <th class="sortable" @click="basculerTri('decompte', 'avances')">Avances <span class="tri-arrow">{{ triIcone('decompte', 'avances') }}</span></th>
                  <th class="sortable" @click="basculerTri('decompte', 'remboursements')">Remboursements <span class="tri-arrow">{{ triIcone('decompte', 'remboursements') }}</span></th>
                  <th class="sortable" @click="basculerTri('decompte', 'suspensions')">Suspensions <span class="tri-arrow">{{ triIcone('decompte', 'suspensions') }}</span></th>
                  <th class="sortable" @click="basculerTri('decompte', 'primes')">Primes <span class="tri-arrow">{{ triIcone('decompte', 'primes') }}</span></th>
                  <th class="sortable" @click="basculerTri('decompte', 'net')">Net à payer <span class="tri-arrow">{{ triIcone('decompte', 'net') }}</span></th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="d in decompteTrie" :key="d.travailleur_id">
                  <td>{{ d.nom }}</td>
                  <td class="text-end">{{ formatMontant(d.salaire_net, 'CDF') }}</td>
                  <td class="text-end text-danger">{{ formatMontant(d.avances, 'CDF') }}</td>
                  <td class="text-end text-success">{{ formatMontant(d.remboursements, 'CDF') }}</td>
                  <td class="text-end">{{ formatMontant(d.montant_suspension, 'CDF') }} ({{ d.jours_suspension }} j)</td>
                  <td class="text-end text-primary">{{ formatMontant(d.primes, 'CDF') }}</td>
                  <td class="text-end fw-bold">{{ formatMontant(d.net, 'CDF') }}</td>
                </tr>
              </tbody>
            </table>
          </div>
          <button class="btn btn-success mt-3" @click="exporterDecomptePDF">Exporter PDF</button>
        </div>
      </div>
    </div>

    <!-- ==================== ONGLET FICHE DE PAIE ==================== -->
    <div v-show="onglet === 'fiche'" class="mt-3">
      <div class="card">
        <div class="card-header d-flex justify-content-between">
          <span>Fiche de paie</span>
          <select class="form-select w-auto" v-model="ficheMois">
            <option v-for="m in moisDisponibles" :key="m.valeur" :value="m.valeur">{{ m.libelle }}</option>
          </select>
        </div>
        <div class="card-body">
          <div class="row mb-3">
            <div class="col-md-4">
              <label>Travailleur</label>
              <select class="form-select" v-model="ficheTravailleurId">
                <option v-for="t in travailleurs" :key="t.id" :value="t.id">{{ t.nom }} {{ t.prenom }}</option>
              </select>
            </div>
            <div class="col-md-2">
              <button class="btn btn-primary" @click="exporterFichePDF">Exporter PDF</button>
            </div>
            <div class="col-md-2">
              <button class="btn btn-secondary" @click="ouvrirSelectionModal">Export PDF sélection</button>
            </div>
          </div>
          <div v-if="fichePaieHtml" v-html="fichePaieHtml" class="border p-3"></div>
        </div>
      </div>
        <div v-if="showSelectionModal" class="modal" style="display:block; background:rgba(0,0,0,0.5);">
            <div class="modal-dialog">
                <div class="modal-content">
                <div class="modal-header">
                    <h5>Sélectionner les travailleurs</h5>
                    <button type="button" class="btn-close" @click="showSelectionModal = false"></button>
                </div>
                <div class="modal-body">
                    <div v-for="t in travailleurs" :key="t.id" class="form-check">
                    <input class="form-check-input" type="checkbox" :value="t.id" v-model="selectedTravailleurs">
                    <label class="form-check-label">{{ t.nom }} {{ t.prenom }}</label>
                    </div>
                </div>
                <div class="modal-footer">
                    <button class="btn btn-secondary" @click="showSelectionModal = false">Annuler</button>
                    <button class="btn btn-primary" @click="exporterFichesSelection">Exporter PDF</button>
                </div>
                </div>
            </div>
        </div>
    </div>

    <!-- ==================== ONGLET IMPÔTS ET CHARGES SOCIALES ==================== -->
    <div v-show="onglet === 'impots'" class="mt-3">
      <div class="card">
        <div class="card-header d-flex justify-content-between align-items-center">
          <span>Impôts et charges sociales</span>
          <div>
            <select class="form-select d-inline-block w-auto me-2" v-model="moisImpots" @change="chargerImpotsCharges">
              <option v-for="m in moisDisponibles" :key="m.valeur" :value="m.valeur">{{ m.libelle }}</option>
            </select>
            <select class="form-select d-inline-block w-auto" v-model="filtreNomImpots" @change="chargerImpotsCharges">
              <option value="">Tous les travailleurs</option>
              <option v-for="t in travailleurs" :key="t.id" :value="t.id">{{ t.nom }} {{ t.prenom }}</option>
            </select>
            <button class="btn btn-success ms-2" @click="exporterImpotsPDF">Exporter PDF</button>
          </div>
        </div>
        <div class="card-body">
          <!-- Totaux par organisme -->
          <div class="row mb-3">
            <div class="col-md-3">
              <div class="card text-white bg-primary">
                <div class="card-body"><h6>Total CNSS</h6><h4>{{ formatMontant(totauxImpots?.cnssTotale || 0) }} CDF</h4></div>
              </div>
            </div>
            <div class="col-md-3">
              <div class="card text-white bg-success">
                <div class="card-body"><h6>Total IPR</h6><h4>{{ formatMontant(totauxImpots?.ipr || 0) }} CDF</h4></div>
              </div>
            </div>
            <div class="col-md-3">
              <div class="card text-white bg-warning">
                <div class="card-body"><h6>Total INPP</h6><h4>{{ formatMontant(totauxImpots?.inpp || 0) }} CDF</h4></div>
              </div>
            </div>
            <div class="col-md-3">
              <div class="card text-white bg-danger">
                <div class="card-body"><h6>Total ONEM</h6><h4>{{ formatMontant(totauxImpots?.onem || 0) }} CDF</h4></div>
              </div>
            </div>
          </div>

          <table class="table table-bordered table-sm">
            <thead>
                <tr>
                    <th class="sortable" @click="basculerTri('impots', 'nom')">Nom <span class="tri-arrow">{{ triIcone('impots', 'nom') }}</span></th>
                    <th class="sortable" @click="basculerTri('impots', 'salaireNet')">Salaire net <span class="tri-arrow">{{ triIcone('impots', 'salaireNet') }}</span></th>
                    <th class="sortable" @click="basculerTri('impots', 'salaireBrut')">Salaire brut <span class="tri-arrow">{{ triIcone('impots', 'salaireBrut') }}</span></th>
                    <th class="sortable" @click="basculerTri('impots', 'brutImposable')">Brut imposable <span class="tri-arrow">{{ triIcone('impots', 'brutImposable') }}</span></th>
                    <th class="sortable" @click="basculerTri('impots', 'cnssSal')">CNSS trav. <span class="tri-arrow">{{ triIcone('impots', 'cnssSal') }}</span></th>
                    <th class="sortable" @click="basculerTri('impots', 'cnssPat')">CNSS entr. <span class="tri-arrow">{{ triIcone('impots', 'cnssPat') }}</span></th>
                    <th class="sortable" @click="basculerTri('impots', 'onem')">ONEM <span class="tri-arrow">{{ triIcone('impots', 'onem') }}</span></th>
                    <th class="sortable" @click="basculerTri('impots', 'inpp')">INPP <span class="tri-arrow">{{ triIcone('impots', 'inpp') }}</span></th>
                    <th class="sortable" @click="basculerTri('impots', 'ipr')">IPR <span class="tri-arrow">{{ triIcone('impots', 'ipr') }}</span></th>
                    <th class="sortable" @click="basculerTri('impots', 'totalCharges')">Total charges <span class="tri-arrow">{{ triIcone('impots', 'totalCharges') }}</span></th>
                    <th class="sortable" @click="basculerTri('impots', 'coutTotal')">Coût total <span class="tri-arrow">{{ triIcone('impots', 'coutTotal') }}</span></th>
                </tr>
            </thead>
            <tbody>
              <tr v-for="ligne in lignesImpotsTriees" :key="ligne.travailleur_id">
                <td>{{ ligne.nom }}</td>
                <td class="text-end">{{ formatMontant(ligne.salaireNetTotal) }}</td>
                <td class="text-end">{{ formatMontant(ligne.salaireBrut) }}</td>
                <td class="text-end">{{ formatMontant(ligne.brutImposable) }}</td>
                <td class="text-end">{{ formatMontant(ligne.cnssSal) }}</td>
                <td class="text-end">{{ formatMontant(ligne.cnssPat) }}</td>
                <td class="text-end">{{ formatMontant(ligne.onem) }}</td>
                <td class="text-end">{{ formatMontant(ligne.inpp) }}</td>
                <td class="text-end">{{ formatMontant(ligne.ipr) }}</td>
                <td class="text-end">{{ formatMontant(ligne.totalCharges) }}</td>
                <td class="text-end fw-bold">{{ formatMontant(ligne.coutTotalEmployeur) }}</td>
              </tr>
            </tbody>
            <tfoot>
            <tr v-if="totauxImpots" class="table-secondary">
                <th>Totaux</th>
                <th class="text-end">{{ formatMontant(totauxImpots.salaireNetTotal) }}</th>
                <th class="text-end">{{ formatMontant(totauxImpots.salaireBrut) }}</th>
                <th class="text-end">{{ formatMontant(totauxImpots.brutImposable) }}</th>
                <th class="text-end">{{ formatMontant(totauxImpots.cnssSal) }}</th>
                <th class="text-end">{{ formatMontant(totauxImpots.cnssPat) }}</th>
                <th class="text-end">{{ formatMontant(totauxImpots.onem) }}</th>
                <th class="text-end">{{ formatMontant(totauxImpots.inpp) }}</th>
                <th class="text-end">{{ formatMontant(totauxImpots.ipr) }}</th>
                <th class="text-end">{{ formatMontant(totauxImpots.totalCharges) }}</th>
                <th class="text-end">{{ formatMontant(totauxImpots.coutTotal) }}</th>
            </tr>
            </tfoot>
          </table>
        </div>
      </div>
    </div>

    <!-- ==================== ONGLET HISTORIQUE ==================== -->
    <div v-show="onglet === 'historique'" class="mt-3">
      <div class="card">
        <div class="card-header">
          <ul class="nav nav-tabs card-header-tabs">
            <li class="nav-item"><a class="nav-link" :class="{ active: sousOngletHisto === 'travailleur' }" href="#" @click.prevent="sousOngletHisto = 'travailleur'">Par travailleur</a></li>
            <li class="nav-item"><a class="nav-link" :class="{ active: sousOngletHisto === 'annee' }" href="#" @click.prevent="sousOngletHisto = 'annee'">Par année</a></li>
          </ul>
        </div>
        <div class="card-body">
          <div v-if="sousOngletHisto === 'travailleur'">
            <select class="form-select w-25 mb-3" v-model="histoTravailleurId" @change="chargerHistoriqueTravailleur">
              <option v-for="t in travailleurs" :key="t.id" :value="t.id">{{ t.nom }} {{ t.prenom }}</option>
            </select>
            <h6>Modifications (poste, département, salaire)</h6>
            <table class="table table-sm">
              <thead><tr>
                <th class="sortable" @click="basculerTri('histModifs', 'date')">Date <span class="tri-arrow">{{ triIcone('histModifs', 'date') }}</span></th>
                <th class="sortable" @click="basculerTri('histModifs', 'champ')">Champ <span class="tri-arrow">{{ triIcone('histModifs', 'champ') }}</span></th>
                <th class="sortable" @click="basculerTri('histModifs', 'ancienne')">Ancienne valeur <span class="tri-arrow">{{ triIcone('histModifs', 'ancienne') }}</span></th>
                <th class="sortable" @click="basculerTri('histModifs', 'nouvelle')">Nouvelle valeur <span class="tri-arrow">{{ triIcone('histModifs', 'nouvelle') }}</span></th>
              </tr></thead>
              <tbody>
                <tr v-for="h in historiqueTravailleurTrie" :key="h.id">
                  <td>{{ formatDate(h.date_modification) }}</td>
                  <td>{{ h.champ === 'poste_travail_id' ? 'Poste' : h.champ === 'departement' ? 'Département' : 'Salaire net' }}</td>
                  <td>{{ h.ancien_valeur }}</td>
                  <td>{{ h.nouvelle_valeur }}</td>
                </tr>
              </tbody>
            </table>
            <h6 class="mt-3">Absences et vacances par année</h6>
            <table class="table table-sm">
              <thead><tr>
                <th class="sortable" @click="basculerTri('histAbsences', 'annee')">Année <span class="tri-arrow">{{ triIcone('histAbsences', 'annee') }}</span></th>
                <th class="sortable" @click="basculerTri('histAbsences', 'vacances')">Jours vacances <span class="tri-arrow">{{ triIcone('histAbsences', 'vacances') }}</span></th>
                <th class="sortable" @click="basculerTri('histAbsences', 'suspensions')">Jours suspension <span class="tri-arrow">{{ triIcone('histAbsences', 'suspensions') }}</span></th>
              </tr></thead>
              <tbody>
                <tr v-for="item in historiqueAbsencesTrie" :key="item.annee">
                  <td>{{ item.annee }}</td>
                  <td>{{ item.vacances }}</td>
                  <td>{{ item.suspensions }}</td>
                </tr>
              </tbody>
            </table>
          </div>
          <div v-else>
            <select class="form-select w-25 mb-3" v-model="histoAnnee" @change="chargerHistoriqueAnnee">
              <option v-for="a in anneesDisponibles" :key="a" :value="a">{{ a }}</option>
            </select>
            <table class="table table-sm">
              <thead><tr>
                <th class="sortable" @click="basculerTri('histAnnee', 'travailleur')">Travailleur <span class="tri-arrow">{{ triIcone('histAnnee', 'travailleur') }}</span></th>
                <th class="sortable" @click="basculerTri('histAnnee', 'vacances')">Vacances (j) <span class="tri-arrow">{{ triIcone('histAnnee', 'vacances') }}</span></th>
                <th class="sortable" @click="basculerTri('histAnnee', 'suspensions')">Suspensions (j) <span class="tri-arrow">{{ triIcone('histAnnee', 'suspensions') }}</span></th>
              </tr></thead>
              <tbody>
                <tr v-for="item in historiqueAnneeTrie" :key="item.travailleur_id">
                  <td>{{ item.nom }}</td>
                  <td>{{ item.vacances }}</td>
                  <td>{{ item.suspensions }}</td>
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
import { hasPermission } from '../utils/permissions';
import apiService from '../services/api';
import { trouverBrutDepuisNetImposable, calculerTout } from '../services/calculCharges';
import { enregistrerChangements } from '../services/historiqueService';
import { getAnneesDisponibles, estMoisFutur, aujourdhuiISO } from '../utils/dates';

export default {
  name: 'Travailleurs',
  data() {
    return {
      onglet: ['liste', 'presence', 'avances-salaire', 'prets', 'primes', 'decompte', 'fiche', 'impots', 'historique'].includes(this.$route?.query?.tab) ? this.$route.query.tab : 'liste',
      anneeSelectionnee: new Date().getFullYear(),
      anneesDisponibles: getAnneesDisponibles(),
      travailleurs: [],
      postesTravail: [],
      paramsConges: { joursVacancesAnnuels: 26, joursOuvrablesMois: 26, plafondAvanceMois: 80 },
      showTravailleurModal: false,
      editionTravailleur: { soumis_ipr: true, soumis_cnss: true, nb_personnes_charge: 0 },
      departements: [],
      // Présence
      presenceTableau: [],
      // Avances
      avancesMensuelles: [],           // type='mois' → onglet "Avances salaire"
      avancesLongTerme: [],            // type='annee' → onglet "Prêts"
      rembsParAvance: {},              // { avanceId: total remboursé }
      rembsDetailParAvance: {},        // { avanceId: [{ id, mois, montant }] } — pour échéancier
      paiementsMap: {},                // { 'tr-xxx-2026-06': { date_paiement } } — statut "Payé/En attente"
      salairesParAvance: {},           // { avanceId: salaire du mois }
      avanceMensFiltreTravailleur: '',
      avanceLTFiltreTravailleur: '',
      showEcheancierModal: false,
      echeancier: [],
      avanceActive: null,
      montantAvanceEncours: 0,
      totalEcheancier: 0,
      showAvanceMoisDetailModal: false,
      avanceMoisDetail: null,
      // Primes
      primeForm: { mode: 'individuel', travailleur_id: null, moisStr: '', valeur: 0, libelle: '', beneficiaires: [] },
      primes: [],
      // Décompte
      moisDecompte: '',
      decompte: [],
      // Fiche de paie
      ficheTravailleurId: null,
      ficheMois: '',
      fichePaieHtml: '',
      // Impôts
      moisImpots: '',
      filtreNomImpots: '',
      lignesImpots: [],
      totauxImpots: null,
      paramsCharges: null,
      // Historique
      sousOngletHisto: 'travailleur',
      histoTravailleurId: null,
      histoAnnee: new Date().getFullYear(),
      historiqueTravailleur: [],
      historiqueAbsences: [],
      historiqueAnnee: [],
      // Détails
      showDetailsModal: false,
      detailsTravailleur: {},
      showSelectionModal: false,
      selectedTravailleurs: [],
      coordonneesEntreprise: { nom: '', adresse: '', telephone: '', email: '', logo: '' },
      // Accès par département
      currentUser: JSON.parse(localStorage.getItem('currentUser') || '{}'),
      // Historique des changements
      historiqueChangements: [],
      originalTravailleur: null,
      champsModifies: {},
      salaireInputRaw: null,
      primeValeurRaw: null,
      estNouveauTravailleur: false,
      // Validations des présences
      validationsPresences: [],
      moisPresence: '',
      // Tri des tableaux : { col, ordre } par table
      tris: {
        liste:         { col: 'nom',         ordre: 'asc' },
        presence:      { col: 'nom',         ordre: 'asc' },
        avanceSalaire: { col: 'travailleur', ordre: 'asc' },
        pret:          { col: 'travailleur', ordre: 'asc' },
        prime:         { col: 'travailleur', ordre: 'asc' },
        decompte:      { col: 'travailleur', ordre: 'asc' },
        impots:        { col: 'nom',         ordre: 'asc' },
        histModifs:    { col: 'date',        ordre: 'desc' },
        histAbsences:  { col: 'annee',       ordre: 'desc' },
        histAnnee:     { col: 'travailleur', ordre: 'asc' },
      },
    };
  },
  computed: {
    /**
     * Retourne la liste des départements auxquels l'utilisateur a accès (lecture ou écriture).
     * Si l'utilisateur a '*' dans travailleursDepartements, retourne tous les départements.
     */
    departementsAccessibles() {
      const perms = this.currentUser?.travailleursDepartements || {};
      if (perms['*'] === 'ecriture' || perms['*'] === 'lecture') {
        return this.departements.slice();
      }
      return Object.entries(perms)
        .filter(([, niveau]) => niveau === 'lecture' || niveau === 'ecriture')
        .map(([dept]) => dept);
    },
    /**
     * Départements où l'utilisateur peut écrire (peut valider les présences, ajouter primes, etc.).
     */
    departementsEcriture() {
      const perms = this.currentUser?.travailleursDepartements || {};
      if (perms['*'] === 'ecriture') return this.departements.slice();
      return Object.entries(perms)
        .filter(([, niveau]) => niveau === 'ecriture')
        .map(([dept]) => dept);
    },
    /**
     * Vrai si l'utilisateur peut écrire sur le département donné.
     */
    // (méthode, pas computed) -> voir peutEcrireDepartement ci-dessous
    /**
     * Travailleurs actifs filtrés par les départements accessibles.
     */
    travailleursActifs() {
      const accessibles = this.departementsAccessibles;
      return this.travailleurs.filter(t => t.actif && (accessibles.length === 0 || accessibles.includes(t.departement)));
    },
    /**
     * Liste complète filtrée par les départements accessibles (pour l'affichage).
     */
    travailleursFiltres() {
      const accessibles = this.departementsAccessibles;
      return this.travailleurs.filter(t => accessibles.length === 0 || accessibles.includes(t.departement));
    },
    salaireFieldValue() {
      if (this.salaireInputRaw !== null) return this.salaireInputRaw;
      const val = this.editionTravailleur?.salaire_net_total;
      if (val === null || val === undefined || val === 0 || val === '') return '';
      return new Intl.NumberFormat('fr-FR').format(Math.round(val)).replace(/\s/g, "'");
    },
    primeValeurFieldValue() {
      if (this.primeValeurRaw !== null) return this.primeValeurRaw;
      const val = this.primeForm?.valeur;
      if (val === null || val === undefined || val === 0 || val === '') return '';
      return new Intl.NumberFormat('fr-FR').format(Math.round(val)).replace(/\s/g, "'");
    },
    presenceTableauParDept() {
      const grouped = {};
      for (const ligne of this.presenceTableau) {
        const t = this.travailleurs.find(tr => tr.id === ligne.travailleur_id);
        if (!t) continue;
        const dept = t.departement;
        if (!grouped[dept]) grouped[dept] = [];
        grouped[dept].push(ligne);
      }
      return grouped;
    },
    avancesMensuellesFiltrees() {
      if (!this.avanceMensFiltreTravailleur) return this.avancesMensuelles;
      return this.avancesMensuelles.filter(a => a.travailleur_id === this.avanceMensFiltreTravailleur);
    },
    avancesLongTermeFiltrees() {
      if (!this.avanceLTFiltreTravailleur) return this.avancesLongTerme;
      return this.avancesLongTerme.filter(a => a.travailleur_id === this.avanceLTFiltreTravailleur);
    },
    totalAvancesMensuelles() {
      return this.avancesMensuellesFiltrees.reduce((s, a) => s + (a.montant || 0), 0);
    },
    totalAvancesLongTerme() {
      return this.avancesLongTermeFiltrees.reduce((s, a) => s + (a.montant || 0), 0);
    },
    moisDisponibles() {
        const options = [];
        const aujourdhui = new Date();
        for (let i = -6; i <= 6; i++) {
            const date = new Date(aujourdhui.getFullYear(), aujourdhui.getMonth() + i, 1);
            const valeur = `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}`;
            const libelle = date.toLocaleDateString('fr-FR', { month: 'long', year: '2-digit' });
            options.push({ valeur, libelle });
        }
        return options;
    },
    moisDisponiblesPresence() {
        const options = [];
        const aujourdhui = new Date();
        for (let i = -6; i <= 0; i++) {
        const date = new Date(aujourdhui.getFullYear(), aujourdhui.getMonth() + i, 1);
        const valeur = `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}`;
        const libelle = date.toLocaleDateString('fr-FR', { month: 'long', year: '2-digit' });
        options.push({ valeur, libelle });
        }
        return options;
    },

    // ─── Tables triées ───
    travailleursFiltresTries() {
      return this.trierLignes(this.travailleursFiltres, 'liste', {
        nom:         t => t.nom || '',
        postnom:     t => t.postnom || '',
        prenom:      t => t.prenom || '',
        departement: t => t.departement || '',
        poste:       t => this.getNomPosteTravail(t.poste_travail_id),
        salaire:     t => t.salaire_net_total || 0,
        vacances:    t => this.getJoursVacancesRestants(t),
        actif:       t => t.actif ? 1 : 0,
      });
    },
    presenceTableauParDeptTrie() {
      const grouped = this.presenceTableauParDept;
      const out = {};
      for (const dept in grouped) {
        out[dept] = this.trierLignes(grouped[dept], 'presence', {
          nom:        l => l.nom || '',
          vacances:   l => l.jours_vacances || 0,
          maladie:    l => l.jours_maladie || 0,
          suspension: l => l.jours_suspension || 0,
          motif:      l => l.motif || '',
        });
      }
      return out;
    },
    avancesMensuellesTriees() {
      return this.trierLignes(this.avancesMensuellesFiltrees, 'avanceSalaire', {
        travailleur: a => this.getNomTravailleur(a.travailleur_id),
        mois:        a => a.mois_concerne || '',
        montant:     a => a.montant || 0,
        salaire:     a => this.salairesParAvance[a.id] || 0,
        pourcent:    a => {
          const s = this.salairesParAvance[a.id] || 0;
          return s ? (a.montant / s) * 100 : 0;
        },
      });
    },
    avancesLongTermeTriees() {
      return this.trierLignes(this.avancesLongTermeFiltrees, 'pret', {
        travailleur: a => this.getNomTravailleur(a.travailleur_id),
        date:        a => a.date_avance || '',
        montant:     a => a.montant || 0,
        rembourse:   a => this.rembsParAvance[a.id] || 0,
        reste:       a => a.montant - (this.rembsParAvance[a.id] || 0),
        statut:      a => this.getStatutAvance(a),
      });
    },
    primesTriees() {
      return this.trierLignes(this.primes, 'prime', {
        travailleur: p => this.getNomTravailleur(p.travailleur_id),
        mois:        p => `${p.annee}-${String(p.mois).padStart(2, '0')}`,
        montant:     p => p.montant || 0,
        libelle:     p => p.libelle || '',
        payee:       p => p.payee ? 1 : 0,
      });
    },
    decompteTrie() {
      return this.trierLignes(this.decompte, 'decompte', {
        travailleur:    d => d.nom || '',
        salaire:        d => d.salaire_net || 0,
        avances:        d => d.avances || 0,
        remboursements: d => d.remboursements || 0,
        suspensions:    d => d.montant_suspension || 0,
        primes:         d => d.primes || 0,
        net:            d => d.net || 0,
      });
    },
    lignesImpotsTriees() {
      return this.trierLignes(this.lignesImpots, 'impots', {
        nom:           l => l.nom || '',
        salaireNet:    l => l.salaireNetTotal || 0,
        salaireBrut:   l => l.salaireBrut || 0,
        brutImposable: l => l.brutImposable || 0,
        cnssSal:       l => l.cnssSal || 0,
        cnssPat:       l => l.cnssPat || 0,
        onem:          l => l.onem || 0,
        inpp:          l => l.inpp || 0,
        ipr:           l => l.ipr || 0,
        totalCharges:  l => l.totalCharges || 0,
        coutTotal:     l => l.coutTotalEmployeur || 0,
      });
    },
    historiqueTravailleurTrie() {
      return this.trierLignes(this.historiqueTravailleur, 'histModifs', {
        date:      h => h.date_modification || '',
        champ:     h => h.champ || '',
        ancienne:  h => h.ancien_valeur == null ? '' : String(h.ancien_valeur),
        nouvelle:  h => h.nouvelle_valeur == null ? '' : String(h.nouvelle_valeur),
      });
    },
    historiqueAbsencesTrie() {
      return this.trierLignes(this.historiqueAbsences, 'histAbsences', {
        annee:       a => a.annee || 0,
        vacances:    a => a.vacances || 0,
        suspensions: a => a.suspensions || 0,
      });
    },
    historiqueAnneeTrie() {
      return this.trierLignes(this.historiqueAnnee, 'histAnnee', {
        travailleur: a => a.nom || '',
        vacances:    a => a.vacances || 0,
        suspensions: a => a.suspensions || 0,
      });
    },
 
  },

  watch: {
    onglet(newVal) {
      // ✅ Reflète l'onglet dans l'URL (replace → pas d'entrée d'historique)
      if (this.$route.query.tab !== newVal) {
        this.$router.replace({ query: { ...this.$route.query, tab: newVal } });
      }
      if (newVal === 'decompte') this.chargerDecompte();
      if (newVal === 'presence') this.chargerPresenceTableau();
      if (newVal === 'avances-salaire' || newVal === 'prets') this.chargerAvances();
      if (newVal === 'primes') this.chargerPrimes();
      if (newVal === 'impots') this.chargerImpotsCharges();
      if (newVal === 'historique') {
        this.chargerHistoriqueTravailleur();
        this.chargerHistoriqueAnnee();
      }
      if (newVal === 'fiche') this.genererFichePaie();
    },
    ficheTravailleurId: {
      handler() { this.genererFichePaie(); },
      immediate: true
    },
    ficheMois: {
      handler() { this.genererFichePaie(); },
      immediate: true
    },
    moisImpots: {
      handler(val) { if (val) this.chargerImpotsCharges(); },
      immediate: true
    },
    moisPresence: {
      handler(val) { if (val) { this.chargerPresenceTableau(); this.chargerValidationsPresences(); } },
      immediate: true
    },
    moisDecompte: {
      handler(val) { if (val) this.chargerDecompte(); },
      immediate: true
    },
  },


  async mounted() {
    const user = JSON.parse(localStorage.getItem('currentUser') || '{}');
    if (!await hasPermission(user, 'travailleurs', 'lecture')) return this.$router.push('/');

    // ⚠️ Initialiser les mois AVANT tout appel qui en dépend
    const mc = this.getMoisLocal();
    this.moisPresence = mc;
    this.moisDecompte = mc;
    this.moisImpots = mc;
    this.ficheMois = mc;
    this.primeForm.moisStr = mc;

    await this.chargerDonnees();
    await this.chargerParamsCharges();
    this.chargerPresenceTableau();
    this.chargerHistoriqueTravailleur();
    this.chargerHistoriqueAnnee();
    // ✅ Si l'onglet actif a été fixé par l'URL (retour navigateur, bookmark),
    //    on déclenche le chargement correspondant (le watcher ne s'exécute pas au montage)
    if (this.onglet === 'impots') this.chargerImpotsCharges();
    else if (this.onglet === 'decompte') this.chargerDecompte();
    else if (this.onglet === 'presence') this.chargerPresenceTableau();
    else if (this.onglet === 'avances-salaire' || this.onglet === 'prets') this.chargerAvances();
    else if (this.onglet === 'primes') this.chargerPrimes();
    else if (this.onglet === 'fiche') this.genererFichePaie();
    else if (this.onglet === 'historique') {
      this.chargerHistoriqueTravailleur();
      this.chargerHistoriqueAnnee();
    }
  },
  methods: {
    peutEcrireDepartement(departement) {
      return this.departementsEcriture.includes(departement);
    },
    calcularDateEffet() {
      const now = new Date();
      if (now.getDate() === 1) return aujourdhuiISO();
      const d = new Date(now.getFullYear(), now.getMonth() + 1, 1);
      return d.toISOString().slice(0, 10);
    },
    onChampChange(champ) {
      if (!this.originalTravailleur) return;
      if (JSON.stringify(this.originalTravailleur[champ]) !== JSON.stringify(this.editionTravailleur[champ])) {
        this.champsModifies[champ] = true;
      } else {
        delete this.champsModifies[champ];
      }
    },
    onSalaireInput(event) {
      this.salaireInputRaw = event.target.value;
      const cleaned = event.target.value.replace(/[^\d]/g, '');
      this.editionTravailleur.salaire_net_total = cleaned ? parseInt(cleaned, 10) : 0;
      this.onChampChange('salaire_net_total');
    },
    onSalaireBlur() {
      this.salaireInputRaw = null;
    },
    onPrimeValeurInput(event) {
      this.primeValeurRaw = event.target.value;
      const cleaned = event.target.value.replace(/[^\d]/g, '');
      this.primeForm.valeur = cleaned ? parseInt(cleaned, 10) : 0;
    },
    onPrimeValeurBlur() {
      this.primeValeurRaw = null;
    },
    getChampLabel(champ) {
      const labels = {
        nom: 'Nom', postnom: 'Postnom', prenom: 'Prénom',
        date_naissance: 'Date naissance', date_debut: 'Date début',
        departement: 'Département', poste_travail_id: 'Poste',
        nb_personnes_charge: 'Personnes à charge',
        salaire_net_total: 'Salaire net',
        soumis_ipr: 'Soumis IPR', soumis_cnss: 'Soumis CNSS', actif: 'Actif'
      };
      return labels[champ] || champ;
    },
    formatValeurChamp(champ, val) {
      if (val === null || val === undefined) return '(vide)';
      if (champ === 'salaire_net_total') return this.formatMontant(val, 'CDF');
      if (['soumis_ipr', 'soumis_cnss', 'actif'].includes(champ)) return val ? 'Oui' : 'Non';
      return String(val);
    },
    formatDateHeure(dateStr) {
      if (!dateStr) return '';
      return new Date(dateStr).toLocaleString('fr-FR');
    },
    async chargerHistoriqueChangements(travailleurId) {
      if (!travailleurId) { this.historiqueChangements = []; return; }
      const hist = await db.travailleurs_historique.where('travailleur_id').equals(travailleurId).toArray();
      hist.sort((a, b) => new Date(b.date_modification) - new Date(a.date_modification));
      this.historiqueChangements = hist;
    },
    /**
     * Retourne le salaire net du travailleur pour un mois donné (historique).
     * Cherche dans salaires_historique la ligne la plus récente dont date_effet <= fin du mois.
     * Fallback : travailleur.salaire_net_total.
     */
    async getSalaireMois(travailleurId, annee, mois) {
      const finMois = new Date(annee, mois, 0).toISOString().slice(0, 10);
      const lignes = await db.salaires_historique
        .where('travailleur_id').equals(travailleurId)
        .and(h => h.date_effet <= finMois)
        .toArray();
      if (lignes.length > 0) {
        lignes.sort((a, b) => new Date(b.date_effet) - new Date(a.date_effet));
        return lignes[0].montant;
      }
      const t = await db.travailleurs.get(travailleurId);
      return t?.salaire_net_total || 0;
    },
    arrondirCentaineInferieure(montant) { return Math.floor(montant / 100) * 100; },
    formatMontant(montant, devise) {
      if (montant === undefined || montant === null) return '0';
      if (devise === 'CDF') {
        return new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 0 }).format(Math.round(montant)).replace(/\s/g, "'");
      } else {
        return new Intl.NumberFormat('fr-FR', { minimumFractionDigits: 1, maximumFractionDigits: 1 }).format(montant).replace(/\s/g, "'");
      }
    },
    
    formatInputNumberLive(event, devise) {
        let value = event.target.value;
        value = value.replace(/[^\d.,]/g, '');
        value = value.replace(/,/g, '.');
        const parts = value.split('.');
        if (parts.length > 2) value = parts[0] + '.' + parts.slice(1).join('');
        event.target.value = value;
    },
    getMoisLocal() {
        const now = new Date();
        const y = now.getFullYear();
        const m = String(now.getMonth() + 1).padStart(2, '0');
        return `${y}-${m}`;
    },
    formatInputNumberBlur(event, devise) {
        let value = event.target.value;
        if (value === '') value = '0';
        let number = parseFloat(value);
        if (isNaN(number)) number = 0;
        event.target.value = this.formatMontant(number, devise);
    },
    formatDate(d) { return d ? new Date(d).toLocaleDateString('fr-FR') : ''; },
    formatMoisAnnee(m) { 
        if (!m) return '';
        const [a, mo] = m.split('-'); 
        return new Date(a, mo-1).toLocaleDateString('fr-FR', { month: 'long', year: '2-digit' }); 
    },
    getNomPosteTravail(id) {
      const pt = this.postesTravail.find(p => p && p.id === id);
      return pt ? pt.nom : (id || '');
    },
    getNomTravailleur(id) { const t = this.travailleurs.find(t => t.id === id); return t ? `${t.nom} ${t.prenom}` : ''; },
    getJoursVacancesRestants(t) {
      const priseAnnee = this.anneeSelectionnee;
      const debut = t.date_debut ? new Date(t.date_debut) : null;
      let droit = this.paramsConges.joursVacancesAnnuels;
      if (debut && debut.getFullYear() === priseAnnee) {
        const moisRestants = 12 - debut.getMonth();
        droit = Math.round(droit * moisRestants / 12);
      }
      // Cumul des jours pris dans l'année sélectionnée
      const pris = this.presenceTableau.filter(p => p.travailleur_id === t.id && p.annee === priseAnnee)
        .reduce((sum, p) => sum + (p.jours_vacances || 0), 0);
      return Math.max(0, droit - pris);
    },
    async chargerAvances() {
      const all = await db.avances.toArray();

      const sortKey = (a) => {
        const n = this.getNomTravailleur(a.travailleur_id) || a.travailleur_id;
        const d = a.type === 'mois' ? (a.mois_concerne || '') : (a.date_avance || '');
        return `${n}|${d}`;
      };

      this.avancesMensuelles = all.filter(a => a.type === 'mois')
        .sort((a, b) => sortKey(a).localeCompare(sortKey(b)));
      this.avancesLongTerme = all.filter(a => a.type === 'annee')
        .sort((a, b) => sortKey(a).localeCompare(sortKey(b)));

      // Détail + total des rembs par avance
      const allRembs = await db.remboursements_avances.toArray();
      const totals = {};
      const details = {};
      for (const r of allRembs) {
        totals[r.avance_id] = (totals[r.avance_id] || 0) + r.montant_rembourse;
        if (!details[r.avance_id]) details[r.avance_id] = [];
        details[r.avance_id].push({
          id: r.id,
          mois: r.mois_remboursement,
          montant: r.montant_rembourse,
        });
      }
      for (const id in details) {
        details[id].sort((a, b) => a.mois.localeCompare(b.mois));
      }
      this.rembsParAvance = totals;
      this.rembsDetailParAvance = details;

      // Map paiements salaires pour statut "effectif"
      const paiements = await db.paiements_salaires.toArray();
      const pMap = {};
      for (const p of paiements) {
        pMap[`${p.travailleur_id}-${p.annee}-${String(p.mois).padStart(2, '0')}`] = {
          date_paiement: p.date_paiement,
        };
      }
      this.paiementsMap = pMap;

      // Salaires du mois pour les avances mensuelles
      const salaires = {};
      for (const av of this.avancesMensuelles) {
        if (!av.mois_concerne) continue;
        const [y, m] = av.mois_concerne.split('-').map(Number);
        if (!y || !m) continue;
        salaires[av.id] = await this.getSalaireMois(av.travailleur_id, y, m);
      }
      this.salairesParAvance = salaires;
    },

    hasPaiement(av) {
      return !!this.paiementsMap[`${av.travailleur_id}-${av.mois_concerne}`];
    },

    getStatutAvance(av) {
      // Statut effectif : ne compte que les rembs dont le salaire du mois est payé
      const rembs = this.rembsDetailParAvance[av.id] || [];
      let effectif = 0;
      for (const r of rembs) {
        if (this.paiementsMap[`${av.travailleur_id}-${r.mois}`]) {
          effectif += r.montant;
        }
      }
      return effectif >= av.montant ? 'rembourse' : 'en_cours';
    },

    getPourcentSalaire(av) {
      const salaire = this.salairesParAvance[av.id] || 0;
      if (!salaire) return '-';
      return ((av.montant / salaire) * 100).toFixed(1);
    },
    async chargerPrimes() {
      this.primes = await db.primes.toArray();
    },
    async chargerDonnees() {
      this.travailleurs = await db.travailleurs.toArray();
      const pt = await db.reglages.where('cle').equals('postes_travail').first();
      this.postesTravail = pt ? pt.valeur : [];
      const pc = await db.reglages.where('cle').equals('params_conges').first();
      if (pc) this.paramsConges = pc.valeur;
      const deps = await db.reglages.where('cle').equals('departements').first();
      this.departements = deps ? deps.valeur : [];
      await this.chargerAvances();
      this.primes = await db.primes.toArray();
      const coord = await db.reglages.where('cle').equals('coordonnees').first();
      this.coordonneesEntreprise = coord ? coord.valeur : { nom: '', adresse: '', telephone: '', email: '', logo: '' };
      // Charger les validations de présence pour le mois affiché
      await this.chargerValidationsPresences();
      // Si on édite un travailleur, recharger son historique
      if (this.editionTravailleur?.id) {
        await this.chargerHistoriqueChangements(this.editionTravailleur.id);
      }
    },
    async chargerValidationsPresences() {
      if (!this.moisPresence) { this.validationsPresences = []; return; }
      const parts = this.moisPresence.split('-').map(Number);
      const annee = parts[0];
      const mois = parts[1];
      if (!annee || !mois) { this.validationsPresences = []; return; }
      this.validationsPresences = await db.validations_presences
        .where('annee').equals(annee)
        .and(v => v.mois === mois)
        .toArray();
    },
    async chargerParamsCharges() {
      const reg = await db.reglages.where('cle').equals('parametres_charges_sociales').first();
      this.paramsCharges = reg ? reg.valeur : this.getDefaultParamsCharges();
    },
    getDefaultParamsCharges() {
      return {
        taux: { cnss_salarial: 0.05, cnss_patronal: 0.13, inpp: 0.02, onem: 0.005 },
        indemnites_fixes: { transport: 50000, logement: 50000 },
        bareme_ipr_annuel: [
          { plafond: 1944000, taux: 0.03 },
          { plafond: 21600000, taux: 0.15 },
          { plafond: 43200000, taux: 0.30 },
          { plafond: null, taux: 0.40 }
        ]
      };
    },
    // Liste
    nouveauTravailleur() {
      this.estNouveauTravailleur = true;
      this.editionTravailleur = {
        id: null, nom: '', postnom: '', prenom: '', date_naissance: '', date_debut: aujourdhuiISO(),
        departement: this.departementsEcriture[0] || this.departements[0] || '', poste_travail_id: this.postesTravail[0] || '',
        salaire_net_total: 0, nb_personnes_charge: 0, soumis_ipr: true, soumis_cnss: true, actif: true
      };
      this.originalTravailleur = null;
      this.historiqueChangements = [];
      this.champsModifies = {};
      this.salaireInputRaw = null;
      this.showTravailleurModal = true;
    },
    editerTravailleur(t) {
      this.estNouveauTravailleur = false;
      this.editionTravailleur = { ...t };
      this.originalTravailleur = { ...t };
      this.champsModifies = {};
      this.salaireInputRaw = null;
      this.chargerHistoriqueChangements(t.id);
      this.showTravailleurModal = true;
    },
    voirDetailsTravailleur(t) { this.detailsTravailleur = t; this.showDetailsModal = true; },
    async sauvegarderActifTravailleur(t) { await db.travailleurs.update(t.id, { actif: t.actif }); },
    async sauvegarderTravailleur() {
      if (!this.editionTravailleur.nom || !this.editionTravailleur.prenom) {
        return alert("Nom et prénom obligatoires");
      }
      if (this.estNouveauTravailleur && this.editionTravailleur.date_debut < aujourdhuiISO()) {
        return alert("La date d'embauche ne peut pas être dans le passé.");
      }

      await this.chargerParamsCharges();
      const data = { ...this.editionTravailleur, devise_salaire: 'CDF' };
      if (data.salaire_net_total) {
        const netImposableCible = data.salaire_net_total - this.paramsCharges.indemnites_fixes.transport - this.paramsCharges.indemnites_fixes.logement;
        data.salaire_brut_calcule = trouverBrutDepuisNetImposable(netImposableCible, this.paramsCharges, data.nb_personnes_charge || 0);
      } else {
        data.salaire_brut_calcule = 0;
      }
      data.salaire_actuel = data.salaire_net_total;

      const ancien = data.id ? await db.travailleurs.get(data.id) : null;
      const maintenant = new Date().toISOString();

      if (!ancien) {
        // ─── Nouveau travailleur ───
        data.id = crypto.randomUUID();
        await apiService.ajouter('travailleurs', data);

        const champsInitiaux = ['nom', 'prenom', 'postnom', 'departement', 'poste_travail_id',
                                'salaire_net_total', 'date_debut', 'nb_personnes_charge',
                                'soumis_ipr', 'soumis_cnss'];
        for (const champ of champsInitiaux) {
          if (data[champ] === null || data[champ] === undefined) continue;
          await db.travailleurs_historique.add({
            id: crypto.randomUUID(),
            travailleur_id: data.id,
            date_modification: maintenant,
            date_effet: null,
            modifie_par: this.currentUser.id,
            champ,
            ancien_valeur: null,
            nouvelle_valeur: data[champ]
          });
        }

        await db.salaires_historique.add({
          id: crypto.randomUUID(),
          travailleur_id: data.id,
          date_effet: data.date_debut || aujourdhuiISO(),
          montant: data.salaire_net_total || 0,
          motif: 'Salaire initial'
        });
      } else {
        // ─── Modification d'un travailleur existant ───
        const dateEffet = this.calcularDateEffet();
        const champsDifferes = ['salaire_net_total', 'poste_travail_id', 'departement',
                                'nb_personnes_charge', 'soumis_ipr', 'soumis_cnss'];
        const champsInstantanes = ['nom', 'postnom', 'prenom', 'date_naissance', 'date_debut', 'actif'];

        for (const champ of champsDifferes) {
          if (JSON.stringify(ancien[champ]) === JSON.stringify(data[champ])) continue;
          await db.travailleurs_historique.add({
            id: crypto.randomUUID(),
            travailleur_id: data.id,
            date_modification: maintenant,
            date_effet: dateEffet,
            modifie_par: this.currentUser.id,
            champ,
            ancien_valeur: ancien[champ] ?? null,
            nouvelle_valeur: data[champ] ?? null
          });

          if (champ === 'salaire_net_total') {
            const existing = await db.salaires_historique
              .where({ travailleur_id: data.id, date_effet: dateEffet })
              .first();
            if (existing) {
              await db.salaires_historique.update(existing.id, { montant: data[champ] });
            } else {
              await db.salaires_historique.add({
                id: crypto.randomUUID(),
                travailleur_id: data.id,
                date_effet: dateEffet,
                montant: data[champ],
                motif: 'Modification via fiche travailleur'
              });
            }
          }
        }

        for (const champ of champsInstantanes) {
          if (JSON.stringify(ancien[champ]) === JSON.stringify(data[champ])) continue;
          await db.travailleurs_historique.add({
            id: crypto.randomUUID(),
            travailleur_id: data.id,
            date_modification: maintenant,
            date_effet: null,
            modifie_par: this.currentUser.id,
            champ,
            ancien_valeur: ancien[champ] ?? null,
            nouvelle_valeur: data[champ] ?? null
          });
        }

        await db.travailleurs.update(data.id, data);
      }

      this.showTravailleurModal = false;
      this.champsModifies = {};
      this.salaireInputRaw = null;
      await this.chargerDonnees();
    },
    async supprimerTravailleur(id) {
      if (confirm('Supprimer ce travailleur ?')) {
        await apiService.supprimer('travailleurs', id);
        await this.chargerDonnees();
      }
    },
    // Présence
    async chargerPresenceTableau() {
      if (!this.moisPresence) { this.presenceTableau = []; return; }
      const parts = this.moisPresence.split('-').map(Number);
      const annee = parts[0];
      const mois = parts[1];
      if (!annee || !mois || isNaN(annee) || isNaN(mois)) { this.presenceTableau = []; return; }
      const lignes = [];
      for (let t of this.travailleursActifs) {
        let presence = await db.presence_suspension.where({ travailleur_id: t.id, annee, mois }).first();
        if (!presence) {
          presence = { travailleur_id: t.id, annee, mois, jours_vacances: 0, jours_maladie: 0, jours_suspension: 0, motif: '' };
        } else if (presence.jours_maladie === undefined) {
          presence = { ...presence, jours_maladie: 0 };
        }
        lignes.push({ ...presence, nom: `${t.nom} ${t.prenom}` });
      }
      this.presenceTableau = lignes;
    },
    estValide(departement) {
      if (!this.moisPresence) return false;
      const parts = this.moisPresence.split('-').map(Number);
      const annee = parts[0];
      const mois = parts[1];
      if (!annee || !mois) return false;
      return this.validationsPresences.some(v =>
        v.departement === departement && v.annee === annee && v.mois === mois
      );
    },
    getDateValidation(departement) {
      if (!this.moisPresence) return '';
      const parts = this.moisPresence.split('-').map(Number);
      const annee = parts[0];
      const mois = parts[1];
      if (!annee || !mois) return '';
      const v = this.validationsPresences.find(v =>
        v.departement === departement && v.annee === annee && v.mois === mois
      );
      return v ? v.dateValidation : '';
    },
    async validerPresences(departement) {
      if (!this.peutEcrireDepartement(departement)) {
        return alert("Vous n'avez pas les droits pour valider ce département.");
      }
      if (!this.moisPresence) return;
      const parts = this.moisPresence.split('-').map(Number);
      const annee = parts[0];
      const mois = parts[1];
      if (!annee || !mois) return;
      if (estMoisFutur(annee, mois)) {
        return alert("Impossible de valider les présences d'un mois futur.");
      }
      if (!confirm(`Valider les présences de ${departement} pour ${mois}/${annee} ?\n\nLes présences ne pourront plus être modifiées.`)) return;

      // Sauvegarder les présences affichées du département
      const lignesDept = (this.presenceTableauParDept[departement] || []);
      for (const ligne of lignesDept) {
        const { travailleur_id, annee: an, mois: mo, jours_vacances, jours_maladie, jours_suspension, motif } = ligne;
        const existant = await db.presence_suspension.where({ travailleur_id, annee: an, mois: mo }).first();
        const data = {
          jours_vacances: jours_vacances || 0,
          jours_maladie: jours_maladie || 0,
          jours_suspension: jours_suspension || 0,
          motif: motif || ''
        };
        if (existant) {
          await db.presence_suspension.update(existant.id, data);
        } else {
          await db.presence_suspension.add({
            id: crypto.randomUUID(),
            travailleur_id, annee: an, mois: mo, ...data
          });
        }
      }

      // Créer les lignes manquantes (0/0/0/0) pour les travailleurs absents du tableau
      const travailleursDept = this.travailleurs.filter(t => t.departement === departement && t.actif);
      for (const t of travailleursDept) {
        const existant = await db.presence_suspension.where({ travailleur_id: t.id, annee, mois }).first();
        if (!existant) {
          await db.presence_suspension.add({
            id: crypto.randomUUID(),
            travailleur_id: t.id,
            annee, mois,
            jours_vacances: 0, jours_maladie: 0, jours_suspension: 0, motif: ''
          });
        }
      }

      // Insérer la validation
      await db.validations_presences.add({
        id: crypto.randomUUID(),
        departement,
        annee, mois,
        dateValidation: new Date().toISOString(),
        validePar: this.currentUser.id
      });

      await this.chargerValidationsPresences();
      await this.chargerPresenceTableau();
      alert(`Présences de ${departement} validées pour ${mois}/${annee}.`);
    },
    async corrigerPresences(departement) {
      if (!this.moisPresence) return;
      const parts = this.moisPresence.split('-').map(Number);
      const annee = parts[0];
      const mois = parts[1];
      if (!annee || !mois) return;
      // Vérifier qu'aucun paiement de solde n'existe pour un travailleur du département
      const travailleursDept = this.travailleurs.filter(t => t.departement === departement);
      for (const t of travailleursDept) {
        const paiement = await db.paiements_salaires
          .where({ travailleur_id: t.id, annee, mois })
          .first();
        if (paiement) {
          return alert(`Impossible de corriger : le solde de ${t.nom} ${t.prenom} est déjà payé pour ce mois.\n\nAnnulez d'abord le paiement dans la caisse.`);
        }
      }
      if (!confirm(`Corriger les présences de ${departement} ?\n\nCela débloquera la modification.`)) return;
      const v = await db.validations_presences
        .where('departement').equals(departement)
        .and(v => v.annee === annee && v.mois === mois)
        .first();
      if (v) await db.validations_presences.delete(v.id);
      await this.chargerValidationsPresences();
      alert(`Présences de ${departement} déverrouillées pour correction.`);
    },
    // Avances
    async ouvrirEcheancierAvance(av) {
      this.avanceActive = av;
      this.montantAvanceEncours = av.montant;

      const rembs = await db.remboursements_avances.where('avance_id').equals(av.id).toArray();
      const rembsByMonth = {};
      for (const r of rembs) rembsByMonth[r.mois_remboursement] = r;

      // Prêt soldé = total rembs effectifs (mois payés) >= montant
      let effectif = 0;
      for (const r of rembs) {
        if (this.paiementsMap[`${av.travailleur_id}-${r.mois_remboursement}`]) {
          effectif += r.montant_rembourse;
        }
      }
      const isSolde = effectif >= av.montant;

      // Fenêtre de mois modifiables
      const now = new Date();
      const yNow = now.getFullYear();
      const mNow = now.getMonth();
      const moisCourant = new Date(yNow, mNow, 1);
      const finAnnee = new Date(yNow, 11, 1);
      const troisMois = new Date(yNow, mNow + 2, 1);
      const limiteHaute = finAnnee > troisMois ? finAnnee : troisMois;

      // Bornes de la grille
      const start = new Date(av.date_avance);
      let endLimit = limiteHaute;

      if (isSolde) {
        // Prêt soldé : afficher jusqu'au dernier remb
        if (rembs.length) {
          const lastRemb = rembs.reduce((max, r) => r.mois_remboursement > max ? r.mois_remboursement : max, '');
          const [ly, lm] = lastRemb.split('-').map(Number);
          endLimit = new Date(ly, lm - 1, 1);
        } else {
          endLimit = start;
        }
      } else if (rembs.length) {
        const lastRemb = rembs.reduce((max, r) => r.mois_remboursement > max ? r.mois_remboursement : max, '');
        const [ly, lm] = lastRemb.split('-').map(Number);
        const lastRembDate = new Date(ly, lm - 1, 1);
        if (lastRembDate > endLimit) endLimit = lastRembDate;
      }

      // Grille de mois (sans toISOString → pas de décalage UTC)
      const months = [];
      let cur = new Date(start.getFullYear(), start.getMonth(), 1);
      while (cur <= endLimit) {
        const y = cur.getFullYear();
        const m = String(cur.getMonth() + 1).padStart(2, '0');
        months.push(`${y}-${m}`);
        cur.setMonth(cur.getMonth() + 1);
      }

      this.echeancier = months.map(mois => {
        const [y, mo] = mois.split('-').map(Number);
        const existing = rembsByMonth[mois];
        const salairePaye = !!this.paiementsMap[`${av.travailleur_id}-${y}-${String(mo).padStart(2, '0')}`];
        const moisDate = new Date(y, mo - 1, 1);

        const estModifiable = !isSolde
          && moisDate >= moisCourant
          && moisDate <= limiteHaute
          && !salairePaye;

        return {
          mois,
          montant: existing ? this.formatMontant(existing.montant_rembourse, 'CDF') : '',
          rembId: existing?.id || null,
          locked: !estModifiable,
        };
      });

      this.calculerTotalEcheancier();
      this.showEcheancierModal = true;
    },

    async sauvegarderEcheancier() {
      const avanceId = this.avanceActive.id;

      // Sauvegarde uniquement les mois déverrouillés
      for (const row of this.echeancier) {
        if (row.locked) continue;
        const montant = this.parseMontant(row.montant);

        if (row.rembId) {
          if (montant > 0) {
            await db.remboursements_avances.update(row.rembId, { montant_rembourse: montant });
          } else {
            await db.remboursements_avances.delete(row.rembId);
          }
        } else if (montant > 0) {
          await db.remboursements_avances.add({
            id: `remb-${avanceId}-${row.mois}`,
            avance_id: avanceId,
            mois_remboursement: row.mois,
            montant_rembourse: montant,
          });
        }
      }

      // Validation total = montant avance
      const all = await db.remboursements_avances.where('avance_id').equals(avanceId).toArray();
      const total = all.reduce((s, r) => s + r.montant_rembourse, 0);
      if (Math.abs(total - this.montantAvanceEncours) > 0.01) {
        alert(`⚠️ Total échéancier (${this.formatMontant(total, 'CDF')} CDF) ≠ montant avance (${this.formatMontant(this.montantAvanceEncours, 'CDF')} CDF).\n\nAjustez les mois non verrouillés.`);
        return;
      }

      alert('Échéancier mis à jour');
      this.showEcheancierModal = false;
      await this.chargerAvances();
    },

    voirDetailAvanceMois(av) {
      this.avanceMoisDetail = {
        travailleur_id: av.travailleur_id,
        mois_concerne: av.mois_concerne,
        montant_total: av.montant,
        details: av.details || [],
      };
      this.showAvanceMoisDetailModal = true;
    },
    calculerTotalEcheancier() {
      this.totalEcheancier = this.echeancier.reduce((sum, e) => sum + this.parseMontant(e.montant), 0);
    },
    parseMontant(val) { return val ? parseFloat(val.toString().replace(/'/g, '').replace(/,/g, '.')) : 0; },
    // Primes
    async attribuerPrimes() {
      if (!this.primeForm.moisStr) return alert('Sélectionnez un mois');
      const parts = this.primeForm.moisStr.split('-').map(Number);
      const annee = parts[0];
      const mois = parts[1];
      if (!annee || !mois) return alert('Mois invalide');

      // Vérifier qu'aucun bénéficiaire n'est déjà payé pour ce mois
      let beneficiairesCheck = [];
      if (this.primeForm.mode === 'individuel') {
        if (!this.primeForm.travailleur_id) return alert('Sélectionnez un travailleur');
        beneficiairesCheck = [this.primeForm.travailleur_id];
      } else {
        beneficiairesCheck = this.primeForm.beneficiaires;
        if (!beneficiairesCheck.length) return alert('Sélectionnez au moins un bénéficiaire');
      }
      for (const tid of beneficiairesCheck) {
        const t = this.travailleurs.find(tr => tr.id === tid);
        if (!t) continue;
        if (!this.peutEcrireDepartement(t.departement)) {
          return alert(`Vous n'avez pas les droits d'écriture sur le département de ${t.nom}.`);
        }
        const paiementExistant = await db.paiements_salaires
          .where({ travailleur_id: tid, annee, mois })
          .first();
        if (paiementExistant) {
          return alert(`Le solde de ${t.nom} ${t.prenom} pour ${mois}/${annee} est déjà payé. Impossible d'ajouter une prime.`);
        }
      }

      const baseMontant = this.primeForm.valeur;
      let beneficiaires = [];
      if (this.primeForm.mode === 'individuel') {
        if (!this.primeForm.travailleur_id) return alert('Sélectionnez un travailleur');
        beneficiaires = [this.primeForm.travailleur_id];
      } else {
        beneficiaires = this.primeForm.beneficiaires;
        if (!beneficiaires.length) return alert('Sélectionnez au moins un bénéficiaire');
      }
      for (let tid of beneficiaires) {
        const t = this.travailleurs.find(tr => tr.id === tid);
        let montant = baseMontant;
        if (this.primeForm.mode === 'collectif_pourcent') {
          montant = (t.salaire_net_total || 0) * baseMontant / 100;
        }
        await db.primes.add({ id: crypto.randomUUID(), travailleur_id: tid, annee, mois, montant, libelle: this.primeForm.libelle, payee: false });
      }
      await this.chargerDonnees();
      alert('Primes attribuées');
    },
    async supprimerPrime(id) {
        if (confirm('Supprimer cette prime ?')) {
            await db.primes.delete(id);
            await this.chargerDonnees();
        }
    },
    // Décompte
    async chargerDecompte() {
        if (!this.moisDecompte) { this.decompte = []; return; }
        const parts = this.moisDecompte.split('-').map(Number);
        const annee = parts[0];
        const mois = parts[1];
        if (!annee || !mois || isNaN(annee) || isNaN(mois)) { this.decompte = []; return; }

        // ✅ Charge TOUTES les avances (pas seulement en_cours) pour retrouver les rembs
        const allAvances = await db.avances.toArray();
        const avancesById = new Map(allAvances.map(a => [a.id, a]));
        const allRembs = await db.remboursements_avances
            .where('mois_remboursement').equals(this.moisDecompte).toArray();

        const res = [];
        for (let t of this.travailleursActifs) {
            const salaireNet = await this.getSalaireMois(t.id, annee, mois);
            // Avances (uniquement les avances mensuelles avec mois_concerne = ce mois)
            const avances = allAvances
                .filter(a => a.travailleur_id === t.id && a.mois_concerne === this.moisDecompte)
                .reduce((s, a) => s + a.montant, 0);
            // Remboursements (via jointure avance)
            const remb = allRembs
                .filter(r => {
                    const av = avancesById.get(r.avance_id);
                    return av && av.travailleur_id === t.id;
                })
                .reduce((s, r) => s + r.montant_rembourse, 0);
            // Suspensions
            const pres = await db.presence_suspension.where({ travailleur_id: t.id, annee, mois }).first();
            const js = pres ? pres.jours_suspension : 0;
            const salaireJournalier = salaireNet / this.paramsConges.joursOuvrablesMois;
            const montantSusp = this.arrondirCentaineInferieure(salaireJournalier * js);
            // Primes
            const primes = (await db.primes.where({ travailleur_id: t.id, annee, mois }).toArray())
            .reduce((s, p) => s + p.montant, 0);
            // Net à payer = salaire net – suspension – avances – remboursements + primes
            const net = salaireNet - montantSusp - avances - remb + primes;
            res.push({
            travailleur_id: t.id,
            nom: `${t.nom} ${t.prenom}`,
            salaire_brut: t.salaire_brut_calcule || 0, // pour info uniquement
            salaire_net: salaireNet,
            avances,
            remboursements: remb,
            jours_suspension: js,
            montant_suspension: montantSusp,
            primes,
            net
            });
        }
        this.decompte = res;
        },
    exporterDecomptePDF() {
        const mois = this.formatMoisAnnee(this.moisDecompte);
        let html = `<html><head><title>Décompte ${mois}</title></head><body>
            <h2>Décompte mensuel - ${mois}</h2>
            <table border="1" cellpadding="4" cellspacing="0" style="border-collapse:collapse; width:100%; text-align:right;">
            <thead><tr><th>Travailleur</th><th>Salaire brut</th><th>Avances</th><th>Remb.</th><th>Suspensions</th><th>Primes</th><th>Net</th></tr></thead><tbody>`;
        for (let d of this.decompte) {
            html += `<tr>
            <td>${d.nom}</td>
            <td>${this.formatMontant(d.salaire_brut,'CDF')}</td>
            <td>${this.formatMontant(d.avances,'CDF')}</td>
            <td>${this.formatMontant(d.remboursements,'CDF')}</td>
            <td>${this.formatMontant(d.montant_suspension,'CDF')} (${d.jours_suspension} j)</td>
            <td>${this.formatMontant(d.primes,'CDF')}</td>
            <td>${this.formatMontant(d.net,'CDF')}</td>
            </tr>`;
        }
        html += `</tbody></table></body></html>`;
        const win = window.open('', '_blank');
        win.document.write(html);
        win.document.close();
        win.print();
    },
    // Fiche de paie
    async genererFichePaie() {
      if (!this.ficheTravailleurId || !this.ficheMois) {
        this.fichePaieHtml = '';
        return;
      }
      const parts = this.ficheMois.split('-').map(Number);
      const annee = parts[0];
      const mois = parts[1];
      if (!annee || !mois) { this.fichePaieHtml = ''; return; }
      const salaireMois = await this.getSalaireMois(this.ficheTravailleurId, annee, mois);
      this.fichePaieHtml = this.getFichePaieHTML(this.ficheTravailleurId, this.ficheMois, salaireMois);
    },
    getFichePaieHTML(travailleurId, moisStr, salaireMois = null) {
      const t = this.travailleurs.find(tr => tr.id === travailleurId);
      if (!t) return '';
      const ligne = this.decompte.find(d => d.travailleur_id === travailleurId);
      if (!ligne) return '';

      const salaireBase = salaireMois !== null ? salaireMois : (t.salaire_net_total || 0);
      const indemnites = this.paramsCharges.indemnites_fixes.transport + this.paramsCharges.indemnites_fixes.logement;
      const primesMois = ligne.primes || 0;
      const suspension = ligne.montant_suspension || 0;
      const joursSuspension = ligne.jours_suspension || 0;
      const joursTravailles = this.paramsConges.joursOuvrablesMois - joursSuspension;

      // Net de base (salaire net – suspension, sans prime et sans indemnités)
      const salaireNetBase = salaireBase - suspension - indemnites;
      // Net total imposable = salaireNetBase + primes (indemnités déjà retirées)
      const netTotalImposable = salaireNetBase + primesMois;
      // Le net imposable final doit être positif
      const netImposable = Math.max(0, netTotalImposable);

      // Brut total reconstitué à partir du net imposable (qui exclut les indemnités)
      const brutTotal = trouverBrutDepuisNetImposable(netImposable, this.paramsCharges, t.nb_personnes_charge || 0);

      // Brut hors prime (pour affichage)
      const netHorsPrime = Math.max(0, salaireNetBase);
      const brutHorsPrime = netHorsPrime > 0 
        ? trouverBrutDepuisNetImposable(netHorsPrime, this.paramsCharges, t.nb_personnes_charge || 0) 
        : 0;
      const primeBrute = brutTotal - brutHorsPrime;

      // Détails des cotisations sur le brut total
      const details = calculerTout(brutTotal, this.paramsCharges, t.nb_personnes_charge || 0);
      const cnssTheorique = details.cnssSal;
      const iprTheorique = details.ipr;
      const salaireNetTheorique = brutTotal - cnssTheorique - iprTheorique; // net imposable après impôts

      // Net à payer affiché = net imposable après impôts + indemnités - avances + remboursements
      const netAPayerFiche = salaireNetTheorique + indemnites - ligne.avances + (ligne.remboursements || 0);

      // Prime nette : différence entre le net avec prime et sans prime
      let primeNette = 0;
      if (primesMois > 0) {
        const detailsHorsPrime = calculerTout(brutHorsPrime, this.paramsCharges, t.nb_personnes_charge || 0);
        const netHorsPrimeTheorique = brutHorsPrime - detailsHorsPrime.cnssSal - detailsHorsPrime.ipr;
        primeNette = salaireNetTheorique - netHorsPrimeTheorique;
      }

      const cnssAffiche = t.soumis_cnss ? this.formatMontant(cnssTheorique, 'CDF') : '-';
      const iprAffiche = t.soumis_ipr ? this.formatMontant(iprTheorique, 'CDF') : '-';

      const entreprise = this.coordonneesEntreprise || { nom: '', adresse: '', telephone: '', email: '', logo: '' };
      const logoHtml = entreprise.logo ? `<img src="${entreprise.logo}" style="max-width:150px; height:auto;"/>` : '';

      return `
        <div style="font-family: Arial; padding:20px;">
          <table width="100%" style="margin-bottom:20px;">
            <tr>
              <td width="70%">
                <strong>${entreprise.nom || 'Entreprise'}</strong><br>
                ${entreprise.adresse ? entreprise.adresse + '<br>' : ''}
                ${entreprise.telephone ? 'Tél : ' + entreprise.telephone + '<br>' : ''}
                ${entreprise.email ? 'Email : ' + entreprise.email : ''}
              </td>
              <td width="30%" style="text-align:right;">${logoHtml}</td>
            </tr>
          </table>
          <h3>Fiche de paie - ${t.nom} ${t.prenom}</h3>
          <p>Mois : ${this.formatMoisAnnee(moisStr)} – Jours prestés : ${joursTravailles} / ${this.paramsConges.joursOuvrablesMois}</p>
          <table border="1" cellpadding="4" cellspacing="0" style="border-collapse:collapse; width:100%;">
            <tr><th>Rubrique</th><th>Montant (CDF)</th></tr>
            <tr><td>Salaire brut de base (${joursTravailles} j × ${this.formatMontant(brutHorsPrime / joursTravailles, 'CDF')})</td><td>${this.formatMontant(brutHorsPrime, 'CDF')}</td></tr>
            <tr><td>Prime brute</td><td>${this.formatMontant(primeBrute, 'CDF')}</td></tr>
            <tr><td>Salaire total brut</td><td>${this.formatMontant(brutTotal, 'CDF')}</td></tr>
            <tr><td>CNSS (5%)</td><td>${cnssAffiche}</td></tr>
            <tr><td>Salaire imposable</td><td>${this.formatMontant(brutTotal - cnssTheorique, 'CDF')}</td></tr>
            <tr><td>IPR</td><td>${iprAffiche}</td></tr>
            <tr><td>Salaire net imposable${primesMois > 0 ? ' (dont prime nette ' + this.formatMontant(primeNette, 'CDF') + ' CDF)' : ''}</td><td>${this.formatMontant(salaireNetTheorique, 'CDF')}</td></tr>
            <tr><td>Indemnités (transport, logement)</td><td>${this.formatMontant(indemnites, 'CDF')}</td></tr>
            <tr><td>Total net avant retenues sur salaire</td><td>${this.formatMontant(salaireNetTheorique + indemnites, 'CDF')}</td></tr>
            <tr><td>Avances</td><td>${this.formatMontant(ligne.avances, 'CDF')}</td></tr>
            <tr><td>Remboursements</td><td>${this.formatMontant(ligne.remboursements, 'CDF')}</td></tr>
            <tr><th>Net à payer</th><th>${this.formatMontant(netAPayerFiche, 'CDF')}</th></tr>
          </table>
          <br/>
          <p>Signature du travailleur : ________________________</p>
        </div>`;
    },
    ouvrirSelectionModal() {
        this.selectedTravailleurs = [];
        this.showSelectionModal = true;
    },
    async exporterFichesSelection() {
        if (!this.selectedTravailleurs.length) return alert('Sélectionnez au moins un travailleur');
        const parts = this.ficheMois.split('-').map(Number);
        const anneeSel = parts[0];
        const moisSel = parts[1];
        if (!anneeSel || !moisSel) return alert('Mois invalide');
        let html = '<html><head><title>Fiches de paie</title></head><body>';
        for (let tid of this.selectedTravailleurs) {
            const salaireMois = await this.getSalaireMois(tid, anneeSel, moisSel);
            const ficheHTML = this.getFichePaieHTML(tid, this.ficheMois, salaireMois);
            html += `<div style="page-break-after:always;">${ficheHTML}</div>`;
        }
        html += '</body></html>';
        this.showSelectionModal = false;
        const win = window.open('', '_blank');
        win.document.write(html);
        win.document.close();
        win.print();
    },
    exporterFichePDF() {
        if (!this.fichePaieHtml) return alert('Générez d’abord la fiche');
        const win = window.open('', '_blank');
        win.document.write(this.fichePaieHtml);
        win.document.close();
        win.print();
    },
    
    // Impôts
    async chargerImpotsCharges() {
        await this.chargerParamsCharges();
        let travailleursFiltres = this.travailleursActifs;
        if (this.filtreNomImpots) {
            travailleursFiltres = travailleursFiltres.filter(t => t.id === this.filtreNomImpots);
        }
        const lignes = [];
        if (!this.moisImpots) { this.lignesImpots = []; this.totauxImpots = null; return; }
        const parts = this.moisImpots.split('-').map(Number);
        const annee = parts[0];
        const mois = parts[1];
        if (!annee || !mois || isNaN(annee) || isNaN(mois)) { this.lignesImpots = []; this.totauxImpots = null; return; }
        for (let t of travailleursFiltres) {
            // Primes du mois
            const primes = (await db.primes.where({ travailleur_id: t.id, annee, mois }).toArray())
            .reduce((s, p) => s + p.montant, 0);
            // Suspensions du mois
            const pres = await db.presence_suspension.where({ travailleur_id: t.id, annee, mois }).first();
            const js = pres ? pres.jours_suspension : 0;
            const salaireJournalier = (t.salaire_net_total || 0) / this.paramsConges.joursOuvrablesMois;
            const montantSusp = this.arrondirCentaineInferieure(salaireJournalier * js);
            
            const salaireBaseMois = await this.getSalaireMois(t.id, annee, mois);
            // Base nette imposable = salaire net + primes - suspension
            const netBase = salaireBaseMois + primes - montantSusp;
            const netImposableCible = netBase - this.paramsCharges.indemnites_fixes.transport - this.paramsCharges.indemnites_fixes.logement;
            const brut = trouverBrutDepuisNetImposable(netImposableCible, this.paramsCharges, t.nb_personnes_charge || 0);
            const details = calculerTout(brut, this.paramsCharges, t.nb_personnes_charge || 0);

            // Sauvegarde théorique CNSS avant exonération
            const cnssSalTheorique = details.cnssSal;
            const brutImposable = details.salaireBrut - cnssSalTheorique;

            // Appliquer exonérations
            if (!t.soumis_ipr) details.ipr = 0;
            if (!t.soumis_cnss) {
            details.cnssSal = 0;
            details.cnssPat = 0;
            }

            const totalCharges = details.cnssSal + details.cnssPat + details.inpp + details.onem + details.ipr;
            const coutTotal = details.netTotal + totalCharges;

            lignes.push({
            travailleur_id: t.id,
            nom: `${t.nom} ${t.prenom}`,
            salaireNetTotal: netBase,
            salaireBrut: details.salaireBrut,
            brutImposable,
            cnssSal: details.cnssSal,
            cnssPat: details.cnssPat,
            onem: details.onem,
            inpp: details.inpp,
            ipr: details.ipr,
            totalCharges,
            coutTotalEmployeur: coutTotal
            });
        }
        this.lignesImpots = lignes;
        this.calculerTotauxImpots();
    },
    calculerTotauxImpots() {
        const tot = {
            salaireNetTotal: 0,
            salaireBrut: 0,
            brutImposable: 0,
            cnssSal: 0,
            cnssPat: 0,
            onem: 0,
            inpp: 0,
            ipr: 0,
            totalCharges: 0,
            coutTotal: 0,
            cnssTotale: 0
        };
        this.lignesImpots.forEach(l => {
            tot.salaireNetTotal += l.salaireNetTotal;
            tot.salaireBrut += l.salaireBrut;
            tot.brutImposable += l.brutImposable;
            tot.cnssSal += l.cnssSal;
            tot.cnssPat += l.cnssPat;
            tot.onem += l.onem;
            tot.inpp += l.inpp;
            tot.ipr += l.ipr;
            tot.totalCharges += l.totalCharges;
            tot.coutTotal += l.coutTotal;
        });
        tot.cnssTotale = tot.cnssSal + tot.cnssPat;
        this.totauxImpots = tot;
    },
    exporterImpotsPDF() {
        const mois = this.moisImpots;
        let html = `<html><head><title>Impôts et charges ${mois}</title></head><body>
            <h2>Impôts et charges sociales - ${mois}</h2>
            <table border="1" cellpadding="4" cellspacing="0" style="border-collapse:collapse; width:100%; text-align:right;">
            <thead><tr><th>Nom</th><th>Brut</th><th>CNSS trav.</th><th>CNSS entr.</th><th>ONEM</th><th>INPP</th><th>IPR</th><th>Total charges</th><th>Coût total</th></tr></thead><tbody>`;
        for (let l of this.lignesImpots) {
            html += `<tr>
            <td>${l.nom}</td>
            <td>${this.formatMontant(l.salaireBrut,'CDF')}</td>
            <td>${this.formatMontant(l.cnssSal,'CDF')}</td>
            <td>${this.formatMontant(l.cnssPat,'CDF')}</td>
            <td>${this.formatMontant(l.onem,'CDF')}</td>
            <td>${this.formatMontant(l.inpp,'CDF')}</td>
            <td>${this.formatMontant(l.ipr,'CDF')}</td>
            <td>${this.formatMontant(l.totalCharges,'CDF')}</td>
            <td>${this.formatMontant(l.coutTotalEmployeur,'CDF')}</td>
            </tr>`;
        }
        html += `</tbody></table></body></html>`;
        const win = window.open('', '_blank');
        win.document.write(html);
        win.document.close();
        win.print();
        },
    // Historique
    async chargerHistoriqueTravailleur() {
      if (!this.histoTravailleurId) this.histoTravailleurId = this.travailleursActifs[0]?.id;
      if (!this.histoTravailleurId) return;
      this.historiqueTravailleur = await db.travailleurs_historique.where('travailleur_id').equals(this.histoTravailleurId).toArray();
      const absences = await db.presence_suspension.where('travailleur_id').equals(this.histoTravailleurId).toArray();
      const parAnnee = {};
      absences.forEach(a => { if (!parAnnee[a.annee]) parAnnee[a.annee] = { vacances:0, suspensions:0 }; parAnnee[a.annee].vacances += a.jours_vacances; parAnnee[a.annee].suspensions += a.jours_suspension; });
      this.historiqueAbsences = Object.entries(parAnnee).map(([annee, vals]) => ({ annee, ...vals }));
    },
    async chargerHistoriqueAnnee() {
      const absences = await db.presence_suspension.where('annee').equals(this.histoAnnee).toArray();
      const map = {};
      for (let a of absences) {
        if (!map[a.travailleur_id]) map[a.travailleur_id] = { vacances:0, suspensions:0 };
        map[a.travailleur_id].vacances += a.jours_vacances;
        map[a.travailleur_id].suspensions += a.jours_suspension;
      }
      this.historiqueAnnee = Object.entries(map).map(([tid, vals]) => {
        const t = this.travailleurs.find(tr => tr.id === tid);
        return { travailleur_id: tid, nom: t ? `${t.nom} ${t.prenom}` : tid, ...vals };
      });
    },
    changerAnnee() { this.chargerPresenceTableau(); },

    // ─── Tri générique ───
    basculerTri(tableKey, col) {
      const cur = this.tris[tableKey];
      if (!cur) return;
      if (cur.col === col) {
        cur.ordre = cur.ordre === 'asc' ? 'desc' : 'asc';
      } else {
        cur.col = col;
        cur.ordre = 'asc';
      }
    },
    triIcone(tableKey, col) {
      const cur = this.tris[tableKey];
      if (!cur || cur.col !== col) return '⇅';
      return cur.ordre === 'asc' ? '▲' : '▼';
    },
    trierLignes(rows, tableKey, extracteurs) {
      const cur = this.tris[tableKey];
      if (!cur) return rows;
      const extract = extracteurs[cur.col];
      if (!extract) return rows;
      const factor = cur.ordre === 'asc' ? 1 : -1;
      return [...rows].sort((a, b) => {
        const va = extract(a);
        const vb = extract(b);
        if (va == null && vb == null) return 0;
        if (va == null) return 1;
        if (vb == null) return -1;
        if (typeof va === 'number' && typeof vb === 'number') return (va - vb) * factor;
        return String(va).localeCompare(String(vb), 'fr') * factor;
      });
    },
  }
};
</script>
<style scoped>
.sortable {
  cursor: pointer;
  user-select: none;
  transition: background 0.15s;
}
.sortable:hover {
  background: #f0f4f8;
}
.tri-arrow {
  display: inline-block;
  margin-left: 4px;
  font-size: 0.72em;
  opacity: 0.45;
  vertical-align: middle;
}
.sortable:hover .tri-arrow { opacity: 0.8; }

/* ── Flèches des menus déroulants : ne pas chevaucher la valeur ── */
.form-select {
  padding-right: 2.5rem !important;
  background-position: right 0.75rem center !important;
  text-overflow: ellipsis;
  overflow: hidden;
  white-space: nowrap;
}
</style>