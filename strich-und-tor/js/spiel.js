// Spiellogik ohne Grafik: Laufwege, Pässe, Schüsse, Torwart, Standards, Elfmeterschießen.
// Koordinaten in Metern. x nach rechts, y nach oben, z zur eigenen Seite.
// Mannschaft 0 (der Mensch) greift in Richtung -z an, Mannschaft 1 in Richtung +z.
(function (root) {
  const SUT = (root.SUT = root.SUT || {});
  const W = 22, L = 32, GW = 4, GH = 2.9, WURF = 0.34, WEIT = 24; // Ausholen in Sekunden, weitester Einwurf in Metern
  SUT.FIELD = { W, L, GW, GH };

  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const lerp = (a, b, t) => a + (b - a) * t;
  const hyp = Math.hypot;
  const dist = (a, b) => hyp(a.x - b.x, a.z - b.z);

  // Grundordnung 1-2-3-1: x und Tiefe (0 = eigenes Tor, 1 = gegnerisches Tor)
  const FORM = [[0, 0.02], [-8.5, 0.22], [8.5, 0.22], [-15, 0.48], [0, 0.42], [15, 0.48], [0, 0.72]];

  class Match {
    constructor({ squads, strength = [3, 3], duration = 240, cup = false, auto = false, weather = 'abend', duel = false, drill = false, easy = false, club = {}, rand = Math.random }) {
      this.rand = rand;
      this.cup = cup;
      this.auto = auto; // true: auch Mannschaft 0 wird vom Computer gespielt (nur für Tests)
      this.duration = duration;
      this.easy = easy; // einfacher Modus: Das Spiel steht, solange die eigene Mannschaft den Ball hat
      this.runT = 0;
      this.club = club; // Ausbaustufen des eigenen Vereins
      this.strength = strength;
      this.wx = SUT.weather(weather);
      this.duel = duel; // Elfmeterschießen zu zweit an einem Gerät
      this.score = [0, 0];
      this.clock = 0;
      this.half = 1;
      this.events = [];
      this.subsLeft = [5, 5];
      this.coins = 0;
      this.targetsHit = 0;
      this.pressT = 0;
      this.pressCd = 0;
      this.queued = null;
      this.combo = 0; // Pässe in Folge: Ab fünf wird der nächste Schuss ein Feuerschuss
      this.passes = [0, 0]; this.passOk = [0, 0]; this.posts = 0; this.fires = 0; this.perf = new Map();
      this.shots = [0, 0];
      this.poss = [0, 0];
      this.bench = [squads[0].slice(7), squads[1].slice(7)];
      this.players = [];
      for (let t = 0; t < 2; t++) for (let i = 0; i < 7; i++) this.players.push(this.makePlayer(t, i, squads[t][i]));
      this.ball = { x: 0, y: 0.2, z: 0, vx: 0, vy: 0, vz: 0, owner: null, path: null, lastTeam: 0, noPick: 0, lastKicker: null };
      this.rings = [];
      ['gold', 'silber', 'bronze'].forEach((k) => this.rings.push(this.makeRing(k)));
      this.kickoffTeam = 0;
      this.kickoff(0);
      if (duel) this.startShootout();
      if (drill) this.startDrill();
    }

    makePlayer(team, i, data) {
      return { team, i, data, x: 0, z: 0, vx: 0, vz: 0, y: 0, heading: team ? 0 : Math.PI, stamina: 1, stun: 0, act: null, tackleCd: 0, hold: 0, think: this.rand() * 0.5, tx: 0, tz: 0 };
    }
    team(t) { return this.players.slice(t * 7, t * 7 + 7); }
    keeper(t) { return this.players[t * 7]; }
    dir(t) { return t === 0 || this.duel ? -1 : 1; } // zu zweit schießen beide aufs selbe Tor
    ev(type, o) { this.events.push({ type, ...o }); }
    get hot() { return this.combo >= 5; }
    // Was jeder Einzelne leistet, für den Spieler des Spiels
    note(p, k) { const d = p.data || p; if (!this.perf.has(d)) this.perf.set(d, { team: p.team, goal: 0, assist: 0, pass: 0, steal: 0, save: 0 }); this.perf.get(d)[k]++; }
    bestPlayer() {
      let best = null, bs = 0;
      for (const [data, n] of this.perf) { if (n.team !== 0) continue; const s = n.goal * 4 + n.assist * 2.5 + n.save * 1.3 + n.steal * 0.5 + n.pass * 0.12; if (s > bs) { bs = s; best = { data, ...n }; } }
      return best;
    }
    homePos(p) {
      const f = FORM[p.i], d = this.dir(p.team);
      return { x: p.team === 0 ? f[0] : -f[0], z: d * (f[1] * 2 * L - L) };
    }

    // ---------- Belohnungsziele im gegnerischen Tor ----------
    makeRing(kind) {
      const r = this.rand, side = r() < 0.5 ? -1 : 1;
      let o;
      for (let n = 0; n < 12; n++) {
        const big = 1 + 0.07 * (this.club.ziele || 0), R = { gold: 0.48, silber: 0.55, bronze: 0.66 }[kind] * big;
        if (kind === 'gold') o = { x: side * (GW - 0.14 - R), y: GH - 0.14 - R, r: R, value: 1000 };
        else if (kind === 'silber') o = { x: (r() < 0.5 ? -1 : 1) * (GW - 0.2 - R - r() * 0.4), y: 0.07 + R + r() * 0.3, r: R, value: 500 };
        else o = { x: (r() - 0.5) * 3.4, y: Math.min(0.14 + R + r() * 1.1, GH - 0.06 - R), r: R, value: 200 };
        if (this.rings.every((q) => q.kind === kind || hyp(q.x - o.x, q.y - o.y) > q.r + o.r + 0.1)) break;
      }
      return { kind, ...o };
    }

    // ---------- Anstoß und Standards ----------
    kickoff(team) {
      this.inNet = 0; this.free = null;
      for (const p of this.players) {
        const h = this.homePos(p), d = this.dir(p.team); p.wall = false;
        p.x = h.x; p.z = h.z;
        if (p.z * d > -2.5) p.z = -d * (p.i === 6 ? 5 : 6.5);
        p.vx = p.vz = p.y = 0; p.stun = 0; p.act = null; p.heading = d > 0 ? 0 : Math.PI;
      }
      const st = this.players[team * 7 + 6], zm = this.players[team * 7 + 4], d = this.dir(team);
      st.x = 0; st.z = -d * 0.7;
      zm.x = 2.5; zm.z = -d * 7;
      this.combo = 0;
      this.setBall(0, 0.2, 0);
      this.give(st, true);
      this.phase = 'kickoff';
      this.phaseT = 1.3;
      this.queued = null;
    }
    setBall(x, y, z) { this.wurf = null; Object.assign(this.ball, { x, y, z, vx: 0, vy: 0, vz: 0, owner: null, path: null, noPick: 0 }); }

    give(p, setPiece) {
      const b = this.ball;
      const prev = b.lastTeam;
      b.owner = p; b.path = null; b.vx = b.vy = b.vz = 0; b.y = 0.2; this.wurf = null;
      if (p.team) this.combo = 0;
      p.from = this.passer || null; p.fromT = this.clock;
      b.lastTeam = p.team; p.hold = 0; p.think = 0.35 + this.rand() * 0.35;
      this.setPiece = setPiece ? p : null;
      if (p.team !== 0) this.queued = null;
      if (prev !== p.team && !setPiece) this.ev('possession', { team: p.team });
    }

    restart(kind, team, x, z) {
      const d = this.dir(team);
      let taker;
      if (kind === 'goalkick') {
        taker = this.keeper(team);
        x = 0; z = -d * (L - 3);
      } else {
        const cand = this.team(team).slice(1).filter((p) => (kind === 'corner' ? p.i === 3 || p.i === 5 || p.i === 4 : true));
        taker = cand.sort((a, b) => hyp(a.x - x, a.z - z) - hyp(b.x - x, b.z - z))[0];
        if (kind === 'freekick' && this.shootable(team, x, z)) taker = cand.sort((a, b) => b.data.shot - a.data.shot)[0];
      }
      this.phase = 'restart';
      this.phaseT = kind === 'freekick' || kind === 'penalty' ? 1.5 : 1.0; this.free = null;
      this.pending = { kind, team, taker, x, z };
      // Beim Einwurf laufen drei Mitspieler in die Nähe und bieten sich an
      if (kind === 'throwin') {
        const s = -Math.sign(x), frei = this.team(team).filter((p) => p.i && p !== taker); this.offer = new Map();
        for (const [ox, oz] of [[10, 0.5], [6.5, 7.5], [5.5, -6.5]]) { const q = { x: x + s * ox, z: clamp(z + d * oz, -L + 3, L - 3) }, p = frei.sort((a, c) => dist(a, q) - dist(c, q)).shift(); if (p) this.offer.set(p, q); }
      }
      this.queued = null;
      this.ball.owner = null; this.ball.path = null;
      this.ev(kind, { team });
    }
    doRestart() {
      const { kind, team, taker, x, z } = this.pending;
      if (kind === 'penalty') return this.startPenalty(team);
      for (const p of this.players) p.wall = false;
      taker.x = x + (kind === 'goalkick' ? 0 : Math.sign(x) * 0.5);
      taker.z = z; taker.vx = taker.vz = 0; taker.stun = 0; taker.act = null; taker.y = 0;
      if (kind === 'corner') {
        // Beide Mannschaften in den Strafraum stellen
        const s = Math.sign(z), spots = [[-3, 6], [3.2, 7], [0.5, 10], [-6, 11], [6, 12]];
        this.team(team).filter((p) => p.i && p !== taker).forEach((p, n) => { p.x = spots[n][0]; p.z = s * (L - spots[n][1]); p.vx = p.vz = 0; });
        this.team(1 - team).filter((p) => p.i).forEach((p, n) => { const q = spots[n % 5]; p.x = q[0] + (n < 5 ? 1.5 : -6); p.z = s * (L - q[1] + 1.8); p.vx = p.vz = 0; });
        const k = this.keeper(1 - team); k.x = 0; k.z = s * (L - 1);
      } else if (kind === 'freekick' && this.shootable(team, x, z)) {
        this.setFree(team, taker, x, z);
      } else {
        for (const o of this.team(1 - team)) {
          const dd = dist(o, taker);
          if (o.i && dd < 5) { o.z += this.dir(team) * (5 - dd); o.z = clamp(o.z, -L + 1, L - 1); }
        }
      }
      this.setBall(x, 0.2, z);
      this.give(taker, true);
      taker.heading = this.free ? Math.atan2(x - taker.x, z - taker.z) : Math.atan2(-x, kind === 'corner' ? 0 : this.dir(team) * 6);
      // Einwurf: Der Ball liegt in beiden Händen über dem Kopf, bis geworfen wird
      if (kind === 'throwin') { this.wurf = { p: taker, t: -1, spec: null }; this.holdHigh(); }
      this.phase = 'play';
    }

    // ---------- Fouls und Freistöße ----------
    shootable(team, x, z) { const d = this.dir(team); return z * d > 0 && hyp(x, z - d * L) < 27; }
    foul(by, on) {
      const team = on.team, d = this.dir(team), box = Math.abs(on.x) < 11 && on.z * d > L - 12;
      on.stun = 1.1; on.act = { type: 'trip', t: 0, dur: 1 }; on.vx *= 0.3; on.vz *= 0.3; by.stun = 0.8;
      this.ev('foul', { team: by.team, name: by.data.name, penalty: box, direct: !box && this.shootable(team, on.x, on.z) });
      this.restart(box ? 'penalty' : 'freekick', team, clamp(on.x, -W + 0.6, W - 0.6), clamp(on.z, -L + 2, L - 2));
    }
    // Freistoß in Tornähe: Mauer vor den Ball, die anderen verteilen sich im Strafraum
    setFree(team, taker, x, z) {
      const d = this.dir(team), gz = d * L, side = Math.abs(x) < 1.5 ? (this.rand() < 0.5 ? -1 : 1) : Math.sign(x), D = hyp(x, z - gz);
      const ax = side * GW * 0.42 - x, az = gz - z, l = hyp(ax, az), ux = ax / l, uz = az / l, n = D < 21 ? 4 : 3, cx = x + ux * 6, cz = z + uz * 6;
      const def = this.team(1 - team), att = this.team(team).filter((p) => p.i && p !== taker);
      [6, 4, 3, 5].slice(0, n).forEach((i, k) => { const p = def[i], o = (k - (n - 1) / 2) * 0.78; Object.assign(p, { x: cx - uz * o, z: cz + ux * o, vx: 0, vz: 0, stun: 0, act: null, wall: true, heading: Math.atan2(-ux, -uz) }); });
      const spots = [[-side * 6.5, 7], [side * 8.5, 7.5], [-side * 2.5, 9], [-side * 9, 11], [side * 11, 13]].map(([sx, sz]) => ({ x: sx, z: d * (L - Math.min(sz, Math.max(4, D - 5))) }));
      att.forEach((p, k) => { const q = spots[k]; p.x = q.x; p.z = q.z; p.vx = p.vz = 0; });
      def.filter((p) => p.i && !p.wall).forEach((p, k) => { p.x = spots[k].x * 0.92; p.z = spots[k].z + d * 1.1; p.vx = p.vz = 0; });
      const k = def[0]; k.x = -side * 0.1; k.z = d * (L - 0.7); k.vx = k.vz = 0; k.act = null; k.stun = 0;
      taker.x = x - ux * 1.1 - uz * 0.35 * this.dir(team); taker.z = z - uz * 1.1; taker.act = null;
      this.free = { team, x, z, side, ux, uz, cx, cz, half: (n - 1) * 0.39 + 0.55, taker };
    }

    // ---------- Einwurf ----------
    // Nahe der Seitenlinie spitzelt der Verteidiger den Ball oft nur ins Aus
    poke(o) {
      const b = this.ball, s = Math.sign(b.x); if (Math.abs(b.x) < W - 9 || this.rand() > 0.45) return false;
      const t = (W + 0.6 - Math.abs(b.x)) / 9; b.owner = null; b.path = null; this.queued = null; b.lastTeam = o.team; b.noPick = t + 0.3; b.vx = s * 11; b.vz = (this.rand() - 0.5) * 7; b.vy = 1.5; o.stun = Math.max(o.stun, 0.35);
      return true;
    }
    // u < 0: Ball über dem Kopf, 0 bis 1: ausholen hinter den Kopf und nach vorn bringen
    holdHigh() {
      const { p, t } = this.wurf, b = this.ball, u = clamp(t / WURF, 0, 1), f = t < 0 ? -0.17 : u < 0.5 ? lerp(-0.17, -0.55, u * 2) : lerp(-0.55, 0.25, u * 2 - 1);
      b.x = p.x + Math.sin(p.heading) * f; b.z = p.z + Math.cos(p.heading) * f; b.y = 2.28 - Math.max(0, -0.17 - f) * 1.25; b.vx = b.vy = b.vz = 0;
    }
    throwBall(p, spec) {
      const w = this.wurf; if (w.spec) return;
      const a = Math.atan2(spec.x - p.x, spec.z - p.z);
      w.spec = spec; w.t = 0; p.act = { type: 'throw', t: 0, dur: 0.62 }; p.heading = a;
    }

    // ---------- Schüsse, Pässe, Flanken ----------
    // spec: {kind:'pass'|'cross'|'shot', x, y, z, dev:[seitliche Abweichung in m], power 0..1}
    kick(p, spec) {
      const b = this.ball, d = this.dir(p.team), wurf = this.wurf && this.wurf.p === p ? this.wurf : null;
      if (wurf && wurf.t < WURF) return this.throwBall(p, spec);
      let kind = spec.kind;
      // Ein Einwurf darf nicht direkt ins Tor gehen, er kommt als hoher Ball davor an
      if (wurf && kind === 'shot') { kind = 'cross'; spec = { kind, x: clamp(spec.x, -3, 3), y: 0, z: d * (L - 5), dev: null }; }
      const from = { x: b.x, y: b.y, z: b.z };
      let end = { x: spec.x, y: spec.y || 0, z: spec.z };
      if (kind === 'shot') {
        // kleine Streuung: schlechte Schützen, müde Beine und weite Schüsse sind ungenauer
        const D = hyp(end.x - from.x, end.z - from.z);
        const s = (1.15 - p.data.shot / 100) * (0.12 + D * 0.013) * (1.5 - 0.5 * p.stamina);
        end.x += this.gauss() * s; end.y = Math.max(0.12, end.y + this.gauss() * s * 0.7);
        end.z = d * L;
      } else {
        end.x = clamp(end.x, -W + 0.6, W - 0.6); end.z = clamp(end.z, -L + 0.8, L - 0.8);
        // Zu kurze Striche (etwa weil der Ball anders ankam als gedacht): mindestens 1,5 m, und keine Flanke auf die eigenen Füße
        const D = hyp(end.x - from.x, end.z - from.z);
        if (D < 1.5) { const a = D > 0.05 ? Math.atan2(end.x - from.x, end.z - from.z) : Math.atan2(-from.x, -from.z), s = Math.abs(from.x + Math.sin(a) * 1.5) > W - 0.6 || Math.abs(from.z + Math.cos(a) * 1.5) > L - 0.8 ? -1 : 1; end.x = from.x + Math.sin(a) * 1.5 * s; end.z = from.z + Math.cos(a) * 1.5 * s; }
        if (wurf && D > WEIT) { end.x = from.x + ((end.x - from.x) * WEIT) / D; end.z = from.z + ((end.z - from.z) * WEIT) / D; }
        if (kind === 'cross' && D < 6) kind = 'pass';
      }
      const dx = end.x - from.x, dz = end.z - from.z, len = Math.max(1, hyp(dx, dz));
      const n = 24, pts = [], dev = spec.dev && spec.dev.length > 2 ? spec.dev : null;
      let maxDev = 0;
      for (let i = 0; i <= n; i++) {
        const t = i / n;
        let o = 0;
        if (dev) {
          const f = t * (dev.length - 1), k = Math.min(dev.length - 2, Math.floor(f));
          o = lerp(dev[k], dev[k + 1], f - k);
        }
        if (Math.abs(o) > Math.abs(maxDev)) maxDev = o;
        let x = from.x + dx * t + (-dz / len) * o, z = from.z + dz * t + (dx / len) * o;
        if (kind !== 'shot') { const w = wurf ? Math.max(W - 0.2, Math.abs(from.x)) : W - 0.2; x = clamp(x, -w, w); z = clamp(z, -L + 0.4, L - 0.4); }
        else if (i < n) z = d * Math.min(d * z, L - 0.05);
        let y;
        const arc = 4 * t * (1 - t);
        if (wurf) y = lerp(from.y, kind === 'pass' ? 0.3 : 0.9, t) + arc * clamp(len * 0.09, 0.25, 2.2);
        else if (kind === 'pass') y = 0.2;
        else if (kind === 'cross') y = lerp(from.y, 0.9, t) + arc * clamp(len * 0.16, 2.4, 5.5);
        else y = lerp(from.y, end.y, t) + arc * (0.25 + len * 0.022);
        pts.push({ x, y, z });
      }
      const cum = [0];
      for (let i = 1; i <= n; i++) cum.push(cum[i - 1] + hyp(pts[i].x - pts[i - 1].x, pts[i].z - pts[i - 1].z));
      const total = Math.max(0.05, cum[n]), wx = this.wx, F = this.setPiece === p && this.free;
      let v0 = kind === 'pass' ? clamp(9 + total * 0.6, 11, 21) * wx.ball : kind === 'shot' ? 18 + p.data.shot * 0.07 + (spec.power || 0.5) * 4 : kind === 'cross' ? clamp(11 + total * 0.22, 14, 20) : clamp(9 + total * 0.6, 11, 21);
      if (wurf) v0 = clamp(9 + total * 0.34, 10, 16);
      const fire = kind === 'shot' && p.team === 0 && this.hot && !this.pen; if (fire) { v0 *= 1.12; this.fires++; } if (kind === 'shot') this.combo = 0;
      const v1 = wurf ? v0 * 0.9 : kind === 'shot' ? v0 * 0.92 : kind === 'cross' ? v0 * 0.85 : v0 * 0.55;
      const path = { kind, pts, cum, total, s: 0, v0, v1, team: p.team, kicker: p, end, checked: new Set([p]), T: total / ((v0 + v1) / 2), t: 0, receiver: null, maxDev, d, fire };
      if (!wurf) p.act = { type: b.y > 1.1 ? 'header' : 'kick', t: 0, dur: 0.42 };
      this.wurf = null;
      p.heading = Math.atan2(pts[3].x - from.x, pts[3].z - from.z);
      p.stun = Math.max(p.stun, 0.28);
      b.owner = null; b.path = path; b.lastTeam = p.team; b.lastKicker = p; b.noPick = 0.25;
      this.setPiece = null; this.queued = null;
      const wall = this.players.filter((q) => q.wall);
      for (const q of wall) { q.wall = false; q.stun = 0.45; q.act = { type: 'header', t: 0, dur: 0.5 }; }
      if (F && kind === 'shot') path.wall = wall;
      this.free = null;
      if (kind === 'shot') { this.lastShot = { by: p, free: !!F, cross: this.clock - (p.crossT || -99) < 2.5, dist: hyp(from.x, from.z - d * L), fire, from: p.from && this.clock - p.fromT < 5 ? p.from : null }; if (!this.pen || this.pen.single) this.shots[p.team]++; this.planSave(path); }
      else { path.receiver = this.findReceiver(path, p); this.passes[p.team]++; }
      this.ev('kick', { kind, team: p.team, power: v0 / 26, fire, wurf: !!wurf });
    }
    gauss() { return (this.rand() + this.rand() + this.rand() - 1.5) * 1.15; }

    findReceiver(path, kicker) {
      let best = null, bs = 1e9;
      for (const m of this.team(kicker.team)) {
        if (m === kicker || m.stun > 0.6) continue;
        const s = hyp(m.x + m.vx * 0.3 - path.end.x, m.z + m.vz * 0.3 - path.end.z) + (m.i === 0 ? 5 : 0);
        if (s < bs) { bs = s; best = m; }
      }
      return best;
    }

    // Der Torwart entscheidet beim Schuss, ob er den Ball erreichen kann.
    planSave(path) {
      const t = path.team, k = this.keeper(1 - t), e = path.end, d = path.d;
      const on = Math.abs(e.x) < GW && e.y < GH;
      // Punkt der Flugbahn auf Höhe des Torwarts
      let i = path.pts.findIndex((q) => q.z * d >= k.z * d);
      if (i < 1) i = path.pts.length - 1;
      const q = path.pts[i], at = path.cum[i], T = path.T * (at / path.total);
      const skill = k.data.def / 100, need = Math.abs(q.x - k.x) + Math.max(0, q.y - 1.7) * 0.9;
      const react = 0.32 - skill * 0.16 + Math.min(0.26, Math.abs(path.maxDev) * 0.06);
      const reach = 1.05 + Math.max(0, T - react) * (3.6 + skill * 3);
      const prob = clamp((path.wall ? 0.7 : 0.62) - (this.easy && t === 0 ? 0.08 : 0) - (path.fire ? 0.22 : 0) + (Math.min(reach, 3.3) - need) * 0.4, 0.06, 0.93);
      const save = on && this.rand() < prob;
      const short = save ? 1 : clamp((reach * 0.75) / Math.max(need, 0.5), 0.25, 0.8);
      path.save = { k, save, at, T, x: save ? q.x : lerp(k.x, q.x, short), y: save ? q.y : Math.min(q.y, 1.6) * short, z: k.z, x0: k.x, z0: k.z, catch: save && (need < 1.1 || this.rand() < 0.35) && this.rand() < this.wx.grip, lead: Math.min(0.5, T * 0.8) };
    }

    // ---------- Eingaben des Menschen ----------
    canDraw() {
      if (this.drill) return this.phase === 'drill' && this.drill.state === 'aim' && this.drill.t > 0.25;
      if (this.pen) return (this.duel || this.pen.turn === 0) && this.pen.state === 'aim';
      if (this.phase !== 'play' || (this.wurf && this.wurf.spec)) return false;
      const b = this.ball;
      return !!((b.owner && b.owner.team === 0) || (b.path && b.path.team === 0 && b.path.kind !== 'shot'));
    }
    userKick(spec) {
      if (this.pen) return this.penKick(spec);
      if (!this.canDraw()) return false;
      if (this.drill) return this.drillKick(spec);
      if (this.ball.owner) this.kick(this.ball.owner, spec);
      else { this.queued = spec; this.ev('queued', {}); }
      return true;
    }
    // Einfacher Modus: Wer den Ball angenommen hat, hat alle Zeit der Welt
    waiting() {
      const o = this.ball.owner;
      return !!(this.easy && !this.auto && !this.pen && !(this.wurf && this.wurf.spec) && this.phase === 'play' && o && o.team === 0 && this.runT <= 0 && (this.setPiece === o ? !this.wurf || o.hold >= 3.5 || (o.hold >= 0.6 && [...this.offer].every(([p, q]) => dist(p, q) < 1.6)) : o.hold >= 0.3));
    }
    // Kurz weiterlaufen lassen, damit sich die Mitspieler anbieten
    userRun() {
      if (!this.waiting() || this.free) return false;
      this.runT = 1.2; return true;
    }
    // Antippen bei gegnerischem Ballbesitz: der nächste Spieler attackiert
    userPress() {
      if (this.phase !== 'play' || this.pressCd > 0) return false;
      const o = this.ball.owner;
      if (!o || o.team !== 1 || this.setPiece) return false;
      const k = this.club.press || 0; this.pressT = 1.3 + k * 0.08; this.pressCd = 2.2 - k * 0.22;
      this.ev('press', {});
      return true;
    }
    substitute(team, outI, benchI) {
      if (this.subsLeft[team] <= 0 || this.phase === 'end' || this.pen || this.drill) return false;
      const p = this.players[team * 7 + outI], b = this.bench[team][benchI];
      if (!p || !b || b.used) return false;
      const out = p.data;
      p.data = b; p.stamina = 1; p.stun = 0;
      this.bench[team][benchI] = { ...out, used: true };
      this.subsLeft[team]--;
      this.ev('sub', { team, player: p, out: out.name, in: b.name });
      return true;
    }

    // ---------- Hauptschleife ----------
    // dt: Spielzeit (kann in Zeitlupe laufen), real: echte Zeit für die Uhr
    step(dt, real = dt) {
      if (this.phase === 'end') return;
      const n = Math.max(1, Math.ceil(dt / 0.02));
      for (let i = 0; i < n; i++) this.tick(dt / n, real / n);
    }
    tick(dt, real) {
      if (this.waiting()) return;
      this.runT = Math.max(0, this.runT - dt);
      this.pressT = Math.max(0, this.pressT - dt);
      this.pressCd = Math.max(0, this.pressCd - dt);
      if (this.pen) return this.penTick(dt);
      if (this.drill) return this.drillTick(dt);
      if (this.phase === 'play') {
        this.clock += real;
        const b = this.ball, t = b.owner ? b.owner.team : b.lastTeam;
        this.poss[t] += real;
        const limit = this.half === 1 ? this.duration / 2 : this.duration;
        // Abpfiff erst, wenn kein Schuss mehr in der Luft ist
        if (this.clock >= limit && !(b.path && b.path.kind === 'shot')) {
          this.clock = limit;
          if (this.half === 1) { this.phase = 'half'; this.phaseT = 2.6; this.ev('half', {}); }
          else if (this.cup && this.score[0] === this.score[1]) { this.phase = 'prepen'; this.phaseT = 2.6; this.ev('prepen', {}); }
          else { this.phase = 'end'; this.ev('end', {}); }
          return;
        }
      } else {
        this.phaseT -= dt;
        if (this.phaseT <= 0) {
          if (this.phase === 'kickoff') { this.phase = 'play'; this.ev('whistle', {}); }
          else if (this.phase === 'goal') { this.kickoff(this.kickoffTeam); }
          else if (this.phase === 'restart') this.doRestart();
          else if (this.phase === 'half') { this.half = 2; for (const p of this.players) p.stamina = Math.min(1, p.stamina + 0.12); this.kickoff(1); }
          else if (this.phase === 'prepen') { this.startShootout(); return; }
        }
      }
      this.movePlayers(dt);
      this.moveBall(dt);
      if (this.phase === 'play') this.decisions(dt);
      this.aiSubs();
    }

    movePlayers(dt) {
      const b = this.ball, play = this.phase === 'play';
      const bieten = (this.wurf ? !this.wurf.spec : this.phase === 'restart' && this.pending.kind === 'throwin') ? this.offer : null;
      const possT = b.owner ? b.owner.team : b.path ? b.path.team : b.lastTeam;
      const bx = b.x + clamp(b.vx * 0.5, -4, 4), bz = b.z + clamp(b.vz * 0.5, -4, 4);
      // Rangfolge zum Ball je Mannschaft
      const rank = [0, 1].map((t) => this.team(t).slice(1).filter((p) => p.stun < 0.5).sort((a, c) => hyp(a.x - bx, a.z - bz) - hyp(c.x - bx, c.z - bz)));
      for (const p of this.players) {
        p.tackleCd = Math.max(0, p.tackleCd - dt);
        if (p.act) { p.act.t += dt; if (p.act.t >= p.act.dur) p.act = null; }
        if (p.act && p.act.type === 'dive') { this.diveMove(p, dt); continue; }
        if (p.y > 0) p.y = Math.max(0, p.y - dt * 4);
        let tx = p.x, tz = p.z, sp = 0;
        const vmax = (4.7 + p.data.speed * 0.028) * (0.72 + 0.28 * p.stamina) * this.wx.run, d = this.dir(p.team);
        if (p.stun > 0) { p.stun -= dt; }
        else if (this.phase === 'goal') {
          if (p.team === this.goalTeam && this.goalBy && p.i) {
            const g = this.goalBy;
            if (p === g) {
              // Der Torschütze läuft kurz an und jubelt dann auf seine Art
              const c = p.data.cheer || 'sprung', move = c === 'flieger' || c === 'rutscher';
              tx = Math.sign(g.x || 1) * (W - 3); tz = this.dir(p.team) * (L - 5); sp = this.phaseT > 3.1 ? 5.5 : 0;
              if (this.phaseT <= 3.1 && !(p.act && p.act.type === 'cheer')) p.act = { type: 'cheer', style: c, t: 0, dur: c === 'salto' ? 1.5 : c === 'sprung' ? 1 : 3.2 };
              // Flieger und Rutscher kommen auf die Kamera zu, die anderen drehen sich zu ihr
              if (p.act && move) { tx = Math.sign(g.x || 1) * (W - 4); tz = p.z + 8; sp = c === 'flieger' ? 4.5 : clamp(5.5 - p.act.t * 4, 0, 5.5); }
            }
            else {
              // Die anderen kommen dazu, aber nicht vor die Kamera
              const k = p.i < g.i ? p.i - 3 : p.i - 4, e = k < 0 ? k : k + 1; tx = g.x + e * 1.15; tz = g.z - 0.9 - Math.abs(e) * 0.35; sp = 6.5;
              if (p.z > g.z + 0.3 && Math.abs(p.x - g.x) < 3) tx = g.x + Math.sign(p.x - g.x || e) * 3.6;
              if (hyp(tx - p.x, tz - p.z) < 0.7 && !p.act) p.act = { type: 'cheer', t: 0, dur: 0.9 }; }
          }
        } else if (bieten && bieten.has(p)) {
          const q = bieten.get(p), D = dist(p, q); tx = q.x; tz = q.z; sp = D < 0.5 ? 0 : Math.min(vmax * 1.05, 2 + D * 2);
        } else if (this.phase === 'half' || this.phase === 'prepen' || this.phase === 'end') { sp = 0; }
        else if (p.wall) sp = 0;
        else if (p === b.owner) {
          if (this.setPiece === p || p.i === 0) sp = 0;
          else {
            const g = this.dribble(p); tx = g.x; tz = g.z;
            sp = vmax * (p.team === 0 ? 0.62 : 0.7);
          }
        } else if (p.i === 0) {
          // Torwart: Winkel verkürzen, Bälle im Strafraum holen
          const ball = hyp(b.x, b.z + d * L), gz = -d * L;
          const near = !b.owner && !(b.path && b.path.kind === 'shot') && b.y < 2.4 && Math.abs(b.z - gz) < 7 && Math.abs(b.x) < 7;
          const mine = near && rank[0].concat(rank[1]).every((q) => dist(q, b) > dist(p, b) - 0.6);
          if (mine && play) { tx = bx; tz = bz; sp = vmax; }
          else {
            // auf der Linie Ball-Tormitte bleiben und bei nahen Gegnern herauskommen
            const out = clamp(b.owner && b.owner.team !== p.team && ball < 15 ? 0.9 + (15 - ball) * 0.42 : 0.9 + Math.max(0, ball - 20) * 0.06, 0.8, Math.max(0.8, Math.min(4.2, ball - 2)));
            tx = (b.x / Math.max(ball, 1)) * out; tz = gz + (Math.abs(b.z - gz) / Math.max(ball, 1)) * out * d; sp = 4.6;
          }
        } else if (b.path && b.path.receiver === p && b.path.kind !== 'shot') {
          tx = b.path.end.x; tz = b.path.end.z; sp = vmax * 1.12 * Math.max(1, this.wx.ball * 0.97);
        } else if (!b.owner && (!b.path || p.team !== b.path.team) && play && rank[p.team].indexOf(p) < (b.path ? 1 : 2) && !(b.path && b.path.kind === 'shot')) {
          // freier Ball oder abzufangender Pass
          const q = b.path ? this.cutPoint(p, b.path) : { x: bx, z: bz };
          tx = q.x; tz = q.z; sp = vmax * (b.path ? 0.88 : 1);
        } else if (p.team === possT) {
          this.attackSpot(p, dt); tx = p.tx; tz = p.tz;
          sp = vmax * clamp(hyp(tx - p.x, tz - p.z) / 5, 0, 0.92);
        } else {
          const r = rank[p.team].indexOf(p), gz = -d * L, o = b.owner;
          if (o && r === 0 && o.i !== 0) {
            const keep = this.setPiece ? 4 : 0.6, a = Math.atan2(0 - o.x, gz - o.z);
            tx = o.x + o.vx * 0.2 + Math.sin(a) * keep; tz = o.z + o.vz * 0.2 + Math.cos(a) * keep;
            sp = vmax * (p.team === 1 ? 0.66 + this.strength[1] * 0.055 : 0.86);
            if (p.team === 0 && this.pressT > 0) sp = vmax * 1.3;
          } else {
            const m = this.markSpot(p, r === 1 && o ? o : null);
            tx = m.x; tz = m.z; sp = vmax * clamp(hyp(tx - p.x, tz - p.z) / 4, 0, 0.9);
          }
        }
        const dx = tx - p.x, dz = tz - p.z, dd = hyp(dx, dz);
        let wx = 0, wz = 0;
        if (dd > 0.15 && sp > 0) { const s = Math.min(sp, dd * 4); wx = (dx / dd) * s; wz = (dz / dd) * s; }
        const acc = p.stun > 0 ? 7 : 16, ax = wx - p.vx, az = wz - p.vz, am = hyp(ax, az), k = am > acc * dt ? (acc * dt) / am : 1;
        p.vx += ax * k; p.vz += az * k;
        p.x = clamp(p.x + p.vx * dt, -W - 1.5, W + 1.5); p.z = clamp(p.z + p.vz * dt, -L - 1, L + 1);
        const v = hyp(p.vx, p.vz);
        const tire = p.team ? 1 : 1 - 0.08 * (this.club.kraft || 0);
        if (play) p.stamina = Math.max(0.05, p.stamina - tire * (dt * v * v * 1.5 * (1.35 - p.data.stamina / 130)) / 9500 * (240 / this.duration) - tire * (dt * 0.0006 * 240) / this.duration);
        const want = p.act && p.act.type === 'cheer' && v < 2.5 ? 0 : this.wurf && this.wurf.p === p ? p.heading : v > 0.7 ? Math.atan2(p.vx, p.vz) : p === b.owner ? p.heading : Math.atan2(b.x - p.x, b.z - p.z);
        if (!(p.act && (p.act.type === 'kick' || p.act.type === 'header'))) {
          let da = want - p.heading; da = Math.atan2(Math.sin(da), Math.cos(da));
          p.heading += da * Math.min(1, dt * 11);
        }
      }
      // Spieler nicht ineinander laufen lassen
      for (let i = 0; i < 14; i++) for (let j = i + 1; j < 14; j++) {
        const a = this.players[i], c = this.players[j], dx = c.x - a.x, dz = c.z - a.z, dd = hyp(dx, dz);
        if (dd < 0.75 && dd > 0.001) { const m = ((0.75 - dd) / 2) / dd; a.x -= dx * m; a.z -= dz * m; c.x += dx * m; c.z += dz * m; }
      }
    }

    diveMove(p, dt) {
      const a = p.act, u = clamp((a.t - a.delay) / a.move, 0, 1), e = 1 - (1 - u) * (1 - u);
      p.vx = p.vz = 0;
      p.x = lerp(a.x0, a.x, e); p.z = lerp(a.z0, a.z, e);
      p.y = a.t < a.delay + a.move ? Math.max(0, a.y - 0.9) * Math.sin(u * Math.PI * 0.5) : Math.max(0, p.y - dt * 3.5);
      p.heading = p.team === 0 && !this.duel ? Math.PI : 0;
    }

    dribble(p) {
      const d = this.dir(p.team), gz = d * L, g = hyp(p.x, p.z - gz);
      let dx = -p.x * (g < 16 ? 0.9 : 0.25), dz = gz - d * 6 - p.z;
      const l = hyp(dx, dz) || 1; dx /= l; dz /= l;
      if (g < 8.5) { dx *= 0.3; dz *= 0.3; }
      for (const o of this.team(1 - p.team)) {
        const ox = p.x - o.x, oz = p.z - o.z, q = hyp(ox, oz);
        if (q < 5 && q > 0.01) { const f = ((5 - q) / 5) * 1.25; dx += (ox / q) * f; dz += (oz / q) * f * 0.6; }
      }
      if (Math.abs(p.x) > W - 2.5) dx -= Math.sign(p.x) * 0.9;
      return { x: clamp(p.x + dx * 4, -W + 1, W - 1), z: clamp(p.z + dz * 4, -L + 2, L - 2) };
    }

    // Freilaufen: aus mehreren Punkten um die Grundposition den mit dem meisten Platz wählen
    attackSpot(p, dt) {
      p.retarget = (p.retarget || 0) - dt;
      if (p.retarget > 0) return;
      p.retarget = 0.6 + this.rand() * 0.6;
      const f = FORM[p.i], d = this.dir(p.team), b = this.ball, prog = (b.z * d + L) / (2 * L);
      let depth = clamp(f[1] * 0.62 + prog * 0.62, p.i < 3 ? 0.1 : 0.2, p.i < 3 ? 0.62 : p.i === 4 ? 0.82 : 0.9);
      let hx = p.team === 0 ? f[0] : -f[0];
      if (prog > 0.72 && p.i >= 3) hx *= p.i === 6 ? 1 : 0.62;
      hx += b.x * (p.i === 6 ? 0.15 : 0.12);
      let best = -1e9;
      for (let n = 0; n < 7; n++) {
        const x = clamp(hx + (this.rand() - 0.5) * 11, -W + 1.5, W - 1.5), z = d * (clamp(depth + (this.rand() - 0.5) * 0.17, 0.05, 0.92) * 2 * L - L);
        let free = 9;
        for (const o of this.team(1 - p.team)) free = Math.min(free, hyp(o.x - x, o.z - z));
        let mates = 9;
        for (const m of this.team(p.team)) if (m !== p) mates = Math.min(mates, hyp(m.x - x, m.z - z));
        const s = free * 1.1 + mates * 0.6 - hyp(x - hx, 0) * 0.15 + (this.lane(b, { x, z }, 1 - p.team) > 1.4 ? 2.2 : 0);
        if (s > best) { best = s; p.tx = x; p.tz = z; }
      }
    }

    markSpot(p, cover) {
      const d = this.dir(p.team), gz = -d * L, b = this.ball;
      if (cover) { return { x: lerp(cover.x, 0, 0.28), z: lerp(cover.z, gz, 0.28) }; }
      const pair = [0, 5, 3, 2, 4, 1, 4][p.i]; // wer deckt wen
      const f = FORM[p.i], prog = (b.z * d + L) / (2 * L);
      const depth = clamp(f[1] * 0.55 + prog * 0.42 - 0.03, 0.08, 0.7);
      const h = { x: (p.team === 0 ? f[0] : -f[0]) * 0.75 + b.x * 0.22, z: d * (depth * 2 * L - L) };
      if (p.i === 6) return h;
      const o = this.players[(1 - p.team) * 7 + pair];
      const w = clamp(0.35 + this.strength[p.team] * 0.06, 0, 0.7), mx = lerp(o.x, 0, 0.1), mz = lerp(o.z, gz, 0.1);
      return { x: lerp(h.x, mx, w), z: lerp(h.z, mz, w) };
    }

    // Punkt auf der Passlinie, den der Verteidiger rechtzeitig erreicht
    cutPoint(p, path) {
      for (let i = 4; i <= 24; i++) {
        const q = path.pts[i], left = (path.cum[i] - path.s) / path.v0;
        if (left > 0 && q.y < 1.8 && hyp(q.x - p.x, q.z - p.z) < left * 6) return q;
      }
      return path.end;
    }

    // kleinster Abstand eines Gegners zur Linie a-b
    lane(a, b, team) {
      let m = 99;
      const dx = b.x - a.x, dz = b.z - a.z, q = dx * dx + dz * dz || 1;
      for (const o of this.team(team)) {
        const t = clamp(((o.x - a.x) * dx + (o.z - a.z) * dz) / q, 0.08, 1);
        m = Math.min(m, hyp(a.x + dx * t - o.x, a.z + dz * t - o.z));
      }
      return m;
    }

    moveBall(dt) {
      const b = this.ball;
      b.noPick = Math.max(0, b.noPick - dt);
      if (b.owner && this.wurf && this.wurf.p === b.owner) {
        const w = this.wurf; if (w.spec) w.t += dt;
        this.holdHigh(); if (w.spec && w.t >= WURF && this.phase === 'play') this.kick(w.p, w.spec);
        return;
      }
      if (b.owner) {
        const p = b.owner, r = p.i === 0 && !this.setPiece ? 0.42 : 0.62, v = hyp(p.vx, p.vz);
        const f = r + (v > 1 ? 0.12 * Math.sin(this.clock * 9) : 0);
        const tx = p.x + Math.sin(p.heading) * f, tz = p.z + Math.cos(p.heading) * f;
        if (this.setPiece !== p) { b.x = lerp(b.x, tx, Math.min(1, dt * 18)); b.z = lerp(b.z, tz, Math.min(1, dt * 18)); }
        b.y = lerp(b.y, p.i === 0 && !this.setPiece ? 1.05 : 0.2, Math.min(1, dt * 14));
        b.vx = p.vx; b.vz = p.vz; b.vy = 0;
        return;
      }
      if (b.path) return this.followPath(dt);
      // freier Flug und Rollen
      b.vy -= 9.8 * dt;
      b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt;
      if (b.y < 0.2) { b.y = 0.2; b.vy = b.vy < -1.5 ? -b.vy * 0.5 : 0; }
      const fr = b.y < 0.25 ? Math.exp(-1.1 * this.wx.roll * dt) : Math.exp(-0.15 * dt);
      b.vx *= fr; b.vz *= fr;
      if (this.inNet) {
        // Ball zappelt im Netz
        const s = this.inNet;
        b.z = s * clamp(s * b.z, L + 0.2, L + 1.5); if (Math.abs(b.z) >= L + 1.5) b.vz *= -0.1;
        b.x = clamp(b.x, -GW + 0.2, GW - 0.2); b.y = Math.min(b.y, GH - 0.2);
        return;
      }
      this.fence();
      if (this.phase !== 'play') return;
      if (Math.abs(b.z) > L && Math.abs(b.x) < GW && b.y < GH) return this.goal(b.z < 0 ? 0 : 1, b);
      this.checkOut();
      if (this.phase !== 'play' || b.noPick > 0) return;
      let best = null, bd = 1.15;
      for (const p of this.players) {
        if (p.stun > 0.05 || (p.act && p.act.type === 'dive')) continue;
        const dd = dist(p, b);
        if (dd < bd && b.y < (p.i === 0 ? 2.4 : 1.7)) { bd = dd; best = p; }
      }
      if (best) this.take(best);
    }

    // Hinter dem Feld: flache Bälle prallen von der Bande ab, hohe landen auf den Rängen
    fence() {
      const b = this.ball;
      for (const [q, v, e] of [['x', 'vx', W + 4.4], ['z', 'vz', L + 4.4]]) {
        const o = Math.abs(b[q]) - e, s = Math.sign(b[q]); if (o <= 0) continue;
        if (o < 1 && b.y < 1.2) { b[q] = s * e; if (b[v] * s > 0) b[v] *= -0.35; }
        else if (o > 2.1 && o < 2.8 && b.y < 1.5) { b[q] = s * (e + 2.1); if (b[v] * s > 0) b[v] *= -0.35; }
        else if (o >= 2.8 && b.y < 0.9 + (o - 3.1) * 0.63) { b.vx *= 0.1; b.vz *= 0.1; b.vy = 0; b.y = 0.9 + (o - 3.1) * 0.63; }
      }
    }

    checkOut() {
      const b = this.ball;
      if (Math.abs(b.x) > W + 0.25) this.restart('throwin', 1 - b.lastTeam, Math.sign(b.x) * W, clamp(b.z, -L + 2, L - 2));
      else if (Math.abs(b.z) > L + 0.25) {
        const def = b.z < 0 ? 1 : 0; // wessen Tor liegt auf dieser Seite
        if (b.lastTeam === def) this.restart('corner', 1 - def, Math.sign(b.x || 1) * (W - 0.4), Math.sign(b.z) * (L - 0.4));
        else this.restart('goalkick', def);
      }
    }

    take(p) {
      const q = this.queued, b = this.ball, y = b.y;
      this.give(p, false);
      if (p.team === 0 && q) { b.y = y; this.kick(p, q); return; }
      if (p.team === 0 && p.i && hyp(p.x, p.z + L) < 17) this.ev('chance', {});
    }

    followPath(dt) {
      const b = this.ball, P = b.path;
      P.t += dt;
      const u = clamp(P.s / P.total, 0, 1), v = lerp(P.v0, P.v1, u);
      P.s += v * dt;
      const s = Math.min(P.s, P.total);
      let i = 1; while (i < P.cum.length - 1 && P.cum[i] < s) i++;
      const a = P.pts[i - 1], c = P.pts[i], f = clamp((s - P.cum[i - 1]) / Math.max(1e-6, P.cum[i] - P.cum[i - 1]), 0, 1);
      const nx = lerp(a.x, c.x, f), ny = lerp(a.y, c.y, f), nz = lerp(a.z, c.z, f);
      const seg = Math.max(1e-6, P.cum[i] - P.cum[i - 1]);
      b.vx = ((c.x - a.x) / seg) * v; b.vz = ((c.z - a.z) / seg) * v; b.vy = ((c.y - a.y) / seg) * v;
      b.x = nx; b.y = ny; b.z = nz;

      if (P.kind === 'shot' && P.save) {
        const S = P.save;
        if (!S.started && S.T - P.t <= S.lead) {
          S.started = true;
          const left = Math.max(0.12, S.T - P.t);
          S.k.act = { type: 'dive', t: 0, delay: 0, move: left, dur: left + 0.75, x0: S.k.x, z0: S.k.z, x: S.x, y: S.y, z: S.z, side: Math.sign(S.x - S.k.x) || 1, low: S.y < 1.1, wide: Math.abs(S.x - S.k.x) };
          S.k.stun = 0;
        }
      }
      // Gegner auf der Linie: Pass abfangen oder Schuss blocken
      for (const o of this.team(1 - P.team)) {
        if (P.wall && P.wall.includes(o)) {
          // Mauer: Wer den Ball nicht um sie herum zirkelt, bleibt hängen
          if (!P.checked.has(o) && b.y < 2.35 && dist(o, b) < 0.52) {
            P.checked.add(o); b.path = null; b.lastTeam = o.team; b.noPick = 0.3;
            b.vx = (this.rand() - 0.5) * 9; b.vz = -P.d * (3 + this.rand() * 5); b.vy = 2 + this.rand() * 2;
            this.ev('block', { team: o.team, wall: true }); return;
          }
          continue;
        }
        if (o.off || P.checked.has(o) || o.stun > 0.1 || (o.i === 0 && P.kind === 'shot')) continue;
        const rr = P.kind === 'shot' ? 0.75 : 0.95;
        if (b.y < 1.85 && dist(o, b) < rr) {
          P.checked.add(o);
          const base = P.kind === 'shot' ? (P.fire ? 0.3 : 0.5) : (0.52 + this.strength[o.team] * 0.05 + (o.data.def - 60) * 0.004 - (P.kicker.data.pass - 64) * 0.005) * (this.easy && o.team ? 0.65 : 1);
          if (this.rand() < (o.i === 0 ? 0.95 : base)) {
            if (P.kind === 'shot') {
              b.path = null; b.lastTeam = o.team; b.noPick = 0.3;
              b.vx = (this.rand() - 0.5) * 12; b.vz = -b.vz * 0.25 * this.rand() + (this.rand() - 0.4) * P.d * 7; b.vy = 2 + this.rand() * 3;
              o.stun = 0.4; this.ev('block', { team: o.team });
            } else { this.ev('intercept', { team: o.team }); this.note(o, 'steal'); if (!this.poke(o)) this.take(o); }
            return;
          }
        }
      }
      if (P.kind !== 'shot') {
        // Annahme durch Mitspieler; mit vorgezeichnetem Strich direkt weiter
        for (const m of this.team(P.team)) {
          if (m === P.kicker || m.stun > 0.05) continue;
          const dd = dist(m, b), late = P.s > P.total * 0.55;
          const early = m === P.receiver && this.queued && P.team === 0 && late && dd < 1.25 && b.y < 2.5;
          if (early || (dd < 1.05 && b.y < 1.5 && (m === P.receiver ? late : P.s > P.total * 0.9))) { m.crossT = P.kind === 'cross' ? this.clock : -99; this.ev('pass', { team: P.team, kind: P.kind }); this.passOk[P.team]++; this.note(P.kicker, 'pass'); if (P.team === 0 && !this.auto && ++this.combo === 5) this.ev('hot', {}); this.passer = P.kicker.data; this.take(m); this.passer = null; return; }
        }
        if (P.s >= P.total) { b.path = null; b.vy = Math.min(0, b.vy); if (P.kind === 'cross') { b.vx *= 0.5; b.vz *= 0.5; } }
        return;
      }
      if (P.s >= P.total || (P.save.save && P.s >= P.save.at)) this.shotArrives(P);
    }

    shotArrives(P) {
      const b = this.ball, S = P.save, ax = Math.abs(b.x), post = 0.13;
      b.path = null;
      if (S.save) {
        const k = S.k;
        b.lastTeam = k.team; if (!this.pen) this.note(k, 'save');
        if (S.catch) { this.ev('save', { team: k.team, hold: true }); this.give(k, false); k.hold = -0.7; k.think = 1.3; }
        else {
          b.vz = -P.d * (3 + this.rand() * 6); b.vx = Math.sign(b.x || 1) * (3 + this.rand() * 9); b.vy = 1 + this.rand() * 2;
          if (this.rand() < 0.4) { b.vz = P.d * 9; b.vx = Math.sign(b.x || 1) * 10; b.x = Math.sign(b.x || 1) * Math.max(Math.abs(b.x), GW * 0.8); } // zur Ecke geklärt
          b.noPick = 0.35; this.ev('save', { team: k.team, hold: false });
        }
        return;
      }
      const nearPost = Math.abs(ax - GW) < post && b.y < GH + post, nearBar = Math.abs(b.y - GH) < post && ax < GW + post;
      if (nearPost || nearBar) {
        b.vz = -P.d * (6 + this.rand() * 5); b.vx = (this.rand() - 0.5) * 10; b.vy = 1; b.z = P.d * (L - 0.3); b.noPick = 0.3; if (!P.team) this.posts++;
        this.ev('post', { team: P.team }); return;
      }
      if (ax < GW && b.y < GH) return this.goal(P.team, b, P.kicker);
      this.ev('miss', { team: P.team, near: ax < GW + 1.5 && b.y < GH + 1 });
      b.lastTeam = P.team; b.vy = clamp(b.vy, -8, 6);
    }

    goal(team, at, scorer) {
      this.inNet = at.z < 0 ? -1 : 1;
      // Elfmeterschießen: zählt nicht zum Spielstand und nicht für Belohnungsziele
      if (this.pen) { this.penScored = true; return; }
      if (this.drill) { this.drill.goal = { x: at.x, y: at.y }; return; }
      this.score[team]++;
      this.goalTeam = team;
      scorer = scorer || (this.ball.lastKicker && this.ball.lastKicker.team === team ? this.ball.lastKicker : null);
      this.goalBy = scorer;
      if (team === 0) {
        for (let i = 0; i < this.rings.length; i++) {
          const r = this.rings[i];
          if (hyp(r.x - at.x, r.y - at.y) < r.r + 0.12) {
            this.coins += r.value; this.targetsHit++;
            this.ev('ring', { ...r });
            this.rings[i] = this.makeRing(r.kind);
            break;
          }
        }
      }
      this.kickoffTeam = 1 - team;
      this.phase = 'goal'; this.phaseT = 4;
      this.queued = null; this.free = null;
      const q = this.lastShot && scorer === this.lastShot.by ? this.lastShot : {}; this.lastShot = null; this.combo = 0;
      if (scorer) this.note(scorer, 'goal'); if (q.from && scorer && q.from !== scorer.data) this.note({ data: q.from, team }, 'assist');
      this.ev('goal', { team, name: scorer ? scorer.data.name : null, minute: this.minute(), free: !!q.free, cross: !!q.cross, dist: q.dist || 0, fire: !!q.fire });
    }
    minute() { return Math.min(this.half === 1 ? 45 : 90, Math.floor((this.clock / this.duration) * 90) + 1); }

    // ---------- Zweikämpfe und Entscheidungen des Computers ----------
    decisions(dt) {
      const p = this.ball.owner;
      if (!p) return;
      p.hold += dt;
      if (!this.setPiece && p.i !== 0) {
        for (const o of this.team(1 - p.team)) {
          if (o.i === 0 && Math.abs(o.z - p.z) > 1.5) continue;
          if (o.stun > 0 || o.tackleCd > 0 || dist(o, p) > 1.25 || p.hold < 0.45) continue;
          const press = o.team === 0 && this.pressT > 0;
          const base = o.team === 1 ? 0.24 + this.strength[1] * 0.05 : 0.58 - this.strength[1] * 0.015;
          const pr = clamp(base + (o.data.def - p.data.speed) * 0.005 - (p.data.drib - 66) * 0.005 + (press ? 0.22 + 0.04 * (this.club.press || 0) : 0), 0.08, 0.9) * (this.easy && o.team ? 0.6 : 1);
          o.act = { type: 'slide', t: 0, dur: 0.6 };
          if (this.rand() < pr) {
            p.stun = 0.7; p.act = { type: 'trip', t: 0, dur: 0.7 };
            this.ev('tackle', { team: o.team }); this.note(o, 'steal');
            if (!this.poke(o)) this.give(o, false); return;
          }
          // Daneben gegrätscht: manchmal trifft es den Gegner
          const D = hyp(p.x, p.z - this.dir(p.team) * L), box = Math.abs(p.x) < 11 && D < 14, risk = (o.team === 1 ? 0.19 : 0.13) * (press ? 1.7 : 1) * (box ? 0.45 : D < 27 ? 1.7 : 0.8);
          if (this.rand() < risk) return this.foul(o, p);
          o.stun = 0.75; o.tackleCd = 1.1;
          this.ev('tacklemiss', { team: o.team });
        }
      }
      const human = p.team === 0 && !this.auto;
      if (human) {
        // Kommt lange kein Strich, spielt der Spieler selbst einen kurzen Pass
        if (!this.easy && ((this.setPiece && p.hold > (this.free ? 14 : 9)) || (p.i === 0 && p.hold > 7))) this.aiPass(p, true);
        return;
      }
      p.think -= dt;
      if (p.think > 0) return;
      p.think = 0.3 + this.rand() * (0.75 - this.strength[p.team] * 0.07);
      this.aiAct(p);
    }

    aiAct(p) {
      const d = this.dir(p.team), g = hyp(p.x, p.z - d * L), s = this.strength[p.team], r = this.rand;
      if (this.setPiece === p) { return p.hold > (this.free ? 1.6 : 0.7) ? (this.free && r() < 0.75 ? this.aiFree(p) : this.aiPass(p, true)) : undefined; }
      if (p.i === 0) return this.aiPass(p, true);
      let near = 99;
      for (const o of this.team(1 - p.team)) near = Math.min(near, dist(o, p));
      const open = this.lane(this.ball, { x: 0, z: d * L }, 1 - p.team);
      const want = g < 9 ? 0.75 : g < 13 ? 0.34 : g < 18 ? 0.08 + s * 0.02 : g < 23 ? 0.03 : 0;
      if (r() < want * (open > 0.7 || g < 9 ? 1 : 0.45)) {
        const side = r() < 0.5 ? -1 : 1, err = 1.55 - s * 0.11;
        const x = side * (GW - 0.7) + this.gauss() * err, y = Math.abs(0.4 + r() * 1.9 + this.gauss() * err * 0.5);
        const c = (r() - 0.5) * (1 + s * 0.6);
        return this.kick(p, { kind: 'shot', x, y, z: d * L, dev: [0, c * 0.7, c, c * 0.7, 0], power: 0.3 + r() * 0.5 });
      }
      if (near < 2.6 ? r() < 0.72 : r() < 0.2) this.aiPass(p, false);
    }

    // Der Computer zirkelt den Freistoß an der Mauer vorbei
    aiFree(p) {
      const F = this.free, d = this.dir(p.team), b = this.ball, s = this.strength[p.team], r = this.rand, err = 1.5 - s * 0.12;
      const x = (r() < 0.6 ? -1 : 1) * F.side * (GW - 0.8) + this.gauss() * err, y = Math.abs(0.5 + r() * 1.7 + this.gauss() * err * 0.5);
      const dx = x - b.x, dz = d * L - b.z, l = hyp(dx, dz), t = ((F.cx - b.x) * dx + (F.cz - b.z) * dz) / (l * l);
      const off = ((F.cx - b.x) * -dz + (F.cz - b.z) * dx) / l, k = Math.sin(Math.PI * t), gap = F.half + 0.35 + this.gauss() * (0.9 - s * 0.1);
      const c = [(off + gap) / k, (off - gap) / k].sort((a, e) => Math.abs(a) - Math.abs(e))[0];
      this.kick(p, { kind: 'shot', x, y, z: d * L, dev: Array.from({ length: 15 }, (_, i) => clamp(c, -5, 5) * Math.sin((Math.PI * i) / 14)), power: 0.4 });
    }

    aiPass(p, must) {
      const d = this.dir(p.team), b = this.ball;
      let best = null, bs = must ? -99 : 1.5;
      for (const m of this.team(p.team)) {
        if (m === p || (m.i === 0 && !must) || m.stun > 0.3) continue;
        const t = { x: m.x + m.vx * 0.5, z: m.z + m.vz * 0.5 }, D = hyp(t.x - b.x, t.z - b.z);
        if (D < 4 || D > 34) continue;
        let free = 8; for (const o of this.team(1 - p.team)) free = Math.min(free, hyp(o.x - t.x, o.z - t.z));
        const lane = this.lane(b, t, 1 - p.team), hi = D > 17 || lane < 1.2;
        const s = free * 0.6 + (hi ? 0.4 : Math.min(3, lane)) + (t.z - p.z) * d * 0.11 - D * 0.05 + this.rand() * 1.5;
        if (s > bs) { bs = s; best = { t, hi, D }; }
      }
      if (!best) return;
      const e = (1.3 - p.data.pass / 100) * (0.4 + best.D * 0.05);
      this.kick(p, { kind: best.hi && best.D > 9 ? 'cross' : 'pass', x: best.t.x + this.gauss() * e, z: best.t.z + this.gauss() * e, y: 0 });
    }

    aiSubs() {
      if (this.phase !== 'kickoff' && this.phase !== 'restart') return;
      const t = 1;
      if (this.half < 2 || this.subsLeft[t] <= 0) return;
      const tired = this.team(t).slice(1).filter((p) => p.stamina < 0.42 && p !== this.ball.owner).sort((a, b) => a.stamina - b.stamina)[0];
      const k = this.bench[t].findIndex((x, i) => i > 0 && !x.used);
      if (tired && k > 0) this.substitute(t, tired.i, k);
    }

    // ---------- Elfmeter: nach einem Foul, im Turnier als Entscheidung und zu zweit ----------
    startPenalty(team) {
      this.startShootout();
      this.pen.turn = team; this.pen.single = true;
      this.penSetup();
    }
    startShootout() {
      this.phase = 'pens'; this.setPiece = null; this.free = null;
      this.inNet = 0;
      this.pen = { turn: 0, kicks: [[], []], state: 'setup', t: 0, n: 0 };
      const order = (t) => this.team(t).slice(1).sort((a, b) => b.data.shot - a.data.shot).concat(this.keeper(t));
      this.pen.order = [order(0), order(1)];
      this.penSetup();
    }
    penSetup() {
      const P = this.pen, t = P.turn, d = this.dir(t), k = this.keeper(1 - t);
      const n = P.kicks[t].length, s = P.order[t][n % 7];
      this.inNet = 0;
      for (const p of this.players) {
        p.vx = p.vz = p.y = 0; p.act = null; p.stun = 0;
        const i = p.i; p.x = (p.team ? 1 : -1) * (3 + i * 1.1); p.z = 0; p.heading = d > 0 ? 0 : Math.PI;
      }
      const spot = d * (L - 11);
      s.x = d < 0 ? -0.9 : 0.9; s.z = spot - d * 2.6; s.heading = d > 0 ? 0 : Math.PI;
      k.x = 0; k.z = d * (L - 0.35); k.heading = d > 0 ? Math.PI : 0;
      this.setBall(0, 0.2, spot);
      P.shooter = s; P.keeper = k; P.state = this.duel ? 'hide' : 'aim'; P.t = 0; P.dive = null; P.spec = null; P.hint = null;
      if (t === 1 && !this.duel) {
        const st = this.strength[1], r = this.rand, side = r() < 0.5 ? -1 : 1;
        const x = side * (0.9 + r() * 2.7) + this.gauss() * (0.8 - st * 0.1), y = 0.3 + r() * 2 + Math.abs(this.gauss()) * 0.3;
        P.spec = { kind: 'shot', x, y, z: d * L, dev: null, power: 0.35 };
        // ungefähr zeigen, wohin der Schütze schaut
        P.hint = { x: clamp(x + this.gauss() * 0.7, -GW + 0.4, GW - 0.4), y: clamp(y + this.gauss() * 0.35, 0.4, GH - 0.4) };
      }
      this.ev('penturn', { turn: t, name: s.data.name, single: !!P.single });
    }
    penKick(spec) {
      const P = this.pen;
      if ((P.turn !== 0 && !this.duel) || P.state !== 'aim' || P.t < 0.3 || spec.kind !== 'shot') return false;
      P.spec = spec; P.state = 'run'; P.t = 0;
      return true;
    }
    // Zu zweit: Wer im Tor steht, legt heimlich die Ecke fest, danach schießt der andere
    duelDive(x, y) {
      const P = this.pen; if (!this.duel || !P || P.state !== 'hide' || P.t < 0.3) return false;
      P.dive = { x: clamp(x, -GW, GW), y: clamp(y, 0.2, GH) }; P.state = 'aim'; P.t = 0; this.ev('hidden', { turn: P.turn });
      return true;
    }
    // Der Mensch wischt für seinen Torwart
    userDive(x, y) {
      const P = this.pen;
      if (!P || this.duel || P.turn !== 1 || P.dive || !(P.state === 'run' || (P.state === 'flight' && this.ball.path && this.ball.path.t < 0.22))) return false;
      P.dive = { x: clamp(x, -GW, GW), y: clamp(y, 0.2, GH) };
      if (P.state === 'flight') this.penDive();
      return true;
    }
    penDive() {
      const P = this.pen, k = P.keeper, D = P.dive, b = this.ball.path, left = Math.max(0.2, b.T - b.t);
      k.act = { type: 'dive', t: 0, delay: 0, move: left, dur: left + 0.9, x0: k.x, z0: k.z, x: D.x, y: D.y, z: k.z, side: Math.sign(D.x - k.x) || 1, low: D.y < 1.1, wide: Math.abs(D.x - k.x) };
      const e = b.end;
      const reach = P.turn === 1 || this.duel ? 1.35 : 0.95 + this.strength[1] * 0.06;
      b.save.save = Math.abs(e.x) < GW && e.y < GH && hyp(e.x - D.x, (e.y - D.y) * 0.8) < reach;
    }
    penTick(dt) {
      const P = this.pen, b = this.ball, s = P.shooter;
      if (this.phase === 'end') return;
      P.t += dt;
      for (const p of this.players) if (p.act) { p.act.t += dt; if (p.act.type === 'dive') this.diveMove(p, dt); if (p.act.t >= p.act.dur) p.act = null; }
      if (P.state === 'aim') {
        if (P.turn === 1 && !this.duel && P.t > 1.1) { P.state = 'run'; P.t = 0; }
        // Ohne Eingabe schießt der Spieler nach einer Weile selbst
        if (P.turn === 0 && !this.duel && P.t > (this.auto ? 0.4 : 20)) this.penKick({ kind: 'shot', x: (this.rand() < 0.5 ? -1 : 1) * (1 + this.rand() * 2.6), y: 0.3 + this.rand() * 2, z: -L, power: 0.4 });
      } else if (P.state === 'run') {
        const T = P.turn === 0 || this.duel ? 0.5 : 1.15, u = clamp(P.t / T, 0, 1), d = this.dir(P.turn);
        const x0 = d < 0 ? -0.9 : 0.9;
        s.x = lerp(x0, x0 * 0.3, u); s.z = lerp(b.z - d * 2.6, b.z - d * 0.55, u); s.vz = d * 4; s.vx = 0;
        if (u >= 1) {
          s.vz = 0; s.stamina = 1;
          this.kick(s, P.spec);
          b.path.save.started = true; b.path.save.save = false; b.path.save.catch = false;
          P.state = 'flight'; P.t = 0;
          if (this.duel) { /* die Ecke steht schon fest */ }
          else if (P.turn === 0) {
            const e = b.path.end, right = this.rand() < 0.46 + this.strength[1] * 0.035, side = right ? Math.sign(e.x || 1) : -Math.sign(e.x || 1);
            P.dive = { x: side * (0.8 + this.rand() * 2.5), y: 0.4 + this.rand() * 1.7 };
          } else if (this.auto) P.dive = { x: (this.rand() - 0.5) * 6, y: 1 };
          if (P.dive) this.penDive();
        }
      } else if (P.state === 'flight') {
        if (b.path) {
          const path = b.path;
          this.followPath(dt);
          if (!b.path && P.state === 'flight') this.penResult(path);
        }
      } else if (P.state === 'result') {
        this.moveBall(dt);
        if (P.t > 1.9) this.penNext();
      }
    }
    penResult(path) {
      const P = this.pen, b = this.ball, e = path.end;
      const scored = this.penScored;
      this.penScored = false;
      P.kicks[P.turn].push(!!scored);
      P.state = 'result'; P.t = 0;
      if (P.single && scored) {
        this.score[P.turn]++; this.goalTeam = P.turn; this.goalBy = P.shooter;
        this.note(P.shooter, 'goal');
        this.ev('goal', { team: P.turn, name: P.shooter.data.name, minute: this.minute(), pen: true, dist: 11 });
      }
      this.ev('penresult', { turn: P.turn, scored: !!scored, saved: path.save.save, near: Math.abs(e.x) < GW + 1, single: !!P.single });
    }
    penNext() {
      if (this.pen.single) {
        const t = this.pen.turn, ok = this.pen.kicks[t][0];
        this.pen = null; this.kickoff(1 - t); this.lastShot = null;
        if (!ok) this.restart('goalkick', 1 - t);
        return;
      }
      const P = this.pen, [a, c] = P.kicks, sa = a.filter(Boolean).length, sc = c.filter(Boolean).length;
      let done = false;
      if (a.length <= 5 && c.length <= 5) {
        if (sa > sc + (5 - c.length) || sc > sa + (5 - a.length)) done = true;
        if (a.length === 5 && c.length === 5 && sa !== sc) done = true;
      } else if (a.length === c.length && sa !== sc) done = true;
      if (done) { P.result = [sa, sc]; P.state = 'done'; this.phase = 'end'; this.ev('end', {}); return; }
      P.turn = 1 - P.turn;
      this.penSetup();
    }

    // ---------- Zielschießen: zehn Bälle auf die Ziele, erst frei, dann mit Mauer, zuletzt mit Torwart ----------
    startDrill() {
      this.phase = 'drill';
      this.drill = { n: 0, total: 10, points: 0, list: [], row: 0, bestRow: 0, state: 'aim', t: 0, time: 0, goal: null };
      this.drillSetup();
    }
    drillSetup() {
      const D = this.drill, r = this.rand;
      // x, Abstand zum Tor, Mauer, Torwart
      const [x, dist, wall, keeper] = [[0, 14, 0, 0], [5, 15, 0, 0], [8, 17, 0, 0], [3, 19, 1, 0], [8, 18, 1, 0], [1, 21, 1, 0], [4, 15, 0, 1], [7, 17, 0, 1], [6, 20, 1, 1], [1, 19, 1, 1]][D.n], s = r() < 0.5 ? -1 : 1;
      this.inNet = 0; this.free = null; this.setBall(0, 0.2, 0);
      for (const p of this.players) { p.wall = false; p.act = null; p.stun = 0; p.vx = p.vz = p.y = 0; p.stamina = 1; }
      Object.assign(D, { x: s * x + (r() - 0.5), z: -L + dist + r(), wall: !!wall, keeper: !!keeper, double: D.n === D.total - 1, move: D.n > 3, state: 'aim', t: 0, goal: null });
      const taker = this.players[[6, 3, 5, 4][D.n % 4]];
      this.setFree(0, taker, D.x, D.z);
      for (const p of this.players) { p.off = !(p === taker || (wall && p.wall) || (keeper && p === this.keeper(1))); if (p.off) { p.wall = false; p.z = L - 2; p.x = (p.i - 3) * 2 * (p.team ? 1 : -1); } }
      this.rings = []; for (const k of ['gold', 'silber', 'bronze']) this.rings.push(this.makeRing(k));
      for (const q of this.rings) { q.r *= 1.12; q.x0 = q.x; q.ph = r() * 6; }
      this.setBall(D.x, 0.2, D.z); this.give(taker, true); taker.heading = Math.atan2(D.x - taker.x, D.z - taker.z);
      this.ev('drillball', { n: D.n + 1, wall: D.wall, keeper: D.keeper, double: D.double });
    }
    drillKick(spec) {
      const D = this.drill; if (spec.kind !== 'shot') return false;
      this.kick(this.ball.owner, spec); D.state = 'flight'; D.t = 0;
      if (!D.keeper) Object.assign(this.ball.path.save, { save: false, started: true });
      return true;
    }
    drillTick(dt) {
      const D = this.drill, b = this.ball; D.t += dt; if (D.state !== 'result') D.time += dt;
      for (const p of this.players) if (p.act) { p.act.t += dt; if (p.act.type === 'dive') this.diveMove(p, dt); if (p.act.t >= p.act.dur) p.act = null; }
      // In der zweiten Hälfte wandern die Ziele hin und her
      if (D.move && D.state !== 'result') for (const q of this.rings) q.x = clamp(q.x0 + Math.sin(D.time * 1.1 + q.ph) * 0.9, -GW + q.r + 0.12, GW - q.r - 0.12);
      if (D.state === 'flight') { if (b.path) this.followPath(dt); if (!b.path) this.drillResult(); }
      else if (D.state === 'result') {
        this.moveBall(dt);
        if (D.t > 1.7) { if (++D.n >= D.total) { this.phase = 'end'; D.state = 'done'; this.ev('end', {}); } else this.drillSetup(); }
      }
    }
    drillResult() {
      const D = this.drill, at = D.goal, hit = at && this.rings.find((q) => hyp(q.x - at.x, q.y - at.y) < q.r + 0.12);
      D.row = hit ? D.row + 1 : 0; D.bestRow = Math.max(D.bestRow, D.row);
      const extra = D.row > 1 ? Math.min(5, D.row - 1) * 100 : 0, value = (hit ? hit.value + extra : at ? 100 : 0) * (D.double ? 2 : 1);
      D.points += value; D.list.push(hit ? hit.kind : at ? 'tor' : 'nix'); D.state = 'result'; D.t = 0;
      this.ev('drill', { value, kind: D.list[D.list.length - 1], row: D.row, double: D.double });
    }

    winner() {
      if (this.score[0] !== this.score[1]) return this.score[0] > this.score[1] ? 0 : 1;
      if (this.pen && this.pen.result) return this.pen.result[0] > this.pen.result[1] ? 0 : 1;
      return -1;
    }
  }
  SUT.Match = Match;
})(typeof window !== 'undefined' ? window : globalThis);
