// src/data/rhReelles.js
// Charge travailleurs, avances, primes, présence, paiements salaires.

async function fetchCSV(name) {
    const res = await fetch('/data/' + name, { cache: 'no-store' });
    if (!res.ok) throw new Error(`Erreur chargement ${name}: ${res.status}`);
    return res.text();
}

function norm(s) {
    return String(s || '').trim().replace(/\s+/g, ' ')
        .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
        .replace(/[\u2018\u2019\u201A\u201B]/g, "'")
        .toLowerCase();
}
function slug(s) {
    return String(s || '').trim().toLowerCase()
        .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}
function num(v) {
    if (v === '' || v == null) return 0;
    const n = parseFloat(String(v).trim().replace(/\s/g, '').replace(',', '.'));
    return isNaN(n) ? 0 : n;
}
function serialToIso(serial) {
    const s = num(serial);
    if (!s || s < 1) return null;
    const ref = Date.UTC(2025, 0, 1);
    return new Date(ref + (s - 45658) * 86400000).toISOString().slice(0, 10);
}
function parseCSV(text) {
    const rows = []; let cur = [], field = '', inQuotes = false;
    for (let i = 0; i < text.length; i++) {
        const c = text[i];
        if (inQuotes) {
            if (c === '"') { if (text[i + 1] === '"') { field += '"'; i++; } else inQuotes = false; }
            else field += c;
        } else {
            if (c === '"') inQuotes = true;
            else if (c === ',') { cur.push(field); field = ''; }
            else if (c === '\n') { cur.push(field); rows.push(cur); cur = []; field = ''; }
            else if (c === '\r') { /* skip */ }
            else field += c;
        }
    }
    if (field !== '' || cur.length) { cur.push(field); rows.push(cur); }
    return rows;
}

function trIdFromUsuel(usuel) { return `tr-${slug(usuel)}`; }

// ═══════════════════════════════════════════════════════════════════
// TRAVAILLEURS
// ═══════════════════════════════════════════════════════════════════
const POSTE_MAP = {};
const _rawPostes = {
    "Chef d'équipe huilerie": 'poste-chef-eq-huil',
    "Chef d'équipe adjoint huilerie": 'poste-chef-eq-adj-huil',
    "Cuisinière": 'poste-cuisiniere',
    "Gardien": 'poste-gardien',
    "Ouvrier huilerie": 'poste-ouvrier-huil',
    "Conducteur triporteur": 'poste-chauffeur',
    "Collecteur": 'poste-ouvrier-recolte',
    "Conducteur et adjoint": 'poste-ouvrier-recolte',
    "Caissière": 'poste-caissiere',
    "Superviseur": 'poste-superviseur',
    "Commerciale": 'poste-commerciale',
    "Assistant logistique": 'poste-assist-logistique',
    "Responsable vente huile Kinshasa": 'poste-resp-vente',
    "responsable comptable": 'poste-comptable',
    "Mécanicien": 'poste-mecanicien',
};
for (const [k, v] of Object.entries(_rawPostes)) POSTE_MAP[norm(k)] = v;

const DEPARTEMENT_PAR_POSTE = {
    'poste-chef-eq-huil': 'Production',
    'poste-chef-eq-adj-huil': 'Production',
    'poste-cuisiniere': 'Production',
    'poste-gardien': 'Production',
    'poste-ouvrier-huil': 'Production',
    'poste-chauffeur': 'Achat',
    'poste-ouvrier-recolte': 'Achat',
    'poste-caissiere': 'Admin',
    'poste-superviseur': 'Production',
    'poste-commerciale': 'Vente',
    'poste-assist-logistique': 'Vente',
    'poste-comptable': 'Admin',
    'poste-mecanicien': 'Production',
    'poste-resp-vente': 'Vente',
};

function parseNomComplet(str) {
    const parts = String(str || '').trim().split(/\s+/);
    if (parts.length === 0) return { nom: '', postnom: '', prenom: '' };
    if (parts.length === 1) return { nom: parts[0], postnom: '', prenom: '' };
    if (parts.length === 2) return { nom: parts[0], postnom: '', prenom: parts[1] };
    return { nom: parts[0], postnom: parts[1], prenom: parts.slice(2).join(' ') };
}
function parseSalaire(s1, s2) {
    const v1 = num(s1), v2 = num(s2);
    return v2 > 0 ? v2 : (v1 > 0 ? v1 : 0);
}

