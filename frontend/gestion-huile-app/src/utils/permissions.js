// src/utils/permissions.js
import { db } from '../db';

/**
 * Retourne les permissions effectives d'un utilisateur.
 * Priorité : user.permissions (nouveau modèle) → fallback role (legacy).
 */
export async function getUserPermissions(user) {
    if (!user) return {};
    if (user.permissions && typeof user.permissions === 'object' && Object.keys(user.permissions).length > 0) {
        return user.permissions;
    }
    // Fallback legacy : lire le rôle dans les réglages
    return await getRolePermissions(user.role);
}

/**
 * Legacy : conservé pour les rares appels qui n'ont pas encore migré.
 */
export async function getRolePermissions(roleName) {
    try {
        if (!roleName) return {};
        const rolesReg = await db.reglages.where('cle').equals('roles').first();
        if (!rolesReg) return {};
        const roles = rolesReg.valeur;
        if (Array.isArray(roles)) {
            const role = roles.find(r => r.nom === roleName);
            return role?.permissions || {};
        }
        if (typeof roles === 'object' && roles !== null) {
            return roles[roleName] || {};
        }
        return {};
    } catch (e) {
        console.error('[permissions] getRolePermissions', e);
        return {};
    }
}

const HIERARCHY = { aucun: 0, lecture: 1, ecriture: 2, ecriture_apres_cloture: 2 };

// ✅ Alias : les appels historiques `clients` ou `factures` sont redirigés
//    vers le module fusionné `clientsFactures`. Tous les appelants existants
//    (Clients.vue, Factures.vue, router, etc.) continuent de fonctionner sans
//    modification.
const MODULE_ALIAS = {
    clients: 'clientsFactures',
    factures: 'clientsFactures'
};

/**
 * Vérifie si l'utilisateur possède au moins `level` sur `module`.
 */
export async function hasPermission(user, module, level = 'lecture') {
    if (!user) return false;
    const perms = await getUserPermissions(user);
    const key = MODULE_ALIAS[module] || module;
    let userLevel = perms[key] || 'aucun';
    // Fallback legacy : si la nouvelle clé est absente, on regarde l'ancienne
    if (userLevel === 'aucun' && MODULE_ALIAS[module]) {
        const legacy = perms[module] || 'aucun';
        if ((HIERARCHY[legacy] || 0) > (HIERARCHY[userLevel] || 0)) {
            userLevel = legacy;
        }
    }
    return (HIERARCHY[userLevel] || 0) >= (HIERARCHY[level] || 1);
}

/**
 * Récupère les permissions d'un utilisateur par son id (relit la DB).
 */
export async function getUserPermissionsById(userId) {
    if (!userId) return {};
    const user = await db.utilisateurs.get(userId);
    return await getUserPermissions(user);
}