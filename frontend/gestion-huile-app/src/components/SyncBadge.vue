<template>
  <div class="sync-badge-wrapper">
    <button
      class="footer-icon-btn sync-btn"
      :class="statusClass"
      :title="statusTitle"
      @click="openModal"
    >
      <i class="bi" :class="statusIcon"></i>
      <span v-if="syncState.conflictCount > 0" class="badge-conflict">
        {{ syncState.conflictCount }}
      </span>
    </button>

    <div v-if="showModal" class="sync-modal-overlay" @click.self="closeModal">
      <div class="sync-modal">
        <div class="sync-modal-header">
          <h5><i class="bi bi-cloud-arrow-up"></i> Synchronisation</h5>
          <button @click="closeModal"><i class="bi bi-x-lg"></i></button>
        </div>

        <div class="sync-modal-body">
          <!-- Notifications de conflits résolus par d'autres utilisateurs -->
          <div v-if="syncState.notices.length > 0" class="notices-box">
            <div class="notices-header">
              <strong><i class="bi bi-bell-fill"></i> Informations récentes</strong>
              <button class="btn-close-notice" @click="clearNotices" title="Tout masquer">
                <i class="bi bi-x-lg"></i>
              </button>
            </div>
            <div v-for="n in syncState.notices" :key="n.id" class="notice-item">
              <i class="bi bi-info-circle-fill text-primary"></i>
              <div>
                <strong>{{ n.resolved_by_name || 'Un autre utilisateur' }}</strong>
                a résolu un conflit sur <strong>{{ conflictNameFromRecord(n) }}</strong>
                le {{ formatDate(n.resolved_at) }} —
                <span v-if="n.resolved_choice === 'client'">
                  a conservé sa propre version (votre version locale a été mise à jour).
                </span>
                <span v-else-if="n.resolved_choice === 'server'">
                  a conservé la version serveur.
                </span>
                <span v-else>a fusionné les versions.</span>
                <button class="btn-link-dismiss" @click="dismiss(n.id)">Vu</button>
              </div>
            </div>
          </div>

          <div class="sync-status-row">
            <span>
              <i class="bi" :class="syncState.online ? 'bi-wifi' : 'bi-wifi-off'"></i>
              {{ syncState.online ? 'En ligne' : 'Hors-ligne' }}
            </span>
            <span v-if="syncState.lastSyncAt" class="text-muted small">
              Dernière sync : {{ syncState.lastSyncAt.toLocaleString('fr-FR') }}
            </span>
          </div>

          <div v-if="syncState.error" class="alert alert-danger py-2 small">
            {{ syncState.error }}
          </div>

          <button class="btn btn-primary btn-sm mb-3" @click="manualSync" :disabled="syncState.syncing">
            <span v-if="syncState.syncing" class="spinner-border spinner-border-sm me-1"></span>
            <i v-else class="bi bi-arrow-clockwise"></i>
            {{ syncState.syncing ? 'Synchronisation...' : 'Synchroniser maintenant' }}
          </button>

          <h6 v-if="conflicts.length > 0" class="conflicts-title">
            <i class="bi bi-exclamation-triangle-fill text-warning"></i>
            Conflits à résoudre ({{ conflicts.length }})
          </h6>

          <div v-for="c in conflicts" :key="c.id" class="conflict-card">
            <div class="conflict-header">
              <div class="conflict-title">
                <strong><i class="bi bi-file-earmark-text"></i> {{ conflictLabel(c) }}</strong>
                <code class="record-id">{{ c.record_id }}</code>
              </div>
              <div class="conflict-meta">
                <span v-if="c.user_name" title="Utilisateur qui a créé le conflit">
                  <i class="bi bi-person-fill"></i>
                  Conflit créé par <strong>{{ c.user_name }}</strong>
                </span>
                <span v-if="c.created_at" title="Date et heure du conflit">
                  <i class="bi bi-clock"></i> {{ formatDate(c.created_at) }}
                </span>
                <span class="revs">
                  <span class="rev-client">rév. locale : {{ c.client_rev }}</span>
                  &nbsp;↔&nbsp;
                  <span class="rev-server">rév. serveur : {{ c.server_rev }}</span>
                </span>
              </div>
            </div>

            <!-- Résumé lisible -->
            <div class="conflict-summary" :class="hasDifferences(c) ? 'summary-diff' : 'summary-same'">
              <i class="bi" :class="hasDifferences(c) ? 'bi-exclamation-circle' : 'bi-info-circle'"></i>
              {{ summaryText(c) }}
            </div>

            <!-- Tableau : uniquement les champs qui diffèrent -->
            <template v-if="hasDifferences(c)">
              <table class="diff-table">
                <thead>
                  <tr>
                    <th class="col-field">Champ</th>
                    <th class="col-client">
                      <i class="bi bi-person"></i> Ma version ({{ c.user_name || 'moi' }})
                    </th>
                    <th class="col-server">
                      <i class="bi bi-cloud"></i> Version serveur
                      <span v-if="c.server_payload?.updated_at" class="text-muted" style="font-weight: 400;">
                        ({{ formatDate(c.server_payload.updated_at) }})
                      </span>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="row in changedRows(c)" :key="row.field" class="row-changed">
                    <td class="field-name">{{ row.label }}</td>
                    <td class="val-cell">
                      <span v-if="row.isColor" class="color-swatch" :style="{ background: row.clientValue || 'transparent' }"></span>
                      {{ row.clientDisplay }}
                    </td>
                    <td class="val-cell">
                      <span v-if="row.isColor" class="color-swatch" :style="{ background: row.serverValue || 'transparent' }"></span>
                      {{ row.serverDisplay }}
                    </td>
                  </tr>
                </tbody>
              </table>

              <details class="all-fields">
                <summary>Voir tous les champs ({{ allRows(c).length }})</summary>
                <table class="diff-table">
                  <thead>
                    <tr>
                      <th class="col-field">Champ</th>
                      <th class="col-client">Ma version</th>
                      <th class="col-server">Version serveur</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr v-for="row in allRows(c)" :key="row.field" :class="{ 'row-changed': row.changed }">
                      <td class="field-name">{{ row.label }}</td>
                      <td class="val-cell">{{ row.clientDisplay }}</td>
                      <td class="val-cell">{{ row.serverDisplay }}</td>
                    </tr>
                  </tbody>
                </table>
              </details>
            </template>

            <!-- Si aucun champ ne diffère, on affiche les métadonnées -->
            <template v-else>
              <details class="all-fields">
                <summary>Voir les métadonnées et tous les champs</summary>
                <table class="diff-table meta-table">
                  <tbody>
                    <tr>
                      <td class="field-name">Dernière modification locale</td>
                      <td class="val-cell" colspan="2">{{ formatDate(c.client_payload?.updated_at) }}</td>
                    </tr>
                    <tr>
                      <td class="field-name">Dernière modification serveur</td>
                      <td class="val-cell" colspan="2">{{ formatDate(c.server_payload?.updated_at) }}</td>
                    </tr>
                    <tr>
                      <td class="field-name">Dernier utilisateur serveur</td>
                      <td class="val-cell" colspan="2">{{ c.server_payload?.updated_by || '—' }}</td>
                    </tr>
                  </tbody>
                </table>
                <table class="diff-table">
                  <thead>
                    <tr>
                      <th class="col-field">Champ</th>
                      <th class="col-client">Ma version</th>
                      <th class="col-server">Version serveur</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr v-for="row in allRows(c)" :key="row.field">
                      <td class="field-name">{{ row.label }}</td>
                      <td class="val-cell">{{ row.clientDisplay }}</td>
                      <td class="val-cell">{{ row.serverDisplay }}</td>
                    </tr>
                  </tbody>
                </table>
              </details>
            </template>

            <div class="conflict-actions">
              <button
                class="btn btn-sm btn-success"
                :disabled="!!resolvingConflictId"
                @click="resolve(c, 'client')"
              >
                <span
                  v-if="resolvingConflictId === c.id && resolvingChoice === 'client'"
                  class="spinner-border spinner-border-sm me-1"
                ></span>
                <i v-else class="bi bi-check-lg"></i>
                Garder ma version
              </button>
              <button
                class="btn btn-sm btn-danger"
                :disabled="!!resolvingConflictId"
                @click="resolve(c, 'server')"
              >
                <span
                  v-if="resolvingConflictId === c.id && resolvingChoice === 'server'"
                  class="spinner-border spinner-border-sm me-1"
                ></span>
                <i v-else class="bi bi-check-lg"></i>
                Utiliser la version serveur
              </button>
            </div>
          </div>

          <p v-if="conflicts.length === 0 && !loadingConflicts" class="text-muted small">
            Aucun conflit 🎉
          </p>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import {
  syncState,
  fetchConflicts,
  resolveConflict,
  syncAll,
  dismissNotice,
  dismissAllNotices
} from '@/services/syncService';

