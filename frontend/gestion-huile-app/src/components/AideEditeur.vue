<template>
  <form class="aide-editeur" @submit.prevent="enregistrer">
    <div class="mb-3">
      <label class="form-label small fw-medium">Titre <span class="text-danger">*</span></label>
      <input
        type="text"
        class="form-control form-control-sm"
        v-model="form.titre"
        required
        maxlength="200"
      >
    </div>

    <div class="mb-3" v-if="!estEdition">
      <label class="form-label small fw-medium">Identifiant <span class="text-danger">*</span></label>
      <input
        type="text"
        class="form-control form-control-sm"
        v-model="form.id"
        required
        pattern="[a-z0-9][a-z0-9.\-]*"
        placeholder="ex: recolte.saisie"
      >
      <div class="form-text small">
        Utilisé dans les liens d'aide (HelpLink). Minuscules, chiffres, points et tirets.
      </div>
    </div>

    <div class="row g-2 mb-3">
      <div class="col-7">
        <label class="form-label small fw-medium">Catégorie <span class="text-danger">*</span></label>
        <select class="form-select form-select-sm" v-model="form.categorie" required>
          <option value="" disabled>-- Choisir --</option>
          <option v-for="c in categories" :key="c" :value="c">{{ c }}</option>
        </select>
      </div>
      <div class="col-5">
        <label class="form-label small fw-medium">Ordre</label>
        <input type="number" class="form-control form-control-sm" v-model.number="form.ordre" min="0" step="1">
      </div>
    </div>

    <div class="mb-3">
      <label class="form-label small fw-medium">Article parent</label>
      <select class="form-select form-select-sm" v-model="form.parent_id">
        <option :value="null">— Aucun (article racine) —</option>
        <option
          v-for="art in articlesParents"
          :key="art.id"
          :value="art.id"
        >{{ art.titre }} <span v-if="art.categorie">({{ art.categorie }})</span></option>
      </select>
    </div>

    <div class="mb-3">
      <label class="form-label small fw-medium">Contenu (Markdown)</label>
      <textarea
        class="form-control form-control-sm"
        rows="12"
        v-model="form.contenu_markdown"
        placeholder="# Titre de section&#10;&#10;Texte explicatif...&#10;&#10;- Point 1&#10;- Point 2"
        style="font-family: monospace; font-size: 0.85rem;"
      ></textarea>
    </div>

    <div class="mb-3">
      <label class="form-label small fw-medium">Aperçu</label>
      <div class="apercu-markdown" v-html="apercuHtml"></div>
    </div>

    <div class="form-check mb-3">
      <input class="form-check-input" type="checkbox" id="aide-actif" v-model="form.actif">
      <label class="form-check-label small" for="aide-actif">
        Article actif (visible dans le manuel)
      </label>
    </div>

    <div v-if="erreur" class="alert alert-danger py-2 small mb-3">
      <i class="bi bi-exclamation-triangle"></i> {{ erreur }}
    </div>

    <div class="d-flex gap-2 justify-content-end border-top pt-3">
      <button type="button" class="btn btn-sm btn-outline-secondary" @click="$emit('annuler')" :disabled="enregistrement">
        Annuler
      </button>
      <button type="submit" class="btn btn-sm btn-primary" :disabled="enregistrement">
        <span v-if="enregistrement" class="spinner-border spinner-border-sm me-1"></span>
        <i v-else class="bi bi-check-circle"></i>
        {{ estEdition ? 'Enregistrer les modifications' : 'Créer l\'article' }}
      </button>
    </div>
  </form>
</template>

<script>
import { reactive, ref, computed, watch } from 'vue';
import { marked } from 'marked';
import { db } from '../db';
import apiService from '../services/api';

