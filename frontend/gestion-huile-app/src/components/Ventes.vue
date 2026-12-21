<template>
  <div class="container-fluid">
    <div class="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-2">
      <div class="d-flex align-items-center gap-2 flex-wrap">
        <h2 class="mb-0" style="color: #ED1C24;">Ventes</h2>
        <template v-if="onglet === 'stats'">
          <div class="btn-group btn-group-sm ms-3" role="group">
            <button type="button" class="btn"
              :class="vueKPI === 'mois' ? 'btn-primary' : 'btn-outline-primary'"
              @click="vueKPI = 'mois'; chargerStats()">Mois</button>
            <button type="button" class="btn"
              :class="vueKPI === 'cumul' ? 'btn-primary' : 'btn-outline-primary'"
              @click="vueKPI = 'cumul'; chargerStats()">Cumul</button>
            <button type="button" class="btn"
              :class="vueKPI === 'annee' ? 'btn-primary' : 'btn-outline-primary'"
              @click="vueKPI = 'annee'; chargerStats()">Année</button>
          </div>
          <select v-if="vueKPI !== 'annee'" v-model="moisReference" class="form-select form-select-sm w-auto" @change="chargerStats">
            <option v-for="m in optionsMois" :key="m.value" :value="m.value">{{ m.label }}</option>
          </select>
          <span class="text-muted ms-2">
            <small v-if="vueKPI === 'mois'">Mois : {{ moisLabelComplet }}</small>
            <small v-else-if="vueKPI === 'cumul'">Cumul jusqu'à : {{ moisLabelComplet }}</small>
            <small v-else>Année complète</small>
          </span>
        </template>
      </div>
      <div class="btn-group btn-group-sm" role="group">
        <button class="btn"
          :class="deviseAffichage === 'CDF' ? 'btn-primary' : 'btn-outline-primary'"
          @click="deviseAffichage = 'CDF'">CDF</button>
        <button class="btn"
          :class="deviseAffichage === 'USD' ? 'btn-primary' : 'btn-outline-primary'"
          @click="deviseAffichage = 'USD'">USD</button>
      </div>
    </div>

    <ul class="nav nav-tabs mb-3">
      <li class="nav-item">
        <a class="nav-link" :class="{ active: onglet === 'stats' }" href="#" @click.prevent="onglet = 'stats'">
          <i class="bi bi-graph-up"></i> Suivi des ventes
        </a>
      </li>
      <li class="nav-item">
        <a class="nav-link" :class="{ active: onglet === 'client' }" href="#" @click.prevent="onglet = 'client'">
          <i class="bi bi-people"></i> Suivi client
        </a>
      </li>
      <li class="nav-item">
        <a class="nav-link" :class="{ active: onglet === 'suivi' }" href="#" @click.prevent="onglet = 'suivi'">
          <i class="bi bi-person-lines-fill"></i> Suivi vendeur
        </a>
      </li>
      <li class="nav-item" v-if="isSuperviseur">
        <a class="nav-link" :class="{ active: onglet === 'bonus' }" href="#" @click.prevent="onglet = 'bonus'">
          <i class="bi bi-cash-stack"></i> Bonus
        </a>
      </li>
    </ul>

    <!-- ==================== ONGLET STATISTIQUES ==================== -->
    <div v-show="onglet === 'stats'" class="mt-3">

      <!-- ===== KPI Commandes (fusionnés depuis Clients.vue) ===== -->
      <div class="row mb-3">
        <div class="col-md-3 mb-2">
          <div class="card border-primary h-100">
            <div class="card-body py-2">
              <small class="text-muted">Nombre de commandes</small>
              <h4 class="mb-0 text-primary">{{ kpiNbCommandes }}</h4>
            </div>
          </div>
        </div>
        <div class="col-md-3 mb-2">
          <div class="card border-info h-100">
            <div class="card-body py-2">
              <small class="text-muted">Panier moyen</small>
              <h4 class="mb-0 text-info">{{ formatMontant(kpiPanierMoyen, deviseAffichage) }} {{ deviseAffichage }}</h4>
            </div>
          </div>
        </div>
        <div class="col-md-3 mb-2">
          <div class="card border-warning h-100">
            <div class="card-body py-2">
              <small class="text-muted">Délai paiement moyen</small>
              <h4 class="mb-0 text-warning">{{ kpiDelaiMoyen }} jour(s)</h4>
            </div>
          </div>
        </div>
        <div class="col-md-3 mb-2">
          <div class="card border-danger h-100">
            <div class="card-body py-2">
              <small class="text-muted">Factures livrées non payées</small>
              <h4 class="mb-0 text-danger">{{ kpiFacturesLivreesNonPayees }}</h4>
            </div>
          </div>
        </div>
      </div>

      <!-- ===== KPI ===== -->
      <div class="row mb-4">
        <!-- CA -->
        <div class="col-xl-3 col-md-6 mb-3">
          <div class="kpi-card h-100">
            <div class="kpi-header">
              <i class="bi bi-cash kpi-icon text-success"></i>
              <span>CA</span>
              <span class="badge bg-secondary ms-auto">{{ vueKPILabel }}</span>
            </div>
            <div class="kpi-main">
              <span class="kpi-value">{{ formatMontant(kpiCA, deviseAffichage) }}</span>
              <span class="kpi-unit">{{ deviseAffichage }}</span>
            </div>
            <div class="kpi-target">Objectif : {{ formatMontant(kpiObjectifCA, deviseAffichage) }} {{ deviseAffichage }}</div>
            <div class="kpi-line mt-2">
              <div class="kpi-bar-wrapper">
                <div class="kpi-bar-fill" :style="{ width: Math.min(kpiPctCA, 100) + '%', backgroundColor: getCouleurPct(kpiPctCA, 'revenue') }"></div>
              </div>
              <span class="kpi-line-pct">{{ kpiPctCA }}%</span>
            </div>
          </div>
        </div>

        <!-- Volume vendu -->
        <div class="col-xl-3 col-md-6 mb-3">
          <div class="kpi-card h-100">
            <div class="kpi-header">
              <i class="bi bi-droplet kpi-icon text-danger"></i>
              <span>Volume vendu</span>
              <span class="badge bg-secondary ms-auto">{{ vueKPILabel }}</span>
            </div>
            <div class="kpi-main">
              <span class="kpi-value">{{ formatVolume(kpiVolume) }}</span>
              <span class="kpi-unit">L</span>
            </div>
            <div class="kpi-target">Objectif : {{ formatVolume(kpiObjectifVolume) }} L</div>
            <div class="kpi-line mt-2">
              <div class="kpi-bar-wrapper">
                <div class="kpi-bar-fill" :style="{ width: Math.min(kpiPctVolume, 100) + '%', backgroundColor: getCouleurPct(kpiPctVolume, 'revenue') }"></div>
              </div>
              <span class="kpi-line-pct">{{ kpiPctVolume }}%</span>
            </div>
          </div>
        </div>

        <!-- Prix moyen -->
        <div class="col-xl-3 col-md-6 mb-3">
          <div class="kpi-card h-100">
            <div class="kpi-header">
              <i class="bi bi-tag kpi-icon text-warning"></i>
              <span>Prix moyen / L</span>
              <span class="badge bg-secondary ms-auto">{{ vueKPILabel }}</span>
            </div>
            <div class="kpi-main">
              <span class="kpi-value">{{ formatPrix(kpiPrixMoyen, deviseAffichage) }}</span>
              <span class="kpi-unit">{{ deviseAffichage }}/L</span>
            </div>
            <div class="kpi-target">Objectif : {{ formatPrix(kpiObjectifPrix, deviseAffichage) }} {{ deviseAffichage }}/L</div>
            <div class="kpi-line mt-2">
              <div class="kpi-bar-wrapper">
                <div class="kpi-bar-fill" :style="{ width: Math.min(kpiPctPrix, 100) + '%', backgroundColor: getCouleurPct(kpiPctPrix, 'revenue') }"></div>
              </div>
              <span class="kpi-line-pct">{{ kpiPctPrix }}%</span>
            </div>
          </div>
        </div>

        <!-- Total débiteurs -->
        <div class="col-xl-3 col-md-6 mb-3">
          <div class="kpi-card h-100 kpi-danger">
            <div class="kpi-header">
              <i class="bi bi-exclamation-triangle kpi-icon text-danger"></i>
              <span>Total débiteurs</span>
              <span class="badge bg-secondary ms-auto">{{ vueKPILabel }}</span>
            </div>
            <div class="kpi-main">
              <span class="kpi-value">{{ formatMontant(kpiDebiteurs, deviseAffichage) }}</span>
              <span class="kpi-unit">{{ deviseAffichage }}</span>
            </div>
            <div class="kpi-target">{{ kpiNbFacturesNonSoldees }} facture(s) impayée(s)</div>
            <div class="kpi-line mt-2">
              <div class="kpi-bar-wrapper" style="background:#fde2e2;">
                <div class="kpi-bar-fill" style="width:100%; background:#dc3545;"></div>
              </div>
              <span class="kpi-line-pct">{{ formatMontant(kpiDebiteursCumul, deviseAffichage) }} cumul</span>
            </div>
          </div>
        </div>
      </div>

      <!-- ===== GRAPHIQUES ===== -->
      <div class="row mb-4">
        <!-- CA vs Objectif -->
        <div class="col-md-6 mb-3">
          <div class="card h-100" id="cardChartCA">
            <div class="card-header d-flex justify-content-between align-items-center">
              <span><i class="bi bi-graph-up-arrow"></i> CA vs Objectif ({{ deviseAffichage }})</span>
              <button class="btn btn-sm btn-light" @click="exporterGraphique('chartCAF', 'CA vs Objectif', 'chart_ca')" title="Exporter en PNG">
                <i class="bi bi-download"></i>
              </button>
            </div>
            <div class="card-body">
              <div class="chart-wrapper"><canvas id="chartCAF"></canvas></div>
            </div>
          </div>
        </div>

        <!-- Volume vs Objectif -->
        <div class="col-md-6 mb-3">
          <div class="card h-100" id="cardChartVolume">
            <div class="card-header d-flex justify-content-between align-items-center">
              <span><i class="bi bi-bar-chart"></i> Volume vendu vs Objectif (L)</span>
              <button class="btn btn-sm btn-light" @click="exporterGraphique('chartVolume', 'Volume vendu vs Objectif', 'chart_volume')" title="Exporter en PNG">
                <i class="bi bi-download"></i>
              </button>
            </div>
            <div class="card-body">
              <div class="chart-wrapper"><canvas id="chartVolume"></canvas></div>
            </div>
          </div>
        </div>

        <!-- Débiteurs -->
        <div class="col-md-6 mb-3">
          <div class="card h-100" id="cardChartNonSolde">
            <div class="card-header d-flex justify-content-between align-items-center">
              <span><i class="bi bi-exclamation-circle"></i> Débiteurs ({{ deviseAffichage }})</span>
              <button class="btn btn-sm btn-light" @click="exporterGraphique('chartNonSolde', 'Débiteurs', 'chart_debiteurs')" title="Exporter en PNG">
                <i class="bi bi-download"></i>
              </button>
            </div>
            <div class="card-body">
              <div class="chart-wrapper"><canvas id="chartNonSolde"></canvas></div>
            </div>
          </div>
        </div>

        <!-- Prix moyen -->
        <div class="col-md-6 mb-3">
          <div class="card h-100" id="cardChartPrix">
            <div class="card-header d-flex justify-content-between align-items-center">
              <span><i class="bi bi-tag"></i> Prix moyen ({{ deviseAffichage }}/L)</span>
              <button class="btn btn-sm btn-light" @click="exporterGraphique('chartPrix', 'Prix moyen', 'chart_prix_moyen')" title="Exporter en PNG">
                <i class="bi bi-download"></i>
              </button>
            </div>
            <div class="card-body">
              <div class="chart-wrapper"><canvas id="chartPrix"></canvas></div>
            </div>
          </div>
        </div>

        <!-- Ventes par contenant (volume) -->
        <div class="col-md-6 mb-3">
          <div class="card h-100" id="cardVentesParContenant">
            <div class="card-header d-flex justify-content-between align-items-center">
              <span><i class="bi bi-box"></i> Ventes par contenant (L)</span>
              <button class="btn btn-sm btn-light" @click="exporterGraphique('chartVentesParContenant', 'Ventes par contenant', 'chart_ventes_contenant')" title="Exporter en PNG">
                <i class="bi bi-download"></i>
              </button>
            </div>
            <div class="card-body">
              <div class="chart-wrapper"><canvas id="chartVentesParContenant"></canvas></div>
            </div>
          </div>
        </div>

        <!-- Clients actifs -->
        <div class="col-md-6 mb-3">
          <div class="card h-100" id="cardClientsActifs">
            <div class="card-header d-flex justify-content-between align-items-center">
              <span><i class="bi bi-people"></i> Clients actifs</span>
              <button class="btn btn-sm btn-light" @click="exporterGraphique('chartClientsActifs', 'Clients actifs', 'chart_clients_actifs')" title="Exporter en PNG">
                <i class="bi bi-download"></i>
              </button>
            </div>
            <div class="card-body">
              <div class="chart-wrapper"><canvas id="chartClientsActifs"></canvas></div>
            </div>
          </div>
        </div>

        <!-- Prix moyen par contenant -->
        <div class="col-md-6 mb-3">
          <div class="card h-100" id="cardPrixParContenant">
            <div class="card-header d-flex justify-content-between align-items-center">
              <span><i class="bi bi-tags"></i> Prix moyen par contenant ({{ deviseAffichage }}/L)</span>
              <button class="btn btn-sm btn-light" @click="exporterGraphique('chartPrixParContenant', 'Prix moyen par contenant', 'chart_prix_contenant')" title="Exporter en PNG">
                <i class="bi bi-download"></i>
              </button>
            </div>
            <div class="card-body">
              <div class="chart-wrapper"><canvas id="chartPrixParContenant"></canvas></div>
            </div>
          </div>
        </div>

                <!-- Répartition par type de client -->
        <div class="col-md-6 mb-3">
          <div class="card h-100" id="cardRepartitionType">
            <div class="card-header d-flex justify-content-between align-items-center">
              <span><i class="bi bi-pie-chart"></i> Répartition CA par type de client</span>
              <button class="btn btn-sm btn-light" @click="exporterGraphique('chartRepartitionType', 'Répartition par type', 'chart_type_client')" title="Exporter en PNG">
                <i class="bi bi-download"></i>
              </button>
            </div>
            <div class="card-body">
              <div class="chart-wrapper"><canvas id="chartRepartitionType"></canvas></div>
            </div>
          </div>
        </div>

        <!-- Commandes par mois -->
        <div class="col-md-6 mb-3">
          <div class="card h-100" id="cardCommandesMois">
            <div class="card-header d-flex justify-content-between align-items-center">
              <span><i class="bi bi-calendar-check"></i> Nombre de commandes par mois</span>
              <button class="btn btn-sm btn-light" @click="exporterGraphique('chartCommandesMois', 'Commandes par mois', 'chart_commandes_mois')" title="Exporter en PNG">
                <i class="bi bi-download"></i>
              </button>
            </div>
            <div class="card-body">
              <div class="chart-wrapper"><canvas id="chartCommandesMois"></canvas></div>
            </div>
          </div>
        </div>

        <!-- Ventes par vendeur -->
        <div class="col-md-6 mb-3">
          <div class="card h-100" id="cardVentesParVendeur">
            <div class="card-header d-flex justify-content-between align-items-center">
              <span><i class="bi bi-person-badge"></i> Ventes par vendeur ({{ deviseAffichage }})</span>
              <button class="btn btn-sm btn-light" @click="exporterGraphique('chartVentesParVendeur', 'Ventes par vendeur', 'chart_ventes_vendeur')" title="Exporter en PNG">
                <i class="bi bi-download"></i>
              </button>
            </div>
            <div class="card-body">
              <div class="chart-wrapper"><canvas id="chartVentesParVendeur"></canvas></div>
            </div>
          </div>
        </div>
      </div>

      <!-- ===== TOP 10 CLIENTS + PRIX PAR CONTENANT ===== -->
      <div class="row">
        <div class="col-md-6 mb-3">
          <div class="card h-100" id="cardTop">
            <div class="card-header d-flex justify-content-between align-items-center">
              <span><i class="bi bi-trophy"></i> Top 10 clients — {{ libelleTopClients }}</span>
              <button class="btn btn-sm btn-light" @click="exporterGraphique('chartTop', 'Top 10 clients', 'chart_top_clients')" title="Exporter en PNG">
                <i class="bi bi-download"></i>
              </button>
            </div>
            <div class="card-body">
              <div class="chart-wrapper" style="height: 320px;"><canvas id="chartTop"></canvas></div>
              <div class="table-responsive mt-2" style="max-height: 200px;">
                <table class="table table-sm mb-0">
                  <thead>
                    <tr><th>#</th><th>Client</th><th class="text-end">CA</th><th class="text-end">Volume</th></tr>
                  </thead>
                  <tbody>
                    <tr v-for="(c, idx) in topClients" :key="c.clientId">
                      <td>{{ idx + 1 }}</td>
                      <td>{{ c.nom }}</td>
                      <td class="text-end">{{ formatMontant(c.caAff, deviseAffichage) }}</td>
                      <td class="text-end">{{ formatVolume(c.volumeL) }} L</td>
                    </tr>
                    <tr v-if="topClients.length === 0">
                      <td colspan="4" class="text-center text-muted">Aucune vente sur la période</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>

        <!-- Prix moyen / L par contenant - Top 10 clients -->
        <div class="col-md-6 mb-3">
          <div class="card h-100" id="cardPrixTop10">
            <div class="card-header d-flex justify-content-between align-items-center">
              <span><i class="bi bi-bar-chart-line"></i> Prix moyen / L par contenant — Top 10 clients</span>
              <button class="btn btn-sm btn-light" @click="exporterGraphique('chartPrixTop10', 'Prix moyen par contenant - Top 10', 'chart_prix_top10')" title="Exporter en PNG">
                <i class="bi bi-download"></i>
              </button>
            </div>
            <div class="card-body">
              <div class="chart-wrapper" style="height: 320px;"><canvas id="chartPrixTop10"></canvas></div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- ==================== ONGLET SUIVI CLIENT ==================== -->
    <div v-show="onglet === 'client'" class="mt-3">
      <div class="card">
        <div class="card-header d-flex justify-content-between align-items-center flex-wrap gap-2">
          <span><i class="bi bi-people"></i> Suivi des clients — {{ anneeSuiviLabel }} ({{ deviseAffichage }})</span>
          <div class="d-flex gap-2 align-items-center">
            <input type="text" class="form-control form-control-sm w-auto"
                   v-model="rechercheClient"
                   placeholder="🔍 Rechercher un client..." />
            <span class="badge bg-secondary">{{ clientsStatsFiltres.length }} client(s)</span>
          </div>
        </div>
        <div class="card-body p-0">
          <div class="table-responsive">
            <table class="table table-sm table-hover mb-0">
              <thead class="table-light sticky-top">
                <tr>
                  <th @click="triClients('nom')" style="cursor:pointer">Client <i v-if="triClientsCol==='nom'" :class="triClientsOrdre==='asc'?'bi bi-arrow-up':'bi bi-arrow-down'"></i></th>
                  <th @click="triClients('nbFactures')" class="text-center" style="cursor:pointer">Nb factures <i v-if="triClientsCol==='nbFactures'" :class="triClientsOrdre==='asc'?'bi bi-arrow-up':'bi bi-arrow-down'"></i></th>
                  <th @click="triClients('caFacture')" class="text-end" style="cursor:pointer">CA facturé <i v-if="triClientsCol==='caFacture'" :class="triClientsOrdre==='asc'?'bi bi-arrow-up':'bi bi-arrow-down'"></i></th>
                  <th @click="triClients('caEncaisse')" class="text-end" style="cursor:pointer">Encaissé <i v-if="triClientsCol==='caEncaisse'" :class="triClientsOrdre==='asc'?'bi bi-arrow-up':'bi bi-arrow-down'"></i></th>
                  <th @click="triClients('encours')" class="text-end" style="cursor:pointer">Encours <i v-if="triClientsCol==='encours'" :class="triClientsOrdre==='asc'?'bi bi-arrow-up':'bi bi-arrow-down'"></i></th>
                  <th @click="triClients('volumeL')" class="text-end" style="cursor:pointer">Volume (L) <i v-if="triClientsCol==='volumeL'" :class="triClientsOrdre==='asc'?'bi bi-arrow-up':'bi bi-arrow-down'"></i></th>
                  <th @click="triClients('prixMoyenL')" class="text-end" style="cursor:pointer">Prix moyen/L <i v-if="triClientsCol==='prixMoyenL'" :class="triClientsOrdre==='asc'?'bi bi-arrow-up':'bi bi-arrow-down'"></i></th>
                  <th @click="triClients('delaiMoyen')" class="text-end" style="cursor:pointer">Délai paiement <i v-if="triClientsCol==='delaiMoyen'" :class="triClientsOrdre==='asc'?'bi bi-arrow-up':'bi bi-arrow-down'"></i></th>
                  <th class="text-center">Dernière activité</th>
                  <th class="text-center">Actions</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="c in clientsStatsFiltres" :key="c.clientId">
                  <td class="fw-bold">{{ c.nom }}</td>
                  <td class="text-center">
                    <span class="badge bg-primary">{{ c.nbFactures }}</span>
                  </td>
                  <td class="text-end">{{ formatMontant(c.caFacture, deviseAffichage) }} {{ deviseAffichage }}</td>
                  <td class="text-end text-success">{{ formatMontant(c.caEncaisse, deviseAffichage) }} {{ deviseAffichage }}</td>
                  <td class="text-end" :class="c.encours > 0.01 ? 'text-danger fw-bold' : 'text-muted'">
                    {{ formatMontant(c.encours, deviseAffichage) }} {{ deviseAffichage }}
                  </td>
                  <td class="text-end">{{ formatVolume(c.volumeL) }}</td>
                  <td class="text-end">{{ formatPrix(c.prixMoyenL, deviseAffichage) }} {{ deviseAffichage }}/L</td>
                  <td class="text-end">
                    <span v-if="c.delaiMoyen !== null">{{ c.delaiMoyen }} j</span>
                    <span v-else class="text-muted">—</span>
                  </td>
                  <td class="text-center">
                    <small>{{ c.derniereActivite ? formatDate(c.derniereActivite) : '—' }}</small>
                  </td>
                  <td class="text-center">
                    <button class="btn btn-sm btn-outline-primary" @click="voirClientDetail(c.clientId)" title="Détail client">
                      <i class="bi bi-eye"></i>
                    </button>
                  </td>
                </tr>
                <tr v-if="clientsStatsFiltres.length === 0">
                  <td colspan="10" class="text-center py-3 text-muted">Aucun client trouvé</td>
                </tr>
              </tbody>
              <tfoot v-if="clientsStatsFiltres.length > 0" class="table-light fw-bold">
                <tr>
                  <td colspan="2" class="text-end">TOTAUX ({{ clientsStatsFiltres.length }} clients)</td>
                  <td class="text-end">{{ formatMontant(clientsStatsFiltres.reduce((s, c) => s + c.caFacture, 0), deviseAffichage) }}</td>
                  <td class="text-end text-success">{{ formatMontant(clientsStatsFiltres.reduce((s, c) => s + c.caEncaisse, 0), deviseAffichage) }}</td>
                  <td class="text-end text-danger">{{ formatMontant(clientsStatsFiltres.reduce((s, c) => s + c.encours, 0), deviseAffichage) }}</td>
                  <td class="text-end">{{ formatVolume(clientsStatsFiltres.reduce((s, c) => s + c.volumeL, 0)) }}</td>
                  <td colspan="4"></td>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>
      </div>
    </div>

    <!-- ==================== ONGLET SUIVI VENDEUR ==================== -->
    <div v-show="onglet === 'suivi'" class="mt-3">
      <div class="card">
        <div class="card-header d-flex justify-content-between align-items-center flex-wrap gap-2">
          <span><i class="bi bi-person"></i> Suivi des ventes par vendeur</span>
          <div class="d-flex gap-2">
            <select v-if="isSuperviseur" class="form-select form-select-sm w-auto" v-model="vendeurSuiviId"
              @change="chargerSuivi">
              <option v-for="v in vendeurs" :key="v.id" :value="v.id">{{ v.nom }}</option>
            </select>

            <button class="btn btn-sm btn-outline-primary" @click="exportSuiviPDF" title="Exporter en PDF">
              <i class="bi bi-file-earmark-pdf"></i>
            </button>
          </div>
        </div>
        <div class="card-body p-0">
          <div class="table-responsive">
            <table class="table table-sm table-striped mb-0">
              <thead>
                <tr>
                  <th>Mois</th>
                  <th class="text-end">CA</th>
                  <th class="text-end">Vol. (L)</th>
                  <th class="text-end">Encaissement</th>
                  <th class="text-end">Vol. encaissé (L)</th>
                  <th class="text-end">Prix/L</th>
                  <th class="text-end">Délai moyen</th>
                  <th class="text-end" v-if="peutVoirBonus">Bonus calculé</th>
                  <th class="text-center">Détails</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="m in suiviMois" :key="m.moisStr">
                  <td>
                    <a href="#" @click.prevent="voirFacturesMois(m)" class="fw-bold text-decoration-none" style="color: #ED1C24;">
                      {{ m.label }}
                    </a>
                  </td>
                  <td class="text-end">{{ formatMontant(m.caFacture, suiviDevise) }} {{ suiviDevise }}</td>
                  <td class="text-end">{{ formatVolume(m.volFacture) }} L</td>
                  <td class="text-end">{{ formatMontant(m.caEncaisse, suiviDevise) }} {{ suiviDevise }}</td>
                  <td class="text-end">{{ formatVolume(m.volEncaisse) }} L</td>
                  <td class="text-end">{{ formatPrix(m.prixL, suiviDevise) }} {{ suiviDevise }}/L</td>
                  <td class="text-end">{{ m.delai !== null ? m.delai + ' j' : '-' }}</td>
                  <td class="text-end" v-if="peutVoirBonus">
                    {{ m.bonus !== null ? formatMontant(m.bonus, deviseAffichage) + ' ' + deviseAffichage : '-' }}
                  </td>
                  <td class="text-center">
                    <button class="btn btn-sm btn-outline-primary"
                            @click="voirFacturesMois(m)"
                            :title="`Voir les factures du mois`">
                      <i class="bi bi-eye"></i>
                    </button>
                  </td>
                </tr>
                <tr v-if="suiviMois.length === 0">
                  <td :colspan="peutVoirBonus ? 9 : 8" class="text-center">Aucune donnée</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>

    <!-- ==================== ONGLET BONUS ==================== -->
    <div v-show="onglet === 'bonus' && isSuperviseur" class="mt-3">
      <div class="card">
        <div class="card-header d-flex justify-content-between align-items-center flex-wrap gap-2">
          <span><i class="bi bi-cash-stack"></i> Bonus des vendeurs — {{ deviseAffichage }}</span>
          <select class="form-select form-select-sm w-auto" v-model="bonusMoisStr" @change="chargerBonus">
            <option v-for="m in moisList" :key="m.valeur" :value="m.valeur">{{ m.libelle }}</option>
          </select>
        </div>
        <div class="card-body">
          <div class="alert alert-info d-flex align-items-start mb-3">
            <i class="bi bi-info-circle me-2 mt-1"></i>
            <div>
              <strong>Bonus calculés automatiquement.</strong>
              À la fin de chaque mois, les primes de bonus sont générées automatiquement pour tous les vendeurs ayant atteint leurs objectifs, en fonction des encaissements réels du mois.
              Retrouvez les primes générées dans <strong>Travailleurs → Primes</strong> et payez-les via <strong>Caisses → Paiement salaires</strong>.
            </div>
          </div>

          <div class="table-responsive">
            <table class="table table-sm mb-0">
              <thead>
                <tr>
                  <th>Vendeur</th>
                  <th class="text-end">Encaissement ({{ deviseAffichage }})</th>
                  <th class="text-end">Vol. encaissé (L)</th>
                  <th class="text-end">Prix/L ({{ deviseAffichage }}/L)</th>
                  <th class="text-end">Bonus ({{ deviseAffichage }})</th>
                  <th class="text-center">Prime générée ?</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="v in bonusVendeurs" :key="v.id">
                  <td>{{ v.nom }}</td>
                  <td class="text-end">{{ formatMontant(v.caEncaisse, deviseAffichage) }}</td>
                  <td class="text-end">{{ formatVolume(v.volEncaisse) }}</td>
                  <td class="text-end">{{ formatPrix(v.prixL, deviseAffichage) }}</td>
                  <td class="text-end">{{ v.bonus > 0 ? formatMontant(v.bonus, deviseAffichage) : '-' }}</td>
                  <td class="text-center">
                    <span v-if="v.primeExistante" class="badge"
                      :class="v.primePayee ? 'bg-success' : 'bg-warning'">
                      {{ v.primePayee ? 'Payée' : 'En attente' }}
                    </span>
                    <span v-else class="badge bg-secondary">Aucune</span>
                  </td>
                </tr>
                <tr v-if="bonusVendeurs.length === 0">
                  <td colspan="6" class="text-center">Aucun vendeur éligible ce mois</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>

    <!-- Modal : Factures du mois -->
    <div v-if="showFacturesModal" class="modal" style="display: block; background: rgba(0,0,0,0.5);">
      <div class="modal-dialog modal-xl">
        <div class="modal-content">
          <div class="modal-header">
            <h5 class="modal-title">
              <i class="bi bi-receipt"></i>
              Factures — {{ moisDetailLabel }}
              <span class="badge bg-secondary ms-2">{{ facturesMoisDetail.length }} facture(s)</span>
            </h5>
            <button type="button" class="btn-close" @click="showFacturesModal = false"></button>
          </div>
          <div class="modal-body">
            <!-- Bouton d'export CSV -->
            <div class="d-flex justify-content-end mb-3">
              <button class="btn btn-sm btn-outline-success" @click="exporterFacturesCSV">
                <i class="bi bi-filetype-csv"></i> Exporter en CSV
              </button>
            </div>

            <div class="table-responsive">
              <table class="table table-sm table-hover mb-0">
                <thead class="table-light">
                  <tr>
                    <th @click="triFactures('numero')" style="cursor:pointer">N° <i v-if="triFacturesCol==='numero'" :class="triFacturesOrdre==='asc'?'bi-arrow-up':'bi-arrow-down'"></i></th>
                    <th @click="triFactures('date')" style="cursor:pointer">Date <i v-if="triFacturesCol==='date'" :class="triFacturesOrdre==='asc'?'bi-arrow-up':'bi-arrow-down'"></i></th>
                    <th @click="triFactures('clientNom')" style="cursor:pointer">Client <i v-if="triFacturesCol==='clientNom'" :class="triFacturesOrdre==='asc'?'bi-arrow-up':'bi-arrow-down'"></i></th>
                    <th>Type</th>
                    <th @click="triFactures('totalAffiche')" class="text-end" style="cursor:pointer">Total <i v-if="triFacturesCol==='totalAffiche'" :class="triFacturesOrdre==='asc'?'bi-arrow-up':'bi-arrow-down'"></i></th>
                    <th @click="triFactures('payeAffiche')" class="text-end" style="cursor:pointer">Encaissé <i v-if="triFacturesCol==='payeAffiche'" :class="triFacturesOrdre==='asc'?'bi-arrow-up':'bi-arrow-down'"></i></th>
                    <th @click="triFactures('resteAffiche')" class="text-end" style="cursor:pointer">Reste <i v-if="triFacturesCol==='resteAffiche'" :class="triFacturesOrdre==='asc'?'bi-arrow-up':'bi-arrow-down'"></i></th>
                    <th @click="triFactures('volumeL')" class="text-end" style="cursor:pointer">Volume <i v-if="triFacturesCol==='volumeL'" :class="triFacturesOrdre==='asc'?'bi-arrow-up':'bi-arrow-down'"></i></th>
                    <th class="text-center">Statut</th>
                    <th class="text-center">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  <!-- On utilise facturesMoisTriees qui est défini dans le computed -->
                  <tr v-for="f in facturesMoisTriees" :key="f.id">
                    <td class="fw-bold">{{ f.numero }}</td>
                    <td>{{ formatDate(f.date) }}</td>
                    <td>{{ f.clientNom }}</td>
                    <td>
                      <span class="badge" :class="f.typeFacture === 'autre' ? 'bg-secondary' : 'bg-danger'">
                        {{ f.typeFacture === 'autre' ? 'Autre' : 'Huile' }}
                      </span>
                    </td>
                    <td class="text-end">{{ formatMontant(f.totalAffiche, suiviDevise) }} {{ suiviDevise }}</td>
                    <td class="text-end text-success">{{ formatMontant(f.payeAffiche, suiviDevise) }} {{ suiviDevise }}</td>
                    <td class="text-end" :class="f.resteAffiche > 0.01 ? 'text-danger fw-bold' : 'text-muted'">
                      {{ formatMontant(f.resteAffiche, suiviDevise) }} {{ suiviDevise }}
                    </td>
                    <td class="text-end">{{ f.volumeL > 0 ? formatVolume(f.volumeL) + ' L' : '-' }}</td>
                    <td class="text-center">
                      <span class="badge" :class="f.statutClass">{{ f.statutLibelle }}</span>
                    </td>
                    <td class="text-center">
                      <button class="btn btn-sm btn-outline-info" @click="voirFacture(f.id)" title="Voir la facture">
                        <i class="bi bi-eye"></i>
                      </button>
                    </td>
                  </tr>
                  <tr v-if="facturesMoisDetail.length === 0">
                    <td colspan="10" class="text-center py-3 text-muted">
                      Aucune facture pour ce mois.
                    </td>
                  </tr>
                </tbody>
                <tfoot v-if="facturesMoisDetail.length > 0" class="table-light fw-bold">
                  <tr>
                    <td colspan="4" class="text-end">TOTAL</td>
                    <td class="text-end">
                      {{ formatMontant(facturesMoisDetail.reduce((s, f) => s + f.totalAffiche, 0), suiviDevise) }} {{ suiviDevise }}
                    </td>
                    <td class="text-end text-success">
                      {{ formatMontant(facturesMoisDetail.reduce((s, f) => s + f.payeAffiche, 0), suiviDevise) }} {{ suiviDevise }}
                    </td>
                    <td class="text-end text-danger">
                      {{ formatMontant(facturesMoisDetail.reduce((s, f) => s + f.resteAffiche, 0), suiviDevise) }} {{ suiviDevise }}
                    </td>
                    <td class="text-end">
                      {{ formatVolume(facturesMoisDetail.reduce((s, f) => s + f.volumeL, 0)) }} L
                    </td>
                    <td colspan="2"></td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </div>
          <div class="modal-footer">
            <button class="btn btn-secondary" @click="showFacturesModal = false">
              <i class="bi bi-x-lg"></i> Fermer
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Modal : Détail d'une facture (réplique de Factures.vue) -->
    <div v-if="factureDetail" class="modal" style="display: block; background: rgba(0,0,0,0.5);">
      <div class="modal-dialog modal-lg">
        <div class="modal-content">
          <div class="modal-header">
            <h5 class="modal-title">Facture {{ factureDetail.numero }}</h5>
            <button type="button" class="btn-close" @click="fermerFactureDetail"></button>
          </div>
          <div class="modal-body">
            <div class="row mb-3">
              <div class="col-md-6"><strong>Client :</strong> {{ getClientNom(factureDetail.clientId) }}</div>
              <div class="col-md-6"><strong>Vendeur :</strong> {{ getVendeurNom(factureDetail.vendeurId) }}</div>
              <div class="col-md-6"><strong>Date :</strong> {{ formatDate(factureDetail.date) }}</div>
              <div class="col-md-6"><strong>Devise :</strong> {{ factureDetail.devise }}</div>
              <div class="col-md-6"><strong>Tarif :</strong> {{ factureDetail.tarif || '-' }}</div>
              <div class="col-md-6"><strong>Échéance :</strong> {{ getEcheanceLabel(factureDetail) }}</div>
              <div class="col-md-6">
                <strong>Paiement :</strong>
                <span :class="getPaiementClass(factureDetail)">{{ getPaiementLabel(factureDetail) }}</span>
                <span v-if="factureDetail.statutPaiement === 'partiel'" class="badge bg-warning text-dark ms-2">Partiel</span>
              </div>
              <div class="col-md-6">
                <strong>Livraison :</strong>
                <span :class="getLivraisonClass(factureDetail)">{{ getLivraisonLabel(factureDetail) }}</span>
              </div>
            </div>

            <h6>Lignes de facture</h6>
            <div class="table-responsive">
              <table class="table table-sm">
                <thead>
                  <tr>
                    <th>Conditionnement</th>
                    <th class="text-end">Quantité</th>
                    <th class="text-end">Prix unitaire</th>
                    <th class="text-end">Total</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="l in factureLignes" :key="l.id">
                    <td>{{ getConditionnementNom(l.conditionnementId) }}</td>
                    <td class="text-end">{{ l.quantite }}</td>
                    <td class="text-end">{{ formatMontant(l.prixUnitaire, factureDetail.devise) }} {{ factureDetail.devise }}</td>
                    <td class="text-end">{{ formatMontant(l.prixTotal, factureDetail.devise) }} {{ factureDetail.devise }}</td>
                  </tr>
                  <tr v-if="factureLignes.length === 0">
                    <td colspan="4" class="text-center text-muted">Aucune ligne</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div class="text-end">
              <p><strong>Sous-total :</strong> {{ formatMontant(sousTotalDetail, factureDetail.devise) }} {{ factureDetail.devise }}</p>
              <p>
                <strong>Remise :</strong>
                <span v-if="(factureDetail.remiseType || 'percent') === 'percent'">
                  {{ factureDetail.remise || 0 }}% ({{ formatMontant(remiseMontantDetail, factureDetail.devise) }})
                </span>
                <span v-else>{{ formatMontant(remiseMontantDetail, factureDetail.devise) }}</span>
              </p>
              <p class="fs-5"><strong>Total : {{ formatMontant(factureDetail.totalHT, factureDetail.devise) }} {{ factureDetail.devise }}</strong></p>
            </div>

            <div class="mt-4">
              <h6>Paiements enregistrés</h6>
              <div class="table-responsive">
                <table class="table table-sm">
                  <thead>
                    <tr>
                      <th>Date</th>
                      <th class="text-end">Montant</th>
                      <th>Devise</th>
                      <th>Justificatif</th>
                      <th>Semaine caisse</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr v-for="p in paiementsFacture" :key="p.id">
                      <td>{{ formatDate(p.date) }}</td>
                      <td class="text-end">{{ formatMontant(p.montantConverti, factureDetail.devise) }} {{ factureDetail.devise }}</td>
                      <td>{{ p.devise }}</td>
                      <td>{{ p.justificatif || '-' }}</td>
                      <td>{{ getSemaineCaisse(p.semaineId) }}</td>
                    </tr>
                    <tr v-if="paiementsFacture.length === 0">
                      <td colspan="5" class="text-center text-muted">Aucun paiement enregistré</td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <p class="mt-2">
                <strong>Total payé :</strong> {{ formatMontant(totalPaye, factureDetail.devise) }} / {{ formatMontant(factureDetail.totalHT, factureDetail.devise) }} {{ factureDetail.devise }}
              </p>
              <p v-if="factureDetail.statutPaiement === 'partiel'" class="text-warning">
                <i class="bi bi-exclamation-triangle"></i>
                Reste à payer : {{ formatMontant(factureDetail.totalHT - totalPaye, factureDetail.devise) }} {{ factureDetail.devise }}
              </p>
            </div>
          </div>
          <div class="modal-footer">
            <button class="btn btn-secondary" @click="fermerFactureDetail">
              <i class="bi bi-x-lg"></i> Fermer
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Modal : Détail client -->
    <div v-if="showClientDetailModal && clientDetail" class="modal" style="display: block; background: rgba(0,0,0,0.5);">
      <div class="modal-dialog modal-xl">
        <div class="modal-content">
          <div class="modal-header">
            <h5 class="modal-title">
              <i class="bi bi-person"></i> {{ clientDetail.nom }} — {{ anneeSuiviLabel }}
            </h5>
            <button type="button" class="btn-close" @click="fermerClientDetail"></button>
          </div>
          <div class="modal-body">
            <!-- KPIs client -->
            <div class="row mb-3">
              <div class="col-md-3">
                <div class="card border-primary">
                  <div class="card-body py-2">
                    <small class="text-muted">CA total facturé</small>
                    <h5 class="mb-0 text-primary">{{ formatMontant(clientDetail.caTotal, deviseAffichage) }} {{ deviseAffichage }}</h5>
                  </div>
                </div>
              </div>
              <div class="col-md-3">
                <div class="card border-success">
                  <div class="card-body py-2">
                    <small class="text-muted">Encaissé</small>
                    <h5 class="mb-0 text-success">{{ formatMontant(clientDetail.encaisse, deviseAffichage) }} {{ deviseAffichage }}</h5>
                  </div>
                </div>
              </div>
              <div class="col-md-3">
                <div class="card border-danger">
                  <div class="card-body py-2">
                    <small class="text-muted">Encours (à encaisser)</small>
                    <h5 class="mb-0 text-danger">{{ formatMontant(clientDetail.encours, deviseAffichage) }} {{ deviseAffichage }}</h5>
                  </div>
                </div>
              </div>
              <div class="col-md-3">
                <div class="card border-info">
                  <div class="card-body py-2">
                    <small class="text-muted">Volume / Prix moyen</small>
                    <h5 class="mb-0 text-info">{{ formatVolume(clientDetail.volumeL) }} L · {{ formatPrix(clientDetail.prixMoyenL, deviseAffichage) }}</h5>
                  </div>
                </div>
              </div>
            </div>

            <!-- Délai moyen + Nb factures -->
            <div class="alert alert-light d-flex justify-content-between align-items-center mb-3">
              <div>
                <strong>Nombre de factures :</strong> {{ clientDetail.nbFactures }}
              </div>
              <div>
                <strong>Délai moyen de paiement :</strong>
                <span v-if="clientDetail.delaiMoyen !== null">{{ clientDetail.delaiMoyen }} jours</span>
                <span v-else class="text-muted">Non calculable (aucune facture entièrement payée)</span>
              </div>
            </div>

            <!-- Graphique CA mensuel -->
            <h6><i class="bi bi-bar-chart"></i> CA mensuel</h6>
            <div class="chart-wrapper mb-3" style="height: 200px;">
              <canvas id="chartClientDetail"></canvas>
            </div>

            <!-- Historique des factures -->
            <h6><i class="bi bi-receipt"></i> Historique des factures ({{ clientDetailFactures.length }})</h6>
            <div class="table-responsive" style="max-height: 300px;">
              <table class="table table-sm table-hover mb-0">
                <thead class="table-light sticky-top">
                  <tr>
                    <th>N°</th>
                    <th>Date</th>
                    <th class="text-end">Total</th>
                    <th class="text-end">Encaissé</th>
                    <th class="text-end">Reste</th>
                    <th class="text-end">Volume</th>
                    <th class="text-center">Statut</th>
                    <th class="text-center">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="f in clientDetailFactures" :key="f.id">
                    <td class="fw-bold">{{ f.numero }}</td>
                    <td>{{ formatDate(f.date) }}</td>
                    <td class="text-end">{{ formatMontant(f.totalAff, deviseAffichage) }} {{ deviseAffichage }}</td>
                    <td class="text-end text-success">{{ formatMontant(f.payeAff, deviseAffichage) }} {{ deviseAffichage }}</td>
                    <td class="text-end" :class="f.resteAff > 0.01 ? 'text-danger fw-bold' : 'text-muted'">
                      {{ formatMontant(f.resteAff, deviseAffichage) }} {{ deviseAffichage }}
                    </td>
                    <td class="text-end">{{ f.volumeL > 0 ? formatVolume(f.volumeL) + ' L' : '-' }}</td>
                    <td class="text-center">
                      <span class="badge" :class="f.statutClass">{{ f.statut }}</span>
                    </td>
                    <td class="text-center">
                      <button class="btn btn-sm btn-outline-info" @click="voirFacture(f.id)" title="Voir la facture">
                        <i class="bi bi-eye"></i>
                      </button>
                    </td>
                  </tr>
                  <tr v-if="clientDetailFactures.length === 0">
                    <td colspan="8" class="text-center py-3 text-muted">Aucune facture pour cette année.</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
          <div class="modal-footer">
            <button class="btn btn-secondary" @click="fermerClientDetail">
              <i class="bi bi-x-lg"></i> Fermer
            </button>
          </div>
        </div>
      </div>
    </div>

  </div>