const FIELD_DEFS = [
  { key: 'nom', label: 'Nom du sous-budget' },
  { key: 'responsable', label: 'Responsable' },
  { key: 'responsableId', label: 'Identifiant du responsable' },
  { key: 'couleur', label: 'Couleur', isColor: true },
  { key: 'actif', label: 'Actif', type: 'bool' },
  { key: 'ordre', label: 'Ordre d’affichage' },
  { key: 'deleted_at', label: 'Supprimé le', type: 'date' },
];

export default {
  name: 'SyncBadge',
  data() {
    return {
      syncState,
      showModal: false,
      conflicts: [],
      loadingConflicts: false,
      resolvingConflictId: null,
      resolvingChoice: null,
    };
  },
  computed: {
    statusClass() {
      if (syncState.syncing) return 'sync-syncing';
      if (!syncState.online) return 'sync-offline';
      if (syncState.conflictCount > 0) return 'sync-conflict';
      if (syncState.error) return 'sync-error';
      return 'sync-ok';
    },
    statusIcon() {
      if (syncState.syncing) return 'bi-arrow-repeat';
      if (!syncState.online) return 'bi-cloud-slash';
      if (syncState.conflictCount > 0) return 'bi-exclamation-triangle';
      if (syncState.error) return 'bi-x-circle';
      return 'bi-cloud-check';
    },
    statusTitle() {
      if (syncState.syncing) return 'Synchronisation en cours...';
      if (!syncState.online) return 'Hors-ligne';
      if (syncState.conflictCount > 0) return `${syncState.conflictCount} conflit(s) à résoudre`;
      if (syncState.error) return `Erreur : ${syncState.error}`;
      return 'Synchronisé';
    },
  },
  methods: {
    async openModal() {
      this.showModal = true;
      await this.refreshConflicts();
    },
    closeModal() {
      this.showModal = false;
    },
    async refreshConflicts() {
      this.loadingConflicts = true;
      try {
        this.conflicts = await fetchConflicts();
      } catch (e) {
        console.error(e);
        this.conflicts = [];
      } finally {
        this.loadingConflicts = false;
      }
    },
    async manualSync() {
      try {
        await syncAll({ silent: false });
        await this.refreshConflicts();
      } catch (e) {
        console.error(e);
      }
    },
    async resolve(c, choice) {
      this.resolvingConflictId = c.id;
      this.resolvingChoice = choice;
      try {
        await resolveConflict(c.id, choice);
        await this.refreshConflicts();
      } catch (e) {
        alert('Erreur : ' + e.message);
      } finally {
        this.resolvingConflictId = null;
        this.resolvingChoice = null;
      }
    },
    dismiss(id) {
      dismissNotice(id);
    },
    clearNotices() {
      dismissAllNotices();
    },

    conflictLabel(c) {
      const p = c.client_payload || c.server_payload || {};
      return p.nom || c.record_id;
    },
    conflictNameFromRecord(n) {
      const p = n.server_payload || n.client_payload || {};
      return p.nom || n.record_id;
    },

    formatDate(str) {
      if (!str) return '—';
      try {
        const iso = str.includes('T') ? str : str.replace(' ', 'T') + 'Z';
        const d = new Date(iso);
        if (isNaN(d.getTime())) return str;
        return d.toLocaleString('fr-FR', {
          year: 'numeric',
          month: '2-digit',
          day: '2-digit',
          hour: '2-digit',
          minute: '2-digit',
        });
      } catch {
        return str;
      }
    },

    normalizeValue(key, raw) {
      if (raw === null || raw === undefined) {
        if (key === 'deleted_at') return null;
        if (key === 'actif') return 0;
        if (key === 'ordre') return 0;
        return '';
      }
      if (key === 'actif') return Number(raw) ? 1 : 0;
      if (key === 'ordre') return Number(raw) || 0;
      if (key === 'deleted_at') return raw || null;
      return raw;
    },

    normalizePayload(p) {
      const src = p || {};
      const out = {};
      for (const f of FIELD_DEFS) {
        const raw = f.key === 'responsableId'
          ? (src.responsableId ?? src.responsable_id)
          : src[f.key];
        out[f.key] = this.normalizeValue(f.key, raw);
      }
      return out;
    },

    displayValue(f, val) {
      if (f.type === 'bool') return val ? 'Oui' : 'Non';
      if (f.type === 'date') return val ? this.formatDate(val) : 'Non supprimé';
      if (val === null || val === undefined || val === '') return '—';
      return String(val);
    },

    allRows(c) {
      const cl = this.normalizePayload(c.client_payload);
      const sv = this.normalizePayload(c.server_payload);
      return FIELD_DEFS.map((f) => {
        const changed = JSON.stringify(cl[f.key]) !== JSON.stringify(sv[f.key]);
        return {
          field: f.key,
          label: f.label,
          isColor: !!f.isColor,
          clientValue: cl[f.key],
          serverValue: sv[f.key],
          clientDisplay: this.displayValue(f, cl[f.key]),
          serverDisplay: this.displayValue(f, sv[f.key]),
          changed,
        };
      });
    },

    changedRows(c) {
      return this.allRows(c).filter((r) => r.changed);
    },

    hasDifferences(c) {
      return this.changedRows(c).length > 0;
    },

    summaryText(c) {
      const diffs = this.changedRows(c);
      if (diffs.length === 0) {
        return (
          'Les deux versions ont exactement le même contenu. Seul le numéro de révision diffère ' +
          `(locale : ${c.client_rev}, serveur : ${c.server_rev}). ` +
          'Cela arrive lorsqu’une même modification est envoyée deux fois ou annulée. ' +
          'Choisissez « Utiliser la version serveur » pour réaligner.'
        );
      }
      const noms = diffs.map((r) => r.label).join(', ');
      return `${diffs.length} champ(s) différent(s) : ${noms}. Choisissez la version à conserver.`;
    },
  },
};
</script>

