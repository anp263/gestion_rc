<template>
  <teleport to="body">
    <!-- Backdrop -->
    <div
      v-if="helpState.ouvert"
      class="help-backdrop"
      @click="fermer"
    ></div>

    <!-- Drawer -->
    <aside
      v-if="helpState.ouvert"
      class="help-drawer"
      role="dialog"
      aria-modal="true"
    >
      <!-- Header -->
      <header class="help-header">
        <div class="d-flex align-items-center gap-2">
          <i class="bi bi-question-circle-fill"></i>
          <strong>{{ helpState.mode === 'edition' ? 'Éditer un article' : "Manuel de l'utilisateur" }}</strong>
        </div>
        <button class="btn-close-help" @click="fermer" title="Fermer">✕</button>
      </header>

      <!-- Contenu -->
      <div class="help-body" ref="helpBody">
        <!-- Mode lecture : rendu Markdown -->
        <div v-if="helpState.mode === 'lecture'" class="help-article">
          <div v-if="chargement" class="text-center text-muted py-5">
            <div class="spinner-border spinner-border-sm"></div>
            Chargement…
          </div>
          <div v-else-if="!articleCourant" class="text-center text-muted py-5">
            <i class="bi bi-journal-x fs-1"></i>
            <p class="mt-2">Aucun article trouvé pour ce sujet.</p>
            <button class="btn btn-sm btn-outline-primary" @click="allerIndex">
              Ouvrir l'index du manuel
            </button>
          </div>
          <div v-else>
            <nav class="breadcrumb-small">
              <span>{{ articleCourant.categorie }}</span>
              <span v-if="articleParent"> › {{ articleParent.titre }}</span>
            </nav>
            <h3>{{ articleCourant.titre }}</h3>
            <div v-html="articleCourantHtml" class="markdown-body" @click="onClickArticleHtml"></div>
            <div class="mt-4 d-flex gap-2">
              <button class="btn btn-sm btn-outline-secondary" @click="allerIndex">
                <i class="bi bi-list"></i> Tous les articles
              </button>
              <button
                v-if="peutEditer"
                class="btn btn-sm btn-primary"
                @click="editerArticleCourant"
              >
                <i class="bi bi-pencil"></i> Modifier
              </button>
            </div>
          </div>
        </div>

        <!-- Mode édition -->
        <AideEditeur
          v-else-if="helpState.mode === 'edition'"
          :article="helpState.articleEnEdition"
          @annuler="retourLecture"
          @enregistre="onArticleEnregistre"
        />
      </div>
    </aside>
  </teleport>
</template>

<script>
import { ref, computed, watch, onMounted, nextTick } from 'vue';
import { marked } from 'marked';
import { db } from '../db';
import { helpState, fermerAide, editerAide } from '../services/helpService';
import { getUserPermissions } from '../utils/permissions';
import AideEditeur from './AideEditeur.vue';

export default {
  name: 'HelpDrawer',
  components: { AideEditeur },
  setup() {
    const chargement = ref(false);
    const articleCourant = ref(null);
    const helpBody = ref(null);
    const articleParent = ref(null);
    const tousArticles = ref([]);

    const peutEditer = ref(false);

    async function majPeutEditer() {
      const user = JSON.parse(localStorage.getItem('currentUser') || '{}');
      if (!user || !user.id) { peutEditer.value = false; return; }
      try {
        const perms = await getUserPermissions(user);
        peutEditer.value = perms.manuel === 'ecriture';
      } catch (e) {
        console.error('[HelpDrawer] Erreur permissions:', e);
        peutEditer.value = false;
      }
    }

    const articleCourantHtml = computed(() => {
      if (!articleCourant.value) return '';
      try {
        return marked.parse(articleCourant.value.contenu_markdown || '');
      } catch (e) {
        console.error('Markdown parse error:', e);
        return '<p class="text-danger">Erreur de rendu du contenu.</p>';
      }
    });

    async function chargerTousArticles() {
      tousArticles.value = await db.manuel.toArray();
    }

    async function chargerArticle(topic) {
      chargement.value = true;
      try {
        if (!tousArticles.value.length) await chargerTousArticles();
        if (!topic) {
          // Mode index : on affiche l'article d'accueil
          articleCourant.value = tousArticles.value.find(a => a.id === 'accueil')
            || tousArticles.value.find(a => !a.parent_id)
            || null;
        } else {
          articleCourant.value = tousArticles.value.find(a => a.id === topic) || null;
        }
        if (articleCourant.value && articleCourant.value.parent_id) {
          articleParent.value = tousArticles.value.find(a => a.id === articleCourant.value.parent_id) || null;
        } else {
          articleParent.value = null;
        }
      } finally {
        chargement.value = false;
        await nextTick();
        if (helpBody.value) {
          helpBody.value.scrollTop = 0;
        }
      }
    }

    function fermer() {
      fermerAide();
    }

    function allerIndex() {
      helpState.topic = null;
      chargerArticle(null);
    }

    function editerArticleCourant() {
      if (!articleCourant.value) return;
      editerAide({ ...articleCourant.value });
    }

    function retourLecture() {
      helpState.mode = 'lecture';
      helpState.articleEnEdition = null;
      chargerArticle(helpState.topic);
    }

    async function onArticleEnregistre() {
      await chargerTousArticles();
      await chargerArticle(helpState.topic);
      retourLecture();
    }

    watch(() => helpState.topic, (newTopic) => {
      if (helpState.ouvert && helpState.mode === 'lecture') {
        chargerArticle(newTopic);
      }
    });

    watch(() => helpState.ouvert, async (ouvert) => {
      if (ouvert) {
        await majPeutEditer();
        if (helpState.mode === 'lecture') chargerArticle(helpState.topic);
      }
    });

    onMounted(() => {
      chargerTousArticles();
      majPeutEditer();
    });

    function onClickArticleHtml(event) {
      const link = event.target.closest('a');
      if (!link) return;
      const href = link.getAttribute('href');
      if (!href || !href.startsWith('#')) return;
      event.preventDefault();
      const topic = href.slice(1);
      if (!topic) return;
      helpState.topic = topic;
      // Le watcher sur helpState.topic déclenche chargerArticle(topic)
    }

    return {
      helpState,
      chargement,
      articleCourant,
      articleParent,
      articleCourantHtml,
      peutEditer,
      fermer,
      allerIndex,
      editerArticleCourant,
      retourLecture,
      onArticleEnregistre,
      onClickArticleHtml,
      helpBody,
    };
  },
};
</script>

