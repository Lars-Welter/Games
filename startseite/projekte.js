"use strict";
// Die Einträge auf lerex.org. Ein neues Spiel oder Programm braucht nur einen neuen Eintrag hier:
//
//   ordner:   Ordner auf dem Webspace, zum Beispiel "spiele/mein-spiel/" oder "programme/mein-programm/"
//   name:     Überschrift des Eintrags
//   nameEn:   (freiwillig) der Name auf Englisch
//   art:      "Spiel" oder "Programm"
//   text:     ein, zwei Sätze. en: dasselbe auf Englisch
//   bild:     Bild im Ordner "bilder", am besten 1200 x 620
//   farbe:    (freiwillig) Farbe der Karte, schrift: Farbe der Schrift darauf, sonst Weiß
//   stand:    (freiwillig) Name, unter dem das Programm im Browser seinen Stand sichert
//
// Schreibt ein Spiel seinen Fortschritt nach localStorage unter "lerex:" + Ordnername, zum Beispiel
// "lerex:blue-world" = "Level 37", steht er mit auf der Karte.
const PROJEKTE = [
	{
		ordner: "spiele/blue-world/", farbe: "#1a62c8", name: "Blue World", art: "Spiel", bild: "blue-world.jpg", stand: "blue-world-save",
		text: "Jump-and-Run mit 200 Leveln. Lars kämpft gegen Flamm Grudo, sammelt Münzen, kauft Waffen und baut ein Dorf auf.",
		en: "A platform game with 200 levels. Lars fights Flamm Grudo, collects coins, buys weapons and builds a village.",
	},
	{
		ordner: "spiele/strich-und-tor/", farbe: "#cf2a22", name: "Strich und Tor", art: "Spiel", bild: "strich-und-tor.jpg?v=4", stand: "strich-und-tor",
		text: "Fußball, sieben gegen sieben. Zeichne Pässe, Flanken und Schüsse mit dem Finger, steig in der Liga auf und hol den Pokal. Mit eigenem Wappen und Trikot.",
		en: "Football, seven a side. Draw passes, crosses and shots with your finger, climb the league and win the cup. With your own crest and kit.",
	},
	{
		ordner: "spiele/tierhof/", farbe: "#ffc933", schrift: "#3d1f33", name: "Mein Tierhof", nameEn: "My Pet Farm", art: "Spiel", bild: "tierhof.jpg?v=2", stand: "tierhof-save",
		text: "Sechs Tiere pflegen, füttern und verkleiden, über 20 Minispiele, Tierbabys, Stickeralbum und eine eigene Tierarztpraxis. Ab 7 Jahren.",
		en: "Care for six animals, play more than 20 mini games, raise baby animals, collect stickers and run your own vet practice. From age 7.",
	},
	{
		ordner: "spiele/friseursalon/", farbe: "#cc1c5c", name: "Friseursalon", nameEn: "Hair Salon", art: "Spiel", bild: "friseursalon.jpg", stand: "friseursalon",
		text: "Immer neue Kunden mit neuen Wünschen. Waschen, schneiden, färben, flechten und schminken, dazu den Salon umbauen und Geschichten vorlesen lassen.",
		en: "New customers with new wishes all the time. Wash, cut, dye, braid and paint faces, redecorate the salon and have stories read to you.",
	},
];
