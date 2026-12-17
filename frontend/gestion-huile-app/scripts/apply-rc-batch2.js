// scripts/apply-rc-batch2.js
const fs = require('fs');
const path = require('path');

function applyFixes(filePath, fixes) {
  if (!fs.existsSync(filePath)) {
    console.error(`❌ Fichier introuvable : ${filePath}`);
    return false;
  }
  let content = fs.readFileSync(filePath, 'utf8');
  let applied = 0;
  const failed = [];
  console.log(`\n📝 ${path.basename(filePath)}`);
  for (let i = 0; i < fixes.length; i++) {
    const { search, replace, label } = fixes[i];
    if (content.includes(search)) {
      content = content.replace(search, replace);
      applied++;
      console.log(`  ✅ ${label}`);
    } else {
      failed.push(label);
      console.log(`  ⚠️  ${label} — motif introuvable`);
    }
  }
  fs.writeFileSync(filePath, content);
  console.log(`  → ${applied}/${fixes.length} appliqués`);
  return failed.length === 0;
}

// ============================================================
// 2.1 — FACTURES.VUE : modèle d'impression
// ============================================================
const facturesFixes = [
  {
    label: 'Modèle facture par défaut (adresses + contact)',
    search: `    getModeleFactureParDefaut() {
        return \`<html>
      <head><title>Facture {{ numero }}</title></head>
      <body>
        <div style="text-align:center;">
          {{ coordonnees.logo }}
          <h2>{{ coordonnees.nom }}</h2>
          <p>{{ coordonnees.adresse }}<br>{{ coordonnees.telephone }} - {{ coordonnees.email }}</p>
          <p><small>{{ coordonnees.legalInfo }}</small></p>
        </div>
        <hr>
        <h1>FACTURE N° {{ numero }}</h1>
        <p><strong>Date :</strong> {{ date }}</p>
        <p><strong>Client :</strong> {{ client.nom }}</p>
        <p><strong>Vendeur :</strong> {{ vendeur.nom }}</p>
        <p><strong>Échéance :</strong> {{ echeance }}</p>
        <table border="1" cellpadding="5" cellspacing="0" style="width:100%; border-collapse:collapse;">
          <thead><tr><th>Conditionnement</th><th>Quantité</th><th>Prix unitaire</th><th>Total</th></tr></thead>
          <tbody>{{ lignesHtml }}</tbody>
        </table>
        <div style="text-align:right;">
          <p><strong>Sous-total :</strong> {{ sousTotal }}</p>
          <p><strong>Remise :</strong> {{ remise }}</p>
          <p><strong>Total :</strong> {{ totalHT }}</p>
        </div>
        <hr>
        <p>Conditions de paiement : {{ conditionsPaiement }}</p>
      </body>
      </html>\`;
      },`,
    replace: `    getModeleFactureParDefaut() {
        return \`<html>
      <head><title>Facture {{ numero }}</title></head>
      <body>
        <div style="text-align:center;">
          {{ coordonnees.logo }}
          <h2>{{ coordonnees.nom }}</h2>
          <p>{{ coordonnees.adresse }}<br>{{ coordonnees.telephone }} - {{ coordonnees.email }}</p>
          <p><small>{{ coordonnees.legalInfo }}</small></p>
        </div>
        <hr>
        <h1>FACTURE N° {{ numero }}</h1>
        <table style="width:100%; border-collapse:collapse; margin-bottom:10px;">
          <tr>
            <td style="vertical-align:top; width:50%; padding:5px;">
              <strong>Adresse de facturation</strong><br>
              {{ client.nom }}<br>
              {{ adresseFacturation }}
            </td>
            <td style="vertical-align:top; width:50%; padding:5px;">
              <strong>Adresse de livraison</strong><br>
              {{ client.nom }}<br>
              {{ adresseLivraison }}<br>
              <em>Contact : {{ contactLivraison.nom }} {{ contactLivraison.fonction }}</em>
            </td>
          </tr>
        </table>
        <p><strong>Date :</strong> {{ date }}</p>
        <p><strong>Vendeur :</strong> {{ vendeur.nom }}</p>
        <p><strong>Échéance :</strong> {{ echeance }}</p>
        <table border="1" cellpadding="5" cellspacing="0" style="width:100%; border-collapse:collapse;">
          <thead><tr><th>Conditionnement</th><th>Quantité</th><th>Prix unitaire</th><th>Total</th></tr></thead>
          <tbody>{{ lignesHtml }}</tbody>
        </table>
        <div style="text-align:right;">
          <p><strong>Sous-total :</strong> {{ sousTotal }}</p>
          <p><strong>Remise :</strong> {{ remise }}</p>
          <p><strong>Total :</strong> {{ totalHT }}</p>
        </div>
        <hr>
        <p>Conditions de paiement : {{ conditionsPaiement }}</p>
      </body>
      </html>\`;
      },`
  },
  {
    label: 'Injection des variables facture',
    search: `      const conditionsPaiement = facture.echeance === 'livraison' ? 'Paiement à la livraison' : \`Paiement à \${facture.echeance}\`;
      return html
        .replace(/{{ numero }}/g, facture.numero)
        .replace(/{{ date }}/g, this.formatDate(facture.date))
        .replace(/{{ client\\.nom }}/g, clientNom)
        .replace(/{{ vendeur\\.nom }}/g, vendeurNom)
        .replace(/{{ echeance }}/g, conditionsPaiement)`,
    replace: `      const conditionsPaiement = facture.echeance === 'livraison' ? 'Paiement à la livraison' : \`Paiement à \${facture.echeance}\`;
      const client = this.clients.find(c => c.id === facture.clientId);
      const adresseFacturation = facture.adresseFacturationSnapshot || (client?.adresseFacturation ? \`\${client.adresseFacturation.adresse}, \${client.adresseFacturation.ville}\` : '-');
      const adresseLivraison = facture.adresseLivraisonSnapshot || '-';
      const contactLivraison = (client?.contacts || []).find(c => c.id === facture.contactLivraisonId) || { nom: '-', fonction: '' };
      return html
        .replace(/{{ numero }}/g, facture.numero)
        .replace(/{{ date }}/g, this.formatDate(facture.date))
        .replace(/{{ client\\.nom }}/g, clientNom)
        .replace(/{{ adresseFacturation }}/g, adresseFacturation)
        .replace(/{{ adresseLivraison }}/g, adresseLivraison)
        .replace(/{{ contactLivraison\\.nom }}/g, contactLivraison.nom)
        .replace(/{{ contactLivraison\\.fonction }}/g, contactLivraison.fonction || '')
        .replace(/{{ vendeur\\.nom }}/g, vendeurNom)
        .replace(/{{ echeance }}/g, conditionsPaiement)`
  }
];