function parseTravailleurs(raw, annee) {
    const rows = parseCSV(raw);
    if (rows.length < 2) return [];
    let headerRowIdx = 0;
    for (let i = 0; i < Math.min(rows.length, 5); i++) {
        const joined = (rows[i] || []).join(' ').toLowerCase();
        if (joined.includes('nom usuel') || joined.includes('poste')) {
            headerRowIdx = i;
            break;
        }
    }
    const header = rows[headerRowIdx] || [];
    const idx = {};
    header.forEach((h, i) => {
        const hn = norm(h);
        if (hn === 'nom usuel') idx.nomUsuel = i;
        else if (hn.includes('nom') && hn.includes('postnom')) idx.nomComplet = i;
        else if (hn === 'poste') idx.poste = i;
        else if (hn === 'salaire net s1') idx.salaireS1 = i;
        else if (hn === 'salaire net s2') idx.salaireS2 = i;
        else if (hn.includes('date de naissance')) idx.dateNaissance = i;
        else if (hn.includes('date de début')) idx.dateDebut = i;
        else if (hn.includes('nb de personne')) idx.nbPersonnes = i;
    });
    if (idx.nomUsuel === undefined) idx.nomUsuel = 1;
    if (idx.nomComplet === undefined) idx.nomComplet = 0;
    if (idx.poste === undefined) idx.poste = 5;
    if (idx.salaireS1 === undefined) idx.salaireS1 = 6;
    if (idx.salaireS2 === undefined) idx.salaireS2 = 7;
    if (idx.dateNaissance === undefined) idx.dateNaissance = 2;
    if (idx.dateDebut === undefined) idx.dateDebut = 4;
    if (idx.nbPersonnes === undefined) idx.nbPersonnes = 8;

    const travailleurs = [];
    for (let i = headerRowIdx + 1; i < rows.length; i++) {
        const r = rows[i];
        if (!r || r.length < 2) continue;
        const nomComplet = (r[idx.nomComplet] || '').trim();
        const nomUsuel = (r[idx.nomUsuel] || '').trim();
        if (!nomComplet && !nomUsuel) continue;
        if (norm(nomComplet).startsWith('nom') || norm(nomUsuel).startsWith('nom')) continue;
        const usuel = nomUsuel || nomComplet;
        const posteRaw = (r[idx.poste] || '').trim();
        const posteId = POSTE_MAP[norm(posteRaw)] || null;
        const departement = posteId ? DEPARTEMENT_PAR_POSTE[posteId] : null;
        const { nom, postnom, prenom } = parseNomComplet(nomComplet || usuel);
        const salaire = parseSalaire(r[idx.salaireS1], r[idx.salaireS2]);
        travailleurs.push({
            id: trIdFromUsuel(usuel),
            nom_usuel: usuel,
            nom, postnom, prenom,
            date_naissance: serialToIso(r[idx.dateNaissance]),
            date_debut: serialToIso(r[idx.dateDebut]),
            departement,
            poste_travail_id: posteId,
            salaire_actuel: salaire,
            devise_salaire: 'CDF',
            actif: true,
            nb_personnes_charge: num(r[idx.nbPersonnes]),
            salaire_net_total: salaire,
            salaire_brut_calcule: null,
            soumis_ipr: true,
            soumis_cnss: true,
            _annee: annee,
        });
    }
    return travailleurs;
}

