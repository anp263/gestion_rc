<template>
  <div class="container-fluid">
    <div class="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-2">
      <h2 class="mb-0" style="color: #ED1C24;">Gestion des clients</h2>
      <div class="btn-group btn-group-sm" role="group" v-if="onglet === 'detail'">
        <button class="btn"
          :class="deviseAffichage === 'CDF' ? 'btn-primary' : 'btn-outline-primary'"
          @click="deviseAffichage = 'CDF'">CDF</button>
        <button class="btn"
          :class="deviseAffichage === 'USD' ? 'btn-primary' : 'btn-outline-primary'"
          @click="deviseAffichage = 'USD'">USD</button>
      </div>
    </div>



    <!-- Bandeau clients sans responsable -->
    <div v-if="clientsSansResponsable.length > 0" class="alert alert-warning d-flex justify-content-between align-items-center">
      <span><i class="bi bi-exclamation-triangle me-2"></i>{{ clientsSansResponsable.length }} client(s) sans responsable</span>
      <button class="btn btn-sm btn-warning" @click="ouvrirReattribution">Réattribuer en masse</button>
    </div>

    <ul class="nav nav-tabs">
      <li class="nav-item"><a class="nav-link" :class="{ active: onglet === 'liste' }" href="#" @click.prevent="onglet = 'liste'">📋 Liste des clients</a></li>
      <li class="nav-item"><a class="nav-link" :class="{ active: onglet === 'detail' }" href="#" @click.prevent="onglet = 'detail'">👤 Détail client</a></li>
    </ul>

    <div v-show="onglet === 'liste'" class="mt-3">
      <div class="card mb-4" v-if="showForm">
        <div class="card-header">Nouveau client</div>
        <div class="card-body">
          <client-form :client="nouveauClient" :users-responsables="usersResponsables"
                       @save="ajouterClient" @cancel="showForm = false" />
        </div>
      </div>

      <div class="card mb-4" v-if="clientEnEdition">
        <div class="card-header d-flex justify-content-between align-items-center">
          <span>Modifier client — {{ clientEnEdition.nom }}</span>
          <button type="button" class="btn-close" @click="clientEnEdition = null"></button>
        </div>
        <div class="card-body">
          <client-form :client="clientEnEdition" :users-responsables="usersResponsables"
                       @save="sauvegarderEdition" @cancel="clientEnEdition = null" />
        </div>
      </div>

      <div class="card" v-if="!showForm && !clientEnEdition">
        <div class="card-header d-flex justify-content-between align-items-center">
          <i class="bi bi-list"></i> Liste des clients
          <div class="d-flex gap-2">
            <input type="text" class="form-control form-control-sm" placeholder="Rechercher..." v-model="searchTerm" style="width: 200px;">
            <button class="btn btn-primary btn-sm" @click="ouvrirNouveauClient" v-if="!showForm">Nouveau client</button>
          </div>
        </div>
        <div class="card-body">
          <div class="table-responsive">
            <table class="table table-hover">
              <thead>
                <tr>
                  <th @click="tri('nom')" style="cursor: pointer;" :title="getSortTitle('nom')">
                    Nom <i :class="getSortIcon('nom')"></i>
                  </th>
                  <th @click="tri('type')" style="cursor: pointer;" :title="getSortTitle('type')">
                    Type <i :class="getSortIcon('type')"></i>
                  </th>
                  <th @click="tri('nbAdresses')" style="cursor: pointer;" :title="getSortTitle('nbAdresses')">
                    Adresses livraison <i :class="getSortIcon('nbAdresses')"></i>
                  </th>
                  <th @click="tri('responsable')" style="cursor: pointer;" :title="getSortTitle('responsable')">
                    Responsable <i :class="getSortIcon('responsable')"></i>
                  </th>
                  <th @click="tri('nbContacts')" style="cursor: pointer;" :title="getSortTitle('nbContacts')">
                    Contacts <i :class="getSortIcon('nbContacts')"></i>
                  </th>
                  <th @click="tri('produitsAchetes')" style="cursor: pointer;" :title="getSortTitle('produitsAchetes')">
                    Produits achetés <i :class="getSortIcon('produitsAchetes')"></i>
                  </th>
                  <th style="width: 100px;">Actions</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="client in clientsFiltresTries" :key="client.id">
                  <td class="text-start">{{ client.nom }}</td>
                  <td class="text-start">{{ client.type }}</td>
                  <td class="text-center">{{ (client.adressesLivraison || []).length }}</td>
                  <td class="text-start">{{ getResponsableNom(client.responsableId) }}</td>
                  <td class="text-start">
                    <span class="badge bg-secondary">{{ (client.contacts || []).length }} contact(s)</span>
                  </td>
                  <td class="text-start"><small class="text-muted">{{ client.produitsAchetes || '-' }}</small></td>
                  <td class="text-nowrap">
                    <div class="btn-group btn-group-sm">
                      <button class="btn btn-warning" @click="editerClient(client)" title="Modifier"><i class="bi bi-pencil"></i></button>
                      <button class="btn btn-danger" @click="supprimerClient(client.id)" title="Supprimer"><i class="bi bi-trash"></i></button>
                    </div>
                  </td>
                </tr>
                <tr v-if="clientsFiltresTries.length === 0">
                  <td colspan="7" class="text-center">Aucun client trouvé</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>

    <div v-show="onglet === 'detail'" class="mt-3">
      <div class="card">
        <div class="card-header">Détail d'un client</div>
        <div class="card-body">
          <div class="row mb-4">
            <div class="col-md-4">
              <label>Client</label>
              <select class="form-select" v-model="clientDetailId" @change="chargerDetailClient">
                <option value="">-- Sélectionner --</option>
                <option v-for="c in clients" :key="c.id" :value="c.id">{{ c.nom }}</option>
              </select>
            </div>
          </div>
          <div v-if="clientDetail">

            <!-- Adresse de facturation -->
            <h5 class="text-primary mb-2"><i class="bi bi-receipt me-1"></i>Adresse de facturation</h5>
            <div class="alert alert-light border border-primary mb-4">
              <div v-if="clientDetail.adresseFacturation?.adresse || clientDetail.adresseFacturation?.ville">
                <strong>{{ clientDetail.adresseFacturation.adresse || '-' }}</strong><br>
                {{ clientDetail.adresseFacturation.ville || '' }}
              </div>
              <div v-else class="text-muted">Aucune adresse de facturation définie</div>
            </div>

            <!-- Adresses de livraison -->
            <h5 class="text-success mb-2"><i class="bi bi-truck me-1"></i>Adresses de livraison ({{ (clientDetail.adressesLivraison || []).length }})</h5>
            <table class="table table-sm table-bordered">
              <thead class="table-light"><tr><th>Nom</th><th>Adresse</th><th>Ville</th><th>Référence</th><th>Contacts</th></tr></thead>
              <tbody>
                <tr v-for="adr in clientDetail.adressesLivraison || []" :key="adr.id">
                  <td>
                    {{ adr.nom }}
                    <span v-if="!adr.actif" class="badge bg-secondary ms-1">inactif</span>
                  </td>
                  <td>{{ adr.adresse || '-' }}</td>
                  <td>{{ adr.ville || '-' }}</td>
                  <td><small class="text-muted">{{ adr.reference || '-' }}</small></td>
                  <td>
                    <span v-for="c in contactsPourAdresse(clientDetail, adr.id)" :key="c.id" class="badge bg-info me-1">
                      {{ c.nom }}{{ c.fonction ? ' (' + c.fonction + ')' : '' }}
                    </span>
                  </td>
                </tr>
              </tbody>
            </table>

            <!-- Cartes synthèse -->
            <div class="row mt-4">
              <div class="col-md-4">
                <div class="card bg-light">
                  <div class="card-body text-center">
                    <h6>Sommes dues</h6>
                    <p class="display-6">{{ formatMontant(sommesDuTotal, deviseAffichage) }}</p>
                    <small>{{ deviseAffichage }} <span v-if="deviseAffichage === 'CDF'" class="text-muted">(taux : 1 USD = {{ formatMontant(tauxChangeJour, 'CDF') }} CDF)</span></small>
                  </div>
                </div>
              </div>
              <div class="col-md-4">
                <div class="card bg-light">
                  <div class="card-body text-center">
                    <h6 title="Volume facturé (litres) non encore livré au client">Volume à livrer</h6>
                    <p class="display-6">{{ volumeRestant }} L</p>
                    <small class="text-muted">Facturé − Livré (BL)</small>
                  </div>
                </div>
              </div>
              <div class="col-md-4"><div class="card bg-light"><div class="card-body text-center"><h6>Factures impayées</h6><p class="display-6">{{ nbFacturesImpayees }}</p></div></div></div>
            </div>

            <!-- ✅ NOUVEAU : Liste des factures du client -->
            <h5 class="text-info mb-2 mt-4">
              <i class="bi bi-file-earmark-text me-1"></i>Factures du client ({{ facturesClientDetail.length }})
            </h5>
            <div class="table-responsive">
              <table class="table table-sm table-bordered">
                <thead class="table-light">
                  <tr>
                    <th @click="triFacture('numero')" style="cursor: pointer;" title="Cliquer pour trier">
                      N° <i :class="getSortIconFacture('numero')"></i>
                    </th>
                    <th @click="triFacture('date')" style="cursor: pointer;" title="Cliquer pour trier">
                      Date <i :class="getSortIconFacture('date')"></i>
                    </th>
                    <th @click="triFacture('typeFacture')" style="cursor: pointer;" title="Cliquer pour trier">
                      Type <i :class="getSortIconFacture('typeFacture')"></i>
                    </th>
                    <th @click="triFacture('totalHT')" class="text-end" style="cursor: pointer;" title="Cliquer pour trier">
                      Payé / Total <i :class="getSortIconFacture('totalHT')"></i>
                    </th>
                    <th @click="triFacture('devise')" style="cursor: pointer;" title="Cliquer pour trier">
                      Devise <i :class="getSortIconFacture('devise')"></i>
                    </th>
                    <th @click="triFacture('statutPaiement')" style="cursor: pointer;" title="Cliquer pour trier">
                      Paiement <i :class="getSortIconFacture('statutPaiement')"></i>
                    </th>
                    <th @click="triFacture('statutLivraison')" style="cursor: pointer;" title="Cliquer pour trier">
                      Livraison <i :class="getSortIconFacture('statutLivraison')"></i>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="f in facturesClientDetailTriees" :key="f.id">
                    <td>
                      <a href="#" @click.prevent="ouvrirFacture(f)"
                         class="text-decoration-none fw-bold" title="Ouvrir dans la page Factures">
                        {{ f.numero }} <i class="bi bi-box-arrow-up-right small"></i>
                      </a>
                    </td>
                    <td>{{ formatDate(f.date) }}</td>
                    <td>{{ f.typeFacture === 'autre' ? 'Autre' : 'Huile' }}</td>
                    <td class="text-end">
                      {{ formatMontant(f.totalPaye || 0, f.devise) }}
                      <span class="text-muted">/</span>
                      {{ formatMontant(f.totalHT, f.devise) }}
                    </td>
                    <td>{{ f.devise }}</td>
                    <td>
                      <span class="badge" :class="getPaiementClassSimple(f)">{{ getPaiementLabelSimple(f) }}</span>
                    </td>
                    <td>
                      <span v-if="f.typeFacture !== 'autre'" class="badge" :class="getLivraisonClassSimple(f)">
                        {{ getLivraisonLabelSimple(f) }}
                      </span>
                      <span v-else class="text-muted">-</span>
                    </td>
                  </tr>
                  <tr v-if="facturesClientDetail.length === 0">
                    <td colspan="7" class="text-center text-muted">Aucune facture pour ce client</td>
                  </tr>
                </tbody>
              </table>
            </div>

          </div>
          <div v-else class="alert alert-info">Sélectionnez un client pour afficher les détails.</div>
        </div>
      </div>
    </div>

    <!-- Modal réattribution -->
    <div v-if="modalReattribution" class="modal" style="display: block; background: rgba(0,0,0,0.5);">
      <div class="modal-dialog">
        <div class="modal-content">
          <div class="modal-header">
            <h5>Réattribuer {{ clientsSansResponsable.length }} client(s)</h5>
            <button type="button" class="btn-close" @click="modalReattribution = false"></button>
          </div>
          <div class="modal-body">
            <p>Sélectionnez le nouveau responsable :</p>
            <select class="form-select" v-model="nouveauResponsableId">
              <option value="">-- Sélectionner --</option>
              <option v-for="u in usersResponsables" :key="u.id" :value="u.id">{{ u.nom }}</option>
            </select>
          </div>
          <div class="modal-footer">
            <button class="btn btn-secondary" @click="modalReattribution = false">Annuler</button>
            <button class="btn btn-primary" @click="confirmerReattribution" :disabled="!nouveauResponsableId">Réattribuer</button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { db } from '../db';
