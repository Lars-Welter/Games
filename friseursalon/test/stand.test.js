// Spielstände, Preise, Lesestoff: Alte Stände müssen weiter laufen, alles Kaufbare muss es wirklich geben
const test = require('node:test'), ok = require('node:assert/strict');
for (const f of ['haar', 'werkzeug', 'daten', 'moebel', 'geschichten']) require(`../js/${f}.js`);
const F = globalThis.FS;

test('Alter Spielstand: gekaufte Stücke stehen an ihrem Platz, nichts geht verloren', () => {
	const s = F.pruefeStand({ taler: 77, kunden: 9, tag: 3, besitz: ['wand:meer', 'wand:koralle', 'cape:streifen', 'e:katze', 'e:disco', 'f:lila'], wand: 'koralle', cape: 'streifen', ton: false });
	ok.equal(s.taler, 77); ok.equal(s.wand, 'koralle'); ok.equal(s.ton, false); ok.ok(s.besitz.includes('f:lila')); ok.deepEqual(s.sachen.map((q) => q[0]).sort(), ['disco', 'katze']); ok.equal(s.name, 'Friseursalon'); ok.equal(s.stuhl, 'pink');
	ok.deepEqual(F.pruefeStand(JSON.parse(JSON.stringify(s))), s);
});
test('Kaputte Spielstände werden repariert', () => {
	for (const o of [null, 7, 'x', [], {}, { sachen: 'x', name: 5, buch: 3, leute: {} }, { sachen: [null, ['katze'], ['ente', NaN, 1], ['quatsch', 1, 1]], stuhl: 'hai', name: '   ', buch: { bob: 99, quatsch: 5 }, leute: [[1], ['Mia', null, 'x']] }]) {
		const s = F.pruefeStand(o); ok.ok(Array.isArray(s.sachen)); ok.equal(s.stuhl, 'pink'); ok.equal(s.name, 'Friseursalon'); ok.ok(s.sachen.every((q) => q[0] === 'ente' && Number.isFinite(q[1]))); ok.ok(!('quatsch' in s.buch) && !(s.buch.bob > 5)); F.zeitung(s.leute);
	}
	const s = F.pruefeStand({ besitz: ['e:katze'], sachen: [['katze', 1e9, -1e9], ['katze', 1, 1]], name: 'x'.repeat(50) }); ok.deepEqual(s.sachen, [['katze', 2000, -2000]]); ok.equal(s.name.length, 18);
});
test('Alles im Umbau hat Namen und Preis, der Anfang ist umsonst', () => {
	const arten = F.MOEBEL_ARTEN.flatMap(([, l]) => l); ok.deepEqual([...arten].sort(), Object.keys(F.MOEBEL).sort());
	for (const id of arten) { const m = F.MOEBEL[id]; ok.ok(m.n && m.sagt.length && m.w > 0 && m.h > 0 && F.PREIS['e:' + id] >= 0, id); }
	const s = F.neuerStand(); for (const [, k, l] of F.UMBAU) { ok.equal(new Set(l.map((q) => q[0])).size, l.length); ok.ok(s.besitz.includes(`${k}:${s[k]}`), k); for (const [id, n] of l) ok.ok(n && F.PREIS[`${k}:${id}`] >= 0, k + id); }
});
test('Zeitung und Geschichten sind vollständig', () => {
	for (let i = 0; i < 200; i++) for (const z of F.zeitung([['Mia', 'Bob', 5], ['Ole', 'Iro', 1], ['Ada', 'Bob', 4]])) ok.ok(z && !/[{}]|undefined/.test(z), z);
	const ton = require('node:fs').readFileSync(`${__dirname}/../js/ton.js`, 'utf8');
	for (const g of F.GESCHICHTEN) for (const [b, t, k] of g.seiten) { ok.ok(t.length > 80); ok.ok(b.s ? F.MOEBEL[b.s] : b.p || F.GAESTE.some((q) => q.name === b.g), g.titel); ok.match(ton, new RegExp(`\\b${k}: \\(`), k); ok.equal((t.match(/„/g) || []).length, (t.match(/“/g) || []).length, t.slice(0, 50)); }
	for (const id in F.MOEBEL) ok.match(ton, new RegExp(`\\b${F.MOEBEL[id].ton}: \\(`), id);
	for (const l of F.LOOKS) for (const k of l.braucht || []) ok.ok(k in F.PREIS, k);
});
