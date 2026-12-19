<template>
  <div class="container-fluid">
    <!-- ========== HEADER ========== -->
    <div class="d-flex justify-content-between align-items-center mb-4 sticky-header flex-wrap gap-2">
      <div class="d-flex align-items-center gap-2 flex-wrap">
        <h2 class="mb-0" style="color: #ED1C24;">Tableau de bord <HelpLink topic="dashboard" /></h2>
        <div class="btn-group btn-group-sm ms-3" role="group">
          <button type="button" class="btn"
            :class="vueKPI === 'mois' ? 'btn-primary' : 'btn-outline-primary'"
            @click="vueKPI = 'mois'">Mois</button>
          <button type="button" class="btn"
            :class="vueKPI === 'cumul' ? 'btn-primary' : 'btn-outline-primary'"
            @click="vueKPI = 'cumul'">Cumul</button>
          <button type="button" class="btn"
            :class="vueKPI === 'annee' ? 'btn-primary' : 'btn-outline-primary'"
            @click="vueKPI = 'annee'">Année</button>
        </div>
        <select v-if="vueKPI !== 'annee'" v-model.number="moisKPI" class="form-select form-select-sm w-auto">
          <option v-for="(nom, idx) in moisNomsComplets" :key="idx" :value="idx">{{ nom }}</option>
        </select>
        <span class="text-muted ms-2">
          <small v-if="vueKPI === 'mois'">Mois : {{ moisNomsComplets[moisKPI] }}</small>
          <small v-else-if="vueKPI === 'cumul'">Cumul jusqu'à : {{ moisNomsComplets[moisKPI] }}</small>
          <small v-else>Total annuel</small>
        </span>
      </div>
      <div class="d-flex gap-2 align-items-center">
        <select v-model="anneeSuivi" class="form-select form-select-sm w-auto">
          <option v-for="a in anneesDisponibles" :key="a" :value="a">{{ a }}</option>
        </select>
        <div class="btn-group btn-group-sm" role="group">
          <button class="btn"
            :class="deviseAffichage === 'CDF' ? 'btn-primary' : 'btn-outline-primary'"
            @click="deviseAffichage = 'CDF'">CDF</button>
          <button class="btn"
            :class="deviseAffichage === 'USD' ? 'btn-primary' : 'btn-outline-primary'"
            @click="deviseAffichage = 'USD'">USD</button>
        </div>
      </div>
    </div>

    <!-- ========== KPI 4 COLONNES ========== -->
    <div class="row mb-4">
      <!-- KPI 1 : Production huile -->
      <div class="col-xl-3 col-md-6 mb-3">
        <div class="kpi-card h-100">
          <div class="kpi-header">
            <i class="bi bi-droplet-fill kpi-icon text-danger"></i>
            <span>Production huile</span>
            <span class="badge bg-secondary ms-auto">{{ vueKPILabel }}</span>
          </div>
          <div class="kpi-main">
            <span class="kpi-value">{{ formatVolume(kpiProdVolume) }}</span>
            <span class="kpi-unit">L</span>
          </div>
          <div class="kpi-target">Objectif : {{ formatVolume(kpiProdObjectif) }} L</div>
          <div class="kpi-line mt-2">
            <div class="kpi-bar-wrapper">
              <div class="kpi-bar-fill" :style="{ width: Math.min(kpiProdPct, 100) + '%', backgroundColor: getCouleurPct(kpiProdPct, 'revenue') }"></div>
            </div>
            <span class="kpi-line-pct">{{ kpiProdPct }}%</span>
          </div>
        </div>
      </div>

      <!-- KPI 2 : Ventes (CA) -->
      <div class="col-xl-3 col-md-6 mb-3">
        <div class="kpi-card h-100">
          <div class="kpi-header">
            <i class="bi bi-cart-check-fill kpi-icon text-success"></i>
            <span>Ventes (CA)</span>
            <span class="badge bg-secondary ms-auto">{{ vueKPILabel }}</span>
          </div>
          <div class="kpi-main">
            <span class="kpi-value">{{ formatMontant(kpiVentesCA, deviseAffichage) }}</span>
            <span class="kpi-unit">{{ deviseAffichage }}</span>
          </div>
          <div class="kpi-target">Objectif : {{ formatMontant(kpiVentesObjectif, deviseAffichage) }} {{ deviseAffichage }}</div>
          <div class="kpi-line mt-2">
            <div class="kpi-bar-wrapper">
              <div class="kpi-bar-fill" :style="{ width: Math.min(kpiVentesPct, 100) + '%', backgroundColor: getCouleurPct(kpiVentesPct, 'revenue') }"></div>
            </div>
            <span class="kpi-line-pct">{{ kpiVentesPct }}%</span>
          </div>
        </div>
      </div>

      <!-- KPI 3 : Dépenses -->
      <div class="col-xl-3 col-md-6 mb-3">
        <div class="kpi-card h-100">
          <div class="kpi-header">
            <i class="bi bi-wallet2 kpi-icon text-warning"></i>
            <span>Dépenses</span>
            <span class="badge bg-secondary ms-auto">{{ vueKPILabel }}</span>
          </div>
          <div class="kpi-main">
            <span class="kpi-value">{{ formatMontant(kpiDepenses, deviseAffichage) }}</span>
            <span class="kpi-unit">{{ deviseAffichage }}</span>
          </div>
          <div class="kpi-target">Budget : {{ formatMontant(kpiBudgetDepenses, deviseAffichage) }} {{ deviseAffichage }}</div>
          <div class="kpi-line mt-2">
            <div class="kpi-bar-wrapper">
              <div class="kpi-bar-fill" :style="{ width: Math.min(kpiDepensesPct, 100) + '%', backgroundColor: getCouleurPct(kpiDepensesPct, 'expense') }"></div>
            </div>
            <span class="kpi-line-pct">{{ kpiDepensesPct }}%</span>
          </div>
        </div>
      </div>

      <!-- KPI 4 : CO2 -->
      <div class="col-xl-3 col-md-6 mb-3">
        <div class="kpi-card h-100">
          <div class="kpi-header">
            <i class="bi bi-cloud-fill kpi-icon text-info"></i>
            <span>Émissions CO₂</span>
            <span class="badge bg-secondary ms-auto">{{ vueKPILabel }}</span>
          </div>
          <div class="kpi-main">
            <span class="kpi-value">{{ formatVolume(kpiEmissions) }}</span>
            <span class="kpi-unit">kg</span>
          </div>
          <div class="kpi-target">Objectif : {{ formatVolume(kpiEmissionsObjectif) }} kg</div>
          <div class="kpi-line mt-2">
            <div class="kpi-bar-wrapper">
              <div class="kpi-bar-fill" :style="{ width: Math.min(kpiEmissionsPct, 100) + '%', backgroundColor: getCouleurPct(kpiEmissionsPct, 'expense') }"></div>
            </div>
            <span class="kpi-line-pct">{{ kpiEmissionsPct }}%</span>
          </div>
        </div>
      </div>
    </div>

    <!-- ========== ONGLETS HORIZONTAUX ========== -->
    <ul class="nav nav-pills dashboard-tabs mb-3">
      <li class="nav-item">
        <a class="nav-link" :class="{ active: ongletActif === 'production' }" href="#"
           @click.prevent="ongletActif = 'production'">
          <i class="bi bi-tree"></i> Production
        </a>
      </li>
      <li class="nav-item">
        <a class="nav-link" :class="{ active: ongletActif === 'ventes' }" href="#"
           @click.prevent="ongletActif = 'ventes'">
          <i class="bi bi-cart"></i> Ventes
        </a>
      </li>
      <li class="nav-item">
        <a class="nav-link" :class="{ active: ongletActif === 'finances' }" href="#"
           @click.prevent="ongletActif = 'finances'">
          <i class="bi bi-cash-coin"></i> Finances
        </a>
      </li>
      <li class="nav-item">
        <a class="nav-link" :class="{ active: ongletActif === 'environnement' }" href="#"
           @click.prevent="ongletActif = 'environnement'">
          <i class="bi bi-globe"></i> Environnement & Stocks
        </a>
      </li>
    </ul>

    <!-- ========== SÉLECTEUR D'ANNÉES (multi-années graphiques) ========== -->
    <div class="card mb-3" v-if="ongletActif !== 'finances'">
      <div class="card-body py-2">
        <div class="d-flex justify-content-between align-items-center flex-wrap gap-3">
          <div class="d-flex align-items-center gap-3 flex-wrap">
            <span class="fw-bold"><i class="bi bi-calendar-range"></i> Années affichées :</span>
            <div class="d-flex gap-2 flex-wrap">
              <label v-for="a in anneesDisponiblesGraph" :key="a" class="annee-checkbox">
                <input type="checkbox" :value="a" v-model="anneesSelectionnees"
                       @change="limiterAnneesSelectionnees" />
                <span>{{ a }}</span>
              </label>
            </div>
          </div>
          <div class="btn-group btn-group-sm" role="group">
            <button class="btn"
              :class="modeMultiAnnees === 'superposition' ? 'btn-primary' : 'btn-outline-primary'"
              @click="modeMultiAnnees = 'superposition'; renderOngletActif()">
              Superposition
            </button>
            <button class="btn"
              :class="modeMultiAnnees === 'suite' ? 'btn-primary' : 'btn-outline-primary'"
              @click="modeMultiAnnees = 'suite'; renderOngletActif()">
              À la suite
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- ========== CONTENU DES ONGLETS ========== -->
    <div v-show="ongletActif === 'production'" class="row">
      <div class="col-md-6 mb-3">
        <div class="card h-100" id="cardRegimes">
          <div class="card-header d-flex justify-content-between align-items-center">
            <span><i class="bi bi-basket"></i> Régimes récoltés (kg) — Mensuel + Cumul</span>
            <button class="btn btn-sm btn-light" @click="exporterGraphique('chartRegimes', 'Régimes récoltés (kg)', 'chart_regimes')" title="Exporter en PNG">
              <i class="bi bi-download"></i>
            </button>
          </div>
          <div class="card-body"><div class="chart-wrapper"><canvas id="chartRegimes"></canvas></div></div>
        </div>
      </div>
      <div class="col-md-6 mb-3">
        <div class="card h-100" id="cardHuile">
          <div class="card-header d-flex justify-content-between align-items-center">
            <span><i class="bi bi-droplet"></i> Huile produite (L) — Mensuel + Cumul</span>
            <button class="btn btn-sm btn-light" @click="exporterGraphique('chartHuile', 'Huile produite (L)', 'chart_huile')" title="Exporter en PNG">
              <i class="bi bi-download"></i>
            </button>
          </div>
          <div class="card-body"><div class="chart-wrapper"><canvas id="chartHuile"></canvas></div></div>
        </div>
      </div>
      <div class="col-md-6 mb-3">
        <div class="card h-100" id="cardTauxGlobal">
          <div class="card-header d-flex justify-content-between align-items-center">
            <span><i class="bi bi-percent"></i> Taux global (%)</span>
            <button class="btn btn-sm btn-light" @click="exporterGraphique('chartTauxGlobal', 'Taux global (%)', 'chart_taux_global')" title="Exporter en PNG">
              <i class="bi bi-download"></i>
            </button>
          </div>
          <div class="card-body"><div class="chart-wrapper"><canvas id="chartTauxGlobal"></canvas></div></div>
        </div>
      </div>
      <div class="col-md-6 mb-3">
        <div class="card h-100" id="cardTauxFruits">
          <div class="card-header d-flex justify-content-between align-items-center">
            <span><i class="bi bi-basket2"></i> Taux de fruits (%)</span>
            <button class="btn btn-sm btn-light" @click="exporterGraphique('chartTauxFruits', 'Taux de fruits (%)', 'chart_taux_fruits')" title="Exporter en PNG">
              <i class="bi bi-download"></i>
            </button>
          </div>
          <div class="card-body"><div class="chart-wrapper"><canvas id="chartTauxFruits"></canvas></div></div>
        </div>
      </div>
      <div class="col-md-6 mb-3">
        <div class="card h-100" id="cardTauxExtraction">
          <div class="card-header d-flex justify-content-between align-items-center">
            <span><i class="bi bi-speedometer"></i> Taux d'extraction huilerie (%)</span>
            <button class="btn btn-sm btn-light" @click="exporterGraphique('chartTaux', 'Taux d\'extraction huilerie (%)', 'chart_taux_extraction')" title="Exporter en PNG">
              <i class="bi bi-download"></i>
            </button>
          </div>
          <div class="card-body"><div class="chart-wrapper"><canvas id="chartTaux"></canvas></div></div>
        </div>
      </div>
      <div class="col-md-6 mb-3">
        <div class="card h-100" id="cardConsosCarburant">
          <div class="card-header d-flex justify-content-between align-items-center">
            <span><i class="bi bi-fuel-pump"></i> Consommation carburant (L)</span>
            <button class="btn btn-sm btn-light" @click="exporterGraphique('chartConsosCarburant', 'Consommation carburant (L)', 'chart_consos_carburant')" title="Exporter en PNG">
              <i class="bi bi-download"></i>
            </button>
          </div>
          <div class="card-body"><div class="chart-wrapper"><canvas id="chartConsosCarburant"></canvas></div></div>
        </div>
      </div>
      <div class="col-md-6 mb-3">
        <div class="card h-100" id="cardQualite">
          <div class="card-header d-flex justify-content-between align-items-center">
            <span><i class="bi bi-star-half"></i> Qualité moyenne (note/10)</span>
            <button class="btn btn-sm btn-light" @click="exporterGraphique('chartQualite', 'Qualité moyenne (note/10)', 'chart_qualite')" title="Exporter en PNG">
              <i class="bi bi-download"></i>
            </button>
          </div>
          <div class="card-body"><div class="chart-wrapper"><canvas id="chartQualite"></canvas></div></div>
        </div>
      </div>
      <div class="col-md-6 mb-3">
        <div class="card h-100" id="cardAcidite">
          <div class="card-header d-flex justify-content-between align-items-center">
            <span><i class="bi bi-thermometer-half"></i> Taux d'acidité</span>
            <button class="btn btn-sm btn-light" @click="exporterGraphique('chartAcidite', 'Taux d\'acidité', 'chart_acidite')" title="Exporter en PNG">
              <i class="bi bi-download"></i>
            </button>
          </div>
          <div class="card-body"><div class="chart-wrapper"><canvas id="chartAcidite"></canvas></div></div>
        </div>
      </div>
    </div>
    </div>

    <div v-show="ongletActif === 'ventes'" class="row">
      <div class="col-md-6 mb-3">
        <div class="card h-100" id="cardCA">
          <div class="card-header d-flex justify-content-between align-items-center">
            <span><i class="bi bi-cash"></i> CA ({{ deviseAffichage }}) — Mensuel + Cumul</span>
            <button class="btn btn-sm btn-light" @click="exporterGraphique('chartCA', 'CA', 'chart_ca')" title="Exporter en PNG">
              <i class="bi bi-download"></i>
            </button>
          </div>
          <div class="card-body"><div class="chart-wrapper"><canvas id="chartCA"></canvas></div></div>
        </div>
      </div>
      <div class="col-md-6 mb-3">
        <div class="card h-100" id="cardVentesVolume">
          <div class="card-header d-flex justify-content-between align-items-center">
            <span><i class="bi bi-bar-chart"></i> Volume vendu (L) — Mensuel + Cumul</span>
            <button class="btn btn-sm btn-light" @click="exporterGraphique('chartVentes', 'Volume vendu (L)', 'chart_ventes_volume')" title="Exporter en PNG">
              <i class="bi bi-download"></i>
            </button>
          </div>
          <div class="card-body"><div class="chart-wrapper"><canvas id="chartVentes"></canvas></div></div>
        </div>
      </div>
      <div class="col-md-6 mb-3">
        <div class="card h-100" id="cardPrixMoyen">
          <div class="card-header d-flex justify-content-between align-items-center">
            <span><i class="bi bi-tag"></i> Prix moyen par contenant ({{ deviseAffichage }})</span>
            <button class="btn btn-sm btn-light" @click="exporterGraphique('chartPrixMoyen', 'Prix moyen par contenant', 'chart_prix_moyen')" title="Exporter en PNG">
              <i class="bi bi-download"></i>
            </button>
          </div>
          <div class="card-body"><div class="chart-wrapper"><canvas id="chartPrixMoyen"></canvas></div></div>
        </div>
      </div>
      <div class="col-md-6 mb-3">
        <div class="card h-100" id="cardNonSolde">
          <div class="card-header d-flex justify-content-between align-items-center">
            <span><i class="bi bi-exclamation-circle"></i> Débiteurs ({{ deviseAffichage }}) — Mensuel + Cumul</span>
            <button class="btn btn-sm btn-light" @click="exporterGraphique('chartNonSolde', 'Débiteurs', 'chart_debiteurs')" title="Exporter en PNG">
              <i class="bi bi-download"></i>
            </button>
          </div>
          <div class="card-body"><div class="chart-wrapper"><canvas id="chartNonSolde"></canvas></div></div>
        </div>
      </div>
      <div class="col-md-6 mb-3">
        <div class="card h-100" id="cardClientsActifs">
          <div class="card-header d-flex justify-content-between align-items-center">
            <span><i class="bi bi-people"></i> Clients actifs</span>
            <button class="btn btn-sm btn-light" @click="exporterGraphique('chartPointsVente', 'Clients actifs', 'chart_clients_actifs')" title="Exporter en PNG">
              <i class="bi bi-download"></i>
            </button>
          </div>
          <div class="card-body"><div class="chart-wrapper"><canvas id="chartPointsVente"></canvas></div></div>
        </div>
      </div>
      <div class="col-md-6 mb-3">
        <div class="card h-100" id="cardTopClients">
          <div class="card-header d-flex justify-content-between align-items-center">
            <span><i class="bi bi-trophy"></i> Top 5 clients</span>
            <button class="btn btn-sm btn-light" @click="exporterGraphique('chartTopClients', 'Top 5 clients', 'chart_top_clients')" title="Exporter en PNG">
              <i class="bi bi-download"></i>
            </button>
          </div>
          <div class="card-body"><div class="chart-wrapper"><canvas id="chartTopClients"></canvas></div></div>
        </div>
      </div>
    </div>
    <div v-show="ongletActif === 'environnement'" class="row">
      <div class="col-md-12 mb-3">
        <div class="card h-100" id="cardStock">
          <div class="card-header d-flex justify-content-between align-items-center">
            <span><i class="bi bi-boxes"></i> Stock d'huile par site (L)</span>
            <button class="btn btn-sm btn-light" @click="exporterGraphique('chartStock', 'Stock d\'huile par site (L)', 'chart_stock')" title="Exporter en PNG">
              <i class="bi bi-download"></i>
            </button>
          </div>
          <div class="card-body"><div class="chart-wrapper" style="height: 320px;"><canvas id="chartStock"></canvas></div></div>
        </div>
      </div>
      <div class="col-md-12 mb-3">
        <div class="card h-100" id="cardEmissionsUsage">
          <div class="card-header d-flex justify-content-between align-items-center">
            <span><i class="bi bi-cloud-arrow-up"></i> Émissions de CO₂ par département (kg) — Mensuel + Cumul</span>
            <button class="btn btn-sm btn-light" @click="exporterGraphique('chartEmissionsUsage', 'Émissions CO₂ par département', 'chart_emissions_usage')" title="Exporter en PNG">
              <i class="bi bi-download"></i>
            </button>
          </div>
          <div class="card-body"><div class="chart-wrapper" style="height: 350px;"><canvas id="chartEmissionsUsage"></canvas></div></div>
        </div>
      </div>
    </div>

    <div v-show="ongletActif === 'finances'" class="row">
      <!-- Carte 1 : Suivi budget -->
      <div class="col-12 mb-3">
        <div class="card" id="cardSuiviBudget">
          <div class="card-header d-flex justify-content-between align-items-center flex-wrap">
            <span><i class="bi bi-speedometer2"></i> Suivi budget — {{ vueKPILabel }} {{ anneeSuivi }}</span>
            <div class="btn-group btn-group-sm" role="group">
              <button class="btn btn-light" @click="exporterTableau('cardSuiviBudget', 'suivi_budget')"><i class="bi bi-file-earmark-image"></i></button>
              <button class="btn btn-light" @click="exporterTableauCSV('cardSuiviBudget', 'suivi_budget')"><i class="bi bi-filetype-csv"></i></button>
            </div>
          </div>
          <div class="card-body">
            <div class="row mb-3 g-2">
              <div class="col-md-3"><div class="card border-success"><div class="card-body py-2">
                <small class="text-muted">Revenus ({{ vueKPILabel }})</small>
                <h6 class="mb-0 text-success">{{ formatMontant(suiviBudget.totaux.revenusRealise, deviseAffichage) }}</h6>
                <small class="text-muted">Prévu : {{ formatMontant(suiviBudget.totaux.revenusPrevu, deviseAffichage) }} ({{ suiviBudget.totaux.pctRevenus }}%)</small>
              </div></div></div>
              <div class="col-md-3"><div class="card border-warning"><div class="card-body py-2">
                <small class="text-muted">Dépenses ({{ vueKPILabel }})</small>
                <h6 class="mb-0 text-warning">{{ formatMontant(suiviBudget.totaux.depensesRealise, deviseAffichage) }}</h6>
                <small class="text-muted">Prévu : {{ formatMontant(suiviBudget.totaux.depensesPrevu, deviseAffichage) }} ({{ suiviBudget.totaux.pctDepenses }}%)</small>
              </div></div></div>
              <div class="col-md-3"><div class="card" :class="suiviBudget.totaux.ecart >= 0 ? 'border-success' : 'border-danger'"><div class="card-body py-2">
                <small class="text-muted">Variation trésorerie</small>
                <h6 class="mb-0" :class="suiviBudget.totaux.ecart >= 0 ? 'text-success' : 'text-danger'">{{ formatMontant(suiviBudget.totaux.ecart, deviseAffichage) }}</h6>
                <small class="text-muted">Prévu : {{ formatMontant(suiviBudget.totaux.ecartPrevu, deviseAffichage) }}</small>
              </div></div></div>
              <div class="col-md-3"><div class="card" :class="suiviBudget.totaux.postesEnDepassement > 0 ? 'border-danger' : 'border-success'"><div class="card-body py-2">
                <small class="text-muted">Postes en dépassement</small>
                <h6 class="mb-0" :class="suiviBudget.totaux.postesEnDepassement > 0 ? 'text-danger' : 'text-success'">{{ suiviBudget.totaux.postesEnDepassement }}</h6>
                <small class="text-muted">Sur {{ suiviBudget.postes.length }} postes</small>
              </div></div></div>
            </div>
            <div class="table-responsive" style="max-height: 400px; overflow-y: auto;">
              <table class="table table-sm table-hover mb-0">
                <thead class="table-light sticky-top">
                  <tr>
                    <th>Type</th><th>Poste</th>
                    <th class="text-end">Prévu</th><th class="text-end">Réalisé</th>
                    <th class="text-end">Écart</th><th class="text-center">%</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="p in suiviBudget.postes" :key="p.id">
                    <td>
                      <span v-if="p.type === 'entree'" class="badge bg-success">Revenu</span>
                      <span v-else class="badge bg-warning text-dark">Dépense</span>
                    </td>
                    <td class="fw-bold">{{ p.nom }}</td>
                    <td class="text-end">{{ formatMontant(p.prevu, deviseAffichage) }}</td>
                    <td class="text-end">{{ formatMontant(p.realise, deviseAffichage) }}</td>
                    <td class="text-end" :class="p.ecart >= 0 ? 'text-success' : 'text-danger'">{{ formatMontant(p.ecart, deviseAffichage) }}</td>
                    <td class="text-center"><span class="badge" :class="getBadgeClassPct(p)">{{ p.pct }}%</span></td>
                  </tr>
                  <tr v-if="suiviBudget.postes.length === 0"><td colspan="6" class="text-center text-muted py-3">Aucun poste budgétaire pour cette année</td></tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      <!-- Carte 2 : Suivi trésorerie -->
      <div class="col-12 mb-3">
        <div class="card" id="cardTresorerie">
          <div class="card-header d-flex justify-content-between align-items-center flex-wrap">
            <span><i class="bi bi-wallet2"></i> Suivi trésorerie — {{ anneeSuivi }}</span>
            <div class="btn-group btn-group-sm" role="group">
              <button class="btn btn-light" @click="exporterTableau('cardTresorerie', 'tresorerie')"><i class="bi bi-file-earmark-image"></i></button>
              <button class="btn btn-light" @click="exporterTableauCSV('cardTresorerie', 'tresorerie')"><i class="bi bi-filetype-csv"></i></button>
            </div>
          </div>
          <div class="card-body">
            <div class="row mb-3 g-2">
              <div class="col-md-3"><div class="card border-primary"><div class="card-body py-2">
                <small class="text-muted">Solde début d'année</small>
                <h6 class="mb-0 text-primary">{{ formatMontant(tresorerie.soldeInitial, deviseAffichage) }}</h6>
              </div></div></div>
              <div class="col-md-3"><div class="card border-success"><div class="card-body py-2">
                <small class="text-muted">Encaissements ({{ vueKPILabel }})</small>
                <h6 class="mb-0 text-success">{{ formatMontant(tresorerie.encaissements, deviseAffichage) }}</h6>
              </div></div></div>
              <div class="col-md-3"><div class="card border-danger"><div class="card-body py-2">
                <small class="text-muted">Décaissements ({{ vueKPILabel }})</small>
                <h6 class="mb-0 text-danger">{{ formatMontant(tresorerie.decaissements, deviseAffichage) }}</h6>
              </div></div></div>
              <div class="col-md-3"><div class="card" :class="tresorerie.soldeFin >= 0 ? 'border-success' : 'border-danger'"><div class="card-body py-2">
                <small class="text-muted">Solde fin (théorique)</small>
                <h6 class="mb-0" :class="tresorerie.soldeFin >= 0 ? 'text-success' : 'text-danger'">{{ formatMontant(tresorerie.soldeFin, deviseAffichage) }}</h6>
              </div></div></div>
            </div>
            <div class="chart-wrapper" style="height: 280px;"><canvas id="chartTresorerie"></canvas></div>
          </div>
        </div>
      </div>

      <!-- Carte 3 : Analyse financière -->
      <div class="col-12 mb-3">
        <div class="card" id="cardFinances">
          <div class="card-header d-flex justify-content-between align-items-center flex-wrap">
            <span><i class="bi bi-cash-coin"></i> Analyse financière — {{ moisLabelComplet }}</span>
            <div class="d-flex gap-2 align-items-center">
              <select v-model="projetAnalyseId" class="form-select form-select-sm w-auto" @change="recalculerAnalyseFinanciere">
                <option v-for="p in projetsActifs" :key="p.id" :value="p.id">{{ p.nom }}</option>
              </select>
              <div class="btn-group btn-group-sm" role="group">
                <button class="btn btn-light" @click="exporterTableau('cardFinances', 'analyse_financiere')"><i class="bi bi-file-earmark-image"></i></button>
                <button class="btn btn-light" @click="exporterTableauCSV('cardFinances', 'analyse_financiere')"><i class="bi bi-filetype-csv"></i></button>
              </div>
            </div>
          </div>
          <div class="card-body">
            <div v-if="analyseFinanciere.postesMappes === 0" class="alert alert-warning py-2">
              <i class="bi bi-exclamation-triangle"></i>
              <small>Aucun paramètre analytique configuré pour ce projet en {{ anneeSuivi }} → coûts à 0. <br>Allez dans <strong>Réglages → Analyse analytique</strong>.</small>
            </div>
            <div v-else-if="analyseFinanciere.postesNonMappes > 0" class="alert alert-info py-2">
              <i class="bi bi-info-circle"></i>
              <small>{{ analyseFinanciere.postesNonMappes }} poste(s) non mappé(s) → exclus du calcul des coûts.</small>
            </div>
            <div class="row">
              <div class="col-md-6">
                <h6 class="text-primary mt-2"><i class="bi bi-graph-up-arrow"></i> Ventes</h6>
                <table class="table table-sm table-borderless mb-0">
                  <tbody>
                    <tr><th>CA (factures)</th><td class="text-end">{{ formatMontant(analyseFinanciere.ca, deviseAffichage) }}</td></tr>
                    <tr><th>Volume vendu</th><td class="text-end">{{ formatVolume(analyseFinanciere.volumeVendu) }} L</td></tr>
                    <tr><th>Prix moyen de vente</th><td class="text-end">{{ formatPrix(analyseFinanciere.prixMoyenVente, deviseAffichage) }} / L</td></tr>
                  </tbody>
                </table>
                <h6 class="text-warning mt-3"><i class="bi bi-cart-dash"></i> Coûts (paramètres analytiques)</h6>
                <table class="table table-sm table-borderless mb-0">
                  <tbody>
                    <tr><th>Achats</th><td class="text-end">{{ formatMontant(analyseFinanciere.coutAchat, deviseAffichage) }}</td></tr>
                    <tr><th>Production</th><td class="text-end">{{ formatMontant(analyseFinanciere.coutProduction, deviseAffichage) }}</td></tr>
                    <tr><th>Vente</th><td class="text-end">{{ formatMontant(analyseFinanciere.coutVente, deviseAffichage) }}</td></tr>
                    <tr><th>Administration</th><td class="text-end">{{ formatMontant(analyseFinanciere.coutAdmin, deviseAffichage) }}</td></tr>
                    <tr class="table-light"><th>Coût total</th><td class="text-end fw-bold">{{ formatMontant(analyseFinanciere.coutTotal, deviseAffichage) }}</td></tr>
                  </tbody>
                </table>
                <h6 class="text-success mt-3"><i class="bi bi-cash-stack"></i> Marges</h6>
                <table class="table table-sm table-borderless mb-0">
                  <tbody>
                    <tr class="table-success"><th>Marge brute</th><td class="text-end fw-bold">{{ formatMontant(analyseFinanciere.margeBrute, deviseAffichage) }}</td></tr>
                    <tr class="table-info"><th>Marge nette</th><td class="text-end fw-bold">{{ formatMontant(analyseFinanciere.margeNette, deviseAffichage) }}</td></tr>
                    <tr><th>Coût revient unitaire</th><td class="text-end">{{ formatPrix(analyseFinanciere.coutRevientUnitaire, deviseAffichage) }} / L</td></tr>
                    <tr><th>Marge unitaire</th><td class="text-end">{{ formatPrix(analyseFinanciere.margeUnitaire, deviseAffichage) }} / L</td></tr>
                    <tr><th>Seuil de rentabilité</th><td class="text-end">{{ analyseFinanciere.seuilRentabilite > 0 ? formatMontant(analyseFinanciere.seuilRentabilite, deviseAffichage) : '—' }}</td></tr>
                  </tbody>
                </table>
              </div>
              <div class="col-md-6">
                <div class="chart-wrapper" style="height: 320px;"><canvas id="chartFinances"></canvas></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

