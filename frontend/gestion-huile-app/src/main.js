import { createApp } from 'vue'
import App from './App.vue'
import router from './router'
import store from './store'
import { initData, db } from './db'
import { initTestData } from './initTestData'
import { seedManual } from './services/helpSeed'
import { injecterContenuManuel, activerConsole } from './services/helpContenu'
import apiService from './services/api'
import './assets/main.css'

const app = createApp(App)
app.use(store)
app.use(router)
app.mount('#app')

// Exposer globalement pour la console (debug + tests)
window.initTestData = initTestData
window.db = db
window.apiService = apiService

// Initialisation des tables et données système (migrations Dexie)
initData().catch(err => console.error("Erreur initData", err))

// Seed du manuel utilisateur (idempotent — crée la structure si absente + force permission manuel:'ecriture' sur admins)
seedManual().catch(err => console.error("Erreur seedManual", err))

// Contenu rédigé du manuel (idempotent via localStorage version — survit à initTestData)
activerConsole()
injecterContenuManuel().catch(err => console.error("Erreur contenu manuel", err))

// Vérification et création de l'utilisateur admin si nécessaire
const ensureAdminUser = async () => {
    try {
        const nbUtilisateurs = await db.utilisateurs.count()
        if (nbUtilisateurs === 0) {
            await db.utilisateurs.add({
                id: crypto.randomUUID(),
                nom: 'Admin',
                login: 'admin',
                mot_de_passe: 'admin123',
                role: 'superviseur'
            })
            console.log('✅ Utilisateur admin créé automatiquement (login: admin / admin123)')
        }
    } catch (e) {
        console.error("Erreur lors de la création de l'admin:", e)
    }
}

// Migration points de vente clients (idempotente, une seule fois)
const migratePointsDeVente = async () => {
    try {
        const flag = await db.reglages.where('cle').equals('migration_pdv_done').first()
        if (flag && flag.valeur === true) return
        console.log('🔄 Migration points de vente clients...')
        const clients = await db.clients.toArray()
        let nbMigres = 0
        for (const client of clients) {
            if (client.pointsDeVente && client.pointsDeVente.length > 0) continue
            const siegeId = crypto.randomUUID()
            const pointsDeVente = [{
                id: siegeId,
                nom: 'Siège',
                estSiege: true,
                adresse: client.adresse || '',
                ville: '',
                telephone: client.telephone || '',
                email: client.email || '',
                actif: true
            }]
            await db.clients.update(client.id, {
                pointsDeVente,
                contacts: client.contacts || []
            })
            const factures = await db.factures.where('clientId').equals(client.id).toArray()
            for (const f of factures) {
                if (!f.pointDeVenteId) {
                    await db.factures.update(f.id, { pointDeVenteId: siegeId })
                }
            }
            nbMigres++
        }
        if (!flag) {
            await db.reglages.add({
                id: crypto.randomUUID(),
                cle: 'migration_pdv_done',
                valeur: true
            })
        }
        console.log(`✅ Migration PdV terminée (${nbMigres} clients migrés)`)
    } catch (e) {
        console.error('❌ Erreur migration points de vente:', e)
    }
}

// Migration permissions utilisateurs (copie role → user.permissions)
const migrateUserPermissions = async () => {
    try {
        const flag = await db.reglages.where('cle').equals('migration_user_permissions').first()
        if (flag && flag.valeur === true) return
        console.log('🔄 Migration permissions utilisateurs...')
        const rolesReg = await db.reglages.where('cle').equals('roles').first()
        const roles = rolesReg?.valeur
        const rolesMap = {}
        if (Array.isArray(roles)) {
            roles.forEach(r => { rolesMap[r.nom] = r })
        } else if (roles && typeof roles === 'object') {
            Object.entries(roles).forEach(([nom, perms]) => { rolesMap[nom] = { nom, permissions: perms } })
        }
        const allAccesSites = await db.acces_sites.toArray()
        const caisseUsers = await db.caisse_utilisateurs.toArray()
        const utilisateurs = await db.utilisateurs.toArray()
        let nb = 0
        for (const u of utilisateurs) {
            if (u.permissions && Object.keys(u.permissions).length > 0) continue
            const role = rolesMap[u.role] || {}
            const accesSites = {}
            if (role.nom) {
                allAccesSites.filter(a => a.role === role.nom).forEach(a => {
                    if (!accesSites[a.siteId]) accesSites[a.siteId] = { lecture: false, ecriture: false }
                    accesSites[a.siteId].lecture = a.niveau === 'lecture' || a.niveau === 'ecriture'
                    accesSites[a.siteId].ecriture = a.niveau === 'ecriture'
                })
            }
            const caissesAccessibles = role.caissesAccessibles && role.caissesAccessibles.length
                ? role.caissesAccessibles
                : [...new Set(caisseUsers.filter(cu => cu.utilisateurId === u.id).map(cu => cu.caisseId))]
            await db.utilisateurs.update(u.id, {
                permissions: role.permissions || {},
                groupes: role.groupes || [],
                caissesAccessibles,
                accesSites
            })
            nb++
        }
        await db.reglages.add({ id: crypto.randomUUID(), cle: 'migration_user_permissions', valeur: true })
        console.log(`✅ Migration permissions terminée (${nb} utilisateurs)`)
    } catch (e) {
        console.error('❌ Erreur migration permissions utilisateurs:', e)
    }
}

// Migration caisses accessibles par profil (idempotente)
const migrateRoleCaisses = async () => {
    try {
        const flag = await db.reglages.where('cle').equals('migration_role_caisses').first()
        if (flag && flag.valeur === true) return
        const rolesReg = await db.reglages.where('cle').equals('roles').first()
        if (!rolesReg) return
        const roles = rolesReg.valeur
        if (!Array.isArray(roles)) return
        const caisseUsers = await db.caisse_utilisateurs.toArray()
        const utilisateurs = await db.utilisateurs.toArray()
        for (const role of roles) {
            if (role.caissesAccessibles !== undefined) continue
            const userIds = utilisateurs.filter(u => u.role === role.nom).map(u => u.id)
            const caisseIds = [...new Set(
                caisseUsers
                    .filter(cu => userIds.includes(cu.utilisateurId))
                    .map(cu => cu.caisseId)
            )]
            role.caissesAccessibles = caisseIds
        }
        await db.reglages.update(rolesReg.id, { valeur: roles })
        await db.reglages.add({ id: crypto.randomUUID(), cle: 'migration_role_caisses', valeur: true })
        console.log('✅ Migration caisses profils terminée')
    } catch (e) {
        console.error('❌ Erreur migration caisses profils:', e)
    }
}

// Chargement des données de test uniquement si la base est complètement vide (caisses ET utilisateurs)
setTimeout(async () => {
    try {
        await ensureAdminUser()

        const nbCaisses = await db.caisses.count()
        const nbUtilisateurs = await db.utilisateurs.count()
        // Si aucune caisse et seulement l'admin (ou aucun autre utilisateur), on charge les données de test
        if (nbCaisses === 0 && nbUtilisateurs <= 1) {
            console.log("Première utilisation → import des données de test")
            await initTestData()
            location.reload() // Recharger pour voir les nouvelles données
        }
    } catch (e) {
        console.error("Erreur lors du chargement des données de test", e)
    }
}, 1000)