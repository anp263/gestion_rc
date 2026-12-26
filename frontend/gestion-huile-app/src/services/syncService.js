// src/services/syncService.js
// Synchronisation Dexie ↔ PHP+MySQL pour la table sous_budgets
import axios from 'axios';
import { reactive } from 'vue';
import { db } from '../db';

// ─── Configuration ───
// Surchargeable via .env : VUE_APP_API_URL et VUE_APP_API_KEY
const API_BASE = process.env.VUE_APP_API_URL || 'https://rougecongo.cd/api_budget';
const API_KEY = process.env.VUE_APP_API_KEY || '9216472877963864231142477155915386737607326966498134906569929535';
const SYNC_INTERVAL_MS = 30000;

// Identifiant de ce poste (persisté)
function getClientId() {
    let id = localStorage.getItem('syncClientId');
    if (!id) {
        id = (crypto.randomUUID ? crypto.randomUUID() : 'c-' + Math.random().toString(36).slice(2));
        localStorage.setItem('syncClientId', id);
    }
    return id;
}
const CLIENT_ID = getClientId();

// ─── Axios dédié à l'API PHP ───
const api = axios.create({
    baseURL: API_BASE,
    timeout: 15000,
    headers: { 'X-Api-Key': API_KEY, 'Content-Type': 'application/json' },
});

// ─── État réactif pour l'UI ───
export const syncState = reactive({
    online: navigator.onLine,
    syncing: false,
    lastSyncAt: null,
    conflictCount: 0,
    error: null,
    notices: [], // notifications de conflits résolus par d'autres utilisateurs
});

function userHeaders() {
    const u = JSON.parse(localStorage.getItem('currentUser') || '{}');
    const h = {};
    if (u.id) h['X-User-Id'] = u.id;
    if (u.nom) h['X-User-Name'] = u.nom;
    return h;
}

// ─── PUSH : envoyer les records _dirty=1 (sauf ceux en conflit) ───
async function push() {
    const allDirty = await db.sous_budgets.filter(r => r._dirty === 1).toArray();
    const records = allDirty.filter(r => !r._conflict);
    if (records.length === 0) return { pushed: 0, conflicts: [] };

    const payload = records.map(r => ({
        id: r.id,
        nom: r.nom || '',
        responsable: r.responsable || '',
        responsableId: r.responsableId || r.responsable_id || null,
        couleur: r.couleur || '#0d6efd',
        actif: r.actif ? 1 : 0,
        ordre: r.ordre || 0,
        deleted_at: r.deleted_at || null,
        rev: r.rev || 0,
        updated_at: r.updated_at || null,
    }));

    const response = await api.post('/sous_budgets.php',
        { action: 'push', client_id: CLIENT_ID, records: payload },
        { headers: userHeaders() }
    );
    const data = response.data;
    if (!data || typeof data !== 'object' || !data.ok) {
        const raw = typeof data === 'string' ? data : JSON.stringify(data);
        throw new Error(
            (data && data.error)
                ? data.error
                : `Push failed (HTTP ${response.status}) — ${raw.slice(0, 400)}`
        );
    }

    db._isSyncing = true;
    try {
        // Enregistrements acceptés → rev à jour, dirty=0
        for (const acc of data.accepted || []) {
            await db.sous_budgets.update(acc.id, { rev: acc.rev, _dirty: 0, _conflict: 0 });
        }

        // Conflits → marquer localement _conflict=1 (on ne re-pousse plus tant que non résolu)
        for (const cf of data.conflicts || []) {
            await db.sous_budgets.update(cf.record_id, { _conflict: 1 });
        }
    } finally {
        db._isSyncing = false;
    }

    return { pushed: data.accepted?.length || 0, conflicts: data.conflicts || [] };
}

// ─── PULL : récupérer les changements serveur ───
async function pull() {
    const since = localStorage.getItem('sousBudgets_lastSync') || '1970-01-01 00:00:00';

    const { data } = await api.get('/sous_budgets.php', {
        params: { since },
        headers: userHeaders(),
    });
    if (!data.ok) throw new Error(data.error || 'Pull failed');

    const records = data.records || [];
    const serverTime = data.server_time;

    db._isSyncing = true;
    try {
        for (const rec of records) {
            const local = await db.sous_budgets.get(rec.id);
            // Règle : ne pas écraser un local "dirty" (conflit non résolu ou modif locale en attente)
            if (local && (local._dirty === 1 || local._conflict === 1)) continue;

            const normalized = {
                id: rec.id,
                nom: rec.nom,
                responsable: rec.responsable || '',
                responsableId: rec.responsableId || rec.responsable_id || null,
                couleur: rec.couleur || '#0d6efd',
                actif: rec.actif ? 1 : 0,
                ordre: rec.ordre || 0,
                rev: rec.rev || 1,
                updated_at: rec.updated_at,
                deleted_at: rec.deleted_at || null,
                created_at: rec.created_at,
                created_by: rec.created_by,
                updated_by: rec.updated_by,
                _dirty: 0,
                _conflict: 0,
            };
            await db.sous_budgets.put(normalized);
        }
    } finally {
        db._isSyncing = false;
    }

    if (serverTime) localStorage.setItem('sousBudgets_lastSync', serverTime);
    return { pulled: records.length };
}

