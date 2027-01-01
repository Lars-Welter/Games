// Zielschießen, Feuerschuss, Erfolge, Sprüche und alte Fehler. Start: node --test strich-und-tor/test/*.test.js
const test = require('node:test');
const assert = require('node:assert');
require('../js/sprache.js');
require('../js/englisch.js');
require('../js/daten.js');
require('../js/witz.js');
require('../js/spiel.js');
const SUT = globalThis.SUT;

const match = (seed, opt = {}) => new SUT.Match({ squads: [SUT.mySquad(SUT.newSave()), SUT.opponentSquad(SUT.TEAMS[4])], strength: [3, 3], rand: SUT.prng(seed), ...opt });
const until = (m, ok, log = [], max = 3000) => { for (let i = 0; i < max && !ok(); i++) { m.step(1 / 60); log.push(...m.events.splice(0)); assert.ok(Number.isFinite(m.ball.x + m.ball.y + m.ball.z), 'Ball hat eine gültige Lage'); } assert.ok(ok(), 'Zustand erreicht'); return log; };

test('Zielschießen: zehn Bälle, letzter doppelt, danach ist Schluss', () => {
  const m = match(1, { drill: true }), log = [];
  for (let n = 0; n < 10; n++) { until(m, () => m.canDraw(), log); assert.strictEqual(m.drill.n, n); assert.ok(!m.userKick({ kind: 'pass', x: 0, z: 0 }), 'nur Schüsse'); m.userKick({ kind: 'shot', x: 9, y: 2, z: -32, dev: null, power: 0.5 }); until(m, () => m.drill.state !== 'flight' && m.drill.state !== 'aim', log); }
  until(m, () => m.phase === 'end', log);
  const balls = log.filter((e) => e.type === 'drillball'); assert.strictEqual(balls.length, 10); assert.ok(balls[9].double && !balls[8].double); assert.ok(!balls[0].wall && !balls[0].keeper && balls[9].keeper);
  assert.strictEqual(m.drill.points, 0, 'daneben gibt nichts'); assert.strictEqual(log.filter((e) => e.type === 'end').length, 1); assert.deepStrictEqual(m.score, [0, 0]);
});

test('Zielschießen: Ziele zählen, Serien bringen mehr', () => {
  const m = match(2, { drill: true }), got = [];
  for (let n = 0; n < 3; n++) { until(m, () => m.canDraw()); const q = m.rings[2]; m.rand = () => 0.5; m.userKick({ kind: 'shot', x: q.x, y: q.y, z: -32, dev: null, power: 0.5 }); got.push(...until(m, () => m.drill.state !== 'flight' && m.drill.state !== 'aim').filter((e) => e.type === 'drill')); }
  assert.strictEqual(got.length, 3); assert.ok(got.every((e) => e.value >= 200)); assert.ok(got[1].row === 2 && got[2].row === 3); assert.strictEqual(m.drill.points, got.reduce((s, e) => s + e.value, 0));
  assert.deepStrictEqual([0, 1999, 2000, 4000, 7000].map(SUT.drillStars), [0, 0, 1, 2, 3]); assert.strictEqual(SUT.drillCoins(1000), 200);
});

test('Feuerschuss: fünf Pässe machen heiß, der Schuss verbraucht es', () => {
  const m = match(3), s = m.players[6]; until(m, () => m.canDraw());
  m.combo = 4; assert.ok(!m.hot); m.combo = 5; assert.ok(m.hot);
  m.give(s, false); m.events.length = 0; m.kick(s, { kind: 'shot', x: 0, y: 1, z: -32, dev: null, power: 0.5 });
  assert.ok(m.ball.path.fire); assert.ok(m.events.some((e) => e.type === 'kick' && e.fire)); assert.strictEqual(m.combo, 0);
});

