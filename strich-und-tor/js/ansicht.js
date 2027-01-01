// Darstellung: Kamera, Spielszene, Fingerstrich und Umkleide-Vorschau.
(function () {
  const SUT = window.SUT, T = window.THREE, { W, L, GW, GH } = SUT.FIELD;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t;

  class View {
    constructor(canvas, ink) {
      this.canvas = canvas; this.ink = ink; this.g = ink.getContext('2d');
      this.small = Math.min(screen.width, screen.height) < 500 || (navigator.hardwareConcurrency || 4) < 4;
      this.r = new T.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
      this.r.shadowMap.enabled = true; this.r.shadowMap.type = T.PCFSoftShadowMap;
      this.scene = new T.Scene(); this.scene.fog = new T.Fog('#f2cfa6', 55, 230); this.sky = SUT.buildSky(this.scene); this.fall = SUT.buildFall(this.scene, this.small); this.sparks = SUT.buildSparks(this.scene); this.fire = 0; this.confetti = []; this.wx = 'abend';
      this.cam = new T.PerspectiveCamera(45, 1, 0.3, 300);
      this.scene.add((this.hemi = new T.HemisphereLight('#dcebff', '#a08a68', 1.7)));
      const sun = (this.sun = new T.DirectionalLight('#ffe0ac', 2.9)); sun.position.set(-16, 30, 14); sun.castShadow = true;
      sun.shadow.mapSize.setScalar(this.small ? 1024 : 2048); sun.shadow.bias = -0.0008; sun.shadow.normalBias = 0.03;
      Object.assign(sun.shadow.camera, { left: -28, right: 28, top: 28, bottom: -28, near: 1, far: 100 });
      this.scene.add(sun, sun.target);
      this.ray = new T.Raycaster(); this.v = new T.Vector3();
      this.look = new T.Vector3(); this.pos = new T.Vector3(0, 14, 20);
      // Weicher Schatten direkt unter Spielern und Ball
      const bc = SUT.cv(64, 64), bg = bc.getContext('2d'), bl = bg.createRadialGradient(32, 32, 4, 32, 32, 32); bl.addColorStop(0, 'rgba(4,34,20,.62)'); bl.addColorStop(1, 'rgba(4,34,20,0)'); bg.fillStyle = bl; bg.fillRect(0, 0, 64, 64);
      const bgeo = new T.PlaneGeometry(1.25, 1.25); bgeo.rotateX(-Math.PI / 2);
      this.blobs = new T.InstancedMesh(bgeo, new T.MeshBasicMaterial({ map: new T.CanvasTexture(bc), transparent: true, depthWrite: false }), 16); this.blobs.frustumCulled = false; this.blobs.renderOrder = 1; this.scene.add(this.blobs); this.bm = new T.Matrix4(); this.tail = [];
      this.models = []; this.time = 0; this.quality = 1; this.slow = 0; this.shake = 0;
      this.makeMarkers();
      this.resize();
      addEventListener('resize', () => this.resize());
      if (window.ResizeObserver) { this.ro = new ResizeObserver(() => this.resize()); this.ro.observe(canvas.parentElement); }
      this.bindInput();
    }
    resize() {
      const p = this.canvas.parentElement, w = p.clientWidth || innerWidth, h = p.clientHeight || innerHeight, dpr = Math.min(devicePixelRatio || 1, 2);
      this.w = w; this.h = h; this.dpr = dpr;
      this.r.setPixelRatio(Math.max(0.75, dpr * this.quality)); this.r.setSize(w, h, false);
      this.ink.width = w * dpr; this.ink.height = h * dpr;
      this.cam.aspect = w / h;
    }
    setBall(id) { if (this.ballId === id) return; this.ballId = id; if (this.ball) { this.scene.remove(this.ball); this.ball.geometry.dispose(); this.ball.material.map.dispose(); this.ball.material.dispose(); } this.ball = SUT.ballMesh(id); this.scene.add(this.ball); }
    clearModels() { this.models.forEach((m) => m && m.dispose()); this.models = []; }
    setStadium(home, away, level = this.level || 0, big = 0, title = '') { this.level = level; const wet = this.wx === 'abend' ? '' : this.wx, k = SUT.lang + home + away + wet + level + big + title; if (this.stKey === k) return; this.stKey = k; if (this.stadium) this.stadium.dispose(); this.stadium = SUT.buildStadium(this.scene, home, away, this.small, this.wx, level, big, title); }
    // Tageszeit und Wetter: Himmel, Licht, Dunst und was vom Himmel fällt
    setWeather(id) {
      if (this.wx === id) return; this.wx = id;
      const [sky, soil, h, sun, s, fog, near, far] = {
        abend: ['#dcebff', '#a08a68', 1.7, '#ffe0ac', 2.9, '#f2cfa6', 55, 230], tag: ['#e6f3ff', '#8fa07a', 1.9, '#fffaf0', 3.1, '#d8eefa', 70, 260], nacht: ['#8fa6e0', '#4a5a66', 1.0, '#eaf2ff', 2.7, '#1b2a50', 60, 240],
        regen: ['#cdd9e2', '#7d8a80', 1.75, '#e9f0f5', 1.35, '#a3aeb2', 34, 150], schnee: ['#eaf3fb', '#c9d6de', 1.7, '#fff6ea', 1.5, '#dfe8ed', 34, 160],
      }[id];
      this.hemi.color.set(sky); this.hemi.groundColor.set(soil); this.hemi.intensity = h; this.sun.color.set(sun); this.sun.intensity = s; Object.assign(this.scene.fog, { near, far }); this.scene.fog.color.set(fog);
      this.sky.set(id); this.fall.set(id);
    }

    makeMarkers() {
      // Ring unter dem Ballführenden: vier Bögen, die sich drehen
      const rc = SUT.cv(256, 256), rg = rc.getContext('2d'); rg.translate(128, 128); rg.strokeStyle = 'rgba(255,255,255,.35)'; rg.lineWidth = 30; rg.beginPath(); rg.arc(0, 0, 96, 0, 7); rg.stroke(); rg.strokeStyle = '#fff'; rg.lineWidth = 17; rg.lineCap = 'round'; for (let i = 0; i < 4; i++) { rg.beginPath(); rg.arc(0, 0, 104, i * 1.571 + 0.14, i * 1.571 + 1.43); rg.stroke(); }
      const disc = new T.PlaneGeometry(1.98, 1.98); disc.rotateX(-Math.PI / 2);
      const ring = (a, b, c, o) => { const m = new T.Mesh(new T.RingGeometry(a, b, 36), new T.MeshBasicMaterial({ color: c, transparent: true, opacity: o, depthWrite: false, side: T.DoubleSide })); m.rotation.x = -Math.PI / 2; m.visible = false; this.scene.add(m); return m; };
      this.mCarrier = new T.Mesh(disc, new T.MeshBasicMaterial({ map: new T.CanvasTexture(rc), transparent: true, depthWrite: false })); this.mCarrier.visible = false; this.scene.add(this.mCarrier); this.mTarget = ring(0.7, 0.95, '#ffd23c', 1);
      this.mTeam = Array.from({ length: 7 }, () => ring(0.5, 0.6, '#ffffff', 0.35));
      const arrow = new T.Mesh(new T.ConeGeometry(0.28, 0.5, 4), new T.MeshBasicMaterial({ color: '#ff4a1c' })); arrow.rotation.x = Math.PI; arrow.visible = false; this.scene.add(arrow); this.arrow = arrow;
      const tex = {}, cols = { gold: ['#ffd23c', '#8a5a00', '1000'], silber: ['#eef3f5', '#46555c', '500'], bronze: ['#e2935a', '#5b2a0c', '200'] };
      for (const k in cols) {
        const c = SUT.cv(128, 128), g = c.getContext('2d'), [a, b, t] = cols[k];
        g.beginPath(); g.arc(64, 64, 60, 0, 7); g.fillStyle = a; g.fill(); g.beginPath(); g.arc(64, 64, 48, 0, 7); g.fillStyle = b; g.fill(); g.beginPath(); g.arc(64, 64, 42, 0, 7); g.fillStyle = a; g.fill();
        g.fillStyle = b; g.font = `${t.length > 3 ? 37 : 46}px "Changa One", sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, 64, 68);
        tex[k] = new T.CanvasTexture(c); tex[k].colorSpace = T.SRGBColorSpace;
      }
      this.mRings = ['gold', 'silber', 'bronze'].map((k) => { const m = new T.Mesh(new T.CircleGeometry(1, 32), new T.MeshBasicMaterial({ map: tex[k], transparent: true, opacity: 0.93, side: T.DoubleSide })); m.visible = false; this.scene.add(m); return m; });
      const hint = new T.Mesh(new T.RingGeometry(0.55, 0.75, 32), new T.MeshBasicMaterial({ color: '#ff4a1c', transparent: true, side: T.DoubleSide, depthTest: false })); hint.visible = false; this.scene.add(hint); this.mHint = hint;
    }

    // ---------- Umkleide: ein Spieler groß im freien Bereich des Menüs ----------
    showroom(o) {
      this.mode = 'room'; this.match = null; this.ducksAway(); this.roomO = o;
      this.clearModels();
      SUT.detail = 1;
      const m = new SUT.PlayerModel(o.player, o.team, o.keeper ? SUT.keeperKit(o.team) : null);
      this.scene.add(m.root); this.models = [m];
      this.setBall(o.ball);
      // Beim Ausprobieren von Farben zieht das Stadion erst nach, wenn man kurz innehält
      const deck = () => { this.setStadium(o.team.kit.c1, SUT.colorDist(o.team.kit.c1, o.team.kit.c2) > 60 ? o.team.kit.c2 : '#ffffff', o.level); this.stadium.show({ teams: [o.team], text: o.team.name }); };
      const wx = this.wx; this.setWeather('abend'); this.replay = null; this.sparks.clear(); this.fire = 0;
      clearTimeout(this.deckT); if (this.stadium && wx === 'abend') this.deckT = setTimeout(deck, 350); else deck();
      [this.mCarrier, this.mTarget, this.arrow, this.mHint, ...this.mTeam, ...this.mRings].forEach((x) => (x.visible = false));
      this.roomAct = o.cheer ? { type: 'cheer', style: o.cheer, t: 0, dur: o.cheer === 'salto' ? 1.5 : o.cheer === 'sprung' ? 1 : 2.8 } : { type: 'wave', t: 0, dur: 1.8 }; this.tail = [];
      if (this.spin === undefined) this.spin = 0.35;
    }
    frameRoom(dt) {
      const m = this.models[0], o = this.roomO; if (!m) return;
      if (this.roomAct) { this.roomAct.t += dt; if (this.roomAct.t > this.roomAct.dur + (o.cheer ? 0.7 : 0)) this.roomAct = o.cheer ? { ...this.roomAct, t: 0 } : null; }
      if (!this.dragRoom) this.spin += (o.focus === 'boots' ? 0.5 : o.head ? 0.45 : o.cheer ? 0.06 : 0.12) * dt * (o.head || o.focus === 'boots' ? 1 : Math.cos(this.time * 0.4));
      m.root.position.set(0, 0, 14); m.root.rotation.y = this.spin;
      m.hold = !o.showBall && !o.cheer && !o.focus; m.pose(dt, 0, this.roomAct && this.roomAct.t < this.roomAct.dur ? this.roomAct : null, this.time);
      m.root.updateMatrixWorld(true);
      if (o.focus === 'trail') {
        // Der Ball kreist mit dem gewählten Schweif um den Spieler
        const a = this.time * 4.2, x = Math.cos(a) * 1.05, z = 14 + Math.sin(a) * 1.05, y = 1.25 + Math.sin(a * 0.5) * 0.45; this.ball.position.set(x, y, z); this.ball.rotation.x += dt * 9; this.tailC = this.trailO.fx ? this.trailO.c : ['#ffffff'];
        this.tail.push([x, y, z]); if (this.tail.length > 16) this.tail.shift(); if (dt > 0.001) this.crumbs(x, y, z, this.trailO.fx, this.trailO.c);
      } else if (o.cheer || o.focus) this.ball.position.set(0, -2, 14); else if (o.showBall) { this.ball.position.set(0.62, 0.24, 14.3); this.ball.rotation.set(0.3, this.time * 0.9, 0); } else { m.ballPlatz(this.ball.position); this.ball.rotation.set(0.3, this.spin + 0.6, 0); }
      this.mCarrier.visible = true; this.mCarrier.position.set(0, 0.03, 14); this.mCarrier.scale.setScalar(1.15);
      this.blob(0, 0, 14, 0); for (let i = 1; i < 16; i++) this.blob(i, 0, 0, 9); if (o.showBall) this.blob(15, 0.62, 14.3, 0, 0.6);
      // Kamera so verschieben, dass die Figur in der Mitte der freien Fläche steht
      const s = o.stage(), [H, cy] = o.head ? [0.86, 1.97] : o.cheer ? [3.5, 1.4] : o.focus === 'boots' ? [0.8, 0.26] : o.focus === 'trail' ? [3, 1.25] : o.focus === 'gloves' ? [1.95, 1.5] : [2.75, 1.1];
      const fov = 32; this.cam.fov = fov;
      const d = (H / 2 / Math.tan((fov * Math.PI) / 360)) * (this.h / Math.max(60, s.height)), wNeed = (o.head || o.focus === 'boots' ? 0.95 : 1.75) / 2 / Math.tan((fov * Math.PI) / 360) * (this.h / Math.max(60, s.width));
      const D = Math.min(Math.max(d, wNeed), 15); // nie hinter das Tor zurück
      this.cam.position.set(0, cy + D * (o.head ? 0.04 : 0.055), 14 + D); this.cam.lookAt(0, cy, 14);
      this.cam.setViewOffset(this.w, this.h, this.w / 2 - (s.left + s.width / 2), this.h / 2 - (s.top + s.height / 2), this.w, this.h);
      this.sun.target.position.set(0, 0, 14); this.sun.position.set(-15, 17, 32);
    }

    // Kleines Kopfbild für Listen und Frisurenauswahl
    thumb(hair, color, skin, figur = 'm') {
      this.thumbs = this.thumbs || {};
      const key = hair + color + skin + figur; if (this.thumbs[key]) return this.thumbs[key];
      if (!this.tScene) { this.tScene = new T.Scene(); this.tScene.add(new T.HemisphereLight('#ffffff', '#b5c7b0', 2)); const l = new T.DirectionalLight('#fff3dd', 2.4); l.position.set(-2, 3, 4); this.tScene.add(l); this.tCam = new T.PerspectiveCamera(25.5, 1, 0.1, 10); this.tCam.position.set(0, 0.16, 1.95); this.tCam.lookAt(0, 0.055, 0); }
      const q = SUT.detail; SUT.detail = 1;
      const g = new T.Group(), h = SUT.buildBust(hair, color, skin, figur === 'w' ? 'w' : 'm'); g.add(h); g.rotation.y = 0.5; this.tScene.add(g);
      const S = 168; this.r.setPixelRatio(1); this.r.setSize(S, S, false); this.r.setClearColor(0, 0); this.r.render(this.tScene, this.tCam);
      const c = SUT.cv(S, S); c.getContext('2d').drawImage(this.canvas, 0, 0);
      this.tScene.remove(g); h.dispose(); SUT.detail = q;
      this.r.setPixelRatio(Math.max(0.75, this.dpr * this.quality)); this.r.setSize(this.w, this.h, false);
      return (this.thumbs[key] = c.toDataURL());
    }

    // ---------- Spiel ----------
    startMatch(match, teams, ball) {
      clearTimeout(this.deckT); this.mode = 'match'; this.match = match; this.teams = teams;
      this.cam.clearViewOffset(); this.setWeather(match.wx.id);
      this.clearModels(); this.setBall(ball); this.setStadium(teams[0].kit.c1, teams[1].kit.c1, this.level, ...(match.event || [0, ''])); this.show = 0; if (this.stadium.big) { this.stadium.cheer = 1.5; if (this.stadium.big > 1) { this.stadium.unroll(11); this.show = 4.2; } } this.sparks.clear(); this.fire = 0;
      this.ducksAway(); this.duckAt = match.duel || match.drill || Math.random() > (match.duckRate ?? 0.15) ? 1e9 : match.duration * (0.12 + Math.random() * 0.68);
      const k0 = SUT.keeperKit(teams[0], teams[1]); teams[0].keeperC = k0.c1;
      const k1 = SUT.keeperKit(teams[1], teams[0]);
      this.kk = [k0, k1];
      SUT.detail = 0.62;
      this.models = match.players.map((p) => this.addModel(p));
      this.draw = null; this.trail = []; this.tail = []; this.camInit = false; this.slow = 0; this.intro = match.duel || match.drill ? 0.8 : 1.7; this.confetti = []; this.fkick = null;
      this.tape = []; this.tapeT = 0; this.goalAt = null; this.replay = null; this.speeds = [];
    }
    addModel(p) { const m = new SUT.PlayerModel(p.data, this.teams[p.team], p.i === 0 ? this.kk[p.team] : null); this.scene.add(m.root); return m; }
    replaceModel(p) { const i = this.match.players.indexOf(p); this.models[i].dispose(); this.models[i] = this.addModel(p); }

    // Zeitfaktor: beim Zeichnen läuft das Spiel in Zeitlupe
    timeScale() {
      if (this.match.drill) return this.draw && this.match.canDraw() ? 0.35 : 1;
      if (this.show > 0) return 0; // Choreo vor dem Finale: Der Anpfiff wartet
      if (this.draw && this.match.canDraw() && !this.match.pen) return this.draw.t < 3 + (this.match.club.zeit || 0) ? 0.13 : 0.5;
      return this.slow > 0 ? 0.32 : 1;
    }
    blob(i, x, z, y, k = 1) { const s = Math.max(0.001, k * (1 - y / 3)); this.bm.makeScale(s, 1, s).setPosition(x, 0.02, z); this.blobs.setMatrixAt(i, this.bm); this.blobs.instanceMatrix.needsUpdate = true; }

    // ---------- Entenfamilie ----------
    // Manchmal watschelt sie quer über den Platz. Sie läuft in echter Zeit, also auch, wenn das Spiel wartet
    waddle(dt) {
      const M = this.match, b = M.ball;
      if (!this.ducks) { if (M.clock < this.duckAt || M.phase !== 'play' || this.draw || M.setPiece) return; this.duckAt = 1e9; const dir = b.x > 0 ? -1 : 1; this.ducks = { ...SUT.buildDucks(), dir, x: b.x - dir * 15, z: clamp(b.z - 4, -L + 5, L - 9), t: 0, hop: 0, tapped: false }; { const D = this.ducks; for (let o = 4; o < 24; o += 0.5) { D.x = b.x - dir * o; const q = this.project(D.x, 0.5, D.z); if (q.x < -25 || q.x > this.w + 25) break; } } this.scene.add(this.ducks.root); if (this.onDucks) this.onDucks(); }
      const D = this.ducks; D.t += dt; D.hop = Math.max(0, D.hop - dt); D.x += D.dir * dt * (D.tapped ? 4.6 : 2.7);
      D.all.forEach((d, i) => {
        const x = D.x - D.dir * (i ? 0.95 + i * 0.72 : 0), q = D.t * (i ? 17 : 12) + i, hop = D.hop > 0 ? Math.abs(Math.sin(D.hop * 9 + i)) * 0.5 : 0;
        d.g.position.set(x, hop, D.z + Math.sin(x * 0.55) * 0.5); d.g.rotation.y = (D.dir > 0 ? 0 : Math.PI) - Math.cos(x * 0.55) * 0.25 * D.dir; d.b.rotation.x = Math.sin(q) * 0.13; d.feet[0].rotation.z = Math.sin(q) * 0.7; d.feet[1].rotation.z = -Math.sin(q) * 0.7;
      });
      if (Math.abs(D.x) > W + 9 || D.t > 30 || M.pen) this.ducksAway();
    }
    ducksAway() { if (this.ducks) { this.ducks.dispose(); this.ducks = null; } }
    tapDucks(p) {
      const D = this.ducks; if (!D || D.tapped) return false;
      for (const d of D.all) { const g = d.g.position, q = this.project(g.x, g.y + 0.4, g.z); if (Math.hypot(q.x - p.x, q.y - p.y) < 44) { D.tapped = true; D.hop = 1.05; if (this.onQuak) this.onQuak(); return true; } }
      return false;
    }

    // ---------- Torwiederholung ----------
    // Mitschnitt der letzten Sekunden: 30 Bilder je Sekunde Spielzeit, alte Bilder werden wiederverwendet
    record(gdt) {
      this.tapeT += gdt;
      const M = this.match, n = this.tape.length, last = n ? this.tape[n - 1].t : -1;
      if (this.tapeT - last < 1 / 31 || (this.goalAt !== null && this.tapeT > this.goalAt + 0.55)) return;
      const f = n >= 100 ? this.tape.shift() : { p: new Float32Array(14 * 5), acts: new Array(14), b: [0, 0, 0] };
      f.t = this.tapeT; f.b[0] = M.ball.x; f.b[1] = M.ball.y; f.b[2] = M.ball.z;
      M.players.forEach((q, i) => { const k = i * 5; f.p[k] = q.x; f.p[k + 1] = q.y; f.p[k + 2] = q.z; f.p[k + 3] = q.heading; f.p[k + 4] = Math.hypot(q.vx, q.vz); f.acts[i] = q.act ? { a: q.act, t: q.act.t } : null; });
      this.tape.push(f);
    }
    markGoal() { this.goalAt = this.tapeT; }
    startReplay() {
      if (this.goalAt === null || this.tape.length < 30) { this.goalAt = null; return false; }
      const end = this.tape[this.tape.length - 1].t, t0 = Math.max(this.tape[0].t, this.goalAt - 1.9), g = this.tape[this.tape.length - 1].b, sz = Math.sign(g[2]);
      const s = this.tape.find((f) => f.t >= t0).b, side = Math.sign(s[0] - g[0]) || 1;
      // Entweder von hinter dem Netz oder flach neben dem Pfosten
      const cam = Math.random() < 0.5 ? [-side * 3.4, 2.5, sz * (L + 4)] : [side * -(GW + 5.5), 1.5, sz * (L - 4.5)];
      this.replay = { t: t0, t1: end, i: 0, cam, sz }; this.draw = null; this.tail = [];
      return true;
    }
    stopReplay() { if (this.ducks) this.ducks.root.visible = true; this.replay = null; this.goalAt = null; this.tape = []; this.tail = []; this.camInit = false; }
    frameReplay(dt) {
      if (this.ducks) this.ducks.root.visible = false;
      const R = this.replay, F = this.tape, near = this.goalAt - R.t, sp = near < 0.5 && near > -0.2 ? 0.3 : 0.6, gdt = dt * sp;
      R.t += gdt; if (R.t >= R.t1) { R.done = true; return; }
      while (R.i < F.length - 2 && F[R.i + 1].t < R.t) R.i++;
      const a = F[R.i], c = F[R.i + 1], u = clamp((R.t - a.t) / (c.t - a.t), 0, 1), far = Math.hypot(c.b[0] - a.b[0], c.b[2] - a.b[2]) > 3 ? 0 : u;
      this.match.players.forEach((p, i) => {
        const m = this.models[i], k = i * 5, x = lerp(a.p[k], c.p[k], u), y = lerp(a.p[k + 1], c.p[k + 1], u), z = lerp(a.p[k + 2], c.p[k + 2], u), A = a.acts[i], h = Math.atan2(Math.sin(c.p[k + 3] - a.p[k + 3]), Math.cos(c.p[k + 3] - a.p[k + 3]));
        m.root.position.set(x, y, z); m.root.rotation.y = a.p[k + 3] + h * u; m.root.visible = true;
        m.pose(gdt, a.p[k + 4], A && { ...A.a, t: A.t + (R.t - a.t), flip: p.team ? 1 : -1 }, this.time); this.blob(i, x, z, y);
      });
      const B = this.ball, x = lerp(a.b[0], c.b[0], far), y = lerp(a.b[1], c.b[1], far), z = lerp(a.b[2], c.b[2], far); B.position.set(x, y + 0.04, z); B.rotation.x += gdt * 9; this.blob(14, x, z, Math.min(2.4, y), 0.5);
      if (near < 1.2) { this.tail.push([x, y + 0.04, z]); if (this.tail.length > 26) this.tail.shift(); } this.tailC = ['#ffd23c'];
      [this.mCarrier, this.mTarget, this.arrow, this.mHint, ...this.mTeam].forEach((q) => (q.visible = false));
      this.mRings.forEach((q) => (q.visible = R.cam[2] * R.sz < L)); // von hinten verdecken sie das Bild
      const tall = this.w / this.h < 0.85, gz = R.sz * L, k = clamp(1 - near / 1.6, 0, 1) * 0.55;
      this.cam.fov = tall ? 62 : 46; this.cam.position.set(...R.cam); this.look.set(lerp(x, 0, k), lerp(Math.max(0.8, y), 1.2, k), lerp(z, gz, k)); this.cam.lookAt(this.look);
      this.sun.target.position.set(this.look.x, 0, this.look.z); this.sun.position.set(this.look.x - 21, 24, this.look.z + 17);
      this.drawInk(dt, false);
    }

    frameMatch(dt, gdt) {
      if (this.replay) return this.frameReplay(dt);
      const M = this.match, b = M.ball, P = M.pen, wait = M.waiting(); // beim Warten stehen alle locker da
      if (!P && !M.drill) this.record(gdt);
      this.waddle(dt);
      this.scoreboard();
      this.slow = Math.max(0, this.slow - dt);
      if (this.draw) this.draw.t += dt;
      M.players.forEach((p, i) => {
        const m = this.models[i]; m.root.position.set(p.x, p.y, p.z); m.root.rotation.y = p.heading;
        if (p.act) p.act.flip = p.team || M.duel ? 1 : -1;
        m.wurf = !!M.wurf && M.wurf.p === p; this.speeds[i] = lerp(this.speeds[i] || 0, wait ? 0 : Math.hypot(p.vx, p.vz), wait ? Math.min(1, dt * 9) : 1); m.pose(wait ? dt : gdt, this.speeds[i], p.act, this.time);
        m.root.visible = !p.off && (!P || p === P.shooter || p === P.keeper || Math.abs(p.z) < 3);
        this.blob(i, p.x, p.z, m.root.visible ? p.y : 9);
      });
      const B = this.ball, dx = b.x - B.position.x, dz = b.z - B.position.z;
      B.position.set(b.x, b.y + 0.04, b.z);
      if (M.wurf) this.models[M.players.indexOf(M.wurf.p)].handPlatz(B.position);
      this.blob(14, b.x, b.z, Math.min(2.4, b.y), 0.5); this.blob(15, 0, 0, 9);
      const dist = Math.hypot(dx, dz);
      // Lichtschweif hinter schnellen Bällen
      if (dist > 3) this.tail = []; else if (gdt > 0.0005 && !b.owner && dist / gdt > 10) this.tail.push([b.x, b.y + 0.04, b.z]); else this.tail.shift();
      if (this.tail.length > 16) this.tail.shift();
      // Eigene Bälle ziehen den gekauften Schweif hinter sich her, der Feuerschuss brennt immer
      const shot = b.path && b.path.kind === 'shot', fire = b.path && b.path.fire, mine = b.lastTeam === 0 && !M.duel, tr = this.trailO, own2 = mine && tr && tr.fx;
      if (fire) { this.tailC = ['#fff3a0', '#ff9a14', '#ff3b12']; if (gdt > 0.0005) this.crumbs(b.x, b.y, b.z, 'funken', ['#ffe14a', '#ff8a14', '#ff3b12'], 3); }
      else if (b.path) { this.tailC = own2 ? tr.c : shot ? ['#ff7a30'] : ['#ffffff']; if (own2 && gdt > 0.0005 && dist / gdt > 10) this.crumbs(b.x, b.y, b.z, tr.fx, tr.c); }
      // Fünf Pässe in Folge: Der Ball glüht schon am Fuß
      if (M.hot && b.owner && b.owner.team === 0 && dt > 0.001 && Math.random() < dt * 40) this.crumbs(b.x, b.y + 0.1, b.z, 'funken', ['#ffe14a', '#ff8a14', '#ff3b12']);
      if (dist > 0.001 && dist < 3) B.rotateOnWorldAxis(this.v.set(dz / dist, 0, -dx / dist), dist / 0.24);
      // Markierungen
      const own = b.owner && b.owner.team === 0 ? b.owner : null, can = M.canDraw();
      this.mCarrier.visible = !!own && !P; if (own) { this.mCarrier.position.set(own.x, 0.03, own.z); this.mCarrier.scale.setScalar((wait ? 1.12 : 1) + Math.sin(this.time * 6) * (wait ? 0.1 : 0.05)); this.mCarrier.rotation.y = this.time * 1.4; this.mCarrier.material.color.set(wait ? '#ffe27a' : '#ffffff'); }
      this.arrow.visible = !!own && !P && !this.draw; if (own) this.arrow.position.set(own.x, 2.85 + Math.sin(this.time * 6) * 0.1 + own.y, own.z);
      const c = this.teams[0].kit.c1; this.mTeam.forEach((r, i) => { const p = M.players[i]; r.visible = !P && !M.drill && p !== own; r.position.set(p.x, 0.025, p.z); r.material.color.set(c); r.material.opacity = 0.75; r.scale.setScalar(1); });
      // Einfacher Modus: Wer frei steht, leuchtet
      if (wait && own) M.team(0).forEach((p, i) => { if (!i || p === own || M.lane(b, p, 1) < 1.5) return; const r = this.mTeam[i]; r.material.color.set('#ffe23c'); r.material.opacity = 1; r.scale.setScalar(1.45 + Math.sin(this.time * 5 + i) * 0.12); });
      const rec = this.draw && this.draw.receiver; this.mTarget.visible = !!rec; if (rec) this.mTarget.position.set(rec.x, 0.04, rec.z);
      M.rings.forEach((q, i) => { const m = this.mRings[i], pul = 1 + Math.sin(this.time * 3 + i * 2) * 0.04; m.visible = !P; m.position.set(q.x, q.y, -L + 0.02); m.scale.setScalar(q.r * pul); });
      this.mHint.visible = !!(P && P.turn === 1 && P.hint && P.state === 'run' && P.t < 0.75);
      if (this.mHint.visible) { this.mHint.position.set(P.hint.x, P.hint.y, L); this.mHint.scale.setScalar(1.35 - P.t * 0.5); this.mHint.material.opacity = 1 - P.t / 0.8; }
      this.camera(dt);
      this.drawInk(dt, can);
    }
    // Freistoß vor dem Tor: hinter dem Ball, mit Mauer und ganzem Tor im Bild
    freeCam(x, z, vf) {
      const tall = this.w / this.h < 0.85, l = Math.hypot(x, z + L), ux = -x / l, uz = (-L - z) / l, h = tall ? 6 : 3.9, at = l * 0.42;
      // so weit zurück, dass der Ball über dem Hinweis unten im Bild bleibt
      let B = tall ? 8.5 : 6; const low = () => Math.atan(h / B) - Math.atan((h - 0.6) / (B + at));
      while (low() > Math.atan((tall ? 0.42 : 0.5) * Math.tan((vf * Math.PI) / 360)) && B < 20) B += 0.25;
      return { p: [x - ux * B, h, z - uz * B], l: [x + ux * at, 0.6, z + uz * at] };
    }
    // Ecke: Kamera so drehen und zurücksetzen, dass Ball, Tor und Strafraum zusammen ins freie Bild passen
    cornerCam(x, z, vf) {
      const key = [Math.sign(x), Math.sign(z), this.w, this.h].join(); if (this.cc && this.cc.key === key) return this.cc;
      const tall = this.w / this.h < 0.85, sx = Math.sign(x), sz = Math.sign(z);
      const pts = [[x + sx * 0.9, 0, z], [x, 1.9, z], [-GW, 0, sz * L], [GW, 0, sz * L], [-GW, GH, sz * L], [GW, GH, sz * L], [-6.5, 0, sz * (L - 6)], [6.5, 0, sz * (L - 6)], [-6.5, 0, sz * (L - 12)], [6.5, 0, sz * (L - 12)]];
      const yaw = !tall ? 1.2 : sz > 0 ? 0.62 : 0.4, pitch = tall ? 0.7 : 0.5, dir = [-sx * Math.cos(yaw) * Math.cos(pitch), -Math.sin(pitch), -Math.sin(yaw) * Math.cos(pitch)];
      // Freie Fläche ohne Spielstand oben und Knopf unten
      return (this.cc = this.fitCam(key, pts, dir, new T.Vector3(x * 0.4, 0, z - sz * 5), 74, this.h - (tall ? 92 : sz > 0 ? 84 : 24), vf));
    }
    // Abstand und Blickpunkt suchen, bei denen alle Punkte in die freie Fläche zwischen y0 und y1 passen
    fitCam(key, pts, dir, look, y0, y1, vf) {
      const cam = new T.PerspectiveCamera(vf, this.w / this.h, 0.1, 300), v = new T.Vector3(), m = Math.min(28, this.w * 0.06), x0 = m, x1 = this.w - m; let D = 24;
      for (let i = 0; i < 24; i++) {
        cam.position.set(look.x - dir[0] * D, look.y - dir[1] * D, look.z - dir[2] * D); cam.lookAt(look); cam.updateMatrixWorld();
        let a = 1e9, b = -1e9, c = 1e9, d = -1e9;
        for (const p of pts) { v.set(...p).project(cam); const X = ((v.x + 1) / 2) * this.w, Y = ((1 - v.y) / 2) * this.h; a = Math.min(a, X); b = Math.max(b, X); c = Math.min(c, Y); d = Math.max(d, Y); }
        const mpp = (2 * D * Math.tan((vf * Math.PI) / 360)) / this.h, ex = ((a + b) / 2 - (x0 + x1) / 2) * mpp, ey = ((c + d) / 2 - (y0 + y1) / 2) * mpp;
        look.addScaledVector(v.setFromMatrixColumn(cam.matrixWorld, 0), ex).addScaledVector(v.setFromMatrixColumn(cam.matrixWorld, 1), -ey);
        D = clamp(D * lerp(1, Math.max((b - a) / (x1 - x0), (d - c) / (y1 - y0)), 0.7), 9, 60);
      }
      return { key, p: [look.x - dir[0] * D, look.y - dir[1] * D, look.z - dir[2] * D], l: [look.x, look.y, look.z] };
    }
    camera(dt) {
      const M = this.match, b = M.ball, P = M.pen, tall = this.w / this.h < 0.85;
      // Beim Zeichnen steht die Kamera still, sonst verrutscht der Strich gegenüber dem Feld
      if (this.draw && this.camInit && (M.canDraw() || P)) return;
      // Bildausschnitt: im Hochformat weiter weg, damit links und rechts genug zu sehen ist
      const hf = tall ? 43 : 58, vf = clamp((2 * Math.atan(Math.tan((hf * Math.PI) / 360) / (this.w / this.h)) * 180) / Math.PI, 30, 68);
      this.cam.fov = lerp(this.cam.fov, vf, this.camInit ? Math.min(1, dt * 4) : 1);
      const e = this.v; let k = 2.6;
      let px, py, pz, lx, ly, lz;
      if (P && P.state !== 'done') {
        // so weit zurück, dass Ball oder Torlinie auch auf flachen Bildschirmen über dem unteren Rand bleibt
        const back = (B, h, y, at, k) => { const lim = Math.atan(k * Math.tan((vf * Math.PI) / 360)); while (B < 30 && Math.atan(h / B) - Math.atan((h - y) / (B + at)) > lim) B += 0.25; return B; };
        if (P.turn === 0 || M.duel) { px = 0; py = tall ? 4.6 : 2.9; ly = tall ? 1.2 : 0.8; pz = -L + 11 + back(tall ? 11 : 6.8, py, ly, 11, 0.56); lx = 0; lz = -L; }
        else { px = 0; py = tall ? 4.8 : 3.4; ly = 1.1; pz = L + back(tall ? 12 : 7, py, ly, 7, 0.8); lx = 0; lz = L - 7; }
        k = 5;
      } else {
        const near = clamp((b.z + 6) / -20, 0, 1), own = clamp((b.z - 8) / 22, 0, 1); // Nähe zum gegnerischen / eigenen Tor
        const far = 1 + near * clamp((Math.abs(b.x) - 9) / 12, 0, 1) * (tall ? 0.55 : 0.35); // außen weiter weg, damit Ball und Tor zu sehen sind
        const back = (tall ? lerp(17, 14.5, near) : lerp(16, 13, near)) * far, up = (tall ? lerp(23, 14, near) : lerp(12.5, 8.5, near)) * far;
        const cx = b.x * lerp(0.8, 0.62, near);
        const bz = Math.min(b.z, L - 5);
        px = cx; pz = bz + back; py = up + own * 2;
        lx = cx * lerp(1, 0.55, near); lz = bz - (tall ? 5 : 5.2) - near * (tall ? 4 : 3); ly = 0;
        // Der Ball bleibt immer im Bild: Kamera nur so weit zu ihm schieben wie nötig
        const off = (t) => { const X = lerp(px, b.x, t), fx = lerp(lx, b.x, t) - X, fz = lz - pz, fy = ly - py, h = Math.hypot(fx, fz), n = Math.hypot(h, fy), ox = b.x - X, oz = b.z - pz; return Math.abs((ox * -fz + oz * fx) / h) / (((ox * fx - py * fy + oz * fz) / n) * Math.tan((vf * Math.PI) / 360) * (this.w / this.h)); };
        if (off(0) > 0.78) { let a = 0, c = 1; for (let i = 0; i < 9; i++) { const t = (a + c) / 2; if (off(t) > 0.78) a = t; else c = t; } px = lerp(px, b.x, c); lx = lerp(lx, b.x, c); }
        // Querformat: außen liegt der Ball sonst hinter dem Hinweis oder dem Knopf zum Auswechseln
        if (!tall) {
          const lim = lerp(1, clamp(1 - 200 / this.h, 0.38, 0.8), clamp((Math.abs(b.x) - 10) / 9, 0, 1)), low = (t) => { const fx = lx - px, fy = ly - py, fz = lerp(lz, b.z, t) - pz, h = Math.hypot(fx, fz), n = Math.hypot(h, fy), ox = b.x - px, oz = b.z - pz; return ((-(ox * fx + oz * fz) * fy) / h - py * h) / ((ox * fx - py * fy + oz * fz) * Math.tan((vf * Math.PI) / 360)); };
          if (low(0) < -lim) { let a = 0, c = 1; for (let i = 0; i < 9; i++) { const t = (a + c) / 2; if (low(t) < -lim) a = t; else c = t; } lz = lerp(lz, b.z, c); }
        }
        if (M.phase === 'restart' || M.setPiece) k = 4.5; // bei Einwurf und Abstoß schneller da sein
        // von der Ecke bis zum Ende der Flanke
        const q = M.phase === 'restart' && M.pending && M.pending.kind === 'corner' ? M.pending : M.setPiece && !M.wurf && Math.abs(b.z) > L - 1 && Math.abs(b.x) > W - 1 ? b : null;
        if (q) { this.corner = { x: Math.sign(q.x) * (W - 0.4), z: Math.sign(q.z) * (L - 0.4), path: null }; }
        else if (this.corner) { if (!this.corner.path) this.corner.path = b.path; if (!b.path || b.path !== this.corner.path || M.phase !== 'play') this.corner = null; }
        if (this.corner) { const c = this.cornerCam(this.corner.x, this.corner.z, vf); [px, py, pz] = c.p; [lx, ly, lz] = c.l; k = 5; }
        // Freistoß: von der Vorbereitung bis der Ball angekommen ist
        const f = M.phase === 'restart' && M.pending && M.pending.kind === 'freekick' && M.pending.team === 0 && M.shootable(0, M.pending.x, M.pending.z) ? M.pending : M.free && M.free.team === 0 ? M.free : null;
        if (M.drill) this.fkick = { x: M.drill.x, z: M.drill.z, path: null };
        else if (f) this.fkick = { x: f.x, z: f.z, path: null };
        else if (this.fkick) { if (!this.fkick.path) this.fkick.path = b.path; if (!b.path || b.path !== this.fkick.path || M.phase !== 'play') this.fkick = null; }
        if (this.fkick) { const c = this.freeCam(this.fkick.x, this.fkick.z, vf); [px, py, pz] = c.p; [lx, ly, lz] = c.l; k = 5; }
        if (M.phase === 'goal' && M.goalBy && M.phaseT < 3) { const g = M.goalBy; px = g.x * 0.86; py = 2.7; pz = g.z + (tall ? 7.4 : 6.6); lx = g.x; ly = tall ? 1.35 : 2; lz = g.z; k = 4; }
      }
      // Zum Anpfiff schwebt die Kamera aus dem Stadionrund herein
      if (this.show > 0) {
        // Langsamer Schwenk über die Ränge
        this.show -= dt; const u = matchMedia('(prefers-reduced-motion: reduce)').matches ? 0.5 : 1 - this.show / 4.2, e = u * u * (3 - 2 * u); this.pos.set(lerp(-9, 5, e) * (tall ? 0.55 : 1), lerp(9, 7.4, e), tall ? -6 : -1); this.look.set(lerp(-7, 2, e) * (tall ? 0.7 : 1), tall ? 6 : 7.4, -45); this.camInit = true;
        this.cam.position.copy(this.pos); this.cam.lookAt(this.look); return;
      }
      if (this.intro > 0) { if (!this.camInit) { this.pos.set(-17, 9, 27); this.look.set(4, 3, -14); this.camInit = true; } this.intro -= dt; k = M.canDraw() ? 7 : lerp(5, 1.4, Math.max(0, this.intro) / 1.7); }
      const f = this.camInit ? 1 - Math.exp(-dt * k) : 1; this.camInit = true;
      this.pos.lerp(e.set(px, py, pz), f); this.look.lerp(e.set(lx, ly, lz), f);
      this.shake = Math.max(0, this.shake - dt * 1.6);
      this.cam.position.copy(this.pos); if (this.shake) { this.cam.position.x += Math.sin(this.time * 70) * this.shake * 0.25; this.cam.position.y += Math.cos(this.time * 61) * this.shake * 0.2; }
      this.cam.lookAt(this.look);
      this.sun.target.position.set(this.look.x, 0, this.look.z + 3); this.sun.position.set(this.look.x - 21, 24, this.look.z + 17);
    }

    // Spielstand auf der Videowand
    scoreboard(goal) {
      const M = this.match, P = M.pen, k = M.duel || (P && !P.single);
      if (goal) this.goalT = this.time + 3.4;
      if (this.stadium) this.stadium.show({ teams: this.teams, big: this.goalT > this.time, text: this.goalT > this.time ? SUT.L('TOR!') : M.drill ? String(M.drill.points) : k ? P.kicks.map((q) => q.filter(Boolean).length).join(':') : M.score.join(':'), small: this.goalT > this.time ? '' : M.drill ? SUT.L('Zielschießen') : P ? SUT.L('Elfmeter') : SUT.L`${M.half}. Halbzeit` });
    }
    // Was beim Schießen und Grätschen vom Boden aufspritzt: Halme, Wasser oder Schnee
    dirt(x, z, n, up = 2.2) {
      const [cols, size] = { regen: [['#dcebf5', '#b9d3e2', '#7fae88'], 0.07], schnee: [['#ffffff', '#eef5fb', '#ffffff'], 0.13] }[this.wx] || [['#2c8a35', '#4fb04a', '#1f6d2b', '#7a5a34'], 0.075];
      for (let i = 0; i < n; i++) { const a = Math.random() * 6.3, v = 0.6 + Math.random() * 1.9; this.sparks.add({ x: x + Math.cos(a) * 0.15, y: 0.08, z: z + Math.sin(a) * 0.15, vx: Math.cos(a) * v, vy: up * (0.5 + Math.random() * 0.8), vz: Math.sin(a) * v, life: 0.45 + Math.random() * 0.4, size: size * (0.7 + Math.random() * 0.7), c: cols[i % cols.length] }); }
    }
    // Kamerablitze auf den Rängen: vereinzelt immer, viele beim Jubel
    flashes(dt) {
      const S = this.stadium, rate = (this.wx === 'tag' || this.wx === 'schnee' ? 1.2 : 3) + S.cheer * 26 + (S.choreo > 0 ? 60 : 0); if (Math.random() > rate * dt || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      const s = S.seats[Math.floor(Math.random() * S.seats.length)]; if (S.choreo > 0) { this.sparks.add({ x: s[0] * 0.92, y: s[1] + 3 + Math.random() * 5, z: s[2] * 0.92, vx: Math.random() - 0.5, vy: 1.5, vz: Math.random() - 0.5, g: 1.3, drag: 0.5, life: 4.5, size: 0.3, c: ['#ffffff', '#ffd23c', this.teams[0].kit.c1][Math.floor(Math.random() * 3)] }); return; }
      this.sparks.add({ x: s[0] + Math.sin(s[3]) * 0.4, y: s[1] + 0.95, z: s[2] + Math.cos(s[3]) * 0.4, g: 0, life: 0.16, size: 1.5, glow: 1, c: '#ffffff' });
    }
    // Feuerfontänen hinter dem Tor
    fountains(dt) {
      this.fire -= dt; this.fireN = (this.fireN || 0) + dt * 330; if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      for (; this.fireN > 1; this.fireN--) { const k = Math.floor(Math.random() * 4); this.sparks.add({ x: [-9.5, -6.2, 6.2, 9.5][k] + (Math.random() - 0.5) * 0.2, y: 0.2 + Math.random() * 0.4, z: -L - 2.6, vx: (Math.random() - 0.5) * 1.3, vy: 5 + Math.random() * 6, vz: (Math.random() - 0.5) * 1.3, life: 0.5 + Math.random() * 0.6, size: 0.38 + Math.random() * 0.45, glow: 1, g: 8, drag: 0.4, c: ['#ffd76a', '#ffb23c', '#ffe08a'][Math.floor(Math.random() * 3)] }); }
    }

    // ---------- Fingerstrich ----------
    bindInput() {
      const c = this.ink, at = (e) => { const r = c.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
      c.addEventListener('pointerdown', (e) => {
        SUT.sound.unlock();
        if (this.show > 0) { this.show = 0; return; } // Schwenk über die Ränge überspringen
        if (this.mode === 'room') { this.dragRoom = { x: e.clientX }; return; }
        if (this.replay) { this.replay.done = true; return; }
        if (!this.match || this.paused || this.draw) return;
        try { c.setPointerCapture(e.pointerId); } catch (x) { /* ältere Browser */ }
        this.draw = { id: e.pointerId, pts: [at(e)], t: 0, start: performance.now() };
      });
      c.addEventListener('pointermove', (e) => {
        if (this.dragRoom) { this.spin += (e.clientX - this.dragRoom.x) * 0.012; this.dragRoom.x = e.clientX; return; }
        const d = this.draw; if (!d || d.id !== e.pointerId) return;
        for (const q of e.getCoalescedEvents ? e.getCoalescedEvents().concat(e) : [e]) { const p = at(q), l = d.pts[d.pts.length - 1]; if (Math.hypot(p.x - l.x, p.y - l.y) > 4) d.pts.push(p); }
        this.preview();
      });
      const end = (e, cancel) => {
        this.dragRoom = null;
        const d = this.draw; if (!d || d.id !== e.pointerId) return;
        this.draw = null; if (!cancel && !this.paused) this.release(d);
      };
      addEventListener('pointerup', (e) => end(e, false)); addEventListener('pointercancel', (e) => end(e, true));
      c.addEventListener('touchstart', (e) => e.preventDefault(), { passive: false });
      c.addEventListener('contextmenu', (e) => e.preventDefault());
    }
    project(x, y, z) { const v = this.v.set(x, y, z).project(this.cam); return { x: ((v.x + 1) / 2) * this.w, y: ((1 - v.y) / 2) * this.h }; }
    rayAt(p) { this.ray.setFromCamera(new T.Vector2((p.x / this.w) * 2 - 1, 1 - (p.y / this.h) * 2), this.cam); return this.ray.ray; }
    planeZ(p, z) { const r = this.rayAt(p), t = (z - r.origin.z) / r.direction.z; return t > 0 ? { x: r.origin.x + r.direction.x * t, y: r.origin.y + r.direction.y * t } : null; }
    ground(p) { const r = this.rayAt(p); if (r.direction.y > -0.01) return { x: r.origin.x + r.direction.x * 80, z: -L - 20 }; const t = -r.origin.y / r.direction.y; return { x: r.origin.x + r.direction.x * t, z: r.origin.z + r.direction.z * t }; }

    // Aus der gezeichneten Linie wird ein Schuss, ein Pass oder eine Flanke.
    interpret(d) {
      const M = this.match, b = M.ball, end = d.pts[d.pts.length - 1];
      // ein Pass ist unterwegs: der Strich gilt ab dem Punkt, an dem er ankommt
      const s = b.path && !b.owner ? { x: b.path.end.x, y: 0.2, z: b.path.end.z } : { x: b.x, y: b.y, z: b.z };
      let len = 0; for (let i = 1; i < d.pts.length; i++) len += Math.hypot(d.pts[i].x - d.pts[i - 1].x, d.pts[i].y - d.pts[i - 1].y);
      if (len < 26) return null;
      const g = this.planeZ(end, -L), sec = Math.max(0.05, (performance.now() - d.start) / 1000), power = clamp(len / sec / (this.h * 2.2), 0, 1);
      if (g && Math.abs(g.x) < GW + 1.6 && g.y > -0.12 && g.y < GH + 1.6 && (s.z < 6 || M.pen)) {
        // Schuss: seitliche Abweichung vom geraden Weg, umgerechnet in Meter
        const y = clamp(g.y, 0.2, GH + 1.6), dev = [];
        for (let i = 0; i <= 14; i++) {
          // ein Meter quer zur Schussbahn, wie er auf dem Bildschirm aussieht
          const t = i / 14, wx = lerp(s.x, g.x, t), wy = lerp(s.y, y, t), wz = lerp(s.z, -L, t), a = this.project(wx, wy, wz), one = Math.abs(this.project(wx + 1, wy, wz).x - a.x) || 1, q = Math.hypot(g.x - s.x, L + s.z) || 1;
          const m = Math.max(one * 0.3, this.project(wx + (L + s.z) / q, wy, wz + (g.x - s.x) / q).x - a.x);
          let o = 0;
          for (let k = 1; k < d.pts.length; k++) { const u = d.pts[k - 1], w = d.pts[k]; if ((u.y - a.y) * (w.y - a.y) <= 0 && u.y !== w.y) { o = (lerp(u.x, w.x, (a.y - u.y) / (w.y - u.y)) - a.x) / m; break; } }
          dev.push(clamp(o, -5, 5) * Math.sin(Math.PI * Math.min(1, Math.max(0, t))) ** 0.35);
        }
        return { kind: 'shot', x: clamp(g.x, -GW - 1.6, GW + 1.6), y, z: -L, dev: smooth(dev), power };
      }
      const pts = d.pts.map((p) => this.ground(p)), e = pts[pts.length - 1];
      e.x = clamp(e.x, -W + 0.6, W - 0.6); e.z = clamp(e.z, -L + 0.8, L - 0.8);
      const dx = e.x - s.x, dz = e.z - s.z, D = Math.hypot(dx, dz);
      if (D < 1.5) return null;
      const dev = [0]; for (let i = 1; i < 14; i++) { const f = (i / 14) * (pts.length - 1), k = Math.min(pts.length - 2, Math.floor(f)); const x = lerp(pts[k].x, pts[k + 1].x, f - k), z = lerp(pts[k].z, pts[k + 1].z, f - k); const along = ((x - s.x) * dx + (z - s.z) * dz) / D; dev.push(along < 0 ? 0 : clamp(((x - s.x) * -dz + (z - s.z) * dx) / D, -9, 9)); }
      dev.push(0);
      return { kind: D > 17 ? 'cross' : 'pass', x: e.x, y: 0, z: e.z, dev: smooth(dev), power };
    }
    preview() {
      if (this.onStroke) this.onStroke();
      const d = this.draw, M = this.match; d.spec = null; d.receiver = null;
      if (!M.canDraw()) return;
      let s = this.interpret(d); if (M.drill && s && s.kind !== 'shot') s = null; d.spec = s;
      if (s && s.kind !== 'shot' && !M.pen) d.receiver = M.findReceiver({ end: s }, M.ball.owner || (M.ball.path && M.ball.path.receiver) || M.players[0]);
    }
    release(d) {
      const M = this.match, P = M.pen;
      if (d.pts.length < 4 && this.tapDucks(d.pts[0])) return;
      if (M.duel && P && P.state === 'hide') { const g = this.planeZ(d.pts[d.pts.length - 1], -L); if (g) M.duelDive(g.x, g.y); return; }
      if (P && P.turn === 1 && !M.duel) { const g = this.planeZ(d.pts[d.pts.length - 1], L); if (g && M.userDive(g.x, g.y)) this.trail.push({ pts: d.pts, a: 1, c: '#ffd23c' }); return; }
      if (!M.canDraw()) { if (M.userPress() && this.onPress) this.onPress(); return; }
      const s = this.interpret(d);
      if (!s) return;
      if (M.userKick(s)) { this.trail.push({ pts: d.pts, a: 1, c: s.kind === 'shot' ? '#ff4a1c' : '#ffffff' }); if (this.onDraw) this.onDraw(s.kind); }
    }
    chalk(pts, c, a, w) {
      const g = this.g; if (pts.length < 2) return;
      g.globalAlpha = a; g.lineCap = g.lineJoin = 'round';
      for (const [lw, st] of [[w + 5, 'rgba(6,40,20,.45)'], [w, c]]) {
        g.beginPath(); g.moveTo(pts[0].x, pts[0].y);
        for (let i = 1; i < pts.length - 1; i++) g.quadraticCurveTo(pts[i].x, pts[i].y, (pts[i].x + pts[i + 1].x) / 2, (pts[i].y + pts[i + 1].y) / 2);
        const e = pts[pts.length - 1]; g.lineTo(e.x, e.y); g.lineWidth = lw; g.strokeStyle = st; g.stroke();
      }
      const e = pts[pts.length - 1], q = pts[Math.max(0, pts.length - 4)], an = Math.atan2(e.y - q.y, e.x - q.x);
      g.beginPath(); g.moveTo(e.x + Math.cos(an) * 13, e.y + Math.sin(an) * 13); g.lineTo(e.x + Math.cos(an + 2.35) * 15, e.y + Math.sin(an + 2.35) * 15); g.lineTo(e.x + Math.cos(an - 2.35) * 15, e.y + Math.sin(an - 2.35) * 15); g.closePath(); g.fillStyle = c; g.fill();
      g.globalAlpha = 1;
    }
    drawInk(dt, can) {
      const g = this.g, d = this.draw, b = this.match.ball; g.setTransform(this.dpr, 0, 0, this.dpr, 0, 0); g.clearRect(0, 0, this.w, this.h);
      this.drawTail();
      this.trail = this.trail.filter((t) => (t.a -= dt * 2.2) > 0); this.trail.forEach((t) => this.chalk(t.pts, t.c, t.a, 6));
      const guard = this.match.pen && this.match.pen.turn === 1 && !this.match.duel;
      if (d && (can || guard)) {
        const s = d.spec;
        if (d.pts.length > 1) {
          const pts = guard ? d.pts : [b.path && !b.owner ? this.project(b.path.end.x, 0.2, b.path.end.z) : this.project(b.x, b.y, b.z), ...d.pts.slice(1)];
          this.chalk(pts, s && s.kind === 'shot' ? '#ff4a1c' : '#ffffff', 1, 7);
          if (s) {
            const t = SUT.L(this.match.wurf ? 'Einwurf' : { shot: 'Schuss', pass: 'Pass', cross: 'Flanke' }[s.kind]), e = pts[pts.length - 1]; g.font = '22px "Changa One", sans-serif'; g.textAlign = 'center';
            const x = clamp(e.x, 50, this.w - 50), y = Math.max(96, e.y - 34); g.lineWidth = 6; g.strokeStyle = 'rgba(6,40,20,.85)'; g.lineJoin = 'round'; g.strokeText(t, x, y); g.fillStyle = '#fff'; g.fillText(t, x, y);
          }
        }
      }
      this.snips(dt);
    }
    // Lichtschweif: von außen nach innen übereinander gezeichnet, jede Farbe etwas schmaler
    drawTail() {
      const g = this.g, n = this.tail.length, C = this.tailC || ['#ffffff'], bow = C.length > 4; if (n < 2) return;
      const P = this.tail.map((t) => { const q = this.project(...t); return { x: q.x, y: q.y, r: 0 }; }); P.forEach((q, i) => { q.r = Math.abs(this.project(this.tail[i][0] + 0.2, this.tail[i][1], this.tail[i][2]).x - q.x); });
      g.lineCap = bow ? 'butt' : 'round';
      for (let c = C.length - 1; c >= 0; c--) for (let i = 1; i < n; i++) {
        const k = i / n, p = P[i - 1], q = P[i], w = clamp(q.r * 2 * k * (C.length > 1 ? 1.35 : 1), 1, 38); let ox = 0, oy = 0, lw = w * (bow ? 1.15 / C.length : 1 - (C.length - 1 - c === 0 ? 0 : (C.length - 1 - c) * 0.3));
        if (bow) { const l = Math.hypot(q.x - p.x, q.y - p.y) || 1, o = ((c + 0.5) / C.length - 0.5) * w; ox = (-(q.y - p.y) / l) * o; oy = ((q.x - p.x) / l) * o; lw = Math.max(1, lw); }
        g.globalAlpha = k * (C.length > 1 ? 0.72 : 0.5); g.strokeStyle = C[c]; g.lineWidth = lw; g.beginPath(); g.moveTo(p.x + ox, p.y + oy); g.lineTo(q.x + ox, q.y + oy); g.stroke();
      }
      g.globalAlpha = 1;
    }
    drawRoomTail() { this.cam.updateProjectionMatrix(); this.cam.updateMatrixWorld(); this.drawTail(); }
    // Was vom Schweif herunterfällt
    crumbs(x, y, z, fx, cols, n = 1) {
      if (!fx || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      const o = { funken: { glow: 1, g: -1.5, life: 0.5, size: 0.3 }, flocken: { glow: 0, g: 1.2, life: 0.9, size: 0.13 }, blasen: { glow: 0, g: -1.1, life: 1.3, size: 0.24 }, tropfen: { glow: 0, g: 9, life: 0.6, size: 0.16 }, sterne: { glow: 1, g: 2, life: 0.7, size: 0.2 }, gold: { glow: 1, g: 3, life: 0.8, size: 0.17 } }[fx];
      for (let i = 0; i < n; i++) { const r = () => Math.random() - 0.5; this.sparks.add({ x: x + r() * 0.3, y: y + r() * 0.3, z: z + r() * 0.3, vx: r() * 1.4, vy: r() * 1.2 + 0.4, vz: r() * 1.4, drag: 0.6, ...o, life: o.life * (0.6 + Math.random() * 0.7), size: o.size * (0.6 + Math.random() * 0.8), c: cols[Math.floor(Math.random() * cols.length)] }); }
    }
    snips(dt) {
      const g = this.g;
      if (this.confetti.length) {
        this.confetti = this.confetti.filter((c) => c.y < this.h + 20);
        for (const c of this.confetti) { c.vy += 420 * dt; c.x += c.vx * dt; c.y += c.vy * dt; c.r += c.w * dt; g.save(); g.translate(c.x, c.y); g.rotate(c.r); g.scale(1, Math.abs(Math.cos(c.r * 1.7)) + 0.15); g.fillStyle = c.c; g.fillRect(-5, -3, 10, 7); g.restore(); }
      }
    }
    party(cols) {
      if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      for (let i = 0; i < 110; i++) this.confetti.push({ x: Math.random() * this.w, y: -20 - Math.random() * this.h * 0.5, vx: (Math.random() - 0.5) * 120, vy: 60 + Math.random() * 160, r: Math.random() * 6, w: (Math.random() - 0.5) * 9, c: cols[i % cols.length] });
    }

    render(dt, gdt) {
      this.time += dt;
      if (this.stadium) this.stadium.animate(this.time, dt);
      this.fall.tick(this.time, this.look); this.sky.tick(this.time);
      if (this.fire > 0 && dt > 0.001) this.fountains(dt); if (this.stadium && dt > 0.001) this.flashes(dt); this.sparks.tick(this.mode === 'match' && !this.replay ? gdt : dt, this.r.domElement.height);
      if (this.mode === 'match') this.frameMatch(dt, gdt); else { this.g.setTransform(this.dpr, 0, 0, this.dpr, 0, 0); this.g.clearRect(0, 0, this.w, this.h); this.frameRoom(dt); if (this.roomO && this.roomO.focus === 'trail') this.drawRoomTail(); this.snips(dt); }
      this.cam.updateProjectionMatrix();
      this.r.render(this.scene, this.cam);
      // Auflösung senken, wenn das Gerät nicht mitkommt
      this.ft = lerp(this.ft || 0.016, dt, 0.03); this.fc = (this.fc || 0) + 1;
      if (this.fc > 150 && this.ft > 0.03 && this.quality > 0.55) { this.quality -= 0.15; this.fc = 0; this.resize(); }
    }
  }
  function smooth(a) { let r = a.slice(); for (let n = 0; n < 2; n++) r = r.map((v, i) => (i === 0 || i === r.length - 1 ? 0 : (r[i - 1] + 2 * v + r[i + 1]) / 4)); return r; }
  SUT.View = View;
})();
