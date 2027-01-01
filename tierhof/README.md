# Mein Tierhof

Ein Tierpflege-Spiel für Kinder ab etwa sieben Jahren. Reines HTML, CSS und JavaScript ohne Bauschritt:
`index.html` im Browser öffnen genügt.

## Was es gibt

- **Sechs Tiere:** Katze, Hund und Pferd sind von Anfang an da. Hase, Huhn und Papagei ziehen nach 4, 9 und 15 Pflegen ein.
- **Quatsch:** Die Tiere reden, niesen, haben Schluckauf und pupsen. Alle Sprüche stehen in `witz.js`.
- **Drei Orte auf dem Hof:** Haus (Katze, Papagei), Garten (Hund, Hase) und Stall (Pferd, Huhn). Wischen oder oben antippen, das Kind läuft mit.
- **Eigene Spielfigur:** Frisur, Farben, T-Shirt, Brille. Sie steht auf dem Hof, geht Gassi, reitet und wirft Körner.
- **Heute auf dem Hof:** jeden Tag drei kleine Aufgaben, danach gibt es ein Geschenk mit Sternen oder etwas zum Verkleiden oder Einrichten.
- **Pflege und Minispiele:** streicheln, füttern, bürsten, baden, Gassi gehen, Ball, Tricks, Knochen suchen, Wollknäuel,
  Kartonversteck, Angeln, striegeln, Hufe, Mähne flechten, ausmisten, Ausreiten, Turnier, Möhren ernten, Hoppel-Lauf,
  Sandbad, Eier suchen, Körner fangen, Dusche, Melodien nachspielen, Paare finden, schlafen.
- **Tierarzt:** Wartezimmer mit Patienten, acht Fälle, Untersuchung, Diagnose, Behandlung und Belohnung. Mit den Patienten steigt der Rang.
- **Tierkinder** ab Freundschaftsstufe 3, sie wachsen jeden Tag ein Stück.
- **Extras:** 44 Sticker, Fotoalbum, Verkleiden, Einrichten, Jahreszeiten, Tag und Nacht, Vorlesen, drei Spielstände, drei Schwierigkeiten.

## Dateien

| Datei | Inhalt |
| --- | --- |
| `art.js` | Zeichenhelfer, Bilder für Knöpfe, Verkleidungen |
| `tiere.js` | alle Tiere und Tierkinder |
| `gang.js` | Seitenansicht mit Gelenken: Schritt, Trab, Kanter, Galopp, Hoppeln, Sprung |
| `menschen.js` | Menschen: eigene Figur, Kind an der Leine und im Sattel, Nachbarn, Tierbesitzer, Zuschauer beim Turnier |
| `scenes.js`, `details.js` | Kulissen, Jahreszeiten, Dekoration, Kleinigkeiten |
| `kern.js` | Spielstand, Ton, Oberfläche, Eingabe, Belohnung |
| `pflege.js`, `spiele.js` | Pflege, Läufe und Minispiele |
| `praxis.js` | Tierarztpraxis |
| `witz.js` | Späße auf dem Hof und lustige Texte |
| `extras.js` | Sticker, Fotos, Fenster, Einstellungen, Spielschleife |

Der Zeichenstil: Jede Figur entsteht aus Gruppen, die `umriss()` in `art.js` erst als dunkle, etwas größere Fläche und dann
normal darüber zeichnet. `figur()` legt dafür Linienfarbe und Maßstab fest, `zelle()` malt eine Fläche mit klarer Schattenkante.

Die Reihenfolge der Skripte in `index.html` ist wichtig, sie teilen sich ihre Namen.

## lerex.org

`./packen.sh <leerer Ordner>` baut `spiele/tierhof/` und `bilder/tierhof.jpg` zum Hochladen. Der Eintrag für
`projekte.js` steht in `lerex/eintrag.txt`. Danach in der `index.html` der Startseite die Zahl hinter `projekte.js?v=` um eins erhöhen.

Der Spielstand liegt unter `tierhof-save` im Browser, der Fortschritt für die Startseite unter `lerex:tierhof`.
Die Schrift Baloo 2 steht unter der SIL Open Font License, siehe `fonts/OFL.txt`.

## Lizenz

© 2026 Lars Welter. Mein Tierhof steht unter der Lizenz [CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/deed.de), der ganze Text liegt in [LICENSE](LICENSE). Du darfst das Spiel weitergeben und verändern, wenn du den Namen nennst und kein Geld damit verdienst. Mitgelieferte Schriften behalten ihre eigene Lizenz.
