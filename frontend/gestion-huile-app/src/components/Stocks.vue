<template>
  <div class="container-fluid">
    <h2 class="mb-4" style="color: #ED1C24;">Gestion des stocks <HelpLink topic="stocks" /></h2>

    <!-- Onglets principaux -->
    <ul class="nav nav-tabs mb-3">
      <li class="nav-item">
        <a class="nav-link" :class="{ active: ongletPrincipal === 'resume' }" href="#"
           @click.prevent="ongletPrincipal = 'resume'">
          <i class="bi bi-bar-chart"></i> Résumé
        </a>
      </li>
      <li class="nav-item">
        <a class="nav-link" :class="{ active: ongletPrincipal === 'huile' }" href="#"
           @click.prevent="ongletPrincipal = 'huile'">
          Huile
        </a>
      </li>
      <li class="nav-item">
        <a class="nav-link" :class="{ active: ongletPrincipal === 'carburant' }" href="#"
           @click.prevent="ongletPrincipal = 'carburant'">
          Carburant
        </a>
      </li>
      <li class="nav-item">
        <a class="nav-link" :class="{ active: ongletPrincipal === 'fournitures' }" href="#"
           @click.prevent="ongletPrincipal = 'fournitures'">
          Emballage
        </a>
      </li>
    </ul>

    <!-- ====== VUE RÉSUMÉ ====== -->
    <div v-if="ongletPrincipal === 'resume'">
      <div class="card">
        <div class="card-header">Vue d'ensemble des stocks <HelpLink topic="stocks" /></div>
        <div class="card-body">
          <div class="table-responsive">
            <table class="table table-bordered">
              <thead>
                <tr>
                  <th>Catégorie / Article</th>
                  <th v-for="site in sites" :key="site.id" class="text-center">{{ site.nom }}</th>
<th class="text-center">Total</th>
                </tr>
              </thead>
              <tbody>
                <!-- Ligne Huile -->
                <tr class="table-primary">
                  <td><strong>Huile (L)</strong></td>
                  <td v-for="site in sites" :key="site.id" class="text-end">
                    {{ formatVolume(totalVolumeHuileSite(site.id)) }}
                  </td>
                  <td class="text-end fw-bold table-light">{{ formatVolume(totalHuileTousSites) }}</td>
                </tr>

                <!-- Lignes Carburants -->
                <tr v-for="ct in carburantTypesActifs" :key="ct.id">
                  <td>{{ ct.nom }} (L)</td>
                  <td v-for="site in sites" :key="site.id" class="text-end">
                    {{ formatVolume(getStockCarburant(ct.id, site.id)) }}
                  </td>
                  <td class="text-end fw-bold table-light">{{ formatVolume(totalCarburantTousSites(ct.id)) }}</td>
                </tr>

                <!-- Lignes Fournitures -->
                <tr v-for="art in articlesFournitureActifs" :key="art.id">
                  <td>{{ art.nom }} ({{ art.unite }})</td>
                  <td v-for="site in sites" :key="site.id" class="text-end">
                    {{ formatVolume(getStockFourniture(art.id, site.id)) }}
                  </td>
                  <td class="text-end fw-bold table-light">{{ formatVolume(totalFournituresTousSites(art.id)) }}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>

    <!-- ===== HUILE ===== -->
    <div v-if="ongletPrincipal === 'huile'">
      <div class="row mb-3" v-if="sitesAutorises.length > 1">
        <div class="col-md-4">
          <label>Site</label>
          <select class="form-select" v-model="siteActif">
            <option v-for="site in sitesAutorises" :key="site.id" :value="site.id">
              {{ site.nom }}{{ sitesEcriture.some(s => s.id === site.id) ? '' : ' (lecture seule)' }}
            </option>
          </select>
        </div>
      </div>
      <div v-else-if="sitesAutorises.length === 1" class="mb-3">
        <strong>Site :</strong> {{ sitesAutorises[0].nom }}
      </div>

      <ul class="nav nav-tabs">
        <li class="nav-item"><a class="nav-link" :class="{ active: ongletHuile === 'etat' }" href="#" @click.prevent="ongletHuile = 'etat'"><i class="bi bi-box-seam me-1"></i>État des stocks</a></li>
        <li class="nav-item"><a class="nav-link" :class="{ active: ongletHuile === 'mouvements' }" href="#" @click.prevent="ongletHuile = 'mouvements'"><i class="bi bi-arrow-left-right me-1"></i>Mouvements</a></li>
        <li class="nav-item"><a class="nav-link" :class="{ active: ongletHuile === 'transferts' }" href="#" @click.prevent="ongletHuile = 'transferts'"><i class="bi bi-truck me-1"></i>Transferts</a></li>
        <li class="nav-item"><a class="nav-link" :class="{ active: ongletHuile === 'inventaires' }" href="#" @click.prevent="ongletHuile = 'inventaires'"><i class="bi bi-clipboard-check me-1"></i>Inventaires</a></li>
        <li class="nav-item"><a class="nav-link" :class="{ active: ongletHuile === 'reconditionnements' }" href="#" @click.prevent="ongletHuile = 'reconditionnements'"><i class="bi bi-recycle me-1"></i>Reconditionnements</a></li>
        <li class="nav-item"><a class="nav-link" :class="{ active: ongletHuile === 'rapports' }" href="#" @click.prevent="ongletHuile = 'rapports'"><i class="bi bi-graph-up me-1"></i>Rapports</a></li>
      </ul>

      <div class="tab-content p-3 bg-white border rounded-bottom">

        <!-- État des stocks Huile -->
        <div v-show="ongletHuile === 'etat'">
          <div class="row">
            <div class="col-md-6">
              <div class="row mb-3">
                <div class="col-md-6">
                  <label>Lot</label>
                  <select class="form-select" v-model="filtreLotId">
                    <option value="">Tous</option>
                    <option v-for="lot in lotsDisponiblesFiltre" :key="lot.id" :value="lot.id">{{ lot.numero }}</option>
                  </select>
                </div>
                <div class="col-md-6">
                  <label>Conditionnement</label>
                  <select class="form-select" v-model="filtreConditionnementId">
                    <option value="">Tous</option>
                    <option v-for="cond in conditionnements" :key="cond.id" :value="cond.id">{{ cond.nom }}</option>
                  </select>
                </div>
              </div>
              <div class="table-responsive">
                <table class="table table-striped">
                  <thead>
                    <tr>
                      <th class="text-start" @click="triStocks('lot')" style="cursor:pointer">Lot <i v-if="triStocksCol==='lot'" :class="triStocksOrdre==='asc'?'bi-arrow-up':'bi-arrow-down'"></i></th>
                      <th class="text-start" @click="triStocks('conditionnement')" style="cursor:pointer">Conditionnement <i v-if="triStocksCol==='conditionnement'" :class="triStocksOrdre==='asc'?'bi-arrow-up':'bi-arrow-down'"></i></th>
                      <th class="text-end" @click="triStocks('quantite')" style="cursor:pointer">Quantité <i v-if="triStocksCol==='quantite'" :class="triStocksOrdre==='asc'?'bi-arrow-up':'bi-arrow-down'"></i></th>
                      <th class="text-end" @click="triStocks('volume')" style="cursor:pointer">Volume total (L) <i v-if="triStocksCol==='volume'" :class="triStocksOrdre==='asc'?'bi-arrow-up':'bi-arrow-down'"></i></th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr v-for="stock in stocksFiltresTries" :key="stock.id">
                      <td class="text-start">{{ getLotNumero(stock.lotId) }}</td>
                      <td class="text-start">{{ getConditionnementNom(stock.conditionnementId) }}</td>
                      <td class="text-end">{{ stock.quantite }}</td>
                      <td class="text-end">{{ formatVolume(stock.quantite * getCapaciteConditionnement(stock.conditionnementId)) }}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
            <div class="col-md-6">
              <div class="mt-0">
                <h5>Résumé par conditionnement <HelpLink topic="stocks" /></h5>
                <div class="table-responsive">
                  <table class="table table-sm">
                    <thead>
                      <tr><th class="text-start">Conditionnement</th><th class="text-end">Quantité</th><th class="text-end">Volume (L)</th></tr>
                    </thead>
                    <tbody>
                      <tr v-for="cond in conditionnementsAvecStock" :key="cond.id">
                        <td class="text-start">{{ cond.nom }}</td>
                        <td class="text-end">{{ getQuantiteParConditionnement(cond.id) }}</td>
                        <td class="text-end">{{ formatVolume(getQuantiteParConditionnement(cond.id) * cond.capaciteL) }}</td>
                      </tr>
                      <tr class="table-active">
                        <td class="text-start"><strong>Total</strong></td>
                        <td class="text-end"></td>
                        <td class="text-end"><strong>{{ formatVolume(totalVolumeHuile) }}</strong></td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
              <div class="mt-4">
                <h5>Évolution mensuelle</h5>
                <div style="position: relative; height: 200px; width: 100%;">
  <canvas id="chartHuile"></canvas>
