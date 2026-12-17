// src/services/helpService.js
import { reactive } from 'vue';

/**
 * État réactif global pour le drawer d'aide.
 * - ouvert : le drawer est visible
 * - topic : l'article demandé (id de l'article manuel)
 * - mode : 'lecture' | 'edition' (l'éditeur est ouvert dans le drawer)
 * - articleEnEdition : l'objet article en cours d'édition (si mode = 'edition')
 */
export const helpState = reactive({
  ouvert: false,
  topic: null,
  mode: 'lecture',
  articleEnEdition: null,
});

/**
 * Ouvre le drawer sur un article donné.
 * Si l'article n'existe pas, ouvre l'index du manuel.
 */
export function ouvrirAide(topic = null) {
  helpState.topic = topic;
  helpState.mode = 'lecture';
  helpState.articleEnEdition = null;
  helpState.ouvert = true;
}

/**
 * Ferme le drawer.
 */
export function fermerAide() {
  helpState.ouvert = false;
  helpState.topic = null;
  helpState.mode = 'lecture';
  helpState.articleEnEdition = null;
}

/**
 * Bascule le drawer en mode édition sur un article (ou création si article null).
 */
export function editerAide(article = null) {
  helpState.articleEnEdition = article;
  helpState.mode = 'edition';
  helpState.ouvert = true;
}