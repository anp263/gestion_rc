import axios from 'axios';
import { db } from '../db';

const API_URL = 'http://localhost:5000/api/';

// Tables dont la synchronisation est gérée par syncService.js (PHP+MySQL)
// → on n'appelle plus le serveur localhost:5000 pour ces tables.
const SKIP_REMOTE_TABLES = ['sous_budgets'];

class ApiService {
    constructor() {
        this.api = axios.create({
            baseURL: API_URL,
            timeout: 10000
        });
    }

    // Calcule le libellé lisible d'une entité (dénormalisé pour le journal)
    getEntityLabel(fichier, entity) {
        if (!entity) return 'N/A';
        return entity.nom || entity.numero || entity.libelle || entity.intitule ||
            entity.description || entity.login || entity.id || 'N/A';
    }

    // Construit un objet `changes` structuré pour le diff
    buildChanges(ancien, nouveau) {
        const changes = [];
        const cles = new Set([...Object.keys(ancien || {}), ...Object.keys(nouveau || {})]);
        for (const key of cles) {
            if (['dateModification', 'dateCreation', 'id'].includes(key)) continue;
            const valAncien = ancien?.[key];
            const valNouveau = nouveau?.[key];
            if (JSON.stringify(valAncien) !== JSON.stringify(valNouveau)) {
                changes.push({ field: key, from: valAncien ?? null, to: valNouveau ?? null });
            }
        }
        return changes;
    }

    async logAudit({ fichier, action, entiteId, entityLabel, changes = null, summary = null }) {
        const user = JSON.parse(localStorage.getItem('currentUser') || '{}');
        await db.journal_audit.add({
            id: crypto.randomUUID(),
            date: new Date().toISOString(),
            utilisateurId: user.id || 'système',
            utilisateurNom: user.nom || 'Système',
            entite: fichier,
            action,
            entiteId,
            entityLabel,
            details: JSON.stringify({ changes, summary })
        });
    }

    async syncFromServer() {
        const fichiers = [
            'utilisateurs', 'semaines_recolte', 'recolte_journaliere', 'semaines_production',
            'production_consommation', 'production_lot', 'lots',
            'sites', 'stocks', 'mouvements', 'mouvement_lignes', 'transferts', 'transfert_lignes',
            'inventaires', 'inventaire_lignes', 'reconditionnements', 'clients', 'tarifs',
            'factures', 'facture_lignes', 'bons_livraison', 'bl_lignes', 'caisses', 'sous_caisses',
            'mouvementsCaisse', 'operationsChange', 'modes_paiement', 'postes_budgetaires',
            'reglages', 'semaines_caisse', 'clotures_sous_caisse', 'caisse_utilisateurs',
            'taux_change', 'budget_versions', 'comptes_bancaires', 'imports_bancaires',
            'mouvements_bancaires', 'regles_affectation', 'travailleurs', 'salaires_historique',
            'presence_suspension', 'avances', 'remboursements_avances', 'primes', 'types_clients',
            'ecritures_manuelles', 'plan_comptable', 'journaux', 'journal_audit',
            'conditionnements', 'articles_fourniture', 'conditionnement_composants', 'stocks_fournitures',
            'carburant_types', 'carburant_utilisations', 'manuel'
        ];
        for (const fichier of fichiers) {
            try {
                const { data } = await this.api.get(fichier);
                if (fichier === 'reglages') {
                    // La table `reglages` est stockée en lignes { id, cle, valeur }.
                    // Le serveur renvoie soit un tableau de lignes, soit un objet unique.
                    await db[fichier].clear();
                    if (Array.isArray(data)) {
                        const rows = data.map(item => ({
                            id: item.id || crypto.randomUUID(),
                            cle: item.cle,
                            valeur: item.valeur
                        })).filter(r => r.cle);
                        if (rows.length > 0) await db[fichier].bulkAdd(rows);
                    } else if (data && typeof data === 'object') {
                        // Fallback ancien format : objet {cle: valeur, ...}
                        const rows = Object.entries(data).map(([cle, valeur]) => ({
                            id: crypto.randomUUID(),
                            cle,
                            valeur
                        }));
                        if (rows.length > 0) await db[fichier].bulkAdd(rows);
                    }
                } else if (Array.isArray(data)) {
                    await db[fichier].clear();
                    if (data.length > 0) {
                        const dataWithIds = data.map(item => {
                            if (!item.id) {
                                item.id = crypto.randomUUID ? crypto.randomUUID() : Date.now().toString() + Math.random().toString(36);
                            }
                            if (!item.updatedAt) {
                                item.updatedAt = new Date().toISOString();
                            }
                            return item;
                        });
                        await db[fichier].bulkAdd(dataWithIds);
                    }
                }
            } catch (error) {
                if (error.response?.status !== 404) console.error(`❌ Sync ${fichier}:`, error);
            }
        }
        return true;
    }

