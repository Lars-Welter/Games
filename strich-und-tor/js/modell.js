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
    const m = new T.Mesh(new T.SphereGeometry(0.24, 28, 20), SUT.rim(new T.MeshPhongMaterial({ map: t, specular: '#5c6468', shininess: 38 }), 0.35)); m.castShadow = true; return m;
  };
  const tiled = (c) => { const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 8; return t; };

  // ---------- Tor mit Netz ----------
  function goalMesh(sign) {
    const { L, GW, GH } = SUT.FIELD, r = 0.085, D = 1.7, g = new T.Group(), white = '#ffffff';
    const bar = (len, p, rot) => part(new T.CylinderGeometry(r, r, len, 10), white, { p, r: rot });
    g.add(mesh([bar(GH + r, [-GW - r, (GH + r) / 2, 0]), bar(GH + r, [GW + r, (GH + r) / 2, 0]), bar(GW * 2 + r * 4, [0, GH + r, 0], [0, 0, Math.PI / 2])]));
    // Netz aus vier Tüchern: hinten schräg, oben, an den Seiten. Eine Masche ist 23 cm breit
    const P = [], U = [], top = 0.75, q = 0.23, tri = (a, b, c) => { for (const [p, u] of [a, b, c]) { P.push(...p); U.push(u[0] / q, u[1] / q); } }, quad = (a, b, c, d) => { tri(a, b, c); tri(a, c, d); }, sl = Math.hypot(GH, D - top);
    quad([[-GW, 0, sign * D], [0, 0]], [[GW, 0, sign * D], [GW * 2, 0]], [[GW, GH, sign * top], [GW * 2, sl]], [[-GW, GH, sign * top], [0, sl]]);
    quad([[-GW, GH, sign * top], [0, 0]], [[GW, GH, sign * top], [GW * 2, 0]], [[GW, GH, 0], [GW * 2, top]], [[-GW, GH, 0], [0, top]]);
    for (const s of [-1, 1]) quad([[s * GW, 0, 0], [0, 0]], [[s * GW, 0, sign * D], [D, 0]], [[s * GW, GH, sign * top], [top, GH]], [[s * GW, GH, 0], [0, GH]]);
    const ng = new T.BufferGeometry(); ng.setAttribute('position', new T.Float32BufferAttribute(P, 3)); ng.setAttribute('uv', new T.Float32BufferAttribute(U, 2));
    const net = new T.Mesh(ng, new T.MeshBasicMaterial({ map: tiled(SUT.netCanvas()), transparent: true, opacity: 0.85, side: T.DoubleSide, depthWrite: false })); g.add(net);
    // Stützen und Bodenrahmen hinter dem Tor
    const rod = (a, b, w = 0.03) => { const va = new T.Vector3(...a), vb = new T.Vector3(...b), d = vb.clone().sub(va), geo = new T.CylinderGeometry(w, w, d.length(), 6); geo.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize())); geo.translate(...va.add(vb).multiplyScalar(0.5).toArray()); return part(geo, '#d5dde0'); };
    g.add(mesh([-1, 1].flatMap((s) => [rod([s * GW, GH, 0], [s * GW, GH, sign * top]), rod([s * GW, GH, sign * top], [s * GW, 0.03, sign * D]), rod([s * GW, 0.03, 0], [s * GW, 0.03, sign * D])]).concat(rod([-GW, 0.03, sign * D], [GW, 0.03, sign * D]))));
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
    return { tick(t) { m.rotation.y = t * 0.0016; }, set(k) { if (k === now) return; now = k; m.material.map.dispose(); m.material.map = paint(k); lid.material.color.set(LID[k]); } };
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
  // Funken, Grashalme, Tropfen: ein Vorrat an Teilchen mit eigener Farbe, Größe und Leuchtkraft
  // Entenmama mit drei Küken. Blickt nach +x
  SUT.buildDucks = function () {
    const duck = (body, wing, k) => {
      const y = 0.34, L = [[sph(0.27, 18, 12), body, { p: [0, y, 0], s: [1.25, 0.86, 0.95] }], [new T.ConeGeometry(0.13, 0.26, 10), body, { p: [-0.36, y + 0.13, 0], r: [0, 0, 0.95] }], [new T.CylinderGeometry(0.085, 0.13, 0.26, 12), body, { p: [0.22, y + 0.26, 0], r: [0, 0, -0.25] }], [sph(0.155, 16, 12), body, { p: [0.28, y + 0.45, 0] }], [sph(0.075, 12, 8), '#ff8a1a', { p: [0.45, y + 0.42, 0], s: [1.3, 0.42, 1] }]];
      for (const d of [-1, 1]) L.push([sph(0.17, 14, 10), wing, { p: [-0.03, y + 0.04, d * 0.235], s: [1.25, 0.75, 0.3] }], [sph(0.03, 10, 8), '#15181b', { p: [0.36, y + 0.5, d * 0.105] }]);
      const g = new T.Group(), b = mesh(L.map(([a, c, o]) => part(a, c, o))), feet = [-1, 1].map((d) => { const f = mesh([part(new T.CylinderGeometry(0.022, 0.022, 0.16, 6), '#ff8a1a', { p: [0, -0.07, 0] }), part(new T.BoxGeometry(0.17, 0.025, 0.13), '#ff8a1a', { p: [0.045, -0.145, 0] })]); f.position.set(0, 0.16, d * 0.1); g.add(f); return f; });
      g.add(b); g.scale.setScalar(k); return { g, b, feet };
    };
    const root = new T.Group(), all = [duck('#fdfdf8', '#dfe6ea', 1.5), ...[0, 1, 2].map(() => duck('#ffd93b', '#f5bb16', 0.78))];
    all.forEach((d) => root.add(d.g));
    return { root, all, dispose() { root.traverse((o) => o.geometry && o.geometry.dispose()); if (root.parent) root.parent.remove(root); } };
  };

  SUT.buildSparks = function (scene) {
    const N = 640, P = new Float32Array(N * 3), C = new Float32Array(N * 4), S = new Float32Array(N), list = Array.from({ length: N }, () => ({ life: 0 })), g = new T.BufferGeometry(); let at = 0;
    g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('tint', new T.BufferAttribute(C, 4)); g.setAttribute('size', new T.BufferAttribute(S, 1));
    const m = new T.ShaderMaterial({
      uniforms: { h: { value: 800 } }, transparent: true, depthWrite: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor,
      vertexShader: 'attribute vec4 tint; attribute float size; varying vec4 c; uniform float h; void main() { c = tint; vec4 p = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * p; gl_PointSize = size * h * projectionMatrix[1][1] * 0.5 / max(0.1, -p.z); }',
      // tint.a über 1 heißt leuchtend: Die Farbe wird dann auf das Bild addiert
      fragmentShader: 'varying vec4 c; void main() { float glow = step(1.0, c.a), a = min(1.0, c.a - glow), d = length(gl_PointCoord - 0.5) * 2.0, k = a * mix(smoothstep(1.0, 0.75, d), pow(max(0.0, 1.0 - d), 1.6) * 1.7, glow); if (k < 0.01) discard; gl_FragColor = vec4(c.rgb * k, k * (1.0 - glow * 0.85)); }',
    });
    const pts = new T.Points(g, m); pts.frustumCulled = false; pts.renderOrder = 4; pts.visible = false; scene.add(pts); const col3 = new T.Color();
    return {
      add(o) { const p = list[at]; at = (at + 1) % N; Object.assign(p, { g: 9.8, drag: 0.6, size: 0.08, glow: 0, vx: 0, vy: 0, vz: 0 }, o); p.max = p.life; col3.set(o.c); p.r = col3.r; p.gr = col3.g; p.b = col3.b; pts.visible = true; },
      clear() { list.forEach((p) => (p.life = 0)); },
      tick(dt, h) {
        if (!pts.visible) return; m.uniforms.h.value = h; let any = false;
        list.forEach((p, i) => {
          if (p.life <= 0) { S[i] = 0; return; } p.life -= dt; any = true; p.vy -= p.g * dt; const f = Math.exp(-p.drag * dt); p.vx *= f; p.vz *= f; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; if (p.y < 0.03) { p.y = 0.03; p.vy *= -0.2; p.vx *= 0.6; p.vz *= 0.6; }
          const u = Math.max(0, p.life / p.max); P[i * 3] = p.x; P[i * 3 + 1] = p.y; P[i * 3 + 2] = p.z; S[i] = p.size * (p.glow ? 0.5 + u * 0.7 : 1); C[i * 4] = p.r; C[i * 4 + 1] = p.gr * (p.glow ? 0.45 + u * 0.55 : 1); C[i * 4 + 2] = p.b; C[i * 4 + 3] = Math.min(0.99, u * 2.2) + (p.glow ? 1 : 0);
        });
        pts.visible = any; for (const k in g.attributes) g.attributes[k].needsUpdate = true;
      },
    };
  };
  // Trainerbank mit Dach und fünf Leuten, blickt nach +x
  function dugout(color, z) {
    const dk = SUT.mix(color, '#101c2c', 0.35), out = [part(new T.BoxGeometry(0.08, 1.7, 5.6), dk, { p: [-0.6, 0.85, 0] }), part(new T.BoxGeometry(1.5, 0.08, 5.8), color, { p: [0.05, 1.86, 0], r: [0, 0, 0.13] }), part(new T.BoxGeometry(0.5, 0.1, 5.2), '#33424f', { p: [-0.25, 0.46, 0] })];
    for (const s of [-1, 1]) out.push(part(new T.BoxGeometry(1.1, 1.7, 0.07), dk, { p: [-0.05, 0.85, s * 2.78] }));
    for (let i = 0; i < 5; i++) { const pz = (i - 2) * 1.02, c = i % 2 ? '#26343f' : color, sk = SUT.SKINS[(i * 2 + (z > 0 ? 1 : 0)) % 6]; out.push(part(new T.CylinderGeometry(0.19, 0.24, 0.62, 8), c, { p: [-0.22, 0.82, pz] }), part(sph(0.17, 9, 7), sk, { p: [-0.18, 1.31, pz] }), part(sph(0.18, 9, 5), ['#2b1a12', '#c99a4a', '#14100e'][i % 3], { p: [-0.21, 1.36, pz], s: [1, 0.85, 1] }), part(new T.BoxGeometry(0.5, 0.18, 0.34), '#26343f', { p: [0.1, 0.55, pz] }), part(new T.BoxGeometry(0.16, 0.5, 0.3), '#26343f', { p: [0.3, 0.26, pz] })); }
    out.forEach((q) => q.g.translate(-SUT.FIELD.W - 3.3, 0, z)); return out;
  }
  // Fans: ruhig, mit erhobenen Armen, mit einem Arm (Fähnchen), mit Schal. Weiß nimmt die Farbe der Figur an
  function fans() {
    const legs = part(new T.CylinderGeometry(0.2, 0.2, 0.3, 6, 1, true), '#4a5462', { p: [0, 0.13, 0.02] }), body = part(new T.CylinderGeometry(0.165, 0.235, 0.36, 7, 1, true), '#ffffff', { p: [0, 0.4, 0] }), sh = part(sph(0.18, 7, 3), '#ffffff', { p: [0, 0.56, 0], s: [1.14, 0.55, 0.85] });
    const hand = (x, y, z) => part(sph(0.062, 4, 2), '#f0b48c', { p: [x, y, z] });
    const arm = (s) => [part(new T.CylinderGeometry(0.045, 0.06, 0.38, 5, 1, true), '#ffffff', { p: [s * 0.27, 0.78, 0], r: [0, 0, s * -0.38] }), hand(s * 0.35, 0.99, 0)], down = (s) => [part(new T.CylinderGeometry(0.06, 0.05, 0.34, 5, 1, true), '#e4e4e4', { p: [s * 0.23, 0.42, 0.06], r: [-0.5, 0, s * 0.2] }), hand(s * 0.25, 0.27, 0.15)];
    const scarf = [0, 1, 2, 3, 4, 5].map((i) => part(new T.PlaneGeometry(0.15, 0.16), i % 2 ? '#ffffff' : '#7d7d7d', { p: [(i - 2.5) * 0.15, 1.1 + Math.abs(i - 2.5) * 0.02, 0.05] }));
    const collar = part(new T.TorusGeometry(0.115, 0.04, 3, 7), '#c9c9c9', { p: [0, 0.63, 0], r: [Math.PI / 2, 0, 0] });
    return [[...down(-1), ...down(1), collar], [...arm(-1), ...arm(1)], [...down(-1), ...arm(1)], [...arm(-1), ...arm(1), ...scarf]].map((l) => merge([legs, body, sh, ...l].map((q) => ({ g: q.g.clone(), c: q.c }))));
  }
  // Kopf mit Augen und Mund, dazu vier Frisuren und Mützen
  function fanHead() {
    const dot = (w, h, x, y, z) => part(new T.PlaneGeometry(w, h), '#2a1712', { p: [x, y, z] });
    return merge([part(sph(0.185, 7, 5), '#ffffff', { p: [0, 0.8, 0] }), dot(0.04, 0.062, -0.066, 0.825, 0.18), dot(0.04, 0.062, 0.066, 0.825, 0.18), part(new T.CircleGeometry(0.055, 6, Math.PI, Math.PI), '#7a2a22', { p: [0, 0.755, 0.186] })]);
  }
  function fanHair() {
    const top = (r = 0.2, a = 1.55) => part(new T.SphereGeometry(r, 7, 3, 0, Math.PI * 2, 0, a), '#ffffff', { p: [0, 0.83, -0.022] });
    return [
      [top(), part(sph(0.17, 6, 4), '#f0f0f0', { p: [0, 0.8, -0.05] })],
      [top(0.205, 1.45), part(new T.CylinderGeometry(0.14, 0.15, 0.025, 8, 1, false, -1.35, 2.7), '#d6d6d6', { p: [0, 0.865, 0.1] })],
      [top(), part(new T.CylinderGeometry(0.17, 0.2, 0.32, 7, 1, false), '#f0f0f0', { p: [0, 0.72, -0.07] })],
      [top(0.208, 1.4), part(new T.CylinderGeometry(0.21, 0.208, 0.07, 9, 1, true), '#bcbcbc', { p: [0, 0.87, -0.02] }), part(sph(0.07, 6, 4), '#ffffff', { p: [0, 1.05, -0.02] })],
    ].map(merge);
  }
  function flagGeo() { const g = new T.PlaneGeometry(3, 1.9, 10, 1); g.translate(1.5, 0, 0); return g; }
  SUT.buildStadium = function (scene, homeC, awayC, small, wx = 'abend', level = 0, big = 0, title = '') {
    // big: 1 heißt ausverkauft, 2 heißt Finale mit Choreo und Gästekurve
    const { W, L } = SUT.FIELD, g = new T.Group(), M = 8, dark = (c, k) => SUT.mix(c, '#101c2c', k), strong = SUT.lum(homeC) > 0.86 ? SUT.mix(homeC, '#7fa8c9', 0.35) : homeC;
    const pt = new T.CanvasTexture(SUT.pitchCanvas(homeC, !small, wx === 'schnee')); pt.colorSpace = T.SRGBColorSpace; pt.anisotropy = 8;
    const pitch = new T.Mesh(new T.PlaneGeometry((W + M) * 2, (L + M) * 2), wx === 'regen' ? new T.MeshPhongMaterial({ map: pt, color: '#b4cbbd', specular: '#566a70', shininess: 46 }) : new T.MeshLambertMaterial({ map: pt })); pitch.rotation.x = -Math.PI / 2; pitch.receiveShadow = true; g.add(pitch);
    // Einzelne Halme: von Nahem deutlich, in der Ferne verschwimmen sie von selbst
    const blades = tiled(SUT.bladeCanvas()), deep = wx === 'schnee' ? 0.34 : 0.95;
    pitch.material.onBeforeCompile = (s) => { s.uniforms.blades = { value: blades }; s.fragmentShader = `uniform sampler2D blades;\n${s.fragmentShader}`.replace('#include <map_fragment>', `#include <map_fragment>\n vec2 gp = vMapUv * vec2(${((W + M) * 2).toFixed(1)}, ${((L + M) * 2).toFixed(1)});\n float bl = texture2D(blades, gp * 0.62).r * 0.62 + texture2D(blades, gp.yx * 0.17 + 0.3).r * 0.38 - 0.5;\n diffuseColor.rgb *= 1.0 + bl * ${deep.toFixed(2)}; diffuseColor.r += bl * 0.03;`); };
    const under = new T.Mesh(new T.PlaneGeometry(400, 400), new T.MeshLambertMaterial({ color: wx === 'schnee' ? '#dfe9ee' : '#1c5a37' })); under.rotation.x = -Math.PI / 2; under.position.y = -0.06; g.add(under);
    g.goals = [goalMesh(-1), goalMesh(1)]; g.goals.forEach((x) => g.add(x));
    // Eckfahnen
    g.add(mesh([-1, 1].flatMap((x) => [-1, 1].flatMap((z) => [part(new T.CylinderGeometry(0.035, 0.035, 1.5, 6), '#ffffff', { p: [x * W, 0.75, z * L] }), part(new T.BoxGeometry(0.5, 0.32, 0.02), '#ff4a1c', { p: [x * W - x * 0.27, 1.32, z * L] })]))));
    g.add(mesh([...dugout(strong, -7), ...dugout(awayC, 7)]));
    // Leuchtbanden: laufen langsam weiter
    const leds = [], bt = (n) => { const t = new T.CanvasTexture(SUT.boardCanvas(n, [['#ff4a1c', '#ffffff'], ['#fbfdf7', '#0b3a22'], ['#0b3a22', '#ffffff'], ['#ffc21a', '#0b3a22']])); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; t.wrapS = T.RepeatWrapping; leds.push(t); return new T.MeshBasicMaterial({ map: t }); };
    const m1 = bt(['STRICH UND TOR', SUT.L('ZIEH DEN STRICH'), SUT.L('TOR!'), 'FAIR PLAY']), m2 = bt(['STRICH UND TOR', SUT.L('FLANKE'), SUT.L('TOR!'), 'FAIR PLAY', SUT.L('ZIEH DEN STRICH'), SUT.L('DOPPELPASS')]);
    const board = (w, x, z, ry, m) => { const b = new T.Mesh(new T.PlaneGeometry(w, 1.05), m); b.position.set(x, 0.62, z); b.rotation.y = ry; g.add(b); };
    board(24, -16.4, -L - 4.6, 0, m1); board(24, 16.4, -L - 4.6, 0, m1); board(9, 0, -L - 4.7, 0, bt(['STRICH UND TOR']));
    board((L + 4) * 2, -W - 4.6, 0, Math.PI / 2, m2); board((L + 4) * 2, W + 4.6, 0, -Math.PI / 2, m2);
    // Tribünen in Vereinsfarben, mit Treppen und einem Block für die Gäste
    const rows = small ? 9 : 12, steps = [], seats = [], seatC = ['#8a979f', '#7f8d96'], front = '#c6cfd5', stair = '#e3e8ea', gap = 11.5;
    // Unterrang und Oberrang: dazwischen eine Brüstung mit Leuchtband
    const split = small ? 5 : 7, yr = (i) => 0.9 + i * 0.85 + (i >= split ? 1.1 : 0), gates = [], rails = [];
    const inStair = (v) => Math.abs(((v % gap) + gap * 1.5) % gap - gap / 2) < 0.75;
    steps.push(part(new T.BoxGeometry(0.3, 1.5, L * 2 + 14), dark(strong, 0.2), { p: [-W - 6.6, 0.75, 0] }), part(new T.BoxGeometry(0.3, 1.5, L * 2 + 14), dark(strong, 0.2), { p: [W + 6.6, 0.75, 0] }), part(new T.BoxGeometry(W * 2 + 14, 1.5, 0.3), dark(strong, 0.2), { p: [0, 0.75, -L - 6.6] }));
    // Eingänge mitten in jedem zweiten Block
    const gateRow = split - 3, inGate = (v, i) => i >= gateRow && i <= gateRow + 1 && Math.abs((Math.abs(v) % (gap * 2)) - gap * 1.5) < 1.75;
    for (let i = 0; i < rows; i++) {
      const o = 7.5 + i * 1.35, y = yr(i), c = seatC[i % 2], hw = W + 8 + i * 1.35;
      for (const s of [-1, 1]) {
        steps.push(part(new T.BoxGeometry(1.4, y, L * 2 + 14), c, { p: [s * (W + o), y / 2, 0] }), part(new T.BoxGeometry(0.1, 0.12, L * 2 + 14), front, { p: [s * (W + o - 0.7), y, 0] }));
        for (let z = -Math.floor((L + 6) / gap) * gap; z < L + 6; z += gap) steps.push(part(new T.BoxGeometry(1.42, 0.06, 1.1), stair, { p: [s * (W + o), y + 0.02, z] }));
        for (let z = -L - 5; z < L + 6; z += 0.92) if (!inStair(z) && !inGate(z, i)) seats.push([s * (W + o), y, z + (i % 2) * 0.3, s < 0 ? Math.PI / 2 : -Math.PI / 2, s > 0 && (big > 1 || (z > -L + 4 && z < -L + 17))]);
      }
      steps.push(part(new T.BoxGeometry(hw * 2, y, 1.4), c, { p: [0, y / 2, -L - o] }), part(new T.BoxGeometry(hw * 2, 0.12, 0.1), front, { p: [0, y, -L - o + 0.7] }));
      for (let x = -Math.floor(hw / gap) * gap; x < hw; x += gap) steps.push(part(new T.BoxGeometry(1.1, 0.06, 1.42), stair, { p: [x, y + 0.02, -L - o] }));
      for (let x = -hw + 1; x < hw - 0.5; x += 0.92) if (!inStair(x) && !inGate(x, i)) seats.push([x + (i % 2) * 0.3, y, -L - o, 0, false]);
    }
    // Ein Tor im Rang: dunkler Durchgang mit hellem Rahmen. at rechnet von (entlang, Höhe, Tiefe) in die Welt um
    const sides = [{ ry: 0, at: (v, y, o) => [v, y, -L - o], len: W + 6 }, { ry: Math.PI / 2, at: (v, y, o) => [-W - o, y, v], len: L + 5 }, { ry: -Math.PI / 2, at: (v, y, o) => [W + o, y, v], len: L + 5 }];
    for (const S of sides) {
      const put = (list, w, h, d, color, v, y, o) => list.push(part(new T.BoxGeometry(w, h, d), color, { p: S.at(v, y, o), r: [0, S.ry, 0] })), go = 7.5 + gateRow * 1.35 - 0.7, gy = yr(gateRow);
      for (let v = -gap * 2.5; v <= S.len; v += gap) {
        if (Math.abs(v) > S.len || !inGate(v, gateRow)) continue;
        put(gates, 3, 1.75, 1.9, '#98a4ab', v, gy + 0.87, go + 0.98); put(gates, 2, 1.42, 0.05, '#2c3842', v, gy + 0.71, go); put(gates, 1.5, 1.2, 0.05, '#4d5a64', v, gy + 0.6, go - 0.01); put(gates, 1.1, 0.95, 0.05, '#ffe2a0', v, gy + 0.55, go - 0.02);
        for (let n = 0; n < 3; n++) put(gates, 2 - n * 0.3, 0.1, 0.24 - n * 0.06, '#c9d2d7', v, gy + 0.06 + n * 0.12, go - 0.12); put(gates, 3, 0.32, 0.1, strong, v, gy + 1.62, go - 0.03); put(gates, 3.1, 0.06, 2, '#d5dce0', v, gy + 1.78, go + 0.98); put(rails, 3, 0.05, 0.05, '#eef2f4', v, gy + 2.5, go + 0.05); for (const q of [-1.45, -0.5, 0.5, 1.45]) put(rails, 0.05, 0.7, 0.05, '#eef2f4', v + q, gy + 2.15, go + 0.05);
      }
      // Geländer an den Treppen, immer über eine Stufe
      for (let v = -Math.floor(S.len / gap) * gap; v < S.len; v += gap) for (let i = 1; i < rows; i += small ? 3 : 2) { if (i === split) continue; const o = 7.5 + i * 1.35; put(rails, 0.05, 0.85, 0.05, '#f0d060', v, yr(i) + 0.42, o - 0.5); put(rails, 0.05, 0.05, 1.3, '#f0d060', v, yr(i) + 0.85, o + 0.1); }
      // Brüstung vor dem Oberrang
      const bo = 7.5 + split * 1.35 - 0.8, bw = S.ry ? L * 2 + 14 : (W + bo - 0.4) * 2; put(gates, bw, 1.25, 0.22, dark(strong, 0.1), 0, yr(split) - 0.1, bo); put(rails, bw, 0.06, 0.06, '#eef2f4', 0, yr(split) + 0.72, bo);
      S.band = [bw, bo];
    }
    g.add(mesh([...steps, ...gates, ...rails], false));
    const ribbon = bt(big > 1 ? [title, 'STRICH UND TOR', title] : [SUT.L('TOR!'), 'STRICH UND TOR', SUT.L('ZIEH DEN STRICH')]), rib = ribbon.map;
    for (const S of sides) { const [bw, bo] = S.band, geo = new T.PlaneGeometry(bw, 0.62), uv = geo.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) * bw / 26); const b = new T.Mesh(geo, ribbon); b.position.set(...S.at(0, yr(split) + 0.12, bo - 0.13)); b.rotation.y = S.ry; g.add(b); }
    // Sitzschalen
    const chair = merge([part(new T.BoxGeometry(0.72, 0.46, 0.07), '#ffffff', { p: [0, 0.36, -0.36], r: [-0.12, 0, 0] }), part(new T.BoxGeometry(0.72, 0.07, 0.4), '#d8d8d8', { p: [0, 0.16, -0.17] })]);
    const chairs = new T.InstancedMesh(chair, new T.MeshLambertMaterial({ vertexColors: true }), seats.length), cm = new T.Matrix4(), cc0 = new T.Color(), pat = SUT.colorDist(strong, '#ffffff') > 90 ? '#ffffff' : dark(strong, 0.5);
    seats.forEach((s, i) => { cm.makeRotationY(s[3]); cm.setPosition(s[0], s[1], s[2]); chairs.setMatrixAt(i, cm); const v = s[3] ? s[2] : s[0], row = Math.round((s[1] - 0.9) / 0.85); chairs.setColorAt(i, cc0.set((((v + row * 1.35) % 23) + 23) % 23 < 5 ? pat : strong)); });
    chairs.frustumCulled = false; g.add(chairs);
    // Banner der Fans am Zaun
    const pale = SUT.lum(strong) > 0.6 ? '#15181b' : '#ffffff', bm = [[SUT.L('IMMER WEITER'), strong, pale], [SUT.L('LAUT FÜR EUCH'), pale === '#ffffff' ? '#fbfdf7' : '#15181b', pale === '#ffffff' ? dark(strong, 0.15) : strong], [SUT.L('EIN TEAM'), dark(strong, 0.5), '#ffffff'], [SUT.L('WIR SIND DA'), '#ffc21a', '#0b3a22']].map((a) => { const t = new T.CanvasTexture(SUT.bannerCanvas(...a)); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return new T.MeshLambertMaterial({ map: t }); });
    const cloth = (k, w, x, z, ry) => { const b = new T.Mesh(new T.PlaneGeometry(w, 1.25), bm[k]); b.position.set(x, 1.5, z); b.rotation.y = ry; g.add(b); };
    [[0, 8, -17], [3, 6, -8.5], [1, 8, 0.5], [2, 6, 9.5], [0, 8, 18.5]].forEach(([k, w, x]) => cloth(k, w, x, -L - 6.42, 0));
    [[1, 8, -20], [0, 8, -8], [2, 6, 3], [3, 6, 13], [1, 8, 24]].forEach(([k, w, z]) => { cloth(k, w, -W - 6.42, z, Math.PI / 2); cloth((k + 1) % 4, w, W + 6.42, z, -Math.PI / 2); });
    // Dach mit Trägern und Lichtband, dazu vier Flutlichtmasten
    const top = yr(rows) + 6.6, wall = yr(rows) + 0.7, ox = W + 7.5 + rows * 1.35 + 0.5, zb = -L - ox + W, roofC = wx === 'schnee' ? '#ffffff' : '#f4f6f4', steel = '#5d6f7e';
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
    // Videowand unter dem Dach
    const sy = top - 3.3, sz = zb + 8.2; roof.push(part(new T.BoxGeometry(12.6, 5.1, 0.35), '#26323c', { p: [0, sy, sz - 0.22] }), ...[-4.5, 4.5].map((x) => part(new T.BoxGeometry(0.2, 1.6, 0.2), steel, { p: [x, sy + 3, sz - 0.2] })));
    const sc = SUT.cv(512, 200), st = new T.CanvasTexture(sc); st.colorSpace = T.SRGBColorSpace; st.anisotropy = 4;
    const wall2 = new T.Mesh(new T.PlaneGeometry(12, 4.6), new T.MeshBasicMaterial({ map: st, fog: false })); wall2.position.set(0, sy, sz); g.add(wall2);
    // Blockfahne: rollt sich nach eigenen Toren über einem Block aus
    const tc = SUT.cv(512, 292), tt = new T.CanvasTexture(tc); tt.colorSpace = T.SRGBColorSpace; tt.anisotropy = 4;
    const tifoG = new T.PlaneGeometry(1, 1, 18, 10); tifoG.translate(0, -0.5, 0); const tifoB = tifoG.attributes.position.array.slice();
    const tn = split - 1, tifo = new T.Mesh(tifoG, new T.MeshLambertMaterial({ map: tt, side: T.DoubleSide })), th = Math.hypot(tn * 0.85, tn * 1.35) + 0.6; tifo.position.set(0, yr(tn) + 2.15, -L - 7.5 - tn * 1.35); tifo.rotation.x = -Math.atan2(1.35, 0.85); tifo.scale.set(19, th, 1); tifo.visible = false; g.add(tifo); g.tifo = 0; let tifoT = 6;
    g.unroll = (sec) => { g.tifo = tifoT = sec; g.choreo = big > 1 ? sec : 0; }; g.choreo = 0; g.big = big;
    g.show = (o) => { const k = JSON.stringify([o.text, o.small, o.teams.map((t) => [t.crest, t.kit.c1])]); if (g.shown === k) return; g.shown = k; if (g.crest !== o.teams[0].crest + o.teams[0].kit.c1) { g.crest = o.teams[0].crest + o.teams[0].kit.c1; SUT.drawTifo(tc.getContext('2d'), o.teams[0], big > 1 ? title : ''); tt.needsUpdate = true; } SUT.drawScreen(sc.getContext('2d'), o); st.needsUpdate = true; };
    g.add(mesh(roof, false));
    g.add(new T.Mesh(merge(lit), new T.MeshBasicMaterial({ vertexColors: true, fog: false })));
    const gm = new T.SpriteMaterial({ map: glowTex(), blending: T.AdditiveBlending, depthWrite: false, fog: false, opacity: { nacht: 1, regen: 0.85, tag: 0.3 }[wx] || 0.75, transparent: true });
    for (const [x, y, z, k] of lamps) { const q = new T.Sprite(gm); q.position.set(x, y, z); q.scale.setScalar(k); g.add(q); }
    // Zuschauer: Jeder hüpft in seinem eigenen Takt, dazu läuft ab und zu eine Welle durchs Stadion
    const kinds = fans(), hg = fanHead(), caps = fanHair(), beat = { value: 0 }, joy = { value: 0 }, wave = { value: -9 };
    const r = SUT.prng(11), use = seats.filter(() => r() < (big ? 2 : 1) * (small ? 0.86 + level * 0.028 : 0.92 + level * 0.016)), mat = new T.MeshLambertMaterial({ vertexColors: true });
    mat.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, { beat, joy, wave });
      s.vertexShader = `uniform float beat, joy, wave;\n${s.vertexShader}`.replace('#include <begin_vertex>', `#include <begin_vertex>
        vec3 seat = instanceMatrix[3].xyz; float ph = fract(sin(dot(seat.xz, vec2(12.98, 78.23))) * 437.58), up = smoothstep(0.55, 1.05, transformed.y);
        float hop = max(0.0, sin(beat * (0.85 + ph * 0.3) + ph * 6.28)), ola = exp(-pow((atan(seat.x, 14.0 - seat.z) - wave) * 7.0, 2.0));
        transformed.y += hop * (0.04 + 0.34 * joy) + ola * 0.5; transformed.y *= 1.0 + ola * 0.14;
        transformed.x += sin(beat * 0.5 + ph * 1.4) * (0.05 + 0.12 * joy) * up; transformed.z += sin(beat * 0.31 + ph * 6.28) * 0.04 * up;`);
    };
    g.seats = use; g.crowd = [];
    const penn = merge([part(new T.CylinderGeometry(0.014, 0.014, 0.62, 4, 1, true), '#d9c9a0', { p: [0.37, 1.2, 0] }), part(new T.PlaneGeometry(0.42, 0.27), '#ffffff', { p: [0.585, 1.37, 0] }), part(new T.PlaneGeometry(0.42, 0.27), '#e6e6e6', { p: [0.585, 1.37, -0.01], r: [0, Math.PI, 0] })]);
    const m4 = new T.Matrix4(), q = new T.Quaternion(), up = new T.Vector3(0, 1, 0), c = new T.Color(), hairs = ['#2b1a12', '#4a2c17', '#14100e', '#d3a552', '#8a4a22', '#b9552a'], street = ['#2f6fb5', '#e9edf0', '#36424f', '#f0a93a', '#5aa07a', '#8d5fb0'];
    const lift = (h) => (SUT.lum(h) < 0.16 ? SUT.mix(h, '#6b7f95', 0.25) : h), tone = [homeC, homeC, homeC, homeC, homeC, '#ffffff', dark(homeC, 0.3), SUT.mix(homeC, '#ffffff', 0.35), '#ffffff', homeC, '#ffc21a'].map(lift), guest = [awayC, awayC, awayC, '#ffffff', dark(awayC, 0.3)].map(lift);
    for (let k = 0; k < 4; k++) {
      const list = use.filter((_, i) => i % 4 === k), n = list.length, capg = caps[k], hat = k % 2, a = new T.InstancedMesh(kinds[k], mat, n), b = new T.InstancedMesh(hg, mat, n), d = new T.InstancedMesh(capg, mat, n), gr = new T.Group();
      list.forEach((s, i) => {
        q.setFromAxisAngle(up, s[3] + (r() - 0.5) * 0.5); const kid = r() < 0.13 ? 0.76 : 1, wd = kid * (0.94 + r() * 0.16); m4.compose(new T.Vector3(s[0] + (r() - 0.5) * 0.2, s[1], s[2] + (r() - 0.5) * 0.2), q, new T.Vector3(wd, kid * (0.94 + r() * 0.2), wd));
        a.setMatrixAt(i, m4); b.setMatrixAt(i, m4); d.setMatrixAt(i, m4);
        const T1 = s[4] ? guest : tone; const shirt = r() < 0.13 ? street[Math.floor(r() * 6)] : T1[Math.floor(r() * T1.length)]; a.setColorAt(i, c.set(shirt)); b.setColorAt(i, c.set(SUT.SKINS[Math.floor(r() * 6)])); d.setColorAt(i, c.set(hat ? (r() < 0.7 ? T1[Math.floor(r() * T1.length)] : street[Math.floor(r() * 6)]) : hairs[Math.floor(r() * 6)]));
      });
      // Fähnchen in der erhobenen Hand
      if (k === 2) { const e = new T.InstancedMesh(penn, mat, n), own = SUT.colorDist(homeC, '#ffffff') > 90 ? '#ffffff' : '#ff4a1c'; list.forEach((s, i) => { a.getMatrixAt(i, m4); if (r() > 0.55) m4.scale(new T.Vector3(0, 0, 0)); e.setMatrixAt(i, m4); e.setColorAt(i, c.set(r() < 0.5 ? (s[4] ? awayC : homeC) : s[4] ? '#ffffff' : own)); }); e.frustumCulled = false; gr.add(e); }
      a.frustumCulled = b.frustumCulled = d.frustumCulled = false;
      gr.add(a, b, d); g.add(gr); g.crowd.push(gr);
    }
    // Choreo: Jeder hält eine Farbtafel hoch, eine Welle dreht sie immer wieder auf das zweite Muster um
    const card = { value: 0 }, flip = { value: 0 }; let cards = null;
    if (big > 1) {
      const cg = new T.PlaneGeometry(0.94, 0.8); cg.translate(0, 0.72, 0.3); const B = new Float32Array(seats.length * 3), cmat = new T.MeshLambertMaterial({ side: T.DoubleSide });
      cmat.onBeforeCompile = (s) => {
        Object.assign(s.uniforms, { card, flip });
        s.vertexShader = `attribute vec3 colB; uniform float card, flip;\n${s.vertexShader}`.replace('#include <color_vertex>', `#include <color_vertex>
          vec3 seat = instanceMatrix[3].xyz; float ph = fract(sin(dot(seat.xz, vec2(12.98, 78.23))) * 437.58);
          float turn = clamp(sin(flip - atan(seat.x, 14.0 - seat.z) * 2.2 + seat.y * 0.05) * 5.0 + ph * 0.5, -1.0, 1.0); vColor.xyz = turn > 0.0 ? instanceColor : colB;`)
          .replace('#include <begin_vertex>', `#include <begin_vertex>
          float rise = clamp(card * 1.6 - ph * 0.6, 0.0, 1.0); transformed.x *= 0.12 + 0.88 * abs(turn); transformed.y = (transformed.y - 0.32) * rise + 0.32 - (1.0 - rise) * 0.3 + sin(flip * 2.0 + ph * 6.28) * 0.025; transformed.z += (1.0 - rise) * -0.5;`);
      };
      cards = new T.InstancedMesh(cg, cmat, seats.length); const home2 = SUT.colorDist(homeC, '#ffffff') > 90 ? '#ffffff' : '#1c242c', away2 = SUT.colorDist(awayC, '#ffffff') > 90 ? '#ffffff' : '#1c242c', cb = new T.Color();
      seats.forEach((s, i) => {
        const v = s[3] ? s[2] : s[0], row = Math.round((Math.abs(s[3] ? s[0] : s[2]) - (s[3] ? W : L) - 7.5) / 1.35), m = (a, n) => ((a % n) + n) % n, [c1, c2] = s[4] ? [awayC, away2] : [homeC, home2];
        cm.makeRotationY(s[3]); cm.setPosition(s[0], s[1], s[2]); cards.setMatrixAt(i, cm);
        cards.setColorAt(i, c.set(m(Math.abs(v) + row * 0.92, 7.4) < 3.7 ? c1 : c2)); cb.set(row >= split ? '#ffc21a' : m(Math.floor((v + 60) / 2.76) + Math.floor(row / 2), 2) ? c1 : c2); B.set([cb.r, cb.g, cb.b], i * 3);
      });
      cg.setAttribute('colB', new T.InstancedBufferAttribute(B, 3)); cards.frustumCulled = false; cards.visible = false; g.add(cards);
    }
    // Fahnen im Wind
    const ft = (c1, c2) => { const cc = SUT.cv(96, 60), x = cc.getContext('2d'); x.fillStyle = c1; x.fillRect(0, 0, 96, 60); x.fillStyle = c2; x.beginPath(); x.moveTo(20, 60); x.lineTo(52, 0); x.lineTo(84, 0); x.lineTo(52, 60); x.fill(); const t = new T.CanvasTexture(cc); t.colorSpace = T.SRGBColorSpace; return new T.MeshLambertMaterial({ map: t, side: T.DoubleSide }); };
    const fm = [ft(homeC, SUT.colorDist(homeC, '#ffffff') > 90 ? '#ffffff' : '#ff4a1c'), ft(awayC, SUT.colorDist(awayC, '#ffffff') > 90 ? '#ffffff' : '#0b3a22')], fg = flagGeo(), base = fg.attributes.position.array.slice(), pole = new T.CylinderGeometry(0.04, 0.04, 3.4, 5), pm = new T.MeshLambertMaterial({ color: '#f2efe6' });
    g.flags = [];
    const plant = (x, y, z, k) => { const h = new T.Group(), p = new T.Mesh(pole, pm), f = new T.Mesh(fg, fm[k]); p.position.y = 1.7; f.position.y = 2.6; h.add(p, f); h.position.set(x, y, z); g.add(h); g.flags.push(h); };
    for (const [x, i] of [[-24, 5], [-16.5, 2], [-7, 7], [6, 4], [16.5, 2], [25, 6]]) plant(x, yr(i) + 0.3, -L - 7.5 - i * 1.35, 0);
    for (const [z, i] of [[-22, 3], [-8, 6], [6, 2], [19, 5]]) { plant(-W - 7.5 - i * 1.35, yr(i) + 0.3, z, 0); }
    for (const [z, i] of [[-25, 3], [-19, 6]]) plant(W + 7.5 + i * 1.35, yr(i) + 0.3, z, 1); plant(W + 12, 3.4, 8, 0);
    // Jede Ausbaustufe bringt weitere Fahnen
    for (let n = 0; n < (level + (big ? 3 : 0)) * 3; n++) { const i = 2 + ((n * 5) % 7), y = yr(i) + 0.3, o = 7.5 + i * 1.35; if (n % 3 === 0) plant(-29 + ((n * 17) % 58), y, -L - o, 0); else plant((n % 3 === 1 ? -1 : 1) * (W + o), y, (n % 3 === 1 ? -27 : -5) + ((n * 13) % 30), big > 1 && n % 3 === 2 ? 1 : 0); }
    g.cheer = 0;
    g.animate = (t, dt) => {
      g.cheer = Math.max(0, g.cheer - dt * 0.35); const e = Math.min(1, g.cheer);
      beat.value += dt * (3 + 6.5 * e); joy.value += (e - joy.value) * Math.min(1, dt * 5);
      // La Ola: alle 16 Sekunden einmal herum
      const lap = (t + 9) % 16; wave.value = lap < 4.5 ? -2.4 + (lap / 4.5) * 4.8 : -9;
      if (cards) { g.choreo = Math.max(0, g.choreo - dt); card.value += (Math.min(1, g.choreo) - card.value) * Math.min(1, dt * 3); flip.value += dt * 1.15; cards.visible = card.value > 0.02; }
      g.tifo = Math.max(0, g.tifo - dt); tifo.visible = g.tifo > 0;
      if (tifo.visible) { const k = Math.min(1, (tifoT - g.tifo) * 1.5, g.tifo * 1.8), a = tifoG.attributes.position; tifo.scale.y = Math.max(0.01, th * k * (2 - k)); for (let i = 0; i < a.count; i++) a.setZ(i, 0.18 * Math.sin(t * 5 + tifoB[i * 3] * 9 + tifoB[i * 3 + 1] * 5)); a.needsUpdate = true; }
      const p = fg.attributes.position; for (let i = 0; i < p.count; i++) { const x = base[i * 3]; p.setZ(i, Math.sin(t * 6 - x * 2.4) * 0.16 * x); p.setY(i, base[i * 3 + 1] + Math.sin(t * 5 - x * 1.5) * 0.05 * x); } p.needsUpdate = true;
      g.flags.forEach((h, i) => { h.visible = !(tifo.visible && Math.abs(h.position.x) < 11 && h.position.y < yr(split)); h.rotation.z = Math.sin(t * (1.5 + e * 3) + i * 1.9) * (0.28 + e * 0.2); });
      rib.offset.x = (t * 0.03) % 1; leds.forEach((l) => { if (l !== rib) l.offset.x = (t * 0.008) % 1; });
      g.goals.forEach((q) => { q.hit = Math.max(0, (q.hit || 0) - dt * 0.8); q.net.scale.z = 1 + q.hit * 0.42 * Math.sin((1 - q.hit) * 15 + 0.9); });
    };
    g.dispose = () => { scene.remove(g); g.traverse((o) => { if (o.isSprite) return; if (o.geometry) o.geometry.dispose(); if (o.material && o.material !== vmat) { if (o.material.map) o.material.map.dispose(); o.material.dispose(); } if (o.isInstancedMesh) o.dispose(); }); gm.dispose(); blades.dispose(); };
    scene.add(g);
    return g;
  };
})();
