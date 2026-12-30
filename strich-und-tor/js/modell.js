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
    const net = new T.LineSegments(ng, new T.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.5 })); g.add(net);
    g.position.z = sign * L; g.net = net; return g;
  }

  // ---------- Stadion ----------
  SUT.buildStadium = function (scene, homeC, awayC, small) {
    const { W, L } = SUT.FIELD, g = new T.Group(), M = 8;
    const pt = new T.CanvasTexture(SUT.pitchCanvas()); pt.colorSpace = T.SRGBColorSpace; pt.anisotropy = 8;
    const pitch = new T.Mesh(new T.PlaneGeometry((W + M) * 2, (L + M) * 2), new T.MeshLambertMaterial({ map: pt })); pitch.rotation.x = -Math.PI / 2; pitch.receiveShadow = true; g.add(pitch);
    const under = new T.Mesh(new T.PlaneGeometry(400, 400), new T.MeshLambertMaterial({ color: '#23622f' })); under.rotation.x = -Math.PI / 2; under.position.y = -0.06; g.add(under);
    g.goals = [goalMesh(-1), goalMesh(1)]; g.goals.forEach((x) => g.add(x));
    // Eckfahnen
    g.add(mesh([-1, 1].flatMap((x) => [-1, 1].flatMap((z) => [part(new T.CylinderGeometry(0.035, 0.035, 1.5, 6), '#ffffff', { p: [x * W, 0.75, z * L] }), part(new T.BoxGeometry(0.5, 0.32, 0.02), '#ff4a1c', { p: [x * W - x * 0.27, 1.32, z * L] })]))));
    // Banden
    const bt = (n) => { const t = new T.CanvasTexture(SUT.boardCanvas(n, [['#ff4a1c', '#ffffff'], ['#ffffff', '#0b3a22'], ['#0b3a22', '#ffffff'], ['#ffd23c', '#0b3a22']])); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return new T.MeshLambertMaterial({ map: t }); };
    const m1 = bt(['STRICH UND TOR', 'ZIEH DEN STRICH', 'TOR!', 'FAIR PLAY']), m2 = bt(['STRICH UND TOR', 'FLANKE', 'TOR!', 'FAIR PLAY', 'ZIEH DEN STRICH', 'DOPPELPASS']);
    const board = (w, x, z, ry, m) => { const b = new T.Mesh(new T.PlaneGeometry(w, 1.15), m); b.position.set(x, 0.58, z); b.rotation.y = ry; g.add(b); };
    board(24, -16.4, -L - 4.6, 0, m1); board(24, 16.4, -L - 4.6, 0, m1); board(9, 0, -L - 4.7, 0, bt(['STRICH UND TOR']));
    board((L + 4) * 2, -W - 4.6, 0, Math.PI / 2, m2); board((L + 4) * 2, W + 4.6, 0, -Math.PI / 2, m2);
    // Tribünen: Stufen links, rechts und hinter dem gegnerischen Tor
    const rows = small ? 9 : 12, steps = [], seats = [];
    const conc = ['#8d9aa0', '#a3afb4'];
    for (let i = 0; i < rows; i++) {
      const o = 7.5 + i * 1.35, y = 0.9 + i * 0.85;
      for (const s of [-1, 1]) {
        steps.push(part(new T.BoxGeometry(1.4, y, L * 2 + 14), conc[i % 2], { p: [s * (W + o), y / 2, 0] }));
        for (let z = -L - 5; z < L + 6; z += 1.0) seats.push([s * (W + o), y, z + ((i % 2) * 0.5), s < 0 ? Math.PI / 2 : -Math.PI / 2]);
      }
      steps.push(part(new T.BoxGeometry(W * 2 + 16 + i * 2.7, y, 1.4), conc[i % 2], { p: [0, y / 2, -L - o] }));
      for (let x = -W - 6 - i * 1.2; x < W + 7 + i * 1.2; x += 1.0) seats.push([x + (i % 2) * 0.5, y, -L - o, 0]);
    }
    const st = mesh(steps, false); g.add(st);
    // Dachkante und Flutlicht
    const top = 0.9 + rows * 0.85 + 5.5, ox = W + 7.5 + rows * 1.35 + 0.5;
    const roof = [part(new T.BoxGeometry(9, 0.5, L * 2 + 22), '#e9eef0', { p: [-ox + 2, top, 0], r: [0, 0, -0.1] }), part(new T.BoxGeometry(9, 0.5, L * 2 + 22), '#e9eef0', { p: [ox - 2, top, 0], r: [0, 0, 0.1] }), part(new T.BoxGeometry(ox * 2 + 8, 0.5, 9), '#e9eef0', { p: [0, top, -L - ox + W + 2], r: [-0.1, 0, 0] })];
    for (const s of [-1, 1]) for (let i = 0; i < 7; i++) roof.push(part(new T.BoxGeometry(0.4, top, 0.4), '#c9d2d6', { p: [s * (ox + 1), top / 2, -L - 6 + i * 12.5] }));
    for (let i = 0; i < 6; i++) roof.push(part(new T.BoxGeometry(0.4, top, 0.4), '#c9d2d6', { p: [-30 + i * 12, top / 2, -L - ox + W - 1] }));
    g.add(mesh(roof, false));
    // Zuschauer
    const pg = merge([part(new T.CylinderGeometry(0.2, 0.3, 0.62, 6), '#ffffff', { p: [0, 0.32, 0] })]), hg = merge([part(sph(0.19, 7, 5), '#ffffff', { p: [0, 0.82, 0] })]);
    const r = SUT.prng(11), use = seats.filter(() => r() < (small ? 0.72 : 0.9));
    const mat = new T.MeshLambertMaterial({ vertexColors: true });
    g.crowd = [];
    const groups = 4, m4 = new T.Matrix4(), q = new T.Quaternion(), up = new T.Vector3(0, 1, 0), c = new T.Color();
    const tone = ['#ffffff', '#2b3338', '#c7d0d4', homeC, homeC, homeC, homeC, awayC];
    for (let k = 0; k < groups; k++) {
      const list = use.filter((_, i) => i % groups === k), a = new T.InstancedMesh(pg, mat, list.length), b = new T.InstancedMesh(hg, mat, list.length), gr = new T.Group();
      list.forEach((s, i) => {
        q.setFromAxisAngle(up, s[3]); m4.compose(new T.Vector3(s[0] + (r() - 0.5) * 0.25, s[1], s[2] + (r() - 0.5) * 0.2), q, new T.Vector3(1, 0.88 + r() * 0.25, 1));
        a.setMatrixAt(i, m4); b.setMatrixAt(i, m4);
        a.setColorAt(i, c.set(tone[Math.floor(r() * tone.length)])); b.setColorAt(i, c.set(SUT.SKINS[Math.floor(r() * 6)]));
      });
      a.frustumCulled = b.frustumCulled = false;
      gr.add(a, b); g.add(gr); g.crowd.push(gr);
    }
    g.cheer = 0;
    g.animate = (t, dt) => { g.cheer = Math.max(0, g.cheer - dt * 0.35); g.crowd.forEach((x, k) => { x.position.y = Math.max(0, Math.sin(t * (3 + g.cheer * 7) + k * 1.7)) * (0.05 + 0.5 * Math.min(1, g.cheer)); }); };
    g.dispose = () => { scene.remove(g); g.traverse((o) => { if (o.geometry) o.geometry.dispose(); if (o.material && o.material !== vmat) { if (o.material.map) o.material.map.dispose(); o.material.dispose(); } if (o.isInstancedMesh) o.dispose(); }); };
    scene.add(g);
    return g;
  };
})();
