// Stammdaten: Mannschaften, Frisuren, Bälle, Wappen, Trikots und der Spielstand.
(function (root) {
  const SUT = (root.SUT = root.SUT || {});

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
    { id: 'flammen', name: 'Flammenkopf', price: 60000, fixed: true },
    { id: 'regenbogen', name: 'Regenbogen-Iro', price: 80000, fixed: true },
    { id: 'krone', name: 'Goldkrone', price: 100000, fixed: true },
  ];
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
    { id: 'erde', name: 'Weltkugel' }, { id: 'gold', name: 'Goldball' },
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
      for (const k in b) st[k] = Math.max(25, Math.min(97, Math.round(b[k] + d + (r() - 0.5) * 8)));
      return { name: names[i], number: SUT.NUMBERS[i], role: SUT.ROLES[i], hair: styles[Math.floor(r() * styles.length)].id, hairColor: SUT.HAIR_COLORS[Math.floor(r() * 7)], skin: SUT.SKINS[Math.floor(r() * 6)], ...st };
    });
  };

  SUT.mySquad = (save) => save.players.map((p, i) => ({ ...p, number: SUT.NUMBERS[i], role: SUT.ROLES[i], ...SUT.BASE_STATS[i] }));

  SUT.newSave = () => ({
    v: 1, rev: 0, coins: 0, setup: false, sound: true,
    team: {
      name: 'Meine Elf', short: 'ELF',
      crest: { shape: 'schild', pattern: 'halb', symbol: 'stern', c1: '#d81e2c', c2: '#152a63', cs: '#ffffff' },
      kit: { design: 'streifen', c1: '#d81e2c', c2: '#ffffff', shorts: '#ffffff', socks: '#d81e2c' },
    },
    ball: 'klassik',
    owned: ['kurz', 'glatze'],
    players: NAMES.map((name, i) => ({ name, hair: i === 9 ? 'glatze' : 'kurz', hairColor: SUT.HAIR_COLORS[START_HC[i]], skin: SUT.SKINS[START_SKIN[i]] })),
    stats: { played: 0, wins: 0, draws: 0, losses: 0, goals: 0, targets: 0, titles: 0 },
    cup: null,
  });

  // Fehlende Felder aus älteren Spielständen ergänzen
  SUT.fixSave = function (s) {
    const d = SUT.newSave();
    if (!s || typeof s !== 'object' || s.v !== 1) return d;
    const out = { ...d, ...s, stats: { ...d.stats, ...s.stats } };
    out.team = { ...d.team, ...s.team, crest: { ...d.team.crest, ...(s.team || {}).crest }, kit: { ...d.team.kit, ...(s.team || {}).kit } };
    out.players = d.players.map((p, i) => ({ ...p, ...((s.players || [])[i] || {}) }));
    out.owned = Array.from(new Set([...d.owned, ...(s.owned || [])]));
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
})(typeof window !== 'undefined' ? window : globalThis);
