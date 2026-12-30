const test = require('node:test'), assert = require('node:assert');
for (const f of ['haar', 'werkzeug', 'daten']) require(`../js/${f}.js`);
const FS = globalThis.FS, alles = () => true;
const start = (k) => { const st = FS.haare(k); FS.settle(st, 1); return st; };

test('wer nichts tut, bekommt keine fünf Sterne', () => {
	for (let i = 0; i < 400; i++) { const k = FS.kunde(i * 31 + 5, i % 60, alles), l = FS.pruefe(start(k), k.wunsch); assert.ok(l.length); assert.ok(FS.sterne(l) <= 3, `${k.look}: ${JSON.stringify(l)} ${JSON.stringify(k.haar)}`); }
});
test('ohne Einkäufe wünscht niemand etwas, das es noch nicht gibt', () => {
	for (let i = 0; i < 600; i++) { const k = FS.kunde(i * 13 + 1, i % 40, () => false), w = k.wunsch; assert.ok(!w.glitzer && !w.kopf && !w.brille && w.struktur !== 'krepp'); if (w.farbe) for (const c of [w.farbe.f, w.farbe.f2]) if (c) assert.ok([...FS.NATUR, 'weiss', 'pink', 'blau', 'gruen'].some((n) => FS.hex(n) === c), `${k.look} ${c}`); for (const d of w.deko || []) assert.ok(['schleife', 'spange', 'blume'].includes(d[0])); assert.ok(!/[{}]|undefined/.test(k.text), k.text); for (const c of FS.pruefe(FS.haare(k), w)) assert.ok(!/undefined/.test(FS.aufgabe(c.id, w))); }
});