<style scoped>
.sync-btn { position: relative; }
.sync-ok       { color: #28a745; }
.sync-syncing  { color: #0d6efd; animation: pulse 1.2s infinite; }
.sync-offline  { color: #868e96; }
.sync-conflict { color: #fd7e14; }
.sync-error    { color: #dc3545; }

@keyframes pulse { 50% { opacity: 0.5; } }

.badge-conflict {
  position: absolute;
  top: 0;
  right: 0;
  background: #fd7e14;
  color: #fff;
  font-size: 0.6rem;
  font-weight: 700;
  padding: 0.1rem 0.3rem;
  border-radius: 10px;
  min-width: 16px;
  text-align: center;
}

.sync-modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.55);
  z-index: 2000;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 1rem;
}

.sync-modal {
  background: #fff;
  color: #212529;
  border-radius: 12px;
  width: min(820px, 100%);
  max-height: 90vh;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  box-shadow: 0 12px 40px rgba(0, 0, 0, 0.3);
}

.sync-modal * { box-sizing: border-box; }

.sync-modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem 1.25rem;
  border-bottom: 1px solid #dee2e6;
  background: #f8f9fa;
}

.sync-modal-header h5 {
  margin: 0;
  font-size: 1.05rem;
  font-weight: 600;
  color: #212529;
}

.sync-modal-header button {
  border: none;
  background: transparent;
  font-size: 1.2rem;
  cursor: pointer;
  color: #6c757d;
  padding: 0.25rem 0.5rem;
  border-radius: 6px;
}

.sync-modal-header button:hover {
  background: #e9ecef;
  color: #212529;
}

.sync-modal-body {
  padding: 1rem 1.25rem;
  overflow-y: auto;
  color: #212529;
  font-size: 0.9rem;
}

/* Notifications */
.notices-box {
  background: #e7f1ff;
  border: 1px solid #b6d4fe;
  border-radius: 8px;
  padding: 0.6rem 0.75rem;
  margin-bottom: 0.75rem;
  color: #084298;
  font-size: 0.85rem;
}

.notices-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 0.4rem;
}

.btn-close-notice {
  border: none;
  background: transparent;
  color: #084298;
  cursor: pointer;
}

.notice-item {
  display: flex;
  gap: 0.5rem;
  align-items: flex-start;
  padding: 0.3rem 0;
  border-top: 1px solid #cfe2ff;
}

.notice-item:first-of-type { border-top: none; }

.btn-link-dismiss {
  border: none;
  background: transparent;
  color: #0d6efd;
  text-decoration: underline;
  cursor: pointer;
  padding: 0 0.25rem;
  font-size: 0.8rem;
}

.sync-status-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 0.75rem;
  color: #495057;
}

