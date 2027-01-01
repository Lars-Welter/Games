<?php
// Nimmt Ideen, Fehler und Lob von der Startseite an. Jede Nachricht wird in feedback-daten/ gesichert und,
// wenn in feedback-einstellungen.php eine Adresse steht, zusätzlich per E-Mail geschickt.
// Gespeichert werden nur Spiel, Art, Text, Sprache und Uhrzeit. Die IP-Adresse wird nicht gespeichert, zum Bremsen
// dient eine Prüfsumme mit täglich neuem Schlüssel. Sie gilt eine Stunde und wird mit der nächsten Nachricht gelöscht.
declare(strict_types=1);
ini_set('display_errors', '0');
date_default_timezone_set('Europe/Berlin');
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');

const ARTEN = ['idee' => 'Idee', 'fehler' => 'Fehler', 'lob' => 'Lob'];
const JE_STUNDE = 5;   // so viele Nachrichten je Gerät und Stunde
const JE_TAG = 150;    // so viele insgesamt am Tag
const SPERRE = "<?php http_response_code(404); exit; __halt_compiler();\n"; // Dateien mit dieser ersten Zeile zeigt der Server nicht

function antwort(int $code, string $was): void { http_response_code($code); echo json_encode(['ok' => $code === 200, 'was' => $was]); exit; }

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') antwort(405, 'methode');
if (stripos($_SERVER['CONTENT_TYPE'] ?? '', 'application/json') !== 0) antwort(415, 'format');
$herkunft = $_SERVER['HTTP_ORIGIN'] ?? '';
if ($herkunft !== '') {
	// Ohne Port verglichen, den tauscht ein vorgeschalteter Server manchmal aus
	$von = strtolower((string) (parse_url($herkunft, PHP_URL_HOST) ?: '-'));
	if ($von !== strtolower(preg_replace('/:\d+$/', '', $_SERVER['HTTP_HOST'] ?? ''))) antwort(403, 'herkunft');
}
$roh = file_get_contents('php://input', false, null, 0, 12001);
if ($roh === false || strlen($roh) > 12000) antwort(413, 'lang');
$d = json_decode($roh, true);
if (!is_array($d)) antwort(400, 'format');
foreach (['spiel', 'art', 'text', 'sprache', 'falle'] as $k) if (!is_string($d[$k] ?? '')) antwort(400, 'format');

// Das versteckte Feld füllen nur Programme aus, und die sind auch schneller als jeder Mensch. Sie bekommen dieselbe Antwort.
if (($d['falle'] ?? '') !== '' || !is_numeric($d['dauer'] ?? null) || $d['dauer'] < 2) antwort(200, 'danke');

$text = str_replace(["\r\n", "\r"], "\n", $d['text'] ?? '');
$text = preg_replace('/[^\P{C}\n\t]/u', '', $text); // Steuerzeichen weg
if ($text === null) antwort(400, 'format');
$text = trim(preg_replace('/\n{3,}/', "\n\n", $text));
$laenge = preg_match_all('/./us', $text);
if ($laenge < 3) antwort(422, 'kurz');
if ($laenge > 1000) antwort(422, 'lang');
$art = ARTEN[$d['art'] ?? ''] ?? null;
$spiel = $d['spiel'] ?? '';
if ($art === null || !preg_match('/^[\p{L}\p{N} .,!?&+\-]{1,40}$/u', $spiel)) antwort(400, 'format');
$sprache = ($d['sprache'] ?? '') === 'en' ? 'Englisch' : 'Deutsch';

$ordner = __DIR__ . '/feedback-daten';
if (!is_dir($ordner) && !@mkdir($ordner, 0700) && !is_dir($ordner)) antwort(500, 'speicher');