test('Pass auf die eigenen Füße und winzige Flanken bringen den Ball nicht durcheinander', () => {
  for (const kind of ['pass', 'cross']) for (const d of [0, 0.01, 0.5, 3]) { const m = match(4), s = m.players[5]; until(m, () => m.canDraw()); m.give(s, false); m.kick(s, { kind, x: m.ball.x + d, z: m.ball.z }); for (let i = 0; i < 300; i++) { m.step(1 / 60); assert.ok(Number.isFinite(m.ball.x + m.ball.y + m.ball.z), `${kind} ${d}`); assert.ok(m.ball.y < 12, 'Höhe ' + m.ball.y); } }
});

test('Der Ball bleibt im Stadion und die erste Halbzeit endet bei 45', () => {
  for (let seed = 0; seed < 12; seed++) { const m = match(seed, { auto: true, duration: 60 }); let t = 0; while (m.phase !== 'end' && t++ < 30000) { m.step(1 / 30); m.events.length = 0; assert.ok(Math.abs(m.ball.x) < 32 && Math.abs(m.ball.z) < 46 && m.ball.y < 20, `Ball bei ${m.ball.x} ${m.ball.y} ${m.ball.z}`); if (m.half === 1) assert.ok(m.minute() <= 45); } }
});

test('Erfolge: Stufen einzeln abholen, Münzen nur einmal', () => {
  const s = SUT.newSave(); assert.strictEqual(SUT.awardsOpen(s), 0, 'am Anfang ist nichts geschenkt'); assert.strictEqual(new Set(SUT.AWARDS.map((a) => a.id)).size, SUT.AWARDS.length);
  s.total.win = 25; const c = s.coins; assert.strictEqual(SUT.awardClaim(s, 'siege'), 500); assert.strictEqual(SUT.awardClaim(s, 'siege'), 1500); assert.strictEqual(SUT.awardClaim(s, 'siege'), 0); assert.strictEqual(s.coins, c + 2000); assert.strictEqual(SUT.awardClaim(s, 'gibtsnicht'), 0);
  for (const a of SUT.AWARDS) { assert.strictEqual(a.steps.length, 3); assert.ok(a.steps[0] < a.steps[1] && a.steps[1] < a.steps[2], a.id); }
});

test('Kaputte und alte Spielstände werden repariert', () => {
  for (const k of ['daily', 'league', 'cup', 'stats', 'total', 'best', 'awards', 'look', 'gear', 'owned', 'balls', 'players', 'club', 'tactic', 'weather']) for (const bad of [null, 7, 'x', [], {}, { ids: 3, n: 'a' }, [null, 1]]) {
    const s = SUT.fixSave({ ...JSON.parse(JSON.stringify(SUT.newSave())), [k]: bad }); assert.ok(s, k); SUT.mySquad(s); SUT.awardsOpen(s); assert.ok(Number.isFinite(s.coins) && s.players.length >= 11, k);
    for (const a of SUT.AWARDS) assert.ok(Number.isFinite(SUT.award(s, a).value), `${k} ${a.id}`); if (s.cup && s.cup.state === 'play') SUT.cupOpponent(s.cup); if (s.league) SUT.leagueTable(s.league);
  }
  const old = JSON.parse(JSON.stringify(SUT.newSave())); for (const k of ['total', 'best', 'awards']) delete old[k]; delete old.look.trail; old.coins = 1234; const n = SUT.fixSave(old); assert.strictEqual(n.coins, 1234); assert.strictEqual(n.look.trail, 'kreide'); assert.strictEqual(n.best.drill, 0);
});