// ─── Récupération des conflits résolus par d'autres clients (notifications) ───
async function pullResolvedNotices() {
    try {
        const since = localStorage.getItem('sousBudgets_resolvedSince') || '1970-01-01 00:00:00';
        const { data } = await api.get('/sous_budgets.php', {
            params: { action: 'resolved_conflicts', since, client_id: CLIENT_ID },
            headers: userHeaders(),
        });
        if (!data || !data.ok) return;
        const list = data.resolved_conflicts || [];
        if (list.length > 0) {
            const existing = new Set(syncState.notices.map(n => n.id));
            for (const item of list) {
                if (!existing.has(item.id)) {
                    syncState.notices.push(item);
                }
            }
        }
        if (data.server_time) {
            localStorage.setItem('sousBudgets_resolvedSince', data.server_time);
        }
    } catch (e) {
        console.warn('[syncService] pullResolvedNotices failed:', e.message);
    }
}

export function dismissNotice(id) {
    const idx = syncState.notices.findIndex(n => n.id === id);
    if (idx !== -1) syncState.notices.splice(idx, 1);
}

export function dismissAllNotices() {
    syncState.notices.splice(0, syncState.notices.length);
}

// ─── SYNC ALL (push puis pull) ───
async function runWithCrossTabLock(fn) {
    // API moderne : Web Locks (Chrome/Edge/Firefox récents)
    if (navigator.locks && navigator.locks.request) {
        return navigator.locks.request('gestion_huile_sync_lock', { ifAvailable: true }, async (lock) => {
            if (!lock) return null; // un autre onglet est en train de synchroniser
            return await fn();
        });
    }
    // Fallback : verrou simple via localStorage (15s max)
    const now = Date.now();
    const lockedAt = Number(localStorage.getItem('sync_lock_at') || 0);
    if (now - lockedAt < 15000) return null;
    localStorage.setItem('sync_lock_at', String(now));
    try {
        return await fn();
    } finally {
        localStorage.removeItem('sync_lock_at');
    }
}

export async function syncAll({ silent = false } = {}) {
    if (syncState.syncing) return;
    if (!navigator.onLine) { syncState.online = false; return; }

    syncState.syncing = true;
    syncState.error = null;
    try {
        const result = await runWithCrossTabLock(async () => {
            let pushResult = { pushed: 0, conflicts: [] };
            let pushError = null;
            try {
                pushResult = await push();
            } catch (e) {
                pushError = e;
            }
            const p2 = await pull();
            await pullResolvedNotices();
            await refreshConflictCount();
            if (pushError) throw pushError;
            return { pushed: pushResult.pushed, pulled: p2.pulled, conflicts: pushResult.conflicts.length };
        });

        syncState.lastSyncAt = new Date();
        syncState.online = true;
        // Si un autre onglet avait le verrou, result === null → on ne fait rien
        return result || { pushed: 0, pulled: 0, conflicts: 0, skipped: true };
    } catch (e) {
        syncState.error = e.message || 'Sync error';
        if (e.code === 'ERR_NETWORK' || /network/i.test(e.message)) syncState.online = false;
        if (!silent) console.error('[syncService] Sync failed:', e);
        throw e;
    } finally {
        syncState.syncing = false;
    }
}

// ─── Conflits ───
export async function fetchConflicts() {
    const { data } = await api.get('/sous_budgets.php',
        { params: { action: 'conflicts', client_id: CLIENT_ID }, headers: userHeaders() });
    if (!data.ok) throw new Error(data.error || 'Failed to fetch conflicts');
    return data.conflicts || [];
}

async function refreshConflictCount() {
    try {
        const c = await fetchConflicts();
        syncState.conflictCount = c.length;
    } catch (e) {
        console.warn('[syncService] Conflict count refresh failed:', e.message);
    }
}

// ─── Résolution d'un conflit ───
export async function resolveConflict(conflictId, choice, mergedPayload = null) {
    const body = { action: 'resolve_conflict', conflict_id: conflictId, choice };
    if (choice === 'merge' && mergedPayload) body.merged_payload = mergedPayload;

    const { data } = await api.post('/sous_budgets.php', body, { headers: userHeaders() });
    if (!data.ok) throw new Error(data.error || 'Resolve failed');

    // Synchroniser le local avec l'état serveur final
    if (data.server_state) {
        const ss = data.server_state;
        db._isSyncing = true;
        try {
            await db.sous_budgets.put({
                id: ss.id,
                nom: ss.nom,
                responsable: ss.responsable || '',
                responsableId: ss.responsableId || ss.responsable_id || null,
                couleur: ss.couleur || '#0d6efd',
                actif: ss.actif ? 1 : 0,
                ordre: ss.ordre || 0,
                rev: ss.rev,
                updated_at: ss.updated_at,
                deleted_at: ss.deleted_at || null,
                created_at: ss.created_at,
                created_by: ss.created_by,
                updated_by: ss.updated_by,
                _dirty: 0,
                _conflict: 0,
            });
        } finally {
            db._isSyncing = false;
        }
    }
    await refreshConflictCount();
    return data;
}

// ─── Auto-sync ───
let intervalHandle = null;
let listenersBound = false;

export function startAutoSync() {
    if (!listenersBound) {
        window.addEventListener('online', () => { syncState.online = true; syncAll({ silent: true }).catch(() => { }); });
        window.addEventListener('offline', () => { syncState.online = false; });
        listenersBound = true;
    }
    syncAll({ silent: true }).catch(() => { });
    if (intervalHandle) clearInterval(intervalHandle);
    intervalHandle = setInterval(() => syncAll({ silent: true }).catch(() => { }), SYNC_INTERVAL_MS);
}

export function stopAutoSync() {
    if (intervalHandle) { clearInterval(intervalHandle); intervalHandle = null; }
}

export default { syncState, syncAll, fetchConflicts, resolveConflict, startAutoSync, stopAutoSync };