    async syncToServer() {
        const fichiers = [
            'utilisateurs', 'semaines_recolte', 'recolte_journaliere', 'semaines_production',
            'production_consommation', 'production_lot', 'lots',
            'sites', 'stocks', 'mouvements', 'mouvement_lignes', 'transferts', 'transfert_lignes',
            'inventaires', 'inventaire_lignes', 'reconditionnements', 'clients', 'tarifs',
            'factures', 'facture_lignes', 'bons_livraison', 'bl_lignes', 'caisses', 'sous_caisses',
            'mouvementsCaisse', 'operationsChange', 'modes_paiement', 'postes_budgetaires',
            'semaines_caisse', 'clotures_sous_caisse', 'caisse_utilisateurs',
            'taux_change', 'budget_versions', 'comptes_bancaires', 'imports_bancaires',
            'mouvements_bancaires', 'regles_affectation', 'travailleurs', 'salaires_historique',
            'presence_suspension', 'avances', 'remboursements_avances', 'primes', 'types_clients',
            'ecritures_manuelles', 'plan_comptable', 'journaux',
            'conditionnements', 'articles_fourniture', 'conditionnement_composants', 'stocks_fournitures',
            'carburant_types', 'carburant_utilisations', 'manuel'
        ];
        for (const fichier of fichiers) {
            try {
                if (fichier === 'reglages') {
                    // Pour les réglages, on envoie l'objet directement, pas un tableau
                    const reglagesArray = await db.reglages.toArray();
                    const reglagesObj = reglagesArray.find(r => r.cle === 'reglages')?.valeur || {};
                    await this.api.post(fichier, reglagesObj);
                } else {
                    const donnees = await db[fichier].toArray();
                    await this.api.post(fichier, donnees);
                }
            } catch (error) {
                console.error(`Erreur envoi ${fichier}:`, error);
            }
        }
        return true;
    }

    async ajouter(fichier, donnees, options = {}) {
        const audit = options.audit !== false;   // audit par défaut
        try {
            const { id: _unused, ...donneesNettoyees } = donnees;
            const newId = crypto.randomUUID ? crypto.randomUUID() : Date.now().toString() + Math.random().toString(36);
            const maintenant = new Date().toISOString();
            const dataToAdd = { ...donneesNettoyees, id: newId, dateCreation: maintenant, updatedAt: maintenant };
            await db[fichier].add(dataToAdd);
            if (!SKIP_REMOTE_TABLES.includes(fichier)) {
                try {
                    await this.api.post(fichier, dataToAdd);
                } catch (error) {
                    console.error(`⚠️ Sync serveur ${fichier}:`, error);
                    alert(`Enregistré localement mais pas synchronisé avec le serveur.`);
                }
            }
            if (audit) {
                await this.logAudit({
                    fichier, action: 'création', entiteId: newId,
                    entityLabel: this.getEntityLabel(fichier, dataToAdd),
                    summary: 'Création'
                });
            }
            return newId;
        } catch (error) {
            console.error(`Erreur ajout ${fichier}:`, error);
            throw error;
        }
    }

