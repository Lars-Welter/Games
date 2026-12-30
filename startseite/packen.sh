#!/bin/bash
# packen.sh <target>: the web space of lerex.org, the selection in front, Blue World in spiele/blue-world/
set -e
S="$(cd "$(dirname "$0")" && pwd)"; B="$S/../blue-world"; D="$1/spiele/blue-world"
mkdir -p "$D/fonts" "$1/bilder"
cp "$S"/{index.html,projekte.js,icon.png} "$1/"; cp "$S"/bilder/* "$1/bilder/";
cp "$B"/*.js "$B"/{index.html,stil.css,icon.png,manifest.webmanifest} "$D/"; cp "$B"/fonts/* "$D/fonts/"
