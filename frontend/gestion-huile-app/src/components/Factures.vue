<template>
  <div class="container-fluid">
    <h2 class="mb-4" style="color: #ED1C24;">Factures</h2>

    <!-- Onglets Factures Huile / Autres -->
    <ul class="nav nav-tabs mb-4">
      <li class="nav-item">
        <a class="nav-link" :class="{ active: typeFacture === 'huile' }" href="#"
           @click.prevent="typeFacture = 'huile'">
          <i class="bi bi-droplet"></i> Factures huile
        </a>
      </li>
      <li class="nav-item">
        <a class="nav-link" :class="{ active: typeFacture === 'autre' }" href="#"
           @click.prevent="typeFacture = 'autre'">
          <i class="bi bi-file-earmark-text"></i> Autres factures
        </a>
      </li>
    </ul>

    <!-- ==================== FACTURATION HUILE ==================== -->
    <div v-if="typeFacture === 'huile'">
      <div class="mb-3">
        <button class="btn btn-primary" @click="ouvrirNouvelleFacture" v-if="!showForm">Nouvelle facture</button>
        <button class="btn btn-secondary" @click="annulerEdition" v-if="showForm">Annuler</button>
      </div>

      <!-- Formulaire de création / modification (huile) -->
      <div v-if="showForm" class="card mb-4" ref="formulaireFacture">
        <div class="card-header">
          <i class="bi bi-plus-circle"></i> {{ factureEnEdition ? 'Modifier la facture' : 'Nouvelle facture' }}
        </div>
        <div class="card-body">
          <form @submit.prevent="sauvegarderFacture">

            <div v-if="quantitesVerrouillees" class="alert alert-info">
              <i class="bi bi-lock me-1"></i>
              Cette facture est <strong>livrée</strong> : les quantités et conditionnements ne sont plus modifiables.
              Vous pouvez toujours modifier les prix, remises, échéance, etc.
            </div>

            <!-- Section 1 : Client et vendeur -->
            <div class="card bg-light mb-3">
              <div class="card-body py-3">
                <h6 class="text-muted mb-3"><i class="bi bi-person-badge me-1"></i>Client et vendeur</h6>
                <div class="row">
                  <div class="col-md-6 mb-2">
                    <label class="form-label small">Client *</label>
                    <select class="form-select" v-model="nouvelleFacture.clientId" required @change="onClientChange">
                      <option value="">-- Sélectionner --</option>
                      <option v-for="c in clientsVisibles" :key="c.id" :value="c.id">{{ c.nom }}</option>
                    </select>
                  </div>
                  <div class="col-md-6 mb-2">
                    <label class="form-label small">Vendeur *</label>
                    <select class="form-select" v-model="nouvelleFacture.vendeurId" required>
                      <option v-for="v in vendeurs" :key="v.id" :value="v.id">{{ v.nom }}</option>
                    </select>
                    <small v-if="clientResponsableInfo" class="text-muted">Responsable du client : {{ clientResponsableInfo }}</small>
                  </div>
                </div>
                <div class="row">
                  <div class="col-md-6 mb-2">
                    <label class="form-label small">Lieu de livraison {{ adresseLivraisonObligatoire ? '*' : '' }}</label>
                    <template v-if="adresseLivraisonUnique && nouvelleFacture.pointDeVenteId">
                      <div class="form-control bg-white"><i class="bi bi-check-circle text-success me-1"></i>{{ getNomPointDeVente(nouvelleFacture.pointDeVenteId) }}</div>
                      <small class="text-muted">Unique lieu pour ce client</small>
                    </template>
                    <select v-else class="form-select" v-model="nouvelleFacture.pointDeVenteId" :required="adresseLivraisonObligatoire" @change="onPdvChange" :disabled="!nouvelleFacture.clientId">
                      <option value="">-- Sélectionner --</option>
                      <option v-for="pdv in pointsDeVenteClient" :key="pdv.id" :value="pdv.id">{{ pdv.nom }}</option>
                    </select>
                    <small v-if="nouvelleFacture.clientId && pointsDeVenteClient.length === 0" class="text-danger">Aucune adresse de livraison (voir Clients).</small>
                  </div>
                  <div class="col-md-6 mb-2">
                    <label class="form-label small">Contact de livraison {{ contactObligatoire ? '*' : '' }}</label>
                    <template v-if="contactLivraisonUnique && nouvelleFacture.contactFactureId">
                      <div class="form-control bg-white"><i class="bi bi-check-circle text-success me-1"></i>{{ getNomContact(nouvelleFacture.contactFactureId) }}</div>
                      <small class="text-muted">Unique contact pour ce lieu</small>
                    </template>
                    <select v-else class="form-select" v-model="nouvelleFacture.contactFactureId" :required="contactObligatoire" :disabled="!nouvelleFacture.pointDeVenteId">
                      <option value="">-- Aucun --</option>
                      <option v-for="c in contactsPourPdvSelectionne" :key="c.id" :value="c.id">
                        {{ c.nom }}{{ c.fonction ? ' (' + c.fonction + ')' : '' }}
                      </option>
                    </select>
                  </div>
                </div>
              </div>
            </div>

            <!-- Section 2 : Détails -->
            <div class="card bg-light mb-3">
              <div class="card-body py-3">
                <h6 class="text-muted mb-3"><i class="bi bi-calendar-check me-1"></i>Détails de la facture</h6>
                <div class="row">
                  <div class="col-md-3 mb-2">
                    <label class="form-label small">Date *</label>
                    <input type="date" class="form-control" v-model="nouvelleFacture.date" required>
                  </div>
                  <div class="col-md-3 mb-2">
                    <label class="form-label small">Stock concerné *</label>
                    <select class="form-select" v-model="nouvelleFacture.siteId" required>
                      <option v-for="s in sites" :key="s.id" :value="s.id">{{ s.nom }}</option>
                    </select>
                  </div>
                  <div class="col-md-3 mb-2">
                    <label class="form-label small">Devise *</label>
                    <select class="form-select" v-model="nouvelleFacture.devise" required @change="onDeviseChange">
                      <option value="USD">USD</option>
                      <option value="CDF">CDF</option>
                    </select>
                  </div>
                  <div class="col-md-3 mb-2">
                    <label class="form-label small">Échéance</label>
                    <select class="form-select" v-model="nouvelleFacture.echeance">
                      <option value="livraison">Paiement à la livraison</option>
                      <option value="30j">30 jours</option>
                      <option value="60j">60 jours</option>
                      <option value="90j">90 jours</option>
                    </select>
                  </div>
                </div>
                <div class="row">
                  <div class="col-md-6 mb-2">
                    <label class="form-label small">Tarif</label>
                    <select class="form-select" v-model="nouvelleFacture.tarif" @change="onTarifChange">
                      <option value="">Aucun (saisie manuelle)</option>
                      <option v-for="t in tarifsFiltres" :key="t.code" :value="t.code">{{ t.code }} ({{ t.devise }})</option>
                    </select>
                    <small v-if="!nouvelleFacture.tarif" class="text-muted">Prix unitaires à saisir manuellement</small>
                  </div>
                  <div class="col-md-6 mb-2">
                    <label class="form-label small">Remise</label>
                    <div class="input-group">
                      <input type="number" step="0.01" class="form-control" v-model.number="nouvelleFacture.remiseMontant" placeholder="Montant">
                      <select class="form-select" style="max-width: 100px;" v-model="nouvelleFacture.remiseType">
                        <option value="percent">%</option>
                        <option value="amount">Montant</option>
                      </select>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <h5>Lignes de facture</h5>
            <div class="table-responsive">
              <table class="table table-bordered">
                <thead>
                  <tr>
                    <th>Conditionnement</th>
                    <th>Quantité</th>
                    <th>Retour de consigne attendu</th>
                    <th>Prix unitaire</th>
                    <th>Total</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="(ligne, idx) in nouvelleFacture.lignes" :key="idx" :class="{ 'table-secondary': ligne.estConsigne }">
                    <td class="text-start">
                      <select class="form-select" v-model="ligne.conditionnementId" required @change="majPrixUnitaire(ligne)" :disabled="quantitesVerrouillees || ligne.estConsigne">
                        <option v-for="cond in conditionnements" :key="cond.id" :value="cond.id">{{ cond.nom }} ({{ cond.capaciteL }}L)</option>
                      </select>
                      <small v-if="ligne.estConsigne" class="text-muted fst-italic">Ligne Consigne (auto)</small>
                    </td>
                    <td class="text-end"><input type="number" class="form-control text-end" v-model.number="ligne.quantite" min="1" required @input="calculerTotalLigne(ligne)" :disabled="ligne.estConsigne"></td>
                    <td class="text-center">
                      <input v-if="!ligne.estConsigne && isConditionnementRetournable(ligne.conditionnementId)" type="checkbox" v-model="ligne.retourAttendu" class="form-check-input">
                      <span v-else-if="ligne.estConsigne" class="badge bg-secondary">Consigne</span>
                      <span v-else class="text-muted">-</span>
                    </td>
                    <td class="text-end">
                      <input type="number" step="0.01" class="form-control text-end"
                             v-model.number="ligne.prixUnitaire"
                             :readonly="!!nouvelleFacture.tarif && !ligne.estConsigne"
                             @input="calculerTotalLigne(ligne)">
                    </td>
                    <td class="text-end">{{ formatMontant(ligne.prixTotal, nouvelleFacture.devise) }}</td>
                    <td class="text-center">
                      <button v-if="!ligne.estConsigne" type="button" class="btn btn-sm btn-danger" @click="supprimerLigneFacture(idx)" :disabled="quantitesVerrouillees">🗑️</button>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
            <button type="button" class="btn btn-secondary mb-3" @click="ajouterLigneFacture" :disabled="quantitesVerrouillees">Ajouter une ligne</button>

            <div class="row">
              <div class="col-md-4 offset-md-8">
                <table class="table table-sm">
                  <tbody>
                    <tr><th>Sous-total</th><td class="text-end">{{ formatMontant(sousTotal, nouvelleFacture.devise) }}</td></tr>
                    <tr>
                      <th>Remise</th>
                      <td class="text-end" v-if="nouvelleFacture.remiseType === 'percent'">{{ nouvelleFacture.remiseMontant || 0 }}% ({{ formatMontant(remiseValeur, nouvelleFacture.devise) }})</td>
                      <td class="text-end" v-else>{{ formatMontant(nouvelleFacture.remiseMontant || 0, nouvelleFacture.devise) }}</td>
                    </tr>
                    <tr><th>Total</th><td class="text-end">{{ formatMontant(totalTTC, nouvelleFacture.devise) }}</td></tr>
                  </tbody>
                </table>
              </div>
            </div>

            <button type="submit" class="btn btn-success">{{ factureEnEdition ? 'Mettre à jour' : 'Créer facture' }}</button>
            <button type="button" class="btn btn-secondary ms-2" v-if="factureEnEdition" @click="annulerEdition">Annuler</button>
          </form>
        </div>
      </div>
    </div>

    <!-- ==================== FACTURATION AUTRE ==================== -->
    <div v-if="typeFacture === 'autre'">
      <div class="mb-3">
        <button class="btn btn-primary" @click="ouvrirNouvelleFactureAutre" v-if="!showForm">Nouvelle facture</button>
        <button class="btn btn-secondary" @click="showForm = false" v-if="showForm">Annuler</button>
      </div>

      <div v-if="showForm" class="card mb-4">
        <div class="card-header">
          <i class="bi bi-plus-circle"></i> Nouvelle facture (autre)
        </div>
        <div class="card-body">
          <form @submit.prevent="sauvegarderFactureAutre">
            <div class="row">
              <div class="col-md-4 mb-3">
                <label>Client</label>
                <select class="form-select" v-model="nouvelleFactureAutre.clientId" required>
                  <option v-for="c in clients" :key="c.id" :value="c.id">{{ c.nom }}</option>
                </select>
              </div>
              <div class="col-md-4 mb-3">
                <label>Poste budgétaire</label>
                <select class="form-select" v-model="nouvelleFactureAutre.posteBudgetaireId" required>
                  <option v-for="p in postesAutres" :key="p.id" :value="p.id">{{ p.nom }}</option>
                </select>
              </div>
              <div class="col-md-4 mb-3">
                <label>Date</label>
                <input type="date" class="form-control" v-model="nouvelleFactureAutre.date" required>
              </div>
            </div>
            <div class="row">
              <div class="col-md-4 mb-3">
                <label>Devise</label>
                <select class="form-select" v-model="nouvelleFactureAutre.devise" required>
                  <option value="USD">USD</option>
                  <option value="CDF">CDF</option>
                </select>
              </div>
              <div class="col-md-4 mb-3">
                <label>Échéance</label>
                <select class="form-select" v-model="nouvelleFactureAutre.echeance">
                  <option value="livraison">Paiement à la livraison</option>
                  <option value="30j">Paiement à 30 jours</option>
                  <option value="60j">Paiement à 60 jours</option>
                  <option value="90j">Paiement à 90 jours</option>
                </select>
              </div>
            </div>

            <h5>Lignes</h5>
            <table class="table table-bordered">
              <thead>
                <tr>
                  <th>Description</th>
                  <th>Quantité</th>
                  <th>Prix unitaire</th>
                  <th>Total</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="(ligne, idx) in nouvelleFactureAutre.lignes" :key="idx">
                  <td><input type="text" class="form-control" v-model="ligne.libelle" required></td>
                  <td><input type="number" class="form-control" v-model.number="ligne.quantite" min="1" required></td>
                  <td><input type="number" step="0.01" class="form-control" v-model.number="ligne.prixUnitaire" required></td>
                  <td class="text-end">{{ formatMontant(ligne.quantite * ligne.prixUnitaire, nouvelleFactureAutre.devise) }}</td>
                  <td><button type="button" class="btn btn-sm btn-danger" @click="supprimerLigneAutre(idx)">🗑️</button></td>
                </tr>
              </tbody>
            </table>
            <button type="button" class="btn btn-secondary mb-3" @click="ajouterLigneAutre">Ajouter une ligne</button>

            <div class="row">
              <div class="col-md-4 offset-md-8">
                <table class="table table-sm">
                  <tbody>
                    <tr><th>Total</th><td class="text-end">{{ formatMontant(totalAutre, nouvelleFactureAutre.devise) }}</td></tr>
                  </tbody>
                </table>
              </div>
            </div>

            <button type="submit" class="btn btn-success">Créer facture</button>
            <button type="button" class="btn btn-secondary ms-2" @click="showForm = false">Annuler</button>
          </form>
        </div>
      </div>
    </div>

    <!-- ==================== LISTE DES FACTURES ==================== -->
    <div class="card" v-if="(!showForm || (typeFacture === 'huile' && showForm) === false) ? true : false">
      <div class="card-header">
        <i class="bi bi-list"></i> Liste des factures {{ typeFacture === 'huile' ? 'd\'huile' : 'autres' }}
      </div>
      <div class="card-body">
        <div class="table-responsive">
          <table class="table table-hover">
            <thead>
              <tr>
                <th @click="tri('numero')" style="cursor: pointer;">N° <i v-if="triColonne === 'numero'" :class="triOrdre === 'asc' ? 'bi bi-arrow-up' : 'bi bi-arrow-down'"></i></th>
                <th @click="tri('date')" style="cursor: pointer;">Date <i v-if="triColonne === 'date'" :class="triOrdre === 'asc' ? 'bi bi-arrow-up' : 'bi bi-arrow-down'"></i></th>
                <th @click="tri('clientNom')" style="cursor: pointer;">Client <i v-if="triColonne === 'clientNom'" :class="triOrdre === 'asc' ? 'bi bi-arrow-up' : 'bi bi-arrow-down'"></i></th>
                <th v-if="typeFacture === 'huile'" @click="tri('vendeurNom')" style="cursor: pointer;">Vendeur <i v-if="triColonne === 'vendeurNom'" :class="triOrdre === 'asc' ? 'bi bi-arrow-up' : 'bi bi-arrow-down'"></i></th>
                <th v-if="typeFacture === 'huile'" @click="tri('tarif')" style="cursor: pointer;">Tarif <i v-if="triColonne === 'tarif'" :class="triOrdre === 'asc' ? 'bi bi-arrow-up' : 'bi bi-arrow-down'"></i></th>
                <th @click="tri('totalHT')" style="cursor: pointer;">Total <i v-if="triColonne === 'totalHT'" :class="triOrdre === 'asc' ? 'bi bi-arrow-up' : 'bi bi-arrow-down'"></i></th>
                <th @click="tri('devise')" style="cursor: pointer;">Devise <i v-if="triColonne === 'devise'" :class="triOrdre === 'asc' ? 'bi bi-arrow-up' : 'bi bi-arrow-down'"></i></th>
                <th @click="tri('statutPaiement')" style="cursor: pointer; width: 120px;">Paiement <i v-if="triColonne === 'statutPaiement'" :class="triOrdre === 'asc' ? 'bi bi-arrow-up' : 'bi bi-arrow-down'"></i></th>
                <th v-if="typeFacture === 'huile'" @click="tri('statutLivraison')" style="cursor: pointer;">Livraison <i v-if="triColonne === 'statutLivraison'" :class="triOrdre === 'asc' ? 'bi bi-arrow-up' : 'bi bi-arrow-down'"></i></th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="f in facturesTriees" :key="f.id">
                <td class="text-start">{{ f.numero }}</td>
                <td class="text-start">{{ formatDate(f.date) }}</td>
                <td class="text-start">{{ getClientNom(f.clientId) }}</td>
                <td v-if="typeFacture === 'huile'" class="text-start">{{ getVendeurNom(f.vendeurId) }}</td>
                <td v-if="typeFacture === 'huile'" class="text-center">{{ f.tarif || '-' }}</td>
                <td class="text-center">{{ formatMontant(f.totalHT, f.devise) }}</td>
                <td class="text-center">{{ f.devise }}</td>
                <td class="text-start"><span class="badge badge-long" :class="getPaiementClass(f)">{{ getPaiementLabel(f) }}</span></td>
                <td v-if="typeFacture === 'huile'" class="text-start"><span class="badge badge-long" :class="getLivraisonClass(f)">{{ getLivraisonLabel(f) }}</span></td>
                <td class="text-nowrap">
                    <div class="btn-group action-buttons" role="group">
                      <button class="btn btn-info" @click="voirFacture(f.id)" title="Voir"><i class="bi bi-eye"></i></button>
                      <template v-if="typeFacture === 'huile'">
                        <button class="btn btn-warning" @click="modifierFacture(f.id)" title="Modifier la facture"><i class="bi bi-pencil"></i></button>
                        <button class="btn btn-danger" @click="supprimerFacture(f.id)" title="Supprimer la facture"><i class="bi bi-trash"></i></button>
                        <button v-if="f.statutLivraison !== 'livrée' && !f.blSelectionne" class="btn btn-primary" @click="creerBL(f.id)" title="Créer le BL"><i class="bi bi-file-earmark-plus"></i></button>
                        <button v-else-if="f.statutLivraison !== 'livrée' && f.blSelectionne" class="btn btn-warning" @click="modifierBL(f.id)" title="Modifier le BL"><i class="bi bi-pencil-square"></i></button>
                        <button v-if="f.statutLivraison === 'a_livrer' && f.blSelectionne" class="btn btn-success" @click="confirmerLivraison(f.id)" title="Confirmer la livraison"><i class="bi bi-check-circle"></i></button>
                        <button v-if="f.statutLivraison === 'livrée'" class="btn btn-danger" @click="annulerLivraison(f.id)" title="Annuler la livraison"><i class="bi bi-arrow-counterclockwise"></i></button>
                        <button class="btn btn-secondary" @click="imprimerFacture(f.id)" title="Imprimer facture"><i class="bi bi-printer"></i></button>
                        <button class="btn btn-secondary" @click="imprimerBL(f.id)" title="Imprimer BL"><i class="bi bi-truck"></i></button>
                      </template>
                      <template v-else>
                        <button class="btn btn-secondary" @click="imprimerFacture(f.id)" title="Imprimer facture"><i class="bi bi-printer"></i></button>
                      </template>
                    </div>
                  </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <!-- Modals -->
    <div v-if="factureDetail" class="modal" style="display: block; background: rgba(0,0,0,0.5);">
      <div class="modal-dialog modal-lg">
        <div class="modal-content">
          <div class="modal-header">
            <h5 class="modal-title">Facture {{ factureDetail.numero }}</h5>
            <button type="button" class="btn-close" @click="factureDetail = null"></button>
          </div>
          <div class="modal-body">
            <div class="row mb-3">
              <div class="col-md-6"><strong>Client :</strong> {{ getClientNom(factureDetail.clientId) }}</div>
              <div class="col-md-6"><strong>Vendeur :</strong> {{ getVendeurNom(factureDetail.vendeurId) }}</div>
              <div class="col-md-6"><strong>Date :</strong> {{ formatDate(factureDetail.date) }}</div>
              <div class="col-md-6"><strong>Devise :</strong> {{ displayDevise(factureDetail.devise) }}</div>
              <div class="col-md-6"><strong>Tarif :</strong> {{ factureDetail.tarif || '-' }}</div>
              <div class="col-md-6"><strong>Échéance :</strong> {{ getEcheanceLabel(factureDetail) }}</div>
              <div class="col-md-6"><strong>Paiement :</strong> 
                <span :class="getPaiementClass(factureDetail)">{{ getPaiementLabel(factureDetail) }}</span>
                <span v-if="factureDetail.statutPaiement === 'partiel'" class="badge bg-warning ms-2">Partiel</span>
              </div>
              <div class="col-md-6"><strong>Livraison :</strong> <span :class="getLivraisonClass(factureDetail)">{{ getLivraisonLabel(factureDetail) }}</span></div>
            </div>

            <h6>Lignes de facture</h6>
            <table class="table table-sm">
              <thead>
                <tr><th class="text-center">Conditionnement</th><th class="text-center">Quantité</th><th class="text-center">Prix unitaire</th><th class="text-center">Total</th></tr>
              </thead>
              <tbody>
                <tr v-for="l in factureLignes" :key="l.id">
                  <td class="text-center">{{ l.libelle || getConditionnementNom(l.conditionnementId) }}</td>
                  <td class="text-center">{{ l.quantite }}</td>
                  <td class="text-center">{{ formatMontant(l.prixUnitaire, factureDetail.devise) }}</td>
                  <td class="text-center">{{ formatMontant(l.prixTotal, factureDetail.devise) }}</td>
                </tr>
              </tbody>
            </table>

            <div class="text-end">
              <p><strong>Sous-total :</strong> {{ formatMontant(sousTotalDetail, factureDetail.devise) }} {{ displayDevise(factureDetail.devise) }}</p>
              <p><strong>Remise :</strong>
                <template v-if="factureDetail.remiseType === 'percent'">
                  {{ factureDetail.remise }}% ({{ formatMontant(remiseMontantDetail, factureDetail.devise) }} {{ displayDevise(factureDetail.devise) }})
                </template>
                <template v-else>
                  {{ formatMontant(factureDetail.remise || factureDetail.remiseMontant || 0, factureDetail.devise) }} {{ displayDevise(factureDetail.devise) }}
                </template>
              </p>
              <p><strong>Total :</strong> {{ formatMontant(factureDetail.totalHT, factureDetail.devise) }} {{ displayDevise(factureDetail.devise) }}</p>
            </div>

            <div class="mt-4">
              <h6>Paiements enregistrés</h6>
              <table class="table table-sm">
                <thead>
                  <tr>
                    <th class="text-center">Date</th>
                    <th class="text-center">Montant payé</th>
                    <th class="text-center">Équivalent {{ displayDevise(factureDetail.devise) }}</th>
                    <th class="text-center">Justificatif</th>
                    <th class="text-center">Semaine caisse</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="p in paiementsFacture" :key="p.id">
                    <td class="text-center">{{ formatDate(p.date) }}</td>
                    <td class="text-center">{{ formatMontant(p.montant, p.devise) }} {{ displayDevise(p.devise) }}</td>
                    <td class="text-center">{{ formatMontant(p.montantConverti, factureDetail.devise) }} {{ displayDevise(factureDetail.devise) }}</td>
                    <td class="text-center">{{ p.justificatif || '-' }}</td>
                    <td class="text-center">{{ getSemaineCaisse(p.semaineId) }}</td>
                  </tr>
                  <tr v-if="paiementsFacture.length === 0">
                    <td colspan="5" class="text-center">Aucun paiement enregistré</td>
                  </tr>
                </tbody>
              </table>
              <p><strong>Total payé :</strong> {{ formatMontant(totalPaye, factureDetail.devise) }} {{ displayDevise(factureDetail.devise) }} / {{ formatMontant(factureDetail.totalHT, factureDetail.devise) }} {{ displayDevise(factureDetail.devise) }}</p>
              <p v-if="factureDetail.statutPaiement === 'partiel'" class="text-warning">
                <i class="bi bi-exclamation-triangle"></i> Paiement partiel – reste {{ formatMontant(factureDetail.totalHT - totalPaye, factureDetail.devise) }} {{ displayDevise(factureDetail.devise) }}
              </p>
            </div>

          </div>
          <div class="modal-footer">
            <button class="btn btn-secondary" @click="factureDetail = null">Fermer</button>
          </div>
        </div>
      </div>
    </div>

    <!-- Modal de sélection des lots (création/modification BL) -->
    <div v-if="factureBLOpen" class="modal" style="display: block; background: rgba(0,0,0,0.5);">
      <div class="modal-dialog modal-lg">
        <div class="modal-content">
          <div class="modal-header">
            <h5 class="modal-title">{{ blEnCreation ? 'Créer le bon de livraison' : 'Modifier le bon de livraison' }} - Facture {{ factureCourante?.numero }}</h5>
            <button type="button" class="btn-close" @click="factureBLOpen = false"></button>
          </div>
          <div class="modal-body">
            <p>Sélectionnez les lots à livrer pour chaque ligne:</p>
            <table class="table table-bordered">
              <thead>
                <tr>
                  <th>Conditionnement</th>
                  <th class="text-end">Qté facturée</th>
                  <th>Lot</th>
                  <th class="text-end">Quantité</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                <template v-for="(ligne, idx) in lignesBL" :key="idx">
                  <tr v-for="(lot, lotIdx) in ligne.lots" :key="lotIdx">
                    <td v-if="lotIdx === 0" :rowspan="ligne.lots.length" class="text-start align-top">{{ getConditionnementNom(ligne.conditionnementId) }}</td>
                    <td v-if="lotIdx === 0" :rowspan="ligne.lots.length" class="text-end align-top">{{ ligne.quantiteFacturee }}</td>
                    <td class="text-start">
                      <select class="form-select form-select-sm" v-model="lot.lotId" required>
                        <option value="">-- Choisir un lot --</option>
                        <option v-for="l in lotsDisponibles(ligne.conditionnementId)" :key="l.id" :value="l.id">
                          {{ l.numero }} (stock: {{ l.stockDisponible }})
                        </option>
                      </select>
                    </td>
                    <td class="text-end">
                      <input type="number" class="form-control form-control-sm text-end" v-model.number="lot.quantite" min="1" :max="ligne.quantiteFacturee">
                    </td>
                    <td class="text-center">
                      <button v-if="ligne.lots.length > 1" class="btn btn-sm btn-danger" @click="supprimerLotBL(ligne, lotIdx)">×</button>
                    </td>
                  </tr>
                  <tr>
                    <td colspan="3" class="text-end">
                      <button type="button" class="btn btn-sm btn-outline-primary" @click="ajouterLotBL(ligne)">+ Ajouter un lot</button>
                    </td>
                    <td colspan="2" class="text-end">
                      <small :class="resteAVentiler(ligne) !== 0 ? 'text-danger fw-bold' : 'text-muted'">Reste à ventiler : {{ resteAVentiler(ligne) }}</small>
                    </td>
                  </tr>
                </template>
              </tbody>
            </table>
          </div>
          <div class="modal-footer">
            <button class="btn btn-secondary" @click="factureBLOpen = false">Annuler</button>
            <button class="btn btn-success" @click="enregistrerBL">Enregistrer</button>
          </div>
        </div>
      </div>
    </div>

    <!-- Modal de confirmation de livraison -->
    <div v-if="factureConfirmation" class="modal" style="display: block; background: rgba(0,0,0,0.5);">
      <div class="modal-dialog">
        <div class="modal-content">
          <div class="modal-header">
            <h5 class="modal-title">Confirmer la livraison</h5>
            <button type="button" class="btn-close" @click="factureConfirmation = null"></button>
          </div>
          <div class="modal-body">
            <p>Facture {{ factureConfirmation.numero }}</p>
            <div class="mb-3">
              <label>Date de livraison</label>
              <input type="date" class="form-control" v-model="dateLivraison" required>
            </div>
          </div>
          <div class="modal-footer">
            <button class="btn btn-secondary" @click="factureConfirmation = null">Annuler</button>
            <button class="btn btn-success" @click="validerLivraison">Confirmer</button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { db } from '../db';