// Bremse
$f = @fopen("$ordner/zaehler.php", 'c+');
if (!$f || !flock($f, LOCK_EX)) antwort(500, 'speicher');
$z = json_decode(substr((string) stream_get_contents($f), strlen(SPERRE)), true);
$jetzt = time(); $heute = date('Y-m-d');
if (!is_array($z) || ($z['tag'] ?? '') !== $heute) $z = ['tag' => $heute, 'salz' => bin2hex(random_bytes(16)), 'zahl' => 0, 'wer' => []];
$z['wer'] = array_values(array_filter($z['wer'], fn($w) => $w[1] > $jetzt - 3600));
$ip = $_SERVER['REMOTE_ADDR'] ?? '';
if (!filter_var($ip, FILTER_VALIDATE_IP, FILTER_FLAG_NO_PRIV_RANGE | FILTER_FLAG_NO_RES_RANGE)) { // vorgeschalteter Server: die echte Adresse steht im Kopf
	$weg = explode(',', $_SERVER['HTTP_X_FORWARDED_FOR'] ?? ''); $ip = trim(end($weg)) ?: $ip;
}
$ich = substr(hash_hmac('sha256', $ip, $z['salz']), 0, 16);
$oft = count(array_filter($z['wer'], fn($w) => $w[0] === $ich));
$zuviel = $oft >= JE_STUNDE || $z['zahl'] >= JE_TAG;
if (!$zuviel) { $z['wer'][] = [$ich, $jetzt]; $z['zahl']++; }
rewind($f); ftruncate($f, 0); fwrite($f, SPERRE . json_encode($z)); fflush($f); flock($f, LOCK_UN); fclose($f);
if ($zuviel) antwort(429, 'oft');

// Sichern
$datei = "$ordner/nachrichten-" . date('Y-m') . '.php';
$g = @fopen($datei, 'a');
if (!$g || !flock($g, LOCK_EX)) antwort(500, 'speicher');
clearstatcache(true, $datei);
$eintrag = (filesize($datei) ? '' : SPERRE) . "\n===== " . date('d.m.Y, H:i') . " Uhr | $spiel | $art | $sprache =====\n$text\n";
$gesichert = fwrite($g, $eintrag) === strlen($eintrag);
fflush($g); flock($g, LOCK_UN); fclose($g);
if (!$gesichert) antwort(500, 'speicher');

// Und verschicken. Klappt das nicht, liegt die Nachricht trotzdem im Ordner
$e = [];
ob_start(); // Text, der versehentlich vor <?php steht, darf die Antwort nicht stören
try { if (is_file(__DIR__ . '/feedback-einstellungen.php')) $e = include __DIR__ . '/feedback-einstellungen.php'; }
catch (Throwable $fehler) { // Tippfehler in der Datei: Hinweis zu den Nachrichten legen, das Formular läuft weiter
	@file_put_contents($datei, "(Nicht per E-Mail verschickt: Tippfehler in feedback-einstellungen.php, Zeile " . $fehler->getLine() . ")\n", FILE_APPEND | LOCK_EX);
}
ob_end_clean();
$an = is_array($e) ? trim((string) ($e['an'] ?? '')) : ''; $von = is_array($e) ? trim((string) ($e['von'] ?? '')) : '';
if (filter_var($an, FILTER_VALIDATE_EMAIL) && function_exists('mail')) {
	if (!filter_var($von, FILTER_VALIDATE_EMAIL)) $von = $an;
	$worum = $spiel === 'Neues Spiel' ? "$art für ein neues Spiel" : "$art zu $spiel";
	$betreff = '=?UTF-8?B?' . base64_encode("lerex.org: $worum") . '?=';
	$kopf = "From: $von\r\nMIME-Version: 1.0\r\nContent-Type: text/plain; charset=utf-8\r\nContent-Transfer-Encoding: base64";
	@mail($an, $betreff, chunk_split(base64_encode("$text\n\n$worum, Seite auf $sprache, " . date('d.m.Y, H:i') . ' Uhr')), $kopf);
}
antwort(200, 'danke');