</div>
              </div>
            </div>
          </div>
        </div>

        <!-- Mouvements Huile -->
        <div v-show="ongletHuile === 'mouvements'">
          <div class="row mb-3">
            <div class="col-md-4">
              <label>Type de mouvement</label>
              <select class="form-select" v-model="filtreTypeMouvement" @change="pageMouvements = 1">
                <option value="">Tous</option>
                <option value="transfert">Transfert</option>
                <option value="inventaire">Inventaire</option>
                <option value="reconditionnement">Reconditionnement</option>
                <option value="livraison">Livraison</option>
                <option value="production">Production</option>
                <option value="production_annulee">Annulation production</option>
              </select>
            </div>
            <div class="col-md-4">
              <label>Recherche</label>
              <input type="text" class="form-control" v-model="rechercheMouvements" @input="pageMouvements = 1" placeholder="Description, type…">
            </div>
          </div>
          <div class="table-responsive">
            <table class="table table-hover">
              <thead>
                <tr>
                  <th class="text-start" style="width: 12%; cursor: pointer;" @click="triMouvements('date')">Date <i v-if="triMouvementsCol === 'date'" :class="triMouvementsOrdre === 'asc' ? 'bi bi-arrow-up' : 'bi bi-arrow-down'"></i></th>
                  <th class="text-start" style="width: 10%; cursor: pointer;" @click="triMouvements('type')">Type <i v-if="triMouvementsCol === 'type'" :class="triMouvementsOrdre === 'asc' ? 'bi bi-arrow-up' : 'bi bi-arrow-down'"></i></th>
                  <th class="text-start" style="width: 20%; cursor: pointer;" @click="triMouvements('description')">Description <i v-if="triMouvementsCol === 'description'" :class="triMouvementsOrdre === 'asc' ? 'bi bi-arrow-up' : 'bi bi-arrow-down'"></i></th>
                  <th class="text-center" style="width: 12%; cursor: pointer;" @click="triMouvements('volume')">Volume (L) <i v-if="triMouvementsCol === 'volume'" :class="triMouvementsOrdre === 'asc' ? 'bi bi-arrow-up' : 'bi bi-arrow-down'"></i></th>
                  <th class="text-end" style="width: 12%;">Solde (L)</th>
                  <th class="text-center" style="width: 15%; cursor: pointer;" @click="triMouvements('statut')">Statut <i v-if="triMouvementsCol === 'statut'" :class="triMouvementsOrdre === 'asc' ? 'bi bi-arrow-up' : 'bi bi-arrow-down'"></i></th>
                  <th class="text-start" style="width: 15%;">Document source</th>
                  <th style="width: 11%">Actions</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="m in mouvementsFiltresPaginees" :key="m.id">
                  <td class="text-start">{{ formatDate(m.date) }}</td>
                  <td class="text-start"><span class="badge" :class="getMouvementTypeBadgeClass(m.type)">{{ m.type }}</span></td>
                  <td class="text-start">{{ m.description }}</td>
                  <td class="text-center" :class="getMouvementDelta(m) > 0 ? 'text-success fw-medium' : getMouvementDelta(m) < 0 ? 'text-danger fw-medium' : 'text-muted'">{{ getMouvementDeltaLabel(m) }}</td>
                  <td class="text-end">{{ formatVolume(mouvementBalances[m.id]) }}</td>
                  <td class="text-center">{{ m.statut }}</td>
                  <td class="text-start">{{ getDocumentSource(m) }}</td>
                  <td><button class="btn btn-sm btn-info" @click="voirMouvement(m.id)">Détails</button></td>
                </tr>
              </tbody>
            </table>
          </div>
          <div v-if="nbPagesMouvements > 1" class="d-flex align-items-center justify-content-between mt-2">
            <small class="text-muted">{{ mouvementsFiltres.length }} mouvement(s) · page {{ pageMouvements }} / {{ nbPagesMouvements }}</small>
            <div class="btn-group btn-group-sm">
              <button class="btn btn-outline-secondary" :disabled="pageMouvements <= 1" @click="pageMouvements--"><i class="bi bi-chevron-left"></i></button>
              <button class="btn btn-outline-secondary" :disabled="pageMouvements >= nbPagesMouvements" @click="pageMouvements++"><i class="bi bi-chevron-right"></i></button>
            </div>
          </div>
        </div>

        <!-- Transferts Huile -->
        <div v-show="ongletHuile === 'transferts'">
          <div class="d-flex align-items-center gap-2 mb-3">
            <button class="btn btn-primary" @click="nouveauTransfert" v-if="peutEcrireSite()">Nouveau transfert</button>
            <HelpLink topic="stocks.transferts" />
          </div>
          <div v-if="showTransfertForm" class="card mb-3">
            <div class="card-header">Créer un transfert <HelpLink topic="stocks.transferts" /></div>
            <div class="card-body">
              <form @submit.prevent="enregistrerTransfert">
                <div class="row">
                  <div class="col-md-4"><label>Site d'origine</label><select class="form-select" v-model="transfert.siteSource" required @change="onSiteSourceChange"><option v-for="site in sitesEcriture" :key="site.id" :value="site.id">{{ site.nom }}</option></select></div>
                  <div class="col-md-4"><label>Site destination</label><select class="form-select" v-model="transfert.siteDestination" required><option v-for="site in sitesAutorises" :key="site.id" :value="site.id">{{ site.nom }}</option></select></div>
                  <div class="col-md-4"><label>Date</label><input type="date" class="form-control" v-model="transfert.dateCreation" required></div>
                </div>
                <h5 class="mt-3">Lignes de transfert</h5>
                <div v-for="(ligne, idx) in transfert.lignes" :key="idx" class="row mb-2">
                  <div class="col-md-3"><select class="form-select" v-model="ligne.lotId" required @change="onLotChange(idx)"><option value="">-- Lot --</option><option v-for="lot in lotsSource" :key="lot.id" :value="lot.id">{{ lot.numero }}</option></select></div>
                  <div class="col-md-3"><select class="form-select" v-model="ligne.conditionnementId" required @change="onConditionnementChange(idx)"><option value="">-- Conditionnement --</option><option v-for="cond in conditionnementsDisponiblesPourLot(ligne.lotId)" :key="cond.id" :value="cond.id">{{ cond.nom }} (max {{ cond.max }})</option></select></div>
                  <div class="col-md-2"><input type="number" class="form-control" v-model.number="ligne.quantite" min="1" :max="quantiteMax(ligne.lotId, ligne.conditionnementId)" required placeholder="Qté"></div>
                  <div class="col-md-2"><button class="btn btn-sm btn-danger" @click="supprimerLigneTransfert(idx)">Suppr</button></div>
                </div>
                <button type="button" class="btn btn-secondary" @click="ajouterLigneTransfert">Ajouter une ligne</button>
                <div class="mt-3"><button type="submit" class="btn btn-success">Enregistrer</button><button type="button" class="btn btn-secondary ms-2" @click="annulerTransfert">Annuler</button></div>
              </form>
            </div>
          </div>
          <div class="table-responsive">
            <table class="table table-hover">
              <thead>
                <tr>
                  <th class="text-start" @click="triTransferts('numero')" style="cursor: pointer;">Numéro <i v-if="triTransfertsCol === 'numero'" :class="triTransfertsOrdre === 'asc' ? 'bi bi-arrow-up' : 'bi bi-arrow-down'"></i></th>
                  <th class="text-start" @click="triTransferts('dateCreation')" style="cursor: pointer;">Date création <i v-if="triTransfertsCol === 'dateCreation'" :class="triTransfertsOrdre === 'asc' ? 'bi bi-arrow-up' : 'bi bi-arrow-down'"></i></th>
                  <th class="text-start" @click="triTransferts('source')" style="cursor: pointer;">Origine <i v-if="triTransfertsCol === 'source'" :class="triTransfertsOrdre === 'asc' ? 'bi bi-arrow-up' : 'bi bi-arrow-down'"></i></th>
                  <th class="text-start" @click="triTransferts('destination')" style="cursor: pointer;">Destination <i v-if="triTransfertsCol === 'destination'" :class="triTransfertsOrdre === 'asc' ? 'bi bi-arrow-up' : 'bi bi-arrow-down'"></i></th>
                  <th class="text-start" @click="triTransferts('statut')" style="cursor: pointer;">Statut <i v-if="triTransfertsCol === 'statut'" :class="triTransfertsOrdre === 'asc' ? 'bi bi-arrow-up' : 'bi bi-arrow-down'"></i></th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="t in transfertsFiltres" :key="t.id">
                  <td class="text-start">{{ t.numero }}</td>
                  <td class="text-start">{{ formatDate(t.dateCreation) }}</td>
                  <td class="text-start">{{ getSiteNom(t.siteSource) }}</td>
                  <td class="text-start">{{ getSiteNom(t.siteDestination) }}</td>
                  <td class="text-start">{{ t.statut }}</td>
                  <td>
                    <button v-if="t.statut === 'en cours' && peutEcrireSite() && t.siteSource === siteActif" class="btn btn-sm btn-danger me-1" @click="annulerTransfertBackend(t.id)" title="Annuler le transfert">Annuler</button>
                    <button v-if="t.statut === 'en cours' && peutEcrireSite() && t.siteDestination === siteActif" class="btn btn-sm btn-success me-1" @click="ouvrirConfirmationTransfert(t.id)">Confirmer réception</button>
                    <button class="btn btn-sm btn-info" @click="voirTransfert(t.id)">Détails</button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <!-- Inventaires Huile -->
        <div v-show="ongletHuile === 'inventaires'">
          <div class="d-flex align-items-center gap-2 mb-3">
            <button class="btn btn-primary" @click="nouvelInventaire" v-if="peutEcrireSite()">Nouvel inventaire</button>
            <HelpLink topic="stocks.inventaires" />
          </div>
          <div v-if="showInventaireForm" class="card mb-3">
            <div class="card-header">Créer un inventaire <HelpLink topic="stocks.inventaires" /></div>
            <div class="card-body">
              <form @submit.prevent="enregistrerInventaire">
                <div class="row">
                  <div class="col-md-4"><label>Site</label><select class="form-select" v-model="inventaire.siteId" required @change="onInventaireSiteChange"><option v-for="site in sitesEcriture" :key="site.id" :value="site.id">{{ site.nom }}</option></select></div>
                  <div class="col-md-4"><label>Date</label><input type="date" class="form-control" v-model="inventaire.date" required></div>
                </div>
                <h5 class="mt-3">Lignes d'inventaire</h5>
                <div class="table-responsive">
                  <table class="table table-bordered">
                    <thead><tr><th class="text-start" style="width: 30%">Lot</th><th class="text-start" style="width: 20%">Conditionnement</th><th class="text-end" style="width: 15%">Quantité théorique</th><th class="text-end" style="width: 20%">Quantité réelle</th><th class="text-start" style="width: 15%">Justification</th></tr></thead>
                    <tbody>
                      <tr v-for="(ligne, idx) in inventaire.lignes" :key="idx">
                        <td class="text-start">
                          <select v-if="ligne.isNew" class="form-select" v-model="ligne.lotId" @change="onInventaireLotChange(idx)"><option value="">-- Lot --</option><option v-for="lot in lotsRecents" :key="lot.id" :value="lot.id">{{ lot.numero }}</option><option value="__new__">Nouveau lot</option></select>
                          <select v-else class="form-select" v-model="ligne.lotId" disabled style="background:#e9ecef"><option v-for="lot in lotsInventaire" :key="lot.id" :value="lot.id">{{ lot.numero }}</option></select>
                          <input v-if="ligne.lotId === '__new__'" type="text" class="form-control mt-1" v-model="ligne.nouveauLotNumero" placeholder="Numéro du nouveau lot" :disabled="!ligne.isNew">
                        </td>
                        <td class="text-start">
                          <select v-if="ligne.isNew" class="form-select" v-model="ligne.conditionnementId" required><option value="">-- Conditionnement --</option><option v-for="cond in conditionnements" :key="cond.id" :value="cond.id">{{ cond.nom }}</option></select>
                          <select v-else class="form-select" v-model="ligne.conditionnementId" disabled style="background:#e9ecef"><option v-for="cond in conditionnementsPourInventaire(ligne.lotId)" :key="cond.id" :value="cond.id">{{ cond.nom }}</option></select>
                        </td>
                        <td class="text-end">{{ ligne.quantiteTheorique }}</td>
                        <td class="text-end"><input type="number" class="form-control text-end" v-model.number="ligne.quantiteReelle" min="0" required placeholder="Réelle"></td>
                        <td class="text-start"><input type="text" class="form-control" v-model="ligne.justification" placeholder="Justification"></td>
                      </tr>
                    </tbody>
                  </table>
                </div>
                <button type="button" class="btn btn-secondary" @click="ajouterLigneInventaire">Ajouter une ligne</button>
                <div class="mt-3"><button type="submit" class="btn btn-success">Valider l'inventaire</button><button type="button" class="btn btn-secondary ms-2" @click="annulerInventaire">Annuler</button></div>
              </form>
            </div>
          </div>
          <div class="table-responsive">
            <table class="table table-hover">
              <thead><tr><th class="text-start" @click="triInventaires('date')">Date</th><th class="text-start" @click="triInventaires('site')">Site</th><th class="text-start" @click="triInventaires('statut')">Statut</th><th>Actions</th></tr></thead>
              <tbody>
                <tr v-for="inv in inventairesFiltres" :key="inv.id"><td class="text-start">{{ formatDate(inv.date) }}</td><td class="text-start">{{ getSiteNom(inv.siteId) }}</td><td class="text-start">{{ inv.statut }}</td><td><button class="btn btn-sm btn-info" @click="voirInventaire(inv.id)">Détails</button></td></tr>
              </tbody>
            </table>
          </div>
        </div>

        <!-- Reconditionnements Huile -->
        <div v-show="ongletHuile === 'reconditionnements'">
          <div class="d-flex align-items-center gap-2 mb-3">
            <button class="btn btn-primary" @click="nouveauReconditionnement" v-if="peutEcrireSite()">Nouveau reconditionnement</button>
            <HelpLink topic="stocks.reconditionnements" />
          </div>
          <div v-if="showReconditionnementForm" class="card mb-3">
            <div class="card-header">Reconditionnement <HelpLink topic="stocks.reconditionnements" /></div>
            <div class="card-body">
              <form @submit.prevent="enregistrerReconditionnement">
                <div class="row">
                  <div class="col-md-4"><label>Site</label><select class="form-select" v-model="reconditionnement.siteId" required @change="onReconditionnementSiteChange"><option v-for="site in sitesEcriture" :key="site.id" :value="site.id">{{ site.nom }}</option></select></div>
                  <div class="col-md-4"><label>Date</label><input type="date" class="form-control" v-model="reconditionnement.date" required></div>
                </div>
                <div class="row mt-3">
                  <div class="col-md-4"><label>Lot</label><select class="form-select" v-model="reconditionnement.lotId" required @change="onReconditionnementLotChange"><option value="">-- Lot --</option><option v-for="lot in lotsReconditionnement" :key="lot.id" :value="lot.id">{{ lot.numero }}</option></select></div>
                  <div class="col-md-4"><label>Conditionnement source</label><select class="form-select" v-model="reconditionnement.conditionnementSource" required @change="onReconditionnementSourceChange"><option value="">-- Conditionnement --</option><option v-for="cond in conditionnementsSource" :key="cond.id" :value="cond.id">{{ cond.nom }} (restant: {{ cond.max }})</option></select></div>
                  <div class="col-md-4"><label>Quantité source</label><input type="number" class="form-control" v-model.number="reconditionnement.quantiteSource" min="1" :max="quantiteSourceMax" required></div>
                </div>
                <div class="row mt-3">
                  <div class="col-md-4"><label>Conditionnement destination</label><select class="form-select" v-model="reconditionnement.conditionnementDestination" required><option value="">-- Conditionnement --</option><option v-for="cond in conditionnementsDest" :key="cond.id" :value="cond.id">{{ cond.nom }}</option></select></div>
                  <div class="col-md-4"><label>Quantité destination</label><input type="number" class="form-control" v-model.number="reconditionnement.quantiteDestination" min="1" required></div>
                </div>
                <div class="row mt-3"><div class="col-md-12"><label>Remarques</label><textarea class="form-control" rows="2" v-model="reconditionnement.remarques" placeholder="Justification en cas de non-équivalence des volumes"></textarea></div></div>
                <div class="mt-3"><button type="submit" class="btn btn-success">Enregistrer</button><button type="button" class="btn btn-secondary ms-2" @click="annulerReconditionnement">Annuler</button></div>
              </form>
            </div>
          </div>
          <div class="table-responsive">
            <table class="table table-hover">
              <thead><tr><th class="text-start" style="width: 12%">Date</th><th class="text-center" style="width: 12%">Site</th><th class="text-center" style="width: 12%">Lot</th><th class="text-center" style="width: 12%">Source</th><th class="text-center" style="width: 12%">Quantité source</th><th class="text-center" style="width: 12%">Destination</th><th class="text-center" style="width: 12%">Quantité dest.</th><th style="width: 7%">Actions</th></tr></thead>
              <tbody>
                <tr v-for="r in reconditionnementsFiltres" :key="r.id"><td class="text-start">{{ formatDate(r.date) }}</td><td class="text-center">{{ getSiteNom(r.siteId) }}</td><td class="text-center">{{ getLotNumero(r.lotId) }}</td><td class="text-center">{{ getConditionnementNom(r.conditionnementSource) }}</td><td class="text-center">{{ r.quantiteSource }}</td><td class="text-center">{{ getConditionnementNom(r.conditionnementDestination) }}</td><td class="text-center">{{ r.quantiteDestination }}</td><td><button class="btn btn-sm btn-info" @click="voirReconditionnement(r.id)">Détails</button></td></tr>
              </tbody>
            </table>
          </div>
        </div>

        <!-- Rapports Huile -->
        <div v-show="ongletHuile === 'rapports'">
          <div class="row mb-3">
            <div class="col-md-4">
              <label>Année</label>
              <select class="form-select" v-model.number="anneeRapports">
                <option v-for="a in anneesDisponiblesRapports" :key="a" :value="a">{{ a }}</option>
              </select>
            </div>
          </div>
          <div class="row mb-4">
            <div class="col-md-4"><div class="card bg-light border-start border-4" :class="totalEcartInventaire > 0 ? 'border-danger' : 'border-success'"><div class="card-body text-center"><h5 class="card-title">Écarts d'inventaire</h5><p class="display-6">{{ formatVolume(totalEcartInventaire) }} L</p></div></div></div>
            <div class="col-md-4"><div class="card bg-light border-start border-4" :class="totalManquantTransfert > 0 ? 'border-danger' : 'border-success'"><div class="card-body text-center"><h5 class="card-title">Manquants lors des transferts</h5><p class="display-6">{{ formatVolume(totalManquantTransfert) }} L</p></div></div></div>
            <div class="col-md-4"><div class="card bg-light border-start border-4" :class="totalPerteReconditionnement > 0 ? 'border-danger' : 'border-success'"><div class="card-body text-center"><h5 class="card-title">Pertes lors des reconditionnements</h5><p class="display-6">{{ formatVolume(totalPerteReconditionnement) }} L</p></div></div></div>
          </div>
          <h5>Écarts d'inventaire</h5>
          <div class="table-responsive mb-4">
            <table class="table table-sm">
              <thead><tr><th class="text-start">Date</th><th class="text-start">Site</th><th class="text-start">Lot</th><th class="text-start">Conditionnement</th><th class="text-end">Théorique</th><th class="text-end">Réel</th><th class="text-end">Écart</th><th class="text-start">Justification</th></tr></thead>
              <tbody>
                <tr v-for="l in ecartsInventaire" :key="l.id"><td class="text-start">{{ formatDate(l.date) }}</td><td class="text-start">{{ getSiteNom(l.siteId) }}</td><td class="text-start">{{ getLotNumero(l.lotId) }}</td><td class="text-start">{{ getConditionnementNom(l.conditionnementId) }}</td><td class="text-end">{{ l.quantiteTheorique }}</td><td class="text-end">{{ l.quantiteReelle }}</td><td class="text-end">{{ l.ecart }}</td><td class="text-start">{{ l.justification }}</td></tr>
              </tbody>
            </table>
          </div>
          <h5>Transferts avec réception incomplète</h5>
          <div class="table-responsive mb-4">
            <table class="table table-sm">
              <thead><tr><th class="text-start">Date</th><th class="text-start">Numéro</th><th class="text-start">Origine</th><th class="text-start">Destination</th><th class="text-start">Lot</th><th class="text-start">Conditionnement</th><th class="text-end">Envoyé</th><th class="text-end">Reçu</th><th class="text-end">Écart</th><th class="text-start">Raison</th></tr></thead>
              <tbody>
                <tr v-for="e in ecartsTransfert" :key="e.id"><td class="text-start">{{ formatDate(e.date) }}</td><td class="text-start">{{ e.numero }}</td><td class="text-start">{{ getSiteNom(e.siteSource) }}</td><td class="text-start">{{ getSiteNom(e.siteDestination) }}</td><td class="text-start">{{ getLotNumero(e.lotId) }}</td><td class="text-start">{{ getConditionnementNom(e.conditionnementId) }}</td><td class="text-end">{{ e.quantite }}</td><td class="text-end">{{ e.quantiteRecue }}</td><td class="text-end">{{ e.quantite - e.quantiteRecue }}</td><td class="text-start">{{ e.raison }}</td></tr>
              </tbody>
            </table>
          </div>
          <h5>Pertes lors des reconditionnements</h5>
          <div class="table-responsive mb-4">
            <table class="table table-sm">
              <thead><tr><th class="text-start">Date</th><th class="text-start">Site</th><th class="text-start">Lot</th><th class="text-start">Source</th><th class="text-center">Quantité source</th><th class="text-start">Destination</th><th class="text-center">Quantité dest.</th><th class="text-end">Perte (L)</th><th class="text-start">Remarques</th></tr></thead>
              <tbody>
                <tr v-for="p in pertesReconditionnement" :key="p.id"><td class="text-start">{{ formatDate(p.date) }}</td><td class="text-start">{{ getSiteNom(p.siteId) }}</td><td class="text-start">{{ getLotNumero(p.lotId) }}</td><td class="text-start">{{ getConditionnementNom(p.conditionnementSource) }}</td><td class="text-center">{{ p.quantiteSource }}</td><td class="text-start">{{ getConditionnementNom(p.conditionnementDestination) }}</td><td class="text-center">{{ p.quantiteDestination }}</td><td class="text-end">{{ p.perte }} L</td><td class="text-start">{{ p.remarques || '-' }}</td></tr>
              </tbody>
            </table>
          </div>
          <h5>Lots créés hors production (inventaire)</h5>
          <div class="table-responsive">
            <table class="table table-sm">
              <thead><tr><th class="text-start">Date</th><th class="text-start">Lot</th><th class="text-start">Site de création</th><th class="text-start">Conditionnement</th><th class="text-end">Quantité initiale</th></tr></thead>
              <tbody>
                <tr v-for="l in lotsHorsProduction" :key="l.id"><td class="text-start">{{ formatDate(l.date) }}</td><td class="text-start">{{ l.numero }}</td><td class="text-start">{{ getSiteNom(l.siteId) }}</td><td class="text-start">{{ getConditionnementNom(l.conditionnementId) }}</td><td class="text-end">{{ l.quantite }}</td></tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>

    <!-- ===== CARBURANT ===== -->
    <div v-if="ongletPrincipal === 'carburant'">
      <div class="row mb-3" v-if="sitesAutorises.length > 1">
        <div class="col-md-4"><label>Site</label><select class="form-select" v-model="siteActif"><option v-for="site in sitesAutorises" :key="site.id" :value="site.id">{{ getSiteOptionLabel(site) }}</option></select></div>
      </div>
      <div v-else-if="sitesAutorises.length === 1" class="mb-3"><strong>Site :</strong> {{ sitesAutorises[0].nom }}</div>

      <ul class="nav nav-tabs mb-3">
        <li class="nav-item"><a class="nav-link" :class="{ active: ongletCarburant === 'etat' }" href="#" @click.prevent="ongletCarburant = 'etat'"><i class="bi bi-box-seam me-1"></i>État des stocks</a></li>
        <li class="nav-item"><a class="nav-link" :class="{ active: ongletCarburant === 'mouvements' }" href="#" @click.prevent="ongletCarburant = 'mouvements'"><i class="bi bi-arrow-left-right me-1"></i>Mouvements</a></li>
        <li class="nav-item"><a class="nav-link" :class="{ active: ongletCarburant === 'inventaire' }" href="#" @click.prevent="ongletCarburant = 'inventaire'"><i class="bi bi-clipboard-check me-1"></i>Inventaire</a></li>
        <li class="nav-item"><a class="nav-link" :class="{ active: ongletCarburant === 'transfert' }" href="#" @click.prevent="ongletCarburant = 'transfert'"><i class="bi bi-truck me-1"></i>Transfert</a></li>
        <li class="nav-item"><a class="nav-link" :class="{ active: ongletCarburant === 'rapports' }" href="#" @click.prevent="ongletCarburant = 'rapports'"><i class="bi bi-graph-up me-1"></i>Rapports</a></li>
      </ul>

      <!-- État carburant -->
      <div v-show="ongletCarburant === 'etat'">
        <div class="table-responsive">
          <table class="table table-bordered table-sm">
            <thead><tr><th>Type</th><th class="text-end">Quantité (L)</th></tr></thead>
            <tbody>
              <tr v-for="ct in carburantTypesFiltres" :key="ct.id"><td>{{ ct.nom }}</td><td class="text-end">{{ formatVolume(getStockCarburant(ct.id)) }}</td></tr>
              <tr v-if="carburantTypesFiltres.length === 0"><td colspan="2" class="text-center text-muted">Aucun type de carburant pour ce site.</td></tr>
              <tr v-else class="table-active fw-bold"><td>Total</td><td class="text-end">{{ formatVolume(totalVolumeCarburantSite(siteActif)) }}</td></tr>            </tbody>
          </table>
        </div>
      </div>

      <!-- Mouvements carburant -->
      <div v-show="ongletCarburant === 'mouvements'">
        <div class="row mb-3">
          <div class="col-md-4">
            <label>Carburant</label>
            <select class="form-select" v-model="carburantFiltreEffectif" @change="pageMouvementsCarburant = 1">
              <option v-for="ct in carburantTypesFiltres" :key="ct.id" :value="ct.id">{{ ct.nom }}</option>
            </select>
          </div>
          <div class="col-md-4">
            <label>Type de mouvement</label>
            <select class="form-select" v-model="filtreSourceCarburant">
              <option value="">Tous</option>
              <option value="production">Production</option>
              <option value="caisse">Caisse</option>
              <option value="transfert">Transfert</option>
              <option value="transfert_annule">Annulation transfert</option>
              <option value="ajustement_inventaire">Inventaire</option>
            </select>
          </div>
          <div class="col-md-4">
            <label>Recherche</label>
            <input type="text" class="form-control" v-model="rechercheMouvementsCarburant" @input="pageMouvementsCarburant = 1" placeholder="Description…">
          </div>
        </div>
        <div class="table-responsive">
          <table class="table table-hover">
            <thead>
              <tr>
                <th class="text-start" style="width: 12%; cursor: pointer;" @click="triMouvementsCarburant('date')">Date <i v-if="triCarburantCol === 'date'" :class="triCarburantOrdre === 'asc' ? 'bi bi-arrow-up' : 'bi bi-arrow-down'"></i></th>
                <th class="text-start" style="width: 10%; cursor: pointer;" @click="triMouvementsCarburant('type')">Type <i v-if="triCarburantCol === 'type'" :class="triCarburantOrdre === 'asc' ? 'bi bi-arrow-up' : 'bi bi-arrow-down'"></i></th>
                <th class="text-start" style="width: 20%; cursor: pointer;" @click="triMouvementsCarburant('description')">Description <i v-if="triCarburantCol === 'description'" :class="triCarburantOrdre === 'asc' ? 'bi bi-arrow-up' : 'bi bi-arrow-down'"></i></th>
                <th class="text-center" style="width: 12%; cursor: pointer;" @click="triMouvementsCarburant('volume')">Volume (L) <i v-if="triCarburantCol === 'volume'" :class="triCarburantOrdre === 'asc' ? 'bi bi-arrow-up' : 'bi bi-arrow-down'"></i></th>
                <th class="text-end" style="width: 12%;">Solde (L)</th>
                <th class="text-center" style="width: 15%;">Statut</th>
                <th class="text-start" style="width: 15%;">Document source</th>
                <th style="width: 11%">Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="m in carburantMouvementsPaginees" :key="m.id">
                <td class="text-start">{{ formatDate(m.date) }}</td>
                <td class="text-start"><span class="badge" :class="getCarburantBadgeClass(m.source)">{{ getCarburantMouvementTypeLabel(m) }}</span></td>
                <td class="text-start">{{ getCarburantMouvementDescription(m) }}</td>
                <td class="text-center" :class="getCarburantMouvementDelta(m) > 0 ? 'text-success fw-medium' : getCarburantMouvementDelta(m) < 0 ? 'text-danger fw-medium' : 'text-muted'">{{ getCarburantMouvementDeltaLabel(m) }}</td>
                <td class="text-end">{{ formatVolume(carburantMouvementBalances[m.id] || 0) }}</td>
                <td class="text-center"><span class="badge bg-success">Validé</span></td>
                <td class="text-start">{{ getCarburantDocumentSource(m) }}</td>
                <td><button class="btn btn-sm btn-info" @click="voirCarburantMouvement(m)">Détails</button></td>
              </tr>
              <tr v-if="carburantMouvementsFiltres.length === 0">
                <td colspan="8" class="text-center text-muted">Aucun mouvement carburant</td>
              </tr>
            </tbody>
          </table>
        </div>
        <div v-if="nbPagesMouvementsCarburant > 1" class="d-flex align-items-center justify-content-between mt-2">
          <small class="text-muted">{{ carburantMouvementsFiltres.length }} mouvement(s) · page {{ pageMouvementsCarburant }} / {{ nbPagesMouvementsCarburant }}</small>
          <div class="btn-group btn-group-sm">
            <button class="btn btn-outline-secondary" :disabled="pageMouvementsCarburant <= 1" @click="pageMouvementsCarburant--"><i class="bi bi-chevron-left"></i></button>
            <button class="btn btn-outline-secondary" :disabled="pageMouvementsCarburant >= nbPagesMouvementsCarburant" @click="pageMouvementsCarburant++"><i class="bi bi-chevron-right"></i></button>
          </div>
        </div>
      </div>

      <!-- Inventaire carburant -->
      <div v-show="ongletCarburant === 'inventaire'">
        <div class="d-flex align-items-center gap-2 mb-3">
          <button v-if="peutEcrireSite()" class="btn btn-primary" @click="nouvelInventaireCarburant">Nouvel inventaire</button>
          <HelpLink topic="stocks.inventaires" />
        </div>
        <div v-if="showInventaireCarburantForm" class="card mb-3">
          <div class="card-header">Inventaire carburant — {{ getSiteNom(siteActif) }}</div>
          <div class="card-body">
            <div class="row mb-3">
              <div class="col-md-4"><label>Date *</label><input type="date" class="form-control" v-model="inventaireCarburant.date" required></div>
            </div>
            <div class="table-responsive">
              <table class="table table-bordered">
                <thead>
                  <tr>
                    <th class="text-start">Type</th>
                    <th class="text-end">Stock théorique (L)</th>
                    <th class="text-end">Stock réel (L)</th>
                    <th class="text-start">Justification</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="(ligne, idx) in inventaireCarburant.lignes" :key="idx">
                    <td class="text-start">{{ getCarburantNom(ligne.carburant_type_id) }}</td>
                    <td class="text-end">{{ ligne.quantiteTheorique }}</td>
                    <td class="text-end"><input type="number" step="0.01" class="form-control text-end" v-model.number="ligne.quantiteReelle" required></td>
                    <td class="text-start"><input type="text" class="form-control" v-model="ligne.justification" placeholder="Justification"></td>
                  </tr>
                  <tr v-if="inventaireCarburant.lignes.length === 0">
                    <td colspan="4" class="text-center text-muted">Aucun type de carburant disponible sur ce site</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <button class="btn btn-success" @click="enregistrerInventaireCarburant">Valider l'inventaire</button>
            <button class="btn btn-secondary ms-2" @click="annulerInventaireCarburant">Annuler</button>
          </div>
        </div>
      </div>
      
      <!-- Transfert carburant -->
      <div v-show="ongletCarburant === 'transfert'">
        <div class="d-flex align-items-center gap-2 mb-3">
          <button class="btn btn-primary" @click="nouveauTransfertCarburant" v-if="peutEcrireSite()">Nouveau transfert</button>
          <HelpLink topic="stocks.transferts" />
        </div>
        <div v-if="showTransfertCarburantForm" class="card mb-3">
          <div class="card-header">Créer un transfert de carburant</div>
          <div class="card-body">
            <form @submit.prevent="enregistrerTransfertCarburant">
              <div class="row">
                <div class="col-md-4">
                  <label>Site source *</label>
                  <select class="form-select" v-model="transfertCarburant.siteSource" required>
                    <option v-for="site in sitesEcriture" :key="site.id" :value="site.id">{{ site.nom }}</option>
                  </select>
                </div>
                <div class="col-md-4">
                  <label>Site destination *</label>
                  <select class="form-select" v-model="transfertCarburant.siteDestination" required>
                    <option v-for="site in sitesAutorises" :key="site.id" :value="site.id">{{ site.nom }}</option>
                  </select>
                </div>
                <div class="col-md-4">
                  <label>Date *</label>
                  <input type="date" class="form-control" v-model="transfertCarburant.dateCreation" required>
                </div>
              </div>
              <h5 class="mt-3">Lignes de transfert</h5>
              <div v-for="(ligne, idx) in transfertCarburant.lignes" :key="idx" class="row mb-2">
                <div class="col-md-4">
                  <select class="form-select" v-model="ligne.carburant_type_id" required>
                    <option value="">-- Type carburant --</option>
                    <option v-for="ct in carburantTypesPourSource" :key="ct.id" :value="ct.id">{{ ct.nom }}</option>
                  </select>
                </div>
                <div class="col-md-3">
                  <input type="number" class="form-control" v-model.number="ligne.quantite" min="1" required placeholder="Qté (L)">
                </div>
                <div class="col-md-3">
                  <button type="button" class="btn btn-sm btn-danger" @click="supprimerLigneTransfertCarburant(idx)">Suppr</button>
                </div>
              </div>
              <button type="button" class="btn btn-secondary" @click="ajouterLigneTransfertCarburant">Ajouter une ligne</button>
              <div class="mt-3">
                <button type="submit" class="btn btn-success">Enregistrer</button>
                <button type="button" class="btn btn-secondary ms-2" @click="annulerTransfertCarburant">Annuler</button>
              </div>
            </form>
          </div>
        </div>

        <div class="table-responsive">
          <table class="table table-hover">
            <thead>
              <tr>
                <th class="text-start">Numéro</th>
                <th class="text-start">Date création</th>
                <th class="text-start">Origine</th>
                <th class="text-start">Destination</th>
                <th class="text-start">Statut</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="t in transfertsCarburantFiltres" :key="t.id">
                <td class="text-start">{{ t.numero }}</td>
                <td class="text-start">{{ formatDate(t.dateCreation) }}</td>
                <td class="text-start">{{ getSiteNom(t.siteSource) }}</td>
                <td class="text-start">{{ getSiteNom(t.siteDestination) }}</td>
                <td class="text-start">{{ t.statut }}</td>
                <td>
                  <button v-if="t.statut === 'en cours' && peutEcrireSite() && t.siteSource === siteActif" class="btn btn-sm btn-danger me-1" @click="annulerTransfertCarburantBackend(t.id)" title="Annuler le transfert">Annuler</button>
                  <button v-if="t.statut === 'confirmé' && peutEcrireSite() && (t.siteSource === siteActif || t.siteDestination === siteActif)" class="btn btn-sm btn-outline-danger me-1" @click="annulerTransfertCarburantConfirme(t.id)" title="Annuler le transfert (compensation)">↩ Annuler</button>
                  <button v-if="t.statut === 'en cours' && peutEcrireSite() && t.siteDestination === siteActif" class="btn btn-sm btn-success me-1" @click="ouvrirConfirmationTransfertCarburant(t.id)">Confirmer réception</button>
                </td>
              </tr>
              <tr v-if="transfertsCarburantFiltres.length === 0">
                <td colspan="6" class="text-center text-muted">Aucun transfert de carburant</td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- Modal confirmation réception carburant -->
        <div v-if="showConfirmationModalCarburant" class="modal" style="display: block; background: rgba(0,0,0,0.5); z-index: 1055;">
          <div class="modal-dialog">
            <div class="modal-content">
              <div class="modal-header">
                <h5 class="modal-title">Confirmer la réception — {{ transfertCarburantEnCours?.numero }}</h5>
                <button type="button" class="btn-close" @click="showConfirmationModalCarburant=false"></button>
              </div>
              <div class="modal-body">
                <table class="table table-sm">
                  <thead>
                    <tr>
                      <th class="text-start">Carburant</th>
                      <th class="text-end">Quantité envoyée</th>
                      <th class="text-end">Quantité reçue</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr v-for="(ligne, idx) in transfertCarburantLignes" :key="idx">
                      <td class="text-start">{{ getCarburantNom(ligne.carburant_type_id) }}</td>
                      <td class="text-end">{{ ligne.quantite }}</td>
                      <td class="text-end"><input type="number" class="form-control text-end" v-model.number="ligne.quantiteRecue" min="0" :max="ligne.quantite"></td>
                    </tr>
                  </tbody>
                </table>
                <div v-if="quantiteManquanteCarburant" class="mt-3">
                  <label for="raisonEcartCarburant">Raison de l'écart (obligatoire si quantité reçue inférieure)</label>
                  <textarea id="raisonEcartCarburant" class="form-control" rows="2" v-model="raisonEcartCarburant" required></textarea>
                </div>
              </div>
              <div class="modal-footer">
                <button class="btn btn-secondary" @click="showConfirmationModalCarburant=false">Annuler</button>
                <button class="btn btn-success" @click="confirmerTransfertCarburant">Confirmer</button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Rapports carburant -->
      <div v-show="ongletCarburant === 'rapports'">
        <div class="row mb-3">
          <div class="col-md-4">
            <label>Année</label>
            <select class="form-select" v-model.number="anneeRapports">
              <option v-for="a in anneesDisponiblesRapports" :key="a" :value="a">{{ a }}</option>
            </select>
          </div>
        </div>
        <div class="row mb-4">
          <div class="col-md-6">
            <div class="card bg-light border-start border-4" :class="totalEcartInventaireCarburant > 0 ? 'border-danger' : 'border-success'">
              <div class="card-body text-center">
                <h5 class="card-title">Écarts d'inventaire carburant</h5>
                <p class="display-6">{{ formatVolume(totalEcartInventaireCarburant) }} L</p>
              </div>
            </div>
          </div>
          <div class="col-md-6">
            <div class="card bg-light border-start border-4" :class="totalManquantTransfertCarburant > 0 ? 'border-danger' : 'border-success'">
              <div class="card-body text-center">
                <h5 class="card-title">Manquants lors des transferts</h5>
                <p class="display-6">{{ formatVolume(totalManquantTransfertCarburant) }} L</p>
              </div>
            </div>
          </div>
        </div>

        <h5>Écarts d'inventaire carburant</h5>
        <div class="table-responsive mb-4">
          <table class="table table-sm">
            <thead>
              <tr>
                <th class="text-start">Date</th>
                <th class="text-start">Site</th>
                <th class="text-start">Carburant</th>
                <th class="text-end">Écart (L)</th>
                <th class="text-start">Type</th>
                <th class="text-start">Justification</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="e in ecartsInventaireCarburant" :key="e.id">
                <td class="text-start">{{ formatDate(e.date) }}</td>
                <td class="text-start">{{ getSiteNom(e.site_id) }}</td>
                <td class="text-start">{{ getCarburantNom(e.carburant_type_id) }}</td>
                <td class="text-end" :class="e.type === 'entree' ? 'text-success' : 'text-danger'">{{ e.type === 'entree' ? '+' : '−' }}{{ formatVolume(e.quantite) }}</td>
                <td class="text-start">{{ e.type === 'entree' ? 'Gain' : 'Perte' }}</td>
                <td class="text-start">{{ e.commentaire || '-' }}</td>
              </tr>
              <tr v-if="ecartsInventaireCarburant.length === 0">
                <td colspan="6" class="text-center text-muted">Aucun écart d'inventaire</td>
              </tr>
            </tbody>
          </table>
        </div>

        <h5>Transferts avec réception incomplète</h5>
        <div class="table-responsive mb-4">
          <table class="table table-sm">
            <thead>
              <tr>
                <th class="text-start">Date</th>
                <th class="text-start">Numéro</th>
                <th class="text-start">Origine</th>
                <th class="text-start">Destination</th>
                <th class="text-start">Carburant</th>
                <th class="text-end">Envoyé</th>
                <th class="text-end">Reçu</th>
                <th class="text-end">Écart</th>
                <th class="text-start">Raison</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="e in ecartsTransfertCarburant" :key="e.id">
                <td class="text-start">{{ formatDate(e.date) }}</td>
                <td class="text-start">{{ e.numero }}</td>
                <td class="text-start">{{ getSiteNom(e.siteSource) }}</td>
                <td class="text-start">{{ getSiteNom(e.siteDestination) }}</td>
                <td class="text-start">{{ getCarburantNom(e.carburant_type_id) }}</td>
                <td class="text-end">{{ formatVolume(e.quantite) }}</td>
                <td class="text-end">{{ formatVolume(e.quantiteRecue) }}</td>
                <td class="text-end text-danger">{{ formatVolume(e.quantite - e.quantiteRecue) }}</td>
                <td class="text-start">{{ e.raison || '-' }}</td>
              </tr>
              <tr v-if="ecartsTransfertCarburant.length === 0">
                <td colspan="9" class="text-center text-muted">Aucun transfert avec écart</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <!-- ===== FOURNITURES ===== -->
    <div v-if="ongletPrincipal === 'fournitures'">
      <div class="row mb-3" v-if="sitesAutorises.length > 1">
        <div class="col-md-4"><label>Site</label><select class="form-select" v-model="siteActif"><option v-for="site in sitesAutorises" :key="site.id" :value="site.id">{{ getSiteOptionLabel(site) }}</option></select></div>
      </div>
      <div v-else-if="sitesAutorises.length === 1" class="mb-3"><strong>Site :</strong> {{ sitesAutorises[0].nom }}</div>

      <ul class="nav nav-tabs mb-3">
        <li class="nav-item"><a class="nav-link" :class="{ active: ongletFournitures === 'etat' }" href="#" @click.prevent="ongletFournitures = 'etat'"><i class="bi bi-box-seam me-1"></i>État des stocks</a></li>
        <li class="nav-item"><a class="nav-link" :class="{ active: ongletFournitures === 'mouvements' }" href="#" @click.prevent="ongletFournitures = 'mouvements'"><i class="bi bi-arrow-left-right me-1"></i>Mouvements</a></li>
        <li class="nav-item"><a class="nav-link" :class="{ active: ongletFournitures === 'inventaire' }" href="#" @click.prevent="ongletFournitures = 'inventaire'"><i class="bi bi-clipboard-check me-1"></i>Inventaire</a></li>
        <li class="nav-item"><a class="nav-link" :class="{ active: ongletFournitures === 'transfert' }" href="#" @click.prevent="ongletFournitures = 'transfert'"><i class="bi bi-truck me-1"></i>Transfert</a></li>
        <li class="nav-item"><a class="nav-link" :class="{ active: ongletFournitures === 'retour' }" href="#" @click.prevent="ongletFournitures = 'retour'"><i class="bi bi-arrow-counterclockwise me-1"></i>Retour bidons</a></li>
        <li class="nav-item"><a class="nav-link" :class="{ active: ongletFournitures === 'rapports' }" href="#" @click.prevent="ongletFournitures = 'rapports'"><i class="bi bi-graph-up me-1"></i>Rapports</a></li>
      </ul>

      <!-- État fournitures -->
      <div v-show="ongletFournitures === 'etat'">
        <div class="table-responsive">
          <table class="table table-sm table-bordered">
            <thead><tr><th>Article</th><th>Type</th><th>Quantité</th></tr></thead>
            <tbody>
              <tr v-for="art in articlesFournitureAvecStock" :key="art.id">
                <td>{{ art.nom }}</td>
                <td>{{ art.type === 'contenant_vide' ? 'Bidon vide' : art.type === 'etiquette' ? 'Étiquette' : art.type }}</td>
                <td class="text-end">{{ getStockFourniture(art.id) }}</td>
              </tr>
              <tr v-if="articlesFournitureAvecStock.length === 0">
                <td colspan="3" class="text-center text-muted">Aucun article en stock</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Mouvements fournitures -->
      <div v-show="ongletFournitures === 'mouvements'">
        <div class="row mb-3">
          <div class="col-md-4">
            <label>Article</label>
            <select class="form-select" v-model="fournitureFiltreEffectif" @change="pageMouvementsFourniture = 1">
              <option v-for="art in articlesFournitureFiltres" :key="art.id" :value="art.id">{{ art.nom }} ({{ art.unite }})</option>
            </select>
          </div>
          <div class="col-md-4">
            <label>Type de mouvement</label>
            <select class="form-select" v-model="filtreSourceFourniture">
              <option value="">Tous</option>
              <option value="production">Production</option>
              <option value="production_annulee">Annulation production</option>
              <option value="caisse">Caisse</option>
              <option value="transfert">Transfert</option>
              <option value="transfert_annule">Annulation transfert</option>
              <option value="ajustement_inventaire">Inventaire</option>
              <option value="reconditionnement_source">Reconditionnement (source)</option>
              <option value="reconditionnement_destination">Reconditionnement (destination)</option>
              <option value="retour_client">Retour client</option>
              <option value="retour_manuel">Retour manuel</option>
            </select>
          </div>
          <div class="col-md-4">
            <label>Recherche</label>
            <input type="text" class="form-control" v-model="rechercheMouvementsFourniture" @input="pageMouvementsFourniture = 1" placeholder="Description…">
          </div>
        </div>
        <div class="table-responsive">
          <table class="table table-hover">
            <thead>
              <tr>
                <th class="text-start" style="width: 12%; cursor: pointer;" @click="triMouvementsFourniture('date')">Date <i v-if="triFournitureCol === 'date'" :class="triFournitureOrdre === 'asc' ? 'bi bi-arrow-up' : 'bi bi-arrow-down'"></i></th>
                <th class="text-start" style="width: 10%; cursor: pointer;" @click="triMouvementsFourniture('type')">Type <i v-if="triFournitureCol === 'type'" :class="triFournitureOrdre === 'asc' ? 'bi bi-arrow-up' : 'bi bi-arrow-down'"></i></th>
                <th class="text-start" style="width: 20%; cursor: pointer;" @click="triMouvementsFourniture('description')">Description <i v-if="triFournitureCol === 'description'" :class="triFournitureOrdre === 'asc' ? 'bi bi-arrow-up' : 'bi bi-arrow-down'"></i></th>
                <th class="text-center" style="width: 12%; cursor: pointer;" @click="triMouvementsFourniture('volume')">Volume <i v-if="triFournitureCol === 'volume'" :class="triFournitureOrdre === 'asc' ? 'bi bi-arrow-up' : 'bi bi-arrow-down'"></i></th>
                <th class="text-end" style="width: 12%;">Solde</th>
                <th class="text-center" style="width: 15%;">Statut</th>
                <th class="text-start" style="width: 15%;">Document source</th>
                <th style="width: 11%">Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="m in mouvementsFournituresPaginees" :key="m.id">
                <td class="text-start">{{ formatDate(m.date) }}</td>
                <td class="text-start"><span class="badge" :class="getFournitureBadgeClass(m.source)">{{ getFournitureMouvementTypeLabel(m) }}</span></td>
                <td class="text-start">{{ getFournitureMouvementDescription(m) }}</td>
                <td class="text-center" :class="getFournitureMouvementDelta(m) > 0 ? 'text-success fw-medium' : getFournitureMouvementDelta(m) < 0 ? 'text-danger fw-medium' : 'text-muted'">{{ getFournitureMouvementDeltaLabel(m) }}</td>
                <td class="text-end">{{ formatVolume(fournitureMouvementBalances[m.id] || 0) }}</td>
                <td class="text-center"><span class="badge bg-success">Validé</span></td>
                <td class="text-start">{{ getFournitureDocumentSource(m) }}</td>
                <td><button class="btn btn-sm btn-info" @click="voirFournitureMouvement(m)">Détails</button></td>
              </tr>
              <tr v-if="mouvementsFournituresFiltres.length === 0">
                <td colspan="8" class="text-center text-muted">Aucun mouvement d’emballage</td>
              </tr>
            </tbody>
          </table>
        </div>
        <div v-if="nbPagesMouvementsFourniture > 1" class="d-flex align-items-center justify-content-between mt-2">
          <small class="text-muted">{{ mouvementsFournituresFiltres.length }} mouvement(s) · page {{ pageMouvementsFourniture }} / {{ nbPagesMouvementsFourniture }}</small>
          <div class="btn-group btn-group-sm">
            <button class="btn btn-outline-secondary" :disabled="pageMouvementsFourniture <= 1" @click="pageMouvementsFourniture--"><i class="bi bi-chevron-left"></i></button>
            <button class="btn btn-outline-secondary" :disabled="pageMouvementsFourniture >= nbPagesMouvementsFourniture" @click="pageMouvementsFourniture++"><i class="bi bi-chevron-right"></i></button>
          </div>
        </div>
      </div>

      <!-- Inventaire emballage -->
      <div v-show="ongletFournitures === 'inventaire'">
        <div class="d-flex align-items-center gap-2 mb-3">
          <button v-if="peutEcrireSite()" class="btn btn-primary" @click="nouvelInventaireFourniture">Nouvel inventaire</button>
          <HelpLink topic="stocks.inventaires" />
        </div>
        <div v-if="showInventaireFournitureForm" class="card mb-3">
          <div class="card-header">Inventaire emballage — {{ getSiteNom(siteActif) }}</div>
          <div class="card-body">
            <div class="row mb-3">
              <div class="col-md-4"><label>Date *</label><input type="date" class="form-control" v-model="inventaireFourniture.date" required></div>
            </div>
            <div class="table-responsive">
              <table class="table table-bordered">
                <thead>
                  <tr>
                    <th class="text-start">Article</th>
                    <th class="text-start">Type</th>
                    <th class="text-end">Stock théorique</th>
                    <th class="text-end">Stock réel</th>
                    <th class="text-start">Justification</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="(ligne, idx) in inventaireFourniture.lignes" :key="idx">
                    <td class="text-start">{{ getArticleFournitureNom(ligne.article_id) }}</td>
                    <td class="text-start">{{ getArticleFournitureTypeLabel(ligne.article_id) }}</td>
                    <td class="text-end">{{ ligne.quantiteTheorique }}</td>
                    <td class="text-end"><input type="number" class="form-control text-end" v-model.number="ligne.quantiteReelle" required></td>
                    <td class="text-start"><input type="text" class="form-control" v-model="ligne.justification" placeholder="Justification"></td>
                  </tr>
                  <tr v-if="inventaireFourniture.lignes.length === 0">
                    <td colspan="5" class="text-center text-muted">Aucun article disponible sur ce site</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <button class="btn btn-success" @click="enregistrerInventaireFourniture">Valider l'inventaire</button>
            <button class="btn btn-secondary ms-2" @click="annulerInventaireFourniture">Annuler</button>
          </div>
        </div>
      </div>

      <!-- Transfert fournitures -->
      <div v-show="ongletFournitures === 'transfert'">
        <div class="d-flex align-items-center gap-2 mb-3">
          <button class="btn btn-primary" @click="nouveauTransfertFourniture" v-if="peutEcrireSite()">Nouveau transfert</button>
          <HelpLink topic="stocks.transferts" />
        </div>

        <div v-if="showTransfertFournitureForm" class="card mb-3">
          <div class="card-header">Créer un transfert d’emballage</div>
          <div class="card-body">
            <form @submit.prevent="enregistrerTransfertFourniture">
              <div class="row">
                <div class="col-md-4">
                  <label>Site source *</label>
                  <select class="form-select" v-model="transfertFourniture.siteSource" required>
                    <option v-for="s in sitesEcriture" :key="s.id" :value="s.id">{{ s.nom }}</option>
                  </select>
                </div>
                <div class="col-md-4">
                  <label>Site destination *</label>
                  <select class="form-select" v-model="transfertFourniture.siteDestination" required>
                    <option v-for="s in sitesAutorises" :key="s.id" :value="s.id">{{ s.nom }}</option>
                  </select>
                </div>
                <div class="col-md-4">
                  <label>Date *</label>
                  <input type="date" class="form-control" v-model="transfertFourniture.dateCreation" required>
                </div>
              </div>
              <h5 class="mt-3">Lignes de transfert</h5>
              <div v-for="(ligne, idx) in transfertFourniture.lignes" :key="idx" class="row mb-2">
                <div class="col-md-4">
                  <select class="form-select" v-model="ligne.article_id" required>
                    <option value="">-- Article --</option>
                    <option v-for="art in articlesFourniture" :key="art.id" :value="art.id">{{ art.nom }} ({{ art.unite }})</option>
                  </select>
                </div>
                <div class="col-md-3">
                  <input type="number" class="form-control" v-model.number="ligne.quantite" min="1" required placeholder="Qté">
                </div>
                <div class="col-md-3">
                  <button type="button" class="btn btn-sm btn-danger" @click="transfertFourniture.lignes.splice(idx,1)">Suppr</button>
                </div>
              </div>
              <button type="button" class="btn btn-secondary" @click="ajouterLigneTransfertFourniture">Ajouter une ligne</button>
              <div class="mt-3">
                <button type="submit" class="btn btn-success">Enregistrer</button>
                <button type="button" class="btn btn-secondary ms-2" @click="showTransfertFournitureForm=false">Annuler</button>
              </div>
            </form>
          </div>
        </div>

        <div class="table-responsive">
          <table class="table table-hover">
            <thead>
              <tr>
                <th class="text-start">Numéro</th>
                <th class="text-start">Date création</th>
                <th class="text-start">Origine</th>
                <th class="text-start">Destination</th>
                <th class="text-start">Statut</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="t in transfertFournituresFiltres" :key="t.id">
                <td class="text-start">{{ t.numero }}</td>
                <td class="text-start">{{ formatDate(t.dateCreation) }}</td>
                <td class="text-start">{{ getSiteNom(t.siteSource) }}</td>
                <td class="text-start">{{ getSiteNom(t.siteDestination) }}</td>
                <td class="text-start">{{ t.statut }}</td>
                <td>
                  <button v-if="t.statut === 'en cours' && peutEcrireSite() && t.siteSource === siteActif" class="btn btn-sm btn-danger me-1" @click="annulerTransfertFourniture(t.id)">Annuler</button>
                  <button v-if="t.statut === 'confirmé' && peutEcrireSite() && (t.siteSource === siteActif || t.siteDestination === siteActif)" class="btn btn-sm btn-outline-danger me-1" @click="annulerTransfertFournitureConfirme(t.id)" title="Annuler le transfert (compensation)">↩ Annuler</button>
                  <button v-if="t.statut === 'en cours' && peutEcrireSite() && t.siteDestination === siteActif" class="btn btn-sm btn-success me-1" @click="ouvrirConfirmationTransfertFourniture(t)">Confirmer réception</button>
                </td>
              </tr>
              <tr v-if="transfertFournituresFiltres.length === 0">
                <td colspan="6" class="text-center text-muted">Aucun transfert d’emballage</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Retour bidons (emballage) -->
      <div v-show="ongletFournitures === 'retour'">
        <div class="row mb-3">
          <div class="col-md-4">
            <label>Filtrer par statut</label>
            <select class="form-select" v-model="filtreConsignationStatut">
              <option value="en_cours">En attente + Partiels</option>
              <option value="en_attente">En attente seulement</option>
              <option value="partiel">Partiels seulement</option>
              <option value="retourne">Retournés</option>
              <option value="tous">Tous</option>
            </select>
          </div>
        </div>
        <div class="table-responsive mb-4">
          <table class="table table-sm table-hover">
            <thead>
              <tr>
                <th class="text-start">Date livraison</th>
                <th class="text-start">Client</th>
                <th class="text-start">Facture</th>
                <th class="text-start">Conditionnement</th>
                <th class="text-end">Attendu</th>
                <th class="text-end">Retourné</th>
                <th class="text-end">Reste</th>
                <th class="text-start">Statut</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="c in consignationsFiltrees" :key="c.id">
                <td class="text-start">{{ formatDate(c.dateLivraison) }}</td>
                <td class="text-start">{{ getClientNomConsignation(c.clientId) }}</td>
                <td class="text-start">{{ getFactureNumeroConsignation(c.factureId) }}</td>
                <td class="text-start">{{ getConditionnementNom(c.conditionnementId) }}</td>
                <td class="text-end">{{ c.quantite_attendue }}</td>
                <td class="text-end">{{ c.quantite_retournee || 0 }}</td>
                <td class="text-end">{{ (c.quantite_attendue || 0) - (c.quantite_retournee || 0) }}</td>
                <td class="text-start">
                  <span class="badge" :class="getConsignationBadgeClass(c)">{{ getConsignationStatutLabel(c) }}</span>
                </td>
                <td>
                  <button v-if="c.statut !== 'retourne' && c.statut !== 'annule' && peutEcrireSite()" class="btn btn-sm btn-success" @click="ouvrirModalRetour(c)">Marquer retour</button>
                </td>
              </tr>
              <tr v-if="consignationsFiltrees.length === 0">
                <td colspan="9" class="text-center text-muted">Aucune consignation à afficher</td>
              </tr>
            </tbody>
          </table>
        </div>

        <details class="mb-3">
          <summary class="btn btn-link">➕ Retour exceptionnel (sans facture)</summary>
          <div class="card mt-2">
            <div class="card-body">
              <h6>Enregistrer un retour manuel</h6>
              <div class="row">
                <div class="col-md-3">
                  <label>Conditionnement retourné</label>
                  <select class="form-select" v-model="retourForm.conditionnementId">
                    <option v-for="cond in conditionnementsRetournables" :key="cond.id" :value="cond.id">{{ cond.nom }} ({{ cond.capaciteL }}L)</option>
                  </select>
                </div>
                <div class="col-md-2"><label>Quantité</label><input type="number" class="form-control" v-model.number="retourForm.quantite" min="1"></div>
                <div class="col-md-3"><label>Site de réception</label><select class="form-select" v-model="retourForm.site_id"><option v-for="s in sitesEcriture" :key="s.id" :value="s.id">{{ s.nom }}</option></select></div>
                <div class="col-md-2"><label>Date</label><input type="date" class="form-control" v-model="retourForm.date"></div>
                <div class="col-md-2"><button class="btn btn-primary mt-4" @click="enregistrerRetour" v-if="peutEcrireSite()">Enregistrer</button></div>
              </div>
            </div>
          </div>
        </details>
      </div>

      <!-- Rapports emballage -->
      <div v-show="ongletFournitures === 'rapports'">
        <div class="row mb-3">
          <div class="col-md-4">
            <label>Année</label>
            <select class="form-select" v-model.number="anneeRapports">
              <option v-for="a in anneesDisponiblesRapports" :key="a" :value="a">{{ a }}</option>
            </select>
          </div>
        </div>
        <div class="row mb-4">
            <div class="col-md-6">
              <div class="card bg-light border-start border-4" :class="totalEcartInventaireFourniture > 0 ? 'border-danger' : 'border-success'">
                <div class="card-body text-center">
                  <h5 class="card-title">Écarts d'inventaire emballage</h5>
                  <p class="display-6">{{ formatVolume(totalEcartInventaireFourniture) }} unités</p>
                </div>
              </div>
            </div>
            <div class="col-md-6">
              <div class="card bg-light border-start border-4" :class="totalManquantTransfertFourniture > 0 ? 'border-danger' : 'border-success'">
                <div class="card-body text-center">
                  <h5 class="card-title">Manquants lors des transferts</h5>
                  <p class="display-6">{{ formatVolume(totalManquantTransfertFourniture) }} unités</p>
                </div>
              </div>
            </div>

          <h5>Écarts d'inventaire emballage</h5>
          <div class="table-responsive mb-4">
            <table class="table table-sm">
              <thead>
                <tr>
                  <th class="text-start">Date</th>
                  <th class="text-start">Site</th>
                  <th class="text-start">Article</th>
                  <th class="text-end">Écart</th>
                  <th class="text-start">Type</th>
                  <th class="text-start">Justification</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="e in ecartsInventaireFourniture" :key="e.id">
                  <td class="text-start">{{ formatDate(e.date) }}</td>
                  <td class="text-start">{{ getSiteNom(e.site_id) }}</td>
                  <td class="text-start">{{ getArticleFournitureNom(e.type_id) }}</td>
                  <td class="text-end" :class="e.type === 'entree' ? 'text-success' : 'text-danger'">{{ e.type === 'entree' ? '+' : '−' }}{{ formatVolume(e.quantite) }}</td>
                  <td class="text-start">{{ e.type === 'entree' ? 'Gain' : 'Perte' }}</td>
                  <td class="text-start">{{ e.commentaire || '-' }}</td>
                </tr>
                <tr v-if="ecartsInventaireFourniture.length === 0">
                  <td colspan="6" class="text-center text-muted">Aucun écart d'inventaire</td>
                </tr>
              </tbody>
            </table>
          </div>

          <h5>Transferts avec réception incomplète</h5>
          <div class="table-responsive mb-4">
            <table class="table table-sm">
              <thead>
                <tr>
                  <th class="text-start">Date</th>
                  <th class="text-start">Numéro</th>
                  <th class="text-start">Origine</th>
                  <th class="text-start">Destination</th>
                  <th class="text-start">Article</th>
                  <th class="text-end">Envoyé</th>
                  <th class="text-end">Reçu</th>
                  <th class="text-end">Écart</th>
                  <th class="text-start">Raison</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="e in ecartsTransfertFourniture" :key="e.id">
                  <td class="text-start">{{ formatDate(e.date) }}</td>
                  <td class="text-start">{{ e.numero }}</td>
                  <td class="text-start">{{ getSiteNom(e.siteSource) }}</td>
                  <td class="text-start">{{ getSiteNom(e.siteDestination) }}</td>
                  <td class="text-start">{{ getArticleFournitureNom(e.article_id) }}</td>
                  <td class="text-end">{{ formatVolume(e.quantite) }}</td>
                  <td class="text-end">{{ formatVolume(e.quantiteRecue) }}</td>
                  <td class="text-end text-danger">{{ formatVolume(e.quantite - e.quantiteRecue) }}</td>
                  <td class="text-start">{{ e.raison || '-' }}</td>
                </tr>
                <tr v-if="ecartsTransfertFourniture.length === 0">
                  <td colspan="9" class="text-center text-muted">Aucun transfert avec écart</td>
                </tr>
              </tbody>
            </table>
          </div>

          <h5>Consignations en attente de retour</h5>
          <div class="table-responsive mb-4">
            <table class="table table-sm">
              <thead>
                <tr>
                  <th class="text-start">Date livraison</th>
                  <th class="text-start">Client</th>
                  <th class="text-start">Facture</th>
                  <th class="text-start">Conditionnement</th>
                  <th class="text-end">Attendu</th>
                  <th class="text-end">Retourné</th>
                  <th class="text-end">Reste</th>
                  <th class="text-start">Statut</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="c in consignationsEnAttente" :key="c.id">
                  <td class="text-start">{{ formatDate(c.dateLivraison) }}</td>
                  <td class="text-start">{{ getClientNomConsignation(c.clientId) }}</td>
                  <td class="text-start">{{ getFactureNumeroConsignation(c.factureId) }}</td>
                  <td class="text-start">{{ getConditionnementNom(c.conditionnementId) }}</td>
                  <td class="text-end">{{ c.quantite_attendue }}</td>
                  <td class="text-end">{{ c.quantite_retournee || 0 }}</td>
                  <td class="text-end">{{ (c.quantite_attendue || 0) - (c.quantite_retournee || 0) }}</td>
                  <td class="text-start"><span class="badge" :class="getConsignationBadgeClass(c)">{{ getConsignationStatutLabel(c) }}</span></td>
                </tr>
                <tr v-if="consignationsEnAttente.length === 0">
                  <td colspan="8" class="text-center text-muted">Aucune consignation en attente</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <!-- Modal retour -->
        <div v-if="showRetourModal" class="modal" style="display:block; background:rgba(0,0,0,0.5); z-index:1055;">
          <div class="modal-dialog">
            <div class="modal-content">
              <div class="modal-header">
                <h5>Retour de bidons</h5>
                <button type="button" class="btn-close" @click="showRetourModal=false"></button>
              </div>
              <div class="modal-body">
                <p><strong>Client :</strong> {{ getClientNomConsignation(consignationEnCours?.clientId) }}</p>
                <p><strong>Facture :</strong> {{ getFactureNumeroConsignation(consignationEnCours?.factureId) }}</p>
                <p><strong>Conditionnement :</strong> {{ getConditionnementNom(consignationEnCours?.conditionnementId) }}</p>
                <p><strong>Attendu :</strong> {{ consignationEnCours?.quantite_attendue }} · <strong>Déjà retourné :</strong> {{ consignationEnCours?.quantite_retournee || 0 }}</p>
                <div class="mb-3">
                  <label>Quantité retournée *</label>
                  <input type="number" class="form-control" v-model.number="retourModal.quantite" min="1">
                  <small class="text-muted">Reste à retourner : {{ (consignationEnCours?.quantite_attendue || 0) - (consignationEnCours?.quantite_retournee || 0) }} (dépassement autorisé)</small>
                </div>
                <div class="mb-3">
                  <label>Site de réception *</label>
                  <select class="form-select" v-model="retourModal.site_id">
                    <option v-for="s in sitesEcriture" :key="s.id" :value="s.id">{{ s.nom }}</option>
                  </select>
                </div>
                <div class="mb-3">
                  <label>Date *</label>
                  <input type="date" class="form-control" v-model="retourModal.date">
                </div>
              </div>
              <div class="modal-footer">
                <button class="btn btn-secondary" @click="showRetourModal=false">Annuler</button>
                <button class="btn btn-success" @click="validerRetourModal">Enregistrer le retour</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- ================= MODALES ================= -->

    <!-- Modal Mouvement -->
    <div v-if="detailMouvement" class="modal" style="display: block; background: rgba(0,0,0,0.5);">
      <div class="modal-dialog modal-lg">
        <div class="modal-content">
          <div class="modal-header"><h5>Détails mouvement</h5><button class="btn-close" @click="detailMouvement=null"></button></div>
          <div class="modal-body">
            <p><strong>Date :</strong> {{ formatDate(detailMouvement.date) }}</p>
            <p><strong>Type :</strong> {{ detailMouvement.type }}</p>
            <p><strong>Description :</strong> {{ detailMouvement.description }}</p>
            <p><strong>Statut :</strong> {{ detailMouvement.statut }}</p>
            <p v-if="detailMouvement.notes && detailMouvement.notes.includes('Client :')"><strong>Client :</strong> {{ extractClientName(detailMouvement.notes) }}</p>
            <h6>Lignes</h6>
            <div class="table-responsive" style="max-height: 400px; overflow-y: auto;">
              <table class="table table-sm">
                <thead><tr><th class="text-start">Lot</th><th class="text-start">Conditionnement</th><th class="text-end">Quantité</th><th class="text-end">Volume (L)</th><th class="text-start">Site de stockage</th><th v-if="detailMouvement.type !== 'livraison'" class="text-start">Site destination</th></tr></thead>
                <tbody>
                  <tr v-for="l in detailMouvement.lignes" :key="l.id"><td class="text-start">{{ getLotNumero(l.lotId) }}</td><td class="text-start">{{ getConditionnementNom(l.conditionnementId) }}</td><td class="text-end">{{ l.quantite }}</td><td class="text-end">{{ formatVolume(l.quantite * getCapaciteConditionnement(l.conditionnementId)) }}</td><td class="text-start">{{ getSiteNom(l.siteSource) || '-' }}</td><td v-if="detailMouvement.type !== 'livraison'" class="text-start">{{ getSiteNom(l.siteDestination) || '-' }}</td></tr>
                </tbody>
              </table>
            </div>
          </div>
          <div class="modal-footer"><button class="btn btn-secondary" @click="detailMouvement=null">Fermer</button></div>
        </div>
      </div>
    </div>

    <!-- Modal Mouvement carburant -->
    <div v-if="detailCarburantMouvement" class="modal" style="display: block; background: rgba(0,0,0,0.5);">
      <div class="modal-dialog">
        <div class="modal-content">
          <div class="modal-header">
            <h5>Détails mouvement carburant</h5>
            <button class="btn-close" @click="detailCarburantMouvement=null"></button>
          </div>
          <div class="modal-body">
            <p><strong>Date :</strong> {{ formatDate(detailCarburantMouvement.date) }}</p>
            <p><strong>Type :</strong> {{ getCarburantMouvementTypeLabel(detailCarburantMouvement) }}</p>
            <p><strong>Carburant :</strong> {{ getCarburantNom(detailCarburantMouvement.carburant_type_id) }}</p>
            <p><strong>Quantité :</strong> {{ formatVolume(detailCarburantMouvement.quantite) }} L</p>
            <p><strong>Direction :</strong> {{ detailCarburantMouvement.type === 'entree' ? 'Entrée' : 'Sortie' }}</p>
            <p v-if="detailCarburantMouvement.utilisation_id"><strong>Utilisation :</strong> {{ getUtilisationNom(detailCarburantMouvement.utilisation_id) }}</p>
            <p><strong>Source :</strong> {{ getCarburantDocumentSource(detailCarburantMouvement) }}</p>
          </div>
          <div class="modal-footer">
            <button class="btn btn-secondary" @click="detailCarburantMouvement=null">Fermer</button>
          </div>
        </div>
      </div>
    </div>

    <!-- Modal Mouvement fourniture -->
    <div v-if="detailFournitureMouvement" class="modal" style="display: block; background: rgba(0,0,0,0.5);">
      <div class="modal-dialog">
        <div class="modal-content">
          <div class="modal-header">
            <h5>Détails mouvement emballage</h5>
            <button class="btn-close" @click="detailFournitureMouvement=null"></button>
          </div>
          <div class="modal-body">
            <p><strong>Date :</strong> {{ formatDate(detailFournitureMouvement.date) }}</p>
            <p><strong>Type :</strong> {{ getFournitureMouvementTypeLabel(detailFournitureMouvement) }}</p>
            <p><strong>Article :</strong> {{ getArticleFournitureNom(detailFournitureMouvement.type_id) }}</p>
            <p><strong>Quantité :</strong> {{ formatVolume(detailFournitureMouvement.quantite) }}</p>
            <p><strong>Direction :</strong> {{ detailFournitureMouvement.type === 'entree' ? 'Entrée' : 'Sortie' }}</p>
            <p><strong>Source :</strong> {{ getFournitureDocumentSource(detailFournitureMouvement) }}</p>
            <p v-if="detailFournitureMouvement.commentaire"><strong>Commentaire :</strong> {{ detailFournitureMouvement.commentaire }}</p>
          </div>
          <div class="modal-footer">
            <button class="btn btn-secondary" @click="detailFournitureMouvement=null">Fermer</button>
          </div>
        </div>
      </div>
    </div>

    <!-- Modal Transfert -->
    <div v-if="detailTransfert" class="modal" style="display: block; background: rgba(0,0,0,0.5);">
      <div class="modal-dialog modal-lg">
        <div class="modal-content">
          <div class="modal-header"><h5>Détails transfert</h5><button class="btn-close" @click="detailTransfert=null"></button></div>
          <div class="modal-body">
            <p><strong>Numéro :</strong> {{ detailTransfert.numero }}</p>
            <p><strong>Date création :</strong> {{ formatDate(detailTransfert.dateCreation) }}</p>
            <p><strong>Origine :</strong> {{ getSiteNom(detailTransfert.siteSource) }}</p>
            <p><strong>Destination :</strong> {{ getSiteNom(detailTransfert.siteDestination) }}</p>
            <p><strong>Statut :</strong> {{ detailTransfert.statut }}</p>
            <h6>Lignes</h6>
            <table class="table table-sm">
              <thead><tr><th class="text-start">Lot</th><th class="text-start">Conditionnement</th><th class="text-end">Quantité</th><th class="text-end">Reçue</th></tr></thead>
              <tbody>
                <tr v-for="l in detailTransfertLignes" :key="l.id"><td class="text-start">{{ getLotNumero(l.lotId) }}</td><td class="text-start">{{ getConditionnementNom(l.conditionnementId) }}</td><td class="text-end">{{ l.quantite }}</td><td class="text-end">{{ l.quantiteRecue }}</td></tr>
              </tbody>
            </table>
          </div>
          <div class="modal-footer"><button class="btn btn-secondary" @click="detailTransfert=null">Fermer</button></div>
        </div>
      </div>
    </div>

    <!-- Modal Inventaire -->
    <div v-if="detailInventaire" class="modal" style="display: block; background: rgba(0,0,0,0.5);">
      <div class="modal-dialog modal-lg">
        <div class="modal-content">
          <div class="modal-header"><h5>Détails inventaire</h5><button class="btn-close" @click="detailInventaire=null"></button></div>
          <div class="modal-body">
            <p><strong>Date :</strong> {{ formatDate(detailInventaire.date) }}</p>
            <p><strong>Site :</strong> {{ getSiteNom(detailInventaire.siteId) }}</p>
            <p><strong>Statut :</strong> {{ detailInventaire.statut }}</p>
            <h6>Lignes</h6>
            <table class="table table-sm">
              <thead><tr><th class="text-start">Lot</th><th class="text-start">Conditionnement</th><th class="text-end">Théorique</th><th class="text-end">Réelle</th><th class="text-end">Écart</th><th class="text-start">Justification</th></tr></thead>
              <tbody>
                <tr v-for="l in detailInventaireLignes" :key="l.id"><td class="text-start">{{ getLotNumero(l.lotId) }}</td><td class="text-start">{{ getConditionnementNom(l.conditionnementId) }}</td><td class="text-end">{{ l.quantiteTheorique }}</td><td class="text-end">{{ l.quantiteReelle }}</td><td class="text-end">{{ l.ecart }}</td><td class="text-start">{{ l.justification }}</td></tr>
              </tbody>
            </table>
          </div>
          <div class="modal-footer"><button class="btn btn-secondary" @click="detailInventaire=null">Fermer</button></div>
        </div>
      </div>
    </div>

    <!-- Modal Reconditionnement -->
    <div v-if="detailReconditionnement" class="modal" style="display: block; background: rgba(0,0,0,0.5);">
      <div class="modal-dialog modal-lg">
        <div class="modal-content">
          <div class="modal-header"><h5>Détails reconditionnement</h5><button class="btn-close" @click="detailReconditionnement=null"></button></div>
          <div class="modal-body">
            <p><strong>Date :</strong> {{ formatDate(detailReconditionnement.date) }}</p>
            <p><strong>Site :</strong> {{ getSiteNom(detailReconditionnement.siteId) }}</p>
            <p><strong>Lot :</strong> {{ getLotNumero(detailReconditionnement.lotId) }}</p>
            <p><strong>Source :</strong> {{ getConditionnementNom(detailReconditionnement.conditionnementSource) }} → {{ detailReconditionnement.quantiteSource }} unités</p>
            <p><strong>Reconditionnement :</strong> {{ getConditionnementNom(detailReconditionnement.conditionnementDestination) }} → {{ detailReconditionnement.quantiteDestination }} unités</p>
            <p><strong>Remarques :</strong> {{ detailReconditionnement.remarques }}</p>
            <h6>Mouvements associés</h6>
            <table class="table table-sm">
              <thead><tr><th class="text-start">Date</th><th class="text-start">Description</th><th class="text-end">Volume (L)</th></tr></thead>
              <tbody>
                <tr v-for="m in detailReconditionnement.mouvements" :key="m.id"><td class="text-start">{{ formatDate(m.date) }}</td><td class="text-start">{{ m.description }}</td><td class="text-end">{{ formatVolume(m.volumeTotal) }}</td></tr>
              </tbody>
            </table>
          </div>
          <div class="modal-footer"><button class="btn btn-secondary" @click="detailReconditionnement=null">Fermer</button></div>
        </div>
      </div>
    </div>

    <!-- Modal Confirmation Transfert fourniture -->
    <div v-if="showConfirmationModalFourniture" class="modal" style="display: block; background: rgba(0,0,0,0.5); z-index: 1055;">
      <div class="modal-dialog">
        <div class="modal-content">
          <div class="modal-header">
            <h5 class="modal-title">Confirmer la réception — {{ transfertFournitureEnCours?.numero }}</h5>
            <button type="button" class="btn-close" @click="showConfirmationModalFourniture=false"></button>
          </div>
          <div class="modal-body">
            <table class="table table-sm">
              <thead>
                <tr>
                  <th class="text-start">Article</th>
                  <th class="text-end">Quantité envoyée</th>
                  <th class="text-end">Quantité reçue</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="(ligne, idx) in transfertFournitureLignesModal" :key="idx">
                  <td class="text-start">{{ getArticleFournitureNom(ligne.article_id) }}</td>
                  <td class="text-end">{{ ligne.quantite }}</td>
                  <td class="text-end"><input type="number" class="form-control text-end" v-model.number="ligne.quantiteRecue" min="0" :max="ligne.quantite"></td>
                </tr>
              </tbody>
            </table>
            <div v-if="quantiteManquanteFourniture" class="mt-3">
              <label for="raisonEcartFourniture">Raison de l’écart (obligatoire si quantité reçue inférieure)</label>
              <textarea id="raisonEcartFourniture" class="form-control" rows="2" v-model="raisonEcartFourniture" required></textarea>
            </div>
          </div>
          <div class="modal-footer">
            <button class="btn btn-secondary" @click="showConfirmationModalFourniture=false">Annuler</button>
            <button class="btn btn-success" @click="confirmerTransfertFourniture">Confirmer</button>
          </div>
        </div>
      </div>
    </div>

    <!-- Modal Confirmation Transfert (huile) -->
    <div v-if="showConfirmationModal" class="modal" style="display: block; background: rgba(0,0,0,0.5);">
      <div class="modal-dialog">
        <div class="modal-content">
          <div class="modal-header"><h5 class="modal-title">Confirmer la réception</h5><button type="button" class="btn-close" @click="showConfirmationModal=false"></button></div>
          <div class="modal-body">
            <p>Transfert {{ transfertEnCours?.numero }}</p>
            <table class="table table-sm">
              <thead><tr><th class="text-start">Lot</th><th class="text-start">Conditionnement</th><th class="text-end">Quantité envoyée</th><th class="text-end">Quantité reçue</th></tr></thead>
              <tbody>
                <tr v-for="(ligne, idx) in transfertLignes" :key="idx"><td class="text-start">{{ getLotNumero(ligne.lotId) }}</td><td class="text-start">{{ getConditionnementNom(ligne.conditionnementId) }}</td><td class="text-end">{{ ligne.quantite }}</td><td class="text-end"><input type="number" class="form-control text-end" v-model.number="ligne.quantiteRecue" min="0" :max="ligne.quantite"></td></tr>
              </tbody>
            </table>
            <div v-if="quantiteManquante" class="mt-3"><label for="raisonEcart">Raison de l’écart (obligatoire si quantité reçue inférieure)</label><textarea id="raisonEcart" class="form-control" rows="2" v-model="raisonEcart" required></textarea></div>
          </div>
          <div class="modal-footer"><button class="btn btn-secondary" @click="showConfirmationModal=false">Annuler</button><button class="btn btn-success" @click="confirmerTransfert">Confirmer</button></div>
        </div>
      </div>
    </div>


    <!-- Toasts -->
    <div v-if="toasts.length > 0" style="position: fixed; top: 80px; right: 20px; z-index: 9999; min-width: 280px; max-width: 400px;">
      <div v-for="t in toasts" :key="t.id" class="alert shadow-sm mb-2" :class="'alert-' + t.type" style="animation: slideIn 0.2s ease-out;">
        <div class="d-flex align-items-start gap-2">
          <i class="bi" :class="t.type === 'success' ? 'bi-check-circle-fill' : t.type === 'danger' ? 'bi-exclamation-triangle-fill' : 'bi-info-circle-fill'"></i>
          <div class="flex-grow-1 small">{{ t.message }}</div>
          <button type="button" class="btn-close btn-sm" @click="removeToast(t.id)"></button>
        </div>
      </div>
    </div>

  </div>