    async modifier(fichier, id, donnees, options = {}) {
        const audit = options.audit !== false;
        try {
            const { id: _unused, ...donneesNettoyees } = donnees;
            const dataToUpdate = { ...donneesNettoyees };

            let ancien = null;
            if (audit) ancien = await db[fichier].get(id);

            if (SKIP_REMOTE_TABLES.includes(fichier)) {
                // Sync gérée par syncService.js → pas d'appel HTTP ici
                dataToUpdate.updatedAt = new Date().toISOString();
                await db[fichier].update(id, dataToUpdate);
                if (audit && ancien) {
                    const changes = this.buildChanges(ancien, dataToUpdate);
                    const entityLabel = this.getEntityLabel(fichier, { ...ancien, ...dataToUpdate });
                    await this.logAudit({
                        fichier, action: 'modification', entiteId: id,
                        entityLabel, changes,
                        summary: changes.length > 0 ? `${changes.length} champ(s) modifié(s)` : 'Aucune modification'
                    });
                }
                return { success: true };
            }

            try {
                const response = await this.api.put(`${fichier}/${id}`, dataToUpdate);

                if (response.data && response.data.updatedAt) {
                    dataToUpdate.updatedAt = response.data.updatedAt;
                } else {
                    dataToUpdate.updatedAt = new Date().toISOString();
                }

                await db[fichier].update(id, dataToUpdate);

                if (audit && ancien) {
                    const changes = this.buildChanges(ancien, dataToUpdate);
                    const entityLabel = this.getEntityLabel(fichier, { ...ancien, ...dataToUpdate });
                    await this.logAudit({
                        fichier, action: 'modification', entiteId: id,
                        entityLabel, changes,
                        summary: changes.length > 0 ? `${changes.length} champ(s) modifié(s)` : 'Aucune modification'
                    });
                }
                return { success: true };
            } catch (error) {
                if (error.response?.status === 409) {
                    throw new Error('CONFLIT');
                } else if (error.response?.status === 404) {
                    const createResp = await this.api.post(fichier, { ...dataToUpdate, id });
                    await db[fichier].update(id, { ...dataToUpdate, updatedAt: createResp.data.updatedAt });
                    return { success: true };
                } else {
                    throw error;
                }
            }
        } catch (error) {
            console.error(`Erreur modification ${fichier}:`, error);
            throw error;
        }
    }

    async supprimer(fichier, id, options = {}) {
        const audit = options.audit !== false;
        try {
            let entiteSupprimee = null;
            if (audit) entiteSupprimee = await db[fichier].get(id);

            if (SKIP_REMOTE_TABLES.includes(fichier)) {
                // Suppression logique : marquer deleted_at + _dirty pour que syncService la pousse
                await db[fichier].update(id, {
                    deleted_at: new Date().toISOString(),
                    _dirty: 1,
                });
                if (audit && entiteSupprimee) {
                    await this.logAudit({
                        fichier, action: 'suppression', entiteId: id,
                        entityLabel: this.getEntityLabel(fichier, entiteSupprimee),
                        summary: 'Suppression (logique)'
                    });
                }
                return true;
            }

            await db[fichier].delete(id);
            try {
                await this.api.delete(`${fichier}/${id}`);
            } catch (error) {
                if (error.response?.status !== 404) console.error(`Erreur suppression serveur:`, error);
            }

            if (audit && entiteSupprimee) {
                await this.logAudit({
                    fichier, action: 'suppression', entiteId: id,
                    entityLabel: this.getEntityLabel(fichier, entiteSupprimee),
                    summary: 'Suppression'
                });
            }
            return true;
        } catch (error) {
            console.error(`Erreur suppression ${fichier}:`, error);
            throw error;
        }
    }
}

export default new ApiService();