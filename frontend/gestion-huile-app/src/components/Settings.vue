<template>
  <div class="container-fluid">
    <h2 class="mb-4" style="color: #ED1C24;">Réglages</h2>

    <!-- Barre de groupes (boutons) -->
    <div class="btn-group mb-3" v-if="groupesVisibles.length > 1">
      <button
        v-for="grp in groupesVisibles"
        :key="grp"
        type="button"
        class="btn"
        :class="activeGroup === grp ? 'btn-primary' : 'btn-outline-primary'"
        @click="activeGroup = grp"
      >
        {{ groupLabels[grp] }}
      </button>
    </div>

    <!-- Contenu du groupe actif -->
    <div class="card">
      <div class="card-body">
        <!-- ==================== ADMINISTRATION ==================== -->
        <div v-if="activeGroup === 'admin'">
          <ul class="nav nav-tabs">
            <li class="nav-item"><a class="nav-link" :class="{ active: sousOnglet === 'admin-profils' }" href="#" @click.prevent="sousOnglet = 'admin-profils'">Profils d'accès</a></li>

            <li class="nav-item"><a class="nav-link" :class="{ active: sousOnglet === 'admin-notifications' }" href="#" @click.prevent="sousOnglet = 'admin-notifications'">Notifications</a></li>
            <li class="nav-item"><a class="nav-link" :class="{ active: sousOnglet === 'admin-coordonnees' }" href="#" @click.prevent="sousOnglet = 'admin-coordonnees'">Coordonnées société</a></li>
            <li class="nav-item"><a class="nav-link" :class="{ active: sousOnglet === 'admin-modeles' }" href="#" @click.prevent="sousOnglet = 'admin-modeles'">Modèles d'impression</a></li>
            <li class="nav-item"><a class="nav-link" :class="{ active: sousOnglet === 'admin-sync' }" href="#" @click.prevent="sousOnglet = 'admin-sync'">Synchronisation</a></li>
            <li class="nav-item"><a class="nav-link" :class="{ active: sousOnglet === 'admin-journal' }" href="#" @click.prevent="sousOnglet = 'admin-journal'">Journal d'audit</a></li>
            <li class="nav-item"><a class="nav-link" :class="{ active: sousOnglet === 'admin-reset' }" href="#" @click.prevent="sousOnglet = 'admin-reset'">Réinitialisation</a></li>
          </ul>
          <div class="tab-content p-3 bg-white border rounded-bottom">
            <!-- Utilisateurs et permissions -->
            <div v-show="sousOnglet === 'admin-profils'">
              <div class="d-flex justify-content-between align-items-center mb-3">
                <div>
                  <h4 class="mb-0">Utilisateurs et permissions</h4>
                  <p class="text-muted mb-0 mt-1">
                    Chaque utilisateur a ses propres droits (permissions par module, groupes de réglages, caisses, sites).
                  </p>
                </div>
                <button class="btn btn-success" @click="ouvrirModalUtilisateur(null)">
                  <i class="bi bi-plus-circle me-1"></i>Nouvel utilisateur
                </button>
              </div>

              <div class="table-responsive">
                <table class="table table-hover align-middle">
                  <thead class="table-light">
                    <tr>
                      <th>Nom</th>
                      <th>Login</th>
                      <th>Fonction</th>
                      <th>Travailleur</th>
                      <th>Résumé des droits</th>
                      <th style="width: 130px;">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr v-for="u in utilisateurs" :key="u.id">
                      <td><strong>{{ u.nom }}</strong></td>
                      <td><code>{{ u.login }}</code></td>
                      <td><span class="badge bg-secondary">{{ u.role || u.fonction || '—' }}</span></td>
                      <td>{{ getTravailleurNom(u.travailleur_id) }}</td>
                      <td>
                        <span v-for="mod in modulesAvecDroit(u)" :key="mod.name"
                              class="badge me-1 mb-1"
                              :class="mod.level === 'ecriture' ? 'bg-success' : 'bg-info'">
                          {{ mod.name }}: {{ mod.level === 'ecriture' ? '✏️' : '👁️' }}
                        </span>
                        <span v-if="modulesAvecDroit(u).length === 0" class="text-muted small">Aucun droit</span>
                      </td>
                      <td class="text-nowrap">
                        <button class="btn btn-sm btn-warning me-1" @click="ouvrirModalUtilisateur(u)" title="Modifier">
                          <i class="bi bi-pencil"></i>
                        </button>
                        <button class="btn btn-sm btn-danger" @click="supprimerUtilisateur(u.id)" title="Supprimer">
                          <i class="bi bi-trash"></i>
                        </button>
                      </td>
                    </tr>
                    <tr v-if="utilisateurs.length === 0">
                      <td colspan="6" class="text-center text-muted">Aucun utilisateur</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <!-- Modal édition utilisateur (avec toutes les permissions) -->
              <teleport to="body">
                <div v-if="modalUtilisateur" class="modal fade show" tabindex="-1" style="display: block; background-color: rgba(0,0,0,0.5);">
                  <div class="modal-dialog modal-xl">
                    <div class="modal-content">
                      <div class="modal-header bg-danger text-white">
                        <h5 class="modal-title">
                          <i class="bi bi-person-gear me-2"></i>
                          {{ utilisateurEnEdition ? 'Modifier' : 'Nouvel' }} utilisateur
                        </h5>
                        <button type="button" class="btn-close btn-close-white" @click="modalUtilisateur = false"></button>
                      </div>
                      <div class="modal-body">
                        <form @submit.prevent="enregistrerUtilisateur">

                          <!-- Section Identité -->
                          <div class="card mb-3">
                            <div class="card-header bg-light"><strong><i class="bi bi-person me-1"></i>Identité</strong></div>
                            <div class="card-body">
                              <div class="row g-3">
                                <div class="col-md-4">
                                  <label class="form-label">Nom *</label>
                                  <input type="text" class="form-control" v-model="utilisateurForm.nom" required>
                                </div>
                                <div class="col-md-4">
                                  <label class="form-label">Login *</label>
                                  <input type="text" class="form-control" v-model="utilisateurForm.login" required>
                                </div>
                                <div class="col-md-4">
                                  <label class="form-label">Fonction <small class="text-muted">(libre)</small></label>
                                  <input type="text" class="form-control" v-model="utilisateurForm.role" placeholder="ex: Vendeur, Caissier, Comptable">
                                </div>
                                <div class="col-md-6">
                                  <label class="form-label">Mot de passe {{ utilisateurEnEdition ? '(vide = inchangé)' : '*' }}</label>
                                  <input type="password" class="form-control" v-model="utilisateurForm.mot_de_passe" :required="!utilisateurEnEdition">
                                </div>
                                <div class="col-md-6">
                                  <label class="form-label">Travailleur associé</label>
                                  <select class="form-select" v-model="utilisateurForm.travailleur_id">
                                    <option value="">-- Aucun --</option>
                                    <option v-for="t in travailleursPourUtilisateur" :key="t.id" :value="t.id">
                                      {{ t.nom }} {{ t.prenom }}
                                    </option>
                                  </select>
                                </div>
                              </div>
                            </div>
                          </div>

                          <!-- Section Permissions (modules + sous-éléments) -->
                          <div class="card mb-3">
                            <div class="card-header bg-light"><strong><i class="bi bi-shield-lock me-1"></i>Permissions d'accès</strong></div>
                            <div class="card-body p-0">
                              <table class="table table-bordered table-sm align-middle mb-0">
                                <thead class="table-light">
                                  <tr>
                                    <th>Module / Élément</th>
                                    <th class="text-center" style="width: 100px;">Aucun</th>
                                    <th class="text-center" style="width: 100px;">Lecture</th>
                                    <th class="text-center" style="width: 100px;">Écriture</th>
                                  </tr>
                                </thead>
                                <tbody>
                                  <template v-for="module in modules" :key="`mod-${module}`">

                                    <!-- Ligne principale du module -->
                                    <tr>
                                      <td class="text-capitalize"><strong>{{ module }}</strong></td>
                                      <td class="text-center">
                                        <input type="radio" :value="'aucun'"
                                               :checked="utilisateurForm.permissions[module] === 'aucun'"
                                               @change="setModuleNiveau(module, 'aucun')">
                                      </td>
                                      <td class="text-center">
                                        <input type="radio" :value="'lecture'"
                                               :checked="utilisateurForm.permissions[module] === 'lecture'"
                                               @change="setModuleNiveau(module, 'lecture')">
                                      </td>
                                      <td class="text-center">
                                        <input type="radio" :value="'ecriture'"
                                               :checked="utilisateurForm.permissions[module] === 'ecriture'"
                                               @change="setModuleNiveau(module, 'ecriture')">
                                      </td>
                                    </tr>

                                    <!-- Sous-lignes Sites (uniquement sous Stocks) -->
                                    <template v-if="module === 'stocks' && utilisateurForm.permissions.stocks !== 'aucun' && sites.length > 0">
                                      <tr class="table-light fw-bold">
                                        <td class="ps-4 text-muted">↳ Tous les sites</td>
                                        <td class="text-center">
                                          <input type="radio" :checked="getSitesTousNiveau() === 'aucun'"
                                                 @change="setSitesTous('aucun')">
                                        </td>
                                        <td class="text-center">
                                          <input type="radio" :checked="getSitesTousNiveau() === 'lecture'"
                                                 @change="setSitesTous('lecture')">
                                        </td>
                                        <td class="text-center">
                                          <input type="radio" :checked="getSitesTousNiveau() === 'ecriture'"
                                                 @change="setSitesTous('ecriture')">
                                        </td>
                                      </tr>
                                      <tr v-for="site in sites" :key="`site-${module}-${site.id}`" class="table-light">
                                        <td class="ps-4 text-muted">↳ {{ site.nom }}</td>
                                        <td class="text-center">
                                          <input type="radio" :checked="getNiveauSite(utilisateurForm, site.id) === 'aucun'"
                                                 @change="setNiveauSite(utilisateurForm, site.id, 'aucun')">
                                        </td>
                                        <td class="text-center">
                                          <input type="radio" :checked="getNiveauSite(utilisateurForm, site.id) === 'lecture'"
                                                 @change="setNiveauSite(utilisateurForm, site.id, 'lecture')">
                                        </td>
                                        <td class="text-center">
                                          <input type="radio" :checked="getNiveauSite(utilisateurForm, site.id) === 'ecriture'"
                                                 @change="setNiveauSite(utilisateurForm, site.id, 'ecriture')">
                                        </td>
                                      </tr>
                                    </template>

                                    <!-- Sous-lignes Caisses (uniquement sous Caisses) -->
                                    <template v-if="module === 'caisses' && utilisateurForm.permissions.caisses !== 'aucun' && caisses.length > 0">
                                      <tr class="table-light fw-bold">
                                        <td class="ps-4 text-muted">↳ Toutes les caisses</td>
                                        <td class="text-center"><input type="radio" :checked="utilisateurForm.caissesAccessibles['*'] === 'aucun'" @change="setGroupeTous('caissesAccessibles', 'aucun')"></td>
                                        <td class="text-center"><input type="radio" :checked="utilisateurForm.caissesAccessibles['*'] === 'lecture'" @change="setGroupeTous('caissesAccessibles', 'lecture')"></td>
                                        <td class="text-center"><input type="radio" :checked="utilisateurForm.caissesAccessibles['*'] === 'ecriture'" @change="setGroupeTous('caissesAccessibles', 'ecriture')"></td>
                                      </tr>
                                      <tr v-for="c in caisses" :key="`caisse-${module}-${c.id}`" class="table-light">
                                        <td class="ps-4 text-muted">↳ {{ c.nom }}</td>
                                        <td class="text-center"><input type="radio" :checked="utilisateurForm.caissesAccessibles[c.id] === 'aucun'" @change="setGroupeIndividuel('caissesAccessibles', c.id, 'aucun')"></td>
                                        <td class="text-center"><input type="radio" :checked="utilisateurForm.caissesAccessibles[c.id] === 'lecture'" @change="setGroupeIndividuel('caissesAccessibles', c.id, 'lecture')"></td>
                                        <td class="text-center"><input type="radio" :checked="utilisateurForm.caissesAccessibles[c.id] === 'ecriture'" @change="setGroupeIndividuel('caissesAccessibles', c.id, 'ecriture')"></td>
                                      </tr>
                                    </template>

                                    <!-- Sous-lignes Groupes de réglages (uniquement sous Réglages) -->
                                    <template v-if="module === 'reglages' && utilisateurForm.permissions.reglages !== 'aucun'">
                                      <tr class="table-light fw-bold">
                                        <td class="ps-4 text-muted">↳ Tous les groupes</td>
                                        <td class="text-center"><input type="radio" :checked="utilisateurForm.groupes['*'] === 'aucun'" @change="setGroupeTous('groupes', 'aucun')"></td>
                                        <td class="text-center"><input type="radio" :checked="utilisateurForm.groupes['*'] === 'lecture'" @change="setGroupeTous('groupes', 'lecture')"></td>
                                        <td class="text-center"><input type="radio" :checked="utilisateurForm.groupes['*'] === 'ecriture'" @change="setGroupeTous('groupes', 'ecriture')"></td>
                                      </tr>
                                      <tr v-for="g in groupesDisponibles" :key="`grp-${module}-${g.id}`" class="table-light">
                                        <td class="ps-4 text-muted">↳ {{ g.label }}</td>
                                        <td class="text-center"><input type="radio" :checked="utilisateurForm.groupes[g.id] === 'aucun'" @change="setGroupeIndividuel('groupes', g.id, 'aucun')"></td>
                                        <td class="text-center"><input type="radio" :checked="utilisateurForm.groupes[g.id] === 'lecture'" @change="setGroupeIndividuel('groupes', g.id, 'lecture')"></td>
                                        <td class="text-center"><input type="radio" :checked="utilisateurForm.groupes[g.id] === 'ecriture'" @change="setGroupeIndividuel('groupes', g.id, 'ecriture')"></td>
                                      </tr>
                                    </template>

                                    <!-- Sous-lignes Groupes de clients (sous Clients et Factures) -->
                                    <template v-if="module === 'clientsFactures' && utilisateurForm.permissions[module] !== 'aucun'">
                                      <tr class="table-light fw-bold">
                                        <td class="ps-4 text-muted">↳ Tous les clients</td>
                                        <td class="text-center"><input type="radio" :checked="utilisateurForm.clientGroups['*'] === 'aucun'" @change="setGroupeTous('clientGroups', 'aucun')"></td>
                                        <td class="text-center"><input type="radio" :checked="utilisateurForm.clientGroups['*'] === 'lecture'" @change="setGroupeTous('clientGroups', 'lecture')"></td>
                                        <td class="text-center"><input type="radio" :checked="utilisateurForm.clientGroups['*'] === 'ecriture'" @change="setGroupeTous('clientGroups', 'ecriture')"></td>
                                      </tr>
                                      <tr v-for="r in responsablesClients" :key="`cg-${module}-${r.id}`" class="table-light">
                                        <td class="ps-4 text-muted">↳ Clients de {{ r.nom }}{{ r.role ? ' (' + r.role + ')' : '' }}</td>
                                        <td class="text-center"><input type="radio" :checked="utilisateurForm.clientGroups[r.id] === 'aucun'" @change="setGroupeIndividuel('clientGroups', r.id, 'aucun')"></td>
                                        <td class="text-center"><input type="radio" :checked="utilisateurForm.clientGroups[r.id] === 'lecture'" @change="setGroupeIndividuel('clientGroups', r.id, 'lecture')"></td>
                                        <td class="text-center"><input type="radio" :checked="utilisateurForm.clientGroups[r.id] === 'ecriture'" @change="setGroupeIndividuel('clientGroups', r.id, 'ecriture')"></td>
                                      </tr>
                                    </template>

                                    <!-- Sous-lignes Départements (sous Travailleurs) -->
                                    <template v-if="module === 'travailleurs' && utilisateurForm.permissions.travailleurs !== 'aucun' && departements.length > 0">
                                      <tr class="table-light fw-bold">
                                        <td class="ps-4 text-muted">↳ Tous les départements</td>
                                        <td class="text-center"><input type="radio" :checked="utilisateurForm.travailleursDepartements['*'] === 'aucun'" @change="setGroupeTous('travailleursDepartements', 'aucun')"></td>
                                        <td class="text-center"><input type="radio" :checked="utilisateurForm.travailleursDepartements['*'] === 'lecture'" @change="setGroupeTous('travailleursDepartements', 'lecture')"></td>
                                        <td class="text-center"><input type="radio" :checked="utilisateurForm.travailleursDepartements['*'] === 'ecriture'" @change="setGroupeTous('travailleursDepartements', 'ecriture')"></td>
                                      </tr>
                                      <tr v-for="dept in departements" :key="`dept-${module}-${dept}`" class="table-light">
                                        <td class="ps-4 text-muted">↳ {{ dept }}</td>
                                        <td class="text-center"><input type="radio" :checked="utilisateurForm.travailleursDepartements[dept] === 'aucun'" @change="setGroupeIndividuel('travailleursDepartements', dept, 'aucun')"></td>
                                        <td class="text-center"><input type="radio" :checked="utilisateurForm.travailleursDepartements[dept] === 'lecture'" @change="setGroupeIndividuel('travailleursDepartements', dept, 'lecture')"></td>
                                        <td class="text-center"><input type="radio" :checked="utilisateurForm.travailleursDepartements[dept] === 'ecriture'" @change="setGroupeIndividuel('travailleursDepartements', dept, 'ecriture')"></td>
                                      </tr>
                                    </template>

                                  </template>
                                </tbody>
                              </table>
                            </div>
                          </div>







                          <div class="d-flex justify-content-end gap-2">
                            <button type="button" class="btn btn-secondary" @click="modalUtilisateur = false">Annuler</button>
                            <button type="submit" class="btn btn-primary">Enregistrer</button>
                          </div>
                        </form>
                      </div>
                    </div>
                  </div>
                </div>
              </teleport>
            </div>
            <!-- Notifications -->
            <div v-show="sousOnglet === 'admin-notifications'">
              <h4>Configuration des notifications automatiques</h4>
              <p class="text-muted">Activez/désactivez les notifications et personnalisez les messages.</p>
              
              <div class="accordion" id="notifAccordion">
                <div v-for="(conf, type) in configNotif" :key="type" class="accordion-item">
                  <h2 class="accordion-header">
                    <button class="accordion-button collapsed" type="button" data-bs-toggle="collapse" :data-bs-target="'#collapse_' + type">
                      <span class="me-2">
                        <i v-if="conf.actif" class="bi bi-check-circle-fill text-success"></i>
                        <i v-else class="bi bi-x-circle-fill text-danger"></i>
                      </span>
                      {{ getNotifLabel(type) }}
                    </button>
                  </h2>
                  <div :id="'collapse_' + type" class="accordion-collapse collapse" data-bs-parent="#notifAccordion">
                    <div class="accordion-body">
                      <div class="row">
                        <div class="col-md-3">
                          <div class="form-check form-switch mb-3">
                            <input class="form-check-input" type="checkbox" v-model="conf.actif" :id="'actif_' + type">
                            <label class="form-check-label" :for="'actif_'+type">Actif</label>
                          </div>
                        </div>
                        <div class="col-md-9">
                          <label>Destinataires (utilisateurs)</label>
                          <select class="form-select" multiple v-model="conf.destinataires" size="5">
                            <option v-for="u in utilisateurs" :key="u.id" :value="u.id">
                              {{ u.nom }}{{ u.role ? ' — ' + u.role : '' }}
                            </option>
                          </select>
                          <small class="text-muted">Maintenez Ctrl pour sélectionner plusieurs utilisateurs.</small>
                        </div>
                      </div>
                      <div class="mb-3">
                        <label>Modèle du message</label>
                        <textarea class="form-control" rows="2" v-model="conf.modele"></textarea>
                        <small class="text-muted">Variables : {{ getVariablesForType(type) }}</small>
                      </div>
                      <div v-if="conf.seuils && Object.keys(conf.seuils).length" class="row">
                        <div v-for="(val, key) in conf.seuils" :key="key" class="col-md-3 mb-2">
                          <label>{{ getSeuilLabel(key) }}</label>
                          <input type="number" step="0.01" class="form-control" v-model.number="conf.seuils[key]">
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <button class="btn btn-primary mt-3" @click="sauvegarderConfigNotif">Sauvegarder la configuration</button>
            </div>

            <!-- Coordonnées société -->
            <div v-show="sousOnglet === 'admin-coordonnees'">
              <h4>Coordonnées de l'entreprise</h4>
              <div class="row">
                <div class="col-md-6 mb-3"><label>Nom</label><input type="text" class="form-control" v-model="coordonnees.nom"></div>
                <div class="col-md-6 mb-3"><label>Adresse</label><input type="text" class="form-control" v-model="coordonnees.adresse"></div>
                <div class="col-md-6 mb-3"><label>Téléphone</label><input type="text" class="form-control" v-model="coordonnees.telephone"></div>
                <div class="col-md-6 mb-3"><label>Courriel</label><input type="email" class="form-control" v-model="coordonnees.email"></div>
                <div class="col-md-12 mb-3"><label>Informations légales</label><textarea class="form-control" rows="3" v-model="coordonnees.legalInfo"></textarea></div>
                <div class="col-md-12 mb-3"><label>Logo</label><input type="file" class="form-control" @change="handleLogoUpload" accept="image/*"><img v-if="coordonnees.logo" :src="coordonnees.logo" style="max-width:150px; margin-top:10px;"></div>
              </div>
              <button class="btn btn-primary" @click="sauvegarderCoordonnees">Sauvegarder</button>
            </div>

            <!-- Modèles -->
            <div v-show="sousOnglet === 'admin-modeles'">
              <h4>Modèles d'impression</h4>
              <div class="mb-3"><label>Modèle de facture (HTML)</label><textarea class="form-control" rows="12" v-model="modeleFacture"></textarea><small>Variables : numero, date, client.nom, vendeur.nom, devise, totalHT, lignesHtml, coordonnees.*</small></div>
              <div class="mb-3"><label>Modèle de bon de livraison (HTML)</label><textarea class="form-control" rows="12" v-model="modeleBL"></textarea><small>Variables : numero, date, factureNumero, site.nom, client.nom, lignesHtml, coordonnees.*</small></div>
              <button class="btn btn-primary" @click="sauvegarderModeles">Sauvegarder</button>
            </div>

            <!-- Synchronisation -->
            <div v-show="sousOnglet === 'admin-sync'">
              <h4>Synchronisation</h4>
              <p>Dernière synchronisation : {{ derniereSync || 'Jamais' }}</p>
              <div class="d-flex flex-wrap gap-2">
                <button class="btn btn-primary" @click="synchroniser" :disabled="syncEnCours">
                  <span v-if="syncEnCours" class="spinner-border spinner-border-sm me-2"></span>
                  {{ syncEnCours ? 'Synchronisation...' : 'Synchroniser (serveur → local)' }}
                </button>
                <button class="btn btn-warning" @click="envoyerVersServeur" :disabled="syncEnCours">
                  <span v-if="syncEnCours" class="spinner-border spinner-border-sm me-2"></span>
                  <i class="bi bi-cloud-upload me-1"></i>Envoyer les données locales vers le serveur
                </button>
              </div>
              <div class="mt-3">
                <h5>Export / Import</h5>
                <button class="btn btn-outline-primary me-2" @click="exporterDonnees">Exporter</button>
                <label class="btn btn-outline-primary">Importer <input type="file" style="display: none" @change="importerDonnees" accept=".json"></label>
              </div>
            </div>
            <!-- Journal d'audit -->
            <div v-show="sousOnglet === 'admin-journal'">
            <h4>Journal d'audit</h4>
            <div class="row mb-3 g-2">
              <div class="col-md-2">
                <label class="form-label small">Du</label>
                <input type="date" class="form-control form-control-sm" v-model="auditFiltre.dateDebut">
              </div>
              <div class="col-md-2">
                <label class="form-label small">Au</label>
                <input type="date" class="form-control form-control-sm" v-model="auditFiltre.dateFin">
              </div>
              <div class="col-md-2">
                <label class="form-label small">Utilisateur</label>
                <select class="form-select form-select-sm" v-model="auditFiltre.utilisateurId">
                  <option value="">Tous</option>
                  <option v-for="u in utilisateurs" :key="u.id" :value="u.id">{{ u.nom }}</option>
                </select>
              </div>
              <div class="col-md-2">
                <label class="form-label small">Entité</label>
                <select class="form-select form-select-sm" v-model="auditFiltre.entite">
                  <option value="">Toutes</option>
                  <option v-for="entite in entitesAuditees" :key="entite" :value="entite">{{ entite }}</option>
                </select>
              </div>
              <div class="col-md-2">
                <label class="form-label small">Action</label>
                <select class="form-select form-select-sm" v-model="auditFiltre.action">
                  <option value="">Toutes</option>
                  <option value="création">Création</option>
                  <option value="modification">Modification</option>
                  <option value="suppression">Suppression</option>
                  <option value="réinitialisation">Réinitialisation</option>
                </select>
              </div>
              <div class="col-md-2 d-flex align-items-end gap-1">
                <button class="btn btn-primary btn-sm" @click="chargerAudit">Filtrer</button>
                <button class="btn btn-outline-primary btn-sm" @click="exporterAuditCSV">CSV</button>
              </div>
            </div>
            <div v-if="auditFiltre.entiteId" class="alert alert-info py-2 mb-2">
              <small>Cible filtrée : <strong>{{ auditFiltre.entiteId }}</strong></small>
              <button class="btn btn-sm btn-link p-0 ms-2" @click="auditFiltre.entiteId = ''">Retirer ce filtre</button>
            </div>
            <div class="table-responsive">
              <table class="table table-sm table-hover align-middle">
                <thead class="table-light">
                  <tr>
                    <th style="width:140px;">Date</th>
                    <th style="width:130px;">Utilisateur</th>
                    <th style="width:110px;">Action</th>
                    <th>Cible</th>
                    <th>Résumé</th>
                    <th style="width:60px;"></th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="log in auditLogsFiltres" :key="log.id">
                    <td><small>{{ formatDateAudit(log.date) }}</small></td>
                    <td><small>{{ log.utilisateurNom }}</small></td>
                    <td>
                      <span class="badge" :class="getActionBadgeClass(log.action)">
                        {{ getActionLabel(log.action) }}
                      </span>
                    </td>
                    <td><small>{{ getCibleLabel(log) }}</small></td>
                    <td><small>{{ getResumeLog(log) }}</small></td>
                    <td>
                      <button class="btn btn-sm btn-outline-primary" @click="ouvrirDetailLog(log)" title="Détails">
                        <i class="bi bi-eye"></i>
                      </button>
                    </td>
                  </tr>
                  <tr v-if="auditLogsFiltres.length === 0">
                    <td colspan="6" class="text-center text-muted">Aucune entrée trouvée</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div v-if="logDetailVisible && logDetail" class="modal fade show" tabindex="-1" style="display: block; background-color: rgba(0,0,0,0.5);">
              <div class="modal-dialog modal-lg">
                <div class="modal-content">
                  <div class="modal-header">
                    <h5 class="modal-title">
                      Détail — {{ getActionLabel(logDetail.action) }} sur {{ getCibleLabel(logDetail) }}
                    </h5>
                    <button type="button" class="btn-close" @click="logDetailVisible = false"></button>
                  </div>
                  <div class="modal-body">
                    <p class="text-muted mb-2">
                      <small><strong>Date :</strong> {{ formatDateAudit(logDetail.date) }}
                        · <strong>Utilisateur :</strong> {{ logDetail.utilisateurNom }}</small>
                    </p>
                    <hr>
                    <div v-if="!logDetail.changes || logDetail.changes.length === 0">
                      <p>{{ logDetail.summary || getResumeLog(logDetail) }}</p>
                    </div>
                    <div v-else>
                      <h6>Modifications ({{ logDetail.changes.length }})</h6>
                      <table class="table table-sm">
                        <thead class="table-light">
                          <tr><th>Champ</th><th>Ancienne valeur</th><th>Nouvelle valeur</th></tr>
                        </thead>
                        <tbody>
                          <tr v-for="(ch, i) in logDetail.changes" :key="i">
                            <td><code>{{ ch.field }}</code></td>
                            <td class="text-danger"><small>{{ formatValeurAudit(ch.from) }}</small></td>
                            <td class="text-success"><small>{{ formatValeurAudit(ch.to) }}</small></td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                  </div>
                  <div class="modal-footer">
                    <button class="btn btn-secondary" @click="logDetailVisible = false">Fermer</button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Onglet Réinitialisation -->
          <div v-show="sousOnglet === 'admin-reset'">
            <h4>Réinitialisation des données</h4>
            <p class="text-danger"><i class="bi bi-exclamation-triangle"></i> Ces actions sont irréversibles. Les données supprimées ne pourront pas être récupérées.</p>

            <div class="row">
              <div class="col-md-4">
                <div class="card mb-3">
                  <div class="card-header bg-danger text-white">Caisses & Banques</div>
                  <div class="card-body">
                    <p>Supprime toutes les caisses, sous‑caisses, mouvements, semaines, clôtures et associations utilisateurs.</p>
                    <button class="btn btn-outline-danger w-100" @click="resetModule('caisses')">🧹 Réinitialiser les caisses</button>
                  </div>
                </div>
              </div>
              <div class="col-md-4">
                <div class="card mb-3">
                  <div class="card-header bg-danger text-white">Stocks & Mouvements</div>
                  <div class="card-body">
                    <p>Supprime les stocks, mouvements de stock, transferts, inventaires, reconditionnements.</p>
                    <button class="btn btn-outline-danger w-100" @click="resetModule('stocks')">🧹 Réinitialiser les stocks</button>
                  </div>
                </div>
              </div>
              <div class="col-md-4">
                <div class="card mb-3">
                  <div class="card-header bg-danger text-white">Production & Récolte</div>
                  <div class="card-body">
                    <p>Supprime les semaines de production, récolte, consommations et lots.</p>
                    <button class="btn btn-outline-danger w-100" @click="resetModule('production')">🧹 Réinitialiser production</button>
                  </div>
                </div>
              </div>
            </div>

            <div class="row">
              <div class="col-md-4">
                <div class="card mb-3">
                  <div class="card-header bg-danger text-white">Clients & Factures</div>
                  <div class="card-body">
                    <p>Supprime les clients, factures, lignes de facture, bons de livraison.</p>
                    <button class="btn btn-outline-danger w-100" @click="resetModule('clients')">🧹 Réinitialiser clients/factures</button>
                  </div>
                </div>
              </div>
              <div class="col-md-4">
                <div class="card mb-3">
                  <div class="card-header bg-danger text-white">Budgets & Comptabilité</div>
                  <div class="card-body">
                    <p>Supprime les postes budgétaires, budgets, versions, plan comptable, journaux.</p>
                    <button class="btn btn-outline-danger w-100" @click="resetModule('finance')">🧹 Réinitialiser finances</button>
                  </div>
                </div>
              </div>
              <div class="col-md-4">
                <div class="card mb-3">
                  <div class="card-header bg-danger text-white">Travailleurs & Salaires</div>
                  <div class="card-body">
                    <p>Supprime les travailleurs, salaires, avances, primes, présences.</p>
                    <button class="btn btn-outline-danger w-100" @click="resetModule('travailleurs')">🧹 Réinitialiser travailleurs</button>
                  </div>
                </div>
              </div>
            </div>

            <div class="row">
              <div class="col-md-12">
                <div class="card mb-3 border-dark">
                  <div class="card-header bg-dark text-white">Réinitialisation complète</div>
                  <div class="card-body">
                    <p>Supprime toutes les données de l'application (sauf utilisateurs et réglages).</p>
                    <button class="btn btn-dark w-100" @click="resetAllData">⚠️ Tout réinitialiser</button>
                  </div>
                </div>
              </div>
            </div>
          </div>
          
        </div>
        </div>

        

        <!-- ==================== TRAVAILLEURS ==================== -->
        <div v-else-if="activeGroup === 'travailleurs'">
          <ul class="nav nav-tabs">
            <li class="nav-item"><a class="nav-link" :class="{ active: sousOnglet === 'trav-departements' }" href="#" @click.prevent="sousOnglet = 'trav-departements'">Départements</a></li>
            <li class="nav-item"><a class="nav-link" :class="{ active: sousOnglet === 'trav-postes' }" href="#" @click.prevent="sousOnglet = 'trav-postes'">Postes de travail</a></li>
            <li class="nav-item"><a class="nav-link" :class="{ active: sousOnglet === 'trav-conges' }" href="#" @click.prevent="sousOnglet = 'trav-conges'">Congés</a></li>
          </ul>
          <div class="tab-content p-3 bg-white border rounded-bottom">
            <div v-show="sousOnglet === 'trav-departements'">
              <h4>Départements</h4>
              <div class="alert alert-info">
                <i class="bi bi-info-circle"></i> Les postes budgétaires de salaire (ex: "Salaire - Production") sont automatiquement créés et synchronisés avec ces départements. Ils apparaissent dans Finance > Postes budgétaires (lecture seule).
              </div>
              <table class="table table-sm">
                <thead>
                  <tr><th>Nom du département</th><th>Actions</th></tr>
                </thead>
                <tbody>
                  <tr v-for="(dep, index) in departements" :key="index">
                    <td>
                      <input type="text" class="form-control" v-model="departements[index]" @change="onDepartementChange(index, $event)">
                    </td>
                    <td>
                      <button class="btn btn-sm btn-danger" @click="supprimerDepartement(index)">Supprimer</button>
                    </td>
                  </tr>
                </tbody>
              </table>
              <button class="btn btn-success" @click="ajouterDepartement">Ajouter un département</button>
              <button class="btn btn-primary ms-2" @click="sauvegarderDepartements">Sauvegarder</button>

              <div v-if="modalRemplacementDepartement" class="modal" style="display: block; background: rgba(0,0,0,0.5);">
                <div class="modal-dialog">
                  <div class="modal-content">
                    <div class="modal-header">
                      <h5 class="modal-title">Remplacer le département</h5>
                      <button type="button" class="btn-close" @click="modalRemplacementDepartement = null"></button>
                    </div>
                    <div class="modal-body">
                      <p>Le département <strong>{{ departementASupprimer }}</strong> va être supprimé. Veuillez choisir un département de remplacement pour les travailleurs et les écritures associées :</p>
                      <select class="form-select" v-model="departementRemplacement">
                        <option v-for="dep in departementsSauf(departementASupprimer)" :key="dep" :value="dep">{{ dep }}</option>
                      </select>
                    </div>
                    <div class="modal-footer">
                      <button class="btn btn-secondary" @click="modalRemplacementDepartement = null">Annuler</button>
                      <button class="btn btn-danger" @click="confirmerSuppressionDepartement">Supprimer et remplacer</button>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div v-show="sousOnglet === 'trav-postes'">
              <h4>Postes de travail (fonctions)</h4>
              <p class="text-muted">Ces postes seront disponibles lors de la création des travailleurs.</p>
              <div v-for="(poste, index) in postesTravail" :key="index" class="input-group mb-2">
                <input type="text" class="form-control" v-model="poste.nom">
                <button class="btn btn-outline-danger" @click="supprimerPosteTravail(index)">×</button>
              </div>
              <button class="btn btn-success" @click="ajouterPosteTravail">Ajouter</button>
              <button class="btn btn-primary ms-2" @click="sauvegarderPostesTravail">Sauvegarder</button>
            </div>

            <div v-show="sousOnglet === 'trav-conges'">
              <h4>Paramètres des congés</h4>
              <div class="row">
                <div class="col-md-4">
                  <label>Jours de vacances annuels</label>
                  <input type="number" class="form-control" v-model.number="paramsConges.joursVacancesAnnuels" min="0" max="52">
                </div>
                <div class="col-md-4">
                  <label>Jours ouvrables par mois</label>
                  <input type="number" class="form-control" v-model.number="paramsConges.joursOuvrablesMois" min="1" max="31">
                </div>
                <div class="col-md-4">
                  <label>Plafond avance mois (% du salaire)</label>
                  <input type="number" class="form-control" v-model.number="paramsConges.plafondAvanceMois" min="0" max="100">
                </div>
              </div>
              <button class="btn btn-primary mt-3" @click="sauvegarderParamsConges">Sauvegarder</button>
            </div>
          </div>
        </div>

        <!-- ==================== STOCK ==================== -->
        <div v-else-if="activeGroup === 'stock'">
          <ul class="nav nav-tabs">
            <li class="nav-item"><a class="nav-link" :class="{ active: sousOnglet === 'stock-sites' }" href="#" @click.prevent="sousOnglet = 'stock-sites'">Sites de stockage</a></li>
            <li class="nav-item"><a class="nav-link" :class="{ active: sousOnglet === 'stock-conditionnements' }" href="#" @click.prevent="sousOnglet = 'stock-conditionnements'">Conditionnements</a></li>
            <li class="nav-item"><a class="nav-link" :class="{ active: sousOnglet === 'stock-articles' }" href="#" @click.prevent="sousOnglet = 'stock-articles'">Articles de fourniture</a></li>
          </ul>
          <div class="tab-content p-3 bg-white border rounded-bottom">
            <div v-show="sousOnglet === 'stock-sites'">
              <h4>Sites de stockage</h4>
              <p class="text-muted">Un seul site peut être le site de production.</p>
              <table class="table">
                <thead><tr><th>Nom</th><th>Site de production</th><th></th></tr></thead>
                <tbody>
                  <tr v-for="(site, index) in sites" :key="site.id || index">
                    <td><input type="text" class="form-control" v-model="site.nom"></td>
                    <td><input type="radio" :value="true" v-model="site.estProduction" @change="checkProduction(site)"> Oui</td>
                    <td><button class="btn btn-sm btn-danger" @click="supprimerSite(index)">Suppr.</button></td>
                  </tr>
                </tbody>
              </table>
              <button class="btn btn-success" @click="ajouterSite">Ajouter un site</button>
              <button class="btn btn-primary ms-2" @click="sauvegarderSites">Sauvegarder</button>
            </div>

            <div v-show="sousOnglet === 'stock-conditionnements'">
              <h4>Conditionnements</h4>
              <div v-for="(cond, cIdx) in conditionnements" :key="cond.id || cIdx" class="card mb-3">
                <div class="card-header d-flex gap-2 align-items-center">
                  <input type="text" class="form-control" v-model="cond.nom" placeholder="Nom">
                  <input type="text" class="form-control" v-model="cond.code" placeholder="Code">
                  <input type="number" step="0.01" class="form-control" v-model.number="cond.capaciteL" placeholder="Litres" style="width:100px;">
                  <div class="form-check ms-2">
                    <input class="form-check-input" type="checkbox" v-model="cond.retour_possible">
                    <label class="form-check-label">Retour possible</label>
                  </div>
                  <button class="btn btn-sm btn-danger" @click="supprimerConditionnement(cIdx)">Suppr.</button>
                </div>
                <div class="card-body">
                  <h6>Composants (fournitures nécessaires)</h6>
                  <table class="table table-sm">
                    <thead><tr><th>Article</th><th>Quantité</th><th></th></tr></thead>
                    <tbody>
                      <tr v-for="(comp, compIdx) in getComposantsConditionnement(cond.id)" :key="compIdx">
                        <td>
                          <select class="form-select" v-model="comp.article_fourniture_id">
                            <option v-for="art in articlesFourniture" :key="art.id" :value="art.id">{{ art.nom }} ({{ art.unite }})</option>
                          </select>
                        </td>
                        <td><input type="number" step="1" class="form-control" v-model.number="comp.quantite"></td>
                        <td><button class="btn btn-outline-danger" @click="supprimerComposantConditionnement(cond.id, compIdx)">×</button></td>
                      </tr>
                    </tbody>
                  </table>
                  <button class="btn btn-sm btn-secondary" @click="ajouterComposantConditionnement(cond.id)">+ Ajouter un composant</button>
                </div>
              </div>
              <button class="btn btn-success mb-3" @click="ajouterConditionnement">Ajouter un conditionnement</button>
              <button class="btn btn-primary" @click="sauvegarderConditionnements">Sauvegarder tout</button>
            </div>

            <div v-show="sousOnglet === 'stock-articles'">
              <h4>Articles de fourniture</h4>
              <table class="table">
                <thead><tr><th>Nom</th><th>Type</th><th>Unité</th><th>Seuil alerte</th><th>Actif</th><th></th></tr></thead>
                <tbody>
                  <tr v-for="(art, aIdx) in articlesFourniture" :key="art.id || aIdx">
                    <td><input type="text" class="form-control" v-model="art.nom"></td>
                    <td>
                      <select class="form-select" v-model="art.type">
                        <option value="contenant_vide">Bidon vide</option>
                        <option value="etiquette">Étiquette</option>
                        <option value="bouchon">Bouchon</option>
                        <option value="autre">Autre</option>
                      </select>
                    </td>
                    <td><input type="text" class="form-control" v-model="art.unite"></td>
                    <td><input type="number" class="form-control" v-model.number="art.seuil_alerte"></td>
                    <td><input type="checkbox" v-model="art.actif"></td>
                    <td><button class="btn btn-sm btn-danger" @click="supprimerArticleFourniture(aIdx)">×</button></td>
                  </tr>
                </tbody>
              </table>
              <button class="btn btn-success" @click="ajouterArticleFourniture">Ajouter un article</button>
              <button class="btn btn-primary ms-2" @click="sauvegarderArticlesFourniture">Sauvegarder</button>
            </div>
          </div>
        </div>

        <!-- ==================== PRODUCTION ==================== -->
        <div v-else-if="activeGroup === 'production'">
          <ul class="nav nav-tabs">
            <li class="nav-item"><a class="nav-link" :class="{ active: sousOnglet === 'prod-carburant' }" href="#" @click.prevent="sousOnglet = 'prod-carburant'">Émissions CO₂ et carburant</a></li>
            <li class="nav-item"><a class="nav-link" :class="{ active: sousOnglet === 'prod-objectifs' }" href="#" @click.prevent="sousOnglet = 'prod-objectifs'">Objectifs de production</a></li>
            <li class="nav-item"><a class="nav-link" :class="{ active: sousOnglet === 'prod-parcelles' }" href="#" @click.prevent="sousOnglet = 'prod-parcelles'">Parcelles</a></li>          </ul>
          <div class="tab-content p-3 bg-white border rounded-bottom">
           
            
            <!-- ONGLET CARBURANT -->
              <div v-show="sousOnglet === 'prod-carburant'">

                <!-- Types de carburant -->
                <h4>Types de carburant</h4>
                <table class="table">
                    <thead><tr><th>Nom</th><th>Unité</th><th>Facteur CO₂ (kg/L)</th><th>Sites de stockage</th><th></th></tr></thead>
                    <tbody>
                        <tr v-for="(ct, index) in carburantTypes" :key="ct.id || index">
                            <td><input type="text" class="form-control" v-model="ct.nom"></td>
                            <td><input type="text" class="form-control" v-model="ct.unite" readonly></td>
                            <td><input type="number" step="0.01" class="form-control" v-model.number="ct.facteur_co2"></td>
                            <td>
                                <div v-for="site in sites" :key="site.id" class="form-check">
                                    <input class="form-check-input" type="checkbox" :value="site.id" v-model="ct.sites">
                                    <label class="form-check-label">{{ site.nom }}</label>
                                </div>
                            </td>
                            <td><button class="btn btn-sm btn-danger" @click="supprimerCarburantType(index)">Suppr.</button></td>
                        </tr>
                    </tbody>
                </table>
                <button class="btn btn-success" @click="ajouterCarburantType">Ajouter un carburant</button>
                <button class="btn btn-primary ms-2" @click="sauvegarderCarburantTypes">Sauvegarder</button>

                <h4 class="mt-4">Utilisations du carburant</h4>
                <div class="table-responsive">
                  <table class="table">
                    <thead>
                      <tr>
                        <th>Nom</th>
                        <th>Département</th>
                        <th></th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr v-for="(u, index) in carburantUtilisations" :key="index">
                        <td><input type="text" class="form-control" v-model="u.nom"></td>
                        <td>
                          <select class="form-select" v-model="u.departement">
                            <option value="">-- Aucun --</option>
                            <option v-for="dep in departements" :key="dep" :value="dep">{{ dep }}</option>
                          </select>
                        </td>
                        <td><button class="btn btn-outline-danger" @click="supprimerCarburantUtilisation(index)">×</button></td>
                      </tr>
                    </tbody>
                  </table>
                </div>
                <button class="btn btn-success" @click="ajouterCarburantUtilisation">Ajouter</button>
                <button class="btn btn-primary ms-2" @click="sauvegarderCarburantUtilisations">Sauvegarder</button>

                <h4 class="mt-4">Émissions indirectes (Scope 3)</h4>
                <p class="text-muted">Associez des postes de dépenses à des émissions de CO₂ indirectes.</p>
                <div class="table-responsive">
                  <table class="table">
                    <thead>
                      <tr>
                        <th>Poste budgétaire</th>
                        <th>Méthode</th>
                        <th>Facteur</th>
                        <th>%</th>
                        <th>Usage</th>
                        <th>Actif</th>
                        <th></th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr v-for="(regle, index) in reglesIndirectes" :key="index">
                        <td>
                          <select class="form-select" v-model="regle.posteId">
                            <option v-for="p in postesSortie" :key="p.id" :value="p.id">{{ p.nom }}</option>
                          </select>
                        </td>
                        <td>
                          <select class="form-select" v-model="regle.methode">
                            <option value="direct">Direct (kg CO₂/USD)</option>
                            <option value="conversion">Conversion carburant</option>
                          </select>
                        </td>
                        <td>
                          <div v-if="regle.methode === 'direct'">
                            <input type="number" step="0.0001" class="form-control" v-model.number="regle.facteur_direct" placeholder="kg CO₂/USD">
                          </div>
                          <div v-else>
                            <select class="form-select form-select-sm mb-1" v-model="regle.carburant_type_id">
                              <option v-for="ct in carburantTypes" :key="ct.id" :value="ct.id">{{ ct.nom }}</option>
                            </select>
                            <input type="number" step="0.01" class="form-control form-control-sm" v-model.number="regle.volume_par_usd" placeholder="L/USD">
                          </div>
                        </td>
                        <td>
                          <input type="number" class="form-control" v-model.number="regle.pourcentage" min="0" max="100">
                        </td>
                        <td>
                          <select class="form-select" v-model="regle.utilisation_id">
                            <option value="">-- Aucun --</option>
                            <option v-for="u in carburantUtilisations" :key="u.id" :value="u.id">{{ u.nom }}</option>
                          </select>
                        </td>
                        <td>
                          <input type="checkbox" v-model="regle.actif">
                        </td>
                        <td>
                          <button class="btn btn-outline-danger" @click="supprimerRegleIndirecte(index)">×</button>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
                <button class="btn btn-success" @click="ajouterRegleIndirecte">Ajouter une règle</button>
                <button class="btn btn-primary ms-2" @click="sauvegarderReglesIndirectes">Sauvegarder</button>
            </div>
            <div v-show="sousOnglet === 'prod-objectifs'">
              <template v-if="objectifsReady">
                <h4>Objectifs de production</h4>
                <div class="row mb-3">
                  <div class="col-md-3">
                    <label>Année</label>
                    <select v-model="objectifAnnee" class="form-select" @change="chargerObjectifs">
                      <option v-for="a in anneesDisponibles" :key="a" :value="a">{{ a }}</option>
                    </select>
                  </div>
                  <div class="col-md-3 mt-4">
                    <button class="btn btn-primary" @click="sauvegarderObjectifs">Sauvegarder</button>
                  </div>
                </div>
                <div class="table-responsive" style="max-height: 70vh;">
                  <table class="table table-sm table-bordered">
                    <thead>
                      <tr>
                        <th>Domaine</th>
                        <th v-for="m in moisNoms" :key="m" class="text-center">{{ m }}</th>
                        <th class="text-center">Total</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr v-for="domaine in domainesObjectifsProduction" :key="domaine.value">
                        <td class="text-nowrap">
                          {{ domaine.label }}
                          <i class="bi bi-lightning-fill ms-2" style="cursor:pointer;" title="Appliquer à tous les mois"
                            @click="fillAllMonths(domaine.value)"></i>
                        </td>
                        <td v-for="idx in 12" :key="idx">
                          <template v-if="domaine.saisissable">
                            <input type="text" class="form-control form-control-sm text-end no-spinner"
                                  :value="formatCellValue(objectifsParDomaine[domaine.value][idx-1], domaine, idx-1)"
                                  @change="updateObjectif(domaine.value, idx-1, $event.target.value)"
                                  @focus="$event.target.select()"
                                  @keypress="isNumberKey($event)">
                          </template>
                          <template v-else>
                            <div class="text-end px-1" style="background:#f0f0f0; line-height:2;">
                              {{ formatCellValue(lignesCalculees[domaine.value][idx-1], domaine, idx-1) }}
                            </div>
                          </template>
                        </td>
                        <td class="text-end">
                          <strong>{{ formatCellValue(totauxParDomaine[domaine.value], domaine) }}</strong>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </template>
              <div v-else class="text-center p-3">Chargement des objectifs…</div>
            </div>

            <!-- Parcelles -->
            <div v-show="sousOnglet === 'prod-parcelles'">
              <h4>Parcelles</h4>
              <div v-for="(p, index) in parcelles" :key="index" class="card mb-2 p-2">
                <div class="row">
                  <div class="col-md-3">
                    <label>Nom</label>
                    <input type="text" class="form-control" v-model="p.nom">
                  </div>
                  <div class="col-md-2">
                    <label>Surface (m²)</label>
                    <input type="number" step="1" class="form-control" v-model.number="p.surface_m2">
                  </div>
                  <div class="col-md-2">
                    <label>GPS (dd.ddddd°)</label>
                    <input type="text" class="form-control" v-model="p.gps" placeholder="ex: -4.32154, 15.32145">
                  </div>
                  <div class="col-md-2">
                    <label>Année plantation</label>
                    <input type="number" class="form-control" v-model.number="p.annee_plantation">
                  </div>
                  <div class="col-md-2">
                    <label>Notes</label>
                    <input type="text" class="form-control" v-model="p.notes">
                  </div>
                  <div class="col-md-1 d-flex align-items-end">
                    <button class="btn btn-danger" @click="supprimerParcelle(index)">×</button>
                  </div>
                </div>
              </div>
              <button class="btn btn-success" @click="ajouterParcelle">Ajouter une parcelle</button>
              <button class="btn btn-primary ms-2" @click="sauvegarderParcelles">Sauvegarder</button>
            </div>
          </div>
        </div>

        <!-- ==================== VENTES ==================== -->
        <div v-else-if="activeGroup === 'ventes'">
          <ul class="nav nav-tabs">
            <li class="nav-item"><a class="nav-link" :class="{ active: sousOnglet === 'ventes-secteurs' }" href="#" @click.prevent="sousOnglet = 'ventes-secteurs'">Secteurs</a></li>
            <li class="nav-item"><a class="nav-link" :class="{ active: sousOnglet === 'ventes-tarifs' }" href="#" @click.prevent="sousOnglet = 'ventes-tarifs'">Tarifs</a></li>
            
            <li class="nav-item"><a class="nav-link" :class="{ active: sousOnglet === 'ventes-types-clients' }" href="#" @click.prevent="sousOnglet = 'ventes-types-clients'">Types de clients</a></li>
            <li class="nav-item"><a class="nav-link" :class="{ active: sousOnglet === 'ventes-tolerance' }" href="#" @click.prevent="sousOnglet = 'ventes-tolerance'">Tolérance</a></li>
            <li class="nav-item"><a class="nav-link" :class="{ active: sousOnglet === 'ventes-bonus' }" href="#" @click.prevent="sousOnglet = 'ventes-bonus'">Bonus & objectifs vendeur</a></li>
            <li class="nav-item"><a class="nav-link" :class="{ active: sousOnglet === 'ventes-objectifs' }" href="#" @click.prevent="sousOnglet = 'ventes-objectifs'">Objectifs commerciaux</a></li>
          </ul>
          <div class="tab-content p-3 bg-white border rounded-bottom">
            <!-- Secteurs -->
            <div v-show="sousOnglet === 'ventes-secteurs'">
              <h4>Secteurs de vente</h4>
              <div v-for="(s, index) in secteurs" :key="index" class="input-group mb-2"><input type="text" class="form-control" v-model="secteurs[index]"><button class="btn btn-outline-danger" @click="supprimerSecteur(index)">×</button></div>
              <button class="btn btn-success" @click="ajouterSecteur">Ajouter</button>
              <button class="btn btn-primary ms-2" @click="sauvegarderSecteurs">Sauvegarder</button>
            </div>
            <!-- Tarifs -->
            <div v-show="sousOnglet === 'ventes-tarifs'">
            <h4>Tarifs par conditionnement</h4>
            <table class="table">
                <thead>
                    <tr>
                        <th>Code</th>
                        <th>Devise</th>
                        <th v-for="cond in conditionnements" :key="cond.id">{{ cond.nom }} ({{ cond.capaciteL }}L)</th>
                        <th>Note</th>
                        <th></th>
                    </tr>
                </thead>
                <tbody>
                    <tr v-for="(tarif, index) in tarifs" :key="tarif.id || index">
                        <td><input type="text" class="form-control" v-model="tarif.code" readonly></td>
                        <td>
                            <select class="form-select" v-model="tarif.devise">
                                <option value="USD">USD</option>
                                <option value="CDF">CDF</option>
                            </select>
                        </td>
                        <td v-for="cond in conditionnements" :key="cond.id">
                            <input type="number" step="0.01" class="form-control" v-model.number="tarif.prixParConditionnement[cond.id]">
                        </td>
                        <td><input type="text" class="form-control" v-model="tarif.note"></td>
                        <td><button class="btn btn-sm btn-danger" @click="supprimerTarif(index)">Suppr.</button></td>
                    </tr>
                </tbody>
            </table>
            <button class="btn btn-success" @click="ajouterTarif">Ajouter</button>
            <button class="btn btn-primary ms-2" @click="sauvegarderTarifs">Sauvegarder</button>
            </div>

            <!-- Types de clients -->
            <div v-show="sousOnglet === 'ventes-types-clients'">
              <h4>Types de clients</h4>
              <button class="btn btn-success mb-3" @click="ajouterTypeClient">Ajouter</button>
              <table class="table"><thead><tr><th>Nom</th><th>Description</th><th></th></tr></thead><tbody><tr v-for="(tc, index) in typesClients" :key="tc.id || index"><td><input type="text" class="form-control" v-model="tc.nom"></td><td><input type="text" class="form-control" v-model="tc.description"></td><td><button class="btn btn-sm btn-danger" @click="supprimerTypeClient(index)">Suppr.</button></td></tr></tbody></table>
              <button class="btn btn-primary" @click="sauvegarderTypesClients">Sauvegarder</button>
            </div>
            <!-- Tolérance -->
            <div v-show="sousOnglet === 'ventes-tolerance'">
              <h4>Tolérance de paiement</h4>
              <div class="row mb-3">
                <div class="col-md-4">
                  <label>Mode</label>
                  <select class="form-select" v-model="toleranceForm.mode">
                    <option value="pourcentage">Pourcentage (%)</option>
                    <option value="fixe">Montant fixe</option>
                  </select>
                </div>
                <div class="col-md-4" v-if="toleranceForm.mode === 'pourcentage'">
                  <label>Pourcentage</label>
                  <div class="input-group">
                    <input type="number" step="0.01" class="form-control" v-model.number="toleranceForm.valeur_pourcentage">
                    <span class="input-group-text">%</span>
                  </div>
                </div>
                <div class="col-md-4" v-if="toleranceForm.mode === 'fixe'">
                  <label>Montant USD</label>
                  <input type="number" step="0.01" class="form-control" v-model.number="toleranceForm.valeur_usd">
                </div>
                <div class="col-md-4" v-if="toleranceForm.mode === 'fixe'">
                  <label>Montant CDF</label>
                  <input type="number" class="form-control" v-model.number="toleranceForm.valeur_cdf">
                </div>
              </div>
              <button class="btn btn-primary" @click="sauvegarderTolerance">Sauvegarder</button>
            </div>

            <!-- Bonus vendeurs -->
            <div v-show="sousOnglet === 'ventes-bonus'" class="mt-3">
              <h4>Bonus et objectifs mensuels par vendeur</h4>
              <div class="row mb-3">
                <div class="col-md-2">
                  <label>Année</label>
                  <select class="form-select" v-model="bonusAnnee" @change="chargerBonusMensuel">
                    <option v-for="a in anneesDisponibles" :key="a" :value="a">{{ a }}</option>
                  </select>
                </div>
                <div class="col-md-2">
                  <label>Mois</label>
                  <select class="form-select" v-model="bonusMois" @change="chargerBonusMensuel">
                    <option v-for="(nom, idx) in moisNoms" :key="idx" :value="idx+1">{{ nom }}</option>
                  </select>
                </div>
              </div>
              <div class="alert alert-light border small mb-2">
                <i class="bi bi-info-circle"></i>
                Chaque vendeur a sa propre <strong>devise</strong> d'objectif.
                Les valeurs saisies sont stockées dans cette devise (pas de conversion automatique).
                Si vous changez la devise d'un vendeur, vous devrez ajuster les valeurs existantes manuellement.
              </div>
              <div class="table-responsive">
                <table class="table table-bordered">
                  <thead>
                    <tr>
                      <th>Vendeur</th>
                      <th>Devise</th>
                      <th>Volume obj. (L)</th>
                      <th>Prix moyen obj. (devise/L)</th>
                      <th>Vol. min bonus (L)</th>
                      <th>Prix min bonus (devise/L)</th>
                      <th>Bonus/L (devise/L)</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr v-for="v in vendeurs" :key="v.id">
                      <td>{{ v.nom }}</td>
                      <td>
                        <select class="form-select form-select-sm"
                          :value="bonusDeviseParVendeur[v.id] || 'CDF'"
                          @change="changerDeviseVendeur(v, $event.target.value)">
                          <option value="CDF">CDF</option>
                          <option value="USD">USD</option>
                        </select>
                      </td>
                      <td><input type="number" class="form-control" v-model.number="bonusData[v.id].volumeObjectif"></td>
                      <td><input type="number" step="0.01" class="form-control" v-model.number="bonusData[v.id].prixObjectif"></td>
                      <td><input type="number" class="form-control" v-model.number="bonusData[v.id].volumeMin"></td>
                      <td><input type="number" step="0.01" class="form-control" v-model.number="bonusData[v.id].prixMin"></td>
                      <td><input type="number" step="0.01" class="form-control" v-model.number="bonusData[v.id].bonusParLitre"></td>
                      <td>
                        <button class="btn btn-sm btn-outline-primary"
                          @click="appliquerTousMois(v)"
                          title="Appliquer les valeurs du mois courant à tous les 12 mois">
                          <i class="bi bi-lightning-fill"></i> Tous mois
                        </button>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <button class="btn btn-primary" @click="sauvegarderBonusMensuel">Sauvegarder</button>
            </div>

            <div v-show="sousOnglet === 'ventes-objectifs'">
              <template v-if="objectifsReady">
                <h4>Objectifs commerciaux</h4>
                <div class="row mb-3">
                  <div class="col-md-3">
                    <label>Année</label>
                    <select v-model="objectifAnnee" class="form-select" @change="chargerObjectifs">
                      <option v-for="a in anneesDisponibles" :key="a" :value="a">{{ a }}</option>
                    </select>
                  </div>
                  <div class="col-md-3">
                    <label>Devise d'affichage</label>
                    <select v-model="deviseSaisie" class="form-select" @change="chargerObjectifs">
                      <option value="CDF">CDF</option>
                      <option value="USD" :disabled="!tauxMensuelsDisponibles">USD</option>
                    </select>
                    <small v-if="deviseSaisie==='USD' && !tauxMensuelsDisponibles" class="text-danger">Taux mensuels incomplets</small>
                  </div>
                  <div class="col-md-3 mt-4">
                    <button class="btn btn-primary" @click="sauvegarderObjectifs">Sauvegarder</button>
                  </div>
                </div>
                <div class="table-responsive" style="max-height: 70vh;">
                  <table class="table table-sm table-bordered">
                    <thead>
                      <tr>
                        <th>Domaine</th>
                        <th v-for="m in moisNoms" :key="m" class="text-center">{{ m }}</th>
                        <th class="text-center">Total</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr v-for="domaine in domainesObjectifsVentes" :key="domaine.value">
                        <td class="text-nowrap">
                          {{ domaine.label }}
                          <i class="bi bi-lightning-fill ms-2" style="cursor:pointer;" title="Appliquer à tous les mois"
                            @click="fillAllMonths(domaine.value)"></i>
                        </td>
                        <td v-for="idx in 12" :key="idx">
                          <template v-if="domaine.saisissable">
                            <input type="text" class="form-control form-control-sm text-end no-spinner"
                                  :value="formatCellValue(objectifsParDomaine[domaine.value][idx-1], domaine, idx-1)"
                                  @change="updateObjectif(domaine.value, idx-1, $event.target.value)"
                                  @focus="$event.target.select()"
                                  @keypress="isNumberKey($event)">
                          </template>
                          <template v-else>
                            <div class="text-end px-1" style="background:#f0f0f0; line-height:2;">
                              {{ formatCellValue(lignesCalculees[domaine.value][idx-1], domaine, idx-1) }}
                            </div>
                          </template>
                        </td>
                        <td class="text-end">
                          <strong>{{ formatCellValue(totauxParDomaine[domaine.value], domaine) }}</strong>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </template>
              <div v-else class="text-center p-3">Chargement des objectifs…</div>
            </div>
          </div>
        </div>

        <!-- ==================== FINANCE ==================== -->
        <div v-else-if="activeGroup === 'finance'">
          <ul class="nav nav-tabs">
            <li class="nav-item"><a class="nav-link" :class="{ active: sousOnglet === 'finance-postes' }" href="#" @click.prevent="sousOnglet = 'finance-postes'">Postes budgétaires</a></li>
            <li class="nav-item"><a class="nav-link" :class="{ active: sousOnglet === 'finance-saisie-budget' }" href="#" @click.prevent="sousOnglet = 'finance-saisie-budget'">Saisie budget</a></li>
            <li class="nav-item"><a class="nav-link" :class="{ active: sousOnglet === 'finance-sous-budgets' }" href="#" @click.prevent="ouvrirOngletSousBudgets">Sous-budgets</a></li>
            <li class="nav-item"><a class="nav-link" :class="{ active: sousOnglet === 'finance-analyse' }" href="#" @click.prevent="sousOnglet = 'finance-analyse'">Analyse analytique</a></li>
            <li class="nav-item"><a class="nav-link" :class="{ active: sousOnglet === 'finance-taux' }" href="#" @click.prevent="sousOnglet = 'finance-taux'">Taux de change</a></li>
            <li class="nav-item"><a class="nav-link" :class="{ active: sousOnglet === 'finance-projets' }" href="#" @click.prevent="sousOnglet = 'finance-projets'">Projets</a></li>
            <li class="nav-item"><a class="nav-link" :class="{ active: sousOnglet === 'finance-journaux' }" href="#" @click.prevent="sousOnglet = 'finance-journaux'">Journaux</a></li>
            <li class="nav-item"><a class="nav-link" :class="{ active: sousOnglet === 'finance-charges' }" href="#" @click.prevent="sousOnglet = 'finance-charges'">Impôts et charges</a></li>
            <li class="nav-item"><a class="nav-link" :class="{ active: sousOnglet === 'caisse-caisses' }" href="#" @click.prevent="sousOnglet = 'caisse-caisses'">Caisses</a></li>
            <li class="nav-item"><a class="nav-link" :class="{ active: sousOnglet === 'caisse-banques' }" href="#" @click.prevent="sousOnglet = 'caisse-banques'">Banques & Règles</a></li>
            <li class="nav-item"><a class="nav-link" :class="{ active: sousOnglet === 'ventes-modes-paiement' }" href="#" @click.prevent="sousOnglet = 'ventes-modes-paiement'">Modes de paiement</a></li>
          </ul>
          <div class="tab-content p-3 bg-white border rounded-bottom">
            <!-- Postes budgétaires -->
            <div v-show="sousOnglet === 'finance-postes'">
              <h4>Postes budgétaires</h4>
              <div class="alert alert-info">
                <i class="bi bi-info-circle"></i> Les postes de salaire (ex: "Salaire - Production") sont automatiquement créés et synchronisés avec les départements. Ils apparaissent ici en lecture seule.
              </div>
              <div class="d-flex justify-content-between align-items-center mb-3 flex-wrap gap-2">
                <div class="d-flex align-items-center gap-2">
                  <button class="btn btn-success" @click="ajouterPosteBudget">
                    <i class="bi bi-plus-circle me-1"></i>Ajouter un poste
                  </button>
                  <div class="d-flex align-items-center gap-2">
                    <label class="mb-0">Année :</label>
                    <select v-model.number="anneePostes" class="form-select form-select-sm" style="width: auto;">
                      <option v-for="a in anneesAvecPostes" :key="a" :value="a">{{ a }}</option>
                    </select>
                  </div>
                </div>
                <div>
                  <button class="btn btn-secondary me-2" @click="annulerModificationsPostes">Annuler</button>
                  <button class="btn btn-primary" @click="sauvegarderPostesBudget">Sauvegarder</button>
                </div>
              </div>

              <!-- ===== TABLEAU DES DÉPENSES ===== -->
              <h5 class="text-danger"><i class="bi bi-arrow-down-circle"></i> Dépenses</h5>
              <div class="table-responsive mb-4">
                <table class="table table-bordered">
                  <thead>
                    <tr>
                      <th @click="triPostes('nom')" style="cursor:pointer;">Nom <i v-if="triDepensesCol==='nom'" :class="triDepensesOrdre==='asc'?'bi-arrow-up':'bi-arrow-down'"></i></th>
                      <th @click="triPostes('typeComptable')" style="cursor:pointer;">Type comptable <i v-if="triDepensesCol==='typeComptable'" :class="triDepensesOrdre==='asc'?'bi-arrow-up':'bi-arrow-down'"></i></th>
                      <th @click="triPostes('numero_compte')" style="cursor:pointer;">Compte <i v-if="triDepensesCol==='numero_compte'" :class="triDepensesOrdre==='asc'?'bi-arrow-up':'bi-arrow-down'"></i></th>
                      <th>Affect. stock</th>
                      <th @click="triPostes('actif')" style="cursor:pointer;">Actif <i v-if="triDepensesCol==='actif'" :class="triDepensesOrdre==='asc'?'bi-arrow-up':'bi-arrow-down'"></i></th>
                      <th>Affectations</th>
                      <th style="width: 80px;">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr v-for="p in postesDepenses" :key="p.id">
                      <td>
                        <input type="text" class="form-control" v-model="p.nom" :readonly="p.systeme === true">
                      </td>
                      <td>
                        <select class="form-select" v-model="p.typeComptable">
                          <option value="charge">Charge</option>
                          <option value="actif">Actif</option>
                        </select>
                      </td>
                      <td>
                        <input type="text" class="form-control" v-model="p.numero_compte" placeholder="ex: 601000">
                      </td>
                      <td>
                          <select class="form-select" v-model="p.affectation_stock">
                              <option value="">Aucune</option>
                              <option value="carburant">Carburant</option>
                              <option value="emballage">Emballage</option>
                          </select>
                      </td>
                      <td>
                        <input type="checkbox" v-model="p.actif">
                      </td>
                      <td>
                        <button class="btn btn-sm btn-outline-secondary" @click="ouvrirModalAffectations(p)">
                          <i class="bi bi-diagram-3"></i> Gérer
                        </button>
                      </td>
                      <td>
                        <button class="btn btn-sm btn-danger" @click="confirmerSuppressionPoste(p)" :disabled="p.systeme === true">
                          <i class="bi bi-trash"></i>
                        </button>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <!-- ===== TABLEAU DES REVENUS ===== -->
              <h5 class="text-success"><i class="bi bi-arrow-up-circle"></i> Revenus</h5>
              <div class="table-responsive">
                <table class="table table-bordered">
                  <thead>
                    <tr>
                      <th @click="triPostes('nom')" style="cursor:pointer;">Nom <i v-if="triRevenusCol==='nom'" :class="triRevenusOrdre==='asc'?'bi-arrow-up':'bi-arrow-down'"></i></th>
                      <th @click="triPostes('typeComptable')" style="cursor:pointer;">Type comptable <i v-if="triRevenusCol==='typeComptable'" :class="triRevenusOrdre==='asc'?'bi-arrow-up':'bi-arrow-down'"></i></th>
                      <th @click="triPostes('typeFacturation')" style="cursor:pointer;">Facturation <i v-if="triRevenusCol==='typeFacturation'" :class="triRevenusOrdre==='asc'?'bi-arrow-up':'bi-arrow-down'"></i></th>
                      <th @click="triPostes('numero_compte')" style="cursor:pointer;">Compte <i v-if="triRevenusCol==='numero_compte'" :class="triRevenusOrdre==='asc'?'bi-arrow-up':'bi-arrow-down'"></i></th>
                      <th @click="triPostes('actif')" style="cursor:pointer;">Actif <i v-if="triRevenusCol==='actif'" :class="triRevenusOrdre==='asc'?'bi-arrow-up':'bi-arrow-down'"></i></th>
                      <th>Affectations</th>
                      <th style="width: 80px;">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr v-for="p in postesRevenus" :key="p.id">
                      <td>
                        <input type="text" class="form-control" v-model="p.nom">
                      </td>
                      <td>
                        <select class="form-select" v-model="p.typeComptable">
                          <option value="produit">Produit</option>
                          <option value="passif">Passif</option>
                        </select>
                      </td>
                      <td>
                        <select class="form-select" v-model="p.typeFacturation">
                          <option value="">Aucun</option>
                          <option value="huile">Facturation huile</option>
                          <option value="autre">Facturation autre</option>
                        </select>
                      </td>
                      <td>
                        <input type="text" class="form-control" v-model="p.numero_compte" placeholder="ex: 701000">
                      </td>
                      <td>
                        <input type="checkbox" v-model="p.actif">
                      </td>
                      <td>
                        <button class="btn btn-sm btn-outline-secondary" @click="ouvrirModalAffectations(p)">
                          <i class="bi bi-diagram-3"></i> Gérer
                        </button>
                      </td>
                      <td>
                        <button class="btn btn-sm btn-danger" @click="confirmerSuppressionPoste(p)">
                          <i class="bi bi-trash"></i>
                        </button>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <div class="mt-3">
                <button class="btn btn-primary" @click="sauvegarderPostesBudget">Sauvegarder</button>
                <button class="btn btn-secondary ms-2" @click="annulerModificationsPostes">Annuler</button>
              </div>

              <!-- Modale de suppression avec transfert -->
              <div v-if="showModalSuppressionPoste" class="modal" style="display:block; background:rgba(0,0,0,0.5);">
                <div class="modal-dialog">
                  <div class="modal-content">
                    <div class="modal-header">
                      <h5>Supprimer le poste « {{ posteASupprimer?.nom }} »</h5>
                      <button type="button" class="btn-close" @click="showModalSuppressionPoste = false"></button>
                    </div>
                    <div class="modal-body">
                      <p>Ce poste est utilisé dans des écritures. Veuillez choisir un poste de remplacement :</p>
                      <select class="form-select" v-model="posteRemplacementId" required>
                        <option value="">-- Choisir --</option>
                        <option v-for="p in postesRemplacement(posteASupprimer)" :key="p.id" :value="p.id">
                          {{ p.nom }}
                        </option>
                      </select>
                      <p class="text-muted mt-2">Les écritures associées seront transférées vers ce nouveau poste.</p>
                    </div>
                    <div class="modal-footer">
                      <button class="btn btn-secondary" @click="showModalSuppressionPoste = false">Annuler</button>
                      <button class="btn btn-danger" @click="supprimerPosteAvecTransfert">Transférer et supprimer</button>
                    </div>
                  </div>
                </div>
              </div>
            <!-- Modale Affectations -->
            <div v-if="showModalAffectations" class="modal" style="display:block; background:rgba(0,0,0,0.5);">
              <div class="modal-dialog modal-lg">
                <div class="modal-content">
                  <div class="modal-header">
                    <h5>Affectations du poste : {{ posteAffectation?.nom }}</h5>
                    <button type="button" class="btn-close" @click="showModalAffectations = false"></button>
                  </div>
                  <div class="modal-body">
                    <!-- Projets -->
                    <h6>Répartition par projet</h6>
                    <div v-for="(aff, idx) in affectationsProjetTemp" :key="idx" class="row mb-2">
                      <div class="col-md-5">
                        <select class="form-select" v-model="aff.projetId">
                          <option v-for="p in projetsActifs" :key="p.id" :value="p.id">{{ p.nom }}</option>
                        </select>
                      </div>
                      <div class="col-md-3">
                        <input type="number" min="0" max="100" class="form-control" v-model.number="aff.pourcentage" @change="verifierSommeProjets">
                      </div>
                      <div class="col-md-2">
                        <button class="btn btn-sm btn-outline-secondary" @click="toggleDetailsProjet(idx)">
                          <i class="bi" :class="aff.showDetails ? 'bi-chevron-up' : 'bi-chevron-down'"></i> Détails
                        </button>
                      </div>
                      <div class="col-md-2">
                        <button class="btn btn-sm btn-outline-danger" @click="supprimerAffectationProjet(idx)">×</button>
                      </div>
                      <!-- Détail par département -->
                      <div v-if="aff.showDetails" class="col-12 mt-2 ms-4">
                        <h6>Départements pour ce projet</h6>
                        <div v-for="(dep, dIdx) in aff.departements" :key="dIdx" class="row mb-1">
                          <div class="col-md-5">
                            <select class="form-select form-select-sm" v-model="dep.departement">
                              <option v-for="d in departements" :key="d" :value="d">{{ d }}</option>
                            </select>
                          </div>
                          <div class="col-md-3">
                            <input type="number" min="0" max="100" class="form-control form-control-sm" v-model.number="dep.pourcentage" @change="verifierSommeDepartements(idx)">
                          </div>
                          <div class="col-md-2">
                            <button class="btn btn-sm btn-outline-danger" @click="supprimerDepartementProjet(idx, dIdx)">×</button>
                          </div>
                        </div>
                        <button class="btn btn-sm btn-outline-primary" @click="ajouterDepartementProjet(idx)">+ Département</button>
                        <p class="text-muted">Somme : {{ sommeDepartements(idx) }}% (doit être 100%)</p>
                      </div>
                    </div>
                    <button class="btn btn-sm btn-outline-primary mb-3" @click="ajouterAffectationProjet">+ Projet</button>
                    <p class="text-muted">Somme projets : {{ sommeProjets }}% (doit être 100%)</p>
                  </div>
                  <div class="modal-footer">
                    <button class="btn btn-secondary" @click="showModalAffectations = false">Annuler</button>
                    <button class="btn btn-primary" @click="enregistrerAffectations">Enregistrer</button>
                  </div>
                </div>
              </div>
            </div>
          </div>

            <!-- ★ NOUVEAU : Saisie budget (composant partagé avec Budget.vue) -->
            <div v-show="sousOnglet === 'finance-saisie-budget'">
              <SaisieBudget />
            </div>

            <!-- ★ NOUVEAU : Sous-budgets (répartition budgétaire) -->
            <div v-show="sousOnglet === 'finance-sous-budgets'">
              <h4>Gestion des sous-budgets</h4>

              <button class="btn btn-success mb-3" @click="ouvrirModalSousBudget(null)">
                <i class="bi bi-plus-circle"></i> Nouveau sous-budget
              </button>

              <div v-if="sousBudgets.length === 0" class="alert alert-info">
                Aucun sous-budget créé. Cliquez sur « Nouveau sous-budget » pour commencer.
              </div>

              <div v-else class="table-responsive mb-4">
                <table class="table table-bordered align-middle">
                  <thead class="table-light">
                    <tr>
                      <th style="width: 70px;" class="text-center">Ordre</th>
                      <th style="width: 70px;" class="text-center">Couleur</th>
                      <th>Nom</th>
                      <th>Responsable</th>
                      <th style="width: 90px;" class="text-center">Caisses</th>
                      <th style="width: 90px;" class="text-center">Actif</th>
                      <th style="width: 130px;">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr v-for="sb in sousBudgetsTries" :key="sb.id" :class="sb.actif === false ? 'table-secondary' : ''">
                      <td class="text-center">{{ sb.ordre }}</td>
                      <td class="text-center">
                        <span :style="{ display: 'inline-block', width: '32px', height: '20px', backgroundColor: sb.couleur || '#0d6efd', borderRadius: '4px' }"></span>
                      </td>
                      <td><strong>{{ sb.nom }}</strong></td>
                      <td>{{ getResponsableNom(sb) }}</td>
                      <td class="text-center">
                        <button class="btn btn-sm btn-outline-primary"
                          @click="ouvrirModalCaissesSousBudget(sb)"
                          :title="getCaissesForSousBudget(sb.id).map(c => c.nom).join(', ') || 'Aucune caisse'">
                          <i class="bi bi-wallet2"></i> {{ getCaissesForSousBudget(sb.id).length }}
                        </button>
                      </td>
                      <td class="text-center">
                        <span class="badge" :class="sb.actif !== false ? 'bg-success' : 'bg-secondary'">
                          {{ sb.actif !== false ? 'Oui' : 'Non' }}
                        </span>
                      </td>
                      <td>
                        <button class="btn btn-sm btn-warning me-1" @click="ouvrirModalSousBudget(sb)" title="Modifier">
                          <i class="bi bi-pencil"></i>
                        </button>
                        <button class="btn btn-sm btn-danger" @click="supprimerSousBudget(sb.id)" title="Supprimer">
                          <i class="bi bi-trash"></i>
                        </button>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <h4 class="mt-4">Répartition des postes par sous-budget</h4>

              <div class="row mb-3 align-items-end">
                <div class="col-md-3">
                  <label class="form-label">Année</label>
                  <select class="form-select" v-model.number="repartitionAnnee" @change="chargerRepartitions">
                    <option v-for="a in anneesAvecPostes" :key="a" :value="a">{{ a }}</option>
                  </select>
                </div>
                <div class="col-md-9" v-if="repartitionBudgetVersion">
                  <div class="alert alert-info mb-0 py-2">
                    <i class="bi bi-info-circle"></i>
                    Budget de référence :
                    <strong>V{{ repartitionBudgetVersion.version }}</strong>
                    {{ repartitionBudgetVersion.estBase ? '⭐ (base)' : '(dernière version)' }}
                    — {{ repartitionBudgetVersion.nom || 'sans nom' }}
                    <small class="text-muted">({{ formatDateJJMMAA(repartitionBudgetVersion.date_creation?.slice(0,10)) }})</small>
                  </div>
                </div>
              </div>

              <div v-if="sousBudgetsActifs.length === 0" class="alert alert-warning">
                Créez au moins un sous-budget actif pour configurer la répartition.
              </div>
              <div v-else-if="repartitionPostes.length === 0" class="alert alert-warning">
                Aucun poste budgétaire actif trouvé.
              </div>
              <div v-else>
                <div v-if="!repartitionBudgetVersion" class="alert alert-warning mb-3">
                  Aucun budget enregistré pour {{ repartitionAnnee }}. Créez-en un dans <strong>Budgets → Saisie budget</strong> avant de définir une répartition.
                </div>
                <div class="table-responsive">
                  <table class="table table-bordered table-sm">
                    <thead class="table-light">
                      <tr>
                        <th style="position: sticky; left: 0; background: #f8f9fa; z-index: 5; min-width: 220px;">Poste</th>
                        <th style="min-width: 90px;">Type</th>
                        <th class="text-end" style="min-width: 130px;">Budget total</th>
                        <th v-for="sb in sousBudgetsActifs" :key="sb.id" class="text-center" style="min-width: 130px;">
                          <div :style="{ backgroundColor: sb.couleur || '#0d6efd', color: '#fff', padding: '3px 8px', borderRadius: '4px', fontSize: '0.85em' }">
                            {{ sb.nom }}
                          </div>
                          <small class="text-muted d-block mt-1" style="font-size: 0.75em;">{{ getResponsableNom(sb) }}</small>
                        </th>
                        <th class="text-end" style="min-width: 130px;">Réparti</th>
                        <th class="text-center" style="min-width: 120px;">Écart</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr v-for="poste in repartitionPostes" :key="poste.id">
                        <td style="position: sticky; left: 0; background: #fff; z-index: 2;">
                          <strong>{{ poste.nom }}</strong>
                        </td>
                        <td>
                          <span class="badge" :class="poste.type === 'entree' ? 'bg-success' : 'bg-warning text-dark'">
                            {{ poste.type === 'entree' ? 'Revenu' : 'Dépense' }}
                          </span>
                        </td>
                        <td class="text-end">
                          <span v-if="getTotalBudgetPoste(poste.id) > 0" class="fw-bold">{{ formatMontant(getTotalBudgetPoste(poste.id), 'CDF') }}</span>
                          <span v-else class="text-muted small">—</span>
                        </td>
                        <td v-for="sb in sousBudgetsActifs" :key="sb.id">
                          <div class="d-flex gap-1 align-items-center">
                            <input type="number" min="0" step="1000"
                              class="form-control form-control-sm text-end"
                              :value="getMontant(poste.id, sb.id) || ''"
                              :disabled="getTotalBudgetPoste(poste.id) <= 0"
                              @input="setMontant(poste.id, sb.id, $event.target.value)" />
                            <button class="btn btn-sm"
                              :class="hasMonthlyOverride(poste.id, sb.id) ? 'btn-primary' : 'btn-outline-secondary'"
                              :disabled="getTotalBudgetPoste(poste.id) <= 0"
                              @click="ouvrirModalMensuel(poste, sb)"
                              :title="hasMonthlyOverride(poste.id, sb.id) ? 'Détail mensuel (défini)' : 'Détail mensuel'">
                              <i class="bi bi-calendar3"></i>
                            </button>
                          </div>
                        </td>
                        <td class="text-end fw-bold">{{ formatMontant(sommeRepartitionPoste(poste.id), 'CDF') }}</td>
                        <td class="text-center">
                          <span class="badge" :class="ecartBadgeClass(poste.id)">
                            {{ ecartRepartitionPoste(poste.id) >= 0 ? '+' : '' }}{{ formatMontant(ecartRepartitionPoste(poste.id), 'CDF') }}
                          </span>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>

              <div class="mt-3">
                <button class="btn btn-primary" @click="sauvegarderRepartitions" :disabled="sousBudgetsActifs.length === 0">
                  <i class="bi bi-save"></i> Enregistrer la répartition
                </button>
              </div>
            </div>

            <!-- Modal Sous-budget -->
            <teleport to="body">
              <div v-if="showModalSousBudget" class="modal fade show" tabindex="-1" style="display: block; background-color: rgba(0,0,0,0.5); z-index: 1055;">
                <div class="modal-dialog">
                  <div class="modal-content">
                    <div class="modal-header">
                      <h5 class="modal-title">{{ sousBudgetForm.id ? 'Modifier' : 'Nouveau' }} sous-budget</h5>
                      <button type="button" class="btn-close" @click="fermerModalSousBudget"></button>
                    </div>
                    <div class="modal-body">
                      <div class="mb-3">
                        <label class="form-label">Nom *</label>
                        <input type="text" class="form-control" v-model="sousBudgetForm.nom" placeholder="ex : Transport, Carburant...">
                      </div>
                      <div class="mb-3">
                        <label class="form-label">Responsable</label>
                        <select class="form-select" v-model="sousBudgetForm.responsableId">
                          <option value="">-- Aucun --</option>
                          <option v-for="u in utilisateurs" :key="u.id" :value="u.id">{{ u.nom }}{{ u.role ? ' — ' + u.role : '' }}</option>
                        </select>
                      </div>
                      <div class="row">
                        <div class="col-md-4 mb-3">
                          <label class="form-label">Couleur</label>
                          <input type="color" class="form-control form-control-color" v-model="sousBudgetForm.couleur">
                        </div>
                        <div class="col-md-4 mb-3">
                          <label class="form-label">Ordre</label>
                          <input type="number" class="form-control" v-model.number="sousBudgetForm.ordre">
                        </div>
                        <div class="col-md-4 mb-3 d-flex align-items-end">
                          <div class="form-check">
                            <input class="form-check-input" type="checkbox" id="sbActif" v-model="sousBudgetForm.actif">
                            <label class="form-check-label" for="sbActif">Actif</label>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div class="modal-footer">
                      <button type="button" class="btn btn-secondary" @click="fermerModalSousBudget">Annuler</button>
                      <button type="button" class="btn btn-primary" @click="enregistrerSousBudget">Enregistrer</button>
                    </div>
                  </div>
                </div>
              </div>
            </teleport>

            <!-- Modal Caisses attribuées à un sous-budget -->
            <teleport to="body">
              <div v-if="showModalCaissesSousBudget" class="modal fade show" tabindex="-1" style="display: block; background-color: rgba(0,0,0,0.5); z-index: 1056;">
                <div class="modal-dialog">
                  <div class="modal-content">
                    <div class="modal-header">
                      <h5 class="modal-title">Caisses attribuées à « {{ sousBudgetEnEditionCaisses?.nom }} »</h5>
                      <button type="button" class="btn-close" @click="fermerModalCaissesSousBudget"></button>
                    </div>
                    <div class="modal-body">
                      <div v-if="caisses.length === 0" class="alert alert-info">
                        Aucune caisse créée pour le moment.
                      </div>
                      <div v-else>
                        <div v-for="c in caisses" :key="c.id" class="form-check mb-2">
                          <input class="form-check-input" type="checkbox"
                            :value="c.id"
                            v-model="caissesSousBudgetForm.caissesIds"
                            :id="'caisse_sb_' + c.id">
                          <label class="form-check-label" :for="'caisse_sb_' + c.id">
                            {{ c.nom }}
                            <span v-if="c.sousBudgetId === sousBudgetEnEditionCaisses.id" class="badge bg-success ms-2">actuelle</span>
                            <span v-else-if="c.sousBudgetId" class="badge bg-warning text-dark ms-2">
                              actuellement : {{ getSousBudgetNom(c.sousBudgetId) }}
                            </span>
                          </label>
                        </div>
                      </div>
                    </div>
                    <div class="modal-footer">
                      <button type="button" class="btn btn-secondary" @click="fermerModalCaissesSousBudget">Annuler</button>
                      <button type="button" class="btn btn-primary" @click="enregistrerCaissesSousBudget">Enregistrer</button>
                    </div>
                  </div>
                </div>
              </div>
            </teleport>

            <!-- Modal détail mensuel -->
            <teleport to="body">
              <div v-if="showModalMensuel" class="modal fade show d-block" tabindex="-1" style="background-color: rgba(0,0,0,0.5); z-index: 1057;">
                <div class="modal-dialog modal-lg">
                  <div class="modal-content">
                    <div class="modal-header">
                      <h5 class="modal-title">
                        Détail mensuel : {{ modalMensuelCtx.posteNom }} → {{ modalMensuelCtx.sousBudgetNom }}
                      </h5>
                      <button type="button" class="btn-close" @click="fermerModalMensuel"></button>
                    </div>
                    <div class="modal-body">
                      <div class="alert alert-info py-2 mb-3">
                        Budget total du poste : <strong>{{ formatMontant(modalMensuelCtx.totalBudget, 'CDF') }} CDF</strong>
                      </div>
                      <table class="table table-sm table-bordered">
                        <thead class="table-light">
                          <tr>
                            <th style="width: 100px;">Mois</th>
                            <th class="text-end">Budget poste</th>
                            <th class="text-end" style="width: 160px;">Répartition</th>
                          </tr>
                        </thead>
                        <tbody>
                          <tr v-for="(nom, idx) in moisNoms" :key="idx">
                            <td>{{ nom }}</td>
                            <td class="text-end">{{ formatMontant(modalMensuelCtx.budgetPosteMensuel[idx] || 0, 'CDF') }}</td>
                            <td>
                              <input type="number" min="0" step="1000"
                                class="form-control form-control-sm text-end"
                                v-model.number="modalMensuelValues[idx]" />
                            </td>
                          </tr>
                        </tbody>
                        <tfoot>
                          <tr class="table-primary">
                            <th>Total</th>
                            <th class="text-end">{{ formatMontant(modalMensuelCtx.totalBudget, 'CDF') }}</th>
                            <th class="text-end">{{ formatMontant(modalMensuelTotal, 'CDF') }}</th>
                          </tr>
                        </tfoot>
                      </table>
                    </div>
                    <div class="modal-footer">
                      <button type="button" class="btn btn-outline-secondary" @click="reinitialiserMensuel" title="Répartir proportionnellement au budget mensuel">
                        <i class="bi bi-arrow-repeat"></i> Proportionnel
                      </button>
                      <button type="button" class="btn btn-outline-danger" @click="supprimerMensuel" v-if="hasMonthlyOverride(modalMensuelCtx.posteId, modalMensuelCtx.sousBudgetId)" title="Supprimer le détail mensuel (retour au mode annuel)">
                        <i class="bi bi-trash"></i> Supprimer le détail
                      </button>
                      <button type="button" class="btn btn-secondary" @click="fermerModalMensuel">Annuler</button>
                      <button type="button" class="btn btn-primary" @click="sauvegarderMensuel">Enregistrer</button>
                    </div>
                  </div>
                </div>
              </div>
            </teleport>

            <!-- ★ NOUVEAU : Analyse analytique (déplacé depuis Administration) -->
            <div v-show="sousOnglet === 'finance-analyse'">
              <h4>Paramètres analytiques (catégorisation des coûts)</h4>
              <p class="text-muted">
                Associez les postes budgétaires à un projet, une catégorie de coût et un département.
                Ces paramètres alimentent l'<strong>analyse financière du Tableau de bord</strong>.
              </p>

              <div class="row mb-3 align-items-end g-2">
                <div class="col-md-2">
                  <label class="form-label">Année</label>
                  <select class="form-select" v-model.number="anneeAnalyse" @change="chargerParametresAnalytiques">
                    <option v-for="a in anneesAnalyseDispo" :key="a" :value="a">{{ a }}</option>
                  </select>
                </div>
                <div class="col-md-3">
                  <label class="form-label">Projet</label>
                  <select class="form-select" v-model="projetAnalyseId" @change="chargerParametresAnalytiques">
                    <option :value="null">— Sélectionner —</option>
                    <option v-for="p in projets" :key="p.id" :value="p.id">{{ p.nom }}</option>
                  </select>
                </div>
                <div class="col-md-7 text-end">
                  <button class="btn btn-sm btn-outline-secondary" @click="ouvrirEditCategoriesAnalytiques">
                    <i class="bi bi-gear"></i> Configurer les catégories
                  </button>
                </div>
              </div>

              <div class="table-responsive" v-if="projetAnalyseId">
                <table class="table table-sm table-hover">
                  <thead class="table-light">
                    <tr>
                      <th style="width: 30%;">Poste budgétaire</th>
                      <th style="width: 15%;">Type d'analyse</th>
                      <th style="width: 15%;">Catégorie de coût</th>
                      <th style="width: 15%;">Département</th>
                      <th style="width: 10%;">%</th>
                      <th style="width: 10%;">Nature charge</th>
                      <th style="width: 5%;">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr v-for="(p, idx) in parametresEnCours" :key="idx">
                      <td>
                        <select class="form-select form-select-sm" v-model="p.posteId">
                          <option :value="null">— Sélectionner —</option>
                          <option v-for="poste in postesBudgetairesAnalyse" :key="poste.id" :value="poste.id">
                            {{ poste.nom }} ({{ poste.type === 'entree' ? 'Revenu' : 'Dépense' }})
                          </option>
                        </select>
                      </td>
                      <td>
                        <select class="form-select form-select-sm" v-model="p.type_analyse">
                          <option value="vente">Vente</option>
                          <option value="charge">Charge</option>
                        </select>
                      </td>
                      <td>
                        <select class="form-select form-select-sm" v-model="p.categorie_cout">
                          <option :value="null">—</option>
                          <option v-for="c in categoriesAnalytiques" :key="c.code" :value="c.code">{{ c.label }}</option>
                        </select>
                      </td>
                      <td>
                        <input type="text" class="form-control form-control-sm" v-model="p.departement"
                               list="departementsListe" placeholder="ex: Huilerie">
                      </td>
                      <td>
                        <input type="number" class="form-control form-control-sm" v-model.number="p.pourcentage" min="0" max="100" step="1">
                      </td>
                      <td>
                        <select class="form-select form-select-sm" v-model="p.nature_charge">
                          <option :value="null">—</option>
                          <option value="variable">Variable</option>
                          <option value="fixe">Fixe</option>
                        </select>
                      </td>
                      <td>
                        <button class="btn btn-sm btn-outline-danger" @click="parametresEnCours.splice(idx, 1)">
                          <i class="bi bi-trash"></i>
                        </button>
                      </td>
                    </tr>
                  </tbody>
                </table>
                <datalist id="departementsListe">
                  <option v-for="d in departementsDispo" :key="d" :value="d"></option>
                </datalist>
                <button class="btn btn-sm btn-success" @click="ajouterParametre">
                  <i class="bi bi-plus-circle"></i> Ajouter un paramètre
                </button>
                <button class="btn btn-sm btn-primary ms-2" @click="sauvegarderParametresAnalytiques" :disabled="!projetAnalyseId">
                  <i class="bi bi-save"></i> Sauvegarder
                </button>
              </div>
              <div v-else class="alert alert-info">Sélectionnez un projet pour gérer ses paramètres analytiques.</div>

              <!-- Modal édition catégories -->
              <teleport to="body">
                <div v-if="editCategories" class="modal fade show d-block" tabindex="-1" style="background: rgba(0,0,0,0.5);">
                  <div class="modal-dialog">
                    <div class="modal-content">
                      <div class="modal-header">
                        <h5 class="modal-title">Catégories analytiques</h5>
                        <button type="button" class="btn-close" @click="editCategories = false"></button>
                      </div>
                      <div class="modal-body">
                        <table class="table table-sm">
                          <thead><tr><th>Code</th><th>Libellé</th><th>Couleur</th><th></th></tr></thead>
                          <tbody>
                            <tr v-for="(c, idx) in categoriesAnalytiques" :key="idx">
                              <td><input type="text" class="form-control form-control-sm" v-model="c.code" :disabled="true"></td>
                              <td><input type="text" class="form-control form-control-sm" v-model="c.label"></td>
                              <td><input type="color" class="form-control form-control-sm form-control-color" v-model="c.couleur"></td>
                              <td><button class="btn btn-sm btn-outline-danger" :disabled="['achat','production','vente','admin'].includes(c.code)" @click="categoriesAnalytiques.splice(idx, 1)"><i class="bi bi-trash"></i></button></td>
                            </tr>
                          </tbody>
                        </table>
                        <button class="btn btn-sm btn-success" @click="ajouterCategorie"><i class="bi bi-plus-circle"></i> Ajouter</button>
                      </div>
                      <div class="modal-footer">
                        <button class="btn btn-secondary" @click="editCategories = false">Fermer</button>
                        <button class="btn btn-primary" @click="sauvegarderCategories">Enregistrer</button>
                      </div>
                    </div>
                  </div>
                </div>
              </teleport>
            </div>

            <!-- Taux de change -->
            <div v-show="sousOnglet === 'finance-taux'">
              <h4>Taux de change USD → CDF</h4>
              <ul class="nav nav-tabs">
                <li class="nav-item"><a class="nav-link" :class="{ active: sousOngletTaux === 'mois' }" href="#" @click.prevent="sousOngletTaux = 'mois'">📅 Taux du mois</a></li>
                <li class="nav-item"><a class="nav-link" :class="{ active: sousOngletTaux === 'manquants' }" href="#" @click.prevent="sousOngletTaux = 'manquants'">⚠️ Dates sans taux ({{ datesSansTaux.length }})</a></li>
              </ul>
              <!-- Taux du mois -->
              <div v-show="sousOngletTaux === 'mois'" class="mt-3">
                <div class="row mb-3">
                  <div class="col-md-3"><label>Année</label><select class="form-select" v-model="anneeTaux" @change="chargerTaux"><option v-for="a in annees" :key="a" :value="a">{{ a }}</option></select></div>
                  <div class="col-md-3"><label>Mois</label><select class="form-select" v-model="moisTaux" @change="chargerTaux"><option v-for="(nom, idx) in moisNoms" :key="idx" :value="idx+1">{{ nom }}</option></select></div>
                  <div class="col-md-3"><button class="btn btn-success mt-4" @click="sauvegarderTaux">💾 Sauvegarder les taux du mois</button></div>
                </div>
                <div class="row mb-3">
                  <div class="col-md-6">
                    <label>Appliquer un taux sur une période</label>
                    <div class="input-group">
                      <input type="number" class="form-control" v-model.number="periodeDebut" placeholder="Début" min="1" :max="nbJoursMois">
                      <span class="input-group-text">à</span>
                      <input type="number" class="form-control" v-model.number="periodeFin" placeholder="Fin" min="1" :max="nbJoursMois">
                      <input type="number" step="0.01" class="form-control" v-model.number="tauxPeriode" placeholder="Taux">
                      <button class="btn btn-secondary" @click="appliquerTauxPeriode">Appliquer</button>
                    </div>
                  </div>
                </div>
                <div class="table-responsive" style="max-height: 500px; overflow-y: auto;">
                  <table class="table table-bordered table-sm">
                    <thead><tr><th>Jour</th><th>Taux (1 USD = ? CDF)</th></tr></thead>
                    <tbody>
                      <tr v-for="jour in joursMois" :key="jour">
                        <td class="text-center">{{ jour }}</td>
                        <td><input type="number" step="0.01" class="form-control form-control-sm" v-model.number="tauxParJour[`${anneeTaux}-${String(moisTaux).padStart(2,'0')}-${String(jour).padStart(2,'0')}`]" placeholder="ex: 2500"></td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
              <!-- Dates sans taux -->
              <div v-show="sousOngletTaux === 'manquants'" class="mt-3">
                <div class="d-flex justify-content-between mb-3">
                  <h5>Dates de l'année {{ anneeTaux }} sans taux de change</h5>
                  <button class="btn btn-warning" @click="remplirDatesSansTaux">📅 Remplir avec le dernier taux connu</button>
                </div>
                <div v-if="datesSansTaux.length === 0" class="alert alert-success">✅ Toutes les dates de l’année {{ anneeTaux }} jusqu’au {{ dateAujourdhui }} ont un taux de change.</div>
                <div v-else>
                  <div class="table-responsive">
                    <table class="table table-sm">
                      <thead><tr><th>Date</th></tr></thead>
                      <tbody><tr v-for="date in datesSansTaux" :key="date"><td>{{ formatDateJJMMAA(date) }}</td></tr></tbody>
                    </table>
                  </div>
                </div>
              </div>
            </div>
            <!-- Projets -->
            <div v-show="sousOnglet === 'finance-projets'">
              <h4>Gestion des projets</h4>
              <button class="btn btn-success mb-3" @click="ajouterProjet">Nouveau projet</button>
              <table class="table">
                <thead><tr><th>Nom</th><th>Actif</th><th></th></tr></thead>
                <tbody>
                  <tr v-for="p in projets" :key="p.id">
                    <td><input v-model="p.nom" class="form-control"></td>
                    <td><input type="checkbox" v-model="p.actif"></td>
                    <td><button class="btn btn-sm btn-danger" @click="supprimerProjet(p.id)">Suppr</button></td>
                  </tr>
                </tbody>
              </table>
              <button class="btn btn-primary" @click="sauvegarderProjets">Sauvegarder</button>
            </div>

            <!-- Journaux -->
            <div v-show="sousOnglet === 'finance-journaux'">
              <h4>Journaux comptables</h4>
              <button class="btn btn-success mb-3" @click="ajouterJournal">Nouveau journal</button>
              <table class="table table-sm">
                <thead><tr><th>Code</th><th>Libellé</th><th>Type</th><th></th></tr></thead>
                <tbody>
                  <tr v-for="j in journaux" :key="j.id">
                    <td><input v-model="j.code" class="form-control form-control-sm"></td>
                    <td><input v-model="j.libelle" class="form-control form-control-sm"></td>
                    <td>
                      <select v-model="j.type" class="form-select form-select-sm">
                        <option value="banque">Banque</option>
                        <option value="caisse">Caisse</option>
                      </select>
                    </td>
                    <td><button class="btn btn-sm btn-danger" @click="supprimerJournal(j.id)">×</button></td>
                  </tr>
                </tbody>
              </table>
              <button class="btn btn-primary" @click="sauvegarderJournaux">Sauvegarder</button>
            </div>

                              <!-- Charges à répartir -->
            <div v-show="sousOnglet === 'finance-abonnements'">
              <h4>Charges à répartir (abonnements)</h4>
              <button class="btn btn-success mb-3" @click="ajouterChargeAbonnement">Nouvelle charge</button>
              <table class="table">
                <thead><tr><th>Description</th><th>Montant total</th><th>Début</th><th>Fin</th><th>Projet</th><th></th></tr></thead>
                <tbody>
                  <tr v-for="c in chargesAbonnement" :key="c.id">
                    <td><input v-model="c.description" class="form-control"></td>
                    <td><input type="number" step="0.01" v-model="c.montant_total" class="form-control"></td>
                    <td><input type="date" v-model="c.date_debut" class="form-control"></td>
                    <td><input type="date" v-model="c.date_fin" class="form-control"></td>
                    <td>
                      <select v-model="c.projetId" class="form-select">
                        <option v-for="p in projetsActifs" :key="p.id" :value="p.id">{{ p.nom }}</option>
                      </select>
                    </td>
                    <td><button class="btn btn-sm btn-danger" @click="supprimerChargeAbonnement(c.id)">×</button></td>
                  </tr>
                </tbody>
              </table>
              <button class="btn btn-primary" @click="sauvegarderChargesAbonnement">Sauvegarder</button>
            </div>
            <!-- Impôts et charges sociales -->
            <div v-show="sousOnglet === 'finance-charges'">
              <h4>Paramètres des impôts et charges sociales</h4>
              <ul class="nav nav-tabs">
                  <li class="nav-item"><a class="nav-link" :class="{ active: sousOngletCharges === 'taux' }" href="#" @click.prevent="sousOngletCharges = 'taux'">Taux et barème IPR</a></li>
                  <li class="nav-item"><a class="nav-link" :class="{ active: sousOngletCharges === 'indemnites' }" href="#" @click.prevent="sousOngletCharges = 'indemnites'">Indemnités fixes</a></li>
              </ul>
              
              <div class="tab-content p-3">
                  <!-- Onglet Taux et barème -->
                  <div v-show="sousOngletCharges === 'taux'">
                      <h5>Taux de cotisations</h5>
                      <div class="row mb-3">
                          <div class="col-md-3">
                              <label>CNSS salariale (%)</label>
                              <input type="number" step="0.1" class="form-control" v-model.number="chargesParams.taux.cnss_salarial" @input="convertToDecimal('cnss_salarial')">
                          </div>
                          <div class="col-md-3">
                              <label>CNSS patronale (%)</label>
                              <input type="number" step="0.1" class="form-control" v-model.number="chargesParams.taux.cnss_patronal" @input="convertToDecimal('cnss_patronal')">
                          </div>
                          <div class="col-md-3">
                              <label>INPP (%)</label>
                              <input type="number" step="0.1" class="form-control" v-model.number="chargesParams.taux.inpp" @input="convertToDecimal('inpp')">
                          </div>
                          <div class="col-md-3">
                              <label>ONEM (%)</label>
                              <input type="number" step="0.1" class="form-control" v-model.number="chargesParams.taux.onem" @input="convertToDecimal('onem')">
                          </div>
                      </div>
                      
                      <h5>Barème IPR annuel (mensualisé automatiquement)</h5>
                      <table class="table table-sm">
                          <thead>
                              <tr><th>Plafond annuel (CDF)</th><th>Taux (%)</th><th></th></tr>
                          </thead>
                          <tbody>
                              <tr v-for="(tranche, idx) in chargesParams.bareme_ipr_annuel" :key="idx">
                                  <td>
                                      <input type="number" class="form-control" v-model.number="tranche.plafond" :placeholder="idx === chargesParams.bareme_ipr_annuel.length-1 ? 'Infini' : ''" :disabled="idx === chargesParams.bareme_ipr_annuel.length-1">
                                  </td>
                                  <td>
                                      <input type="number" step="0.1" class="form-control" v-model.number="tranche.taux" @input="tranche.taux = tranche.taux / 100">
                                  </td>
                                  <td>
                                      <button class="btn btn-sm btn-danger" @click="supprimerTrancheIPR(idx)" :disabled="chargesParams.bareme_ipr_annuel.length <= 1">×</button>
                                  </td>
                              </tr>
                          </tbody>
                      </table>
                      <button class="btn btn-sm btn-success" @click="ajouterTrancheIPR">Ajouter une tranche</button>
                      
                      <div class="mt-3">
                          <button class="btn btn-primary" @click="sauvegarderParamsCharges">Sauvegarder</button>
                      </div>
                  </div>
                  
                  <!-- Onglet Indemnités fixes -->
                  <div v-show="sousOngletCharges === 'indemnites'">
                      <div class="row">
                          <div class="col-md-4">
                              <label>Indemnité transport (CDF)</label>
                              <input type="number" class="form-control" v-model.number="chargesParams.indemnites_fixes.transport">
                          </div>
                          <div class="col-md-4">
                              <label>Indemnité logement (CDF)</label>
                              <input type="number" class="form-control" v-model.number="chargesParams.indemnites_fixes.logement">
                          </div>
                      </div>
                      <button class="btn btn-primary mt-3" @click="sauvegarderParamsCharges">Sauvegarder</button>
                  </div>
              </div>
          </div>

            <!-- ===== Caisses ===== -->
            <div v-show="sousOnglet === 'caisse-caisses'">
              <h4>Gestion des caisses</h4>
              <button class="btn btn-success mb-3" @click="ouvrirModalCaisse(null)">➕ Nouvelle caisse</button>
              <div class="table-responsive">
                <table class="table table-bordered">
                  <thead>
                    <tr><th>Nom</th><th>Sous-caisses</th><th>Utilisateurs</th><th>Actions</th></tr>
                  </thead>
                  <tbody>
                    <tr v-for="caisse in caisses" :key="caisse.id">
                      <td>{{ caisse.nom }}</td>
                      <td>
                        <span v-for="(sc, idx) in getSousCaissesForCaisse(caisse.id)" :key="sc.id">
                          {{ sc.nom }} ({{ sc.devise }})<span v-if="idx < getSousCaissesForCaisse(caisse.id).length - 1">, </span>
                        </span>
                        <span v-if="getSousCaissesForCaisse(caisse.id).length === 0">—</span>
                      </td>
                      <td>
                        <span v-for="(user, idx) in getUtilisateursForCaisse(caisse.id)" :key="user.id">
                          {{ user.nom }} ({{ user.role }})<span v-if="idx < getUtilisateursForCaisse(caisse.id).length - 1">, </span>
                        </span>
                        <span v-if="getUtilisateursForCaisse(caisse.id).length === 0">—</span>
                      </td>
                      <td>
                        <button class="btn btn-sm btn-warning me-1" @click="ouvrirModalCaisse(caisse)">✏️ Modifier</button>
                        <button class="btn btn-sm btn-danger" @click="supprimerCaisse(caisse.id)">🗑️ Supprimer</button>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            <!-- ===== Banques & Règles ===== -->
            <div v-show="sousOnglet === 'caisse-banques'">
              <h4>Comptes bancaires</h4>
              <button class="btn btn-success mb-3" @click="ajouterCompte">➕ Nouveau compte</button>
              <div class="table-responsive">
                <table class="table table-bordered">
                  <thead>
                    <tr><th>Nom</th><th>Titulaire</th><th>Numéro</th><th>Devise</th><th>Solde initial</th><th>Actions</th></tr>
                  </thead>
                  <tbody>
                    <tr v-for="c in comptesBancaires" :key="c.id">
                      <td><input type="text" class="form-control" v-model="c.nom"></td>
                      <td><input type="text" class="form-control" v-model="c.titulaire"></td>
                      <td><input type="text" class="form-control" v-model="c.numero"></td>
                      <td>
                        <select class="form-select" v-model="c.devise">
                          <option value="USD">USD</option>
                          <option value="CDF">CDF</option>
                        </select>
                      </td>
                      <td><input type="number" step="0.01" class="form-control" v-model.number="c.solde_initial"></td>
                      <td><button class="btn btn-sm btn-danger" @click="supprimerCompteBancaire(c.id)">Suppr</button></td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <button class="btn btn-primary" @click="sauvegarderComptes">Sauvegarder les comptes</button>

              <h4 class="mt-4">Règles d'affectation automatique</h4>
              <p class="text-muted">Associez un mot-clé (présent dans le libellé) à un poste budgétaire pour affecter automatiquement les mouvements importés.</p>
              <button class="btn btn-success mb-3" @click="ajouterRegle">➕ Nouvelle règle</button>
              <div class="table-responsive">
                <table class="table table-bordered">
                  <thead>
                    <tr><th>Compte</th><th>Mot-clé</th><th>Poste</th><th>Actif</th><th>Actions</th></tr>
                  </thead>
                  <tbody>
                    <tr v-for="r in reglesAffectation" :key="r.id">
                      <td>
                        <select class="form-select" v-model="r.compte_id">
                          <option v-for="c in comptesBancaires" :key="c.id" :value="c.id">{{ c.nom }}</option>
                        </select>
                      </td>
                      <td><input type="text" class="form-control" v-model="r.mot_cle"></td>
                      <td>
                        <select class="form-select" v-model="r.poste_id">
                          <option v-for="p in postesBudgetaires" :key="p.id" :value="p.id">{{ p.nom }}</option>
                        </select>
                      </td>
                      <td><input type="checkbox" v-model="r.actif"></td>
                      <td><button class="btn btn-sm btn-danger" @click="supprimerRegle(r.id)">Suppr</button></td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <button class="btn btn-primary" @click="sauvegarderRegles">Sauvegarder les règles</button>
            </div>

            <!-- ===== Modes de paiement ===== -->
            <div v-show="sousOnglet === 'ventes-modes-paiement'">
              <h4>Modes de paiement</h4>
              <button class="btn btn-success mb-3" @click="ajouterModePaiement">Ajouter</button>
              <div v-for="(m, index) in modesPaiement" :key="index" class="input-group mb-2">
                <input type="text" class="form-control" v-model="modesPaiement[index].nom">
                <button class="btn btn-outline-danger" @click="supprimerModePaiement(index)">×</button>
              </div>
              <button class="btn btn-primary" @click="sauvegarderModesPaiement">Sauvegarder</button>
            </div>

          </div>
        </div>
      </div>
    </div>
  </div>
  <!-- Modal Caisse (global) -->
  <teleport to="body">
    <div v-if="caisseModal" class="modal fade show" tabindex="-1" style="display: block; background-color: rgba(0,0,0,0.5);">
      <div class="modal-dialog">
        <div class="modal-content">
          <div class="modal-header">
            <h5 class="modal-title">{{ caisseModal.id ? 'Modifier' : 'Nouvelle' }} caisse</h5>
            <button type="button" class="btn-close" @click="caisseModal = null"></button>
          </div>
          <div class="modal-body">
            <form @submit.prevent="enregistrerCaisse">
              <div class="mb-3">
                <label>Nom de la caisse</label>
                <input type="text" class="form-control" v-model="caisseModal.nom" required>
              </div>
              <div class="mb-3">
                <label>Superviseur de la caisse</label>
                <select class="form-select" v-model="caisseModal.responsableId" required>
                  <option value="">-- Sélectionner un utilisateur --</option>
                  <option v-for="user in utilisateurs" :key="user.id" :value="user.id">{{ user.nom }} ({{ user.login }})</option>
                </select>
                <small class="text-muted">Cet utilisateur pourra clôturer et modifier les semaines clôturées de cette caisse.</small>
              </div>
              <div class="d-flex justify-content-end">
                <button type="button" class="btn btn-secondary me-2" @click="caisseModal = null">Annuler</button>
                <button type="submit" class="btn btn-primary">Enregistrer</button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  </teleport>
         <!-- MODAL CAISSE -->
        <teleport to="body">
          <div v-if="modalCaisseVisible" class="modal fade show" tabindex="-1" style="display: block; background-color: rgba(0,0,0,0.5); z-index: 1055;">
            <div class="modal-dialog modal-lg">
              <div class="modal-content">
                <div class="modal-header">
                  <h5 class="modal-title">{{ caisseEnEdition ? 'Modifier la caisse' : 'Nouvelle caisse' }}</h5>
                  <button type="button" class="btn-close" @click="modalCaisseVisible = false"></button>
                </div>
                <div class="modal-body">
                  <div class="mb-3">
                    <label class="form-label">Nom de la caisse *</label>
                    <input type="text" class="form-control" v-model="caisseForm.nom" required>
                  </div>

                  <h6>Sous-caisses</h6>
                  <div class="table-responsive mb-3">
                    <table class="table table-sm">
                      <thead>
                        <tr>
                          <th>Nom</th>
                          <th>Devise</th>
                          <th>Solde initial</th>
                          <th>Type de paiement</th>
                          <th></th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr v-for="(sc, idx) in caisseForm.sousCaisses" :key="idx">
                          <td><input type="text" class="form-control form-control-sm" v-model="sc.nom" placeholder="Nom"></td>
                          <td>
                            <select class="form-select form-select-sm" v-model="sc.devise">
                              <option value="USD">USD</option>
                              <option value="CDF">CDF</option>
                            </select>
                          </td>
                          <td><input type="number" step="0.01" class="form-control form-control-sm" v-model.number="sc.solde_initial"></td>
                          <td>
                            <select class="form-select form-select-sm" v-model="sc.typePaiement">
                              <option v-for="m in modesPaiement" :key="m.id" :value="m.id">{{ m.nom }}</option>
                            </select>
                          </td>
                          <td><button class="btn btn-sm btn-outline-danger" @click="supprimerSousCaisseForm(idx)">🗑️</button></td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                  <button class="btn btn-sm btn-outline-secondary mb-3" @click="ajouterSousCaisseForm">➕ Ajouter une sous-caisse</button>

                  <h6>Utilisateurs autorisés</h6>
                  <div class="mb-3" style="max-height: 200px; overflow-y: auto;">
                    <div v-for="user in utilisateursEligiblesPourCaisse" :key="user.id" class="form-check">
                      <input class="form-check-input" type="checkbox" :value="user.id" v-model="caisseForm.utilisateurs" :id="'user_'+user.id">
                      <label class="form-check-label" :for="'user_'+user.id">
                        {{ user.nom }} ({{ user.role }})
                      </label>
                    </div>
                  </div>
                </div>
                <div class="modal-footer">
                  <button type="button" class="btn btn-secondary" @click="modalCaisseVisible = false">Annuler</button>
                  <button type="button" class="btn btn-primary" @click="enregistrerCaisse">Enregistrer</button>
                </div>
              </div>
            </div>
          </div>
        </teleport>
