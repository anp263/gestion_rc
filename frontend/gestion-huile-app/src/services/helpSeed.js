// src/services/helpSeed.js
import { db } from '../db';

const ARTICLES = [
  // ══ Racine ══
  {
    id: 'accueil', parent_id: null, categorie: 'accueil', ordre: 0,
    titre: "Manuel de l'utilisateur",
    contenu_markdown: [
      "# Bienvenue dans le manuel RougeCongo",
      "",
      "Ce manuel décrit chaque écran de l'application. Cliquez sur l'icône **?** à côté d'un titre pour ouvrir l'article correspondant.",
      "",
      "## Sommaire",
      "- **Production** : récolte, production, taux",
      "- **Stock** : stocks, transferts, inventaires",
      "- **Ventes** : clients, factures, bons de livraison",
      "- **Finance** : caisses, banque, budgets, analyse des coûts",
      "- **Travailleurs** : fiches, salaires, paie, avances",
      "- **Réglages** : administration, paramètres métier",
      "",
      "> *V1 — structure initiale. Les contenus détaillés sont à rédiger.*"
    ].join("\n"),
    actif: true,
  },

  // ══ Catégories (parents vides) ══
  { id: 'cat-production', parent_id: null, categorie: 'production', ordre: 10, titre: 'Production', contenu_markdown: '# Production\n\n> *Sommaire à compléter.*', actif: true },
  { id: 'cat-stock', parent_id: null, categorie: 'stock', ordre: 20, titre: 'Stock', contenu_markdown: '# Stock\n\n> *Sommaire à compléter.*', actif: true },
  { id: 'cat-ventes', parent_id: null, categorie: 'ventes', ordre: 30, titre: 'Ventes', contenu_markdown: '# Ventes\n\n> *Sommaire à compléter.*', actif: true },
  { id: 'cat-finance', parent_id: null, categorie: 'finance', ordre: 40, titre: 'Finance', contenu_markdown: '# Finance\n\n> *Sommaire à compléter.*', actif: true },
  { id: 'cat-travailleurs', parent_id: null, categorie: 'travailleurs', ordre: 50, titre: 'Travailleurs', contenu_markdown: '# Travailleurs\n\n> *Sommaire à compléter.*', actif: true },
  { id: 'cat-reglages', parent_id: null, categorie: 'reglages', ordre: 60, titre: 'Réglages', contenu_markdown: '# Réglages\n\n> *Sommaire à compléter.*', actif: true },

  // ══ Production ══
  { id: 'recolte', parent_id: 'cat-production', categorie: 'production', ordre: 10, titre: 'Récolte — vue d\'ensemble', contenu_markdown: '> *À rédiger.*', actif: true },
  { id: 'recolte.saisie', parent_id: 'recolte', categorie: 'production', ordre: 11, titre: 'Saisie de la récolte', contenu_markdown: '> *À rédiger.*', actif: true },
  { id: 'recolte.historique', parent_id: 'recolte', categorie: 'production', ordre: 12, titre: 'Historique des récoltes', contenu_markdown: '> *À rédiger.*', actif: true },
  { id: 'recolte.parcelles', parent_id: 'recolte', categorie: 'production', ordre: 13, titre: 'Suivi des parcelles', contenu_markdown: '> *À rédiger.*', actif: true },
  { id: 'recolte.recap-mensuel', parent_id: 'recolte', categorie: 'production', ordre: 14, titre: 'Récap mensuel des récoltes', contenu_markdown: '> *À rédiger.*', actif: true },

  { id: 'production', parent_id: 'cat-production', categorie: 'production', ordre: 20, titre: 'Production — vue d\'ensemble', contenu_markdown: '> *À rédiger.*', actif: true },
  { id: 'production.saisie', parent_id: 'production', categorie: 'production', ordre: 21, titre: 'Saisie de la production', contenu_markdown: '> *À rédiger.*', actif: true },
  { id: 'production.historique', parent_id: 'production', categorie: 'production', ordre: 22, titre: 'Historique de la production', contenu_markdown: '> *À rédiger.*', actif: true },
  { id: 'production.taux-global', parent_id: 'production', categorie: 'production', ordre: 23, titre: 'Taux global par récolte', contenu_markdown: '> *À rédiger.*', actif: true },
  { id: 'production.recap-mensuel', parent_id: 'production', categorie: 'production', ordre: 24, titre: 'Récap mensuel de production', contenu_markdown: '> *À rédiger.*', actif: true },

  // ══ Stock ══
  { id: 'stocks', parent_id: 'cat-stock', categorie: 'stock', ordre: 10, titre: 'Stocks — vue d\'ensemble', contenu_markdown: '> *À rédiger.*', actif: true },
  { id: 'stocks.transferts', parent_id: 'stocks', categorie: 'stock', ordre: 11, titre: 'Transferts', contenu_markdown: '> *À rédiger.*', actif: true },
  { id: 'stocks.inventaires', parent_id: 'stocks', categorie: 'stock', ordre: 12, titre: 'Inventaires', contenu_markdown: '> *À rédiger.*', actif: true },
  { id: 'stocks.reconditionnements', parent_id: 'stocks', categorie: 'stock', ordre: 13, titre: 'Reconditionnements', contenu_markdown: '> *À rédiger.*', actif: true },

  // ══ Ventes ══
  { id: 'clients', parent_id: 'cat-ventes', categorie: 'ventes', ordre: 10, titre: 'Clients', contenu_markdown: '> *À rédiger.*', actif: true },
  { id: 'factures', parent_id: 'cat-ventes', categorie: 'ventes', ordre: 20, titre: 'Factures', contenu_markdown: '> *À rédiger.*', actif: true },
  { id: 'factures.bl', parent_id: 'factures', categorie: 'ventes', ordre: 21, titre: 'Bons de livraison', contenu_markdown: '> *À rédiger.*', actif: true },
  { id: 'ventes', parent_id: 'cat-ventes', categorie: 'ventes', ordre: 30, titre: 'Ventes — vue d\'ensemble', contenu_markdown: '> *À rédiger.*', actif: true },

  // ══ Finance ══
  { id: 'caisses', parent_id: 'cat-finance', categorie: 'finance', ordre: 10, titre: 'Caisses', contenu_markdown: '> *À rédiger.*', actif: true },
  { id: 'banque', parent_id: 'cat-finance', categorie: 'finance', ordre: 20, titre: 'Banque', contenu_markdown: '> *À rédiger.*', actif: true },
  { id: 'budgets', parent_id: 'cat-finance', categorie: 'finance', ordre: 30, titre: 'Budgets', contenu_markdown: '> *À rédiger.*', actif: true },
  { id: 'analyse_couts', parent_id: 'cat-finance', categorie: 'finance', ordre: 40, titre: 'Analyse des coûts', contenu_markdown: '> *À rédiger.*', actif: true },

  // ══ Travailleurs ══
  { id: 'travailleurs', parent_id: 'cat-travailleurs', categorie: 'travailleurs', ordre: 10, titre: 'Travailleurs — vue d\'ensemble', contenu_markdown: '> *À rédiger.*', actif: true },
  { id: 'travailleurs.salaires', parent_id: 'travailleurs', categorie: 'travailleurs', ordre: 11, titre: 'Salaires', contenu_markdown: '> *À rédiger.*', actif: true },
  { id: 'travailleurs.paie', parent_id: 'travailleurs', categorie: 'travailleurs', ordre: 12, titre: 'Paie mensuelle', contenu_markdown: '> *À rédiger.*', actif: true },
  { id: 'travailleurs.avances', parent_id: 'travailleurs', categorie: 'travailleurs', ordre: 13, titre: 'Avances', contenu_markdown: '> *À rédiger.*', actif: true },
  { id: 'travailleurs.primes', parent_id: 'travailleurs', categorie: 'travailleurs', ordre: 14, titre: 'Primes', contenu_markdown: '> *À rédiger.*', actif: true },
  { id: 'travailleurs.presences', parent_id: 'travailleurs', categorie: 'travailleurs', ordre: 15, titre: 'Présences et suspensions', contenu_markdown: '> *À rédiger.*', actif: true },

  // ══ Réglages ══
  { id: 'reglages', parent_id: 'cat-reglages', categorie: 'reglages', ordre: 10, titre: 'Réglages — vue d\'ensemble', contenu_markdown: '> *À rédiger.*', actif: true },
  { id: 'reglages.admin', parent_id: 'reglages', categorie: 'reglages', ordre: 11, titre: 'Administration', contenu_markdown: '> *À rédiger.*', actif: true },
  { id: 'reglages.production', parent_id: 'reglages', categorie: 'reglages', ordre: 12, titre: 'Réglages production', contenu_markdown: '> *À rédiger.*', actif: true },
  { id: 'reglages.stock', parent_id: 'reglages', categorie: 'reglages', ordre: 13, titre: 'Réglages stock', contenu_markdown: '> *À rédiger.*', actif: true },
  { id: 'reglages.ventes', parent_id: 'reglages', categorie: 'reglages', ordre: 14, titre: 'Réglages ventes', contenu_markdown: '> *À rédiger.*', actif: true },
  { id: 'reglages.finance', parent_id: 'reglages', categorie: 'reglages', ordre: 15, titre: 'Réglages finance', contenu_markdown: '> *À rédiger.*', actif: true },
  { id: 'reglages.travailleurs', parent_id: 'reglages', categorie: 'reglages', ordre: 16, titre: 'Réglages travailleurs', contenu_markdown: '> *À rédiger.*', actif: true },

  // ══ Divers ══
  { id: 'dashboard', parent_id: null, categorie: 'general', ordre: 70, titre: 'Tableau de bord', contenu_markdown: '> *À rédiger.*', actif: true },
  { id: 'profil', parent_id: null, categorie: 'general', ordre: 71, titre: 'Profil utilisateur', contenu_markdown: '> *À rédiger.*', actif: true },
  { id: 'messages', parent_id: null, categorie: 'general', ordre: 72, titre: 'Messagerie interne', contenu_markdown: '> *À rédiger.*', actif: true },
];

