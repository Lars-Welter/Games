// Englische Fassung: Jeder Text, den das Spiel anzeigen kann, hat eine Übersetzung
const test = require('node:test'), ok = require('node:assert/strict');
for (const f of ['haar', 'werkzeug', 'daten', 'moebel', 'geschichten', 'englisch']) require(`../js/${f}.js`);
const F = globalThis.FS, { tr } = F; F.spricht('en');
const DEUTSCH = /[äöüßÄÖÜ„]|\b(und|der|die|das|ich|nicht|bitte|mit|ein|eine|Haare|Bart)\b/;
const gut = (t) => { const e = tr(t); ok.ok(e !== t || !DEUTSCH.test(t), 'fehlt: ' + t); ok.ok(!/\{\w\}|undefined/.test(e), e); ok.ok(!DEUTSCH.test(e.replace(/Yilmaz|Käthe|Jürgen|Günther|Özlem/g, '').replace(/\bdie\b/gi, '')), `noch deutsch: ${e}`); return e; };

test('Kundschaft, Wünsche und Aufgaben', () => {
	for (let s = 0; s < 6000; s++) { const k = F.kunde(s * 31, 60, () => true); ok.notEqual(tr(k.text), k.text, k.text); gut(k.text); gut(k.look); for (const c of F.pruefe(F.neu(k.haar), k.wunsch)) gut(F.aufgabe(c.id, k.wunsch)); }
	ok.deepEqual(F.ohneWort, []);
});
test('Laden, Umbau, Ränge, Zeitung', () => {
	for (const [n, l] of F.LADEN) { gut(n); l.forEach((q) => gut(q[1])); } for (const [n, , l] of F.UMBAU) { gut(n); l.forEach((q) => gut(q[1])); } for (const [n] of F.MOEBEL_ARTEN) gut(n); for (const f in F.FARBEN) gut(F.FARBEN[f][0]); for (let n = 0; n < 100; n++) gut(F.rang(n));
	for (let i = 0; i < 300; i++) for (const z of F.zeitung([['Mia', F.LOOKS[i % F.LOOKS.length].name, 5], [F.GAESTE[i % F.GAESTE.length].name, 'Bob', 1]])) gut(z); for (const n of F.SALONNAMEN) ok.ok(tr(n).length <= 18, n); ok.deepEqual(F.ohneWort, []);
});
test('Texte im Programm selbst', () => {
	const s = require('node:fs').readFileSync(`${__dirname}/../js/app.js`, 'utf8'), da = new Set();
	for (const m of s.matchAll(/'((?:[^'\\\n]|\\.)*)'/g)) if (/^[A-ZÄÖÜ][a-zäöüß]+[ ,.!?a-zäöüß]/.test(m[1]) && !/[<>{}[\]=#;()]/.test(m[1])) da.add(m[1].trim());
	for (const m of s.matchAll(/>([^<>`$\n{}]{3,}?)</g)) if (/^[A-ZÄÖÜ][a-zäöüß]+/.test(m[1])) da.add(m[1].trim()); for (const m of s.matchAll(/aria-label="([^"$]+)"/g)) da.add(m[1]);
	for (const t of ['Escape', 'English', 'Deutsch', 'Der Haarige Bote.']) da.delete(t); ok.ok(da.size > 150, String(da.size)); const fehlt = [...da].filter((t) => { tr(t); return F.ohneWort.includes(t); }); ok.deepEqual(fehlt, []);
});
test('Auf Deutsch bleibt alles, wie es ist', () => { F.spricht('de'); ok.equal(tr('Salon öffnen'), 'Salon öffnen'); F.spricht('en'); ok.equal(tr(' „Bob“ '), ' “Bob” '); });
