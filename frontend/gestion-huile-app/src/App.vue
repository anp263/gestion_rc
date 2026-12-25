<template>
  <div id="app" class="app-layout" :class="{ 'sidebar-collapsed': sidebarCollapsed, 'mobile-open': mobileSidebarOpen }">

    <!-- ========== SIDEBAR ========== -->
    <aside class="sidebar" :class="{ collapsed: sidebarCollapsed }">
      <!-- Header -->
      <div class="sidebar-header">
        <!-- Logo/nom : visible quand déplié -->
        <router-link to="/" class="brand" @click="closeMobileSidebar" v-show="!sidebarCollapsed">
          <i class="bi bi-droplet-fill brand-icon"></i>
          <span class="brand-text">RougeCongo</span>
        </router-link>

        <!-- Bouton toggle : toujours visible sur desktop -->
        <button
          class="btn-toggle"
          @click="toggleSidebar"
          :title="sidebarCollapsed ? 'Déplier le menu' : 'Replier le menu'"
          v-if="!isMobile"
        >
          <i class="bi" :class="sidebarCollapsed ? 'bi-chevron-right' : 'bi-chevron-left'"></i>
        </button>

        <!-- Bouton fermer sur mobile -->
        <button
          class="btn-close-mobile"
          @click="closeMobileSidebar"
          v-if="isMobile"
        >
          <i class="bi bi-x-lg"></i>
        </button>
      </div>

      <!-- Navigation -->
      <nav class="sidebar-nav">
        <!-- Dashboard (lien direct) -->
        <router-link to="/" exact class="nav-item" @click="closeMobileSidebar">
          <i class="bi bi-speedometer2 nav-icon"></i>
          <span class="nav-text" v-show="!sidebarCollapsed">Tableau de bord</span>
        </router-link>

        <!-- PRODUCTION -->
        <div class="nav-section" v-if="hasAnyPermission(['recolte', 'production'])">
          <div class="nav-section-title" v-show="!sidebarCollapsed">Production</div>
          <div class="nav-section-divider" v-show="sidebarCollapsed"></div>
          <router-link v-if="hasModulePermission('recolte')" to="/recolte" class="nav-item" @click="closeMobileSidebar">
            <i class="bi bi-tree nav-icon"></i>
            <span class="nav-text" v-show="!sidebarCollapsed">Récolte</span>
          </router-link>
          <router-link v-if="hasModulePermission('production')" to="/production" class="nav-item" @click="closeMobileSidebar">
            <i class="bi bi-gear-wide-connected nav-icon"></i>
            <span class="nav-text" v-show="!sidebarCollapsed">Production</span>
          </router-link>
        </div>

        <!-- STOCK -->
        <div class="nav-section" v-if="hasModulePermission('stocks')">
          <div class="nav-section-title" v-show="!sidebarCollapsed">Stock</div>
          <div class="nav-section-divider" v-show="sidebarCollapsed"></div>
          <router-link to="/stocks" class="nav-item" @click="closeMobileSidebar">
            <i class="bi bi-box-seam nav-icon"></i>
            <span class="nav-text" v-show="!sidebarCollapsed">Stocks</span>
          </router-link>
        </div>

        <!-- VENTES -->
        <div class="nav-section" v-if="hasAnyPermission(['clients', 'factures', 'ventes'])">
          <div class="nav-section-title" v-show="!sidebarCollapsed">Ventes</div>
          <div class="nav-section-divider" v-show="sidebarCollapsed"></div>
          <router-link v-if="hasModulePermission('clients')" to="/clients" class="nav-item" @click="closeMobileSidebar">
            <i class="bi bi-people nav-icon"></i>
            <span class="nav-text" v-show="!sidebarCollapsed">Clients</span>
          </router-link>
          <router-link v-if="hasModulePermission('factures')" to="/factures" class="nav-item" @click="closeMobileSidebar">
            <i class="bi bi-receipt nav-icon"></i>
            <span class="nav-text" v-show="!sidebarCollapsed">Factures & BL</span>
          </router-link>
          <router-link v-if="hasModulePermission('ventes')" to="/ventes" class="nav-item" @click="closeMobileSidebar">
            <i class="bi bi-graph-up-arrow nav-icon"></i>
            <span class="nav-text" v-show="!sidebarCollapsed">Ventes</span>
          </router-link>
        </div>

        <!-- FINANCE -->
        <div class="nav-section" v-if="hasAnyPermission(['caisses', 'banque', 'budgets', 'analyse_couts'])">
          <div class="nav-section-title" v-show="!sidebarCollapsed">Finance</div>
          <div class="nav-section-divider" v-show="sidebarCollapsed"></div>
          <router-link v-if="hasModulePermission('caisses')" to="/caisses" class="nav-item" @click="closeMobileSidebar">
            <i class="bi bi-cash-stack nav-icon"></i>
            <span class="nav-text" v-show="!sidebarCollapsed">Caisses</span>
          </router-link>
          <router-link v-if="hasModulePermission('banque')" to="/banque" class="nav-item" @click="closeMobileSidebar">
            <i class="bi bi-bank nav-icon"></i>
            <span class="nav-text" v-show="!sidebarCollapsed">Banque</span>
          </router-link>
          <router-link v-if="hasModulePermission('budgets')" to="/budgets" class="nav-item" @click="closeMobileSidebar">
            <i class="bi bi-clipboard-data nav-icon"></i>
            <span class="nav-text" v-show="!sidebarCollapsed">Budgets</span>
          </router-link>
          <router-link v-if="hasModulePermission('analyse_couts')" to="/analyse-couts" class="nav-item" @click="closeMobileSidebar">
            <i class="bi bi-calculator nav-icon"></i>
            <span class="nav-text" v-show="!sidebarCollapsed">Analyse des coûts</span>
          </router-link>
        </div>

        <!-- TRAVAILLEURS -->
        <div class="nav-section" v-if="hasModulePermission('travailleurs')">
          <div class="nav-section-title" v-show="!sidebarCollapsed">Travailleurs</div>
          <div class="nav-section-divider" v-show="sidebarCollapsed"></div>
          <router-link to="/travailleurs" class="nav-item" @click="closeMobileSidebar">
            <i class="bi bi-person-badge nav-icon"></i>
            <span class="nav-text" v-show="!sidebarCollapsed">Travailleurs</span>
          </router-link>
        </div>

        <!-- RÉGLAGES (en bas) -->
        <div class="nav-section" v-if="hasModulePermission('reglages')">
          <div class="nav-section-divider" v-show="sidebarCollapsed"></div>
          <router-link to="/settings" class="nav-item" @click="closeMobileSidebar">
            <i class="bi bi-sliders nav-icon"></i>
            <span class="nav-text" v-show="!sidebarCollapsed">Réglages</span>
          </router-link>
        </div>
      </nav>

      <!-- Footer utilisateur -->
      <div class="sidebar-footer">
        <div class="sidebar-footer-row">
          <SyncBadge />
          <router-link to="/profil" class="footer-icon-btn" @click="closeMobileSidebar" :title="currentUser?.nom + ' — ' + currentUser?.role">
            <div class="user-avatar">
              <i class="bi bi-person-circle"></i>
            </div>
          </router-link>

          <a href="#" class="footer-icon-btn" @click.prevent="ouvrirManuel" title="Manuel d'utilisation">
            <i class="bi bi-book"></i>
          </a>

          <router-link to="/messages" class="footer-icon-btn" @click="closeMobileSidebar" title="Messagerie">
            <i class="bi bi-envelope"></i>
            <span v-if="nbMessagesNonLus > 0" class="badge-unread">{{ nbMessagesNonLus }}</span>
          </router-link>

          <a href="#" class="footer-icon-btn logout" @click.prevent="logout" title="Déconnexion">
            <i class="bi bi-box-arrow-right"></i>
          </a>
        </div>
      </div>
    </aside>

    <!-- Overlay mobile -->
    <div class="sidebar-overlay" v-if="mobileSidebarOpen" @click="closeMobileSidebar"></div>

    <!-- ========== CONTENU PRINCIPAL ========== -->
    <main class="main-content" :class="{ 'with-sidebar': true }">
      <!-- Barre mobile avec bouton hamburger -->
      <div class="mobile-topbar" v-if="isMobile && isLoggedIn">
        <button class="btn-menu" @click="openMobileSidebar">
          <i class="bi bi-list"></i>
        </button>
        <span class="mobile-title">RougeCongo</span>
        <router-link to="/messages" class="btn-mobile-msg">
          <i class="bi bi-envelope"></i>
          <span v-if="nbMessagesNonLus > 0" class="badge-unread-mobile">{{ nbMessagesNonLus }}</span>
        </router-link>
      </div>

      <div class="content-inner">
        <router-view @login-success="handleLogin" />
      </div>
    </main>

    <HelpDrawer />
  </div>
