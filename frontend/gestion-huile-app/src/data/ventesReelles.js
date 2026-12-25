// src/data/ventesReelles.js
// Charge les CSV depuis public/data/ via fetch().
// ⚠️ Webpack/Vue CLI : pas de ?raw → on utilise fetch sur /data/*.csv

const BASE = '/data/';

async function fetchCSV(name) {
    const res = await fetch(BASE + name, { cache: 'no-store' });
    if (!res.ok) throw new Error(`Erreur chargement ${name}: ${res.status}`);
    return res.text();
}

// ═══════════════════════════════════════════════════════════════════
// FUSIONS CLIENTS (validées)
// ═══════════════════════════════════════════════════════════════════
export const FUSIONS_CLIENTS = [
    { canonique: 'Client anonyme', variantes: ['Client anonyme', 'Client inconnu', 'Client Inconnu', 'client inconnue'] },
    { canonique: 'Mamou Jackie', variantes: ['Mamou Jackie', 'Maman Jackie', 'Mamou jackie', 'Mamu Jackie'] },
    { canonique: 'Odile', variantes: ['Odile', 'ODILE'] },
    { canonique: 'Frensch', variantes: ['FRENSCH', 'Frensch', 'Frensche', 'FRENSCHE', 'Frensch e'] },
    { canonique: 'Grace Finca', variantes: ['Grace Finca', 'Grace Finca client', 'Grace finca 2', 'Grace finca GB'] },
    { canonique: 'Glodie Tshibanda', variantes: ['Glodie Tshibanda', 'Glodie tshibanda'] },
    { canonique: 'Maman TAMA', variantes: ['Maman TAMA', 'Maman Tama'] },
    { canonique: 'Maman Annie Kamba', variantes: ['Maman Annie kamba', 'Maman annie kamba', 'Annie kamba'] },
    { canonique: 'Hyperpsaro', variantes: ['Hyperpsaro', 'Hypersaro GB'] },
    { canonique: 'Brigitte Banyele', variantes: ['Brigitte Banyele', 'Brigitte  Banyele'] },
    { canonique: 'Brigitte Tshisabi', variantes: ['Brigitte Tshisabi', 'Brigitte TSHISABI', 'Brigittte lingwala'] },
    { canonique: 'KSC Supermarches', variantes: ['KSC Supermarches', 'KSC Supermarchés'] },
    { canonique: 'hotel royal', variantes: ['hotel royal', 'Hotel royal', 'HOTEL ROYAL'] },
    { canonique: 'Zaina', variantes: ['Zaina', 'zaina', 'ZAINA'] },
    { canonique: 'JauneCongo', variantes: ['JauneCongo', 'Jaune congo'] },
    { canonique: 'Marie-Hélène', variantes: ['Marie helene', 'MARIE HELENE', 'Marie-Hélène'] },
    { canonique: 'Odon DGM Kimpese', variantes: ['Odon  DGM Kimpese', 'ODON  DGM KIMPESE'] },
    { canonique: 'Laetitia Kalume', variantes: ['Laetitia Kalume', 'laetitia kalume'] },
    { canonique: 'Laetitia Kusuaka', variantes: ['Laetitia Kusuaka', 'LEATICIA 3', 'Leaticia 3', 'Laeticia 3'] },
    { canonique: 'Maison PK', variantes: ['Maison PK', 'Maison pk'] },
    { canonique: 'Roger B', variantes: ['Roger B', 'ROGER B'] },
    { canonique: 'Mme AWA', variantes: ['Mme AWA', 'MME AWA', 'Mme Awa'] },
    { canonique: 'Divine Zola', variantes: ['Divine Zola', 'DIVINE ZOLA'] },
    { canonique: 'Bilanga ya Betu', variantes: ['Bilanga ya Betu', 'BILANGA YA BETU'] },
    { canonique: 'stand RC', variantes: ['stand RC', 'Stand RC', 'STAND RC', 'Stand RCC', 'stand RCC'] },
    { canonique: 'Fifi', variantes: ['Fifi', 'fifi'] },
    { canonique: 'Maman MIMI', variantes: ['Maman MIMI', 'Maman Mimi'] },
    { canonique: 'Arlete Double', variantes: ['Arlete Double', 'Mère Double', 'Double'] },
    { canonique: 'Judith', variantes: ['Judith', 'Maman Judith'] },
    { canonique: 'Jackeline Mogobe', variantes: ['Jackeline Mogobe', ' Jackeline', 'Jackeline MOGOBE', 'jackeline MOGOBE'] },
    { canonique: 'Deborah Muamba', variantes: ['Deborah Muamba', 'Deborah mwamba', 'Deborah '] },
    { canonique: 'Mbanza ndamba', variantes: ['Mbanza ndamba', 'Maman Mbanza ndamba'] },
    { canonique: 'Eben', variantes: ['Eben', 'Maman Eben'] },
    { canonique: 'Chilo', variantes: ['Chilo', 'Maman chilo'] },
    { canonique: 'Nlandu', variantes: ['Nlandu', 'Maman Nlandu', 'Maman nlandu'] },
    { canonique: 'Beki', variantes: ['Beki', 'Maman Beki'] },
    { canonique: 'Lieke', variantes: ['Lieke', 'Maman Lieke'] },
    { canonique: 'Mina', variantes: ['Mina', 'Maman mina'] },
    { canonique: 'Simone', variantes: ['Simone', 'Maman simone'] },
    { canonique: 'Renate', variantes: ['Renate', 'Maman renate', 'maman renate'] },
    { canonique: 'Kinanga', variantes: ['Kinanga', 'Maman kinanga'] },
    { canonique: 'Chantal Musampa', variantes: ['Chantal MUSAMPA', 'Chantal Musampa'] },
    { canonique: 'Josephine Loko', variantes: ['Josephine loko', 'Josephine Loko'] },
    { canonique: 'Eliane', variantes: ['Eliane ', 'Eliane'] },
    { canonique: 'Sylvain', variantes: ['SYLVAIN ', 'SYLVAIN', 'Sylvain'] },
    { canonique: 'Baudrick', variantes: ['Baudrick     ', 'Baudrick'] },
    { canonique: 'Arlette', variantes: ['Arlette ', 'Arlette'] },
    { canonique: 'Adrien', variantes: ['Adrien ', 'Adrien'] },
    { canonique: 'Rodrigue', variantes: ['Rodrigue ', 'Rodrigue'] },
    { canonique: 'Agrippine', variantes: ['Agrippine ', 'Agrippine'] },
    { canonique: 'Laeticia 2', variantes: ['Leatitia2', 'Leaticia2', 'Laeticia 2'] },
    { canonique: 'Kinkela', variantes: ['kinkela ', 'kinkela', 'Kinkela'] },
    { canonique: 'Mayala', variantes: ['mayala', 'Mayala'] },
    { canonique: 'Wete', variantes: ['wete', 'Wete'] },
    { canonique: 'Kims', variantes: ['KIMS', 'Kims'] },
    { canonique: 'Kobi', variantes: ['KOBI', 'Kobi'] },
    { canonique: 'Boni', variantes: ['boni', 'Boni'] },
    { canonique: 'Das', variantes: ['das', 'Das'] },
    { canonique: 'Toko', variantes: ['toko', 'Toko'] },
    { canonique: 'Paul', variantes: ['PAUL', 'Paul'] },
    { canonique: 'Nsimba', variantes: ['NSIMBA', 'nsimba', 'Nsimba'] },
    { canonique: 'Clément', variantes: ['Clement', 'Clément'] },
    { canonique: 'Aziza', variantes: ['AZIZA', 'Aziza'] },
    { canonique: 'Nada', variantes: ['NADA', 'Nada'] },
    { canonique: 'Marie', variantes: ['MARIE', 'Marie'] },
    { canonique: 'Marius Manguana', variantes: ['Marius manguana', 'Marius Manguana'] },
    { canonique: 'Jonathan Kalala', variantes: ['Jonathan kalala', 'Jonathan Kalala'] },
    { canonique: 'Jolie Diane', variantes: ['jolie diane', 'Jolie Diane'] },
    { canonique: 'Rebecca Kavira', variantes: ['Rebecca kavira', 'Rebecca Kavira'] },
    { canonique: 'Rebecca Bahati', variantes: ['Rebecca bahati', 'Rebecca Bahati'] },
    { canonique: 'Judith Monga', variantes: ['Judith monga', 'Judith Monga'] },
    { canonique: 'Percèè Ndeghey', variantes: ['percèè ndeghey', 'Percèè Ndeghey'] },
    { canonique: 'Joelle Ogobani', variantes: ['joelle ogobani', 'Joelle Ogobani'] },
    { canonique: 'Bébé Ngolela', variantes: ['BEBE Ngolela', 'Bébé Ngolela'] },
    { canonique: 'Clotilde Nsitu', variantes: ['Clotilde nsitu', 'Clotilde Nsitu'] },
    { canonique: 'Marie Noel Nongo', variantes: ['Marie noel nongo', 'Marie Noel Nongo'] },
    { canonique: 'Marie-Louise', variantes: ['Marie-louise', 'Marie-Louise'] },
    { canonique: 'Peter Horeb', variantes: ['peter horeb', 'Peter Horeb'] },
    { canonique: 'Thethe', variantes: ['thethe', 'Thethe'] },
    { canonique: 'Bilonda', variantes: ['bilonda', 'Bilonda'] },
    { canonique: 'Grâce Mok', variantes: ['grace mok', 'Grâce Mok'] },
    { canonique: 'Sarah S', variantes: ['Sarah s', 'Sarah S'] },
    { canonique: 'Sorgho', variantes: ['sorgho', 'SORGHO', 'Sorgho'] },
    { canonique: 'Alpha', variantes: ['ma aplha', 'Alpha'] },
    { canonique: 'Samali Service', variantes: ['SAMALI SERVICE', 'Samali Service'] },
    { canonique: 'Martine', variantes: ['Martine ', 'Martine'] },
];

