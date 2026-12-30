const test = require('node:test'), assert = require('node:assert');
for (const f of ['haar', 'werkzeug', 'daten']) require(`../js/${f}.js`);
const FS = globalThis.FS, alles = () => true;
test('jede Wunschfrisur ist erreichbar und bekommt volle Punkte', () => {
	for (let i = 350; i < 700; i++) {
		const k = FS.kunde(i * 977 + 3, i % 60, alles), st = FS.mache(FS.haare(k), k.wunsch), l = FS.pruefe(st, k.wunsch);
		for (const c of l) assert.ok(c.wert > 0.88, `${k.look} (${JSON.stringify(k.wunsch)}, ${JSON.stringify(k.haar)}): ${c.id} = ${c.wert.toFixed(2)}`);
		assert.strictEqual(FS.sterne(l), 5);
	}
});