export async function loadTravailleurs(db) {
    console.log('📥 loadTravailleurs — fetch 2025 + 2026');
    const [csv2025, csv2026] = await Promise.all([
        fetchCSV('travailleurs-2025.csv').catch(() => ''),
        fetchCSV('travailleurs-2026.csv').catch(() => ''),
    ]);
    const list2025 = parseTravailleurs(csv2025, 2025);
    const list2026 = parseTravailleurs(csv2026, 2026);
    console.log(`  → 2025: ${list2025.length}, 2026: ${list2026.length}`);

    const map = new Map();
    for (const t of list2025) {
        map.set(t.id, { ...t, actif: false });
    }
    for (const t of list2026) {
        const existing = map.get(t.id);
        if (existing) {
            map.set(t.id, { ...t, actif: true });
        } else {
            map.set(t.id, { ...t, actif: true });
        }
    }

    const travailleurs = Array.from(map.values()).map(t => {
        delete t._annee;
        return t;
    });

    const unmapped = travailleurs.filter(t => !t.poste_travail_id);
    if (unmapped.length > 0) {
        console.warn(`  ⚠️  ${unmapped.length} poste(s) non mappé(s) :`, unmapped.map(t => `${t.nom_usuel}`));
    }

    await db.travailleurs.bulkAdd(travailleurs);

    const salairesHist = [];
    for (const t of list2025) {
        salairesHist.push({
            id: `salhis-${t.id}-2025`,
            travailleur_id: t.id,
            date_effet: '2025-01-01',
            montant: t.salaire_net_total,
        });
    }
    for (const t of list2026) {
        salairesHist.push({
            id: `salhis-${t.id}-2026`,
            travailleur_id: t.id,
            date_effet: '2026-01-01',
            montant: t.salaire_net_total,
        });
    }
    if (salairesHist.length > 0) await db.salaires_historique.bulkAdd(salairesHist);
    console.log(`  → ${salairesHist.length} entrées salaires_historique`);

    const userLinks = [
        { userId: 'user-riguene', variants: ['Riguène', 'Riguene'] },
        { userId: 'user-gloriane', variants: ['Glorianne', 'Gloriane'] },
        { userId: 'user-glodie', variants: ['Glodie'] },
        { userId: 'user-arlette', variants: ['Arlette'] },
    ];
    let linksDone = 0;
    for (const link of userLinks) {
        let tId = null;
        for (const v of link.variants) {
            const found = travailleurs.find(t => norm(t.nom_usuel) === norm(v));
            if (found) { tId = found.id; break; }
        }
        if (tId) {
            const user = await db.utilisateurs.get(link.userId);
            if (user) {
                await db.utilisateurs.update(link.userId, { travailleur_id: tId });
                linksDone++;
            }
        }
    }
    console.log(`  → ${linksDone} utilisateur(s) lié(s)`);
    console.log('✅ loadTravailleurs terminé');
}

// ═══════════════════════════════════════════════════════════════════
// AVANCES MENSUELLES — 3 headers (rows[2]=serials), data à rows[3]
// ═══════════════════════════════════════════════════════════════════
function parseAvanceMensuel(raw, anneeCible) {
    const rows = parseCSV(raw);
    if (rows.length < 4) return [];
    const serialHeader = rows[2].slice(2);
    const weekMeta = [];
    for (let j = 0; j < serialHeader.length; j++) {
        const iso = serialToIso(serialHeader[j]);
        if (!iso) continue;
        weekMeta.push({ colIdx: j, iso, year: +iso.slice(0, 4), month: +iso.slice(5, 7) });
    }
    const results = [];
    for (let i = 3; i < rows.length; i++) {
        const r = rows[i];
        if (!r || r.length < 2) continue;
        const nomUsuel = (r[0] || '').trim();
        if (!nomUsuel || norm(nomUsuel) === 'nom usuel') continue;
        const totals = {};
        const details = {};
        for (const meta of weekMeta) {
            if (meta.year !== anneeCible) continue;
            const v = num(r[2 + meta.colIdx]);
            if (v <= 0) continue;
            const key = `${meta.year}-${String(meta.month).padStart(2, '0')}`;
            totals[key] = (totals[key] || 0) + v;
            if (!details[key]) details[key] = [];
            details[key].push({ date: meta.iso, montant: v });
        }
        for (const [monthKey, montant] of Object.entries(totals)) {
            results.push({
                id: `av-mens-${slug(nomUsuel)}-${monthKey}`,
                travailleur_id: trIdFromUsuel(nomUsuel),
                type: 'mois',
                mois_concerne: monthKey,
                montant,
                date_avance: `${monthKey}-01`,
                statut: 'en_cours',
                nb_mois_remboursement: 1,
                details: details[monthKey],
            });
        }
    }
    return results;
}

