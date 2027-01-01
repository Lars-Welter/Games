// Einfacher Modus, Münzen und Vereinsausbau. Start: node --test strich-und-tor/test/
const test = require('node:test');
const assert = require('node:assert');
require('../js/sprache.js');
require('../js/englisch.js');
require('../js/daten.js');
require('../js/spiel.js');
const SUT = globalThis.SUT;

const match = (strength, seed, opt = {}) => new SUT.Match({ squads: [SUT.mySquad(SUT.newSave()), SUT.opponentSquad(SUT.TEAMS.find((t) => t.strength === strength))], strength: [3, strength], rand: SUT.prng(seed), easy: true, ...opt });
const run = (m, n, log) => { for (let i = 0; i < n; i++) { m.step(0.02); if (log) log.push(...m.events); m.events.length = 0; } };
const snap = (m) => JSON.stringify([m.clock, m.ball.x, m.ball.z, m.score, m.players.map((p) => [p.x, p.z, p.stamina])]);
const mate = (m) => { const b = m.ball; return m.team(0).filter((p) => p.i && p !== b.owner).map((p) => ({ p, s: Math.min(3, m.lane(b, p, 1)) * 2 - p.z * 0.12 - Math.abs(Math.hypot(p.x - b.x, p.z - b.z) - 11) * 0.15 })).sort((a, c) => c.s - a.s)[0].p; };

// Ein ruhiger Mensch: wartet, spielt den freien Mann an, schießt in Tornähe
function human(m, r, think = 60) {
  const log = []; let t = 0, waits = 0;
  while (m.phase !== 'end' && t < 2400) {
    m.step(1 / 30); t += 1 / 30; log.push(...m.events); m.events.length = 0;
    if (m.pen) { if (m.pen.turn === 0 && m.pen.state === 'aim') m.userKick({ kind: 'shot', x: (r() - 0.5) * 7, y: r() * 2, z: -32, power: 0.5 }); else m.userDive((r() - 0.5) * 6, r() * 2); continue; }
    if (!m.waiting()) continue;
    const before = snap(m); for (let i = 0; i < think; i++) m.step(1 / 30); assert.strictEqual(snap(m), before, 'beim Warten bewegt sich nichts'); waits++;
    const b = m.ball;
    if (b.z < -14 || m.free) m.userKick({ kind: 'shot', x: (r() - 0.5) * 7, y: 0.3 + r() * 2.2, z: -32, dev: null, power: 0.6 });
    else if (r() < 0.2 && m.userRun()) continue;
    else { const q = mate(m), D = Math.hypot(q.x - b.x, q.z - b.z); m.userKick({ kind: D > 17 ? 'cross' : 'pass', x: q.x + (r() - 0.5) * 1.5, z: q.z + (r() - 0.5) * 1.5 }); }
  }
  assert.strictEqual(m.phase, 'end'); return { t, log, waits };
}

test('Einfacher Modus: Das Spiel steht, bis der Strich kommt, und läuft dann weiter', () => {
  const m = match(3, 1); run(m, 100); assert.ok(m.waiting(), 'beim Anstoß');
  const a = snap(m); run(m, 3000); assert.strictEqual(snap(m), a, 'auch nach einer Minute steht alles');
  assert.ok(m.canDraw()); const q = m.players[4]; assert.ok(m.userKick({ kind: 'pass', x: q.x, z: q.z })); assert.ok(!m.waiting()); run(m, 40); assert.notStrictEqual(snap(m), a);
  for (let i = 0; i < 400 && !m.waiting(); i++) run(m, 1);
  if (m.waiting()) { const c = m.clock; assert.ok(m.userRun()); run(m, 30); assert.ok(m.clock > c, 'Weiterlaufen lässt die Zeit laufen'); }
});

test('Normaler Modus wartet nie', () => { const m = match(3, 1, { easy: false }); for (let i = 0; i < 3000; i++) { run(m, 1); assert.ok(!m.waiting()); } assert.ok(m.clock > 30); });

