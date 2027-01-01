// Vorlesen mit der Stimme, die das Gerät mitbringt. Ohne Stimme in der Sprache des Spiels bleiben die Knöpfe weg
(function () {
	const FS = globalThis.FS, S = globalThis.speechSynthesis, U = globalThis.SpeechSynthesisUtterance;
	let lauf = 0, uhr = 0, halten = null; // halten: sonst räumt mancher Browser den laufenden Satz weg und das Ende kommt nie an
	const stimmen = () => { try { return S ? S.getVoices().filter((v) => (FS.EN ? /^en\b/i : /^de\b/i).test(v.lang.replace('_', '-'))) : []; } catch { return []; } };
	const stimme = () => { const l = stimmen(); return l.find((v) => v.localService && /anna|petra|helena|markus|katja|samantha|daniel|karen|moira|aria|jenny/i.test(v.name)) || l.find((v) => v.localService) || l[0] || null; };
	// Auf manchen Geräten kommt die Liste erst später, auf anderen nie. Solange sie leer ist, darf man es versuchen
	const kann = () => { if (!S || !U) return false; try { return !S.getVoices().length || stimmen().length > 0; } catch { return false; } };
	const saetze = (t) => { const l = []; for (const m of t.matchAll(/[^.!?]+[.!?…]*[“”"]?\s*/g)) { const v = m[0], a = l[l.length - 1]; if (a && (a.text.trim().length < 24 || (FS.EN ? /^[a-z,”]/ : /^[a-zäöü,“]/).test(v))) a.text += v; else l.push({ text: v, von: m.index }); } return l; };
	// Liest Satz für Satz. o: hoch Tonhöhe, tempo, satz(von, bis), wort(von, bis), ende(fertig)
	function lies(text, o = {}) {
		still(); if (!kann()) return false; text = FS.tr(text); const nr = ++lauf, l = saetze(text), v = stimme(); let i = 0;
		const weiter = () => {
			if (nr !== lauf) return; clearTimeout(uhr); if (i >= l.length) { halten = null; if (o.ende) o.ende(true); return; }
			const q = l[i++], u = halten = new U(q.text.replace(/[„“”"]/g, '').replace(/ … /g, ', ').replace(/…/g, ',')); u.lang = FS.EN ? 'en-GB' : 'de-DE'; if (v) u.voice = v; u.pitch = o.hoch || 1; u.rate = o.tempo || 0.95;
			if (o.satz) o.satz(q.von, q.von + q.text.length); let fertig = false; const aus = () => { if (!fertig) { fertig = true; weiter(); } };
			u.onend = aus; u.onerror = (e) => { if (e.error === 'interrupted' || e.error === 'canceled') return; if (e.error === 'not-allowed') { if (nr === lauf) { lauf++; if (o.ende) o.ende(false); } return; } aus(); };
			uhr = setTimeout(() => { if (nr === lauf && !fertig) { try { S.cancel(); } catch { /* egal */ } aus(); } }, 6000 + q.text.length * 180); // falls die Stimme hängen bleibt
			try { S.speak(u); } catch { aus(); }
		};
		try { S.resume(); } catch { /* egal */ } weiter(); return true;
	}
	function still() { lauf++; clearTimeout(uhr); halten = null; try { if (S && (S.speaking || S.pending)) S.cancel(); } catch { /* egal */ } }
	if (S) { try { S.getVoices(); } catch { /* egal */ } }
	FS.vorlesen = { lies, still, kann, saetze };
})();
