// node packen.js <Ziel>: packt das Spiel samt Auswahl von lerex.org zum Hochladen
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const ziel = process.argv[2] && path.resolve(process.argv[2]);
if (!ziel) { console.error('Aufruf: node packen.js <Ziel>'); process.exit(1); }
if (fs.existsSync(ziel) && fs.readdirSync(ziel).length) { console.error(`${ziel} ist nicht leer`); process.exit(1); }
const spiel = path.join(__dirname, '..'), auswahl = path.join(spiel, '../startseite'), D = path.join(ziel, 'spiele/friseursalon');
fs.mkdirSync(D, { recursive: true });
for (const f of ['index.html', 'icon.png', 'manifest.webmanifest', 'css', 'fonts', 'js']) fs.cpSync(path.join(spiel, f), path.join(D, f), { recursive: true });
for (const f of ['index.html', 'projekte.js', 'icon.png', 'bilder', 'fonts', 'feedback.php', 'feedback-einstellungen.beispiel.php']) fs.cpSync(path.join(auswahl, f), path.join(ziel, f), { recursive: true });

// Jede Datei bekommt eine Kennung aus ihrem Inhalt, damit Browser nach einem Update nichts Altes zeigen
const kennung = (f) => crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex').slice(0, 8);
const seite = path.join(D, 'index.html');
fs.writeFileSync(seite, fs.readFileSync(seite, 'utf8').replace(/(src|href)="((?:css|js)\/[^"?]+)"/g, (_, a, f) => `${a}="${f}?v=${kennung(path.join(D, f))}"`));
console.log('Fertig:', ziel);