import apiService from '../services/api';
import { getTauxPourDate, totalPayeFacture } from '../utils/taux';
import ClientForm from './ClientForm.vue';

export default {
  name: 'Clients',
  components: { ClientForm },
  data() {
    return {
      onglet: ['liste', 'detail'].includes(this.$route?.query?.tab) ? this.$route.query.tab : 'liste',
      clients: [],
      usersResponsables: [],
      conditionnements: [],
      searchTerm: '',
      triColonne: 'nom',
      triOrdre: 'asc',
      showForm: false,
      nouveauClient: null,
      clientEnEdition: null,
      clientDetailId: null,
      clientDetail: null,
      facturesClientDetail: [],
      triFactureColonne: 'date',
      triFactureOrdre: 'desc',
      volumeRestant: 0,
      deviseAffichage: 'CDF',
      tauxChangeJour: 2500,
      modalReattribution: false,
      nouveauResponsableId: '',
    };
  },
  computed: {
    currentUser() {
      return JSON.parse(localStorage.getItem('currentUser') || '{}');
    },
    clientsFiltresTries() {
      let result = this.clients;
      const cg = this.currentUser.clientGroups;
      const bypass = !cg
        || Object.keys(cg).length === 0
        || cg['*'] === 'ecriture'
        || cg['*'] === 'lecture';

      if (!bypass) {
        result = result.filter(c =>
          c.responsableId === this.currentUser.id ||
          (c.responsableId && cg[c.responsableId] && cg[c.responsableId] !== 'aucun')
        );
      }
      if (this.searchTerm) {
        const term = this.searchTerm.toLowerCase();
        result = result.filter(c => (c.nom && c.nom.toLowerCase().includes(term)) ||
          (c.telephone && c.telephone.toLowerCase().includes(term)) ||
          (c.email && c.email.toLowerCase().includes(term)));
      }
      result = [...result].sort((a, b) => {
        const col = this.triColonne;
        const ordre = this.triOrdre;

        // Tri numérique : nombre d'adresses
        if (col === 'nbAdresses') {
          const va = (a.adressesLivraison || []).length;
          const vb = (b.adressesLivraison || []).length;
          return ordre === 'asc' ? va - vb : vb - va;
        }
        // Tri numérique : nombre de contacts
        if (col === 'nbContacts') {
          const va = (a.contacts || []).length;
          const vb = (b.contacts || []).length;
          return ordre === 'asc' ? va - vb : vb - va;
        }
        // Tri alphabétique : responsable (les non-assignés toujours en dernier)
        if (col === 'responsable') {
          const ra = a.responsableId ? (this.getResponsableNom(a.responsableId) || '').toLowerCase() : null;
          const rb = b.responsableId ? (this.getResponsableNom(b.responsableId) || '').toLowerCase() : null;
          if (ra === null && rb === null) return 0;
          if (ra === null) return 1;
          if (rb === null) return -1;
          return ordre === 'asc' ? ra.localeCompare(rb) : rb.localeCompare(ra);
        }
        // Tri alphabétique : produits achetés
        if (col === 'produitsAchetes') {
          const va = (a.produitsAchetes || '').toLowerCase();
          const vb = (b.produitsAchetes || '').toLowerCase();
          return ordre === 'asc' ? va.localeCompare(vb) : vb.localeCompare(va);
        }
        // Tri par défaut (nom, type)
        const va = (a[col] || '').toString().toLowerCase();
        const vb = (b[col] || '').toString().toLowerCase();
        return ordre === 'asc' ? va.localeCompare(vb) : vb.localeCompare(va);
      });
      return result;
    },
    clientsSansResponsable() {
      return this.clients.filter(c => !c.responsableId);
    },
    // ✅ Somme due recalculée dans la devise d'affichage (conversion automatique)
    sommesDuTotal() {
      return (this.facturesClientDetail || [])
        .filter(f => f.statutPaiement !== 'payée')
        .reduce((s, f) => {
          // totalPaye est calculé dans chargerDetailClient() à partir de mouvementsCaisse
          // (cumul des montant_converti_facture, comme sur la page Factures)
          const resteEnDeviseFacture = (f.totalHT || 0) - (f.totalPaye || 0);
          return s + this.convertirMontant(resteEnDeviseFacture, f.devise, this.deviseAffichage);
        }, 0);
    },
    nbFacturesImpayees() {
      return (this.facturesClientDetail || [])
        .filter(f => f.statutPaiement !== 'payée').length;
    },
    facturesClientDetailTriees() {
      const col = this.triFactureColonne;
      const ordre = this.triFactureOrdre;
      return [...(this.facturesClientDetail || [])].sort((a, b) => {
        let va, vb;
        switch (col) {
          case 'numero':
            va = (a.numero || '').toLowerCase();
            vb = (b.numero || '').toLowerCase();
            break;
          case 'date':
            va = new Date(a.date).getTime();
            vb = new Date(b.date).getTime();
            break;
          case 'typeFacture':
            va = a.typeFacture === 'autre' ? 1 : 0;
            vb = b.typeFacture === 'autre' ? 1 : 0;
            break;
          case 'totalHT':
            va = a.totalHT || 0;
            vb = b.totalHT || 0;
            break;
          case 'devise':
            va = (a.devise || '').toLowerCase();
            vb = (b.devise || '').toLowerCase();
            break;
          case 'statutPaiement':
            va = this.getPaiementLabelSimple(a);
            vb = this.getPaiementLabelSimple(b);
            break;
          case 'statutLivraison':
            va = this.getLivraisonLabelSimple(a);
            vb = this.getLivraisonLabelSimple(b);
            break;
          default:
            return 0;
        }
        if (va === vb) return 0;
        const cmp = va > vb ? 1 : -1;
        return ordre === 'asc' ? cmp : -cmp;
      });
    },
  },
  watch: {
    onglet(val) {
      if (this.$route.query.tab !== val) {
        this.$router.replace({ query: { ...this.$route.query, tab: val } });
      }
    },
  },

  async mounted() {
    await this.chargerClients();
    await this.chargerResponsables();
    this.conditionnements = await db.conditionnements.toArray();
    // Q3 : cascade exact → dernier connu → 2500 (via helper)
    this.tauxChangeJour = await getTauxPourDate(new Date().toISOString().slice(0, 10));
  },
  methods: {
    async chargerClients() { this.clients = await db.clients.toArray() || []; },
    async chargerResponsables() {
      const users = await db.utilisateurs.toArray();
      this.usersResponsables = users.filter(u => {
        const p = u.permissions || {};
        const level = p.clientsFactures || p.clients || 'aucun';
        return level === 'ecriture' || level === 'ecriture_apres_cloture';
      });
    },
    ouvrirNouveauClient() {
      const contact1 = { id: crypto.randomUUID(), nom: '', fonction: '', telephone: '', email: '' };
      this.nouveauClient = {
        id: crypto.randomUUID(),
        nom: '', type: 'boutique', secteur: '', produitsAchetes: '', notes: '',
        responsableId: '',
        adresseFacturation: { adresse: '', ville: '', telephone: '', email: '', contactIds: [contact1.id] },
        adressesLivraison: [{
          id: crypto.randomUUID(), nom: 'Magasin principal',
          adresse: '', ville: '', telephone: '', email: '', actif: true,
          contactIds: [contact1.id]
        }],
        contacts: [contact1]
      };
      this.showForm = true;
    },
    async ajouterClient(data) {
      try {
        const { id, ...rest } = data;
        await apiService.ajouter('clients', rest);
        await this.chargerClients();
        this.nouveauClient = null;
        this.showForm = false;
        alert('Client ajouté');
      } catch (e) { console.error(e); alert('Erreur'); }
    },
    async supprimerClient(id) {
      if (!confirm('Supprimer ce client ?')) return;
      try {
        await apiService.supprimer('clients', id);
        await this.chargerClients();
      } catch (e) { console.error(e); alert('Erreur'); }
    },
    editerClient(client) {
      this.clientEnEdition = JSON.parse(JSON.stringify(client));
    },
    async sauvegarderEdition(data) {
      try {
        const { id, ...rest } = data;
        await apiService.modifier('clients', id, rest);
        await this.chargerClients();
        this.clientEnEdition = null;
        alert('Client modifié');
      } catch (e) { console.error(e); alert('Erreur'); }
    },
    tri(col) {
      if (this.triColonne === col) this.triOrdre = this.triOrdre === 'asc' ? 'desc' : 'asc';
      else { this.triColonne = col; this.triOrdre = 'asc'; }
    },
    // ✅ Icône de tri : flèche active si colonne triée, sinon icône discrète
    getSortIcon(col) {
      if (this.triColonne === col) {
        return this.triOrdre === 'asc' ? 'bi bi-caret-up-fill' : 'bi bi-caret-down-fill';
      }
      return 'bi bi-arrow-down-up text-muted opacity-25';
    },
    getSortTitle(col) {
      if (this.triColonne === col) {
        return this.triOrdre === 'asc' ? 'Trier décroissant' : 'Trier croissant';
      }
      return 'Cliquer pour trier';
    },
    getResponsableNom(id) {
      if (!id) return '⚠️ Non assigné';
      const u = this.usersResponsables.find(u => u.id === id);
      return u ? u.nom : '(supprimé)';
    },
    formatDate(d) { return d ? new Date(d).toLocaleDateString('fr-FR') : ''; },
    formatMontant(m, dev) {
      if (m === undefined || m === null) return '0';
      if (dev === 'CDF') return new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 0 }).format(Math.round(m)).replace(/\s/g, "'");
      return new Intl.NumberFormat('fr-FR', { minimumFractionDigits: 1, maximumFractionDigits: 1 }).format(m).replace(/\s/g, "'");
    },
    // ✅ Conversion de devise (1 USD = tauxChangeJour CDF)
    convertirMontant(montant, deviseSource, deviseCible) {
      if (!montant) return 0;
      if (deviseSource === deviseCible) return montant;
      if (deviseSource === 'USD' && deviseCible === 'CDF') return montant * this.tauxChangeJour;
      if (deviseSource === 'CDF' && deviseCible === 'USD') return montant / this.tauxChangeJour;
      return montant;
    },
    contactsPourAdresse(client, adrId) {
      const adr = (client.adressesLivraison || []).find(a => a.id === adrId);
      if (!adr) return [];
      const ids = adr.contactIds || [];
      return (client.contacts || []).filter(c => ids.includes(c.id));
    },
    async chargerDetailClient() {
      if (!this.clientDetailId) {
        this.clientDetail = null;
        this.facturesClientDetail = [];
        this.volumeRestant = 0;
        return;
      }
      this.clientDetail = this.clients.find(c => c.id === this.clientDetailId);
      if (!this.clientDetail) return;

      const factures = await db.factures.where('clientId').equals(this.clientDetailId).toArray();

      // ✅ Enrichir chaque facture avec le total payé en devise facture
      //    (même logique que la page Factures : cumul de montant_converti_facture
      //     sur les mouvements de caisse validés, toutes devises confondues)
      // Strategy A : totalPaye recalculé depuis les paiements bruts
      const facturesEnrichies = await Promise.all(factures.map(async (f) => {
        const totalPaye = await totalPayeFacture(f.id, f.devise);
        return { ...f, totalPaye };
      }));

      this.facturesClientDetail = facturesEnrichies
        .sort((a, b) => new Date(b.date) - new Date(a.date));

      // ✅ Volume à livrer = somme des volumes des factures NON livrées.
      //    Le statutLivraison est la source de vérité : une facture "livrée"
      //    ne contribue plus, même si ses bl_lignes ont divergé après édition.
      let volRestant = 0;
      const capacites = {};
      this.conditionnements.forEach(c => capacites[c.id] = c.capaciteL);
      for (const f of factures) {
        if (f.typeFacture === 'autre') continue;      // pas de conditionnement
        if (f.statutLivraison === 'livrée') continue; // déjà livrée → 0 restant
        const lignes = await db.facture_lignes.where('factureId').equals(f.id).toArray();
        volRestant += lignes.reduce((s, l) => s + l.quantite * (capacites[l.conditionnementId] || 0), 0);
      }
      this.volumeRestant = volRestant;
    },
    // ✅ Badges simplifiés pour la liste des factures dans le détail client
    getPaiementLabelSimple(f) {
      if (f.statutPaiement === 'payée') return 'Payée';
      if (f.statutPaiement === 'partiel') return 'Partiel';
      return 'En attente';
    },
    getPaiementClassSimple(f) {
      if (f.statutPaiement === 'payée') return 'bg-success';
      if (f.statutPaiement === 'partiel') return 'bg-warning text-dark';
      return 'bg-info text-dark';
    },
    getLivraisonLabelSimple(f) {
      return f.statutLivraison === 'livrée' ? 'Livrée' : 'À livrer';
    },
    getLivraisonClassSimple(f) {
      return f.statutLivraison === 'livrée' ? 'bg-success' : 'bg-primary';
    },
    triFacture(col) {
      if (this.triFactureColonne === col) {
        this.triFactureOrdre = this.triFactureOrdre === 'asc' ? 'desc' : 'asc';
      } else {
        this.triFactureColonne = col;
        this.triFactureOrdre = 'asc';
      }
    },
    getSortIconFacture(col) {
      if (this.triFactureColonne === col) {
        return this.triFactureOrdre === 'asc' ? 'bi bi-caret-up-fill' : 'bi bi-caret-down-fill';
      }
      return 'bi bi-arrow-down-up text-muted opacity-25';
    },
    // ✅ Ouvre la facture dans la page Factures (modal de détail auto-ouvert)
    ouvrirFacture(f) {
      this.$router.push({ path: '/factures', query: { voir: f.id } });
    },
    ouvrirReattribution() {
      this.nouveauResponsableId = '';
      this.modalReattribution = true;
    },
    async confirmerReattribution() {
      if (!this.nouveauResponsableId) return;
      for (const c of this.clientsSansResponsable) {
        await apiService.modifier('clients', c.id, { responsableId: this.nouveauResponsableId });
      }
      this.modalReattribution = false;
      await this.chargerClients();
      alert('Clients réattribués');
    },
  },
};
</script>