// Was die Werkzeuge mit den Haaren machen. Ebenfalls ohne Grafik, damit es sich testen lässt.
(function () {
	const FS = globalThis.FS, { L, N, MAX, DOWN, clamp, lerp, turn, rgb } = FS;
	const STUFEN = { stoppel: 10, kurz: 34, mittel: 62 };
	const RADIUS = { shampoo: 36, dusche: 46, handtuch: 46, foehn: 100, schere: 13, maschine: 22, rasierer: 20, trank: 46, farbe: 26, kamm: 32, lockenstab: 30, glaetteisen: 30, kreppeisen: 30, gel: 34, haarspray: 60, glitzer: 40, massage: 60 };

	const LAENGE = ['schere', 'maschine', 'rasierer', 'trank'], EISEN = ['lockenstab', 'glaetteisen', 'kreppeisen'];

	const hue = (h) => { const f = (n) => { const k = (n + h * 12) % 12; return Math.round(255 * (0.54 - 0.44 * Math.max(-1, Math.min(k - 3, 9 - k, 1)))); }; return [f(0), f(8), f(4)]; };
	function abschneiden(s, len, weg) {
		if (s.len <= len) return false;
		const from = Math.floor(len / L), pts = [], cols = [];
		for (let i = from; i <= s.n; i++) { pts.push(s.pts[2 * i], s.pts[2 * i + 1]); cols.push(s.col[3 * Math.min(i, N - 1)], s.col[3 * Math.min(i, N - 1) + 1], s.col[3 * Math.min(i, N - 1) + 2]); }
		if (weg && s.len - len > 5 && pts.length >= 4) weg.push({ pts, cols, w: s.w });
		const k = Math.max(0, Math.ceil(len / L) - 1); // was nachwächst, hat die Farbe der Spitze
		for (let i = k + 1; i < N; i++) { s.col.copyWithin(3 * i, 3 * k, 3 * k + 3); s.cu[i] = s.cu[k]; s.kr[i] = s.kr[k]; }
		s.len = len; return true;
	}

	// x, y: wo das Werkzeug ist, dx, dy: wie weit es sich seit dem letzten Mal bewegt hat (alles in Kopfmaßen)
	function tu(st, art, x, y, dx, dy, dt, o = {}) {
		const r = o.r || RADIUS[art] || 30, r2 = r * r, ev = { weg: [], hit: 0, nass: false, sauber: 0 }, move = Math.hypot(dx, dy), dir = Math.atan2(dy, dx);
		const mx = x - dx / 2, my = y - dy / 2, half = move / 2, ux = move ? dx / move : 0, uy = move ? dy / move : 0;
		const near = (px, py) => { const t = clamp((px - mx) * ux + (py - my) * uy, -half, half), a = px - mx - ux * t, b = py - my - uy * t; return a * a + b * b; }; // Abstand zum Weg des Werkzeugs
		if (art === 'dusche' || art === 'handtuch') st.schaum = st.schaum.filter((b) => (b[0] - x) ** 2 + (b[1] - y) ** 2 > (r + 6) ** 2);
		if (art === 'shampoo') ev.schaum = 0;
		const amBart = (art === 'maschine' || art === 'rasierer') && st.s.some((s) => s.z === 'bart' && near(s.x, s.y) < (r + 7) ** 2); // dann bleiben die Haare daneben verschont
		// Was hinten wächst, schert man am Kopf mit. Neben dem Hals nur, wenn die Seiten schon kurz sind, sonst kostet die Bartrasur die Frisur.
		const kurzeSeite = [-1, 1].map((o) => { const l = st.s.filter((s) => s.z === 'vorn' && s.phi * o > 0.9); return l.filter((s) => s.len > 45).length < l.length * 0.4; });
		for (const s of st.s) {
			let first = -1, cnt = 0, dmin = 1e9; const P = s.pts;
			for (let i = 0; i <= s.n; i++) { const d = near(P[2 * i], P[2 * i + 1]); if (d < r2) { if (first < 0) first = i; cnt++; dmin = Math.min(dmin, d); } }
			const hidden = s.z === 'hinten' && first < 0 && Math.abs(s.x - x) < r && y < 60 && y > -110; // Hinterkopf mitbehandeln
			if (first < 0 && !hidden) continue;
			const each = (fn) => { for (let i = Math.max(0, first - 1); i <= Math.min(N - 1, s.n); i++) if (near(P[2 * i], P[2 * i + 1]) < r2) fn(i); };
			// Maschine und Rasierer scheren, wo die Haare wachsen. Was von oben darüberhängt, bleibt stehen.
			const wurzel = () => (s.z === 'hinten' ? (y < 38 && !amBart) || kurzeSeite[s.x < 0 ? 0 : 1] : near(s.x, s.y) < (r + 7) ** 2);
			ev.hit += cnt; const vorher = s.len;
			const near01 = first < 0 ? 0.6 : 1 - Math.sqrt(dmin) / r;
			switch (art) {
				case 'schere': if (first > 0 && s.len > first * L - 4) abschneiden(s, Math.max(6, first * L - 4), ev.weg); break;
				case 'maschine': { const g = STUFEN[o.stufe || 'kurz'] + (s.r - 0.5) * 3; if (wurzel()) abschneiden(s, g, ev.weg); else if (first * L > 130 && !amBart) abschneiden(s, first * L, ev.weg); break; }
				case 'rasierer': if (wurzel()) abschneiden(s, 0, ev.weg); else if (first * L > 130 && !amBart) abschneiden(s, first * L, ev.weg); break;
				case 'trank': { if (s.len < 1) for (let i = 0; i < N; i++) s.col.set(rgb(st.natur), 3 * i); const lim = s.z === 'bart' ? (s.lippe ? 34 : 130) : s.z === 'hinten' ? 260 : MAX; if (s.len < lim) { s.len = Math.min(lim, s.len + dt * (50 + 60 * near01)); ev.waechst = true; } break; }
				case 'farbe': {
					const c = o.regenbogen ? null : o.farbe === 'natur' ? rgb(st.natur) : rgb(o.farbe), k = Math.min(1, dt * 14);
					each((i) => { const q = c || hue((((P[2 * i + 1] * 0.0042 + P[2 * i] * 0.0012) % 1) + 1.65) % 1); for (let j = 0; j < 3; j++) s.col[3 * i + j] = lerp(s.col[3 * i + j], q[j], k); });
					if (s.n && near(P[2 * s.n], P[2 * s.n + 1]) < r2) for (let i = s.n; i < N; i++) s.col.copyWithin(3 * i, 3 * (s.n - 1), 3 * s.n);
					break;
				}
				case 'kamm': case 'gel': {
					if (move < 0.3) break;
					const gel = art === 'gel', k = clamp(move / (gel ? 16 : 24));
					if (gel) { s.gel = Math.min(1, s.gel + move / 45); s.wet *= 0.96; for (let i = 0; i < N; i++) s.ang[i] = turn(s.ang[i], dir + (s.z === 'vorn' ? s.phi * 0.22 : 0), k * 0.8); } else {
						each((i) => { s.ang[i] = turn(s.ang[i], dir, k); });
						for (let i = first - 1, q = k * 0.6; i >= 0 && i > first - 5; i--, q *= 0.7) s.ang[i] = turn(s.ang[i], dir, q);
						for (let i = first + cnt; i < N && i < first + cnt + 3; i++) s.ang[i] = turn(s.ang[i], dir, k * 0.3);
						s.gel = Math.max(0, s.gel - move / 220); s.ab = Math.max(0, s.ab - move / 400); s.vol = Math.max(0, s.vol - move / 300);
						if (s.knot) s.knot = Math.max(0, s.knot - move / 130);
					}
					s.spray = 0; s.wv += clamp(dx * 0.05, -1, 1) * -Math.sin(s.ang[clamp(first, 0, N - 1)]);
					break;
				}
				case 'lockenstab': if (s.wet > 0.3) { ev.nass = true; break; } each((i) => { for (let j = -1; j < 2; j++) if (s.cu[i + j] !== undefined) { s.cu[i + j] = Math.min(1, s.cu[i + j] + dt * 5); s.kr[i + j] = Math.max(0, s.kr[i + j] - dt * 5); } }); if (first <= 2) for (let i = 0; i < 3; i++) s.cu[i] = Math.min(1, s.cu[i] + dt * 5); if (s.len < 24) ev.kurz = true; break;
				case 'glaetteisen': if (s.wet > 0.3) { ev.nass = true; break; } each((i) => { for (let j = -1; j < 2; j++) if (s.cu[i + j] !== undefined) { s.cu[i + j] = Math.max(0, s.cu[i + j] - dt * 5); s.kr[i + j] = Math.max(0, s.kr[i + j] - dt * 5); } }); s.ab = st.maehne ? s.ab : Math.max(0, s.ab - dt * 3); s.knot = Math.max(0, s.knot - dt * 2); s.gel = Math.max(0, s.gel - dt); break;
				case 'kreppeisen': if (s.wet > 0.3) { ev.nass = true; break; } each((i) => { for (let j = -1; j < 2; j++) if (s.kr[i + j] !== undefined) { s.kr[i + j] = Math.min(1, s.kr[i + j] + dt * 5); s.cu[i + j] = Math.max(0, s.cu[i + j] - dt * 5); } }); break;
				case 'haarspray': s.spray = Math.min(1, s.spray + dt * 3); break;
				case 'glitzer': s.glit = Math.min(1, s.glit + dt * 3); break;
				case 'shampoo': {
					s.foam = Math.min(1, s.foam + (hidden ? 0.5 : near01 + 0.3) * dt * 6 * (0.3 + clamp(move / 6)));
					if (st.schaum.length < 240 && first >= 0 && move > 0.5) { const i = first + Math.floor(Math.random() * cnt); if (Math.random() < 0.22) { st.schaum.push([P[2 * i] + (Math.random() - 0.5) * 14, P[2 * i + 1] + (Math.random() - 0.5) * 14, 6 + Math.random() * 10]); ev.schaum++; } }
					s.gel = 0; s.spray = 0; s.wv += (Math.random() - 0.5) * move * 0.06; break;
				}
				case 'dusche':
					s.wet = Math.min(1, s.wet + dt * 5);
					if (s.foam > 0.2 && s.dirt) { s.dirt = Math.max(0, s.dirt - dt * 7 * (0.4 + s.foam)); ev.sauber++; }
					if (!s.dirt || s.foam <= 0.2) s.foam = Math.max(0, s.foam - dt * 4);
					s.gel = Math.max(0, s.gel - dt * 3); s.spray = 0; s.vol = 0; s.glit = Math.max(0, s.glit - dt * 3); s.wv += (Math.random() - 0.5) * 1.2; break;
				case 'handtuch': if (s.wet > 0.35) s.wet = Math.max(0.35, s.wet - dt * 2.4); s.foam = Math.max(0, s.foam - dt * 4); s.wv += (Math.random() - 0.5) * move * 0.12; break;
				case 'foehn': {
					s.wet = Math.max(0, s.wet - dt * (0.5 + 1.6 * near01)); s.vol = Math.min(1, s.vol + dt * 0.8);
					const i = clamp(first + (cnt >> 1), 0, s.n), a = s.ang[Math.min(i, N - 1)], wx = P[2 * i] - x, wy = P[2 * i + 1] - y, wl = Math.hypot(wx, wy) || 1;
					s.wv += ((Math.cos(a) * wy - Math.sin(a) * wx) / wl) * near01 * dt * 90 * (1 - 0.7 * s.gel) * (0.6 + 0.8 * Math.random()); break;
				}
				case 'massage': s.wv += clamp(dx * 0.05, -1, 1); break;
			}
			// Hat sich etwas geändert? Nur dann lohnt sich ein Schritt für Rückgängig.
			if (LAENGE.includes(art) ? s.len !== vorher : !(EISEN.includes(art) && s.wet > 0.3) && !((art === 'kamm' || art === 'gel') && move < 0.3) && art !== 'massage') ev.wirkt = true;
		}
		if (['kamm', 'dusche', 'schere', 'maschine', 'rasierer'].includes(art)) { const q = st.dinge.filter((d) => (d[1] - x) ** 2 + (d[2] - y) ** 2 < (r + 8) ** 2); if (q.length) { ev.dinge = q; ev.wirkt = true; st.dinge = st.dinge.filter((d) => !q.includes(d)); } }
		if (ev.weg.length && st.deko.length) { // Schmuck, der an den abgeschnittenen Haaren hing, fällt mit herunter
			const an = (P, n, d, r) => { for (let i = 0; i <= n; i++) if (Math.hypot(P[2 * i] - d.x, P[2 * i + 1] - d.y) < r) return true; return false; };
			const ab = st.deko.filter((d) => Math.hypot(d.x / FS.RX, (d.y - FS.CY) / FS.RY) > 1.12 && ev.weg.some((q) => an(q.pts, q.pts.length / 2 - 1, d, 24)) && !st.s.some((s) => s.len && an(s.pts, Math.min(s.n, Math.ceil(s.len / L)), d, 24)));
			if (ab.length) { ev.deko = ab; st.deko = st.deko.filter((d) => !ab.includes(d)); }
		}
		return ev;
	}
	// Haargummi an der nächsten Stelle, noch einmal dasselbe löst es wieder
	function binden(st, x, y, art, farbe) {
		const seite = y < -88 || (Math.abs(x) < 45 && y < -30) ? 'oben' : x < 0 ? 'links' : 'rechts', old = st.ties[seite];
		if (old && old.art === art && old.farbe === farbe) { delete st.ties[seite]; FS.assign(st); return { seite, los: true }; }
		st.ties[seite] = { art, farbe }; FS.assign(st);
		const n = st.s.filter((s) => s.tie === seite).length;
		if (n < 4) { if (old) st.ties[seite] = old; else delete st.ties[seite]; FS.assign(st); return { seite, kurz: true }; }
		return { seite, n };
	}

	// ---------- Eine Wunschfrisur fertig herstellen (für das Wunschbild und als Gegenprobe zur Bewertung) ----------
	const level = (s, y) => FS.lenToY(s, y);
	const sprung = (s) => 26 * Math.max(...s.cu); // Locken springen nach dem Schnitt hoch und gelten deshalb nicht als zu kurz
	function ziel(s, w) { // [von, bis, am besten], null: egal
		if (s.z === 'bart') return !w.bart ? null : w.bart === 'kurz' ? [6, 28, 14] : w.bart === 'ab' || (w.bart === 'schnurr' && !s.lippe) ? [0, 2, 0] : s.lippe ? [14, 60, 30] : [58, 200, 92];
		const back = s.z === 'hinten';
		if (w.pony && s.pony) return [24, 58, 40];
		if (w.stand === 'iro') return back ? [0, 45, 0] : Math.abs(s.phi) < 0.42 ? [44, 160, 84] : Math.abs(s.phi) < 0.64 ? [0, 160, 10] : [0, 16, 10]; // dazwischen ist beides recht
		if (w.undercut && (back || Math.abs(s.phi) > 0.75)) return back ? [0, 45, 0] : [0, 16, 10];
		if (w.undercut) return [30, 125, 62];
		switch (w.laenge) {
			case 'glatze': return back ? [0, 45, 0] : [0, 2, 0];
			case 'stoppel': return back ? [0, 45, 0] : [5, 18, 10];
			case 'kurz': return back ? [0, 55, 30] : [18, 52, 34];
			case 'kinn': { const v = level(s, 108); return [Math.max(20, v - 34 - sprung(s)), v + 32, v]; }
			case 'schulter': { const v = level(s, 168); return [v - 38 - sprung(s), v + 38, v]; }
			case 'lang': { const v = back ? 190 : Math.min(level(s, 262), MAX * 0.78); return [v * 0.76, 999, v]; }
		}
		return null;
	}
	const punk = (s) => s.z === 'vorn' && Math.abs(s.phi) < 0.95;
	const teil = (s, u, w) => { // welche Wunschfarbe gehört an diese Stelle (u: 0 Ansatz bis 1 Spitze)
		const f = w.farbe; if (!f || (s.z === 'bart') !== !!f.bart) return null;
		if (f.art === 'spitzen') return u > 0.62 ? f.f : null;
		if (f.art === 'haelfte') return Math.abs(s.x) < 9 && s.z === 'vorn' && u < 0.3 ? null : s.x < 0 ? f.f : f.f2;
		if (f.art === 'straehnen') return s.id % 4 === 1 ? f.f : null;
		return f.f;
	};
	function mache(st, w) {
		for (const s of st.s) {
			const z = ziel(s, w); s.dirt = s.knot = s.wet = s.foam = 0;
			if (w.struktur) { const c = w.struktur === 'locken' ? 1 : 0; s.cu.fill(s.z === 'bart' ? 0 : c); s.kr.fill(w.struktur === 'krepp' && s.z !== 'bart' ? 1 : 0); if (w.struktur === 'glatt' || w.struktur === 'krepp') { if (!st.maehne) s.ab = 0; } }
			const e = FS.eff(s); if (z && (e < z[0] || e > z[1] || s.z === 'vorn')) s.len = Math.min(MAX, z[2] / (1 - 0.2 * s.cu[2]));
			if (w.stand && punk(s) && s.len > 14) { s.gel = 1; s.ang.fill(-DOWN + s.phi * (w.stand === 'iro' ? 0.7 : 0.8)); } else if (w.pony && s.pony) { s.ang.fill(DOWN + s.x * 0.006); s.gel = 0; } else if (!s.ab) s.ang.set(s.ang0);
			for (let i = 0; i < N; i++) { const u = (i + 0.5) * L / Math.max(1, s.len), c = w.farbe && w.farbe.art === 'regenbogen' && s.z !== 'bart' ? hue((((s.y0[i] * 0.0042 + s.x * 0.0012) % 1) + 1.65) % 1) : (teil(s, u, w) || null); if (c) s.col.set(typeof c === 'string' ? (c === 'natur' ? rgb(st.natur) : rgb(c)) : c, 3 * i); }
			if (w.glitzer) s.glit = 1;
		}
		st.schaum = []; st.dinge = []; st.ties = {};
		for (const k in w.zopf || {}) st.ties[k] = { art: w.zopf[k], farbe: w.band || '#f0386b' };
		for (const [art, n, f] of w.deko || []) for (let i = 0; i < n; i++) { const p = [[-58, -78], [62, -74], [4, -104], [-86, -36], [88, -34]][i + (st.deko.length ? 1 : 0)] || [0, -100]; st.deko.push({ art, x: p[0], y: p[1], farbe: f || '#f0386b' }); }
		if (w.kopf) st.kopf = { art: w.kopf, farbe: w.kopffarbe || '#ffc531' };
		if (w.brille) st.brille = { art: 'brille', farbe: w.brille };
		if (w.schminke) { const q = w.schminke; st.schminke = { ...q }; if (q.motiv) st.schminke.motiv = { art: q.motiv, farbe: q.farbe || '#f0386b' }; delete st.schminke.farbe; }
		return FS.settle(st);
	}

	// ---------- Bewertung: Liste aus { id, wert 0..1 } ----------
	const mean = (a) => (a.length ? a.reduce((p, c) => p + c, 0) / a.length : 1);
	const sichtbar = (s) => (s.z === 'hinten' ? 9 : 0); // ab diesem Stück sieht man hintere Haare
	function pruefe(st, w) {
		const out = [], add = (id, wert) => out.push({ id, wert: clamp(wert) }), S = st.s, vorn = S.filter((s) => s.z === 'vorn'), bart = S.filter((s) => s.z === 'bart');
		const inRange = (s) => { const [a, b] = ziel(s, w), e = FS.eff(s); return e < a ? 1 - (a - e) / 40 : e > b ? 1 - (e - b) / 45 : 1; };
		const score = (list) => clamp(mean(list.map((s) => clamp(inRange(s)))) / 0.93);
		if (w.waschen) add('waschen', 1 - mean(S.map((s) => s.dirt)) * 1.25 - (st.dinge.length ? 0.25 : 0) + (mean(S.map((s) => s.dirt)) < 0.08 ? 0.1 : 0));
		if (w.kaemmen) add('kaemmen', (1 - mean(vorn.map((s) => s.knot))) * 1.1 - (st.dinge.length ? 0.2 : 0));
		if (w.pony) { const p = vorn.filter((s) => s.pony); add('pony', mean(p.map((s) => (s.n > 1 && s.pts[2 * s.n + 1] - s.y > 0.55 * FS.eff(s) ? clamp(inRange(s)) : 0))) / 0.85); }
		if (w.laenge || w.undercut || w.stand === 'iro') { const l = S.filter((s) => s.z !== 'bart' && !(w.pony && s.pony) && !(st.maehne && s.z === 'hinten')); add('laenge', w.stand === 'iro' || w.undercut ? Math.min(score(l.filter((s) => ziel(s, w)[1] < 50)), score(l.filter((s) => ziel(s, w)[1] >= 50))) : score(l)); }
		if (w.stand) { const p = vorn.filter((s) => (w.stand === 'iro' ? Math.abs(s.phi) < 0.42 : Math.abs(s.phi) < 0.95)); add('stand', mean(p.map((s) => { if (s.len < 14) return 0; const e = 2 * s.n, vx = s.pts[e] - s.x, vy = s.pts[e + 1] - s.y, l = Math.hypot(vx, vy) || 1, rl = Math.hypot(s.x, s.y - 30) || 1; return s.gel > 0.25 && (vx * s.x + vy * (s.y - 30)) / l / rl > 0.45 ? 1 : 0; })) / 0.8); }
		if (w.struktur) { const seg = []; for (const s of vorn) if (s.len > 30) for (let i = 2; i < s.n; i++) seg.push(w.struktur === 'locken' ? s.cu[i] > 0.5 : w.struktur === 'krepp' ? s.kr[i] > 0.5 : s.cu[i] < 0.35 && s.kr[i] < 0.35); add('struktur', seg.length > 40 ? mean(seg.map(Number)) / 0.82 : 0); }
		if (w.farbe) {
			const f = w.farbe, list = f.bart ? bart : S.filter((s) => s.z !== 'bart' && s.len > 0), H = (c) => (c === 'natur' ? rgb(st.natur) : rgb(c)), like = (s, i, c) => Math.hypot(s.col[3 * i] - c[0], s.col[3 * i + 1] - c[1], s.col[3 * i + 2] - c[2]) < 75;
			const c1 = f.f && H(f.f), ratio = (pick, c) => { let a = 0, b = 0; for (const s of list) for (let i = sichtbar(s); i < s.n; i++) if (pick(s, (i + 0.5) * L / s.len)) { b++; if (like(s, i, c(s))) a++; } return b ? a / b : 0; };
			if (f.art === 'spitzen') add('farbe', Math.min(ratio((s, u) => u > 0.8, () => c1) / 0.8, 1.45 - ratio((s, u) => u < 0.4, () => c1)));
			else if (f.art === 'haelfte') { const c2 = H(f.f2); add('farbe', ratio((s, u) => Math.abs(s.x) > 12 || u > 0.4, (s) => (s.x < 0 ? c1 : c2)) / 0.85); } else if (f.art === 'straehnen') { let k = 0, n = 0; for (const s of vorn) if (s.len > 20) for (let i = 0; i < s.n; i++) { n++; k += like(s, i, c1); } const q = n ? k / n : 0; add('farbe', q < 0.12 ? q / 0.12 : q > 0.8 ? 1.75 - q : 1); } else if (f.art === 'regenbogen') { const bins = Array(8).fill(0); let n = 0; for (const s of list) for (let i = sichtbar(s); i < s.n; i++) { const [r, g, b] = [0, 1, 2].map((j) => s.col[3 * i + j]), mx = Math.max(r, g, b), mn = Math.min(r, g, b); n++; if (mx - mn < 90) continue; const h = mx === r ? ((g - b) / (mx - mn) + 6) % 6 : mx === g ? (b - r) / (mx - mn) + 2 : (r - g) / (mx - mn) + 4; bins[Math.floor(h / 6 * 8) % 8]++; } add('farbe', Math.min(bins.filter((b) => b > n * 0.05).length / 4, bins.reduce((a, b) => a + b, 0) / (n * 0.75 || 1))); } else add('farbe', (ratio(() => true, () => c1) / 0.86));
		}
		if (w.zopf) { const k = Object.keys(w.zopf); add('zopf', mean(k.map((q) => (st.ties[q] && st.ties[q].art === w.zopf[q] ? 1 : st.ties[q] ? 0.35 : 0)))); }
		(w.deko || []).forEach(([art, n], i) => add('deko' + i, st.deko.filter((d) => d.art === art).length / n));
		if (w.kopf) add('kopf', st.kopf && st.kopf.art === w.kopf ? 1 : 0);
		if (w.brille) add('brille', st.brille ? 1 : 0);
		for (const q of ['motiv', 'lippen', 'lid', 'rouge', 'maske']) if (w.schminke && w.schminke[q]) { const da = (st.schminke || {})[q]; add(q, da && (q !== 'motiv' || da.art === w.schminke.motiv) ? 1 : 0); }
		if (w.glitzer) add('glitzer', mean(S.filter((s) => s.z !== 'bart').map((s) => s.glit > 0.4 ? 1 : 0)) / 0.8);
		if (w.bart) add('bart', score(bart.filter((s) => ziel(s, w))));
		const wet = mean(S.filter((s) => s.len > 5).map((s) => s.wet)), foam = mean(S.map((s) => s.foam));
		if (S.some((s) => s.len > 5) && (w.waschen || wet > 0.3)) add('trocken', w.waschen && out[0].wert < 0.9 ? 0 : 1.15 - wet * 1.15);
		if (foam > 0.15 || st.schaum.length > 12) add('schaum', 0);
		return out;
	}
	const sterne = (list) => { const v = mean(list.map((c) => c.wert)), low = Math.min(...list.map((c) => c.wert)); return clamp(Math.round((v * 0.75 + low * 0.25) * 5.2), 1, 5); };

	Object.assign(FS, { RADIUS, STUFEN, tu, binden, mache, pruefe, sterne, ziel, hue });
})();
