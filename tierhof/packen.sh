#!/usr/bin/env bash
# Baut den fertigen Ordner für lerex.org:  tierhof/packen.sh <leerer Zielordner>
# Danach liegen dort spiele/tierhof/ und bilder/tierhof.jpg.
set -euo pipefail
hier="$(cd "$(dirname "$0")" && pwd)"
ziel="${1:?Bitte einen Zielordner angeben}"
if [ -e "$ziel" ] && [ -n "$(ls -A "$ziel")" ]; then echo "Der Zielordner ist nicht leer: $ziel" >&2; exit 1; fi
mkdir -p "$ziel" && ziel="$(cd "$ziel" && pwd)"
spiel="$ziel/spiele/tierhof"
mkdir -p "$spiel/fonts" "$ziel/bilder"
cd "$hier"
cp index.html style.css ./*.js icon.png manifest.webmanifest "$spiel/"
cp fonts/* "$spiel/fonts/"
cp lerex/tierhof.jpg "$ziel/bilder/"
# Jede Datei bekommt ihre Prüfsumme angehängt, damit der Browser nach einer Änderung neu lädt
for f in style.css *.js; do
  h="$(sha256sum "$f" | cut -c1-8)"
  sed -i "s|\"$f\"|\"$f?v=$h\"|" "$spiel/index.html"
done
echo "Fertig: $ziel"
