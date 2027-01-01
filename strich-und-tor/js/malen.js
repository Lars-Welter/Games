// Gezeichnete Flächen: Wappen, Trikotstoff, Bälle, Rasen und Banden (alles auf Canvas, keine Bilddateien).
(function () {
  const SUT = (window.SUT = window.SUT || {});
  const cv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  SUT.cv = cv;

  const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  SUT.rgb = rgb;
  SUT.lum = (h) => { const [r, g, b] = rgb(h); return (r * 0.299 + g * 0.587 + b * 0.114) / 255; };
  SUT.mix = (a, b, t) => { const p = rgb(a), q = rgb(b); return '#' + p.map((v, i) => Math.round(v + (q[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
  SUT.colorDist = (a, b) => { const p = rgb(a), q = rgb(b); return Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]); };

  // ---------- Wappen ----------
  function shapePath(g, id) { // in einem Feld von 100 x 100
    g.beginPath();
    if (id === 'kreis') g.arc(50, 50, 44, 0, 7);
    else if (id === 'raute') { g.moveTo(50, 3); g.quadraticCurveTo(76, 20, 95, 50); g.quadraticCurveTo(76, 80, 50, 97); g.quadraticCurveTo(24, 80, 5, 50); g.quadraticCurveTo(24, 20, 50, 3); }
    else if (id === 'sechs') { for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2 - Math.PI / 2; g.lineTo(50 + Math.cos(a) * 47, 50 + Math.sin(a) * 47); } g.closePath(); }
    else if (id === 'banner') { g.moveTo(12, 6); g.lineTo(88, 6); g.lineTo(88, 94); g.lineTo(50, 76); g.lineTo(12, 94); g.closePath(); }
    else if (id === 'spitz') { g.moveTo(50, 4); g.quadraticCurveTo(66, 16, 90, 14); g.quadraticCurveTo(94, 62, 50, 97); g.quadraticCurveTo(6, 62, 10, 14); g.quadraticCurveTo(34, 16, 50, 4); }
    else { g.moveTo(9, 7); g.lineTo(91, 7); g.lineTo(91, 48); g.quadraticCurveTo(90, 80, 50, 97); g.quadraticCurveTo(10, 80, 9, 48); g.closePath(); }
  }
  function symbolPath(g, id) { // um 0,0 mit Radius etwa 1
    g.beginPath();
    if (id === 'stern') { for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2 - Math.PI / 2, r = i % 2 ? 0.43 : 1; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); }
    else if (id === 'blitz') { [[0.25, -1], [-0.6, 0.18], [-0.05, 0.18], [-0.28, 1], [0.6, -0.25], [0.05, -0.25]].forEach((p) => g.lineTo(p[0], p[1])); g.closePath(); }
    else if (id === 'krone') { [[-0.95, 0.65], [-0.95, -0.45], [-0.45, 0.05], [0, -0.8], [0.45, 0.05], [0.95, -0.45], [0.95, 0.65]].forEach((p) => g.lineTo(p[0], p[1])); g.closePath(); }
    else if (id === 'flamme') { g.moveTo(0.05, -1); g.bezierCurveTo(0.15, -0.45, 0.8, -0.15, 0.7, 0.4); g.bezierCurveTo(0.62, 0.85, 0.3, 1, 0, 1); g.bezierCurveTo(-0.4, 1, -0.75, 0.75, -0.7, 0.3); g.bezierCurveTo(-0.67, 0, -0.45, -0.15, -0.38, -0.45); g.bezierCurveTo(-0.2, -0.3, -0.12, -0.15, -0.1, 0); g.bezierCurveTo(0.1, -0.3, 0.12, -0.65, 0.05, -1); }
    else if (id === 'berg') { [[-1, 0.7], [-0.35, -0.55], [-0.05, 0], [0.3, -0.85], [1, 0.7]].forEach((p) => g.lineTo(p[0], p[1])); g.closePath(); }
    else if (id === 'herz') { g.moveTo(0, 0.95); g.bezierCurveTo(-1.5, -0.1, -0.75, -1.15, 0, -0.45); g.bezierCurveTo(0.75, -1.15, 1.5, -0.1, 0, 0.95); }
  }
  SUT.drawCrest = function (g, crest, x, y, size, short) {
    const { c1, c2, cs } = crest;
    g.save(); g.translate(x, y); g.scale(size / 100, size / 100);
    g.save(); shapePath(g, crest.shape); g.clip();
    g.fillStyle = c1; g.fillRect(0, 0, 100, 100); g.fillStyle = c2;
    if (crest.pattern === 'halb') g.fillRect(50, 0, 50, 100);
    if (crest.pattern === 'streifen') for (let i = 0; i < 3; i++) g.fillRect(18 + i * 26, 0, 13, 100);
    if (crest.pattern === 'schraeg') { g.beginPath(); g.moveTo(0, 62); g.lineTo(62, 0); g.lineTo(100, 0); g.lineTo(100, 38); g.lineTo(38, 100); g.lineTo(0, 100); g.fill(); }
    if (crest.pattern === 'viertel') { g.fillRect(50, 0, 50, 50); g.fillRect(0, 50, 50, 50); }
    if (crest.pattern === 'balken') g.fillRect(0, 0, 100, 30);
    // Lichtkante links oben, Schatten rechts unten
    g.fillStyle = 'rgba(255,255,255,.14)'; g.beginPath(); g.moveTo(0, 0); g.lineTo(100, 0); g.lineTo(0, 100); g.fill();
    g.restore();
    shapePath(g, crest.shape); g.lineJoin = 'round';
    g.lineWidth = 9; g.strokeStyle = '#fff'; g.stroke();
    g.lineWidth = 4; g.strokeStyle = SUT.mix(SUT.lum(c1) > 0.8 ? c2 : c1, '#000000', 0.55); g.stroke();
    g.translate(50, crest.shape === 'banner' ? 42 : 49);
    const ink = SUT.mix(SUT.lum(cs) > 0.55 ? '#10181c' : '#ffffff', cs, 0.05);
    if (crest.symbol === 'text') {
      const n = (short || '?').length;
      g.font = `${n > 2 ? 34 : 46}px "Changa One", sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.lineWidth = 7; g.strokeStyle = ink; g.strokeText(short, 0, 3); g.fillStyle = cs; g.fillText(short, 0, 3);
    } else {
      g.scale(25, 25); g.lineJoin = 'round';
      if (crest.symbol === 'ball') {
        g.beginPath(); g.arc(0, 0, 1, 0, 7); g.lineWidth = 0.24; g.strokeStyle = ink; g.stroke(); g.fillStyle = cs; g.fill();
        g.fillStyle = ink; const pent = (px, py, r, o) => { g.beginPath(); for (let i = 0; i < 5; i++) { const a = o + (i / 5) * Math.PI * 2; g.lineTo(px + Math.cos(a) * r, py + Math.sin(a) * r); } g.fill(); };
        g.save(); g.beginPath(); g.arc(0, 0, 1, 0, 7); g.clip(); pent(0, 0, 0.36, -Math.PI / 2);
        for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + (i / 5) * Math.PI * 2; pent(Math.cos(a), Math.sin(a), 0.33, a + Math.PI); g.lineWidth = 0.08; g.beginPath(); g.moveTo(Math.cos(a) * 0.3, Math.sin(a) * 0.3); g.lineTo(Math.cos(a) * 0.8, Math.sin(a) * 0.8); g.stroke(); }
        g.restore();
      } else if (crest.symbol === 'anker') {
        const a = (w, c) => { g.lineWidth = w; g.strokeStyle = c; g.lineCap = 'round'; g.beginPath(); g.arc(0, -0.72, 0.2, 0, 7); g.moveTo(0, -0.5); g.lineTo(0, 0.85); g.moveTo(-0.4, -0.22); g.lineTo(0.4, -0.22); g.moveTo(-0.8, 0.2); g.quadraticCurveTo(-0.65, 0.88, 0, 0.88); g.quadraticCurveTo(0.65, 0.88, 0.8, 0.2); g.stroke(); };
        a(0.5, ink); a(0.24, cs);
      } else { symbolPath(g, crest.symbol); g.lineWidth = 0.24; g.strokeStyle = ink; g.stroke(); g.fillStyle = cs; g.fill(); }
    }
    g.restore();
  };
  SUT.crestCanvas = function (team, size) {
    const c = cv(size, size); SUT.drawCrest(c.getContext('2d'), team.crest, size * 0.04, size * 0.04, size * 0.92, team.short); return c;
  };

  // ---------- Trikot ----------
  // w x h ist der abgewickelte Stoff: Mitte = Brust, linker und rechter Rand = Rücken.
  SUT.drawKit = function (g, kit, w, h) {
    const { design, c1, c2 } = kit;
    g.fillStyle = c1; g.fillRect(0, 0, w, h); g.fillStyle = c2;
    if (design === 'streifen') { const n = 14, s = w / n; for (let i = 0; i < n; i += 2) g.fillRect(i * s - s / 2 + s, 0, s, h); }
    if (design === 'nadel') { const n = 28, s = w / n; for (let i = 0; i < n; i++) g.fillRect(i * s + s * 0.42, 0, s * 0.16, h); }
    if (design === 'ringe') for (let i = 0; i < 4; i++) g.fillRect(0, h * (0.14 + i * 0.25), w, h * 0.125);
    if (design === 'haelften') g.fillRect(w * 0.5, 0, w * 0.5, h);
    if (design === 'schaerpe') for (const o of [0, 0.5]) { g.beginPath(); g.moveTo(w * (o + 0.28), 0); g.lineTo(w * (o + 0.38), 0); g.lineTo(w * (o + 0.72), h); g.lineTo(w * (o + 0.6), h); g.fill(); g.beginPath(); g.moveTo(w * (o - 0.72), 0); g.lineTo(w * (o - 0.62), 0); g.lineTo(w * (o - 0.28), h); g.lineTo(w * (o - 0.4), h); g.fill(); }
    if (design === 'karo') { const n = 12, s = w / n; for (let i = 0; i < n; i++) for (let j = 0; j < h / s + 1; j++) if ((i + j) % 2) g.fillRect(i * s, j * s, s, s); }
    if (design === 'verlauf') { const l = g.createLinearGradient(0, h * 0.15, 0, h * 0.95); l.addColorStop(0, c1); l.addColorStop(1, c2); g.fillStyle = l; g.fillRect(0, 0, w, h); }
    if (design === 'zacken') { const n = 8, s = w / n; for (const y of [0.42, 0.72]) { g.beginPath(); g.moveTo(0, h * y); for (let i = 0; i < n; i++) { g.lineTo((i + 0.5) * s, h * (y - 0.2)); g.lineTo((i + 1) * s, h * y); } g.lineTo(w, h * (y + 0.13)); for (let i = n; i > 0; i--) { g.lineTo((i - 0.5) * s, h * (y - 0.07)); g.lineTo((i - 1) * s, h * (y + 0.13)); } g.fill(); } }
    if (design === 'brust') g.fillRect(0, h * 0.34, w, h * 0.24);
    if (design === 'kreuz') { g.fillRect(0, h * 0.36, w, h * 0.16); g.fillRect(w * 0.5 - w * 0.03, 0, w * 0.06, h); g.fillRect(-w * 0.03, 0, w * 0.06, h); g.fillRect(w * 0.97, 0, w * 0.06, h); }
    if (design === 'punkte') { const n = 14, s = w / n; for (let i = 0; i < n; i++) for (let j = 0; j < 7; j++) { g.beginPath(); g.arc((i + (j % 2) / 2 + 0.25) * s, (j + 0.5) * s, s * 0.2, 0, 7); g.fill(); } }
  };
  SUT.numberColor = function (kit) {
    const base = ['uni', 'schaerpe', 'nadel', 'punkte', 'brust'].includes(kit.design) ? kit.c1 : SUT.mix(kit.c1, kit.c2, 0.5);
    return SUT.lum(base) > 0.55 ? ['#14181b', '#ffffff'] : ['#ffffff', '#14181b'];
  };
  SUT.shirtCanvas = function (team, number, keeper) {
    const w = 512, h = 256, c = cv(w, h), g = c.getContext('2d');
    const kit = keeper || team.kit;
    SUT.drawKit(g, kit, w, h);
    const [ink, rim] = SUT.numberColor(kit);
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
    g.font = '132px "Changa One", sans-serif'; g.lineWidth = 14; g.strokeStyle = rim; g.fillStyle = ink;
    for (const x of [0, w]) { g.strokeText(number, x, h * 0.5); g.fillText(number, x, h * 0.5); }
    g.font = '46px "Changa One", sans-serif'; g.lineWidth = 7;
    g.strokeText(number, w * 0.5 - 38, h * 0.36); g.fillText(number, w * 0.5 - 38, h * 0.36);
    SUT.drawCrest(g, team.crest, w * 0.5 + 14, h * 0.24, 54, team.short);
    // Stoff: Falten, Schatten unter den Armen, abgesetzter Saum
    const fold = (x0, y0, x1, y1, bx, d) => { for (const [o, st] of [[0, 'rgba(0,0,0,.05)'], [3, 'rgba(255,255,255,.08)']]) { g.beginPath(); g.moveTo(x0 + o, y0 + o); g.quadraticCurveTo((x0 + x1) / 2 + bx + o, (y0 + y1) / 2 + o, x1 + o, y1 + o); g.lineWidth = d; g.lineCap = 'round'; g.strokeStyle = st; g.stroke(); } };
    for (const s of [-1, 1]) for (const m of [0, 256, 512]) { fold(m + s * 104, 92, m + s * 62, 122, s * 8, 5); fold(m + s * 100, 214, m + s * 58, 190, 0, 5); fold(m + s * 92, 160, m + s * 66, 172, 0, 3); }
    for (const x of [128, 384]) { const l = g.createRadialGradient(x, 70, 4, x, 90, 62); l.addColorStop(0, 'rgba(0,0,0,.24)'); l.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = l; g.fillRect(x - 64, 20, 128, 140); }
    g.fillStyle = 'rgba(0,0,0,.14)'; g.fillRect(0, h - 15, w, 2); g.fillStyle = 'rgba(0,0,0,.08)'; g.fillRect(0, h - 13, w, 13);
    return c;
  };
  // Flache Trikotansicht für Menüs
  SUT.jerseyIcon = function (kit, size) {
    const c = cv(size, size), g = c.getContext('2d'), s = size / 100;
    g.scale(s, s);
    const body = () => { g.beginPath(); g.moveTo(36, 10); g.quadraticCurveTo(50, 20, 64, 10); g.lineTo(80, 17); g.lineTo(97, 42); g.lineTo(82, 52); g.lineTo(75, 43); g.lineTo(75, 92); g.lineTo(25, 92); g.lineTo(25, 43); g.lineTo(18, 52); g.lineTo(3, 42); g.lineTo(20, 17); g.closePath(); };
    g.save(); body(); g.clip();
    g.save(); g.translate(-50, 6); SUT.drawKit(g, kit, 200, 90); g.restore();
    g.fillStyle = SUT.sleeveColor(kit); g.beginPath(); g.moveTo(24, 14); g.lineTo(25, 43); g.lineTo(18, 54); g.lineTo(0, 44); g.lineTo(18, 12); g.fill(); g.beginPath(); g.moveTo(76, 14); g.lineTo(75, 43); g.lineTo(82, 54); g.lineTo(100, 44); g.lineTo(82, 12); g.fill();
    g.fillStyle = 'rgba(0,0,0,.12)'; g.fillRect(66, 20, 9, 80);
    g.restore(); body(); g.lineWidth = 2.5; g.lineJoin = 'round'; g.strokeStyle = 'rgba(8,30,18,.75)'; g.stroke();
    return c;
  };
  SUT.sleeveColor = (kit) => (['schaerpe', 'streifen', 'karo', 'zacken', 'kreuz', 'punkte', 'brust'].includes(kit.design) ? kit.c2 : kit.c1);

  // ---------- Bälle: Farbe für jeden Punkt der Kugel ----------
  const PHI = (1 + Math.sqrt(5)) / 2, ICO = [];
  for (const a of [-1, 1]) for (const b of [-PHI, PHI]) ICO.push([0, a, b], [a, b, 0], [b, 0, a]);
  ICO.forEach((v) => { const l = Math.hypot(...v); v[0] /= l; v[1] /= l; v[2] /= l; });
  const near2 = (x, y, z) => { let a = -2, b = -2; for (const v of ICO) { const d = v[0] * x + v[1] * y + v[2] * z; if (d > a) { b = a; a = d; } else if (d > b) b = d; } return [a, a - b]; };
  const H = (h) => rgb(h);
  const PAINT = {
    klassik: (x, y, z) => { const [a, e] = near2(x, y, z); return a > 0.93 ? H('#17191c') : e < 0.02 && a < 0.93 ? H('#9aa1a6') : H('#ffffff'); },
    winter: (x, y, z) => { const [a, e] = near2(x, y, z); return a > 0.93 ? H('#1c2a8a') : e < 0.022 ? H('#a33a00') : H('#ff7a1a'); },
    sterne: (x, y, z) => { let m = -2, v0; for (const v of ICO) { const d = v[0] * x + v[1] * y + v[2] * z; if (d > m) { m = d; v0 = v; } } const u = Math.abs(v0[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0]; const ax = [u[1] * v0[2] - u[2] * v0[1], u[2] * v0[0] - u[0] * v0[2], u[0] * v0[1] - u[1] * v0[0]]; const l = Math.hypot(...ax); const p = (ax[0] * x + ax[1] * y + ax[2] * z) / l; const by = [v0[1] * ax[2] - v0[2] * ax[1], v0[2] * ax[0] - v0[0] * ax[2], v0[0] * ax[1] - v0[1] * ax[0]]; const q = (by[0] * x + by[1] * y + by[2] * z) / l; const r = Math.hypot(p, q), t = Math.atan2(q, p), k = Math.abs((((t / (Math.PI * 2)) * 5) % 1 + 1) % 1 - 0.5) * 2; return r < 0.17 + 0.23 * k * k ? H('#1f4fd8') : H('#ffffff'); },
    wirbel: (x, y, z) => { const t = Math.atan2(z, x) + y * 1.8; const k = ((t / (Math.PI * 2)) * 6 + 60) % 2; return k < 1 ? H('#17b3b0') : k < 1.12 ? H('#15181b') : H('#ffffff'); },
    feuer: (x, y, z) => { const n = Math.sin(x * 5 + y * 3) * 0.3 + Math.sin(z * 7 - y * 4) * 0.25 + Math.sin((x + z) * 11) * 0.12 + y * 0.7; return n > 0.45 ? H('#ffe14a') : n > 0.05 ? H('#ff8a14') : n > -0.4 ? H('#e0261b') : H('#5c0f12'); },
    melone: (x, y, z) => { const t = Math.atan2(z, x) * 7 + Math.sin(y * 9) * 0.7, s = Math.sin(t); return s > 0.25 ? H('#1d7a34') : s > -0.2 ? H('#3fae4a') : H('#8fda62'); },
    erde: (x, y, z) => { const n = Math.sin(x * 3.1 + 1) * Math.cos(z * 2.7) + Math.sin(y * 4 + x * 2.2) * 0.6 + Math.sin(z * 6 + y * 5) * 0.28; return Math.abs(y) > 0.86 ? H('#ffffff') : n > 0.38 ? H('#3da24a') : n > 0.3 ? H('#e8d391') : H('#1d6fd0'); },
    kaese: (x, y, z) => { let m = -2; for (const [a, c, e, r] of [[0.6, 0.5, 0.62, 0.95], [-0.5, 0.1, 0.86, 0.93], [0.2, -0.75, 0.63, 0.96], [0.9, -0.2, -0.4, 0.94], [-0.8, 0.5, -0.33, 0.95], [-0.3, -0.6, -0.74, 0.93], [0.25, 0.7, -0.67, 0.95], [-0.75, -0.62, 0.22, 0.965], [0.05, 0.98, 0.18, 0.97], [0.45, -0.1, 0.89, 0.975]]) m = Math.max(m, (x * a + y * c + z * e) - r); return m > 0.012 ? H('#d99a12') : m > 0 ? H('#b97a08') : H('#ffd84a'); },
    auge: (x, y, z) => { const d = z * 0.94 + y * 0.28 + x * 0.2, v = Math.sin(Math.atan2(y, x) * 9 + d * 6); return d > 0.95 ? H('#111417') : d > 0.8 ? (Math.sin(Math.atan2(y - 0.28, x - 0.2) * 24) > 0.3 ? H('#1f6fe0') : H('#3f9bff')) : d > 0.775 ? H('#123a7a') : d < 0.35 && v > 0.975 ? H('#e2574c') : H('#fdfdf8'); },
    gold: (x, y, z) => { const [a, e] = near2(x, y, z); return a > 0.93 ? H('#b97a08') : e < 0.02 ? H('#8d5a00') : H('#ffd23c'); },
  };
  SUT.ballCanvas = function (id) {
    const w = 512, h = 256, c = cv(w, h), g = c.getContext('2d'), im = g.createImageData(w, h), f = PAINT[id] || PAINT.klassik;
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const th = ((j + 0.5) / h) * Math.PI, ph = ((i + 0.5) / w) * Math.PI * 2;
      const q = f(-Math.cos(ph) * Math.sin(th), Math.cos(th), Math.sin(ph) * Math.sin(th)), k = (j * w + i) * 4;
      im.data[k] = q[0]; im.data[k + 1] = q[1]; im.data[k + 2] = q[2]; im.data[k + 3] = 255;
    }
    g.putImageData(im, 0, 0); return c;
  };
  SUT.ballIcon = function (id, size) {
    const c = cv(size, size), g = c.getContext('2d'), im = g.createImageData(size, size), f = PAINT[id];
    const S = 2;
    for (let j = 0; j < size; j++) for (let i = 0; i < size; i++) {
      let R = 0, G = 0, B = 0, A = 0;
      for (let sy = 0; sy < S; sy++) for (let sx = 0; sx < S; sx++) {
        const x = ((i + (sx + 0.5) / S) / size) * 2 - 1, y = 1 - ((j + (sy + 0.5) / S) / size) * 2, r = (x * x + y * y) / 0.92;
        if (r > 1) continue;
        const z = Math.sqrt(1 - r), sh = Math.min(1.06, Math.max(0.42, 0.66 + 0.42 * (-0.45 * x + 0.65 * y + 0.6 * z)));
        const a = 0.35, yy = y * Math.cos(a) - z * Math.sin(a), zz = y * Math.sin(a) + z * Math.cos(a), q = f(x, yy, zz);
        R += q[0] * sh; G += q[1] * sh; B += q[2] * sh; A++;
      }
      const k = (j * size + i) * 4;
      if (A) { im.data[k] = R / A; im.data[k + 1] = G / A; im.data[k + 2] = B / A; im.data[k + 3] = (A / (S * S)) * 255; }
    }
    g.putImageData(im, 0, 0); return c;
  };

  // Halme von oben als Graustufen, mittelgrau im Schnitt. Kachelt nahtlos und liegt im Shader über dem Rasen
  SUT.bladeCanvas = function () {
    const S = 256, c = cv(S, S), g = c.getContext('2d'), r = SUT.prng(9); g.fillStyle = '#808080'; g.fillRect(0, 0, S, S); g.lineCap = 'round';
    for (let i = 0; i < 2600; i++) {
      const x = r() * S, y = r() * S, a = -1.57 + (r() - 0.5) * 1.5, l = 7 + r() * 15, b = (r() - 0.5) * 7, up = i / 2600, v = r() < 0.5 ? 40 + up * 50 : 150 + up * 90;
      g.strokeStyle = `rgba(${v | 0},${v | 0},${v | 0},.6)`; g.lineWidth = 1.1 + r() * 1.3;
      for (const ox of [-S, 0, S]) for (const oy of [-S, 0, S]) { if (x + ox < -25 || x + ox > S + 25 || y + oy < -25 || y + oy > S + 25) continue; g.beginPath(); g.moveTo(x + ox, y + oy); g.quadraticCurveTo(x + ox + Math.cos(a) * l * 0.5 + b, y + oy + Math.sin(a) * l * 0.5, x + ox + Math.cos(a) * l, y + oy + Math.sin(a) * l); g.stroke(); }
    }
    return c;
  };
  // Tornetz: eine Masche mit Knoten
  SUT.netCanvas = function () {
    const S = 64, c = cv(S, S), g = c.getContext('2d'); g.strokeStyle = '#fff'; g.lineWidth = 5.5; g.beginPath(); g.moveTo(S / 2, 0); g.lineTo(S / 2, S); g.moveTo(0, S / 2); g.lineTo(S, S / 2); g.stroke();
    g.fillStyle = '#fff'; g.beginPath(); g.arc(S / 2, S / 2, 6, 0, 7); g.fill(); return c;
  };
  // Banner der Fans am Zaun
  SUT.bannerCanvas = function (text, c1, c2) {
    const c = cv(512, 96), g = c.getContext('2d'); g.fillStyle = c1; g.fillRect(0, 0, 512, 96); g.fillStyle = c2; g.fillRect(0, 7, 512, 6); g.fillRect(0, 83, 512, 6);
    g.font = '58px "Changa One", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, 256, 52, 480);
    for (let i = 0; i < 12; i++) { const l = g.createLinearGradient(i * 43, 0, i * 43 + 43, 0); l.addColorStop(0, 'rgba(0,0,0,.10)'); l.addColorStop(0.5, 'rgba(255,255,255,.09)'); l.addColorStop(1, 'rgba(0,0,0,.10)'); g.fillStyle = l; g.fillRect(i * 43, 0, 43, 96); }
    return c;
  };
  // Blockfahne mit großem Wappen auf Streifen
  SUT.drawTifo = function (g, team, title = '') {
    const w = g.canvas.width, h = g.canvas.height, { c1, c2 } = team.kit, d = SUT.colorDist(c1, c2) > 60 ? c2 : '#ffffff'; g.fillStyle = c1; g.fillRect(0, 0, w, h); g.fillStyle = d;
    for (let i = 0; i < 9; i++) { const a = -Math.PI / 2 + (i - 4) * 0.35 * 1.02; g.beginPath(); g.moveTo(w / 2, h * 0.62); g.arc(w / 2, h * 0.62, w, a - 0.085, a + 0.085); g.fill(); }
    g.fillStyle = c1; g.beginPath(); g.arc(w / 2, h / 2, h * 0.46, 0, 7); g.fill(); g.lineWidth = 9; g.strokeStyle = d; g.stroke(); g.strokeRect(5, 5, w - 10, h - 10); const q = title ? 0.58 : 0.7; g.drawImage(SUT.crestCanvas(team, 256), w / 2 - (h * q) / 2, title ? h * 0.06 : h * 0.15, h * q, h * q);
    if (!title) return;
    // Zum Finale: zwei Pokale und ein Schriftband
    for (const x of [w * 0.15, w * 0.85]) {
      g.save(); g.translate(x, h * 0.4); g.scale(h / 300, h / 300); g.lineWidth = 7; g.strokeStyle = '#7a4b00'; g.lineJoin = 'round'; const gold = g.createLinearGradient(-45, 0, 45, 0); gold.addColorStop(0, '#ffb400'); gold.addColorStop(0.45, '#fff0a8'); gold.addColorStop(1, '#f0a000');
      for (const m of [-1, 1]) { g.beginPath(); g.arc(m * 44, -38, 21, 0, 7); g.lineWidth = 17; g.strokeStyle = '#7a4b00'; g.stroke(); g.lineWidth = 8; g.strokeStyle = '#ffc21a'; g.stroke(); } g.lineWidth = 7; g.strokeStyle = '#7a4b00';
      g.fillStyle = gold; g.beginPath(); g.moveTo(-47, -78); g.lineTo(47, -78); g.bezierCurveTo(47, -10, 26, 6, 9, 14); g.lineTo(9, 40); g.lineTo(34, 58); g.lineTo(-34, 58); g.lineTo(-9, 40); g.lineTo(-9, 14); g.bezierCurveTo(-26, 6, -47, -10, -47, -78); g.stroke(); g.fill(); g.restore();
    }
    g.fillStyle = '#ffc21a'; g.fillRect(0, h * 0.7, w, h * 0.24); g.fillStyle = '#0b3a22'; g.fillRect(0, h * 0.7, w, 5); g.fillRect(0, h * 0.94 - 5, w, 5); g.font = `${Math.round(h * 0.22)}px "Changa One", sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(title, w / 2, h * 0.835, w - 40);
  };
  // Videowand: Wappen, Spielstand oder Vereinsname
  SUT.drawScreen = function (g, o) {
    const w = g.canvas.width, h = g.canvas.height, l = g.createLinearGradient(0, 0, 0, h); l.addColorStop(0, '#0d3550'); l.addColorStop(1, '#061a2b'); g.fillStyle = l; g.fillRect(0, 0, w, h);
    g.save(); g.globalAlpha = 0.5; for (const [i, t] of o.teams.entries()) { g.fillStyle = t.kit.c1; g.beginPath(); const s = i ? 1 : -1, x = i || o.teams.length < 2 ? w : 0; if (o.teams.length < 2) { g.moveTo(w * 0.62, 0); g.lineTo(w, 0); g.lineTo(w, h); g.lineTo(w * 0.46, h); } else { g.moveTo(x, 0); g.lineTo(w / 2 + s * w * 0.2, 0); g.lineTo(w / 2 + s * w * 0.3, h); g.lineTo(x, h); } g.fill(); } g.restore();
    g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle';
    if (o.teams.length > 1) {
      o.teams.forEach((t, i) => g.drawImage(SUT.crestCanvas(t, 128), i ? w - 134 : 14, h / 2 - 60, 120, 120));
      g.font = `${o.big ? 112 : 104}px "Changa One", sans-serif`; g.fillText(o.text, w / 2, o.small ? h * 0.43 : h * 0.53, w - 270); if (o.small) { g.font = '34px "Changa One", sans-serif'; g.fillStyle = '#ffd23c'; g.fillText(o.small, w / 2, h * 0.84, w - 250); }
    } else { g.drawImage(SUT.crestCanvas(o.teams[0], 128), 20, h / 2 - 66, 132, 132); g.font = '66px "Changa One", sans-serif'; g.fillText(o.text, w / 2 + 76, h * 0.53, w - 190); }
    // feine Zeilen wie bei echten Leuchtdioden
    g.fillStyle = 'rgba(0,10,20,.2)'; for (let y = 0; y < h; y += 4) g.fillRect(0, y, w, 1.5);
  };

  // ---------- Rasen mit Linien ----------
  // Der Rasen wird einmal gemalt, danach kommt nur noch der Rand in Vereinsfarbe dazu
  const LAWN = {};
  SUT.pitchCanvas = function (color, big, snow) {
    const { W, L } = SUT.FIELD, s = big ? 30 : 22, key = s + (snow ? 's' : ''); if (snow) delete LAWN[s]; else delete LAWN[s + 's']; // nur ein großer Rasen im Speicher
    const base = (LAWN[key] = LAWN[key] || lawn(s, snow)), c = cv(base.width, base.height), g = c.getContext('2d');
    g.drawImage(base, 0, 0); g.strokeStyle = color || '#ff4a1c'; g.globalAlpha = 0.8; g.lineWidth = 0.34 * s; g.strokeRect(5.9 * s, 5.9 * s, (W + 2.1) * 2 * s, (L + 2.1) * 2 * s);
    return c;
  };
  function lawn(s, snow) {
    const { W, L } = SUT.FIELD, mx = 8, mz = 8, w = (W + mx) * 2 * s, h = (L + mz) * 2 * s, c = cv(w, h), g = c.getContext('2d');
    const X = (x) => (x + W + mx) * s, Z = (z) => (z + L + mz) * s, r = SUT.prng(4);
    g.fillStyle = '#1f7a35'; g.fillRect(0, 0, w, h);
    // Mähmuster: Bahnen quer und längs ergeben ein Karo
    const nz = 16, nx = 10, x0 = X(-W - 1.6), y0 = Z(-L - 1.6), pw = (W + 1.6) * 2 * s, ph = (L + 1.6) * 2 * s;
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { g.fillStyle = [['#2f9a40', '#37a548'], ['#3eae4c', '#48b955']][j % 2][i % 2]; g.fillRect(x0 + (i * pw) / nx, y0 + (j * ph) / nz, pw / nx + 1, ph / nz + 1); }
    // Halme und hellere, dunklere Flecken
    for (let i = 0; i < 90; i++) { const x = r() * w, y = r() * h, q = (2 + r() * 5) * s, l = g.createRadialGradient(x, y, 0, x, y, q); l.addColorStop(0, r() < 0.5 ? 'rgba(214,240,110,.10)' : 'rgba(4,60,40,.10)'); l.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = l; g.fillRect(x - q, y - q, q * 2, q * 2); }
    for (let i = 0; i < 42000; i++) { g.fillStyle = r() < 0.5 ? 'rgba(6,62,24,.13)' : 'rgba(222,255,150,.10)'; g.fillRect(r() * w, r() * h, 1.6, 3 + r() * 5); }
    // zu den Banden hin dunkler
    const e = 5 * s; for (const [gx0, gy0, gx1, gy1, a0, a1, a2, a3] of [[0, 0, e, 0, 0, 0, e, h], [w, 0, w - e, 0, w - e, 0, e, h], [0, 0, 0, e, 0, 0, w, e], [0, h, 0, h - e, 0, h - e, w, e]]) { const l = g.createLinearGradient(gx0, gy0, gx1, gy1); l.addColorStop(0, 'rgba(3,38,30,.62)'); l.addColorStop(1, 'rgba(3,38,30,0)'); g.fillStyle = l; g.fillRect(a0, a1, a2, a3); }
    // Schnee: weiße Decke, durch die an manchen Stellen das Gras schaut, dazu blaue Linien
    if (snow) {
      g.fillStyle = 'rgba(243,248,253,.9)'; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 260; i++) { const x = r() * w, y = r() * h, q = (0.8 + r() * 3.4) * s, l = g.createRadialGradient(x, y, 0, x, y, q); l.addColorStop(0, i % 3 ? 'rgba(255,255,255,.5)' : 'rgba(70,140,84,.3)'); l.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = l; g.fillRect(x - q, y - q, q * 2, q * 2); }
      for (let i = 0; i < 9000; i++) { g.fillStyle = i % 2 ? 'rgba(140,175,200,.22)' : 'rgba(60,130,72,.28)'; g.fillRect(r() * w, r() * h, 2, 2 + r() * 4); }
    }
    g.strokeStyle = g.fillStyle = snow ? '#1f56d8' : '#fbfff4'; g.lineWidth = (snow ? 0.19 : 0.15) * s; g.lineJoin = 'round';
    g.strokeRect(X(-W), Z(-L), W * 2 * s, L * 2 * s);
    g.beginPath(); g.moveTo(X(-W), Z(0)); g.lineTo(X(W), Z(0)); g.stroke();
    g.beginPath(); g.arc(X(0), Z(0), 6.5 * s, 0, 7); g.stroke();
    g.beginPath(); g.arc(X(0), Z(0), 0.24 * s, 0, 7); g.fill();
    for (const d of [-1, 1]) {
      const y = Z(d * L);
      g.strokeRect(X(-11), d < 0 ? y : y - 12 * s, 22 * s, 12 * s);
      g.strokeRect(X(-6.5), d < 0 ? y : y - 4.5 * s, 13 * s, 4.5 * s);
      g.beginPath(); g.arc(X(0), Z(d * (L - 11)), 0.24 * s, 0, 7); g.fill();
      g.beginPath(); g.arc(X(0), Z(d * (L - 11)), 5.2 * s, d < 0 ? 0.2 : Math.PI + 0.2, d < 0 ? Math.PI - 0.2 : Math.PI * 2 - 0.2); g.stroke();
      for (const e of [-1, 1]) { g.beginPath(); const a0 = d < 0 ? (e < 0 ? 0 : Math.PI / 2) : e < 0 ? -Math.PI / 2 : Math.PI; g.arc(X(e * W), y, 1.1 * s, a0, a0 + Math.PI / 2); g.stroke(); }
    }
    return c;
  }
  // Abendhimmel als Rundbild: Verlauf, Wolken mit warmem Rand, Hügel am Horizont
  const SKY = {
    abend: [[[0, '#1f62b8'], [0.36, '#4d9fdd'], [0.62, '#a5d3e6'], [0.8, '#ffe0ae'], [0.93, '#ffbe82'], [1, '#ff9f6b']], ['#f0a98c', '#ffe9d2', '#fffaf0'], ['#e79a78', '#8d8f86', '#3f7a5a'], 15],
    tag: [[[0, '#1668c9'], [0.4, '#3f9ce6'], [0.75, '#9fd6f5'], [1, '#e4f5fb']], ['#b9d3e6', '#ffffff', '#ffffff'], ['#a9c6d2', '#6fa08c', '#3f8a55'], 11],
    nacht: [[[0, '#050b1f'], [0.45, '#0d1c40'], [0.8, '#24386b'], [0.94, '#5a5285'], [1, '#8a6a86']], ['#18264c', '#2b3c68', '#364a78'], ['#2a3358', '#18233f', '#0d1b26'], 7],
    regen: [[[0, '#4d5a68'], [0.5, '#77858f'], [0.85, '#a3aeb2'], [1, '#bcc4c4']], ['#59646e', '#79868f', '#8d999f'], ['#8a969b', '#66777a', '#3c5f52'], 26],
    schnee: [[[0, '#8fa6bb'], [0.5, '#b7c9d6'], [0.85, '#dfe8ed'], [1, '#f1f4f5']], ['#a9bac8', '#d5e0e7', '#edf3f6'], ['#c9d6de', '#dbe5ea', '#eef4f6'], 20],
  };
  SUT.skyCanvas = function (kind = 'abend') {
    const [grad, cloudC, hillC, clouds] = SKY[kind] || SKY.abend;
    const w = 2048, h = 512, c = cv(w, h), g = c.getContext('2d'), r = SUT.prng(21), l = g.createLinearGradient(0, 0, 0, h);
    for (const [p, q] of grad) l.addColorStop(p, q);
    g.fillStyle = l; g.fillRect(0, 0, w, h);
    if (kind === 'nacht') {
      for (let i = 0; i < 520; i++) { const y = r() * 400; g.fillStyle = `rgba(255,255,${200 + Math.floor(r() * 55)},${(0.25 + r() * 0.7) * (1 - y / 480)})`; const q = r() < 0.07 ? 1.9 : 0.6 + r() * 0.8; g.beginPath(); g.arc(r() * w, y, q, 0, 7); g.fill(); }
      const mx = w * 0.53, my = 196, m = g.createRadialGradient(mx, my, 10, mx, my, 90); m.addColorStop(0, 'rgba(255,244,205,.55)'); m.addColorStop(1, 'rgba(255,244,205,0)'); g.fillStyle = m; g.fillRect(mx - 90, my - 90, 180, 180);
      g.fillStyle = '#fff6d8'; g.beginPath(); g.arc(mx, my, 23, 0, 7); g.fill(); g.fillStyle = 'rgba(205,190,150,.5)'; for (const [a, b, c1] of [[-7, -5, 5], [6, 4, 6], [-3, 10, 3.5]]) { g.beginPath(); g.arc(mx + a, my + b, c1, 0, 7); g.fill(); }
    }
    const cloud = (x, y, k, a) => {
      const puffs = Array.from({ length: 9 }, (_, i) => [x + (i - 4) * 23 * k + (r() - 0.5) * 12 * k, y - Math.sin(((i + 0.6) / 9.2) * Math.PI) * 26 * k * (0.7 + r() * 0.6), (13 + Math.sin(((i + 0.5) / 9) * Math.PI) * 19) * k]);
      for (const [dy, col, m] of [[7, cloudC[0], 1], [0, cloudC[1], 1], [-5, cloudC[2], 0.8]]) { g.globalAlpha = a; g.fillStyle = col; g.save(); g.beginPath(); g.rect(x - 200 * k, y - 120 * k, 400 * k, 126 * k); g.clip(); g.beginPath(); for (const [px, py, pr] of puffs) { g.moveTo(px + pr * m, py + dy * k); g.arc(px, py + dy * k, pr * m, 0, 7); } g.fill(); g.restore(); }
      g.globalAlpha = 1;
    };
    for (let i = 0; i < clouds; i++) { const k = 0.35 + r() * 0.75; for (const o of [-w, 0, w]) { const q = r; cloud((i / clouds) * w + o + (i % 3) * 30, 190 + ((i * 97) % 150), k * (1 + (i % 2) * 0.35), 0.92); r.x = q; } }
    for (const [col, y, a, f] of [[hillC[0], 452, 20, 3], [hillC[1], 470, 15, 5], [hillC[2], 488, 10, 9]]) { g.fillStyle = col; g.beginPath(); g.moveTo(0, h); for (let x = 0; x <= w; x += 8) { const t = (x / w) * Math.PI * 2; g.lineTo(x, y - a * Math.sin(t * f) - a * 0.6 * Math.sin(t * (f * 2 + 1) + 1) - (f === 9 ? Math.abs(Math.sin(t * 60)) * 5 : 0)); } g.lineTo(w, h); g.fill(); }
    return c;
  };
  SUT.boardCanvas = function (texts, cols) {
    const c = cv(2048, 64), g = c.getContext('2d'), w = 2048 / texts.length;
    texts.forEach((t, i) => {
      const [bg, fg] = cols[i % cols.length];
      g.fillStyle = bg; g.fillRect(i * w, 0, w + 1, 64); g.fillStyle = fg;
      g.font = '46px "Changa One", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, (i + 0.5) * w, 36, w - 20);
    });
    return c;
  };
})();