</template>

<script>
import { db } from '../db';
import Chart from 'chart.js/auto';
import html2canvas from 'html2canvas';
import {
  getEcrituresBudget,
  getMouvementsBudget,
  getMouvementsBudget12Mois,
  getDepensesReellesUnifiees,
  getVentesFacturees,
  getVentesFactureesCumul,
  getVentesFactureesMensuelles,
  getMontantNonSolde,
  getTopClientsMois,
  getBudgetMensuelDepenses,
  getObjectifMensuel,
  getParametresAnalytiques,
  getCategoriesAnalytiques,
  calculerSoldeOuverture
} from '../utils/financeUtils';
import { getTauxPourDate } from '../utils/taux';
import HelpLink from './HelpLink.vue';

export default {
  name: 'Dashboard',
  components: { HelpLink },
  data() {
    const maintenant = new Date();
    return {
      // Référence temporelle (année + mois séparés)
      anneeSuivi: maintenant.getFullYear(),
      moisKPI: maintenant.getMonth(),
      anneesDisponibles: [2024, 2025, 2026, 2027, 2028, 2029, 2030],
      moisNoms: ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Juin', 'Juil', 'Aoû', 'Sep', 'Oct', 'Nov', 'Déc'],
      moisNomsComplets: ['Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin', 'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'],
      deviseAffichage: 'CDF',

      // Vue Mois / Cumul / Année
      vueKPI: 'mois',

      // Navigation par onglets
      ongletActif: 'production',

      // Multi-années
      anneesDisponiblesGraph: [],
      anneesSelectionnees: [],
      modeMultiAnnees: 'superposition',

      // KPI Production
      prodVolumeMois: 0,
      prodVolumeCumul: 0,
      prodVolumeAnnee: 0,
      prodObjectifMensuel: Array(12).fill(0),
      prodObjectifCumul: 0,
      prodObjectifAnnee: 0,

      // KPI Ventes
      ventesCAMois: 0,
      ventesCACumul: 0,
      ventesCAAnnee: 0,
      ventesObjectifMois: 0,
      ventesObjectifCumul: 0,
      ventesObjectifAnnee: 0,

      // KPI Dépenses
      depensesMois: 0,
      depensesCumul: 0,
      depensesAnnee: 0,
      budgetDepensesMois: 0,
      budgetDepensesCumul: 0,
      budgetDepensesAnnee: 0,

      // KPI Émissions
      emissionsReellesMois: 0,
      emissionsReellesCumul: 0,
      emissionsReellesAnnee: 0,
      objectifEmissionsMois: 0,
      objectifEmissionsCumul: 0,
      objectifEmissionsAnnee: 0,
      emissionsParUsage: [],

      // ★ NOUVEAU : objectifs (chargés par année de référence)
      objectifsRegimes: Array(12).fill(0),
      objectifsHuile: Array(12).fill(0),
      objectifsTauxGlobal: Array(12).fill(0),
      objectifsTauxFruits: Array(12).fill(0),
      objectifsTauxExtraction: Array(12).fill(0),
      objectifsAcidite: Array(12).fill(0),
      objectifsConsoParCarburant: {},
      objectifsVentesCA: Array(12).fill(0),
      objectifsVolumeVentes: Array(12).fill(0),
      objectifsPrixMoyenVente: Array(12).fill(0),

      // ★ NOUVEAU : émissions par mois/département (pour cumul)
      emissionsParMoisDept: [],

      // Graphiques
      charts: {},
      renderTimeoutId: null,

      // ★ NOUVEAU : Finance
      projetAnalyseId: null,
      projetsActifs: [],
      conditionnements: [],
      mouvementsBudget12Mois: {},
      suiviBudget: {
        postes: [],
        totaux: { revenusPrevu: 0, revenusRealise: 0, pctRevenus: 0, depensesPrevu: 0, depensesRealise: 0, pctDepenses: 0, ecart: 0, ecartPrevu: 0, postesEnDepassement: 0 }
      },
      tresorerie: { soldeInitial: 0, encaissements: 0, decaissements: 0, soldeFin: 0, fluxParMois: [] },
      analyseFinanciere: {
        ca: 0, volumeVendu: 0, prixMoyenVente: 0,
        coutAchat: 0, coutProduction: 0, coutVente: 0, coutAdmin: 0, coutTotal: 0,
        coutRevientUnitaire: 0, margeBrute: 0, margeNette: 0, margeUnitaire: 0,
        seuilRentabilite: 0, postesNonMappes: 0, postesMappes: 0
      },

    };
  },

  computed: {
    // Référence calculée à partir de anneeSuivi + moisKPI
    moisReference() {
      return `${this.anneeSuivi}-${String(this.moisKPI + 1).padStart(2, '0')}`;
    },
    moisLabelComplet() {
      return new Date(this.anneeSuivi, this.moisKPI, 1).toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' });
    },
    vueKPILabel() {
      if (this.vueKPI === 'mois') {
        const d = new Date(this.anneeSuivi, this.moisKPI, 1);
        return d.toLocaleDateString('fr-FR', { month: 'short', year: '2-digit' });
      }
      if (this.vueKPI === 'cumul') return 'Cumul';
      return 'Année';
    },

    // ---- KPI Production ----
    kpiProdVolume() {
      if (this.vueKPI === 'mois') return this.prodVolumeMois;
      if (this.vueKPI === 'cumul') return this.prodVolumeCumul;
      return this.prodVolumeAnnee;
    },
    kpiProdObjectif() {
      if (this.vueKPI === 'mois') return this.prodObjectifMensuel[this.moisIndexRef] || 0;
      if (this.vueKPI === 'cumul') return this.prodObjectifCumul;
      return this.prodObjectifAnnee;
    },
    kpiProdPct() {
      return this.calcPct(this.kpiProdVolume, this.kpiProdObjectif);
    },

    // ---- KPI Ventes ----
    kpiVentesCA() {
      if (this.vueKPI === 'mois') return this.ventesCAMois;
      if (this.vueKPI === 'cumul') return this.ventesCACumul;
      return this.ventesCAAnnee;
    },
    kpiVentesObjectif() {
      if (this.vueKPI === 'mois') return this.ventesObjectifMois;
      if (this.vueKPI === 'cumul') return this.ventesObjectifCumul;
      return this.ventesObjectifAnnee;
    },
    kpiVentesPct() {
      return this.calcPct(this.kpiVentesCA, this.kpiVentesObjectif);
    },

    // ---- KPI Dépenses ----
    kpiDepenses() {
      if (this.vueKPI === 'mois') return this.depensesMois;
      if (this.vueKPI === 'cumul') return this.depensesCumul;
      return this.depensesAnnee;
    },
    kpiBudgetDepenses() {
      if (this.vueKPI === 'mois') return this.budgetDepensesMois;
      if (this.vueKPI === 'cumul') return this.budgetDepensesCumul;
      return this.budgetDepensesAnnee;
    },
    kpiDepensesPct() {
      return this.calcPct(this.kpiDepenses, this.kpiBudgetDepenses);
    },

    // ---- KPI Émissions ----
    kpiEmissions() {
      if (this.vueKPI === 'mois') return this.emissionsReellesMois;
      if (this.vueKPI === 'cumul') return this.emissionsReellesCumul;
      return this.emissionsReellesAnnee;
    },
    kpiEmissionsObjectif() {
      if (this.vueKPI === 'mois') return this.objectifEmissionsMois;
      if (this.vueKPI === 'cumul') return this.objectifEmissionsCumul;
      return this.objectifEmissionsAnnee;
    },
    kpiEmissionsPct() {
      return this.calcPct(this.kpiEmissions, this.kpiEmissionsObjectif);
    },

    moisIndexRef() {
      return this.moisKPI;
    },

    moisCourant() {
      const now = new Date();
      if (now.getFullYear() > this.anneeSuivi) return 12;
      if (now.getFullYear() < this.anneeSuivi) return 0;
      return now.getMonth() + 1;
    },
    
  },

  async mounted() {
    await this.chargerProjets();
    await this.chargerConditionnements();
    await this.chargerAnneesDisponibles();
    await this.chargerDonnees();
  },

  beforeUnmount() {
    if (this.renderTimeoutId) clearTimeout(this.renderTimeoutId);
    this.detruireTousLesCharts();
  },

  watch: {
    anneeSuivi() {
      this.chargerDonnees();
    },
    moisKPI() {
      this.chargerDonnees();
    },
    deviseAffichage() {
      this.chargerDonnees();
    },
    vueKPI() {
      // Rien à recharger : les KPI calculés se mettent à jour automatiquement
    },
    ongletActif() {
      // Annule le rendu précédent s'il est encore en cours
      if (this.renderTimeoutId) clearTimeout(this.renderTimeoutId);
      this.renderTimeoutId = setTimeout(() => {
        this.renderOngletActif();
      }, 100);
    },
    projetAnalyseId() {
      this.calculerAnalyseFinanciere();
    }
  },

  methods: {
    // ============================================================
    // HELPER CHART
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

    // ============================================================
    // FORMATAGE
    // ============================================================
    formatMontant(v, devise) {
      if (v === undefined || v === null || isNaN(v)) v = 0;
      return new Intl.NumberFormat('fr-FR', {
        maximumFractionDigits: 0,
        minimumFractionDigits: 0,
        useGrouping: true
      }).format(Math.round(v));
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
    genLabelMoisCourt(annee, mois) {
      const d = new Date(annee, mois - 1, 1);
      const m = d.toLocaleDateString('fr-FR', { month: 'short' });
      const yy = String(annee).slice(-2);
      return `${m}-${yy}`;
    },

    async chargerAnneesDisponibles() {
      const annees = new Set(this.anneesDisponibles);
      const maintenant = new Date().getFullYear();
      annees.add(maintenant);

      const factures = await db.factures.toArray();
      factures.forEach(f => { if (f.date) annees.add(new Date(f.date).getFullYear()); });

      const prodLots = await db.production_lot.toArray();
      prodLots.forEach(l => { if (l.date) annees.add(new Date(l.date).getFullYear()); });

      const budgetVersions = await db.budget_versions.toArray();
      budgetVersions.forEach(b => annees.add(b.annee));

      this.anneesDisponiblesGraph = Array.from(annees).sort().reverse().slice(0, 10);
      this.anneesSelectionnees = [this.anneeSuivi];
    },
    limiterAnneesSelectionnees() {
      if (this.anneesSelectionnees.length > 5) {
        this.anneesSelectionnees = this.anneesSelectionnees.slice(-5);
      }
      if (this.anneesSelectionnees.length === 0) {
        this.anneesSelectionnees = [this.anneeSuivi];
      }
      this.$nextTick(() => this.renderOngletActif());
    },
    async chargerProjets() {
      const tous = await db.projets.toArray();
      this.projetsActifs = tous.filter(p => p.actif);
      if (this.projetsActifs.length) this.projetAnalyseId = this.projetsActifs[0].id;
    },
    async chargerConditionnements() {
      this.conditionnements = await db.conditionnements.toArray();
    },

    // ============================================================
    // CHARGEMENT DES DONNÉES
    // ============================================================
    async chargerDonnees() {
      const annee = this.anneeSuivi;
      const mois = this.moisKPI + 1;

      await this.chargerObjectifs(annee);
      await this.chargerProduction(annee, mois);
      await this.chargerVentes(annee, mois);
      await this.chargerDepenses(annee, mois);
      await this.chargerEmissions(annee, mois);
      await this.chargerMouvementsBudget(annee);
      await this.chargerSuiviBudget(annee);
      await this.chargerTresorerie(annee);
      await this.calculerAnalyseFinanciere();

      await this.$nextTick();
      await this.renderOngletActif();
    },

    // ★ NOUVEAU : chargement des objectifs (référence + tous carburants)
    async chargerObjectifs(annee) {
      this.objectifsRegimes = await getObjectifMensuel(annee, 'Regimes');
      this.objectifsHuile = await getObjectifMensuel(annee, 'Huile');
      this.objectifsTauxGlobal = await getObjectifMensuel(annee, 'TauxGlobal');
      this.objectifsTauxFruits = await getObjectifMensuel(annee, 'TauxFruits');
      this.objectifsTauxExtraction = await getObjectifMensuel(annee, 'TauxExtraction');
      this.objectifsAcidite = await getObjectifMensuel(annee, 'Acidite');
      this.objectifsVentesCA = await getObjectifMensuel(annee, 'Ventes');
      this.objectifsVolumeVentes = await getObjectifMensuel(annee, 'VolumeVentes');
      this.objectifsPrixMoyenVente = await getObjectifMensuel(annee, 'PrixMoyenVente');

      // Objectifs conso par carburant (domaine = 'Conso' + NomCapitalisé)
      const carburantTypes = await db.carburant_types.toArray();
      this.objectifsConsoParCarburant = {};
      for (const ct of carburantTypes) {
        const domaine = 'Conso' + ct.nom.charAt(0).toUpperCase() + ct.nom.slice(1);
        this.objectifsConsoParCarburant[ct.id] = await getObjectifMensuel(annee, domaine);
      }
    },

    // ★ NOUVEAU : mouvements budgétaires 12 mois + suivi budget
    async chargerMouvementsBudget(annee) {
      this.mouvementsBudget12Mois = await getMouvementsBudget12Mois(annee);
    },

    async chargerSuiviBudget(annee) {
      const postes = await db.postes_budgetaires.where('annee').equals(annee).toArray();
      const versions = await db.budget_versions.where('annee').equals(annee).reverse().sortBy('version');
      const budgetData = versions.length ? versions[0].donnees : {};
      const tauxParMois = Array(12).fill(2500);
      const tauxMensuels = await db.taux_change_mensuel.where('annee').equals(annee).toArray();
      for (const t of tauxMensuels) tauxParMois[t.mois - 1] = t.taux;

      const postesAffiches = postes.map(p => {
        const prevuCDF = budgetData[p.id] || Array(12).fill(0);
        let prevu = 0, realise = 0;
        for (let m = 1; m <= 12; m++) {
          const prevuMoisCDF = prevuCDF[m - 1] || 0;
          prevu += this.deviseAffichage === 'CDF' ? prevuMoisCDF : prevuMoisCDF / (tauxParMois[m - 1] || 2500);
          const mm = this.mouvementsBudget12Mois[m] || { caisse: [], banque: [], manuelles: [] };
          let realMois = 0;
          for (const mvt of mm.caisse) if (mvt.poste === p.nom) realMois += (this.deviseAffichage === 'CDF' ? (mvt.montantCdf || 0) : (mvt.montantUsd || 0));
          for (const mvt of mm.banque) if (mvt.posteId === p.id) realMois += (this.deviseAffichage === 'CDF' ? (mvt.montantCdf || 0) : (mvt.montantUsd || 0));
          for (const mvt of mm.manuelles) if (mvt.poste === p.nom) realMois += (this.deviseAffichage === 'CDF' ? (mvt.montantCdf || 0) : (mvt.montantUsd || 0));
          realise += Math.abs(realMois);
        }
        const ecart = (p.type === 'entree') ? (realise - prevu) : (prevu - realise);
        const pct = prevu > 0 ? Math.round((realise / prevu) * 100) : 0;
        return { id: p.id, nom: p.nom, type: p.type, prevu, realise, ecart, pct };
      });

      let revPrevu = 0, revReal = 0, depPrevu = 0, depReal = 0, nbDep = 0;
      for (const p of postesAffiches) {
        if (p.type === 'entree') { revPrevu += p.prevu; revReal += p.realise; }
        else { depPrevu += p.prevu; depReal += p.realise; if (p.prevu > 0 && p.realise > p.prevu * 1.1) nbDep++; }
      }
      this.suiviBudget = {
        postes: postesAffiches,
        totaux: {
          revenusPrevu: revPrevu, revenusRealise: revReal,
          pctRevenus: revPrevu > 0 ? Math.round((revReal / revPrevu) * 100) : 0,
          depensesPrevu: depPrevu, depensesRealise: depReal,
          pctDepenses: depPrevu > 0 ? Math.round((depReal / depPrevu) * 100) : 0,
          ecart: revReal - depReal,
          ecartPrevu: revPrevu - depPrevu,
          postesEnDepassement: nbDep
        }
      };
    },

    // ★ NOUVEAU : suivi trésorerie
    async chargerTresorerie(annee) {
      let soldeInitial = await calculerSoldeOuverture(annee, this.deviseAffichage);
      const reg = await db.reglages.where('cle').equals(`solde_initial_treso_${annee}_${this.deviseAffichage}`).first();
      if (reg && typeof reg.valeur === 'number') soldeInitial = reg.valeur;
      this.tresorerie.soldeInitial = soldeInitial || 0;

      const fluxParMois = [];
      for (let m = 1; m <= 12; m++) {
        const mm = this.mouvementsBudget12Mois[m] || { caisse: [], banque: [], manuelles: [] };
        let enc = 0, dec = 0;
        for (const mvt of mm.caisse) {
          const v = this.deviseAffichage === 'CDF' ? (mvt.montantCdf || 0) : (mvt.montantUsd || 0);
          if (mvt.type === 'entree') enc += Math.abs(v); else dec += Math.abs(v);
        }
        for (const mvt of mm.banque) {
          const v = this.deviseAffichage === 'CDF' ? (mvt.montantCdf || 0) : (mvt.montantUsd || 0);
          if (mvt.type === 'entree') enc += Math.abs(v); else dec += Math.abs(v);
        }
        for (const mvt of mm.manuelles) {
          const v = this.deviseAffichage === 'CDF' ? (mvt.montantCdf || 0) : (mvt.montantUsd || 0);
          if (mvt.type === 'entree') enc += Math.abs(v); else dec += Math.abs(v);
        }
        fluxParMois.push({ mois: m, encaissements: enc, decaissements: dec });
      }

      // Flux budgétés par mois (issus du budget)
      const versions = await db.budget_versions.where('annee').equals(annee).reverse().sortBy('version');
      const budgetData = versions.length ? versions[0].donnees : {};
      const postesBudget = await db.postes_budgetaires.where('annee').equals(annee).toArray();
      for (let m = 1; m <= 12; m++) {
        let budRevCDF = 0, budDepCDF = 0;
        for (const p of postesBudget) {
          const val = (budgetData[p.id]?.[m - 1]) || 0;
          if (p.type === 'entree') budRevCDF += val; else budDepCDF += val;
        }
        const rate = (await db.taux_change_mensuel.where({ annee, mois: m }).first())?.taux || 2500;
        fluxParMois[m - 1].budgetEncaissements = this.deviseAffichage === 'CDF' ? budRevCDF : budRevCDF / rate;
        fluxParMois[m - 1].budgetDecaissements = this.deviseAffichage === 'CDF' ? budDepCDF : budDepCDF / rate;
      }

      this.tresorerie.fluxParMois = fluxParMois;

      const idx = this.vueKPI === 'annee' ? 12 : (this.vueKPI === 'cumul' ? this.moisKPI + 1 : this.moisKPI + 1);
      let enc = 0, dec = 0;
      for (let i = 0; i < idx; i++) { enc += fluxParMois[i].encaissements; dec += fluxParMois[i].decaissements; }
      this.tresorerie.encaissements = enc;
      this.tresorerie.decaissements = dec;
      this.tresorerie.soldeFin = soldeInitial + enc - dec;
    },

    // ★ NOUVEAU : badges pour suivi budget
    getBadgeClassPct(p) {
      if (p.type === 'entree') return p.pct >= 100 ? 'bg-success' : (p.pct >= 75 ? 'bg-warning text-dark' : 'bg-danger');
      return p.pct <= 100 ? 'bg-success' : (p.pct <= 110 ? 'bg-warning text-dark' : 'bg-danger');
    },

    recalculerAnalyseFinanciere() {
      this.calculerAnalyseFinanciere().then(() => {
        if (this.ongletActif === 'finances') this.$nextTick(() => this.renderChartFinances());
      });
    },

    // ============ PRODUCTION ============
    async chargerProduction(annee, mois) {
      const semaines = await db.semaines_production.toArray();
      const lots = await db.production_lot.toArray();
      const semProdIdsParMois = {};
      for (let m = 1; m <= 12; m++) semProdIdsParMois[m] = [];
      semaines.forEach(s => {
        if (!s.dateDebut) return;
        const d = new Date(s.dateDebut);
        if (d.getFullYear() === annee) semProdIdsParMois[d.getMonth() + 1].push(s.id);
      });

      const huileParMois = Array(12).fill(0);
      lots.forEach(l => {
        for (let m = 1; m <= 12; m++) {
          if (semProdIdsParMois[m].includes(l.semaineProdId)) {
            huileParMois[m - 1] += l.volumeHuileL || 0;
          }
        }
      });

      this.prodVolumeMois = huileParMois[mois - 1] || 0;
      this.prodVolumeCumul = huileParMois.slice(0, mois).reduce((a, b) => a + b, 0);
      this.prodVolumeAnnee = huileParMois.reduce((a, b) => a + b, 0);

      const objHuileDirect = await getObjectifMensuel(annee, 'Huile');
      const huileDirect = objHuileDirect.some(v => (v || 0) > 0);

      if (huileDirect) {
        this.prodObjectifMensuel = objHuileDirect.map(v => Math.round(v || 0));
      } else {
        // Fallback : calcul Regimes × TauxFruits × TauxExtraction
        const objRegimes = await getObjectifMensuel(annee, 'Regimes');
        const objTauxFruits = await getObjectifMensuel(annee, 'TauxFruits');
        const objTauxExtraction = await getObjectifMensuel(annee, 'TauxExtraction');
        this.prodObjectifMensuel = objRegimes.map((r, idx) => {
          const tf = objTauxFruits[idx] || 0;
          const te = objTauxExtraction[idx] || 0;
          return Math.round(r * tf * te / 10000);
        });
      }
      this.prodObjectifCumul = this.prodObjectifMensuel.slice(0, mois).reduce((a, b) => a + b, 0);
      this.prodObjectifAnnee = this.prodObjectifMensuel.reduce((a, b) => a + b, 0);
    },

    // ============ VENTES ============
    async chargerVentes(annee, mois) {
      // Taux mensuels conservés uniquement pour les objectifs
      const tauxMensuels = await db.taux_change_mensuel.where('annee').equals(annee).toArray();
      const tauxParMois = Array(12).fill(1000);
      tauxMensuels.forEach(t => tauxParMois[t.mois - 1] = t.taux);

      const convObj = (cdf, moisIdx) => {
        if (this.deviseAffichage === 'CDF') return cdf;
        return cdf / (tauxParMois[moisIdx] || 1000);
      };

      // Ventes réelles (déjà en USD/CDF exacts)
      const ventesMois = await getVentesFacturees(annee, mois);
      this.ventesCAMois = this.deviseAffichage === 'CDF' ? ventesMois.caCDF : ventesMois.caUSD;

      const ventesCumul = await getVentesFactureesCumul(annee, mois);
      this.ventesCACumul = this.deviseAffichage === 'CDF' ? ventesCumul.caCDF : ventesCumul.caUSD;

      const ventesAnnee = await getVentesFactureesCumul(annee, 12);
      this.ventesCAAnnee = this.deviseAffichage === 'CDF' ? ventesAnnee.caCDF : ventesAnnee.caUSD;

      // Objectifs (taux mensuels)
      const objVentes = (await db.objectifs_mensuels.where({ annee, domaine: 'Ventes' }).and(o => o.vendeur_id === null).first())?.donnees || Array(12).fill(0);
      this.ventesObjectifMois = convObj(objVentes[mois - 1] || 0, mois - 1);
      this.ventesObjectifCumul = objVentes.slice(0, mois).reduce((acc, v, idx) => acc + convObj(v || 0, idx), 0);
      this.ventesObjectifAnnee = objVentes.reduce((acc, v, idx) => acc + convObj(v || 0, idx), 0);
    },
    // ============ DÉPENSES ============
    async chargerDepenses(annee, mois) {
      const tauxMensuels = await db.taux_change_mensuel.where('annee').equals(annee).toArray();
      const tauxParMois = Array(12).fill(1000);
      tauxMensuels.forEach(t => tauxParMois[t.mois - 1] = t.taux);

      const conv = (cdf, moisIdx) => {
        if (this.deviseAffichage === 'CDF') return cdf;
        return cdf / (tauxParMois[moisIdx] || 1000);
      };

      this.depensesMois = await getDepensesReellesUnifiees(annee, mois, this.deviseAffichage); // Déjà dans la bonne devise
      let budgetMois = await getBudgetMensuelDepenses(annee, mois);
      this.budgetDepensesMois = conv(budgetMois, mois - 1); // Budget reste converti au taux mensuel

      let cumul = 0, cumulBudget = 0;
      for (let m = 1; m <= mois; m++) {
        cumul += await getDepensesReellesUnifiees(annee, m, this.deviseAffichage);
        let b = await getBudgetMensuelDepenses(annee, m);
        cumulBudget += conv(b, m - 1);
      }
      this.depensesCumul = cumul;
      this.budgetDepensesCumul = cumulBudget;

      let anneeDep = 0, anneeBudget = 0;
      for (let m = 1; m <= 12; m++) {
        anneeDep += await getDepensesReellesUnifiees(annee, m, this.deviseAffichage);
        let b = await getBudgetMensuelDepenses(annee, m);
        anneeBudget += conv(b, m - 1);
      }
      this.depensesAnnee = anneeDep;
      this.budgetDepensesAnnee = anneeBudget;
    },

    // ============ ÉMISSIONS CO2 ============
    async chargerEmissions(annee, mois) {
      const carburantTypes = await db.carburant_types.toArray();
      const facteurs = {};
      carburantTypes.forEach(ct => facteurs[ct.id] = ct.facteur_co2 || 0);

      const allCarbMvts = await db.carburant_mouvements.toArray();
      const allObjectifs = await db.objectifs_mensuels.toArray();
      const allRegles = await db.regles_emissions_indirectes.toArray();
      const allUsages = await db.carburant_utilisations.toArray();

      const calcMois = async (m) => {
        const debut = `${annee}-${String(m).padStart(2, '0')}-01`;
        const dernierJour = new Date(annee, m, 0).getDate();
        const fin = `${annee}-${String(m).padStart(2, '0')}-${String(dernierJour).padStart(2, '0')}`;

        let direct = 0;
        const directParUsage = {};
        allCarbMvts.filter(mv => mv.type === 'sortie' && mv.date >= debut && mv.date <= fin).forEach(mvt => {
          const kg = mvt.quantite * (facteurs[mvt.carburant_type_id] || 0);
          direct += kg;
          if (mvt.utilisation_id) {
            const usage = allUsages.find(u => u.id === mvt.utilisation_id) || { nom: 'Inconnu', departement: 'Non défini' };
            const dep = usage.departement || 'Non défini';
            if (!directParUsage[mvt.utilisation_id]) {
              directParUsage[mvt.utilisation_id] = { usageNom: usage.nom, departement: dep, kg: 0 };
            }
            directParUsage[mvt.utilisation_id].kg += kg;
          }
        });

        let indirect = 0;
        const indirectParUsage = {};
        for (const regle of allRegles.filter(r => r.actif)) {
          const totalUSD = await this.getTotalDepenseUSD(regle.posteId, annee, m);
          if (totalUSD === 0) continue;
          let facteur = 0;
          if (regle.methode === 'direct') facteur = regle.facteur_direct || 0;
          else if (regle.methode === 'conversion') {
            const ct = carburantTypes.find(c => c.id === regle.carburant_type_id);
            facteur = (regle.volume_par_usd || 0) * (ct?.facteur_co2 || 0);
          }
          const kg = totalUSD * ((regle.pourcentage || 100) / 100) * facteur;
          indirect += kg;
          if (kg > 0 && regle.utilisation_id) {
            const usage = allUsages.find(u => u.id === regle.utilisation_id) || { nom: 'Inconnu', departement: 'Non défini' };
            const dep = usage.departement || 'Non défini';
            if (!indirectParUsage[regle.utilisation_id]) {
              indirectParUsage[regle.utilisation_id] = { usageNom: usage.nom, departement: dep, kg: 0 };
            }
            indirectParUsage[regle.utilisation_id].kg += kg;
          }
        }

        return { total: direct + indirect, directParUsage, indirectParUsage };
      };

      const rMois = await calcMois(mois);
      this.emissionsReellesMois = rMois.total;

      let cumul = 0;
      for (let m = 1; m <= mois; m++) {
        const r = await calcMois(m);
        cumul += r.total;
      }
      this.emissionsReellesCumul = cumul;

      let anneeEm = 0;
      for (let m = 1; m <= 12; m++) {
        const r = await calcMois(m);
        anneeEm += r.total;
      }
      this.emissionsReellesAnnee = anneeEm;

      let objDirectMois = 0, objDirectCumul = 0, objDirectAnnee = 0;
      for (const ct of carburantTypes) {
        const domaine = 'Conso' + ct.nom.charAt(0).toUpperCase() + ct.nom.slice(1);
        const objDoc = allObjectifs.find(o => o.annee === annee && o.domaine === domaine && o.vendeur_id === null);
        const donnees = objDoc?.donnees || Array(12).fill(0);
        for (let m = 1; m <= 12; m++) {
          const kg = (donnees[m - 1] || 0) * (ct.facteur_co2 || 0);
          objDirectAnnee += kg;
          if (m === mois) objDirectMois += kg;
          if (m <= mois) objDirectCumul += kg;
        }
      }
      this.objectifEmissionsMois = objDirectMois;
      this.objectifEmissionsCumul = objDirectCumul;
      this.objectifEmissionsAnnee = objDirectAnnee;

      const usageMap = {};
      [rMois.directParUsage, rMois.indirectParUsage].forEach(par => {
        Object.entries(par).forEach(([usageId, data]) => {
          if (!usageMap[usageId]) usageMap[usageId] = { usage: data.usageNom, departements: {} };
          usageMap[usageId].departements[data.departement] = (usageMap[usageId].departements[data.departement] || 0) + data.kg;
        });
      });
      this.emissionsParUsage = Object.values(usageMap).filter(u =>
        Object.values(u.departements).reduce((a, b) => a + b, 0) > 0
      );
    },

    async getTotalDepenseUSD(posteId, annee, mois) {
      const { caisse, banque, manuelles } = await getEcrituresBudget(annee, mois);
      const poste = await db.postes_budgetaires.get(posteId);
      if (!poste) return 0;
      let totalUSD = 0;
      for (const mvt of caisse) {
        if (mvt.poste === poste.nom && mvt.type === 'sortie') {
          totalUSD += mvt.devise === 'USD' ? mvt.montant : (mvt.montantCdf / (await getTauxPourDate(mvt.date)));
        }
      }
      for (const mvt of banque) {
        if (mvt.posteId === posteId && mvt.type === 'sortie') {
          totalUSD += mvt.devise === 'USD' ? mvt.montant : (mvt.montantCdf / (await getTauxPourDate(mvt.date)));
        }
      }
      for (const mvt of manuelles) {
        if (mvt.poste === poste.nom && mvt.type === 'sortie') {
          totalUSD += mvt.devise === 'USD' ? mvt.montant : (mvt.montantCdf / (await getTauxPourDate(mvt.date)));
        }
      }
      return totalUSD;
    },

    // ============================================================
    // ANALYSE FINANCIÈRE
    // ============================================================
    async calculerAnalyseFinanciere() {
      if (!this.projetAnalyseId) return;
      const annee = this.anneeSuivi;
      const mois = this.moisKPI + 1;
      const postesExclus = ['Annulation écriture antérieure', 'Récupération sur justification', 'Ajustement clôture', 'Annulation écriture à justifier'];

      // 1. CA et volume depuis les factures
      const ventes = await getVentesFacturees(annee, mois);
      this.analyseFinanciere.ca = this.deviseAffichage === 'CDF' ? ventes.caCDF : ventes.caUSD;
      this.analyseFinanciere.volumeVendu = ventes.volumeL || 0;
      this.analyseFinanciere.prixMoyenVente = this.analyseFinanciere.volumeVendu > 0
        ? this.analyseFinanciere.ca / this.analyseFinanciere.volumeVendu
        : 0;

      // 2. Charges depuis parametres_analytiques
      const params = await getParametresAnalytiques(this.projetAnalyseId, annee);
      this.analyseFinanciere.postesMappes = params.length;

      const totauxParPoste = {};
      const mm = this.mouvementsBudget12Mois[mois] || { caisse: [], banque: [], manuelles: [] };
      for (const mvt of mm.caisse) {
        if (!postesExclus.includes(mvt.poste)) {
          const val = this.deviseAffichage === 'CDF' ? (mvt.montantCdf || 0) : (mvt.montantUsd || 0);
          totauxParPoste[mvt.poste] = (totauxParPoste[mvt.poste] || 0) + Math.abs(val);
        }
      }
      for (const mvt of mm.banque) {
        const posteObj = await db.postes_budgetaires.get(mvt.posteId);
        if (posteObj && !postesExclus.includes(posteObj.nom)) {
          const val = this.deviseAffichage === 'CDF' ? (mvt.montantCdf || 0) : (mvt.montantUsd || 0);
          totauxParPoste[posteObj.nom] = (totauxParPoste[posteObj.nom] || 0) + Math.abs(val);
        }
      }
      for (const mvt of mm.manuelles) {
        if (!postesExclus.includes(mvt.poste)) {
          const val = this.deviseAffichage === 'CDF' ? (mvt.montantCdf || 0) : (mvt.montantUsd || 0);
          totauxParPoste[mvt.poste] = (totauxParPoste[mvt.poste] || 0) + Math.abs(val);
        }
      }

      let coutAchat = 0, coutProd = 0, coutVente = 0, coutAdmin = 0;
      let postesMappes = 0;
      for (const param of params) {
        const posteObj = await db.postes_budgetaires.get(param.posteId);
        if (!posteObj || postesExclus.includes(posteObj.nom)) continue;
        const montantPoste = totauxParPoste[posteObj.nom] || 0;
        const part = montantPoste * (param.pourcentage / 100);
        const cat = param.categorie_cout || param.nature_charge;
        if (cat === 'achat') coutAchat += part;
        else if (cat === 'production' || param.nature_charge === 'variable') coutProd += part;
        else if (cat === 'vente') coutVente += part;
        else if (cat === 'admin' || param.nature_charge === 'fixe') coutAdmin += part;
        postesMappes++;
      }
      this.analyseFinanciere.postesMappes = postesMappes;
      this.analyseFinanciere.postesNonMappes = Math.max(0, Object.keys(totauxParPoste).length - postesMappes);

      this.analyseFinanciere.coutAchat = coutAchat;
      this.analyseFinanciere.coutProduction = coutProd;
      this.analyseFinanciere.coutVente = coutVente;
      this.analyseFinanciere.coutAdmin = coutAdmin;
      this.analyseFinanciere.coutTotal = coutAchat + coutProd + coutVente + coutAdmin;

      // 3. Volume produit (pour coût revient unitaire)
      const semaines = await db.semaines_production.toArray();
      const lots = await db.production_lot.toArray();
      const semProdIds = semaines.filter(s => {
        const d = new Date(s.dateDebut);
        return d.getFullYear() === annee && (d.getMonth() + 1) === mois;
      }).map(s => s.id);
      const volumeProduit = lots.filter(l => semProdIds.includes(l.semaineProdId)).reduce((s, l) => s + (l.volumeHuileL || 0), 0);

      // 4. Marges
      const coutRevient = (coutAchat + coutProd);
      this.analyseFinanciere.coutRevientUnitaire = volumeProduit > 0 ? coutRevient / volumeProduit : 0;
      this.analyseFinanciere.margeBrute = this.analyseFinanciere.ca - coutRevient;
      this.analyseFinanciere.margeNette = this.analyseFinanciere.margeBrute - coutVente - coutAdmin;
      this.analyseFinanciere.margeUnitaire = this.analyseFinanciere.prixMoyenVente - this.analyseFinanciere.coutRevientUnitaire;

      // 5. Seuil de rentabilité
      const chargesFixes = coutAdmin;
      const margeSurCoutVariable = this.analyseFinanciere.ca - (coutAchat + coutProd + coutVente);
      this.analyseFinanciere.seuilRentabilite = margeSurCoutVariable > 0
        ? (chargesFixes / (margeSurCoutVariable / this.analyseFinanciere.ca)) * 1
        : 0;

      if (this.ongletActif === 'finances') {
        this.$nextTick(() => this.renderChartFinances());
      }
    },
    
    // ============================================================
    // GRAPHIQUES
    // ============================================================
    detruireTousLesCharts() {
      // Étape 1 : arrêter et détruire les charts référencés
      Object.keys(this.charts).forEach(k => {
        if (this.charts[k]) {
          try { this.charts[k].stop(); } catch (e) { /* ignore */ }
          try { this.charts[k].destroy(); } catch (e) { /* ignore */ }
          this.charts[k] = null;
        }
      });
      this.charts = {};

      // Étape 2 : filet de sécurité — détruire les charts orphelins sur les canvas
      const canvasIds = [
        'chartRegimes', 'chartHuile', 'chartTaux', 'chartTauxGlobal',
        'chartTauxFruits', 'chartQualite', 'chartAcidite',
        'chartVentes', 'chartPrixMoyen', 'chartPointsVente', 'chartCA',
        'chartNonSolde', 'chartTopClients',
        'chartStock', 'chartConsosCarburant', 'chartEmissionsUsage',
        'chartFinances', 'chartTresorerie'
      ];
      canvasIds.forEach(id => {
        const canvas = document.getElementById(id);
        if (!canvas) return;
        const existing = Chart.getChart(canvas);
        if (existing) {
          try { existing.stop(); } catch (e) { /* ignore */ }
          try { existing.destroy(); } catch (e) { /* ignore */ }
        }
      });
    },

    async renderOngletActif() {
      this.detruireTousLesCharts();
      await this.$nextTick();
      // Petit délai supplémentaire pour que le navigateur recalcule les dimensions du canvas
      await new Promise(r => setTimeout(r, 50));

      if (this.ongletActif === 'production') await this.renderProduction();
      else if (this.ongletActif === 'ventes') await this.renderVentes();
      else if (this.ongletActif === 'environnement') await this.renderEnvironnement();
      else if (this.ongletActif === 'finances') await this.renderChartFinances();
    },

    couleursAnnees(nb) {
      const base = ['#ED1C24', '#0d6efd', '#28a745', '#ffc107', '#9b59b6'];
      return base.slice(0, nb);
    },

    buildMultiYearDatasets(annees, labelsParAnnee, valueParAnneeEtIdx, label) {
      if (this.modeMultiAnnees === 'superposition') {
        return annees.map((a, idx) => ({
          label: `${label} ${a}`,
          data: labelsParAnnee[a].map((_, i) => valueParAnneeEtIdx(a, i)),
          borderColor: this.couleursAnnees(annees.length)[idx],
          backgroundColor: 'transparent',
          tension: 0.2,
          fill: false,
          borderWidth: 2
        }));
      } else {
        const labels = [];
        const data = [];
        annees.forEach(a => {
          labelsParAnnee[a].forEach((lbl, i) => {
            labels.push(lbl);
            data.push(valueParAnneeEtIdx(a, i));
          });
        });
        return [{ label, data, borderColor: '#ED1C24', backgroundColor: 'rgba(237,28,36,0.1)', tension: 0.2, fill: true }];
      }
    },

    buildLabelsMultiAnnees(annees) {
      if (this.modeMultiAnnees === 'superposition') {
        return Array.from({ length: 12 }, (_, i) => this.genLabelMoisCourt(annees[0], i + 1));
      } else {
        const labels = [];
        annees.slice().sort().forEach(a => {
          for (let m = 1; m <= 12; m++) labels.push(this.genLabelMoisCourt(a, m));
        });
        return labels;
      }
    },

    // ----- PRODUCTION -----
    async renderProduction() {
      const annees = this.anneesSelectionnees.slice().sort();
      if (annees.length === 0) return;
      const labels = this.buildLabelsMultiAnnees(annees);
      const anneeRef = this.anneeSuivi;
      const singleYear = annees.length === 1;

      const donnees = {};
      const donneesCarb = {};
      for (const a of annees) {
        donnees[a] = {
          regimes: Array(12).fill(0), huile: Array(12).fill(0),
          taux: Array(12).fill(0), tauxGlobal: Array(12).fill(0),
          tauxFruits: Array(12).fill(0), qualite: Array(12).fill(0),
          acidite: Array(12).fill(0)
        };
        donneesCarb[a] = { parCarburant: {} };
      }

      const carburantTypes = await db.carburant_types.toArray();
      const mouvementsCarb = await db.carburant_mouvements.toArray();

      for (const a of annees) {
        const semaines = await db.semaines_recolte.toArray();
        const lots = await db.production_lot.toArray();
        const consos = await db.production_consommation.toArray();
        const semaines_prod = await db.semaines_production.toArray();

        // ★ Index pour répartition proportionnelle de l'huile (cohérent avec Production.vue)
        const consosByProd = {};
        for (const c of consos) {
          (consosByProd[c.semaineProdId] = consosByProd[c.semaineProdId] || []).push(c);
        }
        const lotsByProd = {};
        for (const l of lots) {
          (lotsByProd[l.semaineProdId] = lotsByProd[l.semaineProdId] || []).push(l);
        }
        const consosByRecolte = {};
        for (const c of consos) {
          if (c.semaineRecolteId) {
            (consosByRecolte[c.semaineRecolteId] = consosByRecolte[c.semaineRecolteId] || []).push(c);
          }
        }

        for (let m = 1; m <= 12; m++) {
          const debutStr = `${a}-${String(m).padStart(2, '0')}-01`;
          const dernierJour = new Date(a, m, 0).getDate();
          const finStr = `${a}-${String(m).padStart(2, '0')}-${String(dernierJour).padStart(2, '0')}`;

          const rec = semaines.filter(s => s.dateDebut >= debutStr && s.dateDebut <= finStr);
          donnees[a].regimes[m - 1] = rec.reduce((s, r) => s + (r.poidsRegimesTotal || 0), 0);

          const lotsMois = lots.filter(l => l.date >= debutStr && l.date <= finStr);
          const huileMois = lotsMois.reduce((s, l) => s + (l.volumeHuileL || 0), 0);
          donnees[a].huile[m - 1] = huileMois;

          // Fruits pour taux d'extraction huilerie : par semaine de PRODUCTION (lundi)
          const semProdIdsMois = new Set(
            semaines_prod
              .filter(s => s.dateDebut >= debutStr && s.dateDebut <= finStr)
              .map(s => s.id)
          );
          const consoMois = consos.filter(c => semProdIdsMois.has(c.semaineProdId));
          const fruitsExtraction = consoMois.reduce((s, c) => s + (c.fruitsTransformesKg || 0), 0);
          donnees[a].taux[m - 1] = fruitsExtraction ? (huileMois * 0.9 / fruitsExtraction) * 100 : 0;

          // Fruits pour taux de fruit (rendement récolte) : par semaine de RÉCOLTE (lundi)
          const recIdsMois = new Set(rec.map(r => r.id));
          const fruitsHarvest = consos
            .filter(c => recIdsMois.has(c.semaineRecolteId))
            .reduce((s, c) => s + (c.fruitsTransformesKg || 0), 0);
          donnees[a].tauxFruits[m - 1] = donnees[a].regimes[m - 1] ? (fruitsHarvest / donnees[a].regimes[m - 1]) * 100 : 0;

          // ★ Taux global COHÉRENT avec Production.vue :
          //   - Huile attribuée par répartition proportionnelle aux semaines de récolte du mois
          //   - Conversion L → kg (× 0.9)
          let huileAttribueeL = 0;
          for (const r of rec) {
            const consosRec = consosByRecolte[r.id] || [];
            for (const c of consosRec) {
              const prodId = c.semaineProdId;
              const poidsFruit = c.fruitsTransformesKg || 0;
              if (!poidsFruit) continue;
              const consosProd = consosByProd[prodId] || [];
              const totalFruitsProd = consosProd.reduce((s, cc) => s + (cc.fruitsTransformesKg || 0), 0);
              if (!totalFruitsProd) continue;
              const lotsProd = lotsByProd[prodId] || [];
              const huileProdL = lotsProd.reduce((s, l) => s + (l.volumeHuileL || 0), 0);
              huileAttribueeL += (poidsFruit / totalFruitsProd) * huileProdL;
            }
          }
          donnees[a].tauxGlobal[m - 1] = donnees[a].regimes[m - 1]
            ? ((huileAttribueeL * 0.9) / donnees[a].regimes[m - 1]) * 100
            : 0;

          const notesG = lotsMois.map(l => l.noteGout).filter(v => v != null);
          const notesO = lotsMois.map(l => l.noteOdeur).filter(v => v != null);
          const notesC = lotsMois.map(l => l.noteCouleur).filter(v => v != null);
          const acids = lotsMois.map(l => l.tauxAcidite).filter(v => v != null);
          const qualArr = [...notesG, ...notesO, ...notesC];
          donnees[a].qualite[m - 1] = qualArr.length ? qualArr.reduce((x, y) => x + y, 0) / qualArr.length : 0;
          donnees[a].acidite[m - 1] = acids.length ? acids.reduce((x, y) => x + y, 0) / acids.length : 0;

          for (const ct of carburantTypes) {
            const qte = mouvementsCarb
              .filter(mv => mv.carburant_type_id === ct.id && mv.type === 'sortie' && mv.date >= debutStr && mv.date <= finStr)
              .reduce((s, mv) => s + (mv.quantite || 0), 0);
            if (!donneesCarb[a].parCarburant[ct.id]) donneesCarb[a].parCarburant[ct.id] = Array(12).fill(0);
            donneesCarb[a].parCarburant[ct.id][m - 1] = qte;
          }
        }
      }

      // Construit les datasets superposition / suite
      const buildDatasets = (key, label, source) => {
        if (this.modeMultiAnnees === 'superposition') {
          return annees.map((a, idx) => ({
            label: `${label} ${a}`, data: source[a][key],
            borderColor: this.couleursAnnees(annees.length)[idx],
            backgroundColor: 'transparent', tension: 0.2, fill: false
          }));
        }
        const data = [];
        annees.forEach(a => source[a][key].forEach(v => data.push(v)));
        return [{ label, data, borderColor: '#ED1C24', backgroundColor: 'rgba(237,28,36,0.1)', tension: 0.2, fill: true }];
      };

      // Ligne objectif (uniquement pour anneeRef, si année sélectionnée)
      const objectifDataset = (objArr, label, couleur = '#6c757d') => {
        if (!annees.includes(anneeRef)) return null;
        const data = this.modeMultiAnnees === 'superposition'
          ? objArr
          : annees.flatMap(a => a === anneeRef ? objArr : Array(12).fill(null));
        return {
          label, data,
          borderColor: couleur, backgroundColor: 'transparent',
          borderDash: [6, 4], borderWidth: 2, pointRadius: 0, tension: 0, fill: false, yAxisID: 'y'
        };
      };

      const cumulBudgeteDataset = (objArr, label = 'Cumul budgété', couleur = '#adb5bd') => {
        if (!objArr || !annees.includes(anneeRef)) return null;
        let cumul;
        if (this.modeMultiAnnees === 'superposition') {
          cumul = []; let so = 0;
          for (const v of objArr) { so += (v || 0); cumul.push(so); }
        } else {
          cumul = annees.flatMap(a => {
            if (a !== anneeRef) return Array(12).fill(null);
            let so = 0; return objArr.map(v => { so += (v || 0); return so; });
          });
        }
        return {
          type: 'line', label, data: cumul,
          borderColor: couleur, backgroundColor: 'transparent',
          borderDash: [4, 3], borderWidth: 1.5, pointRadius: 0, tension: 0, fill: false, yAxisID: 'y1', order: 0
        };
      };

      // Bar + cumul + objectif sur un même graphique (4 séries : barre réalisé, barre objectif, ligne cumul réalisé, ligne cumul objectif)
      const createBarCumulChart = (canvasId, key, label, objArr, unite = 'volume') => {
        const datasets = [];
        const objSafe = objArr || Array(12).fill(0);
        const fmt = (v) => unite === 'pct' ? `${this.formatVolume(v)} %` : this.formatVolume(v);

        annees.forEach((a, aIdx) => {
          const color = this.couleursAnnees(annees.length)[aIdx];
          const dataReel = donnees[a][key] || Array(12).fill(0);
          const isRef = a === anneeRef;

          // 1) Barre réalisé
          datasets.push({
            label: `${label} réalisé ${a}`, data: dataReel,
            backgroundColor: color, yAxisID: 'y', order: 2
          });

          // 2) Barre objectif (uniquement pour l'année de référence)
          datasets.push({
            label: `Objectif ${a}`, data: isRef ? objSafe : Array(12).fill(null),
            backgroundColor: 'rgba(108,117,125,0.45)', yAxisID: 'y', order: 3
          });

          // 3) Ligne cumul réalisé
          const cumulReel = [];
          let sr = 0;
          for (const v of dataReel) { sr += (v || 0); cumulReel.push(sr); }
          datasets.push({
            type: 'line', label: `Cumul réalisé ${a}`, data: cumulReel,
            borderColor: color, backgroundColor: 'transparent',
            borderWidth: 2, tension: 0.2, fill: false, yAxisID: 'y1', order: 1
          });

          // 4) Ligne cumul objectif (uniquement pour l'année de référence)
          const cumulObj = [];
          let so = 0;
          for (const v of objSafe) { so += (v || 0); cumulObj.push(so); }
          datasets.push({
            type: 'line', label: `Cumul objectif ${a}`, data: isRef ? cumulObj : Array(12).fill(null),
            borderColor: '#6c757d', backgroundColor: 'transparent',
            borderDash: [5, 4], borderWidth: 1.5, pointRadius: 0,
            tension: 0, fill: false, yAxisID: 'y1', order: 0
          });
        });

        this.safeCreateChart(canvasId, {
          type: 'bar',
          data: { labels, datasets },
          options: {
            responsive: true, maintainAspectRatio: false,
            interaction: { mode: 'index', intersect: false },
            plugins: {
              legend: { position: 'top' },
              tooltip: { callbacks: { label: (c) => `${c.dataset.label} : ${fmt(c.raw)}` } }
            },
            scales: {
              y: { position: 'left', beginAtZero: true, title: { display: true, text: unite === 'pct' ? '%' : label }, ticks: { callback: (v) => this.formatVolume(v) } },
              y1: { position: 'right', beginAtZero: true, title: { display: true, text: 'Cumul' }, grid: { drawOnChartArea: false }, ticks: { callback: (v) => this.formatVolume(v) } }
            }
          }
        });
      };

      // Ligne simple + objectif
      const createLineWithObjectif = (canvasId, key, label, objArr, unite = 'pct') => {
        const datasets = buildDatasets(key, label, donnees);
        const objDs = objectifDataset(objArr, `Objectif ${label}`);
        if (objDs) datasets.push(objDs);
        this.safeCreateChart(canvasId, {
          type: 'line',
          data: { labels, datasets },
          options: {
            responsive: true, maintainAspectRatio: false,
            plugins: {
              legend: { position: 'top' },
              tooltip: { callbacks: { label: (c) => `${c.dataset.label} : ${unite === 'pct' ? this.formatVolume(c.raw) + ' %' : this.formatVolume(c.raw)}` } }
            },
            scales: { y: { beginAtZero: true, ticks: { callback: (v) => this.formatVolume(v) } } }
          }
        });
      };

      // 1. Régimes : bar + cumul + objectif
      createBarCumulChart('chartRegimes', 'regimes', 'Régimes (kg)', this.objectifsRegimes, 'volume');
      // 2. Huile : bar + cumul + objectif
      createBarCumulChart('chartHuile', 'huile', 'Huile (L)', this.objectifsHuile, 'volume');
      // 3. Taux global + objectif
      createLineWithObjectif('chartTauxGlobal', 'tauxGlobal', 'Taux global', this.objectifsTauxGlobal, 'pct');
      // 4. Taux fruits + objectif
      createLineWithObjectif('chartTauxFruits', 'tauxFruits', 'Taux fruits', this.objectifsTauxFruits, 'pct');
      // 5. Taux huilerie + objectif
      createLineWithObjectif('chartTaux', 'taux', 'Taux huilerie', this.objectifsTauxExtraction, 'pct');
      // 6. Carburant : 4 séries par carburant (barres réel/objectif + lignes cumul réel/objectif)
      {
        const datasets = [];
        const palette = ['#ED1C24', '#0d6efd', '#28a745', '#ffc107', '#9b59b6', '#17a2b8'];

        carburantTypes.forEach((ct, idx) => {
          const color = palette[idx % palette.length];
          const objArr = this.objectifsConsoParCarburant[ct.id] || Array(12).fill(0);

          annees.forEach((a, aIdx) => {
            const isRef = a === anneeRef;
            const reelAnnee = donneesCarb[a].parCarburant[ct.id] || Array(12).fill(0);

            // 1) Barre réalisé
            datasets.push({
              label: `${ct.nom} réalisé ${a}`, data: reelAnnee,
              backgroundColor: color, yAxisID: 'y', order: 2
            });

            // 2) Barre objectif (uniquement pour l'année de référence)
            datasets.push({
              label: `Objectif ${ct.nom} ${a}`,
              data: isRef ? objArr : Array(12).fill(null),
              backgroundColor: color + '66', yAxisID: 'y', order: 3
            });

            // 3) Ligne cumul réalisé
            const cumulReel = [];
            let sr = 0;
            for (const v of reelAnnee) { sr += (v || 0); cumulReel.push(sr); }
            datasets.push({
              type: 'line', label: `Cumul réalisé ${ct.nom} ${a}`, data: cumulReel,
              borderColor: color, backgroundColor: 'transparent',
              borderWidth: 2, tension: 0.2, fill: false, yAxisID: 'y1', order: 1
            });

            // 4) Ligne cumul objectif (uniquement pour l'année de référence)
            const cumulObj = [];
            let so = 0;
            for (const v of objArr) { so += (v || 0); cumulObj.push(so); }
            datasets.push({
              type: 'line', label: `Cumul objectif ${ct.nom} ${a}`,
              data: isRef ? cumulObj : Array(12).fill(null),
              borderColor: color, backgroundColor: 'transparent',
              borderDash: [4, 3], borderWidth: 1.5, pointRadius: 0,
              tension: 0, fill: false, yAxisID: 'y1', order: 0
            });
          });
        });

        this.safeCreateChart('chartConsosCarburant', {
          type: 'bar',
          data: { labels, datasets },
          options: {
            responsive: true, maintainAspectRatio: false,
            interaction: { mode: 'index', intersect: false },
            plugins: {
              legend: { position: 'top', labels: { boxWidth: 10, font: { size: 10 } } },
              tooltip: { callbacks: { label: (c) => `${c.dataset.label} : ${this.formatVolume(c.raw)} L` } }
            },
            scales: {
              x: { stacked: false },
              y: { stacked: false, beginAtZero: true, ticks: { callback: (v) => this.formatVolume(v) } },
              y1: { position: 'right', beginAtZero: true, title: { display: true, text: 'Cumul (L)' },
                    grid: { drawOnChartArea: false }, ticks: { callback: (v) => this.formatVolume(v) } }
            }
          }
        });
      }
      // 7. Qualité (pas d'objectif)
      createLineWithObjectif('chartQualite', 'qualite', 'Qualité', Array(12).fill(null), 'volume');
      // 8. Acidité + objectif
      createLineWithObjectif('chartAcidite', 'acidite', 'Acidité', this.objectifsAcidite, 'pct');
    },

    // ----- VENTES -----
    async renderVentes() {
      const annees = this.anneesSelectionnees.slice().sort();
      if (annees.length === 0) return;
      const labels = this.buildLabelsMultiAnnees(annees);
      const conditionnements = this.conditionnements;
      const anneeRef = this.anneeSuivi;
      const singleYear = annees.length === 1;

      const donnees = {};
      for (const a of annees) {
        donnees[a] = { volumeParCond: {}, prixParCond: {}, clientsActifs: Array(12).fill(0), ca: Array(12).fill(0), nonSolde: Array(12).fill(0), volumeTotal: Array(12).fill(0) };
        conditionnements.forEach(c => {
          donnees[a].volumeParCond[c.id] = Array(12).fill(0);
          donnees[a].prixParCond[c.id] = Array(12).fill(0);
        });
      }

      for (const a of annees) {
        const ventesMensuelles = await getVentesFactureesMensuelles(a);
        for (let m = 1; m <= 12; m++) {
          const debut = `${a}-${String(m).padStart(2, '0')}-01`;
          const dernierJour = new Date(a, m, 0).getDate();
          const fin = `${a}-${String(m).padStart(2, '0')}-${String(dernierJour).padStart(2, '0')}`;
          const factures = await db.factures.where('date').between(debut, fin, true, true).toArray();
          const facturesValides = factures.filter(f => !f.annulee);
          const v = ventesMensuelles[m - 1];
          donnees[a].ca[m - 1] = this.deviseAffichage === 'CDF' ? v.caCDF : v.caUSD;
          donnees[a].volumeTotal[m - 1] = v.volumeL || 0;
          const ns = await getMontantNonSolde(a, m);
          donnees[a].nonSolde[m - 1] = this.deviseAffichage === 'CDF' ? ns.totalCDF : ns.totalUSD;
          const clientsSet = new Set(facturesValides.map(f => f.clientId).filter(Boolean));
          donnees[a].clientsActifs[m - 1] = clientsSet.size;
          for (const f of facturesValides) {
            if (f.typeFacture === 'autre') continue;
            const lignes = await db.facture_lignes.where('factureId').equals(f.id).toArray();
            for (const l of lignes) {
              if (!l.conditionnementId) continue;
              const cond = conditionnements.find(c => c.id === l.conditionnementId);
              if (!cond) continue;
              donnees[a].volumeParCond[cond.id][m - 1] += l.quantite * cond.capaciteL;
              donnees[a].prixParCond[cond.id][m - 1] += l.prixTotal;
            }
          }
          conditionnements.forEach(c => {
            for (let i = 0; i < 12; i++) {
              const vol = donnees[a].volumeParCond[c.id][i];
              donnees[a].prixParCond[c.id][i] = vol > 0 ? donnees[a].prixParCond[c.id][i] / vol : 0;
            }
          });
        }
      }

      // Helper : 4 séries (barre réalisé, barre objectif, ligne cumul réalisé, ligne cumul objectif)
      const buildBarCumul = (dataArr, objArr, label, unite = 'montant') => {
        const datasets = [];
        const fmtVal = (v) => unite === 'volume' ? this.formatVolume(v) : this.formatMontant(v);
        const objSafe = objArr || Array(12).fill(0);

        annees.forEach((a, aIdx) => {
          const color = this.couleursAnnees(annees.length)[aIdx];
          const dataReel = donnees[a][dataArr.__key] || dataArr;
          const isRef = a === anneeRef;

          datasets.push({
            label: `${label} réalisé ${a}`, data: dataReel,
            backgroundColor: color, yAxisID: 'y', order: 2
          });
          datasets.push({
            label: `Objectif ${a}`, data: isRef ? objSafe : Array(12).fill(null),
            backgroundColor: 'rgba(108,117,125,0.45)', yAxisID: 'y', order: 3
          });

          const cumulReel = [];
          let sr = 0;
          for (const v of dataReel) { sr += (v || 0); cumulReel.push(sr); }
          datasets.push({
            type: 'line', label: `Cumul réalisé ${a}`, data: cumulReel,
            borderColor: color, backgroundColor: 'transparent',
            borderWidth: 2, tension: 0.2, fill: false, yAxisID: 'y1', order: 1
          });

          const cumulObj = [];
          let so = 0;
          for (const v of objSafe) { so += (v || 0); cumulObj.push(so); }
          datasets.push({
            type: 'line', label: `Cumul objectif ${a}`, data: isRef ? cumulObj : Array(12).fill(null),
            borderColor: '#6c757d', backgroundColor: 'transparent',
            borderDash: [5, 4], borderWidth: 1.5, pointRadius: 0,
            tension: 0, fill: false, yAxisID: 'y1', order: 0
          });
        });

        return {
          data: { labels, datasets },
          options: {
            responsive: true, maintainAspectRatio: false,
            interaction: { mode: 'index', intersect: false },
            plugins: {
              legend: { position: 'top' },
              tooltip: { callbacks: { label: (c) => `${c.dataset.label} : ${fmtVal(c.raw)}${unite === 'volume' ? ' L' : ' ' + this.deviseAffichage}` } }
            },
            scales: {
              y: { position: 'left', beginAtZero: true, ticks: { callback: fmtVal } },
              y1: { position: 'right', beginAtZero: true, title: { display: true, text: 'Cumul' }, grid: { drawOnChartArea: false }, ticks: { callback: fmtVal } }
            }
          }
        };
      };

      // 1. CA (bar + cumul + objectif Ventes)
      const caDataRef = annees.length === 1 ? donnees[annees[0]].ca : donnees[annees[0]].ca;
      caDataRef.__key = 'ca';
      this.safeCreateChart('chartCA', { type: 'bar', data: buildBarCumul(caDataRef, this.objectifsVentesCA, 'CA', 'montant').data, options: buildBarCumul(caDataRef, this.objectifsVentesCA, 'CA', 'montant').options });

      // 2. Volume vendu (bar + cumul + objectif VolumeVentes)
      const volDataRef = donnees[annees[0]].volumeTotal;
      volDataRef.__key = 'volumeTotal';
      this.safeCreateChart('chartVentes', { type: 'bar', data: buildBarCumul(volDataRef, this.objectifsVolumeVentes, 'Volume', 'volume').data, options: buildBarCumul(volDataRef, this.objectifsVolumeVentes, 'Volume', 'volume').options });

      // 3. Prix moyen par contenant (une ligne par contenant)
      {
        const datasets = [];
        const palette = ['#ED1C24', '#0d6efd', '#28a745', '#ffc107', '#9b59b6', '#17a2b8'];

        conditionnements.forEach((cond, idx) => {
          const color = palette[idx % palette.length];
          const data = [];
          annees.forEach(a => {
            const arr = donnees[a].prixParCond[cond.id] || Array(12).fill(0);
            arr.forEach(v => data.push(v));
          });
          datasets.push({
            label: `${cond.nom} (${cond.capaciteL}L)`, data,
            borderColor: color, backgroundColor: 'transparent',
            tension: 0.2, fill: false, borderWidth: 2
          });
        });

        // Ligne objectif prix moyen global (référence)
        const objLine = singleYear
          ? this.objectifsPrixMoyenVente
          : annees.flatMap(a => a === anneeRef ? this.objectifsPrixMoyenVente : Array(12).fill(null));
        if (objLine.some(v => v != null)) {
          datasets.push({
            type: 'line', label: 'Objectif prix moyen',
            data: objLine, borderColor: '#6c757d', backgroundColor: 'transparent',
            borderDash: [6, 4], borderWidth: 1.5, pointRadius: 0, fill: false
          });
        }

        this.safeCreateChart('chartPrixMoyen', {
          type: 'line',
          data: { labels, datasets },
          options: {
            responsive: true, maintainAspectRatio: false,
            interaction: { mode: 'index', intersect: false },
            plugins: {
              legend: { position: 'top', labels: { boxWidth: 12 } },
              tooltip: { callbacks: { label: (c) => `${c.dataset.label} : ${this.formatPrix(c.raw, this.deviseAffichage)} ${this.deviseAffichage}/L` } }
            },
            scales: { y: { beginAtZero: true, ticks: { callback: (v) => this.formatPrix(v, this.deviseAffichage) } } }
          }
        });
      }

      // 4. Débiteurs : 3 séries par année
      //    - Barre couleur : nouveaux impayés du mois (factures émises dans le mois)
      //    - Barre verte : encaissements reçus dans le mois sur créances antérieures (en négatif)
      //    - Ligne couleur : encours cumulé à fin de mois
      {
        const fmt = (v) => this.formatMontant(v);

        // Tous les paiements (source = mouvementsCaisse, la seule valide pour ce schéma)
        const tousPaiements = await db.mouvementsCaisse
          .where('type').equals('entree')
          .and(p => p.status === 'validé' && !!p.factureId)
          .toArray();
        const paiementsParFacture = {};
        for (const p of tousPaiements) {
          (paiementsParFacture[p.factureId] = paiementsParFacture[p.factureId] || []).push(p);
        }

        const convertToAff = async (montant, deviseFacture, dateRef) => {
          if (deviseFacture === this.deviseAffichage) return montant;
          const taux = await getTauxPourDate(dateRef);
          return this.deviseAffichage === 'CDF' ? montant * taux : montant / taux;
        };

        const datasets = [];

        for (const [aIdx, a] of annees.entries()) {
          const color = ['#ED1C24', '#0d6efd', '#28a745', '#ffc107', '#9b59b6'][aIdx % 5];

          const debutGlobal = `${a - 1}-01-01`;
          const finGlobal = `${a}-12-31`;
          const factures = (await db.factures.where('date').between(debutGlobal, finGlobal, true, true).toArray())
            .filter(f => !f.annulee);

          // Encours initial au 1er janvier de l'année a (factures N-1 non soldées à fin N-1)
          const finAnneePrec = `${a - 1}-12-31`;
          let encoursCourant = 0;
          for (const f of factures) {
            if (f.date > finAnneePrec) continue;
            const paiementsAvant = (paiementsParFacture[f.id] || []).filter(p => !p.date || p.date <= finAnneePrec);
            const totalPaye = paiementsAvant.reduce((s, p) => s + (p.montant_converti_facture || 0), 0);
            const reste = Math.max(0, (f.totalHT || 0) - totalPaye);
            if (reste > 0.01) encoursCourant += await convertToAff(reste, f.devise, finAnneePrec);
          }

          const nouveaux = [];
          const payesAnciens = [];
          const encours = [];

          for (let m = 1; m <= 12; m++) {
            const debutMois = new Date(a, m - 1, 1).toISOString().slice(0, 10);
            const finMois = new Date(a, m, 0, 23, 59, 59).toISOString().slice(0, 10);

            // 1) Nouveaux impayés du mois
            let nouveauxMois = 0;
            for (const f of factures) {
              if (f.date < debutMois || f.date > finMois) continue;
              const paiementsAvant = (paiementsParFacture[f.id] || []).filter(p => !p.date || p.date <= finMois);
              const totalPaye = paiementsAvant.reduce((s, p) => s + (p.montant_converti_facture || 0), 0);
              const reste = Math.max(0, (f.totalHT || 0) - totalPaye);
              if (reste > 0.01) nouveauxMois += await convertToAff(reste, f.devise, f.date);
            }
            nouveaux.push(nouveauxMois);

            // 2) Encaissements dans le mois sur factures ANTÉRIEURES au mois
            let payesAnciensMois = 0;
            for (const f of factures) {
              if (f.date >= debutMois) continue;
              const paiementsMois = (paiementsParFacture[f.id] || []).filter(p => p.date >= debutMois && p.date <= finMois);
              for (const p of paiementsMois) {
                payesAnciensMois += await convertToAff(p.montant_converti_facture || 0, f.devise, p.date);
              }
            }
            payesAnciens.push(payesAnciensMois);

            // 3) Encours cumulé à fin M
            encoursCourant = Math.max(0, encoursCourant + nouveauxMois - payesAnciensMois);
            encours.push(encoursCourant);
          }

          datasets.push({
            label: `Nouveaux impayés ${a}`, data: nouveaux,
            backgroundColor: color, yAxisID: 'y', order: 2
          });
          datasets.push({
            label: `Encaissements créances antérieures ${a}`,
            data: payesAnciens,
            backgroundColor: '#28a745', yAxisID: 'y', order: 2
          });
          datasets.push({
            type: 'line', label: `Encours cumulé ${a}`, data: encours,
            borderColor: color, backgroundColor: 'transparent',
            borderWidth: 2, tension: 0.2, fill: false, yAxisID: 'y1', order: 1
          });
        }

        this.safeCreateChart('chartNonSolde', {
          type: 'bar',
          data: { labels, datasets },
          options: {
            responsive: true, maintainAspectRatio: false,
            interaction: { mode: 'index', intersect: false },
            plugins: {
              legend: { position: 'top', labels: { boxWidth: 12 } },
              tooltip: {
                callbacks: {
                  label: (c) => `${c.dataset.label} : ${fmt(c.raw)} ${this.deviseAffichage}`
                }
              }
            },
            scales: {
              y: { position: 'left', beginAtZero: true, title: { display: true, text: 'Flux mensuel' }, ticks: { callback: (v) => fmt(v) } },
              y1: { position: 'right', beginAtZero: true, title: { display: true, text: 'Encours cumulé' }, grid: { drawOnChartArea: false }, ticks: { callback: fmt } }
            }
          }
        });
      }

      // 5. Clients actifs (ligne, pas d'objectif)
      {
        const datasets = this.buildMultiYearDatasets(annees, annees.reduce((acc, a) => { acc[a] = Array(12).fill(0); return acc; }, {}), (a, i) => donnees[a].clientsActifs[i], 'Clients actifs');
        this.safeCreateChart('chartPointsVente', {
          type: 'line', data: { labels, datasets },
          options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'top' } }, scales: { y: { beginAtZero: true, ticks: { stepSize: 1 } } } }
        });
      }

      // 6. Top 5 clients
      {
        const anneeRef2 = this.anneeSuivi, moisRef = this.moisKPI + 1;
        const top = await getTopClientsMois(anneeRef2, moisRef, 5);
        const tauxMensuels = await db.taux_change_mensuel.where('annee').equals(anneeRef2).toArray();
        const tauxMois = (tauxMensuels.find(t => t.mois === moisRef)?.taux) || 2500;
        const data = top.map(c => this.deviseAffichage === 'CDF' ? c.caCDF : c.caCDF / tauxMois);
        this.safeCreateChart('chartTopClients', {
          type: 'bar',
          data: { labels: top.map(c => c.nom), datasets: [{ label: 'CA', data, backgroundColor: '#ED1C24' }] },
          options: {
            responsive: true, maintainAspectRatio: false, indexAxis: 'y',
            plugins: { legend: { display: false }, tooltip: { callbacks: { label: (c) => `${this.formatMontant(c.raw)} ${this.deviseAffichage}` } } },
            scales: { x: { beginAtZero: true, ticks: { callback: (v) => this.formatMontant(v) } } }
          }
        });
      }
    },

    // ----- ENVIRONNEMENT -----
    async renderEnvironnement() {
      const annees = this.anneesSelectionnees.slice().sort();
      if (annees.length === 0) return;
      const labels = this.buildLabelsMultiAnnees(annees);
      const anneeRef = this.anneeSuivi;
      const singleYear = annees.length === 1;

      // -------- Stock par site (empilé) --------
      const sites = await db.sites.toArray();
      const capMap = {};
      this.conditionnements.forEach(c => { capMap[c.id] = c.capaciteL || 0; });

      const donneesStock = {};
      for (const a of annees) {
        donneesStock[a] = {};
        sites.forEach(s => { donneesStock[a][s.id] = Array(12).fill(0); });
      }

      for (const a of annees) {
        const mouvements = await db.mouvements.toArray();
        const lignes = await db.mouvement_lignes.toArray();
        const stockParSite = {};
        sites.forEach(s => { stockParSite[s.id] = 0; });
        for (let m = 1; m <= 12; m++) {
          const debut = `${a}-${String(m).padStart(2, '0')}-01`;
          const dernierJour = new Date(a, m, 0).getDate();
          const fin = `${a}-${String(m).padStart(2, '0')}-${String(dernierJour).padStart(2, '0')}`;
          const mvtMois = mouvements.filter(mv => mv.date >= debut && mv.date <= fin);
          for (const mv of mvtMois) {
            const lignesMv = lignes.filter(l => l.mouvementId === mv.id);
            for (const l of lignesMv) {
              const vol = (l.quantite || 0) * (capMap[l.conditionnementId] || 0);
              if (l.siteSource && stockParSite[l.siteSource] !== undefined) stockParSite[l.siteSource] -= vol;
              if (l.siteDestination && stockParSite[l.siteDestination] !== undefined) stockParSite[l.siteDestination] += vol;
            }
          }
          sites.forEach(s => { donneesStock[a][s.id][m - 1] = Math.max(0, stockParSite[s.id]); });
        }
      }

      {
        const datasets = sites.map((s, idx) => {
          const data = [];
          annees.forEach(a => donneesStock[a][s.id].forEach(v => data.push(v)));
          return {
            label: s.nom,
            data,
            backgroundColor: ['#ED1C24', '#0d6efd', '#28a745', '#ffc107', '#9b59b6', '#17a2b8', '#fd7e14'][idx % 7]
          };
        });
        this.safeCreateChart('chartStock', {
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

      // -------- Émissions CO₂ par département (bar + cumul) --------
      {
        // Reconstruire les émissions mensuelles par département
        const carburantTypes = await db.carburant_types.toArray();
        const facteurs = {};
        carburantTypes.forEach(ct => { facteurs[ct.id] = ct.facteur_co2 || 0; });
        const allCarbMvts = await db.carburant_mouvements.toArray();
        const allUsages = await db.carburant_utilisations.toArray();
        const allRegles = await db.regles_emissions_indirectes.toArray();

        const emissionsParMoisDept = {}; // { dept: Array(12) }
        const anneeCible = annees.includes(anneeRef) ? anneeRef : annees[0];

        for (let m = 1; m <= 12; m++) {
          const debut = new Date(anneeCible, m - 1, 1).toISOString().slice(0, 10);
          const fin = new Date(anneeCible, m, 0, 23, 59, 59).toISOString().slice(0, 10);

          allCarbMvts.filter(mv => mv.type === 'sortie' && mv.date >= debut && mv.date <= fin).forEach(mvt => {
            const kg = (mvt.quantite || 0) * (facteurs[mvt.carburant_type_id] || 0);
            const usage = allUsages.find(u => u.id === mvt.utilisation_id) || { departement: 'Non défini' };
            const dep = usage.departement || 'Non défini';
            if (!emissionsParMoisDept[dep]) emissionsParMoisDept[dep] = Array(12).fill(0);
            emissionsParMoisDept[dep][m - 1] += kg;
          });

          for (const regle of allRegles.filter(r => r.actif)) {
            const totalUSD = await this.getTotalDepenseUSD(regle.posteId, anneeCible, m);
            if (!totalUSD) continue;
            let facteur = 0;
            if (regle.methode === 'direct') facteur = regle.facteur_direct || 0;
            else if (regle.methode === 'conversion') {
              const ct = carburantTypes.find(c => c.id === regle.carburant_type_id);
              facteur = (regle.volume_par_usd || 0) * (ct?.facteur_co2 || 0);
            }
            const kg = totalUSD * ((regle.pourcentage || 100) / 100) * facteur;
            const usage = allUsages.find(u => u.id === regle.utilisation_id) || { departement: 'Non défini' };
            const dep = usage.departement || 'Non défini';
            if (!emissionsParMoisDept[dep]) emissionsParMoisDept[dep] = Array(12).fill(0);
            emissionsParMoisDept[dep][m - 1] += kg;
          }
        }

        const deps = Object.keys(emissionsParMoisDept);
        const datasets = [];
        deps.forEach((dep, idx) => {
          datasets.push({
            label: dep,
            data: emissionsParMoisDept[dep],
            backgroundColor: ['#ED1C24', '#0d6efd', '#28a745', '#ffc107', '#9b59b6', '#17a2b8', '#fd7e14'][idx % 7],
            order: 2
          });
        });
        // Cumul total
        const cumulTotal = [];
        let s = 0;
        for (let i = 0; i < 12; i++) {
          let totalMois = 0;
          deps.forEach(d => { totalMois += emissionsParMoisDept[d][i] || 0; });
          s += totalMois;
          cumulTotal.push(s);
        }
        datasets.push({ type: 'line', label: 'Cumul total', data: cumulTotal, borderColor: '#6c757d', backgroundColor: 'transparent', borderDash: [4, 4], borderWidth: 2.5, tension: 0.2, fill: false, yAxisID: 'y1', order: 0, pointRadius: 3, pointBackgroundColor: '#6c757d' });

        this.safeCreateChart('chartEmissionsUsage', {
          type: 'bar',
          data: { labels, datasets },
          options: {
            responsive: true, maintainAspectRatio: false,
            plugins: {
              legend: { position: 'top' },
              tooltip: { callbacks: { label: (c) => `${c.dataset.label} : ${this.formatVolume(c.raw)} kg` } }
            },
            scales: {
              x: { stacked: true },
              y: { stacked: true, beginAtZero: true, title: { display: true, text: 'kg CO₂' }, ticks: { callback: (v) => this.formatVolume(v) } },
              y1: { position: 'right', beginAtZero: true, title: { display: true, text: 'Cumul (kg)' }, grid: { drawOnChartArea: false }, ticks: { callback: (v) => this.formatVolume(v) } }
            }
          }
        });
      }
    },

    // ----- FINANCES -----
    async renderChartFinances() {
      // Chart analyse financière (CA vs coûts vs marges)
      const canvas = document.getElementById('chartFinances');
      if (canvas && canvas.offsetParent !== null) {
        this.safeCreateChart('chartFinances', {
          type: 'bar',
          data: {
            labels: ['CA', 'Achats', 'Production', 'Vente', 'Admin', 'Marge brute', 'Marge nette'],
            datasets: [{
              label: this.deviseAffichage,
              data: [
                this.analyseFinanciere.ca,
                this.analyseFinanciere.coutAchat,
                this.analyseFinanciere.coutProduction,
                this.analyseFinanciere.coutVente,
                this.analyseFinanciere.coutAdmin,
                this.analyseFinanciere.margeBrute,
                this.analyseFinanciere.margeNette
              ],
              backgroundColor: ['#28a745', '#0d6efd', '#fd7e14', '#17a2b8', '#6c757d', '#20c997', '#198754']
            }]
          },
          options: {
            responsive: true, maintainAspectRatio: false, indexAxis: 'y',
            plugins: {
              legend: { display: false },
              tooltip: { callbacks: { label: (c) => `${this.formatMontant(c.raw)} ${this.deviseAffichage}` } }
            },
            scales: { x: { beginAtZero: true, ticks: { callback: (v) => this.formatMontant(v) } } }
          }
        });
      }

      // Chart trésorerie : réalisé jusqu'au mois courant, projeté au-delà
      const canvasT = document.getElementById('chartTresorerie');
      if (canvasT && canvasT.offsetParent !== null) {
        const labels = this.moisNoms;
        const mc = this.moisCourant;

        const encReel = this.tresorerie.fluxParMois.map((f, i) => i < mc ? f.encaissements : null);
        const decReel = this.tresorerie.fluxParMois.map((f, i) => i < mc ? f.decaissements : null);
        const encBud = this.tresorerie.fluxParMois.map((f, i) => i < mc ? null : (f.budgetEncaissements || 0));
        const decBud = this.tresorerie.fluxParMois.map((f, i) => i < mc ? null : (f.budgetDecaissements || 0));

        const soldesReels = [];
        const soldesProj = [];
        let sr = this.tresorerie.soldeInitial;
        let sp = this.tresorerie.soldeInitial;
        for (let i = 0; i < 12; i++) {
          if (i < mc) {
            sr += (this.tresorerie.fluxParMois[i].encaissements - this.tresorerie.fluxParMois[i].decaissements);
            soldesReels.push(sr);
            soldesProj.push(null);
          } else {
            soldesReels.push(null);
            if (i === mc) sp = sr; // la projection démarre au solde réel du dernier mois clos
            sp += ((this.tresorerie.fluxParMois[i].budgetEncaissements || 0) - (this.tresorerie.fluxParMois[i].budgetDecaissements || 0));
            soldesProj.push(sp);
          }
        }

        this.safeCreateChart('chartTresorerie', {
          type: 'bar',
          data: {
            labels,
            datasets: [
              { label: 'Encaissements réels', data: encReel, backgroundColor: '#28a745', yAxisID: 'y', order: 2 },
              { label: 'Décaissements réels', data: decReel, backgroundColor: '#ED1C24', yAxisID: 'y', order: 2 },
              { label: 'Encaissements budgétés', data: encBud, backgroundColor: 'rgba(40,167,69,0.35)', yAxisID: 'y', order: 2 },
              { label: 'Décaissements budgétés', data: decBud, backgroundColor: 'rgba(237,28,36,0.35)', yAxisID: 'y', order: 2 },
              { type: 'line', label: 'Solde réel cumulé', data: soldesReels, borderColor: '#0d6efd', backgroundColor: 'transparent', borderWidth: 2, tension: 0.2, fill: false, yAxisID: 'y1', order: 1 },
              { type: 'line', label: 'Trésorerie projetée', data: soldesProj, borderColor: '#6c757d', backgroundColor: 'transparent', borderDash: [6, 4], borderWidth: 2, tension: 0.2, fill: false, yAxisID: 'y1', order: 0 }
            ]
          },
          options: {
            responsive: true, maintainAspectRatio: false,
            interaction: { mode: 'index', intersect: false },
            plugins: {
              legend: { position: 'top' },
              tooltip: { callbacks: { label: (c) => `${c.dataset.label} : ${this.formatMontant(c.raw)} ${this.deviseAffichage}` } }
            },
            scales: {
              y: { position: 'left', beginAtZero: true, title: { display: true, text: 'Flux' }, ticks: { callback: (v) => this.formatMontant(v) } },
              y1: { position: 'right', beginAtZero: true, title: { display: true, text: 'Solde cumulé' }, grid: { drawOnChartArea: false }, ticks: { callback: (v) => this.formatMontant(v) } }
            }
          }
        });
      }
    },

    // ============================================================
    // EXPORTS
    // ============================================================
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
        try { hiChart.stop(); } catch (err) { /* ignore */ }
        try { hiChart.destroy(); } catch (err) { /* ignore */ }
      } catch (e) {
        console.error(e);
        alert("Erreur export graphique");
      } finally {
        document.body.removeChild(tempCanvas);
      }
    },

    async exporterTableau(elementId, nomFichier) {
      const container = document.getElementById(elementId);
      if (!container) return alert('Élément introuvable');
      const orig = { maxHeight: container.style.maxHeight, overflow: container.style.overflow, height: container.style.height };
      container.style.maxHeight = 'none';
      container.style.overflow = 'visible';
      container.style.height = 'auto';
      try {
        await new Promise(r => setTimeout(r, 300));
        const canvas = await html2canvas(container, { scale: 3, backgroundColor: '#fff', useCORS: true, logging: false });
        const link = document.createElement('a');
        link.download = `${nomFichier}_${this.moisReference}.png`;
        link.href = canvas.toDataURL('image/png', 1.0);
        link.click();
      } catch (e) {
        console.error(e);
      } finally {
        container.style.maxHeight = orig.maxHeight;
        container.style.overflow = orig.overflow;
        container.style.height = orig.height;
      }
    },

    exporterTableauCSV(elementId, nomFichier) {
      const container = document.getElementById(elementId);
      if (!container) return alert('Élément introuvable');
      const table = container.tagName === 'TABLE' ? container : container.querySelector('table');
      if (!table) return alert('Aucun tableau');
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
        if (s.includes(';') || s.includes('"') || s.includes('\n')) return '"' + s.replace(/"/g, '""') + '"';
        return s;
      };
      const csv = padded.map(row => row.map(escape).join(';')).join('\n');
      const blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8;' });
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.download = `${nomFichier}_${this.moisReference}.csv`;
      link.click();
    }
  }
};
</script>

