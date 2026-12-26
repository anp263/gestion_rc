<template>
    <div class="container-fluid">
        <div class="d-flex justify-content-between align-items-center mb-4">
            <h2 class="mb-0" style="color: #ED1C24;">Budgets</h2>
            <div class="btn-group" role="group">
                <button type="button" class="btn"
                    :class="deviseAffichage === 'USD' ? 'btn-primary' : 'btn-outline-secondary'"
                    @click="changerDevise('USD')">USD ($)</button>
                <button type="button" class="btn"
                    :class="deviseAffichage === 'CDF' ? 'btn-primary' : 'btn-outline-secondary'"
                    @click="changerDevise('CDF')">CDF (FC)</button>
            </div>
        </div>

        <ul class="nav nav-tabs">
            <li class="nav-item">
                <a class="nav-link" :class="{ active: onglet === 'suivi' }" href="#"
                    @click.prevent="onglet = 'suivi'">� Suivi budgétaire</a>
            </li>
            <li class="nav-item">
                <a class="nav-link" :class="{ active: onglet === 'tresorerie' }" href="#"
                    @click.prevent="onglet = 'tresorerie'">� Trésorerie</a>
            </li>

            <li class="nav-item">
                <a class="nav-link" :class="{ active: onglet === 'manuel' }" href="#"
                    @click.prevent="onglet = 'manuel'">📝 Écritures manuelles</a>
            </li>
        </ul>


        <!-- ==================== ONGLET ÉCRITURES MANUELLES ==================== -->
        <div v-show="onglet === 'manuel'" class="mt-3">
            <div class="d-flex justify-content-between align-items-center mb-3 flex-wrap gap-2">
                <div class="d-flex align-items-center gap-2 flex-wrap">
                    <h5 class="mb-0"><i class="bi bi-journal-text"></i> Écritures manuelles ({{ anneeSuivi }})</h5>
                    <select v-model="anneeSuivi" class="form-select form-select-sm w-auto">
                        <option v-for="a in anneesDisponibles" :key="a" :value="a">{{ a }}</option>
                    </select>
                    <span class="badge bg-secondary">{{ ecrituresManuellesAnnee.length }} écriture(s)</span>
                </div>
                <button class="btn btn-success btn-sm" @click="ouvrirModalEcritureManuelle()">
                    <i class="bi bi-plus-circle"></i> Nouvelle écriture
                </button>
            </div>
            <div class="alert alert-info py-2 small">
                <i class="bi bi-info-circle"></i>
                Les écritures manuelles n'impactent <strong>aucune caisse</strong>. Elles sont directement validées et intégrées aux rapports financiers.
            </div>
            <div class="card">
                <div class="card-body p-0">
                    <div class="table-responsive">
                        <table class="table table-sm table-hover mb-0">
                            <thead class="table-light">
                                <tr>
                                    <th>Date</th>
                                    <th>Type</th>
                                    <th>Poste</th>
                                    <th>Désignation</th>
                                    <th class="text-end">Montant</th>
                                    <th>Devise</th>
                                    <th>Sous-budget</th>
                                    <th>Justificatif</th>
                                    <th style="width: 100px;">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                <tr v-for="e in ecrituresManuellesAnnee" :key="e.id">
                                    <td>{{ formatDate(e.date) }}</td>
                                    <td>
                                        <span class="badge" :class="e.type === 'entree' ? 'bg-success' : 'bg-danger'">
                                            {{ e.type === 'entree' ? 'Entrée' : 'Sortie' }}
                                        </span>
                                    </td>
                                    <td>{{ e.posteBudgetaire || '-' }}</td>
                                    <td>{{ e.designation || '-' }}</td>
                                    <td class="text-end">{{ formatMontant(e.montant, e.devise) }}</td>
                                    <td>{{ e.devise }}</td>
                                    <td>
                                        <span v-if="e.sousBudgetId" class="badge bg-primary">{{ (sousBudgets.find(sb => sb.id === e.sousBudgetId) || {}).nom || '?' }}</span>
                                        <span v-else class="text-muted small">Non attribué</span>
                                    </td>
                                    <td>{{ e.justificatif || '-' }}</td>
                                    <td>
                                        <button class="btn btn-sm btn-warning me-1" @click="ouvrirModalEcritureManuelle(e)" title="Modifier">
                                            <i class="bi bi-pencil"></i>
                                        </button>
                                        <button class="btn btn-sm btn-danger" @click="supprimerEcritureManuelle(e.id)" title="Supprimer">
                                            <i class="bi bi-trash"></i>
                                        </button>
                                    </td>
                                </tr>
                                <tr v-if="ecrituresManuellesAnnee.length === 0">
                                    <td colspan="9" class="text-center text-muted py-4">Aucune écriture manuelle pour {{ anneeSuivi }}.</td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
            <!-- Modal Écriture manuelle -->
            <div v-if="showModalEcritureManuelle" class="modal" style="display: block; background: rgba(0,0,0,0.5);">
                <div class="modal-dialog modal-lg">
                    <div class="modal-content">
                        <div class="modal-header">
                            <h5 class="modal-title">{{ ecritureManuelleEnEdition ? 'Modifier' : 'Nouvelle' }} écriture manuelle</h5>
                            <button type="button" class="btn-close" @click="showModalEcritureManuelle = false"></button>
                        </div>
                        <div class="modal-body">
                            <div class="row g-3">
                                <div class="col-md-4">
                                    <label class="form-label">Date *</label>
                                    <input type="date" class="form-control" v-model="ecritureManuelleForm.date" required>
                                </div>
                                <div class="col-md-4">
                                    <label class="form-label">Type *</label>
                                    <select class="form-select" v-model="ecritureManuelleForm.type">
                                        <option value="entree">Entrée</option>
                                        <option value="sortie">Sortie</option>
                                    </select>
                                </div>
                                <div class="col-md-4">
                                    <label class="form-label">Devise *</label>
                                    <select class="form-select" v-model="ecritureManuelleForm.devise">
                                        <option value="CDF">CDF</option>
                                        <option value="USD">USD</option>
                                    </select>
                                </div>
                                <div class="col-md-6">
                                    <label class="form-label">Poste budgétaire *</label>
                                    <select class="form-select" v-model="ecritureManuelleForm.posteBudgetaire" @change="autoFillSousBudgetManuelle" required>
                                        <option value="">-- Sélectionner --</option>
                                        <option v-for="p in postesBudgetaires.filter(p => p.type === ecritureManuelleForm.type && p.actif && !p.systeme || (p.nom && p.nom.startsWith('Salaire - ') && p.type === ecritureManuelleForm.type))" :key="p.id" :value="p.nom">{{ p.nom }}</option>
                                    </select>
                                </div>
                                <div class="col-md-6">
                                    <label class="form-label">Sous-budget</label>
                                    <select class="form-select" v-model="ecritureManuelleForm.sousBudgetId">
                                        <option value="">-- Non attribué --</option>
                                        <option v-for="sb in sousBudgetsActifs" :key="sb.id" :value="sb.id">{{ sb.nom }}</option>
                                    </select>
                                </div>
                                <div class="col-md-6">
                                    <label class="form-label">Désignation *</label>
                                    <input type="text" class="form-control" v-model="ecritureManuelleForm.designation" placeholder="ex: Amortissement camion" required>
                                </div>
                                <div class="col-md-6">
                                    <label class="form-label">Montant *</label>
                                    <input type="number" step="0.01" class="form-control" v-model.number="ecritureManuelleForm.montant" required>
                                </div>
                                <div class="col-md-6">
                                    <label class="form-label">Justificatif</label>
                                    <input type="text" class="form-control" v-model="ecritureManuelleForm.justificatif" placeholder="N° pièce, référence...">
                                </div>
                                <div class="col-md-6">
                                    <label class="form-label">Commentaire</label>
                                    <input type="text" class="form-control" v-model="ecritureManuelleForm.commentaire">
                                </div>
                            </div>
                        </div>
                        <div class="modal-footer">
                            <button class="btn btn-secondary" @click="showModalEcritureManuelle = false">Annuler</button>
                            <button class="btn btn-primary" @click="enregistrerEcritureManuelle">Enregistrer</button>
                        </div>
                    </div>
                </div>
            </div>
        </div>

        <!-- ==================== ONGLET SUIVI ==================== -->
        <div v-show="onglet === 'suivi'" class="mt-3">
            <div class="d-flex justify-content-between align-items-center mb-3 flex-wrap gap-2">
                <div class="d-flex align-items-center gap-2 flex-wrap">
                    <h5 class="mb-0"><i class="bi bi-speedometer2"></i> Tableau de bord budgétaire</h5>
                    <div class="btn-group btn-group-sm ms-2" role="group">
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
                    <select v-if="vueKPI === 'mois'" v-model.number="moisKPI" class="form-select form-select-sm w-auto">
                        <option v-for="(nom, idx) in moisNomsComplets" :key="idx" :value="idx">{{ nom }}</option>
                    </select>
                    <span class="text-muted ms-2">
                        <small v-if="vueKPI === 'mois'">Mois : {{ moisNomsComplets[moisKPI] }}</small>
                        <small v-else-if="vueKPI === 'cumul'">Cumul jusqu'à : {{ moisNomsComplets[moisKPI] }}</small>
                        <small v-else>Total annuel</small>
                    </span>
                    <select v-model="sousBudgetSuiviId" class="form-select form-select-sm w-auto ms-2" title="Filtrer par sous-budget">
                        <option value="">Tous les budgets</option>
                        <option value="non_attribue">Non attribué</option>
                        <option v-for="sb in sousBudgetsActifs" :key="sb.id" :value="sb.id">{{ sb.nom }}</option>
                    </select>
                </div>
                <div class="d-flex gap-2 align-items-center">
                    <select v-model="anneeSuivi" class="form-select form-select-sm w-auto">
                        <option v-for="a in anneesDisponibles" :key="a" :value="a">{{ a }}</option>
                    </select>
                    <select v-model="versionBudgetSuiviId" class="form-select form-select-sm w-auto"
                            @change="localStorage.setItem('budget_suivi_' + anneeSuivi, versionBudgetSuiviId); chargerRealises()" title="Version du budget de référence">
                        <option value="last">Dernière version enregistrée</option>
                        <option v-for="v in versionsBudgetSuivi" :key="v.version" :value="v.version">
                            {{ v.estBase ? '⭐ ' : '' }}V{{ v.version }} - {{ v.nom }} ({{ formatDate(v.date_creation) }})
                        </option>
                    </select>
                    <div class="btn-group btn-group-sm" role="group">
                        <button class="btn btn-outline-primary" @click="exporterTableau('suivi-budget-table', 'suivi_budget_' + vueKPI)" title="Exporter en PNG">
                            <i class="bi bi-file-earmark-image"></i>
                        </button>
                        <button class="btn btn-outline-primary" @click="exporterTableauCSV('suivi-budget-table', 'suivi_budget_' + vueKPI)" title="Exporter en CSV">
                            <i class="bi bi-filetype-csv"></i>
                        </button>
                    </div>
                </div>
            </div>

            <div class="row mb-4" id="suivi-budget-table">
                <div class="col-md-3 mb-3">
                    <div class="card kpi-card h-100">
                        <div class="card-body">
                            <div class="d-flex justify-content-between align-items-start">
                                <div>
                                    <h6 class="text-muted mb-2">
                                        CA réalisé / prévu
                                        <span class="badge bg-secondary ms-1">{{ vueKPIFullLabel }}</span>
                                    </h6>
                                    <h3 class="mb-1">{{ formatMontant(kpiRevenusRealise, deviseAffichage) }}</h3>
                                    <small class="text-muted">sur {{ formatMontant(kpiRevenusPrevu, deviseAffichage) }}</small>
                                </div>
                                <div class="kpi-icon" :class="getPourcentageClassRevenus(kpiPctRevenus)"><i class="bi bi-graph-up-arrow"></i></div>
                            </div>
                            <div class="progress mt-3" style="height: 8px;">
                                <div class="progress-bar" :class="getBarClassRevenus(kpiPctRevenus)"
                                    :style="{ width: Math.min(kpiPctRevenus, 100) + '%' }"></div>
                            </div>
                            <div class="text-end mt-1"><strong>{{ kpiPctRevenus }}%</strong></div>
                        </div>
                    </div>
                </div>
                <div class="col-md-3 mb-3">
                    <div class="card kpi-card h-100">
                        <div class="card-body">
                            <div class="d-flex justify-content-between align-items-start">
                                <div>
                                    <h6 class="text-muted mb-2">
                                        Dépenses réalisées / prévues
                                        <span class="badge bg-secondary ms-1">{{ vueKPIFullLabel }}</span>
                                    </h6>
                                    <h3 class="mb-1">{{ formatMontant(kpiDepensesRealise, deviseAffichage) }}</h3>
                                    <small class="text-muted">sur {{ formatMontant(kpiDepensesPrevu, deviseAffichage) }}</small>
                                </div>
                                <div class="kpi-icon" :class="getPourcentageClassDepenses(kpiPctDepenses)"><i class="bi bi-cash-coin"></i></div>
                            </div>
                            <div class="progress mt-3" style="height: 8px;">
                                <div class="progress-bar" :class="getBarClassDepenses(kpiPctDepenses)"
                                    :style="{ width: Math.min(kpiPctDepenses, 100) + '%' }"></div>
                            </div>
                            <div class="text-end mt-1"><strong>{{ kpiPctDepenses }}%</strong></div>
                        </div>
                    </div>
                </div>
                <div class="col-md-3 mb-3">
                    <div class="card kpi-card h-100">
                        <div class="card-body">
                            <div class="d-flex justify-content-between align-items-start">
                                <div>
                                    <h6 class="text-muted mb-2">
                                        Variation de trésorerie
                                        <span class="badge bg-secondary ms-1">{{ vueKPIFullLabel }}</span>
                                    </h6>
                                    <h3 class="mb-1" :class="kpiVariation >= 0 ? 'text-success' : 'text-danger'">
                                        {{ formatMontant(kpiVariation, deviseAffichage) }}
                                    </h3>
                                    <small class="text-muted">Prévu : {{ formatMontant(kpiVariationPrevue, deviseAffichage) }}</small>
                                </div>
                                <div class="kpi-icon" :class="kpiVariation >= 0 ? 'bg-success text-white' : 'bg-danger text-white'"><i class="bi bi-wallet2"></i></div>
                            </div>
                        </div>
                    </div>
                </div>
                <div class="col-md-3 mb-3">
                    <div class="card kpi-card h-100"
                        :class="kpiPostesEnDepassement.length > 0 ? 'border-danger' : 'border-success'">
                        <div class="card-body">
                            <div class="d-flex justify-content-between align-items-start">
                                <div>
                                    <h6 class="text-muted mb-2">
                                        Postes en dépassement
                                        <span class="badge bg-secondary ms-1">{{ vueKPIFullLabel }}</span>
                                    </h6>
                                    <h3 class="mb-1" :class="kpiPostesEnDepassement.length > 0 ? 'text-danger' : 'text-success'">
                                        {{ kpiPostesEnDepassement.length }}
                                    </h3>
                                    <small class="text-muted">sur {{ postesDepenses.length }} postes</small>
                                </div>
                                <div class="kpi-icon" :class="kpiPostesEnDepassement.length > 0 ? 'bg-danger text-white' : 'bg-success text-white'"><i class="bi bi-exclamation-triangle"></i></div>
                            </div>
                            <div v-if="kpiPostesEnDepassement.length > 0" class="mt-2">
                                <small class="text-danger">
                                    <span v-for="(p, i) in kpiPostesEnDepassement.slice(0, 3)" :key="p.id">
                                        {{ p.nom }}<span v-if="i < Math.min(kpiPostesEnDepassement.length, 3) - 1">, </span>
                                    </span>
                                    <span v-if="kpiPostesEnDepassement.length > 3">...</span>
                                </small>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div class="row mb-4">
                <div class="col-md-6 mb-3">
                    <div class="card h-100" id="card-chart-ca">
                        <div class="card-header d-flex justify-content-between align-items-center">
                            <span><i class="bi bi-graph-up"></i> Évolution du CA</span>
                            <button class="btn btn-sm btn-light" @click="exporterGraphique('chartCA', 'Évolution du CA', 'chart_ca')" title="Exporter en PNG">
                                <i class="bi bi-download"></i>
                            </button>
                        </div>
                        <div class="card-body"><div class="chart-wrapper"><canvas id="chartCA"></canvas></div></div>
                    </div>
                </div>
                <div class="col-md-6 mb-3">
                    <div class="card h-100" id="card-chart-depenses">
                        <div class="card-header d-flex justify-content-between align-items-center">
                            <span><i class="bi bi-graph-down"></i> Évolution des dépenses</span>
                            <button class="btn btn-sm btn-light" @click="exporterGraphique('chartDepenses', 'Évolution des dépenses', 'chart_depenses')" title="Exporter en PNG">
                                <i class="bi bi-download"></i>
                            </button>
                        </div>
                        <div class="card-body"><div class="chart-wrapper"><canvas id="chartDepenses"></canvas></div></div>
                    </div>
                </div>
            </div>

            <div class="card" id="card-synthese">
                <div class="card-header d-flex justify-content-between align-items-center">
                    <span><i class="bi bi-table"></i> Synthèse annuelle par poste</span>
                    <div class="d-flex gap-2 align-items-center">
                        <span class="badge bg-success">≤100%</span>
                        <span class="badge bg-warning text-dark">100-110%</span>
                        <span class="badge bg-danger">>110%</span>
                        <div class="btn-group btn-group-sm" role="group">
                            <button class="btn btn-light" @click="exporterTableau('card-synthese', 'synthese_annuelle')" title="Exporter en PNG">
                                <i class="bi bi-file-earmark-image"></i>
                            </button>
                            <button class="btn btn-light" @click="exporterTableauCSV('card-synthese', 'synthese_annuelle')" title="Exporter en CSV">
                                <i class="bi bi-filetype-csv"></i>
                            </button>
                        </div>
                    </div>
                </div>
                <div class="card-body p-0">
                    <div class="table-responsive">
                        <table class="table table-hover mb-0">
                            <thead class="table-light">
                                <tr>
                                    <th>Type</th><th>Poste</th>
                                    <th class="text-end">Prévu annuel</th>
                                    <th class="text-end">Réalisé annuel</th>
                                    <th class="text-end">Écart</th>
                                    <th class="text-center">%</th>
                                    <th style="width: 200px;">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                <template v-for="poste in postesBudgetaires" :key="poste.id">
                                    <tr>
                                        <td>
                                            <span v-if="poste.type === 'entree'" class="badge bg-success"><i class="bi bi-arrow-up"></i> Revenu</span>
                                            <span v-else class="badge bg-warning text-dark"><i class="bi bi-arrow-down"></i> Dépense</span>
                                        </td>
                                        <td class="fw-bold">{{ poste.nom }}</td>
                                        <td class="text-end">{{ formatMontant(totalPrevisionParPoste[poste.id] || 0, deviseAffichage) }}</td>
                                        <td class="text-end">{{ formatMontant(totalRealiseParPoste[poste.id] || 0, deviseAffichage) }}</td>
                                        <td class="text-end" :class="getEcartClass(poste, totalRealiseParPoste[poste.id], totalPrevisionParPoste[poste.id])">
                                            {{ formatMontant((totalRealiseParPoste[poste.id] || 0) - (totalPrevisionParPoste[poste.id] || 0), deviseAffichage) }}
                                        </td>
                                        <td class="text-center">
                                            <span class="badge"
                                                :class="poste.type === 'entree' ? getPourcentageClassRevenus(pourcentageTotalParPoste[poste.id]) : getPourcentageClassDepenses(pourcentageTotalParPoste[poste.id])">
                                                {{ pourcentageTotalParPoste[poste.id] || 0 }}%
                                            </span>
                                        </td>
                                        <td>
                                            <div class="d-flex gap-1">
                                                <button class="btn btn-sm btn-outline-primary" @click="voirDetailPoste(poste)" title="Détail mensuel">
                                                    <i class="bi bi-eye"></i> Détail
                                                </button>
                                                <button class="btn btn-sm btn-outline-secondary" @click="voirMouvementsPoste(poste)" title="Voir tous les mouvements">
                                                    <i class="bi bi-list-ul"></i> Mouvements
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                </template>
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>

        <!-- Modal détail poste -->
        <div v-if="posteEnDetail" class="modal" style="display: block; background: rgba(0,0,0,0.5);">
            <div class="modal-dialog modal-lg">
                <div class="modal-content">
                    <div class="modal-header">
                        <h5 class="modal-title">
                            Détail mensuel : {{ posteEnDetail.nom }}
                            <span v-if="posteEnDetail.type === 'entree'" class="badge bg-success ms-2">Revenu</span>
                            <span v-else class="badge bg-warning text-dark ms-2">Dépense</span>
                        </h5>
                        <button type="button" class="btn-close" @click="posteEnDetail = null"></button>
                    </div>
                    <div class="modal-body p-0">
                        <div class="table-responsive" id="modal-detail-poste">
                        <table class="table table-sm mb-0">
                            <thead class="table-light">
                                <tr><th>Mois</th><th class="text-end">Prévu</th><th class="text-end">Réalisé</th><th class="text-end">Écart</th><th class="text-center">%</th></tr>
                            </thead>
                            <tbody>
                                <tr v-for="(nom, idx) in moisNomsComplets" :key="idx"
                                    :class="posteEnDetail.type === 'sortie' && pourcentagePosteMois[posteEnDetail.id]?.[idx] > 110 ? 'table-danger' : ''">
                                    <td>{{ nom }}</td>
                                    <td class="text-end">{{ formatMontant(previsionParPosteMois[posteEnDetail.id]?.[idx] || 0, deviseAffichage) }}</td>
                                    <td class="text-end">{{ formatMontant(realiseParPosteMois[posteEnDetail.id]?.[idx] || 0, deviseAffichage) }}</td>
                                    <td class="text-end" :class="getEcartClass(posteEnDetail, realiseParPosteMois[posteEnDetail.id]?.[idx], previsionParPosteMois[posteEnDetail.id]?.[idx])">
                                        {{ formatMontant((realiseParPosteMois[posteEnDetail.id]?.[idx] || 0) - (previsionParPosteMois[posteEnDetail.id]?.[idx] || 0), deviseAffichage) }}
                                    </td>
                                    <td class="text-center">
                                        <span class="badge"
                                            :class="posteEnDetail.type === 'entree' ? getPourcentageClassRevenus(pourcentagePosteMois[posteEnDetail.id]?.[idx]) : getPourcentageClassDepenses(pourcentagePosteMois[posteEnDetail.id]?.[idx])">
                                            {{ pourcentagePosteMois[posteEnDetail.id]?.[idx] || 0 }}%
                                        </span>
                                    </td>
                                </tr>
                                <tr class="table-primary fw-bold">
                                    <td>TOTAL</td>
                                    <td class="text-end">{{ formatMontant(totalPrevisionParPoste[posteEnDetail.id] || 0, deviseAffichage) }}</td>
                                    <td class="text-end">{{ formatMontant(totalRealiseParPoste[posteEnDetail.id] || 0, deviseAffichage) }}</td>
                                    <td class="text-end">{{ formatMontant((totalRealiseParPoste[posteEnDetail.id] || 0) - (totalPrevisionParPoste[posteEnDetail.id] || 0), deviseAffichage) }}</td>
                                    <td class="text-center">
                                        <span class="badge"
                                            :class="posteEnDetail.type === 'entree' ? getPourcentageClassRevenus(pourcentageTotalParPoste[posteEnDetail.id]) : getPourcentageClassDepenses(pourcentageTotalParPoste[posteEnDetail.id])">
                                            {{ pourcentageTotalParPoste[posteEnDetail.id] || 0 }}%
                                        </span>
                                    </td>
                                </tr>
                            </tbody>
                        </table>
                        </div>
                    </div>
                    <div class="modal-footer">
                        <div class="btn-group btn-group-sm" role="group">
                            <button class="btn btn-outline-secondary" @click="exporterTableau('modal-detail-poste', 'detail_' + posteEnDetail.nom)" title="Exporter en PNG">
                                <i class="bi bi-file-earmark-image"></i>
                            </button>
                            <button class="btn btn-outline-secondary" @click="exporterTableauCSV('modal-detail-poste', 'detail_' + posteEnDetail.nom)" title="Exporter en CSV">
                                <i class="bi bi-filetype-csv"></i>
                            </button>
                        </div>
                        <button class="btn btn-outline-secondary" @click="voirMouvementsPoste(posteEnDetail)">
                            <i class="bi bi-list-ul"></i> Voir les mouvements
                        </button>
                        <button class="btn btn-secondary" @click="posteEnDetail = null">Fermer</button>
                    </div>
                </div>
            </div>
        </div>

        <!-- Modal liste des mouvements du poste -->
        <div v-if="mouvementsPosteEnDetail" class="modal" style="display: block; background: rgba(0,0,0,0.5);">
            <div class="modal-dialog modal-xl">
                <div class="modal-content">
                    <div class="modal-header">
                        <h5 class="modal-title">
                            Mouvements : {{ mouvementsPosteEnDetail.nom }}
                            <span v-if="mouvementsPosteEnDetail.type === 'entree'" class="badge bg-success ms-2">Revenu</span>
                            <span v-else class="badge bg-warning text-dark ms-2">Dépense</span>
                            <span class="badge bg-secondary ms-2">{{ anneeSuivi }}</span>
                        </h5>
                        <button type="button" class="btn-close" @click="fermerMouvementsPoste"></button>
                    </div>
                    <div class="modal-body">
                        <div class="row mb-3 g-2">
                            <div class="col-md-4">
                                <label class="form-label small mb-1">Recherche</label>
                                <input type="text" class="form-control form-control-sm"
                                    v-model="rechercheMouvement"
                                    placeholder="Rechercher dans la désignation, justificatif...">
                            </div>
                            <div class="col-md-3">
                                <label class="form-label small mb-1">Filtrer par mois</label>
                                <select class="form-select form-select-sm" v-model="filtreMoisMouvement">
                                    <option value="">Tous les mois</option>
                                    <option v-for="(nom, idx) in moisNomsComplets" :key="idx" :value="idx">{{ nom }}</option>
                                </select>
                            </div>
                            <div class="col-md-3">
                                <label class="form-label small mb-1">Source</label>
                                <select class="form-select form-select-sm" v-model="filtreSourceMouvement">
                                    <option value="">Toutes les sources</option>
                                    <option value="Caisse">Caisse</option>
                                    <option value="Banque">Banque</option>
                                    <option value="Manuelle">Manuelle</option>
                                </select>
                            </div>
                            <div class="col-md-2 d-flex align-items-end">
                                <button class="btn btn-sm btn-outline-secondary w-100" @click="reinitialiserFiltresMouvements">
                                    <i class="bi bi-x-circle"></i> Réinitialiser
                                </button>
                            </div>
                        </div>

                        <div class="d-flex justify-content-between align-items-center mb-2">
                            <small class="text-muted">
                                {{ mouvementsPosteFiltresTries.length }} mouvement(s) ·
                                Total (CDF) : <strong>{{ formatMontant(totalMouvementsPosteCDF, 'CDF') }}</strong>
                                · Total ({{ deviseAffichage }}) : <strong>{{ formatMontant(totalMouvementsPosteDevise, deviseAffichage) }}</strong>
                            </small>
                            <div class="btn-group btn-group-sm" role="group">
                                <button class="btn btn-outline-secondary" @click="exporterTableau('modal-mouvements-table', 'mouvements_' + mouvementsPosteEnDetail.nom)" title="Exporter en PNG">
                                    <i class="bi bi-file-earmark-image"></i>
                                </button>
                                <button class="btn btn-outline-secondary" @click="exporterTableauCSV('modal-mouvements-table', 'mouvements_' + mouvementsPosteEnDetail.nom)" title="Exporter en CSV">
                                    <i class="bi bi-filetype-csv"></i>
                                </button>
                            </div>
                        </div>

                        <div class="table-responsive" style="max-height: 55vh;" id="modal-mouvements-table">
                            <table class="table table-sm table-hover mb-0">
                                <thead class="table-light sticky-top">
                                    <tr>
                                        <th @click="triMouvementsPoste('date')" style="cursor: pointer; width: 100px;">
                                            Date
                                            <i v-if="triMouvementsPosteCol === 'date'"
                                                :class="triMouvementsPosteOrdre === 'asc' ? 'bi bi-arrow-up' : 'bi bi-arrow-down'"></i>
                                        </th>
                                        <th @click="triMouvementsPoste('source')" style="cursor: pointer; width: 90px;">Source</th>
                                        <th @click="triMouvementsPoste('designation')" style="cursor: pointer;">Désignation</th>
                                        <th @click="triMouvementsPoste('justificatif')" style="cursor: pointer;">Justificatif</th>
                                        <th style="width: 100px;">Devise d'origine</th>
                                        <th @click="triMouvementsPoste('montant')" style="cursor: pointer; width: 130px; text-align: right;">Montant d'origine</th>
                                        <th style="width: 100px; text-align: right;">Taux de change</th>
                                        <th style="width: 140px; text-align: right;" class="bg-primary text-white">Montant {{ deviseAffichage }}</th>
                                        <th style="width: 90px;"></th>
                                    </tr>
                                </thead>
                                <tbody>
                                    <tr v-for="m in mouvementsPosteFiltresTries" :key="m.id">
                                        <td>{{ formatDate(m.date) }}</td>
                                        <td>
                                            <span class="badge"
                                                :class="m.source === 'Caisse' ? 'bg-primary' : (m.source === 'Banque' ? 'bg-info text-dark' : 'bg-secondary')">
                                                {{ m.source }}
                                            </span>
                                        </td>
                                        <td>{{ m.designation || '-' }}</td>
                                        <td>{{ m.justificatif || '-' }}</td>
                                        <td>{{ m.devise }}</td>
                                        <td class="text-end">{{ formatMontant(m.montant, m.devise) }}</td>
                                        <td class="text-end">{{ formatMontant(m.taux, 'CDF') }}</td>
                                        <td class="text-end fw-bold text-primary">
                                            {{ deviseAffichage === 'CDF' ? formatMontant(m.montantCDF, 'CDF') : formatMontant(m.montantUSD, 'USD') }}
                                        </td>
                                        <td>
                                            <button class="btn btn-sm btn-outline-warning" @click="ouvrirModalReclassement(m)" title="Reclasser (poste + sous-budget)">
                                                <i class="bi bi-arrow-left-right"></i>
                                            </button>
                                        </td>
                                    </tr>
                                    <tr v-if="mouvementsPosteFiltresTries.length === 0">
                                        <td colspan="8" class="text-center text-muted py-3">Aucun mouvement</td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>
                    </div>
                    <div class="modal-footer">
                        <button class="btn btn-secondary" @click="fermerMouvementsPoste">Fermer</button>
                    </div>
                </div>
            </div>
        </div>

        <!-- Modal Reclassement -->
        <div v-if="showModalReclassement" class="modal" style="display: block; background: rgba(0,0,0,0.5);">
            <div class="modal-dialog">
                <div class="modal-content">
                    <div class="modal-header">
                        <h5 class="modal-title">Reclasser le mouvement</h5>
                        <button type="button" class="btn-close" @click="showModalReclassement = false"></button>
                    </div>
                    <div class="modal-body">
                        <div class="alert alert-info py-2 small">
                            <i class="bi bi-info-circle"></i>
                            Le flux de trésorerie (montant, date, type, caisse) n'est <strong>pas modifié</strong>. Seuls le poste budgétaire et le sous-budget changent.
                        </div>
                        <div v-if="reclassementForm.source !== 'banque'" class="mb-3">
                            <label class="form-label">Poste budgétaire</label>
                            <select class="form-select" v-model="reclassementForm.posteBudgetaire">
                                <option v-for="p in postesBudgetaires" :key="p.id" :value="p.nom">{{ p.nom }}</option>
                            </select>
                        </div>
                        <div v-else class="mb-3">
                            <label class="form-label">Poste budgétaire</label>
                            <select class="form-select" v-model="reclassementForm.posteId">
                                <option v-for="p in postesBudgetaires" :key="p.id" :value="p.id">{{ p.nom }}</option>
                            </select>
                        </div>
                        <div class="mb-3">
                            <label class="form-label">Sous-budget</label>
                            <select class="form-select" v-model="reclassementForm.sousBudgetId">
                                <option value="">-- Non attribué --</option>
                                <option v-for="sb in sousBudgetsActifs" :key="sb.id" :value="sb.id">{{ sb.nom }}</option>
                            </select>
                        </div>
                    </div>
                    <div class="modal-footer">
                        <button class="btn btn-secondary" @click="showModalReclassement = false">Annuler</button>
                        <button class="btn btn-primary" @click="enregistrerReclassement">Enregistrer</button>
                    </div>
                </div>
            </div>
        </div>

        <!-- ==================== ONGLET TRÉSORERIE ==================== -->
        <div v-show="onglet === 'tresorerie'" class="mt-3">
            <div class="card mb-3" id="card-tresorerie-global">
                <div class="card-header d-flex justify-content-between align-items-center flex-wrap">
                    <span><i class="bi bi-cash-stack"></i> Évolution de la trésorerie</span>
                    <div class="d-flex gap-2 align-items-center">
                        <button class="btn btn-sm btn-light" @click="exporterGraphique('chartTresorerie', 'Évolution de la trésorerie', 'tresorerie')" title="Exporter le graphique en PNG">
                            <i class="bi bi-download"></i>
                        </button>
                        <button class="btn btn-sm btn-light" @click="exporterElement('card-tresorerie-global', 'tresorerie_globale')" title="Exporter toute la carte en PNG">
                            <i class="bi bi-camera"></i>
                        </button>
                    </div>
                </div>
                <div class="card-body">
                    <div class="row mb-3 align-items-end">
                        <div class="col-md-2">
                            <label>Année</label>
                            <select v-model="anneeTreso" class="form-select" @change="reinitialiserTresorerie">
                                <option v-for="a in anneesDisponibles" :key="a" :value="a">{{ a }}</option>
                            </select>
                        </div>
                        <div class="col-md-5">
                            <label>Budget de référence</label>
                            <select v-model="versionBudgetTresoId" class="form-select w-auto" @change="localStorage.setItem('budget_treso_' + anneeTreso, versionBudgetTresoId); reinitialiserTresorerie()">
                                <option value="last">Dernière version enregistrée</option>
                                <option v-for="v in versionsBudgetTreso" :key="v.version" :value="v.version">
                                    {{ v.estBase ? '⭐ ' : '' }}V{{ v.version }} - {{ v.nom }} ({{ formatDate(v.date_creation) }})
                                </option>
                            </select>
                        </div>
                        <div class="col-md-5 text-end">
                            <button class="btn btn-outline-secondary" @click="showConfigSolde = !showConfigSolde">
                                <i class="bi bi-gear"></i> Ajuster le solde initial ({{ formatMontant(soldeInitialTreso, deviseAffichage) }} {{ deviseAffichage }})
                            </button>
                        </div>
                    </div>
                    
                    <!-- Panneau caché pour ajuster le solde -->
                    <div v-if="showConfigSolde" class="row mb-3 align-items-center bg-light p-3 rounded border">
                        <div class="col-md-6">
                            <label>Solde au 1ᵉʳ janvier ({{ deviseAffichage }})</label>
                            <div class="input-group">
                                <input type="text" class="form-control"
                                    :value="formatMontant(soldeInitialTreso, deviseAffichage)"
                                    :readonly="!modeManuelSoldeInitial"
                                    @input="formatInputBudget($event)"
                                    @blur="updateSoldeInitial($event.target.value)">
                                <button class="btn btn-outline-secondary" type="button"
                                    @click="modeManuelSoldeInitial = !modeManuelSoldeInitial">
                                    <i :class="modeManuelSoldeInitial ? 'bi bi-arrow-counterclockwise' : 'bi bi-pencil'"></i>
                                </button>
                            </div>
                            <small class="text-muted" v-if="modeManuelSoldeInitial">Valeur saisie manuellement</small>
                            <small class="text-muted" v-else-if="soldeInitialAutoCalcule !== null">Solde calculé au 31/12/{{ anneeTreso-1 }}</small>
                            <div v-if="messageSoldeInitial" class="text-warning mt-1">
                                <i class="bi bi-exclamation-triangle"></i> {{ messageSoldeInitial }}
                            </div>
                        </div>
                        <div class="col-md-6">
                            <button class="btn btn-outline-primary" @click="recalculerSoldeInitial">
                                <i class="bi bi-arrow-repeat"></i> Recalculer
                            </button>
                        </div>
                    </div>

                    <div class="row mb-3">
                        <div class="col-md-3">
                            <div class="card border-primary">
                                <div class="card-body py-2">
                                    <small class="text-muted">Solde début d'année</small>
                                    <h5 class="mb-0 text-primary">{{ formatMontant(soldeInitialTreso, deviseAffichage) }}</h5>
                                </div>
                            </div>
                        </div>
                        <div class="col-md-3">
                            <div class="card border-success">
                                <div class="card-body py-2">
                                    <small class="text-muted">Solde réel actuel</small>
                                    <h5 class="mb-0 text-success">
                                        {{ soldeActuel !== null ? formatMontant(soldeActuel, deviseAffichage) : '—' }}
                                    </h5>
                                </div>
                            </div>
                        </div>
                        <div class="col-md-3">
                            <div class="card border-info">
                                <div class="card-body py-2">
                                    <small class="text-muted">Solde projeté fin d'année</small>
                                    <h5 class="mb-0 text-info">{{ formatMontant(soldeFinalProjete, deviseAffichage) }}</h5>
                                </div>
                            </div>
                        </div>
                        <div class="col-md-3">
                            <div class="card" :class="ecartProjection >= 0 ? 'border-success' : 'border-danger'">
                                <div class="card-body py-2">
                                    <small class="text-muted">Écart vs budget initial</small>
                                    <h5 class="mb-0" :class="ecartProjection >= 0 ? 'text-success' : 'text-danger'">
                                        {{ formatMontant(ecartProjection, deviseAffichage) }}
                                        <small class="text-muted fs-6 ms-1">({{ ecartProjection >= 0 ? 'meilleur' : 'moins bon' }})</small>
                                    </h5>
                                    <small class="text-muted">
                                        Projeté : {{ formatMontant(soldeFinalProjete, deviseAffichage) }}
                                        · Budget : {{ formatMontant(soldeFinalBudgetPur, deviseAffichage) }}
                                    </small>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div class="row mb-3">
                        <div class="col-md-12" id="card-chart-tresorerie">
                            <div class="legende-tresorerie">
                                <span><i class="bi bi-circle-fill" style="color:#28a745;"></i> Réel (passé)</span>
                                <span><i class="bi bi-circle-fill" style="color:#0d6efd;"></i> Projeté (futur)</span>
                            </div>
                            <div class="chart-wrapper" style="height: 300px;">
                                <canvas id="chartTresorerie"></canvas>
                            </div>
                        </div>
                    </div>

                    <div class="table-responsive" id="card-table-tresorerie">
                        <table class="table table-bordered table-sm align-middle">
                            <thead>
                                <tr class="table-light">
                                    <th rowspan="2" class="align-middle">Mois</th>
                                    <th colspan="2" class="text-center bg-success text-white">Revenus</th>
                                    <th colspan="2" class="text-center bg-danger text-white">Dépenses</th>
                                    <th rowspan="2" class="text-end align-middle">Solde fin</th>
                                    <th rowspan="2" class="text-end align-middle">Variation</th>
                                </tr>
                                <tr class="table-light">
                                    <th class="text-end">Prévu</th>
                                    <th class="text-end">Réalisé</th>
                                    <th class="text-end">Prévu</th>
                                    <th class="text-end">Réalisé</th>
                                </tr>
                            </thead>
                            <tbody>
                                <tr v-for="(mois, idx) in moisNomsComplets" :key="idx"
                                    :class="soldesTreso[idx]?.statut === 'futur' ? 'table-info' : ''">
                                    <td>
                                        {{ mois }}
                                        <span v-if="soldesTreso[idx]?.statut === 'futur'" class="badge bg-info text-dark ms-1">Projeté</span>
                                    </td>
                                    <td class="text-end">{{ formatMontant(soldesTreso[idx]?.flux?.revenusPrevus || 0, deviseAffichage) }}</td>
                                    <td class="text-end">
                                        <span v-if="soldesTreso[idx]?.flux?.revenusReels !== null && soldesTreso[idx]?.flux?.revenusReels !== undefined">
                                            {{ formatMontant(soldesTreso[idx].flux.revenusReels, deviseAffichage) }}
                                        </span>
                                        <span v-else class="text-muted">—</span>
                                    </td>
                                    <td class="text-end">{{ formatMontant(soldesTreso[idx]?.flux?.depensesPrevues || 0, deviseAffichage) }}</td>
                                    <td class="text-end">
                                        <span v-if="soldesTreso[idx]?.flux?.depensesReelles !== null && soldesTreso[idx]?.flux?.depensesReelles !== undefined">
                                            {{ formatMontant(soldesTreso[idx].flux.depensesReelles, deviseAffichage) }}
                                        </span>
                                        <span v-else class="text-muted">—</span>
                                    </td>
                                    <td class="text-end fw-bold"
                                        :class="[soldesTreso[idx]?.statut === 'futur' ? 'solde-futur' : 'solde-passe', (soldesTreso[idx]?.soldeContinu || 0) >= 0 ? 'text-success' : 'text-danger']">
                                        {{ formatMontant(soldesTreso[idx]?.soldeContinu || 0, deviseAffichage) }}
                                    </td>
                                    <td class="text-end"
                                        :class="((soldesTreso[idx]?.soldeContinu || 0) - (soldesTreso[idx]?.soldeDebut || 0)) >= 0 ? 'text-success' : 'text-danger'">
                                        {{ formatMontant((soldesTreso[idx]?.soldeContinu || 0) - (soldesTreso[idx]?.soldeDebut || 0), deviseAffichage) }}
                                    </td>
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
import html2canvas from 'html2canvas';
import Chart from 'chart.js/auto';
import { getMouvementsBudget } from '../utils/financeUtils';

