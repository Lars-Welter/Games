// Die Spieler: Kopf mit gezeichnetem Gesicht, Frisuren aus Strähnen, Kleidung und Bewegungen.
(function () {
  const SUT = window.SUT, T = window.THREE, { part, mesh, merge, cap } = SUT.geo;
  const V = (x, y, z) => new T.Vector3(x, y, z), col = (h) => new T.Color(h);
  const R = 0.19; // Kopfradius, Kopfmitte = Ursprung, das Gesicht zeigt nach +z

  // Feinheit der Rundungen: 1 für Großaufnahmen, im Spiel sparsamer, damit es auf dem Handy flüssig bleibt
  SUT.detail = 1;
  const Q = (n, min = 5) => Math.max(min, Math.round(n * SUT.detail));
  const sph = (r, w, h) => new T.SphereGeometry(r, Q(w), Q(h, 4)), tor = (r, q, a, b) => new T.TorusGeometry(r, q, Q(a, 4), Q(b, 6));

  // ---------- Kopfform: Schädel, Brauen, Augenhöhlen, Wangenknochen, Kiefer und Kinn ----------
  // Gesichtsformen: Kieferbreite, Kinnlänge, Kinn nach vorn, Wangen, Nase (Länge, Breite) und Maße des ganzen Kopfes
  const SHAPES = [
    { jaw: 1, chin: 1, fwd: 1, cheek: 1, nl: 1, nw: 1, s: [1, 1, 1] }, // oval
    { jaw: 1.13, chin: 0.98, fwd: 1.35, cheek: 0.8, nl: 1.05, nw: 1.1, s: [1.02, 0.99, 1] }, // kantig
    { jaw: 1.1, chin: 0.88, fwd: 0.6, cheek: 1.9, nl: 0.88, nw: 1.08, s: [1.05, 0.96, 1] }, // rund
    { jaw: 0.98, chin: 1.16, fwd: 1.1, cheek: 0.5, nl: 1.14, nw: 0.92, s: [0.95, 1.03, 1.01] }, // lang
    { jaw: 0.86, chin: 1.03, fwd: 0.8, cheek: 1.35, nl: 0.94, nw: 0.9, s: [1, 0.99, 0.99] }, // herzförmig
  ];
  const bump = (v, m, w) => Math.exp(-(((v - m) / w) ** 2));
  function headPoint(d, k = 1, S = SHAPES[0], sink = 0) {
    const { x, y, z } = d, ax = Math.abs(x), front = Math.max(0, z), back = Math.max(0, -z), t = Math.max(0, -y);
    // Unten voller als eine Kugel: Der Kiefer bleibt bis zum Mund breit und läuft dann im Kinn zusammen
    const full = t > 0 && t < 0.999 ? Math.min(1.7, Math.pow(1 - Math.pow(t, 3), 1 / 3) / Math.sqrt(1 - t * t)) : 1;
    let X = x * full * (1 - 0.37 * Math.pow(t, 1.7)) * (1 + (S.jaw - 1) * Math.min(1, t * 2.2)), Z = z * full, Y = y > 0 ? y * 1.07 : y * (1 + 0.13 * S.chin * front * 1.1);
    X *= 1 - 0.05 * bump(y, 0.3, 0.3) * bump(ax, 0.85, 0.35); // Schläfen
    X += Math.sign(x) * (0.035 * bump(y, -0.14, 0.15) * bump(ax, 0.72, 0.24) - 0.035 * (1.5 - S.cheek) * bump(y, -0.46, 0.17) * bump(ax, 0.72, 0.3)) * (z > -0.3 ? 1 : 0.3); // Wangenknochen und Wangen
    if (z > 0) {
      Z *= 1 - 0.1 * t * t;
      Z += 0.035 * bump(y, 0.24, 0.12) * bump(ax, 0.28, 0.32) - (0.07 + sink) * bump(y, 0.02, 0.13 + sink) * bump(ax, 0.37, 0.17) - 0.02 * bump(y, 0.62, 0.3); // Brauen, Augenhöhlen, Stirn
      Z -= sink * 0.5 * bump(y, -0.45, 0.25) * bump(ax, 0, 0.4);
      Z += 0.03 * bump(y, -0.42, 0.14) * bump(ax, 0, 0.3) - 0.035 * bump(y, -0.6, 0.07) * bump(ax, 0, 0.3) + 0.085 * S.fwd * bump(y, -0.8, 0.17) * bump(ax, 0, 0.36); // Mund, Kinnfalte, Kinn
    } else {
      const w = Math.min(1, Math.max(0, (0.32 - y) / 1.32)), u = w * w * (3 - 2 * w); Z = z * 1.12 * (1 - 0.52 * u); Y += back * t * 0.08; // Hinterkopf und Nacken
    }
    return V(X * R * k, Y * R * k, Z * R * k);
  }
  function headGeo(S) {
    const g = new T.SphereGeometry(1, Q(38), Q(30)), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const q = headPoint(V(p.getX(i), p.getY(i), p.getZ(i)), 1, S, SUT.detail < 1 ? 0.035 : 0); p.setXYZ(i, q.x, q.y, q.z); } // im Spiel ist das Netz grob: Augen und Mund liegen frei davor
    g.computeVertexNormals();
    // Naht der Kugel: gleiche Normalen an beiden Kanten
    const n = g.attributes.normal, w = Q(38) + 1;
    for (let a = 0; a < p.count; a += w) { const b = a + w - 1, v = V(n.getX(a) + n.getX(b), n.getY(a) + n.getY(b), n.getZ(a) + n.getZ(b)).normalize(); n.setXYZ(a, v.x, v.y, v.z); n.setXYZ(b, v.x, v.y, v.z); }
    return g;
  }
  // Nase: Querschnitte vom Nasenrücken bis zur Spitze, dazu Nasenflügel und Nasenlöcher
  function noseParts(S, skin) {
    const m = Q(9, 7), rows = [[0.1, 0.07, 0.0], [0.02, 0.08, 0.04], [-0.07, 0.095, 0.085], [-0.15, 0.115, 0.14], [-0.21, 0.135, 0.18], [-0.26, 0.145, 0.175], [-0.295, 0.125, 0.1], [-0.305, 0.08, -0.02]], P = [], I = [], red = SUT.mix(skin, '#c8452a', 0.13);
    const y0 = (y) => 0.1 + (y - 0.1) * S.nl, base = (y) => { const e = Math.asin(y); return headPoint(V(0, Math.sin(e), Math.cos(e)), 0.985, S); };
    rows.forEach(([y, w, h], j) => { const b = base(y0(y)); for (let i = 0; i <= m; i++) { const a = (i / m) * Math.PI; P.push(-Math.cos(a) * w * S.nw * R, b.y, b.z + (Math.pow(Math.sin(a), 1.25) * (h + 0.02) - 0.02) * R); if (i < m && j < rows.length - 1) { const q = j * (m + 1) + i; I.push(q, q + m + 1, q + 1, q + 1, q + m + 1, q + m + 2); } } });
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals();
    // Normalen zum Rand hin nach vorn drehen, dann geht die Nase weich in das Gesicht über
    const soft = (q, f) => { const n = q.attributes.normal; for (let i = 0; i < n.count; i++) { const v = V(n.getX(i), n.getY(i), Math.max(0, n.getZ(i)) + f(i)).normalize(); n.setXYZ(i, v.x, v.y, v.z); } return q; };
    soft(g, (i) => 0.25 + 1.2 * (1 - Math.sin(((i % (m + 1)) / m) * Math.PI)));
    const b = base(y0(-0.265)), out = [part(g, (() => { const a = col(skin), c = col(red); return (x, y) => a.clone().lerp(c, Math.min(1, Math.max(0, (b.y + 0.03 - y) / 0.03))); })())];
    for (const s of [-1, 1]) { out.push(part(soft(sph(0.0185, 10, 8), () => 0.9), red, { p: [s * 0.104 * S.nw * R, b.y + 0.005, b.z + 0.03 * R], s: [0.72, 0.78, 1.1], r: [0, s * 0.35, 0] })); if (SUT.detail === 1) out.push(part(sph(0.0058, 6, 4), SUT.mix(skin, '#3a0f08', 0.55), { p: [s * 0.06 * S.nw * R, b.y - 0.0072, b.z + 0.075 * R], s: [1.05, 0.5, 1.2] })); }
    return out;
  }
  // Ohr: Muschel mit Rand, Vertiefung und Ohrläppchen, leicht nach hinten geneigt
  function earParts(s, S, skin, sk2) {
    const q = headPoint(V(s * 0.985, -0.06, -0.17), 1, S), out = [part(sph(0.036, 12, 10), skin, { p: [0, 0, 0], s: [0.3, 1.12, 0.74] }), part(sph(0.024, 9, 7), SUT.mix(sk2, '#7a2a10', 0.18), { p: [s * 0.0075, 0.003, 0.004], s: [0.22, 1.05, 0.68] }), part(new T.TorusGeometry(0.028, 0.0068, Q(6, 4), Q(16, 9), 4.3), skin, { p: [s * 0.0085, 0.004, 0], r: [0, Math.PI / 2, 0], s: [0.8, 1.15, 1] }), part(sph(0.0125, 7, 6), skin, { p: [s * 0.004, -0.036, 0.009], s: [0.6, 1, 0.9] })];
    const m = new T.Matrix4().compose(q.add(V(s * 0.004, 0, 0)), new T.Quaternion().setFromEuler(new T.Euler(-0.16, s * -0.32, s * -0.1)), V(1, 1, 1)); out.forEach((o) => o.g.applyMatrix4(m)); return out;
  }
  // Das Gesicht ist eine durchsichtige Folie, die genau auf der Kopfform liegt.
  const FILMS = new Map();
  function faceGeo(S) {
    if (FILMS.has(S)) return FILMS.get(S);
    const n = 22, P = [], U = [], I = [];
    for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) {
      const u = (i / n) * 2 - 1, v = (j / n) * 2 - 1, a = u * 1.0, e = v * 0.95, q = headPoint(V(Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e)), 1.009, S);
      P.push(q.x, q.y, q.z); U.push((u + 1) / 2, (v + 1) / 2);
      if (i < n && j < n) { const k = j * (n + 1) + i; I.push(k, k + 1, k + n + 2, k, k + n + 2, k + n + 1); }
    }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals(); FILMS.set(S, g); return g;
  }
  const FACES = new Map(), EYES = ['#6b3f1d', '#3d7fb8', '#4f8a3c', '#4a2a14', '#7c8b95', '#8a5a22'];
  function faceMat(skin, hair, seed, mood) {
    const dark = SUT.lum(skin) < 0.42, eye = EYES[dark ? [0, 3, 5][seed % 3] : seed % 6], style = seed % 4, key = [eye, hair, style, mood, dark].join();
    if (FACES.has(key)) return FACES.get(key);
    const S = 256, c = SUT.cv(S, S), g = c.getContext('2d'); g.translate(S / 2, S / 2); g.scale(S / 2, S / 2); g.lineCap = g.lineJoin = 'round';
    const ink = '#26150f', brow = SUT.mix(hair, '#1a100b', SUT.lum(hair) > 0.6 ? 0.45 : 0.35), lip = dark ? '#5a2320' : '#a8463c';
    // Wangen und Sommersprossen
    for (const s of [-1, 1]) {
      const l = g.createRadialGradient(s * 0.6, 0.3, 0.02, s * 0.6, 0.3, 0.24); l.addColorStop(0, dark ? 'rgba(170,50,40,.28)' : 'rgba(240,95,80,.38)'); l.addColorStop(1, 'rgba(240,95,80,0)'); g.fillStyle = l; g.fillRect(-1, -1, 2, 2);
      if (style === 1 && !dark) { g.fillStyle = 'rgba(150,80,40,.5)'; for (const [x, y] of [[0.42, 0.2], [0.52, 0.27], [0.62, 0.19], [0.5, 0.14], [0.68, 0.28]]) { g.beginPath(); g.arc(s * x, y, 0.017, 0, 7); g.fill(); } }
    }
    for (const s of [-1, 1]) {
      g.save(); g.translate(s * 0.37, 0.0); g.scale(0.92, 0.9);
      if (mood === 'blink' || mood === 'happy') {
        g.beginPath(); if (mood === 'blink') { g.moveTo(-0.15, 0.03); g.quadraticCurveTo(0, 0.13, 0.15, 0.03); } else { g.moveTo(-0.16, 0.07); g.quadraticCurveTo(0, -0.17, 0.16, 0.07); }
        g.lineWidth = 0.05; g.strokeStyle = ink; g.stroke();
      } else {
        const eyePath = () => { g.beginPath(); g.moveTo(-0.165, 0.04); g.bezierCurveTo(-0.14, -0.21, 0.14, -0.21, 0.165, 0.03); g.bezierCurveTo(0.12, 0.2, -0.12, 0.2, -0.165, 0.04); };
        g.save(); eyePath(); g.fillStyle = '#fff'; g.fill(); g.clip();
        const l = g.createLinearGradient(0, -0.13, 0, 0.13); l.addColorStop(0, SUT.mix(eye, '#000000', 0.45)); l.addColorStop(1, SUT.mix(eye, '#ffffff', 0.25));
        g.beginPath(); g.arc(s * -0.015, 0.005, 0.122, 0, 7); g.fillStyle = l; g.fill(); g.lineWidth = 0.02; g.strokeStyle = SUT.mix(eye, '#000000', 0.6); g.stroke();
        g.beginPath(); g.arc(s * -0.015, 0.005, 0.06, 0, 7); g.fillStyle = '#0d0806'; g.fill();
        g.fillStyle = 'rgba(30,20,40,.2)'; g.fillRect(-0.2, -0.22, 0.4, 0.1);
        g.fillStyle = '#fff'; g.beginPath(); g.arc(-0.055, -0.052, 0.036, 0, 7); g.fill(); g.beginPath(); g.arc(0.03, 0.062, 0.017, 0, 7); g.fill();
        g.restore();
        g.beginPath(); g.moveTo(-0.17, 0.04); g.bezierCurveTo(-0.14, -0.215, 0.14, -0.215, 0.17, 0.03); g.lineWidth = 0.042; g.strokeStyle = ink; g.stroke();
        g.beginPath(); g.moveTo(-0.1, 0.145); g.quadraticCurveTo(0, 0.185, 0.1, 0.145); g.lineWidth = 0.014; g.strokeStyle = 'rgba(70,30,20,.5)'; g.stroke();
      }
      // Augenbraue: innen dick, außen spitz
      const up = mood === 'happy' ? -0.07 : 0, w = [0.052, 0.04, 0.062, 0.046][style], tilt = [0.02, -0.02, 0.05, 0.0][style];
      g.beginPath(); g.moveTo(s * -0.15, -0.3 + up + tilt); g.quadraticCurveTo(s * 0.05, -0.385 + up, s * 0.2, -0.24 + up); g.quadraticCurveTo(s * 0.05, -0.385 + up + w * 1.5, s * -0.15, -0.3 + up + tilt + w); g.closePath(); g.fillStyle = brow; g.fill(); g.lineWidth = 0.02; g.strokeStyle = brow; g.stroke();
      g.restore();
    }
    // Mund
    if (mood === 'happy' || (style === 2 && mood !== 'x')) {
      const h = mood === 'happy' ? 0.27 : 0.17, w = mood === 'happy' ? 0.25 : 0.2, m = () => { g.beginPath(); g.moveTo(-w, 0.43); g.quadraticCurveTo(0, 0.47, w, 0.43); g.quadraticCurveTo(w * 0.8, 0.43 + h, 0, 0.43 + h); g.quadraticCurveTo(-w * 0.8, 0.43 + h, -w, 0.43); g.closePath(); };
      g.save(); m(); g.fillStyle = '#6e1a1c'; g.fill(); g.clip(); g.fillStyle = '#fff'; g.fillRect(-0.3, 0.4, 0.6, 0.105); g.fillStyle = '#e8695f'; g.beginPath(); g.ellipse(0, 0.45 + h, 0.13, h * 0.42, 0, 0, 7); g.fill(); g.restore();
      m(); g.lineWidth = 0.026; g.strokeStyle = lip; g.stroke();
    } else {
      g.beginPath(); g.moveTo(-0.19, 0.44); g.quadraticCurveTo(0, 0.6, style === 3 ? 0.23 : 0.19, style === 3 ? 0.4 : 0.44); g.lineWidth = 0.034; g.strokeStyle = lip; g.stroke();
      g.beginPath(); g.moveTo(-0.07, 0.625); g.quadraticCurveTo(0, 0.65, 0.07, 0.625); g.lineWidth = 0.018; g.strokeStyle = dark ? 'rgba(30,8,5,.3)' : 'rgba(150,60,40,.32)'; g.stroke();
    }
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4;
    const m = new T.MeshLambertMaterial({ map: t, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 });
    if (FACES.size > 70) { const [k, o] = FACES.entries().next().value; FACES.delete(k); o.map.dispose(); o.dispose(); }
    FACES.set(key, m); return m;
  }
  SUT.buildHead = function (skin, hairColor, seed = 0) {
    const sk2 = SUT.mix(skin, '#7a2a10', 0.2), a = col(skin), b = col(sk2), g = new T.Group(), S = SHAPES[seed % 5]; g.shape = S;
    const m = mesh([
      part(headGeo(S), (x, y) => a.clone().lerp(b, Math.min(1, Math.max(0, (-y / R - 0.88) * 2)))),
      part(new T.CylinderGeometry(0.069, 0.08, 0.19, 16, 1, true), sk2, { p: [0, -0.21, -0.03], s: [1, 1, 0.95] }),
      ...[-1, 1].flatMap((s) => earParts(s, S, skin, sk2)), ...noseParts(S, skin),
    ]);
    g.add(m);
    const f = new T.Mesh(faceGeo(S), faceMat(skin, hairColor, seed, 'normal')); f.renderOrder = 1; g.add(f);
    g.mood = (n) => { if (g.now !== n) { g.now = n; f.material = faceMat(skin, hairColor, seed, n); } };
    g.dispose = () => m.geometry.dispose();
    return g;
  };

  // ---------- Haare ----------
  const gold = 2.39996;
  function scalp(n, keep) {
    const out = [];
    for (let i = 0; i < n; i++) { const y = 1 - (2 * (i + 0.5)) / n, r = Math.sqrt(1 - y * y), a = i * gold, v = V(Math.cos(a) * r, y, Math.sin(a) * r); if (keep(v)) out.push(v); }
    return out;
  }
  const hairline = (v) => v.y > 0.3 + v.z * 0.32 + (Math.abs(v.x) > 0.8 && v.z > -0.2 ? 0.05 : 0) - (v.z < -0.3 ? 0.42 : 0);
  const shell = (k, c, keep = 0.52, theta = 1.4) => { const g = new T.SphereGeometry(1, Q(26), Q(14), 0, Math.PI * 2, 0, theta), p = g.attributes.position; g.rotateX(-keep); for (let i = 0; i < p.count; i++) { const q = headPoint(V(p.getX(i), p.getY(i), p.getZ(i)), k); p.setXYZ(i, q.x, q.y, q.z); } g.computeVertexNormals(); return part(g, c); };
  // Strähne entlang einer Bahn: in der Mitte breit, an der Spitze dünn, zur Spitze heller
  function strand(path, out, w, th, c0, c1, tip = 0.05, n = 5) {
    const m = SUT.detail < 1 ? 4 : 6, P = [], C = [], I = [], a = col(c0), b = col(c1);
    for (let i = 0; i <= n; i++) {
      const s = i / n, p = path(s), q = path(Math.min(1, s + 0.02)), o = path(Math.max(0, s - 0.02)), t = q.clone().sub(o).normalize(), up = out(s, p).clone(); up.addScaledVector(t, -up.dot(t)).normalize();
      const side = t.clone().cross(up), k = s < 0.45 ? 0.72 + 0.28 * Math.sin((s / 0.45) * 1.57) : Math.max(tip, Math.cos(((s - 0.45) / 0.55) * 1.57) ** 0.8);
      const cc = a.clone().lerp(b, s);
      for (let j = 0; j < m; j++) { const e = (j / m) * Math.PI * 2, x = Math.cos(e) * w * k, y = Math.sin(e) * w * th * k; P.push(p.x + side.x * x + up.x * y, p.y + side.y * x + up.y * y, p.z + side.z * x + up.z * y); const d = 0.86 + 0.14 * Math.sin(e); C.push(cc.r * d, cc.g * d, cc.b * d); }
      if (i < n) for (let j = 0; j < m; j++) { const u = i * m + j, v = i * m + ((j + 1) % m); I.push(u, v, v + m, u, v + m, u + m); }
    }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('color', new T.Float32BufferAttribute(C, 3)); g.setIndex(I); g.computeVertexNormals();
    return part(g, null);
  }
  // Strähne, die der Kopfform folgt. to = Punkt, zu dem hin gekämmt wird
  function lock(p, to, len, w, c0, c1, o = {}) {
    const t = to.clone().sub(p); t.addScaledVector(p, -t.dot(p)); if (t.lengthSq() < 1e-6) t.set(0, 0, 1); t.normalize();
    const at = (s) => p.clone().multiplyScalar(Math.cos((s * len) / R)).addScaledVector(t, Math.sin((s * len) / R));
    return strand((s) => headPoint(at(s), (o.k || 1.05) + (o.lift || 0) * Math.pow(s, o.pow || 1)), (s) => at(s), w, o.th || 0.42, c0, c1, 0.05, o.n || 4);
  }
  const jit = (i, a) => (((i * 7919) % 101) / 101 - 0.5) * a;
  const spike = (v, len, rad, c0, c1, lift = 0, bend = 0) => {
    const d = v.clone().add(V(0, lift, 0)).normalize(), b = headPoint(v, 0.97);
    return strand((s) => b.clone().addScaledVector(d, len * s).add(V(0, bend * s * s * len, 0)), () => V(-v.z, 0, v.x).lengthSq() > 0.01 ? V(v.x, 0.01, v.z) : V(0, 0, 1), rad, 0.85, c0, c1, 0.03, 3);
  };
  const HAIR = {
    glatze: () => [],
    kurz: (c, d, h) => { const crown = V(0.1, 0.86, -0.5).normalize(); return [shell(1.03, d), ...scalp(210, hairline).map((v, i) => lock(v, v.clone().multiplyScalar(2).sub(crown).add(V(0.25 + jit(i, 0.5), 0, 0.15)), 0.075 + jit(i, 0.02), 0.03, i % 3 ? c : d, h, { lift: 0.07, k: 1.03 }))]; },
    scheitel: (c, d, h) => [shell(1.03, d), ...scalp(230, hairline).map((v, i) => { const r = v.x > -0.3; return lock(v, r ? V(1.1, 0.25 + jit(i, 0.4), v.z * 0.6 + 0.3) : V(-1, -0.6, v.z), r ? 0.12 : 0.07, 0.034, i % 3 ? c : d, h, { lift: r ? 0.12 : 0.04, k: r ? 1.07 : 1.03 }); }), ...[0, 1, 2, 3, 4].map((i) => lock(V(-0.22 + i * 0.12, 0.78, 0.6 - i * 0.03).normalize(), V(1.2, 0.5, 0.75), 0.17 - i * 0.012, 0.042, i % 2 ? c : d, h, { lift: 0.24, k: 1.1, pow: 0.6, n: 6 }))],
    igel: (c, d, h) => [shell(1.03, d), ...scalp(230, hairline).map((v, i) => spike(v, 0.105 + jit(i, 0.03), 0.026, d, i % 2 ? h : c, 0.45, 0.2))],
    locken: (c, d, h) => { const out = [shell(1.04, d)]; scalp(150, (v) => v.y > 0.16 + v.z * 0.42 - (v.z < -0.3 ? 0.35 : 0)).forEach((v, i) => { const b = headPoint(v, 1.13 + jit(i, 0.09)), g = tor(0.029, 0.0165, 7, 11); out.push(part(g, [c, d, c, h][i % 4], { p: [b.x, b.y, b.z], r: [i * 1.3, i * 2.1, i] }), part(sph(0.03, 7, 5), i % 2 ? c : d, { p: [b.x * 0.96, b.y * 0.96, b.z * 0.96] })); }); return out; },
    topf: (c, d, h) => { const out = [shell(1.05, d, 0.12, 1.35)]; for (let k = 0; k < 3; k++) for (let i = 0; i < 30; i++) { const a = ((i + k / 3) / 30) * Math.PI * 2, e = 1.5 - k * 0.4, p = V(Math.cos(a) * Math.cos(e), Math.sin(e), Math.sin(a) * Math.cos(e)), front = Math.sin(a), end = front > 0.45 ? 0.2 : front > -0.2 ? -0.06 : -0.24; out.push(lock(p, V(Math.cos(a) * 3, -2, Math.sin(a) * 3), (e - end) * R, 0.034, (i + k) % 3 ? c : d, h, { k: 1.09 - k * 0.012, lift: 0.045, th: 0.3, n: 6 })); } return out; },
    zopf: (c, d, h) => {
      const tie = V(0, 0.42, -0.95), base = V(0, 0.095, -0.225), out = [shell(1.03, d), ...scalp(200, hairline).map((v, i) => lock(v, tie, Math.min(0.12, v.distanceTo(tie) * R), 0.03, i % 3 ? c : d, h, { lift: 0.02, k: 1.045 }))];
      out.push(part(tor(0.034, 0.016, 8, 16), '#d81e2c', { p: [base.x, base.y, base.z], r: [-0.5, 0, 0] }));
      for (let i = 0; i < 11; i++) { const a = i * gold, r = 0.028 * Math.sqrt(i / 11), l = 0.33 + jit(i, 0.08); out.push(strand((s) => V(Math.cos(a) * r * (1 + s) + Math.sin(s * 5 + i) * 0.008, base.y + 0.075 * Math.sin(Math.min(1, s * 1.7) * 2.2) - l * s * s, base.z - 0.03 - 0.125 * Math.sin(s * 1.9) + Math.sin(a) * r), () => V(Math.cos(a), 0.2, Math.sin(a) - 0.5), 0.03, 0.7, i % 3 ? c : d, h, 0.04, 8)); }
      return out;
    },
    rows: (c, d, h) => { const out = [shell(1.02, SUT.mix(d, '#000000', 0.25))]; for (let i = -4; i <= 4; i++) { for (let k = 0; k < 13; k++) { const a = -0.62 + k * 0.235, v = V(Math.sin(i * 0.25), Math.cos(a) * Math.cos(i * 0.25), -Math.sin(a) * Math.cos(i * 0.25)), b = headPoint(v.normalize(), 1.055); out.push(part(sph(0.0195, 8, 6), k % 2 ? c : h, { p: [b.x, b.y, b.z], s: [0.9, 0.9, 1.15], r: [a, k % 2 ? 0.5 : -0.5, 0] })); } for (let k = 0; k < 5; k++) out.push(part(sph(0.017 - k * 0.0012, 7, 5), k % 2 ? c : h, { p: [Math.sin(i * 0.25) * R * 0.92, -0.075 - k * 0.026, -R * 0.86 + Math.abs(i) * 0.008], s: [0.95, 1.05, 0.95] })); if (i % 2 === 0) out.push(part(sph(0.017, 8, 6), '#ffc91f', { p: [Math.sin(i * 0.25) * R * 0.92, -0.21, -R * 0.86 + Math.abs(i) * 0.008] })); } return out; },
    dutt: (c, d, h) => {
      const top = V(0, 1, -0.38).normalize(), out = [shell(1.03, d), ...scalp(210, (v) => hairline(v) && v.distanceTo(top) > 0.3).map((v, i) => lock(v, top, Math.min(0.12, v.distanceTo(top) * R * 0.9), 0.029, i % 3 ? c : d, h, { lift: 0.02, k: 1.045 }))];
      const o = V(0, R * 1.24, -0.09); out.push(part(sph(0.066, 14, 10), d, { p: [o.x, o.y, o.z], s: [1, 0.9, 1] }));
      for (let i = 0; i < 9; i++) { const a0 = (i / 9) * 6.283; out.push(strand((s) => { const e = -0.7 + s * 2.1, a = a0 + s * 2.6; return V(o.x + Math.cos(a) * Math.cos(e) * 0.072, o.y + Math.sin(e) * 0.066, o.z + Math.sin(a) * Math.cos(e) * 0.072); }, (s, p) => p.clone().sub(o), 0.026, 0.5, i % 2 ? c : d, h, 0.15, 7)); }
      out.push(part(tor(0.052, 0.011, 7, 18), '#15181b', { p: [0, R * 1.03, -0.075], r: [Math.PI / 2 - 0.38, 0, 0] })); return out;
    },
    maehne: (c, d, h) => {
      const out = [shell(1.05, d, 0.3, 1.6)];
      for (let k = 0; k < 2; k++) for (let i = 0; i < 25; i++) {
        const f = (i + k / 2) / 24.5, side = f < 0.5 ? -1 : 1, a = Math.PI * (0.5 + 0.2 + f * 1.6), dir = V(Math.cos(a), 0, Math.sin(a)), l = 0.36 + jit(i + k * 9, 0.06) - (Math.abs(f - 0.5) > 0.42 ? 0.06 : 0);
        out.push(strand((s) => { if (s < 0.45) { const e = 1.4 - (s / 0.45) * 1.35; return headPoint(V(dir.x * Math.cos(e) + side * 0.02, Math.sin(e), dir.z * Math.cos(e) - 0.05), 1.1 + k * 0.04); } const q = (s - 0.45) / 0.55, b = headPoint(V(dir.x, 0.05, dir.z - 0.05), 1.1 + k * 0.04), pull = 1 - 0.12 * Math.sin(q * 3) + 0.1 * q; return V(b.x * pull + Math.sin(q * 7 + i) * 0.006, b.y - l * q, b.z * (dir.z > 0.2 ? 1 - 0.5 * q : pull) - 0.03 * q); }, (s) => V(dir.x, s < 0.2 ? 1 : 0.1, dir.z), 0.044, 0.34, (i + k) % 3 ? c : d, h, 0.06, 11));
      }
      return out;
    },
    dreads: (c, d, h) => {
      const out = [shell(1.04, d)];
      scalp(150, (v) => v.y > 0.12 + v.z * 0.45 - (v.z < -0.2 ? 0.2 : 0)).forEach((v, i) => {
        const front = v.z > -0.05 && v.y > 0.3, sd = v.x < 0 ? -1 : 1, b = headPoint(v, 1.02), o = front ? V(v.x + sd * 0.9, 0, 0.25 - Math.abs(v.x) * 0.5).normalize() : V(v.x, 0, v.z - 0.35).normalize(), l = 0.2 + jit(i, 0.07) + v.y * 0.1, w = 0.0165, reach = front ? Math.max(0.03, 0.2 - Math.abs(b.x) * 0.85) : 0.03 + v.y * 0.13;
        const P = (s) => V(b.x + o.x * reach * Math.sin(s * 1.57), b.y + 0.055 * Math.sin(s * 2.4) * v.y - l * s * s * (0.6 + 0.4 * s) - 0.05 * s, b.z + o.z * reach * Math.sin(s * 1.57));
        out.push(strand(P, () => o, w, 1, i % 3 ? c : d, h, 0.75, 6));
        if (i % 9 === 0) { const q = P(0.86); out.push(part(new T.CylinderGeometry(0.021, 0.021, 0.026, 9), '#ffc91f', { p: [q.x, q.y, q.z] })); }
      });
      return out;
    },
    afro: (c, d, h) => { const o = [0, 0.07, -0.06], k = R * 1.45; return [part(sph(k, 26, 18), d, { p: o, s: [1.02, 0.97, 0.83] }), ...scalp(330, (v) => v.z < 0.6 || v.y > 0.5).map((v, i) => part(sph(0.036 + (i % 4) * 0.005, 7, 5), [c, c, d, c, h][i % 5], { p: [o[0] + v.x * k * 1.02, o[1] + v.y * k * 0.96, o[2] + v.z * k * 0.82] }))]; },
    vokuhila: (c, d, h) => {
      const crown = V(0, 0.9, -0.4), out = [shell(1.03, d), ...scalp(210, hairline).map((v, i) => lock(v, v.clone().multiplyScalar(2).sub(crown), 0.07, 0.03, i % 3 ? c : d, h, { lift: v.y > 0.6 ? 0.3 : 0.05, k: 1.04 }))];
      for (let k = 0; k < 2; k++) for (let i = 0; i < 13; i++) { const f = i / 12 - 0.5, a = -Math.PI / 2 + f * 2.5, x = Math.cos(a), z = Math.sin(a), b = headPoint(V(x, 0.1, z).normalize(), 1.06 + k * 0.05), l = 0.36 - Math.abs(f) * 0.16 + jit(i + k, 0.04); out.push(strand((s) => V(b.x * (1 - 0.28 * Math.sin(s * 2.6)) + f * 0.05 * s, b.y - l * s, b.z + 0.03 * Math.sin(s * 3.1) - 0.075 * s * s * s), () => V(x, 0, z), 0.034, 0.45, (i + k) % 3 ? c : d, h, 0.05, 8)); }
      return out;
    },
    iro: (c, d, h) => [shell(1.012, SUT.mix(d, '#000000', 0.15)), ...mohawk(() => [d, h], 0.19)],
    regenbogen: () => [shell(1.012, '#2a2230'), ...mohawk((f) => [new T.Color().setHSL(f * 0.85, 0.9, 0.42).getStyle(), new T.Color().setHSL(f * 0.85, 1, 0.62).getStyle()], 0.26)],
    flammen: () => {
      const out = [shell(1.04, '#c4160c')];
      scalp(190, hairline).forEach((v, i) => { const l = 0.14 + v.y * 0.13 + jit(i, 0.07), b = headPoint(v, 0.98), o = V(v.x, 0, v.z); out.push(strand((s) => V(b.x + o.x * 0.09 * Math.sin(s * 2.4) + Math.sin(s * 5 + i) * 0.012 * s, b.y + l * s * (0.5 + 0.5 * s) + 0.03 * s, b.z + o.z * 0.09 * Math.sin(s * 2.4) - 0.05 * s * s), () => V(v.x, 0.1, v.z), 0.036, 0.75, i % 2 ? '#d3140f' : '#f04a08', i % 3 ? '#ffd21f' : '#ff9a10', 0.03, 6)); });
      return out;
    },
    ente: () => {
      // Kurzes Haar mit Schaumkrone, obendrauf sitzt eine Badeente
      const y = '#ffd21f', o = [0, 0.3, -0.02], out = [...HAIR.kurz('#6a4526', '#4a2e18', '#8a6038')];
      scalp(60, (v) => v.y > 0.72).forEach((v, i) => { const b = headPoint(v, 1.05); out.push(part(sph(0.032 + (i % 3) * 0.011, 8, 6), i % 4 ? '#ffffff' : '#dff2fb', { p: [b.x, b.y, b.z] })); });
      out.push(part(sph(0.105, 18, 12), y, { p: o, s: [0.92, 0.72, 1.2] }), part(new T.ConeGeometry(0.05, 0.1, 10), y, { p: [0, o[1] + 0.05, o[2] - 0.135], r: [-0.9, 0, 0] }), part(sph(0.07, 16, 12), y, { p: [0, o[1] + 0.118, o[2] + 0.07] }), part(sph(0.034, 12, 8), '#ff7a1a', { p: [0, o[1] + 0.106, o[2] + 0.142], s: [1.15, 0.45, 1] }));
      for (const s of [-1, 1]) out.push(part(sph(0.013, 8, 6), '#15181b', { p: [s * 0.034, o[1] + 0.143, o[2] + 0.125] }), part(sph(0.055, 12, 8), '#f4b90c', { p: [s * 0.088, o[1] + 0.012, o[2] - 0.02], s: [0.35, 0.65, 1.15] }));
      return out;
    },
    krone: () => {
      const g = '#ffc21a', out = HAIR.kurz('#f7c93c', '#c98a08', '#ffe98a');
      out.push(part(new T.CylinderGeometry(R * 1.2, R * 1.15, 0.07, 32, 1, true), g, { p: [0, 0.128, -0.018] }), part(new T.CylinderGeometry(R * 1.13, R * 1.08, 0.07, 32, 1, true).scale(-1, 1, 1), '#b87a00', { p: [0, 0.128, -0.018] }));
      for (const y of [0.096, 0.16]) out.push(part(tor(R * (y > 0.1 ? 1.195 : 1.155), 0.009, 7, 34), '#ffe07a', { p: [0, y, -0.018], r: [Math.PI / 2, 0, 0] }));
      for (let i = 0; i < 9; i++) { const a = (i / 9) * Math.PI * 2 + Math.PI / 2, x = Math.cos(a) * R * 1.18, z = Math.sin(a) * R * 1.18 - 0.018; out.push(part(new T.ConeGeometry(0.05, 0.125, 4), g, { p: [x * 1.02, 0.218, z * 1.02], r: [z * 0.5, -a, -x * 0.5], s: [0.5, 1, 1] }), part(sph(0.021, 10, 8), '#fff6cc', { p: [x * 1.07, 0.288, z * 1.07] }), part(new T.OctahedronGeometry(0.021), ['#e0192c', '#1f6fe0', '#12a04a'][i % 3], { p: [x * 1.02, 0.128, z * 1.02] })); }
      return out;
    },
  };
  function mohawk(color, h) {
    const out = [], n = 17;
    for (let i = 0; i < n; i++) for (const s of [-1, 0, 1]) {
      const f = i / (n - 1), a = -0.66 + f * 2.4, l = h * (0.62 + 0.45 * Math.sin(f * Math.PI)) * (s ? 0.88 : 1), v = V(s * 0.1, Math.cos(a), -Math.sin(a)).normalize(), b = headPoint(v, 0.98), [c0, c1] = color(f);
      out.push(strand((q) => b.clone().addScaledVector(v, l * q).add(V(s * -0.012 * q, 0, -0.05 * q * q)), () => V(1, 0, 0), 0.033, 0.5, c0, c1, 0.05, 4));
    }
    return out;
  }
  // Zwischenspeicher: dieselbe Frisur in derselben Farbe wird nur einmal gebaut
  const HAIRS = new Map();
  SUT.buildHair = function (id, color) {
    const key = id + color + SUT.detail;
    if (!HAIRS.has(key)) {
      const l = SUT.lum(color), parts = (HAIR[id] || HAIR.kurz)(color, SUT.mix(color, '#000000', l > 0.5 ? 0.22 : 0.3), SUT.mix(color, l < 0.2 ? '#9a7a66' : '#fff2cf', l < 0.2 ? 0.22 : 0.28));
      if (HAIRS.size > 60) { const [k, g] = HAIRS.entries().next().value; HAIRS.delete(k); if (g) g.dispose(); }
      HAIRS.set(key, parts.length ? merge(parts) : null);
    }
    const g = HAIRS.get(key); if (!g) return new T.Group();
    const m = new T.Mesh(g, SUT.vmat); m.castShadow = SUT.detail === 1; return m;
  };

  // ---------- Körper ----------
  const lathe = (pts, n = 18) => new T.LatheGeometry((pts[0][1] > pts[pts.length - 1][1] ? pts.slice().reverse() : pts).map((p) => new T.Vector2(p[0], p[1])), Q(n, 8));
  function torsoGeo() {
    const g = lathe([[0.001, 0.0], [0.17, -0.02], [0.193, -0.05], [0.197, -0.045], [0.19, 0.02], [0.182, 0.1], [0.187, 0.18], [0.202, 0.27], [0.217, 0.35], [0.222, 0.41], [0.212, 0.465], [0.18, 0.51], [0.13, 0.545], [0.088, 0.562], [0.07, 0.555]], 34);
    g.rotateY(Math.PI);
    const p = g.attributes.position, uv = g.attributes.uv;
    for (let i = 0; i < p.count; i++) {
      const y = p.getY(i), z = p.getZ(i), chest = Math.exp(-(((y - 0.36) / 0.13) ** 2));
      uv.setY(i, Math.min(1, Math.max(0, (y + 0.05) / 0.612)));
      p.setXYZ(i, p.getX(i) * 1.12, y - (y > 0.4 ? Math.abs(p.getX(i)) * 0.12 : 0), z * (0.7 + 0.05 * chest * (z > 0 ? 1 : 0.4)));
    }
    g.computeVertexNormals();
    // Naht im Rücken: gleiche Normalen an beiden Kanten
    const n = g.attributes.normal, rows = 15, segs = 34;
    for (let j = 0; j < rows; j++) { const a = j, b = segs * rows + j, v = V(n.getX(a) + n.getX(b), n.getY(a) + n.getY(b), n.getZ(a) + n.getZ(b)).normalize(); n.setXYZ(a, v.x, v.y, v.z); n.setXYZ(b, v.x, v.y, v.z); }
    return g;
  }
  let TORSO;
  const KEEPER_KITS = [{ design: 'uni', c1: '#ffc91f', c2: '#15181b' }, { design: 'uni', c1: '#6d2fb5', c2: '#ffffff' }, { design: 'uni', c1: '#ff6a13', c2: '#15181b' }];
  SUT.keeperKit = (team, other) => {
    const k = KEEPER_KITS.filter((q) => [team.kit.c1, other && other.kit.c1, other && other.keeperC].every((c) => !c || SUT.colorDist(c, q.c1) > 110))[0] || KEEPER_KITS[0];
    return { ...k, shorts: k.c2 === '#ffffff' ? k.c1 : k.c2, socks: k.c1 };
  };
  const BOOTS = [['#f6f7f5', '#ff4a1c'], ['#ff6a13', '#15181b'], ['#17b3b0', '#ffffff'], ['#ffe14a', '#15181b'], ['#20262b', '#8fd12b'], ['#e8478f', '#ffffff'], ['#2a62e8', '#ffc91f']];
  const flat = (g) => { const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const t = Math.min(1, Math.max(0, (-p.getY(i) - 0.07) / 0.115)); p.setX(i, p.getX(i) * (1 - 0.36 * t)); p.setZ(i, p.getZ(i) * (1 + 0.12 * t)); } return g; };
  // Hand in lockerer Haltung: flacher Handteller, Finger aus zwei Gliedern, die zum kleinen Finger hin stärker gekrümmt sind.
  // s ist die Körperseite, die Handfläche zeigt nach innen, der Daumen nach vorn
  function handParts(s, skin, gl) {
    const glove = gl && gl[0], c = glove || skin, k = glove ? 1.42 : 1.24, fat = glove ? 1.22 : 1, Y = -0.186, out = [];
    const pale = glove ? gl[1] : SUT.mix(skin, '#fff1e6', 0.5), deep = glove ? c : SUT.mix(skin, '#a8482c', 0.12), up = V(0, 1, 0);
    const bone = (a, b, r, color = c) => { const d = b.clone().sub(a), g = cap(r * k * fat, d.length(), 3, 7); g.applyQuaternion(new T.Quaternion().setFromUnitVectors(up, d.clone().normalize())); out.push(part(g, color, { p: a.clone().add(b).multiplyScalar(0.5).toArray() })); };
    // Handteller: am Gelenk schmal, an den Knöcheln breit
    out.push(part(lathe([[0.001, -0.094], [0.019, -0.092], [0.031, -0.082], [0.0355, -0.064], [0.034, -0.04], [0.029, -0.016], [0.0245, 0.004], [0.0235, 0.02]], 14), c, { p: [0, Y, 0.001], s: [0.56 * k, k, 1.06 * k] }));
    const dir = (curl, fan) => V(-s * Math.sin(curl) * Math.cos(fan), -Math.cos(curl) * Math.cos(fan), Math.sin(fan));
    [[0.033, 0.0086], [0.0435, 0.0098], [0.047, 0.0102], [0.041, 0.01]].forEach(([l, r], i) => {
      const t = 3 - i, fan = (i - 1.35) * 0.1, a = V(0, Y - (0.079 + [0, 0.006, 0.008, 0.004][i]) * k, (i - 1.5) * 0.0178 * k), b = a.clone().addScaledVector(dir(0.16 + t * 0.07, fan), l * 0.62 * k), e = b.clone().addScaledVector(dir(0.52 + t * 0.13, fan * 0.5), l * 0.5 * k);
      bone(a, b, r); bone(b, e, r * 0.9);
      if (!glove) { const n = dir(0.52 + t * 0.13 - Math.PI / 2, 0); out.push(part(sph(0.0062 * k, 6, 5), pale, { p: e.clone().addScaledVector(n, r * 0.62 * k).toArray(), s: [0.55, 1.15, 1] })); }
    });
    // Daumenballen und Daumen
    out.push(part(sph(0.0185 * k * fat, 9, 7), deep, { p: [-s * 0.009 * k, Y - 0.036 * k, 0.021 * k], s: [0.8, 1.5, 0.95] }));
    const a = V(-s * 0.009 * k, Y - 0.036 * k, 0.029 * k), b = V(-s * 0.016 * k, Y - 0.062 * k, 0.047 * k), e = V(-s * 0.022 * k, Y - 0.085 * k, 0.05 * k); bone(a, b, 0.0112); bone(b, e, 0.0102);
    if (!glove) out.push(part(sph(0.0068 * k, 6, 5), pale, { p: [e.x + s * 0.001, e.y, e.z + 0.0066 * k], s: [1, 1.15, 0.5] }));
    else out.push(part(new T.CylinderGeometry(0.045, 0.041, 0.042, 14), gl[1], { p: [0, Y + 0.016, 0] }), part(new T.TorusGeometry(0.0425, 0.005, 5, 14), c, { p: [0, Y - 0.004, 0], r: [Math.PI / 2, 0, 0] }), part(sph(0.02 * k, 14, 10), gl[1], { p: [s * 0.0172 * k, Y - 0.046 * k, 0], s: [0.36, 1.15, 0.95] }));
    return out;
  }

  class PlayerModel {
    constructor(data, team, keeperKit) {
      if (!TORSO) { const q = SUT.detail; SUT.detail = 1; TORSO = torsoGeo(); SUT.detail = q; }
      const kit = keeperKit || team.kit, skin = data.skin, sk2 = SUT.mix(skin, '#7a2a10', 0.16), sleeve = SUT.sleeveColor(kit), trim = kit.c1 === sleeve ? kit.c2 : kit.c1;
      const inside = (h) => SUT.mix(h, '#000000', 0.5), open = (pts, c, n) => { const g = lathe(pts, n), q = lathe(pts.map((p) => [p[0] * 0.97, p[1]]), n); q.scale(-1, 1, 1); return [part(g, c), part(q, inside(c))]; };
      const place = (list, p, r) => { list.forEach((q) => { if (r) q.g.applyMatrix4(new T.Matrix4().makeRotationFromEuler(new T.Euler(...r))); q.g.translate(...p); }); return list; };
      this.kit = kit; this.team = team; this.skin = skin;
      this.root = new T.Group(); this.body = new T.Group(); this.root.add(this.body);
      this.root.scale.setScalar(1.18);
      this.body.position.y = 0.8;
      this.tex = new T.CanvasTexture(SUT.shirtCanvas(team, data.number, keeperKit));
      this.tex.colorSpace = T.SRGBColorSpace; this.tex.wrapS = T.RepeatWrapping; this.tex.anisotropy = 4;
      this.shirt = SUT.rim(new T.MeshLambertMaterial({ map: this.tex }));
      const torso = new T.Mesh(TORSO, this.shirt); torso.castShadow = true;
      this.upper = new T.Group(); this.upper.add(torso); this.body.add(this.upper);
      this.upper.add(mesh([part(tor(0.083, 0.0135, 8, 24), trim, { p: [0, 0.553, 0.002], r: [Math.PI / 2 + 0.1, 0, 0], s: [1.12, 0.84, 1] })]));
      this.body.add(mesh([part(lathe([[0.001, -0.185], [0.09, -0.18], [0.16, -0.15], [0.186, -0.09], [0.172, -0.03], [0.15, 0.02]], 24), kit.shorts, { s: [1.08, 1, 0.72] })]));
      // Kopf
      this.head = new T.Group(); this.head.position.y = 0.805; this.upper.add(this.head);
      this.face = SUT.buildHead(skin, data.hairColor, data.number * 7 + data.name.length); this.head.add(this.face); const hs = this.face.shape.s; this.head.scale.set(0.97 * hs[0], 1.1 * hs[1], 1.09 * hs[2]);
      this.setHair(data.hair, data.hairColor);
      // Arme
      const long = !!keeperKit;
      this.arms = [-1, 1].map((s) => {
        const g = new T.Group(); g.position.set(s * 0.212, 0.452, 0);
        const fore = new T.Group(); fore.position.y = -0.225;
        g.add(mesh([
          ...open(long ? [[0.001, 0.058], [0.04, 0.05], [0.066, 0.02], [0.07, -0.03], [0.06, -0.12], [0.054, -0.235]] : [[0.001, 0.058], [0.04, 0.05], [0.068, 0.02], [0.075, -0.04], [0.0755, -0.1], [0.073, -0.162]], sleeve, 18),
          ...(long ? [] : [part(tor(0.0718, 0.0085, 6, 20), trim, { p: [0, -0.158, 0], r: [Math.PI / 2, 0, 0] }), part(lathe([[0.043, -0.24], [0.047, -0.19], [0.05, -0.13], [0.045, -0.06]], 14), skin)]),
          part(sph(0.043, 12, 9), long ? sleeve : skin, { p: [0, -0.225, 0] }),
        ]));
        // Unterarm: rund am Ellbogen, zum Handgelenk hin flach
        fore.add(mesh([part(flat(lathe([[0.001, -0.2], [0.0265, -0.197], [0.0285, -0.17], [0.034, -0.125], [0.041, -0.075], [0.044, -0.03], [0.042, 0]], 14)), long ? sleeve : skin), ...handParts(s, skin, long ? data.gloves || ['#f4f7f5', '#15181b'] : null)]));
        g.add(fore); this.upper.add(g); return { g, fore };
      });
      // Beine
      const [boot, boot2] = data.boots || BOOTS[(data.number * 3 + data.name.length) % 7];
      this.legs = [-1, 1].map((s) => {
        const g = new T.Group(); g.position.set(s * 0.098, -0.1, 0);
        const shin = new T.Group(); shin.position.y = -0.33;
        g.add(mesh([
          ...open([[0.088, 0.03], [0.1, -0.02], [0.107, -0.1], [0.117, -0.205]], kit.shorts, 20),
          part(tor(0.116, 0.006, 5, 24), kit.shorts === kit.c1 ? kit.c2 : kit.c1, { p: [0, -0.203, 0], r: [Math.PI / 2, 0, 0] }),
          part(new T.CylinderGeometry(0.1085, 0.1185, 0.18, 6, 1, true, -0.16, 0.32), kit.shorts === kit.c1 ? kit.c2 : kit.c1, { p: [0, -0.105, 0], r: [0, (s * Math.PI) / 2, 0] }),
          part(lathe([[0.053, -0.34], [0.057, -0.31], [0.061, -0.27], [0.073, -0.18], [0.08, -0.08]], 16), skin), part(sph(0.055, 12, 9), sk2, { p: [0, -0.33, 0.006], s: [0.96, 0.95, 0.98] }),
        ]));
        const calf = lathe([[0.034, -0.315], [0.037, -0.28], [0.045, -0.22], [0.06, -0.14], [0.064, -0.09], [0.06, -0.045], [0.0545, -0.03]], 16);
        const q = calf.attributes.position; for (let i = 0; i < q.count; i++) { const y = q.getY(i); q.setZ(i, q.getZ(i) * (q.getZ(i) < 0 ? 1.16 : 0.94) - 0.004); if (y > -0.02) q.setY(i, y); } calf.computeVertexNormals();
        shin.add(mesh([
          part(lathe([[0.056, -0.05], [0.055, 0]], 14), skin), part(calf, kit.socks),
          ...[-0.045, -0.072].map((y, i) => part(tor(0.0605 + i * 0.003, 0.008, 6, 20), i ? SUT.mix(kit.socks, kit.c2 === kit.socks ? kit.c1 : kit.c2, 0.85) : kit.socks, { p: [0, y, -0.005], r: [Math.PI / 2, 0, 0], s: [1, 1.05, 1] })),
          ...place([
            part(sph(0.05, 14, 10), boot, { p: [0, 0.005, -0.012], s: [0.94, 1.02, 1.06] }), part(sph(0.05, 14, 10), boot, { p: [0, -0.006, 0.05], s: [0.94, 0.86, 1.5] }), part(sph(0.049, 14, 10), boot, { p: [0, -0.016, 0.105], s: [1, 0.62, 1.12] }),
            part(sph(0.052, 14, 8), boot2, { p: [0, -0.037, 0.045], s: [1.02, 0.24, 2.2] }), part(tor(0.04, 0.009, 6, 16), boot2, { p: [0, 0.038, -0.012], r: [Math.PI / 2 - 0.15, 0, 0] }),
            ...[0, 1, 2].map((i) => part(cap(0.0045, 0.03, 2, 5), boot2, { p: [0, 0.034 - i * 0.0085, 0.052 + i * 0.019], r: [0, 0, Math.PI / 2] })),
            ...[-1, 1].map((e) => part(new T.BoxGeometry(0.006, 0.016, 0.055), boot2, { p: [e * 0.0445, -0.002, 0.045], r: [0.5, 0, 0] })),
          ], [0, -0.323, 0]),
        ]));
        g.add(shin); this.body.add(g); return { g, shin };
      });
      this.phase = Math.random() * 6; this.blink = 1 + Math.random() * 4;
    }
    setHair(id, color) {
      if (this.hair) this.head.remove(this.hair);
      this.hair = SUT.buildHair(id, color); this.head.add(this.hair);
    }
    // Gemeinsam genutzte Formen (Trikotkörper, Gesicht, Frisuren) bleiben erhalten
    dispose() { this.head.remove(this.hair); this.root.traverse((o) => { if (o.geometry && o.geometry !== TORSO && ![...FILMS.values()].includes(o.geometry)) o.geometry.dispose(); }); this.shirt.dispose(); this.tex.dispose(); if (this.root.parent) this.root.parent.remove(this.root); }

    // Bewegung aus Geschwindigkeit und aktueller Aktion
    pose(dt, v, act, t) {
      const B = this.body, U = this.upper, [aL, aR] = this.arms, [lL, lR] = this.legs;
      const run = Math.min(1, v / 5.5), still = 1 - Math.min(1, v / 1.2);
      this.blink -= dt; if (this.blink < -0.12) this.blink = 1.8 + Math.random() * 3.5;
      this.face.mood(act && act.type === 'cheer' ? 'happy' : this.blink < 0 ? 'blink' : 'normal');
      this.phase += dt * (2 + v * 2.05);
      const s = Math.sin(this.phase), c = Math.cos(this.phase), br = Math.sin(t * 1.9 + this.root.id);
      B.position.set(0, 0.8 + Math.abs(c) * 0.055 * run - 0.02 * run - 0.006 * still, 0); B.rotation.set(0, 0, 0);
      U.rotation.set(0.05 * (1 - still) + run * 0.17 + br * 0.012 * still, s * 0.2 * run, br * 0.012 * still); this.head.rotation.set(-run * 0.12 - br * 0.015 * still, -s * 0.16 * run + Math.sin(t * 0.7 + this.root.id) * 0.12 * still, 0);
      const leg = (l, q, d) => { l.g.rotation.set(-q * 0.95 * run - 0.05 * still, 0, d * 0.055 * still); l.shin.rotation.x = 0.09 * still + run * (0.35 + 0.85 * Math.max(0, -q * 0.4 + (l === lL ? -c : c) * 0.8)); };
      leg(lL, s, -1); leg(lR, -s, 1);
      const arm = (a, q, d) => { a.g.rotation.set(q * 0.95 * run - 0.04 * still, 0, d * (0.17 + 0.08 * run + br * 0.015 * still)); a.fore.rotation.set(-0.3 - 1.15 * run, 0, 0); };
      arm(aL, s, -1); arm(aR, -s, 1);
      if (this.hold) { aR.g.rotation.set(0.05, 0, 1.0); aR.fore.rotation.set(-0.12, 0, -0.3); aL.g.rotation.set(0.28, 0, -0.72); aL.fore.rotation.set(-0.15, 0, 1.5); lL.g.rotation.z = -0.1; lR.g.rotation.set(-0.16, 0.25, 0.12); lR.shin.rotation.x = 0.2; U.rotation.z += 0.025; }
      if (!act) return;
      const u = Math.min(1, act.t / act.dur);
      if (act.type === 'kick') {
        const k = u < 0.3 ? -u / 0.3 : Math.sin(Math.min(1, (u - 0.3) / 0.25) * Math.PI * 0.5) * (1 - Math.max(0, u - 0.6) / 0.4);
        lR.g.rotation.x = -k * 1.35; lR.shin.rotation.x = k < 0 ? 1.1 : 0.12; lL.g.rotation.x = 0.12; lL.shin.rotation.x = 0.2; U.rotation.x = -0.12 + k * 0.2; U.rotation.y = -k * 0.3; aL.g.rotation.set(-k * 0.9, 0, -0.75); aR.g.rotation.set(k * 0.9, 0, 0.6);
      } else if (act.type === 'header') {
        B.position.y += Math.sin(u * Math.PI) * 0.55; U.rotation.x = u < 0.4 ? -0.35 : 0.35; aL.g.rotation.z = -1.1; aR.g.rotation.z = 1.1; lL.shin.rotation.x = 1; lR.shin.rotation.x = 0.7;
      } else if (act.type === 'slide') {
        const k = Math.sin(Math.min(1, u * 1.4) * Math.PI * 0.5) * (u > 0.8 ? (1 - u) / 0.2 : 1);
        B.position.y = 0.8 - 0.5 * k; B.rotation.x = -0.95 * k; U.rotation.x = 0.25 * k; this.head.rotation.x = 0.35 * k; lR.g.rotation.x = -0.55 * k; lR.shin.rotation.x = 0; lL.g.rotation.x = -0.3 * k; lL.shin.rotation.x = 1.3 * k; aL.g.rotation.set(0.8 * k, 0, -0.9 * k); aR.g.rotation.set(0.8 * k, 0, 0.6);
      } else if (act.type === 'trip') {
        const k = Math.sin(u * Math.PI); B.rotation.x = 0.75 * k; B.position.y = 0.8 - 0.28 * k; aL.g.rotation.x = aR.g.rotation.x = -1.6 * k; lL.shin.rotation.x = 1.1 * k;
      } else if (act.type === 'cheer' && act.style === 'flieger') {
        const k = Math.min(1, act.t * 5), w = Math.sin(act.t * 3.4) * 0.34 * k; B.rotation.z = w; U.rotation.x = 0.28; aL.g.rotation.set(0, 0, -1.5 * k); aR.g.rotation.set(0, 0, 1.5 * k); aL.fore.rotation.set(-0.06, 0, 0); aR.fore.rotation.set(-0.06, 0, 0); this.head.rotation.set(-0.2, 0, -w * 0.5);
      } else if (act.type === 'cheer' && act.style === 'rutscher') {
        const k = Math.min(1, act.t * 4) * (u > 0.93 ? (1 - u) / 0.07 : 1), p = act.t > 0.9 ? Math.sin(t * 11) * 0.25 : 0;
        B.position.y = 0.8 - 0.36 * k; B.rotation.x = -0.16 * k; lL.g.rotation.set(0.1 * k, 0, -0.16 * k); lR.g.rotation.set(0.1 * k, 0, 0.16 * k); lL.shin.rotation.x = lR.shin.rotation.x = 1.62 * k; U.rotation.x = -0.18 * k; this.head.rotation.x = -0.25 * k;
        aL.g.rotation.set(-0.25 * k, 0, -2.1 * k); aR.g.rotation.set(-0.25 * k, 0, 2.1 * k); aL.fore.rotation.set((-0.5 + p) * k, 0, 0); aR.fore.rotation.set((-0.5 + p) * k, 0, 0);
      } else if (act.type === 'cheer' && act.style === 'tanz') {
        const q = act.t * 7, a = Math.sin(q), h = Math.abs(Math.cos(q)); B.position.y = 0.8 + h * 0.07 - 0.03; B.position.x = a * 0.09; B.rotation.y = a * 0.35; U.rotation.z = -a * 0.16; this.head.rotation.set(0, 0, a * 0.2);
        lL.g.rotation.set(-0.35 * Math.max(0, a), 0, -0.14); lR.g.rotation.set(-0.35 * Math.max(0, -a), 0, 0.14); lL.shin.rotation.x = 0.25 + 0.7 * Math.max(0, a); lR.shin.rotation.x = 0.25 + 0.7 * Math.max(0, -a);
        const up = Math.floor(act.t / 0.9) % 2; [[aL, -1, a], [aR, 1, -a]].forEach(([m, d, e]) => { m.g.rotation.set(up ? -0.3 : -0.9 + e * 0.5, 0, d * (up ? 2.5 + e * 0.35 : 0.5)); m.fore.rotation.set(up ? -0.3 : -1.7, 0, 0); });
      } else if (act.type === 'cheer' && act.style === 'ente') {
        // Ententanz: schnattern, flattern, mit dem Po wackeln, klatschen
        const n = Math.floor(act.t / 0.8) % 4, a = Math.sin(act.t * 15.7), q = Math.sin(act.t * 7.85); B.position.y = 0.8; lL.g.rotation.z = -0.16; lR.g.rotation.z = 0.16;
        if (n === 0) { aL.g.rotation.set(-1.25, 0, -0.45); aR.g.rotation.set(-1.25, 0, 0.45); aL.fore.rotation.set(-1.5 - a * 0.25, 0, 0); aR.fore.rotation.set(-1.5 - a * 0.25, 0, 0); this.head.rotation.set(-0.08 + a * 0.06, q * 0.35, 0); }
        else if (n === 1) { aL.g.rotation.set(0, 0, -1.05 - a * 0.4); aR.g.rotation.set(0, 0, 1.05 + a * 0.4); aL.fore.rotation.set(-2.1, 0, 0); aR.fore.rotation.set(-2.1, 0, 0); this.head.rotation.set(0.05, 0, q * 0.15); }
        else if (n === 2) { B.position.y = 0.62; B.rotation.z = a * 0.1; U.rotation.set(0.5, 0, -a * 0.22); lL.g.rotation.x = lR.g.rotation.x = -0.75; lL.shin.rotation.x = lR.shin.rotation.x = 1.2; aL.g.rotation.set(0.5, 0, -0.8); aR.g.rotation.set(0.5, 0, 0.8); this.head.rotation.set(-0.45, 0, a * 0.1); }
        else { const k = Math.abs(a); aL.g.rotation.set(-1.45, 0, 0.22 - k * 0.45); aR.g.rotation.set(-1.45, 0, -0.22 + k * 0.45); aL.fore.rotation.set(-0.3, 0, 0); aR.fore.rotation.set(-0.3, 0, 0); B.position.y = 0.8 + k * 0.05; }
      } else if (act.type === 'cheer' && act.style === 'robo') {
        // Ruckartige Bewegung: von Stellung zu Stellung mit kurzem Halt
        const P = [[-1.57, 0.12, 0, 0.12, -1.57, 0.12, 0.35], [0, 1.57, -1.57, 1.57, 0, 0, -0.35], [-1.57, 0.12, -1.57, 0.12, -1.57, 0, 0.35], [0, 1.57, 0, 1.57, -1.57, -1.57, 0]], n = act.t / 0.42, i = Math.floor(n), e = Math.min(1, (n - i) * 3.5), g = (j) => P[i % 4][j] * e + P[(i + 3) % 4][j] * (1 - e);
        aL.g.rotation.set(g(0), 0, -g(1)); aR.g.rotation.set(g(2), 0, g(3)); aL.fore.rotation.set(g(4), 0, 0); aR.fore.rotation.set(g(5), 0, 0); U.rotation.set(0, g(6), 0); this.head.rotation.set(0, -g(6) * 1.6, 0); lL.g.rotation.z = -0.12; lR.g.rotation.z = 0.12;
      } else if (act.type === 'cheer' && act.style === 'salto') {
        // Rückwärtssalto: Hocke, Absprung, Drehung, Landung mit Armen nach oben
        const k = Math.max(0, Math.min(1, (u - 0.14) / 0.5)), air = Math.sin(k * Math.PI), dip = u < 0.14 ? Math.sin((u / 0.14) * Math.PI) : 0, end = Math.max(0, (u - 0.64) / 0.36);
        B.position.y = 0.8 + air * 0.95 - dip * 0.16; B.rotation.x = -Math.PI * 2 * (k * k * (3 - 2 * k)); const tuck = air * 1.5 + dip * 0.7;
        lL.g.rotation.set(-tuck, 0, -0.06); lR.g.rotation.set(-tuck, 0, 0.06); lL.shin.rotation.x = lR.shin.rotation.x = tuck * 1.25; const w = k < 1 ? 2.8 - air * 2 : 2.8 * (1 - end * 0.2); aL.g.rotation.set(-air * 0.9, 0, -w); aR.g.rotation.set(-air * 0.9, 0, w);
      } else if (act.type === 'cheer') {
        B.position.y += Math.abs(Math.sin(u * Math.PI * 2)) * 0.4; aL.g.rotation.set(0, 0, -2.6); aR.g.rotation.set(0, 0, 2.6); aL.fore.rotation.set(-0.35, 0, 0); aR.fore.rotation.set(-0.35, 0, 0); lL.shin.rotation.x = lR.shin.rotation.x = 0.7; this.head.rotation.x = -0.2;
      } else if (act.type === 'dive') {
        const m = Math.min(1, act.t / act.move), e = 1 - (1 - m) * (1 - m), w = Math.min(1, act.wide / 1.4), tilt = act.side * (act.low ? 1.45 : 1.15) * w * e;
        // Blickt der Torwart nach vorn, liegt seine linke Seite je nach Mannschaft anders
        B.rotation.z = -tilt * act.flip; B.position.y = 0.8 - (0.5 * w + (act.low && w < 0.6 ? 0.35 : 0)) * e * (act.low || act.t > act.move ? 1 : 0.15);
        aL.g.rotation.set(-0.35, 0, -2.75 * e); aR.g.rotation.set(-0.35, 0, 2.75 * e); aL.fore.rotation.x = aR.fore.rotation.x = -0.1;
        lL.shin.rotation.x = 0.6 * e; lR.shin.rotation.x = 0.25 * e; lL.g.rotation.x = -0.3 * e;
      } else if (act.type === 'wave') {
        const k = Math.min(1, u * 6, (1 - u) * 6); aL.g.rotation.set(0, 0, -0.72 - 1.75 * k); aL.fore.rotation.set(-0.3 * (1 - k), 0, 1.5 * (1 - k) - (0.35 + Math.sin(t * 9) * 0.35) * k); this.head.rotation.z = 0.08 * k; if (k > 0.8) this.face.mood('happy');
      }
    }
  }
  SUT.PlayerModel = PlayerModel;
})();