import apiService from '../services/api';
import { hasPermission } from '../utils/permissions';
import { totalPayeFacture, convertToFactureCurrency } from '../utils/taux';
import notificationService from '../services/notificationService';

export default {
  name: 'Factures',
  data() {
    return {
      showForm: false,
      clients: [],
      vendeurs: [],
      sites: [],
      conditionnements: [],          // remplace typesContenants
      tarifs: [],
      factures: [],
      paiementsFacture: [],
      totalPaye: 0,
      semainesCaisse: [],
      factureLignes: [],
      factureDetail: null,
      factureBLOpen: false,
      factureConfirmation: null,
      factureCourante: null,
      lignesBL: [],
      blEnCreation: true,
      dateLivraison: new Date().toISOString().slice(0, 10),
      triColonne: 'numero',
      triOrdre: 'desc',
      stocksCache: [],
      lotsCache: [],
      coordonnees: { nom: '', adresse: '', telephone: '', email: '', logo: '', legalInfo: '' },
      factureEnEdition: null,
      quantitesVerrouillees: false,
      syncingConsignes: false,
      typeFacture: ['huile', 'autre'].includes(this.$route?.query?.tab) ? this.$route.query.tab : 'huile',
      nouvelleFactureAutre: {
        clientId: '',
        posteBudgetaireId: '',
        date: new Date().toISOString().slice(0, 10),
        devise: 'USD',
        echeance: 'livraison',
        lignes: []
      },
      nouvelleFacture: {
        clientId: '',
        pointDeVenteId: '',
        contactFactureId: '',
        vendeurId: '',
        siteId: '',
        date: new Date().toISOString().slice(0, 10),
        devise: 'USD',
        tarif: '',
        echeance: 'livraison',
        remiseType: 'amount',
        remiseMontant: 0,
        lignes: []
      },

      articlesFourniture: [],       // pour les retours de conditionnements
      conditionnementComposants: [], // pour retrouver l'article contenant_vide
      stocksFournitures: [],        // pour ajuster les retours
    };
  },
  computed: {
    tarifsFiltres() {
      return this.tarifs.filter(t => t.devise === this.nouvelleFacture.devise);
    },
    sousTotal() {
      return this.nouvelleFacture.lignes.reduce((acc, l) => acc + (l.prixTotal || 0), 0);
    },
    remiseValeur() {
      if (this.nouvelleFacture.remiseType === 'percent')
        return this.sousTotal * (this.nouvelleFacture.remiseMontant / 100);
      else
        return this.nouvelleFacture.remiseMontant || 0;
    },
    totalTTC() {
      return this.sousTotal - this.remiseValeur;
    },
    postesAutres() {
      return this.postesBudgetaires.filter(p => p.typeFacturation === 'autre' && p.actif);
    },
    totalAutre() {
      return this.nouvelleFactureAutre.lignes.reduce((s, l) => s + (l.quantite || 0) * (l.prixUnitaire || 0), 0);
    },
    sousTotalDetail() {
      return this.factureLignes.reduce((acc, l) => acc + l.prixTotal, 0);
    },
    remiseMontantDetail() {
      if (!this.factureDetail) return 0;
      if (this.factureDetail.remiseType === 'percent') {
        return this.sousTotalDetail * (this.factureDetail.remise / 100);
      }
      return this.factureDetail.remise || this.factureDetail.remiseMontant || 0;
    },
    pointsDeVenteClient() {
      const client = this.clients.find(c => c.id === this.nouvelleFacture.clientId);
      return (client?.adressesLivraison || []).filter(p => p.actif !== false);
    },
    contactsPourPdvSelectionne() {
      const pdvId = this.nouvelleFacture.pointDeVenteId;
      if (!pdvId) return [];
      const client = this.clients.find(c => c.id === this.nouvelleFacture.clientId);
      if (!client) return [];
      const adresse = (client.adressesLivraison || []).find(a => a.id === pdvId);
      if (!adresse) return [];
      const ids = adresse.contactIds || [];
      return (client.contacts || []).filter(c => ids.includes(c.id));
    },
    contactObligatoire() {
      return this.contactsPourPdvSelectionne.length > 0;
    },
    adresseLivraisonObligatoire() {
      return this.pointsDeVenteClient.length > 0;
    },
    adresseLivraisonUnique() {
      return this.pointsDeVenteClient.length === 1;
    },
    contactLivraisonUnique() {
      return this.contactsPourPdvSelectionne.length === 1;
    },
    clientResponsableInfo() {
      const client = this.clients.find(c => c.id === this.nouvelleFacture.clientId);
      if (!client?.responsableId) return null;
      const u = this.vendeurs.find(v => v.id === client.responsableId);
      return u ? u.nom : null;
    },
    clientsVisibles() {
      const user = JSON.parse(localStorage.getItem('currentUser') || '{}');
      const cg = user.clientGroups;
      const bypass = !cg || Object.keys(cg).length === 0 || cg['*'] === 'ecriture' || cg['*'] === 'lecture';
      if (bypass) return this.clients;
      return this.clients.filter(c =>
        c.responsableId === user.id ||
        (c.responsableId && cg[c.responsableId] && cg[c.responsableId] !== 'aucun')
      );
    },
    facturesTriees() {
      let result = [...this.facturesFiltrees];
      const colonne = this.triColonne;
      const ordre = this.triOrdre;

      if (colonne === 'clientNom') {
        result.sort((a, b) => {
          const nomA = this.getClientNom(a.clientId);
          const nomB = this.getClientNom(b.clientId);
          return ordre === 'asc' ? nomA.localeCompare(nomB) : nomB.localeCompare(nomA);
        });
      } else if (colonne === 'vendeurNom') {
        result.sort((a, b) => {
          const nomA = this.getVendeurNom(a.vendeurId);
          const nomB = this.getVendeurNom(b.vendeurId);
          return ordre === 'asc' ? nomA.localeCompare(nomB) : nomB.localeCompare(nomA);
        });
      } else if (colonne === 'statutPaiement') {
        result.sort((a, b) => {
          const labelA = this.getPaiementLabel(a);
          const labelB = this.getPaiementLabel(b);
          return ordre === 'asc' ? labelA.localeCompare(labelB) : labelB.localeCompare(labelA);
        });
      } else if (colonne === 'statutLivraison') {
        result.sort((a, b) => {
          const labelA = this.getLivraisonLabel(a);
          const labelB = this.getLivraisonLabel(b);
          return ordre === 'asc' ? labelA.localeCompare(labelB) : labelB.localeCompare(labelA);
        });
      } else {
        result.sort((a, b) => {
          let valA = a[colonne];
          let valB = b[colonne];
          if (colonne === 'date') { valA = new Date(valA); valB = new Date(valB); }
          if (colonne === 'totalHT') { valA = valA || 0; valB = valB || 0; }
          if (ordre === 'asc') return valA > valB ? 1 : -1;
          else return valA < valB ? 1 : -1;
        });
      }
      return result;
    },
    facturesFiltrees() {
      const user = JSON.parse(localStorage.getItem('currentUser') || '{}');
      const cg = user.clientGroups;
      const bypass = !cg || Object.keys(cg).length === 0 || cg['*'] === 'ecriture' || cg['*'] === 'lecture';

      return this.factures.filter(f => {
        // Filtre type
        if (this.typeFacture === 'autre' && f.typeFacture !== 'autre') return false;
        if (this.typeFacture !== 'autre' && f.typeFacture === 'autre') return false;
        // Filtre clientGroups
        if (bypass) return true;
        const client = this.clients.find(c => c.id === f.clientId);
        if (!client) return false;
        if (client.responsableId === user.id) return true;
        if (client.responsableId && cg[client.responsableId] && cg[client.responsableId] !== 'aucun') return true;
        return false;
      });
    }
  },
  watch: {
    'nouvelleFacture.lignes': {
      deep: true,
      handler() {
        if (this.syncingConsignes) return;
        this.syncConsigneLines();
      }
    },
    typeFacture(val) {
      if (this.$route.query.tab !== val) {
        this.$router.replace({ query: { ...this.$route.query, tab: val } });
      }
    },
  },

  async mounted() {
    const user = JSON.parse(localStorage.getItem('currentUser') || '{}');
    const peutAcceder = await hasPermission(user, 'factures', 'lecture');
    if (!peutAcceder) {
      this.$router.push('/');
      return;
    }
    await this.chargerDonnees();
    await this.chargerCacheStocksLots();
    const coordsReg = await db.reglages.where('cle').equals('coordonnees').first();
    if (coordsReg) this.coordonnees = coordsReg.valeur;

    this.semainesCaisse = await db.semaines_caisse.toArray() || [];
    this.conditionnements = await db.conditionnements.toArray();
    // Charger les données de fournitures pour les retours
    this.articlesFourniture = await db.articles_fourniture.toArray();
    this.conditionnementComposants = await db.conditionnement_composants.toArray();
    this.stocksFournitures = await db.stocks_fournitures.toArray();

    // ✅ Ouvrir automatiquement une facture demandée depuis Clients.vue (?voir=<id>)
    const voirId = this.$route.query.voir;
    if (voirId) {
      const facture = this.factures.find(f => f.id === voirId);
      if (facture) {
        this.typeFacture = facture.typeFacture === 'autre' ? 'autre' : 'huile';
        await this.voirFacture(voirId);
      }
      // Nettoyer l'URL : retire `voir` mais préserve `tab` (onglet actif)
      this.$router.replace({ query: { tab: this.typeFacture } });
    }
  },
  methods: {
    // ===================== CHARGEMENT =====================
    async chargerDonnees() {
      this.clients = await db.clients.toArray() || [];
      const utilisateurs = await db.utilisateurs.toArray() || [];
      const vendeursFiltres = [];
      for (const u of utilisateurs) {
        if (await hasPermission(u, 'clients', 'ecriture')) {
          vendeursFiltres.push(u);
        }
      }
      this.vendeurs = vendeursFiltres;
      this.sites = await db.sites.toArray() || [];
      this.conditionnements = await db.conditionnements.toArray() || [];
      this.tarifs = await db.tarifs.toArray() || [];
      this.factures = await db.factures.toArray() || [];
      this.postesBudgetaires = await db.postes_budgetaires.toArray();
    },
    async chargerCacheStocksLots() {
      this.stocksCache = await db.stocks.toArray() || [];
      this.lotsCache = await db.lots.toArray() || [];
    },

    // ===================== FORMATTAGE =====================
    formatMontant(montant, devise) {
      if (montant === undefined || montant === null) return '0';
      const d = String(devise || '').trim().toUpperCase();
      if (d === 'CDF' || d === 'FC') {
        let formatted = new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 0, useGrouping: true }).format(Math.round(montant));
        return formatted.replace(/\s/g, "'");
      } else {
        let formatted = new Intl.NumberFormat('fr-FR', { minimumFractionDigits: 1, maximumFractionDigits: 1, useGrouping: true }).format(montant);
        return formatted.replace(/\s/g, "'");
      }
    },
    formatDate(dateString) {
      if (!dateString) return '';
      return new Date(dateString).toLocaleDateString('fr-FR');
    },
    displayDevise(devise) {
      const d = String(devise || '').trim().toUpperCase();
      if (d === 'FC' || d === 'CDF') return 'CDF';
      if (d === 'US$' || d === 'USD' || d === 'US') return 'USD';
      return devise || '';
    },

    // ===================== GESTION LIGNES =====================
    onDeviseChange() {
      this.nouvelleFacture.tarif = '';
    },
    onClientChange() {
      // ✅ On mémorise les valeurs courantes pour les préserver si elles
      //    restent valides (cas d'un chargement en modification où ce
      //    handler pourrait être déclenché par la réactivité de Vue).
      const ancienPdvId = this.nouvelleFacture.pointDeVenteId;
      const ancienContactId = this.nouvelleFacture.contactFactureId;

      this.nouvelleFacture.pointDeVenteId = '';
      this.nouvelleFacture.contactFactureId = '';

      // Pré-remplir vendeur avec le responsable du client
      const client = this.clients.find(c => c.id === this.nouvelleFacture.clientId);
      if (client?.responsableId && this.vendeurs.some(v => v.id === client.responsableId)) {
        this.nouvelleFacture.vendeurId = client.responsableId;
      }

      // Auto-sélection si unique
      const pdvs = this.pointsDeVenteClient;
      if (pdvs.length === 1) {
        this.nouvelleFacture.pointDeVenteId = pdvs[0].id;
        this.onPdvChange();
        return;
      }

      // Sinon, préserver l'ancien pdv s'il est toujours valide
      if (ancienPdvId && pdvs.some(p => p.id === ancienPdvId)) {
        this.nouvelleFacture.pointDeVenteId = ancienPdvId;
        // Et préserver le contact s'il reste valide pour ce pdv
        const contacts = this.contactsPourPdvSelectionne;
        if (ancienContactId && contacts.some(c => c.id === ancienContactId)) {
          this.nouvelleFacture.contactFactureId = ancienContactId;
        }
      }
    },
    onPdvChange() {
      // ✅ On mémorise le contact courant pour le préserver s'il reste valide
      //    (cas d'un chargement en modification).
      const ancienContactId = this.nouvelleFacture.contactFactureId;

      this.nouvelleFacture.contactFactureId = '';

      const contacts = this.contactsPourPdvSelectionne;
      if (contacts.length === 1) {
        this.nouvelleFacture.contactFactureId = contacts[0].id;
        return;
      }

      // Préserver l'ancien contact s'il est encore attaché à ce pdv
      if (ancienContactId && contacts.some(c => c.id === ancienContactId)) {
        this.nouvelleFacture.contactFactureId = ancienContactId;
      }
    },
    getNomPointDeVente(id) {
      const pdv = this.pointsDeVenteClient.find(p => p.id === id);
      return pdv ? pdv.nom : '-';
    },
    getNomContact(id) {
      const client = this.clients.find(c => c.id === this.nouvelleFacture.clientId);
      const c = (client?.contacts || []).find(x => x.id === id);
      return c ? `${c.nom}${c.fonction ? ' (' + c.fonction + ')' : ''}` : '-';
    },
    getConditionnementNom(id) {
      const cond = this.conditionnements.find(c => c.id === id);
      return cond ? cond.nom : '-';
    },
    isConditionnementRetournable(id) {
      const cond = this.conditionnements.find(c => c.id === id);
      return !!(cond && cond.retour_possible);
    },
    majPrixUnitaire(ligne) {
      if (!this.nouvelleFacture.tarif) return;
      const tarif = this.tarifs.find(t => t.code === this.nouvelleFacture.tarif);
      if (!tarif || !tarif.prixParConditionnement) return;
      ligne.prixUnitaire = tarif.prixParConditionnement[ligne.conditionnementId] || 0;
      this.calculerTotalLigne(ligne);
    },
    calculerTotalLigne(ligne) {
      ligne.prixTotal = ligne.quantite * ligne.prixUnitaire;
    },
    ajouterLigneFacture() {
      if (this.quantitesVerrouillees) return;
      this.nouvelleFacture.lignes.push({
        conditionnementId: '',
        quantite: 1,
        prixUnitaire: 0,
        prixTotal: 0,
        retourAttendu: false,
        estConsigne: false
      });
    },
    syncConsigneLines() {
      this.syncingConsignes = true;
      try {
        const needed = new Map();
        for (const l of this.nouvelleFacture.lignes) {
          if (l.estConsigne) continue;
          if (!l.conditionnementId) continue;
          const cond = this.conditionnements.find(c => c.id === l.conditionnementId);
          if (!cond || !cond.retour_possible) continue;
          if (l.retourAttendu) continue;
          const qty = l.quantite || 0;
          if (qty <= 0) continue;
          needed.set(l.conditionnementId, (needed.get(l.conditionnementId) || 0) + qty);
        }
        for (let i = this.nouvelleFacture.lignes.length - 1; i >= 0; i--) {
          const l = this.nouvelleFacture.lignes[i];
          if (!l.estConsigne) continue;
          if (!needed.has(l.conditionnementId)) {
            this.nouvelleFacture.lignes.splice(i, 1);
          } else {
            const target = needed.get(l.conditionnementId);
            if (l.quantite !== target) {
              l.quantite = target;
              l.prixTotal = (l.prixUnitaire || 0) * target;
            }
            needed.delete(l.conditionnementId);
          }
        }
        for (const [condId, qty] of needed) {
          this.nouvelleFacture.lignes.push({
            conditionnementId: condId,
            quantite: qty,
            prixUnitaire: 0,
            prixTotal: 0,
            retourAttendu: false,
            estConsigne: true
          });
        }
      } finally {
        this.$nextTick(() => { this.syncingConsignes = false; });
      }
    },
    supprimerLigneFacture(idx) {
      if (this.quantitesVerrouillees) return;
      this.nouvelleFacture.lignes.splice(idx, 1);
    },

    // ===================== SAUVEGARDE FACTURE =====================
    onTarifChange() {
      // Si on passe à "aucun", on vide les prix pour saisie manuelle
      if (!this.nouvelleFacture.tarif) {
        this.nouvelleFacture.lignes.forEach(l => { l.prixUnitaire = 0; l.prixTotal = 0; });
      } else {
        // Sinon on applique les prix du tarif
        this.nouvelleFacture.lignes.forEach(l => this.majPrixUnitaire(l));
      }
    },

    async sauvegarderFacture() {
      // Validation des lignes
      for (let ligne of this.nouvelleFacture.lignes) {
        if (!ligne.conditionnementId || ligne.quantite <= 0) {
          alert('Veuillez remplir toutes les lignes avec une quantité > 0');
          return;
        }
        if (!ligne.estConsigne && ligne.prixUnitaire <= 0) {
          alert('Veuillez saisir un prix unitaire > 0 pour toutes les lignes (choisissez un tarif ou saisissez manuellement).');
          return;
        }
      }
      const annee = new Date(this.nouvelleFacture.date).getFullYear().toString().slice(-2);
      // Numérotation corrigée : ne compter que les factures "huile" de l'année (pas les "autre")
      const facturesHuileAnnee = this.factures.filter(f =>
        f.typeFacture !== 'autre' && f.date &&
        new Date(f.date).getFullYear().toString().slice(-2) === annee
      );
      const count = (this.factureEnEdition
        ? facturesHuileAnnee.filter(f => f.id !== this.factureEnEdition).length
        : facturesHuileAnnee.length) + 1;
      const numero = `F${count.toString().padStart(2, '0')}/${annee}`;
      const totalHT = this.totalTTC;
      const dateEcheance = this.calculerDateEcheance(this.nouvelleFacture.date, this.nouvelleFacture.echeance);
      const factureData = {
        numero,
        date: this.nouvelleFacture.date,
        echeance: this.nouvelleFacture.echeance,
        dateEcheance,
        clientId: this.nouvelleFacture.clientId,
        pointDeVenteId: this.nouvelleFacture.pointDeVenteId || null,
        contactFactureId: this.nouvelleFacture.contactFactureId || null,
        vendeurId: this.nouvelleFacture.vendeurId,
        siteId: this.nouvelleFacture.siteId,
        devise: this.nouvelleFacture.devise,
        tarif: this.nouvelleFacture.tarif,
        remise: this.nouvelleFacture.remiseType === 'percent' ? this.nouvelleFacture.remiseMontant : 0,
        remiseMontant: this.nouvelleFacture.remiseType === 'amount' ? this.nouvelleFacture.remiseMontant : 0,
        remiseType: this.nouvelleFacture.remiseType,
        totalHT,
        typeFacture: 'huile',
        statutLivraison: 'a_livrer',
        statutPaiement: 'en_attente',
        blSelectionne: false,
        dateLivraison: null,
        datePaiement: null,
        notes: '',
        dateCreation: new Date().toISOString()
      };
      // Préserver l'état existant lors d'une édition (ne pas écraser livraison/paiement)
      if (this.factureEnEdition) {
        const existante = await db.factures.get(this.factureEnEdition);
        if (existante) {
          factureData.statutLivraison = existante.statutLivraison;
          factureData.statutPaiement = existante.statutPaiement;
          factureData.blSelectionne = existante.blSelectionne;
          factureData.dateLivraison = existante.dateLivraison;
          factureData.datePaiement = existante.datePaiement;
          factureData.bonLivraisonId = existante.bonLivraisonId;
          factureData.dateCreation = existante.dateCreation;
          factureData.notes = existante.notes || '';
        }
      }
      try {
        let factureId;
        if (this.factureEnEdition) {
          factureId = this.factureEnEdition;
          
          // --- STRATÉGIE A : VERROU OPTIMISTE ---
          // On utilise la date mémorisée à l'OUVERTURE du formulaire (dans modifierFacture).
          // Ne PAS relire la DB ici, sinon une synchro intervenue entre-temps
          // ferait croire à tort qu'il n'y a pas de conflit.
          factureData.updatedAt = this.nouvelleFacture.updatedAt;

          try {
            await apiService.modifier('factures', factureId, factureData, { audit: true });
          } catch (error) {
            if (error.message === 'CONFLIT') {
              // 🚨 Conflit détecté par le serveur
              const forcer = confirm(
                "⚠️ Conflit détecté !\n\n" +
                "Cette facture a été modifiée par un autre utilisateur pendant que vous l'éditiez.\n\n" +
                "Voulez-vous écraser sa version avec la vôtre ? (Annuler pour abandonner vos modifications)"
              );
              
              if (!forcer) return; // L'utilisateur abandonne

              // L'utilisateur force : on récupère la version la plus récente du serveur pour avoir son "updatedAt"
              try {
                const res = await apiService.api.get(`factures/${factureId}`);
                factureData.updatedAt = res.data.updatedAt;
                await apiService.modifier('factures', factureId, factureData, { audit: true });
              } catch (e) {
                alert("Impossible de récupérer la version serveur. Veuillez réessayer.");
                return;
              }
            } else {
              throw error; // Autre erreur (réseau, etc.)
            }
          }
          // ---------------------------------------

          if (factureData.statutLivraison === 'livrée') {
            // Facture livrée : quantités et conditionnements verrouillés.
            // On met à jour uniquement les prix des lignes existantes (via leur id).
            for (let ligne of this.nouvelleFacture.lignes) {
              if (!ligne.id) continue; // ignore toute ligne ajoutée frauduleusement
              await apiService.modifier('facture_lignes', ligne.id, {
                prixUnitaire: ligne.prixUnitaire,
                prixTotal: ligne.prixTotal
              }, { audit: true });
            }
          } else {
            await db.facture_lignes.where('factureId').equals(factureId).delete();
            for (let ligne of this.nouvelleFacture.lignes) {
              const ligneData = {
                factureId,
                conditionnementId: ligne.conditionnementId,
                quantite: ligne.quantite,
                prixUnitaire: ligne.prixUnitaire,
                prixTotal: ligne.prixTotal,
                remiseLigne: 0,
                retourAttendu: !!ligne.retourAttendu
              };
              if (ligne.estConsigne) {
                const cond = this.conditionnements.find(c => c.id === ligne.conditionnementId);
                ligneData.estConsigne = true;
                ligneData.libelle = `Consigne ${cond ? cond.nom : ''}`.trim();
              }
              await apiService.ajouter('facture_lignes', ligneData);
            }
          }
          alert('Facture modifiée');
          this.factureEnEdition = null;
        } else {
          factureId = await apiService.ajouter('factures', factureData, { audit: true });
          for (let ligne of this.nouvelleFacture.lignes) {
            const ligneData = {
              factureId,
              conditionnementId: ligne.conditionnementId,
              quantite: ligne.quantite,
              prixUnitaire: ligne.prixUnitaire,
              prixTotal: ligne.prixTotal,
              remiseLigne: 0,
              retourAttendu: !!ligne.retourAttendu
            };
            if (ligne.estConsigne) {
              const cond = this.conditionnements.find(c => c.id === ligne.conditionnementId);
              ligneData.estConsigne = true;
              ligneData.libelle = `Consigne ${cond ? cond.nom : ''}`.trim();
            }
            await apiService.ajouter('facture_lignes', ligneData);
          }
          // BL brouillon
          const blNumero = `BL${count.toString().padStart(2, '0')}/${annee}`;
          const blData = {
            numero: blNumero,
            factureId,
            date: this.nouvelleFacture.date,
            siteId: this.nouvelleFacture.siteId,
            statut: 'brouillon',
            vendeurId: this.nouvelleFacture.vendeurId,
            superviseurValidation: null,
            notes: ''
          };
          const blId = await apiService.ajouter('bons_livraison', blData);
          for (let ligne of this.nouvelleFacture.lignes) {
            if (ligne.estConsigne) continue;
            await apiService.ajouter('bl_lignes', {
              blId,
              lotId: null,
              conditionnementId: ligne.conditionnementId,
              quantiteLivree: ligne.quantite
            });
          }
          await apiService.modifier('factures', factureId, { bonLivraisonId: blId });
          // Notification
          const client = this.clients.find(c => c.id === this.nouvelleFacture.clientId);
          await notificationService.envoyerMessageSysteme('nouvelle_facture', {
            numero: numero,
            client: client?.nom || 'Inconnu',
            total: totalHT,
            devise: this.nouvelleFacture.devise
          }, this.nouvelleFacture.vendeurId);
          alert('Facture créée');
        }
        await this.chargerDonnees();
        this.resetFormulaire();
        this.showForm = false;
      } catch (error) {
        console.error(error);
        alert('Erreur');
      }
    },
    ouvrirNouvelleFacture() {
      // ✅ Force un formulaire vierge, même si un précédent formulaire
      //    (création ou édition) avait été abandonné sans reset.
      this.resetFormulaire();
      this.showForm = true;
    },
    ouvrirNouvelleFactureAutre() {
      this.nouvelleFactureAutre = {
        clientId: '',
        posteBudgetaireId: '',
        date: new Date().toISOString().slice(0, 10),
        devise: 'USD',
        echeance: 'livraison',
        lignes: []
      };
      this.showForm = true;
    },
    resetFormulaire() {
      this.nouvelleFacture = {
        clientId: '',
        pointDeVenteId: '',
        contactFactureId: '',
        vendeurId: '',
        siteId: '',
        date: new Date().toISOString().slice(0, 10),
        devise: 'USD',
        tarif: '',
        echeance: 'livraison',
        remiseType: 'amount',
        remiseMontant: 0,
        updatedAt: null,
        lignes: []
      };
      this.factureEnEdition = null;
      this.quantitesVerrouillees = false;
    },
    calculerDateEcheance(dateFacture, echeance) {
      if (echeance === 'livraison') return null;
      const d = new Date(dateFacture);
      const jours = parseInt(echeance);
      d.setDate(d.getDate() + jours);
      return d.toISOString().slice(0, 10);
    },

    // ===================== MODIFICATION / SUPPRESSION =====================
    async modifierFacture(id) {
      const facture = await db.factures.get(id);
      if (!facture) return;
      const lignes = await db.facture_lignes.where('factureId').equals(id).toArray();
      this.nouvelleFacture = {
        clientId: facture.clientId,
        pointDeVenteId: facture.pointDeVenteId || '',
        contactFactureId: facture.contactFactureId || '',
        vendeurId: facture.vendeurId,
        siteId: facture.siteId,
        date: facture.date,
        devise: facture.devise,
        tarif: facture.tarif,
        echeance: facture.echeance,
        remiseType: facture.remiseType || 'amount',
        remiseMontant: facture.remiseType === 'percent' ? facture.remise : facture.remiseMontant,
        updatedAt: facture.updatedAt || null,   // ← On conserve la date d'ouverture
        lignes: lignes.map(l => ({
          id: l.id,
          conditionnementId: l.conditionnementId,
          quantite: l.quantite,
          prixUnitaire: l.prixUnitaire,
          prixTotal: l.prixTotal,
          retourAttendu: !!l.retourAttendu,
          estConsigne: !!l.estConsigne || (l.libelle && l.libelle.startsWith('Consigne '))
        }))
      };
      this.quantitesVerrouillees = facture.statutLivraison === 'livrée';
      this.quantitesVerrouillees = facture.statutLivraison === 'livrée';
      this.factureEnEdition = id;
      this.showForm = true;
      this.$nextTick(() => {
        // ✅ Après le rendu, on ré-applique explicitement pdv/contact au cas
        //    où les handlers @change les auraient effacés pendant la réactivité.
        this.nouvelleFacture.pointDeVenteId = facture.pointDeVenteId || '';
        this.nouvelleFacture.contactFactureId = facture.contactFactureId || '';
        this.$refs.formulaireFacture?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    },
    annulerEdition() {
      this.resetFormulaire();
      this.showForm = false;
    },
    async supprimerFacture(id) {
      const facture = await db.factures.get(id);
      if (!facture) return;
      if (facture.statutLivraison === 'livrée') {
        alert('Cette facture a déjà été livrée. Vous devez d\'abord annuler la livraison avant de pouvoir la supprimer.');
        return;
      }
      const paiements = await db.mouvementsCaisse.where({ factureId: id, type: 'entree', status: 'validé' }).toArray();
      if (paiements.length > 0) {
        alert('Cette facture a des paiements enregistrés. Supprimez d\'abord les paiements dans la caisse avant de supprimer la facture.');
        return;
      }
      if (!confirm('Supprimer cette facture ?')) return;
      try {
        if (facture.bonLivraisonId) {
          await apiService.supprimer('bons_livraison', facture.bonLivraisonId);
          await db.bl_lignes.where('blId').equals(facture.bonLivraisonId).delete();
        }
        await apiService.supprimer('factures', id, { audit: true });
        await db.facture_lignes.where('factureId').equals(id).delete();
        await this.chargerDonnees();
        alert('Facture supprimée');
      } catch (error) {
        console.error(error);
        alert('Erreur lors de la suppression');
      }
    },

    // ===================== BON DE LIVRAISON =====================
    async _chargerLignesBL(factureId) {
      const facture = await db.factures.get(factureId);
      if (!facture || !facture.bonLivraisonId) return null;
      const bl = await db.bons_livraison.get(facture.bonLivraisonId);
      const blLignes = await db.bl_lignes.where('blId').equals(bl.id).toArray();
      const factureLignes = await db.facture_lignes.where('factureId').equals(factureId).toArray();
      const grouped = {};
      for (const blL of blLignes) {
        const condId = blL.conditionnementId;
        if (!grouped[condId]) {
          const factLigne = factureLignes.find(fl => fl.conditionnementId === condId && !fl.estConsigne && !(fl.libelle && fl.libelle.startsWith('Consigne ')));
          grouped[condId] = {
            conditionnementId: condId,
            quantiteFacturee: factLigne ? factLigne.quantite : 0,
            lots: []
          };
        }
        grouped[condId].lots.push({
          lotId: blL.lotId || '',
          quantite: blL.quantiteLivree || 0
        });
      }
      const lignes = Object.values(grouped);
      for (const l of lignes) {
        if (l.lots.length === 0) l.lots.push({ lotId: '', quantite: l.quantiteFacturee });
      }
      return { facture, bl, lignes };
    },
    async creerBL(factureId) {
      const res = await this._chargerLignesBL(factureId);
      if (!res) { alert('Aucun bon de livraison associé'); return; }
      if (res.bl.statut !== 'brouillon') {
        alert('Ce bon de livraison a déjà été traité');
        return;
      }
      this.lignesBL = res.lignes;
      this.factureCourante = res.facture;
      this.blEnCreation = true;
      this.factureBLOpen = true;
    },
    async modifierBL(factureId) {
      const res = await this._chargerLignesBL(factureId);
      if (!res) return;
      this.lignesBL = res.lignes;
      this.factureCourante = res.facture;
      this.blEnCreation = false;
      this.factureBLOpen = true;
    },
    ajouterLotBL(ligne) {
      ligne.lots.push({ lotId: '', quantite: 0 });
    },
    supprimerLotBL(ligne, idx) {
      if (ligne.lots.length > 1) ligne.lots.splice(idx, 1);
    },
    resteAVentiler(ligne) {
      const sum = (ligne.lots || []).reduce((s, l) => s + (l.quantite || 0), 0);
      return ligne.quantiteFacturee - sum;
    },
    async enregistrerBL() {
      for (const ligne of this.lignesBL) {
        if (!ligne.lots || ligne.lots.length === 0) {
          alert(`Aucun lot sélectionné pour ${this.getConditionnementNom(ligne.conditionnementId)}`);
          return;
        }
        for (const lot of ligne.lots) {
          if (!lot.lotId) {
            alert(`Veuillez sélectionner un lot pour chaque ligne (${this.getConditionnementNom(ligne.conditionnementId)})`);
            return;
          }
          if (!lot.quantite || lot.quantite <= 0) {
            alert(`Quantité invalide pour ${this.getConditionnementNom(ligne.conditionnementId)}`);
            return;
          }
        }
        if (this.resteAVentiler(ligne) !== 0) {
          alert(`La somme des quantités par lot doit être égale à ${ligne.quantiteFacturee} pour ${this.getConditionnementNom(ligne.conditionnementId)}`);
          return;
        }
      }
      try {
        const blId = this.factureCourante.bonLivraisonId;
        await db.bl_lignes.where('blId').equals(blId).delete();
        for (const ligne of this.lignesBL) {
          for (const lot of ligne.lots) {
            await apiService.ajouter('bl_lignes', {
              id: crypto.randomUUID(),
              blId,
              lotId: lot.lotId,
              conditionnementId: ligne.conditionnementId,
              quantiteLivree: lot.quantite
            });
          }
        }
        await apiService.modifier('factures', this.factureCourante.id, { blSelectionne: true }, { audit: true });
        await this.chargerDonnees();
        this.factureBLOpen = false;
        alert(this.blEnCreation ? 'Bon de livraison créé' : 'Bon de livraison modifié');
      } catch (error) {
        console.error(error);
        alert('Erreur');
      }
    },

    // ===================== LIVRAISON =====================
    async confirmerLivraison(factureId) {
      const facture = await db.factures.get(factureId);
      if (!facture) return;
      this.factureConfirmation = facture;
      this.dateLivraison = new Date().toISOString().slice(0, 10);
    },
    async validerLivraison() {
      const facture = this.factureConfirmation;
      const bl = await db.bons_livraison.get(facture.bonLivraisonId);
      const blLignes = await db.bl_lignes.where('blId').equals(bl.id).toArray();
      try {
        for (let ligne of blLignes) {
          await this.modifierStock(facture.siteId, ligne.lotId, ligne.conditionnementId, -ligne.quantiteLivree);
        }
        await apiService.modifier('bons_livraison', bl.id, { statut: 'livré' });
        const updateData = {
          statutLivraison: 'livrée',
          dateLivraison: this.dateLivraison
        };
        if (facture.echeance === 'livraison' && facture.paiementStatut !== 'payée') {
          updateData.statutPaiement = 'retard';
        }
        await apiService.modifier('factures', facture.id, updateData);
        const clientNom = this.getClientNom(facture.clientId);
        const mouvementId = await apiService.ajouter('mouvements', {
          type: 'livraison',
          date: this.dateLivraison,
          dateCreation: new Date().toISOString(),
          description: `Livraison facture ${facture.numero}`,
          statut: 'validé',
          notes: `Client : ${clientNom}`
        });
        for (let ligne of blLignes) {
          await apiService.ajouter('mouvement_lignes', {
            mouvementId,
            lotId: ligne.lotId,
            conditionnementId: ligne.conditionnementId,
            quantite: ligne.quantiteLivree,
            siteSource: facture.siteId,
            siteDestination: null
          });
        }
        // Créer UNE SEULE consignation par conditionnement (regrouper multi-lots)
        const factureLignes = await db.facture_lignes.where('factureId').equals(facture.id).toArray();
        const qteParCond = {};
        for (let ligne of blLignes) {
          const cond = this.conditionnements.find(c => c.id === ligne.conditionnementId);
          const factLigne = factureLignes.find(fl => fl.conditionnementId === ligne.conditionnementId);
          if (cond && cond.retour_possible && factLigne && factLigne.retourAttendu) {
            const cId = ligne.conditionnementId;
            qteParCond[cId] = (qteParCond[cId] || 0) + (ligne.quantiteLivree || 0);
          }
        }
        for (const [condId, qte] of Object.entries(qteParCond)) {
          await apiService.ajouter('consignations', {
            id: crypto.randomUUID(),
            factureId: facture.id,
            clientId: facture.clientId,
            conditionnementId: condId,
            quantite_attendue: qte,
            quantite_retournee: 0,
            dateLivraison: this.dateLivraison,
            dateDernierRetour: null,
            statut: 'en_attente'
          });
        }
        await this.chargerDonnees();
        if (facture.echeance === 'livraison' && facture.statutPaiement !== 'payée') {
          const jours = Math.floor((new Date() - new Date(facture.date)) / (1000 * 3600 * 24));
          await notificationService.envoyerMessageSysteme('facture_livree_impayee', {
            numero: facture.numero,
            client: clientNom,
            jours_retard: jours
          }, facture.vendeurId);
        }
        await this.chargerCacheStocksLots();
        this.factureConfirmation = null;
        alert('Livraison confirmée, le stock a été réduit');
      } catch (error) {
        console.error(error);
        alert('Erreur');
      }
    },
    async annulerLivraison(id) {
      if (!confirm('Annuler cette livraison ? Les stocks seront réintégrés.')) return;
      const facture = await db.factures.get(id);
      if (!facture) return;
      const bl = await db.bons_livraison.get(facture.bonLivraisonId);
      const blLignes = await db.bl_lignes.where('blId').equals(bl.id).toArray();
      const mouvementLivraison = await db.mouvements.where('description').equals(`Livraison facture ${facture.numero}`).first();

      try {
        for (let ligne of blLignes) {
          await this.modifierStock(facture.siteId, ligne.lotId, ligne.conditionnementId, ligne.quantiteLivree);
        }
        await apiService.modifier('bons_livraison', bl.id, { statut: 'brouillon' });
        await apiService.modifier('factures', facture.id, {
          statutLivraison: 'a_livrer',
          dateLivraison: null,
          blSelectionne: true
        });
        if (mouvementLivraison) {
          await apiService.supprimer('mouvements', mouvementLivraison.id);
          const lignesMvt = await db.mouvement_lignes.where('mouvementId').equals(mouvementLivraison.id).toArray();
          for (let lm of lignesMvt) {
            await apiService.supprimer('mouvement_lignes', lm.id);
          }
        }
        const mouvementAnnulation = await apiService.ajouter('mouvements', {
          type: 'annulation_livraison',
          date: new Date().toISOString().slice(0, 10),
          dateCreation: new Date().toISOString(),
          description: `Annulation livraison facture ${facture.numero}`,
          statut: 'validé',
          notes: `Réintégration des stocks`
        });
        for (let ligne of blLignes) {
          await apiService.ajouter('mouvement_lignes', {
            mouvementId: mouvementAnnulation,
            lotId: ligne.lotId,
            conditionnementId: ligne.conditionnementId,
            quantite: ligne.quantiteLivree,
            siteSource: null,
            siteDestination: facture.siteId
          });
        }
        // Gérer les consignations liées à cette facture
        const consignations = await db.consignations.where('factureId').equals(facture.id).toArray();
        for (let cons of consignations) {
          if ((cons.quantite_retournee || 0) === 0) {
            await apiService.supprimer('consignations', cons.id);
          } else {
            await apiService.modifier('consignations', cons.id, { statut: 'annule' });
          }
        }
        await this.chargerDonnees();
        await this.chargerCacheStocksLots();
        alert('Livraison annulée et stocks réintégrés');
      } catch (error) {
        console.error(error);
        alert('Erreur lors de l\'annulation');
      }
    },

    // ===================== STOCKS =====================
    async modifierStock(siteId, lotId, conditionnementId, delta) {
      let stock = await db.stocks.where({ siteId, lotId, conditionnementId }).first();
      if (stock) {
        stock.quantite += delta;
        if (stock.quantite < 0) stock.quantite = 0;
        await db.stocks.update(stock.id, stock);
        try {
          await apiService.api.put('/stocks/update', {
            siteId, lotId, conditionnementId,
            quantite: stock.quantite
          });
        } catch (error) {
          console.error("Erreur mise à jour serveur", error);
        }
      } else if (delta > 0) {
        const newStock = {
          siteId, lotId, conditionnementId,
          quantite: delta,
          id: crypto.randomUUID ? crypto.randomUUID() : Date.now().toString()
        };
        await db.stocks.add(newStock);
        try {
          await apiService.api.post('/stocks', newStock);
        } catch (error) {
          console.error("Erreur création serveur", error);
        }
      }
      await this.chargerDonnees();
    },
    lotsDisponibles(conditionnementId) {
      const siteId = this.factureCourante?.siteId;
      if (!siteId) return [];
      const stocks = this.stocksCache.filter(s => s.siteId === siteId && s.conditionnementId === conditionnementId && s.quantite > 0);
      const lots = [];
      for (let s of stocks) {
        const lot = this.lotsCache.find(l => l.id === s.lotId);
        if (lot) {
          lots.push({
            id: lot.id,
            numero: lot.numero,
            stockDisponible: s.quantite
          });
        }
      }
      return lots;
    },

    // ===================== RETOURS =====================

    async ajusterStockFourniture(articleId, siteId, delta) {
      let stock = this.stocksFournitures.find(s => s.article_id === articleId && s.site_id === siteId);
      if (stock) {
        stock.quantite += delta;
        if (stock.quantite < 0) stock.quantite = 0;
        await db.stocks_fournitures.update(stock.id, { quantite: stock.quantite });
      } else if (delta > 0) {
        const newStock = { id: crypto.randomUUID(), article_id: articleId, site_id: siteId, quantite: delta };
        await db.stocks_fournitures.add(newStock);
        this.stocksFournitures.push(newStock);
      }
    },

    // ===================== AFFICHAGE / DETAIL =====================
    async voirFacture(id) {
      this.factureDetail = await db.factures.get(id);
      this.factureLignes = await db.facture_lignes.where('factureId').equals(id).toArray();
      const paiements = await db.mouvementsCaisse.where({ factureId: id, type: 'entree', status: 'validé' }).toArray();

      const normD = (d) => {
        const s = String(d || '').trim().toUpperCase();
        if (s === 'FC' || s === 'CDF') return 'CDF';
        if (s === 'US$' || s === 'USD' || s === 'US') return 'USD';
        return s;
      };
      const deviseFacture = normD(this.factureDetail.devise);

      const paiementsEnrichis = paiements.map(p => {
        let montantConverti;
        // 1) Priorité : montant_converti_facture posé par linkFacturesToMouvements
        if (p.montant_converti_facture != null) {
          montantConverti = p.montant_converti_facture;
        } else if (deviseFacture === 'CDF') {
          montantConverti = p.montant_cdf != null ? p.montant_cdf : p.montant;
        } else if (deviseFacture === 'USD') {
          montantConverti = p.montant_usd != null ? p.montant_usd : p.montant;
        } else {
          montantConverti = p.montant;
        }
        return { ...p, montantConverti };
      });
      this.paiementsFacture = paiementsEnrichis.sort((a, b) => new Date(a.date) - new Date(b.date));
      this.totalPaye = this.paiementsFacture.reduce((sum, p) => sum + (p.montantConverti || 0), 0);
    },
    imprimerFacture(id) {
      const facture = this.factures.find(f => f.id === id);
      if (!facture) return;
      db.facture_lignes.where('factureId').equals(id).toArray().then(factureLignes => {
        db.reglages.where('cle').equals('modele_facture').first().then(reg => {
          let html = reg?.valeur || this.getModeleFactureParDefaut();
          html = this.remplacerVariablesFacture(html, facture, factureLignes);
          const win = window.open();
          win.document.write(html);
          win.print();
        });
      });
    },
    imprimerBL(id) {
      const facture = this.factures.find(f => f.id === id);
      if (!facture) return;
      if (!facture.bonLivraisonId) {
        alert('Aucun bon de livraison associé à cette facture');
        return;
      }
      db.bons_livraison.get(facture.bonLivraisonId).then(bl => {
        if (!bl) {
          alert('Bon de livraison introuvable');
          return;
        }
        db.bl_lignes.where('blId').equals(bl.id).toArray().then(blLignes => {
          db.reglages.where('cle').equals('modele_bl').first().then(reg => {
            let html = reg?.valeur || this.getModeleBLParDefaut();
            html = this.remplacerVariablesBL(html, facture, bl, blLignes);
            const win = window.open();
            win.document.write(html);
            win.print();
          });
        });
      });
    },
    getModeleFactureParDefaut() {
      return `<html>
<head>
  <meta charset="utf-8">
  <title>Facture {{ numero }}</title>
  <style>
    body { font-family: Arial, sans-serif; color: #222; margin: 20px; font-size: 13px; }
    .header { text-align: center; margin-bottom: 15px; }
    .header img { max-width: 150px; }
    .header h2 { margin: 5px 0; color: #ED1C24; }
    .header p { margin: 2px 0; font-size: 12px; color: #555; }
    .title { background: #ED1C24; color: #fff; padding: 8px 15px; margin: 15px 0; }
    .title h1 { margin: 0; font-size: 20px; }
    .addresses { display: flex; gap: 15px; margin-bottom: 15px; }
    .address-box { flex: 1; border: 1px solid #ccc; padding: 10px; border-radius: 4px; }
    .address-box h3 { margin: 0 0 6px 0; font-size: 12px; text-transform: uppercase; letter-spacing: 0.5px; }
    .address-box.facturation { border-color: #0066cc; }
    .address-box.facturation h3 { color: #0066cc; }
    .address-box.livraison { border-color: #28a745; }
    .address-box.livraison h3 { color: #28a745; }
    .address-box p { margin: 2px 0; }
    .meta { margin-bottom: 15px; font-size: 12px; }
    .meta table { width: 100%; }
    .meta td { padding: 2px 8px; }
    table.lignes { width: 100%; border-collapse: collapse; margin-bottom: 15px; }
    table.lignes th { background: #f0f0f0; padding: 8px; border: 1px solid #ddd; text-align: left; font-size: 12px; }
    table.lignes td { padding: 6px 8px; border: 1px solid #ddd; }
    table.lignes td.text-end { text-align: right; }
    .totaux { text-align: right; margin-bottom: 15px; }
    .totaux table { margin-left: auto; min-width: 300px; }
    .totaux td { padding: 4px 8px; }
    .totaux .total-final { border-top: 2px solid #333; font-weight: bold; font-size: 14px; }
    .footer { margin-top: 20px; padding-top: 10px; border-top: 1px solid #ccc; font-size: 11px; color: #666; text-align: center; }
  </style>
</head>
<body>
  <div class="header">
    {{ coordonnees.logo }}
    <h2>{{ coordonnees.nom }}</h2>
    <p>{{ coordonnees.adresse }}</p>
    <p>{{ coordonnees.telephone }} · {{ coordonnees.email }}</p>
    <p><small>{{ coordonnees.legalInfo }}</small></p>
  </div>
  <div class="title">
    <h1>FACTURE N° {{ numero }}</h1>
  </div>
  <div class="addresses">
    <div class="address-box facturation">
      <h3>Adresse de facturation</h3>
      <p><strong>{{ client.nom }}</strong></p>
      <p>{{ adresseFacturation }}</p>
    </div>
    <div class="address-box livraison">
      <h3>Adresse de livraison</h3>
      <p><strong>{{ client.nom }}</strong></p>
      <p>{{ adresseLivraison }}</p>
      <p><em>Contact : {{ contactLivraison.nom }} {{ contactLivraison.fonction }}</em></p>
    </div>
  </div>
  <div class="meta">
    <table>
      <tr>
        <td><strong>Date :</strong> {{ date }}</td>
        <td><strong>Vendeur :</strong> {{ vendeur.nom }}</td>
        <td><strong>Échéance :</strong> {{ echeance }}</td>
      </tr>
    </table>
  </div>
  <table class="lignes">
    <thead>
      <tr>
        <th>Conditionnement</th>
        <th style="width: 80px; text-align: right;">Quantité</th>
        <th style="width: 120px; text-align: right;">Prix unitaire</th>
        <th style="width: 120px; text-align: right;">Total</th>
      </tr>
    </thead>
    <tbody>{{ lignesHtml }}</tbody>
  </table>
  <div class="totaux">
    <table>
      <tr><td>Sous-total :</td><td class="text-end">{{ sousTotal }}</td></tr>
      <tr><td>Remise :</td><td class="text-end">{{ remise }}</td></tr>
      <tr class="total-final"><td>TOTAL {{ devise }} :</td><td class="text-end">{{ totalHT }}</td></tr>
    </table>
  </div>
  <div class="footer">
    <p><strong>Conditions de paiement :</strong> {{ conditionsPaiement }}</p>
    <p>Merci de votre confiance.</p>
  </div>
</body>
</html>`;
    },
    getModeleBLParDefaut() {
      return `<html>
<head>
  <meta charset="utf-8">
  <title>Bon de livraison {{ numero }}</title>
  <style>
    body { font-family: Arial, sans-serif; color: #222; margin: 20px; font-size: 13px; }
    .header { text-align: center; margin-bottom: 15px; }
    .header img { max-width: 150px; }
    .header h2 { margin: 5px 0; color: #ED1C24; }
    .header p { margin: 2px 0; font-size: 12px; color: #555; }
    .title { background: #28a745; color: #fff; padding: 8px 15px; margin: 15px 0; }
    .title h1 { margin: 0; font-size: 20px; }
    .meta { margin-bottom: 15px; font-size: 12px; }
    .meta table { width: 100%; }
    .meta td { padding: 2px 8px; }
    .livraison-box { border: 2px solid #28a745; padding: 12px; border-radius: 4px; margin-bottom: 15px; background: #f4fdf6; }
    .livraison-box h3 { margin: 0 0 6px 0; font-size: 12px; text-transform: uppercase; color: #28a745; letter-spacing: 0.5px; }
    .livraison-box p { margin: 2px 0; }
    .livraison-box .contact { margin-top: 6px; padding-top: 6px; border-top: 1px dashed #28a745; }
    table.lignes { width: 100%; border-collapse: collapse; margin-bottom: 15px; }
    table.lignes th { background: #f0f0f0; padding: 8px; border: 1px solid #ddd; text-align: left; font-size: 12px; }
    table.lignes td { padding: 6px 8px; border: 1px solid #ddd; }
    table.lignes td.text-end { text-align: right; }
    .signature { margin-top: 40px; display: flex; justify-content: space-between; }
    .signature div { width: 45%; border-top: 1px solid #333; padding-top: 5px; font-size: 11px; text-align: center; color: #666; }
    .footer { margin-top: 20px; padding-top: 10px; border-top: 1px solid #ccc; font-size: 11px; color: #666; text-align: center; }
  </style>
</head>
<body>
  <div class="header">
    {{ coordonnees.logo }}
    <h2>{{ coordonnees.nom }}</h2>
    <p>{{ coordonnees.adresse }}</p>
    <p>{{ coordonnees.telephone }} · {{ coordonnees.email }}</p>
    <p><small>{{ coordonnees.legalInfo }}</small></p>
  </div>
  <div class="title">
    <h1>BON DE LIVRAISON N° {{ numero }}</h1>
  </div>
  <div class="meta">
    <table>
      <tr>
        <td><strong>Date :</strong> {{ date }}</td>
        <td><strong>Facture :</strong> {{ factureNumero }}</td>
        <td><strong>Site :</strong> {{ site.nom }}</td>
      </tr>
    </table>
  </div>
  <div class="livraison-box">
    <h3>Adresse de livraison</h3>
    <p><strong>{{ client.nom }}</strong></p>
    <p>{{ adresseLivraison }}</p>
    <div class="contact">
      <strong>Destinataire :</strong> {{ contactLivraison.nom }} {{ contactLivraison.fonction }}{{ telephoneLivraisonHtml }}
    </div>
  </div>
  <table class="lignes">
    <thead>
      <tr>
        <th>Conditionnement</th>
        <th>Lot</th>
        <th style="width: 100px; text-align: right;">Quantité livrée</th>
      </tr>
    </thead>
    <tbody>{{ lignesHtml }}</tbody>
  </table>
  <div class="signature">
    <div>Signature du livreur</div>
    <div>Signature et cachet du destinataire</div>
  </div>
  <div class="footer">
    <p>Ce bon de livraison doit être conservé. Toute réclamation doit être faite dans les 48h.</p>
  </div>
</body>
</html>`;
    },
    remplacerVariablesFacture(html, facture, lignes) {
      const clientNom = this.getClientNom(facture.clientId);
      const vendeurNom = this.getVendeurNom(facture.vendeurId);
      const sousTotal = lignes.reduce((acc, l) => acc + l.prixTotal, 0);
      const remise = facture.remiseType === 'percent' ? `${facture.remise}%` : `${facture.remiseMontant} ${facture.devise}`;
      const totalHT = facture.totalHT;
      const lignesHtml = lignes.map(l => {
        const nom = l.libelle || this.getConditionnementNom(l.conditionnementId);
        return `<tr><td>${nom}</td><td>${l.quantite}</td><td>${this.formatMontant(l.prixUnitaire, facture.devise)}</td><td>${this.formatMontant(l.prixTotal, facture.devise)}</td></tr>`;
      }).join('');
      const conditionsPaiement = facture.echeance === 'livraison' ? 'Paiement à la livraison' : `Paiement à ${facture.echeance}`;
      const client = this.clients.find(c => c.id === facture.clientId);
      const adresseFacturation = facture.adresseFacturationSnapshot ||
        (client?.adresseFacturation ? `${client.adresseFacturation.adresse}, ${client.adresseFacturation.ville}` : '-');
      const adresseLivraison = facture.adresseLivraisonSnapshot || '-';
      const contactLivraison = (client?.contacts || []).find(c => c.id === facture.contactLivraisonId) ||
        { nom: '-', fonction: '' };
      return html
        .replace(/{{ numero }}/g, facture.numero)
        .replace(/{{ date }}/g, this.formatDate(facture.date))
        .replace(/{{ client\.nom }}/g, clientNom)
        .replace(/{{ vendeur\.nom }}/g, vendeurNom)
        .replace(/{{ adresseFacturation }}/g, adresseFacturation)
        .replace(/{{ adresseLivraison }}/g, adresseLivraison)
        .replace(/{{ contactLivraison\.nom }}/g, contactLivraison.nom)
        .replace(/{{ contactLivraison\.fonction }}/g, contactLivraison.fonction || '')
        .replace(/{{ contactLivraison\.telephone }}/g, contactLivraison.telephone || '')
        .replace(/{{ echeance }}/g, conditionsPaiement)
        .replace(/{{ sousTotal }}/g, this.formatMontant(sousTotal, facture.devise))
        .replace(/{{ remise }}/g, remise)
        .replace(/{{ totalHT }}/g, this.formatMontant(totalHT, facture.devise))
        .replace(/{{ lignesHtml }}/g, lignesHtml)
        .replace(/{{ devise }}/g, facture.devise)
        .replace(/{{ coordonnees\.nom }}/g, this.coordonnees?.nom || '')
        .replace(/{{ coordonnees\.adresse }}/g, this.coordonnees?.adresse || '')
        .replace(/{{ coordonnees\.telephone }}/g, this.coordonnees?.telephone || '')
        .replace(/{{ coordonnees\.email }}/g, this.coordonnees?.email || '')
        .replace(/{{ coordonnees\.legalInfo }}/g, this.coordonnees?.legalInfo || '')
        .replace(/{{ coordonnees\.logo }}/g, this.coordonnees?.logo ? `<img src="${this.coordonnees.logo}" style="max-width:150px;">` : '')
        .replace(/{{ conditionsPaiement }}/g, conditionsPaiement);
    },
    remplacerVariablesBL(html, facture, bl, lignes) {
      const clientNom = this.getClientNom(facture.clientId);
      const siteNom = this.getSiteNom(bl.siteId);
      const client = this.clients.find(c => c.id === facture.clientId);
      const lignesHtml = lignes.map(l => `<tr><td>${this.getConditionnementNom(l.conditionnementId)}</td><td>${this.getLotNumero(l.lotId)}</td><td class="text-end">${l.quantiteLivree}</td></tr>`).join('');

      // Adresse de livraison = snapshot de la facture
      const adresseLivraison = facture.adresseLivraisonSnapshot || '-';
      // Contact : priorité au contact propre du BL, sinon celui de la facture
      const contactId = bl.contactLivraisonId || facture.contactLivraisonId;
      const contactLivraison = (client?.contacts || []).find(c => c.id === contactId)
        || { nom: '-', fonction: '', telephone: '' };
      const telephoneLivraisonHtml = contactLivraison.telephone
        ? ` — Tél. : ${contactLivraison.telephone}`
        : '';

      return html
        .replace(/{{ numero }}/g, bl.numero)
        .replace(/{{ date }}/g, this.formatDate(bl.date))
        .replace(/{{ factureNumero }}/g, facture.numero)
        .replace(/{{ client\.nom }}/g, clientNom)
        .replace(/{{ site\.nom }}/g, siteNom)
        .replace(/{{ adresseLivraison }}/g, adresseLivraison)
        .replace(/{{ contactLivraison\.nom }}/g, contactLivraison.nom)
        .replace(/{{ contactLivraison\.fonction }}/g, contactLivraison.fonction || '')
        .replace(/{{ contactLivraison\.telephone }}/g, contactLivraison.telephone || '')
        .replace(/{{ telephoneLivraisonHtml }}/g, telephoneLivraisonHtml)
        .replace(/{{ lignesHtml }}/g, lignesHtml)
        .replace(/{{ coordonnees\.nom }}/g, this.coordonnees?.nom || '')
        .replace(/{{ coordonnees\.adresse }}/g, this.coordonnees?.adresse || '')
        .replace(/{{ coordonnees\.telephone }}/g, this.coordonnees?.telephone || '')
        .replace(/{{ coordonnees\.email }}/g, this.coordonnees?.email || '')
        .replace(/{{ coordonnees\.legalInfo }}/g, this.coordonnees?.legalInfo || '')
        .replace(/{{ coordonnees\.logo }}/g, this.coordonnees?.logo ? `<img src="${this.coordonnees.logo}" style="max-width:150px;">` : '');
    },

    // ===================== UTILITAIRES =====================
    getClientNom(id) { const c = this.clients.find(c => c.id === id); return c ? c.nom : '-'; },
    getVendeurNom(id) { const v = this.vendeurs.find(v => v.id === id); return v ? v.nom : '-'; },
    getSiteNom(id) { const s = this.sites.find(s => s.id === id); return s ? s.nom : '-'; },
    getLotNumero(id) { const lot = this.lotsCache.find(l => l.id === id); return lot ? lot.numero : '-'; },
    getSemaineCaisse(semaineId) {
      if (!semaineId) return '-';
      const semaine = this.semainesCaisse.find(s => s.id === semaineId);
      if (!semaine) return '-';
      return `${this.formatDate(semaine.dateDebut)} → ${this.formatDate(semaine.dateFin)}`;
    },
    getPaiementLabel(facture) {
      const statut = facture.statutPaiement;
      const echeance = facture.echeance;
      const livraison = facture.statutLivraison;
      const dateEcheance = facture.dateEcheance ? new Date(facture.dateEcheance) : null;
      const aujourdhui = new Date();
      if (statut === 'payée') return 'Payée';
      if (statut === 'partiel') {
        if (echeance === 'livraison') {
          if (livraison === 'livrée') {
            const jours = Math.floor((aujourdhui - new Date(facture.dateLivraison)) / (1000 * 3600 * 24));
            return `Paiement partiel - retard de ${jours} jour${jours > 1 ? 's' : ''}`;
          } else {
            return 'Paiement partiel - en attente de livraison';
          }
        } else {
          if (!dateEcheance) return 'Paiement partiel';
          if (dateEcheance < aujourdhui) {
            const jours = Math.floor((aujourdhui - dateEcheance) / (1000 * 3600 * 24));
            return `Paiement partiel - retard de ${jours} jour${jours > 1 ? 's' : ''}`;
          } else {
            const jours = Math.floor((dateEcheance - aujourdhui) / (1000 * 3600 * 24));
            const dateStr = this.formatDate(facture.dateEcheance);
            return `Paiement partiel - reste ${jours} jour${jours > 1 ? 's' : ''} (échéance ${dateStr})`;
          }
        }
      }
      if (echeance === 'livraison') {
        if (livraison === 'livrée') {
          const jours = Math.floor((aujourdhui - new Date(facture.dateLivraison)) / (1000 * 3600 * 24));
          return `Retard de paiement de ${jours} jour${jours > 1 ? 's' : ''}`;
        } else {
          return 'Paiement à la livraison';
        }
      } else {
        if (!dateEcheance) return 'En attente de paiement';
        if (dateEcheance < aujourdhui) {
          const jours = Math.floor((aujourdhui - dateEcheance) / (1000 * 3600 * 24));
          return `Retard de paiement de ${jours} jour${jours > 1 ? 's' : ''}`;
        } else {
          const jours = Math.floor((dateEcheance - aujourdhui) / (1000 * 3600 * 24));
          const dateStr = this.formatDate(facture.dateEcheance);
          return `À payer d'ici ${dateStr} (${jours} jour${jours > 1 ? 's' : ''})`;
        }
      }
    },
    getPaiementClass(facture) {
      const label = this.getPaiementLabel(facture);
      if (label === 'Payée') return 'bg-success text-white';
      if (label.includes('Retard')) return 'bg-danger text-white';
      if (label.includes('Paiement partiel')) return 'bg-warning text-dark';
      return 'bg-info text-dark';
    },
    getLivraisonLabel(facture) {
      if (facture.statutLivraison === 'livrée') return 'Livrée';
      return 'À livrer';
    },
    getLivraisonClass(facture) {
      if (facture.statutLivraison === 'livrée') return 'bg-success text-white';
      return 'bg-primary text-white';
    },
    getEcheanceLabel(facture) {
      if (facture.echeance === 'livraison') return 'Paiement à la livraison';
      if (facture.echeance === '30j') return '30 jours';
      if (facture.echeance === '60j') return '60 jours';
      if (facture.echeance === '90j') return '90 jours';
      return '-';
    },
    calculerJoursRetard(facture) {
      if (!facture.dateEcheance) return 0;
      const aujourdhui = new Date();
      const echeance = new Date(facture.dateEcheance);
      const diff = Math.floor((aujourdhui - echeance) / (1000 * 60 * 60 * 24));
      return diff > 0 ? diff : 0;
    },
    tri(colonne) {
      if (this.triColonne === colonne) {
        this.triOrdre = this.triOrdre === 'asc' ? 'desc' : 'asc';
      } else {
        this.triColonne = colonne;
        this.triOrdre = 'asc';
      }
    },

    // ===================== FONCTIONS AUTRE (inchangées) =====================
    ajouterLigneAutre() {
      this.nouvelleFactureAutre.lignes.push({ libelle: '', quantite: 1, prixUnitaire: 0 });
    },
    supprimerLigneAutre(idx) {
      this.nouvelleFactureAutre.lignes.splice(idx, 1);
    },
    async sauvegarderFactureAutre() {
      const poste = this.postesBudgetaires.find(p => p.id === this.nouvelleFactureAutre.posteBudgetaireId);
      if (!poste) return alert('Poste invalide');
      const annee = new Date(this.nouvelleFactureAutre.date).getFullYear().toString().slice(-2);
      const count = this.factures.filter(f => f.typeFacture === 'autre' && f.numero.endsWith(annee)).length + 1;
      const numero = `FA${count.toString().padStart(2, '0')}/${annee}`;
      const totalHT = this.totalAutre;
      const dateEcheance = this.calculerDateEcheance(this.nouvelleFactureAutre.date, this.nouvelleFactureAutre.echeance);
      const factureData = {
        numero,
        date: this.nouvelleFactureAutre.date,
        echeance: this.nouvelleFactureAutre.echeance,
        dateEcheance,
        clientId: this.nouvelleFactureAutre.clientId,
        vendeurId: this.currentUserId,
        siteId: null,
        devise: this.nouvelleFactureAutre.devise,
        tarif: null,
        remise: 0,
        remiseMontant: 0,
        remiseType: 'amount',
        totalHT,
        statutLivraison: 'livrée',
        statutPaiement: 'en_attente',
        typeFacture: 'autre',
        blSelectionne: false,
        dateLivraison: null,
        datePaiement: null,
        notes: '',
        dateCreation: new Date().toISOString()
      };
      try {
        const factureId = await apiService.ajouter('factures', factureData);
        for (const ligne of this.nouvelleFactureAutre.lignes) {
          await apiService.ajouter('facture_lignes', {
            factureId,
            conditionnementId: null,
            quantite: ligne.quantite,
            prixUnitaire: ligne.prixUnitaire,
            prixTotal: ligne.quantite * ligne.prixUnitaire,
            libelle: ligne.libelle
          });
        }
        await this.chargerDonnees();
        this.nouvelleFactureAutre = { clientId: '', posteBudgetaireId: '', date: '', devise: 'USD', echeance: 'livraison', lignes: [] };
        this.showForm = false;
        alert('Facture créée');
      } catch (error) {
        console.error(error);
        alert('Erreur');
      }
    },
  }
};
</script>
<style scoped>
/* --- Menu d'actions --- */
.action-menu-backdrop {
  position: fixed;
  inset: 0;
  z-index: 1040;
  background: transparent;
}
.action-menu {
  position: fixed;
  z-index: 1050;
  background: #fff;
  border: 1px solid #dee2e6;
  border-radius: 8px;
  min-width: 240px;
  padding: 0.35rem 0;
}
.action-menu-item {
  display: flex;
  align-items: center;
  gap: 0.6rem;
  width: 100%;
  text-align: left;
  padding: 0.45rem 0.9rem;
  background: none;
  border: none;
  font-size: 0.9rem;
  color: #212529;
  white-space: nowrap;
}
.action-menu-item:hover {
  background: #f1f3f5;
}
.action-menu-item.text-danger { color: #dc3545 !important; }
.action-menu-item.text-success { color: #198754 !important; }

/* --- Badges qui reviennent à la ligne (sans couper les mots) --- */
.badge-long {
  display: inline-block;
  white-space: normal !important;
  overflow-wrap: normal;
  word-break: normal;
  hyphens: none;
  max-width: 180px;
  line-height: 1.25;
  text-align: left;
  vertical-align: top;
}

/* Boutons d'action : padding et border-radius réduits, font-size INCHANGÉ (icônes identiques) */
.action-buttons .btn {
  padding: 0.3rem 0.5rem !important;
  border-radius: 6px !important;
  line-height: 1 !important;
  box-shadow: none !important;
  transform: none !important;
}

/* Annule le hover qui agrandit (transform: translateY(-2px) du .btn global) */
.action-buttons .btn:hover {
  transform: none !important;
}

</style>