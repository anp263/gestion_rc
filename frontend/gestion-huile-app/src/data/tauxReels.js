// src/data/tauxReels.js
// Charge /data/taux-change.csv (format : SERIAL,TAUX par jour).
// SERIAL = Excel (45658 = 2025-01-01).

async function fetchCSV(name) {
    const res = await fetch('/data/' + name, { cache: 'no-store' });
    if (!res.ok) throw new Error(`Erreur chargement ${name}: ${res.status}`);
    return res.text();
}

function serialToIso(serial) {
    const ref = Date.UTC(2025, 0, 1);
    return new Date(ref + (serial - 45658) * 86400000).toISOString().slice(0, 10);
}

export async function loadTaux(db) {
    console.log('📥 loadTaux — fetch taux-change.csv');
    const text = await fetchCSV('taux-change.csv');

    const rows = [];
    let skipped = 0;

    for (const line of text.split(/\r?\n/)) {
        const trimmed = line.trim();
        if (!trimmed) continue;

        // Format : "45658,2850" ou "45658;2850" ou "45658<TAB>2850"
        const parts = trimmed.split(/[,;\t]/);
        if (parts.length < 2) { skipped++; continue; }

        const serial = parseInt(parts[0].trim(), 10);
        if (isNaN(serial) || serial < 45000) { skipped++; continue; }

        const rateStr = parts[1].trim().replace(/\s/g, '').replace(',', '.');
        const rate = parseFloat(rateStr);
        if (!rate || isNaN(rate) || rate <= 0) { skipped++; continue; }

        const iso = serialToIso(serial);
        rows.push({ id: `taux-${iso}`, date: iso, taux: rate });
    }

    if (rows.length === 0) {
        console.error('❌ loadTaux : aucune ligne valide');
        return;
    }

    await db.taux_change.bulkAdd(rows);
    console.log(`✅ taux_change : ${rows.length} jours (${skipped} ignorés)`);

    const byYear = {};
    for (const r of rows) {
        const y = r.date.slice(0, 4);
        byYear[y] = (byYear[y] || 0) + 1;
    }
    console.log('  → répartition :', byYear);
}