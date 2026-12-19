<template>
  <span
    class="help-link"
    :title="titre"
    role="button"
    tabindex="0"
    @click.stop.prevent="ouvrir"
    @keydown.enter.prevent="ouvrir"
    @keydown.space.prevent="ouvrir"
  >
    <i class="bi bi-question-circle"></i>
  </span>
</template>

<script>
import { ouvrirAide } from '../services/helpService';

export default {
  name: 'HelpLink',
  props: {
    topic: { type: String, required: true },
    titre: { type: String, default: "Voir l'aide" },
  },
  methods: {
    ouvrir() {
      ouvrirAide(this.topic);
    },
  },
};
</script>

<style scoped>
.help-link {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  margin-left: 0.35rem;
  /* currentColor : prend la couleur du texte environnant.
     → rouge dans un h2 rouge, blanc dans un card-header rouge, noir sur fond blanc */
  color: currentColor;
  cursor: pointer;
  font-size: 0.95rem;
  vertical-align: middle;
  transition: transform 0.15s, opacity 0.15s;
  user-select: none;
  opacity: 0.7;
}
.help-link:hover {
  opacity: 1;
  transform: scale(1.15);
}
.help-link:focus {
  outline: 2px solid currentColor;
  outline-offset: 2px;
  border-radius: 50%;
  opacity: 1;
}
</style>