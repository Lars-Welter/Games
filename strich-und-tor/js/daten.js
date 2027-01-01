// Stammdaten: Mannschaften, Frisuren, Bälle, Wappen, Trikots und der Spielstand.
(function (root) {
  const SUT = (root.SUT = root.SUT || {}), L = SUT.L;

  // Preise in Münzen. fixed = Frisur hat eigene Farben, die Haarfarbe zählt dann nicht.
  SUT.HAIR = [
    { id: 'kurz', name: 'Kurzhaar', price: 0 },
    { id: 'glatze', name: 'Glatze', price: 0 },
    { id: 'scheitel', name: 'Seitenscheitel', price: 500 },
    { id: 'igel', name: 'Igel', price: 1000 },
    { id: 'locken', name: 'Locken', price: 2000 },
    { id: 'topf', name: 'Topfschnitt', price: 3000 },
    { id: 'zopf', name: 'Pferdeschwanz', price: 5000 },
    { id: 'rows', name: 'Cornrows', price: 7500 },
    { id: 'dutt', name: 'Dutt', price: 10000 },
    { id: 'maehne', name: 'Lange Mähne', price: 15000 },
    { id: 'dreads', name: 'Dreadlocks', price: 20000 },
    { id: 'afro', name: 'Afro', price: 25000 },
    { id: 'vokuhila', name: 'Vokuhila', price: 30000 },
    { id: 'iro', name: 'Irokese', price: 40000 },
    { id: 'ente', name: 'Badeente', price: 50000, fixed: true },
    { id: 'flammen', name: 'Flammenkopf', price: 60000, fixed: true },
    { id: 'regenbogen', name: 'Regenbogen-Iro', price: 80000, fixed: true },
    { id: 'krone', name: 'Goldkrone', price: 100000, fixed: true },
  ];
  // Ausrüstung gilt für die ganze Mannschaft. Jedes erste Stück gehört von Anfang an dazu.
  SUT.GEAR = {
    cheer: [
      { id: 'sprung', name: 'Luftsprung', price: 0 }, { id: 'flieger', name: 'Flieger', price: 1500 }, { id: 'rutscher', name: 'Knierutscher', price: 4000 },
      { id: 'tanz', name: 'Tanz', price: 10000 }, { id: 'ente', name: 'Ententanz', price: 14000 }, { id: 'robo', name: 'Roboter', price: 18000 }, { id: 'salto', name: 'Salto', price: 35000 },
    ],
    boots: [
      { id: 'bunt', name: 'Bunt gemischt', price: 0 }, { id: 'schwarz', name: 'Klassisch', price: 1000, c: ['#1b1f22', '#ffffff'] }, { id: 'weiss', name: 'Schneeweiß', price: 1500, c: ['#f8f9f7', '#1f56d8'] },
      { id: 'neon', name: 'Neon', price: 3000, c: ['#c6f51e', '#15181b'] }, { id: 'lava', name: 'Lava', price: 6000, c: ['#ff3d12', '#ffc91f'] }, { id: 'eis', name: 'Eisblau', price: 9000, c: ['#7fdcff', '#152a63'] },
      { id: 'pink', name: 'Pink', price: 12000, c: ['#ff4fa3', '#ffffff'] }, { id: 'ente', name: 'Entenfüße', price: 20000, c: ['#ffd91f', '#ff7a1a'] }, { id: 'gold', name: 'Goldschuhe', price: 45000, c: ['#ffc21a', '#fff3c4'] },
    ],
    gloves: [
      { id: 'weiss', name: 'Weiß', price: 0, c: ['#f4f7f5', '#15181b'] }, { id: 'rot', name: 'Rot', price: 800, c: ['#e0222f', '#ffffff'] }, { id: 'neon', name: 'Neon', price: 2500, c: ['#c6f51e', '#15181b'] },
      { id: 'nacht', name: 'Nachtblau', price: 5000, c: ['#1d3a8f', '#58b7f2'] }, { id: 'tatze', name: 'Tigertatze', price: 14000, c: ['#ff8a1f', '#15181b'] }, { id: 'ofen', name: 'Topflappen', price: 20000, c: ['#e2574c', '#fff3e0'] }, { id: 'gold', name: 'Goldhände', price: 40000, c: ['#ffc21a', '#ffffff'] },
    ],
    // Schweif hinter dem Ball: Farben von innen nach außen, fx = was unterwegs herunterfällt
    trail: [
      { id: 'kreide', name: 'Kreide', price: 0, c: ['#ffffff'] }, { id: 'feuer', name: 'Feuer', price: 2500, c: ['#ffe14a', '#ff8a14', '#e0261b'], fx: 'funken' }, { id: 'eis', name: 'Eiszauber', price: 5000, c: ['#ffffff', '#9be8ff', '#3f8fff'], fx: 'flocken' },
      { id: 'blasen', name: 'Seifenblasen', price: 9000, c: ['#ffd6f2', '#c9e6ff'], fx: 'blasen' }, { id: 'frosch', name: 'Froschschleim', price: 13000, c: ['#d8ff5e', '#5fc51f'], fx: 'tropfen' }, { id: 'regenbogen', name: 'Regenbogen', price: 22000, c: ['#ff3b3b', '#ff9a1f', '#ffe62e', '#39c94a', '#2f8dff', '#a04bff'], fx: 'sterne' },
      { id: 'gold', name: 'Goldstaub', price: 45000, c: ['#fff6c8', '#ffd23c', '#c98a08'], fx: 'gold' },
    ],
  };
  SUT.gear = (kind, id) => SUT.GEAR[kind].find((x) => x.id === id) || SUT.GEAR[kind][0];

  // Training: acht Stufen je Wert, jede bringt 3 Punkte
  SUT.TRAIN_PRICE = [300, 600, 1000, 1600, 2500, 4000, 6000, 9000];
  SUT.TRAIN_STEP = 3;
  SUT.trainable = (i) => (i === 0 || i === 7 ? [['def', L('Paraden')], ['speed', L('Herauslaufen')], ['pass', L('Abspiel')]] : [['speed', L('Tempo')], ['shot', L('Schuss')], ['pass', L('Pass')], ['drib', L('Dribbling')], ['def', L('Abwehr')], ['stamina', L('Ausdauer')]]);

  // Verein ausbauen: gilt für die ganze Mannschaft, fünf Stufen
  SUT.CLUB = [
    { id: 'sponsor', name: 'Sponsor', text: 'Nach jedem Spiel 10 % mehr Münzen je Stufe' },
    { id: 'stadion', name: 'Stadion', text: 'Mehr Fans und Fahnen, dazu 150 Münzen Eintritt je Stufe und Spiel' },
    { id: 'ziele', name: 'Große Ziele', text: 'Die Münzziele im Tor werden größer' },
    { id: 'kraft', name: 'Kraftraum', text: 'Deine Spieler werden langsamer müde' },
    { id: 'press', name: 'Pressing', text: 'Dein Angriff auf den Ball klappt öfter und ist schneller wieder bereit' },
    { id: 'zeit', name: 'Ruhiger Blick', text: 'Im normalen Modus hält die Zeitlupe beim Zeichnen eine Sekunde länger' },
  ];
  SUT.CLUB_PRICE = [1000, 2500, 5000, 10000, 20000];

  // ---------- Münzen ----------
  // Abrechnung nach dem Spiel als Liste von Zeilen. Die Ziele im Tor werden schon im Spiel ausgezahlt.
  SUT.matchPay = function ({ result, goals, against, strength, streak = 0, club = {} }) {
    const rows = [], add = (text, coins) => coins && rows.push({ text, coins }), win = result === 0;
    add(win ? L('Sieg') : result === 1 ? L('Antrittsgeld') : L('Unentschieden'), win ? 1000 : result === 1 ? 300 : 600);
    const n = Math.min(10, goals); add(n === 1 ? L`${n} Tor` : L`${n} Tore`, n * 200);
    if (win) { add(L`Gegner mit Stärke ${strength}`, strength * 200); if (!against) add(L('Ohne Gegentor'), 500); if (streak > 1) add(L`${streak} Siege in Folge`, 250 * (Math.min(streak, 5) - 1)); }
    add(L('Eintritt im Stadion'), 150 * (club.stadion || 0));
    add(L('Sponsor'), Math.round((rows.reduce((s, r) => s + r.coins, 0) * (club.sponsor || 0)) / 100) * 10);
    return rows;
  };
  SUT.CUP_PRIZE = [1000, 1500, 2500, 8000]; // für jede gewonnene Runde
  SUT.GIFT = 1000; // Geschenk, einmal am Tag

  // Wetter: ball = Tempo flacher Pässe, roll = Bremsen auf dem Rasen, run = Lauftempo, grip = wie sicher Torhüter festhalten
  SUT.WEATHER = [
    { id: 'abend', name: 'Abendsonne', ball: 1, roll: 1, run: 1, grip: 1, text: '' },
    { id: 'tag', name: 'Mittag', ball: 1, roll: 1, run: 1, grip: 1, text: '' },
    { id: 'nacht', name: 'Flutlicht', ball: 1, roll: 1, run: 1, grip: 1, text: '' },
    { id: 'regen', name: 'Regen', ball: 1.16, roll: 0.62, run: 1, grip: 0.45, text: 'Nasser Rasen: Der Ball ist schneller und rutscht dem Torwart leichter weg.' },
    { id: 'schnee', name: 'Schnee', ball: 0.88, roll: 1.9, run: 0.95, grip: 0.8, text: 'Im Schnee rollt der Ball langsamer, und alle laufen etwas schwerer.' },
  ];
  SUT.weather = (id) => SUT.WEATHER.find((w) => w.id === id) || SUT.WEATHER[0];
  SUT.randomWeather = (rand = Math.random) => ['abend', 'abend', 'tag', 'tag', 'nacht', 'nacht', 'regen', 'regen', 'schnee'][Math.floor(rand() * 9)];

  SUT.HAIR_COLORS = ['#1d1512', '#4a2c17', '#8a5528', '#d9a441', '#f0dc9a', '#b5381c', '#8d949c', '#f4f4f0', '#1f6fe0', '#e23a8e', '#25a45a', '#7a3fd0'];
  SUT.SKINS = ['#f6d3b5', '#e9b88f', '#c98d5e', '#a06a40', '#74482b', '#4d2f1e'];

  SUT.COLORS = ['#ffffff', '#15181b', '#d81e2c', '#ff6a13', '#ffc91f', '#8fd12b', '#12824a', '#17b3b0', '#58b7f2', '#1f56d8', '#152a63', '#6d2fb5', '#e8478f', '#7a1430', '#8b5a2b', '#a9b1b8'];

  SUT.KITS = [
    { id: 'uni', name: 'Einfarbig' }, { id: 'streifen', name: 'Streifen' }, { id: 'nadel', name: 'Nadelstreifen' },
    { id: 'ringe', name: 'Ringe' }, { id: 'haelften', name: 'Hälften' }, { id: 'schaerpe', name: 'Schärpe' },
    { id: 'karo', name: 'Karo' }, { id: 'verlauf', name: 'Verlauf' }, { id: 'zacken', name: 'Zacken' },
    { id: 'brust', name: 'Brustring' }, { id: 'kreuz', name: 'Kreuz' }, { id: 'punkte', name: 'Punkte' },
  ];
  SUT.CREST_SHAPES = [
    { id: 'schild', name: 'Schild' }, { id: 'kreis', name: 'Kreis' }, { id: 'spitz', name: 'Spitzschild' },
    { id: 'raute', name: 'Raute' }, { id: 'sechs', name: 'Sechseck' }, { id: 'banner', name: 'Banner' },
  ];
  SUT.CREST_PATTERNS = [
    { id: 'uni', name: 'Einfarbig' }, { id: 'halb', name: 'Geteilt' }, { id: 'streifen', name: 'Streifen' },
    { id: 'schraeg', name: 'Schräg' }, { id: 'viertel', name: 'Geviert' }, { id: 'balken', name: 'Balken' },
  ];
  SUT.CREST_SYMBOLS = [
    { id: 'stern', name: 'Stern' }, { id: 'blitz', name: 'Blitz' }, { id: 'krone', name: 'Krone' }, { id: 'ball', name: 'Ball' },
    { id: 'flamme', name: 'Flamme' }, { id: 'berg', name: 'Berge' }, { id: 'anker', name: 'Anker' }, { id: 'herz', name: 'Herz' },
    { id: 'text', name: 'Kürzel' },
  ];

  SUT.BALLS = [
    { id: 'klassik', name: 'Klassiker' }, { id: 'winter', name: 'Winterball' }, { id: 'sterne', name: 'Sternenball' },
    { id: 'wirbel', name: 'Wirbel' }, { id: 'feuer', name: 'Feuerball' }, { id: 'melone', name: 'Melone' },
    { id: 'erde', name: 'Weltkugel' }, { id: 'gold', name: 'Goldball' }, { id: 'kaese', name: 'Käse' }, { id: 'auge', name: 'Glubschauge' },
  ];

  const T = (id, name, short, strength, shape, pattern, symbol, design, c1, c2, shorts, socks) => ({
    id, name, short, strength,
    crest: { shape, pattern, symbol, c1, c2, cs: c1 === '#ffffff' || c1 === '#ffc91f' ? '#15181b' : '#ffffff' },
    kit: { design, c1, c2, shorts, socks },
  });
  // Alle Vereine sind frei erfunden.
  SUT.TEAMS = [
    T('harfen', 'Harfenfelder SV', 'HAR', 1, 'kreis', 'halb', 'herz', 'haelften', '#e8478f', '#ffffff', '#ffffff', '#e8478f'),
    T('polar', 'Polar Kickers', 'POL', 1, 'sechs', 'uni', 'berg', 'brust', '#58b7f2', '#ffffff', '#ffffff', '#58b7f2'),
    T('laguna', 'Inter Laguna', 'LAG', 1, 'banner', 'balken', 'anker', 'ringe', '#17b3b0', '#ffffff', '#152a63', '#17b3b0'),
    T('kometen', 'Kometen 09', 'K09', 2, 'kreis', 'schraeg', 'stern', 'schaerpe', '#152a63', '#ffc91f', '#152a63', '#ffc91f'),
    T('waldau', 'Wölfe Waldau', 'WAL', 2, 'schild', 'viertel', 'berg', 'karo', '#12824a', '#ffffff', '#ffffff', '#12824a'),
    T('hafen', 'Union Hafenstadt', 'UHS', 2, 'spitz', 'streifen', 'anker', 'streifen', '#1f56d8', '#ffffff', '#1f56d8', '#ffffff'),
    T('savanne', 'Savanna Lions', 'SAV', 3, 'schild', 'halb', 'krone', 'zacken', '#ffc91f', '#8b5a2b', '#8b5a2b', '#ffc91f'),
    T('sakura', 'Sakura Stars', 'SAK', 3, 'kreis', 'uni', 'stern', 'punkte', '#ffffff', '#e8478f', '#15181b', '#ffffff'),
    T('sturm', 'SV Sturmwind', 'SVS', 3, 'raute', 'uni', 'blitz', 'nadel', '#a9b1b8', '#15181b', '#15181b', '#a9b1b8'),
    T('samba', 'Samba Verde', 'SAM', 3, 'sechs', 'schraeg', 'ball', 'verlauf', '#8fd12b', '#ffc91f', '#1f56d8', '#ffffff'),
    T('donner', 'FC Donnerberg', 'FCD', 4, 'spitz', 'halb', 'blitz', 'haelften', '#6d2fb5', '#ffc91f', '#6d2fb5', '#6d2fb5'),
    T('fuego', 'Atlético Fuego', 'FUE', 4, 'schild', 'streifen', 'flamme', 'streifen', '#d81e2c', '#ffffff', '#1f56d8', '#d81e2c'),
    T('azur', 'Olympique Azur', 'AZU', 4, 'kreis', 'balken', 'krone', 'kreuz', '#58b7f2', '#152a63', '#152a63', '#58b7f2'),
    T('drachen', 'Dynamo Drachental', 'DYN', 5, 'raute', 'schraeg', 'flamme', 'zacken', '#7a1430', '#ff6a13', '#15181b', '#7a1430'),
    T('vulkan', 'Vulkan City', 'VUL', 5, 'spitz', 'uni', 'berg', 'verlauf', '#15181b', '#d81e2c', '#15181b', '#15181b'),
    T('esmeralda', 'Real Esmeralda', 'ESM', 5, 'schild', 'viertel', 'krone', 'uni', '#ffffff', '#12824a', '#ffffff', '#ffffff'),
  ];
  SUT.teamById = (id) => SUT.TEAMS.find((t) => t.id === id);
  SUT.ROUNDS = ['Achtelfinale', 'Viertelfinale', 'Halbfinale', 'Finale'];

  // Positionen: 7 auf dem Platz, 5 auf der Bank
  SUT.ROLES = ['Tor', 'Abwehr links', 'Abwehr rechts', 'Flügel links', 'Mitte', 'Flügel rechts', 'Sturm', 'Tor', 'Abwehr', 'Mitte', 'Flügel', 'Sturm'];
  SUT.NUMBERS = [1, 3, 4, 11, 8, 7, 9, 12, 5, 6, 17, 10];
  const S = (speed, shot, pass, def, stamina) => ({ speed, shot, pass, def, stamina });
  SUT.BASE_STATS = [
    S(55, 40, 60, 84, 90), S(66, 48, 62, 74, 72), S(64, 50, 60, 76, 70), S(78, 64, 68, 52, 64), S(66, 66, 78, 64, 76), S(80, 66, 66, 50, 62), S(74, 80, 60, 40, 62),
    S(52, 38, 58, 66, 90), S(68, 46, 62, 72, 74), S(68, 64, 76, 62, 74), S(82, 62, 66, 48, 66), S(76, 76, 62, 42, 66),
  ];
  [40, 55, 55, 74, 72, 76, 66, 40, 55, 68, 78, 64].forEach((d, i) => (SUT.BASE_STATS[i].drib = d));
  const NAMES = ['Milo', 'Jonas', 'Emre', 'Noah', 'Luca', 'Samu', 'Leo', 'Ben', 'Tariq', 'Finn', 'Kofi', 'Matteo'];
  const START_SKIN = [0, 1, 2, 4, 1, 3, 0, 0, 3, 0, 5, 1];
  const START_HC = [2, 1, 0, 0, 1, 0, 3, 5, 0, 4, 0, 1];

  function prng(seed) {
    let a = seed >>> 0;
    return () => {
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  SUT.prng = prng;

  const OPP_NAMES = ['Adler', 'Bruno', 'Cem', 'Dario', 'Elio', 'Falk', 'Goran', 'Hugo', 'Ivo', 'Jamal', 'Kaito', 'Lino', 'Marek', 'Nuri', 'Oskar', 'Pavel', 'Quinn', 'Rafa', 'Sven', 'Tiago', 'Umar', 'Vito', 'Wim', 'Yannik', 'Zeki'];
  SUT.opponentSquad = function (team) {
    const r = prng(team.id.split('').reduce((s, c) => s * 31 + c.charCodeAt(0), 7));
    const names = OPP_NAMES.slice().sort(() => r() - 0.5);
    const styles = SUT.HAIR.slice(0, 9 + team.strength);
    const d = -13 + team.strength * 3;
    return SUT.BASE_STATS.map((b, i) => {
      const st = {};
      for (const k of ['speed', 'shot', 'pass', 'def', 'stamina']) st[k] = Math.max(25, Math.min(97, Math.round(b[k] + d + (r() - 0.5) * 8)));
      st.drib = Math.max(25, Math.min(97, b.drib + d));
      return { name: names[i], number: SUT.NUMBERS[i], role: SUT.ROLES[i], hair: styles[Math.floor(r() * styles.length)].id, hairColor: SUT.HAIR_COLORS[Math.floor(r() * 7)], skin: SUT.SKINS[Math.floor(r() * 6)], cheer: SUT.GEAR.cheer[(i * 5 + team.strength) % 7].id, ...st };
    });
  };

  SUT.mySquad = (save) => save.players.map((p, i) => {
    const st = { ...SUT.BASE_STATS[i] };
    for (const [k] of SUT.trainable(i)) st[k] += ((p.up || {})[k] || 0) * SUT.TRAIN_STEP;
    return { ...p, number: SUT.NUMBERS[i], role: SUT.ROLES[i], ...st, boots: SUT.gear('boots', save.look.boots).c, gloves: SUT.gear('gloves', save.look.gloves).c, cheer: save.look.cheer };
  });

  SUT.newSave = () => ({
    v: 1, rev: 0, coins: 0, setup: false, sound: true,
    team: {
      name: 'Meine Elf', short: 'ELF',
      crest: { shape: 'schild', pattern: 'halb', symbol: 'stern', c1: '#d81e2c', c2: '#152a63', cs: '#ffffff' },
      kit: { design: 'streifen', c1: '#d81e2c', c2: '#ffffff', shorts: '#ffffff', socks: '#d81e2c' },
    },
    ball: 'klassik',
    owned: ['kurz', 'glatze'],
    players: NAMES.map((name, i) => ({ name, figur: 'm', hair: i === 9 ? 'glatze' : 'kurz', hairColor: SUT.HAIR_COLORS[START_HC[i]], skin: SUT.SKINS[START_SKIN[i]], up: Object.fromEntries(SUT.trainable(i).map(([k]) => [k, 0])) })),
    look: { cheer: 'sprung', boots: 'bunt', gloves: 'weiss', trail: 'kreide' }, gear: [], club: Object.fromEntries(SUT.CLUB.map((c) => [c.id, 0])), easy: false, gift: '', replay: true, weather: 'zufall', duel: ['Spieler 1', 'Spieler 2'], daily: null, league: null,
    stats: { played: 0, wins: 0, draws: 0, losses: 0, goals: 0, targets: 0, titles: 0, leagues: 0, days: 0, streak: 0, drills: 0 },
    total: {}, best: { streak: 0, level: 0, drill: 0 }, awards: {}, // Zähler fürs ganze Spielerleben, Rekorde und abgeholte Erfolge
    cup: null,
  });

  // Fehlende Felder aus älteren Spielständen ergänzen
  SUT.fixSave = function (s) {
    const d = SUT.newSave();
    if (!s || typeof s !== 'object' || s.v !== 1) return d;
    const out = { ...d, ...s, stats: { ...d.stats, ...s.stats } };
    out.team = { ...d.team, ...s.team, crest: { ...d.team.crest, ...(s.team || {}).crest }, kit: { ...d.team.kit, ...(s.team || {}).kit } };
    out.players = d.players.map((p, i) => ({ ...p, ...((s.players || [])[i] || {}) }));
    out.owned = Array.from(new Set([...d.owned, ...(Array.isArray(s.owned) ? s.owned.filter((x) => typeof x === 'string') : [])]));
    out.look = { ...d.look, ...s.look };
    for (const k in SUT.GEAR) out.look[k] = SUT.gear(k, out.look[k]).id;
    out.gear = Array.isArray(s.gear) ? s.gear.filter((x) => typeof x === 'string') : [];
    out.players.forEach((p, i) => { const up = {}; for (const [k] of SUT.trainable(i)) up[k] = Math.max(0, Math.min(SUT.TRAIN_PRICE.length, Math.floor(Number((p.up || {})[k]) || 0))); p.up = up; });
    out.club = Object.fromEntries(SUT.CLUB.map((c) => [c.id, Math.max(0, Math.min(SUT.CLUB_PRICE.length, Math.floor(Number((s.club || {})[c.id]) || 0)))]));
    out.easy = s.easy === true;
    out.duel = [0, 1].map((i) => String((Array.isArray(s.duel) && s.duel[i]) || d.duel[i]).slice(0, 12));
    if (!(s.league && Array.isArray(s.league.teams) && s.league.teams.length === 8 && Array.isArray(s.league.results) && SUT.LEAGUES[s.league.level])) out.league = null;
    if (!(s.daily && Array.isArray(s.daily.ids) && Array.isArray(s.daily.n))) out.daily = null;
    if (out.daily && !(out.daily.ids.length === 3 && out.daily.ids.every((id) => SUT.TASKS.some((t) => t.id === id)))) out.daily = null;
    const known = (id) => id === 'me' || !!SUT.teamById(id);
    if (out.league && !(out.league.teams.every(known) && (out.league.state === 'done' || (out.league.round >= 0 && out.league.round < 7)))) out.league = null;
    const c = out.cup; if (!(c && Array.isArray(c.rounds) && Array.isArray(c.results) && Array.isArray(c.rounds[c.round]) && c.rounds.every((r) => Array.isArray(r) && r.every(known)) && ['running', 'won', 'out'].includes(c.state))) out.cup = null;
    if (!SUT.BALLS.some((b) => b.id === out.ball)) out.ball = d.ball;
    out.players.forEach((p, i) => { if (!SUT.HAIR.some((h) => h.id === p.hair)) p.hair = d.players[i].hair; if (p.figur !== 'w') p.figur = 'm'; p.name = String(p.name || d.players[i].name).slice(0, 12); });
    for (const k in d.stats) out.stats[k] = Math.max(0, Math.floor(Number(out.stats[k]) || 0));
    // Ältere Spielstände: Was schon gezählt wurde, zählt für die Erfolge mit
    const n = (x) => Math.max(0, Math.floor(Number(x) || 0)), T = s.total && typeof s.total === 'object' ? s.total : { win: out.stats.wins, goal: out.stats.goals, ring: out.stats.targets };
    out.total = Object.fromEntries(Object.entries(T).map(([k, v]) => [k, n(v)]));
    out.best = Object.fromEntries(Object.keys(d.best).map((k) => [k, n((s.best || {})[k])]));
    out.best.streak = Math.max(out.best.streak, out.stats.streak); if (out.league) out.best.level = Math.max(out.best.level, out.league.level);
    out.awards = Object.fromEntries(SUT.AWARDS.map((a) => [a.id, Math.min(3, n((s.awards || {})[a.id]))]));
    out.coins = Math.max(0, Math.floor(Number(s.coins) || 0));
    return out;
  };

  // ---------- Turnier: 16 Mannschaften, K.-o.-Runden ----------
  // Platz 0 ist immer die eigene Mannschaft, die Gegner werden zugelost und von Runde zu Runde stärker.
  SUT.newCup = function (rand = Math.random) {
    const sorted = SUT.TEAMS.map((t) => [t.strength + rand() * 2.2, t.id]).sort((a, b) => a[0] - b[0]).map((x) => x[1]).slice(0, 16);
    sorted.splice(Math.floor(rand() * 10), 1); // 16 Vereine im Topf, 15 Plätze frei
    return { round: 0, state: 'running', rounds: [['me', ...sorted]], results: [] };
  };
  // Nächster Gegner im laufenden Turnier
  SUT.cupOpponent = (cup) => cup.rounds[cup.round][1];
  // Trägt das eigene Ergebnis ein und lost die übrigen Spiele der Runde aus.
  SUT.cupAdvance = function (cup, myScore, oppScore, pens, won, rand = Math.random) {
    const slots = cup.rounds[cup.round], res = [], next = [];
    for (let i = 0; i < slots.length; i += 2) {
      if (i === 0) {
        res.push({ a: slots[0], b: slots[1], sa: myScore, sb: oppScore, pens: pens || null, win: won ? 0 : 1 });
      } else {
        const A = SUT.teamById(slots[i]), B = SUT.teamById(slots[i + 1]), d = A.strength - B.strength;
        let sa = Math.max(0, Math.round(1.5 + d * 0.45 + (rand() - 0.5) * 3)), sb = Math.max(0, Math.round(1.5 - d * 0.45 + (rand() - 0.5) * 3)), p = null;
        if (sa === sb) p = rand() < 0.5 + d * 0.06 ? [5, 4] : [3, 4];
        res.push({ a: A.id, b: B.id, sa, sb, pens: p, win: (p ? p[0] > p[1] : sa > sb) ? 0 : 1 });
      }
      const m = res[res.length - 1];
      next.push(m.win === 0 ? m.a : m.b);
    }
    cup.results.push(res);
    if (!won) cup.state = 'out';
    else if (next.length === 1) cup.state = 'won';
    else { cup.rounds.push(next); cup.round++; }
    return cup;
  };

  // ---------- Liga: 8 Mannschaften, jeder einmal gegen jeden ----------
  SUT.LEAGUES = ['Kreisliga', 'Bezirksliga', 'Landesliga', '2. Liga', '1. Liga'];
  SUT.LEAGUE_PRIZE = [5000, 3000, 1000];
  SUT.newLeague = function (level = 0, season = 1, rand = Math.random) {
    const near = SUT.TEAMS.map((t) => [Math.abs(t.strength - level - 1) + rand() * 0.9, t.id]).sort((a, b) => a[0] - b[0]).slice(0, 7).map((x) => x[1]);
    return { level, season, round: 0, state: 'running', teams: ['me', ...near.sort(() => rand() - 0.5)], results: [] };
  };
  // Spielplan: einer bleibt stehen, die anderen rücken jede Runde einen Platz weiter
  SUT.leagueRound = function (lg, round) {
    const r = lg.teams.slice(1), k = round % 7, o = [lg.teams[0], ...r.slice(k), ...r.slice(0, k)];
    return [0, 1, 2, 3].map((i) => [o[i], o[7 - i]]);
  };
  SUT.leagueOpponent = (lg) => SUT.leagueRound(lg, lg.round)[0][1];
  SUT.leagueTable = function (lg) {
    const t = Object.fromEntries(lg.teams.map((id) => [id, { id, played: 0, win: 0, draw: 0, lost: 0, plus: 0, minus: 0, points: 0 }]));
    for (const m of lg.results.flat()) for (const [a, x, y] of [[t[m.a], m.sa, m.sb], [t[m.b], m.sb, m.sa]]) { a.played++; a.plus += x; a.minus += y; a[x > y ? 'win' : x < y ? 'lost' : 'draw']++; a.points += x > y ? 3 : x === y ? 1 : 0; }
    return Object.values(t).sort((a, b) => b.points - a.points || b.plus - b.minus - (a.plus - a.minus) || b.plus - a.plus || lg.teams.indexOf(a.id) - lg.teams.indexOf(b.id));
  };
  SUT.leagueAdvance = function (lg, my, opp, rand = Math.random) {
    lg.results.push(SUT.leagueRound(lg, lg.round).map(([a, b], i) => {
      if (i === 0) return { a, b, sa: my, sb: opp };
      const d = SUT.teamById(a).strength - SUT.teamById(b).strength, g = (k) => Math.max(0, Math.round(1.4 + k * 0.45 + (rand() - 0.5) * 3.4));
      return { a, b, sa: g(d), sb: g(-d) };
    }));
    if (++lg.round === 7) { lg.state = 'done'; lg.place = SUT.leagueTable(lg).findIndex((x) => x.id === 'me') + 1; }
    return lg;
  };
  // Plätze 1 und 2 steigen auf, 7 und 8 steigen ab
  SUT.leagueNext = (lg) => Math.max(0, Math.min(SUT.LEAGUES.length - 1, lg.level + (lg.place <= 2 ? 1 : lg.place >= 7 ? -1 : 0)));

  // ---------- Tagesaufgaben: drei am Tag, für alle dieselben ----------
  // key = Zähler, der im Spiel hochläuft (siehe app.js)
  SUT.TASKS = [
    { id: 'sieg', key: 'win', n: 1, coins: 1000, text: 'Gewinne ein Spiel' }, { id: 'tore', key: 'goal', n: 3, coins: 800, text: 'Schieße 3 Tore' },
    { id: 'ziele', key: 'ring', n: 2, coins: 1000, text: 'Triff 2 Ziele im Tor' }, { id: 'gold', key: 'gold', n: 1, coins: 1400, text: 'Triff das goldene Ziel' },
    { id: 'flanke', key: 'cross', n: 1, coins: 1600, text: 'Triff nach einer Flanke' }, { id: 'freistoss', key: 'free', n: 1, coins: 2400, text: 'Triff mit einem Freistoß' },
    { id: 'zunull', key: 'clean', n: 1, coins: 1800, text: 'Gewinne ohne Gegentor' }, { id: 'wechsel', key: 'sub', n: 3, coins: 600, text: 'Wechsle 3 Spieler ein' },
    { id: 'wetter', key: 'wet', n: 1, coins: 1400, text: 'Gewinne bei Regen oder Schnee' }, { id: 'paesse', key: 'pass', n: 25, coins: 800, text: 'Spiele 25 Pässe zum Mitspieler' },
    { id: 'ballklau', key: 'steal', n: 6, coins: 800, text: 'Nimm dem Gegner 6-mal den Ball ab' }, { id: 'fern', key: 'far', n: 1, coins: 1800, text: 'Triff aus mehr als 18 Metern' },
    { id: 'feuer', key: 'fire', n: 1, coins: 1600, text: 'Triff mit einem Feuerschuss' },
  ];
  // ---------- Erfolge: je drei Stufen, die Münzen holt man im Vereinsheim ab ----------
  const tot = (k) => (s) => s.total[k] || 0, A = (id, name, text, steps, val) => ({ id, name, text, steps, val });
  SUT.AWARD_COINS = [500, 1500, 5000];
  SUT.MEDALS = ['Bronze', 'Silber', 'Gold'];
  SUT.AWARDS = [
    A('siege', 'Siegertyp', 'Spiele gewinnen', [3, 25, 100], tot('win')),
    A('tore', 'Albtraum der Netzflicker', 'Tore schießen', [10, 75, 300], tot('goal')),
    A('serie', 'Nicht zu bremsen', 'Siege in Folge', [3, 6, 12], (s) => s.best.streak),
    A('ziele', 'Adlerauge', 'Ziele im Tor treffen', [5, 40, 150], tot('ring')),
    A('gold', 'Goldgräber', 'Goldene Ziele treffen', [1, 10, 40], tot('gold')),
    A('feuer', 'Grillmeister', 'Mit dem Feuerschuss treffen', [1, 10, 40], tot('fire')),
    A('flanke', 'Kopfball-Ungeheuer', 'Nach einer Flanke treffen', [1, 10, 40], tot('cross')),
    A('freistoss', 'Welche Mauer?', 'Mit einem Freistoß treffen', [1, 5, 20], tot('free')),
    A('fern', 'Post aus der Ferne', 'Aus mehr als 18 Metern treffen', [1, 10, 40], tot('far')),
    A('paesse', 'Briefträger', 'Pässe beim Mitspieler abgeben', [100, 1000, 4000], tot('pass')),
    A('ballklau', 'Balldieb, ganz legal', 'Dem Gegner den Ball abnehmen', [20, 150, 600], tot('steal')),
    A('zunull', 'Zu wie ein Gurkenglas', 'Ohne Gegentor gewinnen', [1, 10, 40], tot('clean')),
    A('wetter', 'Wetterfrosch', 'Bei Regen oder Schnee gewinnen', [1, 10, 30], tot('wet')),
    A('pokal', 'Vitrine zu klein', 'Pokale gewinnen', [1, 3, 10], (s) => s.stats.titles),
    A('aufstieg', 'Fahrstuhl nach oben', 'Ligen aufsteigen', [1, 2, 4], (s) => s.best.level),
    A('meister', 'Konfetti im Haar', 'Meister werden', [1, 3, 10], (s) => s.stats.leagues),
    A('zielschiessen', 'Zielwasser getrunken', 'Punkte beim Zielschießen', [2000, 4000, 7000], (s) => s.best.drill),
    A('fleiss', 'Fleißiges Bienchen', 'Tage mit allen drei Aufgaben', [1, 7, 30], (s) => s.stats.days),
    A('shop', 'Kleiderschrank klemmt', 'Sachen aus dem Shop besitzen', [3, 12, 30], (s) => s.owned.length - 2 + s.gear.length),
    A('ente', 'Entenflüsterer', 'Enten auf dem Rasen antippen', [1, 5, 15], tot('duck')),
  ];
  SUT.AWARDS.at(-1).hidden = true; // steht erst in der Liste, wenn die erste Ente angetippt wurde
  // Stand eines Erfolgs: value, erreichte Stufen (0 bis 3), schon abgeholte, nächste Marke
  SUT.award = function (save, a) {
    const value = a.val(save) || 0, reached = a.steps.filter((n) => value >= n).length, got = save.awards[a.id] || 0;
    return { value, reached, got, open: reached > got, goal: a.steps[Math.min(2, got)] };
  };
  SUT.awardsOpen = (save) => SUT.AWARDS.filter((a) => SUT.award(save, a).open).length;
  // Holt die nächste Stufe ab und gibt die Münzen zurück
  SUT.awardClaim = function (save, id) {
    const a = SUT.AWARDS.find((x) => x.id === id); if (!a || !SUT.award(save, a).open) return 0;
    const c = SUT.AWARD_COINS[save.awards[id] || 0]; save.awards[id] = (save.awards[id] || 0) + 1; save.coins += c; return c;
  };

  // ---------- Zielschießen: zehn Bälle, Punkte für Ziele ----------
  SUT.DRILL_STARS = [2000, 4000, 7000];
  SUT.drillStars = (p) => SUT.DRILL_STARS.filter((n) => p >= n).length;
  SUT.drillCoins = (p) => Math.round(p / 50) * 10;
  SUT.today = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  SUT.dailyFor = function (day) {
    const r = prng(day.split('').reduce((s, c) => (Math.imul(s, 31) + c.charCodeAt(0)) | 0, 17)), pool = SUT.TASKS.slice(), ids = [];
    while (ids.length < 3) ids.push(pool.splice(Math.floor(r() * pool.length), 1)[0].id);
    return { day, ids, n: [0, 0, 0] };
  };
  // Zählt weiter und gibt die Aufgaben zurück, die gerade fertig geworden sind
  SUT.dailyCount = function (daily, key, k = 1) {
    const done = [];
    daily.ids.forEach((id, i) => { const t = SUT.TASKS.find((x) => x.id === id); if (!t || t.key !== key || daily.n[i] >= t.n) return; daily.n[i] = Math.min(t.n, daily.n[i] + k); if (daily.n[i] >= t.n) done.push(t); });
    return done;
  };
  SUT.setLang(SUT.lang); // Namen in der gewählten Sprache
})(typeof window !== 'undefined' ? window : globalThis);
