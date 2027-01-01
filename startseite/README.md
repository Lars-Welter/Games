# Die Spielauswahl auf lerex.org

[Alle Spiele](../README.md) · **[lerex.org ansehen](https://lerex.org/)**

![Die Auswahl mit Bild, Beschreibung und Knopf für jedes Spiel](../docs/bilder/startseite.jpg)

Oben treffen sich die Figuren aus allen Spielen in einer Landschaft, jede führt in ihr Spiel. Darunter steht für jedes Spiel eine
große bunte Karte, getrennt nach Spielen und Programmen. Eine Rubrik ohne Einträge erscheint nicht.
Wer schon gespielt hat, findet sein letztes Spiel gleich oben wieder. Ist das Gerät auf dunkel gestellt, wird es in der Landschaft Nacht.
Der Knopf oben rechts wechselt zwischen Deutsch und Englisch.

```
index.html, projekte.js, bilder/, fonts/, icon.png     die Auswahl, die Figuren liegen in bilder/figuren/
spiele/blue-world/                                     Blue World, hier im Repository unter blue-world/
spiele/strich-und-tor/                                 Strich und Tor, hier im Repository unter strich-und-tor/
spiele/tierhof/                                        Mein Tierhof, hier im Repository unter tierhof/
spiele/friseursalon/                                   Friseursalon, hier im Repository unter friseursalon/
spiele/<name>/                                         weitere Spiele
programme/<name>/                                      Programme
```

## Etwas Neues dazustellen

1. Das neue Spiel als fertigen Ordner mit eigener `index.html` nach `spiele/<name>/` legen, ein Programm nach
   `programme/<name>/`. Kleinbuchstaben und Bindestriche, keine Umlaute.
2. Ein Bild, am besten 1200 x 620, nach `bilder/` legen.
3. In `projekte.js` einen Eintrag ergänzen. Was hineingehört, steht dort oben, auch die Farbe der Karte.
   Eine eigene Figur in der Landschaft ist freiwillig, sie kommt in die Liste `SZENE` in `index.html`.
4. In `index.html` die Zahl hinter `projekte.js?v=` um eins erhöhen.

Alle Spiele teilen sich den Speicher des Browsers. Jedes braucht deshalb einen eigenen Namen für seinen
Spielstand, zum Beispiel `mein-spiel-save`. `blue-world`, `strich-und-tor`, `tierhof-save` und `friseursalon` sind vergeben.

Steht der Fortschritt unter `lerex:<ordnername>` im `localStorage`, zeigt ihn die Auswahl neben dem Knopf. Der Text steht dort auf Deutsch, für Englisch
übersetzt `index.html` die Wörter aus der Liste `WORDS`.

Die gewählte Sprache liegt als `de` oder `en` unter `lerex:lang` und für Blue World zusätzlich unter `blue-world-lang`. Unter `lerex:zuletzt` merkt sich die Auswahl das zuletzt geöffnete Spiel. Neue Spiele
können `lerex:lang` lesen und gleich in der richtigen Sprache starten.

`packen.sh <ziel>` baut die Auswahl und Blue World in einen leeren Ordner. Andere Spiele packt er nicht mit, ihre Ordner auf
lerex.org bleiben beim Hochladen einfach liegen.
