# Friseursalon

Friseurspiel für Tablet, Handy und Computer. Immer neue Kundinnen und Kunden setzen sich auf den Stuhl und wünschen sich eine Frisur.

## Starten

`index.html` im Browser öffnen. Es gibt keinen Buildschritt, und das Spiel läuft auch ohne Internet.

## Regeln

- **Wunsch:** Das Foto zeigt die gewünschte Frisur. Antippen vergrößert es und zeigt, was noch fehlt. Je näher das Ergebnis, desto mehr Sterne und Münzen.
- **Waschen:** Shampoo, Dusche, Handtuch und Föhn. Dreck und Schaum müssen raus, Knoten löst der Kamm.
- **Schneiden:** Schere, Maschine in mehreren Stufen, Rasierer für Glatze und Bart. Der Wachstumstrank macht Haare und Bart wieder länger.
- **Farbe:** drei Pinselbreiten und bis zu 16 Farben. „N“ ist die Naturfarbe.
- **Styling:** Kamm, Lockenstab, Glätteisen, Kreppeisen, Gel, Spray und Glitzer. Gel hält nur in kurzen Haaren steil nach oben.
- **Zöpfe und Schmuck:** Zopf, Flechtzopf und Dutt an drei Stellen, dazu Schleifen, Spangen, Blumen, Brillen, Hüte und mehr. Noch einmal antippen entfernt sie.
- **Bärte:** Stoppeln, Schnurrbart, Kinnbart, Vollbart und langer Bart lassen sich rasieren, trimmen, färben und wachsen lassen.
- **Rückgängig:** nimmt die letzten 60 Schritte zurück. Ein langer Strich zählt als mehrere Schritte.
- **Tag:** fünf Kunden, danach eine Abrechnung. Mit der Zeit kommen schwierigere Wünsche und besondere Gäste wie der Löwe, der Yeti oder der Weihnachtsmann.
- **Laden:** Farben, Werkzeuge, Schmuck, Wände, Umhänge und Einrichtung.
- **Frei frisieren:** ohne Auftrag, mit allen Gästen zur Auswahl. Fotos kommen auf Wunsch ins Album.

## Aufbau

| Datei | Inhalt |
|---|---|
| `js/haar.js` | Haarmodell: jede Strähne ist eine Kette kleiner Glieder mit Länge, Richtung, Locke und Farbe |
| `js/werkzeug.js` | Wirkung der Werkzeuge, Zöpfe, Wunschfrisuren und Bewertung |
| `js/daten.js` | Kundschaft, Wünsche, Laden, Spielstand |
| `js/malen.js` | Haare, Gesichter, Kleidung, Schmuck, Fotos |
| `js/salon.js` | Einrichtung des Salons |
| `js/symbole.js` | Symbole für Werkzeuge und Knöpfe |
| `js/ton.js` | im Browser erzeugte Töne und Musik |
| `js/app.js` | Menüs, Bedienung, Ablauf |

Tests: `node --test friseursalon/test/*.test.js`. Sie prüfen auch, dass jede Wunschfrisur mit den Werkzeugen erreichbar ist.

Ein neuer Wunsch braucht nur eine Zeile in `LOOKS` in `js/daten.js`, ein neuer Gast eine in `GAESTE`.

## Auf lerex.org

Das Spiel liegt dort in `spiele/friseursalon/`, neben den anderen Spielen der Auswahl.

`node friseursalon/startseite/packen.js <Ziel>` packt das Spiel und die Auswahl aus `startseite/` zum Hochladen in einen leeren Ordner. Die anderen Spiele packt es nicht mit, ihre Ordner bleiben auf dem Webspace liegen. Spielstände liegen im Browser unter `friseursalon`.

Verwendet die Schriften Shrikhand und Rubik (OFL), Lizenzen liegen bei.

## Lizenz

© 2026 Lars Welter. Friseursalon steht unter der Lizenz [CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/deed.de), der ganze Text liegt in [LICENSE](LICENSE). Du darfst das Spiel weitergeben und verändern, wenn du den Namen nennst und kein Geld damit verdienst. Mitgelieferte Schriften behalten ihre eigene Lizenz.