// ═══════════════════════════════════════════════════════════════════
// AVANCES ANNUELLES — 2 headers (rows[1]=serials), data à rows[2]
// col 2-13 = emprunts ; col 14-25 = rembs ; FIFO
// ═══════════════════════════════════════════════════════════════════
function parseAvanceAnnuel(raw, anneeCible) {
    const rows = parseCSV(raw);
    if (rows.length < 3) return { avances: [], rembs: [] };
    const serialHeader = rows[1].slice(2);
    const monthMeta = [];
    for (let j = 0; j < 12; j++) {
        const iso = serialToIso(serialHeader[j]);
        if (!iso) continue;
        monthMeta.push({ j, year: +iso.slice(0, 4), month: +iso.slice(5, 7) });
    }
    const avances = [], rembs = [];
    for (let i = 2; i < rows.length; i++) {
        const r = rows[i];
        if (!r || r.length < 26) continue;
        const nomUsuel = (r[0] || '').trim();
        if (!nomUsuel || norm(nomUsuel) === 'nom usuel') continue;
        const emprunts = monthMeta.map(m => num(r[2 + m.j]));
        const rembsM = monthMeta.map(m => num(r[14 + m.j]));

        const outstanding = [];
        const workerAvances = [];
        for (let m = 0; m < 12; m++) {
            const { year, month } = monthMeta[m];
            if (year !== anneeCible) continue;
            if (emprunts[m] > 0) {
                outstanding.push({
                    id: `av-ann-${slug(nomUsuel)}-${year}-${String(month).padStart(2, '0')}`,
                    emprunt: emprunts[m], remaining: emprunts[m],
                    year, month, rembs: [],
                });
            }
            let toAlloc = rembsM[m];
            while (toAlloc > 0 && outstanding.length > 0) {
                const curr = outstanding[0];
                if (curr.remaining <= toAlloc) {
                    curr.rembs.push({ year, month, amount: curr.remaining });
                    toAlloc -= curr.remaining;
                    curr.remaining = 0;
                    outstanding.shift();
                    workerAvances.push(curr);
                } else {
                    curr.rembs.push({ year, month, amount: toAlloc });
                    curr.remaining -= toAlloc;
                    toAlloc = 0;
                }
            }
        }
        for (const av of outstanding) workerAvances.push(av);
        for (const av of workerAvances) {
            avances.push({
                id: av.id,
                travailleur_id: trIdFromUsuel(nomUsuel),
                type: 'annee',
                mois_concerne: null,
                montant: av.emprunt,
                date_avance: `${av.year}-${String(av.month).padStart(2, '0')}-01`,
                statut: 'en_cours',
                nb_mois_remboursement: av.rembs.length,
            });
            for (const rb of av.rembs) {
                rembs.push({
                    id: `remb-${av.id}-${rb.year}-${String(rb.month).padStart(2, '0')}`,
                    avance_id: av.id,
                    mois_remboursement: `${rb.year}-${String(rb.month).padStart(2, '0')}`,
                    montant_rembourse: rb.amount,
                });
            }
        }
    }
    return { avances, rembs };
}

export async function loadAvances(db) {
    console.log('📥 loadAvances');
    const years = [2025, 2026];
    let allAvancesMens = [];
    let allAvancesAnn = [];
    let allRembsAnn = [];
    for (const year of years) {
        const [csvMens, csvAnn] = await Promise.all([
            fetchCSV(`avance-mensuel-${year}.csv`).catch(() => ''),
            fetchCSV(`avance-annuel-${year}.csv`).catch(() => ''),
        ]);
        if (csvMens) {
            const avancesMens = parseAvanceMensuel(csvMens, year);
            allAvancesMens = allAvancesMens.concat(avancesMens);
        }
        if (csvAnn) {
            const { avances: avancesAnn, rembs: rembsAnn } = parseAvanceAnnuel(csvAnn, year);
            allAvancesAnn = allAvancesAnn.concat(avancesAnn);
            allRembsAnn = allRembsAnn.concat(rembsAnn);
        }
    }
    console.log(`  → avances mensuelles : ${allAvancesMens.length}`);
    console.log(`  → avances annuelles  : ${allAvancesAnn.length}, rembs : ${allRembsAnn.length}`);
    const totE = allAvancesAnn.reduce((s, a) => s + a.montant, 0);
    const totR = allRembsAnn.reduce((s, r) => s + r.montant_rembourse, 0);
    console.log(`  → annuel emprunts ${totE.toLocaleString('fr-FR')} / rembs ${totR.toLocaleString('fr-FR')} ${Math.abs(totE - totR) < 1 ? '✓' : '⚠️ ÉCART'}`);
    await db.avances.bulkAdd([...allAvancesMens, ...allAvancesAnn]);
    await db.remboursements_avances.bulkAdd(allRembsAnn);
    console.log('✅ loadAvances terminé');
}