const VENDEURS_MAP = {
    'lois': 'user-lois', 'deborah': 'user-deborah',
    'gloriane': 'user-gloriane', 'glodie': 'user-glodie', 'diane': 'user-diane',
    'utmost': null, 'frensche': null, 'frensch': null, 'french': null, '': null,
};

// ═══════════════════════════════════════════════════════════════════
function norm(s) {
    return String(s || '').trim().replace(/\s+/g, ' ')
        .normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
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
function normDevise(d) {
    const s = String(d || '').trim().toUpperCase();
    if (s === 'FC' || s === 'CDF') return 'CDF';
    if (s === 'US$' || s === 'USD' || s === 'US') return 'USD';
    return s;
}
function serialToIso(serial) {
    const s = num(serial);
    if (!s || s < 1) return null;     // accepte dates avant 2023 (naissances, embauches…)
    const ref = Date.UTC(2025, 0, 1);
    return new Date(ref + (s - 45658) * 86400000).toISOString().slice(0, 10);
}

const FUSION_LOOKUP = {};
for (const { canonique, variantes } of FUSIONS_CLIENTS) {
    for (const v of variantes) FUSION_LOOKUP[norm(v)] = canonique;
    FUSION_LOOKUP[norm(canonique)] = canonique;
}
function resolveClientName(raw) {
    const n = norm(raw);
    return FUSION_LOOKUP[n] || String(raw || '').trim().replace(/\s+/g, ' ');
}
function resolveVendeur(raw) { return VENDEURS_MAP[norm(raw)] ?? null; }

// ═══════════════════════════════════════════════════════════════════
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

// ═══════════════════════════════════════════════════════════════════
function parseNomsTypes(raw) {
    const map = new Map();
    for (const r of parseCSV(raw)) {
        const nom = (r[1] || '').trim();
        const type = (r[2] || '').trim();
        if (nom && type) {
            map.set(norm(nom), type);
            map.set(norm(resolveClientName(nom)), type);
        }
    }
    return map;
}

// ═══════════════════════════════════════════════════════════════════
function detectLieu(rawLieu, tarifCode) {
    const l = (rawLieu || '').trim();
    if (l) return l;
    return tarifCode === 'E' ? 'Kimpese' : 'Kinshasa';
}

function enrichFacture(f, rawLieu, tarifCode, slugNum) {
    const clientId = `client-${slug(f.clientNom)}`;
    const siteId = f.lieuVente === 'Kimpese' ? 'site-kapangu' : 'site-entrepot';
    const montant_cdf = f.devise === 'CDF' ? f.total : null;
    const montant_usd = f.devise === 'USD' ? f.total : null;
    const totalHT = Math.max(0, f.sousTotal - f.remise);
    return {
        ...f,
        clientId,
        siteId,
        tarif: tarifCode,
        totalHT,
        montant_cdf, montant_usd,
        statut: 'livrée',
        statutLivraison: 'livrée',
        statutPaiement: null,     // ← calculé après chargement des paiements
        modePaiement: 'liquide',
        dateCreation: f.date,
    };
}

// ═══════════════════════════════════════════════════════════════════
function parseFacturier2025(raw) {
    const rows = parseCSV(raw);
    const factures = [], lignes = [];
    for (let i = 2; i < rows.length; i++) {
        const r = rows[i];
        if (!r || r.length < 10) continue;
        const numRaw = (r[0] || '').trim();
        if (!numRaw || !/^F\d+\//.test(numRaw)) continue;
        if (numRaw.endsWith('/24')) continue;
        const dateIso = serialToIso(r[1]);
        const clientNomBrut = (r[2] || '').trim();
        if (!dateIso || !clientNomBrut) continue;
        const totalBrut = num(r[9]);
        const sousTotal = num(r[6]);
        const remise = totalBrut < 0 ? sousTotal : num(r[7]);
        const tarifCode = (r[5] || '').trim();
        const rawLieu = (r[3] || '').trim();
        const lieuVente = detectLieu(rawLieu, tarifCode);
        const slugNum = numRaw.replace(/\//g, '-');

        const facture = enrichFacture({
            id: `fac-${slugNum}`, numero: numRaw, annee: 2025, date: dateIso,
            clientNom: resolveClientName(clientNomBrut),
            lieuVente, vendeurId: resolveVendeur(r[4]),
            tarifCode, devise: 'CDF',
            sousTotal, remise, fraisLivraison: num(r[8]),
            total: Math.max(0, totalBrut),
        }, rawLieu, tarifCode, slugNum);
        factures.push(facture);

        const blocs = [
            { condId: 'cond-B1', qIdx: 10, pIdx: 11 },
            { condId: 'cond-B5', qIdx: 12, pIdx: 13 },
            { condId: 'cond-B25', qIdx: 14, pIdx: 15 },
        ];
        for (const b of blocs) {
            const q = num(r[b.qIdx]);
            if (q > 0) {
                const pu = num(r[b.pIdx]);
                lignes.push({
                    id: `fl-${slugNum}-${b.condId}`,
                    factureId: `fac-${slugNum}`,
                    conditionnementId: b.condId, quantite: q,
                    prixUnitaire: pu, prixTotal: q * pu, remiseLigne: 0,
                });
            }
        }
    }
    return { factures, lignes };
}

// ═══════════════════════════════════════════════════════════════════
function parseFacturier2026(raw) {
    const rows = parseCSV(raw);
    const factures = [], lignes = [];
    for (let i = 2; i < rows.length; i++) {
        const r = rows[i];
        if (!r || r.length < 12) continue;
        const numRaw = (r[0] || '').trim();
        if (!numRaw || !/^F\d+\//.test(numRaw)) continue;
        const dateIso = serialToIso(r[1]);
        const clientNomBrut = (r[3] || '').trim();
        if (!dateIso || !clientNomBrut) continue;
        const tarifCode = (r[6] || '').trim();
        const rawLieu = (r[4] || '').trim();
        const lieuVente = detectLieu(rawLieu, tarifCode);
        const slugNum = numRaw.replace(/\//g, '-');

        const facture = enrichFacture({
            id: `fac-${slugNum}`, numero: numRaw, annee: 2026, date: dateIso,
            clientNom: resolveClientName(clientNomBrut),
            lieuVente, vendeurId: resolveVendeur(r[5]),
            tarifCode, devise: normDevise(r[7] || 'FC'),
            sousTotal: num(r[8]), remise: num(r[9]),
            fraisLivraison: num(r[10]),
            total: Math.max(0, num(r[11])),
        }, rawLieu, tarifCode, slugNum);
        factures.push(facture);

        const blocs = [
            { condId: 'cond-B1', qIdx: 12, pIdx: 13 },
            { condId: 'cond-B5', qIdx: 14, pIdx: 15 },
            { condId: 'cond-B25', qIdx: 16, pIdx: 17 },
        ];
        for (const b of blocs) {
            const q = num(r[b.qIdx]);
            if (q > 0) {
                const pu = num(r[b.pIdx]);
                lignes.push({
                    id: `fl-${slugNum}-${b.condId}`,
                    factureId: `fac-${slugNum}`,
                    conditionnementId: b.condId, quantite: q,
                    prixUnitaire: pu, prixTotal: q * pu, remiseLigne: 0,
                });
            }
        }
    }
    return { factures, lignes };
}

// ═══════════════════════════════════════════════════════════════════
function parsePaiements(raw) {
    const paiements = [];
    let idx = 0;
    for (const r of parseCSV(raw)) {
        if (!r || r.length < 3) continue;
        const factureNum = (r[1] || '').trim();
        if (!factureNum || !/^F\d+\//.test(factureNum)) continue;
        if (factureNum.endsWith('/24')) continue;
        const montant = num(r[3]);
        if (montant <= 0) continue;
        paiements.push({
            id: `pai-${factureNum.replace(/\//g, '-')}-${idx++}`,
            factureId: `fac-${factureNum.replace(/\//g, '-')}`,
            date: serialToIso(r[0]),
            clientNom: resolveClientName((r[2] || '').trim()),
            montant,
            devise: normDevise(r[5] || 'FC'),
            vendeurId: resolveVendeur(r[4]),
            modePaiement: 'liquide',
        });
    }
    return paiements;
}

// ═══════════════════════════════════════════════════════════════════
function buildClients(factures, nomsTypes) {
    const map = new Map();
    for (const f of factures) {
        const nom = f.clientNom;
        if (!nom) continue;
        const id = f.clientId;
        if (!map.has(id)) {
            map.set(id, {
                id, nom,
                type: nomsTypes.get(norm(nom)) || 'Privé',
                secteur: null,
                produitsAchetes: '', notes: '',
                responsableId: f.vendeurId || null,
                adressesLivraison: [], contacts: [],
                dateCreation: new Date().toISOString(),
                updatedAt: new Date().toISOString(),
            });
        } else if (!map.get(id).responsableId && f.vendeurId) {
            map.get(id).responsableId = f.vendeurId;
        }
    }
    return Array.from(map.values());
}

// ═══════════════════════════════════════════════════════════════════
// HELPERS FX
// ═══════════════════════════════════════════════════════════════════

/** Construit un getter de taux : exact, sinon dernier connu <= date. */
function buildTauxLookup(tauxRows) {
    const map = new Map();
    for (const r of tauxRows) map.set(r.date, r.taux);
    const sortedDates = Array.from(map.keys()).sort();

    return function getTaux(isoDate) {
        if (!isoDate) return sortedDates.length ? map.get(sortedDates[0]) : 2500;
        if (map.has(isoDate)) return map.get(isoDate);
        for (let i = sortedDates.length - 1; i >= 0; i--) {
            if (sortedDates[i] <= isoDate) return map.get(sortedDates[i]);
        }
        return sortedDates.length ? map.get(sortedDates[0]) : 2500;
    };
}

/** Convertit un montant en FC (avec taux au jour donné). */
function toFC(montant, devise, isoDate, getTaux) {
    if (!montant) return 0;
    const d = String(devise || 'FC').trim().toUpperCase();
    if (d === 'FC' || d === 'CDF') return montant;
    if (d === 'US$' || d === 'USD' || d === 'US') {
        return montant * getTaux(isoDate);
    }
    return montant;
}

// ═══════════════════════════════════════════════════════════════════
// LOADER — comparaison STRICTE (aucune tolérance)
// ═══════════════════════════════════════════════════════════════════
export async function loadVentes(db) {
    console.log('📥 loadVentes — fetch CSV');

    const [csv2025, csv2026, csvPaiements, csvNoms] = await Promise.all([
        fetchCSV('facturier-2025.csv'),
        fetchCSV('facturier-2026.csv'),
        fetchCSV('paiements.csv'),
        fetchCSV('noms-clients.csv'),
    ]);

    const nomsTypes = parseNomsTypes(csvNoms);
    const p2025 = parseFacturier2025(csv2025);
    const p2026 = parseFacturier2026(csv2026);
    const paiements = parsePaiements(csvPaiements);

    // Récupère les taux (déjà chargés par loadTaux)
    const tauxRows = await db.taux_change.toArray();
    if (tauxRows.length === 0) {
        console.warn('⚠️  loadVentes : aucun taux de change en base. Les paiements mixtes FC+US$ ne seront pas convertis.');
    }
    const getTaux = buildTauxLookup(tauxRows);

    const factures = [...p2025.factures, ...p2026.factures];
    const lignes = [...p2025.lignes, ...p2026.lignes];
    const clients = buildClients(factures, nomsTypes);

    // ── Mapping des codes tarif (A, B, E...) vers les nouveaux codes uniques
    //    (A25CDF, A26USD, ...) ──────────────────────────────────────────────
    const tarifs = await db.tarifs.toArray();
    const tarifCodes = new Set(tarifs.map(t => t.code));
    let tarifMapped = 0, tarifUnmapped = 0;
    const unmappedCodes = new Set();

    for (const f of factures) {
        const raw = (f.tarif || '').trim().toUpperCase();
        if (!raw) continue;
        const dev = normDevise(f.devise);
        const anneeSuf = f.annee === 2025 ? '25' : f.annee === 2026 ? '26' : '';
        const devSuf = dev === 'CDF' ? 'CDF' : dev === 'USD' ? 'USD' : '';
        const candidate = `${raw}${anneeSuf}${devSuf}`;
        if (tarifCodes.has(candidate)) {
            f.tarif = candidate;
            tarifMapped++;
        } else {
            // Pas de correspondance → on garde le code brut pour ne pas casser l'affichage
            tarifUnmapped++;
            if (unmappedCodes.size < 10) unmappedCodes.add(`${raw}/${anneeSuf}${devSuf}`);
        }
    }
    console.log(`  → tarifs : ${tarifMapped} mappés, ${tarifUnmapped} non mappés${unmappedCodes.size ? ' (' + [...unmappedCodes].join(', ') + ')' : ''}`);

    // Regroupe les paiements par facture
    const paiementsByFacture = new Map();
    for (const p of paiements) {
        if (!paiementsByFacture.has(p.factureId)) paiementsByFacture.set(p.factureId, []);
        paiementsByFacture.get(p.factureId).push(p);
    }

    // ✅ Comparaison stricte : sumFC >= totalFC (avec epsilon 0.01 FC pour float)
    const EPSILON = 0.01;
    let nbPayees = 0, nbPartiel = 0, nbImpayees = 0;
    let sumEcartTotal = 0;           // pour log de contrôle
    const detailsPartiels = [];

    for (const f of factures) {
        const ps = paiementsByFacture.get(f.id) || [];
        if (ps.length === 0) {
            f.statutPaiement = null;
            nbImpayees++;
            continue;
        }

        const totalFC = toFC(f.total, f.devise, f.date, getTaux);
        let sumFC = 0;
        for (const p of ps) {
            sumFC += toFC(p.montant, p.devise, p.date, getTaux);
        }

        const ecart = sumFC - totalFC;

        if (sumFC + EPSILON >= totalFC) {
            f.statutPaiement = 'payée';
            nbPayees++;
        } else {
            f.statutPaiement = 'partiel';
            nbPartiel++;
            sumEcartTotal += ecart;
            if (detailsPartiels.length < 20) {
                detailsPartiels.push({
                    num: f.numero, devise: f.devise, total: f.total,
                    totalFC: Math.round(totalFC), sumFC: Math.round(sumFC),
                    ecartFC: Math.round(ecart),
                });
            }
        }
    }

    console.log(`  → paiements : ${nbPayees} payées, ${nbPartiel} partielles, ${nbImpayees} en attente`);
    if (nbPartiel > 0) {
        console.log(`  → écart cumulé sur partielles : ${Math.round(sumEcartTotal).toLocaleString('fr-FR')} FC`);
        console.log('  → échantillon partielles (max 20) :');
        console.table(detailsPartiels);
    }
    console.log(`  → ${clients.length} clients, ${factures.length} factures, ${lignes.length} lignes, ${paiements.length} paiements`);

    await db.clients.bulkAdd(clients);
    await db.factures.bulkAdd(factures);
    await db.facture_lignes.bulkAdd(lignes);
    await db.paiements_factures.bulkAdd(paiements);

    console.log('✅ loadVentes terminé');
}

// ═══════════════════════════════════════════════════════════════════
// Création des mouvements_caisse depuis paiements_factures
// (nécessaire pour que la modale "Voir la facture" affiche les paiements)
// ═══════════════════════════════════════════════════════════════════

/** Retourne le lundi de la semaine d'une date ISO. */
function lundiDe(iso) {
    const d = new Date(iso + 'T00:00:00Z');
    const dow = d.getUTCDay();
    const diff = dow === 0 ? -6 : 1 - dow;
    d.setUTCDate(d.getUTCDate() + diff);
    return d.toISOString().slice(0, 10);
}

/** Retourne le dimanche de la semaine d'une date ISO (lundi). */
function dimancheDe(isoLundi) {
    const d = new Date(isoLundi + 'T00:00:00Z');
    d.setUTCDate(d.getUTCDate() + 6);
    return d.toISOString().slice(0, 10);
}

/**
 * Crée :
 *  - 1 semaine_caisse par (caisseId, lundi)
 *  - 1 mouvementCaisse par paiement_facture
 *
 * ⚠️ Pré-requis : loadTaux + loadVentes doivent avoir été appelés avant.
 * ⚠️ Le champ `status` est 'validé' (avec accent) — c'est ce que filtre voirFacture().
 */
export async function loadPaiementsMouvements(db) {
    console.log('📥 loadPaiementsMouvements — création mouvementsCaisse depuis paiements');

    const VENTE_HUILE_NOM = 'Vente huile de palme';
    let posteVente = await db.postes_budgetaires.where('nom').equals(VENTE_HUILE_NOM).first();
    if (!posteVente) {
        const id = 'poste-vente-huile';
        await db.postes_budgetaires.add({
            id, nom: VENTE_HUILE_NOM, type: 'entree', lieFacture: true,
            estRetraitBancaire: false, actif: true, systeme: false, annee: 2026,
        });
        posteVente = { id, nom: VENTE_HUILE_NOM };
        console.log(`  → poste "${VENTE_HUILE_NOM}" créé`);
    }

    const paiements = await db.paiements_factures.toArray();
    const factures = await db.factures.toArray();
    const facturesById = new Map(factures.map(f => [f.id, f]));
    const tauxRows = await db.taux_change.toArray();
    const getTaux = buildTauxLookup(tauxRows);

    const now = new Date();
    const nowLundi = lundiDe(now.toISOString().slice(0, 10));

    const semainesMap = new Map();
    const mouvements = [];
    let skipped = 0;

    for (const p of paiements) {
        const facture = facturesById.get(p.factureId);
        if (!facture) { skipped++; continue; }
        if (!p.date) { skipped++; continue; }

        const caisseId = facture.lieuVente === 'Kimpese' ? 'caisse-kapangu' : 'caisse-kinshasa';
        const sousCaisseId =
            caisseId === 'caisse-kinshasa'
                ? (p.devise === 'US$' ? 'sc-kinshasa-usd' : 'sc-kinshasa-fc')
                : (p.devise === 'US$' ? 'sc-kapangu-usd' : 'sc-kapangu-fc');

        const lundi = lundiDe(p.date);
        const semaineKey = `${caisseId}|${lundi}`;
        const dim = dimancheDe(lundi);
        const isPast = dim < nowLundi;

        if (!semainesMap.has(semaineKey)) {
            semainesMap.set(semaineKey, {
                id: `sem-${caisseId}-${lundi}`,
                caisseId,
                dateDebut: lundi,
                dateFin: dim,
                soldeOuvertureUSD: 0,
                soldeOuvertureCDF: 0,
                soldeClotureUSD: null,
                soldeClotureCDF: null,
                estCloturee: isPast,
                dateCloture: isPast ? `${dim}T23:59:59.000Z` : null,
                commentaireCloture: null,
            });
        }
        const semaineId = semainesMap.get(semaineKey).id;

        const montant_cdf = toFC(p.montant, p.devise, p.date, getTaux);
        const rate = getTaux(p.date);
        const montant_usd = p.devise === 'US$' ? p.montant : (rate > 0 ? p.montant / rate : null);

        mouvements.push({
            id: `mvt-${p.id}`,
            caisseId,
            sousCaisseId,
            semaineId,
            date: p.date,
            type: 'entree',
            montant: p.montant,
            devise: p.devise,
            montant_cdf,
            montant_usd,
            posteBudgetaire: VENTE_HUILE_NOM,
            status: 'validé',
            aJustifier: false,
            estCorrection: false,
            typeCorrection: null,
            remplaceParCorrection: null,
            annule: false,
            parentId: null,
            correctionParentId: null,
            factureId: facture.id,
            justificatif: null,
            commentaire: null,
            designation: `Paiement facture ${facture.numero}`,
            dateCreation: new Date().toISOString(),
            montant_converti_facture: p.montant,
            correctionComptable: null,
            paiementFactureId: p.id,
        });
    }

    if (semainesMap.size > 0) {
        await db.semaines_caisse.bulkAdd(Array.from(semainesMap.values()));
        console.log(`  → semaines_caisse : ${semainesMap.size} créées`);
    }
    await db.mouvementsCaisse.bulkAdd(mouvements);
    console.log(`  → mouvementsCaisse : ${mouvements.length} créés (${skipped} ignorés)`);
    console.log('✅ loadPaiementsMouvements terminé');
}