</template>

<script>
import { getUserPermissions } from './utils/permissions';
import notificationService from './services/notificationService';
import HelpDrawer from './components/HelpDrawer.vue';
import SyncBadge from './components/SyncBadge.vue';
import { ouvrirAide } from './services/helpService';
import { startAutoSync, stopAutoSync } from './services/syncService';

export default {
  name: 'App',
  components: { HelpDrawer, SyncBadge },
  data() {
    return {
      currentUser: null,
      permissionsCache: {},
      nbMessagesNonLus: 0,
      intervalMessages: null,
      sidebarCollapsed: false,
      mobileSidebarOpen: false,
      isMobile: false,
    };
  },
  computed: {
    isLoggedIn() {
      return !!this.currentUser;
    }
  },
  async mounted() {
    // Récupération de l'état replié depuis localStorage
    const saved = localStorage.getItem('sidebarCollapsed');
    if (saved !== null) this.sidebarCollapsed = saved === 'true';

    // Détection mobile
    this.updateIsMobile();
    window.addEventListener('resize', this.updateIsMobile);

    const user = localStorage.getItem('currentUser');
    if (user) {
      this.currentUser = JSON.parse(user);
      try {
        await this.loadPermissions();
        await this.rafraichirCompteurMessages();
        startAutoSync();
      } catch (e) {
        console.error('[App] Erreur initialisation:', e);
      }
      this.intervalMessages = setInterval(async () => {
        try {
          await this.rafraichirCompteurMessages();
          await notificationService.verifierTousLesMessages();
        } catch (e) {
          console.error('[App] Erreur interval messages:', e);
        }
      }, 3600000);
    }
  },
  beforeUnmount() {
    if (this.intervalMessages) clearInterval(this.intervalMessages);
    window.removeEventListener('resize', this.updateIsMobile);
  },
  watch: {
    // Fermer la sidebar mobile quand on change de route
    '$route'() {
      if (this.isMobile) this.mobileSidebarOpen = false;
    }
  },
  methods: {
    updateIsMobile() {
      this.isMobile = window.innerWidth < 992;
      if (!this.isMobile) this.mobileSidebarOpen = false;
    },
    toggleSidebar() {
      this.sidebarCollapsed = !this.sidebarCollapsed;
      localStorage.setItem('sidebarCollapsed', String(this.sidebarCollapsed));
    },
    openMobileSidebar() {
      this.mobileSidebarOpen = true;
    },
    closeMobileSidebar() {
      this.mobileSidebarOpen = false;
    },
    async loadPermissions() {
      if (!this.currentUser) return;
      try {
        const perms = await getUserPermissions(this.currentUser);
        this.permissionsCache = perms || {};
      } catch (e) {
        console.error("Erreur chargement permissions", e);
        this.permissionsCache = {};
      }
    },
    hasModulePermission(module) {
      // ✅ Alias : les menus historiques 'clients' et 'factures' sont
      //    fusionnés dans le module unique 'clientsFactures'.
      const MODULE_ALIAS = { clients: 'clientsFactures', factures: 'clientsFactures' };
      const key = MODULE_ALIAS[module] || module;
      // Fallback legacy si la clé fusionnée est absente
      const perm = this.permissionsCache[key] || this.permissionsCache[module];
      // ✅ Inclut 'ecriture_apres_cloture' (utilisé par ex. pour caisses)
      return perm === 'lecture' || perm === 'ecriture' || perm === 'ecriture_apres_cloture';
    },
    hasAnyPermission(modules) {
      return modules.some(m => this.hasModulePermission(m));
    },
    async handleLogin(user) {
      this.currentUser = user;
      await this.loadPermissions();
      await this.rafraichirCompteurMessages();
      startAutoSync();
    },
    logout() {
      stopAutoSync();
      localStorage.removeItem('currentUser');
      this.currentUser = null;
      this.permissionsCache = {};
      this.$router.push('/login');
    },
    ouvrirManuel() {
      ouvrirAide(null);
    },
    async rafraichirCompteurMessages() {
      if (!this.currentUser || !this.currentUser.id) {
        this.nbMessagesNonLus = 0;
        return;
      }
      try {
        this.nbMessagesNonLus = await notificationService.getMessagesNonLusCount(this.currentUser);
      } catch (e) {
        console.warn('⚠️ Impossible de charger le compteur de messages.', e.message);
        this.nbMessagesNonLus = 0;
      }
    }
  }
};
</script>