<style scoped>
.help-backdrop {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.35);
  z-index: 1040;
  animation: fadeIn 0.15s;
}
@keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }

.help-drawer {
  position: fixed;
  top: 0;
  right: 0;
  bottom: 0;
  width: 480px;
  max-width: 95vw;
  background: #fff;
  box-shadow: -4px 0 24px rgba(0, 0, 0, 0.18);
  z-index: 1050;
  display: flex;
  flex-direction: column;
  animation: slideIn 0.2s ease-out;
}
@keyframes slideIn {
  from { transform: translateX(100%); }
  to { transform: translateX(0); }
}

.help-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0.85rem 1rem;
  background: #ED1C24;
  color: #fff;
  font-size: 0.95rem;
}
.btn-close-help {
  background: transparent;
  border: none;
  color: #fff;
  font-size: 1.1rem;
  cursor: pointer;
  padding: 0.2rem 0.4rem;
  border-radius: 4px;
  transition: background 0.15s;
}
.btn-close-help:hover { background: rgba(255,255,255,0.15); }

.help-body {
  flex: 1;
  overflow-y: auto;
  padding: 1rem 1.25rem;
}

.breadcrumb-small {
  font-size: 0.75rem;
  color: #868e96;
  margin-bottom: 0.5rem;
}

.help-article h3 {
  margin-top: 0.25rem;
  margin-bottom: 1rem;
  color: #212529;
}

/* Rendu Markdown */
.markdown-body :deep(h1),
.markdown-body :deep(h2),
.markdown-body :deep(h3) {
  margin-top: 1rem;
  margin-bottom: 0.5rem;
  color: #212529;
}
.markdown-body :deep(p) { margin-bottom: 0.75rem; line-height: 1.55; }
.markdown-body :deep(ul), .markdown-body :deep(ol) { padding-left: 1.5rem; margin-bottom: 0.75rem; }
.markdown-body :deep(li) { margin-bottom: 0.25rem; }
.markdown-body :deep(code) {
  background: #f4f4f4;
  padding: 0.1rem 0.3rem;
  border-radius: 3px;
  font-size: 0.9em;
}
.markdown-body :deep(pre) {
  background: #f4f4f4;
  padding: 0.75rem;
  border-radius: 6px;
  overflow-x: auto;
  font-size: 0.85rem;
}
.markdown-body :deep(table) {
  width: 100%;
  border-collapse: collapse;
  margin-bottom: 1rem;
  font-size: 0.85rem;
}
.markdown-body :deep(table th),
.markdown-body :deep(table td) {
  border: 1px solid #dee2e6;
  padding: 0.4rem 0.6rem;
}
.markdown-body :deep(blockquote) {
  border-left: 3px solid #ED1C24;
  padding-left: 0.75rem;
  color: #495057;
  margin: 0.75rem 0;
  font-style: italic;
}
.markdown-body :deep(img) { max-width: 100%; border-radius: 6px; }
</style>