#!/bin/bash
# publicar.sh listos/video.mp4 texto.txt : publica un reel normal en @jovaduarterueda
# El video debe estar en la rama main (Instagram lo descarga de ahi). La subida directa se atascaba siempre (27 dic).
set -e
B=https://graph.facebook.com/v23.0; IG=17841438825632238; j(){ python3 -I -c "import json,sys;print(json.load(sys.stdin).get('$1',''))"; }
V=https://raw.githubusercontent.com/dinorey29/videos-jovaduarterueda/main/$1
N=$(curl -sSIL -m 40 "$V" | tr -d '\r' | awk 'tolower($1)=="content-length:"{n=$2}END{print n}'); [ "$N" = "$(stat -c %s "$1")" ] || { echo "ERROR: $1 no esta igual en main"; exit 1; }
R=$(curl -sS -m 60 -X POST "$B/$IG/media" --data-urlencode media_type=REELS --data-urlencode share_to_feed=true --data-urlencode "video_url=$V" --data-urlencode "caption@$2")
ID=$(echo "$R" | j id); [ -n "$ID" ] || { echo "ERROR $R"; exit 1; }
for i in $(seq 60); do S=$(curl -sS -m 20 "$B/$ID?fields=status_code" | j status_code); [ "$S" = IN_PROGRESS ] || break; sleep 5; done
[ "$S" = FINISHED ] || { echo "sin terminar: $S"; exit 1; }
M=$(curl -sS -m 60 -X POST "$B/$IG/media_publish" -d creation_id=$ID); echo "$M"; curl -sS -m 25 "$B/$(echo "$M" | j id)?fields=permalink,timestamp"