<style>
/* ============================================================
   IMPORT GLOBAL
   ============================================================ */
@import url('https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700&display=swap');
@import url('https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.1/font/bootstrap-icons.css');

/* ============================================================
   RESET & GLOBAL
   ============================================================ */
html, body {
  margin: 0;
  padding: 0;
  background-color: #f4f7fc;
  font-family: 'Poppins', sans-serif;
  overflow-x: hidden;
}

#app {
  min-height: 100vh;
}

/* ============================================================
   LAYOUT
   ============================================================ */
.app-layout {
  display: flex;
  min-height: 100vh;
}

.sidebar {
  position: fixed;
  top: 0;
  left: 0;
  bottom: 0;
  width: 240px;
  background: linear-gradient(180deg, #1a1d21 0%, #2a2d32 100%);
  color: #e9ecef;
  display: flex;
  flex-direction: column;
  z-index: 1035;
  transition: width 0.25s ease, transform 0.25s ease;
  overflow: hidden;
}

.sidebar.collapsed {
  width: 70px;
}

.main-content {
  flex: 1;
  margin-left: 240px;
  transition: margin-left 0.25s ease;
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

.sidebar-collapsed .main-content {
  margin-left: 70px;
}

.content-inner {
  padding: 1.25rem;
  flex: 1;
}

/* ============================================================
   SIDEBAR — HEADER
   ============================================================ */
.sidebar-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 1rem;
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
  min-height: 64px;
  transition: padding 0.25s ease;
}

/* Quand replié : on centre le bouton toggle tout seul */
.sidebar.collapsed .sidebar-header {
  justify-content: center;
  padding: 1rem 0.5rem;
}

/* Zone cliquable quand replié : cliquer sur le header déplie la sidebar */
.sidebar.collapsed .sidebar-header.clickable {
  cursor: pointer;
}

.sidebar.collapsed .sidebar-header.clickable:hover {
  background: rgba(255, 255, 255, 0.04);
}

.brand {
  display: flex;
  align-items: center;
  gap: 0.6rem;
  text-decoration: none;
  color: #fff;
  font-weight: 700;
  font-size: 1.15rem;
  white-space: nowrap;
  overflow: hidden;
}

.brand-icon {
  color: #ED1C24;
  font-size: 1.5rem;
  flex-shrink: 0;
  filter: drop-shadow(0 0 6px rgba(237, 28, 36, 0.5));
}

.brand-text {
  transition: opacity 0.15s;
}

/* Bouton toggle (toujours visible sur desktop) */
.btn-toggle {
  background: rgba(255, 255, 255, 0.08);
  border: none;
  color: #e9ecef;
  width: 32px;
  height: 32px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: background 0.2s, transform 0.2s, color 0.2s;
  flex-shrink: 0;
  font-size: 1rem;
  padding: 0;
}

.btn-toggle:hover {
  background: rgba(237, 28, 36, 0.6);
  color: #fff;
  transform: scale(1.08);
}

.btn-toggle:active {
  transform: scale(0.98);
}

.btn-close-mobile {
  background: transparent;
  border: none;
  color: #e9ecef;
  font-size: 1.2rem;
  cursor: pointer;
  padding: 0.25rem 0.5rem;
  border-radius: 6px;
  transition: background 0.15s;
}

.btn-close-mobile:hover {
  background: rgba(255, 255, 255, 0.1);
}

/* ============================================================
   SIDEBAR — NAVIGATION
   ============================================================ */
.sidebar-nav {
  flex: 1;
  overflow-y: auto;
  overflow-x: hidden;
  padding: 0.5rem 0;
}

.sidebar-nav::-webkit-scrollbar {
  width: 6px;
}

.sidebar-nav::-webkit-scrollbar-track {
  background: transparent;
}

.sidebar-nav::-webkit-scrollbar-thumb {
  background: rgba(255, 255, 255, 0.15);
  border-radius: 3px;
}

.sidebar-nav::-webkit-scrollbar-thumb:hover {
  background: rgba(255, 255, 255, 0.25);
}

.nav-section {
  margin-bottom: 0.5rem;
  position: relative;
}

.nav-section-title {
  font-size: 0.7rem;
  text-transform: uppercase;
  letter-spacing: 1px;
  color: #868e96;
  padding: 0.75rem 1rem 0.35rem;
  font-weight: 600;
}

.nav-section-divider {
  height: 1px;
  background: rgba(255, 255, 255, 0.08);
  margin: 0.5rem 1rem;
}

.nav-item {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.65rem 1rem;
  color: #ced4da;
  text-decoration: none;
  font-size: 0.9rem;
  font-weight: 500;
  border-left: 3px solid transparent;
  transition: background 0.15s, color 0.15s, border-color 0.15s;
  white-space: nowrap;
  position: relative;
}

.nav-item:hover {
  background: rgba(255, 255, 255, 0.05);
  color: #fff;
}

.nav-item.router-link-active {
  background: rgba(237, 28, 36, 0.12);
  color: #fff;
  border-left-color: #ED1C24;
}

.nav-icon {
  font-size: 1.15rem;
  flex-shrink: 0;
  width: 22px;
  text-align: center;
}

.nav-text {
  transition: opacity 0.15s;
}

/* Mode replié */
.sidebar.collapsed .nav-item {
  justify-content: center;
  padding: 0.75rem 0;
}

.sidebar.collapsed .nav-text {
  display: none;
}

.sidebar.collapsed .nav-section-title {
  display: none;
}

/* Tooltip lorsque replié */
.sidebar.collapsed .nav-item:hover::after {
  content: attr(data-tooltip);
  position: absolute;
  left: 75px;
  background: #1a1d21;
  color: #fff;
  padding: 0.4rem 0.75rem;
  border-radius: 6px;
  font-size: 0.8rem;
  white-space: nowrap;
  z-index: 2000;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
  pointer-events: none;
}

/* ============================================================
   SIDEBAR — FOOTER (icônes uniquement, sur une ligne)
   ============================================================ */
.sidebar-footer {
  border-top: 1px solid rgba(255, 255, 255, 0.08);
  padding: 0.75rem 0.5rem;
}

.sidebar-footer-row {
  display: flex;
  align-items: center;
  justify-content: space-around;
  gap: 0.5rem;
}

.footer-icon-btn {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 42px;
  height: 42px;
  border-radius: 10px;
  color: #ced4da;
  background: rgba(255, 255, 255, 0.04);
  text-decoration: none;
  font-size: 1.15rem;
  transition: background 0.15s, color 0.15s, transform 0.15s;
  flex-shrink: 0;
}

.footer-icon-btn:hover {
  background: rgba(255, 255, 255, 0.1);
  color: #fff;
  transform: translateY(-2px);
}

.footer-icon-btn.logout:hover {
  color: #ff6b6b;
}

.user-avatar {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: linear-gradient(135deg, #ED1C24, #c4141b);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.2rem;
  color: #fff;
}

.badge-unread {
  position: absolute;
  top: 2px;
  right: 2px;
  background: #ED1C24;
  color: #fff;
  font-size: 0.6rem;
  font-weight: 700;
  padding: 0.1rem 0.3rem;
  border-radius: 10px;
  min-width: 16px;
  text-align: center;
  line-height: 1;
}

/* En mode mobile, on garde le footer à icônes sur une ligne aussi */
@media (max-width: 991px) {
  .sidebar-footer {
    padding: 0.75rem 0.5rem;
  }
  .sidebar-footer-row {
    justify-content: center;
    gap: 1rem;
  }
}

/* ============================================================
   MOBILE — OVERLAY & TOPBAR
   ============================================================ */
.sidebar-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.5);
  z-index: 1030;
  animation: fadeIn 0.2s ease;
}