test('Einfache Spiele gehen zu Ende und sind gut zu gewinnen', () => {
  const res = []; let wins = 0, n = 0;
  for (let s = 1; s <= 5; s++) { let g = [0, 0], w = 0, k = 0, c = 0; for (let seed = 0; seed < 8; seed++) { const m = match(s, seed * 31 + s, { duration: 200, cup: seed % 2 === 0 }), h = human(m, SUT.prng(seed + 77), 3); g[0] += m.score[0]; g[1] += m.score[1]; k += h.waits; c += m.coins; if (m.winner() === 0) w++; n++; } wins += w; res.push(`Stärke ${s}: ${w}/8 Siege, Tore ${g[0] / 8}:${g[1] / 8}, ${k / 8} Striche, ${c / 8} Münzen durch Ziele`); }
  console.log(res.join('\n')); assert.ok(wins > n * 0.5, wins + '/' + n);
});

test('Abrechnung: Siege lohnen sich, auch verlorene Spiele bringen etwas', () => {
  const sum = (o) => SUT.matchPay({ strength: 3, goals: 0, against: 1, ...o }).reduce((s, r) => s + r.coins, 0);
  assert.strictEqual(sum({ result: 1 }), 300); assert.strictEqual(sum({ result: -1, goals: 1 }), 800); assert.strictEqual(sum({ result: 0, goals: 2 }), 2000);
  assert.strictEqual(sum({ result: 0, goals: 2, against: 0, streak: 3 }), 3000);
  assert.strictEqual(sum({ result: 0, goals: 2, club: { sponsor: 5, stadion: 2 } }), 3450);
  assert.strictEqual(sum({ result: 0, goals: 99, streak: 99 }), 1000 + 2000 + 600 + 1000);
});

test('Ausbau: größere Ziele bleiben im Tor, Kraftraum und Dribbling wirken', () => {
  const { GW, GH } = SUT.FIELD;
  for (let l = 0; l <= 5; l++) for (let s = 0; s < 60; s++) for (const r of match(1, s, { club: { ziele: l } }).rings) assert.ok(Math.abs(r.x) + r.r <= GW + 0.01 && r.y - r.r >= 0 && r.y + r.r <= GH + 0.01, JSON.stringify(r));
  const tired = (club) => { let s = 0; for (let k = 0; k < 4; k++) { const m = match(3, k, { easy: false, auto: true, club, duration: 120 }); while (m.phase !== 'end') run(m, 1); s += m.team(0).reduce((q, p) => q + p.stamina, 0); } return s; };
  assert.ok(tired({ kraft: 5 }) > tired({}) * 1.1);
  const s = SUT.newSave(), lost = (up) => { let c = 0; s.players.forEach((p, i) => { if (i % 7) p.up.drib = up; }); for (let k = 0; k < 8; k++) { const m = new SUT.Match({ squads: [SUT.mySquad(s), SUT.opponentSquad(SUT.TEAMS[7])], strength: [3, 3], rand: SUT.prng(k + 3), auto: true }); const log = []; while (m.phase !== 'end') run(m, 1, log); c += log.filter((e) => e.type === 'tackle' && e.team === 1).length; } return c; };
  const a = lost(0), b = lost(8); assert.ok(b < a, `Ballverluste ${a} und mit Dribbling ${b}`);
});

test('Spielstand: neue Felder werden ergänzt und begrenzt', () => {
  const old = SUT.newSave(); for (const k of ['club', 'easy', 'gift']) delete old[k]; old.players.forEach((p) => (p.up = { def: 5 })); delete old.stats.streak;
  const s = SUT.fixSave(JSON.parse(JSON.stringify(old))); assert.strictEqual(s.easy, false); assert.strictEqual(s.gift, ''); assert.strictEqual(s.stats.streak, 0); assert.ok(SUT.CLUB.every((c) => s.club[c.id] === 0));
  assert.strictEqual(s.players[6].up.def, 5); assert.strictEqual(s.players[6].up.drib, 0); assert.strictEqual(SUT.fixSave({ v: 1, club: { sponsor: 99, ziele: -3 } }).club.sponsor, 5);
});
