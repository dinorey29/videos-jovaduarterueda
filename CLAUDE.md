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
