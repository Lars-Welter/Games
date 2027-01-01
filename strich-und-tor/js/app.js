// Menüs, Spielstand, Shop, Turnier und Ablauf eines Spiels.
(function () {
  const SUT = window.SUT, L = SUT.L, $ = (s, r = document) => r.querySelector(s), KEY = 'strich-und-tor';
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const num = (n) => Number(n).toLocaleString(SUT.lang === 'en' ? 'en-GB' : 'de-DE');
  const COIN = '<i class="coin" aria-hidden="true"></i>';
  const svg = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
  const I = { back: svg('<path d="M15 5l-7 7 7 7"/>'), pause: svg('<path d="M8 5v14M16 5v14"/>'), swap: svg('<path d="M4 8h14l-4-4M20 16H6l4 4"/>'), on: svg('<path d="M4 9v6h4l5 4V5L8 9zM17 9a4 4 0 010 6M19.5 6.5a8 8 0 010 11"/>'), off: svg('<path d="M4 9v6h4l5 4V5L8 9zM17 9.5l5 5M22 9.5l-5 5"/>'), run: svg('<path d="M5 6l7 6-7 6M13 6l7 6-7 6"/>') };

  // ---------- Spielstand ----------
  let save = SUT.newSave(), cloudDoc = null, cloudTimer = 0, cloudBusy = false;
  try { save = SUT.fixSave(JSON.parse(localStorage.getItem(KEY))); } catch (e) { /* kein Speicher: neu anfangen */ }
  function store() {
    save.rev++;
    try { localStorage.setItem(KEY, JSON.stringify(save)); } catch (e) { /* privater Modus */ }
    hubText();
    clearTimeout(cloudTimer); cloudTimer = setTimeout(pushCloud, 1500);
  }
  // Auf lerex.org liegt das Spiel in spiele/strich-und-tor/. Die Auswahl dort zeigt, wie weit man ist.
  const IN_HUB = /\/spiele\/[^/]+\/(index\.html)?$/.test(location.pathname);
  // Immer auf Deutsch gespeichert, die Auswahl übersetzt selbst.
  function hubText() {
    const { wins, titles } = save.stats, n = (k, one, many) => (k ? `${k} ${k === 1 ? one : many}` : '');
    const text = [n(wins, 'Sieg', 'Siege'), n(titles, 'Pokal', 'Pokale')].filter(Boolean).join(', ');
    if (IN_HUB && text) try { localStorage.setItem('lerex:strich-und-tor', text); } catch (e) { /* privater Modus */ }
  }
  // Als App vom Home-Bildschirm steht das Spiel für sich, außer die App ist die Auswahl selbst.
  function hubLink() {
    const app = navigator.standalone === true || matchMedia('(display-mode: standalone)').matches || (matchMedia('(display-mode: fullscreen)').matches && matchMedia('(pointer: coarse)').matches);
    let start = null; try { start = localStorage.getItem('lerex:start'); } catch (e) { /* privater Modus */ }
    return IN_HUB && (!app || start) ? `<a class="hub" href="../../">${L`${I.back}Alle Spiele auf lerex.org`}</a>` : '';
  }
  async function pushCloud() {
    if (!cloudDoc) return;
    if (cloudBusy) { cloudTimer = setTimeout(pushCloud, 1500); return; }
    cloudBusy = true;
    try { await cloudDoc.set({ rev: save.rev, json: JSON.stringify(save) }); } catch (e) { /* lokal ist gespeichert */ }
    cloudBusy = false;
  }
  // Als Artifact auf claude.ai wird der Spielstand zusätzlich im Konto gesichert (gilt dann auf allen Geräten).
  async function initCloud() {
    if (!window.claude || !window.claude.use) return;
    try {
      const [db, user] = await Promise.all([window.claude.use('db'), window.claude.use('user')]);
      if (!db || !user) return;
      const id = await user.id(); if (!id) return;
      const doc = db.doc('data/users/' + id + '/spielstand');
      let snap = null;
      for (let i = 0; i < 6; i++) { snap = await doc.get(); if (!(snap.metadata && snap.metadata.fromCache)) break; snap = null; await new Promise((r) => setTimeout(r, 2500)); }
      if (!snap) return; // ohne sichere Antwort nichts überschreiben
      if (snap.exists) {
        const d = snap.data();
        if (d.rev > save.rev) { save = SUT.fixSave(JSON.parse(d.json)); SUT.langNames(save); try { localStorage.setItem(KEY, JSON.stringify(save)); } catch (e) { /* egal */ } if (!game) go('home'); }
      }
      cloudDoc = doc;
      if (!snap.exists || snap.data().rev < save.rev) pushCloud();
    } catch (e) { /* ohne Konto weiterspielen */ }
  }

  const view = new SUT.View($('#szene'), $('#kreide'));
  const ui = $('#ui'), hud = $('#hud'), dlg = $('#dialog');
  let game = null, screenName = '', sel = { player: 6, tab: 'wappen', opp: 'polar' };
  const me = () => save.team;
  const myTeam = () => ({ id: 'me', strength: 3, ...save.team });
  const teamOf = (id) => (id === 'me' ? myTeam() : SUT.teamById(id));
  const coins = () => `<span class="coins" aria-label="${L`${num(save.coins)} Münzen`}">${COIN}${num(save.coins)}</span>`;
  const crest = (t, s = 128) => `<canvas class="pic" width="${s}" height="${s}" data-crest="${t === me() || t.id === 'me' ? 'me' : t.id}"></canvas>`;
  const stars = (n) => `<span class="stars" role="img" aria-label="${L`Stärke ${n} von 5`}">${[1, 2, 3, 4, 5].map((i) => `<i class="${i <= n ? 'f' : ''}"></i>`).join('')}</span>`;
  // Platzhalter-Canvas mit Wappen, Trikots und Bällen füllen
  function paint(root) {
    root.querySelectorAll('canvas[data-crest]').forEach((c) => { const t = teamOf(c.dataset.crest); c.getContext('2d').drawImage(SUT.crestCanvas(t, c.width), 0, 0); });
    root.querySelectorAll('canvas[data-kit]').forEach((c) => c.getContext('2d').drawImage(SUT.jerseyIcon(JSON.parse(c.dataset.kit), c.width), 0, 0));
    root.querySelectorAll('canvas[data-crestj]').forEach((c) => SUT.drawCrest(c.getContext('2d'), JSON.parse(c.dataset.crestj), c.width * 0.04, c.width * 0.04, c.width * 0.92, me().short));
    root.querySelectorAll('canvas[data-ball]').forEach((c) => c.getContext('2d').drawImage(SUT.ballIcon(c.dataset.ball, c.width), 0, 0));
  }
  const data = (o) => esc(JSON.stringify(o));
  const langBtn = () => `<button class="icon lang" data-act="lang" lang="${SUT.lang === 'en' ? 'de' : 'en'}" aria-label="${SUT.lang === 'en' ? 'Deutsch' : 'English'}">${SUT.lang === 'en' ? 'DE' : 'EN'}</button>`;
  const spruch = (key, name) => (Math.random() < 0.3 ? SUT.witz(key, name) : ''); // Der Kommentator meldet sich nur ab und zu
  const top = (title) => `<div class="top"><button class="icon" data-go="home" aria-label="${L('Zurück')}">${I.back}</button><h2>${title}</h2>${coins()}</div>`;
  // Kleine Zeichnungen für Wetter, Ausrüstung und Kacheln
  const W_ICON = {
    zufall: '<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M8.5 8.5h.01M15.5 8.5h.01M12 12h.01M8.5 15.5h.01M15.5 15.5h.01"/>', abend: '<path d="M7 17a5 5 0 0110 0M3 17h18M12 5v3M4.5 9.5l2 1.5M19.5 9.5l-2 1.5M8 20.5h8"/>',
    tag: '<circle cx="12" cy="12" r="4.5"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.300 5.300l1.400 1.400M17.300 17.300l1.400 1.400M5.300 18.700l1.400-1.400M17.300 6.700l1.400-1.400"/>', nacht: '<path d="M19.5 14.5A8 8 0 019.5 4.5a8 8 0 1010 10zM17 4v3M15.5 5.5h3"/>',
    regen: '<path d="M7 14a4 4 0 010-8 5.5 5.5 0 0110.5 1.5A3.300 3.300 0 0117 14zM8 17l-1 3.5M12.5 17l-1 3.5M17 17l-1 3.5"/>', schnee: '<path d="M12 3v18M4.200 7.5l15.600 9M19.800 7.5l-15.600 9M9.5 4.5L12 7l2.5-2.5M9.5 19.5L12 17l2.5 2.5"/>',
  };
  const wicon = (id) => `<span class="wx">${svg(W_ICON[id])}</span>`;
  const weatherPick = () => `<h3>${L('Wetter und Tageszeit')}</h3><div class="grid wetter">${[{ id: 'zufall', name: L('Zufall') }, ...SUT.WEATHER].map((w) => `<button class="pick ${save.weather === w.id ? 'on' : ''}" data-wx="${w.id}" aria-pressed="${save.weather === w.id}">${wicon(w.id)}${w.name}</button>`).join('')}</div>${save.weather !== 'zufall' && SUT.weather(save.weather).text ? `<p class="sub" style="margin-top:8px">${SUT.weather(save.weather).text}</p>` : ''}`;
  const man = (d, h = [32, 13]) => `<svg class="gearsvg" viewBox="0 0 64 64" aria-hidden="true"><circle cx="${h[0]}" cy="${h[1]}" r="6" fill="currentColor"/><path d="${d}" fill="none" stroke="currentColor" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  const CHEER = {
    sprung: man('M32 24v14M32 25L20 10M32 25l12-15M32 38l-8 8 3 9M32 38l8 8-3 9'), flieger: man('M33 24l-4 16M31 27L11 21M31 27l21 5M29 40l-9 6-1 11M29 40l9 7 10 1', [35, 12]), rutscher: man('M32 26v17M32 27L18 17M32 27l14-10M32 43l-9 9H12M32 43l9 9h11', [32, 14]),
    ente: '<svg class="gearsvg" viewBox="0 0 64 64" aria-hidden="true"><g fill="#ffd21f" stroke="#0b3a22" stroke-width="2.5" stroke-linejoin="round"><path d="M8 33c6 3 12 2 18-2-2-4-2-8-1-12 2-7 9-11 16-9s11 9 8 16c-1 3-3 5-3 7 8 3 11 9 9 15-2 7-10 10-22 10S10 52 8 33z"/><path d="M25 42c3-5 11-6 18-4-1 8-13 12-18 4z" fill="#f4b90c"/><path d="M50 18c5-1 9 0 11 3-3 4-8 5-12 4z" fill="#ff7a1a"/></g><circle cx="41" cy="18" r="2.800" fill="#0b3a22"/></svg>',
    tanz: man('M34 24l-4 15M33 26l-13 6 5 10M33 26l12-4 2-13M30 39l-9 7 3 11M30 39l10 6-1 12', [35, 12]), robo: man('M32 24v16M32 26H18v-12M32 26h14v13M32 40H24v17M32 40h8v17'), salto: man('M29 34l-9-7M27 33l-2-13M20 27l1 12 12 3M13 47a24 24 0 0035-4M48 43l1 9M48 43l-9 1', [38, 32]),
  };
  const bootIcon = (c) => `<svg class="gearsvg" viewBox="0 0 64 64" aria-hidden="true"><path d="M9 14c5 3 11 3 15 0l8 14c6 5 14 5 21 9 4 2 6 6 5 11H10c-4-12 0-22-1-34z" fill="${c[0]}" stroke="#0b3a22" stroke-width="2.5" stroke-linejoin="round"/><path d="M29 25l-7 5M33 30l-6 5M38 33l-5 6" stroke="${c[1]}" stroke-width="3.5" stroke-linecap="round"/><path d="M10 43h48v6H10z" fill="${c[1]}" stroke="#0b3a22" stroke-width="2.5" stroke-linejoin="round"/><path d="M16 50v6M25 50v6M43 50v6M52 50v6" stroke="#0b3a22" stroke-width="4.5" stroke-linecap="round"/></svg>`;
  const trailIcon = (c) => { const P = c.length > 1 ? c : ['#ffffff', '#c9d8cc'], n = P.length; return `<svg class="gearsvg schweif" viewBox="0 0 64 64" aria-hidden="true"><rect width="64" height="64" rx="12" fill="#1d6b35"/>${P.map((x, i) => { const o = (i - (n - 1) / 2) * (22 / n); return `<path d="M${6 - o * 0.2} ${57 + o * 0.5}C18 ${50 + o} 30 ${42 + o * 1.1} ${44 + o * 0.5} ${21 + o}" fill="none" stroke="${x}" stroke-width="${24 / n + 1.5}" stroke-linecap="round" opacity=".9"/>`; }).join('')}<circle cx="46" cy="19" r="11" fill="#fff" stroke="#0b3a22" stroke-width="2.5"/><path d="M46 13l5.500 4-2 6.500h-7l-2-6.500z" fill="#15181b"/></svg>`; };
  const targetIcon = '<svg class="cupsvg" viewBox="0 0 120 130" aria-hidden="true"><circle cx="56" cy="70" r="48" fill="#fff"/><circle cx="56" cy="70" r="37" fill="#ff4a1c"/><circle cx="56" cy="70" r="26" fill="#fff"/><circle cx="56" cy="70" r="14" fill="#ffc21a"/><path d="M58 68L100 24" stroke="#0b3a22" stroke-width="8" stroke-linecap="round"/><path d="M92 32l2-20 12 4 5 12-20 4z" fill="#8fd12b" stroke="#0b3a22" stroke-width="4" stroke-linejoin="round"/></svg>';
  // Medaille: 0 leer, 1 Bronze, 2 Silber, 3 Gold
  const medal = (n) => { const [a, b, c] = [['#d5ded3', '#b4c3b4', '#eef3ec'], ['#e2935a', '#a75b24', '#f5bd90'], ['#dfe7ea', '#8b9ba3', '#ffffff'], ['#ffc21a', '#b87400', '#ffe98a']][n]; return `<svg class="cupsvg medal" viewBox="0 0 120 130" aria-hidden="true"><path d="M32 4h24l12 46H46z" fill="${n ? '#1f56d8' : '#c3cfc3'}"/><path d="M88 4H64L52 50h22z" fill="${n ? '#d81e2c' : '#d5ded3'}"/><circle cx="60" cy="84" r="40" fill="${b}"/><circle cx="60" cy="84" r="32" fill="${a}"/><path d="M40 72a24 24 0 0122-14" stroke="${c}" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M60 62l6.700 13.700 15 2.200-10.900 10.600 2.600 15L60 96.400l-13.400 7.100 2.600-15-10.900-10.600 15-2.200z" fill="${n ? b : c}"/></svg>`; };
  const gloveIcon = (c) => `<svg class="gearsvg" viewBox="0 0 64 64" aria-hidden="true"><path d="M18 46V33L9 25c-3-4 2-8 6-5l5 4V12c0-6 8-6 8 0v-3c0-6 8-6 8 0v3c0-6 8-5 8 0v5c1-5 8-4 8 1v17c0 5-2 8-4 11z" fill="${c[0]}" stroke="#0b3a22" stroke-width="2.5" stroke-linejoin="round"/><path d="M28 13v12M36 13v12M44 17v9" stroke="#0b3a22" stroke-width="2.5" stroke-linecap="round" opacity=".45"/><path d="M26 32h19v7H26z" fill="${c[1]}" opacity=".9"/><path d="M16 46h34v10H16z" fill="${c[1]}" stroke="#0b3a22" stroke-width="2.5" stroke-linejoin="round"/></svg>`;
  const mixIcon = bootIcon(['#ff6a13', '#17b3b0']);
  const tableIcon = '<svg class="cupsvg" viewBox="0 0 120 130" aria-hidden="true"><rect x="12" y="78" width="30" height="42" rx="5" fill="#cfe0f7"/><rect x="45" y="50" width="30" height="70" rx="5" fill="#ffc21a"/><rect x="78" y="92" width="30" height="28" rx="5" fill="#e2935a"/><path d="M60 8l8 16 17.5 2.5-12.700 12.300 3 17.5L60 48l-15.800 8.300 3-17.5L34.5 26.5 52 24z" fill="#fff"/></svg>';
  const duelIcon = '<svg class="cupsvg" viewBox="0 0 120 130" aria-hidden="true"><path d="M14 92V26h92v66" fill="none" stroke="#fff" stroke-width="8" stroke-linejoin="round"/><path d="M32 30v58M50 30v58M70 30v58M88 30v58M18 48h84M18 68h84" stroke="#fff" stroke-width="2.5" opacity=".6"/><circle cx="60" cy="98" r="19" fill="#fff"/><path d="M60 88l9 6.5-3.400 10.5H54.400L51 94.5z" fill="#123a7a"/></svg>';

  // ---------- Tagesaufgaben ----------
  function daily() { const d = SUT.today(); if (!save.daily || save.daily.day !== d) { save.daily = SUT.dailyFor(d); store(); } return save.daily; }
  const taskOf = (id) => SUT.TASKS.find((t) => t.id === id);
  const tasksDone = () => daily().ids.filter((id, i) => save.daily.n[i] >= taskOf(id).n).length;
  const ALL_BONUS = 2000, giftReady = () => save.gift !== SUT.today();
  function count(key, k = 1) {
    save.total[key] = (save.total[key] || 0) + k;
    const done = SUT.dailyCount(daily(), key, k); if (!done.length) return;
    for (const t of done) { save.coins += t.coins; game.tasks.push(t); if (!game.done) toast(t.text, t.coins); } // nach dem Abpfiff stehen sie in der Abrechnung
    if (tasksDone() === 3) { save.coins += ALL_BONUS; save.stats.days++; game.tasks.push({ text: L('Alle drei Aufgaben geschafft'), coins: ALL_BONUS }); if (!game.done) toast(L('Alle drei Aufgaben geschafft'), ALL_BONUS); }
    store(); SUT.sound.play('task');
  }
  // Einblendung am unteren Rand, eine nach der anderen
  let toasts = Promise.resolve();
  function toast(text, c) {
    toasts = toasts.then(() => new Promise((r) => { const e = document.createElement('div'); e.className = 'toast'; e.setAttribute('role', 'status'); e.innerHTML = `<small>${L('Aufgabe erfüllt')}</small><b>${esc(text)}</b><span>${COIN}+${num(c)}</span>`; $('#app').append(e); setTimeout(() => { e.remove(); r(); }, 2600); }));
  }

  // Einfach oder normal: gilt für Freundschaftsspiel, Liga und Turnier
  const modePick = () => `<h3>${L('Spielweise')}</h3><div class="modus">${[[true, L('Einfach'), L('Das Spiel wartet, wenn du den Ball hast')], [false, L('Normal'), L('Das Spiel läuft immer weiter')]].map(([v, n, t]) => `<button class="pick ${save.easy === v ? 'on' : ''}" data-easy="${v}" aria-pressed="${save.easy === v}"><b>${n}</b>${t}</button>`).join('')}</div>`;
  const stageRect = () => { const s = $('.stage', ui); return s ? s.getBoundingClientRect() : { left: 0, top: 0, width: view.w, height: view.h }; };
  function room(head, showBall, cheer, focus) {
    const i = sel.player;
    view.showroom({ player: SUT.mySquad(save)[i], team: me(), keeper: i === 0 || i === 7, ball: save.ball, head, showBall, cheer, focus, stage: stageRect, level: save.club.stadion });
  }

  // ---------- Bildschirme ----------
  const S = {
    home() {
      const star = save.players[6], open = SUT.awardsOpen(save);
      ui.innerHTML = `<div class="home"><header><span class="club">${crest(me())}<span>${esc(me().name)}</span></span>${langBtn()}<button class="icon" data-act="sound" aria-label="${L('Ton ein oder aus')}">${save.sound ? I.on : I.off}</button>${coins()}</header>
        <div class="logo"><h1 aria-label="Strich und Tor"><span>Strich</span><span>und T<canvas class="o" width="160" height="160" data-ball="${save.ball}"></canvas>r</span></h1><svg viewBox="0 0 400 46" fill="none" aria-hidden="true"><path d="M4 34C90 6 214 2 372 20" stroke="#0b3a22" stroke-width="15" stroke-linecap="round" opacity=".5"/><path class="zug" pathLength="1" d="M4 32C90 4 214 0 372 18" stroke="#fff" stroke-width="8" stroke-linecap="round"/><path class="spitze" d="M358-2l40 21-46 17z" fill="#ff4a1c" stroke="#fff" stroke-width="3" stroke-linejoin="round"/></svg></div>
        <div class="stage"></div>
        <nav class="menu"><button class="karte spiel" data-go="freund"><span class="bild">${crest(me(), 150)}${crest(SUT.teamById(sel.opp), 150)}</span><b>${L('Freundschafts&shy;spiel')}</b><small>${L('Gegner selbst wählen')}</small></button>
 <button class="karte liga" data-go="liga"><span class="bild">${tableIcon}</span><b>${L('Liga')}</b><small>${save.league ? (save.league.state === 'done' ? L('Saison beendet') : L`${SUT.LEAGUES[save.league.level]}, Spieltag ${save.league.round + 1}`) : L('Aufsteigen bis ganz oben')}</small></button>
        <button class="karte pokal" data-go="turnier"><span class="bild">${trophy()}</span><b>${L('Turnier')}</b><small>${save.cup && save.cup.state === 'running' ? L`${SUT.ROUNDS[save.cup.round]} wartet` : L('16 Mannschaften')}</small></button>
        <button class="karte zweit" data-go="duell"><span class="bild">${duelIcon}</span><b>${L('Elfmeter zu zweit')}</b><small>${L('An einem Gerät')}</small></button>
        <button class="karte ziele" data-go="ziel"><span class="bild">${targetIcon}</span><b>${L('Zielschießen')}</b><small>${save.best.drill ? L`Rekord: ${num(save.best.drill)}` : L('Zehn Bälle, drei Ziele')}</small></button>
        <button class="karte ruhm" data-go="erfolge"><span class="bild">${medal(3)}</span><b>${L('Erfolge')}</b><small>${open ? L`${open} abholen` : L('Medaillen und Rekorde')}</small>${open ? `<em class="neuzahl">${open}</em>` : ''}</button>
        <button class="kachel tag ${giftReady() ? 'neu' : ''}" data-go="aufgaben">${giftReady() ? giftIcon : ''}<span class="dots">${daily().ids.map((id, i) => `<i class="${save.daily.n[i] >= taskOf(id).n ? 'y' : ''}"></i>`).join('')}</span><span>${L('Aufgaben')}<em> ${giftReady() ? L('und dein Geschenk') : tasksDone() === 3 ? L('für heute geschafft') : L`für heute: ${tasksDone()} von 3`}</em></span></button>
        <button class="kachel" data-go="spieler"><img alt="" src="${view.thumb(star.hair, star.hairColor, star.skin, star.figur)}">${L('Shop')}</button><button class="kachel" data-go="verein"><canvas class="pic" width="124" height="124" data-kit="${data(me().kit)}"></canvas>${L('Wappen & Trikot')}</button><button class="kachel" data-go="training"><span class="kicon">${trainIcon}</span>${L('Upgrades')}</button>${hubLink()}</nav></div>`;
      sel.player = 6; room(false);
    },
    verein() {
      const t = me(), first = !save.setup;
      const tab = sel.tab, k = t.kit, c = t.crest;
      const sw = (f, v) => `<div class="sw">${SUT.COLORS.map((x) => `<button data-set="${f}" data-v="${x}" class="${x === v ? 'on' : ''}" style="--c:${x}" aria-label="${L`Farbe ${x}`}" aria-pressed="${x === v}"></button>`).join('')}</div>`;
      const picks = (f, list, v, cv) => `<div class="grid">${list.map((x) => `<button class="pick ${x.id === v ? 'on' : ''}" aria-pressed="${x.id === v}" data-set="${f}" data-v="${x.id}">${cv(x.id)}${x.name}</button>`).join('')}</div>`;
      const cj = (o) => `<canvas class="pic" width="124" height="124" data-crestj="${data({ ...c, ...o })}"></canvas>`, kj = (o) => `<canvas class="pic" width="124" height="124" data-kit="${data({ ...k, ...o })}"></canvas>`;
      const body = {
        name: () => `<label>${L('Name der Mannschaft')}<input type="text" id="tname" maxlength="18" value="${esc(t.name)}" autocomplete="off"></label><h3></h3><label>${L('Kürzel (bis 3 Zeichen)')}<input type="text" id="tshort" maxlength="3" value="${esc(t.short)}" autocomplete="off"></label>`,
        wappen: () => `<h3>${L('Form')}</h3>${picks('crest.shape', SUT.CREST_SHAPES, c.shape, (x) => cj({ shape: x }))}<h3>${L('Muster')}</h3>${picks('crest.pattern', SUT.CREST_PATTERNS, c.pattern, (x) => cj({ pattern: x }))}<h3>${L('Zeichen')}</h3>${picks('crest.symbol', SUT.CREST_SYMBOLS, c.symbol, (x) => cj({ symbol: x }))}<h3>${L('Farbe 1')}</h3>${sw('crest.c1', c.c1)}<h3>${L('Farbe 2')}</h3>${sw('crest.c2', c.c2)}<h3>${L('Farbe des Zeichens')}</h3>${sw('crest.cs', c.cs)}`,
        trikot: () => `<h3>${L('Design')}</h3>${picks('kit.design', SUT.KITS, k.design, (x) => kj({ design: x }))}<h3>${L('Hauptfarbe')}</h3>${sw('kit.c1', k.c1)}<h3>${L('Zweite Farbe')}</h3>${sw('kit.c2', k.c2)}<h3>${L('Hose')}</h3>${sw('kit.shorts', k.shorts)}<h3>${L('Stutzen')}</h3>${sw('kit.socks', k.socks)}`,
      }[tab]();
      const old = $('.scrolly', ui), y = old && screenName === 'verein' && old.dataset.tab === tab ? old.scrollTop : 0;
      ui.innerHTML = `<div class="screen">${first ? `<div class="top"><h2>${L('Gründe deine Mannschaft')}</h2>${langBtn()}</div>` : top(L('Wappen & Trikot'))}<div class="stage"></div><div class="panel"><div class="tabs" role="tablist">${[['wappen', L('Wappen')], ['trikot', L('Trikot')], ['name', L('Name')]].map(([i, n]) => `<button role="tab" data-tab="${i}" aria-selected="${i === tab}">${n}</button>`).join('')}</div><div class="scrolly" data-tab="${tab}">${body}</div><div class="foot"><button class="btn" data-act="zufall">${L('Zufall')}</button><button class="btn hot" data-act="fertig">${first ? L('Los geht’s') : L('Fertig')}</button></div></div></div>`;
      $('.scrolly', ui).scrollTop = y;
      if (tab === 'name') {
        $('#tname').oninput = (e) => { me().name = e.target.value.trim() || L('Meine Elf'); store(); };
        $('#tshort').oninput = (e) => { me().short = (e.target.value.trim() || L('ELF')).toUpperCase(); store(); room(false); };
      }
      sel.player = 6; room(false);
    },
    spieler() {
      const p = save.players[sel.player], try_ = sel.hair || p.hair, h = SUT.HAIR.find((x) => x.id === try_), owned = save.owned.includes(h.id), on = p.hair === h.id;
      const old = $('.scrolly', ui), y = old && screenName === 'spieler' ? old.scrollTop : 0, sx = $('.squad', ui) && screenName === 'spieler' ? $('.squad', ui).scrollLeft : 0;
      const btn = on ? `<button class="btn" disabled>${L('Wird getragen')}</button>` : owned ? `<button class="btn hot" data-act="tragen">${L('Frisur tragen')}</button>` : save.coins >= h.price ? `<button class="btn hot" data-act="kaufen">${L`Kaufen für ${COIN}${num(h.price)}`}</button>` : `<button class="btn" disabled>${L`Dir fehlen ${num(h.price - save.coins)} Münzen`}</button>`;
      ui.innerHTML = `<div class="screen">${top(L('Shop'))}<div class="stage"></div><div class="panel">${shopTabs('spieler')}<div class="squad">${save.players.map((q, i) => `<button class="pick ${i === sel.player ? 'on' : ''}" data-player="${i}" aria-pressed="${i === sel.player}"><img alt="" src="${view.thumb(q.hair, q.hairColor, q.skin, q.figur)}">${esc(q.name)}</button>`).join('')}</div>
        <div class="scrolly"><div class="modus figur" role="group" aria-label="${L('Figur')}">${[['m', L('Junge')], ['w', L('Mädchen')]].map(([f, n]) => `<button class="pick ${p.figur === f ? 'on' : ''}" data-figur="${f}" aria-pressed="${p.figur === f}">${n}</button>`).join('')}</div><h3>${L`Frisur für ${esc(p.name)}`}</h3><div class="grid hairs">${SUT.HAIR.map((x) => { const o = save.owned.includes(x.id); return `<button class="pick rang${x.price >= 40000 ? 3 : x.price >= 10000 ? 2 : x.price >= 2000 ? 1 : 0} ${x.id === try_ ? 'on' : ''} ${!o && save.coins < x.price ? 'poor' : ''}" data-hair="${x.id}" aria-pressed="${x.id === try_}"><img alt="" src="${view.thumb(x.id, p.hairColor, p.skin, p.figur)}">${x.name}<span class="price ${o ? 'own' : ''}">${o ? L('Gehört dir') : COIN + num(x.price)}</span></button>`; }).join('')}</div>
        <h3>${L('Haarfarbe')}</h3><div class="sw">${SUT.HAIR_COLORS.map((x) => `<button data-hc="${x}" class="${x === p.hairColor ? 'on' : ''}" style="--c:${x}" aria-label="${L`Haarfarbe ${x}`}"></button>`).join('')}</div><h3>${L('Hautfarbe')}</h3><div class="sw">${SUT.SKINS.map((x) => `<button data-skin="${x}" class="${x === p.skin ? 'on' : ''}" style="--c:${x}" aria-label="${L`Hautfarbe ${x}`}"></button>`).join('')}</div>
        <h3>${L('Name')}</h3><input type="text" id="pname" aria-label="${L('Name des Spielers')}" maxlength="12" value="${esc(p.name)}" autocomplete="off"><p class="sub" style="margin-top:8px">${L`${SUT.ROLES[sel.player]}, Nummer ${SUT.NUMBERS[sel.player]}${sel.player > 6 ? L(', sitzt auf der Bank') : ''}. Gekaufte Frisuren kannst du allen Spielern geben.`}</p></div><div class="foot">${btn}</div></div></div>`;
      $('.scrolly', ui).scrollTop = y; $('.squad', ui).scrollLeft = sx;
      $('#pname').onchange = (e) => { p.name = e.target.value.trim() || p.name; store(); S.spieler(); };
      room(true);
      if (sel.hair) view.models[0].setHair(sel.hair, p.hairColor);
    },
    baelle() {
      ui.innerHTML = `<div class="screen">${top(L('Shop'))}<div class="stage"></div><div class="panel">${shopTabs('baelle')}<div class="scrolly">${balls()}<p class="sub" style="margin-top:10px">${L('Alle Bälle sind kostenlos.')}</p></div><div class="foot"><button class="btn hot" data-go="home">${L('Fertig')}</button></div></div></div>`;
      sel.player = 6; room(false, true);
    },
    jubel() { gearShop('cheer', 'jubel', L('Dein Torjubel'), L('So jubelt deine ganze Mannschaft nach einem Tor.'), (x) => CHEER[x.id]); },
    schuhe() { gearShop('boots', 'schuhe', L('Fußballschuhe'), L('Die Schuhe trägt deine ganze Mannschaft.'), (x) => (x.c ? bootIcon(x.c) : mixIcon)); },
    schweif() { gearShop('trail', 'schweif', L('Ballschweif'), L('Den zieht der Ball hinter sich her, wenn deine Mannschaft ihn spielt.'), (x) => trailIcon(x.c)); },
    handschuhe() { gearShop('gloves', 'handschuhe', L('Torwarthandschuhe'), L('Für deine beiden Torhüter.'), (x) => gloveIcon(x.c)); },
    ausbau() {
      const rows = SUT.CLUB.map((c) => {
        const lv = save.club[c.id], price = SUT.CLUB_PRICE[lv];
        return `<div class="wert bau"><span class="kicon">${CLUB_ICON[c.id]}</span><div><b>${c.name}</b><small>${c.text}</small>${steps(lv, SUT.CLUB_PRICE.length)}</div>${price === undefined ? `<button class="btn" disabled>${L('Voll')}</button>` : `<button class="btn ${save.coins >= price ? 'hot' : ''}" data-bau="${c.id}" ${save.coins >= price ? '' : 'disabled'} aria-label="${L`${c.name} ausbauen für ${num(price)} Münzen`}">${COIN}${num(price)}</button>`}</div>`;
      }).join('');
      const old = $('.scrolly', ui), y = old && screenName === 'ausbau' ? old.scrollTop : 0;
      ui.innerHTML = `<div class="screen mehr">${top(L('Upgrades'))}<div class="stage"></div><div class="panel">${upTabs('ausbau')}<div class="scrolly"><h3>${L('Dein Verein')}</h3>${rows}</div><div class="foot"><button class="btn hot" data-go="home">${L('Fertig')}</button></div></div></div>`;
      $('.scrolly', ui).scrollTop = y;
      sel.player = 6; room(false);
    },
    training() {
      const i = sel.player, p = save.players[i], sq = SUT.mySquad(save)[i], old = $('.squad', ui), sx = old && screenName === 'training' ? old.scrollLeft : 0;
      const rows = SUT.trainable(i).map(([k, name]) => {
        const lv = p.up[k], price = SUT.TRAIN_PRICE[lv];
        return `<div class="wert"><div><b>${name}</b>${steps(lv, SUT.TRAIN_PRICE.length)}</div><strong>${sq[k]}</strong>${price === undefined ? `<button class="btn" disabled>${L('Voll')}</button>` : `<button class="btn ${save.coins >= price ? 'hot' : ''}" data-train="${k}" ${save.coins >= price ? '' : 'disabled'} aria-label="${L`${name} verbessern für ${num(price)} Münzen`}">${COIN}${num(price)}</button>`}</div>`;
      }).join('');
      const all = allPrice(p, i), oy = $('.scrolly', ui), y = oy && screenName === 'training' ? oy.scrollTop : 0;
      ui.innerHTML = `<div class="screen mehr">${top(L('Upgrades'))}<div class="stage"></div><div class="panel">${upTabs('training')}<div class="squad">${save.players.map((q, n) => `<button class="pick ${n === i ? 'on' : ''}" data-trainee="${n}" aria-pressed="${n === i}"><img alt="" src="${view.thumb(q.hair, q.hairColor, q.skin, q.figur)}">${esc(q.name)}</button>`).join('')}</div><div class="scrolly"><h3>${esc(p.name)} <span class="sub">${SUT.ROLES[i]}${i > 6 ? L(', Bank') : ''}</span></h3>${rows}<p class="sub" style="margin-top:10px">${L`Jede Stufe bringt 3 Punkte. ${i === 0 || i === 7 ? L('Mit besseren Paraden hält der Torwart mehr, beim Herauslaufen ist er schneller am Ball, und sein Abspiel wird seltener abgefangen.') : L('Schuss macht härter und genauer, Pässe werden seltener abgefangen, mit Dribbling verlierst du den Ball seltener, Abwehr hilft beim Ballklau, Ausdauer hält länger frisch.')}`}</p></div><div class="foot"><button class="btn" data-go="home">${L('Fertig')}</button>${all ? `<button class="btn ${save.coins >= all ? 'hot' : ''}" data-act="allestufe" ${save.coins >= all ? '' : 'disabled'} aria-label="${L`Alle Werte eine Stufe besser für ${num(all)} Münzen`}"><span>${L('Alles +1')}</span>${COIN}${num(all)}</button>` : ''}</div></div></div>`;
      $('.squad', ui).scrollLeft = sx; $('.scrolly', ui).scrollTop = y;
      room(false);
    },
    aufgaben() {
      const d = daily(), all = tasksDone() === 3;
      const gift = `<div class="aufgabe geschenk">${giftIcon}<div><b>${L('Geschenk des Tages')}</b><small>${giftReady() ? L('Jeden Tag wartet ein neues') : L('Schon abgeholt, morgen gibt es ein neues')}</small></div>${giftReady() ? `<button class="btn hot" data-act="geschenk" aria-label="${L`Geschenk abholen: ${num(SUT.GIFT)} Münzen`}">${COIN}${num(SUT.GIFT)}</button>` : `<span class="preis">${COIN}${num(SUT.GIFT)}</span>`}</div>`;
      ui.innerHTML = `<div class="screen wide">${top(L('Aufgaben für heute'))}<div class="panel"><div class="scrolly">${gift}${d.ids.map((id, i) => { const t = taskOf(id), n = d.n[i], ok = n >= t.n; return `<div class="aufgabe ${ok ? 'ok' : ''}"><span class="haken">${ok ? svg('<path d="M5 13l5 5L19 7"/>') : ''}</span><div><b>${t.text}</b>${t.n > 1 ? `<div class="bar" role="img" aria-label="${L`${n} von ${t.n}`}"><i style="width:${Math.round((n / t.n) * 100)}%"></i></div><small>${L`${n} von ${t.n}`}</small>` : ''}</div><span class="preis">${COIN}${num(t.coins)}</span></div>`; }).join('')}<div class="aufgabe extra ${all ? 'ok' : ''}"><span class="haken">${all ? svg('<path d="M5 13l5 5L19 7"/>') : ''}</span><div><b>${L('Alle drei geschafft')}</b></div><span class="preis">${COIN}${num(ALL_BONUS)}</span></div><p class="sub" style="margin-top:12px">${L('Jeden Tag gibt es drei neue Aufgaben. Sie zählen in Freundschaftsspielen, in der Liga und im Turnier.')}</p></div><div class="foot"><button class="btn hot" data-go="freund">${L('Freundschafts&shy;spiel aussuchen')}</button></div></div></div>`;
      sel.player = 6; room(false);
    },
    ziel() {
      const b = save.best.drill, st = SUT.drillStars(b);
      ui.innerHTML = `<div class="screen wide">${top(L('Zielschießen'))}<div class="panel"><div class="scrolly">${targetIcon}<h3 style="text-align:center">${L('Zehn Bälle, drei Ziele, keine Ausreden')}</h3><p class="sub" style="text-align:center">${L('Zieh jeden Ball auf eins der Ziele. Erst ist das Tor leer, dann steht eine Mauer davor, und am Ende kommt ein Torwart aus der Kabine.')}</p>
        <div class="rekord"><div><small>${L('Dein Rekord')}</small><b>${b ? num(b) : L('noch keiner')}</b></div>${sterne(st)}<p class="sub">${st < 3 ? L`${num(SUT.DRILL_STARS[st])} Punkte für ${[L('den ersten'), L('den zweiten'), L('den dritten')][st]} Stern` : L('Drei Sterne! Das Tor bittet um Gnade')}</p></div>
        <div class="regeln"><div><b>${L('200 bis 1000')}</b><span>${L('Punkte für ein Ziel')}</span></div><div><b>100</b><span>${L('für ein Tor ohne Ziel')}</span></div><div><b>${L('Serie')}</b><span>${L('Mehrere Ziele hintereinander bringen Extrapunkte')}</span></div><div><b>${L('Letzter Ball')}</b><span>${L('zählt doppelt')}</span></div></div><p class="sub" style="text-align:center;margin-top:10px">${L('Deine Punkte werden in Münzen getauscht: 1000 Punkte sind 200 Münzen.')}</p></div><div class="foot"><button class="btn hot" data-act="zielstart">${L('Los geht’s')}</button></div></div></div>`;
      sel.player = 6; room(false);
    },
    erfolge() {
      const st = save.stats, old = $('.scrolly', ui), y = old && screenName === 'erfolge' ? old.scrollTop : 0, N = (v, t) => `<div><b>${v}</b><span>${t}</span></div>`;
      const known = SUT.AWARDS.filter((a) => !a.hidden || SUT.award(save, a).value), list = known.map((a) => [a, SUT.award(save, a)]).sort((p, q) => q[1].open - p[1].open), got = SUT.AWARDS.reduce((k, a) => k + (save.awards[a.id] || 0), 0);
      const row = ([a, s]) => { const full = s.got === 3, pc = Math.min(100, Math.round((s.value / s.goal) * 100)); return `<div class="aufgabe erfolg ${full ? 'ok' : s.open ? 'offen' : ''}">${medal(s.got)}<div><b>${a.name}</b><small>${a.text}</small>${full ? '' : `<div class="bar" role="img" aria-label="${L`${num(s.value)} von ${num(s.goal)}`}"><i style="width:${pc}%"></i></div><small>${L`${num(Math.min(s.value, s.goal))} von ${num(s.goal)}`}</small>`}</div>${full ? `<span class="preis">${L('Geschafft')}</span>` : s.open ? `<button class="btn hot" data-award="${a.id}" aria-label="${L`${SUT.MEDALS[s.got]} abholen: ${num(SUT.AWARD_COINS[s.got])} Münzen`}">${COIN}${num(SUT.AWARD_COINS[s.got])}</button>` : `<span class="preis">${COIN}${num(SUT.AWARD_COINS[s.got])}</span>`}</div>`; };
      ui.innerHTML = `<div class="screen wide">${top(L('Erfolge'))}<div class="panel"><div class="scrolly"><h3>${L`${got} von ${known.length * 3} Medaillen`}</h3>${list.map(row).join('')}<h3>${L('Vereinsbuch')}</h3><div class="zahlen">${N(num(st.played), L('Spiele'))}${N(num(st.wins), L('Siege'))}${N(num(st.draws), L('unentschieden'))}${N(num(st.losses), L('Niederlagen'))}${N(num(st.goals), L('Tore'))}${N(st.played ? Math.round((st.wins / st.played) * 100) + ' %' : '0 %', L('gewonnen'))}${N(save.best.streak, L('beste Siegesserie'))}${N(num(st.titles), L('Pokale'))}${N(num(st.leagues), L('Meisterschaften'))}${N(SUT.LEAGUES[save.best.level], L('höchste Liga'))}${N(num(save.total.pass || 0), L('angekommene Pässe'))}${save.total.duck ? N(num(save.total.duck), L('erschreckte Enten')) : ''}</div></div><div class="foot"><button class="btn hot" data-go="home">${L('Fertig')}</button></div></div></div>`;
      $('.scrolly', ui).scrollTop = y; sel.player = 6; room(false);
    },
    liga() {
      const lg = save.league; let head, foot;
      const name = (l) => SUT.LEAGUES[l];
      if (!lg) {
        head = `${tableIcon}<h3 style="text-align:center">${L`Von der ${name(0)} bis in die ${name(4)}`}</h3><p class="sub" style="text-align:center">${L('Eine Saison hat sieben Spiele: einmal gegen jeden. Platz 1 und 2 steigen auf, Platz 7 und 8 steigen ab.')}</p>`;
        foot = `<button class="btn hot" data-act="neueliga">${L('Saison starten')}</button>`;
      } else if (lg.state === 'running') {
        const o = SUT.teamById(SUT.leagueOpponent(lg));
        head = `<h3>${L`${name(lg.level)}, Spieltag ${lg.round + 1} von 7`}</h3><div class="vs" style="${vsCol(me(), o)}"><div>${crest(me(), 200)}${esc(me().name)}</div><b>${L('gegen')}</b><div>${crest(o, 200)}${esc(o.name)}${stars(o.strength)}</div></div>`;
        foot = `<button class="btn hot" data-act="ligaspiel">${L`Spieltag ${lg.round + 1} spielen`}</button>`;
      } else {
        const nx = SUT.leagueNext(lg), up = nx > lg.level, down = nx < lg.level, prize = (SUT.LEAGUE_PRIZE[lg.place - 1] || 0) * (lg.level + 1);
        head = `${lg.place === 1 ? trophy() : ''}<h3 style="text-align:center">${lg.place === 1 ? L`Meister der ${name(lg.level)}!` : L`Saison beendet: Platz ${lg.place}`}</h3><p class="sub" style="text-align:center">${up ? L`Ihr steigt auf in die ${name(nx)}.` : down ? L`Ihr steigt ab in die ${name(nx)}.` : L`Ihr bleibt in der ${name(nx)}.`}${prize ? L` Prämie: ${num(prize)} Münzen.` : ''}</p>`;
        foot = `<button class="btn hot" data-act="neueliga">${L`Neue Saison in der ${name(nx)}`}</button>`;
      }
      const table = lg ? `<h3>${L('Tabelle')}</h3><table class="tabelle"><thead><tr><th>${L('Platz')}</th><th>${L('Mannschaft')}</th><th><abbr title="Spiele">${L('Sp')}</abbr></th><th>${L('Tore')}</th><th><abbr title="Punkte">${L('Pkt')}</abbr></th></tr></thead><tbody>${SUT.leagueTable(lg).map((r, i) => `<tr class="${r.id === 'me' ? 'me' : ''} ${i < 2 ? 'auf' : i > 5 ? 'ab' : ''}"><td>${i + 1}</td><td><span>${crest(teamOf(r.id), 56)}${esc(teamOf(r.id).name)}</span></td><td>${r.played}</td><td>${r.plus}:${r.minus}</td><td><b>${r.points}</b></td></tr>`).join('')}</tbody></table><p class="sub legende"><i class="auf"></i>${L('steigt auf')}<i class="ab"></i>${L('steigt ab')}</p>` : '';
      const last = lg && lg.results.length ? `<h3>${lg.state === 'done' ? L('Letzter Spieltag') : L`Ergebnisse vom ${lg.results.length}. Spieltag`}</h3><div class="spiele">${lg.results[lg.results.length - 1].map((m) => `<div class="${m.a === 'me' ? 'me' : ''}">${crest(teamOf(m.a), 48)}<span>${esc(teamOf(m.a).short)}</span><b>${m.sa}:${m.sb}</b><span>${esc(teamOf(m.b).short)}</span>${crest(teamOf(m.b), 48)}</div>`).join('')}</div>` : '';
      ui.innerHTML = `<div class="screen wide">${top(L('Liga'))}<div class="panel"><div class="scrolly">${head}${table}${last}${!lg || lg.state === 'running' ? `${modePick()}<h3>${L('Wähle den Ball')}</h3>${balls()}` : ''}</div><div class="foot">${foot}</div></div></div>`;
      sel.player = 6; room(false);
    },
    duell() {
      const o = SUT.teamById(sel.opp), old = $('.scrolly', ui), y = old && screenName === 'duell' ? old.scrollTop : 0;
      ui.innerHTML = `<div class="screen wide">${top(L('Elfmeter zu zweit'))}<div class="panel"><div class="scrolly"><p class="sub">${L('Ihr spielt abwechselnd an einem Gerät. Wer im Tor steht, tippt zuerst heimlich an, wohin der Torwart springt. Danach zieht der andere den Schuss. Jeder hat fünf Elfmeter, bei Gleichstand geht es weiter.')}</p>
        <div class="vs" style="${vsCol(me(), o)}"><div>${crest(me(), 200)}<input type="text" id="d0" aria-label="${L('Name von Spieler 1')}" maxlength="12" value="${esc(save.duel[0])}" autocomplete="off"></div><b>${L('gegen')}</b><div>${crest(o, 200)}<input type="text" id="d1" aria-label="${L('Name von Spieler 2')}" maxlength="12" value="${esc(save.duel[1])}" autocomplete="off"></div></div>
        <h3>${L('Mannschaft für den zweiten Spieler')}</h3><div class="grid">${SUT.TEAMS.map((t) => `<button class="pick ${t.id === sel.opp ? 'on' : ''}" data-opp="${t.id}" aria-pressed="${t.id === sel.opp}">${crest(t, 124)}${esc(t.name)}</button>`).join('')}</div>${weatherPick()}</div><div class="foot"><button class="btn hot" data-act="duellstart">${L('Los geht’s')}</button></div></div></div>`;
      $('.scrolly', ui).scrollTop = y;
      [0, 1].forEach((i) => { $('#d' + i).onchange = (e) => { save.duel[i] = e.target.value.trim() || L`Spieler ${i + 1}`; e.target.value = save.duel[i]; store(); }; });
      sel.player = 6; room(false);
    },
    freund() {
      const old = $('.scrolly', ui), y = old && screenName === 'freund' ? old.scrollTop : 0;
      ui.innerHTML = `<div class="screen wide">${top(L('Freundschafts&shy;spiel'))}<div class="panel"><div class="scrolly">${modePick()}<h3>${L('Wähle deinen Gegner')}</h3><div class="teams">${SUT.TEAMS.map((t) => `<button class="team ${t.id === sel.opp ? 'on' : ''}" style="--c:${t.kit.c1}" data-opp="${t.id}" aria-pressed="${t.id === sel.opp}">${crest(t, 100)}<span>${esc(t.name)}${stars(t.strength)}</span><canvas class="pic j" width="84" height="84" data-kit="${data(t.kit)}"></canvas></button>`).join('')}</div>${weatherPick()}<h3>${L('Wähle den Ball')}</h3>${balls()}</div><div class="foot"><button class="btn hot" data-act="anpfiff">${L`Anpfiff gegen ${esc(SUT.teamById(sel.opp).name)}`}</button></div></div></div>`;
      $('.scrolly', ui).scrollTop = y;
      sel.player = 6; room(false);
    },
    turnier() {
      const c = save.cup;
      let head, foot;
      if (!c) {
        head = `${trophy()}<h3 style="text-align:center">${L('16 Mannschaften, ein Pokal')}</h3><p class="sub" style="text-align:center">${L`Vier K.-o.-Runden. Deine Gegner werden ausgelost und jede Runde stärker. Wer verliert, ist raus. Bei Gleichstand gibt es Elfmeterschießen. Für jede gewonnene Runde gibt es eine Prämie, für den Pokal ${num(SUT.CUP_PRIZE[3])} Münzen.`}</p>`;
        foot = `<button class="btn hot" data-act="neucup">${L('Turnier starten')}</button>`;
      } else if (c.state === 'running') {
        const o = SUT.teamById(SUT.cupOpponent(c));
        head = `<h3>${SUT.ROUNDS[c.round]}</h3><div class="vs" style="${vsCol(me(), o)}"><div>${crest(me(), 200)}${esc(me().name)}</div><b>${L('gegen')}</b><div>${crest(o, 200)}${esc(o.name)}${stars(o.strength)}</div></div>`;
        foot = `<button class="btn hot" data-act="cupspiel">${L`${SUT.ROUNDS[c.round]} spielen`}</button>`;
      } else {
        const won = c.state === 'won';
        head = won ? `${trophy()}<h3 style="text-align:center">${L('Ihr habt den Pokal!')}</h3><p class="sub" style="text-align:center">${L`Pokale im Schrank: ${save.stats.titles}`}</p>` : `<h3>${L`Ausgeschieden im ${SUT.ROUNDS[c.round]}`}</h3><p class="sub">${L('Beim nächsten Turnier werden die Gegner neu ausgelost.')}</p>`;
        foot = `<button class="btn hot" data-act="neucup">${L('Neues Turnier')}</button>`;
      }
      ui.innerHTML = `<div class="screen wide">${top(L('Turnier'))}<div class="panel"><div class="scrolly">${head}${c ? `<h3>${L('Turnierbaum')}</h3>${bracket(c)}` : ''}${!c || c.state === 'running' ? `${modePick()}<h3>${L('Wähle den Ball')}</h3>${balls()}` : ''}</div><div class="foot">${foot}</div></div></div>`;
      sel.player = 6; room(false);
    },
  };
  const sterne = (n) => `<span class="grosse" role="img" aria-label="${L`${n} von 3 Sternen`}">${[1, 2, 3].map((i) => `<svg viewBox="0 0 24 24" class="${i <= n ? 'f' : ''}" aria-hidden="true"><path d="M12 2.200l3 6.300 6.900 .9-5 4.800 1.200 6.900L12 17.700l-6.100 3.400 1.200-6.900-5-4.800 6.900-.9z"/></svg>`).join('')}</span>`;
  const vsCol = (a, b) => [a, b].map((t, i) => { const c = SUT.lum(t.kit.c1) > 0.82 && SUT.lum(t.kit.c2) < 0.82 ? t.kit.c2 : t.kit.c1; return `--c${i + 1}:${SUT.mix(c, '#082418', 0.06 + Math.max(0, SUT.lum(c) - 0.25) * 0.75)}`; }).join(';');
  const trainIcon = '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M20 56l9-44h6l9 44z" fill="#ff5a26" stroke="#0b3a22" stroke-width="2.5" stroke-linejoin="round"/><path d="M26.800 24h10.400M24.300 36h15.400M22 47h20" stroke="#fff" stroke-width="4.5"/><path d="M12 56h40" stroke="#0b3a22" stroke-width="6" stroke-linecap="round"/><path d="M50 28V10M43 16l7-7 7 7" fill="none" stroke="#1b8a3c" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const shopTabs = (on) => `<div class="tabs shop" role="tablist">${[['spieler', L('Frisuren')], ['jubel', L('Torjubel')], ['schuhe', L('Schuhe')], ['handschuhe', L('Handschuhe')], ['schweif', L('Ballschweif')], ['baelle', L('Bälle')]].map(([i, n]) => `<button role="tab" data-go="${i}" aria-selected="${i === on}">${n}</button>`).join('')}</div>`;
  const upTabs = (on) => `<div class="tabs" role="tablist">${[['training', L('Spieler')], ['ausbau', L('Verein')]].map(([i, n]) => `<button role="tab" data-go="${i}" aria-selected="${i === on}">${n}</button>`).join('')}</div>`;
  const steps = (lv, n) => `<span class="stufen" role="img" aria-label="${L`Stufe ${lv} von ${n}`}">${Array.from({ length: n }, (_, i) => `<i class="${i < lv ? 'f' : ''}"></i>`).join('')}</span>`;
  // Preis dafür, alle noch nicht vollen Werte eines Spielers um eine Stufe zu verbessern
  const allPrice = (p, i) => SUT.trainable(i).reduce((s, [k]) => s + (SUT.TRAIN_PRICE[p.up[k]] || 0), 0);
  const G = (d) => `<svg viewBox="0 0 64 64" aria-hidden="true" stroke="#0b3a22" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round" fill="none">${d}</svg>`;
  const giftIcon = `<span class="gicon">${G('<path d="M9 28h46v28H9z" fill="#ff5a26"/><path d="M6 18h52v12H6z" fill="#ff8a4a"/><path d="M27 18h10v38H27z" fill="#ffc21a"/><path d="M32 17C24 3 11 6 15 14c2 4 10 4 17 3 7 1 15 1 17-3 4-8-9-11-17 3z" fill="#ffc21a"/>')}</span>`;
  const CLUB_ICON = {
    sponsor: G('<path d="M6 46v7c0 8 32 8 32 0v-7z" fill="#e89c00"/><path d="M6 35v8c0 8 32 8 32 0v-8z" fill="#ffc21a"/><path d="M6 24v8c0 8 32 8 32 0v-8z" fill="#e89c00"/><ellipse cx="22" cy="24" rx="16" ry="6.5" fill="#ffe07a"/><path d="M50 54V32h-8l12-16 12 16h-8v22z" transform="translate(-4 0)" fill="#2fae52"/>'),
    stadion: G('<path d="M5 30c0-9 54-9 54 0v18c0 9-54 9-54 0z" fill="#d81e2c"/><ellipse cx="32" cy="30" rx="27" ry="8" fill="#f4f6f4"/><ellipse cx="32" cy="31" rx="17" ry="4.5" fill="#2f9a40"/><path d="M14 23V8M50 23V8"/><path d="M14 8h12l-4 4 4 4H14zM50 8H38l4 4-4 4h12z" fill="#ffc21a"/>'),
    ziele: G('<circle cx="32" cy="32" r="25" fill="#ffc21a"/><circle cx="32" cy="32" r="16.5" fill="#fff"/><circle cx="32" cy="32" r="8" fill="#ff4a1c"/>'),
    kraft: G('<path d="M20 28h24v8H20z" fill="#a9b1b8"/><path d="M12 16h9v32h-9zM43 16h9v32h-9z" fill="#1f56d8"/><path d="M5 23h7v18H5zM52 23h7v18h-7z" fill="#58b7f2"/>'),
    press: G('<path d="M36 5L13 36h16l-5 23 27-33H34z" fill="#ffc21a"/>'),
    zeit: G('<circle cx="32" cy="36" r="22" fill="#fff"/><path d="M26 6h12v8H26z" fill="#a9b1b8"/><path d="M32 36V23M32 36l9 5" stroke="#ff4a1c" stroke-width="5"/>'),
  };
  // Torjubel, Schuhe und Handschuhe: erst ansehen, dann kaufen
  function gearShop(kind, scr, title, sub, icon) {
    if (sel.kind !== kind) { sel.kind = kind; sel.gear = save.look[kind]; }
    const has = (x) => !x.price || save.gear.includes(kind + '.' + x.id), x = SUT.gear(kind, sel.gear), on = save.look[kind] === x.id;
    const btn = on ? `<button class="btn" disabled>${L('Ausgewählt')}</button>` : has(x) ? `<button class="btn hot" data-act="gearnimm">${L('Auswählen')}</button>` : save.coins >= x.price ? `<button class="btn hot" data-act="gearkauf">${L`Kaufen für ${COIN}${num(x.price)}`}</button>` : `<button class="btn" disabled>${L`Dir fehlen ${num(x.price - save.coins)} Münzen`}</button>`;
    const old = $('.scrolly', ui), y = old && screenName === scr ? old.scrollTop : 0;
    ui.innerHTML = `<div class="screen">${top(L('Shop'))}<div class="stage"></div><div class="panel">${shopTabs(scr)}<div class="scrolly"><h3>${title}</h3><p class="sub" style="margin-bottom:10px">${sub}</p><div class="grid">${SUT.GEAR[kind].map((g) => `<button class="pick rang${g.price >= 35000 ? 3 : g.price >= 9000 ? 2 : g.price >= 2000 ? 1 : 0} ${g.id === x.id ? 'on' : ''} ${!has(g) && save.coins < g.price ? 'poor' : ''}" data-gear="${g.id}" aria-pressed="${g.id === x.id}">${icon(g)}${g.name}<span class="price ${has(g) ? 'own' : ''}">${has(g) ? (save.look[kind] === g.id ? L('Ausgewählt') : L('Gehört dir')) : COIN + num(g.price)}</span></button>`).join('')}</div></div><div class="foot">${btn}</div></div></div>`;
    $('.scrolly', ui).scrollTop = y;
    sel.player = kind === 'gloves' ? 0 : 6;
    if (kind === 'trail') view.trailO = x;
    const keep = save.look[kind]; save.look[kind] = x.id; room(false, false, kind === 'cheer' ? x.id : null, kind); save.look[kind] = keep; // nur zur Ansicht
  }
  const balls = () => `<div class="grid">${SUT.BALLS.map((b) => `<button class="pick ${b.id === save.ball ? 'on' : ''}" data-ballpick="${b.id}" aria-pressed="${b.id === save.ball}"><canvas class="pic" width="124" height="124" data-ball="${b.id}"></canvas>${b.name}</button>`).join('')}</div>`;
  const trophy = () => `<svg class="cupsvg" viewBox="0 0 120 130" aria-hidden="true"><path d="M28 22H8c0 26 10 40 30 42M92 22h20c0 26-10 40-30 42" fill="none" stroke="#c98a00" stroke-width="8" stroke-linecap="round"/><path d="M26 10h68c0 44-8 68-34 72C34 78 26 54 26 10z" fill="#ffc21a"/><path d="M26 10h20c0 40 2 62 14 72C34 78 26 54 26 10z" fill="#ffe07a"/><path d="M53 80h14l4 22H49z" fill="#c98a00"/><rect x="34" y="100" width="52" height="20" rx="4" fill="#0b3a22"/><path d="M60 26l5.5 11.5 12.5 1.700-9.100 8.800 2.200 12.5L60 54.5l-11.100 6 2.200-12.5-9.100-8.800 12.5-1.700z" fill="#fff"/></svg>`;
  function bracket(c) {
    const cols = [];
    for (let r = 0; r < 4; r++) {
      const slots = c.rounds[r], res = c.results[r]; let h = '';
      for (let i = 0; i < 16 >> r; i += 2) {
        const m = res && res[i / 2], a = slots && slots[i], b = slots && slots[i + 1];
        const line = (id, s, lost, p) => `<div class="${lost ? 'lost' : ''}">${id ? crest(teamOf(id), 48) + `<span>${esc(id === 'me' ? me().short : teamOf(id).short)}</span>` : `<span>${L('offen')}</span>`}${s === undefined ? '' : `<b>${s}${p === undefined ? '' : ` <small>(${p})</small>`}</b>`}</div>`;
        h += `<div class="tie ${a === 'me' ? 'me' : ''}">${line(a, m && m.sa, m && m.win === 1, m && m.pens ? m.pens[0] : undefined)}${line(b, m && m.sb, m && m.win === 0, m && m.pens ? m.pens[1] : undefined)}</div>`;
      }
      cols.push(`<div><h4>${SUT.ROUNDS[r]}</h4><div>${h}</div></div>`);
    }
    return `<div class="bracket">${cols.join('')}</div>`;
  }
  function go(name) {
    if (name !== screenName) { sel.hair = null; sel.kind = null; }
    if (name === 'spieler' && screenName !== 'spieler') sel.player = 6;
    if (!save.setup) name = 'verein';
    ui.hidden = false; hud.hidden = true; dlg.hidden = true;
    S[name](); screenName = name; paint(ui);
    SUT.sound.crowd(0); SUT.sound.rain(false);
    const tab = $('.tabs [aria-selected=true]', ui); if (tab && tab.parentElement.scrollWidth > tab.parentElement.clientWidth) tab.parentElement.scrollLeft = tab.offsetLeft - 60;
  }

  // ---------- Klicks in den Menüs ----------
  const rnd = (a) => a[Math.floor(Math.random() * a.length)];
  const ACT = {
    lang() { SUT.setLang(SUT.lang === 'en' ? 'de' : 'en', true); SUT.langNames(save); store(); pageLang(); go(save.setup ? 'home' : 'verein'); },
    sound() { save.sound = !save.sound; SUT.sound.set(save.sound); store(); go('home'); },
    fertig() { save.setup = true; store(); go('home'); },
    zufall() {
      const C = SUT.COLORS, a = rnd(C); let b = rnd(C); while (SUT.colorDist(a, b) < 150) b = rnd(C);
      Object.assign(me().kit, { design: rnd(SUT.KITS).id, c1: a, c2: b, shorts: rnd([a, b]), socks: rnd([a, b]) });
      Object.assign(me().crest, { shape: rnd(SUT.CREST_SHAPES).id, pattern: rnd(SUT.CREST_PATTERNS).id, symbol: rnd(SUT.CREST_SYMBOLS).id, c1: a, c2: b, cs: SUT.lum(SUT.mix(a, b, 0.5)) > 0.5 ? '#15181b' : '#ffffff' });
      store(); go('verein');
    },
    kaufen() {
      const h = SUT.HAIR.find((x) => x.id === sel.hair); if (!h || save.owned.includes(h.id) || save.coins < h.price) return;
      save.coins -= h.price; save.owned.push(h.id); save.players[sel.player].hair = h.id; sel.hair = null; store(); SUT.sound.play('coin'); go('spieler');
      view.roomAct = { type: 'cheer', t: 0, dur: 1.2 };
    },
    tragen() { save.players[sel.player].hair = sel.hair; sel.hair = null; store(); go('spieler'); },
    gearkauf() { const k = sel.kind, x = SUT.gear(k, sel.gear), id = k + '.' + x.id; if (save.gear.includes(id) || save.coins < x.price) return; save.coins -= x.price; save.gear.push(id); save.look[k] = x.id; store(); SUT.sound.play('coin'); go(screenName); },
    gearnimm() { save.look[sel.kind] = sel.gear; store(); go(screenName); },
    neueliga() { const l = save.league; save.league = SUT.newLeague(l ? SUT.leagueNext(l) : 0, l ? l.season + 1 : 1); store(); go('liga'); },
    ligaspiel() { startMatch(SUT.leagueOpponent(save.league), 'liga'); },
    zielstart() { startMatch(rnd(SUT.TEAMS).id, 'ziel'); },
    duellstart() { startMatch(sel.opp, 'duell'); },
    wiederholung() { save.replay = !save.replay; store(); pauseMenu(); },
    anpfiff() { startMatch(sel.opp, false); },
    neucup() { save.cup = SUT.newCup(); store(); go('turnier'); },
    cupspiel() { startMatch(SUT.cupOpponent(save.cup), true); },
    geschenk() { if (!giftReady()) return; save.gift = SUT.today(); save.coins += SUT.GIFT; store(); SUT.sound.play('coin'); go('aufgaben'); view.party(['#ffd23c', '#ffffff', '#ff4a1c']); },
    allestufe() {
      const p = save.players[sel.player], price = allPrice(p, sel.player); if (!price || save.coins < price) return;
      save.coins -= price; for (const [k] of SUT.trainable(sel.player)) if (p.up[k] < SUT.TRAIN_PRICE.length) p.up[k]++;
      store(); SUT.sound.play('coin'); go('training'); view.roomAct = { type: 'cheer', t: 0, dur: 1 };
    },
    einfach() { save.easy = !save.easy; game.m.easy = save.easy; store(); pauseMenu(); },
    laufen() { if (game && game.m.userRun()) game.ran = true; },
    pause() { pauseMenu(); }, wechsel() { subMenu(); }, weiter() { closeDlg(); },
    aufgeben() { quit(); },
    ende() { game = null; view.match = null; go(sel.after || 'home'); },
    nochmal() { if (sel.after === 'ziel') ACT.zielstart(); else startMatch(sel.opp, sel.after === 'duell' ? 'duell' : false); },
  };
  document.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b || b.disabled) return;
    SUT.sound.unlock(); SUT.sound.play('click');
    const d = b.dataset;
    if (d.go) go(d.go);
    else if (d.act) ACT[d.act]();
    else if (d.tab) { sel.tab = d.tab; go('verein'); }
    else if (d.set) { const [a, k] = d.set.split('.'); me()[a][k] = d.v; store(); go('verein'); }
    else if (d.player) { sel.player = +d.player; sel.hair = null; go('spieler'); }
    else if (d.hair) { sel.hair = d.hair; view.spin = 0.45; go('spieler'); }
    else if (d.hc) { save.players[sel.player].hairColor = d.hc; store(); go('spieler'); }
    else if (d.figur) { save.players[sel.player].figur = d.figur; store(); view.spin = 0.45; go('spieler'); }
    else if (d.skin) { save.players[sel.player].skin = d.skin; store(); go('spieler'); }
    else if (d.award) { const c = SUT.awardClaim(save, d.award); if (c) { store(); SUT.sound.play('coin'); go('erfolge'); view.party(['#ffd23c', '#ffffff', '#ff4a1c']); } }
    else if (d.opp) { sel.opp = d.opp; go(screenName); }
    else if (d.wx) { save.weather = d.wx; store(); go(screenName); }
    else if (d.gear) { sel.gear = d.gear; go(screenName); }
    else if (d.easy) { save.easy = d.easy === 'true'; store(); go(screenName); }
    else if (d.bau) {
      const price = SUT.CLUB_PRICE[save.club[d.bau]]; if (price === undefined || save.coins < price) return;
      save.coins -= price; save.club[d.bau]++; store(); SUT.sound.play('coin'); go('ausbau'); view.roomAct = { type: 'cheer', t: 0, dur: 1 };
    }
    else if (d.trainee) { sel.player = +d.trainee; go('training'); }
    else if (d.train) {
      const p = save.players[sel.player], price = SUT.TRAIN_PRICE[p.up[d.train]]; if (price === undefined || save.coins < price) return;
      save.coins -= price; p.up[d.train]++; store(); SUT.sound.play('coin'); go('training'); view.roomAct = { type: 'cheer', t: 0, dur: 1 };
    }
    else if (d.ballpick) { save.ball = d.ballpick; store(); go(screenName); }
    else if (d.in !== undefined) { sel.in = +d.in; subMenu(); }
    else if (d.out !== undefined) { sel.out = +d.out; subMenu(); }
    else if (d.dosub !== undefined) {
      if (game.m.substitute(0, sel.out, sel.in)) { sel.in = sel.out = null; if (game.m.subsLeft[0]) subMenu(); else closeDlg(); }
    }
  });

  // ---------- Spiel ----------
  // Sehen beide Trikots ähnlich aus, spielt der Gegner in Ausweichfarben.
  function awayKit(t) {
    const two = (k) => (['uni', 'nadel', 'punkte', 'schaerpe', 'brust'].includes(k.design) ? [k.c1] : [k.c1, k.c2]);
    const mine = two(me().kit), D = (k) => Math.min(...two(k).flatMap((c) => mine.map((q) => SUT.colorDist(c, q))));
    const k = t.kit, uni = (c1, c2) => ({ design: 'uni', c1, c2, shorts: c1, socks: c1 });
    const opts = [k, uni(k.c1, k.c2), uni(k.c2, k.c1), uni('#ffffff', k.c1), uni('#152a63', '#ffffff'), uni('#ffc91f', '#15181b'), uni('#15181b', '#ffffff')];
    return { ...t, kit: opts.find((o) => D(o) > 140) || opts.slice().sort((x, y) => D(y) - D(x))[0] };
  }
  // mode: false = Freundschaftsspiel, true = Turnier, 'liga', 'duell' = Elfmeter zu zweit
  function startMatch(oppId, mode, weather) {
    const cup = mode === true, liga = mode === 'liga', duel = mode === 'duell', drill = mode === 'ziel';
    const wx = weather || (cup || liga || save.weather === 'zufall' ? SUT.randomWeather() : drill ? 'tag' : save.weather);
    const opp = awayKit(SUT.teamById(oppId)), mine = JSON.parse(JSON.stringify(myTeam()));
    const m = new SUT.Match({ squads: [SUT.mySquad(save), SUT.opponentSquad(opp)], strength: [3, opp.strength], cup, weather: wx, duel, drill, easy: save.easy && !duel && !drill, club: duel ? {} : { ...save.club }, duration: save.easy ? 130 : 240 });
    const names = duel ? save.duel.slice() : [mine.name, opp.name], shorts = duel ? names.map((n) => n.replace(/^Spieler (?=\d$)/, L('Sp. ')).slice(0, 7)) : [me().short, opp.short];
    game = { m, opp, cup, liga, duel, drill, ducks: false, saves: 0, before: SUT.AWARDS.map((a) => SUT.award(save, a).reached), names, shorts, tasks: [], scorers: [], msgT: 0, hintKey: '', drawn: 0, scored: 0 };
    ui.hidden = true; ui.innerHTML = ''; dlg.hidden = true; hud.hidden = false; hud.classList.remove('film'); hudKey = ''; view.paused = false;
    hud.innerHTML = `<div class="score"><span class="tm" style="--c:${mine.kit.c1}">${crest(me(), 72)}${esc(shorts[0])}</span><span id="hs">0:0</span><span class="tm" style="--c:${opp.kit.c1}">${esc(shorts[1])}${crest(opp, 72)}</span><time id="ht">1.</time></div><div class="zeile"><span class="serie" id="hf" role="img" hidden></span><span class="coins hudcoins" id="hc" hidden></span></div><div class="hr"><button class="icon" data-act="pause" aria-label="${L('Pause machen')}">${I.pause}</button></div><button class="btn subbtn" data-act="wechsel" id="hsub">${I.swap}<span>${L('Auswechseln')}</span><em id="hsn">5</em></button><button class="btn runbtn" data-act="laufen" id="hrun" hidden>${I.run}<span>${L('Laufen')}</span></button><div class="pens" id="hp" hidden></div><div class="msg" id="hm" hidden aria-live="polite"></div><div class="hint" id="hh" hidden></div><div class="replay" id="hr" hidden><b>${L('Wiederholung')}</b><span>${L('Tippen zum Überspringen')}</span></div>`;
    if (duel) $('#ht').hidden = true;
    if (drill) hud.querySelector('.score').innerHTML = `<span class="tm" style="--c:#ffc21a">${L('Punkte')}</span><span id="hs">0</span><time id="ht">1/10</time>`;
    m.duckRate = save.stats.played < 3 ? 0 : undefined; view.trailO = SUT.gear('trail', save.look.trail);
    view.onDucks = () => { game.ducks = true; SUT.sound.play('quak'); }; // ohne Ansage, wer sie sieht, sieht sie
    view.onQuak = () => { count('duck'); save.coins += 100; store(); SUT.sound.play('quak'); SUT.sound.play('coin'); msg('+100', spruch('ente'), 1.9); };
    paint(hud);
    // Turnierspiele, Spitzenspiele und der letzte Spieltag sind ausverkauft, im Finale gibt es Choreo und Gästekurve
    const last = liga && save.league.round === 6, top = liga && save.league.round > 2 && SUT.leagueTable(save.league).slice(0, 2).some((x) => x.id === 'me'), fin = cup && save.cup.round === 3;
    m.event = [fin ? 2 : cup || last || top ? 1 : 0, fin ? L('FINALE') : ''];
    view.level = save.club.stadion; view.startMatch(m, [mine, opp], save.ball);
    view.onStroke = () => { if (game && game.msgT > 0 && !$('#hm').hidden) { game.msgT = 0; $('#hm').hidden = true; } };
    view.onDraw = (k) => { game.drawn++; if (k === 'shot') game.scored++; };
    SUT.sound.set(save.sound); SUT.sound.crowd(m.event[0] ? 0.16 : 0.1);
    SUT.sound.rain(wx === 'regen');
    msg(cup ? SUT.ROUNDS[save.cup.round] : liga ? L`Spieltag ${save.league.round + 1}` : duel ? L('Elfmeter') : drill ? L('Zielschießen') : L('Anpfiff'), drill ? L('Zieh den Ball auf ein Ziel') : L`${names[0]} gegen ${names[1]}${wx === 'regen' || wx === 'schnee' ? `, ${SUT.weather(wx).name}` : ''}`, duel ? 1.4 : fin ? 3.4 : 2, '', duel || drill ? '' : spruch(['regen', 'schnee'].includes(wx) && Math.random() < 0.7 ? wx : 'anpfiff'));
  }
  function msg(t, small, sec = 1.4, band = '', witz = '') {
    const e = $('#hm'); if (!e) return;
    e.hidden = true; void e.offsetWidth; e.classList.toggle('band', !!band); e.classList.toggle('unten', view.show > 0); e.style.setProperty('--c', band || '#0b3a22'); e.innerHTML = esc(t) + (small ? `<small>${esc(small)}</small>` : '') + (witz ? `<small class="witz">${esc(witz)}</small>` : ''); e.hidden = false; game.msgT = sec;
  }
  function events() {
    const { m, opp } = game, FX = SUT.sound;
    for (const e of m.events.splice(0)) {
      if (e.type === 'hot') { FX.play('feuer'); msg(L('Feuerschuss!'), L('Fünf Pässe am Stück: Dein nächster Schuss brennt'), 1.7); }
      if (e.type === 'drillball') { if (e.n > 1) msg(e.double ? L('Letzter Ball!') : L`Ball ${e.n}`, { 4: L('Achtung, da steht eine Mauer'), 5: L('Die Ziele haben jetzt Beine'), 7: L('Der Torwart ist aufgewacht'), 9: L('Mauer und Torwart, na toll'), 10: L('Zählt doppelt') }[e.n] || '', e.n === 4 || e.n === 5 || e.n === 7 || e.n > 8 ? 1.7 : 0.8); }
      if (e.type === 'drill') {
        const ring = e.kind !== 'tor' && e.kind !== 'nix'; if (e.value) { FX.play('goal'); if (ring) FX.play('coin'); view.stadium.cheer = ring ? 1.2 : 0.5; view.stadium.goals[0].hit = 1; if (e.kind === 'gold') view.fire = 1.5; } else FX.play('ooh');
        msg(e.value ? `+${num(e.value)}` : L('Daneben!'), e.row > 1 ? L`${e.row} Ziele in Folge` : '', 1.5, '', spruch(e.kind === 'gold' ? 'gold' : ring ? 'ziel' : e.value ? 'nurTor' : 'daneben'));
      }
      if (m.drill && e.type !== 'kick' && e.type !== 'end') { if (e.type === 'post') { FX.play('post'); view.shake = 0.35; } if (e.type === 'save') FX.play('save'); if (e.type === 'block') FX.play('tackle'); continue; }
      if (e.type === 'kick') { if (e.fire) FX.play('feuer'); FX.play('kick', e.wurf ? 0.15 : e.power); if (!e.wurf) view.dirt(m.ball.x, m.ball.z, e.kind === 'shot' ? 11 : 5); }
      if (e.type === 'whistle') FX.play('whistle');
      if (e.type === 'chance') view.slow = 0.75;
      if (e.type === 'ring') { count('ring'); if (e.kind === 'gold') count('gold'); save.coins += e.value; save.stats.targets++; store(); game.ring = e; FX.play('coin'); }
      if (e.type === 'goal') {
        if (!e.pen) view.markGoal();
        if (e.team === 0) { count('goal'); if (e.free) count('free'); if (e.fire) count('fire'); if (e.cross) count('cross'); if (e.dist > 18) count('far'); }
        FX.play('goal'); if (view.stadium) view.stadium.cheer = e.team === 0 ? 1.4 : 0.4; view.shake = 0.5; view.scoreboard(true); if (e.team === 0) { view.fire = 2.4; if (view.stadium) view.stadium.unroll(6); } if (view.stadium) view.stadium.goals[e.team].hit = 1;
        const who = e.name || (e.team ? opp.name : me().name);
        game.scorers.push({ ...e, name: (e.name || L('Eigentor')) + (e.pen ? L(', Elfmeter') : e.free ? L(', Freistoß') : '') });
        if (e.team === 0) { save.stats.goals++; store(); view.party([me().kit.c1, me().kit.c2, '#ffd23c', '#ffffff']); }
        const r = e.team === 0 && game.ring; game.ring = null;
        msg(e.fire ? L('Feuertor!') : e.free ? L('Freistoßtor!') : L('Tor!'), r ? L`${who} trifft das Ziel: +${r.value} Münzen` : L`${who}, ${e.minute}. Minute`, 2.8, SUT.mix((e.team ? opp : me()).kit.c1, '#082418', 0.18 + SUT.lum((e.team ? opp : me()).kit.c1) * 0.45), spruch(e.team ? 'gegentor' : e.fire ? 'feuer' : 'tor'));
      }
      if (e.type === 'save') { FX.play('save'); if (!e.team) game.saves++; msg(L('Gehalten!'), '', 1.3, '', spruch(e.team ? 'gehaltenVonDenen' : 'gehaltenVonUns', m.keeper(0).data.name)); }
      if (e.type === 'post') { FX.play('post'); view.shake = 0.35; msg(L('Pfosten!'), '', 1.4, '', spruch('pfosten')); }
      if (e.type === 'miss' && e.near) { FX.play('ooh'); msg(L('Knapp vorbei!'), '', 1.3, '', spruch('vorbei')); }
      if (e.type === 'tackle' || e.type === 'block') FX.play('tackle');
      if (e.type === 'tackle' || e.type === 'tacklemiss' || e.type === 'foul') view.dirt(m.ball.x, m.ball.z, 13, 2.8);
      if (e.type === 'tackle' && e.team === 0) count('steal');
      if (e.type === 'pass' && e.team === 0) count('pass');
      if (e.type === 'block' && e.wall) msg(L('Mauer!'), e.team ? L('Zieh den Strich in einer Kurve außen herum') : L('Deine Mauer hält'), 1.3);
      if (e.type === 'foul') { FX.play('tackle'); FX.play('whistle'); msg(e.penalty ? L('Elfmeter!') : L('Foul!'), e.penalty ? (e.team ? L('Für dich') : L`Für ${opp.name}`) : e.team ? (e.direct ? L('Freistoß für dich vor dem Tor') : L('Freistoß für dich')) : L`Freistoß für ${opp.name}`, 1.9, '', e.penalty ? '' : spruch('foul')); }
      if (e.type === 'corner') msg(L('Ecke'), e.team ? opp.name : L('Zieh deine Flanke vors Tor'), 1.1);
      if (e.type === 'throwin') msg(L('Einwurf'), '', 1, '', spruch('einwurf'));
      if (e.type === 'half') { FX.play('long'); msg(L('Halbzeit'), m.score.join(':'), 2.4, '', spruch('halbzeit')); }
      if (e.type === 'prepen') { FX.play('long'); msg(L('Elfer!'), L('Es steht unentschieden'), 2.4); }
      if (e.type === 'sub') { if (e.team === 0) count('sub'); view.replaceModel(e.player); if (e.team === 1) msg(L('Wechsel'), L`${opp.name}: ${e.in} für ${e.out}`, 1.4); }
      if (e.type === 'penturn' && m.pen) { if (m.pen.kicks[0].length + m.pen.kicks[1].length === 0) FX.play('whistle'); }
      if (e.type === 'hidden') { FX.play('coin'); msg(L('Umdrehen!'), L`${game.names[e.turn]} schießt`, 1.1); }
      if (e.type === 'penresult' && !(e.single && e.scored)) { if (e.scored) { FX.play('goal'); if (view.stadium) view.stadium.cheer = 0.9; } else FX.play('ooh'); msg(e.scored ? L('Drin!') : e.saved ? L('Gehalten!') : L('Verschossen!'), '', 1.3); }
      if (e.type === 'end') { FX.play('long'); finish(); }
    }
  }
  function hint() {
    const { m } = game, b = m.ball, P = m.pen; let t = '';
    if (m.drill) { const D = m.drill; t = D.state !== 'aim' || view.draw ? '' : D.n < 2 ? L('Zieh einen Strich vom Ball auf ein Ziel im Tor') : D.wall && D.n < 5 ? L('Zieh den Strich in einer Kurve um die Mauer') : ''; }
    else if (game.duel) t = !P ? '' : P.state === 'hide' ? L`${game.names[1 - P.turn]} im Tor: Tippe heimlich an, wohin du springst. ${game.names[P.turn]} schaut weg` : P.state === 'aim' ? L`${game.names[P.turn]}: Zieh deinen Elfmeter ins Tor` : '';
    else if (P && P.state !== 'done') t = P.turn === 0 ? (P.state === 'aim' ? L('Zieh deinen Elfmeter ins Tor') : '') : P.state === 'aim' || (P.state === 'run' && !P.dive) ? L('Wisch vom Torwart dorthin, wo er springen soll') : '';
    else if (m.phase === 'play' && !view.draw) {
      const learn = save.stats.played < 2 || (m.easy && game.drawn < 2), o = b.owner;
      if (o && o.team === 0) {
        if (m.free && o === m.setPiece) t = L('Freistoß: Zieh den Strich in einer Kurve um die Mauer ins Tor');
        else if (m.wurf) t = m.wurf.spec ? '' : L('Einwurf: Zieh dorthin, wohin du werfen willst');
        else if (m.setPiece && b.z < -30) t = L('Ecke: Zieh eine Flanke vors Tor');
        else if (o.i === 0) t = learn ? L('Dein Torwart hat den Ball: Zieh einen Strich zu einem Mitspieler') : '';
        else if (learn && b.z < -12 && game.scored < 2) t = L('Jetzt schießen: Zieh einen Strich ins Tor. Die Ziele bringen Münzen');
        else if (learn && game.drawn < 4) t = m.easy ? (game.drawn > 1 && !game.ran ? L('Niemand frei? Tippe auf „Laufen“, dann geht es kurz weiter') : L('Das Spiel wartet auf dich: Zieh einen Strich zu einem Mitspieler')) : L('Zieh einen Strich vom Ball zu einem Mitspieler');
      } else if (learn && o && o.team === 1 && m.clock > 15 && m.clock < 90) t = L('Tippe aufs Feld: Dein nächster Spieler greift an');
    }
    if (t !== game.hintKey) { game.hintKey = t; const h = $('#hh'); h.textContent = t; h.hidden = !t; h.classList.toggle('up', !!P); }
  }
  let hudKey = '';
  const FLAME = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1c1 5 7 7 7 14a7 7 0 01-14 0c0-3 2-5 3-8 1 1 2 2 2 4 2-3 3-6 2-10z" fill="#ff6a13"/><path d="M12 11c.500 3 3.500 4 3.500 7a3.500 3.500 0 01-7 0c0-3 3-4 3.500-7z" fill="#ffe14a"/></svg>';
  function hudTick(dt) {
    const { m } = game, P = m.pen, k = [m.combo, m.drill && m.drill.points, m.drill && m.drill.n, m.score, m.minute(), m.coins, m.subsLeft[0], P && P.kicks.map((x) => x.join()).join('|'), !!P].join();
    if (game.msgT > 0 && (game.msgT -= dt) <= 0) $('#hm').hidden = true;
    const w = m.waiting() && !view.draw; if (w !== game.wait) { game.wait = w; hud.classList.toggle('wartet', w); $('#hrun').hidden = !w || !!m.free; }
    if (k === hudKey) return; hudKey = k;
    const f = $('#hf'), n = Math.min(5, m.combo); f.hidden = !n || !!P || !!m.drill; if (n) { f.classList.toggle('heiss', m.hot); f.setAttribute('aria-label', m.hot ? L('Feuerschuss bereit') : L`${n} von 5 Pässen bis zum Feuerschuss`); f.innerHTML = m.hot ? `${FLAME}<b>${L('Feuerschuss')}</b>` : Array.from({ length: 5 }, (_, i) => `<i class="${i < n ? 'f' : ''}"></i>`).join(''); }
    if (m.drill) { $('#hs').textContent = num(m.drill.points); $('#ht').textContent = `${Math.min(10, m.drill.n + 1)}/10`; $('#hsub').hidden = true; return; }
    $('#hs').textContent = game.duel && P ? P.kicks.map((q) => q.filter(Boolean).length).join(':') : m.score.join(':'); $('#ht').textContent = P ? '11 m' : m.minute() + '.'; $('#hsn').textContent = m.subsLeft[0];
    $('#hsub').hidden = !m.subsLeft[0] || !!P;
    const c = $('#hc'); c.hidden = !m.coins || !!P; c.innerHTML = `${COIN}+${num(m.coins)}`;
    const p = $('#hp'); p.hidden = !P || !!P.single;
    if (P) p.innerHTML = [0, 1].map((t) => { const q = P.kicks[t], n = Math.max(5, P.kicks[0].length, P.kicks[1].length), from = Math.max(0, n - 5); return `<div><span>${esc(game.shorts[t])}</span>${Array.from({ length: 5 }, (_, i) => `<i class="${q[from + i] === undefined ? '' : q[from + i] ? 'y' : 'n'}"></i>`).join('')}</div>`; }).join('');
  }

  // ---------- Dialoge ----------
  function box(title, body, foot) { dlg.innerHTML = `<div class="box" role="dialog" aria-modal="true" aria-label="${esc(title)}"><header><h2>${esc(title)}</h2></header><div class="scrolly">${body}</div><div class="foot">${foot}</div></div>`; dlg.hidden = false; paint(dlg); view.paused = true; view.draw = null; }
  function closeDlg() { dlg.hidden = true; view.paused = false; }
  function pauseMenu() {
    if (!game || game.done) return;
    box(L('Pause'), `<p class="spruch">${spruch('abbruch')}</p><p>${game.drill ? L('Wenn du aufhörst, zählen die Punkte nicht.') : game.cup ? L('Im Turnier zählt Aufgeben als Niederlage: Dann bist du raus.') : game.liga ? L('In der Liga zählt Aufgeben als 0:3.') : game.duel ? L('Wollt ihr aufhören?') : L('Wenn du das Freundschaftsspiel abbrichst, zählt es nicht.')}</p>${game.duel || game.drill ? '' : `<button class="schalter" role="switch" aria-checked="${save.easy}" data-act="einfach"><span>${L('Einfacher Modus: Das Spiel wartet auf deinen Strich')}</span><i></i></button><button class="schalter" role="switch" aria-checked="${save.replay}" data-act="wiederholung"><span>${L('Wiederholung nach jedem Tor')}</span><i></i></button>`}`, `<button class="btn" data-act="aufgeben">${game.cup || game.liga ? L('Aufgeben') : L('Spiel abbrechen')}</button><button class="btn hot" data-act="weiter">${L('Weiterspielen')}</button>`);
  }
  function subMenu() {
    const m = game && game.m; if (!m || game.done || m.pen || m.drill || m.phase === 'end') return;
    const old = $('.box .scrolly'), y = old ? old.scrollTop : 0;
    if (dlg.hidden) sel.in = sel.out = null;
    const face = (p) => `<img alt="" src="${view.thumb(p.hair, p.hairColor, p.skin, p.figur)}">`;
    const bench = m.bench[0].map((p, i) => `<button class="pl ${sel.in === i ? 'on' : ''}" data-in="${i}" ${p.used ? 'disabled' : ''} aria-pressed="${sel.in === i}">${face(p)}<span>${esc(p.name)}<small>${p.used ? L('schon ausgewechselt') : p.role}</small></span></button>`).join('');
    const field = m.team(0).map((p, i) => `<button class="pl ${sel.out === i ? 'on' : ''}" data-out="${i}" aria-pressed="${sel.out === i}">${face(p.data)}<span>${esc(p.data.name)}<small>${SUT.ROLES[i]}</small><div class="bar" role="img" aria-label="${L`Ausdauer ${Math.round(p.stamina * 100)} Prozent`}"><i class="${p.stamina < 0.5 ? 'low' : ''}" style="width:${Math.round(p.stamina * 100)}%"></i></div></span></button>`).join('');
    const ok = sel.in !== null && sel.out !== null, n = m.subsLeft[0];
    box(L('Auswechseln'), `<p class="sub" style="margin-bottom:12px">${L`Noch ${n} von 5 Wechseln. Der Balken zeigt die Ausdauer.`}</p><div class="cols"><div><h3>${L('Kommt rein')}</h3>${bench}</div><div><h3>${L('Geht raus')}</h3>${field}</div></div>`, `<button class="btn" data-act="weiter">${L('Weiterspielen')}</button><button class="btn hot" data-dosub ${ok ? '' : 'disabled'}>${L('Wechseln')}</button>`);
    $('.box .scrolly').scrollTop = y;
  }
  function quit() {
    if (!game || game.done) return;
    if (game.cup) {
      const m = game.m; game.done = true; save.stats.played++; save.stats.losses++; save.stats.streak = 0;
      SUT.cupAdvance(save.cup, m.score[0], Math.max(m.score[1], m.score[0] + 1), null, false); store();
      sel.after = 'turnier';
    } else if (game.liga) { game.done = true; save.stats.played++; save.stats.losses++; save.stats.streak = 0; SUT.leagueAdvance(save.league, 0, 3); leagueDone(); store(); sel.after = 'liga'; }
    else sel.after = game.duel ? 'duell' : game.drill ? 'ziel' : 'freund';
    ACT.ende();
  }
  // Saison zu Ende: Prämie nach Platz und Liga
  function leagueDone() {
    const l = save.league; if (l.state !== 'done') return 0;
    const prize = (SUT.LEAGUE_PRIZE[l.place - 1] || 0) * (l.level + 1); save.coins += prize; if (l.place === 1) save.stats.leagues++; save.best.level = Math.max(save.best.level, SUT.leagueNext(l));
    return prize;
  }
  function duelEnd() {
    const { m, names, opp } = game, w = m.winner(), g0 = game; game.done = true; sel.after = 'duell';
    SUT.sound.play('win'); view.party(['#ffd23c', '#ffffff', '#ff4a1c']);
    setTimeout(() => { if (game === g0) box(L`${names[w]} gewinnt!`, `${trophy()}<div class="vs" style="${vsCol(me(), opp)}"><div>${crest(me(), 160)}${esc(names[0])}</div><div class="final">${m.pen.result.join(':')}</div><div>${crest(opp, 160)}${esc(names[1])}</div></div>`, `<button class="btn" data-act="ende">${L('Zurück')}</button><button class="btn hot" data-act="nochmal">${L('Revanche')}</button>`); }, 1300);
  }
  // Neue Medaillen seit dem Anpfiff: abgeholt werden sie auf der Seite Erfolge
  function newAwards() {
    const a = SUT.AWARDS.filter((x, i) => SUT.award(save, x).reached > game.before[i]); if (!a.length) return '';
    return `<div class="neuerfolg">${medal(Math.min(3, SUT.award(save, a[0]).reached))}<span><small>${L`${a.length > 1 ? L('Neue Medaillen') : L('Neue Medaille')}, abholen unter Erfolge`}</small><b>${a.map((x) => x.name).join(', ')}</b></span></div>`;
  }
  function drillEnd() {
    const D = game.m.drill, g0 = game, old = save.best.drill, rec = D.points > old, c = SUT.drillCoins(D.points), st = SUT.drillStars(D.points); game.done = true; sel.after = 'ziel';
    save.best.drill = Math.max(old, D.points); save.stats.drills++; save.coins += c; store();
    SUT.sound.play(rec || st > 1 ? 'win' : 'coin'); if (rec) view.party(['#ffd23c', '#ffffff', '#ff4a1c']);
    const hits = D.list.filter((x) => x !== 'nix' && x !== 'tor').length, lob = [L('Das Tor bedankt sich für die ruhigen Minuten'), L('Ein guter Anfang, die Ziele werden schon nervös'), L('Stark! Die Ziele haben jetzt Angst vor dir'), L('Weltklasse! Bitte ein Denkmal neben der Eckfahne')][st];
    setTimeout(() => { if (game === g0) box(rec ? L('Neuer Rekord!') : L('Fertig!'), `<div style="text-align:center">${sterne(st)}</div><div class="final">${num(D.points)}</div><p style="text-align:center">${lob}</p><div class="treffer" role="img" aria-label="${L`${hits} von 10 Zielen getroffen`}">${D.list.map((x) => `<i class="${x}"></i>`).join('')}</div>${newAwards()}<div class="sum"><div><span>${L`${hits} von 10 Zielen getroffen`}</span><b>${COIN}${num(c)}</b></div>${rec && old ? `<div><span>${L('Alter Rekord')}</span><b>${num(old)}</b></div>` : !rec ? `<div><span>${L('Dein Rekord')}</span><b>${num(old)}</b></div>` : ''}<div class="tot"><span>${L('Deine Münzen')}</span><b>${COIN}${num(save.coins)}</b></div></div>`, `<button class="btn" data-act="ende">${L('Zurück')}</button><button class="btn hot" data-act="nochmal">${L('Noch mal')}</button>`); }, 700);
  }
  // Zahlen zum Spiel und der beste eigene Spieler
  function report(m) {
    const t = m.poss[0] + m.poss[1] || 1, p0 = Math.round((m.poss[0] / t) * 100), rows = [[L('Ballbesitz'), p0, 100 - p0, ' %'], [L('Schüsse'), m.shots[0], m.shots[1], ''], [L('Pässe'), m.passOk[0], m.passOk[1], '']], b = m.bestPlayer();
    const n = (k, one, many) => (k ? `${k} ${k === 1 ? one : many}` : ''), did = b && [n(b.goal, L('Tor'), L('Tore')), n(b.assist, L('Vorlage'), L('Vorlagen')), n(b.save, L('Parade'), L('Paraden')), n(b.steal, L('Ballgewinn'), L('Ballgewinne')), n(b.pass, L('Pass'), L('Pässe'))].filter(Boolean).slice(0, 3).join(', ')[SUT.lang === 'en' ? 'toLowerCase' : 'toString']();
    return `<div class="bericht">${rows.map(([x, a, c, u]) => `<div><b>${a}${u}</b><span>${x}<i><u style="width:${Math.round((a / (a + c || 1)) * 100)}%"></u></i></span><b>${c}${u}</b></div>`).join('')}</div>${b ? `<div class="held"><img alt="" src="${view.thumb(b.data.hair, b.data.hairColor, b.data.skin, b.data.figur)}"><span><small>${L('Spieler des Spiels')}</small><b>${esc(b.data.name)}</b><small>${did}</small></span></div>` : ''}`;
  }
  function finish() {
    if (game.duel) return duelEnd();
    if (game.drill) return drillEnd();
    const { m, cup, opp } = game, w = m.winner(), pens = m.pen && m.pen.result, st = save.stats; game.done = true;
    st.played++; if (w === 0) st.wins++; else if (w === 1) st.losses++; else st.draws++;
    if (w === 0) st.streak++; else if (w === 1) st.streak = 0;
    save.best.streak = Math.max(save.best.streak, st.streak);
    const pay = SUT.matchPay({ result: w, goals: m.score[0], against: m.score[1], strength: m.strength[1], streak: st.streak, club: save.club });
    if (w === 0) { count('win'); if (!m.score[1]) count('clean'); if (m.wx.id === 'regen' || m.wx.id === 'schnee') count('wet'); }
    let title = w === 0 ? L('Gewonnen!') : w === 1 ? L('Verloren') : L('Unentschieden'), extra = '';
    if (cup) {
      const r = SUT.ROUNDS[save.cup.round]; if (w === 0) pay.push({ text: L`Prämie ${r}`, coins: SUT.CUP_PRIZE[save.cup.round] }); SUT.cupAdvance(save.cup, m.score[0], m.score[1], pens, w === 0);
      if (save.cup.state === 'won') { st.titles++; title = L('Pokalsieger!'); extra = trophy(); }
      else extra = `<p style="text-align:center">${w === 0 ? L`Ihr steht im ${SUT.ROUNDS[save.cup.round]}.` : L`Ausgeschieden im ${r}.`}</p>`;
    }
    let prize = 0;
    if (game.liga) {
      const lg = save.league; SUT.leagueAdvance(lg, m.score[0], m.score[1]); prize = leagueDone();
      const pl = SUT.leagueTable(lg).findIndex((x) => x.id === 'me') + 1;
      if (lg.state === 'done' && pl === 1) extra = trophy();
      extra += `<p style="text-align:center">${lg.state === 'done' ? L`Saison beendet: Platz ${pl} in der ${SUT.LEAGUES[lg.level]}.` : L`Ihr seid jetzt auf Platz ${pl}.`}</p>`;
    }
    save.coins += pay.reduce((s, x) => s + x.coins, 0);
    store(); sel.after = cup ? 'turnier' : game.liga ? 'liga' : 'freund';
    SUT.sound.play(w === 0 ? 'win' : 'lose'); if (w === 0) view.party([me().kit.c1, me().kit.c2, '#ffd23c', '#ffffff']);
    const goals = game.scorers.map((g) => `${g.minute}${SUT.lang === 'en' ? '′' : '.'} ${esc(g.name)} (${esc(g.team ? opp.short : me().short)})`).join(', ');
    const star = m.bestPlayer(), paper = SUT.schlagzeile({ r: w, a: m.score[0], b: m.score[1], me: me().name, opp: opp.name, pens, title: cup && save.cup.state === 'won', champion: game.liga && save.league.state === 'done' && save.league.place === 1, posts: m.posts, saves: game.saves, wx: m.wx.id, ducks: game.ducks, fire: game.scorers.some((g) => !g.team && g.fire), star: star ? star.data.name : '' });
    const g0 = game;
    setTimeout(() => {
      if (game !== g0) return;
      box(title, `<div class="zeitung"><small>${L('Das Rasenblatt')}</small><b>${esc(paper)}</b></div>${extra}<div class="vs" style="${vsCol(me(), opp)}"><div>${crest(me(), 160)}${esc(me().name)}</div><div class="final">${m.score.join(':')}</div><div>${crest(opp, 160)}${esc(opp.name)}</div></div>${pens ? `<p style="text-align:center">${L`${pens.join(':')} im Elfmeterschießen`}</p>` : ''}${goals ? `<p class="sub" style="text-align:center">${goals}</p>` : ''}${report(m)}${newAwards()}<div class="sum">${pay.map((x) => `<div><span>${x.text}</span><b>${COIN}${num(x.coins)}</b></div>`).join('')}${m.coins ? `<div><span>${L`${m.targetsHit} ${m.targetsHit === 1 ? L('Ziel') : L('Ziele')} im Tor getroffen`}</span><b>${COIN}${num(m.coins)}</b></div>` : ''}${prize ? `<div><span>${L('Prämie für die Saison')}</span><b>${COIN}${num(prize)}</b></div>` : ''}${game.tasks.map((t) => `<div><span>${L`Aufgabe: ${esc(t.text)}`}</span><b>${COIN}${num(t.coins)}</b></div>`).join('')}<div class="tot"><span>${L('Deine Münzen')}</span><b>${COIN}${num(save.coins)}</b></div></div>`, cup ? `<button class="btn hot" data-act="ende">${L('Weiter zum Turnier')}</button>` : game.liga ? `<button class="btn hot" data-act="ende">${L('Weiter zur Tabelle')}</button>` : `<button class="btn" data-act="ende">${L('Zum Menü')}</button><button class="btn hot" data-act="nochmal">${L('Noch ein Spiel')}</button>`);
    }, 1300);
  }

  // ---------- Schleife ----------
  let last = 0;
  function frame(t) {
    requestAnimationFrame(frame);
    const dt = Math.min(0.05, (t - last) / 1000 || 0.016); last = t;
    if (game && view.match) {
      const sc = view.paused ? 0 : view.timeScale(), M = game.m;
      // Nach dem Jubel läuft das Tor noch einmal, das Spiel wartet so lange
      if (!view.replay && view.goalAt !== null && !view.paused && (M.phase !== 'goal' || M.phaseT < 0.2)) { if (M.phase === 'goal' && save.replay && view.startReplay()) { replayHud(true); SUT.sound.play('replay'); } else view.stopReplay(); }
      if (view.replay && view.replay.done) { view.stopReplay(); replayHud(false); M.phaseT = 0; }
      if (!view.paused && !view.replay) { game.m.step(dt * sc, dt); events(); if (game && !game.done) hint(); if (game) hudTick(dt); }
      view.render(view.paused ? 0.0001 : dt, dt * sc);
    } else view.render(dt, dt);
  }
  function replayHud(on) { hud.classList.toggle('film', on); $('#hr').hidden = !on; if (on) { $('#hm').hidden = true; $('#hh').hidden = true; game.msgT = 0; game.hintKey = ''; } }
  document.addEventListener('visibilitychange', () => { SUT.sound.sleep(document.hidden); if (document.hidden && game && !game.done && dlg.hidden) pauseMenu(); });
  const pageLang = () => $('#kreide').setAttribute('aria-label', L('Spielfeld. Ziehe Striche mit dem Finger.'));
  function boot() { $('#laden').remove(); pageLang(); SUT.langNames(save); SUT.sound.set(save.sound); hubText(); go('home'); requestAnimationFrame(frame); initCloud(); }
  const ready = document.fonts && document.fonts.load ? Promise.race([Promise.all([document.fonts.load('20px "Changa One"'), document.fonts.load('16px Figtree')]), new Promise((r) => setTimeout(r, 1500))]) : Promise.resolve();
  ready.then(boot, boot);
  // Für automatische Tests
  SUT.debug = { view, get game() { return game; }, get save() { return save; }, set save(s) { save = SUT.fixSave(s); }, go, startMatch };
})();
