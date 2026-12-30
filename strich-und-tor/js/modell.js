// 3D-Modelle: Spieler mit Frisuren, Ball, Tore, Stadion.
(function () {
  const SUT = window.SUT, T = window.THREE;
  const col = (h) => new T.Color(h);
  const vmat = new T.MeshLambertMaterial({ vertexColors: true });
  SUT.vmat = vmat;

  // Mehrere Formen mit Farbe zu einer Geometrie verschmelzen (spart Zeichenaufrufe auf dem Tablet)
  function part(geo, color, o = {}) {
    const g = geo.index ? geo.toNonIndexed() : geo;
    const m = new T.Matrix4().compose(new T.Vector3(...(o.p || [0, 0, 0])), new T.Quaternion().setFromEuler(new T.Euler(...(o.r || [0, 0, 0]))), new T.Vector3(...(o.s || [1, 1, 1])));
    g.applyMatrix4(m);
    return { g, c: typeof color === 'function' ? color : col(color) };
  }
  function merge(parts) {
    let n = 0; for (const p of parts) n += p.g.attributes.position.count;
    const P = new Float32Array(n * 3), N = new Float32Array(n * 3), C = new Float32Array(n * 3);
    let o = 0;
    for (const p of parts) {
      const a = p.g.attributes.position;
      P.set(a.array, o * 3); N.set(p.g.attributes.normal.array, o * 3);
      for (let i = 0; i < a.count; i++) {
        const c = typeof p.c === 'function' ? p.c(a.getX(i), a.getY(i), a.getZ(i)) : p.c;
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

  // ---------- Frisuren: Kopfmitte = Ursprung, Kopfradius R, Gesicht zeigt nach +z ----------
  const R = 0.19;
  const shell = (k, theta, tilt, c, sz = 1.05) => {
    const g = new T.SphereGeometry(R * k, 22, 12, 0, Math.PI * 2, 0, theta);
    g.rotateX(-tilt); g.scale(1, 1.06, sz);
    return part(g, c);
  };
  // Punkte gleichmäßig auf der Kopfhaut; keep entscheidet, wo Haare wachsen
  function scalp(n, keep) {
    const out = [];
    for (let i = 0; i < n; i++) {
      const y = 1 - (2 * (i + 0.5)) / n, r = Math.sqrt(1 - y * y), a = i * 2.39996;
      const v = new T.Vector3(Math.cos(a) * r, y, Math.sin(a) * r);
      if (keep(v)) out.push(v);
    }
    return out;
  }
  const hairline = (v) => v.y > 0.28 + v.z * 0.38;
  const spike = (v, len, rad, c, lift = 0) => {
    const g = new T.ConeGeometry(rad, len, 7); g.translate(0, len * 0.42, 0);
    const dir = v.clone().add(new T.Vector3(0, lift, 0)).normalize(), q = new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), dir);
    g.applyQuaternion(q); g.translate(v.x * R * 0.96, v.y * R * 1.0, v.z * R);
    return part(g, c);
  };
  const HAIR = {
    glatze: () => [],
    kurz: (c) => [shell(1.07, 1.5, 0.42, c)],
    scheitel: (c, d) => [shell(1.08, 1.52, 0.4, c), part(sph(R * 0.62), c, { p: [0.05, R * 0.86, 0.07], s: [1.35, 0.55, 1.15], r: [0.2, 0, -0.25] }), part(sph(R * 0.5), c, { p: [0.1, R * 0.72, 0.13], s: [1.1, 0.5, 0.8], r: [0.4, 0, -0.5] }), part(new T.BoxGeometry(0.008, 0.02, 0.2), d, { p: [-0.075, R * 1.02, 0.0], r: [0.1, 0, 0.45] })],
    igel: (c) => [shell(1.05, 1.5, 0.42, c), ...scalp(150, hairline).map((v) => spike(v, 0.12, 0.03, c, 0.35))],
    locken: (c, d) => [shell(1.05, 1.55, 0.35, d), ...scalp(120, (v) => v.y > 0.05 + v.z * 0.5).map((v, i) => part(sph(0.045 + (i % 3) * 0.007, 8, 6), i % 4 ? c : d, { p: [v.x * R * 1.12, v.y * R * 1.15, v.z * R * 1.12] }))],
    topf: (c) => { const g = new T.SphereGeometry(R * 1.13, 24, 14, 0, Math.PI * 2, 0, 1.52); g.scale(1, 1.02, 1.04); const ring = new T.CylinderGeometry(R * 1.13, R * 1.1, 0.05, 24, 1, true); return [part(g, c, { p: [0, 0.03, 0] }), part(ring, c, { p: [0, 0.015, 0], s: [1, 1, 1.04] }), part(new T.SphereGeometry(R * 1.08, 20, 10, Math.PI, Math.PI, 0.9, 1.1), c, { s: [1, 1, 1.02] })]; },
    zopf: (c, d) => [shell(1.07, 1.52, 0.4, c), part(sph(0.05), '#d81e2c', { p: [0, 0.1, -R * 1.08], s: [1, 1, 0.7] }), part(cap(0.05, 0.12), c, { p: [0, 0.05, -R * 1.42], r: [0.75, 0, 0] }), part(new T.ConeGeometry(0.052, 0.24, 9), c, { p: [0, -0.12, -R * 1.72], r: [Math.PI + 0.12, 0, 0] })],
    rows: (c, d) => { const out = [shell(1.02, 1.5, 0.4, d)]; for (let i = -3; i <= 3; i++) { const x = i * 0.046, r = Math.sqrt(Math.max(0.002, R * R - x * x)) * 1.04; for (let k = 0; k < 11; k++) { const a = -0.55 + k * 0.27; out.push(part(sph(0.021, 7, 5), c, { p: [x, Math.cos(a) * r * 1.03, -Math.sin(a) * r * 1.03], s: [0.85, 1, 1.25] })); } out.push(part(cap(0.013, 0.09, 3, 6), c, { p: [x * 0.9, -R * 0.75, -R * 0.82] })); } return out; },
    dutt: (c, d) => [shell(1.06, 1.5, 0.42, c), part(sph(0.082), c, { p: [0, R * 1.32, -0.055], s: [1, 0.86, 1] }), part(new T.TorusGeometry(0.05, 0.016, 6, 14), d, { p: [0, R * 1.08, -0.045], r: [Math.PI / 2 - 0.2, 0, 0] })],
    maehne: (c, d) => { const back = new T.CylinderGeometry(R * 1.1, R * 1.32, 0.36, 18, 3, true, Math.PI * 0.42, Math.PI * 1.16); return [shell(1.1, 1.62, 0.3, c), part(back, c, { p: [0, -0.14, -0.012] }), part(sph(R * 1.14, 16, 10), c, { p: [0, -0.18, -0.125], s: [1.1, 1.0, 0.55] }), part(sph(0.06), c, { p: [0.165, -0.11, 0.05], s: [0.6, 2.3, 0.9] }), part(sph(0.06), c, { p: [-0.165, -0.11, 0.05], s: [0.6, 2.3, 0.9] })]; },
    dreads: (c, d) => {
      const out = [shell(1.09, 1.6, 0.36, d)];
      for (let k = 0; k < 2; k++) for (let i = 0; i < 22; i++) {
        const a = Math.PI * 0.64 + ((i + k * 0.5) / 22) * Math.PI * 1.74, r = R * (0.98 + k * 0.13), x = Math.cos(a) * r, z = Math.sin(a) * r, l = 0.17 + ((i * 7 + k * 3) % 5) * 0.026;
        out.push(part(cap(0.02, l, 3, 6), (i + k) % 3 ? c : d, { p: [x, 0.03 - l / 2 + k * 0.03, z], r: [-z * 0.75, 0, x * 0.75] }));
        if ((i + k) % 6 === 0) out.push(part(sph(0.026, 7, 5), '#ffc91f', { p: [x * 1.1, 0.03 - l * 0.85, z * 1.1] }));
      }
      for (const v of scalp(110, (q) => q.y > 0.35 + q.z * 0.35)) out.push(part(sph(0.034, 7, 5), c, { p: [v.x * R * 1.05, v.y * R * 1.1, v.z * R * 1.05] }));
      return out;
    },
    afro: (c, d) => {
      const o = [0, 0.075, -0.075], k = R * 1.42;
      return [part(sph(k, 26, 18), d, { p: o, s: [1.04, 0.98, 0.84] }), ...scalp(230, (v) => v.z < 0.62 || v.y > 0.35).map((v, i) => part(sph(0.05 + (i % 4) * 0.006, 8, 6), i % 5 ? c : d, { p: [o[0] + v.x * k * 1.02, o[1] + v.y * k * 0.97, o[2] + v.z * k * 0.83] }))];
    },
    vokuhila: (c, d) => [shell(1.07, 1.5, 0.42, c), ...scalp(110, (v) => v.y > 0.72).map((v) => spike(v, 0.09, 0.034, c, 0.5)), part(sph(R * 0.95, 14, 10), c, { p: [0, -0.13, -0.1], s: [1.02, 1.05, 0.62] }), part(sph(R * 0.8, 14, 10), c, { p: [0, -0.27, -0.13], s: [1.05, 0.8, 0.5], r: [0.2, 0, 0] }), part(sph(R * 0.42, 10, 7), d, { p: [0, -0.37, -0.16], s: [1.7, 0.6, 0.6] })],
    iro: (c, d) => [shell(1.015, 1.5, 0.42, d), ...mohawk(() => c, 0.2)],
    regenbogen: () => [shell(1.015, 1.5, 0.42, '#2a2230'), ...mohawk((i, n) => new T.Color().setHSL((i / n) * 0.85, 0.95, 0.55), 0.27)],
    flammen: () => { const f = [col('#d3140f'), col('#ff6a00'), col('#ffd21f')]; const c = (x, y, z) => { const h = Math.min(1, Math.max(0, (Math.hypot(x, y, z) - R) / 0.24)); return h < 0.5 ? f[0].clone().lerp(f[1], h * 2) : f[1].clone().lerp(f[2], h * 2 - 1); }; return [shell(1.06, 1.52, 0.4, '#d3140f'), ...scalp(130, hairline).map((v, i) => spike(v, 0.16 + (i % 4) * 0.045, 0.046, c, 1.1))]; },
    krone: () => { const g = '#ffc21a', out = [shell(1.06, 1.5, 0.42, '#f0b400')]; out.push(part(new T.CylinderGeometry(R * 1.16, R * 1.1, 0.075, 24, 1, true), g, { p: [0, 0.115, -0.015] }), part(new T.CylinderGeometry(R * 1.1, R * 1.04, 0.075, 24, 1, true).scale(-1, 1, 1), '#c98a00', { p: [0, 0.115, -0.015] })); for (let i = 0; i < 9; i++) { const a = (i / 9) * Math.PI * 2 + Math.PI / 2, x = Math.cos(a) * R * 1.13, z = Math.sin(a) * R * 1.13 - 0.015; out.push(part(new T.ConeGeometry(0.052, 0.15, 6), g, { p: [x, 0.21, z], r: [z * 0.6, 0, -x * 0.6] }), part(sph(0.024, 8, 6), '#fff3b8', { p: [x * 1.09, 0.292, z * 1.09] }), part(sph(0.021, 8, 6), ['#d81e2c', '#1f6fe0', '#12a04a'][i % 3], { p: [x * 1.03, 0.115, z * 1.03 ] })); } return out; },
  };
  function mohawk(color, h) {
    const out = [], n = 13;
    for (let i = 0; i < n; i++) {
      const a = -0.62 + i * 0.215, l = h * (0.72 + 0.42 * Math.sin((i / (n - 1)) * Math.PI)), g = new T.ConeGeometry(0.05, l, 6);
      g.scale(0.55, 1, 1.15); g.translate(0, l / 2 + R * 0.92, 0); g.rotateX(-a);
      out.push(part(g, color(i, n)));
    }
    return out;
  }
  SUT.buildHair = function (id, color) {
    const parts = (HAIR[id] || HAIR.kurz)(color, SUT.mix(color, SUT.lum(color) > 0.12 ? '#000000' : '#6a5a50', 0.3));
    return parts.length ? mesh(parts) : new T.Group();
  };

  // ---------- Spieler ----------
  SUT.buildHead = function (skin, hairColor) {
    const sk2 = shade(skin);
    return mesh([
      part(sph(R, 20, 16), skin, { s: [0.96, 1.06, 1] }), part(new T.CylinderGeometry(0.062, 0.075, 0.13, 10), sk2, { p: [0, -0.2, -0.01] }),
      part(sph(0.045, 8, 6), skin, { p: [R * 0.95, -0.01, -0.01], s: [0.5, 1, 0.8] }), part(sph(0.045, 8, 6), skin, { p: [-R * 0.95, -0.01, -0.01], s: [0.5, 1, 0.8] }),
      part(sph(0.027, 8, 6), sk2, { p: [0, -0.028, R * 0.99], s: [0.9, 0.9, 1] }),
      ...[-1, 1].flatMap((s) => [
        part(sph(0.036, 10, 8), '#ffffff', { p: [s * 0.068, 0.025, R * 0.875], s: [0.92, 1.15, 0.5] }),
        part(sph(0.021, 8, 6), '#1b1410', { p: [s * 0.064, 0.022, R * 0.955], s: [0.9, 1.15, 0.5] }),
        part(new T.BoxGeometry(0.062, 0.014, 0.02), SUT.mix(hairColor, '#15100c', 0.45), { p: [s * 0.068, 0.083, R * 0.9], r: [-0.3, s * 0.32, s * -0.12] }),
      ]),
      part(new T.TorusGeometry(0.043, 0.0085, 5, 10, Math.PI * 0.8), '#7a2f28', { p: [0, -0.062, R * 0.925], r: [0.28, 0, Math.PI * 1.1] }),
    ]);
  };
  const shade = (h) => SUT.mix(h, '#000000', 0.18);
  function torsoGeo() {
    const pts = [[0.001, -0.02], [0.165, -0.02], [0.18, 0.02], [0.182, 0.14], [0.2, 0.3], [0.222, 0.42], [0.205, 0.5], [0.13, 0.555], [0.075, 0.575]].map((p) => new T.Vector2(...p));
    const g = new T.LatheGeometry(pts, 26); g.rotateY(Math.PI); g.scale(1.08, 1, 0.72);
    // Stoff von unten nach oben gleichmäßig verteilen
    const p = g.attributes.position, uv = g.attributes.uv;
    for (let i = 0; i < p.count; i++) uv.setY(i, Math.min(1, Math.max(0, p.getY(i) / 0.57)));
    return g;
  }
  let TORSO;
  const KEEPER_KITS = [{ design: 'uni', c1: '#ffc91f', c2: '#15181b' }, { design: 'uni', c1: '#6d2fb5', c2: '#ffffff' }, { design: 'uni', c1: '#ff6a13', c2: '#15181b' }];
  SUT.keeperKit = (team, other) => {
    const k = KEEPER_KITS.filter((q) => [team.kit.c1, other && other.kit.c1, other && other.keeperC].every((c) => !c || SUT.colorDist(c, q.c1) > 110))[0] || KEEPER_KITS[0];
    return { ...k, shorts: k.c2 === '#ffffff' ? k.c1 : k.c2, socks: k.c1 };
  };

  class PlayerModel {
    constructor(data, team, keeperKit) {
      TORSO = TORSO || torsoGeo();
      const kit = keeperKit || team.kit, skin = data.skin, sk2 = shade(skin);
      this.kit = kit; this.team = team; this.skin = skin;
      this.root = new T.Group(); this.body = new T.Group(); this.root.add(this.body);
      this.root.scale.setScalar(1.18);
      this.body.position.y = 0.8;
      this.tex = new T.CanvasTexture(SUT.shirtCanvas(team, data.number, keeperKit));
      this.tex.colorSpace = T.SRGBColorSpace; this.tex.wrapS = T.RepeatWrapping; this.tex.anisotropy = 4;
      this.shirt = new T.MeshLambertMaterial({ map: this.tex });
      const torso = new T.Mesh(TORSO, this.shirt); torso.castShadow = true;
      this.upper = new T.Group(); this.upper.add(torso); this.body.add(this.upper);
      this.body.add(mesh([part(new T.CylinderGeometry(0.182, 0.195, 0.17, 16), kit.shorts, { p: [0, -0.07, 0], s: [1.06, 1, 0.76] })]));
      // Kopf mit Gesicht
      this.head = new T.Group(); this.head.position.y = 0.76; this.upper.add(this.head);
      this.head.add(SUT.buildHead(skin, data.hairColor));
      this.setHair(data.hair, data.hairColor);
      // Arme und Beine
      const sleeve = SUT.sleeveColor(kit), glove = keeperKit ? '#f4f7f5' : null;
      this.arms = [-1, 1].map((s) => {
        const g = new T.Group(); g.position.set(s * 0.225, 0.47, 0);
        const fore = new T.Group(); fore.position.y = -0.21;
        g.add(mesh([part(cap(0.062, 0.12), sleeve, { p: [0, -0.07, 0] }), part(cap(0.045, 0.1), keeperKit ? sleeve : skin, { p: [0, -0.16, 0] })]));
        fore.add(mesh([part(cap(0.041, 0.13), keeperKit ? sleeve : skin, { p: [0, -0.08, 0] }), part(sph(glove ? 0.066 : 0.05, 9, 7), glove || skin, { p: [0, -0.2, 0], s: [0.8, 1.15, 1] })]));
        g.add(fore); this.upper.add(g); return { g, fore };
      });
      this.legs = [-1, 1].map((s) => {
        const g = new T.Group(); g.position.set(s * 0.095, -0.1, 0);
        const shin = new T.Group(); shin.position.y = -0.31;
        g.add(mesh([part(new T.CylinderGeometry(0.098, 0.115, 0.2, 12), kit.shorts, { p: [0, -0.08, 0] }), part(cap(0.068, 0.16), skin, { p: [0, -0.2, 0] })]));
        shin.add(mesh([part(cap(0.06, 0.2), kit.socks, { p: [0, -0.15, 0] }), part(new T.CylinderGeometry(0.068, 0.066, 0.035, 10), kit.c2, { p: [0, -0.055, 0] }), part(sph(0.075, 10, 8), '#1a1d20', { p: [0, -0.32, 0.045], s: [0.85, 0.62, 1.6] }), part(new T.BoxGeometry(0.1, 0.018, 0.2), '#f2f2f2', { p: [0, -0.358, 0.045] })]));
        g.add(shin); this.body.add(g); return { g, shin };
      });
      this.phase = Math.random() * 6;
    }
    setHair(id, color) {
      if (this.hair) { this.head.remove(this.hair); if (this.hair.geometry) this.hair.geometry.dispose(); }
      this.hair = SUT.buildHair(id, color); this.head.add(this.hair);
    }
    dispose() { this.root.traverse((o) => { if (o.geometry && o.geometry !== TORSO) o.geometry.dispose(); }); this.shirt.dispose(); this.tex.dispose(); if (this.root.parent) this.root.parent.remove(this.root); }

    // Bewegung aus Geschwindigkeit und aktueller Aktion
    pose(dt, v, act, t) {
      const B = this.body, U = this.upper, [aL, aR] = this.arms, [lL, lR] = this.legs;
      const run = Math.min(1, v / 5.5);
      this.phase += dt * (2 + v * 2.05);
      const s = Math.sin(this.phase), c = Math.cos(this.phase);
      B.position.set(0, 0.8 + Math.abs(c) * 0.055 * run - 0.02 * run, 0); B.rotation.set(0, 0, 0);
      U.rotation.set(0.05 + run * 0.17, s * 0.16 * run, 0); this.head.rotation.set(-run * 0.12, -s * 0.12 * run, 0);
      const leg = (l, q) => { l.g.rotation.set(-q * 0.95 * run, 0, 0); l.shin.rotation.x = run * (0.35 + 0.85 * Math.max(0, -q * 0.4 + (l === lL ? -c : c) * 0.8)); };
      leg(lL, s); leg(lR, -s);
      const idle = Math.sin(t * 1.7 + this.root.id) * 0.03;
      const arm = (a, q, d) => { a.g.rotation.set(q * 0.95 * run + idle, 0, d * (0.16 + 0.1 * run)); a.fore.rotation.x = -0.25 - 1.15 * run; };
      arm(aL, s, -1); arm(aR, -s, 1);
      if (!act) return;
      const u = Math.min(1, act.t / act.dur);
      if (act.type === 'kick') {
        const k = u < 0.3 ? -u / 0.3 : Math.sin(Math.min(1, (u - 0.3) / 0.25) * Math.PI * 0.5) * (1 - Math.max(0, u - 0.6) / 0.4) * 1.0;
        lR.g.rotation.x = -k * 1.35; lR.shin.rotation.x = k < 0 ? 1.1 : 0.12; lL.g.rotation.x = 0.12; lL.shin.rotation.x = 0.2; U.rotation.x = -0.12 + k * 0.2; aL.g.rotation.set(-k * 0.9, 0, -0.7); aR.g.rotation.set(k * 0.9, 0, 0.6);
      } else if (act.type === 'header') {
        B.position.y += Math.sin(u * Math.PI) * 0.55; U.rotation.x = u < 0.4 ? -0.35 : 0.35; aL.g.rotation.z = -1.1; aR.g.rotation.z = 1.1; lL.shin.rotation.x = 1; lR.shin.rotation.x = 0.7;
      } else if (act.type === 'slide') {
        const k = Math.sin(Math.min(1, u * 1.4) * Math.PI * 0.5) * (u > 0.8 ? (1 - u) / 0.2 : 1);
        B.position.y = 0.8 - 0.5 * k; B.rotation.x = -0.95 * k; lR.g.rotation.x = -0.55 * k; lR.shin.rotation.x = 0; lL.g.rotation.x = -0.3 * k; lL.shin.rotation.x = 1.3 * k; aL.g.rotation.set(0.8 * k, 0, -0.9 * k); aR.g.rotation.set(0.8 * k, 0, 0.6);
      } else if (act.type === 'trip') {
        const k = Math.sin(u * Math.PI); B.rotation.x = 0.75 * k; B.position.y = 0.8 - 0.28 * k; aL.g.rotation.x = aR.g.rotation.x = -1.6 * k; lL.shin.rotation.x = 1.1 * k;
      } else if (act.type === 'cheer') {
        B.position.y += Math.abs(Math.sin(u * Math.PI * 2)) * 0.4; aL.g.rotation.set(0, 0, -2.7); aR.g.rotation.set(0, 0, 2.7); aL.fore.rotation.x = aR.fore.rotation.x = -0.2; lL.shin.rotation.x = lR.shin.rotation.x = 0.7; this.head.rotation.x = -0.25;
      } else if (act.type === 'dive') {
        const m = Math.min(1, act.t / act.move), e = 1 - (1 - m) * (1 - m), w = Math.min(1, act.wide / 1.4), tilt = act.side * (act.low ? 1.45 : 1.15) * w * e;
        // Blickt der Torwart nach vorn, liegt seine linke Seite je nach Mannschaft anders
        B.rotation.z = -tilt * act.flip; B.position.y = 0.8 - (0.5 * w + (act.low && w < 0.6 ? 0.35 : 0)) * e * (act.low || act.t > act.move ? 1 : 0.15);
        aL.g.rotation.set(-0.35, 0, -2.75 * e); aR.g.rotation.set(-0.35, 0, 2.75 * e); aL.fore.rotation.x = aR.fore.rotation.x = -0.1;
        lL.shin.rotation.x = 0.6 * e; lR.shin.rotation.x = 0.25 * e; lL.g.rotation.x = -0.3 * e;
      } else if (act.type === 'wave') {
        aR.g.rotation.set(0, 0, 2.5 + Math.sin(t * 7) * 0.25); aR.fore.rotation.x = -0.35;
      }
    }
  }
  SUT.PlayerModel = PlayerModel;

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
