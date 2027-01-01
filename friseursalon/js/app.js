// Ablauf, Menüs, Bedienung und Spielstand
(function () {
	const FS = globalThis.FS, { clamp, tr, ton, BILD, ZEICHEN: Z } = FS, KEY = 'friseursalon', PRO_TAG = 5;
	const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
	const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
	const T = '<i class="t" aria-hidden="true"></i>', cvs = $('#szene'), ctx = cvs.getContext('2d'), ui = $('#ui'), dlg = $('#dialog'), rnd = (a, b) => a + Math.random() * (b - a), pick = (l) => l[Math.floor(Math.random() * l.length)];

	// ---------- Spielstand ----------
	let save = FS.neuerStand();
	try { save = FS.pruefeStand(JSON.parse(localStorage.getItem(KEY))); } catch { /* kein Speicher: neu anfangen */ }
	const IN_HUB = /\/spiele\/[^/]+\/(index\.html)?$/.test(location.pathname);
	function store() {
		const alle = save.album.slice();
		for (;;) try { localStorage.setItem(KEY, JSON.stringify(save)); break; } catch { if (!save.album.length) { save.album = alle; break; } save.album.pop(); } // Speicher voll: ältestes Foto weg. Geht gar nichts, bleibt das Album wenigstens bis zum Schließen.
		if (IN_HUB && save.kunden) try { localStorage.setItem('lerex:friseursalon', tr(save.kunden === 1 ? '1 Kunde' : `${save.kunden} Kunden`)); } catch { /* privater Modus */ }
	}
	function hubLink() { // als App vom Home-Bildschirm steht das Spiel für sich, außer die App ist die Auswahl selbst
		const app = navigator.standalone === true || matchMedia('(display-mode: standalone)').matches || (matchMedia('(display-mode: fullscreen)').matches && matchMedia('(pointer: coarse)').matches); let st = null; try { st = localStorage.getItem('lerex:start'); } catch { /* privater Modus */ }
		return IN_HUB && (!app || st) ? `<a class="hub" href="../../">${Z.zurueck}Alle Spiele auf lerex.org</a>` : '';
	}
	const hat = (id) => !(id in FS.PREIS) || save.besitz.includes(id), darf = (id) => (lauf && lauf.frei) || hat(id);

	// ---------- Werkzeuge ----------
	const W = {
		shampoo: ['Shampoo', 'Kreise durch die Haare, bis es schäumt', 15, 6, 'schaum'], dusche: ['Dusche', 'Nass machen und Schaum ausspülen', 13, 16, 'dusche'], handtuch: ['Handtuch', 'Rubbeln, damit nichts mehr tropft', 24, 22], foehn: ['Föhn', 'Über die nassen Haare halten', 6, 18, 'foehn'],
		schere: ['Schere', 'Quer durch die Haare ziehen', 24, 9], maschine: ['Maschine', 'Länge wählen und über den Kopf fahren', 24, 3, 'maschine'], rasierer: ['Rasierer', 'Haare und Bart ganz ab', 24, 10], trank: ['Wachstrank', 'Auf den Kopf halten, dann wachsen die Haare', 24, 5, 'trank'],
		farbe: ['Farbe', 'Farbe wählen und über die Haare malen', 8, 41], kamm: ['Kamm', 'In die Richtung kämmen, in die sie fallen sollen', 24, 34], lockenstab: ['Lockenstab', 'An den Haaren entlangfahren', 13, 9, 'eisen'], glaetteisen: ['Glätteisen', 'An den Haaren entlangfahren', 9, 10, 'eisen'], kreppeisen: ['Kreppeisen', 'An den Haaren entlangfahren', 9, 10, 'eisen'],
		gel: ['Gel', 'Haare in die Richtung ziehen, in der sie stehen sollen', 24, 10], haarspray: ['Haarspray', 'Hält die Frisur genau so fest', 14, 9, 'spray'], glitzer: ['Glitzer', 'Aufsprühen und funkeln lassen', 14, 10, 'spray'],
		zopf: ['Zopf', 'Links, rechts oder oben antippen'], flecht: ['Flechtzopf', 'Links, rechts oder oben antippen'], dutt: ['Dutt', 'Links, rechts oder oben antippen'],
		schleife: ['Schleife'], spange: ['Spange'], blume: ['Blume'], stern: ['Stern'], herz: ['Herz'], schmetterling: ['Falter'], haarreif: ['Haarreif'], brille: ['Brille'], hut: ['Hut'], krone: ['Krone'],
		tiger: ['Tiger'], kaetzchen: ['Kätzchen'], schnurr: ['Schnurrbart'], sternchen: ['Sternchen'], falter: ['Falter'], clown: ['Clown'], held: ['Superheld'],
		lippen: ['Lippenstift'], lid: ['Lidschatten'], rouge: ['Rouge'], maske: ['Gurken'], witz: ['Witz', 'Antippen und einen Witz erzählen'],
		kakao: ['Kakao', 'Einmal antippen und servieren'], keks: ['Keks', 'Einmal antippen und servieren'], massage: ['Massage', 'Sanft über den Kopf streichen', 24, 6], besen: ['Besen', 'Abgeschnittene Haare aus dem Bild fegen', 9, 41],
	};
	const KAT = [['Waschen', ['shampoo', 'dusche', 'handtuch', 'foehn'], 'shampoo'], ['Schneiden', ['schere', 'maschine', 'rasierer', 'trank'], 'schere'], ['Farbe', ['farbe'], 'farbe'], ['Styling', ['kamm', 'lockenstab', 'glaetteisen', 'gel', 'haarspray', 'kreppeisen', 'glitzer'], 'kamm'], ['Zöpfe', ['zopf', 'flecht', 'dutt'], 'flecht'], ['Schmuck', ['schleife', 'spange', 'blume', 'stern', 'herz', 'schmetterling', 'haarreif', 'brille', 'hut', 'krone'], 'tSchmuck'], ['Schminken', ['tiger', 'kaetzchen', 'schnurr', 'lippen', 'lid', 'rouge', 'maske', 'sternchen', 'falter', 'clown', 'held'], 'tSchminken'], ['Service', ['kakao', 'keks', 'witz', 'massage', 'besen'], 'kakao']];
	const STECK = ['schleife', 'spange', 'blume', 'stern', 'herz', 'schmetterling'], AUF = ['haarreif', 'hut', 'krone', 'brille'], BINDE = ['zopf', 'flecht', 'dutt'], MOTIVE = ['tiger', 'kaetzchen', 'schnurr', 'sternchen', 'falter', 'clown', 'held'], SCHMINKE = [...MOTIVE, 'lippen', 'lid', 'rouge', 'maske'], TIPPEN = [...STECK, ...AUF, ...BINDE, ...SCHMINKE, 'kakao', 'keks', 'witz'];
	const SCHMUCKFARBEN = ['#f0386b', '#ffc531', '#ffffff', '#2b7cf0', '#17a398', '#8b3fd0', '#3b4252'];
	const LADEN_ID = { kreppeisen: 'w:kreppeisen', glitzer: 'w:glitzer', stern: 'd:stern', herz: 'd:herz', schmetterling: 'd:schmetterling', haarreif: 'd:haarreif', brille: 'd:brille', hut: 'd:hut', krone: 'd:krone', sternchen: 's:sternchen', falter: 's:falter', clown: 's:clown', held: 's:held' };
	const zuletztWz = {}, SCHRITTE = 60;
	const wahl = { kat: 0, wz: 'kamm', farbe: 'pink', breit: 1, stufe: 'kurz', schmuck: '#f0386b' };
	const bilder = {};
	// Zeichnung eines Werkzeugs als fertige Leinwand, null, solange sie noch lädt
	function bildVon(k, svg) {
		if (!(k in bilder)) { bilder[k] = null; const i = new Image(); i.onload = () => { const c = document.createElement('canvas'); c.width = c.height = 192; c.getContext('2d').drawImage(i, 0, 0, 192, 192); bilder[k] = c; }; i.onerror = () => { delete bilder[k]; }; i.src = 'data:image/svg+xml,' + encodeURIComponent(svg); }
		return bilder[k];
	}
	function zeigerbild(id) {
		if (id === 'farbe') { const f = farbwert() || '#ff4f9e'; return bildVon('farbe' + f, BILD.farbtopf(f)); }
		if (STECK.includes(id) || AUF.includes(id) || MOTIVE.includes(id)) { const k = id + wahl.schmuck; if (!bilder[k]) { const c = document.createElement('canvas'); c.width = c.height = 192; schmuckbild(c, id, wahl.schmuck); bilder[k] = c; } return bilder[k]; }
		return bildVon(id === 'gel' ? 'massage' : id, BILD[id === 'gel' ? 'massage' : id]);
	}

	// ---------- Bühne ----------
	let V = [1, 0, 0], dpr = 1, bild = null, hinter = document.createElement('canvas'), aktiv = 2, uhr = 0, letzte = 0;
	let gast = null, st = null, lauf = null, schirm = 'start', auftritt = 1, abgang = 0, laune = { t: 0 }, reste = [], teile = [], zeiger = null, offen = false;
	function masse() {
		const w = innerWidth, h = innerHeight; if (!w || !h) return; const neu = [w, h, devicePixelRatio, sparsam]; dpr = Math.min(devicePixelRatio || 1, 2, Math.sqrt((sparsam ? 9e5 : 2.4e6) / (w * h)));
		const p = $('.buehne') || $('.platz'), r = p ? p.getBoundingClientRect() : { left: 0, top: 0, width: w, height: h }, s = Math.max(0.2, Math.min(r.width / 440, r.height / 566)), key = [...neu, r.left, r.top, r.width, r.height].join();
		if (bild && key === ansicht) return; ansicht = key; // nichts verschoben: alles bleibt, wie es ist
		cvs.width = hinter.width = Math.round(w * dpr); cvs.height = hinter.height = Math.round(h * dpr);
		V = [s * dpr, (r.left + r.width / 2) * dpr, (r.top + r.height - 332 * s) * dpr]; boden = (r.bottom ? r.bottom : h) * dpr;
		ablage = inWelt((r.right || w) - 46, (r.bottom || h) - 48);
		if (!bild || bild.w !== cvs.width || bild.h !== cvs.height) { if (bild) bild.frei(); bild = new FS.Bild(cvs.width, cvs.height); }
		raumNeu(); if (st) bild.haare(st, V);
	}
	// Der Salon, wie man ihn gerade sieht: im Umbau mit dem Stück, das nur zur Probe dasteht
	let raum = save, probe = null, ziehen = null;
	function raumNeu() { raum = !probe ? save : probe.art === 'e' ? { ...save, sachen: [...save.sachen.filter((q) => q[0] !== probe.id), [probe.id, probe.x, probe.y]] } : { ...save, [probe.art]: probe.id }; if (hinter.width) FS.salon(hinter, V, raum, ziehen ? ziehen.id : undefined); }
	let ansicht = '', ablage = [170, 190], hand = null;
	let boden = 0, traege = 16, nr = 0, sparsam = false, lahm = 0;
	const inWelt = (x, y) => [(x * dpr - V[1]) / V[0], (y * dpr - V[2]) / V[0]];
	addEventListener('resize', () => { masse(); setTimeout(masse, 250); });

	const teil = (art, x, y, o = {}) => { if (teile.length < 260) teile.push({ art, x, y, vx: 0, vy: 0, g: 0, t: 0, l: 0.7, r: 5, d: rnd(0, 6), ...o }); };
	function konfetti() { for (let i = 0; i < 90; i++) teil('konfetti', rnd(-240, 240), rnd(-420, -230), { vx: rnd(-30, 30), vy: rnd(60, 190), g: 60, l: rnd(1.8, 3.4), f: pick(['#f0386b', '#ffc531', '#2b7cf0', '#17a398', '#fff']), r: rnd(5, 9) }); }
	function malTeile(c, dt) {
		teile = teile.filter((p) => (p.t += dt) < p.l);
		for (const p of teile) {
			p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; const k = 1 - p.t / p.l; c.globalAlpha = Math.min(1, k * 2);
			if (p.art === 'tropfen') { c.beginPath(); c.moveTo(p.x, p.y - p.r * 1.9); c.quadraticCurveTo(p.x + p.r * 1.3, p.y + p.r, p.x, p.y + p.r); c.quadraticCurveTo(p.x - p.r * 1.3, p.y + p.r, p.x, p.y - p.r * 1.9); c.fillStyle = '#d9f0ff'; c.fill(); c.strokeStyle = '#3d9be0'; c.lineWidth = 1.8; c.stroke(); }
			else if (p.art === 'dampf') { c.globalAlpha = k * 0.45; c.beginPath(); c.arc(p.x, p.y, p.r * (2 - k), 0, 7); c.fillStyle = '#fff'; c.fill(); }
			else if (p.art === 'funkel') FS.funkel(c, p.x, p.y, p.r * k);
			else if (p.art === 'konfetti') { c.save(); c.translate(p.x, p.y); c.rotate(p.d + p.t * 5); c.scale(1, Math.cos(p.t * 9 + p.d)); c.fillStyle = p.f; c.fillRect(-p.r, -p.r * 0.6, 2 * p.r, 1.2 * p.r); c.restore(); }
			else if (p.art === 'herz') FS.malDeko(c, 'herz', p.x, p.y, '#f0386b', 0.6 * Math.min(1, p.t * 5)); else if (p.art === 'wind') { c.globalAlpha = k * 0.6; c.beginPath(); c.moveTo(p.x, p.y); c.lineTo(p.x - p.vx * 0.09, p.y - p.vy * 0.09); c.strokeStyle = '#fff'; c.lineWidth = 3.4; c.lineCap = 'round'; c.stroke(); } else if (p.art === 'farbe') { c.beginPath(); c.arc(p.x, p.y, p.r * k, 0, 7); c.fillStyle = p.f; c.fill(); }
			else if (p.art === 'deko') FS.malDeko(c, p.ding, p.x, p.y, p.f); else if (p.art === 'blase') FS.blase(c, p.x, p.y, p.r);
			c.globalAlpha = 1;
		}
	}
	function abfall(w) { // abgeschnittene Strähnen fallen herunter
		for (const q of w) {
			const n = q.pts.length / 2 - 1; let x = 0, y = 0; for (let i = 0; i <= n; i++) { x += q.pts[2 * i] / (n + 1); y += q.pts[2 * i + 1] / (n + 1); }
			reste.push({ P: q.pts.map((v, i) => v - (i % 2 ? y : x)), C: q.cols, n, w: q.w * 0.9, x, y, vx: rnd(-35, 35), vy: rnd(-50, 10), a: 0, va: rnd(-2.4, 2.4), ruht: 0, tief: rnd(6, 30), nr: lauf ? lauf.nr : 0 });
		}
		if (reste.length > 90) reste.splice(0, reste.length - 90); if (lauf) lauf.schnitt = (lauf.schnitt || 0) + w.length;
	}
	function malReste(c, dt) {
		const y0 = (boden - V[2]) / V[0], rand = cvs.width / V[0];
		reste = reste.filter((r) => Math.abs(r.x) < rand + 60 && r.y < y0 + 90);
		for (const r of reste) {
			if (!r.ruht) { r.vy = Math.min(420, r.vy + 620 * dt); r.x += r.vx * dt; r.y += r.vy * dt; r.a += r.va * dt; if (r.y > y0 - r.tief) { r.y = y0 - r.tief; r.ruht = 1; r.a = Math.round(r.a / Math.PI) * Math.PI + (r.n > 3 ? 1.35 : 0.5) + rnd(-0.3, 0.3); if (r.n > 9) { const f = 9 / r.n; r.P = r.P.map((v) => v * f); } } } else { r.x += r.vx * dt; r.vx *= Math.exp(-5 * dt); if (Math.abs(r.vx) < 2) r.vx = 0; }
			c.save(); c.translate(r.x, r.y); c.rotate(r.a); FS.lock(c, r.P, r.n, r.C, r.w); c.restore();
		}
	}

	function setze(k, haar, o = {}) { gast = k; st = haar; reste = []; auftritt = o.sofort ? 1 : 0; abgang = 0; laune = { t: 0 }; aktiv = 1.5; if (bild) bild.haare(st, V); }
	function blick() { // Gesichtsausdruck
		const m = { t: uhr, blink: uhr % 4.1 < 0.13, by: 20 };
		if (zeiger && zeiger.unten && zeiger.p) { m.bx = zeiger.p[0]; m.by = zeiger.p[1]; }
		if (laune.t > 0) m[laune.art] = true; else if (schirm === 'start' || (lauf && lauf.alles)) m.froh = true;
		if (zeiger && zeiger.unten && ['shampoo', 'dusche', 'massage', 'handtuch'].includes(wahl.wz) && zeiger.p && zeiger.p[1] < 60) { m.zu = true; m.froh = wahl.wz !== 'handtuch'; }
		if (lauf && !lauf.frei && !laune.t && lauf.schmutzig && !m.zu) m.traurig = true;
		return m;
	}
	const fuehle = (art, t = 1.2) => { laune = { art, t }; };

	function bild1(ms) {
		requestAnimationFrame(bild1); const dt = Math.min(0.05, (ms - letzte) / 1000 || 0.016); letzte = ms; uhr += dt; if (!st || !bild) return;
		if (laune.t > 0) laune.t -= dt; if (auftritt < 1) { auftritt = Math.min(1, auftritt + dt * 1.7); if (auftritt === 1) aktiv = Math.max(aktiv, 1); }
		if (zeiger && zeiger.unten && schirm === 'arbeit' && !offen) benutze(dt); else ton.dauer(null);
		if (aktiv > 0) { // Haare bewegen und neu malen, auf langsamen Geräten nicht in jedem Bild
			aktiv -= dt; const m = FS.step(st, dt); if (m > 0.02) aktiv = Math.max(aktiv, 0.1);
			traege = traege * 0.95 + Math.min(100, dt * 1000) * 0.05; if (++nr % (traege > 34 ? 3 : traege > 23 ? 2 : 1) === 0 || aktiv <= 0) bild.haare(st, V);
			lahm = traege > 42 ? lahm + 1 : 0; if (lahm > 25 && !sparsam) { sparsam = true; traege = 16; masse(); } // sehr langsames Gerät: etwas gröber zeichnen
		}
		ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(hinter, 0, 0); ctx.setTransform(V[0], 0, 0, V[0], V[1], V[2]); FS.leben(ctx, V, cvs.width, raum, uhr, ziehen ? ziehen.id : undefined); if (schirm === 'umbau') { if (ziehen) FS.einzeln(ctx, ziehen.id, ziehen.x, ziehen.y, -V[2] / V[0] - 10, raum, uhr); malTeile(ctx, dt); return; }
		const e = 1 - (1 - auftritt) ** 3, dx = Math.round((1 - e) * cvs.width * 0.75), hops = auftritt < 1 ? -Math.abs(Math.sin(auftritt * 9)) * 16 * V[0] * (1 - auftritt) : laune.t > 0 && laune.art === 'froh' ? -Math.abs(Math.sin(uhr * 7)) * 7 * V[0] : 0;
		ctx.setTransform(V[0], 0, 0, V[0], V[1] + dx, V[2] + hops);
		const m = blick(); m.base = [1, 0, 0, 1, dx, hops]; if (laune.t > 0 && laune.art === 'kakao') m.kakao = true;
		bild.mensch(ctx, gast, st, V, m, schirm === 'arbeit' && auftritt > 0.75 ? save.cape : null, (cvs.height - V[2]) / V[0] + 40);
		ctx.setTransform(V[0], 0, 0, V[0], V[1], V[2]);
		if (m.kakao) { const i = bildVon(laune.ding, BILD[laune.ding]); if (i) ctx.drawImage(i, -34, 62 + Math.sin(uhr * 6) * 3, 68, 68); }
		if (lauf && schirm === 'arbeit' && !offen && auftritt >= 1 && !(zeiger && zeiger.unten) && (lauf.ruhe = (lauf.ruhe || 0) + dt) > 24) plaudere();
		malReste(ctx, dt); hilfslinie(); malTeile(ctx, dt); malZeiger(dt);
		if (lauf && !lauf.frei && !offen && schirm === 'arbeit' && uhr - (lauf.gesehen || 0) > 0.35) { lauf.gesehen = uhr; if (aktiv > 0 || lauf.neu) pruefen(); }
	}
	function hilfslinie() { // gestrichelte Linie zeigt der Schere, wo die gewünschte Länge endet
		if (!lauf || lauf.frei || schirm !== 'arbeit' || wahl.wz !== 'schere') return; const w = lauf.k.wunsch, l = [];
		if (FS.LEVEL[w.laenge] && w.laenge !== 'lang') l.push([-150, 150, FS.LEVEL[w.laenge]]); if (w.pony) l.push([-48, 48, -22]);
		for (const [a, b, y] of l) for (const [f, lw] of [['#3a1d3f', 6], ['#fff', 3]]) { ctx.beginPath(); ctx.moveTo(a, y); ctx.lineTo(b, y); ctx.setLineDash([12, 10]); ctx.lineCap = 'round'; ctx.strokeStyle = f; ctx.lineWidth = lw; ctx.stroke(); ctx.setLineDash([]); }
	}
	function radius() { return wahl.wz === 'farbe' ? [13, 27, 44][wahl.breit] : FS.RADIUS[wahl.wz] || 0; }
	function malAblage(id, dt) { // ohne Finger auf dem Bild liegt das Werkzeug unten rechts bereit und verschwindet nie
		const k = dpr / V[0], a = ablage; hand = hand ? hand.map((v, i) => v + (a[i] - v) * Math.min(1, dt * 11)) : a.slice(); const i = zeigerbild(id);
		ctx.beginPath(); ctx.arc(a[0], a[1], 33 * k, 0, 7); ctx.fillStyle = 'rgba(255,255,255,.88)'; ctx.fill(); ctx.strokeStyle = '#3a1d3f'; ctx.lineWidth = 2.6 * k; ctx.stroke();
		if (i) ctx.drawImage(i, hand[0] - 23 * k, hand[1] - 23 * k, 46 * k, 46 * k);
	}
	function malZeiger(dt) {
		if (schirm !== 'arbeit') { hand = null; return; } const id = wahl.wz, w = W[id];
		if (!zeiger || !zeiger.p || offen || (!zeiger.unten && zeiger.touch)) { malAblage(id, dt); return; } const [x, y] = hand = zeiger.p;
		if (STECK.includes(id)) { ctx.globalAlpha = 0.85; FS.malDeko(ctx, id, x, y, wahl.schmuck); ctx.globalAlpha = 1; return; }
		const r = radius(); if (r && id !== 'schere') { ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.setLineDash([5, 6]); ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.lineWidth = 2.4; ctx.stroke(); ctx.setLineDash([]); }
		const i = zeigerbild(id); if (!i) return;
		const g = (id === 'besen' ? 96 : 84) / 48 * Math.max(0.8, Math.min(1.25, dpr / V[0])), flip = x < 0 && ['foehn', 'haarspray', 'glitzer', 'dusche'].includes(id) ? -1 : 1, wackel = zeiger.unten && ['maschine', 'schere', 'shampoo'].includes(id) ? Math.sin(uhr * 40) * 1.2 : 0;
		ctx.save(); ctx.translate(x + wackel, y); ctx.scale(flip * g, g); ctx.drawImage(i, -(w[2] ?? 24), -(w[3] ?? 24), 48, 48); ctx.restore();
	}
	const farbwert = () => (wahl.farbe === 'regenbogen' ? null : wahl.farbe === 'natur' ? st.natur : FS.hex(wahl.farbe));

	// ---------- Bedienung ----------
	// Beim Antippen zählt die Stelle unter dem Finger, beim Arbeiten liegt das Werkzeug etwas darüber, damit man es sieht
	function ort(e) { return inWelt(e.clientX, e.clientY - (e.pointerType === 'touch' && !TIPPEN.includes(wahl.wz) ? 34 : 0)); }
	const bereit = () => schirm === 'arbeit' && !offen && auftritt >= 1 && lauf && !lauf.bezahlt;
	function ansetzen(e) {
		try { cvs.setPointerCapture(e.pointerId); } catch { /* geht auch ohne */ }
		const p = ort(e); zeiger = { id: e.pointerId, unten: true, touch: e.pointerType === 'touch', p, alt: p, weg: 0 };
		const b = $('.blase'); if (b && lauf.blase < performance.now()) b.remove();
	}
	cvs.addEventListener('pointerdown', (e) => {
		if (e.button <= 0 && !offen && (schirm === 'umbau' || schirm === 'start')) { ton.wach(); greife(e); return; }
		if (e.button > 0 || !bereit()) return; if (zeiger && zeiger.unten && !e.isPrimary) return; // zweiter Finger. Ein neuer erster Finger übernimmt immer, auch wenn das Loslassen verloren ging
		e.preventDefault(); ton.wach(); ansetzen(e);
	});
	addEventListener('pointermove', (e) => {
		if (ziehen) { if (ziehen.pid === e.pointerId) { const [x, y] = inWelt(e.clientX, e.clientY); ziehen.weg += Math.hypot(e.clientX - ziehen.cx, e.clientY - ziehen.cy); ziehen.cx = e.clientX; ziehen.cy = e.clientY; if (ziehen.weg > 7) [ziehen.x, ziehen.y] = FS.platz([ziehen.id, x - ziehen.dx, y - ziehen.dy], FS.grenzen(V, cvs.width, cvs.height)); } return; }
		if (zeiger && zeiger.unten) { if (zeiger.id === e.pointerId) zeiger.p = ort(e); return; }
		if (e.target !== cvs) return; if (e.buttons & 1 && bereit() && !TIPPEN.includes(wahl.wz)) { ansetzen(e); return; } // Finger lag schon auf dem Bild, zum Beispiel während der Kunde hereinkam
		zeiger = { p: ort(e), touch: e.pointerType === 'touch' };
	});
	const los = (e) => {
		if (ziehen) { if (ziehen.pid === e.pointerId) lassen(); return; }
		ton.wach(); if (!zeiger || !zeiger.unten || zeiger.id !== e.pointerId) return; const p = zeiger.p;
		if (bereit()) { if (!TIPPEN.includes(wahl.wz)) benutze(0.016); else if (e.type === 'pointerup') tippe(p); } // der letzte Weg zählt noch mit, auch bei kurzem Antippen
		zeiger.unten = false; if (lauf) lauf.neu = true;
	};
	addEventListener('pointerup', los); addEventListener('pointercancel', los); cvs.addEventListener('pointerleave', () => { if (zeiger && !zeiger.unten) zeiger = null; });
	cvs.addEventListener('touchstart', (e) => { if (e.cancelable) e.preventDefault(); }, { passive: false }); // sonst nimmt das Tablet dem Spiel bei langem Drücken den Finger weg
	// Im Umbau verschiebt der Finger die Stücke, auf der Startseite antworten sie
	function greife(e) {
		if (ziehen) { if (!e.isPrimary) return; lassen(); } const [x, y] = inWelt(e.clientX, e.clientY);
		if (schirm === 'start' && Math.abs(x) < 105 && y > -130 && y < 320) { fuehle('froh', 1.6); ton.spiel('klick'); spruch(pick(FS.PLAUDER), x, Math.max(-70, Math.min(y, 40)), hoehe(gast)); return; }
		const t = FS.treffer(V, cvs.width, cvs.height, raum, x, y); if (!t) return;
		if (schirm === 'start') { antippen(t.id, t.x, t.y); return; }
		try { cvs.setPointerCapture(e.pointerId); } catch { /* geht auch ohne */ } ziehen = { id: t.id, x: t.x, y: t.y, dx: x - t.x, dy: y - t.y, weg: 0, pid: e.pointerId, cx: e.clientX, cy: e.clientY }; raumNeu();
	}
	function lassen() {
		const z = ziehen; ziehen = null; if (!z) return; const x = Math.round(z.x), y = Math.round(z.y);
		if (z.weg <= 7) { raumNeu(); antippen(z.id, z.x, z.y); return; }
		if (probe && probe.art === 'e' && probe.id === z.id) { probe.x = x; probe.y = y; } else { save.sachen = [...save.sachen.filter((q) => q[0] !== z.id), [z.id, x, y]]; store(); } // zuletzt Bewegtes steht vorn
		raumNeu(); ton.spiel('plopp');
	}
	function antippen(id, x, y) { const m = FS.MOEBEL[id]; ton.spiel(m.ton); spruch(pick(m.sagt), x, y - m.h, { geist: 0.5, hamster: 1.8, ente: 1.7, ritter: 0.6, faultier: 0.5, papagei: 1.7 }[id] || 1.2, id === 'faultier' ? 0.6 : 0.95); for (let i = 0; i < 4; i++) teil('funkel', x + rnd(-m.w / 2, m.w / 2), y - rnd(0, m.h), { r: rnd(6, 11), l: rnd(0.4, 0.8) }); }
	let spruchUhr = 0;
	function spruch(text, x, y, hoch, tempo) {
		const a = $('.spruch'); if (a) a.remove(); const d = document.createElement('div'); d.className = 'spruch'; d.textContent = tr(text); ui.append(d); const b = d.offsetWidth, h = d.offsetHeight, r = ($('.tafel') && innerWidth > innerHeight ? $('.buehne').getBoundingClientRect().right : innerWidth);
		d.style.left = clamp((x * V[0] + V[1]) / dpr - b / 2, 8, Math.max(8, r - b - 8)) + 'px'; d.style.top = clamp((y * V[0] + V[2]) / dpr - h - 8, 66, innerHeight - h - 10) + 'px'; clearTimeout(spruchUhr); spruchUhr = setTimeout(() => d.remove(), 1800 + text.length * 55); vor(text, { hoch, tempo });
	}

	// ---------- Vorlesen ----------
	const lese = FS.vorlesen; let wichtig = false;
	const hoehe = (k) => (!k ? 1 : { yeti: 0.45, roboter: 0.35, loewe: 0.6, mumie: 0.5, urzeit: 0.55, pirat: 0.65, nikolaus: 0.6, alien: 1.7, hund: 1.5, einhorn: 1.5, hexe: 0.75, vampir: 0.65, alpaka: 0.9 }[k.art] || (k.kind ? 1.6 : k.typ === 'm' ? 0.75 : 1.2) - (k.alt ? 0.1 : 0));
	// Liest von selbst nur, wenn Ton und Vorlesen an sind. Der Wunsch wird nicht von Zwischenrufen unterbrochen
	function vor(text, o = {}) { if (!save.ton || !save.vorlesen || (wichtig && !o.wichtig)) return; wichtig = !!o.wichtig; if (!lese.lies(text, { ...o, ende: () => { wichtig = false; } })) wichtig = false; }
	function stille() { wichtig = false; lese.still(); }
	function plaudere() { const l = FS.PLAUDER.filter((q) => !lauf.gesagt[q]); lauf.ruhe = -8; if (!l.length || $('.blase')) return; const t = pick(l); lauf.gesagt[t] = 1; sage(t, 5 + t.length * 0.05); }

	// Rückgängig: Auch ein langer Strich besteht aus mehreren Schritten, sonst wären auf einen Schlag alle Haare wieder da
	function schritt(q) { q.nr = ++lauf.nr; q.schnitt = lauf.schnitt || 0; lauf.stapel.push(q); if (lauf.stapel.length > SCHRITTE) lauf.stapel.shift(); knoepfe(); }
	addEventListener('keydown', (e) => { if ((e.ctrlKey || e.metaKey) && e.key === 'z' && schirm === 'arbeit' && !offen) { e.preventDefault(); zurueck(); } if (e.key === 'Escape' && offen && dlg.dataset.zu) zu(); });

	function benutze(dt) {
		const z = zeiger, id = wahl.wz, [x, y] = z.p, dx = x - z.alt[0], dy = y - z.alt[1], weg = Math.hypot(dx, dy); z.von = z.alt; z.alt = z.p; z.weg += weg; z.takt = (z.takt || 0) - dt; const jetzt = z.takt <= 0;
		if (TIPPEN.includes(id)) return;
		if (id === 'besen') { for (const r of reste) if (Math.hypot(r.x - x, r.y - y) < 58 && r.ruht) { r.vx += clamp(dx * 26, -900, 900); r.y = Math.min(r.y, (boden - V[2]) / V[0] - 6); } if (weg > 4 && jetzt) { ton.spiel('kamm'); z.takt = 0.14; } return; }
		const o = { r: radius(), stufe: wahl.stufe, farbe: wahl.farbe === 'natur' ? 'natur' : farbwert(), regenbogen: wahl.farbe === 'regenbogen' };
		const schert = id === 'maschine' || id === 'rasierer', stuecke = schert ? Math.max(1, Math.ceil(weg / 24)) : 1; let ev;
		for (let i = 1; i <= stuecke; i++) { // weite Wege beim Scheren in Stücken, damit auch ein schneller Zug mehrere Schritte ergibt
			if (id !== 'massage' && (!z.davor || (z.drin && (z.zeit > 0.9 || z.ab >= (schert ? 12 : 45))))) { z.davor = FS.snap(st); z.drin = false; z.zeit = z.ab = 0; }
			const q = FS.tu(st, id, z.von[0] + dx * i / stuecke, z.von[1] + dy * i / stuecke, dx / stuecke, dy / stuecke, dt / stuecke, o);
			if (q.wirkt) { if (!z.drin) { z.drin = true; schritt(z.davor); } z.zeit += dt / stuecke; z.ab += q.weg.length; if (q.weg.length) abfall(q.weg); }
			if (!ev) ev = q; else { ev.weg.push(...q.weg); ev.hit += q.hit; for (const k of ['dinge', 'deko']) if (q[k]) ev[k] = [...(ev[k] || []), ...q[k]]; }
		}
		aktiv = Math.max(aktiv, 1.6); ton.dauer(W[id][4] && (id !== 'shampoo' || weg > 1) ? W[id][4] : null);
		if (ev.weg.length) { if (id === 'schere' && jetzt) { ton.spiel('schnipp'); z.takt = 0.17; } if (ev.weg.length > 14) fuehle('wow', 0.8); }
		if (ev.deko) for (const d of ev.deko) { teil('deko', d.x, d.y, { ding: d.art, f: d.farbe, vx: rnd(-30, 30), vy: -40, g: 620, l: 1.1 }); ton.spiel('plopp'); }
		if (ev.dinge) { for (const d of ev.dinge) teil('farbe', d[1], d[2], { f: '#fff', r: 12, l: 0.4 }); ton.spiel('plopp'); sage(pick(['Oh, das habe ich schon gesucht!', 'Wie kam das denn da rein?', 'Huch, das wohnt da schon lange.']), 2.5); }
		if (ev.nass) einmal('nass', 'Erst trocken föhnen, dann halten die Locken.', 3); if (ev.kurz && !ev.nass) einmal('kurzlock', 'Für Locken sind die Haare hier zu kurz.', 3);
		if (id === 'dusche') { for (let i = 0; i < 2; i++) teil('tropfen', x + rnd(-24, 24), y + rnd(-6, 20), { vx: rnd(-30, 30), vy: rnd(150, 300), g: 500, r: rnd(3, 6), l: 0.5 }); einmal('dusche', pick(['Hihi, das kitzelt!', 'Schön warm, das Wasser.'])); if (st.s.some((s) => s.dirt > 0.4 && s.wet > 0.8) && !st.s.some((s) => s.foam > 0.2)) einmal('dreckig', 'Nur Wasser reicht nicht. Nimm Shampoo!', 3.5); }
		if (id === 'shampoo' && ev.schaum) { ton.spiel('blub'); if (Math.random() < 0.3) teil('blase', x, y, { vx: rnd(-30, 30), vy: rnd(-90, -40), r: rnd(6, 13), l: 1.4 }); einmal('shampoo', pick(['Mmh, das riecht nach Erdbeere!', 'Ich sehe bestimmt aus wie ein Schaf.'])); }
		if (id === 'foehn') { const s = x < 0 ? 1 : -1; if (jetzt) { teil('wind', x + s * 20, y + rnd(-22, 22), { vx: s * rnd(260, 420), vy: rnd(-70, 70), l: 0.32 }); z.takt = 0.04; } }
		if (['lockenstab', 'glaetteisen', 'kreppeisen'].includes(id) && ev.hit && jetzt) { teil('dampf', x + rnd(-12, 12), y - 10, { vx: rnd(-12, 12), vy: rnd(-70, -40), r: rnd(7, 13), l: 0.8 }); z.takt = 0.09; }
		if (id === 'trank' && ev.waechst) { if (jetzt) { teil('funkel', x + rnd(-40, 40), y + rnd(-34, 34), { vy: -40, r: rnd(5, 9), l: 0.7 }); z.takt = 0.05; } einmal('trank', pick(['Es kribbelt auf dem Kopf!', 'Wow, ich kann zusehen, wie sie wachsen!'])); }
		if (id === 'haarspray' || id === 'glitzer') teil(id === 'glitzer' ? 'funkel' : 'dampf', x + rnd(-34, 34), y + rnd(-34, 34), { vy: -14, r: rnd(4, 9), l: 0.5 });
		if (id === 'farbe' && ev.hit && jetzt) { teil('farbe', x + rnd(-10, 10), y + rnd(-10, 10), { vx: rnd(-50, 50), vy: rnd(-20, 40), g: 300, f: farbwert() || pick(['#ff4f9e', '#2b7cf0', '#ffe81a', '#3fb84a']), r: rnd(3, 6), l: 0.45 }); z.takt = 0.05; if (weg > 3 && Math.random() < 0.4) ton.spiel('kamm'); }
		if ((id === 'kamm' || id === 'handtuch' || id === 'gel') && weg > 5 && ev.hit && jetzt) { ton.spiel('kamm'); z.takt = 0.16; }
		if (id === 'kamm' && ev.hit && st.s.some((s) => s.knot > 0.3) && weg > 4) einmal('au', pick(['Autsch! Da war ein Knoten.', 'Aua! Aber muss ja sein.'])) && fuehle('traurig', 1);
		if (id === 'massage' && ev.hit && weg > 1) { lauf.massage = (lauf.massage || 0) + dt; if (lauf.massage > 1.8 && !lauf.nett.massage) nett('massage', 'Aaah, das tut gut!'); }
		if ((id === 'rasierer' || id === 'maschine') && ev.weg.length > 5 && !lauf.frei) { const w = lauf.k.wunsch; if (!['glatze', 'stoppel', 'kurz'].includes(w.laenge) && !w.undercut && !w.stand && !w.bart) einmal('hilfe', 'Moment, das ist ganz schön kurz! Der Wachstrank kann helfen.', 4) && fuehle('wow', 1.4); }
	}
	function tippe([x, y]) {
		const id = wahl.wz, q = FS.snap(st); aktiv = Math.max(aktiv, 1.5);
		if (BINDE.includes(id)) { const r = FS.binden(st, x, y, id, wahl.schmuck); ton.spiel(r.los ? 'zurueck' : 'band'); if (r.kurz) { sage('Dafür sind meine Haare dort zu kurz.', 2.6); return; } schritt(q); for (const s of st.s) if (s.tie === r.seite) s.wv += rnd(-3, 3); return; }
		if (STECK.includes(id)) { const i = st.deko.findIndex((d) => Math.hypot(d.x - x, d.y - y) < 20); if (i >= 0) { schritt(q); st.deko.splice(i, 1); ton.spiel('zurueck'); } else if (Math.abs(x) < 190 && y > -260 && y < 260) { schritt(q); st.deko.push({ art: id, x, y, farbe: wahl.schmuck }); if (st.deko.length > 60) st.deko.shift(); ton.spiel('plopp'); teil('funkel', x, y, { r: 14, l: 0.4 }); } return; }
		if (AUF.includes(id)) { schritt(q); const k = id === 'brille' ? 'brille' : 'kopf', da = st[k] && st[k].art === id && st[k].farbe === wahl.schmuck; st[k] = da ? null : { art: id, farbe: wahl.schmuck }; ton.spiel(da ? 'zurueck' : 'plopp'); return; }
		if (SCHMINKE.includes(id)) {
			if (Math.abs(x) > 125 || y < -130 || y > 140) return; schritt(q); const s = st.schminke = { ...st.schminke }, motiv = MOTIVE.includes(id), k = motiv ? 'motiv' : id, da = motiv ? s.motiv && s.motiv.art === id && s.motiv.farbe === wahl.schmuck : id === 'maske' ? s.maske : s[id] === wahl.schmuck;
			if (da) delete s[k]; else s[k] = motiv ? { art: id, farbe: wahl.schmuck } : id === 'maske' ? 1 : wahl.schmuck; ton.spiel(da ? 'zurueck' : 'plopp'); if (da) return; for (let i = 0; i < 4; i++) teil('funkel', rnd(-70, 70), rnd(-40, 90), { r: rnd(6, 11), l: 0.5 });
			einmal('sch' + id, { tiger: 'Grrrr! … Huch, das war ja ich!', kaetzchen: 'Miau! Wo ist hier die Milch?', schnurr: 'Guten Tag, mein Name ist Inspektor Flausch.', sternchen: 'Jetzt darf man sich etwas wünschen!', falter: 'Nicht niesen! Sonst fliegt er weg.', clown: 'Törööö! Hat jemand eine Torte zum Werfen?', held: 'Die Stadt braucht mich! Gleich nach dem Föhnen.', lippen: 'Mmmmpf! Ich darf den Mund nicht bewegen, oder?', lid: 'Zwinker, zwinker!', rouge: 'Jetzt sehe ich aus, als wäre ich gerannt. Ich renne aber nie.', maske: pick(['Mmh, Gurke. Darf ich eine essen?', 'Wer hat das Licht ausgemacht?']) }[id], 3); return;
		}
		if (id === 'witz') { const l = FS.WITZE.filter((w) => !erzaehlt.includes(w[0])), w = pick(l.length ? l : FS.WITZE); erzaehlt = [...erzaehlt, w[0]].slice(-FS.WITZE.length + 4); ton.spiel('klick'); const wer = lauf; clearTimeout(witzUhr); sage(w[0], 5, 'Du erzählst:', 1); witzUhr = setTimeout(() => { if (lauf === wer && !offen && schirm === 'arbeit') { ton.spiel('mittel'); nett('witz', w[1] + ' Hahaha!'); } }, 1700 + w[0].length * 45); return; }
		laune = { art: 'kakao', ding: id, t: 2 }; ton.spiel('schluck'); const wer = lauf; setTimeout(() => { if (lauf === wer && !offen && !wer.bezahlt) nett(id, id === 'kakao' ? 'Mmh, Kakao mit Sahne! Danke!' : 'Krümel, krümel. Sehr lecker!'); }, 2000);
	}
	let erzaehlt = [], witzUhr = 0;
	function nett(art, text) { if (!lauf) return; if (!lauf.nett[art]) { lauf.nett[art] = 1; for (let i = 0; i < 5; i++) teil('herz', rnd(-90, 90), rnd(-60, 20), { vy: rnd(-90, -50), l: 1.4 }); ton.spiel('haken'); } fuehle('froh', 1.6); sage(text, 2.6 + text.length * 0.03); }
	function zurueck() {
		const q = lauf && lauf.stapel.pop(); if (!q) return; FS.back(st, q); FS.assign(st); aktiv = 1; if (zeiger) zeiger.davor = null;
		reste = reste.filter((r) => r.nr < q.nr); lauf.schnitt = q.schnitt; // was wieder auf dem Kopf ist, liegt nicht mehr am Boden
		 lauf.neu = true; ton.spiel('zurueck'); knoepfe();
	}
	const einmal = (k, text, t = 2.4) => { if (!lauf || lauf.gesagt[k]) return false; lauf.gesagt[k] = 1; sage(text, t); return true; };
	let blaseUhr = 0;
	function sage(text, sek = 3, name, hoch) { const b = $('.buehne'); if (!b) return; if (lauf) lauf.ruhe = 0; const alt = $('.blase', b); if (alt) alt.remove(); const d = document.createElement('div'); d.className = 'blase'; if (name) { const n = document.createElement('b'); n.textContent = name; d.append(n); } d.append(text); if (lese.kann()) { const v = document.createElement('button'); v.className = 'laut'; v.dataset.a = 'nochmal'; v.dataset.text = text; v.dataset.hoch = hoch || hoehe(gast); v.setAttribute('aria-label', 'Vorlesen'); v.innerHTML = Z.an; d.prepend(v); } b.append(d); vor(text, { hoch: hoch || hoehe(gast), wichtig: sek > 12 }); lauf.blase = performance.now() + 1200; clearTimeout(blaseUhr); blaseUhr = setTimeout(() => d.remove(), sek * 1000); }
	function meldung(text) { const a = $('#plus'); if (a) a.remove(); const d = document.createElement('div'); d.id = 'plus'; d.setAttribute('role', 'status'); d.textContent = text; document.body.append(d); setTimeout(() => d.remove(), 2200); }

	// ---------- Wunsch prüfen ----------
	const gut = (c) => c.wert >= 0.85;
	const zeilen = (l, w) => l.map((c) => `<li class="${gut(c) ? 'ok' : ''}"><i style="--p:${Math.round(c.wert * 100)}%">${Z.haken}</i><span>${esc(FS.aufgabe(c.id, w))}</span></li>`).join('');
	function pruefen() {
		lauf.neu = false; const l = lauf.liste = FS.pruefe(st, lauf.k.wunsch), n = l.filter(gut).length, vor = lauf.ok ?? n; lauf.ok = n; lauf.schmutzig = st.s.some((s) => s.dirt > 0.4);
		if (n > vor) { ton.spiel('haken'); fuehle('froh', 0.9); } const alles = n === l.length; if (alles && !lauf.alles) for (let i = 0; i < 12; i++) teil('funkel', rnd(-130, 130), rnd(-150, 120), { r: rnd(8, 16), l: rnd(0.5, 1.1) }); lauf.alles = alles;
		const z = $('.zettel'); if (!z) return; const s = zeilen(l, lauf.k.wunsch), u = $('.liste', z); if (u.dataset.s !== s) { u.innerHTML = s; u.dataset.s = s; } $('.zahl', z).textContent = `${n} von ${l.length}`; $('.fertig').classList.toggle('ja', alles);
	}

	// ---------- Bildschirme ----------
	const talerFeld = () => `<span class="taler" aria-label="${save.taler} Taler">${T}${save.taler}</span>`;
	const tonKnopf = () => (lese.kann() ? `<button class="rund" data-a="vorlesen" aria-label="${save.vorlesen ? 'Vorlesen aus' : 'Vorlesen an'}" style="${save.vorlesen ? 'background:var(--gelb)' : ''}">${save.vorlesen ? Z.mund : Z.mundaus}</button>` : '') + `<button class="rund" data-a="ton" aria-label="${save.ton ? 'Ton aus' : 'Ton an'}">${save.ton ? Z.an : Z.aus}</button>` + (save.besitz.includes('e:radio') ? `<button class="rund" data-a="musik" aria-label="${save.musik ? 'Radio aus' : 'Radio an'}" style="${save.musik ? 'background:var(--gelb)' : ''}">${Z.note}</button>` : '');
	const klang = () => { ton.an(save.ton); ton.musik(save.ton && save.musik && save.besitz.includes('e:radio')); };
	let parade = 0;
	function neuesModel() { const k = FS.kunde(Math.floor(Math.random() * 1e9), 40, () => true); setze(k, FS.mache(FS.haare(k), k.wunsch), { sofort: false }); }
	function start() {
		schirm = 'start'; zeiger = null; const w = lauf && !lauf.frei ? lauf : null;
		probe = ziehen = null; stille(); raumNeu(); const n = [...tr(save.name)].length;
		ui.innerHTML = `<div class="start"><div class="kopfzeile">${talerFeld()}<span class="luecke"></span><button class="rund sprache" data-a="sprache" aria-label="${FS.EN ? 'Deutsch' : 'English'}">${FS.EN ? 'DE' : 'EN'}</button>${tonKnopf()}</div><h1 style="--n:${Math.max(9, n)}">${esc(save.name)}</h1><div class="platz"></div><div class="wahl">
			<button class="knopf pink gross" data-a="salon">${w ? `Weiter mit ${esc(w.k.name)}` : 'Salon öffnen'}<small>Tag ${save.tag}, ${FS.rang(save.kunden)}</small></button>
			<button class="knopf gelb zwei" data-a="frei">${BILD.kamm}Frei frisieren</button><button class="knopf tuerkis zwei" data-a="umbau">${Z.umbau}Umbauen</button>
			<button class="knopf" data-a="laden">${Z.laden}Laden</button><button class="knopf" data-a="album">${Z.album}Album</button><button class="knopf" data-a="lesen">${Z.buch}Lesen</button>${hubLink()}</div></div>`;
		masse(); neuesModel(); clearInterval(parade); parade = setInterval(() => { if (schirm === 'start' && !offen && !document.hidden) neuesModel(); }, 5500);
	}
	function arbeit() {
		schirm = 'arbeit'; clearInterval(parade); probe = ziehen = null; raumNeu(); const f = lauf.frei;
		ui.innerHTML = `<div class="arbeit"><div class="kopfzeile"><button class="rund" data-a="heim" aria-label="Zur Startseite">${Z.zurueck}</button>${f ? `<button class="rund" data-a="gaeste" aria-label="Anderen Kopf wählen">${Z.wechsel}</button>` : talerFeld() + `<span class="name">Tag ${save.tag}, Kunde ${save.heute + 1} von ${PRO_TAG}</span>`}<span class="luecke"></span><button class="rund" data-a="rueck" aria-label="Rückgängig">${Z.rueck}</button><button class="knopf fertig ${f ? 'pink' : ''}" data-a="fertig">${f ? Z.album + 'Foto' : Z.haken + 'Fertig'}</button></div>
			<div class="buehne">${f ? '' : `<button class="zettel" data-a="wunsch" aria-label="Wunsch ansehen"><canvas width="300" height="320"></canvas><span class="zahl"></span><ul class="liste"></ul></button>`}</div>
			<div class="tafel"><div class="reiter" role="tablist">${KAT.map(([n, , b], i) => `<button role="tab" data-kat="${i}" aria-label="${n}">${BILD[b]}<span>${n}</span></button>`).join('')}</div><div class="reihe"></div><div><p class="tipp"></p><div class="wahlreihe"></div></div></div></div>`;
		tafel(); masse(); if (!f) { $('.zettel canvas').getContext('2d').drawImage(lauf.wunschbild, 0, 0, 300, 320); pruefen(); } knoepfe();
	}
	const knoepfe = () => { const b = $('[data-a=rueck]'); if (b && lauf) b.disabled = !lauf.stapel.length; };
	function tafel() {
		const [, ids] = KAT[wahl.kat], geht = (i) => ids.includes(i) && darf(LADEN_ID[i] || i); // jede Karte merkt sich ihr letztes Werkzeug
		if (!geht(wahl.wz)) wahl.wz = geht(zuletztWz[wahl.kat]) ? zuletztWz[wahl.kat] : ids[0]; zuletztWz[wahl.kat] = wahl.wz; if (wahl.farbe !== 'natur' && !darf('f:' + wahl.farbe)) wahl.farbe = 'pink'; zeigerbild(wahl.wz);
		$$('[data-kat]').forEach((b, i) => b.setAttribute('aria-selected', i === wahl.kat)); const da = ids.filter((i) => darf(LADEN_ID[i] || i)), id = wahl.wz, reihe = $('.reihe'); reihe.hidden = ids.length < 2;
		reihe.innerHTML = da.map((i) => `<button class="wz" data-wz="${i}" aria-pressed="${i === id}">${BILD[i] || '<canvas width="104" height="104"></canvas>'}<span>${W[i][0]}</span></button>`).join('');
		for (const b of $$('.wz canvas')) schmuckbild(b, b.parentNode.dataset.wz, wahl.schmuck);
		const w = $('.wahlreihe'); let h = '';
		if (id === 'farbe') h = ['natur', ...FS.NATUR, 'weiss', ...FS.BUNT, 'regenbogen'].filter((f) => darf('f:' + f) && f !== 'natur' || f === 'natur').map((f) => `<button class="farbe" data-farbe="${f}" aria-pressed="${f === wahl.farbe}" aria-label="${f === 'natur' ? 'Eigene Haarfarbe' : f === 'regenbogen' ? 'Regenbogen' : FS.FARBEN[f][0]}" style="--f:${f === 'regenbogen' ? 'conic-gradient(#ff4f4f,#ffe81a,#3fb84a,#17c3bd,#2b7cf0,#8b3fd0,#ff4f9e,#ff4f4f)' : f === 'natur' ? st.natur : FS.hex(f)}">${f === 'natur' ? '<span style="color:#fff;font-size:20px;font-weight:800;text-shadow:0 0 3px #000,0 0 3px #000">N</span>' : ''}</button>`).join('');
		else if (id === 'maschine') h = [['stoppel', 'Stoppeln'], ['kurz', 'Kurz'], ['mittel', 'Mittel']].map(([k, n]) => `<button class="pille" data-stufe="${k}" aria-pressed="${k === wahl.stufe}">${n}</button>`).join('');
		else if ([...BINDE, ...STECK, ...AUF, ...SCHMINKE].includes(id) && !['tiger', 'maske'].includes(id)) h = SCHMUCKFARBEN.map((f, i) => `<button class="farbe klein" data-schmuck="${f}" aria-pressed="${f === wahl.schmuck}" aria-label="Schmuckfarbe ${i + 1}" style="--f:${f}"></button>`).join('');
		w.innerHTML = h; w.hidden = !h; if (id === 'farbe') { reihe.hidden = false; reihe.innerHTML = [['Dünn', 13], ['Mittel', 22], ['Breit', 34]].map(([n, g], i) => `<button class="wz" data-breit="${i}" aria-pressed="${i === wahl.breit}"><svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="${g / 2}" fill="#3a1d3f"/></svg><span>${n}</span></button>`).join(''); }
		$('.tipp').textContent = W[id][1] || (SCHMINKE.includes(id) ? 'Gesicht antippen. Noch einmal wischt es ab' : AUF.includes(id) ? 'Kopf antippen zum Aufsetzen und Abnehmen' : 'Haare antippen, noch einmal antippen entfernt'); const an = $('.reihe [aria-pressed=true]'); if (an) an.scrollIntoView({ block: 'nearest', inline: 'nearest' });
	}
	let schminkkopf = null;
	function schmuckbild(cv, id, f) { if (MOTIVE.includes(id)) { if (!schminkkopf) schminkkopf = { ...FS.gesicht(FS.rng(3), 'mensch', 'w'), haut: '#f6cba6', alt: false, kind: true, breit: 1, wimpern: false, lippen: null, sommer: false, schatten: false, ohrring: null, augen: 1.05 }; const s = FS.neu({ laenge: 'stoppel', farbe: '#a5713f', seed: 3 }); s.schminke = { motiv: { art: id, farbe: f } }; FS.portrait(cv, schminkkopf, s, { breite: 232, hoehe: 232, mitte: 0.52, grund: '#d8f3ef' }); return; } const c = cv.getContext('2d'), w = cv.width; c.clearRect(0, 0, w, w); c.save(); c.translate(w / 2, w / 2); if (STECK.includes(id)) { c.scale(w / 70, w / 70); FS.malDeko(c, id, 0, id === 'schleife' ? -4 : 0, f); } else if (id === 'brille') { c.scale(w / 160, w / 160); c.translate(0, -6); FS.malBrille(c, f); } else { const k = id === 'hut' ? 280 : id === 'haarreif' ? 220 : 170; c.scale(w / k, w / k); c.translate(0, id === 'haarreif' ? 75 : id === 'hut' ? 118 : 132); FS.malKopf(c, id, f); } c.restore(); }

	// ---------- Kundschaft ----------
	let wartet = null; // angefangener Kunde, während man frei frisiert
	function anfang(k, frei) {
		if (lauf && !lauf.frei && !lauf.bezahlt && frei) wartet = lauf; else if (!frei) wartet = null;
		lauf = { k, frei, nr: 0, stapel: [], nett: {}, gesagt: {}, blase: 0, neu: true }; const haar = FS.haare(k); setze(k, haar); lauf.vorher = foto(k, haar, { froh: false, traurig: !!k.haar.dreck }, '#ffb3a0');
		if (!frei) { lauf.wunschbild = foto(k, FS.mache(FS.haare(k), k.wunsch), {}, '#ffd35c'); }
		stille(); wahl.kat = frei ? 1 : 0; wahl.wz = frei ? 'schere' : 'shampoo'; if (!frei) { const e = FS.pruefe(st, k.wunsch).find((c) => !gut(c)); const zu = { waschen: 0, kaemmen: 3, laenge: 1, bart: 1, pony: 3, farbe: 2, struktur: 3, stand: 3, zopf: 4, kopf: 5, brille: 5, glitzer: 3, motiv: 6, lippen: 6, lid: 6, rouge: 6, maske: 6 }; wahl.kat = e ? zu[e.id] ?? 5 : 0; wahl.wz = KAT[wahl.kat][1][0]; }
		arbeit(); ton.spiel('glocke'); setTimeout(() => { if (lauf && lauf.k === k && schirm === 'arbeit' && !frei) sage(k.text, 14, k.name); }, 650);
	}
	function foto(k, haar, m, grund) { const c = document.createElement('canvas'); c.width = 360; c.height = 384; return FS.portrait(c, k, haar, { m, grund, breite: 400, hoehe: 470, mitte: 0.47 }); }
	function naechster() { const k = FS.kunde(Math.floor(Math.random() * 1e9), save.kunden, hat, save.zuletzt); save.zuletzt = [...save.zuletzt, k.lookId || k.name].slice(-6); store(); anfang(k, false); }
	function freier(i) { let k; if (i < 0) { do k = FS.kunde(Math.floor(Math.random() * 1e9), 1, () => true); while ((i === -1 && (k.typ !== 'm' || k.kind)) || (i === -2 && (k.typ !== 'w' || k.kind)) || (i === -3 && !k.kind)); } else { const g = FS.GAESTE[i]; k = { ...FS.gesicht(Math.random, g.art, g.typ), art: g.art, name: g.name, haut: g.haut, alt: false, kind: false, haar: { ...g.haar, seed: Math.floor(Math.random() * 1e6), dreck: 0, knoten: 0 } }; } k = { ...k, haar: { ...k.haar, dreck: 0, knoten: 0 }, wunsch: null }; if (i < 0) k.haar.laenge = pick(['schulter', 'schulter', 'lang']); if (i === -1) k.haar.bart = pick(['voll', 'lang', 'stoppel']); anfang(k, true); }

	// ---------- Dialoge ----------
	function dialog(html, zubar = true) { dlg.innerHTML = html; dlg.hidden = false; dlg.dataset.zu = zubar ? 1 : ''; offen = true; stille(); if (ziehen) lassen(); const sp = $('.spruch'); if (sp) sp.remove(); if (zeiger) zeiger.unten = false; ton.dauer(null); const b = $('.knopf, .rund', dlg); if (b) b.focus({ preventScroll: true }); }
	function zu() { stille(); heft = null; dlg.hidden = true; dlg.innerHTML = ''; offen = false; if (lauf) lauf.neu = true; }
	const lautKnopf = (text, hoch = 1) => (lese.kann() ? `<button class="laut" data-a="nochmal" data-text="${esc(text)}" data-hoch="${hoch}" aria-label="Vorlesen">${Z.an}</button>` : '');
	const ecke = `<button class="rund" data-a="zu" aria-label="Schließen">${Z.zu}</button>`;
	const einsetzen = (sel, cv) => { const c = $(sel, dlg); if (c) c.replaceWith(cv); };
	const kopie = (cv) => { const c = document.createElement('canvas'); c.width = cv.width; c.height = cv.height; c.getContext('2d').drawImage(cv, 0, 0); return c; };
	function wunschDialog() { pruefen(); dialog(`<section class="fenster" role="dialog" aria-label="Wunsch"><header><h2>${esc(lauf.k.look)}</h2>${ecke}</header><div class="innen wunsch"><div class="foto"><i class="b"></i>So soll es aussehen</div><div><p class="gross" style="margin-bottom:14px">„${esc(lauf.k.text)}“ ${lautKnopf(lauf.k.text, hoehe(lauf.k))}</p><ul class="liste">${zeilen(lauf.liste, lauf.k.wunsch)}</ul></div></div><div class="fuss"><button class="knopf" data-a="weg">Jemand anderes</button><button class="knopf pink" data-a="zu">Weiter</button></div></section>`); einsetzen('.b', kopie(lauf.wunschbild)); }
	function fertig() {
		if (lauf.frei) { const f = foto(lauf.k, st, {}, '#ffd35c'); lauf.nachher = f; ton.spiel('foto'); dialog(`<section class="fenster mitte" role="dialog" aria-label="Foto"><div class="innen"><h2>Bitte lächeln!</h2><div class="paar"><div class="foto"><i class="b1"></i>Vorher</div><div class="foto"><i class="b2"></i>Nachher</div></div></div><div class="fuss"><button class="knopf gelb" data-a="insalbum">${Z.album}Ins Album</button><button class="knopf pink" data-a="zu">Weiter</button></div></section>`); einsetzen('.b1', kopie(lauf.vorher)); einsetzen('.b2', f); return; }
		pruefen(); const offenes = lauf.liste.filter((c) => !gut(c));
		if (offenes.length && !lauf.gefragt) { lauf.gefragt = true; dialog(`<section class="fenster" role="dialog" aria-label="Noch nicht fertig"><header><h2>Fehlt da nicht noch etwas?</h2></header><div class="innen"><ul class="liste">${zeilen(offenes, lauf.k.wunsch)}</ul></div><div class="fuss"><button class="knopf" data-a="abrechnen">Trotzdem fertig</button><button class="knopf pink" data-a="zu">Weiter frisieren</button></div></section>`); return; }
		abrechnen();
	}
	const URTEIL = [[], ['Ich ziehe mir wohl eine Mütze auf. Bis nächstes Jahr.', 'Oje. Das wächst zum Glück wieder raus.', 'Interessant. Verkaufen Sie auch Papiertüten?'], ['Hm. Das hatte ich mir anders vorgestellt.', 'Na ja. Von hinten geht es. Wenn man weit weg steht.', 'Mein Hund wird mich trotzdem lieb haben. Hoffentlich.'], ['Ganz ordentlich!', 'Nicht genau wie auf dem Foto, aber mir gefällt es.', 'Schick! Die eine Seite sogar sehr!'], ['Sehr schick! Danke!', 'Richtig gut geworden. Ich komme wieder!', 'Toll! Jetzt muss ich nur noch den Pulli wechseln.'], ['Wow! Genau so wollte ich es!', 'Das ist die beste Frisur meines Lebens!', 'Ich muss sofort ein Selfie machen!', 'Ich gehe nie wieder schlafen, sonst zerdrücke ich sie!', 'Hilfe, ich bin zu schön! Wie komme ich jetzt nach Hause?', 'Ich heirate diesen Spiegel!']];
	function abrechnen() {
		const k = lauf.k, l = lauf.liste, s = FS.sterne(l), liegt = reste.length, g = FS.lohn(k, l, s, Object.keys(lauf.nett).length, lauf.schnitt > 5 && liegt < 4), id = k.lookId || k.name, neuImBuch = s === 5 && (save.buch[id] || 0) < 5 ? 15 : 0, sum = g.preis + g.tipp + g.sauber + neuImBuch, alt = FS.rang(save.kunden);
		if (lauf.bezahlt) return; lauf.bezahlt = true; save.taler += sum; save.tagTaler += sum; save.kunden++; save.sterne += s; save.heute++; save.buch[id] = Math.max(save.buch[id] || 0, s); save.leute = [...save.leute, [k.name, k.look, s]].slice(-PRO_TAG); const neu = FS.rang(save.kunden); store();
		fuehle(s > 3 ? 'froh' : s > 2 ? 'wow' : 'traurig', 3); ton.spiel(s > 3 ? 'froh' : s > 2 ? 'mittel' : 'schade'); if (s > 3) konfetti(); setTimeout(() => ton.spiel('muenze'), 900);
		const urteil = pick(URTEIL[s]), f = lauf.nachher = foto(k, st, { froh: s > 2, traurig: s < 3 }, '#ffd35c');
		dialog(`<section class="fenster mitte" role="dialog" aria-label="Ergebnis"><div class="innen"><div class="sterne" role="img" aria-label="${s} von 5 Sternen">${[1, 2, 3, 4, 5].map((i) => `<span style="animation-delay:${i * 0.13}s">${Z.stern.replace('<svg', `<svg class="${i <= s ? 'an' : ''}" style="animation-delay:${i * 0.13}s"`)}</span>`).join('')}</div><p class="gross">„${urteil}“</p><div class="paar"><div class="foto"><i class="b1"></i>Vorher</div><div class="foto"><i class="b2"></i>Nachher</div></div><div class="rechnung"><div><span>${esc(k.look)}</span><span>${g.preis}</span></div>${g.tipp ? `<div><span>Trinkgeld</span><span>${g.tipp}</span></div>` : ''}${g.sauber ? `<div><span>Sauber gefegt</span><span>${g.sauber}</span></div>` : ''}${neuImBuch ? `<div><span>Neu im Frisurenbuch</span><span>${neuImBuch}</span></div>` : ''}<div class="summe"><span>Zusammen</span><span>${T} ${sum}</span></div></div>${neu !== alt ? `<p class="gross" style="margin-top:12px"><b>Neuer Rang: ${neu}!</b></p>` : ''}</div><div class="fuss"><button class="knopf gelb" data-a="insalbum">${Z.album}Ins Album</button><button class="knopf pink" data-a="weiter">${save.heute >= PRO_TAG ? 'Feierabend' : 'Nächster Kunde'}</button></div></section>`, false);
		einsetzen('.b1', kopie(lauf.vorher)); einsetzen('.b2', f); vor(urteil, { hoch: hoehe(k) });
	}
	function weiter() {
		if (save.heute < PRO_TAG) { zu(); naechster(); return; }
		const bonus = Math.min(100, 20 + save.tag * 10), n = FS.naechster(save.kunden), tag = save.tag, t = save.tagTaler; save.taler += bonus; save.tag++; save.heute = 0; save.tagTaler = 0; const blatt = FS.zeitung(save.leute); save.leute = []; store(); lauf = null; ton.spiel('froh');
		const vor = (n ? (save.kunden / n[0]) * 100 : 100);
		dialog(`<section class="fenster mitte" role="dialog" aria-label="Feierabend"><div class="innen"><h2>Feierabend!</h2><p class="gross">Tag ${tag} ist geschafft.</p><div class="zeitung"><b>Der Haarige Bote</b><small>Ausgabe ${tag}. Lügt nie. Fast nie. ${lautKnopf(tr('Der Haarige Bote') + '. ' + blatt.map(tr).join(' '))}</small>${blatt.map((z) => `<p>${esc(z)}</p>`).join('')}</div><div class="rechnung"><div><span>${PRO_TAG} Kunden</span><span>${t}</span></div><div><span>Tagesbonus</span><span>${bonus}</span></div><div class="summe"><span>In der Kasse</span><span>${T} ${save.taler}</span></div></div><p style="margin-top:18px"><b>${FS.rang(save.kunden)}</b>${n ? `, noch ${n[0] - save.kunden} bis ${n[1]}` : ''}</p><div class="balken"><i style="width:${vor}%"></i></div></div><div class="fuss"><button class="knopf gelb" data-a="ladenheim">${Z.laden}Einkaufen</button><button class="knopf pink" data-a="neuertag">Nächster Tag</button></div></section>`, false);
	}
	function laden(rolle = 0) {
		const da = (id) => save.besitz.includes(id), an = (id) => id === 'cape:' + save.cape;
		dialog(`<section class="fenster breit" role="dialog" aria-label="Laden"><header><h2>Laden</h2>${talerFeld()}${ecke}</header><div class="innen">${FS.LADEN.map(([n, l]) => `<h3>${n}</h3><div class="waren">${l.map(([id, name, p]) => { const w = /^cape:/.test(id); return `<div class="ware ${da(id) ? 'hat' : ''}"><div class="bild" data-bild="${id}"></div>${name}<button class="knopf ${da(id) ? '' : 'gelb'}" data-kauf="${id}" ${(da(id) && (!w || an(id))) || (!da(id) && save.taler < p) ? 'disabled' : ''} aria-label="${name}, ${da(id) ? (w && !an(id) ? 'benutzen' : 'gehört dir') : p + ' Taler'}">${da(id) ? (w ? (an(id) ? 'In Benutzung' : 'Benutzen') : 'Gehört dir') : `${T}${p}`}</button></div>`; }).join('')}</div>`).join('')}<button class="knopf tuerkis breit" data-a="umbau">${Z.umbau}Möbel, Tiere und Tapeten gibt es im Umbau</button></div></section>`);
		for (const d of $$('[data-bild]', dlg)) d.append(warenbild(d.dataset.bild)); $('.innen', dlg).scrollTop = rolle;
	}
	const warenbilder = {};
	function warenbild(id) {
		if (warenbilder[id]) return warenbilder[id]; const [a, k] = id.split(':'); let el;
		if (a === 's') { el = document.createElement('canvas'); el.width = el.height = 180; schmuckbild(el, k, k === 'sternchen' ? '#ffc531' : '#2b7cf0'); el.style.borderRadius = '14px'; } else if (a === 'f' || a === 'w') { el = document.createElement('div'); el.innerHTML = a === 'w' ? BILD[k] : k === 'regenbogen' ? '<svg viewBox="0 0 48 48" width="96" height="96" fill="none" stroke-width="4">' + ['#e2182c', '#ff8412', '#ffe81a', '#3fb84a', '#2b7cf0', '#8b3fd0'].map((f, i) => `<path d="M${5 + i * 3.2} 38a${19 - i * 3.2} ${19 - i * 3.2} 0 01${38 - i * 6.4} 0" stroke="${f}"/>`).join('') + '</svg>' : BILD.farbtopf(FS.hex(k)); el = el.firstChild; } else {
			el = document.createElement('canvas'); el.width = el.height = 180; if (a === 'd') schmuckbild(el, k, { stern: '#ffc531', herz: '#e2182c', schmetterling: '#17a398', haarreif: '#f0386b', brille: '#3b4252', hut: '#3b4252', krone: '#ffc531' }[k]);
			else if (a === 'cape') { const g = { ...FS.gesicht(FS.rng(4)), haut: '#eab689', breit: 1, kind: false, alt: false }; FS.portrait(el, g, FS.neu({ laenge: 'kurz' }), { cape: k, breite: 420, hoehe: 420, mitte: 0.3, grund: '#d8f3ef' }); }
			el.style.borderRadius = '14px';
		} return (warenbilder[id] = el);
	}
	function kaufe(id) {
		const [a, k] = id.split(':'), p = FS.PREIS[id], r = $('.innen', dlg).scrollTop; if (!save.besitz.includes(id)) { if (save.taler < p) return; save.taler -= p; save.besitz.push(id); ton.spiel('muenze'); } else ton.spiel('klick');
		if (a === 'cape') save.cape = k; store(); laden(r); const f = $('.start .taler'); if (f) f.outerHTML = talerFeld();
	}
	function album() {
		dialog(`<section class="fenster breit" role="dialog" aria-label="Fotoalbum"><header><h2>Fotoalbum</h2>${ecke}</header>${albumReiter(0)}<div class="innen">${save.album.length ? `<div class="fotos">${save.album.map((a, i) => `<button class="foto" data-foto="${i}"><img src="${a.bild}" alt="" width="240" height="256">${esc(a.name)}<small>${esc(a.look)}</small></button>`).join('')}</div>` : '<div class="leer"><p>Noch keine Fotos.</p><p>Nach jeder Frisur kannst du ein Bild ins Album kleben.</p></div>'}</div></section>`);
	}
	const albumReiter = (i) => `<div class="umschalter" role="tablist"><button role="tab" data-a="album" aria-selected="${!i}">Fotos</button><button role="tab" data-a="buch" aria-selected="${!!i}">Frisurenbuch ${Object.keys(save.buch).length}/${FS.BUCH.length}</button></div>`;
	// Bilder entstehen nacheinander, damit beim Öffnen nichts ruckelt
	let schlange = [], malUhr = 0; const spaeter = (fn) => { schlange.push(fn); if (!malUhr) malUhr = setTimeout(arbeite, 0); };
	function arbeite() { malUhr = 0; const t = performance.now(); while (schlange.length && performance.now() - t < 12) schlange.shift()(); if (schlange.length) malUhr = setTimeout(arbeite, 16); }
	const buchbilder = {};
	function buchbild(id) { // die Frisur an einem festen Gesicht
		if (buchbilder[id]) return buchbilder[id]; const g = FS.GAESTE.find((q) => q.name === id), l = FS.LOOKS.find((q) => q.id === id); let k, w;
		if (g) { k = gastKopf(g, 5); w = FS.fertig(g.w); } else { let n = 0; do k = FS.kunde(7919 * ++n + FS.BUCH.indexOf(id) * 104729, 60, () => true, FS.BUCH.filter((q) => q !== id)); while (k.lookId !== id && n < 300); if (k.lookId !== id) k = { ...k, wunsch: FS.fertig(l.w(FS.rng(5))) }; w = k.wunsch; }
		const c = document.createElement('canvas'); c.width = 220; c.height = 234; return (buchbilder[id] = FS.portrait(c, k, FS.mache(FS.haare({ ...k, wunsch: null, haar: { ...k.haar, dreck: 0, knoten: 0 } }), w), { breite: 400, hoehe: 470, mitte: 0.47 }));
	}
	function buch() {
		schlange = []; dialog(`<section class="fenster breit" role="dialog" aria-label="Frisurenbuch"><header><h2>Frisurenbuch</h2>${ecke}</header>${albumReiter(1)}<div class="innen"><p class="mitte" style="margin-bottom:12px">Jede Frisur mit fünf Sternen bringt beim ersten Mal 15 Taler extra.</p><div class="fotos">${FS.BUCH.map((id) => { const l = FS.LOOKS.find((q) => q.id === id), s = save.buch[id]; return `<div class="foto ${s ? '' : 'neu'}"><i class="leerbild" data-buch="${esc(id)}">${s ? '' : '?'}</i>${esc(l ? l.name : id)}<small>${s ? '★'.repeat(s) + '☆'.repeat(5 - s) : 'Noch nicht frisiert'}</small></div>`; }).join('')}</div></div></section>`);
		for (const e of $$('[data-buch]', dlg)) if (save.buch[e.dataset.buch]) spaeter(() => { if (e.isConnected) e.replaceWith(buchbild(e.dataset.buch)); });
	}
	const gastKopf = (g, n) => ({ ...FS.gesicht(FS.rng(n), g.art, g.typ), art: g.art, name: g.name, haut: g.haut, alt: false, kind: false, haar: { seed: 4, ...g.haar } });

	// ---------- Umbau ----------
	const RAUM = [...FS.MOEBEL_ARTEN.map(([n, l]) => [n, 'e', l.map((id) => [id, FS.MOEBEL[id].n, FS.MOEBEL[id].p])]), ...FS.UMBAU]; let raumKat = 0; const raumbilder = {};
	const steht = (art, id) => (art === 'e' ? save.sachen.some((q) => q[0] === id) : save[art] === id);
	function raumbild(art, id) {
		const key = `${art}:${id}:${art === 'e' ? '' : save.wand + (art === 'wand' ? save.muster : '')}`; if (raumbilder[key]) return raumbilder[key]; const c = document.createElement('canvas'); c.width = 168; c.height = 132; const x = c.getContext('2d');
		if (art === 'e') { const m = FS.MOEBEL[id], k = Math.min(150 / m.w, 116 / m.h, 1.9); x.setTransform(k, 0, 0, k, 84, 124 - (['pflanze', 'katze', 'papagei'].includes(id) ? 8 : 0)); FS.einzeln(x, id, 0, 0, -400, { wand: 'meer' }); }
		else if (art === 'wand' || art === 'muster') FS.tapete(c, { ...save, [art]: id }); else { const [a, b, k] = { stuhl: [0, 160, 0.34], spiegel: [0, -22, 0.25], lampe: [360, -214, 0.62], theke: [330, 262, 0.55], blick: [-674, -30, 0.38] }[art]; FS.salon(c, [k, 84 - a * k, 66 - b * k], { ...save, sachen: [], [art]: id }); }
		return (raumbilder[key] = c);
	}
	function umbau() {
		if (lauf && lauf.frei) lauf = wartet; schirm = 'umbau'; clearInterval(parade); stille(); probe = ziehen = zeiger = null; teile = [];
		ui.innerHTML = `<div class="arbeit umbau"><div class="kopfzeile"><button class="rund" data-a="heim" aria-label="Zur Startseite">${Z.zurueck}</button>${talerFeld()}<span class="luecke"></span><button class="knopf schild" data-a="schild" aria-label="Salon umbenennen"><span>${esc(save.name)}</span></button></div><div class="buehne"></div>
			<div class="tafel"><div class="reiter lang" role="tablist">${RAUM.map(([n], i) => `<button role="tab" data-raum="${i}">${n}</button>`).join('')}</div><div class="reihe"></div><div class="kasse"><p class="tipp"></p><button class="knopf gelb" data-a="kaufen"></button></div></div></div>`;
		raumTafel(); masse(); raumNeu();
	}
	function raumTafel(behalten) {
		const [, art, l] = RAUM[raumKat], reihe = $('.umbau .reihe'), links = behalten ? reihe.scrollLeft : 0, hoch = $('.umbau .tafel').scrollTop; schlange = [];
		$$('[data-raum]').forEach((b, i) => { b.setAttribute('aria-selected', i === raumKat); if (i === raumKat && !behalten) b.scrollIntoView({ block: 'nearest', inline: 'center' }); });
		reihe.innerHTML = l.map(([id, n, p]) => { const da = hat(`${art}:${id}`), an = steht(art, id), pr = probe && probe.art === art && probe.id === id; return `<button class="stueck ${da ? '' : 'neu'}" data-stueck="${id}" aria-pressed="${!!(pr || (an && !(probe && probe.art === art && art !== 'e')))}" aria-label="${esc(n)}, ${da ? (an ? 'steht im Salon' : 'gehört dir') : p + ' Taler'}"><i></i><span>${esc(n)}</span><small>${da ? (an ? Z.haken : '') : T + p}</small></button>`; }).join(''); reihe.scrollLeft = links; $('.umbau .tafel').scrollTop = hoch;
		for (const b of $$('[data-stueck]')) { const fn = () => { if (b.isConnected) b.firstChild.replaceWith(raumbild(art, b.dataset.stueck)); }, key = raumbilder[`${art}:${b.dataset.stueck}:${art === 'e' ? '' : save.wand + (art === 'wand' ? save.muster : '')}`]; if (key) fn(); else spaeter(fn); }
		const k = $('[data-a=kaufen]'), t = $('.umbau .tipp'); k.hidden = !probe; if (probe) { const p = FS.PREIS[`${probe.art}:${probe.id}`], fehlt = p - save.taler; k.disabled = fehlt > 0; k.innerHTML = fehlt > 0 ? `Noch ${fehlt} sparen` : `Kaufen ${T}${p}`; t.textContent = 'Nur zur Probe. Gefällt es dir?'; } else t.textContent = art === 'e' ? 'Antippen stellt auf oder räumt weg. Im Bild mit dem Finger verschieben.' : 'Antippen und gleich ansehen';
	}
	function stueck(id) {
		const [, art] = RAUM[raumKat], m = FS.MOEBEL[id], voll = `${art}:${id}`;
		if (probe && probe.art === art && probe.id === id) { probe = null; ton.spiel('zurueck'); } else if (!hat(voll)) { probe = art === 'e' ? { art, id, x: m.x, y: m.y } : { art, id }; ton.spiel(art === 'e' ? m.ton : 'klick'); }
		else { probe = null; if (art !== 'e') { save[art] = id; ton.spiel('plopp'); } else if (steht(art, id)) { save.sachen = save.sachen.filter((q) => q[0] !== id); ton.spiel('zurueck'); } else { save.sachen = [...save.sachen, [id, m.x, m.y]]; ton.spiel(m.ton); } store(); }
		raumNeu(); raumTafel(true);
	}
	function kaufen() {
		if (!probe) return; const { art, id } = probe, voll = `${art}:${id}`, p = FS.PREIS[voll]; if (save.taler < p || save.besitz.includes(voll)) return; save.taler -= p; save.besitz.push(voll);
		if (art === 'e') save.sachen = [...save.sachen.filter((q) => q[0] !== id), [id, probe.x, probe.y]]; else save[art] = id; probe = null; store(); klang(); ton.spiel('muenze'); const a = art === 'e' ? FS.MOEBEL[id] : null, q = save.sachen.find((v) => v[0] === id); for (let i = 0; i < 14; i++) teil('funkel', (a ? q[1] : 0) + rnd(-90, 90), (a ? q[2] - a.h / 2 : 0) + rnd(-90, 90), { r: rnd(7, 15), l: rnd(0.5, 1.1) });
		raumNeu(); raumTafel(true); $('.umbau .taler').outerHTML = talerFeld();
	}
	function schild() {
		dialog(`<section class="fenster" role="dialog" aria-label="Wie heißt dein Salon?"><header><h2>Wie heißt dein Salon?</h2>${ecke}</header><div class="innen"><div class="eingabe"><input id="name" maxlength="18" value="${esc(tr(save.name))}" aria-label="Name des Salons" autocomplete="off" spellcheck="false"><button class="rund" data-a="wuerfeln" aria-label="Namen würfeln">${Z.wuerfel}</button></div><p style="margin:14px 0 8px">Oder nimm einen von diesen:</p><div class="namen">${FS.SALONNAMEN.map((n) => `<button class="pille" data-name="${esc(n)}">${esc(n)}</button>`).join('')}</div></div><div class="fuss"><button class="knopf" data-a="zu">Abbrechen</button><button class="knopf pink" data-a="umbenennen">Schild aufhängen</button></div></section>`);
	}

	// ---------- Lesestunde ----------
	let heft = null, witz = null;
	const FARBTOENE = ['#ffd35c', '#b9a5f0', '#9fd8ff', '#bfe3f7', '#a8e6a1', '#ffc9a3', '#ffe58a', '#f7b3cf'];
	function seitenbild(b, grund, w = 560, h = 420) {
		const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = w; c.height = h;
		if (b.s) { x.fillStyle = grund; x.fillRect(0, 0, w, h); x.save(); x.translate(w / 2, h * 0.5); x.fillStyle = 'rgba(255,255,255,.24)'; for (let i = 0; i < 12; i++) { x.rotate(Math.PI / 6); x.beginPath(); x.moveTo(0, 0); x.lineTo(w, -w * 0.12); x.lineTo(w, w * 0.12); x.fill(); } x.restore(); const m = FS.MOEBEL[b.s], k = Math.min(w * 0.62 / m.w, h * 0.76 / m.h); x.fillStyle = 'rgba(58,29,63,.16)'; x.beginPath(); x.ellipse(w / 2, h * 0.9, m.w * k * 0.5, 14, 0, 0, 7); x.fill(); x.setTransform(k, 0, 0, k, w / 2, h * 0.9); FS.einzeln(x, b.s, 0, 0, -600, { wand: 'meer' }, 1.3); x.setTransform(1, 0, 0, 1, 0, 0); return c; }
		const g = b.g && FS.GAESTE.find((q) => q.name === b.g), k = g ? gastKopf(g, 5) : { ...FS.gesicht(FS.rng(b.p[0]), 'mensch', b.p[1]), kind: !!b.p[2], alt: !!b.p[3], augen: b.p[2] ? 1.06 : 0.95, haar: { seed: 4, ...b.h } }, w2 = b.v === 'nach' ? g.w : b.w; if (b.p && b.p[2]) k.lippen = null;
		const s = w2 ? FS.mache(FS.neu({ ...k.haar, dreck: 0, knoten: 0 }), FS.fertig(w2)) : FS.haare({ ...k, wunsch: null }); if (!w2) FS.settle(s, 0.3); if (b.schaum) { const r = FS.rng(9); for (let i = 0; i < 150; i++) { const a = -r() * Math.PI, q = 62 + r() * 62; s.schaum.push([Math.cos(a) * q, -10 + Math.sin(a) * q, 9 + r() * 12]); } }
		return FS.portrait(c, k, s, { grund, breite: 440, hoehe: 452, mitte: 0.5, m: b.m ? { froh: false, [b.m]: true } : b.v === 'vor' ? { froh: false } : {} });
	}
	function lesen() {
		heft = null; schlange = [];
		dialog(`<section class="fenster breit" role="dialog" aria-label="Lesestunde"><header><h2>Lesestunde</h2>${ecke}</header><div class="innen"><p class="mitte" style="margin-bottom:14px">${lese.kann() ? 'Selbst lesen, jemandem vorlesen oder dir vorlesen lassen.' : 'Zum Selbstlesen und Vorlesen.'}</p><div class="fotos hefte"><button class="foto" data-a="witze"><i class="leerbild witzbild">${BILD.witz}</i>Witzekiste<small>${FS.WITZE.length} Stück, alle albern</small></button>${FS.GESCHICHTEN.map((g, i) => `<button class="foto" data-heft="${i}"><i class="leerbild"></i>${esc(g.titel)}<small>${g.seiten.length} Seiten</small></button>`).join('')}</div></div></section>`);
		$$('[data-heft]', dlg).forEach((b, i) => spaeter(() => { if (b.isConnected) $('i', b).replaceWith(seitenbild(FS.GESCHICHTEN[i].seiten[0][0], FARBTOENE[i], 320, 260)); }));
	}
	function seite(vorlesen) {
		const g = FS.GESCHICHTEN[heft.nr], [b, t] = g.seiten[heft.s], text = tr(t), ende = heft.s === g.seiten.length - 1, l = lese.saetze(text);
		dialog(`<section class="fenster breit heft" role="dialog" aria-label="${esc(g.titel)}"><header><h2>${esc(g.titel)}</h2><span class="zaehler">${heft.s + 1}/${g.seiten.length}</span>${ecke}</header><div class="innen"><button class="seitenbild" data-a="geraeusch" aria-label="Geräusch machen"><i></i></button><div>${heft.s ? '' : `<p class="mit"><b>Zum Mitmachen:</b> ${esc(g.mit)}</p>`}<p class="text">${l.map((q) => `<span>${esc(q.text)}</span>`).join('')}</p></div></div><div class="fuss"><button class="knopf" data-a="blaettern" data-um="-1">${Z.zurueck}<span>${heft.s ? 'Zurück' : 'Alle Hefte'}</span></button>${lese.kann() ? `<button class="knopf gelb" data-a="heftlaut">${Z.an}<span>Vorlesen</span></button>` : ''}<button class="knopf pink" data-a="blaettern" data-um="1"><span>${ende ? 'Ende' : 'Weiter'}</span>${ende ? Z.haken : Z.vor}</button></div></section>`);
		$('.seitenbild i', dlg).replaceWith(seitenbild(b, FARBTOENE[heft.nr])); if (vorlesen) heftLaut();
	}
	function heftLaut() { // liest die Seite und blättert von selbst weiter
		const g = FS.GESCHICHTEN[heft.nr], nr = heft, s = heft.s, text = tr(g.seiten[s][1]), k = $('[data-a=heftlaut]', dlg), sp = $$('.text span', dlg), l = lese.saetze(text); if (heft.laut) { heft.laut = false; stille(); knopf(); return; }
		function knopf() { if (k) k.innerHTML = nr.laut ? `${Z.stopp}<span>Stopp</span>` : `${Z.an}<span>Vorlesen</span>`; if (!nr.laut) sp.forEach((e) => e.classList.remove('jetzt')); } heft.laut = true; knopf();
		const geht = lese.lies(text, { tempo: 0.92, satz: (von) => { const i = l.findIndex((q) => q.von === von); sp.forEach((e, j) => e.classList.toggle('jetzt', i === j)); if (sp[i]) sp[i].scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }, ende: (fertig) => { if (heft !== nr || nr.s !== s) return; nr.laut = false; if (!fertig || s === g.seiten.length - 1) { knopf(); return; } setTimeout(() => { if (heft === nr && nr.s === s && !nr.laut && offen && $('.heft')) { nr.s++; ton.spiel('klick'); seite(true); } }, 700); } });
		if (!geht) { heft.laut = false; knopf(); }
	}
	function witze(neu) {
		if (neu || !witz) { const l = FS.WITZE.filter((w) => !erzaehlt.includes(w[0])); witz = pick(l.length ? l : FS.WITZE); erzaehlt = [...erzaehlt, witz[0]].slice(-FS.WITZE.length + 4); }
		dialog(`<section class="fenster mitte" role="dialog" aria-label="Witzekiste"><header><h2>Witzekiste</h2>${ecke}</header><div class="innen"><div class="witzbild">${BILD.witz}</div><p class="witz">${esc(witz[0])} ${lautKnopf(witz[0])}</p><p class="witz loesung" hidden>${esc(witz[1])}</p></div><div class="fuss"><button class="knopf" data-a="lesen">${Z.zurueck}Hefte</button><button class="knopf pink" data-a="aufloesen">Auflösen</button></div></section>`); vor(witz[0]);
	}

	function fotoGross(i) { const a = save.album[i]; if (!a) return; dialog(`<section class="fenster mitte" role="dialog" aria-label="Foto von ${esc(a.name)}"><div class="innen"><div class="foto" style="max-width:320px;margin:auto"><img src="${a.bild}" alt="" width="240" height="256">${esc(a.name)}, ${esc(a.look)}</div></div><div class="fuss"><button class="knopf" data-weg="${i}">${Z.papier}Wegwerfen</button><button class="knopf pink" data-a="album">Zurück</button></div></section>`); }
	function insAlbum(b) { const c = document.createElement('canvas'); c.width = 240; c.height = 256; c.getContext('2d').drawImage(lauf.nachher, 0, 0, 240, 256); save.album.unshift({ bild: c.toDataURL('image/jpeg', 0.82), name: lauf.k.name, look: lauf.frei ? 'Freie Frisur' : lauf.k.look, sterne: 0 }); save.album.length = Math.min(24, save.album.length); store(); ton.spiel('foto'); b.disabled = true; b.innerHTML = Z.haken + 'Im Album'; }
	let gastbilder = null;
	function gaeste() {
		dialog(`<section class="fenster breit" role="dialog" aria-label="Wer kommt auf den Stuhl?"><header><h2>Wer kommt auf den Stuhl?</h2>${ecke}</header><div class="innen"><div class="gaeste">${[['-1', 'Mann'], ['-2', 'Frau'], ['-3', 'Kind']].map(([i, n]) => `<button data-gast="${i}"><i class="g"></i>${n}</button>`).join('')}${FS.GAESTE.map((g, i) => `<button data-gast="${i}"><i class="g"></i>${esc(g.name)}</button>`).join('')}</div></div></section>`);
		if (!gastbilder) { const mal = (k, haar) => { const c = document.createElement('canvas'); c.width = c.height = 200; return FS.portrait(c, k, FS.neu({ seed: 4, ...haar, dreck: 0, knoten: 0 }), { breite: 400, hoehe: 400, mitte: 0.46 }); }, leute = [['m', false, 9, { farbe: '#6b3d24', laenge: 'mittel', bart: 'voll' }], ['w', false, 5, { farbe: '#cf5320', laenge: 'schulter', struktur: 'wellen' }], ['m', true, 3, { farbe: '#f2c95c', laenge: 'mittel' }]];
			gastbilder = [...leute.map(([t, kind, r, h]) => mal({ ...FS.gesicht(FS.rng(r), 'mensch', t), alt: false, kind, wimpern: t === 'w', schatten: false, augen: kind ? 1.1 : 0.9 }, h)), ...FS.GAESTE.map((g) => mal({ ...FS.gesicht(FS.rng(5), g.art, g.typ), alt: false, kind: false, art: g.art, haut: g.haut }, g.haar))]; }
		$$('.g', dlg).forEach((e, i) => e.replaceWith(gastbilder[i]));
	}

	const TUN = {
		salon() { if (lauf && !lauf.frei && !lauf.bezahlt) { const l = lauf; setze(l.k, l.st); lauf = l; arbeit(); reste = l.reste || []; } else if (save.heute >= PRO_TAG) weiter(); else naechster(); }, frei() { gaeste(); }, laden: () => laden(), album, gaeste,
		umbau() { zu(); umbau(); }, sprache() { store(); FS.sprachwechsel(); }, buch, lesen, witze: () => witze(true), schild, kaufen,
		aufloesen(b) { $('.loesung', dlg).hidden = false; b.textContent = 'Noch einer!'; b.dataset.a = 'witze'; ton.spiel('mittel'); vor(witz[1]); },
		geraeusch(b) { const q = FS.GESCHICHTEN[heft.nr].seiten[heft.s][2]; ton.spiel(q); b.classList.remove('huepf'); void b.offsetWidth; b.classList.add('huepf'); },
		blaettern(b) { const g = FS.GESCHICHTEN[heft.nr], laut = heft.laut, s = heft.s + +b.dataset.um; if (s < 0 || s >= g.seiten.length) { if (s > 0) ton.spiel('froh'); lesen(); return; } heft = { nr: heft.nr, s, laut: false }; seite(laut); },
		heftlaut: heftLaut, nochmal(b) { wichtig = false; lese.lies(b.dataset.text, { hoch: +b.dataset.hoch || 1 }); },
		wuerfeln() { const i = $('#name'); let n; do n = tr(pick(FS.SALONNAMEN)); while (n === i.value); i.value = n; },
		umbenennen() { save.name = ($('#name').value.trim() || 'Friseursalon').slice(0, 18); store(); zu(); const e = $('.schild span'); if (e) e.textContent = save.name; ton.spiel('glocke'); },
		vorlesen(b) { save.vorlesen = !save.vorlesen; store(); b.innerHTML = save.vorlesen ? Z.mund : Z.mundaus; b.style.background = save.vorlesen ? 'var(--gelb)' : ''; b.setAttribute('aria-label', save.vorlesen ? 'Vorlesen aus' : 'Vorlesen an'); if (save.vorlesen) vor('Hallo! Ich lese dir jetzt vor.'); else stille(); },
		heim() { if (schirm === 'umbau') { start(); return; } if (lauf && !lauf.frei) { lauf.st = st; lauf.reste = reste; } else { lauf = wartet; wartet = null; } reste = []; teile = []; start(); }, rueck: zurueck, fertig, wunsch: wunschDialog, zu, abrechnen, weiter, insalbum: insAlbum,
		weg() { zu(); naechster(); }, neuertag() { zu(); naechster(); }, ladenheim() { zu(); start(); laden(); },
		ton(b) { save.ton = !save.ton; if (!save.ton) stille(); store(); klang(); b.innerHTML = save.ton ? Z.an : Z.aus; b.setAttribute('aria-label', save.ton ? 'Ton aus' : 'Ton an'); }, musik(b) { save.musik = !save.musik; store(); klang(); b.style.background = save.musik ? 'var(--gelb)' : ''; b.setAttribute('aria-label', save.musik ? 'Radio aus' : 'Radio an'); },
	};
	document.addEventListener('click', (e) => {
		ton.wach(); if (e.target === dlg && dlg.dataset.zu) return zu(); const b = e.target.closest('button'); if (!b || b.disabled) return; const d = b.dataset; if (!d.kauf && d.a !== 'insalbum' && d.a !== 'rueck') ton.spiel('klick');
		if (d.a) TUN[d.a](b); else if (d.kat) { wahl.kat = +d.kat; tafel(); masse(); } else if (d.wz) { wahl.wz = d.wz; tafel(); masse(); } else if (d.farbe) { wahl.farbe = d.farbe; tafel(); } else if (d.breit) { wahl.breit = +d.breit; tafel(); } else if (d.stufe) { wahl.stufe = d.stufe; tafel(); } else if (d.schmuck) { wahl.schmuck = d.schmuck; tafel(); } else if (d.kauf) kaufe(d.kauf); else if (d.foto) fotoGross(+d.foto); else if (d.weg) { save.album.splice(+d.weg, 1); store(); album(); } else if (d.gast) { zu(); freier(+d.gast); } else if (d.raum) { raumKat = +d.raum; if (probe) { probe = null; raumNeu(); } raumTafel(); masse(); } else if (d.stueck) stueck(d.stueck); else if (d.heft) { heft = { nr: +d.heft, s: 0, laut: false }; seite(false); } else if (d.name) { const i = $('#name'); i.value = tr(d.name); }
	});
	document.addEventListener('contextmenu', (e) => e.preventDefault()); document.addEventListener('gesturestart', (e) => e.preventDefault());
	document.addEventListener('visibilitychange', () => { if (document.hidden) { ton.dauer(null); stille(); if (heft && heft.laut) heftLaut(); if (ziehen) lassen(); if (zeiger) zeiger.unten = false; } });

	klang(); start(); requestAnimationFrame(bild1);
	if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => masse());
	FS.pruefstand = { get st() { return st; }, get lauf() { return lauf; }, get V() { return V; }, get dpr() { return dpr; }, get bereit() { return auftritt >= 1; }, get hand() { return hand; }, get zeiger() { return zeiger; }, get reste() { return reste; }, get save() { return save; }, zeigerbild, wahl, anfang, tafel, masse, umbau, get schirm() { return schirm; }, get probe() { return probe; }, get ziehen() { return ziehen; } }; // für Tests im Browser
})();
