// Der Kommentator: Sprüche im Spiel und die Schlagzeile danach.
(function (root) {
  const SUT = (root.SUT = root.SUT || {});
  const W = (SUT.WITZE = {
    tor: ['Das Netz hat sich erschrocken!', 'Bitte mitschreiben, so geht das!', 'Die Tauben auf dem Dach klatschen', 'Der Ball wollte unbedingt ins Warme', 'Da wackelt sogar die Bratwurst!', 'Oma ist vom Sofa gesprungen!', 'Das hätte der Ball allein nie geschafft', 'Der Torwart sucht noch', 'So schön, das Gras steht auf!', 'Ein Tor wie ein Stück Kuchen', 'Ganz ehrlich: So war das geplant', 'Die Eckfahne winkt vor Freude'],
    gegentor: ['Nicht schlimm, Tore wachsen nach', 'Kurz schütteln, weiter geht’s', 'Der Ball hat sich bestimmt verlaufen', 'Zählt das? Ja. Schade', 'Jetzt erst recht!', 'Psst, das holen wir wieder auf', 'Das war nur, damit es spannend bleibt'],
    feuer: ['Vorsicht, heiß!', 'Die Feuerwehr ist schon unterwegs', 'Das Netz riecht nach Grillabend', 'Bitte nicht anfassen, der Ball glüht!'],
    gehaltenVonUns: ['{n} hat heimlich acht Arme', 'Da kommt nicht mal Pudding durch', 'Der Ball darf kurz kuscheln', 'Abgeholt und eingepackt!', '{n} war schneller als die Zeitlupe'],
    gehaltenVonDenen: ['Hat da jemand Kleber am Handschuh?', 'Der stand da bestimmt nur zufällig', 'Eine Krake im Tor, ist das erlaubt?', 'Unverschämt gut gehalten'],
    pfosten: ['Der Pfosten sagt: Aua', 'Pling! Das war Musik', 'Wer hat das Tor so schmal gebaut?', 'Der Pfosten möchte jetzt auch ein Trikot', 'Ein Zentimeter! Höchstens!'],
    vorbei: ['Schöne Grüße an Reihe sieben', 'Der Ball wollte Popcorn holen', 'Die Bande hatte Angst', 'Das Tor ist kurz ausgewichen', 'Nah dran zählt leider nur beim Boule'],
    foul: ['Das war der Fuß, nicht der Ball!', 'Im Bus entschuldigt man sich dafür', 'Der Rasen fand das auch nicht nett'],
    halbzeit: ['Zeit für Apfelschorle', 'Alle einmal Schuhe zubinden!', 'Der Ball braucht ein Nickerchen', 'Der Rasen wird kurz gekämmt'],
    anpfiff: ['Die Würstchen sind heiß!', 'Der Rasen wurde frisch gekämmt', 'Der Ball ist rund, wir haben nachgemessen', 'Bitte keine Enten füttern', 'Alle da? Sogar der Ball!', 'Die Eckfahnen stehen stramm'],
    regen: ['Gummistiefel waren leider ausverkauft', 'Gutes Wetter für Frösche', 'Heute wird auch der Ball geduscht'],
    schnee: ['Der Schneemann ist Ersatztorwart', 'Der Ball trägt heute Mütze', 'Bitte keine Schneebälle verwechseln'],
    einwurf: ['Der Ball wollte kurz an die Luft', 'Hände erlaubt, nur kurz!', 'Der Ball war im Aus einkaufen'],
    ente: ['Ententor! Zählt leider nicht', 'Ohne Spielerpass, aber mit Stil', 'Sie haben ihr Brot selbst dabei', 'Die Kleinste will Kapitänin werden', 'Im Gänsemarsch, obwohl sie Enten sind'],
    gold: ['Das Ziel hat Kopfschmerzen', 'Mitten ins Goldige!', 'Zahnstocher trifft Erbse!'],
    ziel: ['Bitte ein Eis für diesen Fuß', 'Getroffen! Das Ziel gibt es zu', 'Der Ball hat ein Navi', 'Sitzt, passt, wackelt'],
    nurTor: ['Drin ist drin', 'Das Ziel war schüchtern', 'Knapp am Ziel, mitten im Tor'],
    daneben: ['Der nächste Ball ist klüger', 'Der Ball hatte andere Pläne', 'Das Ziel lacht, aber nur leise', 'Aufwärmen gehört dazu'],
    abbruch: ['Der Busfahrer wartet schon', 'Der Ball guckt ganz traurig', 'Wer löscht dann das Flutlicht?', 'Die Würstchen sind aber noch warm'],
  });
  const bag = {};
  // Zufällig, aber erst wieder von vorn, wenn alle einmal dran waren
  SUT.witz = function (key, name = '') {
    const all = SUT.lang === 'en' ? SUT.WITZE_EN : W, id = SUT.lang + key; if (!all[key]) return '';
    if (!bag[id] || !bag[id].length) bag[id] = all[key].map((t) => [Math.random(), t]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
    return bag[id].pop().replace('{n}', name);
  };

  // Schlagzeile im „Rasenblatt“. r: Ergebnis 0 Sieg, 1 Niederlage, -1 unentschieden
  SUT.schlagzeile = function ({ r, a, b, me, opp, pens, title, champion, posts = 0, saves = 0, wx = '', ducks = false, fire = 0, star = '' }, rand = Math.random) {
    const L = SUT.L, out = [], add = (...x) => out.push(...x);
    // Meist schreibt das Blatt sachlich, nur ab und zu kann es sich nicht zurückhalten
    if (rand() < 0.6) {
      if (title) add(L`${me} holt den Pokal`, L('Der Pokal hat ein neues Zuhause'));
      else if (champion) add(L`${me} ist Meister`, L('Eine Saison zum Einrahmen'));
      else if (pens) add(r === 0 ? L`${me} gewinnt im Elfmeterschießen` : L`${opp} hat vom Punkt das bessere Ende`);
      else if (r === 0) add(a - b >= 3 ? L`Klare Sache: ${me} lässt ${opp} keine Chance` : a - b === 1 ? L`Knapper Sieg für ${me}` : L`Verdienter Sieg für ${me}`, star ? L`${star} macht den Unterschied` : L`Starker Auftritt von ${me}`);
      else if (r === 1) add(b - a >= 3 ? L`${opp} war heute zu stark` : L`${me} unterliegt ${opp}`, L`Kopf hoch, ${me}: Das nächste Spiel kommt bestimmt`);
      else add(a ? L`${me} und ${opp} trennen sich ${a}:${b}` : L('Keine Tore, aber zwei starke Torhüter'), L('Ein Punkt für jeden'));
      return out[Math.floor(rand() * out.length)];
    }
    if (title) add(L('Pokal passt nicht in den Bus: Mannschaft läuft nach Hause'), L`${me} trinkt Apfelschorle aus dem Pokal`, L('Pokal gewonnen! Die Vitrine bekommt eine Vitrine'));
    else if (champion) add(L`${me} ist Meister! Konfetti bis Dienstag ausverkauft`, L('Meister! Auch die Eckfahne weint vor Glück'));
    else if (pens) add(r === 0 ? L('Elferkrimi! Im ganzen Stadion sind die Fingernägel weg') : L('Elferpech! Der Punkt lag heute irgendwie schief'), r === 0 ? L`Nerven wie Gummibärchen: ${me} gewinnt vom Punkt` : L('Vom Punkt verloren, aber sehr schön angelaufen'));
    else if (r === 0) {
      if (a - b >= 3) add(L`${a} Tore! Zuschauer bringen nächstes Mal Regenschirme mit`, L`${me} schießt ${opp} bis zum Würstchenstand`, L('Torhungrig! Das Netz bittet um eine Pause'));
      if (a - b === 1) add(L('Knapper als die letzte Portion Pommes'), L`Ein Tor mehr reicht: ${me} spart Kräfte`);
      if (!b) add(L('Hinten zu wie ein Gurkenglas'), L('Nicht mal der Wind kam am Torwart vorbei'));
      add(L`${me} gewinnt, und der Ball will ein Autogramm`, L`${opp} sucht noch den Ball`, star ? L`${star} unterschreibt sogar Bananen` : L`${me} gewinnt, Oma hat es gewusst`);
      if (fire) add(L('Feuerschuss! Grillmeister bewirbt sich als Trainer'));
    } else if (r === 1) {
      if (b - a >= 3) add(L('Torwart sagt: Das Tor war heute breiter als sonst'), L`${opp} trifft und trifft, ${me} hat dafür die schöneren Frisuren`);
      add(L('Verloren! Der Ball ist mit dem falschen Fuß aufgestanden'), L`${opp} gewinnt, ${me} bekommt die größere Pommes`, L('Pechtag: Sogar das Maskottchen stand im Abseits'), L`${me} verliert, übt aber schon wieder auf dem Parkplatz`);
    } else if (!a) add(L('Null Tore, aber wirklich schöner Rasen'), L('Der Ball war überall, nur nicht im Tor'));
    else add(L('Unentschieden: Der Ball konnte sich nicht entscheiden'), L`${a} Tore für jeden, das nennt man Teilen`, L('Beide gewinnen ein bisschen'));
    if (!title && !champion) {
      if (posts > 1) add(L`${posts}-mal Pfosten: Tischler bietet seine Hilfe an`);
      if (saves > 5) add(L`${saves} Paraden! Torwart zieht die Handschuhe nicht mehr aus`);
      if (ducks) add(L('Entenfamilie stürmt Spielfeld und bleibt ungeschlagen'));
      if (wx === 'schnee') add(L('Schneemann im Publikum feuert bis zum Schmelzen an'));
      if (wx === 'regen') add(L('Spiel im Regen: Ein Frosch stand lange frei'));
    }
    return out[Math.floor(rand() * out.length)];
  };
})(typeof window !== 'undefined' ? window : globalThis);