// ============================================================
// 2.2 — BONSLIVRAISON.VUE : contact de livraison
// ============================================================
const bonsLivraisonFixes = [
  {
    label: 'Ajout contactLivraisonId dans nouveauBL',
    search: `      nouveauBL: {
        factureId: '',
        siteId: '',
        date: new Date().toISOString().slice(0,10)
      },`,
    replace: `      nouveauBL: {
        factureId: '',
        siteId: '',
        date: new Date().toISOString().slice(0,10),
        contactLivraisonId: ''
      },
      contactLivraisonCourant: null,`
  },
  {
    label: 'Charger le contact lors de chargerLignesFacture',
    search: `    async chargerLignesFacture() {
      if (!this.nouveauBL.factureId) return;
      const lignes = await db.facture_lignes.where('factureId').equals(this.nouveauBL.factureId).toArray();`,
    replace: `    async chargerLignesFacture() {
      if (!this.nouveauBL.factureId) return;
      const facture = await db.factures.get(this.nouveauBL.factureId);
      if (facture) {
        const client = await db.clients.get(facture.clientId);
        const contactsAdr = (client?.contacts || []).filter(c => {
          const adr = (client?.adressesLivraison || []).find(a => a.id === facture.adresseLivraisonId);
          return (adr?.contactIds || []).includes(c.id);
        });
        this.contactLivraisonCourant = contactsAdr;
        this.nouveauBL.contactLivraisonId = facture.contactLivraisonId || (contactsAdr.length === 1 ? contactsAdr[0].id : '');
      }
      const lignes = await db.facture_lignes.where('factureId').equals(this.nouveauBL.factureId).toArray();`
  },
  {
    label: 'Ajout contactLivraisonId dans creerBL',
    search: `      const blData = {
        numero,
        factureId: this.nouveauBL.factureId,
        date: this.nouveauBL.date,
        siteId: this.nouveauBL.siteId,
        statut: 'brouillon',
        vendeurId: JSON.parse(localStorage.getItem('currentUser')).id,
        superviseurValidation: null,
        notes: ''
      };`,
    replace: `      const blData = {
        numero,
        factureId: this.nouveauBL.factureId,
        date: this.nouveauBL.date,
        siteId: this.nouveauBL.siteId,
        statut: 'brouillon',
        contactLivraisonId: this.nouveauBL.contactLivraisonId || null,
        vendeurId: JSON.parse(localStorage.getItem('currentUser')).id,
        superviseurValidation: null,
        notes: ''
      };`
  }
];

