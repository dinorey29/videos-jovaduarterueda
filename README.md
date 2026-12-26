# videos-jovaduarterueda

Videos 3D de curiosidades para Instagram @jovaduarterueda, hechos con Remotion y three.js.

- `src/`: videos (`Pulpo`, `Mar`, `Elefante`). `src/world*.ts` son los mundos 3D.
- `guion-*.json`: guiones. `fuentes-*.md`: fuentes de los datos. `caption-*.txt`: textos de publicación.
- `voz/`: narraciones y `referencia.wav`, la voz fija de la cuenta (sintética).
- `listos/`: videos terminados.
- `tools/`: voz, tiempos, música y publicación.

## Hacer un video
1. `npm install`
2. Voz: `python tools/voz.py MODELO_BASE guion-X.json voz/X` y `python tools/tiempos.py guion-X.json voz/X` (paquete `qwen-tts` y modelo Qwen3-TTS Base; para Whisper, `HF_HUB_DISABLE_XET=1`).
3. Música y tiempos: `python tools/audio_X.py`
4. `npx remotion render ID out/X-final.mp4 --codec h264 --crf 20 --pixel-format yuv420p --gl=swangle`
5. Publicar: `tools/publicar.sh video.mp4 caption-X.txt`. El token de Meta no está aquí: lo añade el entorno a las peticiones.
