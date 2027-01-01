# Reglas de la cuenta @jovaduarterueda
- Responder al dueño en español sencillo.
- Dos reels normales al día: 10:00 a. m. animales y 6:00 p. m. datos del mundo (hora de Colombia). Lunes, miércoles y viernes, 12:30 p. m., uno de tendencia. El plan está en la hoja "Calendario de videos @jovaduarterueda".
- Voz siempre `voz/referencia.wav` (Hombre 1), español neutro latino, mediana de tono de 95 a 145 Hz.
- Estilo de película 3D, música de fondo, pocas transiciones y sonidos de transición distintos entre sí.
- Todo video termina con "recuerda seguirme para más videos".
- Guion e imágenes propios. Cada dato con fuente comprobada, guardada en `fuentes-X.md` y visible en pantalla.
- Tendencias: solo hechos confirmados por dos fuentes. Sin rumores, vida privada ni imágenes falsas de personas reales.
- Revisar una hoja de fotogramas y el audio antes de publicar.
- Nunca guardar claves en este repositorio.

## Variedad y realismo (pedido por el dueño el 26-dic-2026)
- El video de las islas le pareció muy tranquilo: se veía casi siempre la misma isla. No repetir ese error.
- Cambiar de imagen cada 1,5 a 3 segundos: otro lugar, objeto, plano o ángulo. Nunca reutilizar un mismo escenario para dos países, animales o ideas.
- Mostrar exactamente lo que dice la voz en ese momento, con un ejemplo concreto (si dice "compró tierras para su comida", se ven cultivos, no un mapa vacío).
- En cada lugar, enseñar cosas típicas y reales: gente, comida, casas, animales, transporte, fiestas, paisajes. Comprobar que de verdad son de ahí.
- Más realista y menos caricatura: combinar fotos y videos reales de licencia libre (con movimiento de cámara y profundidad) con 3D de materiales y luz realistas. Mucho movimiento.
- Material real: solo dominio público, CC0, CC BY o CC BY-SA; guardar autor, licencia y enlace en `fuentes-X.md` y dar crédito en la publicación. No usar material de otros creadores.
- "Pocas transiciones" sigue vigente: cortes directos entre imágenes, sin efectos repetidos.
- Antes del render, revisar la hoja de fotogramas: si dos cuadros seguidos parecen iguales, cambiar uno.

## Fórmula principal desde el 26-dic-2026: "la orca"
Referencia elegida por el dueño: tiktok.com/@dateunshortxtra/video/7719325330594434310 (3,8 M de vistas, 110 s). Pidió que los próximos videos se vean así de animados. Copiar la fórmula, nunca su guion, personajes, dibujos ni logo. Si choca con lo de arriba, manda esta sección; las fotos reales quedan como apoyo.

Imagen
- Ilustración 2D por capas tipo recorte: formas limpias, textura de puntos, luz y sombra suaves, colores intensos y fondo con profundidad (parallax).
- Personajes propios articulados: ojos, boca, brazos, aletas y cola se mueven siempre; reaccionan (miedo, sorpresa, alivio). Un humano propio que representa a "tú".
- La acción que dice la voz ocurre en pantalla: muerde, persigue, suelta, se hunde. Cámara siempre en movimiento.
- Escenario nuevo cada 3 a 10 s y algo nuevo en pantalla cada 1 a 2 s: día, atardecer, noche, fondo del mar, espacio, corte transversal.
- Gráficos encima: visor de esquinas, círculo punteado, línea de medida, contador, etiqueta con dato o fecha, burbuja de pensamiento, tachado, comparación lado a lado.
- Subtítulos arriba, en mayúsculas gruesas, palabra por palabra, con la palabra clave en color.

Guion (60 a 110 s)
1. Pregunta imposible en los primeros 5 s, ya con la acción en pantalla.
2. Dos o tres pruebas de lo increíble, cada una con su dato.
3. "Y tú..." mete al espectador en la historia.
4. Contradicción que rompe la explicación fácil, con un caso real (fecha y lugar).
5. "Entonces, ¿por qué...?" y la mejor explicación, con matices honestos ("que se sepa", "confirmada").
6. Ejemplo que la demuestra, giro sorprendente e historia poco conocida.
7. Cierre que devuelve a la pregunta inicial y "recuerda seguirme para más videos".
Frases cortas, sin relleno; cada una deja una duda que contesta la siguiente.

