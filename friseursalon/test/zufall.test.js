// Wilde Werkzeugfolgen: Das Haar darf nie ungültige Werte bekommen, sonst bricht das Zeichnen ab. Rückgängig muss jeden Schritt genau zurücknehmen.
const test = require('node:test'), assert = require('node:assert');
for (const f of ['haar', 'werkzeug', 'daten']) require(`../js/${f}.js`);
const FS = globalThis.FS, ARTEN = [...Object.keys(FS.RADIUS), 'zopf', 'trank', 'kamm', 'gel'];
const summe = (st) => JSON.stringify([st.s.map((s) => [s.len, s.wet, s.foam, s.dirt, s.knot, s.gel, s.spray, s.glit]), st.ties, st.deko, st.kopf]);
function pruefe(st, wo) {
	for (const s of st.s) {
		for (const k of ['len', 'wet', 'foam', 'dirt', 'knot', 'gel', 'spray', 'glit', 'vol', 'ab', 'ww', 'wv']) assert.ok(Number.isFinite(s[k]), `${wo}: ${k} = ${s[k]}`);
		for (const k of ['pts', 'ang', 'cu', 'kr', 'col']) assert.ok(s[k].every(Number.isFinite), `${wo}: ${k}`); assert.ok(s.len >= 0 && s.len <= FS.MAX, `${wo}: Länge ${s.len}`);
	}
}
test('zufällige Werkzeuge erzeugen nie ungültige Haare', () => {
	const von = +process.env.VON || 0; // VON=100 prüft andere Zufallsfolgen
	for (let n = von; n < von + 20; n++) {
		const r = FS.rng(n * 31 + 5), k = FS.kunde(n * 77 + 1, n, () => true), st = FS.haare(k); let wo = '', vor = null, davor = '';
		for (let z = 0; z < 50; z++) {
			const art = ARTEN[Math.floor(r() * ARTEN.length)]; let x = r() * 300 - 150, y = r() * 460 - 160; wo += art + ' ';
			if (r() < 0.2) { vor = FS.snap(st); davor = summe(st); }
			if (art === 'zopf') FS.binden(st, x, y, ['zopf', 'flecht', 'dutt'][Math.floor(r() * 3)], '#f0386b');
			else for (let i = 0; i < 8; i++) { const dx = r() * 80 - 40, dy = r() * 80 - 40; x += dx; y += dy; FS.tu(st, art, x, y, dx, dy, 0.05, { stufe: 'kurz', farbe: '#2b7cf0', regenbogen: r() < 0.2 }); FS.step(st, 0.05); }
			pruefe(st, `Kunde ${n}, ${wo.slice(-60)}`); if (k.wunsch) for (const c of FS.pruefe(st, k.wunsch)) assert.ok(Number.isFinite(c.wert), `Bewertung ${c.id} bei ${k.look}`);
			if (vor && r() < 0.15) { FS.back(st, vor); FS.assign(st); assert.strictEqual(summe(st), davor); vor = null; }
		}
	}
});
