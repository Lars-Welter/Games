// Start: node --test strich-und-tor/test/
const test = require('node:test');
const assert = require('node:assert');
require('../js/sprache.js');
require('../js/englisch.js');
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

// Freistoß aufbauen: Mannschaft, Ort
const freekick = (seed, team, x, z, opt = {}) => {
  const m = fresh(3, seed, { auto: false, ...opt });
  while (m.phase !== 'play') m.step(0.02);
  m.restart('freekick', team, x, z); while (m.phase !== 'play') m.step(0.02);
  m.events.length = 0; return m;
};
const settle = (m) => { const log = []; for (let i = 0; i < 160 && !log.some((e) => /goal$|save|miss|post|block|corner/.test(e.type)); i++) { m.step(0.02); log.push(...m.events); m.events.length = 0; } return log; };

test('Fouls kommen vor und werden mit Freistoß oder Elfmeter fortgesetzt', () => {
  let fouls = 0, pens = 0;
  for (let seed = 0; seed < 30; seed++) {
    const { log } = play(fresh(1 + (seed % 5), seed * 13 + 7));
    fouls += log.foul || 0; pens += log.penalty || 0;
    assert.strictEqual(log.foul || 0, (log.freekick || 0) + (log.penalty || 0));
  }
  assert.ok(fouls > 40 && fouls < 210, 'Fouls ' + fouls); assert.ok(pens > 0 && pens < 25, 'Elfmeter ' + pens);
});

test('Freistoß: Die Mauer hält gerade Schüsse auf, gezirkelte kommen vorbei', () => {
  let wall = 0, past = 0, goals = 0, n = 0;
  for (const [x, z] of [[0, -14], [-8, -14], [9, -16], [12, -21], [-15, -22], [4, -8]]) for (let seed = 0; seed < 10; seed++) {
    let m = freekick(seed, 0, x, z), F = m.free; n++;
    assert.ok(F && m.players.filter((p) => p.wall).length >= 3, 'Mauer steht');
    assert.ok(m.players.filter((p) => p.wall).every((p) => Math.abs(p.x) < 23 && Math.abs(p.z) < 32), 'Mauer steht auf dem Platz');
    m.userKick({ kind: 'shot', x: F.side * 1.6, y: 1.2, z: -32, dev: null, power: 0.5 });
    if (settle(m).some((e) => e.type === 'block' && e.wall)) wall++;
    m = freekick(seed, 0, x, z); F = m.free;
    // Kurve außen um die Mauer ins kurze Eck
    const tx = F.side * 2.8, dx = tx - x, dz = -32 - z, l = Math.hypot(dx, dz), off = ((F.cx - x) * -dz + (F.cz - z) * dx) / l, t = ((F.cx - x) * dx + (F.cz - z) * dz) / (l * l);
    const c = [off + F.half + 0.7, off - F.half - 0.7].map((o) => o / Math.sin(Math.PI * t)).sort((a, b) => Math.abs(a) - Math.abs(b))[0];
    m.userKick({ kind: 'shot', x: tx, y: 1.8, z: -32, dev: Array.from({ length: 15 }, (_, i) => c * Math.sin((Math.PI * i) / 14)), power: 0.5 });
    const log = settle(m); if (!log.some((e) => e.type === 'block' && e.wall)) past++;
    if (log.some((e) => e.type === 'goal')) { goals++; assert.ok(log.find((e) => e.type === 'goal').free, 'zählt als Freistoßtor'); }
  }
  assert.ok(wall >= n * 0.8, `gerade in die Mauer ${wall}/${n}`); assert.ok(past >= n * 0.9, `vorbei ${past}/${n}`); assert.ok(goals > n * 0.25 && goals < n * 0.9, `Tore ${goals}/${n}`);
});

test('Freistöße des Computers sind gefährlich, aber zu halten', () => {
  let goals = 0, n = 0;
  for (let seed = 0; seed < 60; seed++) { const m = freekick(seed, 1, [0, -9, 12][seed % 3], [15, 18, 21][seed % 3]); for (let i = 0; i < 260 && !m.events.some((e) => e.type === 'goal'); i++) m.step(0.02); n++; if (m.events.some((e) => e.type === 'goal')) goals++; }
  assert.ok(goals > n * 0.05 && goals < n * 0.55, `${goals}/${n}`);
});

test('Elfmeter im Spiel: Tor zählt, danach geht es normal weiter', () => {
  let goals = 0, misses = 0;
  for (let seed = 0; seed < 24; seed++) {
    const team = seed % 2, m = fresh(3, seed + 70, { auto: false });
    while (m.phase !== 'play') m.step(0.02);
    m.restart('penalty', team, 0, team ? 24 : -24); while (!m.pen) m.step(0.02);
    let t = 0; while (m.pen && t < 60) { m.step(0.02); t += 0.02; if (m.pen && m.pen.turn === 0 && m.pen.state === 'aim') m.userKick({ kind: 'shot', x: 2.5, y: 1, z: -32, power: 0.5 }); }
    assert.ok(!m.pen, 'Elfmeter ist vorbei'); const s = m.score[0] + m.score[1]; assert.ok(s <= 1); if (s) { goals++; assert.strictEqual(m.score[team], 1); } else misses++;
    for (let i = 0; i < 200; i++) m.step(0.02);
    assert.strictEqual(m.phase, 'play');
  }
  assert.ok(goals > 5 && misses > 0, goals + ' Tore, ' + misses + ' vergeben');
});

