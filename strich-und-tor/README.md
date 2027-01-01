# Strich und Tor

Fußballspiel für Tablet, Handy und Computer: sieben gegen sieben. Die Spieler laufen von selbst, Pässe, Flanken und Schüsse zeichnest du mit dem Finger.

## Starten

`index.html` im Browser öffnen. Es gibt keinen Buildschritt, und das Spiel läuft auch ohne Internet.

## Regeln

- **Strich zum Mitspieler:** Pass. Ab 17 Metern wird daraus eine Flanke. Kurven im Strich werden zu Kurven im Ballweg.
- **Strich ins Tor:** Schuss. Wer eines der drei Ziele im Tor trifft, bekommt 200, 500 oder 1000 Münzen.
- **Einfach oder normal:** Im einfachen Modus steht das Spiel, sobald der eigene Spieler den Ball hat, und wartet auf den Strich. „Laufen“ lässt es kurz weitergehen. Gegner fangen seltener ab und greifen vorsichtiger an. Umschalten geht vor dem Spiel und im Pausenmenü.
- **Beim Zeichnen** läuft das Spiel in Zeitlupe. Man kann auch schon zeichnen, während der Ball unterwegs ist, dann wird direkt weitergespielt oder geköpft.
- **Gegner am Ball:** Antippen lässt den nächsten eigenen Spieler angreifen.
- **Spielzeit:** zwei Halbzeiten zu je zwei Minuten, mit Jubel und Pausen 3 bis 5 Minuten. Im einfachen Modus sind die Halbzeiten kürzer, weil das Nachdenken dazukommt.
- **Fouls:** Wer beim Grätschen den Gegner trifft, verursacht einen Freistoß, im Strafraum einen Elfmeter. Vor dem Tor steht eine Mauer: Der Strich muss in einer Kurve außen herum.
- **Wetter:** Abendsonne, Mittag, Flutlicht, Regen (schneller Ball, Torhüter halten schlechter fest) und Schnee (langsamer Ball). Im Freundschaftsspiel wählbar, sonst Zufall.
- **Wiederholung:** Jedes Tor läuft noch einmal in Zeitlupe. Tippen überspringt sie, im Pausenmenü lässt sie sich abschalten.
- **Auswechseln:** fünfmal pro Spiel, frische Spieler sind schneller und schießen genauer.
- **Münzen:** Sieg 1000, Unentschieden 600, Niederlage 300, dazu 200 je Tor, 500 ohne Gegentor, 200 je Stärke des besiegten Gegners und bis zu 1000 für Siege in Folge. Im Turnier gibt es für jede gewonnene Runde eine Prämie, für den Pokal 8000. Frisuren kosten 500 bis 100.000 Münzen.
- **Turnier:** 16 Mannschaften, vier K.-o.-Runden, zugeloste Gegner. Bei Gleichstand gibt es Elfmeterschießen. Turnierspiele, Spitzenspiele und der letzte Spieltag der Liga sind ausverkauft. Vor dem Finale zeigen die Fans eine Choreo mit Farbtafeln und Blockfahne, ein Tipp überspringt sie.
- **Liga:** fünf Ligen, acht Mannschaften, sieben Spieltage. Platz 1 und 2 steigen auf, 7 und 8 ab. Für die Plätze 1 bis 3 gibt es eine Prämie.
- **Aufgaben:** jeden Tag drei neue mit Extra-Münzen, für alle dieselben, dazu ein Geschenk mit 1000 Münzen.
- **Upgrades für Spieler:** Tempo, Schuss, Pass, Dribbling, Abwehr und Ausdauer in acht Stufen, beim Torwart Paraden, Herauslaufen und Abspiel.
- **Upgrades für den Verein:** Sponsor, Stadion, Große Ziele, Kraftraum, Pressing und Ruhiger Blick in je fünf Stufen.
- **Shop:** Frisuren, Torjubel, Schuhe, Handschuhe und Bälle.
- **Elfmeter zu zweit:** Wer im Tor steht, tippt heimlich die Ecke an, dann zieht der andere den Schuss.

## Aufbau

| Datei | Inhalt |
|---|---|
| `js/daten.js` | Mannschaften, Preise, Bälle, Wetter, Spielstand, Turnier, Liga, Tagesaufgaben |
| `js/spiel.js` | Spiellogik ohne Grafik (Laufwege, Schüsse, Torwart, Standards, Fouls, Mauer, Elfmeter) |
| `js/malen.js` | Wappen, Trikots, Bälle, Rasen, Himmel |
| `js/modell.js` | Hilfen zum Bauen, Ball, Tore, Stadion mit zwei Rängen, Fans, Choreo, Blockfahne, Videowand und Flutlicht, Funken, Regen und Schnee |
| `js/figur.js` | 3D-Spieler: Gesichter, Frisuren, Kleidung, Bewegungen, Torjubel |
| `js/ansicht.js` | Kamera, Fingerstrich, Licht und Torwiederholung |
| `js/ton.js` | im Browser erzeugte Töne |
| `js/app.js` | Menüs, Shop, Ablauf |

Tests: `node --test strich-und-tor/test/*.test.js`

## Auf lerex.org

Das Spiel liegt dort in `spiele/strich-und-tor/`, neben den anderen Spielen der Auswahl.

`node strich-und-tor/startseite/packen.js <Ziel> <Auswahl>` packt alles zum Hochladen in einen leeren Ordner. `<Auswahl>` ist der Ordner `startseite`. Der Eintrag für das Spiel (`startseite/eintrag.js`) kommt dazu, die anderen Einträge bleiben, und die Browser laden die geänderten Dateien neu. Spielstände liegen im Browser unter `strich-und-tor`.

Verwendet [three.js](https://threejs.org) (MIT) sowie die Schriften Changa One und Figtree (OFL), Lizenzen liegen bei. Alle Vereine sind erfunden.

## Lizenz

© 2026 Lars Welter. Strich und Tor steht unter der Lizenz [CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/deed.de), der ganze Text liegt in [LICENSE](LICENSE). Du darfst das Spiel weitergeben und verändern, wenn du den Namen nennst und kein Geld damit verdienst. Mitgelieferte Schriften und three.js behalten ihre eigene Lizenz.