## YouTube Shorts
- Con cada video nuevo, añadir su título y descripción a `youtube.md` y enviárselos al dueño junto con el video.

## Formato aprobado
- El dueño aprobó el formato de `listos/islas-final.mp4` ("ese formato me encantó", 26-dic-2026). Es el modelo para todos los videos: usar `src/kit.tsx` y seguir la estructura de `src/Islas.tsx`, con escenas, personajes y objetos nuevos en cada video.
- Para un video nuevo: guion-X.json, `tools/voz.py`, `tools/tiempos.py`, una entrada en `tools/audio_serie.py` y `src/X.tsx` con `make()` de `src/serie.tsx` (modelos: Llorona, Mohan, Tornado, Universo). Revisar con `node tools/muestras.cjs X carpeta auto`.
- Entregar siempre textos para Instagram (`caption-X.txt`), YouTube (`youtube.md`) y TikTok (`tiktok.md`).
- Leyendas: decir que es leyenda y que hay versiones; tratar con respeto a pueblos indígenas y campesinos.

## Formato mejorado (pedido por el dueño el 26-dic-2026 en la noche; manda sobre lo anterior)
Referencias: tiktok.com/@dateunshortxtra/video/7717727176979647752 (calamares, 5 M de vistas, 107 s, 60 cuadros por segundo) y https://vt.tiktok.com/ZSt8orCP3/ (historia de Eusebio, 19 M de vistas, 195 s, 3D). Copiar la técnica, nunca guion, personajes, dibujos ni logo.
- Informativos: 60 cuadros por segundo con `make60()` de `src/serie60.tsx` (modelo: `src/Tortuga.tsx`). Cada escena entra con impulso de cámara (in, out, up, down, left, right) y anticipa la siguiente; variar las entradas. Cuerpos flexibles (aletas, tentáculos y colas con la punta retrasada), párpados, rebote al aparecer, medidas y contadores. Paleta corta: fondo azul o turquesa, un color fuerte y verde limón para datos. Se vale tomar más tiempo de render.
- Historias y leyendas: 3D con luz de cine (three.js): atardecer y noche, luna, sombras largas, brillo de fuego, niebla, personajes propios de ojos grandes con gestos, primeros planos y planos abiertos, una idea visual por frase. Subtítulo pequeño: palabra actual en blanco y las anteriores en gris.
- Música según el tema de cada video (estilo propio en `tools/audio_serie.py`) y que cambie de intensidad con la historia.
- Contraseñas: nunca pedirlas ni usarlas. TikTok solo con conexión oficial autorizada por el dueño.

## TikTok y YouTube (por Buffer)
- El usuario aprobó (26 dic 2026) publicar también en TikTok @jovanny.cuentos y YouTube "Jovanny Vlogs" los mismos videos del calendario, a la misma hora que en Instagram.
- Cada red lleva su nombre en la tarjeta final: `tools/version_red.sh COMPOSICION id tiktok|youtube` (parte de `listos/`, crea `out/id-red.mp4`; copiar a `redes/` y subir a GitHub). Para varios a la vez: `npx remotion bundle` una vez y `PAQUETE=carpeta`.
- Luego `upload_asset` con el enlace raw de GitHub y `create_post` (automatic, customScheduled, isAiGenerated true, YouTube short, público, no para niños). Textos: `tiktok.md` y `youtube.md`. Máximo 10 programados por red en el plan gratis.
- Antes de publicar, revisar con `list_posts` y el perfil público que el usuario no lo haya subido ya a mano (el 26 dic ya había subido a YouTube pulpo, islas, elefante y Mohán).