async function forcerPermissionManuel() {
  // 1) Utilisateurs avec rôle 'superviseur' ou login 'admin'
  const users = await db.utilisateurs.toArray();
  let nb = 0;
  for (const u of users) {
    const estAdmin = u.role === 'superviseur' || (u.login || '').toLowerCase() === 'admin';
    if (!estAdmin) continue;

    const perms = { ...(u.permissions || {}) };
    if (perms.manuel === 'ecriture') continue;  // déjà bon
    perms.manuel = 'ecriture';
    await db.utilisateurs.update(u.id, { permissions: perms });
    nb++;
  }

  // 2) Rôles par défaut (si présents dans reglages.cle='roles')
  try {
    const rolesReg = await db.reglages.where('cle').equals('roles').first();
    if (rolesReg && Array.isArray(rolesReg.valeur)) {
      let modifie = false;
      for (const role of rolesReg.valeur) {
        if (role.nom === 'superviseur' || role.nom === 'admin') {
          if (!role.permissions) role.permissions = {};
          if (role.permissions.manuel !== 'ecriture') {
            role.permissions.manuel = 'ecriture';
            modifie = true;
          }
        }
      }
      if (modifie) await db.reglages.update(rolesReg.id, { valeur: rolesReg.valeur });
    }
  } catch (e) {
    console.warn('[helpSeed] Erreur mise à jour rôles:', e);
  }

  if (nb > 0) console.log(`[helpSeed] ✅ manuel:'ecriture' forcé sur ${nb} utilisateur(s) admin/superviseur`);
}

export async function seedManual() {
  try {
    // Flag idempotence
    const flag = await db.reglages.where('cle').equals('migration_manual_seed_done').first();
    if (flag && flag.valeur === true) {
      // Même si déjà seedé, on s'assure que les admins ont la permission (mise à jour rétroactive)
      await forcerPermissionManuel();
      return;
    }

    console.log('[helpSeed] 🌱 Création de la structure du manuel...');

    // Insérer uniquement les articles manquants (ne pas écraser le contenu édité)
    let crees = 0;
    for (const art of ARTICLES) {
      const existe = await db.manuel.get(art.id);
      if (!existe) {
        await db.manuel.add(art);
        crees++;
      }
    }

    await forcerPermissionManuel();

    await db.reglages.add({
      id: crypto.randomUUID(),
      cle: 'migration_manual_seed_done',
      valeur: true,
    });

    console.log(`[helpSeed] ✅ ${crees} article(s) créé(s) sur ${ARTICLES.length}.`);
  } catch (e) {
    console.error('[helpSeed] ❌ Erreur seed:', e);
  }
}