test('Sprüche und Schlagzeilen: kurz, vollständig, ohne Gedankenstrich', () => {
  for (const [k, L] of Object.entries(SUT.WITZE)) { assert.strictEqual(new Set(L).size, L.length, k); for (const t of L) assert.ok(t.length <= 46 && !/[\u2013\u2014]/.test(t), t); for (let i = 0; i < L.length * 2; i++) assert.ok(!SUT.witz(k, 'Samu').includes('{')); }
  const r = SUT.prng(5), seen = new Set();
  for (let i = 0; i < 6000; i++) { const a = Math.floor(r() * 6), b = Math.floor(r() * 6), w = a > b ? 0 : a < b ? 1 : -1, pens = w < 0 && r() < 0.5; const t = SUT.schlagzeile({ r: pens ? Math.round(r()) : w, a, b, pens, me: 'Meine Elf', opp: 'Polar Kickers', posts: Math.floor(r() * 4), saves: Math.floor(r() * 9), wx: ['tag', 'regen', 'schnee'][i % 3], ducks: r() < 0.3, fire: r() < 0.3, star: r() < 0.5 ? 'Leo' : '', title: w === 0 && r() < 0.1, champion: r() < 0.05 }, r); assert.ok(t && t.length < 90 && !/undefined|NaN|[\u2013\u2014]/.test(t), t); seen.add(t); }
  assert.ok(seen.size > 35, 'Abwechslung: ' + seen.size);
});

test('Englisch: jeder Text im Programm hat eine Übersetzung, auf Deutsch ändert sich nichts', () => {
  const fs = require('node:fs'), path = require('node:path'), dir = path.join(__dirname, '../js'), EN = SUT.EN, miss = [];
  for (const f of ['app.js', 'daten.js', 'witz.js', 'ansicht.js', 'modell.js']) { const s = fs.readFileSync(path.join(dir, f), 'utf8'); for (const m of s.matchAll(/\bL\('((?:[^'\\]|\\.)*)'\)/g)) if (!(m[1] in EN)) miss.push(f + ': ' + m[1]); }
  const de = [SUT.HAIR, ...Object.values(SUT.GEAR), SUT.CLUB, SUT.WEATHER, SUT.KITS, SUT.CREST_SHAPES, SUT.CREST_PATTERNS, SUT.CREST_SYMBOLS, SUT.BALLS, SUT.TASKS, SUT.AWARDS].flat().flatMap((x) => [x.name, x.text]).filter(Boolean).concat(SUT.ROUNDS, SUT.LEAGUES, SUT.MEDALS);
  for (const t of de) if (!(t in EN)) miss.push(t);
  assert.deepStrictEqual(miss, []);
  const holes = (t) => (t.match(/\{\d\}/g) || []).sort().join(); for (const [k, v] of Object.entries(EN)) { assert.strictEqual(holes(v), holes(k), k); assert.ok(v && !/[\u2013\u2014]/.test(v), v); }
  assert.deepStrictEqual(Object.keys(SUT.WITZE_EN), Object.keys(SUT.WITZE)); for (const L of Object.values(SUT.WITZE_EN)) for (const t of L) assert.ok(t.length <= 46 && !/[\u2013\u2014]/.test(t), t);
  const r = SUT.prng(6), save = SUT.newSave(); save.team.name = 'Liga';
  try {
    SUT.setLang('en'); SUT.langNames(save); assert.strictEqual(save.team.name, 'Liga', 'eigene Namen bleiben'); assert.strictEqual(save.team.short, 'MYT'); assert.strictEqual(SUT.LEAGUES[4], 'First Division'); assert.strictEqual(SUT.gear('cheer', 'ente').name, 'Duck dance');
    for (let i = 0; i < 4000; i++) { const a = Math.floor(r() * 6), b = Math.floor(r() * 6), w = a > b ? 0 : a < b ? 1 : -1; const t = SUT.schlagzeile({ r: w, a, b, pens: w < 0 && r() < 0.5, me: 'My Team', opp: 'Polar Kickers', posts: 3, saves: 8, wx: ['tag', 'regen', 'schnee'][i % 3], ducks: r() < 0.3, fire: r() < 0.3, star: 'Leo', title: r() < 0.1, champion: r() < 0.05 }, r); assert.ok(t.length < 90 && !/[äöüß]|\b(der|die|das|und|nicht)\b/i.test(t), t); }
  } finally { SUT.setLang('de'); SUT.langNames(save); }
  assert.strictEqual(save.team.short, 'ELF'); assert.strictEqual(SUT.LEAGUES[4], '1. Liga'); assert.strictEqual(SUT.gear('cheer', 'ente').name, 'Ententanz');
});
