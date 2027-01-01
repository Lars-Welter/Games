// Die Spieler: ein Körper am Stück mit Skelett (js/koerper.js), dazu Gesichter, Frisuren aus Strähnen, Trikotsatz und Bewegungen.
(function () {
  const SUT = window.SUT, T = window.THREE, { part, mesh, merge, cap } = SUT.geo, K = SUT.KOERPER;
  const V = (x, y, z) => new T.Vector3(x, y, z), col = (h) => new T.Color(h);
  const R = 0.19; // Kopfradius in Kopfmaßen: Ursprung zwischen den Augen, das Gesicht zeigt nach +z

  // Feinheit: 1 für Großaufnahmen, im Spiel sparsamer, damit es auf dem Handy flüssig bleibt
  SUT.detail = 1;
  const Q = (n, min = 5) => Math.max(min, Math.round(n * SUT.detail));
  const sph = (r, w, h) => new T.SphereGeometry(r, Q(w), Q(h, 4)), tor = (r, q, a, b) => new T.TorusGeometry(r, q, Q(a, 4), Q(b, 6));

  // ---------- Körper auspacken ----------
  // Jeder Körper (m, w) wird einmal gelesen. Alle Spieler teilen sich die Netze, eigene Farben kommen über Material und kleine Farbstreifen.
  const KOERPER = {};
  function koerper(art) {
    if (KOERPER[art]) return KOERPER[art];
    const d = K[art], s = atob(d.b), u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i);
    const les = (q, C, teil) => Float32Array.from(new C(u.buffer, q[0], q[1]), (x) => x / teil), netze = {};
    for (const n of ['haut', 'trikot', 'stoff', 'augen', 'brauen']) {
      if (!d[n]) continue; // vom zweiten Körper kommt nur die lange Frisur
      const q = d[n], a = { position: new T.BufferAttribute(les(q.p, Int16Array, 16000), 3), normal: new T.BufferAttribute(les(q.q, Int8Array, 127), 3), skinIndex: new T.BufferAttribute(u.slice(q.J[0], q.J[0] + q.J[1]), 4), skinWeight: new T.BufferAttribute(u.slice(q.W[0], q.W[0] + q.W[1]), 4, true) };
      if (q.u) a.uv = new T.BufferAttribute(les(q.u, Int16Array, 16000), 2);
      if (q.c) a.color = new T.BufferAttribute(les(q.c, Uint8Array, 128), 3);
      // Nummer der Farbe im Farbstreifen
      if (q.f) { const f = new Uint8Array(u.buffer, q.f[0], q.f[1]), w = new Float32Array(f.length * 2), m = n === 'stoff' ? 10 : 2; f.forEach((x, i) => { w[i * 2] = (x + 0.5) / m; w[i * 2 + 1] = 0.5; }); a.uv = new T.BufferAttribute(w, 2); }
      netze[n] = { a, G: Object.fromEntries(Object.entries(q.G).map(([k, v]) => [k, new Uint16Array(u.buffer, v[0], v[1])])) };
    }
    const h = d.haar, haar = { p: les(h.p, Int16Array, 32000), q: les(h.q, Int8Array, 127), s: u.slice(h.s[0], h.s[0] + h.s[1]), I: new Uint16Array(u.buffer, h.I[0], h.I[1]).slice() };
    return (KOERPER[art] = { netze, haar, schaedel: les(d.schaedel, Int16Array, 32000), kopf: d.kopf, knochen: d.knochen, inv: (d.inv || []).map((m) => new T.Matrix4().fromArray(m)), formen: {} });
  }
  const netz = (D, n, gruppen, position, morph) => {
    const a = D.netze[n], g = new T.BufferGeometry(); for (const k in a.a) g.setAttribute(k, a.a[k]); if (position) g.setAttribute('position', position);
    if (morph) { g.morphAttributes.position = morph; g.morphTargetsRelative = true; }
    const l = gruppen.map((x) => a.G[x]), I = new Uint16Array(l.reduce((m, x) => m + x.length, 0)); let o = 0; for (const x of l) { I.set(x, o); o += x.length; } g.setIndex(new T.BufferAttribute(I, 1)); return g;
  };

  // ---------- Gesichter ----------
  // Kiefer, Kinn, Gesichtslänge, Nase (Länge, Breite), Augen, Lippen und Brauen
  const SHAPES = [
    { jaw: 1, chin: 0, nl: 1, nw: 1, eye: 1.13, lip: 1, brow: 0.72, tilt: 0 }, // oval
    { jaw: 1.1, chin: 0.003, nl: 1.05, nw: 1.14, eye: 1.08, lip: 0.9, brow: 0.92, tilt: 0.1 }, // kantig
    { jaw: 1.07, chin: -0.008, nl: 0.86, nw: 1.12, eye: 1.18, lip: 1.15, brow: 0.66, tilt: -0.1 }, // rund
    { jaw: 0.94, chin: 0.008, nl: 1.12, nw: 0.9, eye: 1.1, lip: 0.95, brow: 0.58, tilt: 0.06 }, // lang
    { jaw: 0.9, chin: -0.002, nl: 0.92, nw: 0.94, eye: 1.2, lip: 1.12, brow: 0.78, tilt: -0.04 }, // herzförmig
  ];
  const weich = (d) => (Math.abs(d) >= 1 ? 0 : (1 - d * d) ** 2), stufe = (x) => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
  function form(p, S, F, z0, was) {
    const s = Math.sign(p.x) || 1, ax = Math.abs(p.x), vorn = p.z > z0 + 0.045;
    if (was !== 'haut' || vorn) { const k = 1 + (S.eye - 1) * weich(Math.hypot(ax - F.ex, p.y - F.ey) / 0.036); if (was !== 'brauen' || p.y < F.by - 0.009) { p.x = s * (F.ex + (ax - F.ex) * k); p.y = F.ey + (p.y - F.ey) * k; } }
    // Augen freundlich geöffnet: oberes Lid und Wimpern etwas höher
    if (was === 'wimper' || (was === 'haut' && vorn)) p.y += 0.0026 * weich((ax - F.ex) / 0.024) * weich((p.y - F.ey - F.lid[0]) / 0.0085);
    if (was === 'haut') {
      const n = (F.ey + F.my) / 2 - 0.004, w = weich(ax / 0.03) * weich((p.y - n) / 0.036) * (vorn ? 1 : 0); p.x *= 1 + (S.nw - 1) * w * 1.3; p.z += (S.nl - 1) * 0.045 * w;
      p.z += (S.lip - 1) * 0.02 * weich(Math.hypot(ax / 0.03, (p.y - F.my) / 0.014)) * (vorn ? 1 : 0);
      if (vorn) bogen(p, F, 0.22, p);
      const t = stufe((F.ey - 0.018 - p.y) / 0.06) * (1 - stufe((F.my - 0.05 - p.y) / 0.05)); p.x *= 1 + (S.jaw - 1) * t; p.y -= S.chin * stufe((F.my + 0.02 - p.y) / 0.05) * (1 - stufe((F.my - 0.05 - p.y) / 0.05)) * (0.3 + 0.7 * stufe((p.z - z0 + 0.035) / 0.07));
    }
  }
  // Lächeln: Der ganze Mund wird breiter und biegt sich zu einem runden Bogen
  function bogen(p, F, k, o) {
    const ax = Math.abs(p.x), b = weich((p.y - F.my) / 0.026) * (ax < 0.024 ? 1 : weich((ax - 0.024) / (F.aus || 0.024))) * k * (1 - 0.85 * stufe((ax - 0.016) / 0.014) * stufe((F.my - 0.003 - p.y) / 0.01)), q = Math.min(1.1, ax / 0.023);
    o.x += p.x * 0.34 * b; o.y += (0.0118 * Math.pow(q, 3) - 0.0045 * Math.sin(Math.min(1, q) * Math.PI) - 0.0006) * b; o.z -= 0.006 * q * q * b;
  }
  // Mimik als Verschiebung: 0 = Lid zu, 1 = Lachen
  function mimik(p, i, F, z0, was, o) {
    const s = Math.sign(p.x) || 1, ax = Math.abs(p.x), dx = (ax - F.ex) / 0.0215; o.set(0, 0, 0); if (p.z < z0 + 0.03) return o;
    const offen = Math.sqrt(Math.max(0, 1 - dx * dx)), yo = F.ey + F.lid[0] * offen, yu = F.ey - F.lid[1] * offen, zu = i ? 0.06 : 1;
    if (was !== 'brauen' && Math.abs(dx) < 1.25 && p.y > yu + 0.0008 && p.y < yo + 0.02) {
      const h = (yo - yu) * zu, k = p.y <= yo + 0.001 ? 1 : (1 - (p.y - yo) / 0.02) ** 2; o.y -= h * k * (p.y < yo ? Math.min(1, (p.y - yu) / Math.max(0.002, (yo - yu) * 0.5)) : 1);
      // Das Lid gleitet vor dem Augapfel
      const e = Math.hypot((ax - F.ex) / 0.0165, (p.y + o.y - F.ey) / 0.0165); if (e < 1) o.z += Math.max(0, F.ez + 0.0158 * Math.sqrt(1 - e * e) + 0.0012 - p.z) * k * (i ? 0.5 : 1);
    }
    if (i) {
      if (was === 'brauen') { if (p.y > F.by - 0.009) o.y += 0.0065 + 0.05 * (0.034 - ax); return o; }
      bogen(p, F, stufe((p.z - z0 - 0.03) / 0.045), o);
      // Wangen schieben das untere Lid hoch, die Lippen werden schmaler und gehen auf
      const u = weich(Math.hypot((ax - F.ex) / 0.022, (p.y - yu + 0.002) / 0.009)); o.y += 0.0032 * u;
      const b = weich(Math.hypot((ax - 0.043) / 0.026, (p.y - F.my - 0.022) / 0.024)); o.y += 0.0035 * b; o.z += 0.0035 * b;
    }
    return o;
  }
  // Gesichtsform auf Haut, Augen und Brauen anwenden; ohne Mimik für das Spiel, mit Mimik für Großaufnahmen
  function gesicht(D, nr, fein) {
    const key = nr + (fein ? 'f' : 's'); if (D.formen[key]) return D.formen[key];
    const S = SHAPES[nr], F = D.kopf.gesicht, z0 = D.kopf.C[2], v = V(), o = V(), out = {};
    for (const n of ['haut', 'augen', 'brauen']) {
      const a = D.netze[n].a.position, f = D.netze[n].a.uv, P = a.array.slice(), M = [new Float32Array(P.length), new Float32Array(P.length)];
      for (let i = 0; i < a.count; i++) {
        if (P[i * 3 + 1] < F.my - 0.12) continue; v.fromArray(P, i * 3); const wimper = n === 'brauen' && f.getX(i) > 0.5, was = wimper ? 'wimper' : n;
        form(v, S, F, z0, was);
        if (was === 'brauen') { const ax = Math.abs(v.x); v.y = F.by + (v.y - F.by) * S.brow + S.tilt * (ax - 0.03) * 0.5; v.z -= 0.0016; }
        v.toArray(P, i * 3); if (fein && n !== 'augen') for (const m of [0, 1]) mimik(v, m, F, z0, was, o).toArray(M[m], i * 3);
      }
      out[n] = { p: new T.BufferAttribute(P, 3), m: fein && n !== 'augen' ? M.map((x) => new T.BufferAttribute(x, 3)) : null };
    }
    return (D.formen[key] = out);
  }
  const EYES = ['#7a4a24', '#4a8cc4', '#5a9a48', '#54301a', '#8496a0', '#9a6a2c'], AUGEN = {};
  function augenTex(farbe) {
    if (AUGEN[farbe]) return AUGEN[farbe];
    const S = 256, c = SUT.cv(S, S), g = c.getContext('2d'), m = S / 2; g.fillStyle = '#e9e3da'; g.fillRect(0, 0, S, S);
    const w = g.createRadialGradient(m, m, 24, m, m, 78); w.addColorStop(0, '#fbfaf6'); w.addColorStop(1, '#d9c9bd'); g.fillStyle = w; g.fillRect(0, 0, S, S);
    g.beginPath(); g.arc(m, m, 30, 0, 7); g.fillStyle = SUT.mix(farbe, '#000000', 0.62); g.fill();
    const l = g.createLinearGradient(0, m - 26, 0, m + 27); l.addColorStop(0, SUT.mix(farbe, '#000000', 0.42)); l.addColorStop(1, SUT.mix(farbe, '#ffffff', 0.3)); g.beginPath(); g.arc(m, m, 27, 0, 7); g.fillStyle = l; g.fill();
    g.strokeStyle = 'rgba(255,255,255,.13)'; g.lineWidth = 1.4; for (let i = 0; i < 26; i++) { const a = (i / 26) * 6.283; g.beginPath(); g.moveTo(m + Math.cos(a) * 13, m + Math.sin(a) * 13); g.lineTo(m + Math.cos(a) * 25, m + Math.sin(a) * 25); g.stroke(); }
    g.beginPath(); g.arc(m, m, 12.5, 0, 7); g.fillStyle = '#0b0705'; g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(m - 8, m - 10, 6, 0, 7); g.fill(); g.globalAlpha = 0.6; g.beginPath(); g.arc(m + 9, m + 11, 3, 0, 7); g.fill();
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.flipY = false; t.anisotropy = 4; return (AUGEN[farbe] = t);
  }
  const augenFarbe = (skin, seed) => EYES[SUT.lum(skin) < 0.42 ? [0, 3, 5][seed % 3] : seed % 6];
  // Farbstreifen: ein Bildpunkt je Farbe
  function streifen(farben) { const d = new Uint8Array(farben.length * 4); farben.forEach((h, i) => { const n = parseInt(col(h).getHexString(), 16); d.set([n >> 16, (n >> 8) & 255, n & 255, 255], i * 4); }); const t = new T.DataTexture(d, farben.length, 1); t.colorSpace = T.SRGBColorSpace; t.needsUpdate = true; return t; }
  const brauenFarbe = (h) => SUT.mix(h, '#1a100b', SUT.lum(h) > 0.6 ? 0.45 : 0.35);
  const hautMat = (skin) => SUT.rim(new T.MeshLambertMaterial({ vertexColors: true, color: skin }), 0.2), augenMat = (skin, seed) => new T.MeshPhongMaterial({ map: augenTex(augenFarbe(skin, seed)), shininess: 80, specular: '#555555' });
  const brauenMat = (h) => new T.MeshLambertMaterial({ map: streifen([brauenFarbe(h), '#1c120d']) });
  const samen = (d) => d.number * 7 + d.name.length;

  // ---------- Kopfform für die Frisuren ----------
  // Alle Frisuren werden in Kopfmaßen gebaut und liegen auf dem ausgemessenen Schädel des gewählten Körpers.
  let ART = 'm';
  function schaedel(d, art = ART) {
    const D = koerper(art), { nu, nv } = D.kopf, l = Math.hypot(d.x, d.y, d.z) || 1, a = ((Math.atan2(d.x, d.z) / (2 * Math.PI) + 1) % 1) * nu, e = (Math.asin(Math.max(-1, Math.min(1, d.y / l))) / Math.PI + 0.5) * nv;
    const i = Math.floor(a), j = Math.min(nv - 1, Math.floor(e)), fa = a - i, fe = e - j, q = (x, y) => D.schaedel[y * nu + (x % nu)];
    return (q(i, j) * (1 - fa) + q(i + 1, j) * fa) * (1 - fe) + (q(i, j + 1) * (1 - fa) + q(i + 1, j + 1) * fa) * fe;
  }
  const headPoint = (d, k = 1) => { const l = d.length() || 1; return V(d.x, d.y, d.z).multiplyScalar(((schaedel(d) * k) / l) * Math.min(1.6, l)); };
  // Fertige Frisur aus dem Paket: von = Körper, zu dem sie gehört, press = wie weit sie absteht (1 = wie gebaut)
  function gebaut(von, c, d, h, press = 1, behalten, min = 0.004) {
    const H = koerper(von).haar, n = H.p.length / 3, P = new Float32Array(n * 3), C = new Float32Array(n * 3), a = col(d), b = col(c), e = col(h), v = V(), f = new T.Color();
    for (let i = 0; i < n; i++) {
      v.fromArray(H.p, i * 3); const r = v.length(), ab = r - schaedel(v, von), p = typeof press === 'function' ? press(v, ab) : press; v.multiplyScalar(Math.max(schaedel(v) + min, schaedel(v) + ab * p) / r).toArray(P, i * 3);
      const s = H.s[i] / 255; f.copy(a).lerp(b, 0.45 + 0.55 * Math.min(1, s * 2)).lerp(e, 0.12 + Math.max(0, s - 0.5) * 0.5); f.toArray(C, i * 3);
    }
    const I = []; for (let i = 0; i < H.I.length; i += 3) { const t = [H.I[i], H.I[i + 1], H.I[i + 2]]; if (!behalten || t.every((k) => behalten(v.fromArray(H.p, k * 3)))) I.push(...t); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('normal', new T.BufferAttribute(H.q.slice(), 3)); g.setAttribute('color', new T.BufferAttribute(C, 3)); g.setIndex(I);
    // Strähnen laufen vom Wirbel nach außen, Dreiecke an der Naht hinten nachrücken
    const q = part(g, null), G = q.g.attributes.position, U = new Float32Array(G.count * 2); for (let i = 0; i < G.count; i += 3) { let u0; for (let k = 0; k < 3; k++) { let u = Math.atan2(G.getX(i + k), G.getZ(i + k) + 0.03) / 6.2832; if (k && u - u0 > 0.5) u -= 1; else if (k && u - u0 < -0.5) u += 1; else if (!k) u0 = u; U[(i + k) * 2] = u * 4; U[(i + k) * 2 + 1] = uvV(0.5 - G.getY(i + k)); } } q.g.setAttribute('uv', new T.BufferAttribute(U, 2)); q.haar = true; return q;
  }

  // ---------- Haare ----------
  // Das Bild liefert feine Strähnen, der untere Streifen bleibt weiß für Schmuck und andere glatte Teile
  const HAARBILD = (() => {
    const c = SUT.cv(256, 128), g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, 256, 128); g.fillStyle = '#dcdcdc'; g.fillRect(0, 0, 256, 92);
    let z = 7; const r = () => (z = (z * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 420; i++) { const x = r() * 256, w = 0.6 + r() * 2.4, l = r(); g.fillStyle = l > 0.5 ? `rgba(255,255,255,${0.1 + r() * 0.35})` : `rgba(70,62,58,${0.05 + r() * 0.22})`; const y = r() * 30 - 15; g.fillRect(x, y, w, 92 - Math.max(0, y)); if (x + w > 256) g.fillRect(x - 256, y, w, 92 - Math.max(0, y)); }
    const t = new T.CanvasTexture(c); t.wrapS = T.RepeatWrapping; t.anisotropy = 8; t.colorSpace = T.SRGBColorSpace; return t;
  })();
  const GLATT = 0.06, uvV = (s) => 0.34 + 0.6 * s;
  function haarNetz(parts) {
    const g = merge(parts.map((p) => ({ ...p, g: p.g.clone() }))), U = new Float32Array(g.attributes.position.count * 2); let o = 0;
    for (const p of parts) { const u = p.g.attributes.uv, n = p.g.attributes.position.count; for (let i = 0; i < n; i++) { U[(o + i) * 2] = p.haar ? u.getX(i) : 0.5; U[(o + i) * 2 + 1] = p.haar ? u.getY(i) : GLATT; } o += n; p.n = n; p.g.dispose(); }
    g.setAttribute('uv', new T.BufferAttribute(U, 2));
    if (parts.some((p) => p.al)) {
      const c = g.attributes.color, C = new Float32Array(c.count * 4); let i = 0; for (const p of parts) for (let e = i + p.n; i < e; i++) C.set([c.getX(i), c.getY(i), c.getZ(i), p.al || 50], i * 4);
      g.setAttribute('color', new T.BufferAttribute(C, 4)); g.kraus = true;
    }
    return g;
  }
  // Krause: viele kleine Bögen. Die Deckkraft ist die Höhe der Locke, so bleiben außen nur die Spitzen stehen
  const krausMat = (() => {
    const S = 256, c = SUT.cv(S, S), g = c.getContext('2d'); let z = 11; const r = () => (z = (z * 16807) % 2147483647) / 2147483647;
    g.fillStyle = 'rgb(20,0,0)'; g.fillRect(0, 0, S, S); g.lineCap = 'round';
    for (let i = 0; i < 2600; i++) { const t = i / 2600, x = r() * S, y = r() * S, q = 2.5 + r() * 5, a = r() * 6.3, b = a + 1.6 + r() * 2.8, l = Math.round(30 + 225 * t * (0.55 + 0.45 * r())); g.strokeStyle = `rgb(${l},0,0)`; g.lineWidth = 1.1 + r() * 1.1; for (const ox of [-S, 0, S]) for (const oy of [-S, 0, S]) if (x + ox > -9 && x + ox < S + 9 && y + oy > -9 && y + oy < S + 9) { g.beginPath(); g.arc(x + ox, y + oy, q, a, b); g.stroke(); } }
    const p = g.getImageData(0, 0, S, S).data, D = new Uint8Array(S * S * 4); for (let i = 0; i < S * S; i++) { const l = p[i * 4], w = 70 + l * 0.72; D.set([w, w, w, l], i * 4); }
    const t = new T.DataTexture(D, S, S); t.wrapS = t.wrapT = T.RepeatWrapping; t.colorSpace = T.SRGBColorSpace; t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true;
    return SUT.rim(new T.MeshLambertMaterial({ vertexColors: true, map: t, alphaTest: 0.5, side: T.DoubleSide }), 0.05);
  })();
  const strich = (g) => { const p = part(g, null); p.haar = true; return p; };
  const gold = 2.39996, jit = (i, a) => (((i * 7919) % 101) / 101 - 0.5) * a, viel = (n) => (SUT.detail === 1 ? n : Math.round(n * 0.4));
  function scalp(n, keep) {
    const out = [];
    for (let i = 0; i < n; i++) { const y = 1 - (2 * (i + 0.5)) / n, r = Math.sqrt(1 - y * y), a = i * gold, v = V(Math.cos(a) * r, y, Math.sin(a) * r); if (keep(v)) out.push(v); }
    return out;
  }
  // Haaransatz: Höhe rund um den Kopf, von der Stirn (0 Grad) über Schläfe, Kotelette und Ohr bis zum Nacken (180 Grad)
  const kurve = (l) => (v) => { const w = (Math.atan2(Math.abs(v.x), v.z) * 180) / Math.PI; let i = 1; while (i < l.length - 1 && l[i][0] < w) i++; const [a, b] = l[i - 1], [c, d] = l[i], t = stufe((w - a) / (c - a)); return b + (d - b) * t; };
  const ANSATZ = kurve([[0, 0.6], [26, 0.6], [46, 0.52], [60, 0.3], [70, 0.02], [84, 0.02], [94, 0.27], [114, 0.25], [128, -0.1], [146, -0.44], [180, -0.5]]);
  const hairline = (v) => v.y > ANSATZ(v) + 0.03;
  // Haarkappe: Das Haar läuft vom Wirbel (pol) bis zum Ansatz. dick = Abstand vom Kopf, breit = Zahl der Strähnen
  function kappe(pol, c, d, h, o = {}) {
    const P = pol.clone().normalize(), e1 = V(1, 0, 0).addScaledVector(P, -P.x).normalize(), e2 = P.clone().cross(e1), na = Q(o.na || 120, 40), ns = Q(o.ns || 24, 10), ansatz = o.ansatz || ANSATZ, N = o.breit || 22, rille = o.rille ?? 0.4, dreh = o.dreh || 0;
    const dir = (a, s) => P.clone().multiplyScalar(Math.cos(s)).addScaledVector(e1, Math.cos(a) * Math.sin(s)).addScaledVector(e2, Math.sin(a) * Math.sin(s));
    let ende = []; for (let i = 0; i < na; i++) { let s = 0.06; while (s < 3) { const v = dir((i / na) * 6.2832, s + 0.02); if (v.y < ansatz(v)) break; s += 0.02; } ende.push(s); }
    for (let k = 0; k < (o.glatt ?? 2); k++) ende = ende.map((s, i) => (ende[(i + na - 1) % na] + 2 * s + ende[(i + 1) % na]) / 4);
    const p = [], C = [], U = [], I = [], A = col(d), B = col(c), E = col(h), f = new T.Color();
    for (let j = 0; j <= ns; j++) for (let i = 0; i <= na; i++) {
      const k = i % na, t = j / ns, s = Math.max(0.002, ende[k] * t), a = (i / na) * 6.2832, v = dir(a, s), w = a * N * 0.5 + dreh * s * N * 0.5 + 0.9 * Math.sin(s * 2.1 + Math.sin(a * 3) * 2), tal = 1 - Math.abs(Math.sin(w)), id = Math.floor(w / Math.PI), ton = jit(Math.abs(id) * 3 + 5, 1);
      const rand = o.rand ? 1 : Math.min(1, (1 - t) / 0.16) ** 0.6, D = (typeof o.dick === 'function' ? o.dick(v, t, a) : o.dick || 0.02) * (1 - rille * tal * tal * Math.min(1, s * 1.6) + ton * 0.16), r = schaedel(v) + 0.006 + D * rand;
      p.push(v.x * r, v.y * r, v.z * r); U.push((a * (o.uv || 3)) / 6.2832 + (dreh * s * (o.uv || 3)) / 6.2832, uvV(t));
      const glanz = Math.exp(-(((t - (o.glanz ?? 0.42)) / 0.17) ** 2)); f.copy(A).lerp(B, Math.min(1, Math.max(0.1, 0.35 + 0.65 * (1 - tal) + ton * 0.25))).lerp(E, glanz * 0.5 * (1 - tal)); if (t > 0.9) f.lerp(A, (t - 0.9) * 5); if (o.ton) o.ton(f, v, t); C.push(f.r, f.g, f.b);
      if (j < ns && i < na) { const q = j * (na + 1) + i; I.push(q, q + na + 1, q + 1, q + 1, q + na + 1, q + na + 2); }
    }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('color', new T.Float32BufferAttribute(C, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals();
    const n = g.attributes.normal; for (let j = 0; j <= ns; j++) { const x = j * (na + 1), y = x + na, q = V(n.getX(x) + n.getX(y), n.getY(x) + n.getY(y), n.getZ(x) + n.getZ(y)).normalize(); n.setXYZ(x, q.x, q.y, q.z); n.setXYZ(y, q.x, q.y, q.z); } for (let i = 0; i <= na; i++) n.setXYZ(i, P.x, P.y, P.z);
    return strich(g);
  }
  // Strähne entlang einer Bahn: in der Mitte breit, an der Spitze dünn, zur Spitze heller
  function strand(path, out, w, th, c0, c1, tip = 0.05, n = 5, voll = 0) {
    const fein = SUT.detail === 1, m = w < 0.003 ? 3 : fein ? 7 : 4, P = [], C = [], U = [], I = [], a = col(c0), b = col(c1), u0 = (w * 977) % 1; n = fein ? n + 2 : n;
    for (let i = 0; i <= n; i++) {
      const s = i / n, p = path(s), q = path(Math.min(1, s + 0.02)), o = path(Math.max(0, s - 0.02)), t = q.clone().sub(o).normalize(), up = out(s, p).clone(); up.addScaledVector(t, -up.dot(t)).normalize();
      const side = t.clone().cross(up), k = typeof voll === 'function' ? voll(s) : voll ? (s > 0.94 ? tip : 1) : s < 0.4 ? 0.62 + 0.38 * Math.sin((s / 0.4) * 1.57) : Math.max(tip, Math.cos(((s - 0.4) / 0.6) * 1.57) ** 0.72), cc = a.clone().lerp(b, s);
      for (let j = 0; j <= m; j++) { const e = (j / m) * Math.PI * 2, x = Math.cos(e) * w * k, y = Math.sin(e) * w * th * k; P.push(p.x + side.x * x + up.x * y, p.y + side.y * x + up.y * y, p.z + side.z * x + up.z * y); const d = 0.84 + 0.16 * Math.sin(e); C.push(cc.r * d, cc.g * d, cc.b * d); U.push(u0 + (Math.cos(e) * w) / 0.36, uvV(s)); }
      if (i < n) for (let j = 0; j < m; j++) { const u = i * (m + 1) + j, v = u + 1; I.push(u, v, v + m + 1, u, v + m + 1, u + m + 1); }
    }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('color', new T.Float32BufferAttribute(C, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals();
    return strich(g);
  }
  // Strähne, die der Kopfform folgt. to = Punkt, zu dem hin gekämmt wird, hoch(s) = Abstand vom Kopf
  function lock(p, to, len, w, c0, c1, o = {}) {
    const t = to.clone().sub(p); t.addScaledVector(p, -t.dot(p)); if (t.lengthSq() < 1e-6) t.set(0, 0, 1); t.normalize();
    const at = (s) => p.clone().multiplyScalar(Math.cos((s * len) / R)).addScaledVector(t, Math.sin((s * len) / R)), hoch = o.hoch || ((s) => 0.012 + 0.03 * Math.sin(s * 2.6));
    return strand((s) => { const v = at(s); return headPoint(v, 1).addScaledVector(v, hoch(s)).addScaledVector(t, (o.vor || 0) * s * s); }, (s) => at(s), w, o.th || 0.4, c0, c1, 0.04, o.n || 5, o.voll);
  }
  // Geflochtener Zopf: drei Strähnen, die sich abwechseln
  function flecht(path, out, r, c, d, h, zahl, n = 20) { return [0, 1, 2].map((k) => strand((s) => { const p = path(s), q = path(Math.min(1, s + 0.02)).sub(path(Math.max(0, s - 0.02))).normalize(), u = out(s, p).clone().addScaledVector(q, -out(s, p).dot(q)).normalize(), e = q.clone().cross(u), w = s * zahl * 6.2832 + (k * 6.2832) / 3, z = Math.min(1, (1 - s) * 8); return p.addScaledVector(e, Math.sin(w) * r * 0.72 * z).addScaledVector(u, Math.sin(w * 2) * r * 0.34 * z); }, out, r * 0.66, 0.85, [c, d, h][k], [h, c, c][k], 0.3, SUT.detail === 1 ? n : Math.ceil(n * 0.5), 1)); }
  const OBEN = V(0.06, 0.84, -0.54).normalize();
  // Langes Haar: folgt erst dem Kopf ab Höhe e0 und fällt dann frei. a = Richtung um den Kopf (0 = Gesicht), k = Abstand, l = Länge
  function fallend(a, e0, k, l, welle) {
    const x = Math.sin(a), z = Math.cos(a), b = headPoint(V(x, 0.1, z), k), e1 = Math.asin(0.1);
    return (s) => {
      if (s < 0.4) { const q = s / 0.4, e = e0 + (e1 - e0) * q; return headPoint(V(x * Math.cos(e), Math.sin(e), z * Math.cos(e)), 1.01 + (k - 1.01) * Math.sin(q * 1.57)); }
      const q = (s - 0.4) / 0.6, [w, t] = welle(q); return V(b.x * (1 + w) + z * t, b.y - l * q, b.z * (1 + w) - x * t);
    };
  }
  const seiten = (o, u) => (v, t) => { const q = stufe((v.y - 0.42) / 0.4); return u + (o - u) * q; };
  // Kurzer Schnitt: Seiten anliegend, oben große geschwungene Strähnen in Lagen, vorn zur Tolle hochgekämmt
  const schopf = (c, d, h, o = {}) => {
    const out = [], fein = SUT.detail === 1, tolle = o.tolle ?? 1, lagen = o.lagen || [[-0.62, 7, 0.17, 0.046], [-0.3, 8, 0.18, 0.046], [0.02, 8, 0.175, 0.044], [0.32, 7, 0.15, 0.042], [0.55, 6, 0.115, 0.038]];
    lagen.forEach(([z, n, l, w], r) => { n = fein ? n : n - 2; for (let i = 0; i < n; i++) {
      const f = n > 1 ? i / (n - 1) - 0.5 : 0, x = f * 1.22 * Math.sqrt(1 - z * z * 0.55) - 0.05, v = V(x, Math.sqrt(Math.max(0.1, 1 - x * x - z * z)), z).normalize(), k = r * 9 + i, vorn = r / (lagen.length - 1), hoch = (0.022 + 0.05 * vorn * tolle) * (1 - Math.abs(f) * 0.7);
      out.push(lock(v, V(v.x + 0.75 + jit(k, 0.35), 0.5, 1.15 - vorn * 0.35), l * (1 + jit(k + 4, 0.25)) * (f > 0.3 ? 0.72 : 1), w * (fein ? 1 : 1.25) * (1 + jit(k + 2, 0.25)), k % 3 ? c : d, k % 2 ? h : c, { hoch: (s) => 0.008 + 0.03 * Math.sin(Math.min(1, s * 1.5) * 1.57) + hoch * s * s * 1.1 - 0.02 * s * s * s, th: 0.5, n: 7 }));
    } });
    return out;
  };
  // Lose Strähnen, die vorn aus einer strengen Frisur fallen
  const lose = (c, h, l = 0.2) => [[-0.62, 1], [-0.52, 0.72], [0.66, 0.85]].map(([x, k], i) => { const sd = Math.sign(x), b = headPoint(V(x, 0.72, 0.62).normalize(), 1.03); return strand((s) => V(b.x + sd * (0.022 * Math.sin(s * 2.2) + 0.02 * s), b.y + 0.02 * Math.sin(s * 3) - l * k * s * (0.55 + 0.45 * s), b.z + 0.022 * Math.sin(s * 2.6) - 0.045 * s), () => V(sd, 0, 0.6), 0.0135 - i * 0.002, 0.6, c, h, 0.05, 8); });
  const HAIR = {
    glatze: () => [],
    kurz: (c, d, h) => [kappe(OBEN, c, d, h, { dick: seiten(0.03, 0.011), dreh: 0.5, breit: 34, rille: 0.35 }), ...schopf(c, d, h)],
    scheitel: (c, d, h) => [kappe(OBEN, c, d, h, { dick: seiten(0.012, 0.01), breit: 30 }), gebaut('m', c, d, h)],
    igel: (c, d, h) => [kappe(OBEN, c, d, h, { dick: seiten(0.022, 0.01), breit: 30 }), ...scalp(viel(230), (v) => v.y > ANSATZ(v) + 0.06 && v.y > 0.4).map((v, i) => { const q = stufe((v.y - 0.4) / 0.35), o = V(v.x * 0.75, v.y + 0.5, v.z * 0.7 + 0.12).normalize(), b = headPoint(v, 0.99), l = 0.055 + 0.1 * q + jit(i, 0.035); return strand((s) => b.clone().addScaledVector(o, l * s).addScaledVector(V(0, 1 - q, 0.4), 0.03 * s * s), () => V(v.x, 0.05, v.z + 0.01), 0.013 + 0.014 * q + jit(i + 4, 0.006), 0.8, d, i % 3 ? h : c, 0.03, 4); })],
    locken: (c, d, h) => [kappe(V(0, 1, -0.2), d, d, c, { dick: 0.04, breit: 26 }), ...scalp(SUT.detail === 1 ? 300 : 130, (v) => v.y > ANSATZ(v) + 0.02).map((v, i) => {
      // Korkenzieher aus flachen Strähnen: an der Wurzel eng, zur Spitze weiter, jede fällt etwas anders
      const e = V(0, 1, 0).cross(v).normalize(), f = V(v.x * 0.5 + jit(i + 9, 0.5), -0.75 + v.y * 0.35, v.z * 0.5 + (v.z > 0.4 && v.y > 0.5 ? 0.5 : 0)).normalize(), g = f.clone().cross(v).normalize(), n2 = g.clone().cross(f), w = headPoint(v, 1.03 + (i % 3) * 0.05), a0 = i * 2.3, run = 1.5 + (i % 3) * 0.3, r = 0.022 + jit(i, 0.01), l = 0.085 + jit(i + 7, 0.045), dreh = i % 2 ? 1 : -1;
      const ax = (s) => w.clone().addScaledVector(v, 0.045 * Math.sin(Math.min(1, s * 1.3) * 1.9)).addScaledVector(f, l * s * (0.35 + 0.65 * s)).addScaledVector(e, jit(i + 2, 0.03) * s);
      return strand((s) => { const a = a0 + dreh * s * run * 6.2832, q = r * (0.45 + 0.75 * Math.sin(Math.min(1, s * 1.4) * 1.9)); return ax(s).addScaledVector(g, Math.cos(a) * q).addScaledVector(n2, Math.sin(a) * q); }, (s, p) => p.clone().sub(ax(s)), SUT.detail === 1 ? 0.0135 : 0.02, 0.42, [c, d, c][i % 3], i % 2 ? h : c, 0.06, SUT.detail === 1 ? 13 : 8, (s) => Math.min(1, 0.5 + s * 2) * (s > 0.7 ? Math.max(0.1, Math.cos(((s - 0.7) / 0.3) * 1.5)) : 1));
    })],
    topf: (c, d, h) => [kappe(V(0, 1, -0.16), c, d, h, { ansatz: kurve([[0, 0.36], [38, 0.35], [66, 0.08], [100, -0.08], [140, -0.28], [180, -0.32]]), dick: (v, t) => 0.018 + 0.03 * stufe(t * 1.3), breit: 36, rille: 0.3, rand: 1, glanz: 0.5 }), ...Array.from({ length: viel(190) }, (_, i, n = viel(190)) => { const k = i % 3, a = ((i + jit(i + 1, 0.9)) / n) * 6.2832, v = V(Math.sin(a) * (0.72 - k * 0.1), 0.68 + k * 0.1, Math.cos(a) * (0.72 - k * 0.1) - 0.05).normalize(), e = kurve([[0, 0.28], [38, 0.27], [66, 0], [100, -0.16], [140, -0.36], [180, -0.4]])(v) + jit(i + 5, 0.055) + k * 0.035; return lock(v, V(v.x * 2 + jit(i + 3, 0.5), -3, v.z * 2), (Math.asin(v.y) - Math.asin(e)) * R, 0.019 + jit(i + 2, 0.01), i % 4 ? c : d, i % 3 ? c : h, { hoch: (s) => 0.03 + k * 0.005 + (0.026 - k * 0.002) * Math.sin(s * 2.1), th: 0.45, n: 6, voll: (s) => (s < 0.3 ? 0.5 + s * 1.67 : s > 0.8 ? 1 - ((s - 0.8) / 0.2) ** 2 * 0.72 : 1) }); })],
    zopf: (c, d, h) => {
      const tie = V(0, 0.5, -0.86).normalize(), base = headPoint(tie, 1.16), out = [kappe(tie, c, d, h, { dick: 0.017, breit: 44, rille: 0.45, glanz: 0.5, ns: 46 }), ...lose(c, h)];
      const bahn = (s) => V(0, base.y + 0.06 * Math.sin(Math.min(1, s * 1.9) * 2.5) - 0.42 * s * s, base.z - 0.02 - 0.15 * Math.sin(s * 2.1) - 0.05 * s * s * s);
      out.push(strand(bahn, () => V(0, 0.3, -1), 0.08, 0.9, d, c, 0.05, 12));
      for (let i = 0; i < viel(16); i++) { const a = (i / viel(16)) * 6.2832, l = 1 + jit(i, 0.16); out.push(strand((s) => { const q = bahn(s * l), r = 0.03 + 0.046 * Math.sin(Math.min(1, s * 1.25) * 2.7); return q.add(V(Math.cos(a) * r + Math.sin(s * 5 + i) * 0.005, Math.sin(a) * r * 0.5, Math.sin(a) * r * 0.9)); }, () => V(Math.cos(a), Math.sin(a) * 0.5, Math.sin(a) - 0.01), 0.03, 0.55, i % 3 ? c : d, h, 0.04, 10)); }
      out.push(part(tor(0.036, 0.015, 9, 20), '#d81e2c', { p: [base.x, base.y + 0.004, base.z - 0.005], r: [-0.55, 0, 0] })); return out;
    },
    rows: (c, d, h) => {
      const out = [kappe(V(0, 1, -0.1), SUT.mix(d, '#000000', 0.2), SUT.mix(d, '#000000', 0.45), d, { dick: 0.005, breit: 20, rille: 0.2 })];
      for (let i = -4; i <= 4; i++) { const x = i * 0.215, q = Math.sqrt(1 - x * x * 0.9), a0 = Math.asin(Math.min(0.95, 0.62 + Math.abs(i) * 0.012)), ende = 3.62 - Math.abs(i) * 0.14, P = (s) => { const a = a0 + (ende - a0) * s, k = Math.sin(a) < 0 ? 1 + Math.sin(a) * 0.35 : 1; return V(x * k, Math.sin(a) * q, Math.cos(a) * q); }; out.push(...flecht((s) => headPoint(P(s), 1.07), (s) => P(s), 0.0235, c, d, h, 8, 44));
        const b = headPoint(P(1), 1.07), l = 0.13 - Math.abs(i) * 0.008; out.push(...flecht((s) => V(b.x, b.y - l * s, b.z - 0.02 * Math.sin(s * 2)), () => V(0, 0, -1), 0.019, c, d, h, 2.5, 12), part(tor(0.014, 0.0065, 6, 12), '#ffc91f', { p: [b.x, b.y - l * 0.88, b.z - 0.02], r: [1.57, 0, 0] })); }
      return out;
    },
    dutt: (c, d, h) => {
      const top = V(0, 0.9, -0.42).normalize(), o = headPoint(top, 1.27), out = [kappe(top, c, d, h, { dick: 0.016, breit: 44, rille: 0.45, glanz: 0.55, ns: 46 }), part(sph(0.07, 18, 14), d, { p: [o.x, o.y, o.z] }), ...lose(c, h, 0.17)];
      const e1 = V(1, 0, 0), e2 = top.clone().cross(e1); for (let i = 0; i < viel(18); i++) { const a0 = (i / viel(18)) * 6.2832, r = 0.079 + jit(i, 0.008); out.push(strand((s) => { const e = -0.9 + s * 2.35, a = a0 + s * 2.2; return o.clone().addScaledVector(e1, Math.cos(a) * Math.cos(e) * r).addScaledVector(e2, Math.sin(a) * Math.cos(e) * r).addScaledVector(top, Math.sin(e) * r * 0.9); }, (s, p) => p.clone().sub(o), 0.022, 0.5, i % 3 ? c : d, i % 2 ? h : c, 0.15, 9)); }
      const b = headPoint(top, 1.07); out.push(part(tor(0.05, 0.012, 8, 22).applyQuaternion(new T.Quaternion().setFromUnitVectors(V(0, 0, 1), top)), '#15181b', { p: [b.x, b.y, b.z] })); return out;
    },
    maehne: (c, d, h) => [kappe(V(0.02, 1, 0.1), c, d, h, { dick: 0.012, breit: 30 }), gebaut('w', c, d, h, 1, (v) => v.z > -0.02 || v.y > 0.12), ...Array.from({ length: viel(84) }, (_, i) => {
      // Drei Lagen in weichen Wellen: unten lang, darüber kürzer
      const k = i % 3, f = (Math.floor(i / 3) + 0.5 + k / 3) / (viel(84) / 3), a = Math.PI * (0.42 + f * 1.16) + jit(i, 0.08), l = ([0.4, 0.32, 0.24][k] + jit(i * 3, 0.06)) * (1 - 0.3 * stufe((Math.abs(f - 0.5) - 0.2) / 0.25)), ph = Math.sin(f * 9) * 0.9 + jit(i + 1, 0.8);
      return strand(fallend(a, 1.3, 1.15 + k * 0.035 + jit(i + 3, 0.03), l, (q) => [0.13 * Math.sin(q * 2.6) + 0.075 * Math.sin(q * 8 + ph) * (0.25 + 0.75 * q), 0.03 * Math.sin(q * 7 + ph) * (0.3 + 0.7 * q)]), () => V(Math.sin(a), 0.15, Math.cos(a)), 0.034 + jit(i + 2, 0.014), 0.5, [d, c, c][k], i % 4 ? h : c, 0.04, 15);
    })],
    dreads: (c, d, h) => {
      const out = [kappe(V(0, 1, -0.1), d, d, c, { dick: 0.014, breit: 24 })];
      scalp(SUT.detail === 1 ? 170 : 120, (v) => v.y > ANSATZ(v) + 0.05 && v.y > -0.1).forEach((v, i) => {
        const sd = v.x < 0 ? -1 : 1, vorn = v.z > 0 && v.y > 0.45, b = headPoint(v, 1.01), o = vorn ? V(v.x + sd * 0.8, 0, -0.25).normalize() : V(v.x, 0, v.z - 0.3).normalize(), l = 0.19 + jit(i, 0.13) + v.y * 0.12, weit = vorn ? 0.235 - Math.abs(b.x) * 0.9 : 0.03 + Math.max(0, v.y) * 0.15;
        const P = (s) => V(b.x + o.x * weit * Math.sin(s * 1.57) + Math.sin(s * 6 + i) * 0.005, b.y + 0.06 * Math.sin(s * 2.5) * Math.max(0.1, v.y) - l * s * s * (0.6 + 0.4 * s) - 0.05 * s, b.z + o.z * weit * Math.sin(s * 1.57));
out.push(strand(P, () => o, 0.0172 + jit(i + 3, 0.006), 1, i % 3 ? c : d, i % 2 ? h : c, 0.3, 13, (s) => (1 + 0.1 * Math.sin(s * 34 + i) + 0.06 * Math.sin(s * 19 + i * 2)) * (s > 0.86 ? Math.max(0.12, Math.sqrt(1 - ((s - 0.86) / 0.14) ** 2)) : 1)));
        if (i % 11 === 0) { const q = P(0.84); out.push(part(new T.CylinderGeometry(0.0255, 0.0255, 0.026, 10), '#ffc91f', { p: [q.x, q.y, q.z] })); }
      });
      return out;
    },
    afro: (c, d, h) => {
      // Runde Kugel aus feiner Krause: innen dicht, darüber Schalen, die nach außen immer lichter werden
      const S = koerper(ART).kopf.S, m = (S[0] + S[1] + S[2]) / 3, k = R * 1.52, u = V(), N = V(), out = [], A = col(SUT.mix(d, '#000000', 0.3)), B = col(c), E = col(h), f = new T.Color(), fein = SUT.detail === 1;
      const rund = (v, r) => V((v.x * r * m) / S[0], ((0.125 + v.y * r * (v.y < -0.1 ? 0.8 : 1)) * m) / S[1], ((-0.028 + v.z * r * (v.z > 0 ? 0.94 : 1)) * m) / S[2]);
      // Gesicht frei lassen: Dort rollt die Kugel in die Stirn und an den Schläfen vorbei
      const frei = (q) => { u.copy(q).normalize(); return stufe((u.z - 0.12) / 0.3) * stufe((ANSATZ(u) - 0.06 - u.y) / 0.15); };
      const schalen = fein ? [[0, 50], [0.02, 1.9], [0.04, 1.35], [0.06, 1.05], [0.08, 0.86], [0.1, 0.74], [0.12, 0.66]] : [[0, 50], [0.035, 1.5], [0.075, 0.95], [0.11, 0.72]];
      for (const [dr, al] of schalen) {
        const g = new T.SphereGeometry(1, Q(56), Q(38)).toNonIndexed(), p = g.attributes.position, n = g.attributes.normal, U = g.attributes.uv, C = [], t = dr / 0.12;
        for (let i = 0; i < p.count; i += 3) {
          const w = [0, 1, 2].map((a) => V(p.getX(i + a), p.getY(i + a), p.getZ(i + a))), x = w.reduce((a, q) => a + q.x, 0), y = w.reduce((a, q) => a + q.y, 0), z = w.reduce((a, q) => a + q.z, 0), ax = Math.abs(x) > Math.abs(y) ? (Math.abs(x) > Math.abs(z) ? 0 : 2) : Math.abs(y) > Math.abs(z) ? 1 : 2;
          w.forEach((v, a) => {
            const beule = 1 + 0.018 * Math.sin(v.x * 9 + 1) * Math.sin(v.y * 8) * Math.sin(v.z * 9 + 2), q = rund(v, k * beule * (1 + dr)), o = frei(q); q.lerp(headPoint(u.clone(), 0.9 - 0.65 * stufe((0.1 - u.y) / 0.4)), o);
            p.setXYZ(i + a, q.x, q.y, q.z); N.copy(v).lerp(V(0, 0.2, 1), o * 0.4).normalize(); n.setXYZ(i + a, N.x, N.y, N.z);
            U.setXY(i + a, (ax === 0 ? v.z : v.x) * 1.7 + 0.13 * dr * 40, (ax === 1 ? v.z : v.y) * 1.7); const schatten = 1 - 0.42 * stufe((0.05 - v.y) / 0.9) - 0.35 * Math.min(1, o * 1.6);
            f.copy(A).lerp(B, 0.35 + 0.65 * t).lerp(E, 0.3 * t * t).multiplyScalar(schatten); C.push(f.r, f.g, f.b);
          });
        }
        g.setAttribute('color', new T.Float32BufferAttribute(C, 3)); const q = strich(g); q.al = al; out.push(q);
      }
      // Einzelne Kringel stehen am Rand ab
      if (fein) scalp(620, (v) => frei(rund(v, k)) < 0.05).forEach((v, i) => {
        const w = V(v.x + jit(i * 5 + 1, 0.16), v.y + jit(i * 11 + 4, 0.16), v.z + jit(i * 17 + 9, 0.16)).normalize(), q = rund(w, k * (1.075 + jit(i, 0.09))), e = V(jit(i + 2, 2), 1, jit(i + 8, 2)).cross(w).normalize(), z = w.clone().cross(e), a0 = i * 1.9, r = 0.0058 + jit(i + 3, 0.004);
        const g = strand((s) => { const a = a0 + s * 5.2; return q.clone().addScaledVector(w, 0.014 * s + Math.sin(a) * r).addScaledVector(e, Math.cos(a) * r).addScaledVector(z, 0.008 * s); }, () => z, 0.0013, 1, c, h, 0.4, 8, 1); g.al = 50; out.push(g);
      });
      return out;
    },
    vokuhila: (c, d, h) => {
      const out = [kappe(OBEN, c, d, h, { dick: seiten(0.032, 0.013), dreh: 0.4, breit: 32 }), ...schopf(c, d, h, { tolle: 1.25 })];
      for (let i = 0; i < viel(66); i++) { const k = i % 3, f = (i + 0.5) / viel(66) - 0.5, a = Math.PI + f * 2.35, l = 0.37 - Math.abs(f) * 0.16 - k * 0.07 + jit(i * 3, 0.06), ph = Math.sin(f * 11) + jit(i, 0.8); out.push(strand(fallend(a, 1.15 + jit(i + 5, 0.3), 1.05 + k * 0.03, l, (q) => [-0.3 * Math.sin(Math.min(1, q * 1.5) * 1.9) + 0.3 * q * q + 0.03 * Math.sin(q * 8 + ph), 0.014 * Math.sin(q * 6 + ph)]), () => V(Math.sin(a), 0.1, Math.cos(a)), 0.026 + jit(i + 2, 0.01), 0.5, k ? c : d, i % 3 ? h : c, 0.04, 12)); }
      return out;
    },
    iro: (c, d, h) => [kappe(V(0, 1, 0), SUT.mix(d, '#000000', 0.12), SUT.mix(d, '#000000', 0.25), d, { dick: 0.005, breit: 30, rille: 0.15 }), ...mohawk(() => [d, c, h], 0.2)],
    regenbogen: () => [kappe(V(0, 1, 0), '#2f2536', '#241b2a', '#4a3a55', { dick: 0.005, breit: 30, rille: 0.15 }), ...mohawk((f) => [[0.85, 0.42], [0.95, 0.5], [1, 0.64]].map(([s, l]) => '#' + new T.Color().setHSL(f * 0.84, s, l).getHexString()), 0.27)],
    flammen: () => [kappe(OBEN, '#d8260c', '#a8120a', '#ff7a12', { dick: 0.03, breit: 30 }), ...scalp(viel(190), (v) => v.y > ANSATZ(v) + 0.06).map((v, i) => { const l = 0.12 + Math.max(0, v.y) * 0.17 + jit(i, 0.08), b = headPoint(v, 0.99), w = jit(i, 2); return strand((s) => V(b.x + v.x * 0.08 * Math.sin(s * 2.3) + Math.sin(s * 4.5 + w) * 0.016 * s, b.y + l * s * (0.5 + 0.5 * s) + 0.03 * s, b.z + v.z * 0.08 * Math.sin(s * 2.3) - 0.05 * s * s), () => V(v.x, 0.1, v.z), 0.034, 0.7, i % 2 ? '#d3140f' : '#f04a08', i % 3 ? '#ffd21f' : '#ff8a10', 0.03, 6); })],
    ente: () => {
      // Kurzes Haar mit Schaumkrone, obendrauf sitzt eine Badeente
      const y = '#ffd21f', o = [0, 0.3, -0.04], out = [...HAIR.kurz('#6a4526', '#4a2e18', '#8a6038')];
      scalp(60, (v) => v.y > 0.72).forEach((v, i) => { const b = headPoint(v, 1.16); out.push(part(sph(0.034 + (i % 3) * 0.011, 9, 7), i % 4 ? '#ffffff' : '#dff2fb', { p: [b.x, b.y, b.z] })); });
      out.push(part(sph(0.105, 20, 14), y, { p: o, s: [0.92, 0.72, 1.2] }), part(new T.ConeGeometry(0.05, 0.1, 12), y, { p: [0, o[1] + 0.05, o[2] - 0.135], r: [-0.9, 0, 0] }), part(sph(0.07, 18, 14), y, { p: [0, o[1] + 0.118, o[2] + 0.07] }), part(sph(0.034, 12, 8), '#ff7a1a', { p: [0, o[1] + 0.106, o[2] + 0.142], s: [1.15, 0.45, 1] }));
      for (const s of [-1, 1]) out.push(part(sph(0.013, 8, 6), '#15181b', { p: [s * 0.034, o[1] + 0.143, o[2] + 0.125] }), part(sph(0.055, 12, 8), '#f4b90c', { p: [s * 0.088, o[1] + 0.012, o[2] - 0.02], s: [0.35, 0.65, 1.15] }));
      return out;
    },
    krone: () => {
      const g = '#ffc21a', c = '#f0bf3a', d = '#b97c0a', h = '#ffe48a', out = [kappe(OBEN, c, d, h, { dick: seiten(0.03, 0.011), dreh: 0.5, breit: 34, rille: 0.35 }), ...schopf(c, d, h, { tolle: 0, lagen: [[-0.35, 5, 0.1, 0.04], [0, 5, 0.1, 0.04], [0.3, 4, 0.08, 0.036]] })], y0 = 0.15, r0 = R * 1.1;
      out.push(part(new T.CylinderGeometry(r0 * 1.04, r0, 0.075, 40, 1, true), g, { p: [0, y0, -0.018] }), part(new T.CylinderGeometry(r0 * 1.0, r0 * 0.96, 0.075, 40, 1, true).scale(-1, 1, 1), '#b87a00', { p: [0, y0, -0.018] }));
      for (const s of [-1, 1]) out.push(part(tor(r0 * (1.02 + s * 0.02), 0.009, 8, 40), '#ffe07a', { p: [0, y0 + s * 0.035, -0.018], r: [Math.PI / 2, 0, 0] }));
      for (let i = 0; i < 9; i++) { const a = (i / 9) * Math.PI * 2 + Math.PI / 2, x = Math.cos(a) * r0 * 1.03, z = Math.sin(a) * r0 * 1.03 - 0.018; out.push(part(new T.ConeGeometry(0.05, 0.125, 4), g, { p: [x * 1.01, y0 + 0.09, z * 1.01], r: [z * 0.5, -a, -x * 0.5], s: [0.5, 1, 1] }), part(sph(0.019, 12, 9), '#fff6cc', { p: [x * 1.06, y0 + 0.158, z * 1.06] }), part(new T.OctahedronGeometry(0.02), ['#e0192c', '#1f6fe0', '#12a05a'][i % 3], { p: [x * 1.03, y0, z * 1.03] })); }
      return out;
    },
  };
  function mohawk(color, h) {
    const out = [], n = SUT.detail === 1 ? 34 : 18;
    for (let i = 0; i < n; i++) for (const s of [-1, 0, 1]) {
      const f = i / (n - 1), a = -0.72 + f * 2.5, l = h * (0.6 + 0.47 * Math.sin(f * Math.PI)) * (s ? 0.86 : 1) + jit(i * 3 + s, 0.03), v = V(s * 0.11, Math.cos(a), -Math.sin(a)).normalize(), b = headPoint(v, 0.98), [c0, c1, c2] = color(f);
      out.push(strand((q) => b.clone().addScaledVector(v, l * q).add(V(s * -0.014 * q + jit(i + s, 0.02) * q, 0, -0.05 * q * q)), () => V(1, 0, 0), 0.03, 0.55, (i + s) % 2 ? c0 : c1, i % 3 ? c2 : c1, 0.04, 5));
    }
    return out;
  }
  // Zwischenspeicher: dieselbe Frisur in derselben Farbe wird nur einmal gebaut
  const HAIRS = new Map(), haarMat = SUT.rim(new T.MeshPhongMaterial({ vertexColors: true, map: HAARBILD, bumpMap: HAARBILD, bumpScale: 1.2, shininess: 26, specular: '#4a433c', side: T.DoubleSide }), 0.22);
  SUT.buildHair = function (id, color, art = 'm') {
    const key = id + color + SUT.detail + art;
    if (!HAIRS.has(key)) {
      ART = art; const l = SUT.lum(color), parts = (HAIR[id] || HAIR.kurz)(color, SUT.mix(color, '#000000', l > 0.5 ? 0.22 : 0.3), SUT.mix(color, l < 0.2 ? '#9a7a66' : '#fff2cf', l < 0.2 ? 0.22 : 0.28));
      if (HAIRS.size > 60) { const [k, g] = HAIRS.entries().next().value; HAIRS.delete(k); if (g) g.dispose(); }
      HAIRS.set(key, parts.length ? haarNetz(parts) : null);
    }
    const g = HAIRS.get(key); if (!g) return new T.Group();
    const m = new T.Mesh(g, g.kraus ? krausMat : haarMat); m.castShadow = SUT.detail === 1; m.scale.fromArray(koerper(art).kopf.S); return m;
  };
  // Büste für die kleinen Kopfbilder, in der Mitte der Kopf
  SUT.buildBust = function (hair, color, skin, art = 'm') {
    const D = koerper(art), f = gesicht(D, 0, true), g = new T.Group(), i = new T.Group(), mats = [hautMat(skin), augenMat(skin, 0), brauenMat(color)];
    i.add(new T.Mesh(netz(D, 'haut', ['kopf1'], f.haut.p), mats[0]), new T.Mesh(netz(D, 'augen', ['alle1'], f.augen.p), mats[1]), new T.Mesh(netz(D, 'brauen', ['alle1'], f.brauen.p), mats[2])); i.position.fromArray(D.kopf.C).negate(); g.add(i, SUT.buildHair(hair, color, art)); g.scale.setScalar({ ente: 1.62, flammen: 1.72, regenbogen: 1.8, iro: 2, krone: 2, dutt: 2.05 }[hair] || 2.2);
    g.dispose = () => { mats[2].map.dispose(); mats.forEach((m) => m.dispose()); }; return g;
  };

  // ---------- Spieler ----------
  const KEEPER_KITS = [{ design: 'uni', c1: '#ffc91f', c2: '#15181b' }, { design: 'uni', c1: '#6d2fb5', c2: '#ffffff' }, { design: 'uni', c1: '#ff6a13', c2: '#15181b' }];
  SUT.keeperKit = (team, other) => {
    const k = KEEPER_KITS.filter((q) => [team.kit.c1, other && other.kit.c1, other && other.keeperC].every((c) => !c || SUT.colorDist(c, q.c1) > 110))[0] || KEEPER_KITS[0];
    return { ...k, shorts: k.c2 === '#ffffff' ? k.c1 : k.c2, socks: k.c1 };
  };
  const BOOTS = [['#f6f7f5', '#ff4a1c'], ['#ff6a13', '#15181b'], ['#17b3b0', '#ffffff'], ['#ffe14a', '#15181b'], ['#20262b', '#8fd12b'], ['#e8478f', '#ffffff'], ['#2a62e8', '#ffc91f']];
  const EINS = new T.Matrix4();
  const NETZE = {}, X = V(1, 0, 0), Z = V(0, 0, 1), SEITEN = [[0, 'r', -1], [1, 'l', 1]], GROSS = 1.17, KOPF = 1.22, SOHLE = -0.004; // Die Sohle liegt auf, die Stollen stecken im Rasen
  const netzFuer = (D, art, n, gruppen, form, extra = '') => { const k = [art, n, gruppen, extra].join(); return NETZE[k] || (NETZE[k] = netz(D, n, gruppen, form && form.p, form && form.m)); };
  // Zwischenwerte für die Gelenke, damit beim Spielen kein Speicher verbraucht wird
  const q1 = new T.Quaternion(), q2 = new T.Quaternion(), q3 = new T.Quaternion(), qB = new T.Quaternion(), qU = new T.Quaternion(), qH = new T.Quaternion(), qa = new T.Quaternion(), qf = new T.Quaternion(), ql = new T.Quaternion(), qs = new T.Quaternion(), v1 = V(), v2 = V(), v3 = V(), v4 = V(), WELT = {};
  const ARM = { l: new T.Quaternion().setFromAxisAngle(Z, -Math.PI / 2), r: new T.Quaternion().setFromAxisAngle(Z, Math.PI / 2) };

  class PlayerModel {
    constructor(data, team, keeperKit) {
      const art = (this.art = data.figur === 'w' && K.w.haut ? 'w' : 'm'), D = (this.D = koerper(art)), fein = SUT.detail === 1, L = fein ? '1' : '0', seed = samen(data), nr = seed % 5, F = gesicht(D, nr, fein);
      const kit = keeperKit || team.kit, tw = !!keeperKit, sleeve = SUT.sleeveColor(kit), trim = kit.c1 === sleeve ? kit.c2 : kit.c1;
      this.kit = kit; this.team = team; this.skin = data.skin; this.root = new T.Group(); this.weg = [];
      // Skelett aufbauen und Ruhelage merken
      const B = D.knochen.map((k) => { const b = new T.Bone(); b.name = k.n; b.position.fromArray(k.p); b.quaternion.fromArray(k.q); return b; });
      D.knochen.forEach((k, i) => (k.e < 0 ? this.root : B[k.e]).add(B[i])); this.b = {}; B.forEach((b) => (this.b[b.name] = b));
      if (!D.ruhe) { this.root.updateMatrixWorld(true); D.ruhe = {}; for (const b of B) D.ruhe[b.name] = { q: b.getWorldQuaternion(new T.Quaternion()), p: b.getWorldPosition(V()) }; }
      const r = D.ruhe; this.sk = new T.Skeleton(B, D.inv);
      // Finger locker gekrümmt, beim Torwart etwas weiter offen
      for (const [, sd, s] of SEITEN) { this.b['upperarm_' + sd].position.multiplyScalar(art === 'm' ? 1.1 : 1.16); for (const f of ['index', 'middle', 'ring', 'pinky']) for (const j of [1, 2, 3]) { const n = `${f}_0${j}_${sd}`; this.b[n].quaternion.multiply(q1.setFromAxisAngle(v1.copy(Z).applyQuaternion(q2.copy(r[n].q).invert()), -s * (tw ? 0.1 : 0.25 + 0.1 * j))); } }
      const add = (n, gruppen, m, form, schatten = true) => { const o = new T.SkinnedMesh(netzFuer(D, art, n, gruppen.map((x) => x + L), form, form ? nr : ''), m); o.frustumCulled = false; o.castShadow = schatten; this.root.add(o); o.bind(this.sk, EINS); this.weg.push(m); return o; };
      this.haut = add('haut', tw ? ['kopf', 'beine'] : ['arme', 'kopf', 'beine'], hautMat(data.skin), F.haut);
      this.tex = new T.CanvasTexture(SUT.shirtCanvas(team, data.number, keeperKit)); this.tex.colorSpace = T.SRGBColorSpace; this.tex.wrapS = T.RepeatWrapping; this.tex.anisotropy = 4;
      add('trikot', ['alle'], SUT.rim(new T.MeshLambertMaterial({ map: this.tex, side: T.DoubleSide })));
      const [boot, boot2] = data.boots || BOOTS[(data.number * 3 + data.name.length) % 7], gl = data.gloves || ['#f4f7f5', '#15181b'];
      this.farben = streifen([sleeve, trim, kit.shorts, kit.shorts === kit.c1 ? kit.c2 : kit.c1, kit.socks, SUT.mix(kit.socks, kit.c2 === kit.socks ? kit.c1 : kit.c2, 0.85), boot, boot2, gl[0], gl[1]]);
      add('stoff', ['alle', tw ? 'lang' : 'kurz'], SUT.rim(new T.MeshLambertMaterial({ map: this.farben, side: T.DoubleSide })));
      add('augen', ['alle'], augenMat(data.skin, seed), F.augen, false);
      this.brauen = add('brauen', ['alle'], brauenMat(data.hairColor), F.brauen, false);
      this.b.Head.scale.setScalar(KOPF); this.b.neck_01.scale.setScalar(1.04);
      this.root.scale.setScalar(GROSS * (tw ? 1.03 : 0.98 + ((seed * 13) % 5) * 0.01));
      // An diesen Gelenken werden die Bewegungen ausgerechnet, danach gehen sie auf das Skelett über
      const E = () => new T.Object3D(); this.body = E(); this.upper = E(); this.head = E(); this.arms = [0, 1].map(() => ({ g: E(), fore: E() })); this.legs = [0, 1].map(() => ({ g: E(), shin: E() })); this.gelenke = [this.body, this.upper, this.head, ...this.arms.flatMap((a) => [a.g, a.fore]), ...this.legs.flatMap((l) => [l.g, l.shin])];
      this.phase = Math.random() * 6; this.blink = 1 + Math.random() * 4; this.lach = 0;
      this.setHair(data.hair, data.hairColor);
    }
    setHair(id, color) {
      if (this.hair) this.b.Head.remove(this.hair);
      const r = this.D.ruhe.Head, q = r.q.clone().invert(); this.hair = SUT.buildHair(id, color, this.art); this.hair.quaternion.copy(q); this.hair.position.fromArray(this.D.kopf.C).sub(r.p).applyQuaternion(q); this.b.Head.add(this.hair);
    }
    // Platz für den Ball unter dem Arm, in Weltmaßen
    ballPlatz(v) { return this.root.localToWorld(v.set(this.art === 'm' ? 0.345 : 0.32, 1.06, 0.05)); }
    // Platz für den Ball zwischen beiden Händen, in Weltmaßen
    handPlatz(v) { this.root.updateMatrixWorld(true); this.b.middle_01_l.getWorldPosition(v); return v.add(v1.setFromMatrixPosition(this.b.middle_01_r.matrixWorld)).multiplyScalar(0.5); }
    // Gemeinsam genutzte Netze und Frisuren bleiben erhalten
    dispose() { this.b.Head.remove(this.hair); this.brauen.material.map.dispose(); this.farben.dispose(); this.tex.dispose(); this.weg.forEach((m) => m.dispose()); this.sk.dispose(); if (this.root.parent) this.root.parent.remove(this.root); }

    pose(dt, v, act, t) {
      this.haltung(dt, v, act, t);
      // Mimik nur in Großaufnahmen
      if (this.haut.morphTargetInfluences && this.haut.geometry.morphAttributes.position) { this.lach += ((this.froh ? 1 : 0) - this.lach) * Math.min(1, dt * 9); const zu = this.blink < 0 ? 1 : 0; for (const m of [this.haut, this.brauen]) { m.morphTargetInfluences[0] = zu * (1 - this.lach * 0.3); m.morphTargetInfluences[1] = this.lach; } }
      const b = this.b, r = this.D.ruhe, W = WELT; W.root = r.root.q;
      // Gelenk n so drehen, dass es in der Figur die Lage q hat (al = Grundstellung der Arme nach unten)
      const set = (n, par, q, al) => { const w = W[n] || (W[n] = new T.Quaternion()); w.copy(q); if (al) w.multiply(al); w.multiply(r[n].q); b[n].quaternion.copy(q3.copy(W[par]).invert()).multiply(w); };
      qB.copy(this.body.quaternion); qU.copy(qB).multiply(this.upper.quaternion); qH.copy(qU).multiply(this.head.quaternion);
      set('pelvis', 'root', qB); set('spine_01', 'pelvis', q1.copy(qB).slerp(qU, 0.33)); set('spine_02', 'spine_01', q1.copy(qB).slerp(qU, 0.67)); set('spine_03', 'spine_02', qU); set('neck_01', 'spine_03', q1.copy(qU).slerp(qH, 0.4)); set('Head', 'neck_01', qH);
      const wp = v4.copy(r.pelvis.p); wp.x += this.body.position.x; wp.y += (this.body.position.y - 0.8) * 1.3 + SOHLE; let tief = 9;
      for (const [i, sd, s] of SEITEN) {
        const a = this.arms[i], l = this.legs[i], al = ARM[sd]; qa.copy(qU).multiply(a.g.quaternion); qf.copy(qa).multiply(a.fore.quaternion);
        const hoch = Math.max(0, v1.set(0, -1, 0).applyQuaternion(a.g.quaternion).y * 0.5 + 0.35);
        set('clavicle_' + sd, 'spine_03', q1.copy(qU).multiply(q2.setFromAxisAngle(Z, s * (hoch * 0.45 - 0.1)))); set('upperarm_' + sd, 'clavicle_' + sd, qa, al); set('lowerarm_' + sd, 'upperarm_' + sd, qf, al);
        ql.copy(qB).multiply(l.g.quaternion); qs.copy(ql).multiply(l.shin.quaternion); set('thigh_' + sd, 'pelvis', ql); set('calf_' + sd, 'thigh_' + sd, qs);
        // Tiefsten Punkt merken, damit Knie und Füße nicht im Rasen verschwinden
        v1.copy(r['thigh_' + sd].p).sub(r.pelvis.p).applyQuaternion(qB).add(v2.copy(r['calf_' + sd].p).sub(r['thigh_' + sd].p).applyQuaternion(ql)); tief = Math.min(tief, wp.y + v1.y - 0.06);
        v1.add(v2.copy(r['foot_' + sd].p).sub(r['calf_' + sd].p).applyQuaternion(qs)); tief = Math.min(tief, wp.y + v1.y - 0.055, wp.y + v1.y + v3.set(0, -0.055, 0.1).applyQuaternion(qs).y);
      }
      for (const s of [-1, 1]) tief = Math.min(tief, wp.y + v1.set(s * 0.17, 0.42, 0).applyQuaternion(qU).y - 0.06); // Schultern beim Hechten
      if (tief < SOHLE) wp.y += SOHLE - tief;
      b.pelvis.position.copy(wp.applyQuaternion(q1.copy(r.root.q).invert()));
    }

    // Bewegung aus Geschwindigkeit und aktueller Aktion
    haltung(dt, v, act, t) {
      const B = this.body, U = this.upper, [aL, aR] = this.arms, [lL, lR] = this.legs; for (const g of this.gelenke) g.rotation.set(0, 0, 0);
      const run = Math.min(1, v / 5.5), still = 1 - Math.min(1, v / 1.2);
      this.blink -= dt; if (this.blink < -0.13) this.blink = 1.8 + Math.random() * 3.5;
      this.froh = !!act && act.type === 'cheer';
      this.phase += dt * (2 + v * 2.05);
      const s = Math.sin(this.phase), c = Math.cos(this.phase), br = Math.sin(t * 1.9 + this.root.id);
      B.position.set(0, 0.8 + Math.abs(c) * 0.055 * run - 0.02 * run - 0.006 * still, 0); B.rotation.set(0, 0, 0);
      U.rotation.set(0.05 * (1 - still) + run * 0.17 + br * 0.012 * still, s * 0.2 * run, br * 0.012 * still); this.head.rotation.set(-run * 0.12 - br * 0.015 * still, -s * 0.16 * run + Math.sin(t * 0.7 + this.root.id) * 0.12 * still, 0);
      const leg = (l, q, d) => { l.g.rotation.set(-q * 0.95 * run - 0.05 * still, 0, d * 0.055 * still); l.shin.rotation.x = 0.09 * still + run * (0.35 + 0.85 * Math.max(0, -q * 0.4 + (l === lL ? -c : c) * 0.8)); };
      leg(lL, s, -1); leg(lR, -s, 1);
      const arm = (a, q, d) => { a.g.rotation.set(q * 0.95 * run - 0.04 * still, 0, d * (0.17 + 0.08 * run + br * 0.015 * still)); a.fore.rotation.set(-0.3 - 1.15 * run, 0, 0); };
      arm(aL, s, -1); arm(aR, -s, 1);
      if (this.hold) { aR.g.rotation.set(0.05, 0, 1.0); aR.fore.rotation.set(-0.12, 0, -0.3); aL.g.rotation.set(0.28, 0, -0.72); aL.fore.rotation.set(-0.15, 0, 1.5); lL.g.rotation.z = -0.1; lR.g.rotation.set(-0.16, 0.25, 0.12); lR.shin.rotation.x = 0.2; U.rotation.z += 0.025; }
      if (this.wurf || (act && act.type === 'throw')) {
        // Einwurf: Ball über dem Kopf, ausholen, werfen, Arme wieder runter. h: 0 oben, -1 hinter dem Kopf, 1 vorn
        const a = act && act.type === 'throw' ? act.t : -1, q = a / 0.34, h = a < 0 ? 0 : q < 0.5 ? -q * 2 : q < 1.25 ? -1 + (q - 0.5) * 2.9 : 1.18, ab = a < 0 ? 0 : Math.max(0, (a - 0.44) / 0.18), w = Math.PI - 0.12 - Math.max(0, h) * 0.95;
        U.rotation.set(h < 0 ? h * 0.3 : h * 0.34 * (1 - ab), 0, 0); this.head.rotation.set(h < 0 ? 0.12 : -h * 0.2, 0, 0);
        for (const [m, d] of [[aL, -1], [aR, 1]]) { m.g.rotation.set(-w * (1 - ab * 0.85), 0, d * 0.16); m.fore.rotation.set(h < 0 ? -0.35 + h * 1.25 : -0.35 + h * 0.3, 0, d * -0.1); }
        lR.g.rotation.set(-0.16, 0, 0.06); lL.g.rotation.set(0.2, 0, -0.06); lL.shin.rotation.x = 0.16 + Math.max(0, h) * 0.3; return;
      }
      if (!act) return;
      const u = Math.min(1, act.t / act.dur);
      if (act.type === 'kick') {
        const k = u < 0.3 ? -u / 0.3 : Math.sin(Math.min(1, (u - 0.3) / 0.25) * Math.PI * 0.5) * (1 - Math.max(0, u - 0.6) / 0.4);
        // Schuss mit rechts: Blick nach +z, das rechte Bein liegt bei -x und steht in der Liste vorn
        lL.g.rotation.x = -k * 1.35; lL.shin.rotation.x = k < 0 ? 1.1 : 0.12; lR.g.rotation.x = 0.12; lR.shin.rotation.x = 0.2; U.rotation.x = -0.12 + k * 0.2; U.rotation.y = k * 0.3; aR.g.rotation.set(-k * 0.9, 0, 0.75); aL.g.rotation.set(k * 0.9, 0, -0.6);
      } else if (act.type === 'header') {
        B.position.y += Math.sin(u * Math.PI) * 0.55; U.rotation.x = u < 0.4 ? -0.35 : 0.35; aL.g.rotation.z = -1.1; aR.g.rotation.z = 1.1; lL.shin.rotation.x = 1; lR.shin.rotation.x = 0.7;
      } else if (act.type === 'slide') {
        const k = Math.sin(Math.min(1, u * 1.4) * Math.PI * 0.5) * (u > 0.8 ? (1 - u) / 0.2 : 1);
        B.position.y = 0.8 - 0.5 * k; B.rotation.x = -0.95 * k; U.rotation.x = 0.25 * k; this.head.rotation.x = 0.35 * k; lR.g.rotation.x = -0.55 * k; lR.shin.rotation.x = 0; lL.g.rotation.set(-0.75 * k, 0, -0.3 * k); lL.shin.rotation.x = 2.45 * k; aL.g.rotation.set(0.8 * k, 0, -0.9 * k); aR.g.rotation.set(0.8 * k, 0, 0.6);
      } else if (act.type === 'trip') {
        const k = Math.sin(u * Math.PI); B.rotation.x = 0.75 * k; B.position.y = 0.8 - 0.28 * k; aL.g.rotation.x = aR.g.rotation.x = -1.6 * k; lL.shin.rotation.x = 1.1 * k;
      } else if (act.type === 'cheer' && act.style === 'flieger') {
        const k = Math.min(1, act.t * 5), w = Math.sin(act.t * 3.4) * 0.34 * k; B.rotation.z = w; U.rotation.x = 0.28; aL.g.rotation.set(0, 0, -1.5 * k); aR.g.rotation.set(0, 0, 1.5 * k); aL.fore.rotation.set(-0.06, 0, 0); aR.fore.rotation.set(-0.06, 0, 0); this.head.rotation.set(-0.2, 0, -w * 0.5);
      } else if (act.type === 'cheer' && act.style === 'rutscher') {
        const k = Math.min(1, act.t * 4) * (u > 0.93 ? (1 - u) / 0.07 : 1), p = act.t > 0.9 ? Math.sin(t * 11) * 0.25 : 0;
        B.position.y = 0.8 - 0.36 * k; B.rotation.x = -0.16 * k; lL.g.rotation.set(0.1 * k, 0, -0.16 * k); lR.g.rotation.set(0.1 * k, 0, 0.16 * k); lL.shin.rotation.x = lR.shin.rotation.x = 1.62 * k; U.rotation.x = -0.18 * k; this.head.rotation.x = -0.25 * k;
        aL.g.rotation.set(-0.15 * k, 0, -3.12 * k); aR.g.rotation.set(-0.15 * k, 0, 3.12 * k); aL.fore.rotation.set((-0.25 + p) * k, 0, 0); aR.fore.rotation.set((-0.25 + p) * k, 0, 0);
      } else if (act.type === 'cheer' && act.style === 'tanz') {
        const q = act.t * 7, a = Math.sin(q), h = Math.abs(Math.cos(q)); B.position.y = 0.8 + h * 0.07 - 0.03; B.position.x = a * 0.09; B.rotation.y = a * 0.35; U.rotation.z = -a * 0.16; this.head.rotation.set(0, 0, a * 0.2);
        lL.g.rotation.set(-0.35 * Math.max(0, a), 0, -0.14); lR.g.rotation.set(-0.35 * Math.max(0, -a), 0, 0.14); lL.shin.rotation.x = 0.25 + 0.7 * Math.max(0, a); lR.shin.rotation.x = 0.25 + 0.7 * Math.max(0, -a);
        const up = Math.floor(act.t / 0.9) % 2; [[aL, -1, a], [aR, 1, -a]].forEach(([m, d, e]) => { m.g.rotation.set(up ? -0.3 : -0.9 + e * 0.5, 0, d * (up ? 3.02 + e * 0.2 : 0.5)); m.fore.rotation.set(up ? -0.12 : -1.7, 0, 0); });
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
        lL.g.rotation.set(-tuck, 0, -0.06); lR.g.rotation.set(-tuck, 0, 0.06); lL.shin.rotation.x = lR.shin.rotation.x = tuck * 1.25; const w = k < 1 ? 3.18 - air * 2.3 : 3.18 * (1 - end * 0.06); aL.g.rotation.set(-air * 0.9, 0, -w); aR.g.rotation.set(-air * 0.9, 0, w);
      } else if (act.type === 'cheer') {
        B.position.y += Math.abs(Math.sin(u * Math.PI * 2)) * 0.4; aL.g.rotation.set(0, 0, -3.18); aR.g.rotation.set(0, 0, 3.18); aL.fore.rotation.set(-0.1, 0, 0); aR.fore.rotation.set(-0.1, 0, 0); lL.shin.rotation.x = lR.shin.rotation.x = 0.7; this.head.rotation.x = -0.2;
      } else if (act.type === 'dive') {
        const m = Math.min(1, act.t / act.move), e = 1 - (1 - m) * (1 - m), w = Math.min(1, act.wide / 1.4), tilt = act.side * (act.low ? 1.45 : 1.15) * w * e;
        // Blickt der Torwart nach vorn, liegt seine linke Seite je nach Mannschaft anders
        B.rotation.z = -tilt * act.flip; B.position.y = 0.8 - (0.5 * w + (act.low && w < 0.6 ? 0.35 : 0)) * e * (act.low || act.t > act.move ? 1 : 0.15);
        aL.g.rotation.set(-0.15, 0, -3.3 * e); aR.g.rotation.set(-0.15, 0, 3.3 * e); aL.fore.rotation.x = aR.fore.rotation.x = -0.03;
        lL.shin.rotation.x = 0.6 * e; lR.shin.rotation.x = 0.25 * e; lL.g.rotation.x = -0.3 * e;
      } else if (act.type === 'wave') {
        const k = Math.min(1, u * 6, (1 - u) * 6); aL.g.rotation.set(0, 0, -0.72 - 1.75 * k); aL.fore.rotation.set(-0.3 * (1 - k), 0, 1.5 * (1 - k) - (0.35 + Math.sin(t * 9) * 0.35) * k); this.head.rotation.z = 0.08 * k; this.froh = k > 0.8;
      }
    }
  }
  SUT.PlayerModel = PlayerModel;
})();
