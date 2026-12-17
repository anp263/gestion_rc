<template>
  <form @submit.prevent="valider">
    <ul class="nav nav-tabs mb-3">
      <li class="nav-item">
        <a class="nav-link" :class="{ active: onglet === 'identite' }" href="#" @click.prevent="onglet = 'identite'">
          <i class="bi bi-person me-1"></i>Identité & Contacts
        </a>
      </li>
      <li class="nav-item">
        <a class="nav-link" :class="{ active: onglet === 'adresses' }" href="#" @click.prevent="onglet = 'adresses'">
          <i class="bi bi-geo-alt me-1"></i>Adresses
        </a>
      </li>
    </ul>

    <!-- ============ ONGLET 1 : IDENTITÉ + CONTACTS ============ -->
    <div v-show="onglet === 'identite'">
      <div class="card shadow-sm mb-3">
        <div class="card-header bg-light"><strong><i class="bi bi-building me-1"></i>Identité</strong></div>
        <div class="card-body">
          <div class="row g-3">
            <div class="col-md-4">
              <label class="form-label">Nom *</label>
              <input type="text" class="form-control" v-model="local.nom" required>
            </div>
            <div class="col-md-4">
              <label class="form-label">Type</label>
              <select class="form-select" v-model="local.type">
                <option value="boutique">Boutique</option>
                <option value="supermarché">Supermarché</option>
                <option value="privé">Privé</option>
                <option value="autre">Autre</option>
              </select>
            </div>
            <div class="col-md-4">
              <label class="form-label">Responsable client *</label>
              <select class="form-select" v-model="local.responsableId" required>
                <option value="">-- Sélectionner --</option>
                <option v-for="u in usersResponsables" :key="u.id" :value="u.id">{{ u.nom }} ({{ u.role }})</option>
              </select>
            </div>
            <div class="col-md-12">
              <label class="form-label">Notes</label>
              <textarea class="form-control" v-model="local.notes" rows="2"></textarea>
            </div>
          </div>
        </div>
      </div>

      <div class="card shadow-sm mb-3">
        <div class="card-header bg-light d-flex justify-content-between align-items-center">
          <strong><i class="bi bi-people me-1"></i>Contacts <small class="text-muted">(au moins 1 obligatoire)</small></strong>
          <button type="button" class="btn btn-sm btn-outline-success" @click="ajouterContact">
            <i class="bi bi-plus-circle me-1"></i>Contact
          </button>
        </div>
        <div class="card-body">
          <div v-for="(contact, idx) in local.contacts" :key="contact.id"
               class="border rounded p-3 mb-2">
            <div class="d-flex justify-content-between align-items-center mb-2">
              <strong class="text-muted">Contact {{ idx + 1 }}</strong>
              <button type="button" class="btn btn-sm btn-outline-danger"
                      @click="supprimerContact(idx)" :disabled="local.contacts.length <= 1">
                <i class="bi bi-trash"></i>
              </button>
            </div>
            <div class="row g-2">
              <div class="col-md-4">
                <label class="small">Nom *</label>
                <input type="text" class="form-control form-control-sm" v-model="contact.nom" required>
              </div>
              <div class="col-md-3">
                <label class="small">Fonction</label>
                <input type="text" class="form-control form-control-sm" v-model="contact.fonction" placeholder="ex : Gérant">
              </div>
              <div class="col-md-2">
                <label class="small">Téléphone</label>
                <input type="text" class="form-control form-control-sm" v-model="contact.telephone">
              </div>
              <div class="col-md-3">
                <label class="small">Courriel</label>
                <input type="email" class="form-control form-control-sm" v-model="contact.email">
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- ============ ONGLET 2 : ADRESSES ============ -->
    <div v-show="onglet === 'adresses'">
      <!-- Adresse de facturation -->
      <div class="card shadow-sm mb-3 border-primary">
        <div class="card-header bg-primary text-white">
          <strong><i class="bi bi-receipt me-2"></i>ADRESSE DE FACTURATION</strong>
          <small class="ms-2 opacity-75">(où la facture est envoyée)</small>
        </div>
        <div class="card-body">
          <div class="row g-2">
            <div class="col-md-8">
              <label class="small">Adresse</label>
              <input type="text" class="form-control" v-model="local.adresseFacturation.adresse">
            </div>
            <div class="col-md-4">
              <label class="small">Ville</label>
              <input type="text" class="form-control" v-model="local.adresseFacturation.ville">
            </div>
          </div>
          <div class="mt-3">
            <label class="small text-muted">Contacts assignés à la facturation</label>
            <div v-if="local.contacts.length === 0" class="text-muted small">Aucun contact défini (onglet Identité).</div>
            <div v-else class="d-flex flex-wrap gap-3 mt-1">
              <div v-for="c in local.contacts" :key="c.id" class="form-check">
                <input class="form-check-input" type="checkbox"
                       :value="c.id" v-model="local.adresseFacturation.contactIds" :id="'fac_'+c.id">
                <label class="form-check-label small" :for="'fac_'+c.id">
                  {{ c.nom }}{{ c.fonction ? ' (' + c.fonction + ')' : '' }}
                </label>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Adresses de livraison -->
      <div class="card shadow-sm mb-3 border-success">
        <div class="card-header bg-success text-white d-flex justify-content-between align-items-center">
          <div>
            <strong><i class="bi bi-truck me-2"></i>ADRESSES DE LIVRAISON ({{ local.adressesLivraison.length }})</strong>
            <small class="ms-2 opacity-75">(où les marchandises sont livrées)</small>
          </div>
          <button type="button" class="btn btn-sm btn-light" @click="ajouterAdresse">
            <i class="bi bi-plus-circle me-1"></i>Ajouter une adresse
          </button>
        </div>
        <div class="card-body">
          <div v-for="(adr, idx) in local.adressesLivraison" :key="adr.id"
               class="border rounded p-3 mb-3" style="background: #fafbfc;">
            <div class="d-flex justify-content-between align-items-center mb-2">
              <div class="d-flex align-items-center gap-2">
                <strong class="text-muted">Adresse {{ idx + 1 }}</strong>
                <div class="form-check form-switch ms-2 mb-0">
                  <input class="form-check-input" type="checkbox" v-model="adr.actif" :id="'act_'+adr.id">
                  <label class="form-check-label small" :for="'act_'+adr.id">
                    {{ adr.actif ? 'Active' : 'Inactive' }}
                  </label>
                </div>
              </div>
              <button type="button" class="btn btn-sm btn-outline-danger"
                      @click="supprimerAdresse(idx)" :disabled="local.adressesLivraison.length <= 1">
                <i class="bi bi-trash"></i>
              </button>
            </div>
            <div class="row g-2">
              <div class="col-md-3">
                <label class="small">Nom *</label>
                <input type="text" class="form-control form-control-sm" v-model="adr.nom" required>
              </div>
              <div class="col-md-4">
                <label class="small">Adresse</label>
                <input type="text" class="form-control form-control-sm" v-model="adr.adresse">
              </div>
              <div class="col-md-2">
                <label class="small">Ville</label>
                <input type="text" class="form-control form-control-sm" v-model="adr.ville">
              </div>
              <div class="col-md-3">
                <label class="small">Référence <i class="bi bi-info-circle text-muted" title="Instruction pour le livreur"></i></label>
                <input type="text" class="form-control form-control-sm" v-model="adr.reference" placeholder="ex: livrer avant 14h">
              </div>
            </div>
            <div class="mt-2">
              <label class="small text-muted">Contacts assignés à cette adresse</label>
              <div v-if="local.contacts.length === 0" class="text-muted small">Aucun contact défini (onglet Identité).</div>
              <div v-else class="d-flex flex-wrap gap-3 mt-1">
                <div v-for="c in local.contacts" :key="c.id" class="form-check">
                  <input class="form-check-input" type="checkbox"
                         :value="c.id" v-model="adr.contactIds" :id="'adr_'+adr.id+'_'+c.id">
                  <label class="form-check-label small" :for="'adr_'+adr.id+'_'+c.id">
                    {{ c.nom }}{{ c.fonction ? ' (' + c.fonction + ')' : '' }}
                  </label>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div class="d-flex justify-content-end gap-2 mt-3 pt-3 border-top">
      <button type="button" class="btn btn-secondary" @click="$emit('cancel')">Annuler</button>
      <button type="submit" class="btn btn-success">
        <i class="bi bi-check-circle me-1"></i>Enregistrer
      </button>
    </div>
  </form>