// ============================================================
// 2.3 — SETTINGS.VUE : journal d'audit refonte + filtre cible
// ============================================================
const settingsJournalFixes = [
  {
    label: 'auditFiltre : ajout entiteId (cible)',
    search: `      auditFiltre: {
        dateDebut: '',
        dateFin: '',
        utilisateurId: '',
        entite: '',
        action: ''
      },`,
    replace: `      auditFiltre: {
        dateDebut: '',
        dateFin: '',
        utilisateurId: '',
        entite: '',
        entiteId: '',
        action: ''
      },
      logDetailVisible: false,
      logDetail: null,`
  },
  {
    label: 'auditLogsFiltres : filtre cible',
    search: `  auditLogsFiltres() {
      return this.auditLogs;
    },`,
    replace: `  auditLogsFiltres() {
      let logs = this.auditLogs;
      if (this.auditFiltre.entiteId) {
        logs = logs.filter(l => l.entiteId === this.auditFiltre.entiteId);
      }
      return logs;
    },`
  },
  {
    label: 'Template journal audit (tableau + modal)',
    search: `          <!-- Journal d'audit -->
          <div v-show="sousOnglet === 'admin-journal'">
            <h4>Journal d'audit</h4>
            <div class="row mb-3">
              <div class="col-md-3">
                <label>Du</label>
                <input type="date" class="form-control" v-model="auditFiltre.dateDebut">
              </div>
              <div class="col-md-3">
                <label>Au</label>
                <input type="date" class="form-control" v-model="auditFiltre.dateFin">
              </div>
              <div class="col-md-2">
                <label>Utilisateur</label>
                <select class="form-select" v-model="auditFiltre.utilisateurId">
                  <option value="">Tous</option>
                  <option v-for="u in utilisateurs" :key="u.id" :value="u.id">{{ u.nom }}</option>
                </select>
              </div>
              <div class="col-md-2">
                <label>Entité</label>
                <select class="form-select" v-model="auditFiltre.entite">
                  <option value="">Toutes</option>
                  <option v-for="entite in entitesAuditees" :key="entite" :value="entite">{{ entite }}</option>
                </select>
              </div>
              <div class="col-md-2">
                <label>Action</label>
                <select class="form-select" v-model="auditFiltre.action">
                  <option value="">Toutes</option>
                  <option value="création">Création</option>
                  <option value="modification">Modification</option>
                  <option value="suppression">Suppression</option>
                </select>
              </div>
              <div class="col-md-1">
                <button class="btn btn-primary mt-4" @click="chargerAudit">Filtrer</button>
              </div>
              <div class="col-md-1">
                <button class="btn btn-outline-primary mt-4" @click="exporterAuditCSV">CSV</button>
              </div>
            </div>
            <div class="table-responsive">
              <table class="table table-sm table-hover">
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Utilisateur</th>
                    <th>Entité</th>
                    <th>Action</th>
                    <th>Détails</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="log in auditLogsFiltres" :key="log.id">
                    <td>{{ formatDateHeure(log.date) }}</td>
                    <td>{{ log.utilisateurNom }}</td>
                    <td>{{ log.entite }}</td>
                    <td>{{ log.action }}</td>
                    <td>{{ log.details }}</td>
                  </tr>
                  <tr v-if="auditLogsFiltres.length === 0">
                    <td colspan="5" class="text-center">Aucune entrée trouvée</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>`,
    replace: `          <!-- Journal d'audit -->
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
          </div>`
  },
  {
    label: 'Ajout helpers journal (après formatDateHeure)',
    search: `    formatDateHeure(dateStr) {
      if (!dateStr) return '';
      return new Date(dateStr).toLocaleString('fr-FR');
    },`,
    replace: `    formatDateHeure(dateStr) {
      if (!dateStr) return '';
      return new Date(dateStr).toLocaleString('fr-FR');
    },
    formatDateAudit(dateStr) {
      if (!dateStr) return '';
      const d = new Date(dateStr);
      const date = d.toLocaleDateString('fr-FR');
      const heure = d.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
      return \`\${date} à \${heure}\`;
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
      if (label && label !== 'N/A') return \`\${entite} : \${label}\`;
      if (log.entiteId) return \`\${entite} (\${log.entiteId.slice(0, 8)}…)\`;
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
        return \`\${parsed.changes.length} champ(s) modifié(s)\`;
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
    },`
  }
];

