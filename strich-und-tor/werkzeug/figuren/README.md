# Figuren bauen

Aus den kostenlosen [Universal Base Characters von Quaternius](https://quaternius.com) (CC0) entsteht hier `js/koerper.js`.
Das Spiel selbst braucht diesen Ordner nicht, er kommt auch nicht mit auf den Webserver.

1. Das kostenlose Paket bei Quaternius laden und entpacken. Gebraucht wird der Ordner `Exports`.
2. `npm install playwright meshoptimizer`
3. `node backen.js <Ordner Exports> ../../js/koerper.js ../../lib/three.min.js`

| Datei | Inhalt |
|---|---|
| `schneiden.js` | schneidet Trikot, Hose, Stutzen, Schuhe und den Torwartsatz zu, formt das Gesicht |
| `packen-browser.js` | sammelt die Netze ein und misst den Schädel für die Frisuren aus |
| `backen.js` | vereinfacht die Netze (eine feine und eine sparsame Fassung) und schreibt die Datei |
| `gltf.js` | GLTFLoader aus three.js (MIT) |

Mit `ARM` lässt sich die Länge der Arme einstellen (1 = wie im Paket, Vorgabe 0.87). Mit `BEIDE=1` kommt auch der zweite Körper komplett mit in die Datei. Ohne Angabe liefert er nur die lange Frisur.