// ═══════════════════════════════════════════════════════════════════
// PRIMES — 2 headers (rows[1]=serials), data à rows[2]
// ═══════════════════════════════════════════════════════════════════
function parsePrimes(raw) {
    const rows = parseCSV(raw);
    if (rows.length < 3) return [];
    const serialHeader = rows[1].slice(2);
    const monthMeta = [];
    for (let j = 0; j < serialHeader.length; j++) {
        const iso = serialToIso(serialHeader[j]);
        if (!iso) continue;
        monthMeta.push({ j, year: +iso.slice(0, 4), month: +iso.slice(5, 7) });
    }
    const results = [];
    for (let i = 2; i < rows.length; i++) {
        const r = rows[i];
        if (!r || r.length < 2) continue;
        const nomUsuel = (r[0] || '').trim();
        if (!nomUsuel || norm(nomUsuel) === 'nom usuel') continue;
        for (const meta of monthMeta) {
            const montant = num(r[2 + meta.j]);
            if (montant <= 0) continue;
            const isLastMonth = meta.month === 12;
            results.push({
                id: `prime-${slug(nomUsuel)}-${meta.year}-${String(meta.month).padStart(2, '0')}`,
                travailleur_id: trIdFromUsuel(nomUsuel),
                annee: meta.year,
                mois: meta.month,
                montant,
                libelle: isLastMonth ? 'Prime 13ème mois' : 'Prime mensuelle',
                payee: true,
            });
        }
    }
    return results;
}

export async function loadPrimes(db) {
    console.log('📥 loadPrimes');
    const years = [2025, 2026];
    let allPrimes = [];
    for (const year of years) {
        try {
            const csv = await fetchCSV(`prime-${year}.csv`);
            const primes = parsePrimes(csv);
            allPrimes = allPrimes.concat(primes);
        } catch (e) { /* absent */ }
    }
    const travailleurs = await db.travailleurs.toArray();
    const trById = new Map(travailleurs.map(t => [t.id, t]));
    for (const p of allPrimes) {
        if (p.libelle === 'Prime 13ème mois') {
            const t = trById.get(p.travailleur_id);
            const salaire = t?.salaire_net_total || 0;
            if (salaire > 0 && Math.abs(p.montant - salaire) < 100) p.montant = salaire;
        }
    }
    await db.primes.bulkAdd(allPrimes);
    console.log(`  → ${allPrimes.length} primes (dont ${allPrimes.filter(p => p.libelle === 'Prime 13ème mois').length} 13ème mois)`);
    console.log('✅ loadPrimes terminé');
}