export default {
  name: 'AideEditeur',
  props: {
    article: { type: Object, default: null },
  },
  emits: ['annuler', 'enregistre'],
  setup(props, { emit }) {
    const categories = ['accueil', 'production', 'stock', 'ventes', 'finance', 'travailleurs', 'reglages', 'general'];
    const tousArticles = ref([]);
    const enregistrement = ref(false);
    const erreur = ref('');

    const estEdition = computed(() => !!(props.article && props.article.id));

    const form = reactive({
      id: '',
      titre: '',
      categorie: '',
      parent_id: null,
      ordre: 10,
      contenu_markdown: '',
      actif: true,
    });

    // Parents possibles : tous les articles sauf celui en cours (évite auto-parent)
    const articlesParents = computed(() =>
      tousArticles.value.filter(a => !form.id || a.id !== form.id)
    );

    const apercuHtml = computed(() => {
      try {
        return marked.parse(form.contenu_markdown || '*Aucun contenu*');
      } catch (e) {
        return '<p class="text-danger">Erreur de rendu</p>';
      }
    });

    async function chargerArticles() {
      try {
        tousArticles.value = await db.manuel.toArray();
      } catch (e) {
        console.error('[AideEditeur] Erreur chargement articles:', e);
      }
    }

    function resetForm() {
      if (props.article && props.article.id) {
        form.id = props.article.id;
        form.titre = props.article.titre || '';
        form.categorie = props.article.categorie || '';
        form.parent_id = props.article.parent_id || null;
        form.ordre = props.article.ordre ?? 10;
        form.contenu_markdown = props.article.contenu_markdown || '';
        form.actif = props.article.actif !== false;
      } else {
        form.id = '';
        form.titre = '';
        form.categorie = '';
        form.parent_id = null;
        form.ordre = 10;
        form.contenu_markdown = '';
        form.actif = true;
      }
      erreur.value = '';
    }

    async function enregistrer() {
      erreur.value = '';
      if (!form.titre.trim()) { erreur.value = 'Le titre est obligatoire.'; return; }
      if (!form.categorie) { erreur.value = 'La catégorie est obligatoire.'; return; }
      if (!estEdition.value) {
        if (!form.id.trim()) { erreur.value = 'L\'identifiant est obligatoire.'; return; }
        if (!/^[a-z0-9][a-z0-9.-]*$/.test(form.id)) {
          erreur.value = 'Identifiant invalide : minuscules, chiffres, points et tirets uniquement.';
          return;
        }
        const existe = await db.manuel.get(form.id);
        if (existe) {
          erreur.value = `Un article avec l'identifiant « ${form.id} » existe déjà.`;
          return;
        }
      }
      if (form.parent_id && form.parent_id === form.id) {
        erreur.value = 'Un article ne peut pas être son propre parent.';
        return;
      }

      enregistrement.value = true;
      try {
        const payload = {
          titre: form.titre.trim(),
          categorie: form.categorie,
          parent_id: form.parent_id || null,
          ordre: Number(form.ordre) || 10,
          contenu_markdown: form.contenu_markdown || '',
          actif: form.actif !== false,
        };

        if (estEdition.value) {
          await apiService.modifier('manuel', form.id, payload, { audit: true });
        } else {
          await apiService.ajouter('manuel', { id: form.id, ...payload }, { audit: true });
        }

        emit('enregistre');
      } catch (e) {
        console.error('[AideEditeur] Erreur enregistrement:', e);
        erreur.value = 'Erreur lors de l\'enregistrement. Voir la console.';
      } finally {
        enregistrement.value = false;
      }
    }

    watch(() => props.article, resetForm, { immediate: true });
    chargerArticles();

    return {
      categories,
      form,
      estEdition,
      articlesParents,
      apercuHtml,
      enregistrement,
      erreur,
      enregistrer,
    };
  },
};
</script>

<style scoped>
.aide-editeur {
  padding: 0.25rem 0;
}
.apercu-markdown {
  border: 1px solid #dee2e6;
  border-radius: 6px;
  padding: 0.75rem 1rem;
  background: #f8f9fa;
  max-height: 260px;
  overflow-y: auto;
  font-size: 0.9rem;
}
.apercu-markdown :deep(h1),
.apercu-markdown :deep(h2),
.apercu-markdown :deep(h3) {
  margin-top: 0.75rem;
  margin-bottom: 0.4rem;
  font-size: 1rem;
}
.apercu-markdown :deep(h1) { font-size: 1.15rem; }
.apercu-markdown :deep(p) { margin-bottom: 0.5rem; line-height: 1.5; }
.apercu-markdown :deep(ul),
.apercu-markdown :deep(ol) { padding-left: 1.25rem; margin-bottom: 0.5rem; }
.apercu-markdown :deep(code) {
  background: #e9ecef;
  padding: 0.1rem 0.3rem;
  border-radius: 3px;
  font-size: 0.85em;
}
.apercu-markdown :deep(pre) {
  background: #e9ecef;
  padding: 0.5rem;
  border-radius: 4px;
  font-size: 0.8rem;
  overflow-x: auto;
}
.apercu-markdown :deep(blockquote) {
  border-left: 3px solid #ED1C24;
  padding-left: 0.75rem;
  color: #6c757d;
  font-style: italic;
  margin: 0.5rem 0;
}
</style>