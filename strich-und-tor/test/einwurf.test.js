// Einwurf mit den Händen und die Auswahl Junge oder Mädchen. Start: node --test strich-und-tor/test/*.test.js
const test = require('node:test');
const assert = require('node:assert');
require('../js/sprache.js');
require('../js/englisch.js');
require('../js/daten.js');
require('../js/spiel.js');
const SUT = globalThis.SUT;

const match = (seed, opt = {}) => new SUT.Match({ squads: [SUT.mySquad(SUT.newSave()), SUT.opponentSquad(SUT.TEAMS[4])], strength: [3, 3], rand: SUT.prng(seed), ...opt });
const aus = (team, seed = 1, opt = {}, x = 22, z = 3) => { const m = match(seed, opt); m.phase = 'play'; m.restart('throwin', team, x, z); for (let i = 0; i < 400 && !m.wurf; i++) m.step(0.02); assert.ok(m.wurf, 'Ball ist in der Hand'); m.events.length = 0; return m; };

test('Einwurf: Der Ball liegt über dem Kopf, wird ausgeholt und fliegt dann', () => {
  for (const easy of [false, true]) for (const x of [-22, 22]) {
    const m = aus(0, 3, { easy }, x), p = m.wurf.p, b = m.ball; for (let i = 0; i < 30; i++) m.step(0.02);
    assert.ok(m.wurf && b.owner === p && b.y > 2 && Math.hypot(b.x - p.x, b.z - p.z) < 0.6, 'wartet über dem Kopf'); assert.ok(m.canDraw());
    const q = m.team(0).filter((o) => o.i && o !== p).sort((a, c) => Math.hypot(a.x - p.x, a.z - p.z) - Math.hypot(c.x - p.x, c.z - p.z))[0];
    assert.ok(m.userKick({ kind: 'pass', x: q.x, z: q.z })); assert.strictEqual(p.act.type, 'throw'); assert.ok(!m.canDraw(), 'kein zweiter Strich beim Ausholen'); assert.ok(!m.waiting(), 'im einfachen Modus geht es beim Werfen weiter');
    m.step(0.1); assert.ok(b.owner === p, 'erst ausholen'); let low = 9, n = 0; while (m.wurf && n++ < 60) { m.step(0.02); low = Math.min(low, b.y); }
    assert.ok(n > 5 && n < 20 && b.path && b.path.pts[0].y > 2, 'kommt aus der Hand'); assert.ok(low < 2, 'war hinter dem Kopf'); const k = m.events.filter((e) => e.type === 'kick'); assert.ok(k.length === 1 && k[0].wurf);
    let hop = 0, o = { x: b.x, z: b.z }; while (b.path) { m.step(0.02); hop = Math.max(hop, Math.hypot(b.x - o.x, b.z - o.z)); o = { x: b.x, z: b.z }; } assert.ok(hop < 1.3, 'springt nicht ' + hop);
  }
});

test('Einwurf: nie direkt ins Tor, nie weiter als ein Mensch wirft', () => {
  for (let s = 0; s < 20; s++) {
    const m = aus(0, s, {}, s % 2 ? 22 : -22, -24); m.userKick({ kind: 'shot', x: 1, y: 1.5, z: -32, dev: [0, 2, 0], power: 1 }); while (m.wurf) m.step(0.02); assert.strictEqual(m.ball.path.kind, 'cross'); assert.strictEqual(m.shots[0], 0); assert.ok(m.ball.path.end.z > -31);
    const w = aus(0, s, {}, 22, 28), f = { ...w.ball }; w.userKick({ kind: 'cross', x: -15, z: -25 }); while (w.wurf) w.step(0.02); assert.ok(Math.hypot(w.ball.path.end.x - f.x, w.ball.path.end.z - f.z) < 25.5);
  }
});

test('Einwurf: Der Computer wirft selbst, ohne Strich wirft auch der eigene Spieler', () => {
  for (const team of [0, 1]) for (let s = 0; s < 10; s++) { const m = aus(team, s); let n = 0; while (m.wurf && n++ < 800) m.step(0.02); assert.ok(!m.wurf && m.events.some((e) => e.type === 'kick' && e.wurf), 'geworfen'); }
});

test('Einwurf: Halbzeit beim Ausholen bringt nichts durcheinander', () => {
  const m = aus(0, 2); m.clock = m.duration / 2 - 0.1; m.half = 1; m.userKick({ kind: 'pass', x: 10, z: 0 }); for (let i = 0; i < 400; i++) { m.step(0.02); assert.ok(Number.isFinite(m.ball.x + m.ball.y + m.ball.z)); }
  assert.strictEqual(m.half, 2); assert.ok(!m.wurf);
});

test('Junge oder Mädchen: Auswahl bleibt erhalten, Unsinn wird repariert', () => {
  const s = SUT.newSave(); assert.ok(s.players.every((p) => p.figur === 'm')); s.players[2].figur = 'w'; s.players[3].figur = 'x'; delete s.players[4].figur;
  const t = SUT.fixSave(JSON.parse(JSON.stringify(s))); assert.deepStrictEqual(t.players.slice(1, 5).map((p) => p.figur), ['m', 'w', 'm', 'm']); assert.strictEqual(SUT.mySquad(t)[2].figur, 'w');
});

test('Einwurf: Mitspieler bieten sich in Wurfweite an', () => {
  for (let s = 0; s < 12; s++) for (const easy of [false, true]) { const m = aus(0, s, { easy }, s % 2 ? 22 : -22, -14 + s * 2.5), p = m.wurf.p; for (let i = 0; i < 190; i++) m.step(0.02); assert.ok(m.wurf); const n = m.team(0).filter((o) => o.i && o !== p && Math.hypot(o.x - p.x, o.z - p.z) < 14).length; assert.ok(n >= 2, `nur ${n} in der Nähe`); if (easy) assert.ok(m.waiting(), 'danach wartet das Spiel'); }
});