<style scoped>
.sticky-header {
  position: sticky;
  top: 0;
  z-index: 20;
  background: #f4f7fc;
  padding-top: 0.5rem;
  padding-bottom: 0.5rem;
}

/* KPI cards */
.kpi-card {
  background: #fff;
  border-radius: 12px;
  padding: 1.25rem;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.06);
  display: flex;
  flex-direction: column;
  transition: transform 0.2s, box-shadow 0.2s;
}
.kpi-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.1);
}
.kpi-header {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  color: #6c757d;
  font-weight: 600;
  font-size: 0.9rem;
  margin-bottom: 0.75rem;
}
.kpi-icon {
  font-size: 1.3rem;
}
.kpi-header .badge {
  font-size: 0.65rem;
  padding: 0.2rem 0.5rem;
}
.kpi-main {
  display: flex;
  align-items: baseline;
  gap: 0.35rem;
  margin-bottom: 0.35rem;
}
.kpi-value {
  font-size: 1.85rem;
  font-weight: 700;
  color: #212529;
  line-height: 1;
}
.kpi-unit {
  font-size: 0.85rem;
  color: #6c757d;
  font-weight: 500;
}
.kpi-target {
  font-size: 0.8rem;
  color: #6c757d;
  margin-bottom: 0.75rem;
}
.kpi-line {
  display: grid;
  grid-template-columns: 1fr 55px;
  align-items: center;
  gap: 0.4rem;
  font-size: 0.75rem;
  margin-top: auto;
  padding-top: 0.75rem;
  border-top: 1px solid #f1f3f5;
}
.kpi-bar-wrapper {
  height: 8px;
  background: #e9ecef;
  border-radius: 4px;
  overflow: hidden;
}
.kpi-bar-fill {
  height: 100%;
  border-radius: 4px;
  transition: width 0.4s ease;
}
.kpi-line-pct {
  text-align: right;
  font-weight: 600;
  color: #495057;
}