## Skill lemo-opuscar (99 estilos de película hechos con código)
- El usuario pidió usarla (26 dic 2026): https://github.com/lemomo-ai/lemo-opuscar . Si falta: copiar `plugin/skills/lemo-opuscar/` a `~/.claude/skills/` y correr `scripts/setup.sh` (y `deps` antes del primer render).
- Los videos hechos con ella son del usuario, también comerciales. No copiar sus guías (.md) a este repositorio (licencia CC BY-NC).
- Mantener lo nuestro: vertical 1080x1920, voz Hombre 1, final "recuerda seguirme", fuentes verificadas, guion propio.

## Decisión final de estilo (26 dic 2026, noche; manda sobre todo lo anterior)
- Seguir con el estilo de los calamares (`make60`) para no gastar tokens. No usar lemo-opuscar ni otros estilos salvo que el usuario lo pida.
- Pidió: animación fluida "como en tiempo real", explicación clara y detallada paso a paso, todo variado (no repetitivo), aspecto más real y 3D, e iluminación variada como en los calamares.
- Usar siempre `src/luz.tsx`: `<Vol k="mar|atardecer|luna|estudio|fuego|selva">` envuelve personajes y objetos principales (volumen, sombra, contraluz), `<Piso>` pone la sombra en el suelo y `<Aire>` va encima (rayos, polvo, destello). Cambiar de luz entre escenas: mínimo 4 ambientes por video, nunca el mismo más de dos escenas seguidas. Ejemplo: `src/PruebaLuz.tsx`.
- Explicar mostrando: exterior, acercamiento, corte por dentro y proceso en movimiento, con medidas y etiquetas. No repetir plano ni encuadre.
- `Vol` tarda en crear el video (10 s de video, unos 5 min): máximo 2 o 3 por escena, render en segundo plano y por partes en paralelo sin pasar de 4 procesos.
- Ahorrar tokens: reutilizar piezas de `kit.tsx` y de videos anteriores, leer solo lo necesario, una hoja de muestras antes del render y una después.
- El usuario aprobó la luz de `out/prueba-luz.mp4` ("me encanta ese formato", 26 dic 2026): dejar la intensidad de `src/luz.tsx` como está y usarla en todos los videos nuevos, desde el del tábano (29 dic).
- Marca de agua `@jovannyduarte01` en todos los videos nuevos (pedido el 26 dic 2026): `src/marca.tsx`. `make60` la pone sola; si un video usa otra base, agregar `<Marca />`. Va igual en Instagram, TikTok y YouTube.
- YouTube por Buffer: solo admite 1 video por día (error visto el 27 dic 2026). Elegir el mejor del día y mandar al usuario el archivo y el texto del otro para que lo suba a mano. Vistas del 26 dic en YouTube: pulpo 2:52 p. m. 1.310, islas 4:41 p. m. 1.255, elefante 5:22 p. m. 1.477, Mohán 6:44 p. m. 6.