@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}

.mobile-topbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0.75rem 1rem;
  background: #1a1d21;
  color: #fff;
  position: sticky;
  top: 0;
  z-index: 1020;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
}

.btn-menu {
  background: transparent;
  border: none;
  color: #fff;
  font-size: 1.5rem;
  cursor: pointer;
  padding: 0;
  width: 36px;
  height: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 6px;
  transition: background 0.15s;
}

.btn-menu:hover {
  background: rgba(255, 255, 255, 0.1);
}

.mobile-title {
  font-weight: 700;
  font-size: 1.1rem;
  color: #ED1C24;
}

.btn-mobile-msg {
  color: #fff;
  font-size: 1.25rem;
  text-decoration: none;
  position: relative;
  width: 36px;
  height: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 6px;
  transition: background 0.15s;
}

.btn-mobile-msg:hover {
  background: rgba(255, 255, 255, 0.1);
}

.badge-unread-mobile {
  position: absolute;
  top: 2px;
  right: 2px;
  background: #ED1C24;
  color: #fff;
  font-size: 0.65rem;
  font-weight: 700;
  padding: 0.1rem 0.35rem;
  border-radius: 10px;
  min-width: 16px;
  text-align: center;
}

/* ============================================================
   RESPONSIVE
   ============================================================ */