export default {
    name: 'Budget',
    data() {
        const maintenant = new Date();
        return {
            onglet: ['suivi', 'tresorerie'].includes(this.$route?.query?.tab) ? this.$route.query.tab : 'suivi',
            deviseAffichage: 'CDF',
            anneesDisponibles: [2024, 2025, 2026, 2027, 2028, 2029, 2030],
            anneeBudget: maintenant.getFullYear(),
            anneeSuivi: maintenant.getFullYear(),
            anneeTreso: maintenant.getFullYear(),
            moisNoms: ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Juin', 'Juil', 'Aoû', 'Sep', 'Oct', 'Nov', 'Déc'],
            moisNomsComplets: ['Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin', 'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'],
            postesBudgetaires: [],
            budgetData: {},
            ecrituresManuelles: [],
            showModalEcritureManuelle: false,
            ecritureManuelleEnEdition: null,
            ecritureManuelleForm: {
                id: null, date: new Date().toISOString().slice(0,10),
                type: 'sortie', posteBudgetaire: '', designation: '',
                montant: 0, devise: 'CDF', justificatif: '',
                sousBudgetId: '', commentaire: ''
            },
            showModalReclassement: false,
            reclassementForm: { mouvementId: null, source: '', posteBudgetaire: '', posteId: null, sousBudgetId: '' },
            tauxMensuels: Array(12).fill(2500),
            versions: [],
            showHistorique: false,
            saveAsBase: false,
            versionBudgetEditee: null,
            showSaveModal: false,
            saveForm: { nom: '', date: new Date().toISOString().slice(0, 10), estBase: false },
            vueKPI: 'mois',
            moisKPI: maintenant.getMonth(),

            sousBudgets: [],
            sousBudgetSuiviId: '',
            repartitionsAnneeSuivi: [],
            previsionParPosteMois: {},
            realiseParPosteMois: {},
            pourcentagePosteMois: {},
            totalPrevisionParPoste: {},
            totalRealiseParPoste: {},
            pourcentageTotalParPoste: {},
            posteEnDetail: null,

            mouvementsPosteEnDetail: null,
            mouvementsPoste: [],
            rechercheMouvement: '',
            filtreMoisMouvement: '',
            filtreSourceMouvement: '',
            triMouvementsPosteCol: 'date',
            triMouvementsPosteOrdre: 'desc',

            modeManuelSoldeInitial: false,
            showConfigSolde: false,
            soldeInitialAutoCalcule: null,
            soldeInitialSaisi: 0,
            soldesTreso: [],
            messageSoldeInitial: '',
            tauxJanvierTreso: 1000,
            versionsBudgetSuivi: [],
            versionsBudgetTreso: [],
            versionBudgetSuiviId: '',
            versionBudgetTresoId: '',

            chartCA: null,
            chartDepenses: null,
            chartTresorerie: null,
        };
    },
    computed: {
        postesDepenses() { return this.postesBudgetaires.filter(p => p.type === 'sortie'); },
        postesRevenus() { return this.postesBudgetaires.filter(p => p.type === 'entree'); },

        vueKPILabel() {
            if (this.vueKPI === 'mois') return this.moisNoms[this.moisKPI];
            if (this.vueKPI === 'cumul') return 'Cumul';
            return 'Année';
        },
        sousBudgetsActifs() {
            return [...this.sousBudgets]
                .filter(sb => sb.actif !== false)
                .sort((a, b) => (Number(a.ordre) || 0) - (Number(b.ordre) || 0) || (a.nom || '').localeCompare(b.nom || ''));
        },
        sousBudgetFilterLabel() {
            if (!this.sousBudgetSuiviId) return '';
            if (this.sousBudgetSuiviId === 'non_attribue') return 'Non attribué';
            const sb = this.sousBudgets.find(s => s.id === this.sousBudgetSuiviId);
            return sb ? sb.nom : '';
        },
        vueKPIFullLabel() {
            const base = this.vueKPILabel;
            const sb = this.sousBudgetFilterLabel;
            return sb ? `${base} · ${sb}` : base;
        },

        kpiRevenusRealise() {
            if (this.vueKPI === 'mois') return this.totalRevenusRealiseMoisAffichage[this.moisKPI] || 0;
            if (this.vueKPI === 'cumul') return this.totalRevenusRealiseMoisAffichage.slice(0, this.moisKPI + 1).reduce((a, b) => a + b, 0);
            return this.totalRevenusRealiseAffichage;
        },
        kpiRevenusPrevu() {
            if (this.vueKPI === 'mois') return this.totalRevenusPrevisionMoisAffichage[this.moisKPI] || 0;
            if (this.vueKPI === 'cumul') return this.totalRevenusPrevisionMoisAffichage.slice(0, this.moisKPI + 1).reduce((a, b) => a + b, 0);
            return this.totalRevenusPrevisionAffichage;
        },
        kpiPctRevenus() {
            const prev = this.kpiRevenusPrevu;
            return prev === 0 ? 0 : Math.round((this.kpiRevenusRealise / prev) * 100);
        },
        kpiDepensesRealise() {
            if (this.vueKPI === 'mois') return this.totalDepensesRealiseMoisAffichage[this.moisKPI] || 0;
            if (this.vueKPI === 'cumul') return this.totalDepensesRealiseMoisAffichage.slice(0, this.moisKPI + 1).reduce((a, b) => a + b, 0);
            return this.totalDepensesRealiseAffichage;
        },
        kpiDepensesPrevu() {
            if (this.vueKPI === 'mois') return this.totalDepensesPrevisionMoisAffichage[this.moisKPI] || 0;
            if (this.vueKPI === 'cumul') return this.totalDepensesPrevisionMoisAffichage.slice(0, this.moisKPI + 1).reduce((a, b) => a + b, 0);
            return this.totalDepensesPrevisionAffichage;
        },
        kpiPctDepenses() {
            const prev = this.kpiDepensesPrevu;
            return prev === 0 ? 0 : Math.round((this.kpiDepensesRealise / prev) * 100);
        },
        kpiVariation() { return this.kpiRevenusRealise - this.kpiDepensesRealise; },
        kpiVariationPrevue() { return this.kpiRevenusPrevu - this.kpiDepensesPrevu; },
        kpiPostesEnDepassement() {
            const result = [];
            for (const p of this.postesBudgetaires) {
                if (p.type !== 'sortie') continue;
                let prev, real;
                if (this.vueKPI === 'mois') {
                    prev = this.previsionParPosteMois[p.id]?.[this.moisKPI] || 0;
                    real = this.realiseParPosteMois[p.id]?.[this.moisKPI] || 0;
                } else if (this.vueKPI === 'cumul') {
                    prev = (this.previsionParPosteMois[p.id] || []).slice(0, this.moisKPI + 1).reduce((a, b) => a + b, 0);
                    real = (this.realiseParPosteMois[p.id] || []).slice(0, this.moisKPI + 1).reduce((a, b) => a + b, 0);
                } else {
                    prev = this.totalPrevisionParPoste[p.id] || 0;
                    real = this.totalRealiseParPoste[p.id] || 0;
                }
                if (prev > 0 && real > prev * 1.1) result.push(p);
            }
            return result;
        },

        mouvementsPosteFiltresTries() {
            let result = [...this.mouvementsPoste];
            if (this.rechercheMouvement) {
                const r = this.rechercheMouvement.toLowerCase();
                result = result.filter(m =>
                    (m.designation || '').toLowerCase().includes(r) ||
                    (m.justificatif || '').toLowerCase().includes(r) ||
                    (m.commentaire || '').toLowerCase().includes(r)
                );
            }
            if (this.filtreMoisMouvement !== '') {
                result = result.filter(m => new Date(m.date).getMonth() === parseInt(this.filtreMoisMouvement));
            }
            if (this.filtreSourceMouvement) {
                result = result.filter(m => m.source === this.filtreSourceMouvement);
            }
            const col = this.triMouvementsPosteCol;
            const ordre = this.triMouvementsPosteOrdre;
            result.sort((a, b) => {
                let valA = a[col], valB = b[col];
                if (col === 'date') { valA = new Date(valA); valB = new Date(valB); }
                else if (col === 'montant') { valA = parseFloat(valA) || 0; valB = parseFloat(valB) || 0; }
                else { valA = (valA || '').toString().toLowerCase(); valB = (valB || '').toString().toLowerCase(); }
                if (ordre === 'asc') return valA > valB ? 1 : -1;
                return valA < valB ? 1 : -1;
            });
            return result;
        },
        totalMouvementsPosteCDF() {
            return this.mouvementsPosteFiltresTries.reduce((s, m) => s + (m.montantCDF || 0), 0);
        },
        totalMouvementsPosteDevise() {
            if (this.deviseAffichage === 'CDF') return this.totalMouvementsPosteCDF;
            return this.mouvementsPosteFiltresTries.reduce((s, m) => s + (m.montantUSD || 0), 0);
        },
        ecrituresManuellesAnnee() {
            if (!this.ecrituresManuelles.length) return [];
            const prefix = String(this.anneeSuivi);
            return this.ecrituresManuelles
                .filter(e => (e.date || '').startsWith(prefix))
                .sort((a, b) => new Date(b.date) - new Date(a.date));
        },

        soldeInitialTreso() {
            if (this.modeManuelSoldeInitial) return this.soldeInitialSaisi;
            const baseCDF = this.soldeInitialAutoCalcule || 0;
            if (this.deviseAffichage === 'CDF') return baseCDF;
            return baseCDF / (this.tauxJanvierTreso || 1000);
        },
        soldeActuel() {
            if (!this.soldesTreso.length) return null;
            for (let i = 11; i >= 0; i--) {
                const s = this.soldesTreso[i];
                if (s?.flux?.revenusReels !== null && s?.flux?.revenusReels !== undefined) {
                    return s.soldeContinu;
                }
            }
            return this.soldeInitialTreso;
        },
        soldeFinalProjete() {
            if (!this.soldesTreso.length) return 0;
            return this.soldesTreso[this.soldesTreso.length - 1]?.soldeContinu || 0;
        },
        soldeFinalBudgetPur() {
            let solde = this.soldeInitialTreso;
            for (let m = 0; m < 12; m++) {
                const s = this.soldesTreso[m];
                if (s?.flux) solde += s.flux.revenusPrevus - s.flux.depensesPrevues;
            }
            return solde;
        },
        ecartProjection() { return this.soldeFinalProjete - this.soldeFinalBudgetPur; },

        totalDepensesMoisAffichage() {
            const totalCDF = Array(12).fill(0);
            for (let p of this.postesBudgetaires.filter(p => p.type === 'sortie')) {
                const arr = this.budgetData[p.id] || Array(12).fill(0);
                for (let i = 0; i < 12; i++) totalCDF[i] += arr[i];
            }
            if (this.deviseAffichage === 'CDF') return totalCDF;
            return totalCDF.map((val, idx) => val / (this.tauxMensuels[idx] || 2500));
        },
        totalRevenusMoisAffichage() {
            const totalCDF = Array(12).fill(0);
            for (let p of this.postesBudgetaires.filter(p => p.type === 'entree')) {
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

        totalDepensesPrevisionMoisAffichage() {
            const total = Array(12).fill(0);
            for (let p of this.postesBudgetaires.filter(p => p.type === 'sortie')) {
                const arr = this.previsionParPosteMois[p.id] || Array(12).fill(0);
                for (let i = 0; i < 12; i++) total[i] += arr[i];
            }
            return total;
        },
        totalDepensesRealiseMoisAffichage() {
            const total = Array(12).fill(0);
            for (let p of this.postesBudgetaires.filter(p => p.type === 'sortie')) {
                const arr = this.realiseParPosteMois[p.id] || Array(12).fill(0);
                for (let i = 0; i < 12; i++) total[i] += arr[i];
            }
            return total;
        },
        totalRevenusPrevisionMoisAffichage() {
            const total = Array(12).fill(0);
            for (let p of this.postesBudgetaires.filter(p => p.type === 'entree')) {
                const arr = this.previsionParPosteMois[p.id] || Array(12).fill(0);
                for (let i = 0; i < 12; i++) total[i] += arr[i];
            }
            return total;
        },
        totalRevenusRealiseMoisAffichage() {
            const total = Array(12).fill(0);
            for (let p of this.postesBudgetaires.filter(p => p.type === 'entree')) {
                const arr = this.realiseParPosteMois[p.id] || Array(12).fill(0);
                for (let i = 0; i < 12; i++) total[i] += arr[i];
            }
            return total;
        },
        totalDepensesPrevisionAffichage() { return this.totalDepensesPrevisionMoisAffichage.reduce((a, b) => a + b, 0); },
        totalDepensesRealiseAffichage() { return this.totalDepensesRealiseMoisAffichage.reduce((a, b) => a + b, 0); },
        totalRevenusPrevisionAffichage() { return this.totalRevenusPrevisionMoisAffichage.reduce((a, b) => a + b, 0); },
        totalRevenusRealiseAffichage() { return this.totalRevenusRealiseMoisAffichage.reduce((a, b) => a + b, 0); },
        pourcentageTotalDepenses() {
            const prev = this.totalDepensesPrevisionAffichage;
            return prev === 0 ? 0 : Math.round((this.totalDepensesRealiseAffichage / prev) * 100);
        },
        pourcentageTotalRevenus() {
            const prev = this.totalRevenusPrevisionAffichage;
            return prev === 0 ? 0 : Math.round((this.totalRevenusRealiseAffichage / prev) * 100);
        },
    },
    watch: {
        anneeBudget() {
            this.chargerPostes();
            this.chargerBudget();
            this.chargerTauxMensuels();
            this.$nextTick(() => this.rafraichirTousLesInputs());
        },
        anneeSuivi() { this.chargerPostesSuivi(); },
        sousBudgetSuiviId() { this.chargerRealises(); },
        anneeTreso() { this.reinitialiserTresorerie(); },
        deviseAffichage(newVal, oldVal) {
            this.$nextTick(() => this.rafraichirTousLesInputs());
            if (this.modeManuelSoldeInitial && oldVal && newVal !== oldVal) {
                const taux = this.tauxJanvierTreso || 1000;
                if (oldVal === 'CDF' && newVal === 'USD') this.soldeInitialSaisi = this.soldeInitialSaisi / taux;
                else if (oldVal === 'USD' && newVal === 'CDF') this.soldeInitialSaisi = this.soldeInitialSaisi * taux;
            }
            this.chargerPostesSuivi();
            this.reinitialiserTresorerie();
        },
        onglet(val) {
            // ✅ Reflète l'onglet dans l'URL (replace → pas d'entrée d'historique)
            if (this.$route.query.tab !== val) {
                this.$router.replace({ query: { ...this.$route.query, tab: val } });
            }
            this.detruireCharts();
            if (val === 'manuel') this.chargerEcrituresManuelles();
            setTimeout(() => {
                if (val === 'suivi') this.renderSuiviCharts();
                else if (val === 'tresorerie') this.renderChartTresorerie();
            }, 300); // Laisse le temps à Vue d'afficher le canvas
        },
        tauxMensuels: {
            deep: true,
            handler() {
                this.$nextTick(() => this.rafraichirTousLesInputs());
            }
        },
        budgetData: {
            deep: true,
            handler() {
                this.$nextTick(() => this.rafraichirTousLesInputs());
            }
        }
    },
    async mounted() {
        await this.chargerPostes();
        await this.chargerBudget();
        await this.chargerTauxMensuels();
        await this.chargerSousBudgets();
        await this.chargerRepartitionsSuivi();
        await this.chargerPostesSuivi();
        await this.chargerEcrituresManuelles();
        await this.reinitialiserTresorerie();
        this.$nextTick(() => this.rafraichirTousLesInputs());
    },
    beforeUnmount() { this.detruireCharts(); },
    methods: {
        detruireCharts() {
            [this.chartCA, this.chartDepenses, this.chartTresorerie].forEach(chart => {
                if (chart) {
                    try { chart.stop(); } catch (e) { /* ignore */ }
                    try { chart.destroy(); } catch (e) { /* ignore */ }
                }
            });
            this.chartCA = null;
            this.chartDepenses = null;
            this.chartTresorerie = null;
        },

        safeCreateChart(canvasId, config) {
            const canvas = document.getElementById(canvasId);
            if (!canvas || !canvas.isConnected || canvas.offsetParent === null || canvas.offsetWidth === 0) return null;
            const existing = Chart.getChart(canvas);
            if (existing) {
                try { existing.stop(); } catch (e) { /* ignore */ }
                try { existing.destroy(); } catch (e) { /* ignore */ }
            }
            const ctx = canvas.getContext('2d');
            if (!ctx) return null;
            try {
                // Désactive les animations : évite l'erreur "ctx is null" lors des changements rapides
                if (!config.options) config.options = {};
                config.options.animation = false;
                const chart = new Chart(ctx, config);
                if (canvasId === 'chartCA') this.chartCA = chart;
                else if (canvasId === 'chartDepenses') this.chartDepenses = chart;
                else if (canvasId === 'chartTresorerie') this.chartTresorerie = chart;
                return chart;
            } catch (e) {
                console.warn('Erreur création chart', canvasId, e);
                return null;
            }
        },
        formatMontant(montant, devise) {
            if (montant === undefined || montant === null || isNaN(montant)) montant = 0;
            return new Intl.NumberFormat('fr-FR', {
                useGrouping: true,
                maximumFractionDigits: 0,
                minimumFractionDigits: 0
            }).format(Math.round(montant));
        },
        formatBudgetMontant(montant, devise) {
            if (montant === undefined || montant === null || isNaN(montant)) montant = 0;
            if (devise === 'CDF') {
                return new Intl.NumberFormat('fr-FR', {
                    useGrouping: true,
                    maximumFractionDigits: 0, // Suppression des décimales
                    minimumFractionDigits: 0
                }).format(Math.round(montant / 1000)); 
            }
            return new Intl.NumberFormat('fr-FR', {
                useGrouping: true,
                maximumFractionDigits: 0,
                minimumFractionDigits: 0
            }).format(Math.round(montant));
        },
        formatDate(dateStr) { return dateStr ? new Date(dateStr).toLocaleDateString('fr-FR') : ''; },
        genLabelMoisCourt(annee, mois) {
            const d = new Date(annee, mois - 1, 1);
            const m = d.toLocaleDateString('fr-FR', { month: 'short' });
            const yy = String(annee).slice(-2);
            return `${m}-${yy}`;
        },
        changerDevise(devise) {
            if (devise === this.deviseAffichage) return;
            this.deviseAffichage = devise;
        },

        // ============ EXPORTS ============
        async exporterGraphique(canvasId, titre, nomFichier) {
            const chartInstance = Chart.getChart(document.getElementById(canvasId));
            if (!chartInstance) { alert('Graphique introuvable.'); return; }
            const scale = 4;
            const w = chartInstance.width;
            const h = chartInstance.height;
            const tempCanvas = document.createElement('canvas');
            tempCanvas.width = w;
            tempCanvas.height = h;
            tempCanvas.style.cssText = 'position:absolute; left:-9999px;';
            document.body.appendChild(tempCanvas);
            let hiChart = null;
            try {
                const newData = JSON.parse(JSON.stringify(chartInstance.data));
                const origDs = chartInstance.data.datasets;
                newData.datasets.forEach((ds, i) => {
                    const orig = origDs[i];
                    if (!orig) return;
                    if (orig.segment) ds.segment = orig.segment;
                    if (typeof orig.pointBackgroundColor === 'function') ds.pointBackgroundColor = orig.pointBackgroundColor;
                    if (typeof orig.borderColor === 'function') ds.borderColor = orig.borderColor;
                    if (typeof orig.backgroundColor === 'function') ds.backgroundColor = orig.backgroundColor;
                });
                
                // ⚠️ Construire une config EXPORT propre (jamais spread chartInstance.options)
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
                
                hiChart = new Chart(tempCanvas, {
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
                await new Promise(r => setTimeout(r, 500));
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
                link.download = `${nomFichier}.png`;
                link.href = finalCanvas.toDataURL('image/png', 1.0);
                link.click();
            } catch (e) {
                console.error(e);
                alert("Erreur export graphique");
            } finally {
                if (hiChart) {
                    try { hiChart.stop(); } catch (e) { /* ignore */ }
                    try { hiChart.destroy(); } catch (e) { /* ignore */ }
                }
                document.body.removeChild(tempCanvas);
            }
        },

        async exporterTableau(elementId, nomFichier) {
            const container = document.getElementById(elementId);
            if (!container) { alert("Élément introuvable pour l'export."); return; }
            const originalStyles = {
                maxHeight: container.style.maxHeight,
                overflow: container.style.overflow,
                height: container.style.height
            };
            let modalBody = null;
            let modalBodyStyles = null;
            if (container.closest('.modal')) {
                modalBody = container.closest('.modal-body');
                if (modalBody) {
                    modalBodyStyles = { maxHeight: modalBody.style.maxHeight, overflow: modalBody.style.overflow };
                    modalBody.style.maxHeight = 'none';
                    modalBody.style.overflow = 'visible';
                }
            }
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
                if (modalBody && modalBodyStyles) {
                    modalBody.style.maxHeight = modalBodyStyles.maxHeight;
                    modalBody.style.overflow = modalBodyStyles.overflow;
                }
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

        async exporterElement(elementId, nomFichier) {
            const element = document.getElementById(elementId);
            if (!element) { alert("Élément introuvable pour l'export."); return; }
            try {
                const canvas = await html2canvas(element, {
                    scale: 3,
                    backgroundColor: '#ffffff',
                    useCORS: true,
                    logging: false
                });
                const link = document.createElement('a');
                link.download = `${nomFichier}.png`;
                link.href = canvas.toDataURL('image/png', 1.0);
                link.click();
            } catch (error) {
                console.error('Erreur export:', error);
                alert("Impossible d'exporter cet élément.");
            }
        },

        // ============ ÉCRITURES MANUELLES ============
        async chargerEcrituresManuelles() {
            try {
                this.ecrituresManuelles = await db.ecritures_manuelles.toArray() || [];
            } catch (e) {
                console.error('[Budget] Erreur chargement écritures manuelles', e);
                this.ecrituresManuelles = [];
            }
        },
        ouvrirModalEcritureManuelle(ecriture = null) {
            if (ecriture) {
                this.ecritureManuelleEnEdition = ecriture;
                this.ecritureManuelleForm = {
                    id: ecriture.id,
                    date: ecriture.date || new Date().toISOString().slice(0,10),
                    type: ecriture.type || 'sortie',
                    posteBudgetaire: ecriture.posteBudgetaire || '',
                    designation: ecriture.designation || '',
                    montant: Number(ecriture.montant) || 0,
                    devise: ecriture.devise || 'CDF',
                    justificatif: ecriture.justificatif || '',
                    sousBudgetId: ecriture.sousBudgetId || '',
                    commentaire: ecriture.commentaire || ''
                };
            } else {
                this.ecritureManuelleEnEdition = null;
                this.ecritureManuelleForm = {
                    id: null, date: new Date().toISOString().slice(0,10),
                    type: 'sortie', posteBudgetaire: '', designation: '',
                    montant: 0, devise: 'CDF', justificatif: '',
                    sousBudgetId: '', commentaire: ''
                };
            }
            this.showModalEcritureManuelle = true;
        },
        async autoFillSousBudgetManuelle() {
            if (!this.ecritureManuelleForm.posteBudgetaire) return;
            const sbId = await this.getSousBudgetAutoForManuelle(this.ecritureManuelleForm.posteBudgetaire, this.ecritureManuelleForm.date);
            this.ecritureManuelleForm.sousBudgetId = sbId || '';
        },
        async getSousBudgetAutoForManuelle(posteNom, dateMvt) {
            try {
                if (!posteNom) return null;
                const annee = dateMvt ? new Date(dateMvt).getFullYear() : new Date().getFullYear();
                const poste = this.postesBudgetaires.find(p => p.nom === posteNom);
                if (!poste || !poste.id) return null;
                const estSalaire = posteNom.startsWith('Salaire - ');
                if (poste.systeme && !estSalaire) return null;

                const versions = await db.budget_versions.where('annee').equals(annee).sortBy('version');
                if (versions.length === 0) return null;
                const baseVersion = versions.find(v => v.estBase) || versions[versions.length - 1];
                const budgetPoste = baseVersion.donnees?.[poste.id] || [];
                const totalBudget = budgetPoste.reduce((s, v) => s + (Number(v) || 0), 0);
                if (totalBudget <= 0) return null;

                const reps = await db.budget_repartitions.where('[annee+posteId]').equals([annee, poste.id]).toArray();
                const nonZero = reps.filter(r => (r.montant || 0) > 0);
                if (nonZero.length === 1 && Math.abs((nonZero[0].montant || 0) - totalBudget) < 0.01) {
                    return nonZero[0].sousBudgetId;
                }
                return null;
            } catch (e) { return null; }
        },
        async enregistrerEcritureManuelle() {
            const f = this.ecritureManuelleForm;
            if (!f.date || !f.posteBudgetaire || !f.montant || Number(f.montant) <= 0) {
                alert('Date, poste et montant sont requis.'); return;
            }
            if (!f.designation || !f.designation.trim()) {
                alert('La désignation est requise.'); return;
            }
            const taux = await this.getTauxPourDate(f.date);
            const montant = Number(f.montant);
            let montant_cdf, montant_usd;
            if (f.devise === 'CDF') { montant_cdf = montant; montant_usd = montant / (taux || 2500); }
            else { montant_cdf = montant * (taux || 2500); montant_usd = montant; }

            let sousBudgetId = f.sousBudgetId || null;
            if (!sousBudgetId) {
                sousBudgetId = await this.getSousBudgetAutoForManuelle(f.posteBudgetaire, f.date);
            }
            const data = {
                date: f.date, type: f.type, posteBudgetaire: f.posteBudgetaire,
                designation: f.designation.trim(), montant, devise: f.devise,
                montant_cdf, montant_usd, justificatif: f.justificatif || '',
                sousBudgetId, commentaire: f.commentaire || '', source: 'manuelle'
            };
            try {
                if (f.id) {
                    await db.ecritures_manuelles.update(f.id, data);
                } else {
                    data.id = crypto.randomUUID();
                    data.dateCreation = new Date().toISOString();
                    await db.ecritures_manuelles.add(data);
                }
                await this.chargerEcrituresManuelles();
                await this.chargerRealises();
                this.showModalEcritureManuelle = false;
                alert('Écriture manuelle enregistrée.');
            } catch (e) {
                console.error(e);
                alert('Erreur lors de l\'enregistrement.');
            }
        },
        async supprimerEcritureManuelle(id) {
            if (!confirm('Supprimer cette écriture manuelle ?')) return;
            try {
                await db.ecritures_manuelles.delete(id);
                await this.chargerEcrituresManuelles();
                await this.chargerRealises();
                alert('Écriture supprimée.');
            } catch (e) { console.error(e); alert('Erreur.'); }
        },

        // ============ RECLASSEMENT ============
        ouvrirModalReclassement(mvt) {
            this.reclassementForm = {
                mouvementId: mvt.id,
                source: mvt.source,
                posteBudgetaire: mvt.source === 'banque' ? '' : (mvt.poste || ''),
                posteId: mvt.source === 'banque' ? (mvt.posteId || null) : null,
                sousBudgetId: mvt.sousBudgetId || ''
            };
            this.showModalReclassement = true;
        },
        async enregistrerReclassement() {
            const f = this.reclassementForm;
            if (!f.mouvementId || !f.source) return;
            try {
                if (f.source === 'caisse') {
                    await db.mouvementsCaisse.update(f.mouvementId, {
                        posteBudgetaire: f.posteBudgetaire,
                        sousBudgetId: f.sousBudgetId || null
                    });
                } else if (f.source === 'banque') {
                    await db.mouvements_bancaires.update(f.mouvementId, {
                        poste_id: f.posteId,
                        sousBudgetId: f.sousBudgetId || null
                    });
                } else if (f.source === 'manuelle') {
                    await db.ecritures_manuelles.update(f.mouvementId, {
                        posteBudgetaire: f.posteBudgetaire,
                        sousBudgetId: f.sousBudgetId || null
                    });
                }
                this.showModalReclassement = false;
                await this.chargerRealises();
                alert('Mouvement reclassé.');
                if (this.mouvementsPosteEnDetail) {
                    await this.voirMouvementsPoste(this.mouvementsPosteEnDetail);
                }
            } catch (e) {
                console.error(e);
                alert('Erreur lors du reclassement.');
            }
        },

        // ============ SAISIE CELLULES ============
        onCellInput(posteId, moisIndex, event) {
            const input = event.target;
            const cleaned = input.value.replace(/'/g, '').replace(/\s/g, '').replace(/,/g, '.');
            let number = parseFloat(cleaned);
            if (isNaN(number)) number = 0;
            let valeurCDF = number;
            if (this.deviseAffichage === 'USD') {
                valeurCDF = number * (this.tauxMensuels[moisIndex] || 2500);
            } else {
                valeurCDF = number * 1000; // L'utilisateur tape "450", on stocke 450 000
            }
            if (!this.budgetData[posteId]) this.budgetData[posteId] = Array(12).fill(0);
            this.budgetData[posteId][moisIndex] = valeurCDF;
            this.budgetData = { ...this.budgetData };
            this.modificationsNonSauvegardees = true;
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
            if (this.onglet !== 'budget') return;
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

        formatInputBudget(event) {
            let value = event.target.value;
            value = value.replace(/'/g, '').replace(/\s/g, '').replace(/,/g, '.');
            let number = parseFloat(value);
            if (isNaN(number)) number = 0;
            event.target.value = this.formatMontant(number, this.deviseAffichage);
        },
        parseMontantBudget(value) {
            if (!value) return 0;
            let str = value.toString().replace(/'/g, '').replace(/,/g, '.');
            return parseFloat(str) || 0;
        },
        updateTauxValue(moisIndex, valeurSaisieStr) {
            let valeurSaisie = this.parseMontantBudget(valeurSaisieStr);
            this.tauxMensuels[moisIndex] = valeurSaisie;
            this.sauvegarderTauxMensuels();
            this.$nextTick(() => this.rafraichirTousLesInputs());
        },
        convertirVersDevise(montantCDF, deviseCible, dateMouvement = null) {
            if (deviseCible === 'CDF') return montantCDF;
            let taux;
            if (dateMouvement) {
                const mois = new Date(dateMouvement).getMonth();
                taux = this.tauxMensuels[mois];
            } else {
                // Moyenne (utile pour les totaux agrégés sur l'année)
                const valides = this.tauxMensuels.filter(t => t > 0);
                taux = valides.length ? valides.reduce((a, b) => a + b, 0) / valides.length : 2500;
            }
            return montantCDF / (taux || 2500);
        },

        getPourcentageClassDepenses(pct) {
            if (pct === null || pct === undefined) return '';
            if (pct <= 100) return 'bg-success text-white';
            if (pct <= 110) return 'bg-warning text-dark';
            return 'bg-danger text-white';
        },
        getPourcentageClassRevenus(pct) {
            if (pct === null || pct === undefined) return '';
            if (pct < 100) return 'bg-danger text-white';
            return 'bg-success text-white';
        },
        getBarClassDepenses(pct) {
            if (pct === null || pct === undefined) return 'bg-success';
            if (pct <= 100) return 'bg-success';
            if (pct <= 110) return 'bg-warning';
            return 'bg-danger';
        },
        getBarClassRevenus(pct) {
            if (pct === null || pct === undefined) return 'bg-secondary';
            if (pct < 100) return 'bg-danger';
            return 'bg-success';
        },
        getEcartClass(poste, realise, prevu) {
            if (!prevu) return '';
            if (poste.type === 'entree') return realise >= prevu ? 'text-success fw-bold' : 'text-danger fw-bold';
            return realise > prevu * 1.1 ? 'text-danger fw-bold' : (realise > prevu ? 'text-warning fw-bold' : 'text-success fw-bold');
        },
        voirDetailPoste(poste) { this.posteEnDetail = poste; },

        async voirMouvementsPoste(poste) {
            this.mouvementsPosteEnDetail = poste;
            this.mouvementsPoste = [];
            this.rechercheMouvement = '';
            this.filtreMoisMouvement = '';
            this.filtreSourceMouvement = '';
            this.triMouvementsPosteCol = 'date';
            this.triMouvementsPosteOrdre = 'desc';

            const tousMouvements = [];
            const dateDebut = `${this.anneeSuivi}-01-01`;
            const dateFin = `${this.anneeSuivi}-12-31`;

            const toutesSemaines = await db.semaines_caisse.toArray();
            const idsSemainesCloturees = toutesSemaines
                .filter(s => s.estCloturee === true)
                .map(s => s.id);

            try {
                const mvtsCaisse = await db.mouvementsCaisse
                    .where('date').between(dateDebut, dateFin, true, true)
                    .and(m => m.posteBudgetaire === poste.nom
                        && !m.annule
                        && !m.remplaceParCorrection
                        && !m.aJustifier
                        && !m.correctionComptable
                        && idsSemainesCloturees.includes(m.semaineId))
                    .toArray();
                for (const m of mvtsCaisse) {
                    const tauxMvt = await this.getTauxPourDate(m.date);
                    const montantCDF = m.montant_cdf || (m.devise === 'CDF' ? m.montant : m.montant * tauxMvt);
                    tousMouvements.push({
                        id: m.id, date: m.date, source: 'Caisse',
                        designation: m.designation || '', justificatif: m.justificatif || '',
                        devise: m.devise, montant: m.montant,
                        taux: tauxMvt,
                        montantCDF: montantCDF,
                        montantUSD: montantCDF / tauxMvt,
                        commentaire: m.commentaire || ''
                    });
                }
                const mvtsManuels = await db.ecritures_manuelles
                    .where('date').between(dateDebut, dateFin, true, true)
                    .and(m => m.posteBudgetaire === poste.nom)
                    .toArray();
                for (const m of mvtsManuels) {
                    const tauxMvt = await this.getTauxPourDate(m.date);
                    const montantCDF = m.montant_cdf || (m.devise === 'CDF' ? m.montant : m.montant * tauxMvt);
                    tousMouvements.push({
                        id: m.id, date: m.date, source: 'Manuelle',
                        designation: m.designation || '', justificatif: m.justificatif || '',
                        devise: m.devise, montant: m.montant,
                        taux: tauxMvt,
                        montantCDF: montantCDF,
                        montantUSD: montantCDF / tauxMvt,
                        commentaire: m.commentaire || ''
                    });
                }
                const mvtsBanque = await db.mouvements_bancaires
                    .where('date_operation').between(dateDebut, dateFin, true, true)
                    .and(m => m.poste_id === poste.id
                        && m.statut === 'valide'
                        && !m.correctionComptable)
                    .toArray();
                for (const m of mvtsBanque) {
                    const tauxMvt = await this.getTauxPourDate(m.date_operation);
                    const montantCDF = m.montant_cdf || (m.devise === 'CDF' ? m.montant : m.montant * tauxMvt);
                    tousMouvements.push({
                        id: m.id, date: m.date_operation, source: 'Banque',
                        designation: m.libelle || '', justificatif: '',
                        devise: m.devise, montant: m.montant,
                        taux: tauxMvt,
                        montantCDF: montantCDF,
                        montantUSD: montantCDF / tauxMvt,
                        commentaire: m.commentaire || ''
                    });
                }
                tousMouvements.sort((a, b) => new Date(b.date) - new Date(a.date));
                this.mouvementsPoste = tousMouvements;
            } catch (error) {
                console.error('Erreur chargement mouvements:', error);
                this.mouvementsPoste = [];
            }
        },
        fermerMouvementsPoste() {
            this.mouvementsPosteEnDetail = null;
            this.mouvementsPoste = [];
        },
        reinitialiserFiltresMouvements() {
            this.rechercheMouvement = '';
            this.filtreMoisMouvement = '';
            this.filtreSourceMouvement = '';
            this.triMouvementsPosteCol = 'date';
            this.triMouvementsPosteOrdre = 'desc';
        },
        triMouvementsPoste(col) {
            if (this.triMouvementsPosteCol === col) {
                this.triMouvementsPosteOrdre = this.triMouvementsPosteOrdre === 'asc' ? 'desc' : 'asc';
            } else {
                this.triMouvementsPosteCol = col;
                this.triMouvementsPosteOrdre = 'asc';
            }
        },

        async chargerVersionsBudget(annee, cible) {
            const versions = await db.budget_versions.where('annee').equals(annee).sortBy('version');
            const baseVersion = versions.find(v => v.estBase) || versions[0];
            
            if (cible === 'suivi') {
                this.versionsBudgetSuivi = versions;
                const stored = localStorage.getItem(`budget_suivi_${annee}`);
                if (stored && versions.some(v => v.version === parseInt(stored))) {
                    this.versionBudgetSuiviId = parseInt(stored);
                } else if (baseVersion) {
                    this.versionBudgetSuiviId = baseVersion.version;
                }
            } else {
                this.versionsBudgetTreso = versions;
                const stored = localStorage.getItem(`budget_treso_${annee}`);
                if (stored && versions.some(v => v.version === parseInt(stored))) {
                    this.versionBudgetTresoId = parseInt(stored);
                } else if (baseVersion) {
                    this.versionBudgetTresoId = baseVersion.version;
                }
            }
        },
        getBudgetDataSelonVersion(annee, versionId) {
            const versions = versionId === 'last'
                ? (annee === this.anneeSuivi ? this.versionsBudgetSuivi : this.versionsBudgetTreso)
                : null;
            let selected;
            if (versionId === 'last') {
                selected = versions && versions.length ? versions[versions.length - 1] : null;
            } else {
                const liste = annee === this.anneeSuivi ? this.versionsBudgetSuivi : this.versionsBudgetTreso;
                selected = liste.find(v => v.version === versionId);
            }
            return selected ? selected.donnees : {};
        },

        async chargerPostes() {
            const raw = await db.postes_budgetaires.where('annee').equals(this.anneeBudget).toArray();
            this.postesBudgetaires = raw.sort((a, b) => {
                const oa = Number(a.ordre) || 999999;
                const ob = Number(b.ordre) || 999999;
                if (oa !== ob) return oa - ob;
                return (a.nom || '').localeCompare(b.nom || '');
            });
            if (this.postesBudgetaires.length === 0) {
                const defaut = [
                    { id: crypto.randomUUID(), annee: this.anneeBudget, nom: "Vente d'huile", type: 'entree', lieFacture: true, actif: true, systeme: false },
                    { id: crypto.randomUUID(), annee: this.anneeBudget, nom: "Transport régimes", type: 'sortie', lieFacture: false, actif: true, systeme: false },
                    { id: crypto.randomUUID(), annee: this.anneeBudget, nom: "Carburant", type: 'sortie', lieFacture: false, actif: true, systeme: false }
                ];
                await db.postes_budgetaires.bulkAdd(defaut);
                this.postesBudgetaires = await db.postes_budgetaires.where('annee').equals(this.anneeBudget).toArray();
            }
        },
        async chargerPostesSuivi() {
            const raw = await db.postes_budgetaires.where('annee').equals(this.anneeSuivi).toArray();
            this.postesBudgetaires = raw.sort((a, b) => {
                const oa = Number(a.ordre) || 999999;
                const ob = Number(b.ordre) || 999999;
                if (oa !== ob) return oa - ob;
                return (a.nom || '').localeCompare(b.nom || '');
            });
            await this.chargerVersionsBudget(this.anneeSuivi, 'suivi');
            await this.chargerSousBudgets();
            await this.chargerRepartitionsSuivi();
            await this.chargerRealises();
            await this.$nextTick();
            setTimeout(() => this.renderSuiviCharts(), 150);
        },
        async chargerSousBudgets() {
            try {
                this.sousBudgets = await db.sous_budgets.filter(r => !r.deleted_at).toArray() || [];
            } catch (e) {
                console.error('[Budget] Erreur chargement sous-budgets', e);
                this.sousBudgets = [];
            }
        },
        async chargerRepartitionsSuivi() {
            try {
                this.repartitionsAnneeSuivi = await db.budget_repartitions.where('annee').equals(this.anneeSuivi).toArray() || [];
            } catch (e) {
                console.error('[Budget] Erreur chargement répartitions', e);
                this.repartitionsAnneeSuivi = [];
            }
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
            this.modificationsNonSauvegardees = false;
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
            this.modificationsNonSauvegardees = false;
            this.saveAsBase = false;
            this.showSaveModal = false;
            alert(`Budget ${this.anneeBudget} version ${nouvelleVersion} sauvegardé ${doitEtreBase ? '(Défini comme Base)' : ''}`);
            this.chargerHistorique();
            if (this.onglet === 'suivi') this.chargerPostesSuivi();
            if (this.onglet === 'tresorerie') this.reinitialiserTresorerie();
        },
        async chargerHistorique() {
            this.versions = await db.budget_versions.where('annee').equals(this.anneeBudget).reverse().sortBy('version');
            this.showHistorique = true;
        },
        restaurerVersion(version) {
            if (confirm(`Restaurer la version ${version.version} ?\n\nLes données seront chargées en mémoire. N'oubliez pas de cliquer sur 💾 Enregistrer.`)) {
                this.budgetData = JSON.parse(JSON.stringify(version.donnees));
                this.showHistorique = false;
                this.modificationsNonSauvegardees = true;
                this.$nextTick(() => this.rafraichirTousLesInputs());
            }
        },
        async supprimerVersion(version) {
            if (confirm(`Supprimer définitivement la version ${version.version} (${version.nom || 'sans nom'}) ?`)) {
                await db.budget_versions.delete(version.id);
                await this.chargerHistorique(); // Recharge la liste
                // Si on est sur l'onglet suivi ou tréso, on met à jour les graphiques et tableaux
                if (this.onglet === 'suivi') this.chargerPostesSuivi();
                if (this.onglet === 'tresorerie') this.reinitialiserTresorerie();
            }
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

        _filtreMouvementAutorise(mvt) {
            if (!this.sousBudgetSuiviId) return true;
            if (this.sousBudgetSuiviId === 'non_attribue') return !mvt.sousBudgetId;
            return mvt.sousBudgetId === this.sousBudgetSuiviId;
        },
        _prevuFiltrePourMois(poste, mois, budgetMoisCDF, tauxMois, repartitionsParPoste, totalBudgetPosteCDF) {
            const reps = repartitionsParPoste[poste.id] || [];
            const conv = (vCDF) => (this.deviseAffichage === 'USD') ? (vCDF / (tauxMois || 2500)) : vCDF;

            if (this.sousBudgetSuiviId === 'non_attribue') {
                let sommeAttribuee = 0;
                for (const rep of reps) {
                    if (rep.montantsMensuels) {
                        sommeAttribuee += Number(rep.montantsMensuels[mois]) || 0;
                    } else if (rep.montant && totalBudgetPosteCDF > 0) {
                        const ratio = rep.montant / totalBudgetPosteCDF;
                        sommeAttribuee += budgetMoisCDF * ratio;
                    }
                }
                const nonAttribue = Math.max(0, budgetMoisCDF - sommeAttribuee);
                return conv(nonAttribue);
            }
            const rep = reps.find(r => r.sousBudgetId === this.sousBudgetSuiviId);
            if (!rep) return 0;
            if (rep.montantsMensuels) {
                return conv(Number(rep.montantsMensuels[mois]) || 0);
            }
            if (rep.montant && totalBudgetPosteCDF > 0) {
                const ratio = rep.montant / totalBudgetPosteCDF;
                return conv(budgetMoisCDF * ratio);
            }
            return 0;
        },
        async chargerRealises() {
            this.previsionParPosteMois = {};
            this.realiseParPosteMois = {};
            this.pourcentagePosteMois = {};
            this.totalPrevisionParPoste = {};
            this.totalRealiseParPoste = {};
            this.pourcentageTotalParPoste = {};

            const postesAnnee = await db.postes_budgetaires.where('annee').equals(this.anneeSuivi).toArray();
            if (postesAnnee.length === 0) {
                console.warn(`[Budget] Aucun poste pour l'année ${this.anneeSuivi}`);
                return;
            }
            const budgetData = this.getBudgetDataSelonVersion(this.anneeSuivi, this.versionBudgetSuiviId);
            const tauxParMois = await this.getTauxParMois(this.anneeSuivi);

            // Indexer les répartitions par poste (pour le filtre)
            const repartitionsParPoste = {};
            for (const rep of this.repartitionsAnneeSuivi) {
                if (!repartitionsParPoste[rep.posteId]) repartitionsParPoste[rep.posteId] = [];
                repartitionsParPoste[rep.posteId].push(rep);
            }

            for (let p of postesAnnee) {
                const valeurs = budgetData[p.id] || Array(12).fill(0);
                this.previsionParPosteMois[p.id] = Array(12).fill(0);
                this.realiseParPosteMois[p.id] = Array(12).fill(0);
                const totalBudgetPosteCDF = valeurs.reduce((s, v) => s + (Number(v) || 0), 0);
                let totalPrevu = 0;

                for (let m = 0; m < 12; m++) {
                    const montantCDF = Number(valeurs[m]) || 0;
                    const tauxMois = tauxParMois[m] || 2500;
                    let montantAff;

                    if (this.sousBudgetSuiviId) {
                        montantAff = this._prevuFiltrePourMois(p, m, montantCDF, tauxMois, repartitionsParPoste, totalBudgetPosteCDF);
                    } else {
                        montantAff = (this.deviseAffichage === 'USD') ? (montantCDF / tauxMois) : montantCDF;
                    }
                    this.previsionParPosteMois[p.id][m] = montantAff;
                    totalPrevu += montantAff;
                }
                this.totalPrevisionParPoste[p.id] = totalPrevu;
            }

            for (let m = 0; m < 12; m++) {
                const { caisse, banque, manuelles } = await getMouvementsBudget(this.anneeSuivi, m + 1);
                for (const mvt of caisse) {
                    if (!this._filtreMouvementAutorise(mvt)) continue;
                    const poste = postesAnnee.find(p => p.nom === mvt.poste);
                    if (poste) {
                        const montant = (this.deviseAffichage === 'CDF') ? (mvt.montantCdf || 0) : (mvt.montantUsd || 0);
                        this.realiseParPosteMois[poste.id][m] += Math.abs(montant);
                    }
                }
                for (const mvt of banque) {
                    if (!this._filtreMouvementAutorise(mvt)) continue;
                    const poste = postesAnnee.find(p => p.id === mvt.posteId) || postesAnnee.find(p => p.nom === mvt.poste);
                    if (poste) {
                        const montant = (this.deviseAffichage === 'CDF') ? (mvt.montantCdf || 0) : (mvt.montantUsd || 0);
                        this.realiseParPosteMois[poste.id][m] += Math.abs(montant);
                    }
                }
                for (const mvt of manuelles) {
                    if (!this._filtreMouvementAutorise(mvt)) continue;
                    const poste = postesAnnee.find(p => p.nom === mvt.poste);
                    if (poste) {
                        const montant = (this.deviseAffichage === 'CDF') ? (mvt.montantCdf || 0) : (mvt.montantUsd || 0);
                        this.realiseParPosteMois[poste.id][m] += Math.abs(montant);
                    }
                }
            }

            for (let p of postesAnnee) {
                let totalReal = 0;
                for (let m = 0; m < 12; m++) {
                    const prev = this.previsionParPosteMois[p.id][m];
                    const real = this.realiseParPosteMois[p.id][m];
                    this.pourcentagePosteMois[p.id] = this.pourcentagePosteMois[p.id] || Array(12).fill(0);
                    this.pourcentagePosteMois[p.id][m] = prev ? Math.round((real / prev) * 100) : 0;
                    totalReal += real;
                }
                this.totalRealiseParPoste[p.id] = totalReal;
                const totalPrev = this.totalPrevisionParPoste[p.id] || 0;
                this.pourcentageTotalParPoste[p.id] = totalPrev ? Math.round((totalReal / totalPrev) * 100) : 0;
            }
        },

        renderSuiviCharts() {
            const anneeSuivi = this.anneeSuivi;
            const labels = Array.from({ length: 12 }, (_, i) => this.genLabelMoisCourt(anneeSuivi, i + 1));

            this.safeCreateChart('chartCA', {
                type: 'line',
                data: {
                    labels,
                    datasets: [
                        {
                            label: 'CA prévu',
                            data: this.totalRevenusPrevisionMoisAffichage,
                            borderColor: '#6c757d',
                            backgroundColor: 'rgba(108, 117, 125, 0.1)',
                            borderDash: [5, 5],
                            tension: 0.2,
                            fill: false
                        },
                        {
                            label: 'CA réalisé',
                            data: this.totalRevenusRealiseMoisAffichage,
                            borderColor: '#28a745',
                            backgroundColor: 'rgba(40, 167, 69, 0.15)',
                            fill: true,
                            tension: 0.2
                        }
                    ]
                },
                options: {
                    responsive: true, maintainAspectRatio: false,
                    plugins: {
                        legend: { position: 'top' },
                        tooltip: { callbacks: { label: (c) => c.dataset.label + ': ' + this.formatMontant(c.raw, this.deviseAffichage) + ' ' + this.deviseAffichage } }
                    },
                    scales: { y: { beginAtZero: true, ticks: { callback: (v) => this.formatMontant(v, this.deviseAffichage) } } }
                }
            });

            this.safeCreateChart('chartDepenses', {
                type: 'line',
                data: {
                    labels,
                    datasets: [
                        {
                            label: 'Dépenses prévues',
                            data: this.totalDepensesPrevisionMoisAffichage,
                            borderColor: '#6c757d',
                            backgroundColor: 'rgba(108, 117, 125, 0.1)',
                            borderDash: [5, 5],
                            tension: 0.2,
                            fill: false
                        },
                        {
                            label: 'Dépenses réalisées',
                            data: this.totalDepensesRealiseMoisAffichage,
                            borderColor: '#ED1C24',
                            backgroundColor: 'rgba(237, 28, 36, 0.15)',
                            fill: true,
                            tension: 0.2
                        }
                    ]
                },
                options: {
                    responsive: true, maintainAspectRatio: false,
                    plugins: {
                        legend: { position: 'top' },
                        tooltip: { callbacks: { label: (c) => c.dataset.label + ': ' + this.formatMontant(c.raw, this.deviseAffichage) + ' ' + this.deviseAffichage } }
                    },
                    scales: { y: { beginAtZero: true, ticks: { callback: (v) => this.formatMontant(v, this.deviseAffichage) } } }
                }
            });
        },

        renderChartTresorerie() {
            const canvas = document.getElementById('chartTresorerie');
            if (!canvas || !canvas.isConnected || canvas.offsetParent === null || canvas.offsetWidth === 0) return;
            const ctx = canvas.getContext('2d');
            if (!ctx) return;

            const soldeData = this.soldesTreso.map(s => s.soldeContinu);
            const revenusPrevusData = this.soldesTreso.map(s => s.flux.revenusPrevus);
            const depensesPrevuesData = this.soldesTreso.map(s => s.flux.depensesPrevues);
            const revenusReelsData = this.soldesTreso.map(s => s.flux.revenusReels ?? 0);
            const depensesReellesData = this.soldesTreso.map(s => s.flux.depensesReelles ?? 0);

            this.safeCreateChart('chartTresorerie', {
                type: 'bar',
                data: {
                    labels: this.moisNoms,
                    datasets: [
                        {
                            type: 'line', label: 'Solde', data: soldeData,
                            borderColor: '#28a745', backgroundColor: 'transparent',
                            borderWidth: 3, tension: 0.2, pointRadius: 5,
                            yAxisID: 'y-solde', order: 0,
                            segment: {
                                borderColor: (ctx) => {
                                    const idxFin = ctx.p1DataIndex;
                                    const estFutur = this.soldesTreso[idxFin]?.statut === 'futur';
                                    return estFutur ? '#0d6efd' : '#28a745';
                                }
                            },
                            pointBackgroundColor: (ctx) => {
                                const idx = ctx.dataIndex;
                                const estFutur = this.soldesTreso[idx]?.statut === 'futur';
                                return estFutur ? '#0d6efd' : '#28a745';
                            },
                            pointBorderColor: '#fff', pointBorderWidth: 2
                        },
                        { type: 'bar', label: 'Revenus prévus', data: revenusPrevusData, backgroundColor: 'rgba(40, 167, 69, 0.25)', borderColor: '#28a745', borderWidth: 1, yAxisID: 'y-flux', order: 2 },
                        { type: 'bar', label: 'Revenus réalisés', data: revenusReelsData, backgroundColor: 'rgba(40, 167, 69, 0.85)', yAxisID: 'y-flux', order: 1 },
                        { type: 'bar', label: 'Dépenses prévues', data: depensesPrevuesData, backgroundColor: 'rgba(237, 28, 36, 0.25)', borderColor: '#ED1C24', borderWidth: 1, yAxisID: 'y-flux', order: 2 },
                        { type: 'bar', label: 'Dépenses réalisées', data: depensesReellesData, backgroundColor: 'rgba(237, 28, 36, 0.85)', yAxisID: 'y-flux', order: 1 }
                    ]
                },
                options: {
                    responsive: true, maintainAspectRatio: false,
                    interaction: { intersect: false, mode: 'index' },
                    plugins: {
                        tooltip: { callbacks: { label: (c) => c.dataset.label + ' : ' + this.formatMontant(c.raw, this.deviseAffichage) + ' ' + this.deviseAffichage } },
                        legend: { position: 'top', align: 'center' }
                    },
                    scales: {
                        'y-flux': { type: 'linear', position: 'left', title: { display: true, text: 'Flux - ' + this.deviseAffichage }, ticks: { callback: (v) => this.formatMontant(v, this.deviseAffichage) }, grid: { drawOnChartArea: false } },
                        'y-solde': { type: 'linear', position: 'right', title: { display: true, text: 'Solde - ' + this.deviseAffichage }, ticks: { callback: (v) => this.formatMontant(v, this.deviseAffichage) }, grid: { color: 'rgba(0, 0, 0, 0.05)' } }
                    }
                }
            });
        },

        async verifierClotureEtJustificatifs(annee) {
            const anneePrec = annee - 1;
            const dateDebut = `${anneePrec}-01-01`;
            const dateFin = `${anneePrec}-12-31`;
            const semainesNonCloturees = await db.semaines_caisse
                .where('dateFin').between(dateDebut, dateFin, true, true)
                .filter(s => !s.estCloturee).count();
            if (semainesNonCloturees > 0) return { ok: false, raison: `Il reste des semaines non clôturées en ${anneePrec}.` };
            const mouvementsAJustifier = await db.mouvementsCaisse
                .where('date').between(dateDebut, dateFin, true, true)
                .filter(m => m.aJustifier === true && !m.annule).count();
            if (mouvementsAJustifier > 0) return { ok: false, raison: `Il reste des écritures "à justifier" en ${anneePrec}.` };
            return { ok: true };
        },
        async calculerSoldeInitialAuto(annee) {
            const anneePrecedente = annee - 1;
            const dateFinAnneePrec = `${anneePrecedente}-12-31`;
            const dateDebutAnnee = `${annee}-01-01`;
            const verif = await this.verifierClotureEtJustificatifs(annee);
            if (!verif.ok) { this.messageSoldeInitial = verif.raison; return null; }

            const caisses = await db.caisses.toArray();
            const comptes = await db.comptes_bancaires.toArray();
            let totalCDF = 0, totalUSD = 0, auMoinsUneCaisse = false;
            const tauxDebutAnnee = await this.getTauxPourDate(dateDebutAnnee);

            for (let caisse of caisses) {
                const mouvements = await db.mouvementsCaisse
                    .where('caisseId').equals(caisse.id)
                    .filter(m => m.date <= dateFinAnneePrec && m.status === 'validé' && !m.annule)
                    .toArray();
                let soldeCDF = 0, soldeUSD = 0;
                for (let mvt of mouvements) {
                    if (mvt.devise === 'CDF') soldeCDF += (mvt.type === 'entree' ? mvt.montant : -mvt.montant);
                    else soldeUSD += (mvt.type === 'entree' ? mvt.montant : -mvt.montant);
                }
                if (soldeCDF !== 0 || soldeUSD !== 0) auMoinsUneCaisse = true;
                totalCDF += soldeCDF;
                totalUSD += soldeUSD;
            }
            for (let compte of comptes) {
                const mouvements = await db.mouvements_bancaires
                    .where('compte_id').equals(compte.id)
                    .filter(m => m.date_operation <= dateFinAnneePrec && m.statut === 'valide')
                    .toArray();
                let solde = compte.solde_initial || 0;
                for (let mvt of mouvements) solde += (mvt.type === 'credit' ? mvt.montant : -mvt.montant);
                if (solde !== 0) auMoinsUneCaisse = true;
                if (compte.devise === 'CDF') totalCDF += solde;
                else totalUSD += solde;
            }
            if (!auMoinsUneCaisse) {
                this.messageSoldeInitial = `Aucun solde au 31/12/${anneePrecedente}. Saisir manuellement.`;
                return null;
            }
            this.messageSoldeInitial = '';
            return totalCDF + totalUSD * tauxDebutAnnee;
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
        async getTauxParMois(annee) {
            const tauxParMois = Array(12).fill(null);
            const tauxMensuels = await db.taux_change_mensuel.where('annee').equals(annee).toArray();
            for (let t of tauxMensuels) tauxParMois[t.mois - 1] = t.taux;
            for (let i = 0; i < 12; i++) {
                if (tauxParMois[i] === null) {
                    const dateStr = `${annee}-${String(i + 1).padStart(2, '0')}-01`;
                    try { tauxParMois[i] = await this.getTauxPourDate(dateStr); }
                    catch (e) { tauxParMois[i] = 1000; }
                }
            }
            return tauxParMois;
        },
        async reinitialiserTresorerie() {
            this.modeManuelSoldeInitial = false;
            await this.chargerVersionsBudget(this.anneeTreso, 'treso');
            try {
                this.tauxJanvierTreso = await this.getTauxPourDate(`${this.anneeTreso}-01-01`);
            } catch (e) {
                this.tauxJanvierTreso = 1000;
            }
            this.soldeInitialAutoCalcule = await this.calculerSoldeInitialAuto(this.anneeTreso);
            if (this.soldeInitialAutoCalcule === null) {
                this.modeManuelSoldeInitial = true;
                this.soldeInitialSaisi = 0;
            }
            await this.calculerProjection();
        },
        async recalculerSoldeInitial() {
            this.modeManuelSoldeInitial = false;
            await this.reinitialiserTresorerie();
        },
        updateSoldeInitial(valeurSaisieStr) {
            if (!this.modeManuelSoldeInitial) return;
            let valeur = this.parseMontantBudget(valeurSaisieStr);
            this.soldeInitialSaisi = valeur;
            this.calculerProjection();
        },

        async calculerProjection() {
            const budgetData = this.getBudgetDataSelonVersion(this.anneeTreso, this.versionBudgetTresoId);
            const postesAnnee = await db.postes_budgetaires.where('annee').equals(this.anneeTreso).toArray();
            const tauxParMois = await this.getTauxParMois(this.anneeTreso);
            const mouvementsCaisse = await db.mouvementsCaisse.where('status').equals('validé').toArray();
            const mouvementsBanque = await db.mouvements_bancaires.where('statut').equals('valide').toArray();

            const aujourdhui = new Date();
            const moisActuel = aujourdhui.getMonth();
            const anneeActuelle = aujourdhui.getFullYear();

            const nouveauxSoldes = [];

            const fluxPrevus = [];
            for (let m = 0; m < 12; m++) {
                let entreesPrev = 0, sortiesPrev = 0;
                for (let p of postesAnnee) {
                    const montantCDF = budgetData[p.id]?.[m] || 0;
                    let montantAff = montantCDF;
                    if (this.deviseAffichage === 'USD') montantAff = montantCDF / tauxParMois[m];
                    if (p.type === 'entree') entreesPrev += montantAff;
                    else sortiesPrev += montantAff;
                }
                fluxPrevus.push({ entrees: entreesPrev, sorties: sortiesPrev });
            }

            const fluxReels = [];
            for (let m = 0; m < 12; m++) {
                // On utilise STRICTEMENT INFÉRIEUR (<) pour que le mois en cours soit projeté
                const estPasse = this.anneeTreso < anneeActuelle || (this.anneeTreso === anneeActuelle && m < moisActuel);
                if (!estPasse) { fluxReels.push(null); continue; }

                let entrees = 0, sorties = 0;
                for (let p of postesAnnee) {
                    const mvtsCaisseMois = mouvementsCaisse.filter(mvt => {
                        const d = new Date(mvt.date);
                        return d.getFullYear() === this.anneeTreso && d.getMonth() === m && mvt.posteBudgetaire === p.nom;
                    });
                    const mvtsBanqueMois = mouvementsBanque.filter(mvt => {
                        const d = new Date(mvt.date_operation);
                        return d.getFullYear() === this.anneeTreso && d.getMonth() === m && mvt.poste_id === p.id;
                    });
                    for (let r of mvtsCaisseMois) {
                        // On utilise les montants exacts déjà convertis
                        const montant = this.deviseAffichage === 'CDF' ? (r.montant_cdf || 0) : (r.montant_usd || 0);
                        if (r.type === 'entree') entrees += Math.abs(montant);
                        else sorties += Math.abs(montant);
                    }
                    for (let r of mvtsBanqueMois) {
                        const montant = this.deviseAffichage === 'CDF' ? (r.montant_cdf || 0) : (r.montant_usd || 0);
                        if (r.type === 'credit') entrees += Math.abs(montant);
                        else sorties += Math.abs(montant);
                    }
                }
                fluxReels.push({ entrees, sorties });
            }

            let soldeContinu = this.soldeInitialTreso;
            for (let m = 0; m < 12; m++) {
                const estPasse = this.anneeTreso < anneeActuelle || (this.anneeTreso === anneeActuelle && m < moisActuel);
                const flux = estPasse ? fluxReels[m] : fluxPrevus[m];

                const debut = soldeContinu;
                const fin = debut + flux.entrees - flux.sorties;
                soldeContinu = fin;

                nouveauxSoldes.push({
                    mois: m,
                    statut: estPasse ? 'passe' : 'futur',
                    flux: {
                        revenusPrevus: fluxPrevus[m].entrees,
                        depensesPrevues: fluxPrevus[m].sorties,
                        revenusReels: estPasse ? fluxReels[m].entrees : null,
                        depensesReelles: estPasse ? fluxReels[m].sorties : null
                    },
                    soldeContinu: fin,
                    soldeDebut: debut
                });
            }
            this.soldesTreso = nouveauxSoldes;
            this.$nextTick(() => this.renderChartTresorerie());
        },
    }
};
</script>

<style scoped>
/* --- MISE EN PAGE GLOBALE ET TABLEAU --- */
.container-fluid {
    max-width: 100%;
    overflow-x: hidden;
}

.budget-table-wrapper { 
    /* On supprime max-height: 72vh pour laisser le tableau s'étendre sur toute la hauteur */
    overflow-x: auto; /* Garde le défilement horizontal si l'écran est petit */
    overflow-y: visible; /* Laisse le défilement vertical se faire par la page principale */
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
    min-width: 950px; /* Réduit car les chiffres en milliers sont plus courts */
}

.budget-input-table th, .budget-input-table td { 
    vertical-align: middle; 
    padding: 0.35rem 0.4rem; 
    white-space: nowrap; 
    border-color: #e5e5e5; 
}

/* En-têtes */
.budget-input-table .header-row th { 
    background-color: #f1f3f5; 
    font-weight: 600; 
    color: #495057; 
    position: sticky; 
    top: 0; 
    z-index: 20; 
    border-bottom: 2px solid #adb5bd; 
}

/* --- COLONNES FIXES (STICKY) --- */
.col-poste { 
    width: 160px; 
    position: sticky; 
    left: 0; 
    background-color: #ffffff; /* Fond OPAQUE obligatoire */
    z-index: 10; 
    box-shadow: 2px 0 4px -2px rgba(0, 0, 0, 0.1); 
    text-align: left; 
}

.col-total { 
    width: 80px; 
    position: sticky; 
    left: 160px; /* Doit correspondre à la largeur exacte de .col-poste */
    background-color: #ffffff; 
    z-index: 10; 
    box-shadow: 2px 0 4px -2px rgba(0, 0, 0, 0.1); 
}

.col-mois { 
    width: 60px; 
    text-align: right; 
}

/* --- COULEURS DES SECTIONS ET DES LIGNES --- */
/* Ligne Taux */
.row-taux td { background-color: #f8f9fa; font-size: 0.8rem; border-bottom: 2px solid #adb5bd; }
.row-taux .col-poste, .row-taux .col-total { background-color: #f8f9fa; }

/* En-têtes de sections (Dépenses / Revenus) */
.section-header td { padding: 0.6rem 0.8rem !important; font-weight: 700; font-size: 0.9rem; letter-spacing: 0.5px; }
.section-depenses td { background-color: #f8d7da; color: #721c24; border-top: 3px solid #dc3545; border-bottom: 2px solid #dc3545; }
.section-revenus td { background-color: #d4edda; color: #155724; border-top: 3px solid #28a745; border-bottom: 2px solid #28a745; }

/* Lignes normales (fond blanc uni pour toutes les lignes) */
.row-poste td { background-color: #ffffff; }
.row-poste .col-poste, .row-poste .col-total { background-color: #ffffff; }

/* Garde l'effet de surbrillance uniquement au survol de la souris */
.row-poste:hover td { background-color: #f1f3f5; }
.row-poste:hover .col-poste, .row-poste:hover .col-total { background-color: #f1f3f5; }

/* Lignes de Totaux */
.total-row td { font-weight: 700; padding: 0.55rem 0.4rem !important; font-size: 0.85rem; }
.total-depenses td { background-color: #f8d7da; border-top: 2px solid #dc3545; border-bottom: 2px solid #dc3545; color: #721c24; }
.total-depenses .col-poste, .total-depenses .col-total { background-color: #f8d7da; }
.total-revenus td { background-color: #d4edda; border-top: 2px solid #28a745; border-bottom: 2px solid #28a745; color: #155724; }
.total-revenus .col-poste, .total-revenus .col-total { background-color: #d4edda; }
.total-variation td { background-color: #cfe2ff; border-top: 2px solid #0d6efd; border-bottom: 2px solid #0d6efd; color: #084298; }
.total-variation .col-poste, .total-variation .col-total { background-color: #cfe2ff; }

/* --- CHAMPS DE SAISIE --- */
.budget-input-table input.form-control { 
    text-align: right; 
    padding: 0.2rem 0.1rem; 
    font-size: 0.75rem; 
    border-radius: 4px; 
    border: 1px solid transparent; 
    background-color: transparent; 
    transition: border-color 0.15s; 
}
.budget-input-table input.form-control:hover { 
    border-color: #dee2e6; 
    background-color: #fff; 
}
.budget-input-table input.form-control:focus { 
    border-color: #ED1C24; 
    background-color: #fff; 
    box-shadow: 0 0 0 2px rgba(237, 28, 36, 0.1); 
}

/* --- CORRECTION DES MENUS DÉROULANTS (SELECT) --- */
select.form-select {
    padding-right: 2.25rem !important; /* Laisse la place pour la flèche */
    padding-left: 0.75rem !important;  /* Réduit le padding gauche */
    background-position: right 0.5rem center !important; /* Colle la flèche à droite */
    background-size: 12px 10px !important; /* Taille de la flèche */
    width: auto !important; /* S'adapte au contenu */
    min-width: 150px;
}

/* --- KPI ET GRAPHIQUES --- */
.kpi-card { border-left: 4px solid #0d6efd; transition: transform 0.2s, box-shadow 0.2s; }
.kpi-card:hover { transform: translateY(-3px); box-shadow: 0 8px 20px rgba(0, 0, 0, 0.1); }
.kpi-icon { width: 48px; height: 48px; border-radius: 10px; display: flex; align-items: center; justify-content: center; font-size: 1.4rem; background-color: #f8f9fa; }
.kpi-montant { font-size: 1.25rem; line-height: 1.2; word-break: break-all; }
.chart-wrapper { position: relative; height: 250px; width: 100%; }
.chart-wrapper canvas { max-height: 100% !important; max-width: 100% !important; }

/* Légende trésorerie */
.legende-tresorerie { display: flex; justify-content: center; align-items: center; gap: 2rem; padding: 0.5rem 0; font-size: 0.9rem; color: #333; }
.legende-tresorerie span { display: inline-flex; align-items: center; gap: 0.5rem; }
.legende-tresorerie i { font-size: 0.7rem; }
/* Couleurs pour les soldes prévisionnels et réels */
.solde-futur {
    background-color: #fff3cd !important; /* Jaune clair pour le prévisionnel */
}
.solde-passe {
    background-color: #d4edda !important; /* Vert clair pour le réel */
}
</style>