## Ideas que YouTube le recomendó al canal (27 dic)
- El usuario pidió hacerlas. YouTube por Buffer: 1 al día; el resto se le manda al usuario (archivo + título + descripción) y lo sube a mano.
- Rana que se congela: hecha (`src/Rana.tsx`, `<Vol box>` limita el filtro a la pieza y es más rápido).
- Madremonte: leyenda; popular en Antioquia y Caldas (Radio Nacional); mitad mujer, mitad monte, cubierta de musgo y hojas. Contarla como leyenda.
- Longyearbyen (Svalbard): NO es ilegal nacer ni morir, eso es un mito. Verdad: no hay entierros de ataúd nuevos desde 1950 por el suelo congelado; las embarazadas viajan antes del parto por falta de hospital grande. Contarlo como mito y verdad.
- Barranquilla (3 lugares): necesita videos grabados por el usuario; no inventar imágenes de lugares reales.
- OJO (27 dic): lo que el usuario sube a mano a YouTube también gasta el cupo diario de Buffer. Si sube algo antes, la publicación programada falla ("daily posting limit"). Orden: primero la de Buffer, después la manual; o todo a mano.
- Decisión del usuario (27 dic): YouTube lo sube Claude por Buffer, UNO AL DÍA a las 2:30 p. m., y se anota en la columna "YouTube (uno por día)" del calendario. Programado: tortuga 28, mapa 29 (la Llorona la subió el usuario el 27). Después, elegir cada día el mejor video ya publicado que falte. El usuario no debe subir nada a mano antes de esa hora.
- Decisión del usuario (27 dic): MÁS LEYENDAS. Una leyenda diaria a las 6:00 p. m. (el 31 dic, a las 2:30 p. m.) y animales a las 10:00 a. m.; los temas de mundo quedaron de reserva ("En pausa", sin fecha). Datos: Instagram, Mohán 61 me gusta y pulpo 12 el mismo día. YouTube al 27 dic 1:27 p. m.: elefante 1.484, pulpo 1.311, islas 1.254, Mohán resubido 901 en menos de 4 horas. Instagram no deja leer vistas (falta permiso), solo me gusta y comentarios.
- META del usuario (27 dic, noche): 26 VIDEOS POR SEMANA EN INSTAGRAM. Lunes a viernes 4 (10:00 animales, 12:30 tendencia lun/mié/vie o corto mar/jue, 15:00 corto, 18:00 leyenda); sábado y domingo 3 (10:00, 15:00, 18:00). Excepción: el 31 dic la Madremonte va a las 14:30 y hace de video de la tarde. Los cortos duran 30 a 40 segundos y reutilizan piezas. En TikTok salen los mismos; en YouTube sigue uno al día. No bajar la calidad ni saltarse la revisión para cumplir el número: si uno no alcanza, avisar.
- Subir videos a GitHub (28 dic): el `git push` normal se queda atascado; usar `git -c http.postBuffer=157286400 push`. Voz en un contenedor nuevo: `pip install qwen-tts librosa soundfile` (torch desde PyPI, download.pytorch.org está bloqueado) y el modelo `Qwen/Qwen3-TTS-12Hz-1.7B-Base`; tarda unos 3 minutos. Video de 40 s: unos 6 minutos con `remotion bundle` y 4 partes en paralelo.
- Si una escena entra de lado o desde abajo, los suelos y fondos deben pasar 450 px de cada borde, también la caja de `Vol`; si no, se ve el corte.

## Meta: SEGUIDORES (pedido por el usuario el 28 dic 2026; guía para guiones nuevos)
- Punto de partida 28 dic, 9:30 a. m.: Instagram 803 seguidores. Me gusta: Mohán 63, países bajo el mar 54, Llorona 23, pulpo 12, rana 11, elefante 5. YouTube: todos entre 1.198 y 1.531 vistas. TikTok: 0 a 3 vistas (dato del 27 dic, 7 p. m.): problema de la cuenta, no del tema.
- Primeros 2 segundos: la acción más fuerte ya en pantalla y una frase que dé miedo o afecte a la persona ("tú", "tu casa", "tu país"). Nada de presentaciones.
- Leyendas: serie "Leyendas de Colombia", con número en pantalla. Antes de la despedida, adelantar la siguiente en una frase ("mañana: el que silba cuando está cerca") y luego "recuerda seguirme para más videos". Solo prometer lo que está en el calendario.
- Mundo: elegir temas con peligro o que toquen a Colombia; evitar listas de datos sin historia.
- Animales: 30 a 45 segundos, un solo misterio, contado como "qué te pasaría a ti".
- Cada video lleva una razón para compartirlo ("mándaselo a alguien que...") y una pregunta fácil de contestar, en el texto de la publicación.
- Revisar cada lunes seguidores, me gusta, vistas y tiempo visto, y cambiar los temas flojos por los que funcionan. Son pocos videos: tratar las conclusiones como pistas.
## Videos de Temu
- Antes de editar o publicar un video de Temu, leer `temu.md` (códigos, requisitos obligatorios y lo que falta). Sus reglas mandan en el orden del cierre.
- Efectos y fondos de apoyo del usuario: ver `recursos.md` (qué se puede usar y qué no).