@media (max-width: 991px) {
  .sidebar {
    transform: translateX(-100%);
    width: 250px;
  }

  .app-layout.mobile-open .sidebar {
    transform: translateX(0);
  }

  .main-content,
  .sidebar-collapsed .main-content {
    margin-left: 0;
  }

  /* Forcer le mode "déplié" en mobile, même si l'état desktop était replié */
  .sidebar.collapsed {
    width: 250px;
  }

  .sidebar.collapsed .brand-text,
  .sidebar.collapsed .nav-text {
    display: inline;
  }

  .sidebar.collapsed .nav-item {
    justify-content: flex-start;
    padding: 0.65rem 1rem;
  }

  .sidebar.collapsed .nav-section-title {
    display: block;
  }

  .sidebar.collapsed .nav-section-divider {
    display: none;
  }


  /* Le bouton toggle n'a pas de sens en mobile (c'est le hamburger qui gère) */
  .btn-toggle {
    display: none !important;
  }

  .sidebar.collapsed .sidebar-header {
    justify-content: space-between;
    padding: 1rem;
  }
}

/* ============================================================
   BOUTONS & FORMULAIRES GLOBAUX (thème)
   ============================================================ */
.btn {
  border-radius: 30px;
  padding: 0.6rem 1.5rem;
  font-weight: 500;
  transition: all 0.2s;
  border: none;
}