// ═══════════════════════════════════════════════════════════════════
// PRÉSENCE — 3 headers, 4 colonnes / mois (maladie, congé, suspension, control)
// ═══════════════════════════════════════════════════════════════════
function parsePresence(raw, anneeCible) {
    const rows = parseCSV(raw);
    if (rows.length < 3) return [];
    const headerRow = rows[0];
    const monthMeta = [];
    for (let j = 2; j < headerRow.length; j += 3) {
        const iso = serialToIso(headerRow[j]);
        if (!iso) continue;
        monthMeta.push({ colIdx: j, year: +iso.slice(0, 4), month: +iso.slice(5, 7) });
    }
    const results = [];
    for (let i = 2; i < rows.length; i++) {
        const r = rows[i];
        if (!r || r.length < 3) continue;
        const nomUsuel = (r[0] || '').trim();
        if (!nomUsuel || norm(nomUsuel) === 'nom usuel') continue;
        for (const meta of monthMeta) {
            if (meta.year !== anneeCible) continue;
            const maladie = num(r[meta.colIdx] ?? '');
            const conge = num(r[meta.colIdx + 1] ?? '');
            const suspension = num(r[meta.colIdx + 2] ?? '');
            if (maladie > 0 || conge > 0 || suspension > 0) {
                results.push({
                    id: `pres-${slug(nomUsuel)}-${anneeCible}-${String(meta.month).padStart(2, '0')}`,
                    travailleur_id: trIdFromUsuel(nomUsuel),
                    annee: anneeCible,
                    mois: meta.month,
                    jours_maladie: maladie,
                    jours_vacances: conge,
                    jours_suspension: suspension,
                    motif: '',
                });
            }
        }
    }
    return results;
}

export async function loadPresence(db) {
    console.log('📥 loadPresence');
    const years = [2025, 2026];
    let allLignes = [];
    for (const year of years) {
        try {
            const csv = await fetchCSV(`presence-${year}.csv`);
            const lignes = parsePresence(csv, year);
            allLignes = allLignes.concat(lignes);
        } catch (e) { /* absent */ }
    }
    console.log(`  → ${allLignes.length} lignes de présence`);
    await db.presence_suspension.bulkAdd(allLignes);
    console.log('✅ loadPresence terminé');
}

// ═══════════════════════════════════════════════════════════════════
// PAIEMENTS SALAIRES — tous les mois passés de 2026 marqués payés
// ═══════════════════════════════════════════════════════════════════
export async function loadPaiementsSalairesPasses(db) {
    console.log('📥 loadPaiementsSalairesPasses');
    const travailleurs = await db.travailleurs.toArray();
    const now = new Date();
    const annee = 2026;
    const dernierMoisPaye = (now.getFullYear() === annee) ? now.getMonth() : 12;
    let count = 0;
    for (const t of travailleurs) {
        if (!t.actif) continue;
        for (let m = 1; m <= dernierMoisPaye; m++) {
            await db.paiements_salaires.add({
                id: `pai-salaire-${slug(t.id)}-${annee}-${String(m).padStart(2, '0')}`,
                travailleur_id: t.id,
                annee,
                mois: m,
                date_paiement: `${annee}-${String(m).padStart(2, '0')}-28`,
                mouvementCaisseId: null,
            });
            count++;
        }
    }
    console.log(`  → ${count} paiements_salaires créés (${dernierMoisPaye} mois × ${travailleurs.filter(t => t.actif).length})`);
    console.log('✅ loadPaiementsSalairesPasses terminé');
}

// ═══════════════════════════════════════════════════════════════════
// VALIDATIONS PRÉSENCES — mois passés validés
// ═══════════════════════════════════════════════════════════════════
export async function loadValidationsPresence(db) {
    console.log('📥 loadValidationsPresence');
    const departements = ['Achat', 'Production', 'Vente', 'Admin'];
    const now = new Date();
    const annee = 2026;
    // Mois passés = jusqu'au mois précédent le mois courant (non inclus)
    // Ex : si on est en déc 2026 (getMonth() = 11), valider jan→nov (11 mois)
    const dernierMoisValide = (now.getFullYear() === annee) ? now.getMonth() : 12;
    let count = 0;
    for (const dept of departements) {
        for (let m = 1; m <= dernierMoisValide; m++) {
            await db.validations_presences.add({
                id: `valid-pres-${dept}-${annee}-${String(m).padStart(2, '0')}`,
                departement: dept,
                annee,
                mois: m,
                dateValidation: `${annee}-${String(m).padStart(2, '0')}-28T23:59:59.000Z`,
                validePar: 'user-marie-helene',
            });
            count++;
        }
    }
    console.log(`  → ${count} validations créées (${dernierMoisValide} mois × ${departements.length} départements)`);
    console.log('✅ loadValidationsPresence terminé');
}