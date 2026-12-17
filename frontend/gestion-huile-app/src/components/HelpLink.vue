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
  color: #ED1C24;
  cursor: pointer;
  font-size: 0.95rem;
  vertical-align: middle;
  transition: transform 0.15s, color 0.15s;
  user-select: none;
}
.help-link:hover {
  color: #b8171e;
  transform: scale(1.15);
}
.help-link:focus {
  outline: 2px solid rgba(237, 28, 36, 0.3);
  outline-offset: 2px;
  border-radius: 50%;
}
</style>