.btn-primary {
  background-color: #ED1C24;
  border: none;
  box-shadow: 0 4px 10px rgba(237, 28, 36, 0.3);
}

.btn-primary:hover {
  background-color: #c4141b;
  transform: translateY(-2px);
  box-shadow: 0 6px 15px rgba(237, 28, 36, 0.4);
}

.btn-outline-primary {
  color: #ED1C24;
  border: 2px solid #ED1C24;
  background: transparent;
}

.btn-outline-primary:hover {
  background-color: #ED1C24;
  color: white;
}

.btn-success {
  background-color: #28a745;
  background: linear-gradient(135deg, #28a745, #20c997);
  box-shadow: 0 4px 10px rgba(40, 167, 69, 0.3);
}

.form-control, .form-select {
  border-radius: 30px;
  padding: 0.75rem 1.25rem;
  border: 2px solid #e0e0e0;
  transition: all 0.2s;
  font-size: 0.95rem;
}

.form-control:focus, .form-select:focus {
  border-color: #ED1C24;
  box-shadow: 0 0 0 0.25rem rgba(237, 28, 36, 0.2);
}

.card {
  border: none;
  border-radius: 15px;
  box-shadow: 0 6px 15px rgba(0, 0, 0, 0.05);
  transition: transform 0.2s, box-shadow 0.2s;
  margin-bottom: 20px;
}

.card:hover {
  transform: translateY(-3px);
  box-shadow: 0 12px 25px rgba(0, 0, 0, 0.1);
}

.card-header {
  background-color: #ED1C24;
  color: white;
  font-weight: 600;
  border-radius: 15px 15px 0 0 !important;
  padding: 1rem 1.5rem;
  border-bottom: none;
}

.table {
  border-radius: 15px;
  overflow: hidden;
}

.table thead {
  background-color: #f8f9fc;
  font-weight: 600;
  color: #333;
}

.table-striped > tbody > tr:nth-of-type(odd) {
  background-color: rgba(237, 28, 36, 0.02);
}

.table-hover > tbody > tr:hover {
  background-color: rgba(237, 28, 36, 0.05);
}

.text-primary {
  color: #ED1C24 !important;
}

.bg-primary {
  background-color: #ED1C24 !important;
}

.badge-rouge {
  background-color: #ED1C24;
  color: white;
  padding: 0.5rem 1rem;
  border-radius: 30px;
  font-weight: 500;
}

.modal {
  z-index: 1060 !important;
}
.modal-backdrop {
  z-index: 1055 !important;
}
.modal-dialog {
  margin: 1.75rem auto;
}
</style>