</template>

<script>
export default {
  name: 'ClientForm',
  props: {
    client: { type: Object, required: true },
    usersResponsables: { type: Array, default: () => [] },
  },
  emits: ['save', 'cancel'],
  data() {
    return {
      onglet: 'identite',
      local: this.normaliser(JSON.parse(JSON.stringify(this.client)))
    };
  },
  watch: {
    client: {
      handler(v) { this.local = this.normaliser(JSON.parse(JSON.stringify(v))); },
      deep: true
    }
  },
  methods: {
    normaliser(c) {
      const contacts = (c.contacts || []).map(ct => ({
        id: ct.id || crypto.randomUUID(),
        nom: ct.nom || '',
        fonction: ct.fonction || '',
        telephone: ct.telephone || '',
        email: ct.email || ''
      }));
      const adressesLivraison = (c.adressesLivraison || []).map(adr => ({
        id: adr.id || crypto.randomUUID(),
        nom: adr.nom || '',
        adresse: adr.adresse || '',
        ville: adr.ville || '',
        reference: adr.reference || '',
        actif: adr.actif !== false,
        contactIds: adr.contactIds || (c.contacts || []).filter(ct => (ct.adresseIds || []).includes(adr.id)).map(ct => ct.id)
      }));
      if (adressesLivraison.length === 0) {
        adressesLivraison.push({
          id: crypto.randomUUID(), nom: 'Magasin principal',
          adresse: '', ville: '', reference: '', actif: true, contactIds: []
        });
      }
      const af = c.adresseFacturation || {};
      const adresseFacturation = {
        adresse: af.adresse || '',
        ville: af.ville || '',
        contactIds: af.contactIds || []
      };
      if (contacts.length === 0) {
        contacts.push({ id: crypto.randomUUID(), nom: '', fonction: '', telephone: '', email: '' });
      }
      return {
        ...c,
        contacts,
        adressesLivraison,
        adresseFacturation
      };
    },

    ajouterAdresse() {
      this.local.adressesLivraison.push({
        id: crypto.randomUUID(), nom: 'Nouvelle adresse',
        adresse: '', ville: '', reference: '', actif: true, contactIds: []
      });
    },
    supprimerAdresse(idx) {
      if (this.local.adressesLivraison.length <= 1) {
        alert('Au moins une adresse est requise');
        return;
      }
      const adr = this.local.adressesLivraison[idx];
      const nbContacts = (adr.contactIds || []).length;
      if (nbContacts > 0) {
        if (!confirm(`Cette adresse a ${nbContacts} contact(s) assigné(s).\nSupprimer quand même ?\nLes contacts resteront dans la liste mais perdront cette assignation.`)) {
          return;
        }
      }
      this.local.adressesLivraison.splice(idx, 1);
    },
    ajouterContact() {
      this.local.contacts.push({
        id: crypto.randomUUID(), nom: '', fonction: '', telephone: '', email: ''
      });
    },
    supprimerContact(idx) {
      if (this.local.contacts.length <= 1) {
        alert('Au moins un contact est requis');
        return;
      }
      const c = this.local.contacts[idx];
      this.local.adresseFacturation.contactIds = (this.local.adresseFacturation.contactIds || []).filter(id => id !== c.id);
      this.local.adressesLivraison.forEach(adr => {
        adr.contactIds = (adr.contactIds || []).filter(id => id !== c.id);
      });
      this.local.contacts.splice(idx, 1);
    },
    valider() {
      if (!this.local.nom) return alert('Le nom est obligatoire');
      if (!this.local.responsableId) return alert('Le responsable est obligatoire');
      if (this.local.contacts.length === 0) return alert('Au moins un contact est requis');
      for (const c of this.local.contacts) {
        if (!c.nom) return alert('Tous les contacts doivent avoir un nom');
      }
      if (this.local.adressesLivraison.length === 0) return alert('Au moins une adresse de livraison est requise');
      for (const adr of this.local.adressesLivraison) {
        if (!adr.nom) return alert('Toutes les adresses doivent avoir un nom');
      }
      for (const adr of this.local.adressesLivraison) {
        if ((adr.contactIds || []).length === 0) {
          return alert(`L'adresse "${adr.nom}" doit avoir au moins un contact assigné`);
        }
      }
      if ((this.local.adresseFacturation.contactIds || []).length === 0) {
        return alert('L\'adresse de facturation doit avoir au moins un contact assigné');
      }
      delete this.local.telephone;
      delete this.local.email;
      this.$emit('save', this.local);
    },
  },
};
</script>