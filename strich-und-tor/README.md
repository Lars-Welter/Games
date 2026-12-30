# Strich und Tor

Fußballspiel für Tablet, Handy und Computer: sieben gegen sieben. Die Spieler laufen von selbst, Pässe, Flanken und Schüsse zeichnest du mit dem Finger.

## Starten

`index.html` im Browser öffnen. Es gibt keinen Buildschritt, und das Spiel läuft auch ohne Internet.

## Regeln

- **Strich zum Mitspieler:** Pass. Ab 17 Metern wird daraus eine Flanke. Kurven im Strich werden zu Kurven im Ballweg.
- **Strich ins Tor:** Schuss. Wer eines der drei Ziele im Tor trifft, bekommt 100, 250 oder 500 Münzen.
- **Beim Zeichnen** läuft das Spiel in Zeitlupe. Man kann auch schon zeichnen, während der Ball unterwegs ist, dann wird direkt weitergespielt oder geköpft.
- **Gegner am Ball:** Antippen lässt den nächsten eigenen Spieler angreifen.
- **Spielzeit:** zwei Halbzeiten zu je zwei Minuten, mit Jubel und Pausen 3 bis 5 Minuten.
- **Auswechseln:** fünfmal pro Spiel, frische Spieler sind schneller und schießen genauer.
- **Sieg:** 1000 Münzen. Frisuren kosten 500 bis 100.000 Münzen.
- **Turnier:** 16 Mannschaften, vier K.-o.-Runden, zugeloste Gegner. Bei Gleichstand gibt es Elfmeterschießen.

## Aufbau

| Datei | Inhalt |
|---|---|
| `js/daten.js` | Mannschaften, Frisuren mit Preisen, Bälle, Spielstand, Turnier |
| `js/spiel.js` | Spiellogik ohne Grafik (Laufwege, Schüsse, Torwart, Standards, Elfmeter) |
| `js/malen.js` | Wappen, Trikots, Bälle, Rasen, Abendhimmel |
| `js/modell.js` | Hilfen zum Bauen, Ball, Tore, Stadion mit Fans, Fahnen und Flutlicht |
| `js/figur.js` | 3D-Spieler: Gesichter, Frisuren, Kleidung, Bewegungen |
| `js/ansicht.js` | Kamera und Fingerstrich |
| `js/ton.js` | im Browser erzeugte Töne |
| `js/app.js` | Menüs, Shop, Ablauf |

Tests: `node --test strich-und-tor/test/*.test.js`

## Auf lerex.org

Das Spiel liegt dort in `spiele/strich-und-tor/`, neben den anderen Spielen der Auswahl.

`node strich-und-tor/startseite/packen.js <Ziel> <Auswahl>` packt alles zum Hochladen in einen leeren Ordner. `<Auswahl>` ist der Ordner mit der jetzigen Startseite (`index.html` und `projekte.js`). Der Eintrag für das Spiel (`startseite/eintrag.js`) kommt dazu, die anderen Einträge bleiben, und die Browser laden die geänderten Dateien neu. Spielstände liegen im Browser unter `strich-und-tor`.

Verwendet [three.js](https://threejs.org) (MIT) sowie die Schriften Changa One und Figtree (OFL), Lizenzen liegen bei. Alle Vereine sind erfunden.