test('Elfmeterschießen zu zweit: beide zielen aufs selbe Tor, am Ende gewinnt einer', () => {
  const wins = [0, 0];
  for (let seed = 0; seed < 30; seed++) {
    const r = SUT.prng(seed + 5), m = fresh(3, seed, { auto: false, duel: true }); let t = 0;
    while (m.phase !== 'end' && t < 400) {
      m.step(1 / 30); t += 1 / 30; m.events.length = 0;
      if (m.pen.state === 'hide') { assert.ok(!m.canDraw()); m.duelDive((r() - 0.5) * 8, r() * 2.5); }
      else if (m.pen.state === 'aim') { assert.ok(m.ball.z < 0 && m.pen.keeper.z < -31, 'immer am selben Tor'); m.userKick({ kind: 'shot', x: (r() - 0.5) * 9, y: 0.3 + r() * 2.6, z: -32, power: 0.5 }); }
    }
    assert.strictEqual(m.phase, 'end'); wins[m.winner()]++;
  }
  assert.ok(wins[0] > 4 && wins[1] > 4, wins.join(':'));
});

test('Wetter: Pässe sind bei Regen schneller und im Schnee langsamer', () => {
  const time = (weather) => { let s = 0; for (let seed = 0; seed < 20; seed++) { const m = fresh(1, seed, { auto: false, weather }); while (m.phase !== 'play') m.step(0.02); m.userKick({ kind: 'pass', x: -10, z: 8 }); s += m.ball.path.T; } return s; };
  assert.ok(time('regen') < time('abend') && time('abend') < time('schnee'));
  for (const w of SUT.WEATHER) for (let seed = 0; seed < 3; seed++) { const m = fresh(3, seed + 9, { weather: w.id }); const { t } = play(m); assert.ok(t < 345, w.id + ' ' + t); }
});

test('Training und Ausrüstung kommen in der Mannschaft an', () => {
  const s = SUT.newSave(), base = SUT.mySquad(s)[6].shot;
  assert.ok(s.players.every((p, i) => SUT.trainable(i).every(([k]) => p.up[k] === 0)), 'am Anfang ist nichts trainiert');
  s.players[6].up.shot = 5; s.players[0].up.def = 2; s.look = { cheer: 'salto', boots: 'gold', gloves: 'rot' };
  const q = SUT.mySquad(SUT.fixSave(JSON.parse(JSON.stringify(s))));
  assert.strictEqual(q[6].shot, base + 15); assert.strictEqual(q[6].cheer, 'salto'); assert.ok(q[6].boots && q[0].gloves); assert.strictEqual(q[0].def, SUT.BASE_STATS[0].def + 6);
  const bad = SUT.fixSave({ v: 1, players: [{ up: { def: 99, shot: 'x' } }], look: { cheer: 'gibtsnicht' }, league: { teams: 3 }, daily: 5, duel: 7 });
  assert.strictEqual(bad.players[0].up.def, SUT.TRAIN_PRICE.length); assert.strictEqual(bad.look.cheer, 'sprung'); assert.strictEqual(bad.league, null); assert.strictEqual(bad.duel.length, 2);
});

test('Liga: jeder spielt gegen jeden, Tabelle, Auf- und Abstieg', () => {
  const r = SUT.prng(3), lg = SUT.newLeague(0, 1, r), seen = new Set(), pairs = new Set();
  assert.strictEqual(new Set(lg.teams).size, 8);
  while (lg.state === 'running') { for (const p of SUT.leagueRound(lg, lg.round)) pairs.add(p.slice().sort().join()); const o = SUT.leagueOpponent(lg); assert.notStrictEqual(o, 'me'); seen.add(o); SUT.leagueAdvance(lg, 3, 0, r); }
  assert.strictEqual(seen.size, 7); assert.strictEqual(pairs.size, 28);
  const t = SUT.leagueTable(lg); assert.strictEqual(t[0].id, 'me'); assert.strictEqual(t[0].points, 21); assert.ok(t.every((x) => x.played === 7));
  assert.strictEqual(lg.place, 1); assert.strictEqual(SUT.leagueNext(lg), 1);
  const down = SUT.newLeague(2, 1, r); while (down.state === 'running') SUT.leagueAdvance(down, 0, 5, r);
  assert.strictEqual(SUT.leagueNext(down), 1);
  assert.ok(SUT.fixSave({ v: 1, league: JSON.parse(JSON.stringify(lg)) }).league);
});

test('Tagesaufgaben: am selben Tag gleich, zählen einmal', () => {
  const a = SUT.dailyFor('2026-12-30'), b = SUT.dailyFor('2026-12-30'); assert.deepStrictEqual(a, b); assert.strictEqual(new Set(a.ids).size, 3);
  const all = new Set(); for (let i = 1; i < 60; i++) SUT.dailyFor('2027-01-' + i).ids.forEach((x) => all.add(x)); assert.strictEqual(all.size, SUT.TASKS.length);
  const t = SUT.TASKS.find((x) => x.id === a.ids[0]); let done = 0; for (let i = 0; i < t.n + 5; i++) done += SUT.dailyCount(a, t.key).length; assert.strictEqual(done, 1);
});
