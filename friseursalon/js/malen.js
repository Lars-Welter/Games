// Zeichnet Kundschaft, Haare und Schmuck. Maße in Kopfmaßen: Kopfmitte 0/0, Kinn bei 108.
(function () {
	const FS = globalThis.FS, { L, N, RX, RY, CY, clamp, lerp, rgb, noise } = FS, INK = '#3a1d3f', PI = Math.PI;
	const css = (c) => `rgb(${c[0] | 0},${c[1] | 0},${c[2] | 0})`;
	const dark = (c, k) => [c[0] * k, c[1] * k * 0.97, c[2] * k];
	const light = (c, k) => c.map((v) => v + (255 - v) * k);
	const shade = (hex, k) => css(k < 1 ? dark(rgb(hex), k) : light(rgb(hex), k - 1));

	// ---------- Haare ----------
	// Umriss einer Strähne: pts sind Punkte, w die Breite. Liefert linke und rechte Seite als weiche Kurve.
	function outline(c, P, n, w, spitz, dick = 0, seg = L) {
		const lx = [], ly = [], rx = [], ry = [];
		for (let i = 0; i <= n; i++) {
			const a = Math.max(0, i - 1), b = Math.min(n, i + 1), dx = P[2 * b] - P[2 * a], dy = P[2 * b + 1] - P[2 * a + 1], l = Math.hypot(dx, dy) || 1, u = i / n;
			const rest = (n - i) * seg, h = dick + w * 0.5 * (0.72 + 0.34 * Math.sin(Math.min(1, u * 1.2) * PI)) * (rest < spitz ? 0.1 + 0.9 * Math.sqrt(rest / spitz) : 1);
			lx.push(P[2 * i] - (dy / l) * h); ly.push(P[2 * i + 1] + (dx / l) * h); rx.push(P[2 * i] + (dy / l) * h); ry.push(P[2 * i + 1] - (dx / l) * h);
		}
		c.beginPath(); c.moveTo(lx[0], ly[0]);
		for (let i = 1; i < n; i++) c.quadraticCurveTo(lx[i], ly[i], (lx[i] + lx[i + 1]) / 2, (ly[i] + ly[i + 1]) / 2);
		c.lineTo(lx[n], ly[n]); c.lineTo(P[2 * n] + (P[2 * n] - P[2 * n - 2]) / seg * dick, P[2 * n + 1] + (P[2 * n + 1] - P[2 * n - 1]) / seg * dick); c.lineTo((rx[n] + rx[n - 1]) / 2, (ry[n] + ry[n - 1]) / 2);
		for (let i = n - 1; i > 0; i--) c.quadraticCurveTo(rx[i], ry[i], (rx[i] + rx[i - 1]) / 2, (ry[i] + ry[i - 1]) / 2);
		c.lineTo(rx[0], ry[0]); c.quadraticCurveTo(P[0] - (P[2] - P[0]) * 0.5, P[1] - (P[3] - P[1]) * 0.5, lx[0], ly[0]); c.closePath();
	}
	// Farbe entlang der Strähne: eine Farbe oder ein Verlauf
	function paint(c, P, n, col, tone) {
		const at = (i) => tone([col[3 * i], col[3 * i + 1], col[3 * i + 2]]);
		let same = true;
		for (let i = 1; i < n && same; i++) for (let j = 0; j < 3; j++) if (Math.abs(col[3 * i + j] - col[j]) > 6) { same = false; break; }
		const dx = P[2 * n] - P[0], dy = P[2 * n + 1] - P[1], l2 = dx * dx + dy * dy;
		if (same || l2 < 60) return css(at(0));
		const g = c.createLinearGradient(P[0], P[1], P[2 * n], P[2 * n + 1]);
		let last = 0;
		for (let i = 0; i < n; i++) { const mx = (P[2 * i] + P[2 * i + 2]) / 2 - P[0], my = (P[2 * i + 1] + P[2 * i + 3]) / 2 - P[1], k = clamp((mx * dx + my * dy) / l2, last, 1); last = k; g.addColorStop(k, css(at(i))); }
		return g;
	}
	function lock(c, P, n, col, w, o = {}) {
		if (n < 1) return;
		const wet = o.wet || 0, dirt = o.dirt || 0, sh = (o.shade || 1) * (1 - wet * 0.3), mud = [116, 92, 58];
		const tone = (k) => (q) => { let v = [q[0] * sh * k, q[1] * sh * k, q[2] * sh * k]; if (dirt) v = v.map((x, i) => lerp(x, mud[i] * k, dirt * 0.5)); return v.map((x) => Math.min(255, x)); };
		const wd = w * (1 - wet * 0.3) * (1 + (o.vol || 0) * 0.12), len = n * (o.seg || L), sp = o.gel > 0.4 ? Math.min(len, 60) : Math.min(len * 0.8, 24);
		// Umriss als etwas breitere Strähne darunter: das geht viel schneller als eine Linie außen herum
		outline(c, P, n, wd, sp, 1.7, o.seg); c.fillStyle = paint(c, P, n, col, tone(0.52)); c.fill();
		outline(c, P, n, wd, sp, 0, o.seg); c.fillStyle = paint(c, P, n, col, tone(1)); c.fill();
		if (n > 1) { // Schatten an der einen Seite, Glanz an der anderen
			const line = (off, a, b, lw, f, al) => {
				c.beginPath();
				for (let i = a; i <= b; i++) { const p = Math.max(0, i - 1), q = Math.min(n, i + 1), dx = P[2 * q] - P[2 * p], dy = P[2 * q + 1] - P[2 * p + 1], l = Math.hypot(dx, dy) || 1, x = P[2 * i] + (dy / l) * off, y = P[2 * i + 1] - (dx / l) * off; if (i === a) c.moveTo(x, y); else c.lineTo(x, y); }
				c.lineWidth = lw; c.strokeStyle = f; c.globalAlpha = al; c.stroke(); c.globalAlpha = 1;
			};
			c.lineCap = c.lineJoin = 'round';
			line(-wd * 0.2, 0, Math.max(1, n - 1), wd * 0.2, paint(c, P, n, col, tone(0.8)), 0.75);
			const m = Math.max(1, Math.round(n * (0.42 + 0.2 * (o.r || 0.5)))), a = Math.round(n * 0.14), hi = (q) => light(tone(1)(q), wet ? 0.62 : 0.34);
			if (m > a) line(wd * 0.19, a, m, wd * (wet ? 0.12 : 0.17), paint(c, P, n, col, hi), wet ? 0.95 : 0.8);
		}
	}
	const opt = (s) => ({ wet: s.wet, dirt: s.dirt, gel: s.gel, vol: s.vol, r: s.r, shade: 0.94 + 0.12 * s.r - (s.z === 'hinten' ? 0.16 : 0) });
	function strand(c, st, s) {
		if (s.len < 1) return;
		if (s.len < 16) { // Stoppeln
			c.strokeStyle = css(dark([s.col[0], s.col[1], s.col[2]], 0.62)); c.lineWidth = 2.1; c.lineCap = 'round'; c.beginPath();
			for (let i = 0; i < 6; i++) { const x = s.x + noise(s.id * 7 + i) * 10, y = s.y + noise(s.id * 11 + i * 3) * 9, a = s.z === 'bart' ? PI / 2 : Math.atan2(y - 40, x); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * 5, y + Math.sin(a) * 5); } c.stroke(); return;
		}
		const tie = s.tie && st.ties[s.tie];
		let n = s.n;
		if (tie && (tie.art !== 'zopf')) n = Math.min(n, Math.ceil(s.td / (L * 0.9)));
		// Glatte, lange Strähnen kommen mit jedem dritten Punkt aus
		let glatt = n > 7 && s.knot < 0.15 && !tie; for (let i = 0; i < n && glatt; i += 2) if (s.cu[i] > 0.12 || s.kr[i] > 0.12) glatt = false;
		if (glatt) {
			const k = n > 14 ? 3 : 2, m = Math.floor(n / k), rest = n - m * k; let j = 0;
			for (let i = 0; i <= m; i++) { const q = i === m ? n : i * k + (i ? Math.round(rest * i / m) : 0); PP[2 * i] = s.pts[2 * q]; PP[2 * i + 1] = s.pts[2 * q + 1]; if (i) for (let f = 0; f < 3; f++) CC[3 * (i - 1) + f] = s.col[3 * ((j + q) >> 1) + f]; j = q; }
			lock(c, PP, m, CC, s.w, { ...opt(s), seg: n * L / m }); return;
		}
		lock(c, s.pts, n, s.col, s.w, opt(s));
	}
	const PP = new Float32Array(2 * N + 2), CC = new Float32Array(3 * N);
	function tuft(c, st, s) { // Haaransatz unter den Strähnen, damit keine Haut durchscheint
		if (s.len < 1) return;
		const col = [s.col[0], s.col[1], s.col[2]], k = s.len < 16; c.fillStyle = css(s.dirt ? dark(col, 0.7) : dark(col, k ? 0.92 : 0.74)); c.globalAlpha = k ? 0.42 : 1;
		c.beginPath(); c.arc(s.x, s.y, k ? 15 : 14, 0, 7); c.fill(); c.globalAlpha = 1;
	}
	function braid(c, st, k) {
		const t = st.ties[k], g = st.s.filter((s) => s.tie === k); if (!g.length) return;
		const tail = (s) => FS.eff(s) - s.td, big = g.slice().sort((a, b) => tail(b) - tail(a)), len = tail(big[Math.floor(big.length * 0.15)]), refs = big.slice(0, 6), wet = refs[0].wet;
		const colAt = (e, i) => { const s = refs[i % refs.length], j = clamp(Math.round((s.td + e) / (L * 0.9)), 0, Math.max(0, s.n - 1)); return [s.col[3 * j], s.col[3 * j + 1], s.col[3 * j + 2]].map((v) => v * (1 - wet * 0.28)); };
		const sway = g[0].ww;
		if (t.art === 'dutt') {
			const [x, y] = FS.tiePos(k, 'dutt'), r = clamp(12 + Math.sqrt(big.reduce((a, s) => a + tail(s), 0)) * 0.29, 18, 47), cy = y - r * 0.55;
			const q = colAt(30, 0); c.beginPath(); for (let i = 0; i <= 24; i++) { const a = i / 24 * 2 * PI, R = r * (1 + 0.035 * Math.sin(a * 7)); c.lineTo(x + Math.cos(a) * R, cy + Math.sin(a) * R * 0.92); } c.closePath();
			c.fillStyle = css(q); c.strokeStyle = css(dark(q, 0.5)); c.lineWidth = 4; c.stroke(); c.fill(); c.save(); c.clip();
			for (let i = 0; i < 6; i++) { const q2 = colAt(20 + i * 16, i), a0 = i * 1.1 + 0.4, R = r * (0.94 - i * 0.17); c.beginPath(); c.arc(x + 2, cy + 2, Math.max(3, R), a0, a0 + 5.4); c.lineWidth = r * 0.16; c.strokeStyle = css(q2); c.stroke(); c.lineWidth = 2.6; c.strokeStyle = css(dark(q2, 0.6)); c.beginPath(); c.arc(x + 2, cy + 2, Math.max(2, R - r * 0.085), a0, a0 + 5.2); c.stroke(); }
			c.beginPath(); c.arc(x, cy, r * 0.72, 3.5, 4.7); c.lineWidth = r * 0.13; c.strokeStyle = css(light(q, 0.4)); c.stroke(); c.restore();
			band(c, x, y + 2, t.farbe, 22, k === 'oben' ? 0 : k === 'links' ? -0.5 : 0.5); return;
		}
		if (t.art === 'zopf') { const [x, y] = FS.tiePos(k, 'zopf'); band(c, x, y, t.farbe, 17, k === 'oben' ? 0 : k === 'links' ? 0.9 : -0.9); return; }
		const step = 15, cnt = Math.max(1, Math.floor((len - 16) / step)), pt = (e) => { const q = FS.zopfweg(k, e); return [q[0] + sway * e * 0.35, q[1]]; };
		const [ex, ey] = pt(cnt * step + 4), [e2, f2] = pt(cnt * step + 26), P = [ex, ey, (ex + e2) / 2, (ey + f2) / 2, e2, f2], C = new Float32Array(9); C.set(colAt(cnt * step, 0)); C.set(colAt(cnt * step, 0), 3); C.set(colAt(cnt * step, 1), 6);
		lock(c, P, 2, C, 24);
		for (let i = cnt - 1; i >= 0; i--) for (const o of [-1, 1]) {
			const [x, y] = pt(i * step + 10), [x2, y2] = pt(i * step + 20), a = Math.atan2(y2 - y, x2 - x), w = 17 * (1 - 0.28 * i / Math.max(6, cnt)), q = colAt(i * step + 8, i * 2 + (o > 0 ? 1 : 0));
			c.save(); c.translate(x + Math.cos(a + PI / 2) * o * w * 0.5, y + Math.sin(a + PI / 2) * o * w * 0.5); c.rotate(a - o * 0.62); c.beginPath(); c.ellipse(0, 0, w * 0.95, w * 0.55, 0, 0, 7); c.fillStyle = css(q); c.strokeStyle = css(dark(q, 0.5)); c.lineWidth = 3; c.stroke(); c.fill();
			c.beginPath(); c.ellipse(-1, -o * -1, w * 0.62, w * 0.24, 0, PI * 1.1, PI * 1.9); c.lineWidth = 2.4; c.strokeStyle = css(light(q, 0.38)); c.stroke(); c.restore();
		}
		const [bx, by] = FS.tiePos(k, 'flecht'); band(c, bx, by, t.farbe, 17, k === 'oben' ? 0 : k === 'links' ? 0.9 : -0.9); band(c, ex, ey, t.farbe, 10, 0);
	}
	function band(c, x, y, f, w, a) { c.save(); c.translate(x, y); c.rotate(a); c.beginPath(); c.roundRect(-w, -6, 2 * w, 12, 6); c.fillStyle = f; c.strokeStyle = INK; c.lineWidth = 2.6; c.fill(); c.stroke(); c.beginPath(); c.moveTo(-w * 0.6, -2); c.lineTo(w * 0.2, -2); c.strokeStyle = 'rgba(255,255,255,.65)'; c.lineWidth = 2.4; c.stroke(); c.restore(); }

	// ---------- Schmuck und Fundstücke ----------
	const st2 = (c, f, lw = 2.8) => { c.fillStyle = f; c.strokeStyle = INK; c.lineWidth = lw; c.lineJoin = 'round'; c.fill(); c.stroke(); };
	const DEKO = {
		schleife(c, f) { for (const o of [-1, 1]) { c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(o * 14, -20, o * 32, -20, o * 30, -2); c.bezierCurveTo(o * 32, 16, o * 14, 16, 0, 0); st2(c, f); c.beginPath(); c.moveTo(o * 5, 0); c.quadraticCurveTo(o * 14, -3, o * 21, -8); c.strokeStyle = shade(f, 0.7); c.lineWidth = 2.5; c.stroke(); c.beginPath(); c.moveTo(0, 4); c.lineTo(o * 8, 24); c.lineTo(o * 17, 18); c.closePath(); st2(c, shade(f, 0.86)); } c.beginPath(); c.roundRect(-7, -8, 14, 16, 6); st2(c, shade(f, 1.15)); },
		spange(c, f) { c.rotate(-0.5); c.beginPath(); c.roundRect(-24, -7, 48, 14, 7); st2(c, f); c.beginPath(); c.roundRect(-16, -3, 32, 6, 3); c.fillStyle = shade(f, 0.7); c.fill(); c.beginPath(); c.moveTo(-17, -4); c.lineTo(-4, -4); c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 2; c.stroke(); },
		blume(c, f) { for (let i = 0; i < 6; i++) { const a = i / 6 * 2 * PI; c.beginPath(); c.ellipse(Math.cos(a) * 12, Math.sin(a) * 12, 10, 7.5, a, 0, 7); st2(c, f); } c.beginPath(); c.arc(0, 0, 7.5, 0, 7); st2(c, f === '#ffc531' ? '#ff7b3a' : '#ffc531'); },
		stern(c, f) { c.beginPath(); for (let i = 0; i < 10; i++) { const a = -PI / 2 + i * PI / 5, r = i % 2 ? 9 : 20; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.closePath(); st2(c, f); c.beginPath(); c.arc(-4, -4, 3, 0, 7); c.fillStyle = 'rgba(255,255,255,.8)'; c.fill(); },
		herz(c, f) { c.beginPath(); c.moveTo(0, 18); c.bezierCurveTo(-34, -4, -16, -26, 0, -9); c.bezierCurveTo(16, -26, 34, -4, 0, 18); st2(c, f); c.beginPath(); c.ellipse(-9, -7, 4.5, 3, -0.6, 0, 7); c.fillStyle = 'rgba(255,255,255,.75)'; c.fill(); },
		schmetterling(c, f) { for (const o of [-1, 1]) { c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(o * 10, -26, o * 34, -22, o * 26, -2); c.closePath(); st2(c, f); c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(o * 26, 0, o * 24, 22, o * 8, 17); c.closePath(); st2(c, shade(f, 1.35)); c.beginPath(); c.arc(o * 17, -10, 4, 0, 7); c.fillStyle = '#fff'; c.fill(); c.beginPath(); c.moveTo(0, -9); c.quadraticCurveTo(o * 3, -18, o * 8, -20); c.strokeStyle = INK; c.lineWidth = 2; c.stroke(); } c.beginPath(); c.ellipse(0, 1, 3.6, 12, 0, 0, 7); c.fillStyle = INK; c.fill(); },
	};
	const DINGE = {
		blatt(c) { c.rotate(0.6); c.beginPath(); c.moveTo(-18, 0); c.quadraticCurveTo(0, -17, 20, 0); c.quadraticCurveTo(0, 17, -18, 0); st2(c, '#d98a24'); c.beginPath(); c.moveTo(-24, 0); c.lineTo(14, 0); c.strokeStyle = '#8a4d12'; c.lineWidth = 2.4; c.stroke(); },
		ast(c) { c.beginPath(); c.moveTo(-26, 8); c.lineTo(24, -8); c.moveTo(-2, 0); c.lineTo(8, -20); c.lineCap = 'round'; c.strokeStyle = INK; c.lineWidth = 11; c.stroke(); c.strokeStyle = '#8a5a2e'; c.lineWidth = 6; c.stroke(); },
		kaugummi(c) { c.beginPath(); c.moveTo(-14, 2); c.bezierCurveTo(-18, -14, 2, -16, 8, -10); c.bezierCurveTo(22, -8, 16, 12, 6, 10); c.bezierCurveTo(0, 20, -12, 14, -14, 2); st2(c, '#ff8fc0'); c.beginPath(); c.arc(-4, -4, 3.4, 0, 7); c.fillStyle = 'rgba(255,255,255,.8)'; c.fill(); },
		feder(c) { c.rotate(-0.7); c.beginPath(); c.moveTo(-24, 0); c.quadraticCurveTo(0, -18, 26, -3); c.quadraticCurveTo(2, 15, -24, 0); st2(c, '#eef4fb'); c.beginPath(); c.moveTo(-32, 2); c.lineTo(18, -2); c.strokeStyle = '#8aa0bd'; c.lineWidth = 2.2; c.stroke(); },
		spinne(c) { c.strokeStyle = INK; c.lineWidth = 2.4; c.beginPath(); for (const o of [-1, 1]) for (let i = 0; i < 4; i++) { const y = -6 + i * 4; c.moveTo(0, y); c.lineTo(o * 14, y - 6 + i * 3); c.lineTo(o * 21, y + i * 4 - 2); } c.stroke(); c.beginPath(); c.arc(0, 0, 11, 0, 7); st2(c, '#5b3f70'); for (const o of [-4, 4]) { c.beginPath(); c.arc(o, -2, 3.6, 0, 7); c.fillStyle = '#fff'; c.fill(); c.beginPath(); c.arc(o, -1, 1.8, 0, 7); c.fillStyle = INK; c.fill(); } },
		krebs(c) { c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); for (const o of [-1, 1]) for (let i = 0; i < 3; i++) { c.moveTo(o * 10, i * 4); c.lineTo(o * 24, 4 + i * 6); } c.stroke(); for (const o of [-1, 1]) { c.beginPath(); c.arc(o * 20, -13, 8, o > 0 ? -0.4 : 1.0, o > 0 ? 5 : 6.6); c.lineTo(o * 20, -13); c.closePath(); st2(c, '#ff6a4a', 2.4); } c.beginPath(); c.ellipse(0, 2, 17, 12, 0, 0, 7); st2(c, '#ff6a4a'); for (const o of [-5, 5]) { c.beginPath(); c.arc(o, -9, 4, 0, 7); st2(c, '#fff', 1.8); c.beginPath(); c.arc(o, -9, 1.7, 0, 7); c.fillStyle = INK; c.fill(); } },
		knochen(c) { c.rotate(-0.5); c.beginPath(); c.moveTo(-15, -5); c.arc(-21, -7, 7, 0.4, 5); c.arc(-21, 7, 7, 1.2, 6); c.lineTo(15, 5); c.arc(21, 7, 7, 3.5, 8.2); c.arc(21, -7, 7, 4.4, 9); c.closePath(); st2(c, '#fff6e2'); },
		pilz(c) { c.beginPath(); c.roundRect(-6, -2, 12, 18, 5); st2(c, '#fbf0dc'); c.beginPath(); c.moveTo(-18, 0); c.quadraticCurveTo(0, -30, 18, 0); c.closePath(); st2(c, '#e2382c'); for (const [x, y] of [[-6, -7], [5, -10], [9, -3]]) { c.beginPath(); c.arc(x, y, 2.6, 0, 7); c.fillStyle = '#fff'; c.fill(); } },
	};
	const KOPF = {
		krone(c, f) { c.beginPath(); c.moveTo(-60, -96); c.lineTo(-70, -156); c.lineTo(-36, -128); c.lineTo(0, -172); c.lineTo(36, -128); c.lineTo(70, -156); c.lineTo(60, -96); c.quadraticCurveTo(0, -78, -60, -96); c.closePath(); st2(c, f, 3.4); c.beginPath(); c.moveTo(-58, -106); c.quadraticCurveTo(0, -88, 58, -106); c.strokeStyle = shade(f, 0.72); c.lineWidth = 5; c.stroke(); for (const [x, y, q] of [[-70, -158, '#f0386b'], [0, -174, '#2b7cf0'], [70, -158, '#f0386b'], [0, -114, '#17a398'], [-34, -118, '#fff'], [34, -118, '#fff']]) { c.beginPath(); c.arc(x, y, 7.5, 0, 7); st2(c, q); } },
		haarreif(c, f) { const p = () => { c.beginPath(); c.ellipse(0, CY + 6, RX + 5, RY - 14, 0, PI * 1.06, PI * 1.94); }; p(); c.lineCap = 'round'; c.strokeStyle = INK; c.lineWidth = 19; c.stroke(); p(); c.strokeStyle = f; c.lineWidth = 13; c.stroke(); c.beginPath(); c.ellipse(0, CY + 6, RX + 8, RY - 11, 0, PI * 1.2, PI * 1.42); c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = 3.4; c.stroke(); },
		hut(c, f) { c.beginPath(); c.moveTo(-78, -78); c.bezierCurveTo(-84, -168, -46, -176, -8, -164); c.bezierCurveTo(44, -180, 84, -168, 78, -78); c.closePath(); st2(c, f, 3.4); c.beginPath(); c.moveTo(-80, -98); c.quadraticCurveTo(0, -76, 80, -98); c.lineTo(79, -78); c.quadraticCurveTo(0, -56, -79, -78); c.closePath(); st2(c, '#f0386b'); c.beginPath(); c.ellipse(0, -72, 134, 19, 0, 0, 7); st2(c, shade(f, 1.12), 3.4); c.beginPath(); c.ellipse(-30, -77, 74, 7, 0, PI, PI * 1.7); c.strokeStyle = 'rgba(255,255,255,.4)'; c.lineWidth = 3; c.stroke(); },
	};
	function brille(c, f) { for (const o of [-1, 1]) { c.beginPath(); c.roundRect(o * 37 - 30, -18, 60, 48, 21); c.fillStyle = 'rgba(40,20,60,.42)'; c.fill(); c.strokeStyle = INK; c.lineWidth = 11; c.stroke(); c.strokeStyle = f; c.lineWidth = 6.5; c.stroke(); c.beginPath(); c.moveTo(o * 37 - 14, 12); c.lineTo(o * 37 + 2, -8); c.strokeStyle = 'rgba(255,255,255,.65)'; c.lineWidth = 5; c.lineCap = 'round'; c.stroke(); c.beginPath(); c.moveTo(o * 67, -2); c.lineTo(o * 92, 2); c.strokeStyle = f; c.lineWidth = 6; c.stroke(); } c.beginPath(); c.moveTo(-7, 0); c.quadraticCurveTo(0, -7, 7, 0); c.strokeStyle = f; c.lineWidth = 6; c.stroke(); }
	const ding = (c, F, art, x, y, f, k = 1) => { if (!F[art]) return; c.save(); c.translate(x, y); c.scale(k, k); F[art](c, f); c.restore(); };

	// ---------- Gesicht und Körper ----------
	const mann = (k) => k.typ === 'm' && !k.kind && k.art !== 'loewe' && k.art !== 'hund' && k.art !== 'alpaka' && k.art !== 'einhorn' && k.art !== 'nixe' && k.art !== 'roboter';
	function headPath(c, k) {
		const m = mann(k), j = (m ? 80 : 78) * (k.breit || 1) * (k.kind ? 1.04 : 1), ch = k.kind ? 102 : m ? 113 : 109, w = m ? 0.8 : 0.68, q = m ? 0.42 : 0.26, y = m ? 90 : 86;
		c.beginPath(); c.moveTo(-RX, CY); c.bezierCurveTo(-RX, -RY * 0.62 + CY, -56, CY - RY, 0, CY - RY); c.bezierCurveTo(56, CY - RY, RX, -RY * 0.62 + CY, RX, CY);
		c.bezierCurveTo(RX, 40, j, 66, j * w, y); c.bezierCurveTo(j * 0.5, ch - 3, j * q, ch, 0, ch); c.bezierCurveTo(-j * q, ch, -j * 0.5, ch - 3, -j * w, y); c.bezierCurveTo(-j, 66, -RX, 40, -RX, CY); c.closePath();
	}
	const teint = (c, s) => { const g = c.createRadialGradient(-34, -50, 10, -10, 0, 170); g.addColorStop(0, shade(s, 1.22)); g.addColorStop(0.45, s); g.addColorStop(1, shade(s, 0.82)); return g; };
	const lin = (c, x0, y0, x1, y1, ...f) => { const g = c.createLinearGradient(x0, y0, x1, y1); f.forEach((q, i) => g.addColorStop(i / (f.length - 1), q)); return g; };
	function body(c, k, cape, H) {
		const skin = k.haut, m = mann(k), nw = m ? 42 : 34, neck = () => { c.beginPath(); c.moveTo(-nw, 66); c.quadraticCurveTo(-nw + 3, 100, -nw - 4, 132); c.quadraticCurveTo(0, 164, nw + 4, 132); c.quadraticCurveTo(nw - 3, 100, nw, 66); c.closePath(); };
		if (!cape && k.schnitt === 2) { c.beginPath(); c.moveTo(-86, 168); c.bezierCurveTo(-104, 92, -60, 74, 0, 78); c.bezierCurveTo(60, 74, 104, 92, 86, 168); c.closePath(); st2(c, shade(k.kleid, 0.7), 3.4); }
		neck(); st2(c, lin(c, -40, 0, 40, 0, shade(skin, 1.05), skin, shade(skin, 0.8)), 3.4); c.save(); neck(); c.clip(); c.fillStyle = shade(skin, 0.72); c.globalAlpha = 0.8; c.beginPath(); c.ellipse(6, 86, 62, 36, 0, 0, 7); c.fill(); c.restore();
		if (m) { c.beginPath(); c.moveTo(-5, 126); c.quadraticCurveTo(3, 133, 7, 124); c.strokeStyle = shade(skin, 0.62); c.lineWidth = 3; c.lineCap = 'round'; c.stroke(); }
		const br = m ? 12 : k.kind ? -14 : 0, sh = () => { const a = (cape ? 178 : 160) + br, b = (cape ? 204 : 178) + br, e = (cape ? 216 : 172) + br; c.beginPath(); c.moveTo(-nw - 8, 126); c.bezierCurveTo(-74, 146, -136 - br, m ? 140 : 146, -a, 204); c.bezierCurveTo(-b, 250, -e, H, -e, H); c.lineTo(e, H); c.bezierCurveTo(e, H, b, 250, a, 204); c.bezierCurveTo(136 + br, m ? 140 : 146, 74, 146, nw + 8, 126); c.quadraticCurveTo(0, 160, -nw - 8, 126); c.closePath(); };
		const falten = () => { c.fillStyle = lin(c, -200, 130, 210, 260, 'rgba(255,255,255,.26)', 'rgba(255,255,255,0)', 'rgba(50,10,60,.05)', 'rgba(50,10,60,.32)'); c.fillRect(-260, 110, 520, H); for (const [x, q] of [[-132, 0.3], [-86, 0.16], [92, 0.2], [140, 0.32]]) { c.beginPath(); c.moveTo(x * 0.92, 196); c.quadraticCurveTo(x * 0.98, 250, x * 1.08, H); c.quadraticCurveTo(x * 1.02 + 12, 260, x * 0.92, 196); c.fillStyle = `rgba(50,10,60,${q})`; c.fill(); } };
		if (cape) {
			const A = { streifen: '#ffffff', punkte: '#ffc531', herzen: '#ffe3ea', leo: '#f1b24a' }[cape] || '#fff', B = '#f0386b';
			sh(); c.fillStyle = A; c.fill(); c.save(); c.clip();
			if (cape === 'streifen') { c.fillStyle = B; for (let i = -7; i <= 7; i++) if (i % 2) { c.beginPath(); c.moveTo(i * 9 - 4.5, 120); c.lineTo(i * 9 + 4.5, 120); c.lineTo((i + 0.5) * 34, H); c.lineTo((i - 0.5) * 34, H); c.fill(); } } else for (let i = 0; i < 72; i++) { const x = (i % 9 - 4) * 48 + (Math.floor(i / 9) % 2) * 24, y = 165 + Math.floor(i / 9) * 32; if (cape === 'herzen') { c.save(); c.translate(x, y); c.scale(0.5, 0.5); c.beginPath(); c.moveTo(0, 18); c.bezierCurveTo(-34, -4, -16, -26, 0, -9); c.bezierCurveTo(16, -26, 34, -4, 0, 18); c.fillStyle = B; c.fill(); c.restore(); } else if (cape === 'leo') { c.beginPath(); c.ellipse(x + noise(i) * 9, y, 10, 7, noise(i + 9) * 2, 0.4, 5.6); c.strokeStyle = '#5b3016'; c.lineWidth = 6; c.stroke(); c.fillStyle = '#cf7c22'; c.fill(); } else { c.beginPath(); c.arc(x, y, 8, 0, 7); c.fillStyle = '#fff'; c.fill(); } }
			falten(); c.restore(); sh(); c.strokeStyle = INK; c.lineWidth = 3.6; c.stroke();
			c.beginPath(); c.moveTo(-nw - 10, 114); c.quadraticCurveTo(0, 154, nw + 10, 114); c.lineTo(nw + 11, 126); c.quadraticCurveTo(0, 170, -nw - 11, 126); c.closePath(); st2(c, lin(c, -50, 0, 50, 0, '#fff', '#fff', '#d9cfdc'), 2.8); // Papierstreifen am Hals
			c.beginPath(); c.moveTo(-nw - 11, 124); c.quadraticCurveTo(0, 168, nw + 11, 124); c.lineTo(nw + 14, 139); c.quadraticCurveTo(0, 188, -nw - 14, 139); c.closePath(); const f = cape === 'punkte' ? '#17a398' : B; st2(c, lin(c, -50, 0, 50, 0, shade(f, 1.25), f, shade(f, 0.75)), 3.2); c.beginPath(); c.arc(0, 163, 5, 0, 7); st2(c, '#ffe08a', 2.2);
			return;
		}
		const f = k.kleid, hell = f === '#ffffff', q = shade(f, hell ? 0.86 : 1.35), art = k.schnitt || 0, collar = () => { c.beginPath(); c.moveTo(-nw - 8, 126); c.quadraticCurveTo(0, 158, nw + 8, 126); c.lineTo(nw + 15, 133); c.quadraticCurveTo(0, 180, -nw - 15, 133); c.closePath(); };
		sh(); st2(c, art === 4 ? '#3b4252' : art === 5 ? '#fdf6ec' : f, 3.6); c.save(); sh(); c.clip(); c.fillStyle = c.strokeStyle = q;
		if (art === 0 || art === 3) { if (k.muster === 1) for (let y = 190; y < H; y += 34) c.fillRect(-240, y, 480, 13); else if (k.muster === 2) for (let i = 0; i < 48; i++) { c.beginPath(); c.arc((i % 8 - 3.5) * 48 + (Math.floor(i / 8) % 2) * 24, 180 + Math.floor(i / 8) * 34, 6, 0, 7); c.fill(); } else if (k.muster === 3 && art === 0) { c.save(); c.translate(0, 236); c.scale(1.9, 1.9); DEKO.stern(c, q); c.restore(); } }
		if (art === 1 && k.muster % 2) { c.globalAlpha = 0.6; for (let x = -220; x < 220; x += 38) c.fillRect(x, 120, 9, H); for (let y = 150; y < H; y += 38) c.fillRect(-240, y, 480, 9); c.globalAlpha = 1; }
		if (art === 5) { c.beginPath(); c.moveTo(-92, H); c.lineTo(-92, 206); c.lineTo(92, 206); c.lineTo(92, H); c.closePath(); st2(c, f, 3.2); for (const o of [-1, 1]) { c.beginPath(); c.moveTo(o * 62, 212); c.lineTo(o * 78, 130); c.lineTo(o * 102, 134); c.lineTo(o * 88, 212); c.closePath(); st2(c, shade(f, hell ? 0.94 : 1.12), 3); c.beginPath(); c.arc(o * 75, 214, 8, 0, 7); st2(c, '#ffc531', 2.4); } c.beginPath(); c.roundRect(-36, 236, 72, 56, 8); st2(c, shade(f, 0.88), 2.6); }
		if (art === 4) { c.beginPath(); c.moveTo(-46, 128); c.lineTo(0, 300); c.lineTo(46, 128); c.quadraticCurveTo(0, 164, -46, 128); c.closePath(); st2(c, '#fffdf8', 3); c.beginPath(); c.moveTo(-11, 160); c.lineTo(11, 160); c.lineTo(7, 176); c.lineTo(17, 250); c.lineTo(0, 276); c.lineTo(-17, 250); c.lineTo(-7, 176); c.closePath(); const kr = f === '#3b4252' || hell ? '#f0386b' : f; st2(c, lin(c, -17, 0, 17, 0, shade(kr, 1.2), kr, shade(kr, 0.7)), 2.8); for (const o of [-1, 1]) { c.beginPath(); c.moveTo(o * 50, 130); c.lineTo(o * 92, 170); c.lineTo(o * 66, 190); c.lineTo(o * 74, 206); c.lineTo(o * 3, 304); c.lineTo(o * 28, 210); c.closePath(); st2(c, '#4a5368', 3); } }
		falten(); c.restore(); sh(); c.strokeStyle = INK; c.lineWidth = 3.6; c.stroke();
		if (art === 1 || art === 4) { const h = art === 4 ? '#fffdf8' : f; if (art === 1) { c.beginPath(); c.moveTo(0, 158); c.lineTo(0, H); c.moveTo(12, 164); c.lineTo(12, H); c.strokeStyle = shade(h, 0.7); c.lineWidth = 2.6; c.stroke(); for (let y = 190; y < H; y += 44) { c.beginPath(); c.arc(6, y, 4.6, 0, 7); st2(c, '#fff', 2); } } for (const o of [-1, 1]) { c.beginPath(); c.moveTo(0, 152); c.lineTo(o * (nw + 6), 116); c.lineTo(o * (nw + 22), 134); c.lineTo(o * 34, 184); c.closePath(); st2(c, lin(c, 0, 120, 0, 184, shade(h, 1.2), shade(h, 0.88)), 3.2); } }
		else if (art === 2) { collar(); st2(c, shade(f, 0.82), 3.2); for (const o of [-1, 1]) { c.beginPath(); c.moveTo(o * 20, 164); c.quadraticCurveTo(o * 26, 200, o * 21, 226); c.lineCap = 'round'; c.strokeStyle = INK; c.lineWidth = 8.5; c.stroke(); c.strokeStyle = '#fff'; c.lineWidth = 4; c.stroke(); } c.beginPath(); c.moveTo(-56, H); c.lineTo(-44, 262); c.lineTo(44, 262); c.lineTo(56, H); c.strokeStyle = shade(f, 0.62); c.lineWidth = 3; c.stroke(); }
		else if (art === 3) { c.beginPath(); c.moveTo(-nw - 3, 100); c.quadraticCurveTo(0, 124, nw + 3, 100); c.lineTo(nw + 14, 136); c.quadraticCurveTo(0, 180, -nw - 14, 136); c.closePath(); st2(c, lin(c, -50, 0, 50, 0, shade(f, 1.2), f, shade(f, 0.72)), 3.2); c.beginPath(); for (let i = -4; i <= 4; i++) { c.moveTo(i * 9, 118 - Math.abs(i)); c.lineTo(i * 11, 152 - Math.abs(i) * 2.4); } c.strokeStyle = 'rgba(50,10,60,.25)'; c.lineWidth = 2; c.stroke(); }
		else { collar(); st2(c, lin(c, -50, 0, 50, 0, shade(f, 0.95), shade(f, 0.7)), 3); }
	}
	function head(c, k) {
		const s = k.haut, d = shade(s, 0.8), art = k.art;
		const ear = (o, path) => { c.save(); c.scale(o, 1); path(); c.restore(); };
		for (const o of [-1, 1]) ear(o, () => {
			if (art === 'mumie') return; if (art === 'roboter') { c.beginPath(); c.roundRect(84, -8, 20, 42, 6); st2(c, '#8fa0b2', 3.4); c.beginPath(); c.arc(106, 13, 10, 0, 7); st2(c, '#f0386b', 3.2); } else if (art === 'einhorn') { c.beginPath(); c.moveTo(48, -90); c.quadraticCurveTo(62, -142, 92, -142); c.quadraticCurveTo(104, -104, 82, -62); c.closePath(); st2(c, s, 3.4); c.beginPath(); c.moveTo(64, -92); c.quadraticCurveTo(74, -124, 88, -130); c.quadraticCurveTo(92, -104, 78, -78); c.fillStyle = '#ffb3d1'; c.fill(); } else if (art === 'nixe') { c.beginPath(); c.moveTo(84, -12); c.lineTo(124, -34); c.quadraticCurveTo(114, -12, 128, 2); c.quadraticCurveTo(112, 10, 118, 30); c.quadraticCurveTo(98, 26, 84, 38); c.closePath(); st2(c, '#3fb8ae', 3.4); } else if (art === 'loewe') { c.beginPath(); c.arc(66, -84, 27, 0, 7); st2(c, s, 3.4); c.beginPath(); c.arc(66, -82, 14, 0, 7); c.fillStyle = d; c.fill(); } else if (art === 'alpaka') { c.beginPath(); c.moveTo(56, -84); c.quadraticCurveTo(70, -166, 96, -150); c.quadraticCurveTo(106, -112, 84, -58); c.closePath(); st2(c, s, 3.4); c.beginPath(); c.moveTo(70, -88); c.quadraticCurveTo(80, -140, 91, -136); c.quadraticCurveTo(94, -110, 80, -76); c.fillStyle = '#eaa69b'; c.fill(); } else if (art === 'hund') { c.beginPath(); c.moveTo(76, -50); c.bezierCurveTo(136, -52, 146, 50, 116, 74); c.bezierCurveTo(88, 84, 80, 20, 78, 0); c.closePath(); st2(c, d, 3.4); } else if (art === 'alien') { c.beginPath(); c.moveTo(84, 0); c.lineTo(126, -26); c.lineTo(88, 36); c.closePath(); st2(c, s, 3.4); } else if (art === 'vampir' || art === 'hexe') { c.beginPath(); c.moveTo(84, -10); c.quadraticCurveTo(108, -24, 118, -34); c.quadraticCurveTo(116, 26, 84, 36); c.closePath(); st2(c, s, 3.4); } else {
				c.beginPath(); c.ellipse(93, 14, 15, 23, 0.12, 0, 7); st2(c, s, 3.4); c.beginPath(); c.ellipse(94, 14, 7, 13, 0.12, 0.6, 5); c.strokeStyle = d; c.lineWidth = 3.4; c.stroke(); if (k.ohrring && (o > 0 || k.wimpern)) { c.beginPath(); c.arc(97, 43, 6.5, 0, 7); st2(c, k.ohrring); }
			}
		});
		headPath(c, k); st2(c, teint(c, s), 3.8); c.save(); headPath(c, k); c.clip();
		c.fillStyle = 'rgba(70,10,50,.13)'; c.beginPath(); c.moveTo(72, -120); c.bezierCurveTo(100, -20, 86, 74, 8, 118); c.lineTo(130, 130); c.lineTo(130, -120); c.fill();
		c.fillStyle = 'rgba(255,255,255,.34)'; c.beginPath(); c.ellipse(-40, -74, 30, 14, -0.5, 0, 7); c.fill(); c.beginPath(); c.ellipse(-66, 46, 5, 14, 0.24, 0, 7); c.fillStyle = 'rgba(255,255,255,.22)'; c.fill();
		if (k.schatten) { const g = c.createRadialGradient(0, 20, 48, 0, 40, 92); g.addColorStop(0, 'rgba(50,40,60,0)'); g.addColorStop(1, 'rgba(50,40,60,.32)'); c.fillStyle = g; c.fillRect(-100, 34, 200, 90); c.fillStyle = 'rgba(50,40,60,.16)'; c.beginPath(); c.ellipse(0, 54, 25, 5, 0, 0, 7); c.fill(); }
		if (art === 'nixe') { c.strokeStyle = 'rgba(20,110,120,.35)'; c.lineWidth = 2.6; for (const o of [-1, 1]) for (const [x, y] of [[66, 20], [78, 30], [60, 34], [72, 44], [84, 12]]) { c.beginPath(); c.arc(o * x, y, 7, 0.1, PI - 0.1); c.stroke(); } }
		if (art === 'roboter') { c.strokeStyle = 'rgba(40,50,80,.35)'; c.lineWidth = 2.8; c.beginPath(); c.moveTo(-90, -34); c.lineTo(90, -34); c.moveTo(-70, 48); c.lineTo(70, 48); c.stroke(); for (const o of [-1, 1]) for (const [x, y] of [[78, -24], [78, 38], [46, 92]]) { c.beginPath(); c.arc(o * x, y, 4, 0, 7); st2(c, '#dfe8f0', 1.8); } }
		if (art === 'mumie') { c.strokeStyle = 'rgba(120,95,60,.5)'; c.lineWidth = 3; for (const [a, b] of [[-96, -78], [-66, -74], [-44, -34], [34, 42], [56, 50], [80, 94], [104, 96]]) { c.beginPath(); c.moveTo(-100, a); c.quadraticCurveTo(0, (a + b) / 2 + 9, 100, b); c.stroke(); } c.fillStyle = 'rgba(70,45,40,.5)'; c.beginPath(); c.roundRect(-78, -18, 156, 50, 20); c.fill(); }
		if (art === 'loewe' || art === 'hund' || art === 'alpaka' || art === 'einhorn') { c.beginPath(); c.ellipse(0, 66, 48, 40, 0, 0, 7); c.fillStyle = art === 'loewe' ? '#fff1d6' : shade(s, 1.55); c.fill(); }
		c.restore();
	}
	function eyes(c, k, m) {
		const e = k.augen || 1, list = k.art === 'alien' ? [[-44, 8, 0.86], [0, -8, 0.86], [44, 8, 0.86]] : [[-36, 8, 1], [36, 8, 1]], shut = m.zu || m.blink, gx = clamp((m.bx || 0) / 160, -1, 1) * 6, gy = clamp(((m.by || 0) - 8) / 160, -1, 1) * 6;
		for (const [x, y, q] of list) {
			c.save(); c.translate(x, y); c.scale(q * e, q * e);
			if (m.schminke && m.schminke.lid) { c.beginPath(); c.ellipse(0, -4, 26, 28, 0, PI * 0.94, PI * 2.06); c.quadraticCurveTo(0, 2, -25, -9); c.closePath(); c.globalAlpha = 0.88; c.fillStyle = m.schminke.lid; c.fill(); c.globalAlpha = 1; }
			if (k.art === 'pirat' && x > 0) { c.beginPath(); c.moveTo(-23, -14); c.quadraticCurveTo(0, -24, 23, -14); c.quadraticCurveTo(20, 24, 0, 24); c.quadraticCurveTo(-20, 24, -23, -14); st2(c, INK); c.restore(); c.beginPath(); c.moveTo(16, -10); c.quadraticCurveTo(-30, -50, -88, -46); c.moveTo(56, -6); c.lineTo(92, -22); c.strokeStyle = INK; c.lineWidth = 6; c.stroke(); continue; }
			if (shut) { c.beginPath(); if (m.froh) c.arc(0, 8, 15, PI * 1.12, PI * 1.88); else c.arc(0, -4, 15, PI * 0.12, PI * 0.88); c.strokeStyle = INK; c.lineWidth = 4.6; c.lineCap = 'round'; c.stroke(); } else {
				const w = m.wow ? 1.13 : 1; c.beginPath(); c.ellipse(0, 0, 19 * w, 22 * w, 0, 0, 7); st2(c, lin(c, 0, -20, 0, 20, '#dfe4f2', '#fff', '#fff'), 3.2); c.save(); c.clip();
				c.beginPath(); c.arc(gx, 2 + gy, 13, 0, 7); c.fillStyle = lin(c, 0, -10 + gy, 0, 15 + gy, shade(k.auge, 0.55), k.auge, shade(k.auge, 1.5)); c.fill(); c.strokeStyle = shade(k.auge, 0.5); c.lineWidth = 2.4; c.stroke(); c.beginPath(); c.arc(gx, 2 + gy, 7, 0, 7); c.fillStyle = '#1d1022'; c.fill(); c.beginPath(); c.arc(gx - 5, -4 + gy, 4.6, 0, 7); c.arc(gx + 5, 8 + gy, 2.2, 0, 7); c.fillStyle = '#fff'; c.fill();
				if (k.alt || k.art === 'vampir') { c.fillStyle = shade(k.haut, 0.86); c.fillRect(-26, -30, 52, 17); } c.restore();
				c.beginPath(); c.ellipse(0, 0, 19 * w, 22 * w, 0, PI * 1.08, PI * 1.92); c.strokeStyle = INK; c.lineWidth = 5; c.stroke();
				if (!k.kind) { c.beginPath(); c.ellipse(0, -3, 19, 25, 0, PI * 1.2, PI * 1.8); c.strokeStyle = shade(k.haut, 0.66); c.lineWidth = 2.4; c.stroke(); c.strokeStyle = INK; }
				if (k.wimpern) { const o = Math.sign(x) || 1; c.beginPath(); for (const a of [-0.25, -0.62, -0.98]) { c.moveTo(o * Math.cos(a) * 19, Math.sin(a) * 22); c.lineTo(o * Math.cos(a) * 28, Math.sin(a) * 31); } c.lineWidth = 3.4; c.lineCap = 'round'; c.stroke(); }
			}
			if (k.art !== 'alien') { const o = Math.sign(x), up = m.wow ? -9 : m.traurig ? 1 : m.froh ? -4 : 0; c.beginPath(); c.moveTo(-16 * 1, -32 + up + (o < 0 ? 3 : m.traurig ? -9 : 0)); c.quadraticCurveTo(0, -42 + up, 16, -32 + up + (o > 0 ? 3 : m.traurig ? -9 : 0)); c.strokeStyle = m.brau || '#5a3a2a'; c.lineWidth = 6.5 * (k.brau || 1); c.lineCap = 'round'; c.stroke(); }
			c.restore();
		}
	}
	function face(c, k, m) {
		if (m.schminke && m.schminke.lippen) k = { ...k, lippen: m.schminke.lippen };
		const s = k.haut, d = shade(s, 0.74), art = k.art;
		const tier = art === 'loewe' || art === 'hund' || art === 'alpaka' || art === 'einhorn', sm = m.schminke || {};
		if (k.alt) { c.strokeStyle = shade(s, 0.8); c.lineWidth = 2.8; c.lineCap = 'round'; c.beginPath(); for (const o of [-1, 1]) { c.moveTo(o * 22, 36); c.quadraticCurveTo(o * 38, 41, o * 50, 33); c.moveTo(o * 32, 58); c.quadraticCurveTo(o * 41, 68, o * 38, 80); } c.stroke(); }
		if (!tier) for (const o of [-1, 1]) { const g = c.createRadialGradient(o * 57, 42, 2, o * 57, 42, 23), f = art === 'yeti' ? '80,130,220' : art === 'vampir' ? '160,120,190' : '235,60,80'; g.addColorStop(0, `rgba(${f},${mann(k) ? 0.17 : 0.4})`); g.addColorStop(1, `rgba(${f},0)`); c.fillStyle = g; c.fillRect(o * 57 - 24, 18, 48, 48); }
		if (k.sommer) { c.fillStyle = d; for (const [x, y] of [[-50, 34], [-42, 40], [-58, 41], [50, 34], [42, 40], [58, 41]]) { c.beginPath(); c.arc(x, y, 2.2, 0, 7); c.fill(); } }
		if (sm.rouge) for (const o of [-1, 1]) { const g = c.createRadialGradient(o * 56, 42, 3, o * 56, 42, 25); g.addColorStop(0, sm.rouge); g.addColorStop(0.45, sm.rouge); g.addColorStop(1, 'rgba(255,255,255,0)'); c.globalAlpha = 0.72; c.fillStyle = g; c.beginPath(); c.arc(o * 56, 42, 25, 0, 7); c.fill(); c.globalAlpha = 1; }
		if (sm.motiv && MOTIV[sm.motiv.art]) { c.save(); headPath(c, k); c.clip(); MOTIV[sm.motiv.art](c, sm.motiv.farbe, k); c.restore(); }
		eyes(c, k, m);
		if (!tier && art !== 'alien' && art !== 'hexe' && !sm.motiv) { c.fillStyle = 'rgba(255,255,255,.26)'; c.beginPath(); c.ellipse(-3, 28, 3, 10, 0.08, 0, 7); c.fill(); }
		if (tier) {
			c.beginPath(); c.moveTo(-15, 36); c.quadraticCurveTo(0, 28, 15, 36); c.quadraticCurveTo(10, 52, 0, 53); c.quadraticCurveTo(-10, 52, -15, 36); st2(c, art === 'loewe' ? '#8a4a2a' : art === 'einhorn' ? '#ff8fb5' : INK, 2.6); c.beginPath(); c.ellipse(-5, 37, 4, 2.2, 0, 0, 7); c.fillStyle = 'rgba(255,255,255,.6)'; c.fill();
			if (art === 'loewe') { c.fillStyle = '#c98f55'; for (const o of [-1, 1]) for (const [x, y] of [[20, 60], [28, 66], [20, 71]]) { c.beginPath(); c.arc(o * x, y, 2, 0, 7); c.fill(); } }
			c.strokeStyle = INK; c.lineWidth = 4; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, 53); c.lineTo(0, 62); c.stroke(); if (sm.lippen) { c.strokeStyle = sm.lippen; c.lineWidth = 7; }
			if (m.wow) { c.beginPath(); c.ellipse(0, 76, 11, 13, 0, 0, 7); st2(c, '#a3263f', 3.4); } else { c.beginPath(); const q = m.traurig ? -1 : 1; c.moveTo(-20, q > 0 ? 62 : 76); c.quadraticCurveTo(-10, q > 0 ? 76 : 62, 0, q > 0 ? 62 : 68); c.quadraticCurveTo(10, q > 0 ? 76 : 62, 20, q > 0 ? 62 : 76); if (m.froh) { c.moveTo(-9, 69); c.quadraticCurveTo(0, 90, 9, 69); c.fillStyle = '#ff7f8e'; c.fill(); } c.stroke(); }
			return;
		}
		c.strokeStyle = d; c.lineWidth = 4.2; c.lineCap = 'round'; c.beginPath();
		if (art === 'hexe') { c.beginPath(); c.moveTo(-8, 20); c.quadraticCurveTo(-26, 50, -30, 56); c.quadraticCurveTo(-6, 58, 8, 44); st2(c, s, 3.2); c.beginPath(); c.arc(-12, 38, 4, 0, 7); c.fillStyle = '#6f8a48'; c.fill(); } else if (art === 'nikolaus' || k.nase === 0) { c.beginPath(); c.ellipse(0, 36, art === 'nikolaus' ? 15 : 10, art === 'nikolaus' ? 12 : 8, 0, 0, 7); c.fillStyle = art === 'nikolaus' ? '#ef7f76' : shade(s, 0.88); c.fill(); c.beginPath(); c.arc(0, 36, art === 'nikolaus' ? 14 : 9, 0.3, 2.84); c.stroke(); } else if (art === 'alien') { c.moveTo(-6, 38); c.lineTo(-6, 41); c.moveTo(6, 38); c.lineTo(6, 41); c.stroke(); } else if (k.nase === 1) { c.moveTo(-3, 18); c.quadraticCurveTo(-15, 40, 4, 41); c.stroke(); } else if (k.nase === 2) { c.moveTo(-9, 36); c.quadraticCurveTo(0, 45, 9, 36); c.stroke(); } else { c.moveTo(4, 14); c.quadraticCurveTo(18, 42, -4, 42); c.stroke(); }
		c.strokeStyle = INK; c.lineWidth = 4.4; const my = 66;
		if (m.kakao) { c.beginPath(); c.arc(0, my + 2, 7, 0, 7); st2(c, '#a3263f', 3.4); } else if (m.wow) { c.beginPath(); c.ellipse(0, my + 4, 13, 16, 0, 0, 7); st2(c, '#a3263f', 3.8); c.beginPath(); c.ellipse(0, my + 13, 8, 5, 0, 0, 7); c.fillStyle = '#ff7f8e'; c.fill(); } else if (m.froh) {
			const p = () => { c.beginPath(); c.moveTo(-28, my - 5); c.quadraticCurveTo(0, my + 3, 28, my - 5); c.quadraticCurveTo(22, my + 24, 0, my + 24); c.quadraticCurveTo(-22, my + 24, -28, my - 5); c.closePath(); };
			p(); c.fillStyle = '#a3263f'; c.fill(); c.save(); c.clip(); c.fillStyle = '#fff'; c.fillRect(-30, my - 8, 60, 13); c.beginPath(); c.ellipse(0, my + 24, 14, 9, 0, 0, 7); c.fillStyle = '#ff7f8e'; c.fill(); if (k.art === 'pirat') { c.fillStyle = '#ffc531'; c.fillRect(6, my - 8, 9, 14); } if (k.kind) { c.fillStyle = '#a3263f'; c.fillRect(-8, my - 8, 8, 14); } c.restore(); p(); c.strokeStyle = k.lippen || INK; c.lineWidth = k.lippen ? 6 : 4.2; c.stroke();
		} else if (m.traurig) { c.beginPath(); c.moveTo(-16, my + 9); c.quadraticCurveTo(0, my - 7, 16, my + 9); c.strokeStyle = k.lippen || INK; c.stroke(); } else { if (k.lippen) { c.beginPath(); c.moveTo(-19, my); c.quadraticCurveTo(-8, my - 8, 0, my - 3); c.quadraticCurveTo(8, my - 8, 19, my); c.quadraticCurveTo(0, my + 20, -19, my); c.fillStyle = k.lippen; c.fill(); c.beginPath(); c.ellipse(-4, my + 8, 6, 2, 0, 0, 7); c.fillStyle = 'rgba(255,255,255,.5)'; c.fill(); } else { c.beginPath(); c.moveTo(-8, my + 16); c.quadraticCurveTo(0, my + 19, 8, my + 16); c.strokeStyle = shade(s, 0.72); c.lineWidth = 3; c.stroke(); } c.beginPath(); c.moveTo(-19, my); c.quadraticCurveTo(0, my + 13, 19, my); c.strokeStyle = INK; c.lineWidth = k.lippen ? 2.6 : 4.4; c.stroke(); }
		if (art === 'vampir') for (const o of [-1, 1]) { c.beginPath(); c.moveTo(o * 9, my + (m.froh ? 0 : 6)); c.lineTo(o * 12, my + (m.froh ? 14 : 18)); c.lineTo(o * 16, my + (m.froh ? -1 : 4)); st2(c, '#fff', 2); }
	}
	// Kinderschminken: Muster auf der Haut, unter den Haaren
	const st3 = (c, f, lw, d) => { const q = new Path2D(d); c.strokeStyle = f; c.lineWidth = lw; c.lineCap = c.lineJoin = 'round'; c.stroke(q); }, fl = (c, f, d, lw = 0) => { const q = new Path2D(d); c.fillStyle = f; c.fill(q); if (lw) { c.strokeStyle = INK; c.lineWidth = lw; c.lineJoin = 'round'; c.stroke(q); } };
	const seiten = (c, fn) => { for (const o of [-1, 1]) { c.save(); c.scale(o, 1); fn(o); c.restore(); } };
	const MOTIV = {
		tiger(c) { c.globalAlpha = 0.85; c.fillStyle = '#ff9a2e'; c.fillRect(-110, -130, 220, 260); c.globalAlpha = 1; fl(c, '#fff', 'M0 44C-20 40 -44 52 -42 74C-40 96 -14 104 0 104C14 104 40 96 42 74C44 52 20 40 0 44Z'); seiten(c, () => { fl(c, '#fff', 'M12 -24C24 -46 56 -44 62 -22C48 -32 26 -32 12 -24Z'); for (const d of ['M98 0Q78 4 62 2Q80 -6 98 -10Z', 'M98 30Q76 32 58 26Q78 20 98 20Z', 'M94 62Q72 58 56 48Q76 46 96 50Z', 'M98 -34Q84 -32 72 -38Q84 -46 96 -48Z']) fl(c, '#2b1a20', d); }); for (const d of ['M0 -40Q-7 -62 0 -84Q7 -62 0 -40Z', 'M-20 -50Q-32 -68 -26 -88Q-16 -70 -20 -50Z', 'M20 -50Q32 -68 26 -88Q16 -70 20 -50Z']) fl(c, '#2b1a20', d); },
		kaetzchen(c, f, k) { const [r, g, b] = FS.rgb((k && k.haut) || '#fff'), hell = r * 0.3 + g * 0.59 + b * 0.11 < 125 ? '#fff6ea' : INK; seiten(c, () => { st3(c, hell, 3.4, 'M34 52L84 42M34 60L86 60M34 68L82 78'); }); fl(c, f === '#ffffff' ? '#ff9ab4' : f, 'M-13 30Q0 24 13 30Q10 44 0 47Q-10 44 -13 30Z', 2.4); for (const [x, y] of [[-24, 54], [-30, 61], [-23, 67], [24, 54], [30, 61], [23, 67]]) { c.beginPath(); c.arc(x, y, 2.3, 0, 7); c.fillStyle = hell; c.fill(); } },
		clown(c, f) { c.globalAlpha = 0.9; c.beginPath(); c.ellipse(0, 70, 46, 27, 0, 0, 7); c.fillStyle = '#fff'; c.fill(); seiten(c, () => fl(c, '#fff', 'M12 8C12 -42 62 -42 62 8C62 38 12 38 12 8Z')); c.globalAlpha = 1; seiten(c, () => { fl(c, f === '#ffffff' ? '#2b7cf0' : f, 'M37 -58L44 -32H30ZM37 50L43 32H31Z'); c.beginPath(); c.arc(64, 48, 13, 0, 7); c.fillStyle = '#ff6f8e'; c.fill(); }); },
		falter(c, f) { seiten(c, () => { fl(c, f, 'M6 2C10 -58 84 -76 88 -28C90 -4 66 6 44 6C66 10 80 30 64 48C44 60 14 34 6 2Z', 2.8); fl(c, 'rgba(255,255,255,.75)', 'M58 -40a8 8 0 1016 4a8 8 0 10-16 -4ZM56 30a5 5 0 1010 3a5 5 0 10-10 -3Z'); st3(c, INK, 3, 'M2 -14C6 -34 16 -46 22 -50'); }); },
		held(c, f) { fl(c, f, 'M-96 -24C-70 -40 -30 -36 0 -18C30 -36 70 -40 96 -24V14C78 40 24 40 0 20C-24 40 -78 40 -96 14Z', 3); fl(c, '#ffc531', 'M6 -92L-16 -62H-3L-10 -38L16 -70H3L12 -92Z', 2.6); },
		schnurr(c, f) { fl(c, f === '#f0386b' ? INK : f, 'M0 49C-9 41 -28 42 -38 54C-44 62 -54 60 -54 52C-62 66 -44 74 -30 68C-16 66 -6 60 0 55C6 60 16 66 30 68C44 74 62 66 54 52C54 60 44 62 38 54C28 42 9 41 0 49Z', f === '#ffffff' ? 2.2 : 0); },
		sternchen(c, f) { seiten(c, (o) => { for (const [x, y, r] of [[60, 34, 11], [76, 14, 7], [44, 54, 6], [70, -30, 7]]) { c.save(); c.translate(x, y); c.scale(o * r / 20, r / 20); DEKO.stern(c, f); c.restore(); } }); },
	};
	// Quarkmaske mit Gurkenscheiben
	function maske(c, k) {
		c.save(); headPath(c, k); c.clip(); c.beginPath(); for (let i = 0; i <= 48; i++) { const a = i / 48 * 2 * PI, q = 1 + 0.03 * Math.sin(a * 9); c.lineTo(Math.cos(a) * 82 * q, 12 + Math.sin(a) * 88 * q); } c.closePath(); c.ellipse(0, 72, 27, 15, 0, 0, 7, true); c.fillStyle = '#b9e6c2'; c.fill('evenodd'); c.strokeStyle = '#6fb585'; c.lineWidth = 3; c.stroke(); c.restore();
		c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 5; c.lineCap = 'round'; c.beginPath(); c.moveTo(-50, -48); c.quadraticCurveTo(-26, -64, 0, -64); c.stroke();
		for (const [x, y] of k.art === 'alien' ? [[-44, 8], [0, -8], [44, 8]] : [[-36, 8], [36, 8]]) { c.beginPath(); c.arc(x, y, 25, 0, 7); st2(c, '#3f9a4a', 3); c.beginPath(); c.arc(x, y, 20, 0, 7); c.fillStyle = '#d9f5c2'; c.fill(); for (let i = 0; i < 7; i++) { const a = i * PI * 2 / 7 + x; c.beginPath(); c.ellipse(x + Math.cos(a) * 9, y + Math.sin(a) * 9, 4, 2, a, 0, 7); c.fillStyle = '#8fc96f'; c.fill(); } }
	}
	function topping(c, k) { // was über den Haaren sitzt
		if (k.art === 'einhorn') { c.beginPath(); c.moveTo(-15, -84); c.lineTo(0, -196); c.lineTo(15, -84); c.quadraticCurveTo(0, -76, -15, -84); c.closePath(); st2(c, lin(c, -14, 0, 14, 0, '#fff0b0', '#ffc531', '#e0902a'), 3.2); c.strokeStyle = 'rgba(150,90,10,.6)'; c.lineWidth = 2.6; for (const y of [-100, -120, -140, -160]) { const w = 13 * (196 + y) / 110; c.beginPath(); c.moveTo(-w, y); c.quadraticCurveTo(0, y + 9, w, y - 7); c.stroke(); } }
		if (k.art === 'roboter') { c.beginPath(); c.moveTo(0, -98); c.lineTo(0, -152); c.strokeStyle = INK; c.lineWidth = 9; c.lineCap = 'round'; c.stroke(); c.strokeStyle = '#c5d2de'; c.lineWidth = 4; c.stroke(); c.beginPath(); c.arc(0, -158, 12, 0, 7); st2(c, '#ffc531', 3.2); }
		if (k.art === 'alien') for (const o of [-1, 1]) { c.beginPath(); c.moveTo(o * 34, -96); c.quadraticCurveTo(o * 40, -140, o * 62, -160); c.strokeStyle = INK; c.lineWidth = 10; c.lineCap = 'round'; c.stroke(); c.strokeStyle = k.haut; c.lineWidth = 5; c.stroke(); c.beginPath(); c.arc(o * 64, -164, 12, 0, 7); st2(c, '#ffc531', 3.2); }
	}

	// ---------- Alles zusammen ----------
	const layer = (w, h) => { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; return cv; };
	class Bild {
		constructor(w, h) { this.w = w; this.h = h; this.hinten = layer(w, h); this.vorn = layer(w, h); this.bart = layer(w, h); this.schatten = layer(w, h); }
		// Gibt den Speicher sofort frei. Tablets erlauben nur wenig Platz für Leinwände, danach bleibt das Bild leer.
		frei() { for (const k of ['hinten', 'vorn', 'bart', 'schatten']) this[k].width = this[k].height = 0; }
		// T: [Maßstab, x, y] der Ansicht
		haare(st, T) {
			const get = (cv) => { const c = cv.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, this.w, this.h); c.setTransform(T[0], 0, 0, T[0], T[1], T[2]); return c; };
			let c = get(this.hinten); const S = st.s; for (const s of S) if (s.z === 'hinten') strand(c, st, s);
			for (const k of ['oben']) if (st.ties[k] && st.ties[k].art === 'zopf') for (const s of S) if (s.tie === k && s.z === 'vorn') strand(c, st, s);
			c = get(this.bart); this.hatBart = false; for (const s of S) if (s.z === 'bart' && s.len) { this.hatBart = true; strand(c, st, s); }
			c = get(this.vorn); for (const s of S) if (s.z === 'vorn') tuft(c, st, s);
			for (const s of S) if (s.z === 'vorn') strand(c, st, s);
			for (const k in st.ties) braid(c, st, k);
			// Licht von links oben, Schatten nach rechts unten: gibt dem Haar Fülle
			c.globalCompositeOperation = 'source-atop'; let v = c.createRadialGradient(-48, -92, 6, -40, -70, 130); v.addColorStop(0, 'rgba(255,255,255,.3)'); v.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = v; c.fillRect(-180, -260, 360, 420); v = c.createLinearGradient(-60, -60, 170, 160); v.addColorStop(0.35, 'rgba(40,0,50,0)'); v.addColorStop(1, 'rgba(40,0,50,.34)'); c.fillStyle = v; c.fillRect(-300, -300, 600, 800); c.globalCompositeOperation = 'source-over';
			const g = this.schatten.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, this.w, this.h); g.drawImage(this.vorn, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = INK; g.fillRect(0, 0, this.w, this.h);
			this.farbe = S.find((s) => s.z === 'vorn'); this.brau = css(dark(rgb(st.natur), st.natur > '#c' ? 0.62 : 0.8));
		}
		// Zeichnet den Menschen auf c, dessen Ansicht schon auf T steht
		mensch(c, k, st, T, m = {}, cape = null, H = 420) {
			const put = (cv) => { c.save(); c.setTransform(...(m.base || [1, 0, 0, 1, 0, 0])); c.drawImage(cv, 0, 0); c.restore(); };
			m.brau = this.brau;
			put(this.hinten); body(c, k, cape, H); head(c, k);
			if (this.hatBart) put(this.bart);
			c.save(); headPath(c, k); c.clip(); c.globalAlpha = 0.2; c.save(); const b = m.base || [1, 0, 0, 1, 0, 0]; c.setTransform(b[0], b[1], b[2], b[3], b[4], b[5] + 9 * T[0]); c.drawImage(this.schatten, 0, 0); c.restore(); c.restore();
			m.schminke = st.schminke; face(c, k, m); if (st.schminke && st.schminke.maske) maske(c, k); if (st.brille) brille(c, st.brille.farbe);
			put(this.vorn); topping(c, k);
			if (st.kopf) KOPF[st.kopf.art](c, st.kopf.farbe);
			for (const d of st.deko) ding(c, DEKO, d.art, d.x, d.y, d.farbe);
			for (const [art, x, y] of st.dinge) ding(c, DINGE, art, x, y);
			for (const s of st.s) if (s.glit > 0.2) for (let i = 1; i < s.n; i += 3) if (noise(s.id * 3 + i) > 0.1) funkel(c, s.pts[2 * i], s.pts[2 * i + 1], (2.6 + 3.4 * Math.abs(Math.sin((m.t || 0) * 2.4 + s.id * 3 + i))) * s.glit);
			for (const [x, y, r] of st.schaum) blase(c, x, y, r);
			if (st.s.some((s) => s.dirt > 0.4)) for (let i = 0; i < 3; i++) { const t = (m.t || 1) * 1.6 + i * 2.1, x = Math.cos(t) * (110 + i * 14), y = -110 + Math.sin(t * 1.7) * 26 - i * 12; c.fillStyle = INK; c.beginPath(); c.arc(x, y, 4, 0, 7); c.fill(); c.fillStyle = 'rgba(255,255,255,.8)'; c.beginPath(); c.ellipse(x - 4, y - 5, 5, 3, 0.6, 0, 7); c.ellipse(x + 4, y - 5, 5, 3, -0.6, 0, 7); c.fill(); }
		}
	}
	function funkel(c, x, y, r) { c.beginPath(); for (let i = 0; i < 8; i++) { const a = i * PI / 4, q = i % 2 ? r * 0.35 : r * 1.5; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.closePath(); c.fillStyle = '#fffbe0'; c.fill(); }
	function blase(c, x, y, r) { c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = 'rgba(255,255,255,.93)'; c.fill(); c.strokeStyle = '#9fc6e4'; c.lineWidth = 2; c.stroke(); c.beginPath(); c.arc(x + r * 0.15, y + r * 0.2, r * 0.6, 0.2, 1.6); c.strokeStyle = '#c9e2f3'; c.lineWidth = 2.4; c.stroke(); }

	// Brustbild auf einer eigenen Leinwand, zum Beispiel für das Wunschfoto
	function portrait(cv, k, st, o = {}) {
		const w = cv.width, h = cv.height, c = cv.getContext('2d'), s = Math.min(w / (o.breite || 400), h / (o.hoehe || 470)), T = [s, w / 2, h * (o.mitte || 0.44)], b = new Bild(w, h);
		c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = o.grund || '#ffd35c'; c.fillRect(0, 0, w, h);
		if (o.grund !== null) { c.save(); c.translate(w / 2, h * 0.44); c.fillStyle = 'rgba(255,255,255,.2)'; for (let i = 0; i < 12; i++) { c.rotate(PI / 6); c.beginPath(); c.moveTo(0, 0); c.lineTo(w * 1.2, -w * 0.13); c.lineTo(w * 1.2, w * 0.13); c.fill(); } c.restore(); }
		b.haare(st, T); c.setTransform(s, 0, 0, s, T[1], T[2]); b.mensch(c, k, st, T, { froh: true, by: 30, ...o.m }, o.cape || null, (h - T[2]) / s + 20); c.setTransform(1, 0, 0, 1, 0, 0); b.frei(); return cv;
	}

	Object.assign(FS, { Bild, portrait, lock, malDeko: (c, a, x, y, f, k) => ding(c, DEKO, a, x, y, f, k), malKopf: (c, a, f) => KOPF[a](c, f), malBrille: brille, malDing: (c, a, x, y) => ding(c, DINGE, a, x, y), funkel, blase, MOTIV, INK, shade });
})();