// ============================================================
// 2.4 — SETTINGS.VUE : reset avec mot de passe + log
// ============================================================
const settingsResetFixes = [
  {
    label: 'resetModule avec mot de passe + log',
    search: `    async resetModule(module) {
      let tables = [];
      const confirmMsg = {
        caisses: 'caisses, mouvements, semaines',
        stocks: 'stocks, transferts, inventaires',
        production: 'production, récolte, lots',
        clients: 'clients, factures, BL',
        finance: 'budgets, plan comptable, journaux',
        travailleurs: 'travailleurs, salaires, primes'
      };
      if (!confirm(\`Supprimer TOUTES les données du module \${module} (\${confirmMsg[module]}) ?\`)) return;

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
      
      for (const t of tables) {
        try { await db[t].clear(); } catch(e) { console.warn(\`Table \${t} non trouvée\`); }
      }
      alert(\`Module \${module} réinitialisé.\`);
      await this.chargerDonnees();
    },`,
    replace: `    async demanderMotDePasseAdmin() {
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
      const detailLignes = Object.entries(counts).filter(([, n]) => n > 0).map(([t, n]) => \`\${t} : \${n}\`).join(', ');
      try {
        await apiService.ajouter('journal_audit', {
          date: new Date().toISOString(),
          utilisateurId: current.id || 'système',
          utilisateurNom: current.nom || 'Système',
          entite: 'system',
          action: 'réinitialisation',
          entityLabel: \`Module \${module}\`,
          details: JSON.stringify({
            changes: null,
            summary: \`Réinitialisation module "\${module}" — \${total} ligne(s) supprimée(s)\`,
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
      if (!confirm(\`Supprimer TOUTES les données du module \${module} (\${confirmMsg[module]}) ?\`)) return;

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
        } catch(e) { console.warn(\`Table \${t} non trouvée\`); counts[t] = 0; }
      }
      await this.logReinitialisation(module, counts);
      alert(\`Module \${module} réinitialisé (\${Object.values(counts).reduce((a,b)=>a+b,0)} ligne(s)).\`);
      await this.chargerDonnees();
    },`
  },
  {
    label: 'resetAllData avec mot de passe',
    search: `    async resetAllData() {
      if (!confirm('⚠️ SUPPRIMER TOUTES LES DONNÉES (sauf utilisateurs et réglages) ? Cette action est IRRÉVERSIBLE.')) return;
      const allTables = [`,
    replace: `    async resetAllData() {
      if (!await this.demanderMotDePasseAdmin()) return;
      if (!confirm('⚠️ SUPPRIMER TOUTES LES DONNÉES (sauf utilisateurs et réglages) ? Cette action est IRRÉVERSIBLE.')) return;
      const allTables = [`
  },
  {
    label: 'resetAllData : log + comptage',
    search: `      for (const t of allTables) {
        try { 
          await db[t].clear(); 
        } catch(e) { 
          console.warn(\`Table \${t} introuvable ou erreur lors du clear :\`, e); 
        }
      }
      alert('Toutes les données ont été supprimées. Rechargez la page.');
      location.reload();
    },`,
    replace: `      const counts = {};
      for (const t of allTables) {
        try {
          counts[t] = await db[t].count();
          await db[t].clear();
        } catch(e) {
          console.warn(\`Table \${t} introuvable :\`, e);
          counts[t] = 0;
        }
      }
      await this.logReinitialisation('TOUS', counts);
      alert('Toutes les données ont été supprimées. Rechargez la page.');
      location.reload();
    },`
  }
];

// ============================================================
// EXÉCUTION
// ============================================================
console.log('🚀 Application du Batch 2...\n');

const results = [];
results.push(applyFixes(path.join(__dirname, '..', 'src', 'components', 'Factures.vue'), facturesFixes));
results.push(applyFixes(path.join(__dirname, '..', 'src', 'components', 'BonsLivraison.vue'), bonsLivraisonFixes));
results.push(applyFixes(path.join(__dirname, '..', 'src', 'components', 'Settings.vue'), settingsJournalFixes));
results.push(applyFixes(path.join(__dirname, '..', 'src', 'components', 'Settings.vue'), settingsResetFixes));

console.log('\n═══════════════════════════════════════');
if (results.every(r => r)) console.log('✅ Batch 2 appliqué intégralement.');
else console.log('⚠️ Certains motifs introuvables. Vérifiez les R/C manuels.');
