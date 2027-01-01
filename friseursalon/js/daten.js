// Kundschaft, Wunschfrisuren, Laden und Spielstand
(function () {
	const FS = globalThis.FS, { rng, clamp } = FS;

	const FARBEN = {
		schwarz: ['Schwarz', '#2b2430'], braun: ['Braun', '#6b3d24'], hellbraun: ['Hellbraun', '#a5713f'], blond: ['Blond', '#f2c95c'], rot: ['Kupferrot', '#cf5320'], grau: ['Silbergrau', '#b5b3bd'], weiss: ['Weißblond', '#f4eeda'],
		pink: ['Pink', '#ff4f9e'], blau: ['Blau', '#2b7cf0'], gruen: ['Grün', '#3fb84a'],
		lila: ['Lila', '#8b3fd0'], tuerkis: ['Türkis', '#17c3bd'], orange: ['Orange', '#ff8412'], gelb: ['Neongelb', '#ffe81a'], knallrot: ['Knallrot', '#e2182c'],
	};
	const NATUR = ['schwarz', 'braun', 'hellbraun', 'blond', 'rot', 'grau'], BUNT = ['pink', 'blau', 'gruen', 'lila', 'tuerkis', 'orange', 'gelb', 'knallrot'];
	const hex = (k) => FARBEN[k][1];

	const LADEN = [
		['Farben', [['f:lila', 'Lila', 90], ['f:tuerkis', 'Türkis', 90], ['f:orange', 'Orange', 90], ['f:gelb', 'Neongelb', 120], ['f:knallrot', 'Knallrot', 120], ['f:regenbogen', 'Regenbogen', 350]]],
		['Werkzeuge', [['w:kreppeisen', 'Kreppeisen', 180], ['w:glitzer', 'Glitzerspray', 220]]],
		['Schmuck', [['d:stern', 'Sterne', 80], ['d:herz', 'Herzen', 80], ['d:schmetterling', 'Schmetterlinge', 140], ['d:haarreif', 'Haarreif', 120], ['d:brille', 'Brille', 150], ['d:hut', 'Hut', 200], ['d:krone', 'Krone', 400]]],
		['Schminke', [['s:sternchen', 'Sternchen', 80], ['s:falter', 'Falter', 110], ['s:clown', 'Clown', 130], ['s:held', 'Superheld', 160]]],
		['Umhänge', [['cape:streifen', 'Streifen', 0], ['cape:punkte', 'Punkte', 120], ['cape:herzen', 'Herzchen', 160], ['cape:leo', 'Leopard', 260]]],
	];
	// Was man im Umbau auswählt. Die aufstellbaren Stücke stehen in moebel.js
	const UMBAU = [
		['Wand', 'wand', [['meer', 'Meerblau', 0], ['kaugummi', 'Kaugummirosa', 0], ['koralle', 'Koralle', 200], ['sonne', 'Sonnengelb', 200], ['wald', 'Waldgrün', 200], ['flieder', 'Flieder', 220], ['eis', 'Eisblau', 220], ['schoko', 'Schokobraun', 240], ['zirkus', 'Zirkuszelt', 320], ['nacht', 'Nachtsalon', 450]]],
		['Tapete', 'muster', [['rauten', 'Tropfen', 0], ['glatt', 'Ganz glatt', 0], ['punkte', 'Punkte', 0], ['streifen', 'Streifen', 60], ['karo', 'Karo', 70], ['ziegel', 'Ziegel', 90], ['blumen', 'Blümchen', 90], ['herzen', 'Herzen', 100], ['sterne', 'Sterne', 100], ['wolken', 'Wolken', 120], ['pfoten', 'Pfotenspuren', 120], ['schnurr', 'Schnurrbärte', 150], ['bananen', 'Bananen. Einfach so.', 180]]],
		['Stuhl', 'stuhl', [['pink', 'Klassiker', 0], ['tuerkis', 'Türkis', 80], ['gelb', 'Senfgelb', 80], ['karo', 'Picknickdecke', 120], ['erdbeere', 'Erdbeere', 220], ['wolke', 'Wolke sieben', 260], ['pilz', 'Fliegenpilz', 280], ['dino', 'Dino', 340], ['rakete', 'Rakete', 380], ['hai', 'Hai (satt)', 440], ['thron', 'Thron', 600]]],
		['Spiegel', 'spiegel', [['lampen', 'Filmstar', 0], ['blumen', 'Blumenkranz', 160], ['gold', 'Goldrahmen', 220], ['sonne', 'Sonne', 220], ['donut', 'Donut', 260], ['regenbogen', 'Regenbogen', 300], ['schlange', 'Schlange Susi', 340]]],
		['Lampen', 'lampe', [['kuppel', 'Kuppel', 0], ['lampion', 'Lampion', 90], ['ananas', 'Ananas', 140], ['qualle', 'Qualle', 180], ['kronleuchter', 'Kronleuchter', 280], ['ufo', 'Ufo mit Kuh', 360]]],
		['Theke', 'theke', [['passend', 'Passend', 0], ['holz', 'Holz', 70], ['weiss', 'Weiß', 70], ['mint', 'Minze', 90], ['rosa', 'Rosa', 90], ['gold', 'Gold', 320]]],
		['Ausblick', 'blick', [['strasse', 'Straße', 0], ['strand', 'Strand', 150], ['schnee', 'Schnee', 150], ['meer', 'Meeresgrund', 220], ['weltraum', 'Weltraum', 260], ['urzeit', 'Urzeit', 300]]],
	];
	const WAHLDINGE = UMBAU.map(([, k]) => k), ERSTE = Object.fromEntries(UMBAU.map(([, k, l]) => [k, l[0][0]]));
	const START = [...UMBAU.flatMap(([, k, l]) => l.filter(([, , p]) => !p).map(([id]) => `${k}:${id}`)), 'cape:streifen', 'e:ente'];
	const PREIS = Object.fromEntries([...UMBAU.flatMap(([, k, l]) => l.map(([id, , p]) => [`${k}:${id}`, p])), ...LADEN.flatMap(([, l]) => l.map(([id, , p]) => [id, p]))]);

	const NAMEN = {
		m: 'Ben Noah Elias Emir Luca Jonas Can Oskar Milan Theo Paul Anton Kofi Finn Matteo Samuel Levi Karl Henri Moritz David Jakob Mehmet Tarik Bastian Viktor Hassan Stefan Olaf Marek'.split(' '),
		w: 'Mila Emma Lina Ayşe Sofia Hanna Yara Frieda Zeynep Greta Amina Ida Chiara Jule Nour Lotte Pia Aaliyah Romy Leyla Klara Malia Sabine Fatma Ella Olga'.split(' '),
		mAlt: ['Günther', 'Horst', 'Herbert', 'Ali', 'Wolfgang', 'Heinz'], wAlt: ['Helga', 'Renate', 'Ursula', 'Gisela', 'Emine', 'Inge'],
	};
	const HAUT = ['#fbdcc4', '#f6cba6', '#eab689', '#d59a68', '#b57645', '#8d5530', '#63391f'];
	const KLEID = ['#f0386b', '#2b7cf0', '#ffc531', '#17a398', '#ff7b3a', '#7a4fc9', '#ffffff', '#3b4252'];

	// Jeder Wunsch: Name, Sätze, Frisur. {f} wird durch die Farbe ersetzt.
	const F = (r, l = [...BUNT, 'blond', 'rot', 'schwarz', 'weiss']) => l[Math.floor(r() * l.length)];
	const LOOKS = [
		{ id: 'bob', name: 'Bob', ab: 0, s: ['Bis zum Kinn, bitte. Schön gerade!', 'Mein Schal frisst meine Haare. Kinnlang wäre super.'], w: () => ({ laenge: 'kinn' }) },
		{ id: 'waschen', name: 'Frisch gewaschen', ab: 0, dreck: 1, s: ['Ich war im Matsch. Einmal waschen und föhnen!', 'Ich habe einen Schlammgolem besiegt. Man sieht es, oder?'], w: () => ({ waschen: 1, kaemmen: 1 }) },
		{ id: 'farbe', name: 'Neue Farbe', ab: 0, s: ['Alles in {f}! Von oben bis unten.', 'Ich will, dass man mich vom Mond aus sieht. In {f}!'], w: (r) => ({ farbe: { art: 'ganz', f: F(r) } }) },
		{ id: 'locken', name: 'Lockenkopf', ab: 0, nur: 'glatt', s: ['Ich träume von Locken. Ganz vielen!', 'Meine Haare sind so glatt, da rutscht jede Mütze runter. Locken, bitte!'], w: () => ({ struktur: 'locken' }) },
		{ id: 'zoepfe', eher: 'w', name: 'Zwei Flechtzöpfe', ab: 0, lang: 1, s: ['Zwei geflochtene Zöpfe, einen links und einen rechts.', 'Heute ist Reitstunde. Flechtest du mir zwei Zöpfe?'], w: () => ({ zopf: { links: 'flecht', rechts: 'flecht' } }) },
		{ id: 'stoppel', name: 'Stoppelschnitt', ab: 0, s: ['Mit der Maschine, ganz kurz. Es wird Sommer!', 'Drei Millimeter. Dann muss ich nie wieder kämmen.'], w: () => ({ laenge: 'stoppel' }) },
		{ id: 'stachel', name: 'Stachelfrisur', ab: 1, s: ['Kurz schneiden und dann mit Gel nach oben. Wie ein Igel!', 'Ich möchte aussehen, als hätte ich in die Steckdose gefasst.'], w: () => ({ laenge: 'kurz', stand: 'stachel' }) },
		{ id: 'pferd', name: 'Pferdeschwanz', ab: 1, lang: 1, s: ['Ein hoher Pferdeschwanz, ich habe gleich Training.', 'Alles nach oben in einen Zopf. Mir ist so warm.'], w: () => ({ zopf: { oben: 'zopf' } }) },
		{ id: 'blumen', eher: 'w', name: 'Blumenkind', ab: 1, s: ['Locken und drei Blumen. Ich gehe auf ein Sommerfest.', 'Mach mich zu einer Blumenwiese!'], w: () => ({ struktur: 'locken', deko: [['blume', 3, '#ffffff']] }) },
		{ id: 'spitzen', name: 'Bunte Spitzen', ab: 1, lang: 1, s: ['Nur die Spitzen in {f}. Oben soll alles bleiben, wie es ist.', 'Als hätte ich die Haare in einen Farbeimer getunkt. In {f}!'], w: (r) => ({ farbe: { art: 'spitzen', f: F(r, BUNT) } }) },
		{ id: 'schulter', name: 'Schulterlang mit Pony', ab: 2, lang: 1, s: ['Schulterlang und vorne ein Pony. Den Pony erst nach vorn kämmen!', 'Meine Stirn friert. Schulterlang mit Pony, bitte.'], w: () => ({ laenge: 'schulter', pony: 1 }) },
		{ id: 'dutts', eher: 'w', name: 'Zwei Dutts', ab: 2, lang: 1, s: ['Zwei Knoten, links und rechts, wie Bärenohren.', 'Ich hätte gern zwei Dutts. Die halten beim Tanzen.'], w: () => ({ zopf: { links: 'dutt', rechts: 'dutt' } }) },
		{ id: 'iro', name: 'Irokese', ab: 2, s: ['Seiten auf Stoppeln, die Mitte in {f} und steil nach oben!', 'Morgen spielt meine Band. Ein Irokese in {f}, bitte.'], w: (r) => ({ stand: 'iro', farbe: { art: 'ganz', f: F(r, BUNT) } }) },
		{ id: 'halb', name: 'Halb und halb', ab: 3, s: ['Eine Hälfte {f}, die andere {g}. Ich kann mich nicht entscheiden.', 'Links {f}, rechts {g}. Vom Stuhl aus gesehen andersherum!'], w: (r) => { const f = F(r, BUNT); let g = f; while (g === f) g = F(r, BUNT); return { farbe: { art: 'haelfte', f, f2: g } }; } },
		{ id: 'undercut', name: 'Undercut', ab: 3, s: ['An den Seiten ganz kurz, oben länger. Bitte sauber!', 'Seiten mit der Maschine, oben nur stutzen.'], w: () => ({ undercut: 1 }) },
		{ id: 'dutt', eher: 'w', name: 'Dutt mit Schleife', ab: 3, lang: 1, s: ['Ein Dutt oben auf dem Kopf und eine Schleife dazu. Ich habe Ballett.', 'Alles hoch zu einem Dutt, mit Schleife bitte.'], w: () => ({ zopf: { oben: 'dutt' }, deko: [['schleife', 1, '#f0386b']] }) },
		{ id: 'straehnen', name: 'Strähnchen', ab: 3, s: ['Ein paar Strähnchen in {f}. Nicht alles, nur einzelne!', 'So zwischendrin ein bisschen {f}, das wäre toll.'], w: (r) => ({ farbe: { art: 'straehnen', f: F(r, BUNT) } }) },
		{ id: 'glatze', name: 'Glatze', ab: 4, s: ['Alles ab. Wirklich alles. Glatt wie eine Bowlingkugel!', 'Ich spiele im Theater eine Glühbirne. Alles ab!'], w: () => ({ laenge: 'glatze' }) },
		{ id: 'lang', name: 'Lange Mähne', ab: 4, kurz: 1, s: ['Hast du diesen Wachstumstrank? Ich will Haare bis zum Bauch!', 'Ich habe keine Geduld. Lang, und zwar heute!'], w: () => ({ laenge: 'lang' }) },
		{ id: 'locke2', name: 'Lockenbob', ab: 4, s: ['Kinnlang mit Locken und dann noch {f}. Das volle Programm!'], w: (r) => ({ laenge: 'kinn', struktur: 'locken', farbe: { art: 'ganz', f: F(r) } }) },
		{ id: 'glatt', name: 'Glatt wie Seide', ab: 2, nur: 'lockig', s: ['Meine Locken machen heute, was sie wollen. Bitte einmal glätten!', 'Ich will wissen, wie ich mit glatten Haaren aussehe.'], w: () => ({ struktur: 'glatt' }) },
		{ id: 'spange', eher: 'w', name: 'Schulterlang mit Spangen', ab: 2, lang: 1, s: ['Schulterlang schneiden und zwei Spangen rein, dann sehe ich wieder was.'], w: () => ({ laenge: 'schulter', deko: [['spange', 2, '#ffc531']] }) },
		{ id: 'krepp', name: 'Kreppwelle', ab: 3, braucht: ['w:kreppeisen'], s: ['Kreppwellen wie auf Omas alten Partyfotos!', 'Zickzack, bitte. In jedes einzelne Haar.'], w: () => ({ struktur: 'krepp' }) },
		{ id: 'regenbogen', name: 'Regenbogen', ab: 3, braucht: ['f:regenbogen'], s: ['Alle Farben! Und zwar gleichzeitig!', 'Ich möchte aussehen wie ein Regenbogen nach dem Gewitter.'], w: () => ({ farbe: { art: 'regenbogen' } }) },
		{ id: 'glanz', name: 'Discolocken', ab: 4, braucht: ['w:glitzer'], s: ['Heute Abend ist Disco. Locken und Glitzer, viel Glitzer!'], w: () => ({ struktur: 'locken', glitzer: 1 }) },
		{ id: 'royal', eher: 'w', name: 'Königliche Locken', ab: 4, braucht: ['d:krone'], lang: 1, s: ['Ich werde heute gekrönt. Locken und eine Krone, wenn ich bitten darf.'], w: () => ({ struktur: 'locken', kopf: 'krone' }) },
		{ id: 'sterne', name: 'Sternenhimmel', ab: 3, braucht: ['d:stern'], s: ['Schwarz wie die Nacht, mit vier Sternen drin.'], w: () => ({ farbe: { art: 'ganz', f: 'schwarz' }, deko: [['stern', 4, '#ffc531']] }) },
		{ id: 'falter', eher: 'w', name: 'Schmetterlingszopf', ab: 3, braucht: ['d:schmetterling'], lang: 1, s: ['Ein Flechtzopf oben und zwei Schmetterlinge darauf!'], w: () => ({ zopf: { oben: 'flecht' }, deko: [['schmetterling', 2, '#17a398']] }) },
		{ id: 'reif', eher: 'w', name: 'Glatt mit Haarreif', ab: 2, braucht: ['d:haarreif'], s: ['Schulterlang und ein Haarreif. Nichts hängt mir mehr in den Augen!'], lang: 1, w: () => ({ laenge: 'schulter', kopf: 'haarreif', kopffarbe: '#f0386b' }) },
		{ id: 'star', name: 'Filmstar', ab: 4, braucht: ['d:brille', 'd:hut'], s: ['Niemand darf mich erkennen. {F}, Hut und Brille!'], w: (r) => ({ farbe: { art: 'ganz', f: F(r, ['blond', 'schwarz', 'rot']) }, kopf: 'hut', kopffarbe: '#3b4252', brille: '#3a1d3f' }) },
		{ id: 'liebe', name: 'Verliebt', ab: 3, braucht: ['d:herz'], s: ['Ich habe heute ein Date! Pink und drei Herzen, was sonst?'], w: () => ({ farbe: { art: 'ganz', f: 'pink' }, deko: [['herz', 3, '#e2182c']] }) },
		{ id: 'bartab', name: 'Bart ab', ab: 1, typ: 'm', bart: 1, s: ['Der Bart muss ab. Da war gestern noch Suppe drin.', 'Ich will mein Kinn wiedersehen. Bart ab, bitte!'], w: () => ({ bart: 'ab' }) },
		{ id: 'bartkurz', name: 'Bart in Form', ab: 2, typ: 'm', bart: 1, s: ['Den Bart mit der Maschine kurz, und die Haare kinnlang.'], w: () => ({ bart: 'kurz', laenge: 'kinn' }) },
		{ id: 'bartbunt', name: 'Bunter Bart', ab: 3, typ: 'm', bart: 1, s: ['Meine Haare bleiben. Aber der Bart wird {f}!'], w: (r) => ({ farbe: { art: 'ganz', f: F(r, BUNT), bart: 1 } }) },
		{ id: 'chef', name: 'Bürofrisur', ab: 0, typ: 'm', bart: 'voll', s: ['Morgen ist mein erster Arbeitstag. Haare kurz und der Bart ganz ab.', 'Auf dem Passfoto sah ich aus wie ein Höhlenmensch. Kurz und glatt rasiert, bitte!'], w: () => ({ laenge: 'kurz', bart: 'ab' }) },
		{ id: 'barbier', name: 'Barbershop-Paket', ab: 1, typ: 'm', bart: 'voll', s: ['Seiten auf Stoppeln, oben länger und den Bart kurz trimmen. Das ganze Paket!', 'Heute Abend spielt mein Verein. Seiten kurz, Bart in Form!'], w: () => ({ undercut: 1, bart: 'kurz' }) },
		{ id: 'schnurr', name: 'Schnurrbart', ab: 1, typ: 'm', bart: 'voll', s: ['Alles weg, nur der Schnurrbart bleibt. So wie bei Opa!', 'Ich will einen Schnurrbart wie ein Zirkusdirektor. Der Rest vom Bart kommt ab.'], w: () => ({ bart: 'schnurr' }) },
		{ id: 'wikinger', name: 'Wikingerbart', ab: 2, typ: 'm', bart: 'stoppel', s: ['Ich fahre aufs Wikingerfest und habe nur Stoppeln. Hilf mir mit dem Wachstrank!', 'So ein Bart dauert sonst ein Jahr. Schaffst du das heute?'], w: () => ({ bart: 'lang' }) },
		{ id: 'manbun', name: 'Dutt und kurzer Bart', ab: 2, typ: 'm', lang: 1, bart: 'lang', s: ['Beim Klettern hängen mir die Haare im Gesicht. Dutt nach oben und den Bart kurz!'], w: () => ({ zopf: { oben: 'dutt' }, bart: 'kurz' }) },
		{ id: 'jung', name: 'Zehn Jahre jünger', ab: 1, alt: 1, s: ['Meine Enkel sagen Opa Schneeball zu mir. Mach die Haare wieder {f}!'], s2: ['Meine Enkel sagen Oma Schneeball zu mir. Mach die Haare wieder {f}!'], w: (r) => ({ farbe: { art: 'ganz', f: F(r, ['braun', 'schwarz', 'rot']) } }) },
		{ id: 'rock', name: 'Punkrock', ab: 2, typ: 'm', bart: 'voll', s: ['Unser Konzert ist ausverkauft. Kurze Stacheln in {f} und der Bart kommt ab!'], w: (r) => ({ laenge: 'kurz', stand: 'stachel', bart: 'ab', farbe: { art: 'ganz', f: F(r, BUNT) } }) },
	];

	LOOKS.push(
		{ id: 'tiger', name: 'Kleiner Tiger', ab: 1, kind: 1, s: ['Ich bin heute ein Tiger. Male mir Streifen, sonst beiße ich in den Kamm!', 'Grrr! Mama sagt, Tiger müssen auch zum Friseur. Schminkst du mich?'], w: () => ({ schminke: { motiv: 'tiger' } }) },
		{ id: 'kaetzchen', eher: 'w', name: 'Kätzchen', ab: 1, lang: 1, s: ['Zwei Dutts als Ohren und Schnurrhaare ins Gesicht. Danach will ich Milch. Miau!'], w: () => ({ zopf: { links: 'dutt', rechts: 'dutt' }, schminke: { motiv: 'kaetzchen' } }) },
		{ id: 'aufgemalt', eher: 'w', name: 'Schnurrbart zum Aufmalen', ab: 1, s: ['Ich bin heute Detektivin. Mal mir einen Schnurrbart, damit mich niemand erkennt!', 'Opa hat einen Schnurrbart. Papa hat einen Schnurrbart. Und ich? Mal mir bitte einen!'], w: () => ({ schminke: { motiv: 'schnurr' } }) },
		{ id: 'wellness', name: 'Gurkentag', ab: 2, s: ['Haare waschen und eine Maske mit Gurken auf die Augen. Das Dressing habe ich dabei.', 'Ich brauche Erholung. Waschen und Gurkenmaske, bitte. Und wehe, jemand isst sie auf!'], dreck: 1, w: () => ({ waschen: 1, kaemmen: 1, schminke: { maske: 1 } }) },
		{ id: 'gala', eher: 'w', name: 'Roter Teppich', ab: 2, typ: 'w', lang: 1, s: ['Heute Abend gehe ich über den roten Teppich. Er liegt in unserem Flur. Dutt, Lippenstift und Lidschatten!'], w: () => ({ zopf: { oben: 'dutt' }, schminke: { lippen: '#e2182c', lid: '#8f62d6' } }) },
		{ id: 'clown', name: 'Zirkusclown', ab: 3, braucht: ['s:clown'], s: ['Der Zirkus hat angerufen! Der richtige Clown hat Schnupfen. Locken, ein Clownsgesicht, und dann los!'], w: () => ({ struktur: 'locken', schminke: { motiv: 'clown' } }) },
		{ id: 'held', name: 'Superheld im Dienst', ab: 2, braucht: ['s:held'], s: ['Psst. Ich rette heute die Welt, aber erst nach dem Mittagessen. Haare in {f} und eine Maske!', 'Meine Superkraft ist Stillsitzen. Na gut, war gelogen. Haare in {f} und eine Heldenmaske!'], w: (r) => ({ farbe: { art: 'ganz', f: F(r, BUNT) }, schminke: { motiv: 'held', farbe: '#2b7cf0' } }) },
		{ id: 'faltergesicht', eher: 'w', name: 'Schmetterlingsgesicht', ab: 2, braucht: ['s:falter'], s: ['Gestern war ich noch eine Raupe. Heute bitte ein Schmetterling ins Gesicht und zwei Blumen ins Haar!'], w: () => ({ schminke: { motiv: 'falter', farbe: '#8f62d6' }, deko: [['blume', 2, '#ffffff']] }) },
		{ id: 'sternenkind', name: 'Sternschnuppe', ab: 3, braucht: ['s:sternchen'], s: ['Ich bin vom Himmel gefallen. Hat gar nicht wehgetan! Haare in {f} und Sternchen auf die Backen.'], w: (r) => ({ farbe: { art: 'ganz', f: F(r, ['weiss', 'blau', 'pink']) }, schminke: { motiv: 'sternchen', farbe: '#ffc531' } }) },
	);
	// Noch mehr Sätze für die Wünsche von oben
	const MEHR = {
		bob: ['Gestern habe ich meine Haare in die Suppe gehängt. Kinnlang, dann passt das nicht mehr.', 'Einmal kinnlang! Mein Hamster schaukelt sonst daran.'], waschen: ['Ich habe nur kurz mit dem Hund im Garten gebuddelt. Kurz heißt: bis China.'], farbe: ['In {f}, bitte! Passend zu meinem Lieblingstraktor.', 'Meine Haare langweilen sich. Mach sie {f}!'],
		locken: ['Locken, bitte! So viele, dass ein Stift darin stecken bleibt.'], stoppel: ['Ganz kurz! Dann bin ich beim Rennen schneller als mein Schatten.'], stachel: ['Mach mich stachelig! Meine Tante küsst sonst immer zu doll.'], pferd: ['Ein Pferdeschwanz! Nein, das Pferd habe ich nicht dabei.'],
		undercut: ['Seiten kurz, oben lang. Wie eine Ananas, nur vornehmer!'], glatze: ['Alles ab! Dann spare ich das Shampoo und kaufe Eis davon.', 'Mein Opa und ich wollen Partnerlook. Alles ab, bitte!'], lang: ['Ich spiele Rapunzel. Im Moment käme der Prinz nur bis zum Ohrläppchen.'], iro: ['Ein Irokese in {f}! Mein Hahn zu Hause soll vor Neid platzen.'],
		halb: ['Eine Hälfte {f}, eine Hälfte {g}. Dann bin ich auf Fotos immer zu zweit.'], regenbogen: ['Ich konnte mich nicht entscheiden. Also alles!'], bartab: ['Bart ab! Meine Frau sagt, da sind noch Krümel von Ostern drin.'], bartbunt: ['Der Bart bitte {f}! Dann finde ich ihn morgens schneller.'], schnurr: ['Nur der Schnurrbart darf bleiben. Er zahlt schließlich Miete.'],
		wikinger: ['Mein Bart braucht Dünger! Lang soll er werden, richtig lang!'], chef: ['Ich muss morgen seriös aussehen. Nur obenrum, unten trage ich Schlafanzug. Kurz und glatt rasiert!'], dutts: ['Zwei Dutts, bitte. In den einen kommt mein Frühstück, in den anderen das Taschengeld.'], krepp: ['Kreppwellen! Ich möchte aussehen wie eine sehr schicke Lasagne.'], star: ['Ich bin furchtbar berühmt. Sie kennen mich nur noch nicht. {F}, Hut und Brille!'],
		glanz: ['Locken und Glitzer! Man soll mich auch bei Stromausfall sehen.'], royal: ['Locken und eine Krone! Ich regiere heute das Kinderzimmer.'], spitzen: ['Nur die Spitzen in {f}, bitte. Der Rest muss morgen in die Schule.'],
	};
	for (const l of LOOKS) if (MEHR[l.id]) l.s.push(...MEHR[l.id]);

	// Besondere Gäste
	const GAESTE = [
		{ art: 'loewe', name: 'Löwe Leo', typ: 'm', haut: '#f4b34a', haar: { farbe: '#b5581c', maehne: 1, knoten: 1, dreck: 1 }, s: 'Rrroar! In der Savanne staubt es. Waschen, kämmen und Locken, bitte.', w: { waschen: 1, kaemmen: 1, struktur: 'locken' } },
		{ art: 'loewe', name: 'Löwin Lola', typ: 'w', haut: '#f0c070', haar: { farbe: '#c9692a', maehne: 1 }, s: 'Alle Löwen sehen gleich aus. Ich will eine Mähne in Pink mit zwei Schleifen!', w: { farbe: { art: 'ganz', f: 'pink' }, deko: [['schleife', 2, '#2b7cf0']] } },
		{ art: 'yeti', name: 'Yeti Hubert', typ: 'm', haut: '#a9d3ee', haar: { farbe: '#f3f7fb', laenge: 'lang', bart: 'lang', knoten: 1 }, s: 'Bei euch ist es so warm! Haare kinnlang und den Bart ganz ab.', w: { laenge: 'kinn', bart: 'ab' } },
		{ art: 'alien', name: 'Zorp vom Mars', typ: 'm', haut: '#8fd45e', haar: { farbe: '#8fd45e', laenge: 'stoppel' }, s: 'Bliep! Auf dem Mars hat niemand Haare. Ich will welche bis zum Bauch, in Blau!', w: { laenge: 'lang', farbe: { art: 'ganz', f: 'blau' } } },
		{ art: 'alien', name: 'Blipp', typ: 'w', haut: '#c58be0', haar: { farbe: '#2b2430', laenge: 'schulter' }, s: 'Meine Antennen brauchen Gesellschaft. Kurze Stacheln in Grün, bitte!', w: { laenge: 'kurz', stand: 'stachel', farbe: { art: 'ganz', f: 'gruen' } } },
		{ art: 'vampir', name: 'Graf Zahnlos', typ: 'm', haut: '#e9e4ee', haar: { farbe: '#2b2430', laenge: 'schulter', dreck: 1 }, s: 'Ich habe 300 Jahre geschlafen und bin voller Spinnweben. Waschen und dann kurz, mit Gel nach oben!', w: { waschen: 1, laenge: 'kurz', stand: 'stachel' } },
		{ art: 'hexe', name: 'Hexe Wurzel', typ: 'w', haut: '#b9d18a', haar: { farbe: '#b5b3bd', laenge: 'lang', struktur: 'wellen', knoten: 1, dreck: 1 }, s: 'In meinen Haaren wohnt etwas. Waschen, kämmen und zwei Flechtzöpfe!', w: { waschen: 1, kaemmen: 1, zopf: { links: 'flecht', rechts: 'flecht' } } },
		{ art: 'pirat', name: 'Käpt’n Krause', typ: 'm', haut: '#d59a68', haar: { farbe: '#6b3d24', laenge: 'schulter', bart: 'lang', dreck: 1, struktur: 'wellen' }, s: 'Arrr! Seit Kuba nicht gewaschen. Einmal sauber, und der Bart wird blau!', w: { waschen: 1, farbe: { art: 'ganz', f: 'blau', bart: 1 } } },
		{ art: 'koenigin', name: 'Königin Isolde', typ: 'w', haut: '#f6cba6', haar: { farbe: '#b5b3bd', laenge: 'lang' }, s: 'Das Volk erwartet Großes von meinem Kopf. Ein Dutt und drei Blumen!', w: { zopf: { oben: 'dutt' }, deko: [['blume', 3, '#ffffff']] } },
		{ art: 'nikolaus', name: 'Weihnachtsmann', typ: 'm', haut: '#f6cba6', haar: { farbe: '#f4f1ea', laenge: 'schulter', bart: 'lang', dreck: 1 }, s: 'Ho ho ho! Der Schornstein war schmutzig. Waschen, und den Bart bitte grün wie eine Tanne.', w: { waschen: 1, farbe: { art: 'ganz', f: 'gruen', bart: 1 } } },
		{ art: 'hund', name: 'Pudel Pauline', typ: 'w', haut: '#f3e3cf', haar: { farbe: '#f3e3cf', struktur: 'afro', laenge: 'schulter' }, s: 'Wuff! Morgen ist Hundeschau. Die ganze Wolle in Pink und eine Schleife!', w: { farbe: { art: 'ganz', f: 'pink' }, deko: [['schleife', 1, '#ffc531']] } },
		{ art: 'einhorn', name: 'Einhorn Elfriede', typ: 'w', haut: '#fbeef8', haar: { farbe: '#e9c9f2', struktur: 'wellen', laenge: 'lang', knoten: 1 }, s: 'Wiehihi! Kämmen und dann links Pink und rechts Blau. Und bitte nichts ans Horn hängen, es ist kein Kleiderhaken!', w: { kaemmen: 1, farbe: { art: 'haelfte', f: 'pink', f2: 'blau' } } },
		{ art: 'mumie', name: 'Mumie Mumpitz', typ: 'm', haut: '#efe3c8', haar: { farbe: '#a5713f', laenge: 'schulter', dreck: 1 }, s: 'Uuuh! Ich war 3000 Jahre eingewickelt und habe überall Sand. Waschen, bitte, und Locken. Wickeln kann ich selbst.', w: { waschen: 1, struktur: 'locken' } },
		{ art: 'roboter', name: 'Roboter Robert', typ: 'm', haut: '#b9c8d6', haar: { farbe: '#6b3d24', laenge: 'schulter' }, s: 'Piep. Meine Frisur ist Version 1.0. Bitte aktualisieren auf Stachel 2.0 in Blau. Vorsicht, nicht über die Steckdose kämmen.', w: { laenge: 'kurz', stand: 'stachel', farbe: { art: 'ganz', f: 'blau' } } },
		{ art: 'nixe', name: 'Meerjungfrau Mareike', typ: 'w', haut: '#a6e3d2', haar: { farbe: '#2f9f8f', laenge: 'lang', struktur: 'wellen', dreck: 1 }, s: 'In meinen Haaren wohnt ein Krebs, und er zahlt keine Miete! Waschen, einen Flechtzopf nach oben und zwei Blumen.', w: { waschen: 1, zopf: { oben: 'flecht' }, deko: [['blume', 2, '#ff9ab4']] } },
		{ art: 'urzeit', name: 'Uli Urzeit', typ: 'm', haut: '#c98f62', haar: { farbe: '#4a2c1c', laenge: 'lang', bart: 'lang', dreck: 1, knoten: 1 }, s: 'Ugga! Uli haben Haare wie Mammut. Uli wollen waschen, kurz und Bart ab. Uli heute erster Schultag!', w: { waschen: 1, laenge: 'kurz', bart: 'ab' } },
		{ art: 'alpaka', name: 'Alpaka Alfredo', typ: 'm', haut: '#efd9b4', haar: { farbe: '#d9b27a', struktur: 'locken', laenge: 'schulter', knoten: 1 }, s: 'Mööh. Ich sehe nichts mehr. Kinnlang und ein Pony, der die Augen frei lässt.', w: { laenge: 'kinn', pony: 1, kaemmen: 1 } },
	];

	const pick = (r, l) => l[Math.floor(r() * l.length)];
	const farbname = (k) => (FARBEN[k] || [''])[0];
	// Farbnamen in einer Frisur in Farbwerte umwandeln
	function fertig(w) { const q = JSON.parse(JSON.stringify(w)); if (q.farbe) for (const k of ['f', 'f2']) if (q.farbe[k]) { q.farbe[k + 'name'] = farbname(q.farbe[k]); q.farbe[k] = hex(q.farbe[k]); } return q; }

	function gesicht(r, art, typ) {
		typ = typ || (r() < 0.5 ? 'm' : 'w'); const alt = r() < 0.2, kind = !alt && r() < 0.35, m = typ === 'm', mann = m && !kind;
		return { art: art || 'mensch', typ, alt, kind, haut: pick(r, HAUT), auge: pick(r, ['#5a3a22', '#2f6fb0', '#3f8a55', '#7a5230', '#4a4a55']), nase: Math.floor(r() * 4), breit: mann ? 0.96 + r() * 0.16 : 0.86 + r() * 0.16, brau: mann ? 1.15 + r() * 0.6 : 0.65 + r() * 0.5, wimpern: !m && r() < 0.8, sommer: r() < 0.22, schatten: mann && r() < 0.6,
			lippen: !m && !kind && r() < 0.6 ? pick(r, ['#d8324a', '#c9506e', '#a8324f']) : null, ohrring: r() < (m ? 0.1 : 0.45) ? pick(r, ['#ffc531', '#17a398', '#f0386b']) : null, augen: kind ? 1.04 + r() * 0.1 : mann ? 0.8 + r() * 0.08 : 0.9 + r() * 0.1, kleid: pick(r, KLEID), muster: Math.floor(r() * 4), schnitt: pick(r, kind ? [0, 0, 2, 5] : m ? [0, 1, 1, 2, 4] : [0, 0, 1, 2, 3, 3]) };
	}
	// Ein neuer Kunde. bedient: Zahl der bisherigen Kunden, hat(id): gehört das schon zum Salon?, zuletzt: Frisuren und Gäste, die gerade dran waren
	function kunde(seed, bedient, hat, zuletzt = []) {
		const r = rng(seed), g0 = bedient >= 3 && r() < 0.24 && pick(r, GAESTE);
		if (g0 && !zuletzt.includes(g0.name)) return { ...gesicht(r, g0.art, g0.typ), art: g0.art, name: g0.name, haut: g0.haut, alt: false, kind: false, haar: { seed, ...g0.haar }, text: g0.s, look: g0.name, wunsch: fertig(g0.w), extra: 1.6 };
		const k = gesicht(r), stufe = bedient < 2 ? 0 : bedient < 4 ? 1 : bedient < 7 ? 2 : bedient < 11 ? 3 : 4;
		let l = LOOKS.filter((x) => x.ab <= stufe && (!x.typ || x.typ === k.typ) && (!x.kind || !k.alt) && (!x.eher || x.eher === k.typ || r() < 0.2) && !zuletzt.includes(x.id) && (x.braucht || []).every(hat)); if (!l.length) l = LOOKS.filter((x) => x.ab <= 1 && !x.typ && !x.kind && !x.braucht);
		const look = pick(r, l), w = look.w(r);
		for (const q of ['f', 'f2']) { const c = w.farbe && w.farbe[q]; if (c && !NATUR.includes(c) && !['pink', 'blau', 'gruen', 'weiss'].includes(c) && !hat('f:' + c)) w.farbe[q] = q === 'f' ? pick(r, ['pink', 'gruen']) : 'blau'; }
		if (look.alt) Object.assign(k, { alt: true, kind: false }); if (look.kind) Object.assign(k, { kind: true, schatten: false, lippen: null, augen: Math.max(k.augen, 1.04), schnitt: [0, 2, 5][Math.floor(seed) % 3] });
		let farbe = k.alt ? pick(r, ['grau', 'weiss']) : pick(r, NATUR.slice(0, 5));
		const nah = (n) => w.farbe && [w.farbe.f, w.farbe.f2].some((c) => c && Math.hypot(...FS.rgb(hex(c)).map((v, i) => v - FS.rgb(hex(n))[i])) < 120);
		if (nah(farbe)) farbe = ['schwarz', 'grau', 'blond', 'braun'].find((n) => !nah(n));
		const u = r();
		let struktur = look.nur === 'glatt' ? 'glatt' : look.nur === 'lockig' ? pick(r, ['locken', 'locken', 'afro']) : w.struktur ? 'glatt' : u < 0.5 ? 'glatt' : u < 0.72 ? 'wellen' : u < 0.88 ? 'locken' : 'afro';
		if (struktur === 'afro' && (look.lang || w.laenge || w.zopf || w.pony || w.stand || w.undercut)) struktur = 'locken';
		if (w.stand || w.undercut) struktur = 'glatt';
		let laenge = look.kurz ? pick(r, ['stoppel', 'kurz']) : look.lang ? 'lang' : w.laenge === 'kinn' ? pick(r, ['schulter', 'lang']) : pick(r, ['kinn', 'schulter', 'schulter', 'lang']);
		if (look.bart && w.laenge) laenge = 'schulter'; else if (look.bart && !look.lang && !w.undercut && r() < 0.6) laenge = 'kurz'; else if (k.typ === 'm' && !look.lang && !w.zopf && !look.dreck && laenge === 'lang') laenge = 'schulter';
		if (k.typ === 'm' && !w.laenge && !look.lang && !w.stand && !w.undercut && struktur !== 'afro' && r() < 0.5) laenge = 'mittel';
		if (w.undercut) laenge = 'mittel';
		if (look.bart) Object.assign(k, { kind: false, schatten: false, augen: Math.min(k.augen, 0.88) });
		const bart = look.bart ? (typeof look.bart === 'string' ? look.bart : pick(r, ['voll', 'lang'])) : k.typ === 'm' && !k.kind ? pick(r, ['ab', 'ab', 'stoppel', 'voll', 'schnurr', 'kinn', k.alt ? 'lang' : 'voll']) : 0; if (bart && bart !== 'ab') k.schatten = false;
		const dreck = look.dreck || (bedient >= 2 && r() < 0.24) ? 1 : 0, knoten = look.dreck || (bedient >= 1 && laenge !== 'kurz' && laenge !== 'stoppel' && laenge !== 'mittel' && struktur !== 'afro' && r() < 0.25) ? 1 : 0;
		if (dreck) w.waschen = 1; if (knoten) w.kaemmen = 1;
		const text = pick(r, k.typ === 'w' && look.s2 ? look.s2 : look.s).replace('{f}', w.farbe ? farbname(w.farbe.f) : '').replace('{F}', w.farbe ? farbname(w.farbe.f) : '').replace('{g}', w.farbe && w.farbe.f2 ? farbname(w.farbe.f2) : '') + (dreck && !look.dreck ? ' Und vorher waschen, ja?' : '');
		return { ...k, name: pick(r, NAMEN[k.typ + (k.alt ? 'Alt' : '')]), haar: { seed, farbe: hex(farbe), struktur, laenge, bart, dreck, knoten }, text, look: look.name, lookId: look.id, wunsch: fertig(w), extra: 1 + stufe * 0.08 };
	}
	// Dinge, die im Haar hängen
	function haare(k) {
		const st = FS.neu(k.haar), r = rng((k.haar.seed || 1) + 7);
		if (k.haar.dreck) { const arten = k.art === 'hexe' ? ['spinne', 'blatt', 'pilz'] : k.art === 'vampir' ? ['spinne', 'spinne', 'blatt'] : k.art === 'nixe' ? ['krebs', 'blatt', 'krebs'] : k.art === 'urzeit' ? ['knochen', 'blatt', 'knochen', 'ast'] : ['blatt', 'kaugummi', 'ast', 'feder', 'spinne']; for (let i = 0; i < 3; i++) { const a = -1.1 + i * 1.1; st.dinge.push([arten[Math.floor(r() * arten.length)], Math.sin(a) * (70 + r() * 25), -20 - Math.cos(a) * 70 + r() * 20]); } }
		if (k.wunsch && k.wunsch.kaemmen) FS.settle(st, 0.3);
		return st;
	}

	const LAENGE = { glatze: 'Alle Haare ab', stoppel: 'Stoppelkurz', kurz: 'Kurz schneiden', kinn: 'Haare bis zum Kinn', schulter: 'Haare bis zur Schulter', lang: 'Haare bis zum Bauch' };
	const ZOPF = { zopf: ['Zopf', 'Zöpfe'], flecht: ['Flechtzopf', 'Flechtzöpfe'], dutt: ['Dutt', 'Dutts'] };
	const DEKO = { schleife: ['Schleife', 'Schleifen'], spange: ['Spange', 'Spangen'], blume: ['Blume', 'Blumen'], stern: ['Stern', 'Sterne'], herz: ['Herz', 'Herzen'], schmetterling: ['Schmetterling', 'Schmetterlinge'] };
	function aufgabe(id, w) {
		const f = w.farbe;
		switch (id) {
			case 'waschen': return 'Shampoo und ausspülen'; case 'kaemmen': return 'Knoten auskämmen'; case 'trocken': return 'Trocken föhnen'; case 'schaum': return 'Schaum ausspülen';
			case 'pony': return 'Pony nach vorn und kürzen';
			case 'laenge': return w.stand === 'iro' ? 'Seiten auf Stoppeln' : w.undercut ? 'Seiten Stoppeln, oben länger' : LAENGE[w.laenge];
			case 'stand': return w.stand === 'iro' ? 'Mitte mit Gel nach oben' : 'Mit Gel nach oben';
			case 'struktur': return { locken: 'Locken drehen', krepp: 'Kreppwellen', glatt: 'Glätten' }[w.struktur];
			case 'farbe': return f.art === 'spitzen' ? `Spitzen in ${f.fname}` : f.art === 'haelfte' ? `Links ${f.fname}, rechts ${f.f2name}` : f.art === 'straehnen' ? `Strähnchen in ${f.fname}` : f.art === 'regenbogen' ? 'Alles in Regenbogen' : `${f.bart ? 'Bart' : 'Alles'} in ${f.fname}`;
			case 'zopf': { const k = Object.keys(w.zopf), a = ZOPF[w.zopf[k[0]]]; return k.length > 1 ? `${a[1]} links und rechts` : `${a[0]} oben`; }
			case 'kopf': return { krone: 'Krone aufsetzen', haarreif: 'Haarreif aufsetzen', hut: 'Hut aufsetzen' }[w.kopf]; case 'brille': return 'Brille aufsetzen'; case 'glitzer': return 'Viel Glitzer'; case 'lippen': return 'Lippenstift'; case 'lid': return 'Lidschatten'; case 'rouge': return 'Rouge auf die Wangen'; case 'maske': return 'Gurkenmaske auflegen'; case 'motiv': return { tiger: 'Tigergesicht schminken', kaetzchen: 'Katzengesicht schminken', schnurr: 'Schnurrbart aufmalen', clown: 'Clownsgesicht schminken', held: 'Heldenmaske schminken', falter: 'Schmetterling schminken', sternchen: 'Sternchen auf die Backen' }[w.schminke.motiv]; case 'bart': return { ab: 'Bart abrasieren', kurz: 'Bart kurz trimmen', schnurr: 'Nur der Schnurrbart bleibt', lang: 'Langer Bart mit Wachstrank' }[w.bart];
		}
		const d = (w.deko || [])[+id.slice(4)]; return d ? `${d[1]} ${DEKO[d[0]][d[1] > 1 ? 1 : 0]}` : id;
	}
	// Bezahlung: Grundpreis nach Aufwand, Trinkgeld nach Sternen und Service
	function lohn(k, liste, sterne, nett, sauber) {
		const punkte = liste.filter((c) => c.id !== 'schaum').length, preis = Math.round((22 + punkte * 11) * (k.extra || 1) * (0.4 + 0.12 * sterne));
		return { preis, tipp: [0, 0, 0, 4, 10, 20][sterne] + nett * 4, sauber: sauber ? 5 : 0 };
	}
	const RAENGE = [[0, 'Aushilfe'], [3, 'Azubi'], [8, 'Schnittprofi'], [16, 'Haarkunst'], [30, 'Meistersalon'], [50, 'Starsalon'], [80, 'Haarlegende']];
	const rang = (n) => RAENGE.filter(([a]) => n >= a).pop()[1], naechster = (n) => RAENGE.find(([a]) => a > n);

	const BUCH = [...LOOKS.map((l) => l.id), ...GAESTE.map((g) => g.name)], MOEBEL = () => FS.MOEBEL || {};
	const neuerStand = () => ({ v: 1, taler: 60, kunden: 0, sterne: 0, tag: 1, heute: 0, tagTaler: 0, besitz: [...START], ...ERSTE, cape: 'streifen', name: 'Friseursalon', sachen: [['ente', 176, 209]], leute: [], buch: {}, ton: true, musik: true, vorlesen: true, zuletzt: [], album: [], hilfe: {} });
	function pruefeStand(o) {
		const s = neuerStand(); if (!o || typeof o !== 'object') return s;
		for (const k of ['taler', 'kunden', 'sterne', 'tag', 'heute', 'tagTaler']) if (Number.isFinite(o[k])) s[k] = clamp(Math.floor(o[k]), k === 'tag' ? 1 : 0, 9999999);
		for (const k of ['ton', 'musik', 'vorlesen']) if (typeof o[k] === 'boolean') s[k] = o[k];
		if (Array.isArray(o.besitz)) s.besitz = [...new Set([...START, ...o.besitz.filter((x) => x in PREIS)])];
		for (const k of [...WAHLDINGE, 'cape']) if (s.besitz.includes(`${k}:${o[k]}`)) s[k] = o[k];
		if (typeof o.name === 'string' && o.name.trim()) s.name = o.name.trim().slice(0, 18);
		// Aufgestellte Stücke. Ältere Spielstände kennen nur den Besitz, dann kommt alles an seinen Platz
		const da = (id) => MOEBEL()[id] && s.besitz.includes('e:' + id);
		s.sachen = []; if (Array.isArray(o.sachen)) { const schon = new Set(); s.sachen = o.sachen.filter((q) => Array.isArray(q) && da(q[0]) && Number.isFinite(q[1]) && Number.isFinite(q[2]) && !schon.has(q[0]) && schon.add(q[0])).map(([id, x, y]) => [id, clamp(Math.round(x), -2000, 2000), clamp(Math.round(y), -2000, 2000)]); }
		else s.sachen = Object.keys(MOEBEL()).filter((id) => id !== 'ente' && da(id)).map((id) => [id, MOEBEL()[id].x, MOEBEL()[id].y]);
		if (Array.isArray(o.leute)) s.leute = o.leute.filter((q) => Array.isArray(q) && typeof q[0] === 'string').slice(-5).map((q) => [q[0].slice(0, 40), String(q[1] || '').slice(0, 40), clamp(+q[2] || 1, 1, 5)]);
		if (o.buch && typeof o.buch === 'object') for (const k of BUCH) if (o.buch[k] > 0) s.buch[k] = clamp(Math.floor(o.buch[k]), 1, 5);
		if (Array.isArray(o.zuletzt)) s.zuletzt = o.zuletzt.filter((x) => typeof x === 'string').slice(-6);
		if (Array.isArray(o.album)) s.album = o.album.filter((a) => a && typeof a.bild === 'string' && /^data:image\/(jpeg|webp|png);base64,/.test(a.bild)).slice(0, 24).map((a) => ({ bild: a.bild, name: String(a.name || '').slice(0, 40), look: String(a.look || '').slice(0, 40), sterne: clamp(+a.sterne || 0, 0, 5) }));
		if (o.hilfe && typeof o.hilfe === 'object') s.hilfe = o.hilfe;
		return s;
	}

	Object.assign(FS, { UMBAU, BUCH, FARBEN, NATUR, BUNT, hex, LADEN, PREIS, LOOKS, GAESTE, DEKO, ZOPF, HAUT, KLEID, gesicht, kunde, haare, aufgabe, lohn, rang, naechster, neuerStand, pruefeStand, fertig });
})();
