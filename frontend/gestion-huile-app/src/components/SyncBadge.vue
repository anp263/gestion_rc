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
            <i class="bi bi-arrow-clockwise"></i>
            {{ syncState.syncing ? 'Synchronisation...' : 'Synchroniser maintenant' }}
          </button>

          <h6 v-if="conflicts.length > 0">Conflits à résoudre ({{ conflicts.length }})</h6>
          <div v-for="c in conflicts" :key="c.id" class="conflict-card">
            <div class="conflict-record-id">
              Enregistrement : <code>{{ c.record_id }}</code>
            </div>
            <div class="conflict-versions">
              <div class="version-box">
                <strong>Ma version</strong>
                <pre>{{ formatPayload(c.client_payload) }}</pre>
                <button class="btn btn-sm btn-success" @click="resolve(c, 'client')">
                  Garder ma version
                </button>
              </div>
              <div class="version-box">
                <strong>Version serveur</strong>
                <pre>{{ formatPayload(c.server_payload) }}</pre>
                <button class="btn btn-sm btn-danger" @click="resolve(c, 'server')">
                  Utiliser la version serveur
                </button>
              </div>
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
import { syncState, fetchConflicts, resolveConflict, syncAll } from '@/services/syncService';

export default {
  name: 'SyncBadge',
  data() {
    return { syncState, showModal: false, conflicts: [], loadingConflicts: false };
  },
  computed: {
    statusClass() {
      if (syncState.syncing)          return 'sync-syncing';
      if (!syncState.online)          return 'sync-offline';
      if (syncState.conflictCount>0)  return 'sync-conflict';
      if (syncState.error)            return 'sync-error';
      return 'sync-ok';
    },
    statusIcon() {
      if (syncState.syncing)          return 'bi-arrow-repeat';
      if (!syncState.online)          return 'bi-cloud-slash';
      if (syncState.conflictCount>0)  return 'bi-exclamation-triangle';
      if (syncState.error)            return 'bi-x-circle';
      return 'bi-cloud-check';
    },
    statusTitle() {
      if (syncState.syncing)         return 'Synchronisation en cours...';
      if (!syncState.online)         return 'Hors-ligne';
      if (syncState.conflictCount>0) return `${syncState.conflictCount} conflit(s) à résoudre`;
      if (syncState.error)           return `Erreur : ${syncState.error}`;
      return 'Synchronisé';
    },
  },
  methods: {
    async openModal() { this.showModal = true; await this.refreshConflicts(); },
    closeModal() { this.showModal = false; },
    async refreshConflicts() {
      this.loadingConflicts = true;
      try { this.conflicts = await fetchConflicts(); }
      catch (e) { console.error(e); this.conflicts = []; }
      finally { this.loadingConflicts = false; }
    },
    async manualSync() {
      try { await syncAll({ silent: false }); await this.refreshConflicts(); }
      catch (e) { console.error(e); }
    },
    async resolve(c, choice) {
      try { await resolveConflict(c.id, choice); await this.refreshConflicts(); }
      catch (e) { alert('Erreur : ' + e.message); }
    },
    formatPayload(p) {
      if (!p) return '';
      const fields = ['nom','responsable','responsableId','couleur','actif','ordre','rev','deleted_at'];
      return fields.filter(f => p[f] !== undefined && p[f] !== null)
                   .map(f => `${f}: ${p[f]}`).join('\n');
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
  position: absolute; top: 0; right: 0;
  background: #fd7e14; color: #fff;
  font-size: 0.6rem; font-weight: 700;
  padding: 0.1rem 0.3rem; border-radius: 10px;
  min-width: 16px; text-align: center;
}

.sync-modal-overlay {
  position: fixed; inset: 0;
  background: rgba(0,0,0,0.5); z-index: 2000;
  display: flex; align-items: center; justify-content: center;
}
.sync-modal {
  background: #fff; border-radius: 12px;
  width: min(700px, 92vw); max-height: 88vh;
  display: flex; flex-direction: column; overflow: hidden;
}
.sync-modal-header {
  display: flex; justify-content: space-between; align-items: center;
  padding: 1rem 1.25rem; border-bottom: 1px solid #eee;
}
.sync-modal-header h5 { margin: 0; }
.sync-modal-header button { border: none; background: transparent; font-size: 1.2rem; cursor: pointer; }
.sync-modal-body { padding: 1rem 1.25rem; overflow-y: auto; }
.sync-status-row { display: flex; justify-content: space-between; margin-bottom: 0.75rem; }
.conflict-card { border: 1px solid #eee; border-radius: 8px; padding: 0.75rem; margin-bottom: 0.75rem; }
.conflict-record-id { font-size: 0.85rem; margin-bottom: 0.5rem; color: #666; }
.conflict-versions { display: grid; grid-template-columns: 1fr 1fr; gap: 0.75rem; }
.version-box { background: #f8f9fa; border-radius: 6px; padding: 0.5rem; }
.version-box pre { font-size: 0.75rem; margin: 0.5rem 0; white-space: pre-wrap; word-break: break-word; }
</style>