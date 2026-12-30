// 3D-Modelle: Hilfen zum Bauen, Ball, Tore, Stadion. Die Spieler stehen in figur.js.
(function () {
  const SUT = window.SUT, T = window.THREE;
  const col = (h) => new T.Color(h);
  // Heller Rand gegen das Licht: hebt die Figuren vom Rasen ab
  SUT.rim = (m, k = 0.3) => {
    m.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', `float rim = pow(1.0 - saturate(dot(normalize(normal), normalize(vViewPosition))), 2.6);\n outgoingLight += rim * ${k.toFixed(2)} * (diffuseColor.rgb * 0.6 + 0.4) * vec3(0.95, 0.98, 1.0);\n#include <opaque_fragment>`); };
    return m;
  };
  const vmat = SUT.rim(new T.MeshLambertMaterial({ vertexColors: true }));
  SUT.vmat = vmat;

  // Mehrere Formen mit Farbe zu einer Geometrie verschmelzen (spart Zeichenaufrufe auf dem Tablet)
  function part(geo, color, o = {}) {
    const g = geo.index ? geo.toNonIndexed() : geo;
    const m = new T.Matrix4().compose(new T.Vector3(...(o.p || [0, 0, 0])), new T.Quaternion().setFromEuler(new T.Euler(...(o.r || [0, 0, 0]))), new T.Vector3(...(o.s || [1, 1, 1])));
    g.applyMatrix4(m);
    return { g, c: typeof color === 'function' ? color : color ? col(color) : null };
  }
  function merge(parts) {
    let n = 0; for (const p of parts) n += p.g.attributes.position.count;
    const P = new Float32Array(n * 3), N = new Float32Array(n * 3), C = new Float32Array(n * 3);
    let o = 0;
    for (const p of parts) {
      const a = p.g.attributes.position, own = p.g.attributes.color;
      P.set(a.array, o * 3); N.set(p.g.attributes.normal.array, o * 3);
      for (let i = 0; i < a.count; i++) {
        const c = own ? { r: own.getX(i), g: own.getY(i), b: own.getZ(i) } : typeof p.c === 'function' ? p.c(a.getX(i), a.getY(i), a.getZ(i)) : p.c;
        C[(o + i) * 3] = c.r; C[(o + i) * 3 + 1] = c.g; C[(o + i) * 3 + 2] = c.b;
      }
      o += a.count; p.g.dispose();
    }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.BufferAttribute(P, 3));
    g.setAttribute('normal', new T.BufferAttribute(N, 3));
    g.setAttribute('color', new T.BufferAttribute(C, 3));
    return g;
  }
  const mesh = (parts, shadow = true) => { const m = new T.Mesh(merge(parts), vmat); m.castShadow = shadow; return m; };
  const sph = (r, a = 14, b = 10) => new T.SphereGeometry(r, a, b);
  const cap = (r, l, a = 4, b = 9) => new T.CapsuleGeometry(r, l, a, b);

  SUT.geo = { part, merge, mesh, sph, cap };

  // ---------- Ball ----------
  SUT.ballMesh = function (id) {
    const t = new T.CanvasTexture(SUT.ballCanvas(id)); t.colorSpace = T.SRGBColorSpace;
    const m = new T.Mesh(new T.SphereGeometry(0.24, 22, 16), new T.MeshLambertMaterial({ map: t })); m.castShadow = true; return m;
  };

  // ---------- Tor mit Netz ----------
  function goalMesh(sign) {
    const { L, GW, GH } = SUT.FIELD, r = 0.085, D = 1.7, g = new T.Group(), white = '#ffffff';
    const bar = (len, p, rot) => part(new T.CylinderGeometry(r, r, len, 10), white, { p, r: rot });
    g.add(mesh([bar(GH + r, [-GW - r, (GH + r) / 2, 0]), bar(GH + r, [GW + r, (GH + r) / 2, 0]), bar(GW * 2 + r * 4, [0, GH + r, 0], [0, 0, Math.PI / 2])]));
    const P = [], top = 0.75, line = (a, b) => P.push(...a, ...b);
    const zb = (y) => sign * (D - (D - top) * (y / GH)); // hintere Netzkante läuft schräg nach oben
    const nx = 26, ny = 10, nd = 5;
    for (let i = 0; i <= nx; i++) { const x = -GW + (i / nx) * GW * 2; line([x, 0, zb(0)], [x, GH, zb(GH)]); line([x, GH, zb(GH)], [x, GH, 0]); }
    for (let j = 0; j <= ny; j++) { const y = (j / ny) * GH; line([-GW, y, zb(y)], [GW, y, zb(y)]); for (const s of [-1, 1]) line([s * GW, y, 0], [s * GW, y, zb(y)]); }
    for (let k = 1; k <= nd; k++) { const f = k / nd; line([-GW, GH, sign * top * f], [GW, GH, sign * top * f]); for (const s of [-1, 1]) line([s * GW, 0, sign * D * f], [s * GW, GH, sign * top * f]); }
    const ng = new T.BufferGeometry(); ng.setAttribute('position', new T.Float32BufferAttribute(P, 3));
    const net = new T.LineSegments(ng, new T.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.62 })); g.add(net);
    g.position.z = sign * L; g.net = net; return g;
  }

  // ---------- Stadion am Abend ----------
  let GLOW;
  const glowTex = () => { if (!GLOW) { const c = SUT.cv(128, 128), g = c.getContext('2d'), l = g.createRadialGradient(64, 64, 0, 64, 64, 64); l.addColorStop(0, 'rgba(255,252,236,1)'); l.addColorStop(0.16, 'rgba(255,244,210,.85)'); l.addColorStop(0.42, 'rgba(255,226,170,.22)'); l.addColorStop(1, 'rgba(255,220,160,0)'); g.fillStyle = l; g.fillRect(0, 0, 128, 128); GLOW = new T.CanvasTexture(c); GLOW.colorSpace = T.SRGBColorSpace; } return GLOW; };
  SUT.buildSky = function (scene) {
    const paint = (k) => { const t = new T.CanvasTexture(SUT.skyCanvas(k)); t.colorSpace = T.SRGBColorSpace; t.wrapS = T.RepeatWrapping; return t; }, t = paint('abend');
    const m = new T.Mesh(new T.CylinderGeometry(230, 230, 170, 48, 1, true), new T.MeshBasicMaterial({ map: t, side: T.BackSide, fog: false, depthWrite: false })); m.position.y = 68; m.renderOrder = -2;
    const lid = new T.Mesh(new T.CircleGeometry(231, 40), new T.MeshBasicMaterial({ color: '#1f62b8', fog: false, depthWrite: false })); lid.rotation.x = Math.PI / 2; lid.position.y = 152; lid.renderOrder = -2;
    scene.add(m, lid);
    const LID = { abend: '#1f62b8', tag: '#1668c9', nacht: '#050b1f', regen: '#4d5a68', schnee: '#8fa6bb' };
    let now = 'abend';
    return { set(k) { if (k === now) return; now = k; m.material.map.dispose(); m.material.map = paint(k); lid.material.color.set(LID[k]); } };
  };

  // Regen und Schnee fallen in einem Kasten rund um die Blickrichtung der Kamera
  SUT.buildFall = function (scene, small) {
    const N = small ? 420 : 800, B = [46, 17, 46], r = SUT.prng(8), base = Array.from({ length: N }, () => [r() * B[0], r() * B[1], r() * B[2], 0.8 + r() * 0.5]);
    const flake = SUT.cv(32, 32), fg = flake.getContext('2d'), fl = fg.createRadialGradient(16, 16, 0, 16, 16, 16); fl.addColorStop(0, '#fff'); fl.addColorStop(0.45, 'rgba(255,255,255,.9)'); fl.addColorStop(1, 'rgba(255,255,255,0)'); fg.fillStyle = fl; fg.fillRect(0, 0, 32, 32);
    const geo = (k) => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(N * k * 3), 3)); return g; };
    const rain = new T.LineSegments(geo(2), new T.LineBasicMaterial({ color: '#dcebf5', transparent: true, opacity: 0.6, depthWrite: false })), snow = new T.Points(geo(1), new T.PointsMaterial({ map: new T.CanvasTexture(flake), size: 0.2, transparent: true, opacity: 0.95, depthWrite: false }));
    [rain, snow].forEach((m) => { m.frustumCulled = false; m.visible = false; m.renderOrder = 3; scene.add(m); });
    let kind = '';
    const mod = (a, b) => ((a % b) + b) % b;
    return {
      set(k) { kind = k; rain.visible = k === 'regen'; snow.visible = k === 'schnee'; },
      tick(t, c) {
        if (!rain.visible && !snow.visible) return;
        const wet = kind === 'regen', m = wet ? rain : snow, a = m.geometry.attributes.position, p = a.array, x0 = c.x - B[0] / 2, z0 = c.z - B[2] / 2, v = wet ? 21 : 2.1;
        for (let i = 0, j = 0; i < N; i++) {
          const q = base[i], y = mod(q[1] - t * v * q[3], B[1]), x = x0 + mod(q[0] - x0 + (wet ? t * 3 : Math.sin(t * 0.9 + i) * 0.7 + t * 0.6), B[0]), z = z0 + mod(q[2] - z0 + (wet ? 0 : Math.cos(t * 0.7 + i * 2) * 0.6), B[2]);
          p[j++] = x; p[j++] = y; p[j++] = z; if (wet) { p[j++] = x - 0.09; p[j++] = y + 0.62; p[j++] = z; }
        }
        a.needsUpdate = true;
      },
    };
  };
  // Drei Sorten Fans: sitzend, mit erhobenen Armen, mit Schal. Weiß nimmt die Trikotfarbe an
  function fans() {
    const body = part(new T.CylinderGeometry(0.17, 0.27, 0.5, 6, 1, true), '#ffffff', { p: [0, 0.29, 0] }), sh = part(sph(0.18, 6, 3), '#ffffff', { p: [0, 0.54, 0], s: [1.12, 0.62, 0.85] });
    const arm = (s) => part(new T.CylinderGeometry(0.045, 0.055, 0.38, 4), '#ffffff', { p: [s * 0.27, 0.78, 0], r: [0, 0, s * -0.38] }), down = (s) => part(new T.CylinderGeometry(0.055, 0.05, 0.34, 4, 1, true), '#dddddd', { p: [s * 0.235, 0.4, 0.05], r: [-0.4, 0, s * 0.25] });
    const scarf = [0, 1, 2, 3, 4, 5].map((i) => part(new T.BoxGeometry(0.15, 0.15, 0.03), i % 2 ? '#ffffff' : '#7d7d7d', { p: [(i - 2.5) * 0.15, 1.1 + Math.abs(i - 2.5) * 0.02, 0.04] }));
    return [[body, sh, down(-1), down(1)], [body, sh, arm(-1), arm(1)], [body, sh, down(-1), arm(1)], [body, sh, arm(-1), arm(1), ...scarf]].map((l) => merge(l.map((q) => ({ g: q.g.clone(), c: q.c }))));
  }
  function flagGeo() { const g = new T.PlaneGeometry(3, 1.9, 10, 1); g.translate(1.5, 0, 0); return g; }
  SUT.buildStadium = function (scene, homeC, awayC, small, wx = 'abend') {
    const { W, L } = SUT.FIELD, g = new T.Group(), M = 8, dark = (c, k) => SUT.mix(c, '#101c2c', k), strong = SUT.lum(homeC) > 0.86 ? SUT.mix(homeC, '#7fa8c9', 0.35) : homeC;
    const pt = new T.CanvasTexture(SUT.pitchCanvas(homeC, !small, wx === 'schnee')); pt.colorSpace = T.SRGBColorSpace; pt.anisotropy = 8;
    const pitch = new T.Mesh(new T.PlaneGeometry((W + M) * 2, (L + M) * 2), wx === 'regen' ? new T.MeshPhongMaterial({ map: pt, color: '#b4cbbd', specular: '#566a70', shininess: 46 }) : new T.MeshLambertMaterial({ map: pt })); pitch.rotation.x = -Math.PI / 2; pitch.receiveShadow = true; g.add(pitch);
    const under = new T.Mesh(new T.PlaneGeometry(400, 400), new T.MeshLambertMaterial({ color: wx === 'schnee' ? '#dfe9ee' : '#1c5a37' })); under.rotation.x = -Math.PI / 2; under.position.y = -0.06; g.add(under);
    g.goals = [goalMesh(-1), goalMesh(1)]; g.goals.forEach((x) => g.add(x));
    // Eckfahnen
    g.add(mesh([-1, 1].flatMap((x) => [-1, 1].flatMap((z) => [part(new T.CylinderGeometry(0.035, 0.035, 1.5, 6), '#ffffff', { p: [x * W, 0.75, z * L] }), part(new T.BoxGeometry(0.5, 0.32, 0.02), '#ff4a1c', { p: [x * W - x * 0.27, 1.32, z * L] })]))));
    // Leuchtbanden: laufen langsam weiter
    const leds = [], bt = (n) => { const t = new T.CanvasTexture(SUT.boardCanvas(n, [['#ff4a1c', '#ffffff'], ['#fbfdf7', '#0b3a22'], ['#0b3a22', '#ffffff'], ['#ffc21a', '#0b3a22']])); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; t.wrapS = T.RepeatWrapping; leds.push(t); return new T.MeshBasicMaterial({ map: t }); };
    const m1 = bt(['STRICH UND TOR', 'ZIEH DEN STRICH', 'TOR!', 'FAIR PLAY']), m2 = bt(['STRICH UND TOR', 'FLANKE', 'TOR!', 'FAIR PLAY', 'ZIEH DEN STRICH', 'DOPPELPASS']);
    const board = (w, x, z, ry, m) => { const b = new T.Mesh(new T.PlaneGeometry(w, 1.05), m); b.position.set(x, 0.62, z); b.rotation.y = ry; g.add(b); };
    board(24, -16.4, -L - 4.6, 0, m1); board(24, 16.4, -L - 4.6, 0, m1); board(9, 0, -L - 4.7, 0, bt(['STRICH UND TOR']));
    board((L + 4) * 2, -W - 4.6, 0, Math.PI / 2, m2); board((L + 4) * 2, W + 4.6, 0, -Math.PI / 2, m2);
    // Tribünen in Vereinsfarben, mit Treppen und einem Block für die Gäste
    const rows = small ? 9 : 12, steps = [], seats = [], seatC = [dark(strong, 0.42), dark(strong, 0.55)], front = '#dfe5e8', stair = '#eef1ee', gap = 11.5;
    const inStair = (v) => Math.abs(((v % gap) + gap * 1.5) % gap - gap / 2) < 0.75;
    steps.push(part(new T.BoxGeometry(0.3, 1.5, L * 2 + 14), dark(strong, 0.2), { p: [-W - 6.6, 0.75, 0] }), part(new T.BoxGeometry(0.3, 1.5, L * 2 + 14), dark(strong, 0.2), { p: [W + 6.6, 0.75, 0] }), part(new T.BoxGeometry(W * 2 + 14, 1.5, 0.3), dark(strong, 0.2), { p: [0, 0.75, -L - 6.6] }));
    for (let i = 0; i < rows; i++) {
      const o = 7.5 + i * 1.35, y = 0.9 + i * 0.85, c = seatC[i % 2], hw = W + 8 + i * 1.35;
      for (const s of [-1, 1]) {
        steps.push(part(new T.BoxGeometry(1.4, y, L * 2 + 14), c, { p: [s * (W + o), y / 2, 0] }), part(new T.BoxGeometry(0.1, 0.12, L * 2 + 14), front, { p: [s * (W + o - 0.7), y, 0] }));
        for (let z = -Math.floor((L + 6) / gap) * gap; z < L + 6; z += gap) steps.push(part(new T.BoxGeometry(1.42, 0.06, 1.1), stair, { p: [s * (W + o), y + 0.02, z] }));
        for (let z = -L - 5; z < L + 6; z += 0.92) if (!inStair(z)) seats.push([s * (W + o), y, z + (i % 2) * 0.3, s < 0 ? Math.PI / 2 : -Math.PI / 2, s > 0 && z > -L + 4 && z < -L + 17]);
      }
      steps.push(part(new T.BoxGeometry(hw * 2, y, 1.4), c, { p: [0, y / 2, -L - o] }), part(new T.BoxGeometry(hw * 2, 0.12, 0.1), front, { p: [0, y, -L - o + 0.7] }));
      for (let x = -Math.floor(hw / gap) * gap; x < hw; x += gap) steps.push(part(new T.BoxGeometry(1.1, 0.06, 1.42), stair, { p: [x, y + 0.02, -L - o] }));
      for (let x = -hw + 1; x < hw - 0.5; x += 0.92) if (!inStair(x)) seats.push([x + (i % 2) * 0.3, y, -L - o, 0, false]);
    }
    g.add(mesh(steps, false));
    // Dach mit Trägern und Lichtband, dazu vier Flutlichtmasten
    const top = 0.9 + rows * 0.85 + 6.6, wall = 0.9 + rows * 0.85 + 0.7, ox = W + 7.5 + rows * 1.35 + 0.5, zb = -L - ox + W, roofC = wx === 'schnee' ? '#ffffff' : '#f4f6f4', steel = '#5d6f7e';
    const roof = [], lamps = [], lit = [], len = L * 2 + 22;
    for (const s of [-1, 1]) {
      roof.push(part(new T.BoxGeometry(10, 0.35, len), roofC, { p: [s * (ox - 2.4), top, 0], r: [0, 0, s * 0.1] }), part(new T.BoxGeometry(0.4, 0.8, len), strong, { p: [s * (ox - 7.4), top - 0.55, 0] }), part(new T.BoxGeometry(0.4, wall, len), strong, { p: [s * (ox + 1.4), wall / 2, 0] }), part(new T.BoxGeometry(0.5, 0.25, len), front, { p: [s * (ox + 1.4), wall, 0] }));
      for (let i = 0; i < 7; i++) { const z = -L - 6 + i * 12.5; roof.push(part(new T.BoxGeometry(0.35, top, 0.35), steel, { p: [s * (ox + 1), top / 2, z] }), part(new T.BoxGeometry(9.6, 0.22, 0.22), steel, { p: [s * (ox - 2.6), top - 0.45, z], r: [0, 0, s * 0.1] })); }
      for (let i = 0; i < 9; i++) { const p = [s * (ox - 7.1), top - 1.05, -L - 4 + i * 9]; lit.push(part(new T.BoxGeometry(0.5, 0.22, 2.4), '#fffbe8', { p })); if (i % 2 === 0) lamps.push([...p, 5]); }
    }
    roof.push(part(new T.BoxGeometry(ox * 2 + 8, 0.35, 10), roofC, { p: [0, top, zb + 2.4], r: [0.1, 0, 0] }), part(new T.BoxGeometry(ox * 2 - 6, 0.8, 0.4), strong, { p: [0, top - 0.55, zb + 7.4] }), part(new T.BoxGeometry(ox * 2 + 4, wall, 0.4), strong, { p: [0, wall / 2, zb - 1.4] }), part(new T.BoxGeometry(ox * 2 + 4, 0.25, 0.5), front, { p: [0, wall, zb - 1.4] }));
    for (let i = 0; i < 7; i++) { const x = -36 + i * 12; roof.push(part(new T.BoxGeometry(0.35, top, 0.35), steel, { p: [x, top / 2, zb - 1] }), part(new T.BoxGeometry(0.22, 0.22, 9.6), steel, { p: [x, top - 0.45, zb + 2.6], r: [0.1, 0, 0] })); }
    for (let i = 0; i < 9; i++) { const p = [-28 + i * 7, top - 1.05, zb + 7.1]; lit.push(part(new T.BoxGeometry(2.4, 0.22, 0.5), '#fffbe8', { p })); if (i % 2 === 0) lamps.push([...p, 5]); }
    for (const s of [-1, 1]) for (const z of [zb - 3, L + 10]) {
      const x = s * (ox + 3), H = top + 9; roof.push(part(new T.CylinderGeometry(0.3, 0.55, H, 8), steel, { p: [x, H / 2, z] }), part(new T.BoxGeometry(6, 3.4, 0.4), '#33424f', { p: [x, H + 1, z], r: [0.25, s * -0.6, 0] }));
      for (let i = 0; i < 12; i++) { const u = ((i % 4) - 1.5) * 1.35, v = (Math.floor(i / 4) - 1) * 1.02; lit.push(part(sph(0.44, 8, 6), '#fffbe8', { p: [x + u * Math.cos(0.6) , H + 1 + v, z + 0.35 + u * s * Math.sin(0.6)] })); }
      lamps.push([x, H + 1, z + 1, 17]);
    }
    g.add(mesh(roof, false));
    g.add(new T.Mesh(merge(lit), new T.MeshBasicMaterial({ vertexColors: true, fog: false })));
    const gm = new T.SpriteMaterial({ map: glowTex(), blending: T.AdditiveBlending, depthWrite: false, fog: false, opacity: { nacht: 1, regen: 0.85, tag: 0.3 }[wx] || 0.75, transparent: true });
    for (const [x, y, z, k] of lamps) { const q = new T.Sprite(gm); q.position.set(x, y, z); q.scale.setScalar(k); g.add(q); }
    // Zuschauer
    const kinds = fans(), hg = merge([part(sph(0.185, 7, 5), '#ffffff', { p: [0, 0.8, 0] })]), capg = merge([part(new T.SphereGeometry(0.2, 7, 3, 0, Math.PI * 2, 0, 1.7), '#ffffff', { p: [0, 0.825, -0.015] })]);
    const r = SUT.prng(11), use = seats.filter(() => r() < (small ? 0.74 : 0.9)), mat = new T.MeshLambertMaterial({ vertexColors: true });
    g.crowd = [];
    const m4 = new T.Matrix4(), q = new T.Quaternion(), up = new T.Vector3(0, 1, 0), c = new T.Color(), hairs = ['#2b1a12', '#4a2c17', '#14100e', '#c99a4a', '#8a4a22'];
    const lift = (h) => (SUT.lum(h) < 0.16 ? SUT.mix(h, '#6b7f95', 0.25) : h), tone = [homeC, homeC, homeC, homeC, homeC, '#ffffff', dark(homeC, 0.3), SUT.mix(homeC, '#ffffff', 0.35), '#ffffff', homeC, '#ffc21a'].map(lift), guest = [awayC, awayC, awayC, '#ffffff', dark(awayC, 0.3)].map(lift);
    for (let k = 0; k < 4; k++) {
      const list = use.filter((_, i) => i % 4 === k), n = list.length, a = new T.InstancedMesh(kinds[k], mat, n), b = new T.InstancedMesh(hg, mat, n), d = new T.InstancedMesh(capg, mat, n), gr = new T.Group();
      list.forEach((s, i) => {
        q.setFromAxisAngle(up, s[3] + (r() - 0.5) * 0.5); m4.compose(new T.Vector3(s[0] + (r() - 0.5) * 0.2, s[1], s[2] + (r() - 0.5) * 0.2), q, new T.Vector3(1, 0.9 + r() * 0.24, 1));
        a.setMatrixAt(i, m4); b.setMatrixAt(i, m4); d.setMatrixAt(i, m4);
        const T1 = s[4] ? guest : tone; a.setColorAt(i, c.set(T1[Math.floor(r() * T1.length)])); b.setColorAt(i, c.set(SUT.SKINS[Math.floor(r() * 6)])); d.setColorAt(i, c.set(r() < 0.3 ? T1[0] : hairs[Math.floor(r() * 5)]));
      });
      a.frustumCulled = b.frustumCulled = d.frustumCulled = false;
      gr.add(a, b, d); g.add(gr); g.crowd.push(gr);
    }
    // Fahnen im Wind
    const ft = (c1, c2) => { const cc = SUT.cv(96, 60), x = cc.getContext('2d'); x.fillStyle = c1; x.fillRect(0, 0, 96, 60); x.fillStyle = c2; x.beginPath(); x.moveTo(20, 60); x.lineTo(52, 0); x.lineTo(84, 0); x.lineTo(52, 60); x.fill(); const t = new T.CanvasTexture(cc); t.colorSpace = T.SRGBColorSpace; return new T.MeshLambertMaterial({ map: t, side: T.DoubleSide }); };
    const fm = [ft(homeC, SUT.colorDist(homeC, '#ffffff') > 90 ? '#ffffff' : '#ff4a1c'), ft(awayC, SUT.colorDist(awayC, '#ffffff') > 90 ? '#ffffff' : '#0b3a22')], fg = flagGeo(), base = fg.attributes.position.array.slice(), pole = new T.CylinderGeometry(0.04, 0.04, 3.4, 5), pm = new T.MeshLambertMaterial({ color: '#f2efe6' });
    g.flags = [];
    const plant = (x, y, z, k) => { const h = new T.Group(), p = new T.Mesh(pole, pm), f = new T.Mesh(fg, fm[k]); p.position.y = 1.7; f.position.y = 2.6; h.add(p, f); h.position.set(x, y, z); g.add(h); g.flags.push(h); };
    for (const [x, i] of [[-24, 5], [-16.5, 2], [-7, 7], [6, 4], [16.5, 2], [25, 6]]) plant(x, 1.2 + i * 0.85, -L - 7.5 - i * 1.35, 0);
    for (const [z, i] of [[-22, 3], [-8, 6], [6, 2], [19, 5]]) { plant(-W - 7.5 - i * 1.35, 1.2 + i * 0.85, z, 0); }
    for (const [z, i] of [[-25, 3], [-19, 6]]) plant(W + 7.5 + i * 1.35, 1.2 + i * 0.85, z, 1); plant(W + 12, 3.4, 8, 0);
    g.cheer = 0;
    g.animate = (t, dt) => {
      g.cheer = Math.max(0, g.cheer - dt * 0.35); const e = Math.min(1, g.cheer);
      g.crowd.forEach((x, k) => { x.position.y = Math.max(0, Math.sin(t * (3 + g.cheer * 7) + k * 1.7)) * (0.05 + 0.5 * e); });
      const p = fg.attributes.position; for (let i = 0; i < p.count; i++) { const x = base[i * 3]; p.setZ(i, Math.sin(t * 6 - x * 2.4) * 0.16 * x); p.setY(i, base[i * 3 + 1] + Math.sin(t * 5 - x * 1.5) * 0.05 * x); } p.needsUpdate = true;
      g.flags.forEach((h, i) => { h.rotation.z = Math.sin(t * (1.5 + e * 3) + i * 1.9) * (0.28 + e * 0.2); });
      leds.forEach((l) => { l.offset.x = (t * 0.008) % 1; });
      g.goals.forEach((q) => { q.hit = Math.max(0, (q.hit || 0) - dt * 0.8); q.net.scale.z = 1 + q.hit * 0.42 * Math.sin((1 - q.hit) * 15 + 0.9); });
    };
    g.dispose = () => { scene.remove(g); g.traverse((o) => { if (o.isSprite) return; if (o.geometry) o.geometry.dispose(); if (o.material && o.material !== vmat) { if (o.material.map) o.material.map.dispose(); o.material.dispose(); } if (o.isInstancedMesh) o.dispose(); }); gm.dispose(); };
    scene.add(g);
    return g;
  };
})();