</template>

<script>
import { db } from '../db';
import { getDatePaiementComplet } from '../utils/factureUtils';
import { getTauxPourDate, totalPayeFacture, totalPayeFactureFromPaiements, convertToFactureCurrency } from '../utils/taux'; 
import {
  getVentesFacturees,
  getVentesFactureesCumul,
  getVentesFactureesMensuelles,
  getMontantNonSolde,
  getMontantNonSoldeCumul,
  getTopClientsMois,
  getTopClientsCumul
} from '../utils/financeUtils';
import Chart from 'chart.js/auto';

export default {
  name: 'Ventes',
  data() {
    const maintenant = new Date();
    return {
      onglet: ['stats', 'client', 'suivi', 'bonus'].includes(this.$route?.query?.tab) ? this.$route.query.tab : 'stats',
      currentUser: JSON.parse(localStorage.getItem('currentUser') || '{}'),
      permissionsCache: {},

      // Vue Mois / Cumul / Année
      vueKPI: 'mois',

      // Référence temporelle
      moisReference: maintenant.toISOString().slice(0, 7),
      optionsMois: [],
      deviseAffichage: 'CDF',

      // Données brutes (non filtrées)
      caMois: 0,
      caCumul: 0,
      caAnnee: 0,
      caHuileMois: 0,
      caAutreMois: 0,
      caHuileCumul: 0,
      caAutreCumul: 0,
      caHuileAnnee: 0,
      caAutreAnnee: 0,

      volumeMois: 0,
      volumeCumul: 0,
      volumeAnnee: 0,

      prixMoyenMois: 0,
      prixMoyenCumul: 0,
      prixMoyenAnnee: 0,

      objectifCAMois: 0,
      objectifCACumul: 0,
      objectifCAAnnee: 0,
      objectifVolumeMois: 0,
      objectifVolumeCumul: 0,
      objectifVolumeAnnee: 0,
      objectifPrixMois: 0,
      objectifPrixCumul: 0,
      objectifPrixAnnee: 0,

      debiteursMois: 0,
      debiteursCumul: 0,
      nbFacturesNonSoldeesMois: 0,
      nbFacturesNonSoldeesCumul: 0,

      topClientsMois: [],
      topClientsCumul: [],
      topClientsAnnee: [],

      // Suivi vendeur
      vendeurSuiviId: null,

      suiviMois: [],

      // Bonus
      bonusMoisStr: maintenant.toISOString().slice(0, 7),
      bonusVendeurs: [],
      vendeurs: [],

      // Références
      conditionnements: [],
      clients: [],
      charts: {},

      // Ventes mensuelles
      ventesMensuelles: [],

      // Données graphiques avancées
      volumeParContenant: {},        // { condId: Array(12) }
      prixMoyenParContenant: {},     // { condId: Array(12) }
      clientsActifsMensuel: Array(12).fill(0),
      caParVendeur: {},              // { vendeurId: Array(12) }
      top10Detail: {},               // { mois: [...], cumul: [...], annee: [...] }

      // Suivi client
      clientsStats: [],
      rechercheClient: '',
      triClientsCol: 'caFacture',
      triClientsOrdre: 'desc',
      showClientDetailModal: false,
      clientDetail: null,
      clientDetailFactures: [],
      clientDetailPaiements: [],
      clientDetailCaMensuel: Array(12).fill(0),

      // Modal factures du mois (suivi vendeur)
      showFacturesModal: false,
      facturesMoisDetail: [],
      moisDetailLabel: '',
      moisDetailMoisStr: '',
      triFacturesCol: 'date',
      triFacturesOrdre: 'asc',

      // Modal détail facture (répliqué de Factures.vue)
      factureDetail: null,
      factureLignes: [],
      paiementsFacture: [],
      totalPaye: 0,
      semainesCaisse: [],
      
      renderTimeoutId: null,

      kpiNbCommandes: 0,
      kpiPanierMoyen: 0,
      kpiDelaiMoyen: 0,
      kpiFacturesLivreesNonPayees: 0,
      repartitionTypeClient: {},
      commandesMensuelles: Array(12).fill(0),
    };
  },

  computed: {
    isSuperviseur() {
      // ✅ Tout accès à ventes (lecture OU écriture) = visibilité complète
      //    sur les stats, tous les vendeurs, tous les suivis, tous les bonus.
      //    La page Ventes est en consultation uniquement pour l'instant ;
      //    le jour où elle aura des actions d'écriture, on discrimera.
      const perm = this.permissionsCache?.ventes;
      return perm === 'lecture' || perm === 'ecriture';
    },
    peutVoirBonus() {
      return this.isSuperviseur || this.vendeurSuiviId === this.currentUser.id;
    },
    suiviDevise() {
      // ✅ Alias vers la devise globale de la page (plus de sélecteur dédié)
      return this.deviseAffichage;
    },
    moisLabelComplet() {
      const [annee, mois] = this.moisReference.split('-').map(Number);
      return new Date(annee, mois - 1, 1).toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' });
    },
    vueKPILabel() {
      if (this.vueKPI === 'mois') {
        const d = new Date(this.moisReference + '-01');
        return d.toLocaleDateString('fr-FR', { month: 'short', year: '2-digit' });
      }
      if (this.vueKPI === 'cumul') return 'Cumul';
      return 'Année';
    },
    moisList() {
      const mois = [];
      const maintenant = new Date();
      for (let i = 0; i < 12; i++) {
        const date = new Date(maintenant.getFullYear(), maintenant.getMonth() - i, 1);
        const valeur = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
        const libelle = date.toLocaleDateString('fr-FR', { month: 'long', year: '2-digit' });
        mois.push({ valeur, libelle });
      }
      return mois;
    },
    suiviMoisList() {
      const mois = [];
      const maintenant = new Date();
      for (let i = 11; i >= 0; i--) {
        const date = new Date(maintenant.getFullYear(), maintenant.getMonth() - i, 1);
        const moisStr = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
        const label = date.toLocaleDateString('fr-FR', { month: 'short', year: '2-digit' });
        const debut = new Date(date.getFullYear(), date.getMonth(), 1);
        const fin = new Date(date.getFullYear(), date.getMonth() + 1, 0);
        mois.push({ moisStr, label, debut, fin });
      }
      return mois;
    },

    // ---- KPI calculés selon la vue ----
    kpiCA() {
      if (this.vueKPI === 'mois') return this.caMois;
      if (this.vueKPI === 'cumul') return this.caCumul;
      return this.caAnnee;
    },
    kpiObjectifCA() {
      if (this.vueKPI === 'mois') return this.objectifCAMois;
      if (this.vueKPI === 'cumul') return this.objectifCACumul;
      return this.objectifCAAnnee;
    },
    kpiPctCA() {
      return this.calcPct(this.kpiCA, this.kpiObjectifCA);
    },
    kpiVolume() {
      if (this.vueKPI === 'mois') return this.volumeMois;
      if (this.vueKPI === 'cumul') return this.volumeCumul;
      return this.volumeAnnee;
    },
    kpiObjectifVolume() {
      if (this.vueKPI === 'mois') return this.objectifVolumeMois;
      if (this.vueKPI === 'cumul') return this.objectifVolumeCumul;
      return this.objectifVolumeAnnee;
    },
    kpiPctVolume() {
      return this.calcPct(this.kpiVolume, this.kpiObjectifVolume);
    },
    kpiPrixMoyen() {
      if (this.vueKPI === 'mois') return this.prixMoyenMois;
      if (this.vueKPI === 'cumul') return this.prixMoyenCumul;
      return this.prixMoyenAnnee;
    },
    kpiObjectifPrix() {
      if (this.vueKPI === 'mois') return this.objectifPrixMois;
      if (this.vueKPI === 'cumul') return this.objectifPrixCumul;
      return this.objectifPrixAnnee;
    },
    kpiPctPrix() {
      return this.calcPct(this.kpiPrixMoyen, this.kpiObjectifPrix);
    },
    kpiDebiteurs() {
      if (this.vueKPI === 'mois') return this.debiteursMois;
      if (this.vueKPI === 'cumul') return this.debiteursCumul;
      return this.debiteursCumul; // en mode année, on affiche le cumul total
    },
    kpiDebiteursCumul() {
      return this.debiteursCumul;
    },
    kpiNbFacturesNonSoldees() {
      if (this.vueKPI === 'mois') return this.nbFacturesNonSoldeesMois;
      if (this.vueKPI === 'cumul') return this.nbFacturesNonSoldeesCumul;
      return this.nbFacturesNonSoldeesCumul;
    },
    caHuile() {
      if (this.vueKPI === 'mois') return this.caHuileMois;
      if (this.vueKPI === 'cumul') return this.caHuileCumul;
      return this.caHuileAnnee;
    },
    caAutre() {
      if (this.vueKPI === 'mois') return this.caAutreMois;
      if (this.vueKPI === 'cumul') return this.caAutreCumul;
      return this.caAutreAnnee;
    },
    topClients() {
      if (this.vueKPI === 'mois') return this.topClientsMois;
      if (this.vueKPI === 'cumul') return this.topClientsCumul;
      return this.topClientsAnnee;
    },
    libelleTopClients() {
      if (this.vueKPI === 'mois') return this.moisLabelComplet;
      if (this.vueKPI === 'cumul') return `cumul jusqu'à ${this.moisLabelComplet}`;
      return 'année complète';
    },
    anneeSuiviLabel() {
      const [annee] = this.moisReference.split('-');
      return `Année ${annee}`;
    },
    clientsStatsFiltres() {
      let result = [...this.clientsStats];
      if (this.rechercheClient) {
        const r = this.rechercheClient.toLowerCase();
        result = result.filter(c => (c.nom || '').toLowerCase().includes(r));
      }
      const col = this.triClientsCol;
      const ordre = this.triClientsOrdre;
      result.sort((a, b) => {
        let valA = a[col], valB = b[col];
        if (col === 'delaiMoyen') {
          valA = valA === null ? Infinity : valA;
          valB = valB === null ? Infinity : valB;
        } else if (typeof valA === 'string') {
          valA = valA.toLowerCase();
          valB = (valB || '').toLowerCase();
        }
        if (ordre === 'asc') return valA > valB ? 1 : -1;
        return valA < valB ? 1 : -1;
      });
      return result;
    },
    facturesMoisTriees() {
      let result = [...this.facturesMoisDetail];
      const col = this.triFacturesCol;
      const ordre = this.triFacturesOrdre;

      result.sort((a, b) => {
        let valA = a[col], valB = b[col];
        if (col === 'date') { valA = new Date(valA); valB = new Date(valB); }
        else if (['totalAffiche', 'payeAffiche', 'resteAffiche', 'volumeL'].includes(col)) { 
          valA = parseFloat(valA) || 0; valB = parseFloat(valB) || 0; 
        }
        else { valA = (valA || '').toString().toLowerCase(); valB = (valB || '').toString().toLowerCase(); }

        if (ordre === 'asc') return valA > valB ? 1 : -1;
        return valA < valB ? 1 : -1;
      });
      return result;
    },
    sousTotalDetail() {
      return this.factureLignes.reduce((acc, l) => acc + (l.prixTotal || 0), 0);
    },
    remiseMontantDetail() {
      if (!this.factureDetail) return 0;
      const t = this.factureDetail.remiseType || 'percent';
      if (t === 'percent') return this.sousTotalDetail * ((this.factureDetail.remise || 0) / 100);
      return this.factureDetail.remiseMontant || 0;
    }
  },

  watch: {
    // ✅ Recharge le bonus quand la devise d'affichage change (si onglet Bonus actif)
    deviseAffichage() {
      if (this.onglet === 'stats') this.chargerStats();
      else if (this.onglet === 'bonus') this.chargerBonus();
      else if (this.onglet === 'suivi') this.chargerSuivi();
      else if (this.onglet === 'client') this.chargerClientsStats();
    },
    onglet(val) {
      if (this.$route.query.tab !== val) {
        this.$router.replace({ query: { ...this.$route.query, tab: val } });
      }
      this.detruireTousLesCharts();
      if (val === 'stats') {
        this.$nextTick(() => this.chargerStats());
      } else if (val === 'client') {
        this.chargerClientsStats();
      } else if (val === 'suivi') {
        this.chargerSuivi();
      } else if (val === 'bonus' && this.isSuperviseur) {
        this.chargerBonus();
      }
    }
  },

  async mounted() {
    await this.loadPermissions();
    await this.loadInitialData();
    this.genererOptionsMois();
    this.conditionnements = await db.conditionnements.toArray();
    this.clients = await db.clients.toArray();
    this.semainesCaisse = await db.semaines_caisse.toArray();
    if (!this.isSuperviseur) {
      this.vendeurSuiviId = this.currentUser.id;
    } else {
      this.vendeurSuiviId = this.vendeurs[0]?.id || null;
    }
    await this.chargerStats();
  },

  beforeUnmount() {
    if (this.renderTimeoutId) clearTimeout(this.renderTimeoutId);
    this.detruireTousLesCharts();
  },

  methods: {
    // ============================================================
    // FORMATAGE
    // ============================================================
    formatMontant(m, devise) {
      if (m === undefined || m === null || isNaN(m)) m = 0;
      return new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 0, minimumFractionDigits: 0, useGrouping: true }).format(Math.round(m));
    },
    formatVolume(v) {
      if (v === undefined || v === null || isNaN(v)) v = 0;
      return new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 0 }).format(Math.round(v));
    },
    formatPrix(v, devise) {
      if (v === undefined || v === null || isNaN(v)) v = 0;
      if (devise === 'USD') {
        return new Intl.NumberFormat('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2, useGrouping: true }).format(v);
      }
      return new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 0, useGrouping: true }).format(Math.round(v));
    },
    formatDate(dateStr) {
      if (!dateStr) return '';
      return new Date(dateStr).toLocaleDateString('fr-FR');
    },
    calcPct(actuel, objectif) {
      if (!objectif || objectif === 0) return 0;
      return Math.round((actuel / objectif) * 100);
    },
    getCouleurPct(pct, type) {
      if (type === 'revenue') {
        return pct >= 100 ? '#28a745' : (pct >= 75 ? '#ffc107' : '#dc3545');
      }
      return pct <= 100 ? '#28a745' : (pct <= 110 ? '#ffc107' : '#dc3545');
    },
    // ---- Helpers Débiteurs (chartNonSolde) — même logique que Dashboard.vue ----
    getMontantFactureDansDevise(f) {
      if (!f) return 0;
      if (this.deviseAffichage === 'USD') {
        return f.montantUSD || f.montant_usd || f.montant || f.totalHT || 0;
      }
      return f.montantCDF || f.montant_cdf || f.montant || f.totalHT || 0;
    },
    async getMontantRestantDu(f, dateLimite) {
      if (!f) return 0;
      const montantFacture = this.getMontantFactureDansDevise(f);
      const paiements = await db.mouvementsCaisse
        .where({ factureId: f.id, type: 'entree', status: 'validé' })
        .toArray();
      const totalPaye = paiements
        .filter(p => !p.date || p.date <= dateLimite)
        .reduce((s, p) => s + (p.montant_converti_facture || 0), 0);
      return Math.max(0, montantFacture - totalPaye);
    },
    genLabelMoisCourt(annee, mois) {
      const d = new Date(annee, mois - 1, 1);
      const m = d.toLocaleDateString('fr-FR', { month: 'short' });
      const yy = String(annee).slice(-2);
      return `${m}-${yy}`;
    },
    genererOptionsMois() {
      const aujourdhui = new Date();
      this.optionsMois = [];
      for (let i = -12; i <= 12; i++) {
        const d = new Date(aujourdhui.getFullYear(), aujourdhui.getMonth() + i, 1);
        const value = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
        const label = d.toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' });
        this.optionsMois.push({ value, label });
      }
      this.moisReference = this.optionsMois.find(o => o.value === this.moisReference)?.value || this.optionsMois[12]?.value;
    },

    // ============================================================
    // HELPER DEXIE
    // ============================================================
    async getObjectif(annee, domaine, vendeurId = null) {
      const liste = await db.objectifs_mensuels
        .where('annee').equals(annee)
        .filter(o => o.domaine === domaine && (vendeurId === null ? !o.vendeur_id : o.vendeur_id === vendeurId))
        .toArray();
      return liste[0]?.donnees || Array(12).fill(0);
    },

    // ============================================================
    // CHARGEMENT PERMISSIONS + DONNÉES INITIALES
    // ============================================================
    async loadPermissions() {
      // ✅ Permissions PAR UTILISATEUR (nouveau système, aligné avec Caisses/Settings/Clients)
      this.permissionsCache = this.currentUser.permissions || {};
    },
    async loadInitialData() {
      const utilisateurs = await db.utilisateurs.toArray();
      this.vendeurs = [];
      for (const u of utilisateurs) {
        // ✅ Un "vendeur" = utilisateur avec clientsFactures en écriture
        //    (fallback legacy clients pour compat)
        const p = u.permissions || {};
        const level = p.clientsFactures || p.clients || 'aucun';
        if (level === 'ecriture' || level === 'ecriture_apres_cloture') {
          this.vendeurs.push(u);
        }
      }
      this.clients = await db.clients.toArray();
    },

    // ============================================================
    // CHART HELPER
    // ============================================================
    safeCreateChart(canvasId, config) {
      const canvas = document.getElementById(canvasId);
      // Vérifie que le canvas existe ET est réellement visible (v-show le cache avec display:none)
      if (!canvas || !canvas.isConnected || canvas.offsetParent === null || canvas.offsetWidth === 0) return null;

      const existing = Chart.getChart(canvas);
      if (existing) {
        try { existing.stop(); } catch (e) { /* ignore */ }
        try { existing.destroy(); } catch (e) { /* ignore */ }
      }
      if (this.charts[canvasId]) {
        try { this.charts[canvasId].stop(); } catch (e) { /* ignore */ }
        try { this.charts[canvasId].destroy(); } catch (e) { /* ignore */ }
        this.charts[canvasId] = null;
      }

      const ctx = canvas.getContext('2d');
      if (!ctx) return null;

      try {
        // ⚠️ Désactive les animations : élimine la boucle requestAnimationFrame qui crashe
        if (!config.options) config.options = {};
        config.options.animation = false;
        config.options.responsiveAnimationDuration = 0;

        const chart = new Chart(ctx, config);
        this.charts[canvasId] = chart;
        return chart;
      } catch (e) {
        console.warn('Erreur création chart', canvasId, e);
        return null;
      }
    },
    detruireTousLesCharts() {
      Object.keys(this.charts).forEach(k => {
        if (this.charts[k]) {
          try { this.charts[k].destroy(); } catch (e) { /* ignore */ }
          this.charts[k] = null;
        }
      });
      this.charts = {};
      const canvasIds = [
        'chartCAF', 'chartVolume', 'chartNonSolde', 'chartPrix', 'chartTop',
        'chartRepartitionType', 'chartCommandesMois',
        'chartVentesParContenant', 'chartClientsActifs', 'chartPrixParContenant',
        'chartVentesParVendeur', 'chartPrixTop10'
      ];
      canvasIds.forEach(id => {
        const canvas = document.getElementById(id);
        if (!canvas) return;
        const existing = Chart.getChart(canvas);
        if (existing) { try { existing.destroy(); } catch (e) { /* ignore */ } }
      });
    },

    // ============================================================
    // CHARGEMENT DES STATS
    // ============================================================
        async chargerStats() {
      const [annee, mois] = this.moisReference.split('-').map(Number);

      // Taux mensuels (uniquement pour les objectifs/projections)
      const tauxMensuels = await db.taux_change_mensuel.where('annee').equals(annee).toArray();
      const tauxParMois = Array(12).fill(1000);
      tauxMensuels.forEach(t => tauxParMois[t.mois - 1] = t.taux);

      // Pour les objectifs, on convertit avec le taux mensuel
      const convObj = (cdf, moisIdx) => {
        if (this.deviseAffichage === 'CDF') return cdf;
        return cdf / (tauxParMois[moisIdx] || 1000);
      };

      // ---- Mois ----
      const vMois = await getVentesFacturees(annee, mois);
      this.caMois = this.deviseAffichage === 'CDF' ? vMois.caCDF : vMois.caUSD;
      this.caHuileMois = this.deviseAffichage === 'CDF' ? vMois.caHuileCDF : vMois.caHuileUSD;
      this.caAutreMois = this.deviseAffichage === 'CDF' ? vMois.caAutreCDF : vMois.caAutreUSD;
      this.volumeMois = vMois.volumeL;
      this.prixMoyenMois = this.deviseAffichage === 'CDF' ? vMois.prixMoyenCDF : vMois.prixMoyenUSD;

      // ---- Cumul ----
      const vCumul = await getVentesFactureesCumul(annee, mois);
      this.caCumul = this.deviseAffichage === 'CDF' ? vCumul.caCDF : vCumul.caUSD;
      this.caHuileCumul = this.deviseAffichage === 'CDF' ? vCumul.caHuileCDF : vCumul.caHuileUSD;
      this.caAutreCumul = this.deviseAffichage === 'CDF' ? vCumul.caAutreCDF : vCumul.caAutreUSD;
      this.volumeCumul = vCumul.volumeL;
      this.prixMoyenCumul = this.deviseAffichage === 'CDF' ? vCumul.prixMoyenCDF : vCumul.prixMoyenUSD;

      // ---- Année ----
      const vAnnee = await getVentesFactureesCumul(annee, 12);
      this.caAnnee = this.deviseAffichage === 'CDF' ? vAnnee.caCDF : vAnnee.caUSD;
      this.caHuileAnnee = this.deviseAffichage === 'CDF' ? vAnnee.caHuileCDF : vAnnee.caHuileUSD;
      this.caAutreAnnee = this.deviseAffichage === 'CDF' ? vAnnee.caAutreCDF : vAnnee.caAutreUSD;
      this.volumeAnnee = vAnnee.volumeL;
      this.prixMoyenAnnee = this.deviseAffichage === 'CDF' ? vAnnee.prixMoyenCDF : vAnnee.prixMoyenUSD;

      // ---- Objectifs (Taux mensuel) ----
      const objCA = await this.getObjectif(annee, 'Ventes');
      const objVol = await this.getObjectif(annee, 'VolumeVentes');
      const objPrix = await this.getObjectif(annee, 'PrixMoyenVente');

      this.objectifCAMois = convObj(objCA[mois - 1] || 0, mois - 1);
      this.objectifCACumul = objCA.slice(0, mois).reduce((acc, v, idx) => acc + convObj(v || 0, idx), 0);
      this.objectifCAAnnee = objCA.reduce((acc, v, idx) => acc + convObj(v || 0, idx), 0);

      this.objectifVolumeMois = objVol[mois - 1] || 0;
      this.objectifVolumeCumul = objVol.slice(0, mois).reduce((a, b) => a + (b || 0), 0);
      this.objectifVolumeAnnee = objVol.reduce((a, b) => a + (b || 0), 0);

      this.objectifPrixMois = convObj(objPrix[mois - 1] || 0, mois - 1);
      const objPrixPos = objPrix.filter(v => v > 0);
      const objPrixMoy = objPrixPos.length ? objPrixPos.reduce((a, b) => a + b, 0) / objPrixPos.length : 0;
      this.objectifPrixCumul = convObj(objPrixMoy, mois - 1);
      this.objectifPrixAnnee = convObj(objPrixMoy, mois - 1);

      // ---- Débiteurs (Déjà calculés en USD) ----
      const nsMois = await getMontantNonSolde(annee, mois);
      const nsCumul = await getMontantNonSoldeCumul(annee, mois);
      this.debiteursMois = this.deviseAffichage === 'CDF' ? nsMois.totalCDF : nsMois.totalUSD;
      this.debiteursCumul = this.deviseAffichage === 'CDF' ? nsCumul.totalCDF : nsCumul.totalUSD;
      this.nbFacturesNonSoldeesMois = nsMois.nbFacturesNonSoldees;
      this.nbFacturesNonSoldeesCumul = nsCumul.nbFacturesNonSoldees;

      // ---- Top clients ----
      const topMois = await getTopClientsMois(annee, mois, 10);
      const topCumul = await getTopClientsCumul(annee, mois, 10);
      const topAnnee = await getTopClientsCumul(annee, 12, 10);
      this.topClientsMois = topMois.map(c => ({ ...c, caAff: this.deviseAffichage === 'CDF' ? c.caCDF : c.caUSD }));
      this.topClientsCumul = topCumul.map(c => ({ ...c, caAff: this.deviseAffichage === 'CDF' ? c.caCDF : c.caUSD }));
      this.topClientsAnnee = topAnnee.map(c => ({ ...c, caAff: this.deviseAffichage === 'CDF' ? c.caCDF : c.caUSD }));

      // ---- Ventes mensuelles (pour graphiques) ----
      this.ventesMensuelles = await getVentesFactureesMensuelles(annee);

      // ---- Données graphiques avancées ----
      await this.chargerDonneesAvancees(annee);

      // ---- KPI commandes et stats Clients fusionnées ----
      const debutAnneeStr = `${annee}-01-01`;
      const finAnneeStr = `${annee}-12-31`;
      const facturesAnnee = await db.factures
        .where('date').between(debutAnneeStr, finAnneeStr, true, true)
        .toArray();
      const facturesValides = facturesAnnee.filter(f => !f.annulee);

      this.kpiNbCommandes = facturesValides.length;
      this.kpiPanierMoyen = this.kpiNbCommandes > 0 ? this.caAnnee / this.kpiNbCommandes : 0;

      // Délai moyen paiement
      let delais = [];
      for (const f of facturesValides) {
        if (f.statutPaiement === 'payée' && f.datePaiement && f.date) {
          const d = (new Date(f.datePaiement) - new Date(f.date)) / (1000*3600*24);
          if (d >= 0) delais.push(d);
        }
      }
      this.kpiDelaiMoyen = delais.length > 0 ? Math.round(delais.reduce((a,b) => a+b, 0) / delais.length) : 0;

      // Factures livrées non payées
      this.kpiFacturesLivreesNonPayees = facturesValides.filter(f => f.statutLivraison === 'livrée' && f.statutPaiement !== 'payée').length;

      // Répartition par type de client
      const clientsParId = {};
      this.clients.forEach(c => { clientsParId[c.id] = c.type || 'autre'; });
      const repType = {};
      for (const f of facturesValides) {
        if (!f.clientId) continue;
        const typeClient = clientsParId[f.clientId] || 'autre';
        const tauxJour = await getTauxPourDate(f.date);
        const caF = f.devise === this.deviseAffichage ? f.totalHT : (this.deviseAffichage === 'CDF' ? f.totalHT * tauxJour : f.totalHT / tauxJour);
        repType[typeClient] = (repType[typeClient] || 0) + caF;
      }
      this.repartitionTypeClient = repType;

      // Commandes par mois
      const cmdMois = Array(12).fill(0);
      for (const f of facturesValides) {
        const m = new Date(f.date).getMonth();
        cmdMois[m] += 1;
      }
      this.commandesMensuelles = cmdMois;

      // ---- Rendus ----
      await this.$nextTick();
      await this.renderStatsCharts(annee, mois, tauxParMois, convObj);
      this.renderAdvancedCharts(annee, mois);
    },

    // ✨ Construit les 3 séries du graphique Débiteurs :
    //   1) nouveaux impayés du mois (factures émises dans le mois, reste dû à fin M)
    //   2) paiements reçus dans le mois sur factures antérieures (émises avant le 1er du mois)
    //   3) encours cumulé à fin de chaque mois
    async calculerSeriesDebiteurs(annee) {
      const result = { nouveaux: [], payesAnciens: [], encours: [] };

      // Toutes les factures non annulées depuis N-1 (pour capter les créances antérieures)
      const debutGlobal = `${annee - 1}-01-01`;
      const finGlobal = `${annee}-12-31`;
      const factures = (await db.factures.where('date').between(debutGlobal, finGlobal, true, true).toArray())
        .filter(f => !f.annulee);

      // Paiements indexés par facture
      const tousPaiements = await db.mouvementsCaisse
        .where({ type: 'entree', status: 'validé' })
        .toArray();
      const paiementsParFacture = {};
      for (const p of tousPaiements) {
        if (!p.factureId) continue;
        (paiementsParFacture[p.factureId] = paiementsParFacture[p.factureId] || []).push(p);
      }

      // Convertit un montant de la devise de la facture vers la devise d'affichage
      const convertToAff = async (montant, deviseFacture, dateRef) => {
        if (deviseFacture === this.deviseAffichage) return montant;
        const taux = await getTauxPourDate(dateRef);
        return this.deviseAffichage === 'CDF' ? montant * taux : montant / taux;
      };

      // Encours initial au 1er janvier = factures antérieures non soldées à fin N-1
      const finAnneePrec = `${annee - 1}-12-31`;
      let encoursCourant = 0;
      for (const f of factures) {
        if (f.date > finAnneePrec) continue;
        const paiementsAvant = (paiementsParFacture[f.id] || []).filter(p => !p.date || p.date <= finAnneePrec);
        const totalPaye = paiementsAvant.reduce((s, p) => s + (p.montant_converti_facture || 0), 0);
        const reste = Math.max(0, (f.totalHT || 0) - totalPaye);
        if (reste > 0.01) encoursCourant += await convertToAff(reste, f.devise, finAnneePrec);
      }
      result.encoursInitial = encoursCourant;

      for (let m = 1; m <= 12; m++) {
        const debutMois = new Date(annee, m - 1, 1).toISOString().slice(0, 10);
        const finMois = new Date(annee, m, 0, 23, 59, 59).toISOString().slice(0, 10);

        // 1) Nouveaux impayés = factures émises dans le mois, reste dû à fin M > 0
        let nouveaux = 0;
        for (const f of factures) {
          if (f.date < debutMois || f.date > finMois) continue;
          const paiementsAvant = (paiementsParFacture[f.id] || []).filter(p => !p.date || p.date <= finMois);
          const totalPaye = paiementsAvant.reduce((s, p) => s + (p.montant_converti_facture || 0), 0);
          const reste = Math.max(0, (f.totalHT || 0) - totalPaye);
          if (reste > 0.01) nouveaux += await convertToAff(reste, f.devise, f.date);
        }
        result.nouveaux.push(nouveaux);

        // 2) Paiements reçus dans le mois sur factures émises AVANT le mois
        let payesAnciens = 0;
        for (const f of factures) {
          if (f.date >= debutMois) continue;
          const paiementsMois = (paiementsParFacture[f.id] || []).filter(p => p.date >= debutMois && p.date <= finMois);
          for (const p of paiementsMois) {
            payesAnciens += await convertToAff(p.montant_converti_facture || 0, f.devise, p.date);
          }
        }
        result.payesAnciens.push(payesAnciens);

        // 3) Encours à fin M = encours précédent + nouveaux - paiements
        encoursCourant = Math.max(0, encoursCourant + nouveaux - payesAnciens);
        result.encours.push(encoursCourant);
      }

      return result;
    },

    async renderStatsCharts(annee, mois, tauxParMois, conv) {
      const labels = this.ventesMensuelles.map((_, idx) => this.genLabelMoisCourt(annee, idx + 1));

      const objCA = await this.getObjectif(annee, 'Ventes');
      const objVol = await this.getObjectif(annee, 'VolumeVentes');
      const objPrix = await this.getObjectif(annee, 'PrixMoyenVente');

      const objCAConv = objCA.map((v, idx) => conv(v || 0, idx));
      const objPrixConv = objPrix.map((v, idx) => conv(v || 0, idx));

      // ---- CA vs Objectif ----
      const caMensuelConv = this.ventesMensuelles.map((v) => this.deviseAffichage === 'CDF' ? v.caCDF : v.caUSD);
      this.safeCreateChart('chartCAF', {
        type: 'line',
        data: {
          labels,
          datasets: [
            {
              label: 'CA',
              data: caMensuelConv,
              borderColor: '#28a745',
              backgroundColor: 'rgba(40,167,69,0.15)',
              fill: true,
              tension: 0.2
            },
            {
              label: 'Objectif',
              data: objCAConv,
              borderColor: '#6c757d',
              borderDash: [5, 5],
              backgroundColor: 'transparent',
              tension: 0.2,
              fill: false
            }
          ]
        },
        options: {
          responsive: true, maintainAspectRatio: false,
          plugins: {
            legend: { position: 'top' },
            tooltip: { callbacks: { label: (c) => `${c.dataset.label} : ${this.formatMontant(c.raw)} ${this.deviseAffichage}` } }
          },
          scales: { y: { beginAtZero: true, ticks: { callback: (v) => this.formatMontant(v) } } }
        }
      });

      // ---- Volume vs Objectif ----
      this.safeCreateChart('chartVolume', {
        type: 'line',
        data: {
          labels,
          datasets: [
            {
              label: 'Volume vendu',
              data: this.ventesMensuelles.map(v => v.volumeL),
              borderColor: '#ED1C24',
              backgroundColor: 'rgba(237,28,36,0.15)',
              fill: true,
              tension: 0.2
            },
            {
              label: 'Objectif',
              data: objVol,
              borderColor: '#6c757d',
              borderDash: [5, 5],
              backgroundColor: 'transparent',
              tension: 0.2,
              fill: false
            }
          ]
        },
        options: {
          responsive: true, maintainAspectRatio: false,
          plugins: {
            legend: { position: 'top' },
            tooltip: { callbacks: { label: (c) => `${c.dataset.label} : ${this.formatVolume(c.raw)} L` } }
          },
          scales: { y: { beginAtZero: true, ticks: { callback: (v) => this.formatVolume(v) } } }
        }
      });

      // ---- Débiteurs : 3 séries (nouveaux impayés, anciens payés, encours cumulé) ----
      const deb = await this.calculerSeriesDebiteurs(annee);
      this.safeCreateChart('chartNonSolde', {
        type: 'bar',
        data: {
          labels,
          datasets: [
            {
              label: 'Nouveaux impayés du mois',
              data: deb.nouveaux,
              backgroundColor: '#dc3545',
              yAxisID: 'y',
              order: 2
            },
            {
              label: 'Encaissements sur créances antérieures',
              data: deb.payesAnciens,
              backgroundColor: '#28a745',
              yAxisID: 'y',
              order: 2
            },
            {
              type: 'line',
              label: 'Encours cumulé à fin de mois',
              data: deb.encours,
              borderColor: '#a71d2a',
              backgroundColor: 'rgba(167,29,42,0.1)',
              borderWidth: 2,
              tension: 0.2,
              fill: false,
              yAxisID: 'y',
              order: 1
            }
          ]
        },
        options: {
          responsive: true, maintainAspectRatio: false,
          interaction: { mode: 'index', intersect: false },
          plugins: {
            legend: { position: 'top' },
            tooltip: {
              callbacks: {
                label: (c) => `${c.dataset.label} : ${this.formatMontant(c.raw)} ${this.deviseAffichage}`
              }
            }
          },
          scales: {
            y: {
              stacked: false,
              beginAtZero: true,
              ticks: { callback: (v) => this.formatMontant(v) }
            }
          }
        }
      });

      // ---- Prix moyen ----
      const prixMensuels = this.ventesMensuelles.map((v) => this.deviseAffichage === 'CDF' ? v.prixMoyenCDF : v.prixMoyenUSD);
      this.safeCreateChart('chartPrix', {
        type: 'line',
        data: {
          labels,
          datasets: [
            {
              label: 'Prix moyen réalisé',
              data: prixMensuels,
              borderColor: '#ffc107',
              backgroundColor: 'rgba(255,193,7,0.15)',
              fill: true,
              tension: 0.2
            },
            {
              label: 'Objectif',
              data: objPrixConv,
              borderColor: '#6c757d',
              borderDash: [5, 5],
              backgroundColor: 'transparent',
              tension: 0.2,
              fill: false
            }
          ]
        },
        options: {
          responsive: true, maintainAspectRatio: false,
          plugins: {
            legend: { position: 'top' },
            tooltip: { callbacks: { label: (c) => `${c.dataset.label} : ${this.formatPrix(c.raw, this.deviseAffichage)} ${this.deviseAffichage}/L` } }
          },
          scales: { y: { beginAtZero: true, ticks: { callback: (v) => this.formatPrix(v, this.deviseAffichage) } } }
        }
      });

      // ---- Top 10 clients ----
      const renderTopChart = (data, titre) => {
        const couleurs = [
          '#ED1C24', '#0d6efd', '#28a745', '#ffc107', '#9b59b6',
          '#17a2b8', '#fd7e14', '#e83e8c', '#6f42c1', '#20c997'
        ];
        this.safeCreateChart('chartTop', {
          type: 'bar',
          data: {
            labels: data.map(c => c.nom),
            datasets: [{
              label: titre,
              data: data.map(c => c.caAff),
              backgroundColor: couleurs.slice(0, data.length),
              barThickness: 18
            }]
          },
          options: {
            responsive: true, maintainAspectRatio: false, indexAxis: 'y',
            plugins: {
              legend: { display: false },
              tooltip: { callbacks: { label: (c) => `${this.formatMontant(c.raw)} ${this.deviseAffichage}` } }
            },
            scales: {
              x: { beginAtZero: true, ticks: { callback: (v) => this.formatMontant(v) } },
              y: { ticks: { autoSkip: false, font: { size: 11 } } }   // ← FIX ICI
            }
          }
        });
      };

      // ---- Répartition CA par type de client ----
      const typesLabels = Object.keys(this.repartitionTypeClient);
      const typesData = Object.values(this.repartitionTypeClient);
      const couleursTypes = ['#ED1C24', '#0d6efd', '#28a745', '#ffc107', '#9b59b6', '#17a2b8'];
      this.safeCreateChart('chartRepartitionType', {
        type: 'doughnut',
        data: {
          labels: typesLabels,
          datasets: [{
            data: typesData,
            backgroundColor: couleursTypes.slice(0, typesLabels.length),
            borderWidth: 2,
            borderColor: '#fff'
          }]
        },
        options: {
          responsive: true, maintainAspectRatio: false,
          plugins: {
            legend: { position: 'bottom' },
            tooltip: { callbacks: { label: (c) => `${c.label} : ${this.formatMontant(c.raw)} ${this.deviseAffichage}` } }
          }
        }
      });

      // ---- Commandes par mois ----
      this.safeCreateChart('chartCommandesMois', {
        type: 'bar',
        data: {
          labels,
          datasets: [{
            label: 'Nb commandes',
            data: this.commandesMensuelles,
            backgroundColor: '#0d6efd'
          }]
        },
        options: {
          responsive: true, maintainAspectRatio: false,
          plugins: { legend: { display: false } },
          scales: { y: { beginAtZero: true, ticks: { stepSize: 1 } } }
        }
      });
      renderTopChart(this.topClients, 'CA');
    },

    // ============================================================
    // RENDU DES GRAPHIQUES AVANCÉS
    // ============================================================
    renderAdvancedCharts(annee, mois) {
      const labels = this.ventesMensuelles.map((_, idx) => this.genLabelMoisCourt(annee, idx + 1));
      const couleurs = ['#ED1C24', '#0d6efd', '#28a745', '#ffc107', '#9b59b6', '#17a2b8', '#fd7e14', '#e83e8c', '#6f42c1', '#20c997'];

      // 1) Ventes par contenant (barres empilées)
      {
        const datasets = this.conditionnements.map((c, idx) => ({
          label: c.nom,
          data: this.volumeParContenant[c.id] || Array(12).fill(0),
          backgroundColor: couleurs[idx % couleurs.length]
        }));
        this.safeCreateChart('chartVentesParContenant', {
          type: 'bar',
          data: { labels, datasets },
          options: {
            responsive: true, maintainAspectRatio: false,
            plugins: {
              legend: { position: 'top' },
              tooltip: { callbacks: { label: (c) => `${c.dataset.label} : ${this.formatVolume(c.raw)} L` } }
            },
            scales: {
              x: { stacked: true },
              y: { stacked: true, beginAtZero: true, ticks: { callback: (v) => this.formatVolume(v) } }
            }
          }
        });
      }

      // 2) Clients actifs (ligne)
      {
        this.safeCreateChart('chartClientsActifs', {
          type: 'line',
          data: {
            labels,
            datasets: [{
              label: 'Clients actifs',
              data: this.clientsActifsMensuel,
              borderColor: '#0d6efd',
              backgroundColor: 'rgba(13,110,253,0.15)',
              fill: true,
              tension: 0.2
            }]
          },
          options: {
            responsive: true, maintainAspectRatio: false,
            plugins: { legend: { display: false } },
            scales: { y: { beginAtZero: true, ticks: { stepSize: 1 } } }
          }
        });
      }

      // 3) Prix moyen par contenant (lignes multiples)
      {
        const datasets = this.conditionnements.map((c, idx) => ({
          label: c.nom,
          data: this.prixMoyenParContenant[c.id] || Array(12).fill(0),
          borderColor: couleurs[idx % couleurs.length],
          backgroundColor: 'transparent',
          tension: 0.2,
          fill: false
        }));
        this.safeCreateChart('chartPrixParContenant', {
          type: 'line',
          data: { labels, datasets },
          options: {
            responsive: true, maintainAspectRatio: false,
            plugins: {
              legend: { position: 'top' },
              tooltip: { callbacks: { label: (c) => `${c.dataset.label} : ${this.formatPrix(c.raw, this.deviseAffichage)} ${this.deviseAffichage}/L` } }
            },
            scales: { y: { beginAtZero: true, ticks: { callback: (v) => this.formatPrix(v, this.deviseAffichage) } } }
          }
        });
      }

      // 4) Ventes par vendeur (lignes)
      {
        const datasets = this.vendeurs.map((v, idx) => ({
          label: v.nom,
          data: this.caParVendeur[v.id] || Array(12).fill(0),
          borderColor: couleurs[idx % couleurs.length],
          backgroundColor: 'transparent',
          tension: 0.2,
          fill: false
        }));
        this.safeCreateChart('chartVentesParVendeur', {
          type: 'line',
          data: { labels, datasets },
          options: {
            responsive: true, maintainAspectRatio: false,
            plugins: {
              legend: { position: 'top' },
              tooltip: { callbacks: { label: (c) => `${c.dataset.label} : ${this.formatMontant(c.raw)} ${this.deviseAffichage}` } }
            },
            scales: { y: { beginAtZero: true, ticks: { callback: (v) => this.formatMontant(v) } } }
          }
        });
      }

      // 5) Prix moyen / L par contenant - Top 10 clients
      {
        const data = this.top10Detail[this.vueKPI] || [];
        const clientLabels = data.map(c => c.nom);
        const datasets = this.conditionnements.map((c, idx) => ({
          label: c.nom,
          data: data.map(cl => cl.prixParCond[c.id] || 0),
          backgroundColor: couleurs[idx % couleurs.length]
        }));
        this.safeCreateChart('chartPrixTop10', {
          type: 'bar',
          data: { labels: clientLabels, datasets },
          options: {
            responsive: true, maintainAspectRatio: false,
            plugins: {
              legend: { position: 'top' },
              tooltip: { callbacks: { label: (c) => `${c.dataset.label} : ${this.formatPrix(c.raw, this.deviseAffichage)} ${this.deviseAffichage}/L` } }
            },
            scales: {
              x: { ticks: { autoSkip: false, maxRotation: 45, minRotation: 45 } },
              y: { beginAtZero: true, ticks: { callback: (v) => this.formatPrix(v, this.deviseAffichage) } }
            }
          }
        });
      }
    },

    // ============================================================
    // CHARGEMENT DES DONNÉES GRAPHIQUES AVANCÉES
    // ============================================================
    async chargerDonneesAvancees(annee) {
      const conditionnements = this.conditionnements;

      // Init structures
      const volumeParCond = {};
      const caParCond = {};
      conditionnements.forEach(c => {
        volumeParCond[c.id] = Array(12).fill(0);
        caParCond[c.id] = Array(12).fill(0);
      });
      const clientsParMois = Array.from({ length: 12 }, () => new Set());
      const caVendeur = {};
      this.vendeurs.forEach(v => { caVendeur[v.id] = Array(12).fill(0); });

      const debutStr = `${annee}-01-01`;
      const finStr = `${annee}-12-31`;
      const factures = await db.factures.where('date').between(debutStr, finStr, true, true).toArray();
      const facturesValides = factures.filter(f => !f.annulee);

      for (const f of facturesValides) {
        const moisIdx = new Date(f.date).getMonth();
        const tauxJour = await getTauxPourDate(f.date);

        // Clients actifs
        if (f.clientId) clientsParMois[moisIdx].add(f.clientId);

        // CA par vendeur
        if (f.vendeurId && caVendeur[f.vendeurId]) {
          const caF = f.devise === this.deviseAffichage
            ? f.totalHT
            : (this.deviseAffichage === 'CDF' ? f.totalHT * tauxJour : f.totalHT / tauxJour);
          caVendeur[f.vendeurId][moisIdx] += caF;
        }

        // Volume et CA par conditionnement (seulement pour huile)
        if (f.typeFacture !== 'autre') {
          const lignes = await db.facture_lignes.where('factureId').equals(f.id).toArray();
          for (const l of lignes) {
            if (!l.conditionnementId) continue;
            const cond = conditionnements.find(c => c.id === l.conditionnementId);
            if (!cond) continue;
            const vol = (l.quantite || 0) * (cond.capaciteL || 0);
            volumeParCond[cond.id][moisIdx] += vol;
            const prixL = (l.prixTotal || 0) / (vol > 0 ? vol : 1);
            const prixLAff = f.devise === this.deviseAffichage
              ? prixL
              : (this.deviseAffichage === 'CDF' ? prixL * tauxJour : prixL / tauxJour);
            caParCond[cond.id][moisIdx] += prixLAff * vol;
          }
        }
      }

      // Calcul prix moyen par contenant
      const prixParCond = {};
      conditionnements.forEach(c => {
        prixParCond[c.id] = volumeParCond[c.id].map((v, i) =>
          v > 0 ? caParCond[c.id][i] / v : 0
        );
      });

      this.volumeParContenant = volumeParCond;
      this.prixMoyenParContenant = prixParCond;
      this.clientsActifsMensuel = clientsParMois.map(s => s.size);
      this.caParVendeur = caVendeur;

      // Top 10 détaillé par contenant (mois/cumul/annee)
      await this.chargerTop10Detail(annee);
    },

    async chargerTop10Detail(annee) {
      const [anneeRef, moisRef] = this.moisReference.split('-').map(Number);
      const conditionnements = this.conditionnements;

      const detailParMode = { mois: [], cumul: [], annee: [] };

      for (const mode of ['mois', 'cumul', 'annee']) {
        let debutStr, finStr;
        if (mode === 'mois') {
          debutStr = new Date(anneeRef, moisRef - 1, 1).toISOString().slice(0, 10);
          finStr = new Date(anneeRef, moisRef, 0, 23, 59, 59).toISOString().slice(0, 10);
        } else if (mode === 'cumul') {
          debutStr = `${anneeRef}-01-01`;
          finStr = new Date(anneeRef, moisRef, 0, 23, 59, 59).toISOString().slice(0, 10);
        } else {
          debutStr = `${anneeRef}-01-01`;
          finStr = `${anneeRef}-12-31`;
        }

        const factures = await db.factures.where('date').between(debutStr, finStr, true, true).toArray();
        const facturesValides = factures.filter(f => !f.annulee && f.clientId);

        const parClient = {};
        for (const f of facturesValides) {
          if (!parClient[f.clientId]) {
            parClient[f.clientId] = { clientId: f.clientId, caTotal: 0, volParCond: {}, caParCond: {} };
          }
          const tauxJour = await getTauxPourDate(f.date);
          const caF = f.devise === this.deviseAffichage
            ? f.totalHT
            : (this.deviseAffichage === 'CDF' ? f.totalHT * tauxJour : f.totalHT / tauxJour);
          parClient[f.clientId].caTotal += caF;

          if (f.typeFacture !== 'autre') {
            const lignes = await db.facture_lignes.where('factureId').equals(f.id).toArray();
            for (const l of lignes) {
              if (!l.conditionnementId) continue;
              const cond = conditionnements.find(c => c.id === l.conditionnementId);
              if (!cond) continue;
              const vol = (l.quantite || 0) * (cond.capaciteL || 0);
              const prixL = (l.prixTotal || 0) / (vol > 0 ? vol : 1);
              const prixLAff = f.devise === this.deviseAffichage
                ? prixL
                : (this.deviseAffichage === 'CDF' ? prixL * tauxJour : prixL / tauxJour);
              parClient[f.clientId].volParCond[cond.id] = (parClient[f.clientId].volParCond[cond.id] || 0) + vol;
              parClient[f.clientId].caParCond[cond.id] = (parClient[f.clientId].caParCond[cond.id] || 0) + (prixLAff * vol);
            }
          }
        }

        const clientsMap = {};
        this.clients.forEach(c => { clientsMap[c.id] = c.nom; });

        const top10 = Object.values(parClient)
          .sort((a, b) => b.caTotal - a.caTotal)
          .slice(0, 10)
          .map(c => {
            const prixParCond = {};
            Object.keys(c.volParCond).forEach(condId => {
              prixParCond[condId] = c.volParCond[condId] > 0 ? c.caParCond[condId] / c.volParCond[condId] : 0;
            });
            return {
              clientId: c.clientId,
              nom: clientsMap[c.clientId] || 'Inconnu',
              caTotal: c.caTotal,
              prixParCond
            };
          });

        detailParMode[mode] = top10;
      }

      this.top10Detail = detailParMode;
    },

    // ============================================================
    // SUIVI VENDEUR
    // ============================================================
    async chargerSuivi() {
      if (!this.vendeurSuiviId) { this.suiviMois = []; return; }
      const liste = [];
      const today = new Date().toISOString().slice(0, 10);
      const tauxJour = await getTauxPourDate(today);

      for (const mois of this.suiviMoisList) {
        const { debut, fin, label, moisStr } = mois;
        const [annee, moisNum] = moisStr.split('-').map(Number);
        const debutStr = debut.toISOString().slice(0, 10);
        const finStr = fin.toISOString().slice(0, 10);

        // Devise du bonus pour ce vendeur sur cette année
        const objBonusLRec = await db.objectifs_mensuels.where('annee').equals(annee)
          .filter(o => o.domaine === 'BonusParLitre' && o.vendeur_id === this.vendeurSuiviId).first();
        const objPrixMinRec = await db.objectifs_mensuels.where('annee').equals(annee)
          .filter(o => o.domaine === 'BonusPrixMin' && o.vendeur_id === this.vendeurSuiviId).first();
        const bonusDevise = objBonusLRec?.devise || objPrixMinRec?.devise || 'CDF';

        // --- Facturation du mois (CA / Vol facturé) ---
        const facturesMois = await db.factures
          .where('date').between(debutStr, finStr, true, true)
          .and(f => f.vendeurId === this.vendeurSuiviId && !f.annulee)
          .toArray();

        let caFacture = 0;
        let volFacture = 0;
        for (const f of facturesMois) {
          // CA en deviseAffichage (taux du jour, comme partout)
          caFacture += f.devise === this.deviseAffichage
            ? f.totalHT
            : (this.deviseAffichage === 'CDF' ? f.totalHT * tauxJour : f.totalHT / tauxJour);
          if (f.typeFacture !== 'autre') {
            const lignes = await db.facture_lignes.where('factureId').equals(f.id).toArray();
            for (const l of lignes) {
              const cond = this.conditionnements.find(c => c.id === l.conditionnementId);
              if (cond) volFacture += (l.quantite || 0) * (cond.capaciteL || 0);
            }
          }
        }

        // --- Encaissements du mois + Option A strict ---
        const paiementsMois = await db.mouvementsCaisse
          .where('date').between(debutStr, finStr, true, true)
          .and(m => m.type === 'entree' && m.status === 'validé')
          .toArray();

        let caEncaisseAff = 0;         // Encaissement affiché (tous paiements)
        let caEncaisseBonus = 0;       // Encaissement en bonusDevise (Option A strict)
        let volEncaisse = 0;           // Volume entièrement payé
        let delaiSomme = 0;
        let nbPaye = 0;
        const facturesTraitees = new Set();

        for (const p of paiementsMois) {
          if (!p.factureId) continue;
          const facture = await db.factures.get(p.factureId);
          if (!facture || facture.vendeurId !== this.vendeurSuiviId) continue;

          // Encaissement affiché : tous paiements (taux du jour)
          const montantPayeEnFacture = await convertToFactureCurrency(p.montant, p.devise, facture.devise, p.date);
          caEncaisseAff += facture.devise === this.deviseAffichage
            ? montantPayeEnFacture
            : (this.deviseAffichage === 'CDF' ? montantPayeEnFacture * tauxJour : montantPayeEnFacture / tauxJour);

          // Option A strict : on ne compte le CA bonus et le volume qu'une fois par facture
          if (facturesTraitees.has(p.factureId)) continue;
          facturesTraitees.add(p.factureId);

          const tousPaiements = await db.mouvementsCaisse
            .where({ factureId: p.factureId, type: 'entree', status: 'validé' })
            .toArray();
          const totalPaye = await totalPayeFactureFromPaiements(tousPaiements, facture.devise);
          if (totalPaye < facture.totalHT - 0.01) continue;

          // Facture entièrement payée
          caEncaisseBonus += facture.devise === bonusDevise
            ? facture.totalHT
            : await convertToFactureCurrency(facture.totalHT, facture.devise, bonusDevise, facture.date);

          if (facture.typeFacture !== 'autre') {
            const lignes = await db.facture_lignes.where('factureId').equals(facture.id).toArray();
            for (const l of lignes) {
              const cond = this.conditionnements.find(c => c.id === l.conditionnementId);
              if (cond) volEncaisse += (l.quantite || 0) * (cond.capaciteL || 0);
            }
          }

          // Délai : dernier paiement - date facture
          if (tousPaiements.length > 0) {
            const dernier = tousPaiements.map(x => new Date(x.date)).sort((a, b) => b - a)[0];
            const delai = Math.round((dernier - new Date(facture.date)) / (1000 * 3600 * 24));
            if (delai >= 0) { delaiSomme += delai; nbPaye++; }
          }
        }

        const prixLFacture = volFacture > 0 ? caFacture / volFacture : 0;
        const delaiMoyen = nbPaye > 0 ? Math.round(delaiSomme / nbPaye) : null;

        // Bonus calculé en bonusDevise puis converti pour affichage
        let bonus = null;
        let bonusDeviseRow = bonusDevise;
        if (this.peutVoirBonus) {
          const objVolMin = (await this.getObjectif(annee, 'BonusVolumeMin', this.vendeurSuiviId))[moisNum - 1] || 0;
          const objPrixMin = objPrixMinRec?.donnees?.[moisNum - 1] || 0;
          const objBonusL = objBonusLRec?.donnees?.[moisNum - 1] || 0;

          const prixLBonus = volEncaisse > 0 ? caEncaisseBonus / volEncaisse : 0;
          let bonusNative = 0;
          if (volEncaisse >= objVolMin && prixLBonus >= objPrixMin) {
            bonusNative = (volEncaisse - objVolMin) * objBonusL;
          }
          // Conversion pour affichage dans deviseAffichage (taux du jour)
          bonus = bonusDevise === this.deviseAffichage
            ? bonusNative
            : (bonusDevise === 'CDF' ? bonusNative / tauxJour : bonusNative * tauxJour);
        }

        liste.push({
          moisStr, label,
          caFacture, volFacture,
          caEncaisse: caEncaisseAff,
          volEncaisse,
          prixL: prixLFacture,
          delai: delaiMoyen,
          bonus,
          bonusDevise: bonusDeviseRow
        });
      }
      this.suiviMois = liste;
    },
    
    async voirFacturesMois(suiviItem) {
      this.moisDetailMoisStr = suiviItem.moisStr;
      this.moisDetailLabel = suiviItem.label;

      const [annee, mois] = suiviItem.moisStr.split('-').map(Number);
      const debut = new Date(annee, mois - 1, 1);
      const fin = new Date(annee, mois, 0, 23, 59, 59);
      const debutStr = debut.toISOString().slice(0, 10);
      const finStr = fin.toISOString().slice(0, 10);

      const factures = await db.factures
        .where('date').between(debutStr, finStr, true, true)
        .and(f => f.vendeurId === this.vendeurSuiviId && !f.annulee)
        .toArray();

      const detail = [];
      for (const f of factures) {
        // Récupération du client
        const client = await db.clients.get(f.clientId);

        // Total payé (montant_converti_facture) sur cette facture
        const paiements = await db.mouvementsCaisse
          .where({ factureId: f.id, type: 'entree', status: 'validé' })
          .toArray();
        const totalPaye = await totalPayeFactureFromPaiements(paiements, f.devise);
        const reste = Math.max(0, (f.totalHT || 0) - totalPaye);

        // Volume de la facture (si huile)
        let volumeL = 0;
        if (f.typeFacture !== 'autre') {
          const lignes = await db.facture_lignes.where('factureId').equals(f.id).toArray();
          for (const l of lignes) {
            const cond = this.conditionnements.find(c => c.id === l.conditionnementId);
            if (cond) volumeL += (l.quantite || 0) * (cond.capaciteL || 0);
          }
        }

        // Statut lisible
        let statutLibelle = 'En attente';
        let statutClass = 'bg-warning text-dark';
        if (reste <= 0.01) {
          statutLibelle = 'Payée';
          statutClass = 'bg-success';
        } else if (totalPaye > 0) {
          statutLibelle = 'Partiel';
          statutClass = 'bg-info text-dark';
        }

        // Conversion vers la devise de suivi
        const today = new Date().toISOString().slice(0, 10);
        const totalAffiche = await this.convertirVersAffichage(f.totalHT, f.devise, this.suiviDevise, today);
        const payeAffiche = await this.convertirVersAffichage(totalPaye, f.devise, this.suiviDevise, today);
        const resteAffiche = await this.convertirVersAffichage(reste, f.devise, this.suiviDevise, today);

        detail.push({
          id: f.id,
          numero: f.numero,
          date: f.date,
          clientNom: client?.nom || 'Client inconnu',
          typeFacture: f.typeFacture || 'huile',
          devise: f.devise,
          totalHT: f.totalHT || 0,
          totalAffiche,
          payeAffiche,
          resteAffiche,
          volumeL,
          statutLibelle,
          statutClass,
          nbPaiements: paiements.length
        });
      }

      // Tri par date de facture
      detail.sort((a, b) => new Date(a.date) - new Date(b.date));

      this.facturesMoisDetail = detail;
      this.showFacturesModal = true;
    },

    async factureEstPayee(factureId) {
      const facture = await db.factures.get(factureId);
      if (!facture) return false;
      const totalPaye = await totalPayeFacture(factureId, facture.devise);
      return totalPaye >= facture.totalHT - 1;
    },

    // ============================================================
    // TRI / EXPORT / NAVIGATION FACTURES
    // ============================================================
    triFactures(col) {
      if (this.triFacturesCol === col) {
        this.triFacturesOrdre = this.triFacturesOrdre === 'asc' ? 'desc' : 'asc';
      } else {
        this.triFacturesCol = col;
        this.triFacturesOrdre = 'asc';
      }
    },

    async voirFacture(factureId) {
      // Charge les données de la facture pour la modale de détail
      this.factureDetail = await db.factures.get(factureId);
      if (!this.factureDetail) return;

      this.factureLignes = await db.facture_lignes.where('factureId').equals(factureId).toArray();

      const paiements = await db.mouvementsCaisse
        .where({ factureId, type: 'entree', status: 'validé' })
        .toArray();
      // Strategy A : recalcul du montant converti de chaque paiement
      const paiementsEnrichis = [];
      for (const p of paiements) {
        const converted = await convertToFactureCurrency(p.montant, p.devise, this.factureDetail.devise, p.date);
        paiementsEnrichis.push({ ...p, montantConverti: converted });
      }
      this.paiementsFacture = paiementsEnrichis.sort((a, b) => new Date(a.date) - new Date(b.date));
      this.totalPaye = this.paiementsFacture.reduce((sum, p) => sum + (p.montantConverti || 0), 0);
    },
    fermerFactureDetail() {
      this.factureDetail = null;
      this.factureLignes = [];
      this.paiementsFacture = [];
      this.totalPaye = 0;
    },

    exporterFacturesCSV() {
      if (this.facturesMoisDetail.length === 0) {
        alert('Aucune facture à exporter.');
        return;
      }

      const headers = ['N° Facture', 'Date', 'Client', 'Type', 'Total', 'Encaissé', 'Reste', 'Volume (L)', 'Statut'];
      const rows = this.facturesMoisTriees.map(f => [
        f.numero,
        this.formatDate(f.date),
        f.clientNom,
        f.typeFacture === 'autre' ? 'Autre' : 'Huile',
        f.totalAffiche,
        f.payeAffiche,
        f.resteAffiche,
        f.volumeL,
        f.statutLibelle
      ]);

      const csvContent = [headers, ...rows]
        .map(row => row.map(cell => {
          const s = String(cell == null ? '' : cell);
          if (s.includes(';') || s.includes('"') || s.includes('\n')) {
            return '"' + s.replace(/"/g, '""') + '"';
          }
          return s;
        }).join(';'))
        .join('\n');

      const blob = new Blob(['\ufeff' + csvContent], { type: 'text/csv;charset=utf-8;' });
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.download = `Factures_Vendeur_${this.moisDetailMoisStr}.csv`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(link.href);
    },

    // ============================================================
    // HELPERS POUR LA MODALE FACTURE DÉTAIL
    // ============================================================
    getClientNom(id) {
      const c = this.clients.find(c => c.id === id);
      return c ? c.nom : '-';
    },
    getVendeurNom(id) {
      const v = this.vendeurs.find(v => v.id === id);
      return v ? v.nom : '-';
    },
    getConditionnementNom(id) {
      const cond = this.conditionnements.find(c => c.id === id);
      return cond ? cond.nom : '-';
    },
    getSemaineCaisse(semaineId) {
      if (!semaineId) return '-';
      const semaine = this.semainesCaisse.find(s => s.id === semaineId);
      if (!semaine) return '-';
      return `${this.formatDate(semaine.dateDebut)} → ${this.formatDate(semaine.dateFin)}`;
    },
    getEcheanceLabel(facture) {
      if (facture.echeance === 'livraison') return 'Paiement à la livraison';
      if (facture.echeance === '30j') return '30 jours';
      if (facture.echeance === '60j') return '60 jours';
      if (facture.echeance === '90j') return '90 jours';
      return '-';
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
          }
          return 'Paiement partiel - en attente de livraison';
        }
        if (!dateEcheance) return 'Paiement partiel';
        if (dateEcheance < aujourdhui) {
          const jours = Math.floor((aujourdhui - dateEcheance) / (1000 * 3600 * 24));
          return `Paiement partiel - retard de ${jours} jour${jours > 1 ? 's' : ''}`;
        }
        const jours = Math.floor((dateEcheance - aujourdhui) / (1000 * 3600 * 24));
        return `Paiement partiel - reste ${jours} jour${jours > 1 ? 's' : ''}`;
      }
      if (echeance === 'livraison') {
        if (livraison === 'livrée') {
          const jours = Math.floor((aujourdhui - new Date(facture.dateLivraison)) / (1000 * 3600 * 24));
          return `Retard de paiement de ${jours} jour${jours > 1 ? 's' : ''}`;
        }
        return 'Paiement à la livraison';
      }
      if (!dateEcheance) return 'En attente de paiement';
      if (dateEcheance < aujourdhui) {
        const jours = Math.floor((aujourdhui - dateEcheance) / (1000 * 3600 * 24));
        return `Retard de paiement de ${jours} jour${jours > 1 ? 's' : ''}`;
      }
      const jours = Math.floor((dateEcheance - aujourdhui) / (1000 * 3600 * 24));
      return `À payer d'ici ${this.formatDate(facture.dateEcheance)} (${jours} j)`;
    },
    getPaiementClass(facture) {
      const label = this.getPaiementLabel(facture);
      if (label === 'Payée') return 'text-success';
      if (label.includes('Retard')) return 'text-danger';
      if (label.includes('Paiement partiel')) return 'text-warning';
      return 'text-info';
    },
    getLivraisonLabel(facture) {
      if (facture.statutLivraison === 'livrée') return 'Livrée';
      return 'À livrer';
    },
    getLivraisonClass(facture) {
      if (facture.statutLivraison === 'livrée') return 'text-success';
      return 'text-primary';
    },

    // ============================================================
    // SUIVI CLIENT
    // ============================================================
    triClients(col) {
      if (this.triClientsCol === col) {
        this.triClientsOrdre = this.triClientsOrdre === 'asc' ? 'desc' : 'asc';
      } else {
        this.triClientsCol = col;
        this.triClientsOrdre = 'desc';
      }
    },

    async chargerClientsStats() {
      const [annee] = this.moisReference.split('-').map(Number);
      const debutStr = `${annee}-01-01`;
      const finStr = `${annee}-12-31`;
      const today = new Date().toISOString().slice(0, 10);
      // ✅ Taux du JOUR (pas de la facture) pour la conversion vers deviseAffichage
      const tauxJour = await getTauxPourDate(today);

      const factures = await db.factures
        .where('date').between(debutStr, finStr, true, true)
        .toArray();
      const facturesValides = factures.filter(f => !f.annulee && f.clientId);

      const clientsMap = {};
      this.clients.forEach(c => { clientsMap[c.id] = c.nom; });

      const stats = {};

      for (const f of facturesValides) {
        if (!stats[f.clientId]) {
          stats[f.clientId] = {
            clientId: f.clientId,
            nom: clientsMap[f.clientId] || 'Inconnu',
            nbFactures: 0,
            caFacture: 0,
            caEncaisse: 0,
            encours: 0,
            volumeL: 0,
            delaiMoyen: null,
            derniereActivite: null,
            _delaiCumul: 0,
            _nbFacturesPayees: 0
          };
        }
        const s = stats[f.clientId];
        s.nbFactures += 1;

        // ✅ CA facturé : totalHT × taux du jour
        const caF = f.devise === this.deviseAffichage
          ? f.totalHT
          : (this.deviseAffichage === 'CDF' ? f.totalHT * tauxJour : f.totalHT / tauxJour);
        s.caFacture += caF;

        // ✅ Strategy A : totalPaye recalculé depuis les paiements bruts, EN DEVISE FACTURE
        const paiements = await db.mouvementsCaisse
          .where({ factureId: f.id, type: 'entree', status: 'validé' })
          .toArray();
        const totalPaye = await totalPayeFactureFromPaiements(paiements, f.devise);
        const reste = Math.max(0, (f.totalHT || 0) - totalPaye);

        // ✅ Conversion vers deviseAffichage au taux du jour
        const payeAff = f.devise === this.deviseAffichage
          ? totalPaye
          : (this.deviseAffichage === 'CDF' ? totalPaye * tauxJour : totalPaye / tauxJour);
        const resteAff = f.devise === this.deviseAffichage
          ? reste
          : (this.deviseAffichage === 'CDF' ? reste * tauxJour : reste / tauxJour);
        s.caEncaisse += payeAff;
        s.encours += resteAff;

        // Volume (indépendant de la devise)
        if (f.typeFacture !== 'autre') {
          const lignes = await db.facture_lignes.where('factureId').equals(f.id).toArray();
          for (const l of lignes) {
            const cond = this.conditionnements.find(c => c.id === l.conditionnementId);
            if (cond) s.volumeL += (l.quantite || 0) * (cond.capaciteL || 0);
          }
        }

        // Délai de paiement (basé sur reste = 0 en devise facture)
        if (reste <= 0.01 && paiements.length > 0) {
          const datePaiement = paiements
            .map(p => new Date(p.date))
            .sort((a, b) => a - b);
          const dernierPaiement = datePaiement[datePaiement.length - 1];
          const delai = Math.round((dernierPaiement - new Date(f.date)) / (1000 * 3600 * 24));
          if (delai >= 0) {
            s._delaiCumul += delai;
            s._nbFacturesPayees += 1;
          }
        }

        // Dernière activité (date, pas de devise)
        const dateFacture = new Date(f.date);
        if (!s.derniereActivite || dateFacture > new Date(s.derniereActivite)) {
          s.derniereActivite = f.date;
        }
      }

      // Finalisation
      const liste = Object.values(stats).map(s => ({
        clientId: s.clientId,
        nom: s.nom,
        nbFactures: s.nbFactures,
        caFacture: s.caFacture,
        caEncaisse: s.caEncaisse,
        encours: s.encours,
        volumeL: s.volumeL,
        prixMoyenL: s.volumeL > 0 ? s.caFacture / s.volumeL : 0,
        delaiMoyen: s._nbFacturesPayees > 0 ? Math.round(s._delaiCumul / s._nbFacturesPayees) : null,
        derniereActivite: s.derniereActivite
      }));

      this.clientsStats = liste;
    },

    async voirClientDetail(clientId) {
      const [annee] = this.moisReference.split('-').map(Number);
      const client = this.clients.find(c => c.id === clientId);
      if (!client) return;

      const debutStr = `${annee}-01-01`;
      const finStr = `${annee}-12-31`;

      const factures = await db.factures
        .where('date').between(debutStr, finStr, true, true)
        .and(f => f.clientId === clientId && !f.annulee)
        .toArray();
      factures.sort((a, b) => new Date(b.date) - new Date(a.date));

      // Enrichissement
      const today = new Date().toISOString().slice(0, 10);
      const tauxJourGlobal = await getTauxPourDate(today);
      const facturesEnrichies = [];
      for (const f of factures) {
        const paiements = await db.mouvementsCaisse
          .where({ factureId: f.id, type: 'entree', status: 'validé' })
          .toArray();
        const totalPaye = await totalPayeFactureFromPaiements(paiements, f.devise);
        const reste = Math.max(0, (f.totalHT || 0) - totalPaye);

        let volumeL = 0;
        if (f.typeFacture !== 'autre') {
          const lignes = await db.facture_lignes.where('factureId').equals(f.id).toArray();
          for (const l of lignes) {
            const cond = this.conditionnements.find(c => c.id === l.conditionnementId);
            if (cond) volumeL += (l.quantite || 0) * (cond.capaciteL || 0);
          }
        }

        let statut = 'En attente';
        let statutClass = 'bg-warning text-dark';
        if (reste <= 0.01) { statut = 'Payée'; statutClass = 'bg-success'; }
        else if (totalPaye > 0) { statut = 'Partiel'; statutClass = 'bg-info text-dark'; }

        // Q4 : taux du JOUR pour la conversion d'affichage (cohérent avec Clients.vue)
        const tauxJour = tauxJourGlobal;
        const totalAff = f.devise === this.deviseAffichage ? f.totalHT : (this.deviseAffichage === 'CDF' ? f.totalHT * tauxJour : f.totalHT / tauxJour);
        const payeAff = f.devise === this.deviseAffichage ? totalPaye : (this.deviseAffichage === 'CDF' ? totalPaye * tauxJour : totalPaye / tauxJour);
        const resteAff = f.devise === this.deviseAffichage ? reste : (this.deviseAffichage === 'CDF' ? reste * tauxJour : reste / tauxJour);

        facturesEnrichies.push({
          ...f,
          totalAff, payeAff, resteAff, volumeL, statut, statutClass,
          nbPaiements: paiements.length
        });
      }

      // CA par mois — même taux que les cartes KPI (taux du jour) pour cohérence
      const tauxJour = await getTauxPourDate(new Date().toISOString().slice(0, 10));
const caMensuel = Array(12).fill(0);
      for (const f of factures) {
        const moisIdx = new Date(f.date).getMonth();
        const caF = f.devise === this.deviseAffichage
          ? f.totalHT
          : (this.deviseAffichage === 'CDF' ? f.totalHT * tauxJour : f.totalHT / tauxJour);
        caMensuel[moisIdx] += caF;
      }

      // Paiements
      const tousPaiements = await db.mouvementsCaisse
        .where('factureId').anyOf(factures.map(f => f.id))
        .and(m => m.type === 'entree' && m.status === 'validé')
        .toArray();

      this.clientDetail = {
        id: clientId,
        nom: client.nom,
        nbFactures: factures.length,
        caTotal: facturesEnrichies.reduce((s, f) => s + f.totalAff, 0),
        encaisse: facturesEnrichies.reduce((s, f) => s + f.payeAff, 0),
        encours: facturesEnrichies.reduce((s, f) => s + f.resteAff, 0),
        volumeL: facturesEnrichies.reduce((s, f) => s + f.volumeL, 0),
        prixMoyenL: 0,
        delaiMoyen: null
      };
      if (this.clientDetail.volumeL > 0) {
        this.clientDetail.prixMoyenL = this.clientDetail.caTotal / this.clientDetail.volumeL;
      }
      // Délai moyen
      const delais = [];
      for (const f of facturesEnrichies) {
        if (f.resteAff <= 0.01 && f.nbPaiements > 0) {
          const paiementsFact = await db.mouvementsCaisse
            .where({ factureId: f.id, type: 'entree', status: 'validé' })
            .toArray();
          if (paiementsFact.length > 0) {
            const dernier = paiementsFact.map(p => new Date(p.date)).sort((a, b) => a - b).pop();
            const d = Math.round((dernier - new Date(f.date)) / (1000 * 3600 * 24));
            if (d >= 0) delais.push(d);
          }
        }
      }
      if (delais.length > 0) {
        this.clientDetail.delaiMoyen = Math.round(delais.reduce((a, b) => a + b, 0) / delais.length);
      }

      this.clientDetailFactures = facturesEnrichies;
      this.clientDetailPaiements = tousPaiements;
      this.clientDetailCaMensuel = caMensuel;
      this.showClientDetailModal = true;

      // Rendu graphique
      this.$nextTick(() => this.renderChartClientDetail(annee));
    },

    fermerClientDetail() {
      this.showClientDetailModal = false;
      this.clientDetail = null;
      this.clientDetailFactures = [];
      this.clientDetailPaiements = [];
      this.clientDetailCaMensuel = Array(12).fill(0);
    },

    renderChartClientDetail(annee) {
      const canvas = document.getElementById('chartClientDetail');
      if (!canvas || !canvas.isConnected || canvas.offsetWidth === 0) return;
      const labels = Array.from({ length: 12 }, (_, i) => this.genLabelMoisCourt(annee, i + 1));
      this.safeCreateChart('chartClientDetail', {
        type: 'bar',
        data: {
          labels,
          datasets: [{
            label: 'CA mensuel',
            data: this.clientDetailCaMensuel,
            backgroundColor: '#ED1C24'
          }]
        },
        options: {
          responsive: true, maintainAspectRatio: false,
          plugins: {
            legend: { display: false },
            tooltip: { callbacks: { label: (c) => `${this.formatMontant(c.raw)} ${this.deviseAffichage}` } }
          },
          scales: { y: { beginAtZero: true, ticks: { callback: (v) => this.formatMontant(v) } } }
        }
      });
    },

    // ============================================================
    // BONUS (consultation)
    // ============================================================
    async chargerBonus() {
      this.bonusVendeurs = [];
      const [annee, mois] = this.bonusMoisStr.split('-').map(Number);
      const debut = new Date(annee, mois - 1, 1);
      const fin = new Date(annee, mois, 0, 23, 59, 59);
      const debutStr = debut.toISOString().slice(0, 10);
      const finStr = fin.toISOString().slice(0, 10);

      const tauxJour = await getTauxPourDate(new Date().toISOString().slice(0, 10));

      // Paiements du mois chargés UNE fois (indépendants du vendeur)
      const paiementsMois = await db.mouvementsCaisse
        .where('date').between(debutStr, finStr, true, true)
        .and(m => m.type === 'entree' && m.status === 'validé')
        .toArray();

      for (const vendeur of this.vendeurs) {
        // ✅ Lire la devise des objectifs Bonus* de ce vendeur
        const objVolMinRec = await db.objectifs_mensuels.where('annee').equals(annee)
          .filter(o => o.domaine === 'BonusVolumeMin' && o.vendeur_id === vendeur.id).first();
        const objPrixMinRec = await db.objectifs_mensuels.where('annee').equals(annee)
          .filter(o => o.domaine === 'BonusPrixMin' && o.vendeur_id === vendeur.id).first();
        const objBonusLRec = await db.objectifs_mensuels.where('annee').equals(annee)
          .filter(o => o.domaine === 'BonusParLitre' && o.vendeur_id === vendeur.id).first();

        const objVolMin = objVolMinRec?.donnees?.[mois - 1] || 0;
        const objPrixMin = objPrixMinRec?.donnees?.[mois - 1] || 0;
        const objBonusL = objBonusLRec?.donnees?.[mois - 1] || 0;
        // ✅ Devise du bonus = devise de l'objectif (fallback CDF)
        const bonusDevise = objBonusLRec?.devise || objPrixMinRec?.devise || 'CDF';

        // ✅ Option A strict : on ne compte que les factures ENTIÈREMENT payées
        //    attribuées au mois où leur dernier paiement est arrivé.
        let caEncaisseBonus = 0;   // en bonusDevise
        let volEncaisse = 0;
        const facturesTraitees = new Set();

        for (const p of paiementsMois) {
          if (!p.factureId) continue;
          const facture = await db.factures.get(p.factureId);
          if (!facture || facture.vendeurId !== vendeur.id) continue;
          if (facturesTraitees.has(p.factureId)) continue;
          facturesTraitees.add(p.factureId);

          const tousPaiements = await db.mouvementsCaisse
            .where({ factureId: p.factureId, type: 'entree', status: 'validé' })
            .toArray();
          const totalPaye = await totalPayeFactureFromPaiements(tousPaiements, facture.devise);
          if (totalPaye < facture.totalHT - 0.01) continue;   // ← Option A strict

          // Facture entièrement payée → on compte son totalHT converti au taux de la FACTURE
          caEncaisseBonus += facture.devise === bonusDevise
            ? facture.totalHT
            : await convertToFactureCurrency(facture.totalHT, facture.devise, bonusDevise, facture.date);

          if (facture.typeFacture !== 'autre') {
            const lignes = await db.facture_lignes.where('factureId').equals(facture.id).toArray();
            for (const l of lignes) {
              const cond = this.conditionnements.find(c => c.id === l.conditionnementId);
              if (cond) volEncaisse += (l.quantite || 0) * (cond.capaciteL || 0);
            }
          }
        }

        const prixLBonus = volEncaisse > 0 ? caEncaisseBonus / volEncaisse : 0;   // bonusDevise/L

        let bonus = 0;
        if (volEncaisse >= objVolMin && prixLBonus >= objPrixMin) {
          bonus = (volEncaisse - objVolMin) * objBonusL;   // bonusDevise
        }

        // ✅ Conversion pour affichage dans deviseAffichage (taux du jour)
        const conv = (x) => {
          if (bonusDevise === this.deviseAffichage) return x;
          if (bonusDevise === 'CDF' && this.deviseAffichage === 'USD') return x / tauxJour;
          if (bonusDevise === 'USD' && this.deviseAffichage === 'CDF') return x * tauxJour;
          return x;
        };

        let primeExistante = null;
        if (vendeur.travailleur_id) {
          primeExistante = await db.primes
            .where({ travailleur_id: vendeur.travailleur_id, annee, mois })
            .first();
        }

        this.bonusVendeurs.push({
          id: vendeur.id,
          nom: vendeur.nom,
          travailleur_id: vendeur.travailleur_id || null,
          caEncaisse: conv(caEncaisseBonus),
          volEncaisse,
          prixL: conv(prixLBonus),
          bonus: conv(bonus),
          bonusDevise,
          primeExistante: !!primeExistante,
          primePayee: primeExistante ? primeExistante.payee : false
        });
      }
    },

    // ============================================================
    // CONVERSIONS
    // ============================================================
    async convertirVersAffichage(montant, deviseOrigine, deviseCible, dateRef) {
      if (deviseOrigine === deviseCible) return montant;
      const taux = await getTauxPourDate(dateRef);
      if (deviseCible === 'CDF') return deviseOrigine === 'USD' ? montant * taux : montant;
      return deviseOrigine === 'CDF' ? montant / taux : montant;
    },

    // ============================================================
    // EXPORTS
    // ============================================================
    async exportSuiviPDF() {
      const vendeurNom = this.vendeurs.find(v => v.id === this.vendeurSuiviId)?.nom || 'Moi';
      const rows = this.suiviMois.map(m => `
        <tr>
          <td>${m.label}</td>
          <td style="text-align:right">${this.formatMontant(m.caFacture, this.suiviDevise)}</td>
          <td style="text-align:right">${this.formatVolume(m.volFacture)}</td>
          <td style="text-align:right">${this.formatMontant(m.caEncaisse, this.suiviDevise)}</td>
          <td style="text-align:right">${this.formatVolume(m.volEncaisse)}</td>
          <td style="text-align:right">${this.formatPrix(m.prixL, this.suiviDevise)}</td>
          <td style="text-align:right">${m.delai !== null ? m.delai + ' j' : '-'}</td>
          ${this.peutVoirBonus ? `<td style="text-align:right">${m.bonus !== null ? this.formatMontant(m.bonus, this.suiviDevise) : '-'}</td>` : ''}
        </tr>
      `).join('');
      const html = `
        <html><head><title>Suivi ventes ${vendeurNom}</title>
        <style>body{font-family:Arial;font-size:12px;} table{border-collapse:collapse;width:100%;} th,td{border:1px solid black;padding:4px;text-align:center;}</style>
        </head><body>
        <h2>Suivi des ventes - ${vendeurNom}</h2>
        <table><thead><tr><th>Mois</th><th>CA</th><th>Vol.</th><th>Encaissement</th><th>Vol. encaissé</th><th>Prix/L</th><th>Délai</th>${this.peutVoirBonus ? '<th>Bonus</th>' : ''}</tr></thead><tbody>${rows}</tbody></table>
        </body></html>`;
      const win = window.open('', '_blank');
      win.document.write(html);
      win.document.close();
      win.print();
    },

    async exporterGraphique(canvasId, titre, nomFichier) {
      const chartInstance = this.charts[canvasId];
      if (!chartInstance) {
        alert('Graphique introuvable.');
        return;
      }
      const scale = 4;
      const w = chartInstance.width;
      const h = chartInstance.height;
      const tempCanvas = document.createElement('canvas');
      tempCanvas.width = w;
      tempCanvas.height = h;
      tempCanvas.style.cssText = 'position:absolute; left:-9999px;';
      document.body.appendChild(tempCanvas);
      try {
        const newData = JSON.parse(JSON.stringify(chartInstance.data));
        // ⚠️ Ne pas spread chartInstance.options : contient des proxies internes qui plantent Chart.js
        const cleanScales = {};
        const origScales = chartInstance.options.scales || {};
        for (const scaleId of Object.keys(origScales)) {
          const s = origScales[scaleId];
          cleanScales[scaleId] = {
            type: s.type || 'linear',
            position: s.position || 'left',
            beginAtZero: s.beginAtZero !== false,
            stacked: s.stacked || false,
            display: s.display !== false,
            title: s.title && s.title.text ? { display: true, text: s.title.text } : { display: false }
          };
        }
        const hiChart = new Chart(tempCanvas, {
          type: chartInstance.config.type,
          data: newData,
          options: {
            responsive: false,
            maintainAspectRatio: false,
            devicePixelRatio: scale,
            animation: false,
            plugins: {
              legend: {
                display: chartInstance.options.plugins?.legend?.display !== false,
                position: chartInstance.options.plugins?.legend?.position || 'top'
              },
              tooltip: { enabled: false }
            },
            scales: cleanScales
          }
        });
        await new Promise(r => setTimeout(r, 400));
        const margin = 30;
        const titleFontSize = 26 * scale;
        const titleHeight = titleFontSize * 1.8;
        const finalCanvas = document.createElement('canvas');
        finalCanvas.width = tempCanvas.width + margin * 2;
        finalCanvas.height = tempCanvas.height + titleHeight + margin;
        const ctx = finalCanvas.getContext('2d');
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, finalCanvas.width, finalCanvas.height);
        ctx.fillStyle = '#333';
        ctx.font = `bold ${titleFontSize}px 'Poppins', Arial, sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'top';
        ctx.fillText(titre, finalCanvas.width / 2, margin);
        ctx.drawImage(tempCanvas, margin, titleHeight);
        const link = document.createElement('a');
        link.download = `${nomFichier}_${this.moisReference}.png`;
        link.href = finalCanvas.toDataURL('image/png', 1.0);
        link.click();
        hiChart.destroy();
      } catch (e) {
        console.error(e);
        alert('Erreur export graphique');
      } finally {
        document.body.removeChild(tempCanvas);
      }
    }
  }
};
</script>

<style scoped>
.kpi-card {
  background: #fff;
  border-radius: 12px;
  padding: 1rem;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.06);
  display: flex;
  flex-direction: column;
  transition: transform 0.2s, box-shadow 0.2s;
}
.kpi-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.1);
}
.kpi-card.kpi-danger {
  border-left: 4px solid #dc3545;
}
.kpi-header {
  display: flex;
  align-items: center;
  gap: 0.4rem;
  color: #6c757d;
  font-weight: 600;
  font-size: 0.8rem;
  margin-bottom: 0.5rem;
}
.kpi-icon {
  font-size: 1.1rem;
}
.kpi-header .badge {
  font-size: 0.65rem;
  padding: 0.2rem 0.5rem;
}
.kpi-main {
  display: flex;
  align-items: baseline;
  gap: 0.25rem;
  margin-bottom: 0.25rem;
}
.kpi-value {
  font-size: 1.5rem;
  font-weight: 700;
  color: #212529;
  line-height: 1;
}
.kpi-unit {
  font-size: 0.75rem;
  color: #6c757d;
  font-weight: 500;
}
.kpi-target {
  font-size: 0.72rem;
  color: #6c757d;
  margin-bottom: 0.5rem;
}
.kpi-line {
  display: grid;
  grid-template-columns: 1fr 55px;
  align-items: center;
  gap: 0.3rem;
  font-size: 0.72rem;
  margin-top: auto;
  padding-top: 0.5rem;
  border-top: 1px solid #f1f3f5;
}
.kpi-bar-wrapper {
  height: 6px;
  background: #e9ecef;
  border-radius: 3px;
  overflow: hidden;
}
.kpi-bar-fill {
  height: 100%;
  border-radius: 3px;
  transition: width 0.4s ease;
}
.kpi-line-pct {
  text-align: right;
  font-weight: 600;
  color: #495057;
}
.chart-wrapper {
  position: relative;
  height: 250px;
  width: 100%;
}
.chart-wrapper canvas {
  max-height: 100% !important;
  max-width: 100% !important;
}
.card-header .btn-light {
  background-color: #ffffff;
  color: #212529;
  border: 1px solid rgba(255, 255, 255, 0.6);
  font-weight: 500;
  padding: 0.2rem 0.5rem;
}
.card-header .btn-light:hover {
  background-color: #f1f3f5;
  color: #000;
}
</style>