/* Onglets dashboard */
.dashboard-tabs {
  background: #fff;
  padding: 0.4rem;
  border-radius: 12px;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.05);
  gap: 0.25rem;
  display: flex;
  flex-wrap: wrap;
}
.dashboard-tabs .nav-link {
  border-radius: 8px;
  color: #495057;
  font-weight: 500;
  padding: 0.6rem 1.1rem;
  border: none;
  transition: background 0.15s, color 0.15s;
}
.dashboard-tabs .nav-link:hover {
  background: #f1f3f5;
  color: #212529;
}
.dashboard-tabs .nav-link.active {
  background: #ED1C24;
  color: #fff;
}

/* Cases à cocher pour les années */
.annee-checkbox {
  display: inline-flex;
  align-items: center;
  gap: 0.3rem;
  padding: 0.3rem 0.75rem;
  border-radius: 20px;
  border: 1.5px solid #dee2e6;
  background: #fff;
  font-size: 0.85rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.15s;
  user-select: none;
}
.annee-checkbox:hover {
  border-color: #ED1C24;
}
.annee-checkbox input {
  display: none;
}
.annee-checkbox input:checked + span {
  color: #ED1C24;
  font-weight: 700;
}
.annee-checkbox:has(input:checked) {
  border-color: #ED1C24;
  background: rgba(237, 28, 36, 0.08);
}

/* Graphiques */
.chart-wrapper {
  position: relative;
  height: 250px;
  width: 100%;
}
.chart-wrapper canvas {
  max-height: 100% !important;
  max-width: 100% !important;
}

/* Boutons d'export sur card-header rouges */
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
/* ===== KPI bars et % plus visibles ===== */
.kpi-line {
  display: flex;
  align-items: center;
  gap: 12px;
}
.kpi-bar-wrapper {
  height: 20px !important;
  min-width: 110px;
  background: #e9ecef;
  border-radius: 10px;
  overflow: hidden;
  flex: 1;
}
.kpi-bar-fill {
  height: 100% !important;
  border-radius: 10px;
  transition: width 0.4s ease;
}
.kpi-line-pct {
  font-size: 1.3rem !important;
  font-weight: 700;
  min-width: 68px;
  text-align: right;
  color: #212529;
}
</style>