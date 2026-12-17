// src/utils/dates.js

/**
 * Années disponibles pour la saisie (courante - 2 → courante + 1).
 * Retourne un tableau trié croissant.
 */
export function getAnneesDisponibles() {
  const y = new Date().getFullYear();
  return [y - 2, y - 1, y, y + 1];
}

/**
 * Années disponibles pour les sélecteurs historiques (plus large).
 */
export function getAnneesHistorique() {
  const y = new Date().getFullYear();
  return [y - 5, y - 4, y - 3, y - 2, y - 1, y, y + 1];
}

/**
 * Retourne la liste des mois { valeur: 'YYYY-MM', libelle: 'Janvier 2025' } pour une année.
 * N'inclut pas les mois futurs si `exclureFuturs` est vrai.
 */
export function getMoisPourAnnee(annee, exclureFuturs = false) {
  const moisNoms = ['Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin',
    'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'];
  const now = new Date();
  const anneeCourante = now.getFullYear();
  const moisCourant = now.getMonth() + 1;
  const result = [];
  for (let m = 1; m <= 12; m++) {
    if (exclureFuturs) {
      if (annee > anneeCourante) continue;
      if (annee === anneeCourante && m > moisCourant) continue;
    }
    result.push({
      valeur: `${annee}-${String(m).padStart(2, '0')}`,
      libelle: `${moisNoms[m - 1]} ${annee}`,
      annee,
      mois: m
    });
  }
  return result;
}

/**
 * Liste glissante des mois autour d'aujourd'hui (utile pour les décomptes).
 * Par défaut : -6 à +0 (pas de futur).
 */
export function getMoisGlissants(moisAvant = 6, moisApres = 0) {
  const options = [];
  const now = new Date();
  for (let i = -moisAvant; i <= moisApres; i++) {
    const d = new Date(now.getFullYear(), now.getMonth() + i, 1);
    const valeur = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    const libelle = d.toLocaleDateString('fr-FR', { month: 'long', year: '2-digit' });
    options.push({ valeur, libelle });
  }
  return options;
}

/**
 * Retourne la date du jour au format YYYY-MM-DD.
 */
export function aujourdhuiISO() {
  return new Date().toISOString().slice(0, 10);
}

/**
 * Vrai si la date (YYYY-MM-DD) est strictement dans le futur.
 */
export function estDateFuture(dateStr) {
  if (!dateStr) return false;
  return dateStr > aujourdhuiISO();
}

/**
 * Vrai si le mois (annee, mois 1-12) est strictement dans le futur.
 */
export function estMoisFutur(annee, mois) {
  const now = new Date();
  const anneeCourante = now.getFullYear();
  const moisCourant = now.getMonth() + 1;
  if (annee > anneeCourante) return true;
  if (annee === anneeCourante && mois > moisCourant) return true;
  return false;
}

/**
 * Retourne le mois précédent (utile pour les validations par défaut).
 */
export function moisPrecedent() {
  const now = new Date();
  const d = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  return {
    annee: d.getFullYear(),
    mois: d.getMonth() + 1,
    valeur: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
  };
}