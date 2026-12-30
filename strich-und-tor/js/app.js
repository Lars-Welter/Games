// Menüs, Spielstand, Shop, Turnier und Ablauf eines Spiels.
(function () {
  const SUT = window.SUT, $ = (s, r = document) => r.querySelector(s), KEY = 'strich-und-tor';
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const num = (n) => Number(n).toLocaleString('de-DE');
  const COIN = '<i class="coin" aria-hidden="true"></i>';
  const svg = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
  const I = { back: svg('<path d="M15 5l-7 7 7 7"/>'), pause: svg('<path d="M8 5v14M16 5v14"/>'), swap: svg('<path d="M4 8h14l-4-4M20 16H6l4 4"/>'), on: svg('<path d="M4 9v6h4l5 4V5L8 9zM17 9a4 4 0 010 6M19.5 6.5a8 8 0 010 11"/>'), off: svg('<path d="M4 9v6h4l5 4V5L8 9zM17 9.5l5 5M22 9.5l-5 5"/>') };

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
  function hubText() {
    const { wins, titles } = save.stats, n = (k, one, many) => (k ? `${k} ${k === 1 ? one : many}` : '');
    const text = [n(wins, 'Sieg', 'Siege'), n(titles, 'Pokal', 'Pokale')].filter(Boolean).join(', ');
    if (IN_HUB && text) try { localStorage.setItem('lerex:strich-und-tor', text); } catch (e) { /* privater Modus */ }
  }
  // Als App vom Home-Bildschirm steht das Spiel für sich, außer die App ist die Auswahl selbst.
  function hubLink() {
    const app = navigator.standalone === true || matchMedia('(display-mode: standalone)').matches || (matchMedia('(display-mode: fullscreen)').matches && matchMedia('(pointer: coarse)').matches);
    let start = null; try { start = localStorage.getItem('lerex:start'); } catch (e) { /* privater Modus */ }
    return IN_HUB && (!app || start) ? `<a class="hub" href="../../">${I.back}Alle Spiele auf lerex.org</a>` : '';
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
        if (d.rev > save.rev) { save = SUT.fixSave(JSON.parse(d.json)); try { localStorage.setItem(KEY, JSON.stringify(save)); } catch (e) { /* egal */ } if (!game) go('home'); }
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
  const coins = () => `<span class="coins" aria-label="${num(save.coins)} Münzen">${COIN}${num(save.coins)}</span>`;
  const crest = (t, s = 128) => `<canvas class="pic" width="${s}" height="${s}" data-crest="${t === me() || t.id === 'me' ? 'me' : t.id}"></canvas>`;
  const stars = (n) => `<span class="stars" role="img" aria-label="Stärke ${n} von 5">${[1, 2, 3, 4, 5].map((i) => `<i class="${i <= n ? 'f' : ''}"></i>`).join('')}</span>`;
  // Platzhalter-Canvas mit Wappen, Trikots und Bällen füllen
  function paint(root) {
    root.querySelectorAll('canvas[data-crest]').forEach((c) => { const t = teamOf(c.dataset.crest); c.getContext('2d').drawImage(SUT.crestCanvas(t, c.width), 0, 0); });
    root.querySelectorAll('canvas[data-kit]').forEach((c) => c.getContext('2d').drawImage(SUT.jerseyIcon(JSON.parse(c.dataset.kit), c.width), 0, 0));
    root.querySelectorAll('canvas[data-crestj]').forEach((c) => SUT.drawCrest(c.getContext('2d'), JSON.parse(c.dataset.crestj), c.width * 0.04, c.width * 0.04, c.width * 0.92, me().short));
    root.querySelectorAll('canvas[data-ball]').forEach((c) => c.getContext('2d').drawImage(SUT.ballIcon(c.dataset.ball, c.width), 0, 0));
  }
  const data = (o) => esc(JSON.stringify(o));
  const top = (title) => `<div class="top"><button class="icon" data-go="home" aria-label="Zurück">${I.back}</button><h2>${title}</h2>${coins()}</div>`;
  const stageRect = () => { const s = $('.stage', ui); return s ? s.getBoundingClientRect() : { left: 0, top: 0, width: view.w, height: view.h }; };
  function room(head, showBall) {
    const i = sel.player;
    view.showroom({ player: SUT.mySquad(save)[i], team: me(), keeper: i === 0 || i === 7, ball: save.ball, head, showBall, stage: stageRect });
  }

  // ---------- Bildschirme ----------
  const S = {
    home() {
      const star = save.players[6];
      ui.innerHTML = `<div class="home"><header><span class="club">${crest(me())}<span>${esc(me().name)}</span></span><button class="icon" data-act="sound" aria-label="Ton ein oder aus">${save.sound ? I.on : I.off}</button>${coins()}</header>
        <div class="logo"><h1 aria-label="Strich und Tor"><span>Strich</span><span>und T<canvas class="o" width="160" height="160" data-ball="${save.ball}"></canvas>r</span></h1><svg viewBox="0 0 400 46" fill="none" aria-hidden="true"><path d="M4 34C90 6 214 2 372 20" stroke="#0b3a22" stroke-width="15" stroke-linecap="round" opacity=".5"/><path class="zug" pathLength="1" d="M4 32C90 4 214 0 372 18" stroke="#fff" stroke-width="8" stroke-linecap="round"/><path class="spitze" d="M358-2l40 21-46 17z" fill="#ff4a1c" stroke="#fff" stroke-width="3" stroke-linejoin="round"/></svg></div>
        <div class="stage"></div>
        <nav class="menu"><button class="karte spiel" data-go="freund"><span class="bild">${crest(me(), 150)}${crest(SUT.teamById(sel.opp), 150)}</span><b>Freundschafts&shy;spiel</b><small>Gegner selbst wählen</small></button>
        <button class="karte pokal" data-go="turnier"><span class="bild">${trophy()}</span><b>Turnier</b><small>${save.cup && save.cup.state === 'running' ? `${SUT.ROUNDS[save.cup.round]} wartet` : '16 Mannschaften'}</small></button>
        <button class="kachel" data-go="spieler"><img alt="" src="${view.thumb(star.hair, star.hairColor, star.skin)}">Frisuren</button><button class="kachel" data-go="verein"><canvas class="pic" width="124" height="124" data-kit="${data(me().kit)}"></canvas>Wappen & Trikot</button><button class="kachel" data-go="baelle"><canvas class="pic" width="124" height="124" data-ball="${save.ball}"></canvas>Fußbälle</button>${hubLink()}</nav></div>`;
      sel.player = 6; room(false);
    },
    verein() {
      const t = me(), first = !save.setup;
      const tab = sel.tab, k = t.kit, c = t.crest;
      const sw = (f, v) => `<div class="sw">${SUT.COLORS.map((x) => `<button data-set="${f}" data-v="${x}" class="${x === v ? 'on' : ''}" style="--c:${x}" aria-label="Farbe ${x}" aria-pressed="${x === v}"></button>`).join('')}</div>`;
      const picks = (f, list, v, cv) => `<div class="grid">${list.map((x) => `<button class="pick ${x.id === v ? 'on' : ''}" aria-pressed="${x.id === v}" data-set="${f}" data-v="${x.id}">${cv(x.id)}${x.name}</button>`).join('')}</div>`;
      const cj = (o) => `<canvas class="pic" width="124" height="124" data-crestj="${data({ ...c, ...o })}"></canvas>`, kj = (o) => `<canvas class="pic" width="124" height="124" data-kit="${data({ ...k, ...o })}"></canvas>`;
      const body = {
        name: () => `<label>Name der Mannschaft<input type="text" id="tname" maxlength="18" value="${esc(t.name)}" autocomplete="off"></label><h3></h3><label>Kürzel (bis 3 Zeichen)<input type="text" id="tshort" maxlength="3" value="${esc(t.short)}" autocomplete="off"></label>`,
        wappen: () => `<h3>Form</h3>${picks('crest.shape', SUT.CREST_SHAPES, c.shape, (x) => cj({ shape: x }))}<h3>Muster</h3>${picks('crest.pattern', SUT.CREST_PATTERNS, c.pattern, (x) => cj({ pattern: x }))}<h3>Zeichen</h3>${picks('crest.symbol', SUT.CREST_SYMBOLS, c.symbol, (x) => cj({ symbol: x }))}<h3>Farbe 1</h3>${sw('crest.c1', c.c1)}<h3>Farbe 2</h3>${sw('crest.c2', c.c2)}<h3>Farbe des Zeichens</h3>${sw('crest.cs', c.cs)}`,
        trikot: () => `<h3>Design</h3>${picks('kit.design', SUT.KITS, k.design, (x) => kj({ design: x }))}<h3>Hauptfarbe</h3>${sw('kit.c1', k.c1)}<h3>Zweite Farbe</h3>${sw('kit.c2', k.c2)}<h3>Hose</h3>${sw('kit.shorts', k.shorts)}<h3>Stutzen</h3>${sw('kit.socks', k.socks)}`,
      }[tab]();
      const old = $('.scrolly', ui), y = old && screenName === 'verein' && old.dataset.tab === tab ? old.scrollTop : 0;
      ui.innerHTML = `<div class="screen">${first ? '<div class="top"><h2>Gründe deine Mannschaft</h2></div>' : top('Wappen & Trikot')}<div class="stage"></div><div class="panel"><div class="tabs" role="tablist">${[['wappen', 'Wappen'], ['trikot', 'Trikot'], ['name', 'Name']].map(([i, n]) => `<button role="tab" data-tab="${i}" aria-selected="${i === tab}">${n}</button>`).join('')}</div><div class="scrolly" data-tab="${tab}">${body}</div><div class="foot"><button class="btn" data-act="zufall">Zufall</button><button class="btn hot" data-act="fertig">${first ? 'Los geht’s' : 'Fertig'}</button></div></div></div>`;
      $('.scrolly', ui).scrollTop = y;
      if (tab === 'name') {
        $('#tname').oninput = (e) => { me().name = e.target.value.trim() || 'Meine Elf'; store(); };
        $('#tshort').oninput = (e) => { me().short = (e.target.value.trim() || 'ELF').toUpperCase(); store(); room(false); };
      }
      sel.player = 6; room(false);
    },
    spieler() {
      const p = save.players[sel.player], try_ = sel.hair || p.hair, h = SUT.HAIR.find((x) => x.id === try_), owned = save.owned.includes(h.id), on = p.hair === h.id;
      const old = $('.scrolly', ui), y = old && screenName === 'spieler' ? old.scrollTop : 0, sx = $('.squad', ui) && screenName === 'spieler' ? $('.squad', ui).scrollLeft : 0;
      const btn = on ? '<button class="btn" disabled>Wird getragen</button>' : owned ? '<button class="btn hot" data-act="tragen">Frisur tragen</button>' : save.coins >= h.price ? `<button class="btn hot" data-act="kaufen">Kaufen für ${COIN}${num(h.price)}</button>` : `<button class="btn" disabled>Dir fehlen ${num(h.price - save.coins)} Münzen</button>`;
      ui.innerHTML = `<div class="screen">${top('Frisuren')}<div class="stage"></div><div class="panel"><div class="squad">${save.players.map((q, i) => `<button class="pick ${i === sel.player ? 'on' : ''}" data-player="${i}" aria-pressed="${i === sel.player}"><img alt="" src="${view.thumb(q.hair, q.hairColor, q.skin)}">${esc(q.name)}</button>`).join('')}</div>
        <div class="scrolly"><h3>Frisur für ${esc(p.name)}</h3><div class="grid hairs">${SUT.HAIR.map((x) => { const o = save.owned.includes(x.id); return `<button class="pick rang${x.price >= 40000 ? 3 : x.price >= 10000 ? 2 : x.price >= 2000 ? 1 : 0} ${x.id === try_ ? 'on' : ''} ${!o && save.coins < x.price ? 'poor' : ''}" data-hair="${x.id}" aria-pressed="${x.id === try_}"><img alt="" src="${view.thumb(x.id, p.hairColor, p.skin)}">${x.name}<span class="price ${o ? 'own' : ''}">${o ? 'Gehört dir' : COIN + num(x.price)}</span></button>`; }).join('')}</div>
        <h3>Haarfarbe</h3><div class="sw">${SUT.HAIR_COLORS.map((x) => `<button data-hc="${x}" class="${x === p.hairColor ? 'on' : ''}" style="--c:${x}" aria-label="Haarfarbe ${x}"></button>`).join('')}</div><h3>Hautfarbe</h3><div class="sw">${SUT.SKINS.map((x) => `<button data-skin="${x}" class="${x === p.skin ? 'on' : ''}" style="--c:${x}" aria-label="Hautfarbe ${x}"></button>`).join('')}</div>
        <h3>Name</h3><input type="text" id="pname" aria-label="Name des Spielers" maxlength="12" value="${esc(p.name)}" autocomplete="off"><p class="sub" style="margin-top:8px">${SUT.ROLES[sel.player]}, Nummer ${SUT.NUMBERS[sel.player]}${sel.player > 6 ? ', sitzt auf der Bank' : ''}. Gekaufte Frisuren kannst du allen Spielern geben.</p></div><div class="foot">${btn}</div></div></div>`;
      $('.scrolly', ui).scrollTop = y; $('.squad', ui).scrollLeft = sx;
      $('#pname').onchange = (e) => { p.name = e.target.value.trim() || p.name; store(); S.spieler(); };
      room(true);
      if (sel.hair) view.models[0].setHair(sel.hair, p.hairColor);
    },
    baelle() {
      ui.innerHTML = `<div class="screen">${top('Fußbälle')}<div class="stage"></div><div class="panel"><div class="scrolly">${balls()}</div><div class="foot"><button class="btn hot" data-go="home">Fertig</button></div></div></div>`;
      sel.player = 6; room(false, true);
    },
    freund() {
      const old = $('.scrolly', ui), y = old && screenName === 'freund' ? old.scrollTop : 0;
      ui.innerHTML = `<div class="screen wide">${top('Freundschafts&shy;spiel')}<div class="panel"><div class="scrolly"><h3>Wähle deinen Gegner</h3><div class="teams">${SUT.TEAMS.map((t) => `<button class="team ${t.id === sel.opp ? 'on' : ''}" style="--c:${t.kit.c1}" data-opp="${t.id}" aria-pressed="${t.id === sel.opp}">${crest(t, 100)}<span>${esc(t.name)}${stars(t.strength)}</span><canvas class="pic j" width="84" height="84" data-kit="${data(t.kit)}"></canvas></button>`).join('')}</div><h3>Wähle den Ball</h3>${balls()}</div><div class="foot"><button class="btn hot" data-act="anpfiff">Anpfiff gegen ${esc(SUT.teamById(sel.opp).name)}</button></div></div></div>`;
      $('.scrolly', ui).scrollTop = y;
      sel.player = 6; room(false);
    },
    turnier() {
      const c = save.cup;
      let head, foot;
      if (!c) {
        head = `${trophy()}<h3 style="text-align:center">16 Mannschaften, ein Pokal</h3><p class="sub" style="text-align:center">Vier K.-o.-Runden. Deine Gegner werden ausgelost und jede Runde stärker. Wer verliert, ist raus. Bei Gleichstand gibt es Elfmeterschießen.</p>`;
        foot = '<button class="btn hot" data-act="neucup">Turnier starten</button>';
      } else if (c.state === 'running') {
        const o = SUT.teamById(SUT.cupOpponent(c));
        head = `<h3>${SUT.ROUNDS[c.round]}</h3><div class="vs" style="${vsCol(me(), o)}"><div>${crest(me(), 200)}${esc(me().name)}</div><b>gegen</b><div>${crest(o, 200)}${esc(o.name)}${stars(o.strength)}</div></div>`;
        foot = `<button class="btn hot" data-act="cupspiel">${SUT.ROUNDS[c.round]} spielen</button>`;
      } else {
        const won = c.state === 'won';
        head = won ? `${trophy()}<h3 style="text-align:center">Ihr habt den Pokal!</h3><p class="sub" style="text-align:center">Pokale im Schrank: ${save.stats.titles}</p>` : `<h3>Ausgeschieden im ${SUT.ROUNDS[c.round]}</h3><p class="sub">Beim nächsten Turnier werden die Gegner neu ausgelost.</p>`;
        foot = '<button class="btn hot" data-act="neucup">Neues Turnier</button>';
      }
      ui.innerHTML = `<div class="screen wide">${top('Turnier')}<div class="panel"><div class="scrolly">${head}${c ? `<h3>Turnierbaum</h3>${bracket(c)}` : ''}${!c || c.state === 'running' ? `<h3>Wähle den Ball</h3>${balls()}` : ''}</div><div class="foot">${foot}</div></div></div>`;
      sel.player = 6; room(false);
    },
  };
  const vsCol = (a, b) => [a, b].map((t, i) => { const c = SUT.lum(t.kit.c1) > 0.82 && SUT.lum(t.kit.c2) < 0.82 ? t.kit.c2 : t.kit.c1; return `--c${i + 1}:${SUT.mix(c, '#082418', 0.06 + Math.max(0, SUT.lum(c) - 0.25) * 0.75)}`; }).join(';');
  const balls = () => `<div class="grid">${SUT.BALLS.map((b) => `<button class="pick ${b.id === save.ball ? 'on' : ''}" data-ballpick="${b.id}" aria-pressed="${b.id === save.ball}"><canvas class="pic" width="124" height="124" data-ball="${b.id}"></canvas>${b.name}</button>`).join('')}</div>`;
  const trophy = () => `<svg class="cupsvg" viewBox="0 0 120 130" aria-hidden="true"><path d="M28 22H8c0 26 10 40 30 42M92 22h20c0 26-10 40-30 42" fill="none" stroke="#c98a00" stroke-width="8" stroke-linecap="round"/><path d="M26 10h68c0 44-8 68-34 72C34 78 26 54 26 10z" fill="#ffc21a"/><path d="M26 10h20c0 40 2 62 14 72C34 78 26 54 26 10z" fill="#ffe07a"/><path d="M53 80h14l4 22H49z" fill="#c98a00"/><rect x="34" y="100" width="52" height="20" rx="4" fill="#0b3a22"/><path d="M60 26l5.5 11.5 12.500 1.700-9.100 8.800 2.200 12.500L60 54.500l-11.100 6 2.200-12.500-9.100-8.800 12.500-1.700z" fill="#fff"/></svg>`;
  function bracket(c) {
    const cols = [];
    for (let r = 0; r < 4; r++) {
      const slots = c.rounds[r], res = c.results[r]; let h = '';
      for (let i = 0; i < 16 >> r; i += 2) {
        const m = res && res[i / 2], a = slots && slots[i], b = slots && slots[i + 1];
        const line = (id, s, lost, p) => `<div class="${lost ? 'lost' : ''}">${id ? crest(teamOf(id), 48) + `<span>${esc(id === 'me' ? me().short : teamOf(id).short)}</span>` : '<span>offen</span>'}${s === undefined ? '' : `<b>${s}${p === undefined ? '' : ` <small>(${p})</small>`}</b>`}</div>`;
        h += `<div class="tie ${a === 'me' ? 'me' : ''}">${line(a, m && m.sa, m && m.win === 1, m && m.pens ? m.pens[0] : undefined)}${line(b, m && m.sb, m && m.win === 0, m && m.pens ? m.pens[1] : undefined)}</div>`;
      }
      cols.push(`<div><h4>${SUT.ROUNDS[r]}</h4><div>${h}</div></div>`);
    }
    return `<div class="bracket">${cols.join('')}</div>`;
  }
  function go(name) {
    if (name !== screenName) sel.hair = null;
    if (!save.setup) name = 'verein';
    ui.hidden = false; hud.hidden = true; dlg.hidden = true;
    S[name](); screenName = name; paint(ui);
    SUT.sound.crowd(0);
  }

  // ---------- Klicks in den Menüs ----------
  const rnd = (a) => a[Math.floor(Math.random() * a.length)];
  const ACT = {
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
    anpfiff() { startMatch(sel.opp, false); },
    neucup() { save.cup = SUT.newCup(); store(); go('turnier'); },
    cupspiel() { startMatch(SUT.cupOpponent(save.cup), true); },
    pause() { pauseMenu(); }, wechsel() { subMenu(); }, weiter() { closeDlg(); },
    aufgeben() { quit(); },
    ende() { game = null; view.match = null; go(sel.after || 'home'); },
    nochmal() { startMatch(sel.opp, false); },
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
    else if (d.skin) { save.players[sel.player].skin = d.skin; store(); go('spieler'); }
    else if (d.opp) { sel.opp = d.opp; go('freund'); }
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
  function startMatch(oppId, cup) {
    const opp = awayKit(SUT.teamById(oppId)), mine = JSON.parse(JSON.stringify(myTeam()));
    const m = new SUT.Match({ squads: [SUT.mySquad(save), SUT.opponentSquad(opp)], strength: [3, opp.strength], cup });
    game = { m, opp, cup, scorers: [], msgT: 0, hintKey: '', drawn: 0, scored: 0 };
    ui.hidden = true; ui.innerHTML = ''; dlg.hidden = true; hud.hidden = false; view.paused = false;
    hud.innerHTML = `<div class="score"><span class="tm" style="--c:${mine.kit.c1}">${crest(me(), 72)}${esc(me().short)}</span><span id="hs">0:0</span><span class="tm" style="--c:${opp.kit.c1}">${esc(opp.short)}${crest(opp, 72)}</span><time id="ht">1.</time></div><span class="coins hudcoins" id="hc" hidden></span><div class="hr"><button class="icon" data-act="pause" aria-label="Pause">${I.pause}</button></div><button class="btn subbtn" data-act="wechsel" id="hsub">${I.swap}<span>Auswechseln</span><em id="hsn">5</em></button><div class="pens" id="hp" hidden></div><div class="msg" id="hm" hidden aria-live="polite"></div><div class="hint" id="hh" hidden></div>`;
    paint(hud);
    view.startMatch(m, [mine, opp], save.ball);
    view.onStroke = () => { if (game && game.msgT > 0 && !$('#hm').hidden) { game.msgT = 0; $('#hm').hidden = true; } };
    view.onDraw = (k) => { game.drawn++; if (k === 'shot') game.scored++; };
    SUT.sound.set(save.sound); SUT.sound.crowd(0.1);
    msg(cup ? SUT.ROUNDS[save.cup.round] : 'Anpfiff', `${mine.name} gegen ${opp.name}`, 1.8);
  }
  function msg(t, small, sec = 1.4, band = '') {
    const e = $('#hm'); if (!e) return;
    e.hidden = true; void e.offsetWidth; e.classList.toggle('band', !!band); e.style.setProperty('--c', band || '#0b3a22'); e.innerHTML = esc(t) + (small ? `<small>${esc(small)}</small>` : ''); e.hidden = false; game.msgT = sec;
  }
  function events() {
    const { m, opp } = game, FX = SUT.sound;
    for (const e of m.events) {
      if (e.type === 'kick') FX.play('kick', e.power);
      if (e.type === 'whistle') FX.play('whistle');
      if (e.type === 'chance') view.slow = 0.75;
      if (e.type === 'ring') { save.coins += e.value; save.stats.targets++; store(); game.ring = e; FX.play('coin'); }
      if (e.type === 'goal') {
        FX.play('goal'); if (view.stadium) view.stadium.cheer = e.team === 0 ? 1.4 : 0.4; view.shake = 0.5; if (view.stadium) view.stadium.goals[e.team].hit = 1;
        const who = e.name || (e.team ? opp.name : me().name);
        game.scorers.push({ ...e, name: e.name || 'Eigentor' });
        if (e.team === 0) { save.stats.goals++; store(); view.party([me().kit.c1, me().kit.c2, '#ffd23c', '#ffffff']); }
        const r = e.team === 0 && game.ring; game.ring = null;
        msg('Tor!', r ? `${who} trifft das Ziel: +${r.value} Münzen` : `${who}, ${e.minute}. Minute`, 2.8, SUT.mix((e.team ? opp : me()).kit.c1, '#082418', 0.18 + SUT.lum((e.team ? opp : me()).kit.c1) * 0.45));
      }
      if (e.type === 'save') { FX.play('save'); msg('Gehalten!', '', 0.9); }
      if (e.type === 'post') { FX.play('post'); view.shake = 0.35; msg('Pfosten!', '', 1); }
      if (e.type === 'miss' && e.near) { FX.play('ooh'); msg('Knapp vorbei!', '', 0.9); }
      if (e.type === 'tackle' || e.type === 'block') FX.play('tackle');
      if (e.type === 'corner') msg('Ecke', e.team ? opp.name : 'Zieh deine Flanke vors Tor', 1.1);
      if (e.type === 'throwin') msg('Einwurf', '', 0.8);
      if (e.type === 'half') { FX.play('long'); msg('Halbzeit', m.score.join(':'), 2.4); }
      if (e.type === 'prepen') { FX.play('long'); msg('Elfer!', 'Es steht unentschieden', 2.4); }
      if (e.type === 'sub') { view.replaceModel(e.player); if (e.team === 1) msg('Wechsel', `${opp.name}: ${e.in} für ${e.out}`, 1.4); }
      if (e.type === 'penturn') { if (m.pen.kicks[0].length + m.pen.kicks[1].length === 0) FX.play('whistle'); }
      if (e.type === 'penresult') { if (e.scored) { FX.play('goal'); if (view.stadium) view.stadium.cheer = 0.9; } else FX.play('ooh'); msg(e.scored ? 'Drin!' : e.saved ? 'Gehalten!' : 'Verschossen!', '', 1.3); }
      if (e.type === 'end') { FX.play('long'); finish(); }
    }
    m.events.length = 0;
  }
  function hint() {
    const { m } = game, b = m.ball, P = m.pen; let t = '';
    if (P && P.state !== 'done') t = P.turn === 0 ? (P.state === 'aim' ? 'Zieh deinen Elfmeter ins Tor' : '') : P.state === 'aim' || (P.state === 'run' && !P.dive) ? 'Wisch vom Torwart dorthin, wo er springen soll' : '';
    else if (m.phase === 'play' && !view.draw) {
      const learn = save.stats.played < 2, o = b.owner;
      if (o && o.team === 0) {
        if (m.setPiece && b.z < -30) t = 'Ecke: Zieh eine Flanke vors Tor';
        else if (o.i === 0) t = learn ? 'Dein Torwart hat den Ball: Zieh einen Strich zu einem Mitspieler' : '';
        else if (learn && b.z < -12 && game.scored < 2) t = 'Jetzt schießen: Zieh einen Strich ins Tor. Die Ziele bringen Münzen';
        else if (learn && game.drawn < 4) t = 'Zieh einen Strich vom Ball zu einem Mitspieler';
      } else if (learn && o && o.team === 1 && m.clock > 15 && m.clock < 90) t = 'Tippe aufs Feld: Dein nächster Spieler greift an';
    }
    if (t !== game.hintKey) { game.hintKey = t; const h = $('#hh'); h.textContent = t; h.hidden = !t; h.classList.toggle('up', !!P); }
  }
  let hudKey = '';
  function hudTick(dt) {
    const { m } = game, P = m.pen, k = [m.score, m.minute(), m.coins, m.subsLeft[0], P && P.kicks.map((x) => x.join()).join('|'), !!P].join();
    if (game.msgT > 0 && (game.msgT -= dt) <= 0) $('#hm').hidden = true;
    if (k === hudKey) return; hudKey = k;
    $('#hs').textContent = m.score.join(':'); $('#ht').textContent = P ? '11 m' : m.minute() + '.'; $('#hsn').textContent = m.subsLeft[0];
    $('#hsub').hidden = !m.subsLeft[0] || !!P;
    const c = $('#hc'); c.hidden = !m.coins || !!P; c.innerHTML = `${COIN}+${num(m.coins)}`;
    const p = $('#hp'); p.hidden = !P;
    if (P) p.innerHTML = [0, 1].map((t) => { const q = P.kicks[t], n = Math.max(5, P.kicks[0].length, P.kicks[1].length), from = Math.max(0, n - 5); return `<div><span>${esc(t ? game.opp.short : me().short)}</span>${Array.from({ length: 5 }, (_, i) => `<i class="${q[from + i] === undefined ? '' : q[from + i] ? 'y' : 'n'}"></i>`).join('')}</div>`; }).join('');
  }

  // ---------- Dialoge ----------
  function box(title, body, foot) { dlg.innerHTML = `<div class="box" role="dialog" aria-modal="true" aria-label="${esc(title)}"><header><h2>${esc(title)}</h2></header><div class="scrolly">${body}</div><div class="foot">${foot}</div></div>`; dlg.hidden = false; paint(dlg); view.paused = true; view.draw = null; }
  function closeDlg() { dlg.hidden = true; view.paused = false; }
  function pauseMenu() {
    if (!game || game.done) return;
    box('Pause', `<p>${game.cup ? 'Im Turnier zählt Aufgeben als Niederlage: Dann bist du raus.' : 'Wenn du das Freundschaftsspiel abbrichst, zählt es nicht.'}</p>`, `<button class="btn" data-act="aufgeben">${game.cup ? 'Aufgeben' : 'Spiel abbrechen'}</button><button class="btn hot" data-act="weiter">Weiterspielen</button>`);
  }
  function subMenu() {
    const m = game && game.m; if (!m || game.done || m.pen || m.phase === 'end') return;
    const old = $('.box .scrolly'), y = old ? old.scrollTop : 0;
    if (dlg.hidden) sel.in = sel.out = null;
    const face = (p) => `<img alt="" src="${view.thumb(p.hair, p.hairColor, p.skin)}">`;
    const bench = m.bench[0].map((p, i) => `<button class="pl ${sel.in === i ? 'on' : ''}" data-in="${i}" ${p.used ? 'disabled' : ''} aria-pressed="${sel.in === i}">${face(p)}<span>${esc(p.name)}<small>${p.used ? 'schon ausgewechselt' : p.role}</small></span></button>`).join('');
    const field = m.team(0).map((p, i) => `<button class="pl ${sel.out === i ? 'on' : ''}" data-out="${i}" aria-pressed="${sel.out === i}">${face(p.data)}<span>${esc(p.data.name)}<small>${SUT.ROLES[i]}</small><div class="bar" role="img" aria-label="Ausdauer ${Math.round(p.stamina * 100)} Prozent"><i class="${p.stamina < 0.5 ? 'low' : ''}" style="width:${Math.round(p.stamina * 100)}%"></i></div></span></button>`).join('');
    const ok = sel.in !== null && sel.out !== null, n = m.subsLeft[0];
    box('Auswechseln', `<p class="sub" style="margin-bottom:12px">Noch ${n} von 5 Wechseln. Der Balken zeigt die Ausdauer.</p><div class="cols"><div><h3>Kommt rein</h3>${bench}</div><div><h3>Geht raus</h3>${field}</div></div>`, `<button class="btn" data-act="weiter">Weiterspielen</button><button class="btn hot" data-dosub ${ok ? '' : 'disabled'}>Wechseln</button>`);
    $('.box .scrolly').scrollTop = y;
  }
  function quit() {
    if (!game || game.done) return;
    if (game.cup) {
      const m = game.m; game.done = true; save.stats.played++; save.stats.losses++;
      SUT.cupAdvance(save.cup, m.score[0], Math.max(m.score[1], m.score[0] + 1), null, false); store();
      sel.after = 'turnier';
    } else sel.after = 'freund';
    ACT.ende();
  }
  function finish() {
    const { m, cup, opp } = game, w = m.winner(), pens = m.pen && m.pen.result, st = save.stats; game.done = true;
    st.played++; if (w === 0) st.wins++; else if (w === 1) st.losses++; else st.draws++;
    const win = w === 0 ? 1000 : 0; save.coins += win;
    let title = w === 0 ? 'Gewonnen!' : w === 1 ? 'Verloren' : 'Unentschieden', extra = '';
    if (cup) {
      const r = SUT.ROUNDS[save.cup.round]; SUT.cupAdvance(save.cup, m.score[0], m.score[1], pens, w === 0);
      if (save.cup.state === 'won') { st.titles++; title = 'Pokalsieger!'; extra = trophy(); }
      else extra = `<p style="text-align:center">${w === 0 ? `Ihr steht im ${SUT.ROUNDS[save.cup.round]}.` : `Ausgeschieden im ${r}.`}</p>`;
    }
    store(); sel.after = cup ? 'turnier' : 'freund';
    SUT.sound.play(w === 0 ? 'win' : 'lose'); if (w === 0) view.party([me().kit.c1, me().kit.c2, '#ffd23c', '#ffffff']);
    const goals = game.scorers.map((g) => `${g.minute}. ${esc(g.name)} (${esc(g.team ? opp.short : me().short)})`).join(', ');
    const g0 = game;
    setTimeout(() => {
      if (game !== g0) return;
      box(title, `${extra}<div class="vs" style="${vsCol(me(), opp)}"><div>${crest(me(), 160)}${esc(me().name)}</div><div class="final">${m.score.join(':')}</div><div>${crest(opp, 160)}${esc(opp.name)}</div></div>${pens ? `<p style="text-align:center">${pens.join(':')} im Elfmeterschießen</p>` : ''}${goals ? `<p class="sub" style="text-align:center">${goals}</p>` : ''}<div class="sum"><div><span>Sieg</span><b>${COIN}${num(win)}</b></div><div><span>${m.targetsHit} ${m.targetsHit === 1 ? 'Ziel' : 'Ziele'} im Tor getroffen</span><b>${COIN}${num(m.coins)}</b></div><div class="tot"><span>Deine Münzen</span><b>${COIN}${num(save.coins)}</b></div></div>`, cup ? '<button class="btn hot" data-act="ende">Weiter zum Turnier</button>' : '<button class="btn" data-act="ende">Zum Menü</button><button class="btn hot" data-act="nochmal">Noch ein Spiel</button>');
    }, 1300);
  }

  // ---------- Schleife ----------
  let last = 0;
  function frame(t) {
    requestAnimationFrame(frame);
    const dt = Math.min(0.05, (t - last) / 1000 || 0.016); last = t;
    if (game && view.match) {
      const sc = view.paused ? 0 : view.timeScale();
      if (!view.paused) { game.m.step(dt * sc, dt); events(); if (game && !game.done) hint(); if (game) hudTick(dt); }
      view.render(view.paused ? 0.0001 : dt, dt * sc);
    } else view.render(dt, dt);
  }
  document.addEventListener('visibilitychange', () => { if (document.hidden && game && !game.done && dlg.hidden) pauseMenu(); });
  function boot() { $('#laden').remove(); SUT.sound.set(save.sound); hubText(); go('home'); requestAnimationFrame(frame); initCloud(); }
  const ready = document.fonts && document.fonts.load ? Promise.race([Promise.all([document.fonts.load('20px "Changa One"'), document.fonts.load('16px Figtree')]), new Promise((r) => setTimeout(r, 1500))]) : Promise.resolve();
  ready.then(boot, boot);
  // Für automatische Tests
  SUT.debug = { view, get game() { return game; }, get save() { return save; }, set save(s) { save = SUT.fixSave(s); }, go, startMatch };
})();
