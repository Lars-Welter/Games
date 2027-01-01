<?php
// So kommen die Nachrichten von der Startseite per E-Mail:
// 1. Diese Datei auf dem Webspace kopieren und die Kopie feedback-einstellungen.php nennen.
// 2. In der Kopie unten die eigene Adresse eintragen. Diese Datei hier so lassen, wie sie ist.
// Die Kopie gehört nicht ins Repository und nicht in eine ZIP. Ohne sie landen die Nachrichten nur im Ordner feedback-daten.
return [
	'an' => '',  // hierhin gehen die Nachrichten
	'von' => '', // Absender, am besten eine Adresse der eigenen Domain. Leer: dieselbe wie oben
];
