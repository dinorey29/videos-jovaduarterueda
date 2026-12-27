#!/bin/bash
# version_red.sh COMPOSICION id red : cambia la tarjeta final para tiktok o youtube y reutiliza el resto del video de listos/
# PAQUETE=carpeta de 'npx remotion bundle' permite armar varios a la vez
set -e
C=$1; k=$2; r=$3; T=$(mktemp -d); V=listos/$k-final.mp4
case $r in tiktok) P='{"cuenta":"@jovanny.cuentos"}';; youtube) P='{"cuenta":"Jovanny Vlogs","boton":"Suscribirse","hecho":"Suscrito ✓"}';; *) exit 1;; esac
R=$(ffprobe -v error -select_streams v -show_entries stream=r_frame_rate -of csv=p=0 $V | cut -d/ -f1)
read I N < <(node -p "const d=require('./src/$k.json'),s=d.scenes.at(-1),w=s.words.find(x=>/recuerda/i.test(x.t)),m=$R/30;Math.floor((s.from_+w.s-2)*m)+' '+d.total*m")
npx remotion render ${PAQUETE:-src/index.ts} $C $T/fin.mp4 --frames=$I-$((N-1)) --props="$P" --codec h264 --crf 16 --pixel-format yuv420p --muted --concurrency 2 --log error
ffmpeg -v error -y -i $V -i $T/fin.mp4 -filter_complex "[0:v]trim=end_frame=$I,setpts=PTS-STARTPTS,format=yuv420p[a];[1:v]setpts=PTS-STARTPTS,format=yuv420p[b];[a][b]concat=n=2:v=1[v]" -map "[v]" -map 0:a -c:v libx264 -preset medium -crf 20 -r $R -c:a copy -movflags +faststart out/$k-$r.mp4
rm -r "$T"; ffprobe -v error -show_entries stream=codec_name,width,height,duration,nb_frames -of csv=p=0 out/$k-$r.mp4; ls -la out/$k-$r.mp4
