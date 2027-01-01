// Deutsch oder Englisch. Der deutsche Text ist zugleich der Schlüssel, die englischen Texte stehen in englisch.js.
(function (root) {
  const SUT = (root.SUT = root.SUT || {}), KEY = 'lerex:lang', web = typeof document !== 'undefined'; // dieselbe Wahl gilt für die Auswahl auf lerex.org
  let wish = ''; if (web) try { wish = localStorage.getItem(KEY) || ''; } catch (e) { /* kein Speicher: dann wie der Browser */ }
  SUT.EN = {};
  SUT.lang = wish === 'de' || wish === 'en' ? wish : web && !/^de/i.test(navigator.language || 'de') ? 'en' : 'de';

  // L('Text') oder L`${n} Tore`. Im Wörterbuch heißt der zweite Schlüssel '{0} Tore'
  SUT.L = function (s, ...v) {
    const k = typeof s === 'string' ? s : s.reduce((a, b, i) => `${a}{${i - 1}}${b}`), hit = SUT.lang === 'en' && Object.prototype.hasOwnProperty.call(SUT.EN, k) ? SUT.EN[k] : k;
    return v.length ? hit.replace(/\{(\d)\}/g, (_, i) => v[i]) : hit;
  };

  // Listen aus daten.js: name und text gegen die passende Sprache tauschen, das deutsche Original bleibt daneben liegen
  const de = new Map();
  function swap(o, k) { if (typeof o[k] !== 'string') return; if (!de.has(o)) de.set(o, {}); const d = de.get(o); if (!(k in d)) d[k] = o[k]; o[k] = SUT.L(d[k]); }
  SUT.setLang = function (l, keep) {
    SUT.lang = l === 'en' ? 'en' : 'de';
    for (const list of [SUT.HAIR, ...Object.values(SUT.GEAR), SUT.CLUB, SUT.WEATHER, SUT.KITS, SUT.CREST_SHAPES, SUT.CREST_PATTERNS, SUT.CREST_SYMBOLS, SUT.BALLS, SUT.TASKS, SUT.AWARDS]) for (const x of list) { swap(x, 'name'); swap(x, 'text'); }
    for (const list of [SUT.ROUNDS, SUT.ROLES, SUT.LEAGUES, SUT.MEDALS]) list.forEach((_, i) => swap(list, i));
    if (!web) return;
    document.documentElement.lang = SUT.lang;
    if (keep) try { localStorage.setItem(KEY, SUT.lang); } catch (e) { /* privater Modus */ }
  };
  // Namen, die noch niemand geändert hat, wechseln mit
  SUT.langNames = function (save) {
    const own = (x, d) => (x === d || x === SUT.EN[d] ? SUT.L(d) : x);
    save.team.name = own(save.team.name, 'Meine Elf'); save.team.short = own(save.team.short, 'ELF'); save.duel = save.duel.map((x, i) => own(x, `Spieler ${i + 1}`));
  };
})(typeof window !== 'undefined' ? window : globalThis);