</template>

<script>
import { db } from '../db';
import apiService from '../services/api';
import Chart from 'chart.js/auto';
import { hasPermission } from '../utils/permissions';
import notificationService from '../services/notificationService';
import HelpLink from './HelpLink.vue';

export default {
  name: 'Stocks',
  components: { HelpLink },
  data() {
    let tris = {};
    try { tris = JSON.parse(localStorage.getItem('stocks.tris') || '{}'); } catch (e) { tris = {}; }
    return {
      // ========== NAVIGATION ==========
      siteActif: this.$route?.query?.site || 'resume',
      ongletPrincipal: ['resume', 'huile', 'carburant', 'fournitures'].includes(this.$route?.query?.principal) ? this.$route.query.principal : 'resume',      ongletHuile: ['etat', 'mouvements', 'transferts', 'inventaires', 'reconditionnements', 'rapports'].includes(this.$route?.query?.huile) ? this.$route.query.huile : 'etat',
      ongletCarburant: ['etat', 'mouvements', 'inventaire', 'transfert', 'rapports'].includes(this.$route?.query?.carburant) ? this.$route.query.carburant : 'etat',
      ongletFournitures: ['etat', 'mouvements', 'inventaire', 'transfert', 'retour', 'rapports'].includes(this.$route?.query?.fournitures) ? this.$route.query.fournitures : 'etat',   // remplace ongletEmballage
      carburantTypesActifs: [],
      articlesFournitureActifs: [],

      // ========== SITES & PERMISSIONS ==========
      sites: [],
      sitesAutorises: [],
      sitesEcriture: [],

      // ========== HUILE ==========
      conditionnements: [],          // remplace typesContenants
      lots: [],
      stocks: [],
      mouvements: [],
      mouvementLignes: [],
      transferts: [],
      transfertLignesData: [],
      inventaires: [],
      inventaireLignesData: [],
      reconditionnements: [],
      filtreLotId: '',
      filtreConditionnementId: '',   // remplace filtreContenantId
      filtreTypeMouvement: '',
      showTransfertForm: false,
      showInventaireForm: false,
      showReconditionnementForm: false,
      showConfirmationModal: false,
      transfertEnCours: null,
      transfertLignes: [],
      raisonEcart: '',
      transfert: { siteSource: '', siteDestination: '', dateCreation: new Date().toISOString().slice(0,10), lignes: [] },
      inventaire: { siteId: '', date: new Date().toISOString().slice(0,10), lignes: [] },
      reconditionnement: { siteId: '', date: new Date().toISOString().slice(0,10), lotId: null, conditionnementSource: null, quantiteSource: 1, conditionnementDestination: null, quantiteDestination: 1, remarques: '' },
      detailMouvement: null,
      detailTransfert: null,
      detailTransfertLignes: [],
      detailInventaire: null,
      detailInventaireLignes: [],
      detailReconditionnement: null,
      triStocksCol: tris.triStocksCol || 'conditionnement',
      triStocksOrdre: tris.triStocksOrdre || 'asc',
      triMouvementsCol: tris.triMouvementsCol || 'date',
      triMouvementsOrdre: tris.triMouvementsOrdre || 'desc',
      triTransfertsCol: tris.triTransfertsCol || 'dateCreation',
      triTransfertsOrdre: tris.triTransfertsOrdre || 'desc',
      triInventairesCol: tris.triInventairesCol || 'date',
      triInventairesOrdre: tris.triInventairesOrdre || 'desc',
      clients: [],
      peutConfirmerTransfert: false,

      // ========== CARBURANT ==========
      carburantTypes: [],
      carburantTypeSites: [],
      carburantUtilisations: [],
      carburantStocks: [],
      carburantMouvements: [],
      carburantInvType: null,
      carburantInvReel: 0,
      carburantInvJustification: '',
      // Inventaire carburant (formulaire par lot, style huile)
      showInventaireCarburantForm: false,
      inventaireCarburant: { date: '', lignes: [] },
      // Transferts carburant
      transfertsCarburant: [],
      transfertCarburantLignesData: [],
      showTransfertCarburantForm: false,
      transfertCarburant: { siteSource: '', siteDestination: '', dateCreation: new Date().toISOString().slice(0,10), lignes: [] },
      showConfirmationModalCarburant: false,
      transfertCarburantEnCours: null,
      transfertCarburantLignes: [],
      raisonEcartCarburant: '',
      // Tri + filtre Mouvements carburant + modal détails
      triCarburantCol: tris.triCarburantCol || 'date',
      triCarburantOrdre: tris.triCarburantOrdre || 'desc',
      filtreCarburantTypeId: '',
      filtreSourceCarburant: '',
      detailCarburantMouvement: null,


      // ========== FOURNITURES (nouveau) ==========
      articlesFourniture: [],
      stocksFournitures: [],
      mouvementsFournitures: [],
      transfertsFournitures: [],
      transfertFournitureLignes: [],
      conditionnementComposants: [], // pour la nomenclature

      // Inventaire fourniture
      fournitureInvArticle: null,
      fournitureInvReel: 0,
      fournitureInvJustification: '',
      // Inventaire emballage (formulaire par lot, style huile)
      showInventaireFournitureForm: false,
      inventaireFourniture: { date: '', lignes: [] },

      // Transfert fourniture
      showTransfertFournitureForm: false,
      transfertFourniture: { siteSource: '', siteDestination: '', dateCreation: new Date().toISOString().slice(0,10), lignes: [] },
      // Mouvements fournitures
      triFournitureCol: tris.triFournitureCol || 'date',
      triFournitureOrdre: tris.triFournitureOrdre || 'desc',
      filtreArticleFournitureId: '',
      filtreSourceFourniture: '',
      detailFournitureMouvement: null,
      // Confirmation transfert fourniture
      showConfirmationModalFourniture: false,
      transfertFournitureEnCours: null,
      transfertFournitureLignesModal: [],
      raisonEcartFourniture: '',
      // Retour bidons
      retourForm: { conditionnementId: null, quantite: 0, site_id: null, date: new Date().toISOString().slice(0,10) },
      // Consignations (retours bidons liés aux factures)
      consignations: [],
      factures: [],
      filtreConsignationStatut: 'en_cours',
      showRetourModal: false,
      consignationEnCours: null,
      retourModal: { quantite: 0, site_id: null, date: new Date().toISOString().slice(0,10) },

      // ========== GRAPHIQUES ==========
      chartHuile: null,
      chartTimeout: null,
      initialDataLoaded: false,
      intervalRappelInventaire: null,
      anneeRapports: new Date().getFullYear(),
      anneesDisponiblesRapports: [],
      toasts: [],
      // Recherche + pagination Mouvements (par catégorie)
      rechercheMouvements: '',
      rechercheMouvementsCarburant: '',
      rechercheMouvementsFourniture: '',
      pageMouvements: 1,
      pageMouvementsCarburant: 1,
      pageMouvementsFourniture: 1,
      taillePage: 50,
    };
  },

  computed: {
    // ---------- HUILE ----------
    lotsDisponiblesFiltre() {
      if (this.siteActif === 'resume') return [];
      const stockLots = this.stocks.filter(s => s.siteId === this.siteActif && s.quantite > 0).map(s => s.lotId);
      return this.lots.filter(l => stockLots.includes(l.id));
    },
    lotsSource() {
      if (!this.transfert.siteSource) return [];
      const stockLots = this.stocks.filter(s => s.siteId === this.transfert.siteSource && s.quantite > 0).map(s => s.lotId);
      return this.lots.filter(l => stockLots.includes(l.id));
    },
    lotsInventaire() {
      if (!this.inventaire.siteId) return [];
      const stockLots = this.stocks.filter(s => s.siteId === this.inventaire.siteId).map(s => s.lotId);
      return this.lots.filter(l => stockLots.includes(l.id));
    },
    lotsRecents() {
      const aujourdhui = new Date();
      const limite = new Date(aujourdhui.getTime() - 52 * 7 * 24 * 60 * 60 * 1000);
      return this.lots.filter(l => new Date(l.dateCreation) >= limite);
    },
    lotsReconditionnement() {
      if (!this.reconditionnement.siteId) return [];
      const stockLots = this.stocks.filter(s => s.siteId === this.reconditionnement.siteId && s.quantite > 0).map(s => s.lotId);
      return this.lots.filter(l => stockLots.includes(l.id));
    },
    stocksFiltresTries() {
      let result = this.stocks.filter(s => s.siteId === this.siteActif && s.quantite > 0);
      if (this.filtreLotId) result = result.filter(s => s.lotId === this.filtreLotId);
      if (this.filtreConditionnementId) result = result.filter(s => s.conditionnementId === this.filtreConditionnementId);
      const col = this.triStocksCol;
      const ordre = this.triStocksOrdre;

      // Tri par lot, conditionnement, quantité ou volume
      result.sort((a,b) => {
        let valA, valB;
        if (col === 'lot') {
          const nomA = this.getLotNumero(a.lotId);
          const nomB = this.getLotNumero(b.lotId);
          return ordre==='asc' ? nomA.localeCompare(nomB) : nomB.localeCompare(nomA);
        } else if (col === 'conditionnement') {
          const capA = this.getCapaciteConditionnement(a.conditionnementId);
          const capB = this.getCapaciteConditionnement(b.conditionnementId);
          return ordre==='asc' ? capA - capB : capB - capA;
        } else if (col === 'quantite') {
          return ordre==='asc' ? a.quantite - b.quantite : b.quantite - a.quantite;
        } else if (col === 'volume') {
          const volA = a.quantite * this.getCapaciteConditionnement(a.conditionnementId);
          const volB = b.quantite * this.getCapaciteConditionnement(b.conditionnementId);
          return ordre==='asc' ? volA - volB : volB - volA;
        }
        return 0;
      });
      return result;
    },
    mouvementsFiltres() {
      let result = this.mouvements.filter(m => {
        if (this.filtreTypeMouvement && m.type !== this.filtreTypeMouvement) return false;
        const lignes = this.mouvementLignes.filter(l => l.mouvementId === m.id);
        return lignes.some(l => l.siteSource === this.siteActif || l.siteDestination === this.siteActif)
          || m.siteId === this.siteActif;
      });
      if (this.rechercheMouvements) {
        const q = this.rechercheMouvements.toLowerCase();
        result = result.filter(m => (m.description || '').toLowerCase().includes(q) || (m.type || '').toLowerCase().includes(q));
      }
      const col = this.triMouvementsCol;
      const ordre = this.triMouvementsOrdre;
      result.sort((a, b) => {
        let va, vb;
        if (col === 'date') {
          va = new Date(a.date).getTime();
          vb = new Date(b.date).getTime();
          if (va === vb) {
            va = a.dateCreation ? new Date(a.dateCreation).getTime() : 0;
            vb = b.dateCreation ? new Date(b.dateCreation).getTime() : 0;
          }
        }
        else if (col === 'type') { va = a.type || ''; vb = b.type || ''; }
        else if (col === 'description') { va = a.description || ''; vb = b.description || ''; }
        else if (col === 'volume') { va = a.volumeTotal || 0; vb = b.volumeTotal || 0; }
        else if (col === 'statut') { va = a.statut || ''; vb = b.statut || ''; }
        if (typeof va === 'string') return ordre === 'asc' ? va.localeCompare(vb) : vb.localeCompare(va);
        return ordre === 'asc' ? va - vb : vb - va;
      });
      return result;
    },
    mouvementsFiltresPaginees() {
      const page = Math.min(this.pageMouvements, this.nbPagesMouvements);
      const start = (page - 1) * this.taillePage;
      return this.mouvementsFiltres.slice(start, start + this.taillePage);
    },
    nbPagesMouvements() {
      return Math.max(1, Math.ceil(this.mouvementsFiltres.length / this.taillePage));
    },
    transfertsFiltres() {
      return this.transferts.filter(t => t.siteSource === this.siteActif || t.siteDestination === this.siteActif);
    },
    inventairesFiltres() {
      return this.inventaires.filter(inv => inv.siteId === this.siteActif);
    },
    reconditionnementsFiltres() {
      return this.reconditionnements.filter(r => r.siteId === this.siteActif);
    },


    conditionnementsSource() {
      if (!this.reconditionnement.siteId || !this.reconditionnement.lotId) return [];
      const stocks = this.stocks.filter(s => s.siteId === this.reconditionnement.siteId && s.lotId === this.reconditionnement.lotId && s.quantite > 0);
      return stocks.map(s => {
        const cond = this.conditionnements.find(c => c.id === s.conditionnementId);
        return { id: s.conditionnementId, nom: cond ? cond.nom : '-', max: s.quantite };
      });
    },
    quantiteSourceMax() {
      const stock = this.stocks.find(s => s.siteId === this.reconditionnement.siteId && s.lotId === this.reconditionnement.lotId && s.conditionnementId === this.reconditionnement.conditionnementSource);
      return stock ? stock.quantite : 0;
    },
    conditionnementsDest() {
      if (!this.reconditionnement.conditionnementSource) return [];
      const sourceCond = this.conditionnements.find(c => c.id === this.reconditionnement.conditionnementSource);
      if (!sourceCond) return [];
      return this.conditionnements.filter(c => c.capaciteL <= sourceCond.capaciteL);
    },
    
    quantiteManquante() {
      return this.transfertLignes.some(l => l.quantiteRecue < l.quantite);
    },
    totalVolumeHuile() {
      return this.stocks.filter(s => s.siteId === this.siteActif)
        .reduce((sum, s) => sum + s.quantite * this.getCapaciteConditionnement(s.conditionnementId), 0);
    },
    totalHuileTousSites() {
      return this.sites.reduce((sum, s) => sum + this.totalVolumeHuileSite(s.id), 0);
    },
    conditionnementsAvecStock() {
      return this.conditionnements.filter(c => this.getQuantiteParConditionnement(c.id) > 0);
    },
    mouvementBalances() {
      const siteMovs = this.mouvements.filter(m => {
        const lignes = this.mouvementLignes.filter(l => l.mouvementId === m.id);
        return lignes.some(l => l.siteSource === this.siteActif || l.siteDestination === this.siteActif)
          || m.siteId === this.siteActif;
      });
      const currentStock = this.stocks
        .filter(s => s.siteId === this.siteActif)
        .reduce((sum, s) => sum + s.quantite * this.getCapaciteConditionnement(s.conditionnementId), 0);
      const sorted = [...siteMovs].sort((a, b) => new Date(b.date) - new Date(a.date));
      const balances = {};
      let running = currentStock;
      for (const m of sorted) {
        balances[m.id] = running;
        running -= this.getMouvementDelta(m);
      }
      return balances;
    },
    ecartsInventaire() {
      const annee = this.anneeRapports;
      const ecarts = [];
      for (let inv of this.inventairesFiltres) {
        if (new Date(inv.date).getFullYear() !== annee) continue;
        const lignes = this.inventaireLignesData.filter(l => l.inventaireId === inv.id && l.ecart !== 0);
        for (let l of lignes) ecarts.push({ ...l, date: inv.date, siteId: inv.siteId });
      }
      return ecarts.sort((a,b) => new Date(b.date) - new Date(a.date));
    },
    totalEcartInventaire() {
      return this.ecartsInventaire.reduce((sum, e) => sum + Math.abs(e.ecart) * this.getCapaciteConditionnement(e.conditionnementId), 0);
    },
    ecartsTransfert() {
      const annee = this.anneeRapports;
      const ecarts = [];
      for (let t of this.transfertsFiltres) {
        if (new Date(t.dateCreation).getFullYear() !== annee) continue;
        const lignes = this.transfertLignesData.filter(l => l.transfertId === t.id && l.quantiteRecue < l.quantite);
        for (let l of lignes) ecarts.push({ ...l, numero: t.numero, date: t.dateCreation, siteSource: t.siteSource, siteDestination: t.siteDestination, raison: (t.notes||'').split('\n').find(line=>line.includes('Raison'))||'-' });
      }
      return ecarts.sort((a,b) => new Date(b.date) - new Date(a.date));
    },
    totalManquantTransfert() {
      return this.ecartsTransfert.reduce((sum, e) => sum + (e.quantite - e.quantiteRecue) * this.getCapaciteConditionnement(e.conditionnementId), 0);
    },
    pertesReconditionnement() {
      const annee = this.anneeRapports;
      const pertes = [];
      for (let r of this.reconditionnementsFiltres) {
        if (new Date(r.date).getFullYear() !== annee) continue;
        const sourceCond = this.conditionnements.find(c => c.id === r.conditionnementSource);
        const destCond = this.conditionnements.find(c => c.id === r.conditionnementDestination);
        if (!sourceCond || !destCond) continue;
        const volSource = r.quantiteSource * sourceCond.capaciteL;
        const volDest = r.quantiteDestination * destCond.capaciteL;
        const perte = volSource - volDest;
        if (perte > 0.01) pertes.push({ ...r, perte: perte.toFixed(1) });
      }
      return pertes.sort((a,b) => new Date(b.date) - new Date(a.date));
    },
    totalPerteReconditionnement() {
      return this.pertesReconditionnement.reduce((sum, p) => sum + parseFloat(p.perte), 0);
    },
    lotsHorsProduction() {
      const annee = this.anneeRapports;
      const lotsHorsProd = [];
      for (let inv of this.inventairesFiltres) {
        if (new Date(inv.date).getFullYear() !== annee) continue;
        const lignes = this.inventaireLignesData.filter(l => l.inventaireId === inv.id && l.quantiteReelle > 0 && l.quantiteTheorique === 0);
        for (let l of lignes) {
          const lot = this.lots.find(lot => lot.id === l.lotId);
          if (lot) lotsHorsProd.push({ id: l.id, date: inv.date, numero: lot.numero, siteId: inv.siteId, conditionnementId: l.conditionnementId, quantite: l.quantiteReelle });
        }
      }
      return lotsHorsProd.sort((a,b) => new Date(b.date) - new Date(a.date));
    },

    // ---------- CARBURANT ----------
    sitePeutGererCarburant() {
      if (this.siteActif === 'resume') return false;
      return this.carburantTypeSites.some(cts => cts.site_id === this.siteActif);
    },
    carburantTypesFiltres() {
      if (this.siteActif === 'resume') return [];
      const typeIds = this.carburantTypeSites.filter(cts => cts.site_id === this.siteActif).map(cts => cts.carburant_type_id);
      return this.carburantTypes.filter(ct => typeIds.includes(ct.id));
    },
    carburantFiltreEffectif: {
      get() {
        if (this.filtreCarburantTypeId && this.carburantTypesFiltres.some(ct => ct.id === this.filtreCarburantTypeId)) {
          return this.filtreCarburantTypeId;
        }
        if (this.carburantTypesFiltres.length > 0) return this.carburantTypesFiltres[0].id;
        return '';
      },
      set(val) {
        this.filtreCarburantTypeId = val;
      }
    },
    carburantMouvementsFiltres() {
      const typeId = this.carburantFiltreEffectif;
      let result = this.carburantMouvements.filter(m => m.site_id === this.siteActif);
      if (typeId) {
        result = result.filter(m => m.carburant_type_id === typeId);
      }
      if (this.filtreSourceCarburant) {
        result = result.filter(m => m.source === this.filtreSourceCarburant);
      }
      if (this.rechercheMouvementsCarburant) {
        const q = this.rechercheMouvementsCarburant.toLowerCase();
        result = result.filter(m => this.getCarburantMouvementDescription(m).toLowerCase().includes(q));
      }
      const col = this.triCarburantCol;
      const ordre = this.triCarburantOrdre;
      result.sort((a, b) => {
        let va, vb;
        if (col === 'date') {
          va = new Date(a.date).getTime();
          vb = new Date(b.date).getTime();
          if (va === vb) {
            va = a.dateCreation ? new Date(a.dateCreation).getTime() : 0;
            vb = b.dateCreation ? new Date(b.dateCreation).getTime() : 0;
          }
        }
        else if (col === 'type') { va = this.getCarburantMouvementTypeLabel(a); vb = this.getCarburantMouvementTypeLabel(b); }
        else if (col === 'description') { va = this.getCarburantMouvementDescription(a); vb = this.getCarburantMouvementDescription(b); }
        else if (col === 'volume') { va = this.getCarburantMouvementDelta(a); vb = this.getCarburantMouvementDelta(b); }
        if (typeof va === 'string') return ordre === 'asc' ? va.localeCompare(vb) : vb.localeCompare(va);
        return ordre === 'asc' ? va - vb : vb - va;
      });
      return result;
    },
    carburantMouvementsPaginees() {
      const page = Math.min(this.pageMouvementsCarburant, this.nbPagesMouvementsCarburant);
      const start = (page - 1) * this.taillePage;
      return this.carburantMouvementsFiltres.slice(start, start + this.taillePage);
    },
    nbPagesMouvementsCarburant() {
      return Math.max(1, Math.ceil(this.carburantMouvementsFiltres.length / this.taillePage));
    },
    carburantStockTheorique() {
      if (!this.carburantInvType) return 0;
      const s = this.carburantStocks.find(s => s.carburant_type_id === this.carburantInvType && s.site_id === this.siteActif);
      return s ? s.quantite : 0;
    },
    carburantMouvementBalances() {
      // Solde par carburant_type_id — calculé sur TOUS les mouvements du site (pas seulement les filtrés)
      const balances = {};
      const siteMovs = this.carburantMouvements.filter(m => m.site_id === this.siteActif);
      const byType = {};
      for (const m of siteMovs) {
        if (!byType[m.carburant_type_id]) byType[m.carburant_type_id] = [];
        byType[m.carburant_type_id].push(m);
      }
      for (const typeId of Object.keys(byType)) {
        const stock = this.carburantStocks.find(s => s.carburant_type_id === typeId && s.site_id === this.siteActif);
        const currentStock = stock ? stock.quantite : 0;
        const movs = byType[typeId].slice().sort((a, b) => new Date(b.date) - new Date(a.date));
        let running = currentStock;
        for (const m of movs) {
          balances[m.id] = running;
          running -= m.type === 'entree' ? m.quantite : -m.quantite;
        }
      }
      return balances;
    },
    transfertsCarburantFiltres() {
      return this.transfertsCarburant.filter(t => t.siteSource === this.siteActif || t.siteDestination === this.siteActif);
    },
    carburantTypesPourSource() {
      if (!this.transfertCarburant.siteSource) return [];
      const ids = this.carburantTypeSites.filter(c => c.site_id === this.transfertCarburant.siteSource).map(c => c.carburant_type_id);
      return this.carburantTypes.filter(ct => ids.includes(ct.id));
    },
    quantiteManquanteCarburant() {
      return this.transfertCarburantLignes.some(l => l.quantiteRecue < l.quantite);
    },
    ecartsTransfertCarburant() {
      const annee = this.anneeRapports;
      const ecarts = [];
      const transfertsById = {};
      this.transfertsCarburant.forEach(t => { transfertsById[t.id] = t; });
      for (const l of this.transfertCarburantLignesData) {
        if ((l.quantiteRecue || 0) < l.quantite) {
          const t = transfertsById[l.transfertId];
          if (!t) continue;
          if (new Date(t.dateCreation).getFullYear() !== annee) continue;
          const raisonMatch = (t.notes || '').split('\n').find(line => line.includes('Raison'));
          ecarts.push({
            id: l.id,
            date: t.dateConfirmation || t.dateCreation,
            numero: t.numero,
            siteSource: t.siteSource,
            siteDestination: t.siteDestination,
            carburant_type_id: l.carburant_type_id,
            quantite: l.quantite,
            quantiteRecue: l.quantiteRecue || 0,
            raison: raisonMatch ? raisonMatch.replace(/^Raison.*?:\s*/, '') : '-'
          });
        }
      }
      return ecarts.sort((a, b) => new Date(b.date) - new Date(a.date));
    },
    totalManquantTransfertCarburant() {
      return this.ecartsTransfertCarburant.reduce((sum, e) => sum + (e.quantite - e.quantiteRecue), 0);
    },
    ecartsInventaireCarburant() {
      const annee = this.anneeRapports;
      return this.carburantMouvements
        .filter(m => m.source === 'ajustement_inventaire' && new Date(m.date).getFullYear() === annee)
        .sort((a, b) => new Date(b.date) - new Date(a.date));
    },
    totalEcartInventaireCarburant() {
      return this.ecartsInventaireCarburant.reduce((sum, e) => sum + (e.quantite || 0), 0);
    },

    // ---------- FOURNITURES ----------
    articlesFournitureFiltres() {
      const ids = new Set();
      for (const s of this.stocksFournitures) if (s.site_id === this.siteActif && s.quantite > 0) ids.add(s.article_id);
      for (const m of this.mouvementsFournitures) if (m.site_id === this.siteActif) ids.add(m.type_id);
      return this.articlesFourniture.filter(a => ids.has(a.id));
    },
    articlesFournitureAvecStock() {
      return this.articlesFourniture.filter(a => this.getStockFourniture(a.id) > 0);
    },
    fournitureFiltreEffectif: {
      get() {
        if (this.filtreArticleFournitureId && this.articlesFournitureFiltres.some(a => a.id === this.filtreArticleFournitureId)) {
          return this.filtreArticleFournitureId;
        }
        if (this.articlesFournitureFiltres.length > 0) return this.articlesFournitureFiltres[0].id;
        return '';
      },
      set(val) { this.filtreArticleFournitureId = val; }
    },
    mouvementsFournituresFiltres() {
      const articleId = this.fournitureFiltreEffectif;
      let result = this.mouvementsFournitures.filter(m => m.site_id === this.siteActif);
      if (articleId) result = result.filter(m => m.type_id === articleId);
      if (this.filtreSourceFourniture) result = result.filter(m => m.source === this.filtreSourceFourniture);
      if (this.rechercheMouvementsFourniture) {
        const q = this.rechercheMouvementsFourniture.toLowerCase();
        result = result.filter(m => this.getFournitureMouvementDescription(m).toLowerCase().includes(q));
      }
      const col = this.triFournitureCol;
      const ordre = this.triFournitureOrdre;
      result.sort((a, b) => {
        let va, vb;
        if (col === 'date') {
          va = new Date(a.date).getTime();
          vb = new Date(b.date).getTime();
          if (va === vb) {
            va = a.dateCreation ? new Date(a.dateCreation).getTime() : 0;
            vb = b.dateCreation ? new Date(b.dateCreation).getTime() : 0;
          }
        }
        else if (col === 'type') { va = this.getFournitureMouvementTypeLabel(a); vb = this.getFournitureMouvementTypeLabel(b); }
        else if (col === 'description') { va = this.getFournitureMouvementDescription(a); vb = this.getFournitureMouvementDescription(b); }
        else if (col === 'volume') { va = this.getFournitureMouvementDelta(a); vb = this.getFournitureMouvementDelta(b); }
        if (typeof va === 'string') return ordre === 'asc' ? va.localeCompare(vb) : vb.localeCompare(va);
        return ordre === 'asc' ? va - vb : vb - va;
      });
      return result;
    },
    fournitureMouvementBalances() {
      const balances = {};
      const siteMovs = this.mouvementsFournitures.filter(m => m.site_id === this.siteActif);
      const byArticle = {};
      for (const m of siteMovs) {
        if (!byArticle[m.type_id]) byArticle[m.type_id] = [];
        byArticle[m.type_id].push(m);
      }
      for (const articleId of Object.keys(byArticle)) {
        const stock = this.stocksFournitures.find(s => s.article_id === articleId && s.site_id === this.siteActif);
        const currentStock = stock ? stock.quantite : 0;
        const movs = byArticle[articleId].slice().sort((a, b) => new Date(b.date) - new Date(a.date));
        let running = currentStock;
        for (const m of movs) {
          balances[m.id] = running;
          running -= m.type === 'entree' ? m.quantite : -m.quantite;
        }
      }
      return balances;
    },
    mouvementsFournituresPaginees() {
      const page = Math.min(this.pageMouvementsFourniture, this.nbPagesMouvementsFourniture);
      const start = (page - 1) * this.taillePage;
      return this.mouvementsFournituresFiltres.slice(start, start + this.taillePage);
    },
    nbPagesMouvementsFourniture() {
      return Math.max(1, Math.ceil(this.mouvementsFournituresFiltres.length / this.taillePage));
    },
    quantiteManquanteFourniture() {
      return this.transfertFournitureLignesModal.some(l => l.quantiteRecue < l.quantite);
    },
    transfertFournituresFiltres() {
      return this.transfertsFournitures.filter(t => t.siteSource === this.siteActif || t.siteDestination === this.siteActif);
    },
    conditionnementsRetournables() {
      return this.conditionnements.filter(cond => cond.retour_possible);
    },
    ecartsInventaireFourniture() {
      const annee = this.anneeRapports;
      return this.mouvementsFournitures
        .filter(m => m.source === 'ajustement_inventaire' && m.site_id === this.siteActif && new Date(m.date).getFullYear() === annee)
        .sort((a, b) => new Date(b.dateCreation || b.date) - new Date(a.dateCreation || a.date));
    },
    totalEcartInventaireFourniture() {
      return this.ecartsInventaireFourniture.reduce((sum, e) => sum + (e.quantite || 0), 0);
    },
    ecartsTransfertFourniture() {
      const annee = this.anneeRapports;
      const ecarts = [];
      const transfertsById = {};
      this.transfertsFournitures.forEach(t => { transfertsById[t.id] = t; });
      for (const l of this.transfertFournitureLignes) {
        if ((l.quantiteRecue || 0) < l.quantite) {
          const t = transfertsById[l.transfertId];
          if (!t) continue;
          if (new Date(t.dateCreation).getFullYear() !== annee) continue;
          if (t.siteSource !== this.siteActif && t.siteDestination !== this.siteActif) continue;
          const raisonMatch = (t.notes || '').split('\n').find(line => line.includes('Raison'));
          ecarts.push({
            id: l.id,
            date: t.dateConfirmation || t.dateCreation,
            numero: t.numero,
            siteSource: t.siteSource,
            siteDestination: t.siteDestination,
            article_id: l.article_id,
            quantite: l.quantite,
            quantiteRecue: l.quantiteRecue || 0,
            raison: raisonMatch ? raisonMatch.replace(/^Raison.*?:\s*/, '') : '-'
          });
        }
      }
      return ecarts.sort((a, b) => new Date(b.date) - new Date(a.date));
    },
    totalManquantTransfertFourniture() {
      return this.ecartsTransfertFourniture.reduce((sum, e) => sum + (e.quantite - e.quantiteRecue), 0);
    },
    consignationsEnAttente() {
      const annee = this.anneeRapports;
      return this.consignations
        .filter(c => (c.statut === 'en_attente' || c.statut === 'partiel') && new Date(c.dateLivraison).getFullYear() === annee)
        .sort((a, b) => new Date(b.dateLivraison) - new Date(a.dateLivraison));
    },
    consignationsFiltrees() {
      let result = [...this.consignations];
      const statut = this.filtreConsignationStatut;
      if (statut === 'en_cours') {
        result = result.filter(c => c.statut === 'en_attente' || c.statut === 'partiel');
      } else if (statut === 'en_attente') {
        result = result.filter(c => c.statut === 'en_attente');
      } else if (statut === 'partiel') {
        result = result.filter(c => c.statut === 'partiel');
      } else if (statut === 'retourne') {
        result = result.filter(c => c.statut === 'retourne');
      } else if (statut === 'tous') {
        // tous, y compris les annulés
      } else {
        result = result.filter(c => c.statut === 'en_attente' || c.statut === 'partiel');
      }
      result.sort((a, b) => new Date(b.dateLivraison) - new Date(a.dateLivraison));
      return result;
    },
   
  },

  watch: {
    ongletPrincipal(val) {
      if (this.$route.query.principal !== val) {
        this.$router.replace({ query: { ...this.$route.query, principal: val } });
      }
    },
    ongletHuile(val) {
      if (this.$route.query.huile !== val) {
        this.$router.replace({ query: { ...this.$route.query, huile: val } });
      }
    },
    ongletCarburant(val) {
      if (this.$route.query.carburant !== val) {
        this.$router.replace({ query: { ...this.$route.query, carburant: val } });
      }
    },
    ongletFournitures(val) {
      if (this.$route.query.fournitures !== val) {
        this.$router.replace({ query: { ...this.$route.query, fournitures: val } });
      }
    },
    siteActif(newVal) {
      if (newVal && newVal !== 'resume' && this.$route.query.site !== newVal) {
        this.$router.replace({ query: { ...this.$route.query, site: newVal } });
      }
      if (!this.initialDataLoaded) return;
      this.fermerOperationsEnCours();
      if (newVal === 'resume') {
        // pas de graphique sur l'onglet Résumé
      } else if (newVal !== 'resume' && this.ongletPrincipal === 'huile') {
        this.initChartHuile();
      }
    },
    stocks: { deep: true, handler() { clearTimeout(this.chartTimeout); this.chartTimeout = setTimeout(() => this.initChartHuile(), 300); } },
    mouvementLignes: { deep: true, handler() { clearTimeout(this.chartTimeout); this.chartTimeout = setTimeout(() => this.initChartHuile(), 300); } },
    mouvements: { deep: true, handler() { clearTimeout(this.chartTimeout); this.chartTimeout = setTimeout(() => this.initChartHuile(), 300); } },
  },

  beforeUnmount() {
    if (this.intervalRappelInventaire) {
      clearInterval(this.intervalRappelInventaire);
      this.intervalRappelInventaire = null;
    }
  },
  async mounted() {
    const user = JSON.parse(localStorage.getItem('currentUser') || '{}');
    this.sites = (await db.sites.toArray()).sort((a, b) => a.nom.localeCompare(b.nom));
    await this.chargerAccesSites(user.role);
    // Sélection par défaut : si l'URL a fourni un site valide, on le garde ;
    // sinon on prend le premier site accessible (édition prioritaire).
    const siteFromUrl = this.$route?.query?.site;
    const siteValide = siteFromUrl && this.sitesAutorises.some(s => s.id === siteFromUrl);
    if (!siteValide && this.siteActif === 'resume') {
      if (this.sitesEcriture.length > 0) {
        this.siteActif = this.sitesEcriture[0].id;
      } else if (this.sitesAutorises.length > 0) {
        this.siteActif = this.sitesAutorises[0].id;
      }
    }
    if (this.siteActif !== 'resume') {
      this.retourForm.site_id = this.siteActif;
    }
    await this.chargerDonneesHuile();
    await this.chargerDonneesCarburant();
    await this.chargerDonneesFournitures();
    // Après avoir chargé les stocks
    this.carburantTypesActifs = this.carburantTypes.filter(ct => ct.actif !== false);
    this.articlesFournitureActifs = this.articlesFourniture.filter(a => a.actif !== false);
    this.peutConfirmerTransfert = await hasPermission(user, 'stocks', 'ecriture');
    // Marquer les données chargées + démarrer le rappel inventaire (1×/heure)
    this.initialDataLoaded = true;
    // Années disponibles pour le sélecteur Rapports
    const annees = new Set();
    this.mouvements.forEach(m => m.date && annees.add(new Date(m.date).getFullYear()));
    this.inventaires.forEach(i => i.date && annees.add(new Date(i.date).getFullYear()));
    this.transferts.forEach(t => t.dateCreation && annees.add(new Date(t.dateCreation).getFullYear()));
    this.carburantMouvements.forEach(m => m.date && annees.add(new Date(m.date).getFullYear()));
    this.mouvementsFournitures.forEach(m => m.date && annees.add(new Date(m.date).getFullYear()));
    this.transfertsCarburant.forEach(t => t.dateCreation && annees.add(new Date(t.dateCreation).getFullYear()));
    this.transfertsFournitures.forEach(t => t.dateCreation && annees.add(new Date(t.dateCreation).getFullYear()));
    annees.add(new Date().getFullYear());
    this.anneesDisponiblesRapports = Array.from(annees).sort((a, b) => b - a);
    this.verifierRappelInventaire();
    this.intervalRappelInventaire = setInterval(() => this.verifierRappelInventaire(), 60 * 60 * 1000);
    // Le watcher sur siteActif déclenche déjà initChartHuile au premier changement
  },

  methods: {
    // ===================== ACCÈS SITES =====================
    async chargerAccesSites(role) {
      const user = JSON.parse(localStorage.getItem('currentUser') || '{}');
      const accesSites = user.accesSites || {};

      // Aucune restriction configurée → tous les sites accessibles
      const hasEntries = Object.keys(accesSites).length > 0;
      if (!hasEntries) {
        this.sitesAutorises = [...this.sites];
        this.sitesEcriture = [...this.sites];
        return;
      }

      // Cas wildcard '*' : { '*': 'ecriture' } ou { '*': 'lecture' } ou { '*': 'aucun' }
      if (accesSites['*']) {
        const wc = accesSites['*'];
        if (wc === 'ecriture') {
          this.sitesAutorises = [...this.sites];
          this.sitesEcriture = [...this.sites];
        } else if (wc === 'lecture') {
          this.sitesAutorises = [...this.sites];
          this.sitesEcriture = [];
        } else {
          this.sitesAutorises = [];
          this.sitesEcriture = [];
        }
        return;
      }

      // Permissions par site : { siteId: { lecture: bool, ecriture: bool } }
      const lectureIds = [];
      const ecritureIds = [];
      for (const [siteId, perms] of Object.entries(accesSites)) {
        if (!perms) continue;
        if (typeof perms === 'string') {
          if (perms === 'ecriture') { ecritureIds.push(siteId); lectureIds.push(siteId); }
          else if (perms === 'lecture') { lectureIds.push(siteId); }
        } else {
          if (perms.ecriture) { ecritureIds.push(siteId); lectureIds.push(siteId); }
          else if (perms.lecture) { lectureIds.push(siteId); }
        }
      }
      this.sitesAutorises = this.sites.filter(s => lectureIds.includes(s.id));
      this.sitesEcriture = this.sites.filter(s => ecritureIds.includes(s.id));
    },
    peutEcrireSite() {
      if (this.siteActif === 'resume') return false;
      return this.sitesEcriture.some(s => s.id === this.siteActif);
    },
    fermerOperationsEnCours() {
      this.showTransfertForm = false;
      // Resynchroniser le formulaire de retour manuel si son site n'est plus accessible en écriture
      if (this.retourForm.site_id && !this.sitesEcriture.some(s => s.id === this.retourForm.site_id)) {
        this.retourForm.site_id = this.sitesEcriture[0]?.id || null;
      }
      this.showInventaireForm = false;
      this.showReconditionnementForm = false;
      this.showConfirmationModal = false;
      this.showTransfertCarburantForm = false;
      this.showConfirmationModalCarburant = false;
      this.showInventaireCarburantForm = false;
      this.showTransfertFournitureForm = false;
      this.showConfirmationModalFourniture = false;
      this.showInventaireFournitureForm = false;
      this.showRetourModal = false;
      this.detailMouvement = null;
      this.detailTransfert = null;
      this.detailInventaire = null;
      this.detailReconditionnement = null;
      this.detailCarburantMouvement = null;
      this.detailFournitureMouvement = null;
      this.detailTransfertLignes = [];
      this.detailInventaireLignes = [];
    },

    // ===================== CHARGEMENTS =====================
    async chargerDonneesHuile() {
      this.conditionnements = await db.conditionnements.toArray() || [];
      this.lots = await db.lots.toArray() || [];
      this.stocks = await db.stocks.toArray() || [];
      this.mouvements = await db.mouvements.toArray() || [];
      this.mouvementLignes = await db.mouvement_lignes.toArray() || [];
      for (let m of this.mouvements) {
        const lignes = this.mouvementLignes.filter(l => l.mouvementId === m.id);
        m.volumeTotal = lignes.reduce((acc, l) => acc + (l.quantite * this.getCapaciteConditionnement(l.conditionnementId)), 0);
      }
      this.transferts = await db.transferts.toArray() || [];
      this.transfertLignesData = await db.transfert_lignes.toArray() || [];
      this.inventaires = await db.inventaires.toArray() || [];
      this.inventaireLignesData = await db.inventaire_lignes.toArray() || [];
      this.reconditionnements = await db.reconditionnements.toArray() || [];
      this.clients = await db.clients.toArray() || [];
      this.factures = await db.factures.toArray() || [];
    },
    async chargerDonneesCarburant() {
      this.carburantTypes = await db.carburant_types.toArray();
      this.carburantTypeSites = await db.carburant_type_sites.toArray();
      this.carburantUtilisations = await db.carburant_utilisations.toArray();
      this.carburantStocks = await db.carburant_stocks.toArray();
      this.carburantMouvements = await db.carburant_mouvements.toArray();
      this.transfertsCarburant = await db.transferts_carburant.toArray() || [];
      this.transfertCarburantLignesData = await db.transfert_carburant_lignes.toArray() || [];
    },
    async chargerDonneesFournitures() {
      this.articlesFourniture = await db.articles_fourniture.toArray();
      this.stocksFournitures = await db.stocks_fournitures.toArray();
      this.mouvementsFournitures = await db.mouvements_fournitures.toArray();
      this.transfertsFournitures = await db.transferts_fournitures?.toArray() || [];
      this.transfertFournitureLignes = await db.transfert_fourniture_lignes?.toArray() || [];
      this.conditionnementComposants = await db.conditionnement_composants.toArray();
      this.consignations = await db.consignations.toArray() || [];
    },

    // ===================== UTILITAIRES =====================
    formatVolume(volume) { return volume ? Math.round(volume).toLocaleString('fr-FR') : '0'; },
    async verifierRappelInventaire() {
      try {
        const notificationService = (await import('../services/notificationService')).default;
        const config = await notificationService.getConfig();
        const rappelConf = config?.rappel_inventaire;
        if (!rappelConf?.actif) return;

        const intervalle = rappelConf?.seuils?.intervalle_jours || 30;
        const aujourdHui = new Date();

        // Destinataires : tous les utilisateurs avec stocks en écriture
        const tousUsers = await db.utilisateurs.toArray();
        const usersStocksEcriture = tousUsers.filter(u => u.permissions?.stocks === 'ecriture');
        if (usersStocksEcriture.length === 0) return;

        for (const site of this.sitesEcriture) {
          // Dernier inventaire huile
          const invHuile = await db.inventaires.where('siteId').equals(site.id).toArray();
          const lastHuile = invHuile.length ? invHuile.reduce((max, i) => i.date > max ? i.date : max, invHuile[0].date) : null;

          // Dernier inventaire carburant
          const invCarb = await db.carburant_mouvements
            .filter(m => m.source === 'ajustement_inventaire' && m.site_id === site.id)
            .toArray();
          const lastCarb = invCarb.length ? invCarb.reduce((max, m) => (m.date > max ? m.date : max), invCarb[0].date) : null;

          // Dernier inventaire emballage
          const invEmb = await db.mouvements_fournitures
            .filter(m => m.source === 'ajustement_inventaire' && m.site_id === site.id)
            .toArray();
          const lastEmb = invEmb.length ? invEmb.reduce((max, m) => (m.date > max ? m.date : max), invEmb[0].date) : null;

          const types = [
            { type: 'huile', last: lastHuile },
            { type: 'carburant', last: lastCarb },
            { type: 'emballage', last: lastEmb }
          ];

          for (const t of types) {
            const lastDate = t.last ? new Date(t.last) : null;
            const jours = lastDate ? Math.floor((aujourdHui - lastDate) / (1000 * 60 * 60 * 24)) : 9999;
            if (jours < intervalle) continue;

            // Anti-spam : ne pas renvoyer si déjà envoyé < 24h
            const key = `rappel_inventaire_${site.id}_${t.type}`;
            const lastSent = parseInt(localStorage.getItem(key) || '0');
            if (Date.now() - lastSent < 24 * 60 * 60 * 1000) continue;

            // Envoyer à chaque user stocks:ecriture
            for (const user of usersStocksEcriture) {
              try {
                await notificationService.envoyerMessageSysteme('rappel_inventaire', {
                  site: site.nom,
                  type: t.type,
                  jours: jours === 9999 ? 'jamais' : jours,
                  intervalle: intervalle
                }, user.id);
              } catch (e) {
                console.warn('Erreur envoi rappel', user.nom, e);
              }
            }
            localStorage.setItem(key, Date.now().toString());
          }
        }
      } catch (e) {
        console.warn('Erreur vérification rappel inventaire:', e);
      }
    },
    toast(message, type = 'success', dureeMs = 3000) {
      const id = Date.now() + Math.random();
      this.toasts.push({ id, message, type });
      setTimeout(() => this.removeToast(id), dureeMs);
    },
    removeToast(id) {
      this.toasts = this.toasts.filter(t => t.id !== id);
    },
    getMouvementDelta(m) {
      const lignes = this.mouvementLignes.filter(l => l.mouvementId === m.id);
      let delta = 0;
      for (const l of lignes) {
        const vol = l.quantite * this.getCapaciteConditionnement(l.conditionnementId);
        if (l.siteSource === this.siteActif) delta -= vol;
        if (l.siteDestination === this.siteActif) delta += vol;
      }
      return delta;
    },
    getMouvementDeltaLabel(m) {
      const delta = this.getMouvementDelta(m);
      if (delta === 0) return '0';
      const sign = delta > 0 ? '+' : '−';
      return sign + this.formatVolume(Math.abs(delta));
    },
    formatDate(dateString) { return dateString ? new Date(dateString).toLocaleDateString('fr-FR') : ''; },
    getSiteNom(id) { const s = this.sites.find(s => s.id === id); return s ? s.nom : '-'; },
    getSiteOptionLabel(site) {
      const hasWrite = this.sitesEcriture.some(s => s.id === site.id);
      const hasRead = this.sitesAutorises.some(s => s.id === site.id);
      if (hasWrite) return site.nom;
      if (hasRead) return `${site.nom} (lecture seule)`;
      return site.nom;
    },
    getLotNumero(id) { const lot = this.lots.find(l => l.id === id); return lot ? lot.numero : '-'; },
    getConditionnementNom(id) { const cond = this.conditionnements.find(c => c.id === id); return cond ? cond.nom : '-'; },
    getCapaciteConditionnement(id) { const cond = this.conditionnements.find(c => c.id === id); return cond ? cond.capaciteL : 0; },
    getArticleFournitureNom(id) { const art = this.articlesFourniture.find(a => a.id === id); return art ? art.nom : '?'; },
    getArticleFournitureTypeLabel(id) {
      const art = this.articlesFourniture.find(a => a.id === id);
      if (!art) return '-';
      if (art.type === 'contenant_vide') return 'Bidon vide';
      if (art.type === 'etiquette') return 'Étiquette';
      if (art.type === 'bouchon') return 'Bouchon';
      return art.type || '-';
    },
    extractClientName(notes) {
      if (!notes) return '';
      const match = notes.match(/Client : (.*?)(\n|$)/);
      return match ? match[1] : '';
    },
    getMouvementTypeBadgeClass(type) {
      const map = {
        transfert: 'bg-primary',
        inventaire: 'bg-warning text-dark',
        reconditionnement: 'bg-info text-dark',
        livraison: 'bg-success',
        production: 'bg-success',
        production_annulee: 'bg-secondary',
        annulation_livraison: 'bg-secondary'
      };
      return map[type] || 'bg-light text-dark';
    },
    getCarburantBadgeClass(source) {
      const map = {
        production: 'bg-success',
        caisse: 'bg-primary',
        transfert: 'bg-primary',
        ajustement_inventaire: 'bg-warning text-dark',
        manuel: 'bg-secondary'
      };
      return map[source] || 'bg-light text-dark';
    },
    getFournitureBadgeClass(source) {
      const map = {
        production: 'bg-success',
        production_annulee: 'bg-secondary',
        caisse: 'bg-primary',
        transfert: 'bg-primary',
        ajustement_inventaire: 'bg-warning text-dark',
        reconditionnement_source: 'bg-info text-dark',
        reconditionnement_destination: 'bg-info text-dark',
        retour_client: 'bg-success',
        retour_manuel: 'bg-success',
        manuel: 'bg-secondary'
      };
      return map[source] || 'bg-light text-dark';
    },
    getDocumentSource(mouvement) {
      if (!mouvement || !mouvement.description) return '-';
      const desc = mouvement.description;
      if (mouvement.type === 'transfert') {
        const m = desc.match(/Transfert\s+(TR\S+)/);
        return m ? m[1] : '-';
      }
      if (mouvement.type === 'livraison') {
        const m = desc.match(/facture\s+(\S+)/i);
        return m ? 'Facture ' + m[1] : '-';
      }
      if (mouvement.type === 'inventaire') return 'Inventaire';
      if (mouvement.type === 'reconditionnement') return 'Reconditionnement';
      if (mouvement.type === 'production') return 'Production';
      if (mouvement.type === 'production_annulee') return 'Annulation production';
      return '-';
    },

    // ===================== HUILE (méthodes existantes adaptées) =====================
    getQuantiteParConditionnement(conditionnementId) {
      return this.stocks.filter(s => s.siteId === this.siteActif && s.conditionnementId === conditionnementId)
        .reduce((sum, s) => sum + s.quantite, 0);
    },
    persisterTris() {
      try {
        localStorage.setItem('stocks.tris', JSON.stringify({
          triStocksCol: this.triStocksCol, triStocksOrdre: this.triStocksOrdre,
          triMouvementsCol: this.triMouvementsCol, triMouvementsOrdre: this.triMouvementsOrdre,
          triTransfertsCol: this.triTransfertsCol, triTransfertsOrdre: this.triTransfertsOrdre,
          triInventairesCol: this.triInventairesCol, triInventairesOrdre: this.triInventairesOrdre,
          triCarburantCol: this.triCarburantCol, triCarburantOrdre: this.triCarburantOrdre,
          triFournitureCol: this.triFournitureCol, triFournitureOrdre: this.triFournitureOrdre
        }));
      } catch (e) { /* quota dépassé ou mode privé */ }
    },
    triStocks(colonne) {
      if (this.triStocksCol === colonne) this.triStocksOrdre = this.triStocksOrdre === 'asc' ? 'desc' : 'asc';
      else { this.triStocksCol = colonne; this.triStocksOrdre = 'asc'; }
      this.persisterTris();
    },
    triMouvements(colonne) {
      if (this.triMouvementsCol === colonne) this.triMouvementsOrdre = this.triMouvementsOrdre === 'asc' ? 'desc' : 'asc';
      else { this.triMouvementsCol = colonne; this.triMouvementsOrdre = 'asc'; }
      this.persisterTris();
    },
    triTransferts(colonne) {
      if (this.triTransfertsCol === colonne) this.triTransfertsOrdre = this.triTransfertsOrdre === 'asc' ? 'desc' : 'asc';
      else { this.triTransfertsCol = colonne; this.triTransfertsOrdre = 'asc'; }
      this.persisterTris();
    },
    triInventaires(colonne) {
      if (this.triInventairesCol === colonne) this.triInventairesOrdre = this.triInventairesOrdre === 'asc' ? 'desc' : 'asc';
      else { this.triInventairesCol = colonne; this.triInventairesOrdre = 'asc'; }
      this.persisterTris();
    },

    // ----- Transferts -----
    onSiteSourceChange() { this.transfert.lignes = []; },
    onLotChange(idx) {
      const ligne = this.transfert.lignes[idx];
      ligne.conditionnementId = '';
      ligne.quantite = 1;
    },
    onConditionnementChange(idx) {
      const ligne = this.transfert.lignes[idx];
      const max = this.quantiteMax(ligne.lotId, ligne.conditionnementId);
      if (ligne.quantite > max) ligne.quantite = max;
    },
    ajouterLigneTransfert() { this.transfert.lignes.push({ lotId: '', conditionnementId: '', quantite: 1 }); },
    supprimerLigneTransfert(idx) { this.transfert.lignes.splice(idx, 1); },
    annulerTransfert() { this.showTransfertForm = false; this.transfert.lignes = []; },
    async enregistrerTransfert() {
      // ... (logique inchangée mais utilise conditionnementId au lieu de typeContenantId)
      if (this.transfert.lignes.length === 0) { alert('Ajoutez au moins une ligne.'); return; }
      for (const ligne of this.transfert.lignes) {
        const stock = await db.stocks.where({ siteId: this.transfert.siteSource, lotId: ligne.lotId, conditionnementId: ligne.conditionnementId }).first();
        if (!stock || stock.quantite < ligne.quantite) {
          alert(`Stock insuffisant pour le lot ${this.getLotNumero(ligne.lotId)} et conditionnement ${this.getConditionnementNom(ligne.conditionnementId)}`);
          return;
        }
      }
      const now = new Date();
      const dateStr = now.toISOString().slice(0,10).replace(/-/g, '');
      const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
      const num = `TR${dateStr}-${random}`;
      const transfertData = {
        numero: num,
        siteSource: this.transfert.siteSource,
        siteDestination: this.transfert.siteDestination,
        dateCreation: this.transfert.dateCreation,
        statut: 'en cours',
        createurId: JSON.parse(localStorage.getItem('currentUser')).id,
        notes: ''
      };
      try {
        const transfertId = await apiService.ajouter('transferts', transfertData, { audit: true });
        for (const ligne of this.transfert.lignes) {
          await apiService.ajouter('transfert_lignes', { transfertId, lotId: ligne.lotId, conditionnementId: ligne.conditionnementId, quantite: ligne.quantite, quantiteRecue: 0 });
        }

        await this.chargerDonneesHuile();
        this.annulerTransfert();
        alert('Transfert créé');
      } catch (error) { console.error(error); alert('Erreur'); }
    },
    conditionnementsDisponiblesPourLot(lotId) {
      if (!this.transfert.siteSource || !lotId) return [];
      const stocks = this.stocks.filter(s => s.siteId === this.transfert.siteSource && s.lotId === lotId && s.quantite > 0);
      return stocks.map(s => {
        const cond = this.conditionnements.find(c => c.id === s.conditionnementId);
        return { id: s.conditionnementId, nom: cond ? cond.nom : '-', max: s.quantite };
      });
    },
    async annulerTransfertBackend(id) {
      if (!confirm('Annuler ce transfert ?')) return;
      try {
        await apiService.modifier('transferts', id, { statut: 'annulé' });
        await this.chargerDonneesHuile();
        alert('Transfert annulé');
      } catch (error) { console.error(error); alert('Erreur'); }
    },
    async ouvrirConfirmationTransfert(id) {
      await this.chargerDonneesHuile();
      this.transfertEnCours = this.transferts.find(t => t.id === id);
      if (!this.transfertEnCours) { alert('Transfert introuvable.'); return; }
      this.transfertLignes = this.transfertLignesData
        .filter(l => l.transfertId === id)
        .map(l => ({ ...l, quantiteRecue: l.quantiteRecue || l.quantite }));
      this.raisonEcart = '';
      this.showConfirmationModal = true;
    },
    conditionnementsPourInventaire(lotId) {
      if (!this.inventaire.siteId) return [];
      if (lotId === '__new__') return this.conditionnements;
      const stocks = this.stocks.filter(s => s.siteId === this.inventaire.siteId && s.lotId === lotId);
      const condIds = stocks.map(s => s.conditionnementId);
      return this.conditionnements.filter(c => condIds.includes(c.id));
    },
    async confirmerTransfert() {
      // ... remplace typeContenantId par conditionnementId dans la mise à jour des stocks
      for (const ligne of this.transfertLignes) {
        if (ligne.quantiteRecue > ligne.quantite) { alert(`Quantité reçue dépasse l'envoyé pour le lot ${this.getLotNumero(ligne.lotId)}.`); return; }
      }
      if (this.quantiteManquante && (!this.raisonEcart || this.raisonEcart.trim() === '')) { alert('Veuillez indiquer une raison pour l\'écart.'); return; }
      try {
        for (const ligne of this.transfertLignes) {
          await apiService.modifier('transfert_lignes', ligne.id, { quantiteRecue: ligne.quantiteRecue });
        }
        for (const ligne of this.transfertLignes) {
          await this.modifierStock(this.transfertEnCours.siteSource, ligne.lotId, ligne.conditionnementId, -ligne.quantite);
          await this.modifierStock(this.transfertEnCours.siteDestination, ligne.lotId, ligne.conditionnementId, ligne.quantiteRecue);
        }
        this.transfertEnCours.statut = 'confirmé';
        this.transfertEnCours.dateConfirmation = new Date().toISOString();
        await apiService.modifier('transferts', this.transfertEnCours.id, this.transfertEnCours, { audit: true });
        if (this.quantiteManquante) {
          const newNotes = (this.transfertEnCours.notes || '') + '\nRaison de l\'écart : ' + this.raisonEcart;
          await apiService.modifier('transferts', this.transfertEnCours.id, { notes: newNotes });
        }
        const mouvementId = await apiService.ajouter('mouvements', { type: 'transfert', date: new Date().toISOString().slice(0, 10), dateCreation: new Date().toISOString(), description: `Transfert ${this.transfertEnCours.numero} confirmé`, statut: 'validé', notes: this.quantiteManquante ? this.raisonEcart : '' });
        for (const ligne of this.transfertLignes) {
          await apiService.ajouter('mouvement_lignes', { mouvementId, lotId: ligne.lotId, conditionnementId: ligne.conditionnementId, quantite: ligne.quantiteRecue, siteSource: this.transfertEnCours.siteSource, siteDestination: this.transfertEnCours.siteDestination });
        }
        // notifications...
        await this.chargerDonneesHuile();
        this.showConfirmationModal = false;
        alert('Transfert confirmé');
      } catch (error) { console.error(error); alert('Erreur'); }
    },

    // ----- Inventaires -----
    onInventaireSiteChange() {
      const stocksSite = this.stocks.filter(s => s.siteId === this.inventaire.siteId);
      const lignes = stocksSite.map(s => ({
        lotId: s.lotId, conditionnementId: s.conditionnementId, quantiteTheorique: s.quantite,
        quantiteReelle: 0, justification: '', nouveauLotNumero: '', isNew: false
      }));
      this.inventaire.lignes = lignes;
    },
    onInventaireLotChange(idx) {
      const ligne = this.inventaire.lignes[idx];
      if (ligne.lotId === '__new__') { 
        ligne.conditionnementId = '';
        ligne.quantiteTheorique = 0;
      } else {
        const stock = this.stocks.find(s => s.siteId === this.inventaire.siteId && s.lotId === ligne.lotId && s.conditionnementId === ligne.conditionnementId);
        ligne.quantiteTheorique = stock ? stock.quantite : 0;
      }
    },
    annulerInventaire() { this.showInventaireForm = false; this.inventaire.lignes = []; },
    async enregistrerInventaire() {
      // ... vérifications, puis création avec conditionnementId
      for (const ligne of this.inventaire.lignes) {
        if (!ligne.conditionnementId) { alert('Veuillez sélectionner un conditionnement pour chaque ligne'); return; }
        if (ligne.quantiteReelle === undefined || ligne.quantiteReelle === null) { alert('Veuillez saisir une quantité réelle'); return; }
        const ecart = ligne.quantiteReelle - (ligne.quantiteTheorique || 0);
        if (ecart !== 0 && (!ligne.justification || ligne.justification.trim() === '')) {
          alert(`Pour la ligne ${this.getConditionnementNom(ligne.conditionnementId)} du lot ${ligne.lotId === '__new__' ? 'nouveau lot' : this.getLotNumero(ligne.lotId)}, un écart de ${ecart} nécessite une justification.`);
          return;
        }
      }
      try {
        const invId = await apiService.ajouter('inventaires', { siteId: this.inventaire.siteId, date: this.inventaire.date, statut: 'validé' });
        const mouvementId = await apiService.ajouter('mouvements', { type: 'inventaire', date: this.inventaire.date, dateCreation: new Date().toISOString(), description: `Inventaire ${this.getSiteNom(this.inventaire.siteId)}`, statut: 'validé', siteId: this.inventaire.siteId });
        for (const ligne of this.inventaire.lignes) {
          let lotId = ligne.lotId;
          if (lotId === '__new__') {
            const newLot = await apiService.ajouter('lots', { numero: ligne.nouveauLotNumero, dateCreation: new Date().toISOString() });
            lotId = newLot;
          }
          const stock = await db.stocks.where({ siteId: this.inventaire.siteId, lotId, conditionnementId: ligne.conditionnementId }).first();
          const theorique = stock ? stock.quantite : 0;
          const ecart = ligne.quantiteReelle - theorique;
          await apiService.ajouter('inventaire_lignes', { inventaireId: invId, lotId, conditionnementId: ligne.conditionnementId, quantiteTheorique: theorique, quantiteReelle: ligne.quantiteReelle, ecart, justification: ligne.justification || '' });
          if (ecart !== 0) {
            await this.modifierStock(this.inventaire.siteId, lotId, ligne.conditionnementId, ecart);
            await apiService.ajouter('mouvement_lignes', {
              mouvementId, lotId,
              conditionnementId: ligne.conditionnementId,
              quantite: Math.abs(ecart),
              siteSource: ecart < 0 ? this.inventaire.siteId : null,
              siteDestination: ecart > 0 ? this.inventaire.siteId : null
            });
          }
        }
        // notifications...
        await this.chargerDonneesHuile();
        this.annulerInventaire();
        alert('Inventaire enregistré');
      } catch (error) { console.error(error); alert('Erreur'); }
    },

    // ----- Reconditionnements -----
    onReconditionnementSiteChange() { this.reconditionnement.lotId = null; this.reconditionnement.conditionnementSource = null; },
    onReconditionnementLotChange() { this.reconditionnement.conditionnementSource = null; },
    onReconditionnementSourceChange() {
      const max = this.quantiteSourceMax;
      if (this.reconditionnement.quantiteSource > max) this.reconditionnement.quantiteSource = max;
    },
    annulerReconditionnement() { this.showReconditionnementForm = false; },
    async enregistrerReconditionnement() {
      const sourceCond = this.conditionnements.find(c => c.id === this.reconditionnement.conditionnementSource);
      const destCond = this.conditionnements.find(c => c.id === this.reconditionnement.conditionnementDestination);
      if (!sourceCond || !destCond) return;
      const volumeSource = this.reconditionnement.quantiteSource * sourceCond.capaciteL;
      const volumeDest = this.reconditionnement.quantiteDestination * destCond.capaciteL;
      if (Math.abs(volumeSource - volumeDest) > 0.01) {
        if (!this.reconditionnement.remarques || this.reconditionnement.remarques.trim() === '') {
          alert('Les volumes source et destination ne correspondent pas. Ajoutez une remarque.');
          return;
        }
      }
      const stockSource = await db.stocks.where({ siteId: this.reconditionnement.siteId, lotId: this.reconditionnement.lotId, conditionnementId: this.reconditionnement.conditionnementSource }).first();
      if (!stockSource || stockSource.quantite < this.reconditionnement.quantiteSource) { alert('Stock source insuffisant'); return; }
      try {
        await this.modifierStock(this.reconditionnement.siteId, this.reconditionnement.lotId, this.reconditionnement.conditionnementSource, -this.reconditionnement.quantiteSource);
        await this.modifierStock(this.reconditionnement.siteId, this.reconditionnement.lotId, this.reconditionnement.conditionnementDestination, this.reconditionnement.quantiteDestination);
        const reconditionnementId = await apiService.ajouter('reconditionnements', {
          siteId: this.reconditionnement.siteId, date: this.reconditionnement.date,
          lotId: this.reconditionnement.lotId,
          conditionnementSource: this.reconditionnement.conditionnementSource, quantiteSource: this.reconditionnement.quantiteSource,
          conditionnementDestination: this.reconditionnement.conditionnementDestination, quantiteDestination: this.reconditionnement.quantiteDestination,
          remarques: this.reconditionnement.remarques || ''
        });
        const mouvementId = await apiService.ajouter('mouvements', {
          type: 'reconditionnement', date: this.reconditionnement.date,
          dateCreation: new Date().toISOString(),
          description: `Reconditionnement sur site ${this.getSiteNom(this.reconditionnement.siteId)}`,
          statut: 'validé'
        });
        await apiService.ajouter('mouvement_lignes', {
          mouvementId, lotId: this.reconditionnement.lotId,
          conditionnementId: this.reconditionnement.conditionnementSource,
          quantite: this.reconditionnement.quantiteSource,
          siteSource: this.reconditionnement.siteId, siteDestination: null
        });
        await apiService.ajouter('mouvement_lignes', {
          mouvementId, lotId: this.reconditionnement.lotId,
          conditionnementId: this.reconditionnement.conditionnementDestination,
          quantite: this.reconditionnement.quantiteDestination,
          siteSource: null, siteDestination: this.reconditionnement.siteId
        });
        // Retour des bidons vides utilisés en source (les bidons vidés reviennent au stock)
        const sourceCondId = this.reconditionnement.conditionnementSource;
        const sourceComps = this.conditionnementComposants.filter(c => c.conditionnement_id === sourceCondId);
        for (const comp of sourceComps) {
          const article = this.articlesFourniture.find(a => a.id === comp.article_fourniture_id);
          if (article && article.type === 'contenant_vide') {
            const qteRetour = this.reconditionnement.quantiteSource * comp.quantite;
            await this.ajusterStockFourniture(article.id, this.reconditionnement.siteId, qteRetour);
            await apiService.ajouter('mouvements_fournitures', {
              id: crypto.randomUUID(),
              type_id: article.id,
              site_id: this.reconditionnement.siteId,
              date: this.reconditionnement.date,
              dateCreation: new Date().toISOString(),
              type: 'entree',
              quantite: qteRetour,
              source: 'reconditionnement_source',
              reference_id: reconditionnementId,
              commentaire: `Retour bidons vides après reconditionnement (${this.getConditionnementNom(sourceCondId)})`
            }, { audit: true });
          }
        }
        // Consommation des emballages destination (bidons vides + étiquettes + bouchons)
        const destCondId = this.reconditionnement.conditionnementDestination;
        const destComps = this.conditionnementComposants.filter(c => c.conditionnement_id === destCondId);
        for (const comp of destComps) {
          const qteConso = this.reconditionnement.quantiteDestination * comp.quantite;
          await this.ajusterStockFourniture(comp.article_fourniture_id, this.reconditionnement.siteId, -qteConso);
          await apiService.ajouter('mouvements_fournitures', {
            id: crypto.randomUUID(),
            type_id: comp.article_fourniture_id,
            site_id: this.reconditionnement.siteId,
            date: this.reconditionnement.date,
            dateCreation: new Date().toISOString(),
            type: 'sortie',
            quantite: qteConso,
            source: 'reconditionnement_destination',
            reference_id: reconditionnementId,
            commentaire: `Consommation emballages reconditionnement (${this.getConditionnementNom(destCondId)})`
          }, { audit: true });
        }
        await this.chargerDonneesHuile();
        this.annulerReconditionnement();
        alert('Reconditionnement effectué');
      } catch (error) { console.error(error); alert('Erreur'); }
    },

    async modifierStock(siteId, lotId, conditionnementId, delta) {
      if (!siteId) return;
      let stock = await db.stocks.where({ siteId, lotId, conditionnementId }).first();
      if (stock) {
        stock.quantite += delta;
        if (stock.quantite < 0) stock.quantite = 0;
        await apiService.modifier('stocks', stock.id, stock);
      } else if (delta > 0) {
        await apiService.ajouter('stocks', { siteId, lotId, conditionnementId, quantite: delta });
      }
      // vérification seuil notif (optionnel)
    },

    quantiteMax(lotId, conditionnementId) {
      const stock = this.stocks.find(s => s.siteId === this.transfert.siteSource && s.lotId === lotId && s.conditionnementId === conditionnementId);
      return stock ? stock.quantite : 0;
    },

    // Détails (modales)
    async voirMouvement(id) {
      const mouvement = this.mouvements.find(m => m.id === id);
      const lignes = this.mouvementLignes.filter(l => l.mouvementId === id);
      const lignesAvecVolume = lignes.map(l => ({ ...l, volume: l.quantite * this.getCapaciteConditionnement(l.conditionnementId) }));
      let facture = null;
      if (mouvement.type === 'livraison') {
        const match = mouvement.description.match(/facture (\S+)/i);
        if (match) {
          const numeroFacture = match[1];
          facture = await db.factures.where('numero').equals(numeroFacture).first();
        }
      }
      this.detailMouvement = { ...mouvement, lignes: lignesAvecVolume, facture };
    },
    voirTransfert(id) {
      this.detailTransfert = this.transferts.find(t => t.id === id);
      this.detailTransfertLignes = this.transfertLignesData.filter(l => l.transfertId === id);
    },
    voirInventaire(id) {
      this.detailInventaire = this.inventaires.find(i => i.id === id);
      this.detailInventaireLignes = this.inventaireLignesData.filter(l => l.inventaireId === id);
    },
        triMouvementsCarburant(colonne) {
      if (this.triCarburantCol === colonne) this.triCarburantOrdre = this.triCarburantOrdre === 'asc' ? 'desc' : 'asc';
      else { this.triCarburantCol = colonne; this.triCarburantOrdre = 'asc'; }
      this.persisterTris();
    },
    getCarburantMouvementTypeLabel(m) {
      if (m.source === 'production') return 'Production';
      if (m.source === 'caisse') return 'Caisse';
      if (m.source === 'transfert') return 'Transfert';
      if (m.source === 'transfert_annule') return 'Annul. transfert';
      if (m.source === 'ajustement_inventaire') return 'Inventaire';
      if (m.source === 'manuel') return 'Manuel';
      return m.source || '—';
    },
    getCarburantMouvementDescription(m) {
      const carb = this.getCarburantNom(m.carburant_type_id);
      const util = m.utilisation_id ? ` — ${this.getUtilisationNom(m.utilisation_id)}` : '';
      if (m.source === 'transfert') {
        const t = this.transfertsCarburant.find(t => t.id === m.reference_id);
        if (t) {
          if (m.type === 'entree') return `${carb} depuis ${this.getSiteNom(t.siteSource)}`;
          return `${carb} vers ${this.getSiteNom(t.siteDestination)}`;
        }
        return carb;
      }
      if (m.source === 'production') return `${carb}${util}`;
      if (m.source === 'caisse') return `Achat ${carb.toLowerCase()}`;
      if (m.source === 'ajustement_inventaire') return `Ajustement ${carb.toLowerCase()}`;
      return `${carb}${util}`;
    },
    getCarburantMouvementDelta(m) {
      return m.type === 'entree' ? m.quantite : -m.quantite;
    },
    getCarburantMouvementDeltaLabel(m) {
      const delta = this.getCarburantMouvementDelta(m);
      if (delta === 0) return '0';
      const sign = delta > 0 ? '+' : '−';
      return sign + this.formatVolume(Math.abs(delta));
    },
    getCarburantDocumentSource(m) {
      if (m.source === 'transfert') {
        const t = this.transfertsCarburant.find(t => t.id === m.reference_id);
        return t ? t.numero : 'Transfert';
      }
      if (m.source === 'production') return 'Production';
      if (m.source === 'caisse') return 'Caisse';
      if (m.source === 'ajustement_inventaire') return 'Inventaire';
      if (m.source === 'manuel') return 'Manuel';
      return '—';
    },
    voirCarburantMouvement(m) {
      this.detailCarburantMouvement = m;
    },
    triMouvementsFourniture(colonne) {
      if (this.triFournitureCol === colonne) this.triFournitureOrdre = this.triFournitureOrdre === 'asc' ? 'desc' : 'asc';
      else { this.triFournitureCol = colonne; this.triFournitureOrdre = 'asc'; }
      this.persisterTris();
    },
    getFournitureMouvementTypeLabel(m) {
      const map = {
        production: 'Production',
        production_annulee: 'Annulation prod.',
        caisse: 'Caisse',
        transfert: 'Transfert',
        transfert_annule: 'Annul. transfert',
        ajustement_inventaire: 'Inventaire',
        reconditionnement_source: 'Recond. source',
        reconditionnement_destination: 'Recond. dest.',
        retour_client: 'Retour client',
        retour_manuel: 'Retour manuel',
        manuel: 'Manuel'
      };
      return map[m.source] || m.source || '—';
    },
    getFournitureMouvementDescription(m) {
      const art = this.getArticleFournitureNom(m.type_id);
      if (m.source === 'transfert') {
        const t = this.transfertsFournitures.find(t => t.id === m.reference_id);
        if (t) {
          if (m.type === 'entree') return `${art} depuis ${this.getSiteNom(t.siteSource)}`;
          return `${art} vers ${this.getSiteNom(t.siteDestination)}`;
        }
        return art;
      }
      if (m.source === 'production') return `${art} — Production`;
      if (m.source === 'production_annulee') return `${art} — Annulation production`;
      if (m.source === 'caisse') return `Achat ${art.toLowerCase()}`;
      if (m.source === 'ajustement_inventaire') return `Ajustement ${art.toLowerCase()}`;
      if (m.source === 'reconditionnement_source') return `${art} — Reconditionnement (source)`;
      if (m.source === 'reconditionnement_destination') return `${art} — Reconditionnement (destination)`;
      if (m.source === 'retour_client') {
        const cons = this.consignations.find(c => c.id === m.reference_id);
        if (cons) {
          const fact = this.factures.find(f => f.id === cons.factureId);
          return `Retour client ${fact ? fact.numero : ''} — ${art}`;
        }
        return `Retour client — ${art}`;
      }
      if (m.source === 'retour_manuel') return `Retour manuel — ${art}`;
      return `${art}${m.commentaire ? ' — ' + m.commentaire : ''}`;
    },
    getFournitureMouvementDelta(m) {
      return m.type === 'entree' ? m.quantite : -m.quantite;
    },
    getFournitureMouvementDeltaLabel(m) {
      const delta = this.getFournitureMouvementDelta(m);
      if (delta === 0) return '0';
      const sign = delta > 0 ? '+' : '−';
      return sign + this.formatVolume(Math.abs(delta));
    },
    getFournitureDocumentSource(m) {
      if (m.source === 'transfert') {
        const t = this.transfertsFournitures.find(t => t.id === m.reference_id);
        return t ? t.numero : 'Transfert';
      }
      if (m.source === 'production') return 'Production';
      if (m.source === 'production_annulee') return 'Annulation production';
      if (m.source === 'caisse') return 'Caisse';
      if (m.source === 'ajustement_inventaire') return 'Inventaire';
      if (m.source === 'reconditionnement_source' || m.source === 'reconditionnement_destination') return 'Reconditionnement';
      if (m.source === 'retour_client') {
        const cons = this.consignations.find(c => c.id === m.reference_id);
        if (cons) {
          const fact = this.factures.find(f => f.id === cons.factureId);
          return fact ? 'Facture ' + fact.numero : 'Retour client';
        }
        return 'Retour client';
      }
      if (m.source === 'retour_manuel') return 'Retour manuel';
      return '—';
    },
    voirFournitureMouvement(m) {
      this.detailFournitureMouvement = m;
    },
    async voirReconditionnement(id) {
      const reconditionnement = this.reconditionnements.find(r => r.id === id);
      const mouvementsAssocies = this.mouvements.filter(m =>
        m.description.includes(`Reconditionnement sur site ${this.getSiteNom(reconditionnement.siteId)}`) &&
        new Date(m.date).toISOString().slice(0,10) === reconditionnement.date
      );
      this.detailReconditionnement = { ...reconditionnement, mouvements: mouvementsAssocies };
    },

    // Graphique huile
    getStockEvolutionMensuelle(siteId = null) {
      const capacites = {};
      this.conditionnements.forEach(c => { capacites[c.id] = c.capaciteL; });

      // 1. Clés mensuelles (12 derniers mois) + labels
      const aujourdhui = new Date();
      const moisKeys = [];
      const moisLabels = [];
      for (let i = 11; i >= 0; i--) {
        const date = new Date(aujourdhui.getFullYear(), aujourdhui.getMonth() - i, 1);
        const key = `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}`;
        moisKeys.push(key);
        moisLabels.push(date.toLocaleDateString('fr-FR', { month: 'short', year: '2-digit' }));
      }

      // 2. Sommer les deltas par mois (filtrés par site si demandé)
      const deltasParMois = {};
      moisKeys.forEach(k => { deltasParMois[k] = 0; });
      const mouvementsTries = [...this.mouvements].sort((a,b) => new Date(a.date) - new Date(b.date));
      for (const m of mouvementsTries) {
        const date = new Date(m.date);
        const key = `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}`;
        if (!(key in deltasParMois)) continue;
        const lignes = this.mouvementLignes.filter(l => l.mouvementId === m.id);
        for (const l of lignes) {
          const vol = l.quantite * (capacites[l.conditionnementId] || 0);
          if (siteId === null) {
            if (l.siteDestination) deltasParMois[key] += vol;
            if (l.siteSource) deltasParMois[key] -= vol;
          } else {
            if (l.siteDestination === siteId) deltasParMois[key] += vol;
            if (l.siteSource === siteId) deltasParMois[key] -= vol;
          }
        }
      }

      // 3. Stock actuel réel (tous les stocks, y compris ceux sans mouvement tracé)
      const currentStock = this.stocks
        .filter(s => siteId === null ? true : s.siteId === siteId)
        .reduce((sum, s) => sum + s.quantite * (capacites[s.conditionnementId] || 0), 0);

      // 4. Remonter le temps depuis le stock actuel
      const values = new Array(moisKeys.length).fill(0);
      let running = currentStock;
      for (let i = moisKeys.length - 1; i >= 0; i--) {
        values[i] = running;
        running -= deltasParMois[moisKeys[i]];
      }

      return { labels: moisLabels, values };
    },
    async initChartHuile() {
      const ctx = document.getElementById('chartHuile');
      if (!ctx) return;
      // Destruction fiable via Chart.getChart(ctx) — évite "Canvas already in use" et "ctx is null"
      const existing = Chart.getChart(ctx);
      if (existing) existing.destroy();
      this.chartHuile = null;
      await this.$nextTick();

      if (this.siteActif === 'resume') return;
      const { labels, values } = this.getStockEvolutionMensuelle(this.siteActif);

      this.chartHuile = new Chart(ctx, {
        type: 'line',
        data: {
          labels,
          datasets: [{
            label: this.getSiteNom(this.siteActif),
            data: values,
            borderColor: '#ED1C24',
            tension: 0.1
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          scales: {
            y: {
              min: 0,
              ticks: { callback: (value) => this.formatVolume(value) }
            }
          }
        }
      });
    },
    nouveauTransfert() {
      this.showTransfertForm = true;
      const otherSite = this.sitesAutorises.find(s => s.id !== this.siteActif)?.id || '';
      this.transfert = {
        siteSource: this.siteActif,
        siteDestination: otherSite,
        dateCreation: new Date().toISOString().slice(0,10),
        lignes: []
      };
    },
    nouvelInventaire() {
      this.showInventaireForm = true;
      const defaultSite = this.sitesEcriture.some(s => s.id === this.siteActif)
        ? this.siteActif
        : (this.sitesEcriture[0]?.id || this.siteActif);
      this.inventaire = {
        siteId: defaultSite,
        date: new Date().toISOString().slice(0,10),
        lignes: []
      };
      this.onInventaireSiteChange();
    },
    nouveauReconditionnement() {
      this.showReconditionnementForm = true;
      const defaultSite = this.sitesEcriture.some(s => s.id === this.siteActif)
        ? this.siteActif
        : (this.sitesEcriture[0]?.id || this.siteActif);
      this.reconditionnement = {
        siteId: defaultSite,
        date: new Date().toISOString().slice(0,10),
        lotId: null,
        conditionnementSource: null,
        quantiteSource: 1,
        conditionnementDestination: null,
        quantiteDestination: 1,
        remarques: ''
      };
    },
    totalFournituresSite(siteId) {
      return this.stocksFournitures.filter(s => s.site_id === siteId).reduce((sum, s) => sum + s.quantite, 0);
    },
    totalVolumeHuileSite(siteId) {
      return this.stocks.filter(s => s.siteId === siteId).reduce((sum, s) => sum + s.quantite * this.getCapaciteConditionnement(s.conditionnementId), 0);
    },
    totalVolumeCarburantSite(siteId) {
      return this.carburantStocks.filter(s => s.site_id === siteId).reduce((sum, s) => sum + s.quantite, 0);
    },
    totalCarburantTousSites(typeId) {
      return this.sites.reduce((sum, s) => sum + this.getStockCarburant(typeId, s.id), 0);
    },
    totalFournituresTousSites(articleId) {
      return this.sites.reduce((sum, s) => sum + this.getStockFourniture(articleId, s.id), 0);
    },

 // ===================== CARBURANT =====================
    getStockCarburant(typeId, siteId = null) {
      const sid = siteId || this.siteActif;
      const s = this.carburantStocks.find(st => st.carburant_type_id === typeId && st.site_id === sid);
      return s ? s.quantite : 0;
    },
    getCarburantNom(id) { const t = this.carburantTypes.find(ct => ct.id === id); return t ? t.nom : '?'; },
    getUtilisationNom(id) { if (!id) return ''; const u = this.carburantUtilisations.find(cu => cu.id === id); return u ? u.nom : ''; },
    async ajusterStockCarburant(typeId, delta, siteId = null) {
      const sid = siteId || this.siteActif;
      let stock = await db.carburant_stocks.where({ carburant_type_id: typeId, site_id: sid }).first();
      if (stock) {
        stock.quantite += delta;
        if (stock.quantite < 0) stock.quantite = 0;
        await db.carburant_stocks.update(stock.id, stock);
      } else if (delta > 0) {
        await db.carburant_stocks.add({ id: crypto.randomUUID(), carburant_type_id: typeId, site_id: sid, quantite: delta });
      }
    },
    async verifierSeuilCarburant(typeId) {
      const config = await notificationService.getConfig();
      const seuil = config.stock_faible_carburant?.seuils?.par_defaut || 50;
      const stock = await db.carburant_stocks.where({ carburant_type_id: typeId, site_id: this.siteActif }).first();
      const quantite = stock ? stock.quantite : 0;
      if (quantite <= seuil) {
        const type = this.carburantTypes.find(t => t.id === typeId);
        const site = this.sites.find(s => s.id === this.siteActif);
        await notificationService.envoyerMessageSysteme('stock_faible_carburant', { type: type?.nom || 'Inconnu', site: site?.nom || 'Inconnu', quantite, seuil });
      }
    },
    async validerInventaireCarburant() {
      const ecart = this.carburantInvReel - this.carburantStockTheorique;
      if (ecart === 0) { alert('Aucun écart.'); return; }
      if (!this.carburantInvJustification.trim()) { alert('Justification obligatoire.'); return; }
      await apiService.ajouter('carburant_mouvements', {
        id: crypto.randomUUID(), carburant_type_id: this.carburantInvType, site_id: this.siteActif,
        date: new Date().toISOString().slice(0,10), dateCreation: new Date().toISOString(),
        type: ecart > 0 ? 'entree' : 'sortie', quantite: Math.abs(ecart),
        utilisation_id: null, source: 'ajustement_inventaire', commentaire: this.carburantInvJustification
      }, { audit: true });
      await this.ajusterStockCarburant(this.carburantInvType, ecart);
      await this.verifierSeuilCarburant(this.carburantInvType);
      await this.chargerDonneesCarburant();
      alert('Inventaire ajusté.');
    },
    nouvelInventaireCarburant() {
      this.showInventaireCarburantForm = true;
      this.inventaireCarburant = {
        date: new Date().toISOString().slice(0, 10),
        lignes: this.carburantTypesFiltres.map(ct => ({
          carburant_type_id: ct.id,
          quantiteTheorique: this.getStockCarburant(ct.id),
          quantiteReelle: 0,
          justification: ''
        }))
      };
    },
    annulerInventaireCarburant() {
      this.showInventaireCarburantForm = false;
      this.inventaireCarburant = { date: '', lignes: [] };
    },
    async enregistrerInventaireCarburant() {
      if (!this.inventaireCarburant.date) { alert('Date obligatoire.'); return; }
      for (const ligne of this.inventaireCarburant.lignes) {
        if (ligne.quantiteReelle === undefined || ligne.quantiteReelle === null) {
          alert('Veuillez saisir une quantité réelle pour chaque type.');
          return;
        }
        const ecart = ligne.quantiteReelle - ligne.quantiteTheorique;
        if (ecart !== 0 && (!ligne.justification || ligne.justification.trim() === '')) {
          alert(`Un écart de ${ecart} L sur ${this.getCarburantNom(ligne.carburant_type_id)} nécessite une justification.`);
          return;
        }
      }
      try {
        for (const ligne of this.inventaireCarburant.lignes) {
          const ecart = ligne.quantiteReelle - ligne.quantiteTheorique;
          if (ecart === 0) continue;
          await apiService.ajouter('carburant_mouvements', {
            id: crypto.randomUUID(),
            carburant_type_id: ligne.carburant_type_id,
            site_id: this.siteActif,
            date: this.inventaireCarburant.date,
            dateCreation: new Date().toISOString(),
            type: ecart > 0 ? 'entree' : 'sortie',
            quantite: Math.abs(ecart),
            utilisation_id: null,
            source: 'ajustement_inventaire',
            commentaire: ligne.justification
          }, { audit: true });
          await this.ajusterStockCarburant(ligne.carburant_type_id, ecart);
          await this.verifierSeuilCarburant(ligne.carburant_type_id);
        }
        await this.chargerDonneesCarburant();
        this.showInventaireCarburantForm = false;
        this.inventaireCarburant = { date: '', lignes: [] };
        alert('Inventaire carburant enregistré.');
      } catch (e) { console.error(e); alert("Erreur lors de l'enregistrement."); }
    },
    nouveauTransfertCarburant() {
      const otherSite = this.sitesAutorises.find(s => s.id !== this.siteActif)?.id || '';
      this.transfertCarburant = {
        siteSource: this.siteActif,
        siteDestination: otherSite,
        dateCreation: new Date().toISOString().slice(0, 10),
        lignes: []
      };
      this.showTransfertCarburantForm = true;
    },
    ajouterLigneTransfertCarburant() {
      this.transfertCarburant.lignes.push({ carburant_type_id: '', quantite: 1 });
    },
    supprimerLigneTransfertCarburant(idx) {
      this.transfertCarburant.lignes.splice(idx, 1);
    },
    annulerTransfertCarburant() {
      this.showTransfertCarburantForm = false;
      this.transfertCarburant.lignes = [];
    },
    async enregistrerTransfertCarburant() {
      if (this.transfertCarburant.lignes.length === 0) {
        alert('Ajoutez au moins une ligne.');
        return;
      }
      if (this.transfertCarburant.siteSource === this.transfertCarburant.siteDestination) {
        alert('Les sites source et destination doivent être différents.');
        return;
      }
      // Vérifier stock suffisant pour chaque ligne
      for (const ligne of this.transfertCarburant.lignes) {
        if (!ligne.carburant_type_id || !ligne.quantite || ligne.quantite <= 0) {
          alert('Chaque ligne doit avoir un type de carburant et une quantité > 0.');
          return;
        }
        const stock = await db.carburant_stocks
          .where({ carburant_type_id: ligne.carburant_type_id, site_id: this.transfertCarburant.siteSource })
          .first();
        if (!stock || stock.quantite < ligne.quantite) {
          alert(`Stock insuffisant pour ${this.getCarburantNom(ligne.carburant_type_id)} (disponible : ${stock ? stock.quantite : 0} L).`);
          return;
        }
      }
      const annee = new Date().getFullYear();
      const count = this.transfertsCarburant.filter(t => t.numero && t.numero.startsWith(`TRC-${annee}-`)).length + 1;
      const num = `TRC-${annee}-${String(count).padStart(4, '0')}`;
      const transfertData = {
        id: crypto.randomUUID(),
        numero: num,
        siteSource: this.transfertCarburant.siteSource,
        siteDestination: this.transfertCarburant.siteDestination,
        dateCreation: this.transfertCarburant.dateCreation,
        statut: 'en cours',
        createurId: JSON.parse(localStorage.getItem('currentUser')).id,
        notes: '',
        dateConfirmation: null
      };
      try {
        const idRetourne = await apiService.ajouter('transferts_carburant', transfertData, { audit: true });
        const transfertId = (typeof idRetourne === 'string' && idRetourne.length > 0) ? idRetourne : transfertData.id;
        for (const ligne of this.transfertCarburant.lignes) {
          await apiService.ajouter('transfert_carburant_lignes', {
            id: crypto.randomUUID(),
            transfertId: transfertId,
            carburant_type_id: ligne.carburant_type_id,
            quantite: ligne.quantite,
            quantiteRecue: 0
          });
        }
        await this.chargerDonneesCarburant();
        this.annulerTransfertCarburant();
        alert('Transfert créé. Le site destinataire doit confirmer la réception.');
      } catch (e) { console.error(e); alert('Erreur lors de la création du transfert.'); }
    },
    async annulerTransfertCarburantBackend(id) {
      if (!confirm('Annuler ce transfert ?')) return;
      try {
        await apiService.modifier('transferts_carburant', id, { statut: 'annulé' }, { audit: true });
        await this.chargerDonneesCarburant();
        alert('Transfert annulé.');
      } catch (e) { console.error(e); alert('Erreur.'); }
    },
    async annulerTransfertCarburantConfirme(id) {
      const t = this.transfertsCarburant.find(x => x.id === id);
      if (!t) { alert('Transfert introuvable.'); return; }
      const lignes = await db.transfert_carburant_lignes.where('transfertId').equals(id).toArray();
      if (lignes.length === 0) { alert('Aucune ligne à compenser.'); return; }
      if (!confirm(`⚠️ Ce transfert est déjà confirmé. L'annulation va :\n• retirer les quantités reçues du site destination\n• remettre les quantités envoyées sur le site source\n• créer 2 mouvements de compensation\n\nContinuer ?`)) return;
      try {
        for (const l of lignes) {
          // Reverse stocks
          await this.ajusterStockCarburant(l.carburant_type_id, -(l.quantiteRecue || 0), t.siteDestination);
          await this.ajusterStockCarburant(l.carburant_type_id, l.quantite, t.siteSource);
          // Compensation mouvements
          await apiService.ajouter('carburant_mouvements', {
            id: crypto.randomUUID(),
            carburant_type_id: l.carburant_type_id,
            site_id: t.siteDestination,
            date: new Date().toISOString().slice(0, 10),
            dateCreation: new Date().toISOString(),
            type: 'sortie',
            quantite: l.quantiteRecue || 0,
            utilisation_id: null,
            source: 'transfert_annule',
            reference_id: t.id,
            commentaire: `Annulation transfert ${t.numero}`
          }, { audit: true });
          await apiService.ajouter('carburant_mouvements', {
            id: crypto.randomUUID(),
            carburant_type_id: l.carburant_type_id,
            site_id: t.siteSource,
            date: new Date().toISOString().slice(0, 10),
            dateCreation: new Date().toISOString(),
            type: 'entree',
            quantite: l.quantite,
            utilisation_id: null,
            source: 'transfert_annule',
            reference_id: t.id,
            commentaire: `Annulation transfert ${t.numero}`
          }, { audit: true });
        }
        await apiService.modifier('transferts_carburant', id, {
          statut: 'annulé',
          notes: (t.notes || '') + `\nAnnulé le ${new Date().toLocaleString('fr-FR')}`
        }, { audit: true });
        await this.chargerDonneesCarburant();
        alert('Transfert annulé et stocks compensés.');
      } catch (e) { console.error(e); alert("Erreur lors de l'annulation."); }
    },
    async ouvrirConfirmationTransfertCarburant(id) {
      await this.chargerDonneesCarburant();
      this.transfertCarburantEnCours = this.transfertsCarburant.find(t => t.id === id);
      if (!this.transfertCarburantEnCours) { alert('Transfert introuvable.'); return; }

      // Requête directe en base locale (plus fiable que le cache en mémoire)
      let lignes = [];
      try {
        lignes = await db.transfert_carburant_lignes.where('transfertId').equals(id).toArray();
      } catch (e) {
        console.warn('Fallback filtre mémoire', e);
        lignes = this.transfertCarburantLignesData.filter(l => l.transfertId === id);
      }

      if (!lignes || lignes.length === 0) {
        alert(
          "⚠️ Ce transfert n'a aucune ligne enregistrée en base locale.\n\n" +
          "Causes possibles :\n" +
          "• Les lignes ont été perdues lors d'une synchronisation (serveur 500).\n" +
          "• Le transfert a été créé avant l'ajout des tables carburant.\n\n" +
          "→ Supprimez ce transfert et recréez-le, ou vérifiez que serveur.py contient bien\n" +
          "   transferts_carburant et transfert_carburant_lignes."
        );
        return;
      }

      this.transfertCarburantLignes = lignes.map(l => ({
        ...l,
        quantiteRecue: (l.quantiteRecue !== undefined && l.quantiteRecue !== null) ? l.quantiteRecue : l.quantite
      }));
      this.raisonEcartCarburant = '';
      this.showConfirmationModalCarburant = true;
    },
    async confirmerTransfertCarburant() {
      if (!this.transfertCarburantLignes || this.transfertCarburantLignes.length === 0) {
        alert('Aucune ligne à confirmer. Fermez et vérifiez le transfert.');
        return;
      }
      for (const ligne of this.transfertCarburantLignes) {
        if (ligne.quantiteRecue > ligne.quantite) {
          alert(`Quantité reçue dépasse l'envoyé pour ${this.getCarburantNom(ligne.carburant_type_id)}.`);
          return;
        }
      }
      if (this.quantiteManquanteCarburant && (!this.raisonEcartCarburant || this.raisonEcartCarburant.trim() === '')) {
        alert("Veuillez indiquer une raison pour l'écart.");
        return;
      }
      try {
        // 1. Mettre à jour les lignes avec quantiteRecue
        for (const ligne of this.transfertCarburantLignes) {
          await apiService.modifier('transfert_carburant_lignes', ligne.id, { quantiteRecue: ligne.quantiteRecue });
        }
        // 2. Ajuster les stocks + créer les mouvements carburant (source + dest)
        for (const ligne of this.transfertCarburantLignes) {
          await this.ajusterStockCarburant(ligne.carburant_type_id, -ligne.quantite, this.transfertCarburantEnCours.siteSource);
          await this.ajusterStockCarburant(ligne.carburant_type_id, ligne.quantiteRecue, this.transfertCarburantEnCours.siteDestination);
          // Mouvement sortie source
          await apiService.ajouter('carburant_mouvements', {
            id: crypto.randomUUID(),
            carburant_type_id: ligne.carburant_type_id,
            site_id: this.transfertCarburantEnCours.siteSource,
            date: new Date().toISOString().slice(0, 10),
            dateCreation: new Date().toISOString(),
            type: 'sortie',
            quantite: ligne.quantite,
            utilisation_id: null,
            source: 'transfert',
            reference_id: this.transfertCarburantEnCours.id
          }, { audit: true });
          // Mouvement entrée destination
          await apiService.ajouter('carburant_mouvements', {
            id: crypto.randomUUID(),
            carburant_type_id: ligne.carburant_type_id,
            site_id: this.transfertCarburantEnCours.siteDestination,
            date: new Date().toISOString().slice(0, 10),
            dateCreation: new Date().toISOString(),
            type: 'entree',
            quantite: ligne.quantiteRecue,
            utilisation_id: null,
            source: 'transfert',
            reference_id: this.transfertCarburantEnCours.id
          }, { audit: true });
        }
        // 3. Mettre à jour le transfert (avec raison d'écart éventuelle)
        const updateData = {
          statut: 'confirmé',
          dateConfirmation: new Date().toISOString()
        };
        if (this.quantiteManquanteCarburant) {
          const newNotes = (this.transfertCarburantEnCours.notes || '') + '\nRaison de l\'écart : ' + this.raisonEcartCarburant;
          updateData.notes = newNotes;
        }
        await apiService.modifier('transferts_carburant', this.transfertCarburantEnCours.id, updateData, { audit: true });
        await this.chargerDonneesCarburant();
        this.showConfirmationModalCarburant = false;
        this.transfertCarburantEnCours = null;
        this.raisonEcartCarburant = '';
        alert('Transfert confirmé. Les stocks ont été ajustés.');
      } catch (e) { console.error(e); alert('Erreur lors de la confirmation.'); }
    },

    // ===================== FOURNITURES =====================
    getStockFourniture(articleId, siteId = null) {
      const sid = siteId || this.siteActif;
      const stock = this.stocksFournitures.find(s => s.article_id === articleId && s.site_id === sid);
      return stock ? stock.quantite : 0;
    },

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
    async verifySeuilFourniture(articleId) {
      const config = await notificationService.getConfig();
      const seuil = config.stock_faible_emballage?.seuils?.par_defaut || 10; // à adapter si vous changez la clé
      const stock = this.stocksFournitures.find(s => s.article_id === articleId && s.site_id === this.siteActif);
      const quantite = stock ? stock.quantite : 0;
      if (quantite <= seuil) {
        const article = this.articlesFourniture.find(a => a.id === articleId);
        await notificationService.envoyerMessageSysteme('stock_faible_emballage', { nom: article?.nom || 'Inconnu', site: this.getSiteNom(this.siteActif), quantite, seuil });
      }
    },
    async validerInventaireFourniture() {
      const ecart = this.fournitureInvReel - this.getStockFourniture(this.fournitureInvArticle);
      if (ecart === 0) { alert('Aucun écart.'); return; }
      if (!this.fournitureInvJustification.trim()) { alert('Justification obligatoire.'); return; }
      await apiService.ajouter('mouvements_fournitures', {
        id: crypto.randomUUID(), type_id: this.fournitureInvArticle, site_id: this.siteActif,
        date: new Date().toISOString().slice(0,10), dateCreation: new Date().toISOString(),
        type: ecart > 0 ? 'entree' : 'sortie', quantite: Math.abs(ecart),
        source: 'ajustement_inventaire', reference_id: null, commentaire: this.fournitureInvJustification
      }, { audit: true });
      await this.ajusterStockFourniture(this.fournitureInvArticle, this.siteActif, ecart);
      await this.verifySeuilFourniture(this.fournitureInvArticle);
      await this.chargerDonneesFournitures();
      alert('Inventaire ajusté.');
    },
    nouvelInventaireFourniture() {
      this.showInventaireFournitureForm = true;
      const articlesActifs = this.articlesFourniture.filter(a => a.actif !== false);
      this.inventaireFourniture = {
        date: new Date().toISOString().slice(0, 10),
        lignes: articlesActifs.map(art => ({
          article_id: art.id,
          quantiteTheorique: this.getStockFourniture(art.id),
          quantiteReelle: 0,
          justification: ''
        }))
      };
    },
    annulerInventaireFourniture() {
      this.showInventaireFournitureForm = false;
      this.inventaireFourniture = { date: '', lignes: [] };
    },
    async enregistrerInventaireFourniture() {
      if (!this.inventaireFourniture.date) { alert('Date obligatoire.'); return; }
      for (const ligne of this.inventaireFourniture.lignes) {
        if (ligne.quantiteReelle === undefined || ligne.quantiteReelle === null) {
          alert('Veuillez saisir une quantité réelle pour chaque article.');
          return;
        }
        const ecart = ligne.quantiteReelle - ligne.quantiteTheorique;
        if (ecart !== 0 && (!ligne.justification || ligne.justification.trim() === '')) {
          alert(`Un écart de ${ecart} sur ${this.getArticleFournitureNom(ligne.article_id)} nécessite une justification.`);
          return;
        }
      }
      try {
        for (const ligne of this.inventaireFourniture.lignes) {
          const ecart = ligne.quantiteReelle - ligne.quantiteTheorique;
          if (ecart === 0) continue;
          await apiService.ajouter('mouvements_fournitures', {
            id: crypto.randomUUID(),
            type_id: ligne.article_id,
            site_id: this.siteActif,
            date: this.inventaireFourniture.date,
            dateCreation: new Date().toISOString(),
            type: ecart > 0 ? 'entree' : 'sortie',
            quantite: Math.abs(ecart),
            source: 'ajustement_inventaire',
            reference_id: null,
            commentaire: ligne.justification
          }, { audit: true });
          await this.ajusterStockFourniture(ligne.article_id, this.siteActif, ecart);
          await this.verifySeuilFourniture(ligne.article_id);
        }
        await this.chargerDonneesFournitures();
        this.showInventaireFournitureForm = false;
        this.inventaireFourniture = { date: '', lignes: [] };
        alert('Inventaire emballage enregistré.');
      } catch (e) { console.error(e); alert("Erreur lors de l'enregistrement."); }
    },

    // Transfert fourniture
    ajouterLigneTransfertFourniture() { this.transfertFourniture.lignes.push({ article_id: null, quantite: 1 }); },
    nouveauTransfertFourniture() {
      const otherFourn = this.sitesAutorises.find(s => s.id !== this.siteActif)?.id || this.siteActif;
      this.transfertFourniture = { siteSource: this.siteActif, siteDestination: otherFourn, dateCreation: new Date().toISOString().slice(0,10), lignes: [] };
      this.showTransfertFournitureForm = true;
    },
    async enregistrerTransfertFourniture() {
      if (!this.transfertFourniture.lignes || this.transfertFourniture.lignes.length === 0) {
        alert('Ajoutez au moins une ligne.');
        return;
      }
      if (this.transfertFourniture.siteSource === this.transfertFourniture.siteDestination) {
        alert('Les sites source et destination doivent être différents.');
        return;
      }
      for (const ligne of this.transfertFourniture.lignes) {
        if (!ligne.article_id || !ligne.quantite || ligne.quantite <= 0) {
          alert('Chaque ligne doit avoir un article et une quantité > 0.');
          return;
        }
        const stock = await db.stocks_fournitures.where({ article_id: ligne.article_id, site_id: this.transfertFourniture.siteSource }).first();
        if (!stock || stock.quantite < ligne.quantite) {
          alert(`Stock insuffisant pour ${this.getArticleFournitureNom(ligne.article_id)} (disponible : ${stock ? stock.quantite : 0}).`);
          return;
        }
      }
      const annee = new Date().getFullYear();
      const count = this.transfertsFournitures.filter(t => t.numero && t.numero.startsWith(`TRF-${annee}-`)).length + 1;
      const numero = `TRF-${annee}-${String(count).padStart(4,'0')}`;
      const transfertData = {
        id: crypto.randomUUID(),
        numero,
        dateCreation: this.transfertFourniture.dateCreation,
        siteSource: this.transfertFourniture.siteSource,
        siteDestination: this.transfertFourniture.siteDestination,
        statut: 'en cours',
        createurId: JSON.parse(localStorage.getItem('currentUser')).id,
        notes: '',
        dateConfirmation: null
      };
      try {
        const idRetourne = await apiService.ajouter('transferts_fournitures', transfertData, { audit: true });
        const transfertId = (typeof idRetourne === 'string' && idRetourne.length > 0) ? idRetourne : transfertData.id;
        for (const ligne of this.transfertFourniture.lignes) {
          await apiService.ajouter('transfert_fourniture_lignes', {
            id: crypto.randomUUID(),
            transfertId: transfertId,
            article_id: ligne.article_id,
            quantite: ligne.quantite,
            quantiteRecue: 0
          });
        }
        await this.chargerDonneesFournitures();
        this.showTransfertFournitureForm = false;
        alert('Transfert créé. Le site destinataire doit confirmer la réception.');
      } catch (e) { console.error(e); alert('Erreur lors de la création du transfert.'); }
    },
    async ouvrirConfirmationTransfertFourniture(transfert) {
      await this.chargerDonneesFournitures();
      this.transfertFournitureEnCours = this.transfertsFournitures.find(t => t.id === transfert.id) || transfert;
      const lignes = await db.transfert_fourniture_lignes.where('transfertId').equals(transfert.id).toArray();
      if (!lignes || lignes.length === 0) {
        alert('Aucune ligne enregistrée pour ce transfert.');
        return;
      }
      this.transfertFournitureLignesModal = lignes.map(l => ({
        ...l,
        quantiteRecue: (l.quantiteRecue !== undefined && l.quantiteRecue !== null) ? l.quantiteRecue : l.quantite
      }));
      this.raisonEcartFourniture = '';
      this.showConfirmationModalFourniture = true;
    },
    async confirmerTransfertFourniture() {
      if (!this.transfertFournitureLignesModal || this.transfertFournitureLignesModal.length === 0) {
        alert('Aucune ligne à confirmer.');
        return;
      }
      for (const ligne of this.transfertFournitureLignesModal) {
        if (ligne.quantiteRecue > ligne.quantite) {
          alert(`Quantité reçue dépasse l'envoyé pour ${this.getArticleFournitureNom(ligne.article_id)}.`);
          return;
        }
      }
      if (this.quantiteManquanteFourniture && (!this.raisonEcartFourniture || this.raisonEcartFourniture.trim() === '')) {
        alert("Veuillez indiquer une raison pour l'écart.");
        return;
      }
      try {
        for (const ligne of this.transfertFournitureLignesModal) {
          await apiService.modifier('transfert_fourniture_lignes', ligne.id, { quantiteRecue: ligne.quantiteRecue });
          await this.ajusterStockFourniture(ligne.article_id, this.transfertFournitureEnCours.siteSource, -ligne.quantite);
          await this.ajusterStockFourniture(ligne.article_id, this.transfertFournitureEnCours.siteDestination, ligne.quantiteRecue);
          await apiService.ajouter('mouvements_fournitures', {
            id: crypto.randomUUID(),
            type_id: ligne.article_id,
            site_id: this.transfertFournitureEnCours.siteSource,
            date: new Date().toISOString().slice(0,10),
            dateCreation: new Date().toISOString(),
            type: 'sortie',
            quantite: ligne.quantite,
            source: 'transfert',
            reference_id: this.transfertFournitureEnCours.id,
            commentaire: `Transfert ${this.transfertFournitureEnCours.numero} vers ${this.getSiteNom(this.transfertFournitureEnCours.siteDestination)}`
          }, { audit: true });
          await apiService.ajouter('mouvements_fournitures', {
            id: crypto.randomUUID(),
            type_id: ligne.article_id,
            site_id: this.transfertFournitureEnCours.siteDestination,
            date: new Date().toISOString().slice(0,10),
            dateCreation: new Date().toISOString(),
            type: 'entree',
            quantite: ligne.quantiteRecue,
            source: 'transfert',
            reference_id: this.transfertFournitureEnCours.id,
            commentaire: `Transfert ${this.transfertFournitureEnCours.numero} depuis ${this.getSiteNom(this.transfertFournitureEnCours.siteSource)}`
          }, { audit: true });
        }
        const updateData = { statut: 'confirmé', dateConfirmation: new Date().toISOString() };
        if (this.quantiteManquanteFourniture) {
          updateData.notes = (this.transfertFournitureEnCours.notes || '') + '\nRaison de l\'écart : ' + this.raisonEcartFourniture;
        }
        await apiService.modifier('transferts_fournitures', this.transfertFournitureEnCours.id, updateData, { audit: true });
        await this.chargerDonneesFournitures();
        this.showConfirmationModalFourniture = false;
        this.transfertFournitureEnCours = null;
        this.raisonEcartFourniture = '';
        alert('Transfert confirmé. Les stocks ont été ajustés.');
      } catch (e) { console.error(e); alert('Erreur lors de la confirmation.'); }
    },
    async annulerTransfertFourniture(id) {
      if (!confirm('Annuler ce transfert ?')) return;
      await apiService.modifier('transferts_fournitures', id, { statut: 'annulé' }, { audit: true });
      await this.chargerDonneesFournitures();
    },
    async annulerTransfertFournitureConfirme(id) {
      const t = this.transfertsFournitures.find(x => x.id === id);
      if (!t) { alert('Transfert introuvable.'); return; }
      const lignes = await db.transfert_fourniture_lignes.where('transfertId').equals(id).toArray();
      if (lignes.length === 0) { alert('Aucune ligne à compenser.'); return; }
      if (!confirm(`⚠️ Ce transfert est déjà confirmé. L'annulation va :\n• retirer les quantités reçues du site destination\n• remettre les quantités envoyées sur le site source\n• créer 2 mouvements de compensation\n\nContinuer ?`)) return;
      try {
        for (const l of lignes) {
          await this.ajusterStockFourniture(l.article_id, t.siteDestination, -(l.quantiteRecue || 0));
          await this.ajusterStockFourniture(l.article_id, t.siteSource, l.quantite);
          await apiService.ajouter('mouvements_fournitures', {
            id: crypto.randomUUID(),
            type_id: l.article_id,
            site_id: t.siteDestination,
            date: new Date().toISOString().slice(0, 10),
            dateCreation: new Date().toISOString(),
            type: 'sortie',
            quantite: l.quantiteRecue || 0,
            source: 'transfert_annule',
            reference_id: t.id,
            commentaire: `Annulation transfert ${t.numero}`
          }, { audit: true });
          await apiService.ajouter('mouvements_fournitures', {
            id: crypto.randomUUID(),
            type_id: l.article_id,
            site_id: t.siteSource,
            date: new Date().toISOString().slice(0, 10),
            dateCreation: new Date().toISOString(),
            type: 'entree',
            quantite: l.quantite,
            source: 'transfert_annule',
            reference_id: t.id,
            commentaire: `Annulation transfert ${t.numero}`
          }, { audit: true });
        }
        await apiService.modifier('transferts_fournitures', id, {
          statut: 'annulé',
          notes: (t.notes || '') + `\nAnnulé le ${new Date().toLocaleString('fr-FR')}`
        }, { audit: true });
        await this.chargerDonneesFournitures();
        alert('Transfert annulé et stocks compensés.');
      } catch (e) { console.error(e); alert("Erreur lors de l'annulation."); }
    },

    // Retour bidons
    async enregistrerRetour() {
      const { conditionnementId, quantite, site_id, date } = this.retourForm;
      if (!conditionnementId || quantite <= 0 || !site_id) return;
      // Trouver l'article contenant_vide correspondant
      const composants = this.conditionnementComposants.filter(c => c.conditionnement_id === conditionnementId);
      let articleId = null;
      for (const comp of composants) {
        const article = this.articlesFourniture.find(a => a.id === comp.article_fourniture_id);
        if (article && article.type === 'contenant_vide') {
          articleId = article.id;
          break;
        }
      }
      if (!articleId) {
        alert('Aucun article de type "contenant vide" lié à ce conditionnement.');
        return;
      }
      await this.ajusterStockFourniture(articleId, site_id, quantite);
      await apiService.ajouter('mouvements_fournitures', {
        id: crypto.randomUUID(),
        type_id: articleId,
        site_id: site_id,
        date: date,
        dateCreation: new Date().toISOString(),
        type: 'entree',
        quantite: quantite,
        source: 'retour_manuel',
        reference_id: null,
        commentaire: `Retour manuel ${this.getConditionnementNom(conditionnementId)}`
      }, { audit: true });
      await this.verifySeuilFourniture(articleId);
      alert('Retour enregistré.');
      await this.chargerDonneesFournitures();
    },
    ouvrirModalRetour(consignation) {
      this.consignationEnCours = consignation;
      const reste = (consignation.quantite_attendue || 0) - (consignation.quantite_retournee || 0);
      const defaultSite = this.sitesEcriture.some(s => s.id === this.siteActif)
        ? this.siteActif
        : (this.sitesEcriture[0]?.id || null);
      this.retourModal = {
        quantite: reste > 0 ? reste : 1,
        site_id: defaultSite,
        date: new Date().toISOString().slice(0, 10)
      };
      this.showRetourModal = true;
    },
    async validerRetourModal() {
      if (!this.consignationEnCours) return;
      const qte = this.retourModal.quantite;
      if (!qte || qte <= 0) { alert('Quantité invalide.'); return; }
      if (!this.retourModal.site_id) { alert('Site de réception obligatoire.'); return; }

      const condId = this.consignationEnCours.conditionnementId;
      const composants = this.conditionnementComposants.filter(c => c.conditionnement_id === condId);
      let articleId = null;
      for (const comp of composants) {
        const article = this.articlesFourniture.find(a => a.id === comp.article_fourniture_id);
        if (article && article.type === 'contenant_vide') {
          articleId = article.id;
          break;
        }
      }
      if (!articleId) {
        alert('Aucun article "contenant vide" lié à ce conditionnement. Vérifiez le paramétrage des conditionnements.');
        return;
      }

      try {
        // 1. Ajuster le stock du bidon vide
        await this.ajusterStockFourniture(articleId, this.retourModal.site_id, qte);

        // 2. Créer le mouvement fourniture tracé
        await apiService.ajouter('mouvements_fournitures', {
          id: crypto.randomUUID(),
          type_id: articleId,
          site_id: this.retourModal.site_id,
          date: this.retourModal.date,
          dateCreation: new Date().toISOString(),
          type: 'entree',
          quantite: qte,
          source: 'retour_client',
          reference_id: this.consignationEnCours.id,
          commentaire: `Retour de ${qte} ${this.getConditionnementNom(condId)} — ${this.getClientNomConsignation(this.consignationEnCours.clientId)}`
        }, { audit: true });

        // 3. Mettre à jour la consignation
        const nouvelleQte = (this.consignationEnCours.quantite_retournee || 0) + qte;
        const nouveauStatut = nouvelleQte >= this.consignationEnCours.quantite_attendue ? 'retourne' : 'partiel';
        await apiService.modifier('consignations', this.consignationEnCours.id, {
          quantite_retournee: nouvelleQte,
          statut: nouveauStatut,
          dateDernierRetour: this.retourModal.date
        }, { audit: true });

        await this.verifySeuilFourniture(articleId);
        await this.chargerDonneesFournitures();
        this.showRetourModal = false;
        this.consignationEnCours = null;
        alert('Retour enregistré. Le stock des bidons vides a été augmenté.');
      } catch (e) {
        console.error(e);
        alert('Erreur lors du retour.');
      }
    },
    getClientNomConsignation(clientId) {
      const c = this.clients.find(cl => cl.id === clientId);
      return c ? c.nom : '-';
    },
    getFactureNumeroConsignation(factureId) {
      const f = this.factures.find(fa => fa.id === factureId);
      return f ? f.numero : '-';
    },
    getConsignationStatutLabel(cons) {
      if (cons.statut === 'retourne') return 'Retourné';
      if (cons.statut === 'annule') return 'Annulé';
      if (cons.statut === 'partiel') return 'Partiel';
      return 'En attente';
    },
    getConsignationBadgeClass(cons) {
      if (cons.statut === 'retourne') return 'bg-success';
      if (cons.statut === 'annule') return 'bg-secondary';
      if (cons.statut === 'partiel') return 'bg-warning text-dark';
      return 'bg-info text-dark';
    },

    // ===================== (chart Resume supprimé - pas de canvas) =====================
    async _unusedInitChartResume() {
      const ctx = document.getElementById('chartResume');
      if (!ctx) return;
      // Détruire toute instance existante sur ce canvas (plus fiable que this.chartResume)
      const existing = Chart.getChart(ctx);
      if (existing) existing.destroy();
      this.chartResume = null;
      await this.$nextTick();

      const aujourdhui = new Date();
      const moisLabels = [];
      const initStockParMois = () => {
        const map = {};
        for (let i = 11; i >= 0; i--) {
          const date = new Date(aujourdhui.getFullYear(), aujourdhui.getMonth() - i, 1);
          const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
          moisLabels.push(date.toLocaleDateString('fr-FR', { month: 'short', year: '2-digit' }));
          map[key] = 0;
        }
        return map;
      };

      const volumesHuile = this._getVolumesParMois(initStockParMois());
      const volumesCarburant = await this._getVolumesCarburantMois(initStockParMois());
      const volumesFournitures = await this._getVolumesFournituresMois(initStockParMois());

      this.chartResume = new Chart(ctx, {
        type: 'line',
        data: {
          labels: moisLabels,
          datasets: [
            { label: 'Huile (L)', data: Object.values(volumesHuile), borderColor: '#ED1C24', backgroundColor: 'rgba(237,28,36,0.1)', tension: 0.1, yAxisID: 'y' },
            { label: 'Carburant (L)', data: Object.values(volumesCarburant), borderColor: '#f39c12', backgroundColor: 'rgba(243,156,18,0.1)', tension: 0.1, yAxisID: 'y' },
            { label: 'Fournitures (unités)', data: Object.values(volumesFournitures), borderColor: '#2ecc71', backgroundColor: 'rgba(46,204,113,0.1)', tension: 0.1, yAxisID: 'y' }
          ]
        },
        options: { responsive: true, maintainAspectRatio: false, plugins: { tooltip: { mode: 'index', intersect: false } }, scales: { y: { beginAtZero: true } } }
      });
    },

    _getVolumesParMois(stockParMois) {
      const { values } = this.getStockEvolutionMensuelle(null);
      const keys = Object.keys(stockParMois).sort();
      keys.forEach((k, i) => { stockParMois[k] = values[i] || 0; });
      return stockParMois;
    },

    async _getVolumesCarburantMois(stockParMois) {
      const mouvementsTries = [...this.carburantMouvements].sort((a,b) => new Date(a.date) - new Date(b.date));
      let cumul = 0;
      let moisCourant = null;
      for (let m of mouvementsTries) {
        const moisKey = `${new Date(m.date).getFullYear()}-${String(new Date(m.date).getMonth()+1).padStart(2,'0')}`;
        if (moisCourant && moisCourant !== moisKey && Object.hasOwn(stockParMois, moisCourant)) {
          stockParMois[moisCourant] = cumul;
        }
        moisCourant = moisKey;
        cumul += (m.type === 'entree' ? m.quantite : -m.quantite);
        if (cumul < 0) cumul = 0;
      }
      if (moisCourant && Object.hasOwn(stockParMois, moisCourant)) stockParMois[moisCourant] = cumul;
      let dernierConnu = 0;
      for (let k of Object.keys(stockParMois).sort()) {
        if (stockParMois[k] === 0) stockParMois[k] = dernierConnu;
        else dernierConnu = stockParMois[k];
      }
      return stockParMois;
    },

    async _getVolumesFournituresMois(stockParMois) {
      const mouvementsTries = [...this.mouvementsFournitures].sort((a,b) => new Date(a.date) - new Date(b.date));
      let cumul = 0;
      let moisCourant = null;
      for (let m of mouvementsTries) {
        const moisKey = `${new Date(m.date).getFullYear()}-${String(new Date(m.date).getMonth()+1).padStart(2,'0')}`;
        if (moisCourant && moisCourant !== moisKey && Object.hasOwn(stockParMois, moisCourant)) {
          stockParMois[moisCourant] = cumul;
        }
        moisCourant = moisKey;
        cumul += (m.type === 'entree' ? m.quantite : -m.quantite);
        if (cumul < 0) cumul = 0;
      }
      if (moisCourant && Object.hasOwn(stockParMois, moisCourant)) stockParMois[moisCourant] = cumul;
      let dernierConnu = 0;
      for (let k of Object.keys(stockParMois).sort()) {
        if (stockParMois[k] === 0) stockParMois[k] = dernierConnu;
        else dernierConnu = stockParMois[k];
      }
      return stockParMois;
    }
  }
};
</script>