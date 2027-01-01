// Das Haarmodell ohne Grafik: jede Strähne ist eine Kette kurzer Stücke, die einzeln gekämmt, gefärbt, gelockt und geschnitten werden.
(function () {
	const FS = globalThis.FS = globalThis.FS || {};
	const L = 10, N = 44, MAX = L * N; // Stücklänge, Stücke je Strähne, größte Länge
	const RX = 92, RY = 104, CY = -8; // Schädel, von vorn gesehen
	const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), lerp = (a, b, k) => a + (b - a) * k;
	const PI = Math.PI, DOWN = PI / 2;
	const turn = (a, b, k) => { let d = (b - a) % (2 * PI); if (d > PI) d -= 2 * PI; if (d < -PI) d += 2 * PI; return a + d * k; };
	function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
	const noise = (i) => { const v = Math.sin(i * 127.1) * 43758.5453; return (v - Math.floor(v)) * 2 - 1; };
	const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));

	// Wohin ein Haar an dieser Stelle von selbst fällt. null: es liegt auf dem Kopf auf und bleibt, wie es gekämmt wurde.
	function fall(x, y, a, bart) {
		if (bart || y > 40) return DOWN;
		const ex = x / RX, ey = (y - CY) / RY, s = Math.hypot(ex, ey);
		if (s < 0.97) return y < -45 ? null : DOWN - (Math.abs(x) > 45 ? Math.sign(x) * 0.22 : 0);
		if (ey > 0) return DOWN;
		const side = Math.abs(x) > 8 ? Math.sign(x) : Math.sign(Math.cos(a)) || 1;
		return Math.atan2(Math.abs(ex) * RY, (-ey / s) * RX * side);
	}
	// Ausgangslage: vom Scheitel zur Seite, am Kopf entlang und dann nach unten
	function lay(s) {
		let x = s.x, y = s.y;
		const side = s.phi >= 0 ? 1 : -1;
		for (let i = 0; i < N; i++) {
			const ex = x / RX, ey = (y - CY) / RY, r = Math.hypot(ex, ey) || 1;
			let a = DOWN;
			if (s.z === 'bart') a = s.lippe && i < 3 ? (side > 0 ? 0.35 : PI - 0.35) : DOWN - clamp(x / 160, -0.4, 0.4) * (i < 4 ? 1 : 0.2);
			else if (s.z === 'vorn') {
				if (r < 0.97 && y < -45) { const tx = -ey * RX * side, ty = Math.abs(ex) * RY, tl = Math.hypot(tx, ty) || 1, o = 0.55; a = Math.atan2(ty / tl + (ey / r) * o, tx / tl + (ex / r) * o); }
				else a = fall(x, y, side > 0 ? 0 : PI);
			}
			s.ang0[i] = a + noise(s.id * 3.7 + 1) * 0.05;
			x += Math.cos(s.ang0[i]) * L; y += Math.sin(s.ang0[i]) * L; s.y0[i] = y;
		}
	}
	const lenToY = (s, y) => { for (let i = 0; i < N; i++) if (s.y0[i] >= y) return (i + 1) * L; return MAX; };

	function strand(id, z, x, y, phi, t, w) {
		const f = () => new Float32Array(N);
		const s = { id, z, x, y, phi, t, w, r: (noise(id * 9.3 + 4) + 1) / 2, len: 0, ang: f(), ang0: f(), y0: f(), cu: f(), kr: f(), col: new Float32Array(3 * N), wet: 0, foam: 0, dirt: 0, knot: 0, gel: 0, spray: 0, glit: 0, vol: 0, ab: 0, ww: 0, wv: 0, tie: null, n: 0, pts: new Float32Array(2 * N + 2) };
		s.pony = z === 'vorn' && t < 0.3 && Math.abs(phi) < 0.56;
		return s;
	}
	// o: { farbe, laenge, struktur: 'glatt'|'wellen'|'locken'|'afro', bart: siehe unten, maehne, dreck, knoten, seed }
	function neu(o = {}) {
		const st = { natur: o.farbe || '#6b3f26', s: [], ties: {}, bandfarbe: '#f0386b', deko: [], kopf: null, brille: null, schaum: [], dinge: [], schminke: {}, maehne: !!o.maehne };
		let id = 1;
		const add = (...a) => { const s = strand(id++, ...a); lay(s); st.s.push(s); return s; };
		for (let r = 0; r < 2; r++) for (let i = 0; i < 13; i++) { const u = (i + (r ? 0.5 : 0)) / 12.5 * 2 - 1; add('hinten', u * 82, 34 - r * 16 - Math.abs(u) * 10, u, 1, 21); }
		if (o.maehne) {
			for (const [t, sc, k] of [[1, 1.02, 34], [0.6, 0.98, 30], [0.2, 0.92, 28]]) for (let i = 0; i < k; i++) {
				const phi = ((i + t * 0.5) / k) * 2 * PI - PI, x = Math.sin(phi) * RX * sc, y = CY + 6 - Math.cos(phi) * RY * sc * (Math.abs(phi) > 1.9 ? 1.06 : 1);
				if (Math.abs(phi) > 2.7 && t < 1) continue;
				const s = add('vorn', x, y, phi, t, 20); s.pony = false; s.ab = 1; s.ang0.fill(Math.atan2(y, x));
			}
		} else {
			const phis = []; for (let i = 0; i < 19; i++) phis.push(((i - 9) / 9) * 1.66);
			phis.sort((a, b) => Math.abs(b) - Math.abs(a));
			for (const t of [1, 0.76, 0.5, 0.25, 0]) phis.forEach((p, i) => {
				const phi = clamp(p + (t === 0.76 || t === 0.25 ? 0.09 * (p < 0 ? 1 : -1) : 0), -1.7, 1.7), hl = 0.53 + 0.4 * Math.min(1, (Math.abs(phi) / 1.35) ** 2), sc = lerp(hl, 1, t);
				if (Math.abs(phi) > 1.25 && (t === 0.25 || t === 0.76)) return;
				add('vorn', Math.sin(phi) * RX * sc + noise(i + t * 50) * 2, CY - Math.cos(phi) * RY * sc, phi || 0.02, t, 19);
			});
		}
		if (o.bart) {
			for (let r = 0; r < 3; r++) for (let i = 0; i < 13 - r; i++) { const u = (i / (12 - r)) * 2 - 1, a = u * 1.25; add('bart', Math.sin(a) * (84 - r * 13), 18 + Math.cos(a) * (84 - r * 14) * (r ? 0.96 : 1), u, r / 2, 16); }
			for (const u of [-0.95, 0.95, -0.6, 0.6, -0.22, 0.22]) { const s = strand(id++, 'bart', u * 22, 47, u, 0, 12); s.lippe = true; lay(s); st.s.push(s); }
		}
		const c = rgb(st.natur), y = LEVEL[o.laenge] || LEVEL.schulter;
		for (const s of st.s) {
			for (let i = 0; i < N; i++) s.col.set(c, 3 * i);
			s.ang.set(s.ang0);
			const j = 1 + noise(s.id * 5.1) * 0.05;
			if (s.z === 'bart') s.len = bartlaenge(s, o.bart) * j;
			else if (o.maehne) s.len = 95 * j;
			else if (o.struktur === 'afro') { s.len = s.z === 'hinten' ? 70 : 78 * j; s.ab = 1; const a = Math.atan2(s.y - 25, s.x) + noise(s.id) * 0.25; s.ang0.fill(s.z === 'hinten' ? Math.atan2(0.5, s.x / 60) : a); s.ang.set(s.ang0); }
			else if (o.laenge === 'kurz') s.len = 36 * j;
			else if (o.laenge === 'mittel') s.len = (s.z === 'hinten' ? 50 : 66) * j;
			else if (o.laenge === 'stoppel') s.len = 10;
			else s.len = Math.min(MAX, lenToY(s, y) * j);
			const cu = { afro: 1, locken: 0.95, wellen: 0.4 }[o.struktur] || 0;
			if (s.z !== 'bart') { s.cu.fill(cu); if (cu && s.len > 60) s.len = Math.min(MAX, s.len * (1 + 0.2 * cu)); }
			s.dirt = o.dreck && s.len ? 0.6 + 0.4 * s.r : 0; s.knot = o.knoten && s.z !== 'bart' ? 0.7 + 0.3 * s.r : 0;
			form(st, s, 0);
		}
		return st;
	}
	// Bärte: 'ab' (kann nachwachsen), 'stoppel', 'schnurr', 'kinn', 'voll', 'lang'
	const bartlaenge = (s, art) => (art === 'ab' ? 0 : s.lippe ? (art === 'stoppel' ? 9 : 26) : art === 'stoppel' ? 9 : art === 'schnurr' ? 0 : art === 'kinn' ? (Math.abs(s.phi) < 0.36 ? 40 : 0) : art === 'lang' ? 88 : 42);
	const LEVEL = { kinn: 105, schulter: 168, lang: 270 };

	const frizz = (s) => s.knot * (1 - s.wet * 0.4);
	const shrink = (s, i) => 1 - 0.2 * s.cu[i] * (1 - s.wet * 0.7);
	// Länge, wie man sie sieht: Locken ziehen das Haar zusammen
	function eff(s) { let e = 0; for (let i = 0; i * L < s.len; i++) e += Math.min(L, s.len - i * L) * (1 - 0.2 * s.cu[i]); return e; }

	// ---------- Zöpfe ----------
	const SEITEN = ['links', 'oben', 'rechts'];
	function tiePos(seite, art) {
		if (seite === 'oben') return [0, -124];
		const x = art === 'dutt' ? 66 : 99, y = art === 'dutt' ? -96 : -4;
		return [seite === 'links' ? -x : x, y];
	}
	function assign(st) {
		const T = st.ties;
		for (const s of st.s) {
			let k = null;
			if (s.z !== 'bart' && !(s.pony && s.ang[1] > 0.95 && s.ang[1] < 2.2)) {
				const own = s.x < 0 ? 'links' : 'rechts', high = s.z === 'vorn' && s.t >= 0.5 && Math.abs(s.phi) < 0.8;
				if (T.oben && (high || (!T.links && !T.rechts))) k = 'oben'; else if (T[own]) k = own;
			}
			if (k) { const [px, py] = tiePos(k, T[k].art); s.td = Math.hypot(px - s.x, py - s.y) * 1.12 + 4; if (eff(s) < s.td + 14) k = null; }
			s.tie = k;
		}
	}

	// Rechnet die Punkte einer Strähne aus. dt > 0: das Haar fällt dabei langsam in seine Lage.
	function form(st, s, dt) {
		const P = s.pts, n = Math.min(N, Math.ceil(s.len / L)); s.n = n;
		let x = s.x, y = s.y; P[0] = x; P[1] = y;
		const dry = 1 - s.wet, hold = Math.max(s.gel, s.spray) * dry, tie = s.tie && st.ties[s.tie];
		const [px, py] = tie ? tiePos(s.tie, tie.art) : [0, 0]; let u = 0;
		for (let i = 0; i < n; i++) {
			const d = i * L, step = Math.min(L, s.len - d) * shrink(s, i);
			if (dt > 0 && !tie) {
				let to = fall(x, y, s.ang[i], s.z === 'bart'), f = clamp((d - 25) / 45) * (1 - hold * clamp((230 - d) / 80));
				if (s.wet > 0.3) { f = Math.max(f, s.wet * 0.7 * clamp(d / 25)); if (to === null && s.ab) to = s.x < 0 ? 2.2 : 0.95; }
				else if (s.ab) { to = s.ang0[i]; f = 0.5 * s.ab * (1 - hold); }
				if (to !== null) s.ang[i] = turn(s.ang[i], to, 1 - Math.exp(-dt * 5 * f));
			}
			let a = s.ang[i] + s.ww * ((i + 2) / 12) + noise(s.id * 13 + i * 7) * frizz(s) * (i > 1 ? 1 : 0.4);
			if (tie) {
				u += step;
				if (u <= s.td) { // auf dem Weg zum Haargummi, außen am Kopf entlang
					const k = u / s.td, mx = (s.x + px) / 2, my = (s.y + py) / 2, r = Math.hypot(mx / RX, (my - CY) / RY) || 1, b = s.z === 'vorn' ? Math.max(1, 0.98 / r) * 0.5 + 0.5 : 1, cx = mx * b, cy = CY + (my - CY) * b;
					x = (1 - k) ** 2 * s.x + 2 * k * (1 - k) * cx + k * k * px; y = (1 - k) ** 2 * s.y + 2 * k * (1 - k) * cy + k * k * py;
					P[2 * i + 2] = x; P[2 * i + 3] = y; continue;
				}
				const e = u - s.td, o = s.r * 2 - 1, out = s.tie === 'links' ? -1 : s.tie === 'rechts' ? 1 : o < 0 ? -1 : 1;
				if (tie.art === 'dutt') { const w = e / 14 + s.r * 6; x = px + Math.cos(w) * 16 * (0.4 + s.r * 0.6); y = py - 14 + Math.sin(w) * 16 * (0.4 + s.r * 0.6); P[2 * i + 2] = x; P[2 * i + 3] = y; continue; }
				if (e - step <= 0) { x = px; y = py; }
				if (tie.art === 'flecht') { const q = zopfweg(s.tie, e); x = q[0] + o * 5; y = q[1]; P[2 * i + 2] = x + s.ww * e * 0.3; P[2 * i + 3] = y; continue; }
				const start = s.tie === 'oben' ? -DOWN + out * (0.35 + Math.abs(o) * 0.75) : DOWN - out * (0.75 + o * 0.45);
				a = turn(start, DOWN - out * (s.tie === 'oben' ? -0.02 : 0.03) - o * 0.1, clamp(e / (s.tie === 'oben' ? 95 : 70)) ** 1.3) + s.ww * e / 120;
			}
			x += Math.cos(a) * step; y += Math.sin(a) * step;
			const c = s.cu[i] * (1 - s.wet * 0.75), m = Math.min(1, (i + 1) / 3);
			const off = c * 8.5 * Math.sin((i + 1) * 1.45 + s.id * 1.9) * m + s.kr[i] * dry * (i % 2 ? 4.5 : -4.5) * m;
			P[2 * i + 2] = x - Math.sin(a) * off; P[2 * i + 3] = y + Math.cos(a) * off;
		}
	}
	// Verlauf eines geflochtenen Zopfs ab dem Haargummi
	function zopfweg(seite, e) {
		if (seite !== 'oben') { const o = seite === 'links' ? -1 : 1, k = clamp(e / 60); return [o * (99 + 15 * Math.sin(k * 1.57) - Math.max(0, e - 90) * 0.06), -4 + e * (0.72 + 0.28 * k)]; }
		const a = clamp(e / 170) * 1.95, r = 104; // im Bogen über den Kopf, dann an der Seite hinunter
		if (e < 170) return [Math.sin(a) * r * 1.12 + 4 * a, -124 - Math.sin(clamp(e / 100) * PI) * 20 + (1 - Math.cos(a)) * r * 0.9];
		const q = zopfweg('oben', 169.9); return [q[0] - (e - 170) * 0.05, q[1] + e - 170];
	}
	function step(st, dt) {
		let m = 0;
		for (const s of st.s) { if (!Number.isFinite(s.ww + s.wv)) s.ww = s.wv = 0; s.wv += (-90 * s.ww - 7 * s.wv) * dt; s.ww = clamp(s.ww + s.wv * dt, -1.1, 1.1); m = Math.max(m, Math.abs(s.ww) + Math.abs(s.wv) * 0.08); }
		assign(st);
		for (const s of st.s) form(st, s, dt);
		return m;
	}
	const settle = (st, sec = 3) => { for (let t = 0; t < sec; t += 0.05) step(st, 0.05); for (const s of st.s) { s.ww = s.wv = 0; form(st, s, 0); } return st; };

	const KEYS = ['ang', 'cu', 'kr', 'col'], VALS = ['len', 'wet', 'foam', 'dirt', 'knot', 'gel', 'spray', 'glit', 'vol', 'ab'];
	function snap(st) { return { s: st.s.map((s) => { const o = {}; for (const k of KEYS) o[k] = s[k].slice(); for (const k of VALS) o[k] = s[k]; return o; }), rest: JSON.stringify([st.ties, st.deko, st.kopf, st.brille, st.schaum, st.dinge, st.schminke || {}]) }; }
	function back(st, q) { q.s.forEach((o, i) => { const s = st.s[i]; for (const k of KEYS) s[k].set(o[k]); for (const k of VALS) s[k] = o[k]; }); [st.ties, st.deko, st.kopf, st.brille, st.schaum, st.dinge, st.schminke] = JSON.parse(q.rest); }

	Object.assign(FS, { L, N, MAX, RX, RY, CY, DOWN, LEVEL, SEITEN, clamp, lerp, turn, rng, noise, rgb, neu, form, step, settle, eff, lenToY, tiePos, zopfweg, assign, snap, back });
})();
