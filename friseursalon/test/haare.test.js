const test = require('node:test'), assert = require('node:assert');
for (const f of ['haar', 'werkzeug', 'daten']) require(`../js/${f}.js`);
const FS = globalThis.FS, alles = () => true;
test('Schere kürzt, Trank lässt wachsen, Zurück stellt alles wieder her', () => {
	const st = FS.neu({ laenge: 'lang' }), sum = () => st.s.reduce((a, s) => a + s.len, 0), a = sum(), q = FS.snap(st);
	const ev = FS.tu(st, 'schere', 0, 110, 400, 0, 0.016); FS.step(st, 0); assert.ok(ev.weg.length > 30); const b = sum(); assert.ok(b < a);
	for (let i = 0; i < 60; i++) FS.tu(st, 'trank', 0, 60, 300, 0, 0.05); assert.ok(sum() > b);
	FS.back(st, q); assert.strictEqual(sum(), a);
});
test('waschen: erst Shampoo, dann Dusche, dann Föhn', () => {
	const k = FS.kunde(1, 0, alles); k.haar = { farbe: '#6b3d24', laenge: 'schulter', dreck: 1 }; const st = FS.haare(k), w = { waschen: 1 };
	const reibe = (art, n) => { for (let i = 0; i < n; i++) for (let y = -120; y < 190; y += 25) { FS.tu(st, art, i % 2 ? 60 : -60, y, 12, 6, 0.03); FS.tu(st, art, i % 2 ? 10 : -10, y, 12, 6, 0.03); FS.step(st, 0.03); } };
	reibe('dusche', 6); assert.ok(FS.pruefe(st, w)[0].wert < 0.5, 'nur Wasser reicht nicht');
	reibe('shampoo', 8); reibe('dusche', 12); assert.ok(FS.pruefe(st, w)[0].wert > 0.9); assert.ok(FS.pruefe(st, w).find((c) => c.id === 'trocken').wert < 0.5);
	reibe('foehn', 25); assert.ok(FS.pruefe(st, w).find((c) => c.id === 'trocken').wert > 0.9);
});
test('kaputte Spielstände werden repariert', () => {
	assert.deepStrictEqual(FS.pruefeStand('x'), FS.neuerStand());
	const s = FS.pruefeStand({ taler: -5, besitz: ['quatsch', 'd:krone'], wand: 'gold', album: [{ bild: 'javascript:1' }] });
	assert.strictEqual(s.taler, 0); assert.ok(s.besitz.includes('d:krone') && !s.besitz.includes('quatsch')); assert.strictEqual(s.wand, 'meer'); assert.strictEqual(s.album.length, 0);
});
test('Schmuck fällt mit den Haaren herunter, an denen er hängt', () => {
	const st = FS.neu({ laenge: 'lang' }); st.deko.push({ art: 'schleife', x: -95, y: 215, farbe: '#f0386b' }, { art: 'blume', x: 0, y: -90, farbe: '#ffffff' });
	const q = FS.snap(st), ev = FS.tu(st, 'schere', 0, 110, 400, 0, 0.016);
	assert.deepStrictEqual(ev.deko.map((d) => d.art), ['schleife']); assert.deepStrictEqual(st.deko.map((d) => d.art), ['blume']);
	FS.back(st, q); assert.strictEqual(st.deko.length, 2);
});
test('nur echte Änderungen zählen als Schritt für Rückgängig', () => {
	const st = FS.neu({ laenge: 'schulter' });
	assert.ok(!FS.tu(st, 'schere', 170, -240, 5, 0, 0.016).wirkt, 'Schere in der Luft'); assert.ok(FS.tu(st, 'maschine', 60, -60, 5, 5, 0.016, { stufe: 'kurz' }).wirkt);
	assert.ok(!FS.tu(st, 'maschine', 60, -60, 5, 5, 0.016, { stufe: 'kurz' }).wirkt, 'zweimal dieselbe Stelle'); assert.ok(FS.tu(st, 'dusche', 0, 0, 5, 5, 0.016).wirkt);
});
