// Start: node --test strich-und-tor/test/
const test = require('node:test');
const assert = require('node:assert');
require('../js/daten.js');
require('../js/spiel.js');
const SUT = globalThis.SUT;

const fresh = (strength, seed, opt = {}) => {
  const team = SUT.TEAMS.find((t) => t.strength === strength);
  return new SUT.Match({ squads: [SUT.mySquad(SUT.newSave()), SUT.opponentSquad(team)], strength: [3, strength], auto: true, rand: SUT.prng(seed), ...opt });
};
const finite = (m) => m.players.every((p) => Number.isFinite(p.x + p.z + p.y + p.heading + p.stamina)) && Number.isFinite(m.ball.x + m.ball.y + m.ball.z);
const play = (m, max = 900) => {
  let t = 0;
  const log = {};
  while (m.phase !== 'end' && t < max) {
    m.step(1 / 30); t += 1 / 30;
    assert.ok(finite(m), 'keine ungültigen Positionen');
    for (const e of m.events) log[e.type] = (log[e.type] || 0) + 1;
    m.events.length = 0;
  }
  assert.strictEqual(m.phase, 'end', 'Spiel endet');
  return { t, log };
};

test('Spiele enden, dauern 3 bis 5 Minuten und bleiben im Rahmen', () => {
  for (let s = 1; s <= 5; s++) for (let seed = 0; seed < 8; seed++) {
    const m = fresh(s, seed * 97 + s);
    const { t } = play(m);
    assert.ok(t > 180 && t < 345, 'Dauer ' + t);
    assert.ok(m.score[0] + m.score[1] < 20, 'Ergebnis ' + m.score);
  }
});

test('Pokalspiele haben immer einen Sieger', () => {
  let pens = 0;
  for (let seed = 0; seed < 40; seed++) {
    const m = fresh(3, seed + 500, { cup: true, duration: 40 });
    play(m);
    assert.notStrictEqual(m.winner(), -1);
    if (m.pen) { pens++; assert.notStrictEqual(m.pen.result[0], m.pen.result[1]); }
  }
  assert.ok(pens > 3, 'Elfmeterschießen kommt vor');
});

test('höchstens fünf Wechsel, ausgewechselte Spieler kommen nicht zurück', () => {
  const m = fresh(2, 1);
  const first = m.players[6].data.name;
  assert.ok(m.substitute(0, 6, 4));
  assert.ok(!m.substitute(0, 5, 4), first + ' darf nicht zurück');
  for (let i = 0; i < 4; i++) assert.ok(m.substitute(0, i, i));
  assert.strictEqual(m.subsLeft[0], 0);
  assert.ok(!m.substitute(0, 5, 0));
});

test('Schuss durch ein Belohnungsziel bringt Münzen', () => {
  const m = fresh(1, 3);
  while (m.phase !== 'play') m.step(0.02);
  const ring = m.rings[0];
  m.goal(0, { x: ring.x, y: ring.y, z: -32 }, m.players[6]);
  assert.strictEqual(m.coins, ring.value);
  assert.strictEqual(m.score[0], 1);
});

test('gezeichneter Pass kommt beim Mitspieler an', () => {
  let ok = 0;
  for (let seed = 0; seed < 30; seed++) {
    const m = fresh(1, seed, { auto: false });
    while (m.phase !== 'play') m.step(0.02);
    const to = m.players[4];
    assert.ok(m.userKick({ kind: 'pass', x: to.x, z: to.z, dev: [0, 0.3, 0.5, 0.3, 0] }));
    for (let i = 0; i < 100 && !m.ball.owner; i++) m.step(0.02);
    if (m.ball.owner === to) ok++;
  }
  assert.ok(ok >= 27, ok + '/30');
});

test('Turnier: Niederlage heißt raus, vier Siege heißen Pokal', () => {
  const r = SUT.prng(5);
  const cup = SUT.newCup(r);
  assert.strictEqual(new Set(cup.rounds[0]).size, 16);
  for (let i = 0; i < 4; i++) { assert.strictEqual(cup.state, 'running'); SUT.cupAdvance(cup, 2, 1, null, true, r); }
  assert.strictEqual(cup.state, 'won');
  const lost = SUT.cupAdvance(SUT.newCup(r), 0, 1, null, false, r);
  assert.strictEqual(lost.state, 'out');
});

test('alte oder kaputte Spielstände werden repariert', () => {
  assert.strictEqual(SUT.fixSave(null).coins, 0);
  const s = SUT.fixSave({ v: 1, coins: '1500', team: { name: 'X' }, players: [{ name: 'Y' }] });
  assert.strictEqual(s.coins, 1500);
  assert.strictEqual(s.players.length, 12);
  assert.ok(s.team.kit.design);
});

test('wilde Eingaben bringen das Spiel nicht durcheinander', () => {
  for (let seed = 0; seed < 25; seed++) {
    const r = SUT.prng(seed + 900), m = fresh(1 + (seed % 5), seed, { auto: false, cup: seed % 2 === 0, duration: 60 });
    let t = 0;
    while (m.phase !== 'end' && t < 900) {
      m.step(1 / 30); t += 1 / 30; m.events.length = 0;
      if (r() < 0.06) {
        const goal = r() < 0.4, dev = Array.from({ length: 15 }, () => (r() - 0.5) * 10);
        if (m.pen && m.pen.turn === 1) m.userDive((r() - 0.5) * 12, r() * 4);
        else if (m.canDraw()) m.userKick(goal || m.pen ? { kind: 'shot', x: (r() - 0.5) * 9, y: r() * 4, z: -32, dev, power: r() } : { kind: r() < 0.5 ? 'pass' : 'cross', x: (r() - 0.5) * 40, y: 0, z: (r() - 0.5) * 62, dev, power: r() });
        else m.userPress();
      }
      if (r() < 0.002) m.substitute(0, Math.floor(r() * 7), Math.floor(r() * 5));
      assert.ok(finite(m), 'keine ungültigen Positionen');
      assert.ok(m.players.every((p) => Math.abs(p.x) < 30 && Math.abs(p.z) < 42), 'alle bleiben am Platz');
    }
    assert.strictEqual(m.phase, 'end', 'Spiel endet auch bei Unsinn, Durchgang ' + seed + ' ' + m.phase + ' ' + JSON.stringify(m.pen && m.pen.state));
  }
});

test('auch ohne eine einzige Eingabe endet ein Spiel', () => {
  for (let seed = 0; seed < 6; seed++) {
    const m = fresh(1 + (seed % 5), seed + 40, { auto: false, cup: seed > 2 });
    let t = 0;
    while (m.phase !== 'end' && t < 1200) { m.step(1 / 30); t += 1 / 30; m.events.length = 0; }
    assert.strictEqual(m.phase, 'end', m.phase + ' ' + t);
  }
});