.conflicts-title {
  margin-top: 0.5rem;
  margin-bottom: 0.75rem;
  color: #212529;
  font-weight: 600;
  font-size: 0.95rem;
}

.conflict-card {
  border: 2px solid #fd7e14;
  border-radius: 10px;
  padding: 0.75rem;
  margin-bottom: 1rem;
  background: #fff;
}

.conflict-header { margin-bottom: 0.5rem; }

.conflict-title {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 1rem;
  color: #212529;
  margin-bottom: 0.35rem;
}

.record-id {
  font-size: 0.7rem;
  background: #e9ecef;
  color: #495057;
  padding: 0.1rem 0.4rem;
  border-radius: 4px;
  font-family: monospace;
}

.conflict-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem;
  font-size: 0.8rem;
  color: #6c757d;
}

.conflict-meta .revs { font-family: monospace; }
.rev-client { color: #198754; font-weight: 600; }
.rev-server { color: #dc3545; font-weight: 600; }

.conflict-summary {
  font-size: 0.85rem;
  padding: 0.5rem 0.65rem;
  border-radius: 6px;
  margin: 0.5rem 0 0.75rem;
  line-height: 1.35;
}

.summary-diff {
  background: #fff3cd;
  color: #664d03;
  border: 1px solid #ffe69c;
}

.summary-same {
  background: #e7f1ff;
  color: #084298;
  border: 1px solid #b6d4fe;
}

.diff-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 0.85rem;
  margin-bottom: 0.75rem;
}

.diff-table th,
.diff-table td {
  padding: 0.4rem 0.55rem;
  border: 1px solid #dee2e6;
  text-align: left;
  vertical-align: top;
  color: #212529;
}

.diff-table thead th {
  background: #f1f3f5;
  font-weight: 600;
  color: #343a40;
  font-size: 0.8rem;
}

.diff-table .col-client { width: 42%; }
.diff-table .col-server { width: 42%; }
.diff-table .col-field  { width: 16%; }
.diff-table tbody tr.row-changed { background: #fff3cd; }
.diff-table tbody tr.row-changed .field-name { color: #856404; font-weight: 600; }
.diff-table .field-name { font-size: 0.8rem; color: #495057; font-weight: 500; }

.val-cell {
  word-break: break-word;
  font-size: 0.82rem;
}

.color-swatch {
  display: inline-block;
  width: 14px;
  height: 14px;
  border-radius: 4px;
  border: 1px solid #adb5bd;
  vertical-align: middle;
  margin-right: 0.35rem;
}

.all-fields { margin-top: 0.25rem; }

.all-fields summary {
  cursor: pointer;
  color: #0d6efd;
  font-size: 0.82rem;
  margin-bottom: 0.35rem;
}

.meta-table { margin-bottom: 0.5rem; }

.conflict-actions {
  display: flex;
  gap: 0.5rem;
  justify-content: flex-end;
  align-items: center;
}
</style>