## GANCHOS (pedido por el usuario el 30 dic 2026; manda en todo guion nuevo)
- Datos propios: YouTube se frena entre 1.100 y 1.550 vistas sin importar el tema (primera prueba); TikTok pasó de 0 a 200-400 desde el 28 dic, con solo 7 a 10 s vistos en los cortos y 14 a 19 s en los de 80 s. Instagram: mejores Mohán 63, Tuvalu 56, Llorona 31, tábano 29. El problema es la retención.
- Estudio de 46 cortos animados con más de 60 M de vistas (cleancapture.co.uk/animated-shorts-hook-study, leído solo en resumen): 43 de 46 ya se mueven en el primer segundo; 9 de 13 explicativos con voz abren con "Si..." o "Cuando..." y dicen "tú".
- Primera frase: máximo unas 12 palabras, "Si / Cuando + tú + consecuencia fuerte". Nada de "¿sabías que", nombres de lugares ni preguntas suaves antes del golpe. Debe ser verdad: el video tiene que cumplir lo que promete.
- Primer cuadro: la consecuencia ya pasando (no el fondo, no el personaje quieto) y sin cortar en los primeros 3 segundos si la acción sigue creciendo.
- Segunda frase: abrir otra duda, no explicar. El nombre del lugar o animal va después del segundo 4.
- Cortos de 25 a 35 s; leyendas de 55 a 70 s. Quitar toda frase que no agregue un dato o un susto.
- Antes de crear, escribir 5 ganchos y elegir el más fuerte. Revisar los números cada lunes con Buffer (list_posts, includeMetrics) y repetir la forma que más se vea completa.
- El calendario ya tiene ganchos nuevos en la columna F: comprobar el dato antes de usarlos.
- RITMO: los canales grandes del formato narran a 160-215 palabras por minuto, primer corte antes de 2 s y plano nuevo cada 2,5-3,5 s (reelpantry.com, 4 canales, 8 videos cada uno). Nosotros íbamos a unas 145. Después de `tools/tiempos.py`, correr SIEMPRE `python3 tools/ritmo.py id 1.12` (no cambia el tono) y luego `audio_serie.py`.
- COMPETENCIA en YouTube (vista el 30 dic 2026): lo que explota esta semana son los "¿y si...?" absurdos con países o la Tierra ("nunca dejara de llover" 2,2 M en 1 día; "doblas el mundo por la mitad" 711 mil en 2 días; "Perú desapareciera" 3,4 M en 1 mes) y el Silbón (450 mil en 3 días). En leyendas ganan la Llorona (17-19 M) y las de otros países contadas como historia real (Teke Teke 31 M, Pascualita 14 M, Pombero 963 mil). Datos sueltos de geografía sin "¿y si...?" rinden poco.
- Para mirar la competencia: buscar en youtube.com/results y ordenar por vistas y antigüedad. Tomar el tema y la forma, nunca el guion ni los dibujos.
- YouTube por Buffer (30 dic 2026): el plan gratis respondió "Automatic publishing to YouTube is not available on the Free plan right now". Mandar al usuario archivo, título y descripción para que lo suba a mano. El nombre del canal cambia en la tarjeta final: usar `version_red.sh ... youtube`.
- RESULTADOS (31 dic 2026, 3:20 p. m., TikTok por Buffer): "¿y si toda Latinoamérica fuera un solo país?" es el mejor de la semana: 472 vistas en menos de 3 horas y 39 % del video visto (13,4 de 34 s). Los demás, entre 338 y 449 vistas y 23 a 29 % visto. Pista: hacer más "si... fuera/desapareciera..." con mapas y que incluyan a la persona. Instagram: jirafa 12 me gusta en 8 horas (los del 30 dic, 5 a 7); 805 seguidores (803 el 28 dic).
- DESCANSO (pedido por el usuario el 31 dic 2026, noche: "Para todas las actividades hasta el sábado"): no crear ni publicar nada el viernes 1 de enero de 2027. Se retoma el sábado 2. Ajolote listo y programado para el sábado 10:00; Bermudas y Hombre Caimán tienen voz, dibujos y textos revisados y solo les falta el render, pasan a sábado 15:00 y 18:00. Las tareas "Crear los videos de mañana" y "Video de tendencia" quedaron apagadas: volver a prenderlas el sábado.
