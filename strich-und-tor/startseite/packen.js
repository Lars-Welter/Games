// node packen.js <Ziel> <Auswahl>: packt das Spiel samt Startseite von lerex.org zum Hochladen
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const [ziel, auswahl] = process.argv.slice(2).map((p) => p && path.resolve(p));
if (!ziel || !auswahl) { console.error('Aufruf: node packen.js <Ziel> <Auswahl>'); process.exit(1); }
if (fs.existsSync(ziel) && fs.readdirSync(ziel).length) { console.error(`${ziel} ist nicht leer`); process.exit(1); }
const spiel = path.join(__dirname, '..'), D = path.join(ziel, 'spiele/strich-und-tor');
fs.mkdirSync(D, { recursive: true }); fs.mkdirSync(path.join(ziel, 'bilder'));
for (const f of ['index.html', 'icon.png', 'manifest.webmanifest', 'css', 'fonts', 'js', 'lib']) fs.cpSync(path.join(spiel, f), path.join(D, f), { recursive: true });
fs.copyFileSync(path.join(__dirname, 'strich-und-tor.jpg'), path.join(ziel, 'bilder/strich-und-tor.jpg'));

// Figuren, Schriften und Feedback der Startseite
for (const f of ['bilder/figuren', 'fonts', 'feedback.php', 'feedback-einstellungen.beispiel.php']) if (fs.existsSync(path.join(auswahl, f))) fs.cpSync(path.join(auswahl, f), path.join(ziel, f), { recursive: true });

// Jede Datei bekommt eine Kennung aus ihrem Inhalt, damit Browser nach einem Update nichts Altes zeigen
const kennung = (f) => crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex').slice(0, 8);
const seite = path.join(D, 'index.html');
fs.writeFileSync(seite, fs.readFileSync(seite, 'utf8').replace(/(src|href)="((?:css|js|lib)\/[^"?]+)"/g, (_, a, f) => `${a}="${f}?v=${kennung(path.join(D, f))}"`));

// Startseite: Eintrag anhängen, falls er noch fehlt, und die Nummer hinter projekte.js erhöhen
let liste = fs.readFileSync(path.join(auswahl, 'projekte.js'), 'utf8'), start = fs.readFileSync(path.join(auswahl, 'index.html'), 'utf8');
if (!liste.includes('"spiele/strich-und-tor/"')) {
	if (!/\n\];\s*$/.test(liste) || !/projekte\.js\?v=\d+/.test(start)) throw new Error('Die Auswahl ist anders aufgebaut als erwartet');
	liste = liste.replace(/\n\];\s*$/, () => '\n' + fs.readFileSync(path.join(__dirname, 'eintrag.js'), 'utf8') + '];\n');
	start = start.replace(/projekte\.js\?v=(\d+)/, (_, n) => `projekte.js?v=${+n + 1}`);
}
fs.writeFileSync(path.join(ziel, 'projekte.js'), liste); fs.writeFileSync(path.join(ziel, 'index.html'), start);
console.log('Fertig:', ziel);