</template>

<script>
import { db } from '../db';
import apiService from '../services/api';
import Papa from 'papaparse';

import { recalculerEcrituresDate } from '../utils/taux';
import { convertirMontants } from '../utils/taux';
import SaisieBudget from './SaisieBudget.vue';

export default {
  name: 'Settings',
  components: { SaisieBudget },
  data() {
    return {
      activeGroup: 'admin',
      groupesVisibles: [],
      groupLabels: {
        admin: 'Administration',
        production: 'Production',
        stock: 'Stock',
        ventes: 'Ventes',
        finance: 'Finance',
        travailleurs: 'Travailleurs'
      },
      groupesDisponibles: [
        { id: 'admin', label: 'Administration' },
        { id: 'production', label: 'Production' },
        { id: 'stock', label: 'Stock' },
        { id: 'ventes', label: 'Ventes' },
        { id: 'finance', label: 'Finance' },
        { id: 'travailleurs', label: 'Travailleurs' }
      ],
      toleranceForm: { mode: 'pourcentage', valeur_pourcentage: 0.5, valeur_usd: 1, valeur_cdf: 500 },
      bonusRegles: {},
      vendeurs: [],
      sousOnglet: 'admin-profils',
      anneeAnalyse: new Date().getFullYear(),
      anneesAnalyseDispo: [2024, 2025, 2026, 2027, 2028, 2029, 2030],
      projets: [],
      projetAnalyseId: null,
      parametresEnCours: [],
      postesBudgetairesAnalyse: [],
      categoriesAnalytiques: [],
      departementsDispo: [],
      editCategories: false,
      sousOngletTaux: 'mois',
      modules: ['recolte', 'production', 'stocks', 'clients et Factures', 'ventes', 'caisses', 'budgets', 'analyse_couts', 'reglages', 'travailleurs', 'banque', 'manuel'],
      sites: [],
      parcelles: [],
      secteurs: [],
      tarifs: [],
      typesClients: [],
      paramsConges: { joursVacancesAnnuels: 26, joursOuvrablesMois: 26, plafondAvanceMois: 80 },
      prochainCodeTarif: 'A',
      utilisateurs: [],
      responsablesClients: [],
      caisses: [],
      sousCaisses: [],
      modesPaiement: [],
      caisseUtilisateurs: [],
      modalCaisseVisible: false,
      caisseEnEdition: null,
      caisseForm: {
        id: null,
        nom: '',
        sousCaisses: [],
        utilisateurs: []
      },
      comptesBancaires: [],
      reglesAffectation: [],
      postesBudgetaires: [],
      postesBudgetairesSettings: [],
      anneePostes: new Date().getFullYear(),
      carburantTypes: [],
      carburantUtilisations: [],
      coordonnees: { nom: '', adresse: '', telephone: '', email: '', logo: '', legalInfo: '' },
      modeleFacture: '',
      modeleBL: '',
      derniereSync: null,
      syncEnCours: false,
      modalUtilisateur: false,
      utilisateurEnEdition: null,
      utilisateurForm: { nom: '', login: '', mot_de_passe: '', role: '' },
      
      anneeTaux: new Date().getFullYear(),
      annees: [2024, 2025, 2026, 2027],
      moisTaux: new Date().getMonth() + 1,
      moisNoms: ['Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin', 'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'],
      tauxParJour: {},
      periodeDebut: null,
      periodeFin: null,
      tauxPeriode: null,
      caisseModal: null,
      dateAujourdhui: new Date().toISOString().slice(0,10),
      configNotif: {},
      departements: [],
      postesTravail: [],
      modalRemplacementDepartement: null,
      departementASupprimer: '',
      departementRemplacement: '',
      objectifAnnee: new Date().getFullYear(),
      chargesAbonnement: [],
      triDepensesCol: 'nom',
      triDepensesOrdre: 'asc',
      triRevenusCol: 'nom',
      triRevenusOrdre: 'asc',
      sousOngletCharges: 'taux',   // pour les sous-onglets du nouvel onglet
      chargesParams: {
          taux: { cnss_salarial: 5, cnss_patronal: 13, inpp: 2, onem: 0.5 },
          indemnites_fixes: { transport: 50000, logement: 50000 },
          bareme_ipr_annuel: [
              { plafond: 1944000, taux: 3 },
              { plafond: 21600000, taux: 15 },
              { plafond: 43200000, taux: 30 },
              { plafond: null, taux: 40 }
          ]
      },
      projetsActifs: [],
      bonusAnnee: new Date().getFullYear(),
      bonusMois: new Date().getMonth() + 1,
      bonusData: {},
      travailleursPourUtilisateur: [],
      journaux: [],
      showModalSuppressionPoste: false,
      posteASupprimer: null,
      posteRemplacementId: '',
      showModalAffectations: false,
      objectifsParDomaine: {
          Regimes: Array(12).fill(0),
          TauxFruits: Array(12).fill(0),
          TauxExtraction: Array(12).fill(0),
          TauxGlobal: Array(12).fill(0),      // domaine calculé
          Huile: Array(12).fill(0),           // domaine calculé
          VolumeVentes: Array(12).fill(0),
          PrixMoyenVente: Array(12).fill(0),
          Ventes: Array(12).fill(0),          // domaine calculé (CA)
          Qualite: Array(12).fill(0),
          Acidite: Array(12).fill(0)
      },
      posteAffectation: null,
      affectationsProjetTemp: [],
      reglesIndirectes: [], // pour le Scope 3
      postesSortie: [],
      anneesDisponibles: [2026, 2027, 2028, 2029, 2030],
      // === Sous-budgets (attribution budgétaire) ===
      sousBudgets: [],
      showModalSousBudget: false,
      sousBudgetEnEdition: null,
      sousBudgetForm: { id: null, nom: '', responsable: '', responsableId: '', couleur: '#0d6efd', actif: true, ordre: 0 },
      // === Attribution des caisses à un sous-budget ===
      showModalCaissesSousBudget: false,
      sousBudgetEnEditionCaisses: null,
      caissesSousBudgetForm: { caissesIds: [] },
      anneesAvecPostes: [],
      // Répartition postes × sous-budgets (montants absolus)
      repartitionAnnee: new Date().getFullYear(),
      repartitionPostes: [],
      repartitionData: {},
      repartitionBudgetData: {},
      repartitionBudgetVersion: null,
      // Modale détail mensuel
      showModalMensuel: false,
      modalMensuelCtx: { posteId: null, sousBudgetId: null, posteNom: '', sousBudgetNom: '', budgetPosteMensuel: [], totalBudget: 0 },
      modalMensuelValues: Array(12).fill(0),
      deviseSaisie: 'CDF',
      tauxMensuelsDisponibles: true,
      tauxChangeAnneeData: [],
      // Bonus : devise PAR vendeur (plus de sélecteur global)
      bonusDeviseParVendeur: {},
      auditFiltre: {
        dateDebut: '',
        dateFin: '',
        utilisateurId: '',
        entite: '',
        entiteId: '',
        action: ''
      },
      logDetailVisible: false,
      logDetail: null,
      auditLogs: [],
      objectifsReady: false,
      entitesAuditees: ['caisses', 'sous_caisses', 'caisse_utilisateurs', 'utilisateurs', 'postes_budgetaires', 'budget_versions', 'stocks', 'lots', 'production_lot', 'factures', 'clients', 'taux_change', 'taux_change_mensuel', 'projets', 'affectations_projet', 'plan_comptable', 'journaux', 'reglages'],
      conditionnements: [],
      articlesFourniture: [],
      conditionnementComposants: [],
    };
  },

  watch: {
      activeGroup(val) {
        if (this.$route.query.group !== val) {
          this.$router.replace({ query: { ...this.$route.query, group: val } });
        }
      },
      sousOnglet(val) {
        if (this.$route.query.tab !== val) {
          this.$router.replace({ query: { ...this.$route.query, tab: val } });
        }
      },
      anneeAnalyse() {
          this.chargerDonneesAnalyse().then(() => {
              if (this.projetAnalyseId) this.chargerParametresAnalytiques();
          });
      },
  },

  computed: {
  utilisateursNonAffectes() {
    const idsAffectes = this.caisseUtilisateurs.map(u => u.utilisateurId);
    return this.utilisateurs.filter(u => !idsAffectes.includes(u.id));
  },
  utilisateursEligiblesPourCaisse() {
    return this.utilisateurs.filter(u => {
      const p = u.permissions || {};
      return p.caisses === 'ecriture' || p.caisses === 'ecriture_apres_cloture';
    });
  },
  domainesObjectifsDisponibles() {
      const fixes = [
          { value: 'Regimes', label: 'Régimes (t)', unite: 'tonnes', saisissable: false, calcule: true },
          { value: 'TauxFruits', label: 'Taux de fruits (%)', unite: '%', saisissable: true },
          { value: 'TauxExtraction', label: 'Taux d\'extraction huilerie (%)', unite: '%', saisissable: true },
          { value: 'TauxGlobal', label: 'Taux global (%)', unite: '%', saisissable: false, calcule: true },
          { value: 'Huile', label: 'Production (L)', unite: 'L', saisissable: true },
          { value: 'VolumeVentes', label: 'Volume de ventes (L)', unite: 'L', saisissable: true },
          { value: 'PrixMoyenVente', label: 'Prix moyen vente', unite: 'devise/L', saisissable: true },
          { value: 'Ventes', label: 'Chiffre d\'affaires', unite: 'devise', saisissable: false, calcule: true },        
          { value: 'Acidite', label: 'Acidité', unite: 'note', saisissable: true }
      ];
      const carburants = this.carburantTypes.map(ct => ({
          value: 'Conso' + ct.nom.charAt(0).toUpperCase() + ct.nom.slice(1),
          label: `Conso. ${ct.nom} (L)`,
          unite: 'L',
          saisissable: true
      }));
      return [...fixes, ...carburants];
  },

  
  // Lignes calculées
  lignesCalculees() {
      const map = {};
      // Toujours initialiser les clés indispensables
      map['TauxGlobal'] = Array(12).fill(0);
      map['Regimes'] = Array(12).fill(0);
      map['Ventes'] = Array(12).fill(0);

      // Également les domaines de la liste actuelle (sécurité)
      this.domainesObjectifsDisponibles
          .filter(d => d.calcule)
          .forEach(d => {
              if (!map[d.value]) map[d.value] = Array(12).fill(0);
          });

      const huile = this.objectifsParDomaine['Huile'] || [];              // L saisi
      const tauxFruits = this.objectifsParDomaine['TauxFruits'] || [];    // %
      const tauxExtraction = this.objectifsParDomaine['TauxExtraction'] || []; // %
      const volumeVentes = this.objectifsParDomaine['VolumeVentes'] || [];
      const prixMoyenVente = this.objectifsParDomaine['PrixMoyenVente'] || [];

      // Densité huile (kg/L) — lire depuis réglages si présent, sinon 0.9
      const densite = (this.tauxConversion && this.tauxConversion.huile_l_kg) || 0.9;

      for (let i = 0; i < 12; i++) {
          const tf = tauxFruits[i] || 0;
          const te = tauxExtraction[i] || 0;
          const tauxGlobal = (tf * te) / 100;              // %
          const huileKg = (huile[i] || 0) * densite;        // L → kg
          const regimes = tauxGlobal > 0 ? huileKg / (tauxGlobal / 100) : 0;
          const ventesCalc = (volumeVentes[i] || 0) * (prixMoyenVente[i] || 0);

          map['TauxGlobal'][i] = tauxGlobal;
          map['Regimes'][i] = regimes;                      // kg
          map['Ventes'][i] = ventesCalc;
      }
      return map;
  },
  // Totaux par domaine pour la colonne Total
  totauxParDomaine() {
      const tot = {};
      for (const d of this.domainesObjectifsDisponibles) {
          let valeurs = d.calcule ? this.lignesCalculees[d.value] : this.objectifsParDomaine[d.value];
          if (!valeurs) {
              tot[d.value] = 0;
              continue;
          }
          if (d.unite === '%' || d.unite === 'note') {
              const count = valeurs.filter(v => v > 0).length;
              tot[d.value] = count ? valeurs.reduce((a,b)=>a+b,0) / 12 : 0;
          } else {
              tot[d.value] = valeurs.reduce((a,b)=>a+b,0);
          }
      }
      // Recalculs spécifiques
      tot['TauxGlobal'] = ((tot['TauxFruits'] || 0) * (tot['TauxExtraction'] || 0)) / 100;
      // Regimes total = Huile_kg / (TauxGlobal / 100)
      const densite = (this.tauxConversion && this.tauxConversion.huile_l_kg) || 0.9;
      const huileKgTotal = (tot['Huile'] || 0) * densite;
      tot['Regimes'] = tot['TauxGlobal'] > 0 ? huileKgTotal / (tot['TauxGlobal'] / 100) : 0;
      tot['PrixMoyenVente'] = (tot['VolumeVentes'] || 0) ? (tot['Ventes'] || 0) / tot['VolumeVentes'] : 0;
      return tot;
  },
  utilisateursEligibles() {
    const idsAffectes = this.caisseUtilisateurs.map(u => u.utilisateurId);
    return this.utilisateurs.filter(u => {
      const p = u.permissions || {};
      return (p.caisses === 'ecriture' || p.caisses === 'ecriture_apres_cloture') && !idsAffectes.includes(u.id);
    });
  },
  sommeProjets() {
    return this.affectationsProjetTemp.reduce((s, a) => s + a.pourcentage, 0);
  },
  sommeDepartements(idx) {
    if (!this.affectationsProjetTemp || !this.affectationsProjetTemp.length) return 0;
    const i = parseInt(idx);
    if (isNaN(i) || !this.affectationsProjetTemp[i]) return 0;
    const deps = this.affectationsProjetTemp[i].departements || [];
    return deps.reduce((s, d) => s + (Number(d.pourcentage) || 0), 0);
  },
  joursMois() {
    const nb = new Date(this.anneeTaux, this.moisTaux, 0).getDate();
    return Array.from({ length: nb }, (_, i) => i + 1);
  },
  nbJoursMois() {
    return new Date(this.anneeTaux, this.moisTaux, 0).getDate();
  },
  datesSansTaux() {
    const aujourdhui = new Date(this.dateAujourdhui);
    const annee = this.anneeTaux;
    const dates = [];
    const dateCourante = new Date(annee, 0, 1);
    while (dateCourante <= aujourdhui) {
      const dateStr = dateCourante.toISOString().slice(0,10);
      if (!this.tauxParJour[dateStr]) dates.push(dateStr);
      dateCourante.setDate(dateCourante.getDate() + 1);
    }
    return dates;
  },
  domainesObjectifsAvecDonnees() {
      return this.domainesObjectifsDisponibles.filter(d => d.value in this.objectifsParDomaine);
  },
  domainesObjectifsProduction() {
      const cles = ['Regimes', 'TauxFruits', 'TauxExtraction', 'TauxGlobal', 'Huile', 'Acidite'];
      return this.domainesObjectifsAvecDonnees.filter(d =>
          cles.includes(d.value) || d.value.startsWith('Conso')
      );
  },
  domainesObjectifsVentes() {
      const cles = ['VolumeVentes', 'PrixMoyenVente', 'Ventes'];
      return this.domainesObjectifsAvecDonnees.filter(d => cles.includes(d.value));
  },
  auditLogsFiltres() {
      let logs = this.auditLogs;
      if (this.auditFiltre.entiteId) {
        logs = logs.filter(l => l.entiteId === this.auditFiltre.entiteId);
      }
      return logs;
    },
    postesDepenses() {
        const defaultYear = new Date().getFullYear();
        let liste = this.postesBudgetairesSettings.filter(p =>
            p.type === 'sortie' &&
            (Number(p.annee || defaultYear) === Number(this.anneePostes))
        );
        const col = this.triDepensesCol;
        const ordre = this.triDepensesOrdre;
        return liste.sort((a, b) => {
            let valA = (a[col] || '').toString().toLowerCase();
            let valB = (b[col] || '').toString().toLowerCase();
            if (col === 'actif') { valA = a.actif ? '1' : '0'; valB = b.actif ? '1' : '0'; }
            if (ordre === 'asc') return valA > valB ? 1 : -1;
            return valA < valB ? 1 : -1;
        });
    },
    postesRevenus() {
        const defaultYear = new Date().getFullYear();
        let liste = this.postesBudgetairesSettings.filter(p =>
            p.type === 'entree' &&
            (Number(p.annee || defaultYear) === Number(this.anneePostes))
        );
        const col = this.triRevenusCol;
        const ordre = this.triRevenusOrdre;
        return liste.sort((a, b) => {
            let valA = (a[col] || '').toString().toLowerCase();
            let valB = (b[col] || '').toString().toLowerCase();
            if (col === 'actif') { valA = a.actif ? '1' : '0'; valB = b.actif ? '1' : '0'; }
            if (ordre === 'asc') return valA > valB ? 1 : -1;
            return valA < valB ? 1 : -1;
        });
    },
    sousBudgetsTries() {
      return [...this.sousBudgets].sort((a, b) => {
        const oa = Number(a.ordre) || 0;
        const ob = Number(b.ordre) || 0;
        if (oa !== ob) return oa - ob;
        return (a.nom || '').localeCompare(b.nom || '');
      });
    },
    sousBudgetsActifs() {
      return this.sousBudgetsTries.filter(sb => sb.actif !== false && sb.actif !== 0);
    },
    modalMensuelTotal() {
      return this.modalMensuelValues.reduce((s, v) => s + (Number(v) || 0), 0);
    },

},
async mounted() {
  await this.chargerDonneesAnalyse();
  const { group, tab } = this.$route.query;
  if (group) this.activeGroup = group;
  if (tab) this.sousOnglet = tab;
  await this.chargerDonnees();
  await this.chargerBonusMensuel();
  await this.chargerTaux();
  this.chargerConfigNotif();
  await this.definirGroupesVisibles();
  if (this.groupesVisibles.length > 0 && !this.groupesVisibles.includes(this.activeGroup)) {
    this.activeGroup = this.groupesVisibles[0];
  }
  await this.chargerParamsCharges();
  await this.chargerSousBudgets();

  // Rafraîchissement auto quand Dexie change (sync, résolution de conflit, autres onglets)
  this._onDexieChange = (changes) => {
    if (changes.some(ch => ch.table === 'sous_budgets')) {
      this.chargerSousBudgets();
      if (typeof this.chargerRepartitions === 'function') this.chargerRepartitions();
    }
  };

  // Nettoyer un éventuel abonnement précédent (re-mount / HMR)
  if (this._changesSub && typeof this._changesSub.unsubscribe === 'function') {
    this._changesSub.unsubscribe();    this._changesSub = null;
  }
  if (this._pollHandle) {
    clearInterval(this._pollHandle);
    this._pollHandle = null;
  }

  // Tenter l'abonnement natif Dexie ; en cas d'échec, repli sur un polling
  try {
    this._changesSub = db.on('changes', this._onDexieChange);
  } catch (e) {
    console.warn('[Settings] db.on("changes") indisponible, repli sur polling :', e);
    this._changesSub = null;
    this._pollHandle = setInterval(() => {
      if (typeof this.chargerSousBudgets === 'function') this.chargerSousBudgets();
    }, 3000);
  }

  await this.chargerAnneesAvecPostes();
  if (!this.anneesAvecPostes.includes(Number(this.anneePostes))) {
    this.anneePostes = this.anneesAvecPostes[0] || new Date().getFullYear();
  }
  await this.chargerRepartitions();
},

beforeUnmount() {
  // Désabonnement défensif : ne jamais appeler db.on('changes') ici
  if (this._changesSub) {
    try {
      if (typeof this._changesSub.unsubscribe === 'function') {
        this._changesSub.unsubscribe();
      } else if (typeof this._changesSub === 'function') {
        this._changesSub();
      }
    } catch (_) {
      /* désabonnement non bloquant */
    }
  }
  this._changesSub = null;
  this._onDexieChange = null;
  if (this._pollHandle) {
    clearInterval(this._pollHandle);
    this._pollHandle = null;
  }
},
methods: {

  async chargerParametresAnalytiques() {
      if (!this.projetAnalyseId) { this.parametresEnCours = []; return; }
      this.parametresEnCours = await db.parametres_analytiques
          .where('[projetId+annee]').equals([this.projetAnalyseId, this.anneeAnalyse])
          .toArray();
      this.parametresEnCours = this.parametresEnCours.map(p => ({ ...p }));
  },
  ajouterParametre() {
      this.parametresEnCours.push({
          id: crypto.randomUUID(),
          projetId: this.projetAnalyseId,
          annee: this.anneeAnalyse,
          posteId: null,
          type_analyse: 'charge',
          categorie_cout: 'production',
          departement: '',
          pourcentage: 100,
          nature_charge: null
      });
  },
  async sauvegarderParametresAnalytiques() {
      if (!this.projetAnalyseId) return;
      const existing = await db.parametres_analytiques
          .where('[projetId+annee]').equals([this.projetAnalyseId, this.anneeAnalyse]).toArray();
      for (const e of existing) await db.parametres_analytiques.delete(e.id);
      const valides = this.parametresEnCours.filter(p => p.posteId);
      for (const p of valides) {
          await db.parametres_analytiques.add({
              id: p.id || crypto.randomUUID(),
              projetId: this.projetAnalyseId,
              annee: this.anneeAnalyse,
              posteId: p.posteId,
              type_analyse: p.type_analyse,
              categorie_cout: p.categorie_cout,
              departement: p.departement || null,
              pourcentage: p.pourcentage || 100,
              nature_charge: p.nature_charge || null
          });
      }
      alert('Paramètres analytiques sauvegardés.');
  },
  async ouvrirEditCategoriesAnalytiques() {
      this.categoriesAnalytiques = JSON.parse(JSON.stringify(this.categoriesAnalytiques || []));
      this.editCategories = true;
  },
  ajouterCategorie() {
      this.categoriesAnalytiques.push({ code: 'cat_' + Date.now(), label: 'Nouvelle catégorie', couleur: '#999999' });
  },
  async sauvegarderCategories() {
      const reg = await db.reglages.where('cle').equals('categories_analytiques').first();
      if (reg) await db.reglages.update(reg.id, { valeur: this.categoriesAnalytiques });
      else await db.reglages.add({ id: crypto.randomUUID(), cle: 'categories_analytiques', valeur: this.categoriesAnalytiques });
      this.editCategories = false;
      alert('Catégories enregistrées.');
  },
  async chargerDonneesAnalyse() {
      this.projets = await db.projets.toArray();
      this.postesBudgetairesAnalyse = await db.postes_budgetaires.where('annee').equals(this.anneeAnalyse).toArray();
      const reg = await db.reglages.where('cle').equals('categories_analytiques').first();
      this.categoriesAnalytiques = reg?.valeur || [
          { code: 'achat', label: 'Achats', couleur: '#0d6efd' },
          { code: 'production', label: 'Production', couleur: '#fd7e14' },
          { code: 'vente', label: 'Vente', couleur: '#28a745' },
          { code: 'admin', label: 'Administration', couleur: '#6c757d' }
      ];
      const travailleurs = await db.travailleurs.toArray();
      this.departementsDispo = [...new Set(travailleurs.map(t => t.departement).filter(Boolean))].sort();
  },    
    async chargerDonnees() {
      this.sites = await db.sites.toArray() || [];
      this.tarifs = await db.tarifs.toArray() || [];
      this.utilisateurs = await db.utilisateurs.toArray() || [];
      const allClients = await db.clients.toArray() || [];
      const responsablesIds = new Set(allClients.map(c => c.responsableId).filter(Boolean));
      this.responsablesClients = this.utilisateurs.filter(u => {
        const p = u.permissions || {};
        const level = p.clientsFactures || p.clients || 'aucun';
        return level === 'ecriture' || level === 'ecriture_apres_cloture' || responsablesIds.has(u.id);
      });
      this.caisses = await db.caisses.toArray() || [];
      this.sousCaisses = await db.sous_caisses.toArray() || [];
      this.modesPaiement = await db.modes_paiement.toArray() || [];
      this.caisseUtilisateurs = await db.caisse_utilisateurs.toArray() || [];
      this.typesClients = await db.types_clients.toArray() || [];
      this.postesBudgetaires = await db.postes_budgetaires.toArray() || [];
      this.postesBudgetairesSettings = this.postesBudgetaires
        .filter(p => !p.systeme || p.nom.startsWith('Salaire - '))
        .map(p => ({
            ...p,
            affectation_stock: p.affectation_stock || null
        }));
      this.postesSortie = this.postesBudgetaires.filter(p => p.type === 'sortie' && p.actif && !p.systeme);
      // Charger les règles indirectes
      const reglesData = await db.regles_emissions_indirectes.toArray();
      this.reglesIndirectes = reglesData.map(r => ({
          id: r.id,
          posteId: r.posteId || '',
          methode: r.methode || 'direct',
          facteur_direct: r.facteur_direct || 0,
          carburant_type_id: r.carburant_type_id || null,
          volume_par_usd: r.volume_par_usd || 0,
          pourcentage: r.pourcentage || 100,
          departement: r.departement || '',
          utilisation_id: r.utilisation_id || '',
          actif: r.actif !== undefined ? r.actif : true
      }));
      this.comptesBancaires = await db.comptes_bancaires.toArray() || [];
      const toleranceReg = await db.reglages.where('cle').equals('tolerance_paiement').first();
      if (toleranceReg) this.toleranceForm = toleranceReg.valeur;
      const bonusReg = await db.reglages.where('cle').equals('regles_bonus_vendeurs').first();
      this.bonusRegles = bonusReg?.valeur || {};
      const tousUtilisateurs = await db.utilisateurs.toArray();
      this.vendeurs = [];
      for (const u of tousUtilisateurs) {
          const perms = u.permissions || {};
          const level = perms.clientsFactures || perms.clients || 'aucun';
          if (level === 'ecriture' || level === 'ecriture_apres_cloture') {
              this.vendeurs.push(u);
              if (!this.bonusRegles[u.id]) {
                  this.bonusRegles[u.id] = { actif: true, volume_min: 500, prix_min: 2500, bonus_par_litre: 80 };
              }
          }
      }
      // ✅ Init synchrone de bonusData + devise pour tous les vendeurs
      //    → évite le crash render pendant que chargerBonusMensuel() await db
      if (!this.bonusData) this.bonusData = {};
      if (!this.bonusDeviseParVendeur) this.bonusDeviseParVendeur = {};
      for (const v of this.vendeurs) {
          if (!this.bonusData[v.id]) {
              this.bonusData[v.id] = {
                  volumeObjectif: 0, prixObjectif: 0,
                  volumeMin: 0, prixMin: 0, bonusParLitre: 0
              };
          }
          if (!this.bonusDeviseParVendeur[v.id]) {
              this.bonusDeviseParVendeur[v.id] = 'CDF';
          }
      }
      await this.chargerJournaux();
      await this.chargerProjets();
      this.projetsActifs = this.projets.filter(p => p.actif);
      await this.chargerChargesAbonnement();
      this.reglesAffectation = await db.regles_affectation.toArray() || [];

      const reglagesArray = await db.reglages.toArray();
      const reglages = {};
      reglagesArray.forEach(r => { reglages[r.cle] = r.valeur; });

      // Les rôles/profils ne sont plus utilisés pour les permissions (modèle par utilisateur).

      // --- Chargement des autres réglages ---
      if (reglages.taux_conversion) this.tauxConversion = reglages.taux_conversion;
      if (reglages.facteurs_emission) this.facteursEmission = reglages.facteurs_emission;
      // Chargement des parcelles (nouveau format : tableau d'objets)
      const regParcelles = reglages.parcelles;
      if (regParcelles && Array.isArray(regParcelles) && regParcelles.length > 0) {
        // Vérifier si c'est le nouveau format (objet avec nom, surface_m2, etc.) ou l'ancien (tableau de chaînes)
        if (typeof regParcelles[0] === 'string') {
          // Ancien format : convertir en objet
          this.parcelles = regParcelles.map(nom => ({
            nom: nom,
            surface_m2: 0,
            gps: '',
            annee_plantation: null,
            notes: ''
          }));
        } else {
          this.parcelles = regParcelles;
        }
      } else {
        // Valeur par défaut si aucune donnée
        this.parcelles = [
          { nom: 'Parcelle A', surface_m2: 0, gps: '', annee_plantation: null, notes: '' },
          { nom: 'Parcelle B', surface_m2: 0, gps: '', annee_plantation: null, notes: '' }
        ];
      }
      if (reglages.secteurs) this.secteurs = reglages.secteurs;
      if (reglages.coordonnees) this.coordonnees = reglages.coordonnees;
      if (reglages.modele_facture) this.modeleFacture = reglages.modele_facture;
      else this.modeleFacture = `<html>...</html>`;
      if (reglages.modele_bl) this.modeleBL = reglages.modele_bl;
      else this.modeleBL = `<html>...</html>`;
      this.derniereSync = localStorage.getItem('derniereSync');

      // --- Chargement des paramètres de congés ---
      if (reglages.params_conges) this.paramsConges = reglages.params_conges;
      else this.paramsConges = { joursVacancesAnnuels: 26, joursOuvrablesMois: 26, plafondAvanceMois: 80 };

      const deps = await db.reglages.where('cle').equals('departements').first();
      this.departements = deps ? deps.valeur : [];
      const postesReg = await db.reglages.where('cle').equals('postes_travail').first();
      this.postesTravail = postesReg ? postesReg.valeur : [];
      for (const dep of this.departements) {
        await this.creerPosteSalaire(dep);
      }
      await this.nettoyerPostesSalairesOrphelins();



     // Tarifs
      const rawTarifs = await db.tarifs.toArray();
      this.tarifs = rawTarifs.map(t => ({
          ...t,
          prixParContenant: t.prixParContenant || {}   // si absent, initialise un objet vide
      }));

      // Prochain code tarif
      const codes = this.tarifs.map(t => t.code).filter(c => c && c.length === 1 && c >= 'A' && c <= 'Z');
      if (codes.length > 0) {
          const maxCode = codes.sort().pop();
          this.prochainCodeTarif = String.fromCharCode(maxCode.charCodeAt(0) + 1);
      } else {
          this.prochainCodeTarif = 'A';
      }
      // Carburant
      const ct = await db.carburant_types.toArray();
      this.carburantTypes = ct.map(t => ({ ...t, sites: t.sites || [] }));

      // Initialisation immédiate des domaines carburant
      this.domainesObjectifsDisponibles.forEach(d => {
          if (!(d.value in this.objectifsParDomaine)) {
              this.objectifsParDomaine[d.value] = Array(12).fill(0);
          }
      });

      await this.chargerObjectifs();
      const cu = await db.carburant_utilisations.toArray();
      this.carburantUtilisations = cu.map(u => ({ nom: u.nom, departement: u.departement || '' }));
      

      await this.chargerConditionnements();
      
    },
    async chargerTaux() {
      const tousTaux = await db.taux_change.where('date').startsWith(`${this.anneeTaux}-`).toArray();
      const map = {};
      for (let t of tousTaux) map[t.date] = t.taux;
      this.tauxParJour = map;
    },
    formatVolume(v) {
        return Math.round(v).toLocaleString('fr-FR');
    },
    formatMontant(v, devise) {
        if (v === undefined || v === null) return '0';
        if (devise === 'CDF') {
            return new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 0 }).format(Math.round(v));
        } else {
            return new Intl.NumberFormat('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(v);
        }
    },
    formatCellValue(value, domaine, moisIndex) {
        if (value === undefined || value === null) return '';
        if (!domaine) return String(value);
        if (Array.isArray(value) || typeof value !== 'number') return String(value);

        if (domaine.unite === '%' || domaine.unite === 'note') {
            return value.toFixed(1);
        } else if (domaine.unite === 'devise' || domaine.unite === 'devise/L') {
            const taux = (this.tauxChangeAnneeData[moisIndex]?.taux) || 2500;
            let valeurAff = value; // déjà en CDF
            if (this.deviseSaisie === 'USD') {
                valeurAff = value / taux;
            }
            return this.formatMontant(valeurAff, this.deviseSaisie);
        } else if (domaine.unite === 'tonnes') {
            return this.formatVolume(value / 1000);
        } else {
            return this.formatVolume(value);
        }
    },
    parseCellValue(val, domaine) {
        if (val === '' || val === undefined) return 0;
        let num = parseFloat(val.toString().replace(/'/g, '').replace(/\s/g, '').replace(',', '.'));
        if (isNaN(num)) return 0;
        if (domaine && domaine.unite === 'tonnes') {
            return Math.round(num * 1000);
        }
        return num;
    },
    isNumberKey(evt) {
        const char = String.fromCharCode(evt.which);
        if (!/[0-9.,]/.test(char)) {
            evt.preventDefault();
        }
    },
    definirGroupesVisibles() {
      const current = JSON.parse(localStorage.getItem('currentUser') || '{}');
      const userDb = this.utilisateurs.find(u => u.id === current.id) || current;
      const perms = userDb.permissions || {};
      const permReglages = perms.reglages || 'aucun';

      if (permReglages === 'aucun') {
        this.groupesVisibles = [];
        return;
      }

      const input = userDb.groupes || {};
      let groupIds;
      if (Array.isArray(input)) {
        // Ancien format : tableau = tous en écriture
        groupIds = [...input];
      } else if (typeof input === 'object' && input !== null) {
        // Nouveau format : objet { groupId: 'aucun'|'lecture'|'ecriture' }
        groupIds = Object.entries(input)
          .filter(([, level]) => level === 'lecture' || level === 'ecriture')
          .map(([id]) => id);
      } else {
        groupIds = [];
      }

      if (groupIds.includes('caisse_banque') && !groupIds.includes('finance')) {
        groupIds = groupIds.map(g => g === 'caisse_banque' ? 'finance' : g);
      }
      this.groupesVisibles = [...new Set(groupIds)].filter(g => this.groupLabels[g]);

      if (this.groupesVisibles.length > 0 && !this.groupesVisibles.includes(this.activeGroup)) {
        this.activeGroup = this.groupesVisibles[0];
      }
    },
    formatDateJJMMAA(dateStr) {
      if (!dateStr) return '';
      const [year, month, day] = dateStr.split('-');
      return `${day}/${month}/${year.slice(2)}`;
    },
    getCaissesForUser(userId) {
      const user = this.utilisateurs.find(u => u.id === userId);
      if (!user) return [];
      const input = user.caissesAccessibles || {};
      let ids;
      if (Array.isArray(input)) {
        // Ancien format
        ids = [...input];
      } else if (typeof input === 'object' && input !== null) {
        ids = Object.entries(input)
          .filter(([, level]) => level === 'lecture' || level === 'ecriture')
          .map(([id]) => id);
      } else {
        ids = [];
      }
      return this.caisses.filter(c => ids.includes(c.id));
    },
    getUtilisateurNom(id) { const u = this.utilisateurs.find(u => u.id === id); return u ? u.nom : ''; },
    getUtilisateurRole(id) { const u = this.utilisateurs.find(u => u.id === id); return u ? u.role : ''; },
    getAccesSite(holder, siteId, type) {
      if (!holder.accesSites) holder.accesSites = {};
      if (!holder.accesSites[siteId]) holder.accesSites[siteId] = { lecture: false, ecriture: false };
      return holder.accesSites[siteId][type];
    },
    setAccesSite(holder, siteId, type, val) {
      if (!holder.accesSites) holder.accesSites = {};
      if (!holder.accesSites[siteId]) holder.accesSites[siteId] = { lecture: false, ecriture: false };
      holder.accesSites[siteId][type] = val;
    },
    getSitesTousNiveau() {
      if (this.sites.length === 0) return null;
      const niveaux = this.sites.map(s => this.getNiveauSite(this.utilisateurForm, s.id));
      const first = niveaux[0];
      return niveaux.every(n => n === first) ? first : null;
    },
    setSitesTous(level) {
      this.sites.forEach(site => this.setNiveauSite(this.utilisateurForm, site.id, level));
    },
    setGroupeTous(field, level) {
      const container = this.utilisateurForm[field];
      if (!container) return;
      Object.keys(container).forEach(k => {
        if (k !== '*') container[k] = level;
      });
      container['*'] = level;
    },
    setGroupeIndividuel(field, id, level) {
      const container = this.utilisateurForm[field];
      if (!container) return;
      container[id] = level;
      const keys = Object.keys(container).filter(k => k !== '*');
      if (keys.length === 0) return;
      const first = container[keys[0]];
      if (keys.every(k => container[k] === first)) {
        container['*'] = first;
      } else {
        container['*'] = null;
      }
    },
    getNiveauSite(holder, siteId) {
      const acc = holder.accesSites?.[siteId];
      if (!acc) return 'aucun';
      if (acc.ecriture) return 'ecriture';
      if (acc.lecture) return 'lecture';
      return 'aucun';
    },
    setNiveauSite(holder, siteId, niveau) {
      if (!holder.accesSites) holder.accesSites = {};
      holder.accesSites[siteId] = {
        lecture: niveau === 'lecture' || niveau === 'ecriture',
        ecriture: niveau === 'ecriture'
      };
      // Sync retour : si c'est le site de production, on synchronise le module Production
      if (holder === this.utilisateurForm) {
        const site = this.sites.find(s => s.id === siteId);
        if (site && site.estProduction) {
          holder.permissions.production = niveau;
          this.assurerStocksSuperieurAProduction(holder);
        }
      }
    },
    setModuleNiveau(module, niveau) {
      this.utilisateurForm.permissions[module] = niveau;
      // Sync : Production ⟹ site de production + stocks
      if (module === 'production') {
        const prodSite = this.sites.find(s => s.estProduction);
        if (prodSite) {
          if (!this.utilisateurForm.accesSites) this.utilisateurForm.accesSites = {};
          this.utilisateurForm.accesSites[prodSite.id] = {
            lecture: niveau === 'lecture' || niveau === 'ecriture',
            ecriture: niveau === 'ecriture'
          };
        }
        this.assurerStocksSuperieurAProduction(this.utilisateurForm);
      }
    },
    assurerStocksSuperieurAProduction(holder) {
      const prodLevel = holder.permissions.production || 'aucun';
      const order = { aucun: 0, lecture: 1, ecriture: 2 };
      const stockLevel = holder.permissions.stocks || 'aucun';
      if (order[prodLevel] > order[stockLevel]) {
        holder.permissions.stocks = prodLevel;
      }
    },
    getTravailleurNom(id) {
      if (!id) return '—';
      const t = this.travailleursPourUtilisateur.find(x => x.id === id);
      return t ? `${t.nom} ${t.prenom}` : '—';
    },
    modulesAvecDroit(user) {
      const perms = user.permissions || {};
      return Object.entries(perms)
        .filter(([, level]) => level === 'lecture' || level === 'ecriture')
        .map(([name, level]) => ({ name, level }));
    },
    // Journaux
    async chargerJournaux() {
      this.journaux = await db.journaux.toArray();
    },
    ajouterJournal() {
      this.journaux.push({ id: crypto.randomUUID(), code: '', libelle: '', type: 'caisse' });
    },
    supprimerJournal(id) {
      this.journaux = this.journaux.filter(j => j.id !== id);
    },
    async sauvegarderJournaux() {
      await db.journaux.clear();
      await db.journaux.bulkAdd(this.journaux);
      alert('Journaux sauvegardés');
    },
    // ============ ÉMISSIONS CO2 ============

    ajouterRegleIndirecte() {
        this.reglesIndirectes.push({
            posteId: this.postesSortie.length ? this.postesSortie[0].id : '',
            methode: 'direct',
            facteur_direct: 0,
            carburant_type_id: this.carburantTypes.length ? this.carburantTypes[0].id : null,
            volume_par_usd: 0,
            pourcentage: 100,
            utilisation_id: '',
            actif: true
        });
    },
    supprimerRegleIndirecte(index) {
        this.reglesIndirectes.splice(index, 1);
    },
    async sauvegarderReglesIndirectes() {
        await db.regles_emissions_indirectes.clear();
        for (const regle of this.reglesIndirectes) {
            await db.regles_emissions_indirectes.add({
                id: regle.id || crypto.randomUUID(),
                posteId: regle.posteId,
                methode: regle.methode,
                facteur_direct: regle.facteur_direct,
                carburant_type_id: regle.carburant_type_id,
                volume_par_usd: regle.volume_par_usd,
                pourcentage: regle.pourcentage,
                utilisation_id: regle.utilisation_id,
                actif: regle.actif
            });
        }
        alert('Règles enregistrées');
    },



    // Projets
    async chargerProjets() { this.projets = await db.projets.toArray(); },
    ajouterProjet() { this.projets.push({ id: crypto.randomUUID(), nom: 'Nouveau projet', actif: true }); },
    async supprimerProjet(id) { await db.projets.delete(id); await this.chargerProjets(); },
    async sauvegarderProjets() {
      for (let p of this.projets) {
        if (p.id) await db.projets.update(p.id, p); else await db.projets.add(p);
      }
      alert('Projets sauvegardés');
    },

    
    // Charges à répartir
    async chargerChargesAbonnement() {
      this.chargesAbonnement = await db.charges_abonnement.toArray();
    },
    ajouterChargeAbonnement() {
      this.chargesAbonnement.push({
        id: crypto.randomUUID(),
        description: '',
        montant_total: 0,
        date_debut: new Date().toISOString().slice(0,10),
        date_fin: new Date(new Date().getFullYear(), 11, 31).toISOString().slice(0,10),
        projetId: this.projetsActifs[0]?.id || null,
        ecritureId: null
      });
    },
    async supprimerChargeAbonnement(id) {
      await db.charges_abonnement.delete(id);
      await this.chargerChargesAbonnement();
    },
    async sauvegarderChargesAbonnement() {
      for (let c of this.chargesAbonnement) {
        if (c.id) await db.charges_abonnement.update(c.id, c); else await db.charges_abonnement.add(c);
      }
      alert('Charges à répartir sauvegardées');
    },

    //========== OBJECTIFS ===========
    async chargerObjectifs() {
        this.objectifsReady = false;   // ← début

        const all = await db.objectifs_mensuels
            .where('annee').equals(this.objectifAnnee)
            .and(o => o.vendeur_id === null)
            .toArray();

        this.tauxChangeAnneeData = await db.taux_change_mensuel.where('annee').equals(this.objectifAnnee).toArray();
        this.tauxMensuelsDisponibles = this.tauxChangeAnneeData.length === 12 && this.tauxChangeAnneeData.every(t => t);

        all.forEach(o => {
            if (o.domaine in this.objectifsParDomaine) {
                this.objectifsParDomaine[o.domaine] = o.donnees || Array(12).fill(0);
            }
        });

        this.objectifsReady = true;    // ← fin
    },
        async sauvegarderObjectifs() {
          const all = await db.objectifs_mensuels.where('annee').equals(this.objectifAnnee).and(o => o.vendeur_id === null).toArray();

          for (const domaineObj of this.domainesObjectifsDisponibles) {
              const domaine = domaineObj.value;
              // Prendre les données du domaine (saisissable ou calculé)
              const donnees = domaineObj.calcule
                  ? this.lignesCalculees[domaine]
                  : this.objectifsParDomaine[domaine];
              if (!donnees) continue;

              const existant = all.find(o => o.domaine === domaine);
              const donneesBrutes = JSON.parse(JSON.stringify(donnees));

              if (existant) {
                  await db.objectifs_mensuels.update(existant.id, { donnees: donneesBrutes });
              } else {
                  await db.objectifs_mensuels.add({
                      id: crypto.randomUUID(),
                      annee: this.objectifAnnee,
                      domaine,
                      vendeur_id: null,
                      donnees: donneesBrutes
                  });
              }
          }
          alert('Objectifs sauvegardés');
      },
    updateObjectif(domaine, index, value) {
        if (!this.objectifsParDomaine[domaine]) return;
        const domaineObj = this.domainesObjectifsDisponibles.find(d => d.value === domaine);
        let parsed = this.parseCellValue(value, domaineObj);
        if (domaineObj.unite === 'devise' || domaineObj.unite === 'devise/L') {
            const taux = (this.tauxChangeAnneeData[index]?.taux) || 2500;
            if (this.deviseSaisie === 'USD') {
                parsed *= taux; // conversion en CDF
            }
        }
        this.objectifsParDomaine[domaine][index] = parsed;
    },
    fillAllMonths(domaine) {
        const firstMonthCDF = this.objectifsParDomaine[domaine][0];
        const domaineObj = this.domainesObjectifsDisponibles.find(d => d.value === domaine);
        
        // Déterminer la valeur de référence dans la devise d'affichage pour janvier
        let referenceValue;
        if (this.deviseSaisie === 'USD' && (domaineObj.unite === 'devise' || domaineObj.unite === 'devise/L')) {
            const tauxJanvier = this.tauxChangeAnneeData[0]?.taux || 2500;
            referenceValue = firstMonthCDF / tauxJanvier;
        } else {
            referenceValue = firstMonthCDF;
        }
        
        if (confirm(`Appliquer la valeur de janvier (${this.formatCellValue(firstMonthCDF, domaineObj, 0)}) à toute l'année ?`)) {
            for (let i = 1; i < 12; i++) {
                let newCDF;
                if (this.deviseSaisie === 'USD' && (domaineObj.unite === 'devise' || domaineObj.unite === 'devise/L')) {
                    const tauxMois = this.tauxChangeAnneeData[i]?.taux || 2500;
                    newCDF = referenceValue * tauxMois;
                } else {
                    newCDF = referenceValue;
                }
                this.objectifsParDomaine[domaine][i] = newCDF;
            }
        }
    },

    // Types de carburant
    ajouterCarburantType() {
      this.carburantTypes.push({
        id: null,
        nom: 'Nouveau carburant',
        unite: 'L',
        facteur_co2: 2.68,
        sites: []
      });
    },
    supprimerCarburantType(index) {
      this.carburantTypes.splice(index, 1);
    },
    async sauvegarderCarburantTypes() {
      // Sauvegarde dans carburant_types et carburant_type_sites
      for (let ct of this.carburantTypes) {
        if (!ct.id) {
          ct.id = await apiService.ajouter('carburant_types', {
            nom: ct.nom,
            unite: ct.unite,
            facteur_co2: ct.facteur_co2
          });
        } else {
          await apiService.modifier('carburant_types', ct.id, {
            nom: ct.nom,
            facteur_co2: ct.facteur_co2
          });
        }
        // Gérer les associations aux sites
        await db.carburant_type_sites.where('carburant_type_id').equals(ct.id).delete();
        for (let siteId of ct.sites) {
          await db.carburant_type_sites.add({
            id: crypto.randomUUID(),
            carburant_type_id: ct.id,
            site_id: siteId
          });
        }
      }
      alert('Types de carburant sauvegardés');
    },

    // Utilisations carburant
    ajouterCarburantUtilisation() {
        this.carburantUtilisations.push({ nom: 'Nouvelle utilisation', departement: '' });
    },
    supprimerCarburantUtilisation(index) {
      this.carburantUtilisations.splice(index, 1);
    },
    async sauvegarderCarburantUtilisations() {
      const oldIds = (await db.carburant_utilisations.toArray()).map(u => u.id);
      for (let id of oldIds) {
        await apiService.supprimer('carburant_utilisations', id);
      }
      for (let u of this.carburantUtilisations) {
        const data = JSON.parse(JSON.stringify({
          nom: u.nom,
          departement: u.departement || ''
        }));
        await apiService.ajouter('carburant_utilisations', data);
      }
      alert('Utilisations sauvegardées');
    },
    
    // ========== SITES ==========
    checkProduction(siteModifie) { this.sites.forEach(s => { if (s !== siteModifie) s.estProduction = false; }); },
    ajouterSite() { this.sites.push({ nom: 'Nouveau site', estProduction: false }); },
    async supprimerSite(index) { const s = this.sites[index]; if (s.id) await apiService.supprimer('sites', s.id); this.sites.splice(index, 1); },
    async sauvegarderSites() {
      for (let s of this.sites) {
        if (!s.id) await apiService.ajouter('sites', s);
        else await apiService.modifier('sites', s.id, s);
      }
      this.sites = await db.sites.toArray();
      alert('Sites sauvegardés');
    },

    // ===============Poste de travail==============

    ajouterPosteTravail() {
      this.postesTravail.push({ id: 'poste-' + Date.now(), nom: 'Nouveau poste' });
    },
    supprimerPosteTravail(index) {
      this.postesTravail.splice(index, 1);
    },
    async sauvegarderPostesTravail() {
      const copy = JSON.parse(JSON.stringify(this.postesTravail));
      await db.reglages.where('cle').equals('postes_travail').delete();
      await apiService.ajouter('reglages', { cle: 'postes_travail', valeur: copy });
      alert('Postes de travail sauvegardés');
    },

    // ==================== Congés =======================

    async sauvegarderParamsConges() {
      await db.reglages.where('cle').equals('params_conges').delete();
      await apiService.ajouter('reglages', { cle: 'params_conges', valeur: this.paramsConges });
      alert('Paramètres des congés enregistrés');
    },

    //========== Notifications ============
    getNotifLabel(type) {
      const labels = {
        facture_retard: 'Facture en retard',
        facture_livree_impayee: 'Facture livrée impayée',
        facture_paiement_partiel: 'Paiement partiel',
        nouvelle_facture: 'Nouvelle facture',
        livraison_en_attente: 'Livraison en attente',
        stock_faible: 'Stock faible',
        stock_rupture: 'Rupture de stock',
        transfert_en_attente: 'Transfert en attente',
        ecart_inventaire: 'Écart d\'inventaire',
        ecart_reconditionnement: 'Écart de reconditionnement',
        ecart_transfert: 'Écart de transfert',
        semaine_non_cloturee: 'Semaine non clôturée',
        ecart_caisse: 'Écart de caisse',
        taux_extraction_bas: 'Taux d\'extraction bas',
        production_manquante: 'Production manquante',
        recolte_manquante: 'Récolte manquante',
        taux_change_manquant: 'Taux de change manquant',
        depassement_budget: 'Dépassement budgétaire',
        stock_faible_carburant: 'Stock carburant faible',
        stock_faible_emballage: 'Stock emballage faible',
        transfert_emballage_recu: 'Transfert emballage reçu',
        transfert_emballage_confirme: 'Transfert emballage confirmé',
        rappel_inventaire: 'Rappel inventaire (mensuel)'
      };
      return labels[type] || type;
    },
    getVariablesForType(type) {
        const vars = {
            facture_retard: '{numero}, {client}, {montant}, {devise}, {jours_retard}',
            facture_livree_impayee: '{numero}, {client}',
            facture_paiement_partiel: '{numero}, {montant_paye}, {devise}, {reste_a_payer}',
            nouvelle_facture: '{numero}, {client}, {total}, {devise}',
            livraison_en_attente: '{numero}, {client}, {jours_attente}',
            stock_faible: '{contenant}, {site}, {quantite}, {seuil}',
            stock_rupture: '{contenant}, {site}',
            transfert_en_attente: '{numero}, {jours_attente}',
            ecart_inventaire: '{site}, {lot}, {contenant}, {theorique}, {reel}',
            ecart_reconditionnement: '{date}, {perte}',
            ecart_transfert: '{numero}, {ecart}',
            semaine_non_cloturee: '{date_debut}, {jours}',
            ecart_caisse: '{caisse}, {ecart}, {devise}',
            taux_extraction_bas: '{type}, {taux}, {semaine}',
            production_manquante: '{semaine}',
            recolte_manquante: '{semaine}',
            taux_change_manquant: '{date}',
            depassement_budget: '{poste}, {mois}, {annee}, {prevu}, {realise}, {devise}',
            stock_faible_carburant: '{type}, {site}, {quantite}, {seuil}',
            stock_faible_emballage: '{nom}, {site}, {quantite}, {seuil}',
            transfert_emballage_recu: '{numero}, {source}, {destination}',
            transfert_emballage_confirme: '{numero}',
            rappel_inventaire: '{site}, {type}, {jours}, {intervalle}'
        };
        return vars[type] || '';
    },
    getSeuilLabel(key) {
      const labels = {
        jours_attente: 'Jours d\'attente',
        par_defaut: 'Seuil par défaut',
        seuil_ecart: 'Seuil d\'écart',
        taux_fruit_regime: 'Seuil taux fruit/régime',
        taux_huilerie: 'Seuil taux huilerie',
        taux_global: 'Seuil taux global',
        intervalle_jours: 'Intervalle de rappel (jours)'
      };
      return labels[key] || key;
    },
    async chargerConfigNotif() {
      const reg = await db.reglages.where('cle').equals('notifications_config').first();
      if (reg && reg.valeur) {
        this.configNotif = reg.valeur;
      } else {
        const { default: notificationService } = await import('../services/notificationService');
        this.configNotif = await notificationService.getConfig();
      }
      // Garantir la présence du bloc rappel_inventaire
      if (!this.configNotif.rappel_inventaire) {
        this.configNotif.rappel_inventaire = {
          actif: false,
          destinataires: [],
          modele: "🔔 Rappel : inventaire {type} à effectuer sur le site {site} (dernier il y a {jours} jours, intervalle configuré : {intervalle} jours).",
          seuils: { intervalle_jours: 30 }
        };
      }
    },
    async sauvegarderConfigNotif() {
      await db.reglages.where('cle').equals('notifications_config').delete();
      await apiService.ajouter('reglages', { cle: 'notifications_config', valeur: this.configNotif });
      alert('Configuration sauvegardée');
    },

    // ============== JOURNAL ======================

    async chargerAudit() {
      let logs = await db.journal_audit.orderBy('date').reverse().toArray();
      const debut = this.auditFiltre.dateDebut;
      const fin = this.auditFiltre.dateFin;
      if (debut) logs = logs.filter(l => l.date >= debut);
      if (fin) logs = logs.filter(l => l.date <= fin + 'T23:59:59');
      if (this.auditFiltre.utilisateurId) logs = logs.filter(l => l.utilisateurId === this.auditFiltre.utilisateurId);
      if (this.auditFiltre.entite) logs = logs.filter(l => l.entite === this.auditFiltre.entite);
      if (this.auditFiltre.action) logs = logs.filter(l => l.action === this.auditFiltre.action);
      this.auditLogs = logs;
    },
    formatDateHeure(dateStr) {
      if (!dateStr) return '';
      return new Date(dateStr).toLocaleString('fr-FR');
    },
    formatDateAudit(dateStr) {
      if (!dateStr) return '';
      const d = new Date(dateStr);
      const date = d.toLocaleDateString('fr-FR');
      const heure = d.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
      return `${date} à ${heure}`;
    },
    getActionLabel(action) {
      const map = { 'création': 'Création', 'modification': 'Modification', 'suppression': 'Suppression', 'réinitialisation': 'Réinitialisation' };
      return map[action] || action;
    },
    getActionBadgeClass(action) {
      if (action === 'création') return 'bg-success';
      if (action === 'modification') return 'bg-warning text-dark';
      if (action === 'suppression') return 'bg-danger';
      if (action === 'réinitialisation') return 'bg-dark';
      return 'bg-secondary';
    },
    getCibleLabel(log) {
      const label = log.entityLabel || (log.details ? this.parseAuditDetails(log).entityLabel : null);
      const entite = log.entite || '';
      if (label && label !== 'N/A') return `${entite} : ${label}`;
      if (log.entiteId) return `${entite} (${log.entiteId.slice(0, 8)}…)`;
      return entite || '—';
    },
    parseAuditDetails(log) {
      if (!log.details) return { changes: null, summary: null, entityLabel: null };
      try {
        const d = JSON.parse(log.details);
        return {
          changes: d.changes || null,
          summary: d.summary || null,
          entityLabel: d.entityLabel || log.entityLabel || null
        };
      } catch (e) {
        return { changes: null, summary: log.details, entityLabel: null };
      }
    },
    getResumeLog(log) {
      const parsed = this.parseAuditDetails(log);
      if (parsed.summary) return parsed.summary;
      if (parsed.changes && parsed.changes.length > 0) {
        return `${parsed.changes.length} champ(s) modifié(s)`;
      }
      return '—';
    },
    ouvrirDetailLog(log) {
      const parsed = this.parseAuditDetails(log);
      this.logDetail = {
        ...log,
        changes: parsed.changes,
        summary: parsed.summary
      };
      this.logDetailVisible = true;
    },
    formatValeurAudit(val) {
      if (val === null || val === undefined) return '(vide)';
      if (typeof val === 'object') return JSON.stringify(val);
      return String(val);
    },
    exporterAuditCSV() {
      if (!this.auditLogsFiltres.length) {
        alert('Aucune donnée à exporter');
        return;
      }
      const lignes = this.auditLogsFiltres.map(l => ({
        Date: this.formatDateHeure(l.date),
        Utilisateur: l.utilisateurNom,
        Entité: l.entite,
        Action: l.action,
        Détails: l.details
      }));
      const csv = Papa.unparse(lignes, { delimiter: ';' });
      const blob = new Blob(["\ufeff" + csv], { type: 'text/csv;charset=utf-8;' });
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.download = `journal_audit_${new Date().toISOString().slice(0,10)}.csv`;
      link.click();
    },
    
    // ========== PARCELLES ==========
    ajouterParcelle() {
      this.parcelles.push({
        nom: 'Nouvelle parcelle',
        surface_m2: 0,
        gps: '',
        annee_plantation: null,
        notes: ''
      });
    },
    supprimerParcelle(index) {
      this.parcelles.splice(index, 1);
    },
    async sauvegarderParcelles() {
      // Sauvegarde en tant qu'objet dans reglages (clé 'parcelles')
      await db.reglages.where('cle').equals('parcelles').delete();
      await apiService.ajouter('reglages', {
        cle: 'parcelles',
        valeur: JSON.parse(JSON.stringify(this.parcelles))
      });
      alert('Parcelles sauvegardées');
    },

    // ========== SECTEURS ==========
    ajouterSecteur() { this.secteurs.push('Nouveau secteur'); },
    supprimerSecteur(index) { this.secteurs.splice(index, 1); },
    async sauvegarderSecteurs() {
      await db.reglages.where('cle').equals('secteurs').delete();
      await apiService.ajouter('reglages', { cle: 'secteurs', valeur: this.secteurs });
      alert('Secteurs sauvegardés');
    },

    // ========== TARIFS ==========
    ajouterTarif() {
        const prix = {};
        this.conditionnements.forEach(cond => { prix[cond.id] = 0; });
        this.tarifs.push({
            code: this.prochainCodeTarif,
            devise: 'USD',
            prixParConditionnement: prix,
            note: ''
        });
        this.prochainCodeTarif = String.fromCharCode(this.prochainCodeTarif.charCodeAt(0) + 1);
    },
    async sauvegarderTarifs() {
        for (let t of this.tarifs) {
            if (!t.id) await apiService.ajouter('tarifs', t);
            else await apiService.modifier('tarifs', t.id, t);
        }
        this.tarifs = await db.tarifs.toArray();
        alert('Tarifs sauvegardés');
    },
    supprimerTarif(index) { const t = this.tarifs[index]; if (t.id) apiService.supprimer('tarifs', t.id); this.tarifs.splice(index, 1); },

    // ========== MODES DE PAIEMENT ==========
    ajouterModePaiement() { this.modesPaiement.push({ id: null, nom: 'Nouveau mode', actif: true }); },
    supprimerModePaiement(index) { this.modesPaiement.splice(index, 1); },
    async sauvegarderModesPaiement() {
      await db.modes_paiement.clear();
      for (let m of this.modesPaiement) await apiService.ajouter('modes_paiement', m);
      alert('Modes de paiement sauvegardés');
    },

    async chargerConditionnements() {
        this.conditionnements = await db.conditionnements.toArray();
        this.articlesFourniture = await db.articles_fourniture.toArray();
        this.conditionnementComposants = await db.conditionnement_composants.toArray();
    },
    getComposantsConditionnement(condId) {
        return this.conditionnementComposants.filter(c => c.conditionnement_id === condId);
    },
    ajouterConditionnement() {
        this.conditionnements.push({
            nom: 'Nouveau conditionnement',
            code: '',
            capaciteL: 1,
            retour_possible: false,
            actif: true,
            ordre: 999
        });
    },
    async supprimerConditionnement(idx) {
        const cond = this.conditionnements[idx];
        if (cond.id) {
            // Supprimer les composants associés
            await db.conditionnement_composants.where('conditionnement_id').equals(cond.id).delete();
            await db.conditionnements.delete(cond.id);
        }
        this.conditionnements.splice(idx, 1);
    },
    ajouterComposantConditionnement(condId) {
        this.conditionnementComposants.push({
            conditionnement_id: condId,
            article_fourniture_id: '',
            quantite: 1
        });
    },
    supprimerComposantConditionnement(condId, compIdx) {
        const comps = this.getComposantsConditionnement(condId);
        if (comps[compIdx]) {
            this.conditionnementComposants.splice(this.conditionnementComposants.indexOf(comps[compIdx]), 1);
        }
    },
    async sauvegarderConditionnements() {
      // 1. Vider les tables
      await db.conditionnements.clear();
      await db.conditionnement_composants.clear();

      // 2. Créer une copie non-réactive des conditionnements
      const conditionnementsCopy = this.conditionnements.map(cond => ({
        ...cond,   // spread = copie superficielle, suffisante car pas d’objets imbriqués
      }));

      // 3. Ajouter chaque conditionnement
      for (const cond of conditionnementsCopy) {
        if (!cond.id) cond.id = crypto.randomUUID();
        await db.conditionnements.add(cond);

        // 4. Récupérer les composants associés (copie également)
        const comps = this.conditionnementComposants
          .filter(c => c.conditionnement_id === cond.id)
          .map(comp => ({ ...comp, id: crypto.randomUUID() }));

        for (const comp of comps) {
          await db.conditionnement_composants.add(comp);
        }
      }

      // 5. Recharger les données locales
      await this.chargerConditionnements();
      alert('Conditionnements sauvegardés');
    },
    ajouterArticleFourniture() {
        this.articlesFourniture.push({
            nom: 'Nouvel article',
            type: 'contenant_vide',
            unite: 'pièce',
            seuil_alerte: 10,
            actif: true
        });
    },
    supprimerArticleFourniture(idx) {
        this.articlesFourniture.splice(idx, 1);
    },
    async sauvegarderArticlesFourniture() {
        await db.articles_fourniture.clear();
        for (const art of this.articlesFourniture) {
            if (!art.id) art.id = crypto.randomUUID();
            await db.articles_fourniture.add(art);
        }
        alert('Articles de fourniture sauvegardés');
    },
    
    // ========== TYPES DE CLIENTS ==========
    ajouterTypeClient() { this.typesClients.push({ id: null, nom: '', description: '' }); },
    supprimerTypeClient(index) { const tc = this.typesClients[index]; if (tc.id) apiService.supprimer('types_clients', tc.id); this.typesClients.splice(index, 1); },
    async sauvegarderTypesClients() {
      for (let tc of this.typesClients) {
        if (!tc.id) await apiService.ajouter('types_clients', tc);
        else await apiService.modifier('types_clients', tc.id, tc);
      }
      this.typesClients = await db.types_clients.toArray();
      alert('Types de clients sauvegardés');
    },

    // ========== COORDONNÉES ==========
    handleLogoUpload(event) {
      const file = event.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (e) => { this.coordonnees.logo = e.target.result; };
      reader.readAsDataURL(file);
    },
    async sauvegarderCoordonnees() {
      await db.reglages.where('cle').equals('coordonnees').delete();
      await apiService.ajouter('reglages', { cle: 'coordonnees', valeur: this.coordonnees });
      alert('Coordonnées sauvegardées');
    },

    // ========== MODÈLES ==========
    async sauvegarderModeles() {
      await db.reglages.where('cle').equals('modele_facture').delete();
      await apiService.ajouter('reglages', { cle: 'modele_facture', valeur: this.modeleFacture });
      await db.reglages.where('cle').equals('modele_bl').delete();
      await apiService.ajouter('reglages', { cle: 'modele_bl', valeur: this.modeleBL });
      alert('Modèles sauvegardés');
    },

    // ========== DÉPARTEMENTS ==========

    // Ajoute un nouveau département et crée immédiatement son poste de salaire
    ajouterDepartement() {
      const base = 'Nouveau département';
      let nom = base;
      let compteur = 1;
      while (this.departements.includes(nom)) {
        nom = `${base} (${compteur++})`;
      }
      this.departements.push(nom);
      this.creerPosteSalaire(nom);
    },

    // Crée le poste budgétaire "Salaire - [département]" s'il n'existe pas déjà
    async creerPosteSalaire(nomDepartement) {
      const posteNom = `Salaire - ${nomDepartement}`;
      const existe = await db.postes_budgetaires.where('nom').equals(posteNom).first();
      if (!existe) {
        await apiService.ajouter('postes_budgetaires', {
          nom: posteNom,
          type: 'sortie',
          lieFacture: false,
          estRetraitBancaire: false,
          actif: true,
          systeme: true   // rend le poste non éditable dans l'interface
        });
        console.log(`✅ Poste "${posteNom}" créé.`);
      }
    },

    // Déclenché lors du changement manuel du nom dans l'input
    onDepartementChange(index, event) {
      const ancienNom = this.departements[index];
      const nouveauNom = event.target.value;
      if (ancienNom === nouveauNom) return;
      if (this.departements.includes(nouveauNom)) {
        alert('Ce département existe déjà');
        this.departements[index] = ancienNom;
        return;
      }
      // Appliquer le renommage immédiatement
      this.renommerDepartement(ancienNom, nouveauNom);
    },

    // Renomme un département et met à jour toutes les données liées
    async renommerDepartement(ancienNom, nouveauNom) {
      try {
        // 1. Poste budgétaire
        const poste = await db.postes_budgetaires.where('nom').equals(`Salaire - ${ancienNom}`).first();
        if (poste) {
          await apiService.modifier('postes_budgetaires', poste.id, { nom: `Salaire - ${nouveauNom}` });
        }
        // 2. Mouvements de caisse
        const mouvements = await db.mouvementsCaisse.where('posteBudgetaire').equals(`Salaire - ${ancienNom}`).toArray();
        for (let m of mouvements) {
          await apiService.modifier('mouvementsCaisse', m.id, { posteBudgetaire: `Salaire - ${nouveauNom}` });
        }
        // 3. Travailleurs
        const travailleurs = await db.travailleurs.where('departement').equals(ancienNom).toArray();
        for (let t of travailleurs) {
          await apiService.modifier('travailleurs', t.id, { departement: nouveauNom });
        }
        console.log(`Département "${ancienNom}" renommé en "${nouveauNom}"`);
      } catch (e) {
        console.error('Erreur renommage département:', e);
        alert('Erreur lors du renommage');
      }
    },

    // Prépare la suppression d'un département (ouvre la modale de remplacement)
    supprimerDepartement(index) {
      const dep = this.departements[index];
      this.departementASupprimer = dep;
      // S'il reste d'autres départements, on propose le premier comme remplacement
      if (this.departements.length > 1) {
        this.departementRemplacement = this.departementsSauf(dep)[0];
      } else {
        this.departementRemplacement = '';
      }
      this.modalRemplacementDepartement = dep;
    },

    // Retourne la liste des départements sauf celui passé en paramètre
    departementsSauf(dep) {
      return this.departements.filter(d => d !== dep);
    },

    // Confirme la suppression et effectue le transfert des données
    async confirmerSuppressionDepartement() {
      const depASupprimer = this.departementASupprimer;
      let depRemplacement = this.departementRemplacement;

      // Si aucun remplacement n'est choisi (cas du dernier département), on crée "Divers"
      if (!depRemplacement) {
        depRemplacement = 'Divers';
        if (!this.departements.includes(depRemplacement)) {
          this.departements.push(depRemplacement);
          await this.creerPosteSalaire(depRemplacement);
        }
      }

      try {
        // 1. Récupérer les postes source et cible
        const posteASupprimer = await db.postes_budgetaires.where('nom').equals(`Salaire - ${depASupprimer}`).first();

        if (posteASupprimer) {
          // Réaffecter les mouvements de caisse
          const mouvements = await db.mouvementsCaisse.where('posteBudgetaire').equals(`Salaire - ${depASupprimer}`).toArray();
          for (let m of mouvements) {
            await apiService.modifier('mouvementsCaisse', m.id, { posteBudgetaire: `Salaire - ${depRemplacement}` });
          }
          // Supprimer le poste budgétaire
          await apiService.supprimer('postes_budgetaires', posteASupprimer.id);
        }

        // 2. Réaffecter les travailleurs
        const travailleurs = await db.travailleurs.where('departement').equals(depASupprimer).toArray();
        for (let t of travailleurs) {
          await apiService.modifier('travailleurs', t.id, { departement: depRemplacement });
        }

        // 3. Retirer le département de la liste locale
        const index = this.departements.indexOf(depASupprimer);
        if (index > -1) this.departements.splice(index, 1);

        // 4. Sauvegarder la nouvelle liste dans reglages
        await this.sauvegarderDepartementsSilencieux();

        this.modalRemplacementDepartement = null;
        alert(`Département "${depASupprimer}" supprimé. Les éléments ont été transférés vers "${depRemplacement}".`);
      } catch (e) {
        console.error('Erreur suppression département:', e);
        alert('Erreur lors de la suppression');
      }
    },

    // Sauvegarde complète : crée les postes manquants et enregistre la liste des départements
    async sauvegarderDepartements() {
      // S'assurer que chaque département a son poste de salaire
      for (const dep of this.departements) {
        await this.creerPosteSalaire(dep);
      }
      await this.sauvegarderDepartementsSilencieux();
      alert('Départements sauvegardés avec succès.');
    },

    // Sauvegarde silencieuse de la liste dans reglages (sans message)
    async sauvegarderDepartementsSilencieux() {
      const copy = JSON.parse(JSON.stringify(this.departements));
      await db.reglages.where('cle').equals('departements').delete();
      await apiService.ajouter('reglages', { cle: 'departements', valeur: copy });
    },

    // Supprime les postes "Salaire - X" dont le département X n'existe plus
    async nettoyerPostesSalairesOrphelins() {
      const postesSalaire = await db.postes_budgetaires.where('nom').startsWith('Salaire - ').toArray();
      for (const poste of postesSalaire) {
        const nomDepartement = poste.nom.replace('Salaire - ', '');
        if (!this.departements.includes(nomDepartement)) {
          // Vérifier s'il y a des écritures attachées
          const mouvements = await db.mouvementsCaisse.where('posteBudgetaire').equals(poste.nom).count();
          if (mouvements === 0) {
            await apiService.supprimer('postes_budgetaires', poste.id);
            console.log(`🧹 Poste orphelin "${poste.nom}" supprimé.`);
          } else {
            console.warn(`⚠️ Le poste "${poste.nom}" a des écritures mais son département n'existe plus.`);
          }
        }
      }
    },

    // ========== SYNCHRONISATION ==========
    async synchroniser() {
      this.syncEnCours = true;
      try {
        await apiService.syncFromServer();
        this.derniereSync = new Date().toLocaleString();
        localStorage.setItem('derniereSync', this.derniereSync);
        alert('Synchronisation terminée');
      } catch (error) { alert('Erreur synchronisation'); }
      finally { this.syncEnCours = false; }
    },
    async envoyerVersServeur() {
      if (!confirm("Envoyer TOUTES les données locales vers le serveur ?\n\nCela remplacera les données serveur actuelles.")) return;
      this.syncEnCours = true;
      try {
        await apiService.syncToServer();
        this.derniereSync = new Date().toLocaleString();
        localStorage.setItem('derniereSync', this.derniereSync);
        alert('Données envoyées au serveur avec succès.\n\nReconnectez-vous pour recharger la session.');
      } catch (error) {
        console.error(error);
        alert('Erreur lors de l\'envoi. Vérifiez la console.');
      } finally {
        this.syncEnCours = false;
      }
    },

    // ================ REINITIALISATION ==========
    async demanderMotDePasseAdmin() {
      const pwd = prompt('Mot de passe administrateur requis pour cette opération :');
      if (!pwd) return false;
      const current = JSON.parse(localStorage.getItem('currentUser') || '{}');
      const user = await db.utilisateurs.get(current.id);
      if (!user || user.mot_de_passe !== pwd) {
        alert('Mot de passe incorrect.');
        return false;
      }
      return true;
    },
    async logReinitialisation(module, counts) {
      const current = JSON.parse(localStorage.getItem('currentUser') || '{}');
      const total = Object.values(counts).reduce((a, b) => a + b, 0);
      const detailLignes = Object.entries(counts).filter(([, n]) => n > 0).map(([t, n]) => `${t} : ${n}`).join(', ');
      try {
        await apiService.ajouter('journal_audit', {
          date: new Date().toISOString(),
          utilisateurId: current.id || 'système',
          utilisateurNom: current.nom || 'Système',
          entite: 'system',
          action: 'réinitialisation',
          entityLabel: `Module ${module}`,
          details: JSON.stringify({
            changes: null,
            summary: `Réinitialisation module "${module}" — ${total} ligne(s) supprimée(s)`,
            counts,
            detailLignes
          })
        });
      } catch (e) { console.warn('Log réinit échoué', e); }
    },
    async resetModule(module) {
      if (!await this.demanderMotDePasseAdmin()) return;
      let tables = [];
      const confirmMsg = {
        caisses: 'caisses, mouvements, semaines',
        stocks: 'stocks, transferts, inventaires',
        production: 'production, récolte, lots',
        clients: 'clients, factures, BL',
        finance: 'budgets, plan comptable, journaux',
        travailleurs: 'travailleurs, salaires, primes'
      };
      if (!confirm(`Supprimer TOUTES les données du module ${module} (${confirmMsg[module]}) ?`)) return;

      if (module === 'caisses') {
        tables = ['caisses','sous_caisses','mouvementsCaisse','semaines_caisse','clotures_sous_caisse','caisse_utilisateurs','operationsChange','erreurs_caisse'];
      } else if (module === 'stocks') {
        tables = ['stocks','mouvements','mouvement_lignes','transferts','transfert_lignes','inventaires','inventaire_lignes','reconditionnements'];
      } else if (module === 'production') {
        tables = ['semaines_production','production_consommation','production_lot','lots','semaines_recolte','recolte_journaliere'];
      } else if (module === 'clients') {
        tables = ['clients','types_clients','factures','facture_lignes','bons_livraison','bl_lignes'];
      } else if (module === 'finance') {
        tables = ['postes_budgetaires','budgets','budget_versions','plan_comptable','poste_compte','journaux','taux_change','taux_change_mensuel'];
      } else if (module === 'travailleurs') {
        tables = ['travailleurs','salaires_historique','presence_suspension','avances','remboursements_avances','primes'];
      }
      
      const counts = {};
      for (const t of tables) {
        try {
          counts[t] = await db[t].count();
          await db[t].clear();
        } catch(e) { console.warn(`Table ${t} non trouvée`); counts[t] = 0; }
      }
      await this.logReinitialisation(module, counts);
      alert(`Module ${module} réinitialisé (${Object.values(counts).reduce((a,b)=>a+b,0)} ligne(s)).`);
      await this.chargerDonnees();
    },
    async resetAllData() {
      if (!await this.demanderMotDePasseAdmin()) return;
      if (!confirm('⚠️ SUPPRIMER TOUTES LES DONNÉES (sauf utilisateurs et réglages) ? Cette action est IRRÉVERSIBLE.')) return;
      const allTables = [
        'caisses','sous_caisses','mouvementsCaisse','semaines_caisse','clotures_sous_caisse','caisse_utilisateurs','operationsChange','erreurs_caisse',
        'stocks','mouvements','mouvement_lignes','transferts','transfert_lignes','inventaires','inventaire_lignes','reconditionnements',
        'semaines_production','production_consommation','production_lot','lots','semaines_recolte','recolte_journaliere',
        'clients','types_clients','factures','facture_lignes','bons_livraison','bl_lignes',
        'postes_budgetaires','budgets','budget_versions','plan_comptable','poste_compte','journaux','taux_change','taux_change_mensuel',
        'travailleurs','salaires_historique','presence_suspension','avances','remboursements_avances','primes',
        'objectifs_mensuels','projets','affectations_projet','charges_abonnement','parametres_analytiques',
        'ecritures_manuelles','repartitions_ecritures','imports_bancaires','mouvements_bancaires','regles_affectation'
      ];
      const counts = {};
      for (const t of allTables) {
        try {
          counts[t] = await db[t].count();
          await db[t].clear();
        } catch(e) {
          console.warn(`Table ${t} introuvable :`, e);
          counts[t] = 0;
        }
      }
      await this.logReinitialisation('TOUS', counts);
      alert('Toutes les données ont été supprimées. Rechargez la page.');
      location.reload();
    },

    // ============== VENTE ================

    async sauvegarderTolerance() {
      await db.reglages.where('cle').equals('tolerance_paiement').delete();
      await apiService.ajouter('reglages', { cle: 'tolerance_paiement', valeur: this.toleranceForm });
      alert('Tolérance sauvegardée');
    },
    async sauvegarderBonusRegles() {
        await db.reglages.where('cle').equals('regles_bonus_vendeurs').delete();
        await apiService.ajouter('reglages', { cle: 'regles_bonus_vendeurs', valeur: JSON.parse(JSON.stringify(this.bonusRegles)) });
        alert('Règles de bonus sauvegardées');
    },
    async chargerBonusMensuel() {
      // ✅ Plus de conversion : chaque vendeur a sa propre devise, on lit les valeurs telles quelles
      const nouvelleMap = { ...this.bonusDeviseParVendeur };
      // ✅ Init synchrone pour éviter undefined pendant les awaits
      if (!this.bonusData) this.bonusData = {};
      for (const v of this.vendeurs) {
        if (!this.bonusData[v.id]) {
          this.bonusData[v.id] = {
            volumeObjectif: 0, prixObjectif: 0,
            volumeMin: 0, prixMin: 0, bonusParLitre: 0
          };
        }
      }
      for (const v of this.vendeurs) {
        const objVolumeRec = await db.objectifs_mensuels.where('annee').equals(this.bonusAnnee)
          .filter(o => o.domaine === 'VolumeVentes' && o.vendeur_id === v.id).first();
        const objPrixRec = await db.objectifs_mensuels.where('annee').equals(this.bonusAnnee)
          .filter(o => o.domaine === 'PrixMoyenVente' && o.vendeur_id === v.id).first();
        const volMinRec = await db.objectifs_mensuels.where('annee').equals(this.bonusAnnee)
          .filter(o => o.domaine === 'BonusVolumeMin' && o.vendeur_id === v.id).first();
        const prixMinRec = await db.objectifs_mensuels.where('annee').equals(this.bonusAnnee)
          .filter(o => o.domaine === 'BonusPrixMin' && o.vendeur_id === v.id).first();
        const bonusLRec = await db.objectifs_mensuels.where('annee').equals(this.bonusAnnee)
          .filter(o => o.domaine === 'BonusParLitre' && o.vendeur_id === v.id).first();

        // Devise : lue depuis BonusParLitre (fallback CDF pour les anciens enregistrements)
        const devise = bonusLRec?.devise || prixMinRec?.devise || 'CDF';
        nouvelleMap[v.id] = devise;

        this.bonusData[v.id] = {
          volumeObjectif: objVolumeRec?.donnees?.[this.bonusMois - 1] || 0,
          prixObjectif: objPrixRec?.donnees?.[this.bonusMois - 1] || 0,
          volumeMin: volMinRec?.donnees?.[this.bonusMois - 1] || 0,
          prixMin: prixMinRec?.donnees?.[this.bonusMois - 1] || 0,
          bonusParLitre: bonusLRec?.donnees?.[this.bonusMois - 1] || 0
        };
      }
      this.bonusDeviseParVendeur = nouvelleMap;
    },
    async sauvegarderBonusMensuel() {
      // ✅ Plus de conversion : on stocke les valeurs telles quelles dans la devise du vendeur
      for (const v of this.vendeurs) {
        const data = this.bonusData[v.id];
        const devise = this.bonusDeviseParVendeur[v.id] || 'CDF';
        const domaines = [
          { nom: 'VolumeVentes', valeur: data.volumeObjectif },
          { nom: 'PrixMoyenVente', valeur: data.prixObjectif },
          { nom: 'BonusVolumeMin', valeur: data.volumeMin },
          { nom: 'BonusPrixMin', valeur: data.prixMin },
          { nom: 'BonusParLitre', valeur: data.bonusParLitre }
        ];
        for (const d of domaines) {
          const existant = await db.objectifs_mensuels
            .where({ annee: this.bonusAnnee, domaine: d.nom, vendeur_id: v.id })
            .first();
          let donnees = existant ? [...existant.donnees] : Array(12).fill(0);
          donnees[this.bonusMois - 1] = d.valeur;

          if (existant) {
            await db.objectifs_mensuels.update(existant.id, { donnees, devise });
          } else {
            await db.objectifs_mensuels.add({
              id: crypto.randomUUID(),
              annee: this.bonusAnnee,
              domaine: d.nom,
              vendeur_id: v.id,
              donnees: donnees,
              devise: devise
            });
          }
        }
      }
      alert('Bonus et objectifs mensuels sauvegardés');
    },

    async changerDeviseVendeur(v, nouvelleDevise) {
      const ancienne = this.bonusDeviseParVendeur[v.id] || 'CDF';
      if (ancienne === nouvelleDevise) return;
      // Vérifier s'il y a des objectifs existants (monétaires) pour ce vendeur
      const existants = await db.objectifs_mensuels.where('annee').equals(this.bonusAnnee)
        .filter(o => o.vendeur_id === v.id &&
          ['PrixMoyenVente', 'BonusPrixMin', 'BonusParLitre'].includes(o.domaine))
        .toArray();
      const aDesValeurs = existants.some(o => (o.donnees || []).some(x => x > 0));

      if (aDesValeurs) {
        if (!confirm(`Changer la devise de "${v.nom}" de ${ancienne} à ${nouvelleDevise} ?\n\n⚠️ Les objectifs existants ne seront PAS reconvertis automatiquement.\nVous devrez ajuster les valeurs manuellement dans la nouvelle devise.`)) {
          return;
        }
      }
      this.bonusDeviseParVendeur = { ...this.bonusDeviseParVendeur, [v.id]: nouvelleDevise };
    },

    async appliquerTousMois(v) {
      const data = this.bonusData[v.id];
      if (!data) return;
      const moisCourantLabel = this.moisNoms[this.bonusMois - 1];
      if (!confirm(`Appliquer les valeurs de "${v.nom}" pour ${moisCourantLabel} à tous les 12 mois de ${this.bonusAnnee} ?`)) return;

      const devise = this.bonusDeviseParVendeur[v.id] || 'CDF';
      const domaines = [
        { nom: 'VolumeVentes', valeur: data.volumeObjectif },
        { nom: 'PrixMoyenVente', valeur: data.prixObjectif },
        { nom: 'BonusVolumeMin', valeur: data.volumeMin },
        { nom: 'BonusPrixMin', valeur: data.prixMin },
        { nom: 'BonusParLitre', valeur: data.bonusParLitre }
      ];
      for (const d of domaines) {
        const existant = await db.objectifs_mensuels
          .where({ annee: this.bonusAnnee, domaine: d.nom, vendeur_id: v.id })
          .first();
        const donnees = Array(12).fill(d.valeur);
        if (existant) {
          await db.objectifs_mensuels.update(existant.id, { donnees, devise });
        } else {
          await db.objectifs_mensuels.add({
            id: crypto.randomUUID(),
            annee: this.bonusAnnee,
            domaine: d.nom,
            vendeur_id: v.id,
            donnees: donnees,
            devise: devise
          });
        }
      }
      alert(`Valeurs de ${moisCourantLabel} appliquées à tous les mois pour ${v.nom}.`);
    },
    
    // ========== UTILISATEURS ==========
    ouvrirModalUtilisateur(user) {
      // Helpers de normalisation (ancien tableau -> nouvel objet niveaux)
      const computeTous = (obj, keys) => {
        if (keys.length === 0) { obj['*'] = null; return obj; }
        const first = obj[keys[0]];
        obj['*'] = keys.every(k => obj[k] === first) ? first : null;
        return obj;
      };
      const normaliserGroupes = (input) => {
        const obj = {};
        const keys = this.groupesDisponibles.map(g => g.id);
        const inputHasBypass = input && typeof input === 'object' && !Array.isArray(input)
          && (input['*'] === 'ecriture' || input['*'] === 'lecture');
        keys.forEach(id => {
          if (Array.isArray(input)) obj[id] = input.includes(id) ? 'ecriture' : 'aucun';
          else if (inputHasBypass) obj[id] = (input[id] || input['*']);
          else if (input && typeof input === 'object') obj[id] = input[id] || 'aucun';
          else obj[id] = 'aucun';
        });
        return computeTous(obj, keys);
      };
      const normaliserCaisses = (input) => {
        const obj = {};
        const keys = this.caisses.map(c => c.id);
        const inputHasBypass = input && typeof input === 'object' && !Array.isArray(input)
          && (input['*'] === 'ecriture' || input['*'] === 'lecture');
        keys.forEach(id => {
          if (Array.isArray(input)) obj[id] = input.includes(id) ? 'ecriture' : 'aucun';
          else if (inputHasBypass) obj[id] = (input[id] || input['*']);
          else if (input && typeof input === 'object') obj[id] = input[id] || 'aucun';
          else obj[id] = 'aucun';
        });
        return computeTous(obj, keys);
      };
      const normaliserClientGroups = (input) => {
        const obj = {};
        const keys = this.responsablesClients.map(r => r.id);
        const inputHasBypass = input && typeof input === 'object' && !Array.isArray(input)
          && (input['*'] === 'ecriture' || input['*'] === 'lecture');
        keys.forEach(id => {
          if (Array.isArray(input)) obj[id] = input.includes(id) ? 'ecriture' : 'aucun';
          else if (inputHasBypass) obj[id] = (input[id] || input['*']);
          else if (input && typeof input === 'object') obj[id] = input[id] || 'aucun';
          else obj[id] = 'aucun';
        });
        return computeTous(obj, keys);
      };
      const normaliserTravailleursDepartements = (input) => {
        const obj = {};
        const keys = (this.departements || []).slice();
        const inputHasBypass = input && typeof input === 'object' && !Array.isArray(input)
          && (input['*'] === 'ecriture' || input['*'] === 'lecture');
        keys.forEach(id => {
          if (Array.isArray(input)) obj[id] = input.includes(id) ? 'ecriture' : 'aucun';
          else if (inputHasBypass) obj[id] = (input[id] || input['*']);
          else if (input && typeof input === 'object') obj[id] = input[id] || 'aucun';
          else obj[id] = 'aucun';
        });
        return computeTous(obj, keys);
      };

      if (user) {
        this.utilisateurEnEdition = user;
        const perms = { ...(user.permissions || {}) };
        this.modules.forEach(m => { if (!perms[m]) perms[m] = 'aucun'; });
        this.utilisateurForm = {
          nom: user.nom || '',
          login: user.login || '',
          mot_de_passe: '',
          role: user.role || '',
          travailleur_id: user.travailleur_id || '',
          permissions: perms,
          groupes: normaliserGroupes(user.groupes),
          caissesAccessibles: normaliserCaisses(user.caissesAccessibles),
          clientGroups: normaliserClientGroups(user.clientGroups),
          travailleursDepartements: normaliserTravailleursDepartements(user.travailleursDepartements),
          accesSites: JSON.parse(JSON.stringify(user.accesSites || {}))
        };
      } else {
        this.utilisateurEnEdition = null;
        const permsInit = {};
        this.modules.forEach(m => { permsInit[m] = 'aucun'; });
        this.utilisateurForm = {
          nom: '', login: '', mot_de_passe: '', role: '', travailleur_id: '',
          permissions: permsInit,
          groupes: normaliserGroupes(null),
          caissesAccessibles: normaliserCaisses(null),
          clientGroups: normaliserClientGroups(null),
          travailleursDepartements: normaliserTravailleursDepartements(null),
          accesSites: {}
        };
      }
      // Initialiser accesSites pour tous les sites
      this.sites.forEach(site => {
        if (!this.utilisateurForm.accesSites[site.id]) {
          this.utilisateurForm.accesSites[site.id] = { lecture: false, ecriture: false };
        }
      });

      // Cohérence à l'ouverture : production > aucun ⟹ site production >= production et stocks >= production
      const prodSite = this.sites.find(s => s.estProduction);
      if (prodSite) {
        const prodLevel = this.utilisateurForm.permissions.production || 'aucun';
        if (prodLevel !== 'aucun') {
          const siteLevel = this.getNiveauSite(this.utilisateurForm, prodSite.id);
          const order = { aucun: 0, lecture: 1, ecriture: 2 };
          if (order[siteLevel] < order[prodLevel]) {
            this.utilisateurForm.accesSites[prodSite.id] = {
              lecture: true,
              ecriture: prodLevel === 'ecriture'
            };
          }
          this.assurerStocksSuperieurAProduction(this.utilisateurForm);
        }
      }
      this.modalUtilisateur = true;
    },
    async enregistrerUtilisateur() {
      if (!this.utilisateurForm.nom || !this.utilisateurForm.login) return alert('Nom et login requis');
      if (!this.utilisateurEnEdition && !this.utilisateurForm.mot_de_passe) return alert('Mot de passe requis');
      try {
        const data = {
          nom: this.utilisateurForm.nom,
          login: this.utilisateurForm.login,
          role: this.utilisateurForm.role || 'Utilisateur',
          travailleur_id: this.utilisateurForm.travailleur_id || null,
          permissions: { ...this.utilisateurForm.permissions },
          groupes: JSON.parse(JSON.stringify(this.utilisateurForm.groupes)),
          caissesAccessibles: JSON.parse(JSON.stringify(this.utilisateurForm.caissesAccessibles)),
          clientGroups: JSON.parse(JSON.stringify(this.utilisateurForm.clientGroups)),
          travailleursDepartements: JSON.parse(JSON.stringify(this.utilisateurForm.travailleursDepartements || {})),
          accesSites: JSON.parse(JSON.stringify(this.utilisateurForm.accesSites))
        };
        if (this.utilisateurForm.mot_de_passe) data.mot_de_passe = this.utilisateurForm.mot_de_passe;

        let userId;
        if (this.utilisateurEnEdition) {
          userId = this.utilisateurEnEdition.id;
          await apiService.modifier('utilisateurs', userId, data, { audit: true });
        } else {
          userId = await apiService.ajouter('utilisateurs', data, { audit: true });
        }

        // Synchroniser caisse_utilisateurs avec les caisses où l'utilisateur a accès
        await db.caisse_utilisateurs.where('utilisateurId').equals(userId).delete();
        for (const [cid, niveau] of Object.entries(data.caissesAccessibles)) {
          if (cid === '*') continue;
          if (niveau === 'lecture' || niveau === 'ecriture') {
            await db.caisse_utilisateurs.add({
              id: crypto.randomUUID(),
              caisseId: cid,
              utilisateurId: userId,
              niveau: niveau,
              peutCloturer: false
            });
          }
        }

        // Si c'est l'utilisateur courant, rafraîchir sa session
        const current = JSON.parse(localStorage.getItem('currentUser') || '{}');
        if (current.id === userId) {
          const updated = await db.utilisateurs.get(userId);
          localStorage.setItem('currentUser', JSON.stringify(updated));
        }

        await this.chargerDonnees();
        this.definirGroupesVisibles();
        this.modalUtilisateur = false;
        alert('Utilisateur enregistré');
      } catch (e) {
        console.error(e);
        alert('Erreur lors de l\'enregistrement');
      }
    },
    async supprimerUtilisateur(id) {
      if (!confirm('Supprimer cet utilisateur ?')) return;
      await apiService.supprimer('utilisateurs', id, { audit: true });
      await this.chargerDonnees();
    },

    // ========== CAISSES ==========
    getSousCaissesForCaisse(caisseId) {
    return this.sousCaisses.filter(sc => sc.caisseId === caisseId);
    },
    supprimerSousCaisseForm(index) {
      this.caisseForm.sousCaisses.splice(index, 1);
    },
    getUtilisateursForCaisse(caisseId) {
      const relations = this.caisseUtilisateurs.filter(cu => cu.caisseId === caisseId);
      return relations.map(rel => this.utilisateurs.find(u => u.id === rel.utilisateurId)).filter(u => u);
    },
    ouvrirModalCaisse(caisse) {
      if (caisse) {
        // Édition
        this.caisseEnEdition = caisse;
        const sousCaissesExistantes = this.sousCaisses
          .filter(sc => sc.caisseId === caisse.id)
          .map(sc => ({ ...sc })); // copie
        const utilisateursExistants = this.caisseUtilisateurs
          .filter(cu => cu.caisseId === caisse.id)
          .map(cu => cu.utilisateurId);
        this.caisseForm = {
          id: caisse.id,
          nom: caisse.nom,
          sousCaisses: sousCaissesExistantes,
          utilisateurs: utilisateursExistants
        };
      } else {
        // Création
        this.caisseEnEdition = null;
        this.caisseForm = {
          id: null,
          nom: '',
          sousCaisses: [],
          utilisateurs: []
        };
      }
      this.modalCaisseVisible = true;
    },
    ajouterSousCaisseForm() {
      this.caisseForm.sousCaisses.push({
        id: null,
        caisseId: this.caisseForm.id,
        nom: '',
        devise: 'USD',
        solde_initial: 0,
        typePaiement: this.modesPaiement.length ? this.modesPaiement[0].id : '',
        actif: true
      });
    },
    async supprimerSousCaisse(id) {
      const confirmation = confirm(
        "Supprimer cette sous-caisse ?\n" +
        "OK = supprimer définitivement ses écritures.\n" +
        "Annuler = dissocier les écritures."
      );
      const supprimerEcritures = confirmation;
      try {
        const mouvements = await db.mouvementsCaisse.where('sousCaisseId').equals(id).toArray();
        if (supprimerEcritures) {
          for (let m of mouvements) {
            await apiService.supprimer('mouvementsCaisse', m.id);
          }
        } else {
          for (let m of mouvements) {
            await apiService.modifier('mouvementsCaisse', m.id, { caisseId: null, sousCaisseId: null });
          }
        }
        await apiService.supprimer('sous_caisses', id);
        alert('Sous-caisse supprimée');
      } catch (error) {
        console.error(error);
        alert('Erreur');
      }
    },
    async enregistrerCaisse() {
      if (!this.caisseForm.nom) {
        alert('Veuillez saisir un nom pour la caisse');
        return;
      }

      try {
        let caisseId = this.caisseForm.id;

        // --- Création ou mise à jour de la caisse principale ---
        if (!caisseId) {
          // Nouvelle caisse
          caisseId = await apiService.ajouter('caisses', { nom: this.caisseForm.nom, active: true }, { audit: true });
        } else {
          // Mise à jour du nom de la caisse
          await apiService.modifier('caisses', caisseId, { nom: this.caisseForm.nom }, { audit: true });

          // --- Suppression des anciennes sous-caisses ---
          const anciennesSousCaisses = await db.sous_caisses.where('caisseId').equals(caisseId).toArray();
          for (let sc of anciennesSousCaisses) {
            try {
              await apiService.supprimer('sous_caisses', sc.id, { audit: true });
            } catch (error) {
              // Ignorer l'erreur 404 (l'élément n'existe pas sur le serveur)
              if (error.response?.status !== 404) {
                console.error('Erreur suppression sous-caisse:', error);
              }
            }
          }

          // --- Suppression des anciennes associations utilisateurs ---
          await db.caisse_utilisateurs.where('caisseId').equals(caisseId).delete();
        }

        // --- Enregistrement des nouvelles sous-caisses ---
        const currentYear = new Date().getFullYear();
        for (let sc of this.caisseForm.sousCaisses) {
          const soldesInitiaux = { ...(sc.soldes_initiaux || {}) };
          soldesInitiaux[currentYear] = sc.solde_initial || 0;
          await apiService.ajouter('sous_caisses', {
            caisseId: caisseId,
            nom: sc.nom,
            devise: sc.devise,
            solde_initial: sc.solde_initial || 0,
            soldes_initiaux: soldesInitiaux,
            typePaiement: sc.typePaiement,
            actif: true
          }, { audit: true });
        }

        // --- Enregistrement des associations utilisateurs ---
        for (let userId of this.caisseForm.utilisateurs) {
          await db.caisse_utilisateurs.add({
            id: crypto.randomUUID(),
            caisseId: caisseId,
            utilisateurId: userId,
            peutCloturer: false // valeur par défaut
          });
        }

        await this.creerPremiereSemainePourCaisse(caisseId);

        // --- Rechargement des données et fermeture de la modale ---
        await this.chargerDonnees();
        this.modalCaisseVisible = false;
        alert('Caisse enregistrée avec succès');

      } catch (error) {
        console.error('Erreur lors de l\'enregistrement de la caisse:', error);
        alert('Une erreur est survenue lors de l\'enregistrement.');
      }
    },

    async creerPremiereSemainePourCaisse(caisseId) {
      const aujourdhui = new Date();
      const jour = aujourdhui.getDay();
      const diffLundi = (jour === 0 ? 6 : jour - 1);
      const lundi = new Date(aujourdhui);
      lundi.setDate(aujourdhui.getDate() - diffLundi);
      const dateDebut = lundi.toISOString().slice(0, 10);
      const dateFin = new Date(lundi);
      dateFin.setDate(lundi.getDate() + 6);
      const dateFinStr = dateFin.toISOString().slice(0, 10);

      const newSemaine = {
        id: crypto.randomUUID(),
        caisseId: caisseId,
        dateDebut,
        dateFin: dateFinStr,
        soldeOuvertureUSD: 0,
        soldeOuvertureCDF: 0,
        soldeClotureUSD: 0,
        soldeClotureCDF: 0,
        estCloturee: false,
        dateCloture: null,
        commentaireCloture: ''
      };
      await db.semaines_caisse.add(newSemaine);

      // Enregistrer les soldes initiaux des sous‑caisses comme mouvements de solde initial
      const sousCaisses = await db.sous_caisses.where('caisseId').equals(caisseId).toArray();
      
      // S'assurer que le poste budgétaire 'Solde initial' existe
      let posteSoldeInitial = await db.postes_budgetaires.where('nom').equals('Solde initial').first();
      if (!posteSoldeInitial) {
        posteSoldeInitial = {
          id: crypto.randomUUID(),
          nom: 'Solde initial',
          type: 'entree',
          lieFacture: false,
          estRetraitBancaire: false,
          actif: true,
          systeme: true,
          annee: new Date().getFullYear()
        };
        await db.postes_budgetaires.add(posteSoldeInitial);
      }

      for (const sc of sousCaisses) {
        if (!sc.solde_initial || sc.solde_initial === 0) continue;

        const { montant_cdf, montant_usd } = await convertirMontants(
          sc.solde_initial,
          sc.devise,
          dateDebut
        );

        const mouvementData = {
          id: crypto.randomUUID(),
          caisseId: caisseId,
          sousCaisseId: sc.id,
          semaineId: newSemaine.id,
          date: dateDebut,
          type: 'entree',
          montant: sc.solde_initial,
          devise: sc.devise,
          montant_cdf,
          montant_usd,
          posteBudgetaire: 'Solde initial',
          designation: 'Solde initial',
          justificatif: 'Création de la caisse',
          status: 'validé',
          aJustifier: false,
          estCorrection: false,
          typeCorrection: null,
          remplaceParCorrection: false,
          annule: false,
          parentId: null,
          correctionParentId: null,
          factureId: null,
          commentaire: null,
          montant_converti_facture: null,
          dateCreation: new Date().toISOString()
        };
        await db.mouvementsCaisse.add(mouvementData);
      }
    },
    async supprimerCaisse(id) {
      const confirmation = confirm(
        "Supprimer cette caisse ?\n" +
        "Cliquez sur OK pour supprimer définitivement toutes les écritures associées.\n" +
        "Cliquez sur Annuler pour conserver les écritures (elles seront dissociées de la caisse)."
      );
      const supprimerEcritures = confirmation; // true si OK
      
      try {
        const sous = await db.sous_caisses.where('caisseId').equals(id).toArray();
        for (let sc of sous) {
          const mouvements = await db.mouvementsCaisse.where('sousCaisseId').equals(sc.id).toArray();
          if (supprimerEcritures) {
            for (let m of mouvements) {
              await apiService.supprimer('mouvementsCaisse', m.id);
            }
          } else {
            for (let m of mouvements) {
              await apiService.modifier('mouvementsCaisse', m.id, { caisseId: null, sousCaisseId: null });
            }
          }
          await apiService.supprimer('sous_caisses', sc.id);
        }
        await db.caisse_utilisateurs.where('caisseId').equals(id).delete();
        await apiService.supprimer('caisses', id);
        await this.chargerDonnees();
        alert('Caisse supprimée');
      } catch (error) {
        console.error(error);
        alert('Erreur lors de la suppression');
      }
    },
    
    ajouterCaisse() {
      this.caisseModal = {
        id: null,
        nom: '',
        active: true,
        responsableId: this.utilisateurs.length ? this.utilisateurs[0].id : ''
      };
    },

    // ========== BANQUES ==========
    ajouterCompte() {
      const nouveauCompte = {
        id: crypto.randomUUID(),
        nom: 'Nouveau compte',
        titulaire: '',
        numero: '',
        devise: 'CDF',
        solde_initial: 0
      };
      db.comptes_bancaires.add(nouveauCompte).then(() => this.chargerComptes());
    },

    async supprimerCompteBancaire(id) {
      if (!confirm('Supprimer ce compte bancaire ? Tous les imports et mouvements associés seront également supprimés.')) return;
      const mouvements = await db.mouvements_bancaires.where('compte_id').equals(id).toArray();
      for (let m of mouvements) await db.mouvements_bancaires.delete(m.id);
      const imports = await db.imports_bancaires.where('compte_id').equals(id).toArray();
      for (let i of imports) await db.imports_bancaires.delete(i.id);
      const regles = await db.regles_affectation.where('compte_id').equals(id).toArray();
      for (let r of regles) await db.regles_affectation.delete(r.id);
      await db.comptes_bancaires.delete(id);
      await this.chargerComptes();
      await this.chargerRegles();
    },

    async sauvegarderComptes() {
      for (let compte of this.comptesBancaires) {
        await db.comptes_bancaires.update(compte.id, compte);
      }
      alert('Comptes bancaires sauvegardés');
    },

    ajouterRegle() {
      const nouvelleRegle = {
        id: crypto.randomUUID(),
        compte_id: this.comptesBancaires.length ? this.comptesBancaires[0].id : '',
        mot_cle: '',
        poste_id: '',
        actif: true
      };
      db.regles_affectation.add(nouvelleRegle).then(() => this.chargerRegles());
    },

    async supprimerRegle(id) {
      if (!confirm('Supprimer cette règle d\'affectation ?')) return;
      await db.regles_affectation.delete(id);
      await this.chargerRegles();
    },

    async sauvegarderRegles() {
      for (let regle of this.reglesAffectation) {
        await db.regles_affectation.update(regle.id, regle);
      }
      alert('Règles d\'affectation sauvegardées');
    },

    // Méthodes utilitaires pour Banques (à ajouter si absentes)
    async chargerComptes() {
      this.comptesBancaires = await db.comptes_bancaires.toArray();
    },

    async chargerRegles() {
      this.reglesAffectation = await db.regles_affectation.toArray();
    },

    // ========== POSTES BUDGÉTAIRES ==========
    async ouvrirModalAffectations(poste) {
        this.posteAffectation = poste;
        this.affectationsProjetTemp = [];
        const affs = await db.affectations_analytiques.where({ posteId: poste.id }).toArray();
        const affsGlobales = affs.filter(a => !a.departement);
        const affsDepartements = affs.filter(a => a.departement);
        const projetsIds = [...new Set(affs.map(a => a.projetId))];
        for (const projetId of projetsIds) {
            const affGlob = affsGlobales.find(a => a.projetId === projetId);
            const pourcentage = affGlob ? affGlob.pourcentage : 0;
            const departements = affsDepartements
                .filter(a => a.projetId === projetId)
                .map(a => ({ departement: a.departement, pourcentage: a.pourcentage }));
            this.affectationsProjetTemp.push({
                projetId,
                pourcentage,
                showDetails: departements.length > 0,
                departements
            });
        }
        this.showModalAffectations = true;
    },
    postesRemplacement(poste) {
        if (!poste) return [];
        return this.postesBudgetaires.filter(p => 
            p.id !== poste.id &&
            p.type === poste.type &&
            p.actif &&
            (p.systeme === false || p.nom.startsWith('Salaire - '))
        );
    },
    async confirmerSuppressionPoste(poste) {
        // Vérifier si le poste est utilisé
        const nbCaisse = await db.mouvementsCaisse.where('posteBudgetaire').equals(poste.nom).count();
        const nbManuelles = await db.ecritures_manuelles.where('posteBudgetaire').equals(poste.nom).count();
        const nbTotal = nbCaisse + nbManuelles;

        if (nbTotal > 0) {
            this.posteASupprimer = poste;
            this.posteRemplacementId = '';
            this.showModalSuppressionPoste = true;
        } else {
            if (confirm(`Supprimer définitivement le poste « ${poste.nom} » ?`)) {
                await this.supprimerPosteBudget(poste);
            }
        }
    },
    async supprimerPosteAvecTransfert() {
        if (!this.posteRemplacementId) {
            alert('Veuillez choisir un poste de remplacement.');
            return;
        }
        const ancienPoste = this.posteASupprimer;
        const ancienNom = ancienPoste.nom;
        const nouveauPoste = this.postesBudgetaires.find(p => p.id === this.posteRemplacementId);
        const nouveauNom = nouveauPoste.nom;
        const nouveauId = nouveauPoste.id;

        // 1. Mettre à jour mouvements de caisse (utilisent le nom du poste)
        const mvtsCaisse = await db.mouvementsCaisse.where('posteBudgetaire').equals(ancienNom).toArray();
        for (const mvt of mvtsCaisse) {
            await db.mouvementsCaisse.update(mvt.id, { posteBudgetaire: nouveauNom });
        }

        // 2. Mettre à jour écritures manuelles (utilisent le nom du poste)
        const mvtsManuels = await db.ecritures_manuelles.where('posteBudgetaire').equals(ancienNom).toArray();
        for (const mvt of mvtsManuels) {
            await db.ecritures_manuelles.update(mvt.id, { posteBudgetaire: nouveauNom });
        }

        // 3. Mettre à jour mouvements bancaires (utilisent poste_id)
        const mvtsBanque = await db.mouvements_bancaires.where('poste_id').equals(ancienPoste.id).toArray();
        for (const mvt of mvtsBanque) {
            await db.mouvements_bancaires.update(mvt.id, { poste_id: nouveauId });
        }

        // 4. Mettre à jour les budgets prévisionnels si existants
        const versions = await db.budget_versions.toArray();
        for (const version of versions) {
            if (version.donnees && version.donnees[ancienPoste.id] !== undefined) {
                version.donnees[nouveauId] = version.donnees[ancienPoste.id];
                delete version.donnees[ancienPoste.id];
                await db.budget_versions.update(version.id, { donnees: version.donnees });
            }
        }

        // 5. Mettre à jour les affectations analytiques
        await db.affectations_analytiques.where('posteId').equals(ancienPoste.id).modify({ posteId: nouveauId });

        // 6. Supprimer le poste
        await db.postes_budgetaires.delete(ancienPoste.id);
        this.postesBudgetairesSettings = this.postesBudgetairesSettings.filter(p => p.id !== ancienPoste.id);

        this.showModalSuppressionPoste = false;
        alert(`Poste « ${ancienNom} » supprimé. Toutes les écritures ont été transférées vers « ${nouveauNom} ».`);
    },
    async supprimerPosteBudget(poste) {
        // Suppression directe (sans écritures)
        await db.postes_budgetaires.delete(poste.id);
        this.postesBudgetairesSettings = this.postesBudgetairesSettings.filter(p => p.id !== poste.id);
        alert(`Poste « ${poste.nom} » supprimé.`);
    },
    ajouterAffectationProjet() {
        this.affectationsProjetTemp.push({ projetId: '', pourcentage: 0, showDetails: false, departements: [] });
    },
    supprimerAffectationProjet(index) {
        this.affectationsProjetTemp.splice(index, 1);
    },
    triPostes(col) {
        if (this.triDepensesCol === col) {
            this.triDepensesOrdre = this.triDepensesOrdre === 'asc' ? 'desc' : 'asc';
        } else {
            this.triDepensesCol = col;
            this.triDepensesOrdre = 'asc';
        }
        if (this.triRevenusCol === col) {
            this.triRevenusOrdre = this.triRevenusOrdre === 'asc' ? 'desc' : 'asc';
        } else {
            this.triRevenusCol = col;
            this.triRevenusOrdre = 'asc';
        }
    },
    toggleDetailsProjet(index) {
        this.affectationsProjetTemp[index].showDetails = !this.affectationsProjetTemp[index].showDetails;
    },
    ajouterDepartementProjet(idx) {
        this.affectationsProjetTemp[idx].departements.push({ departement: '', pourcentage: 0 });
    },
    supprimerDepartementProjet(idx, dIdx) {
        this.affectationsProjetTemp[idx].departements.splice(dIdx, 1);
    },
    verifierSommeProjets() {
        const somme = this.sommeProjets;
        if (somme !== 100) alert('La somme des pourcentages projets doit être 100%');
    },

    verifierSommeDepartements(idx) {
      const somme = this.sommeDepartements(idx);
      if (somme !== 100) alert('La somme des pourcentages départements pour ce projet doit être 100%');
    },
    async enregistrerAffectations() {
        if (this.sommeProjets !== 100) {
            alert('La somme des pourcentages des projets doit être exactement 100%.');
            return;
        }
        for (let i = 0; i < this.affectationsProjetTemp.length; i++) {
            const aff = this.affectationsProjetTemp[i];
            if (aff.departements.length > 0 && this.sommeDepartements(i) !== 100) {
                alert(`Pour le projet sélectionné, la somme des départements doit être 100%.`);
                return;
            }
        }
        // Supprimer les anciennes affectations pour ce poste
        await db.affectations_analytiques.where('posteId').equals(this.posteAffectation.id).delete();
        // Insérer les nouvelles
        for (const aff of this.affectationsProjetTemp) {
            // Ligne projet (sans département)
            await db.affectations_analytiques.add({
                id: crypto.randomUUID(),
                posteId: this.posteAffectation.id,
                projetId: aff.projetId,
                departement: null,
                pourcentage: aff.pourcentage
            });
            // Lignes départements
            for (const dep of aff.departements) {
                await db.affectations_analytiques.add({
                    id: crypto.randomUUID(),
                    posteId: this.posteAffectation.id,
                    projetId: aff.projetId,
                    departement: dep.departement,
                    pourcentage: dep.pourcentage
                });
            }
        }
        alert('Affectations enregistrées.');
        this.showModalAffectations = false;
    },
    
    async chargerPostesBudget() {
      this.postesBudgetairesSettings = await db.postes_budgetaires.toArray();
    },

    ajouterPosteBudget() {
      const year = this.anneePostes;
      const maxOrdre = this.postesBudgetairesSettings
        .filter(p => Number(p.annee) === Number(year))
        .reduce((max, p) => Math.max(max, Number(p.ordre) || 0), 0);
      const nouveau = {
        id: 'temp_' + Date.now() + '_' + Math.random().toString(36).substr(2, 5),
        nom: 'Nouveau poste',
        type: 'sortie',
        lieFacture: false,
        estRetraitBancaire: false,
        actif: true,
        systeme: false,
        typeComptable: 'charge',
        estSalaire: false,
        isNew: true,
        annee: year,
        ordre: maxOrdre + 1
      };
      this.postesBudgetairesSettings.push(nouveau);
    },

    async sauvegarderPostesBudget() {
      // 1. Récupérer une copie des postes avant modification pour détecter les renommages
      const postesOriginaux = await db.postes_budgetaires.toArray();
      const mapOriginaux = {};
      postesOriginaux.forEach(p => { mapOriginaux[p.id] = p; });

      // 2. Sauvegarder chaque poste (création ou mise à jour)
      for (let p of this.postesBudgetairesSettings) {
        if (p.isNew) {
          // Nouveau poste : supprimer le flag temporaire et ajouter
          const { isNew, id, ...posteData } = p;
          await apiService.ajouter('postes_budgetaires', posteData, { audit: true });
        } else {
          // Poste existant : mise à jour
          await apiService.modifier('postes_budgetaires', p.id, p, { audit: true });
        }
      }

      // 3. Recharger la liste depuis la base
      await this.chargerPostesBudget();

      // 4. Détecter les postes renommés et propager les changements
      for (let p of this.postesBudgetairesSettings) {
        if (p.isNew) continue;

        const original = mapOriginaux[p.id];
        if (!original) continue;

        const ancienNom = original.nom;
        const nouveauNom = p.nom;

        if (ancienNom !== nouveauNom) {
          console.log(`Propagation du renommage du poste "${ancienNom}" → "${nouveauNom}"`);

          // Mettre à jour les mouvements de caisse
          const mouvementsCaisse = await db.mouvementsCaisse.where('posteBudgetaire').equals(ancienNom).toArray();
          for (let m of mouvementsCaisse) {
            await apiService.modifier('mouvementsCaisse', m.id, { posteBudgetaire: nouveauNom });
          }

          // Mettre à jour les budgets prévisionnels (optionnel)
          if (db.budgets) {
            try {
              const budgets = await db.budgets.where('poste').equals(ancienNom).toArray();
              for (let b of budgets) {
                await apiService.modifier('budgets', b.id, { poste: nouveauNom });
              }
            } catch (e) {
              console.warn('Mise à jour budgets ignorée :', e);
            }
          }
        }
      }

      alert('Postes budgétaires sauvegardés avec succès.');
    },

    async annulerModificationsPostes() {
      if (!confirm('Abandonner les modifications en cours ?')) return;
      await this.chargerPostesBudget();
    },

    // =========== IMPOTS ET CHARGES SOCIALES ======================
    convertToDecimal(field) {
        this.chargesParams.taux[field] = this.chargesParams.taux[field] / 100;
    },

    ajouterTrancheIPR() {
        const dernier = this.chargesParams.bareme_ipr_annuel.pop();
        this.chargesParams.bareme_ipr_annuel.push({ plafond: 0, taux: 0 });
        this.chargesParams.bareme_ipr_annuel.push(dernier);
    },

    supprimerTrancheIPR(index) {
        if (this.chargesParams.bareme_ipr_annuel.length > 1) {
            this.chargesParams.bareme_ipr_annuel.splice(index, 1);
        }
    },

    async sauvegarderParamsCharges() {
        const paramsCopy = JSON.parse(JSON.stringify(this.chargesParams));
        // Convertir les % en décimal
        paramsCopy.taux.cnss_salarial /= 100;
        paramsCopy.taux.cnss_patronal /= 100;
        paramsCopy.taux.inpp /= 100;
        paramsCopy.taux.onem /= 100;
        paramsCopy.bareme_ipr_annuel.forEach(t => t.taux /= 100);
        
        await db.reglages.where('cle').equals('parametres_charges_sociales').delete();
        await apiService.ajouter('reglages', { cle: 'parametres_charges_sociales', valeur: paramsCopy });
        alert('Paramètres des impôts et charges enregistrés');
    },

    async chargerParamsCharges() {
        const reg = await db.reglages.where('cle').equals('parametres_charges_sociales').first();
        if (reg) {
            this.chargesParams = reg.valeur;
            // Conversion en % pour affichage
            this.chargesParams.taux.cnss_salarial *= 100;
            this.chargesParams.taux.cnss_patronal *= 100;
            this.chargesParams.taux.inpp *= 100;
            this.chargesParams.taux.onem *= 100;
            this.chargesParams.bareme_ipr_annuel.forEach(t => t.taux *= 100);
        }
    },

    // ========== TAUX DE CHANGE ==========
    async remplirDatesSansTaux() {
        let dernierTaux = null;
        const aujourdhui = new Date(this.dateAujourdhui);
        const dateCourante = new Date(this.anneeTaux, 0, 1);

        while (dateCourante <= aujourdhui) {
            const dateStr = dateCourante.toISOString().slice(0, 10);

            // Déterminer le taux à appliquer
            const tauxExistant = await db.taux_change.where('date').equals(dateStr).first();
            let tauxApplique = tauxExistant ? tauxExistant.taux : null;

            if (!tauxApplique) {
                // Pas de taux en base → utiliser le dernier connu ou 2500
                if (this.tauxParJour[dateStr]) {
                    tauxApplique = this.tauxParJour[dateStr];
                    dernierTaux = tauxApplique;
                } else if (dernierTaux) {
                    tauxApplique = dernierTaux;
                } else {
                    tauxApplique = 2500;
                }

                // Mettre à jour la map locale
                this.tauxParJour[dateStr] = tauxApplique;

                // Enregistrer le taux dans la base
                await db.taux_change.add({
                    id: crypto.randomUUID(),
                    date: dateStr,
                    taux: tauxApplique
                });

                // Recalculer les écritures de cette date avec le nouveau taux
                await recalculerEcrituresDate(dateStr, tauxApplique);
            } else {
                // Taux déjà existant en base → on met à jour dernierTaux si nécessaire
                dernierTaux = tauxApplique;
                if (!this.tauxParJour[dateStr]) {
                    this.tauxParJour[dateStr] = tauxApplique;
                }
            }

            dateCourante.setDate(dateCourante.getDate() + 1);
        }
        this.$forceUpdate();
        alert('Dates sans taux remplies, écritures recalculées.');
    },
    async sauvegarderTaux() {
        const dateStrBase = `${this.anneeTaux}-${String(this.moisTaux).padStart(2, '0')}`;
        for (let jour of this.joursMois) {
            const dateStr = `${dateStrBase}-${String(jour).padStart(2, '0')}`;
            const taux = this.tauxParJour[dateStr];
            if (taux === undefined) continue;

            // Enregistrement du taux
            const existant = await db.taux_change.where('date').equals(dateStr).first();
            if (existant) {
                // Si le taux a changé, on met à jour et on recalcul les écritures
                if (existant.taux !== taux) {
                    await apiService.modifier('taux_change', existant.id, { taux }, { audit: true });
                    await recalculerEcrituresDate(dateStr, taux);
                }
            } else {
                await apiService.ajouter('taux_change', { id: crypto.randomUUID(), date: dateStr, taux }, { audit: true });
                // Un nouveau taux a été ajouté pour une date qui n'en avait pas → recalcul
                await recalculerEcrituresDate(dateStr, taux);
            }
        }
        alert(`Taux du mois ${this.moisNoms[this.moisTaux - 1]} ${this.anneeTaux} sauvegardés.`);
        await this.chargerTaux();
    },
    appliquerTauxPeriode() {
      if (this.periodeDebut === null || this.periodeFin === null || this.tauxPeriode === null) return alert("Période ou taux invalide.");
      for (let jour = this.periodeDebut; jour <= this.periodeFin; jour++) {
        const dateStr = `${this.anneeTaux}-${String(this.moisTaux).padStart(2,'0')}-${String(jour).padStart(2,'0')}`;
        this.tauxParJour[dateStr] = this.tauxPeriode;
      }
      this.$forceUpdate();
    },

    // ==================== SOUS-BUDGETS ====================
    async chargerSousBudgets() {
      try {
        this.sousBudgets = await db.sous_budgets.filter(r => !r.deleted_at).toArray() || [];
      } catch (e) {
        console.error('Erreur chargement sous-budgets', e);
        this.sousBudgets = [];
      }
    },
    async chargerAnneesAvecPostes() {
      try {
        const postes = await db.postes_budgetaires.toArray();
        const versions = await db.budget_versions.toArray();
        const years = new Set();
        postes.forEach(p => {
          if (p.annee !== undefined && p.annee !== null && !isNaN(Number(p.annee))) {
            years.add(Number(p.annee));
          }
        });
        versions.forEach(v => {
          if (v.annee !== undefined && v.annee !== null && !isNaN(Number(v.annee))) {
            years.add(Number(v.annee));
          }
        });
        if (years.size === 0) {
          years.add(new Date().getFullYear());
        }
        this.anneesAvecPostes = [...years].sort((a, b) => b - a);
        if (!this.anneesAvecPostes.includes(Number(this.repartitionAnnee))) {
          this.repartitionAnnee = this.anneesAvecPostes[0];
        }
      } catch (e) {
        console.error('Erreur chargement années avec postes', e);
        this.anneesAvecPostes = [new Date().getFullYear()];
      }
    },
    getResponsableNom(sb) {
      if (sb && sb.responsableId) {
        const u = this.utilisateurs.find(u => u.id === sb.responsableId);
        if (u) return u.nom || '—';
      }
      return (sb && sb.responsable) || '—';
    },
    getSousBudgetNom(id) {
      if (!id) return '—';
      const sb = this.sousBudgets.find(s => s.id === id);
      return sb ? sb.nom : '—';
    },
    getCaissesForSousBudget(sbId) {
      return this.caisses.filter(c => c.sousBudgetId === sbId);
    },
    ouvrirModalCaissesSousBudget(sb) {
      if (!sb) return;
      this.sousBudgetEnEditionCaisses = sb;
      this.caissesSousBudgetForm = {
        caissesIds: this.caisses.filter(c => c.sousBudgetId === sb.id).map(c => c.id)
      };
      this.showModalCaissesSousBudget = true;
    },
    fermerModalCaissesSousBudget() {
      this.showModalCaissesSousBudget = false;
      this.sousBudgetEnEditionCaisses = null;
      this.caissesSousBudgetForm = { caissesIds: [] };
    },
    async enregistrerCaissesSousBudget() {
      const sb = this.sousBudgetEnEditionCaisses;
      if (!sb) return;
      const selectedIds = new Set(this.caissesSousBudgetForm.caissesIds);
      try {
        let moved = 0, removed = 0, propagated = 0, cleared = 0;
        for (const c of this.caisses) {
          const wasInThisSb = c.sousBudgetId === sb.id;
          const isSelected = selectedIds.has(c.id);
          if (isSelected && !wasInThisSb) {
            await db.caisses.update(c.id, { sousBudgetId: sb.id });
            // Propagation automatique aux sous-caisses sans override
            const sous = await db.sous_caisses.where('caisseId').equals(c.id).toArray();
            for (const sc of sous) {
              if (!sc.sousBudgetId) {
                await db.sous_caisses.update(sc.id, { sousBudgetId: sb.id });
                propagated++;
              }
            }
            moved++;
          } else if (!isSelected && wasInThisSb) {
            await db.caisses.update(c.id, { sousBudgetId: null });
            // Nettoyage des sous-caisses qui avaient ce sous-budget
            const sous = await db.sous_caisses.where('caisseId').equals(c.id).toArray();
            for (const sc of sous) {
              if (sc.sousBudgetId === sb.id) {
                await db.sous_caisses.update(sc.id, { sousBudgetId: null });
                cleared++;
              }
            }
            removed++;
          }
        }
        await this.chargerDonnees();
        this.fermerModalCaissesSousBudget();
        const parts = [];
        if (moved > 0) parts.push(`${moved} caisse(s) attribuée(s)`);
        if (propagated > 0) parts.push(`${propagated} sous-caisse(s) propagée(s)`);
        if (removed > 0) parts.push(`${removed} caisse(s) retirée(s)`);
        if (cleared > 0) parts.push(`${cleared} sous-caisse(s) nettoyée(s)`);
        alert(parts.join(', ') + '.');
      } catch (e) {
        console.error(e);
        alert('Erreur lors de l\'enregistrement.');
      }
    },
    async ouvrirOngletSousBudgets() {
      this.sousOnglet = 'finance-sous-budgets';
      await this.chargerSousBudgets();
      await this.chargerAnneesAvecPostes();
      await this.chargerRepartitions();
    },
    ouvrirModalSousBudget(sb) {
      if (sb) {
        this.sousBudgetEnEdition = sb;
        this.sousBudgetForm = {
          id: sb.id,
          nom: sb.nom || '',
          responsable: sb.responsable || '',
          responsableId: sb.responsableId || '',
          couleur: sb.couleur || '#0d6efd',
          actif: sb.actif !== false,
          ordre: Number(sb.ordre) || 0
        };
      } else {
        this.sousBudgetEnEdition = null;
        this.sousBudgetForm = {
          id: null,
          nom: '',
          responsable: '',
          responsableId: '',
          couleur: '#0d6efd',
          actif: true,
          ordre: 0
        };
      }
      this.showModalSousBudget = true;
    },
    fermerModalSousBudget() {
      this.showModalSousBudget = false;
      this.sousBudgetEnEdition = null;
    },
    async enregistrerSousBudget() {
      const nom = (this.sousBudgetForm.nom || '').trim();
      if (!nom) {
        alert('Le nom du sous-budget est obligatoire.');
        return;
      }
      const user = this.utilisateurs.find(u => u.id === this.sousBudgetForm.responsableId);
      const data = {
        nom,
        responsableId: this.sousBudgetForm.responsableId || null,
        responsable: user ? (user.nom || '') : '',
        couleur: this.sousBudgetForm.couleur || '#0d6efd',
        actif: this.sousBudgetForm.actif !== false,
        ordre: Number(this.sousBudgetForm.ordre) || 0
      };
      try {
        if (this.sousBudgetForm.id) {
          await apiService.modifier('sous_budgets', this.sousBudgetForm.id, data, { audit: true });
        } else {
          await apiService.ajouter('sous_budgets', data, { audit: true });
        }
        await this.chargerSousBudgets();
        await this.chargerRepartitions();
        this.fermerModalSousBudget();
        alert('Sous-budget enregistré.');
      } catch (e) {
        console.error(e);
        alert('Erreur lors de l\'enregistrement.');
      }
    },
    async supprimerSousBudget(id) {
      const sb = this.sousBudgets.find(s => s.id === id);
      if (!sb) return;
      const nbRep = await db.budget_repartitions.where('sousBudgetId').equals(id).count();
      const nbCaisses = await db.caisses.where('sousBudgetId').equals(id).count();
      const nbSousCaisses = await db.sous_caisses.where('sousBudgetId').equals(id).count();
      const nbMvts = await db.mouvementsCaisse.where('sousBudgetId').equals(id).count();
      const nbMvtsBq = await db.mouvements_bancaires.where('sousBudgetId').equals(id).count();
      const nbManuelles = await db.ecritures_manuelles.where('sousBudgetId').equals(id).count();
      const totalMvts = nbMvts + nbMvtsBq + nbManuelles;

      let msg = `Supprimer le sous-budget « ${sb.nom} » ?`;
      if (nbRep > 0) msg += `\n- ${nbRep} ligne(s) de répartition budgétaire`;
      if (nbCaisses > 0) msg += `\n- ${nbCaisses} caisse(s) assignée(s)`;
      if (nbSousCaisses > 0) msg += `\n- ${nbSousCaisses} sous-caisse(s)`;
      if (totalMvts > 0) msg += `\n- ${totalMvts} mouvement(s) référencé(s)`;
      if (nbRep + nbCaisses + nbSousCaisses + totalMvts > 0) {
        msg += '\n\nLes références seront effacées (les mouvements/caisses resteront mais passeront en « Non attribué »).';
      }
      if (!confirm(msg)) return;

      try {
        // Suppression logique (tombstone) : la ligne reste dans Dexie avec deleted_at rempli
        // et _dirty=1 pour que syncService la pousse vers MySQL (nécessaire pour la synchro multi-postes)
        await db.sous_budgets.update(id, {
          deleted_at: new Date().toISOString(),
          _dirty: 1
        });
        await db.budget_repartitions.where('sousBudgetId').equals(id).delete();
        await db.caisses.where('sousBudgetId').equals(id).modify({ sousBudgetId: null });
        await db.sous_caisses.where('sousBudgetId').equals(id).modify({ sousBudgetId: null });
        await db.mouvementsCaisse.where('sousBudgetId').equals(id).modify({ sousBudgetId: null });
        await db.mouvements_bancaires.where('sousBudgetId').equals(id).modify({ sousBudgetId: null });
        await db.ecritures_manuelles.where('sousBudgetId').equals(id).modify({ sousBudgetId: null });
        await this.chargerSousBudgets();
        await this.chargerRepartitions();
        alert('Sous-budget supprimé.');
      } catch (e) {
        console.error(e);
        alert('Erreur lors de la suppression.');
      }
    },

    // ==================== RÉPARTITION POSTES × SOUS-BUDGETS ====================
    async chargerRepartitions() {
      try {
        const allPostes = await db.postes_budgetaires.toArray() || [];
        this.repartitionPostes = allPostes
          .filter(p => {
            const anneeOk = !p.annee || Number(p.annee) === Number(this.repartitionAnnee);
            const systemeOk = !p.systeme || (p.nom && p.nom.startsWith('Salaire - '));
            return anneeOk && systemeOk && p.actif !== false;
          })
          .sort((a, b) => {
            if (a.type !== b.type) return a.type === 'sortie' ? -1 : 1;
            return (a.nom || '').localeCompare(b.nom || '');
          });

        const reps = await db.budget_repartitions.where('annee').equals(this.repartitionAnnee).toArray();
        const map = {};
        for (const rep of reps) {
          if (!map[rep.posteId]) map[rep.posteId] = {};
          map[rep.posteId][rep.sousBudgetId] = {
            montant: Number(rep.montant) || 0,
            montantsMensuels: rep.montantsMensuels || null,
            id: rep.id
          };
        }
        this.repartitionData = map;

        // Charger aussi les totaux budgétaires par poste (pour affichage et validation)
        await this.chargerBudgetPourRepartition();
      } catch (e) {
        console.error('Erreur chargement répartitions', e);
        this.repartitionPostes = [];
        this.repartitionData = {};
        this.repartitionBudgetData = {};
        this.repartitionBudgetVersion = null;
      }
    },
    async chargerBudgetPourRepartition() {
      try {
        const versions = await db.budget_versions
          .where('annee').equals(this.repartitionAnnee)
          .sortBy('version');
        if (versions.length === 0) {
          this.repartitionBudgetData = {};
          this.repartitionBudgetVersion = null;
          return;
        }
        const baseVersion = versions.find(v => v.estBase) || versions[versions.length - 1];
        this.repartitionBudgetVersion = baseVersion;
        const data = {};
        for (const posteId of Object.keys(baseVersion.donnees || {})) {
          const arr = baseVersion.donnees[posteId] || [];
          const total = arr.reduce((sum, v) => sum + (Number(v) || 0), 0);
          data[posteId] = total;
        }
        this.repartitionBudgetData = data;
      } catch (e) {
        console.error('Erreur chargement budget pour répartition', e);
        this.repartitionBudgetData = {};
        this.repartitionBudgetVersion = null;
      }
    },
    getMontant(posteId, sousBudgetId) {
      const rep = this.repartitionData[posteId]?.[sousBudgetId];
      if (!rep) return 0;
      if (rep.montantsMensuels) {
        return rep.montantsMensuels.reduce((s, v) => s + (Number(v) || 0), 0);
      }
      return rep.montant || 0;
    },
    setMontant(posteId, sousBudgetId, value) {
      let val = parseFloat(value);
      if (isNaN(val) || val < 0) val = 0;
      val = Math.round(val * 100) / 100;

      const newData = { ...this.repartitionData };
      if (!newData[posteId]) newData[posteId] = {};
      const existing = newData[posteId][sousBudgetId] || { montant: 0, montantsMensuels: null, id: null };
      newData[posteId] = {
        ...newData[posteId],
        [sousBudgetId]: { 
          ...existing, 
          montant: val,
          montantsMensuels: null   // efface le détail mensuel quand on édite l'annuel
        }
      };
      this.repartitionData = newData;
    },
    hasMonthlyOverride(posteId, sousBudgetId) {
      return !!this.repartitionData[posteId]?.[sousBudgetId]?.montantsMensuels;
    },
    ouvrirModalMensuel(poste, sb) {
      const reps = this.repartitionData[poste.id]?.[sb.id];
      const montantAnnuel = reps?.montant || 0;
      const totalBudget = this.getTotalBudgetPoste(poste.id);
      const budgetMensuel = (this.repartitionBudgetVersion?.donnees?.[poste.id] || Array(12).fill(0))
        .map(v => Number(v) || 0);

      this.modalMensuelCtx = {
        posteId: poste.id,
        sousBudgetId: sb.id,
        posteNom: poste.nom,
        sousBudgetNom: sb.nom,
        budgetPosteMensuel: budgetMensuel,
        totalBudget: totalBudget
      };

      if (reps?.montantsMensuels) {
        this.modalMensuelValues = [...reps.montantsMensuels];
      } else if (montantAnnuel > 0 && totalBudget > 0) {
        const ratio = montantAnnuel / totalBudget;
        this.modalMensuelValues = budgetMensuel.map(v => Math.round(v * ratio));
      } else {
        this.modalMensuelValues = Array(12).fill(0);
      }
      this.showModalMensuel = true;
    },
    fermerModalMensuel() {
      this.showModalMensuel = false;
      this.modalMensuelCtx = { posteId: null, sousBudgetId: null, posteNom: '', sousBudgetNom: '', budgetPosteMensuel: [], totalBudget: 0 };
      this.modalMensuelValues = Array(12).fill(0);
    },
    reinitialiserMensuel() {
      const total = this.modalMensuelCtx.totalBudget;
      const montantAnnuel = this.repartitionData[this.modalMensuelCtx.posteId]?.[this.modalMensuelCtx.sousBudgetId]?.montant || 0;
      if (montantAnnuel > 0 && total > 0) {
        const ratio = montantAnnuel / total;
        this.modalMensuelValues = this.modalMensuelCtx.budgetPosteMensuel.map(v => Math.round(v * ratio));
      } else {
        this.modalMensuelValues = Array(12).fill(0);
      }
    },
    supprimerMensuel() {
      if (!confirm('Supprimer le détail mensuel ? Le montant annuel sera conservé et réparti proportionnellement au budget mensuel.')) return;
      const posteId = this.modalMensuelCtx.posteId;
      const sbId = this.modalMensuelCtx.sousBudgetId;
      const newData = { ...this.repartitionData };
      if (newData[posteId]?.[sbId]) {
        newData[posteId] = {
          ...newData[posteId],
          [sbId]: { ...newData[posteId][sbId], montantsMensuels: null }
        };
        this.repartitionData = newData;
      }
      this.fermerModalMensuel();
    },
    sauvegarderMensuel() {
      const posteId = this.modalMensuelCtx.posteId;
      const sbId = this.modalMensuelCtx.sousBudgetId;
      const sum = this.modalMensuelValues.reduce((s, v) => s + (Number(v) || 0), 0);
      const newData = { ...this.repartitionData };
      if (!newData[posteId]) newData[posteId] = {};
      const existing = newData[posteId][sbId] || { montant: 0, id: null };
      newData[posteId] = {
        ...newData[posteId],
        [sbId]: {
          ...existing,
          montant: sum,
          montantsMensuels: [...this.modalMensuelValues].map(v => Number(v) || 0)
        }
      };
      this.repartitionData = newData;
      this.fermerModalMensuel();
    },
    sommeRepartitionPoste(posteId) {
      const data = this.repartitionData[posteId] || {};
      let total = 0;
      for (const sbId of Object.keys(data)) {
        total += Number(data[sbId].montant) || 0;
      }
      return Math.round(total * 100) / 100;
    },
    getTotalBudgetPoste(posteId) {
      return this.repartitionBudgetData[posteId] || 0;
    },
    ecartRepartitionPoste(posteId) {
      const totalBudget = this.getTotalBudgetPoste(posteId);
      const somme = this.sommeRepartitionPoste(posteId);
      return Math.round((totalBudget - somme) * 100) / 100;
    },
    ecartBadgeClass(posteId) {
      const totalBudget = this.getTotalBudgetPoste(posteId);
      if (totalBudget <= 0) return 'bg-secondary';
      const ecart = this.ecartRepartitionPoste(posteId);
      if (Math.abs(ecart) < 0.01) return 'bg-success';
      if (ecart > 0) return 'bg-warning text-dark';
      return 'bg-danger';
    },
    async sauvegarderRepartitions() {
      const surAlloue = [];
      const sousAlloue = [];
      for (const poste of this.repartitionPostes) {
        const totalBudget = this.getTotalBudgetPoste(poste.id);
        if (totalBudget <= 0) continue;
        const somme = this.sommeRepartitionPoste(poste.id);
        if (somme > totalBudget + 0.01) {
          surAlloue.push(`« ${poste.nom} » : réparti ${this.formatMontant(somme, 'CDF')} CDF > budget ${this.formatMontant(totalBudget, 'CDF')} CDF`);
        } else if (somme > 0 && Math.abs(somme - totalBudget) > 0.01) {
          sousAlloue.push(`« ${poste.nom} » : ${this.formatMontant(totalBudget - somme, 'CDF')} CDF non attribué`);
        }
      }
      if (surAlloue.length > 0) {
        alert('Répartition excessive :\n\n' + surAlloue.join('\n'));
        return;
      }
      if (sousAlloue.length > 0) {
        if (!confirm('Attention : certains budgets ne sont pas entièrement répartis (le reste ira au bucket « Non attribué ») :\n\n' + sousAlloue.join('\n') + '\n\nContinuer ?')) {
          return;
        }
      }

      try {
        await db.budget_repartitions.where('annee').equals(this.repartitionAnnee).delete();
        let count = 0;
        for (const posteId of Object.keys(this.repartitionData)) {
          const data = this.repartitionData[posteId];
          for (const sbId of Object.keys(data)) {
            const v = data[sbId];
            const montant = Number(v?.montant) || 0;
            if (montant <= 0) continue;
            await db.budget_repartitions.add({
              id: crypto.randomUUID(),
              annee: this.repartitionAnnee,
              posteId: posteId,
              sousBudgetId: sbId,
              montant: montant,
              montantsMensuels: v.montantsMensuels || null
            });
            count++;
          }
        }
        alert(`Répartition enregistrée (${count} ligne(s)).`);
      } catch (e) {
        console.error(e);
        alert('Erreur lors de la sauvegarde.');
      }
    },
  }
};
</script>
<style scoped>
.no-spinner::-webkit-outer-spin-button,
.no-spinner::-webkit-inner-spin-button {
    -webkit-appearance: none;
    margin: 0;
}
.no-spinner[type=number] {
    -moz-appearance: textfield;
}
.table-responsive thead th {
    position: sticky;
    top: 0;
    background-color: #fff;
    z-index: 2;
}
</style>
