#!/bin/bash
# publicar.sh video.mp4 texto.txt : sube y publica un reel normal en @jovaduarterueda
set -e
B=https://graph.facebook.com/v23.0; IG=17841438825632238; j(){ python3 -I -c "import json,sys;print(json.load(sys.stdin).get('$1',''))"; }
R=$(curl -sS -m 40 -X POST "$B/$IG/media" --data-urlencode media_type=REELS --data-urlencode upload_type=resumable --data-urlencode share_to_feed=true --data-urlencode "caption@$2")
ID=$(echo "$R" | j id); U=$(echo "$R" | j uri); [ -n "$ID" ] || { echo "ERROR $R"; exit 1; }
curl -sS -m 200 -X POST "$U" -H "offset: 0" -H "file_size: $(stat -c %s "$1")" -H "Content-Type: application/octet-stream" --data-binary @"$1"; echo
for i in $(seq 24); do S=$(curl -sS -m 20 "$B/$ID?fields=status_code" | j status_code); [ "$S" = FINISHED ] && break; [ "$S" = ERROR ] && break; sleep 5; done
if [ "$S" != FINISHED ]; then  # la subida directa se atasca a veces: se reintenta con el enlace publico (el video debe estar en main)
  echo "subida directa: $S, pruebo con el enlace"
  ID=$(curl -sS -m 60 -X POST "$B/$IG/media" --data-urlencode media_type=REELS --data-urlencode share_to_feed=true --data-urlencode "video_url=https://raw.githubusercontent.com/dinorey29/videos-jovaduarterueda/main/$1" --data-urlencode "caption@$2" | j id)
  for i in $(seq 40); do S=$(curl -sS -m 20 "$B/$ID?fields=status_code" | j status_code); [ "$S" = IN_PROGRESS ] || break; sleep 5; done
fi
[ "$S" = FINISHED ] || { echo "sin terminar: $S"; exit 1; }
M=$(curl -sS -m 60 -X POST "$B/$IG/media_publish" -d creation_id=$ID); echo "$M"; curl -sS -m 25 "$B/$(echo "$M" | j id)?fields=permalink,timestamp"
