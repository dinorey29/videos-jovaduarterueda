# Videos de Temu ("Publica para ganar")
Sacado de 3 grabaciones de pantalla del usuario (28 dic 2026). Los códigos son para compartir. Confirmar el código y el beneficio en la app antes de cada publicación.

## Códigos
| Código | Beneficio | Para quién |
|---|---|---|
| ald720502 | Precio accesible | Nuevos usuarios de la app |
| alc820148 | Kit de cupones de $400.000 / 30% de descuento | Nuevos usuarios de la app |
| inc444642 | Kit de cupones de $400.000 | Todos los usuarios |
| alb525285 | Regalos a $0 | Dice "Solo usuarios de la aplicación" |
| ind419826 | Invitar creadores al equipo (campaña "Únete a mi equipo") | Creadores |

Un solo código por video, con SU beneficio y SU aviso legal, salvo que el usuario pida varios.

## Obligatorio
1. Código y beneficio visibles DURANTE TODO el video: "Busca el código X para [beneficio] en la aplicación TEMU".
2. Gancho en los primeros 3 segundos.
3. Últimos 5 segundos: llamado claro, con voz y en pantalla: descargar Temu, buscar el código y usar el descuento.
4. Últimos 3 segundos: aviso legal en pantalla. Se ve cortado: "Solo para nuevos usuarios de la app. Límite de 1 por usuario. Kit de cupones de varios cupones. Los cupones no se pueden combinar en u..." FALTA el texto completo; no inventarlo, pedirlo al usuario.
5. Descripción con #ad, código, beneficio y hashtags. Se ve cortada: "#ad 🔥¡Busca mi código [alc820148] AHORA para desbloquear un kit de cupones de $400.000 en Temu! Para..." FALTA el resto.
6. Publicación pública. El usuario envía el enlace en la app en máximo 30 días y a la campaña correcta.

## Contenido
- Ganchos: producto llamativo, paquete gigante, antes y después, respuesta a un comentario, "pensé que esto no servía", problema en casa, fecha especial.
- Campaña de muestra gratis: centrarse en el producto. Campaña de marca: centrarse en las actividades de Temu.
- Si es grabación de pantalla: persona real o voz en off.
- Sí: varios ángulos, buena luz, subtítulos claros y sincronizados. No: baja definición, filtros fuertes, poca luz.
- Imagen fija: ordenada, colores coordinados, información clara, producto completo.
- Música sin derechos ajenos; en Instagram y Facebook, "Colección de sonidos de Meta".

## Campaña "Únete a mi equipo" (código ind419826)
- 3 a 5 s de gancho ("¡Estoy formando mi equipo de creadores Temu!").
- 20 a 30 s: 0-8 productos, 8-18 cómo se gana, 18-30 apoyo del equipo.
- 10 s de llamado: "Comenta EQUIPO" o buscar el código, bien visible.
- Bono de $12.500 si se envía a más tardar el 25 de enero.
- La app traduce mal "20-30 años": son segundos.

## Reglas nuestras
- Marcar siempre como publicidad. No prometer ganancias ni decir "me llegó", "lo probé" o un precio si el usuario no lo confirmó.
- Usar los videos reales del usuario; no cambiar cómo se ve o funciona el producto.
- "Recuerda seguirme para más videos" va ANTES de los últimos 5 segundos.
- Pendiente: la pestaña "Qué no hacer" no se vio en las grabaciones.

## Unboxing del 28 dic 2026 (13 productos, 2 partes)
- El usuario pidió: sobre todo las partes donde habla, fotos de la tienda cuando muestra cada cosa, subtítulos dinámicos (blanco grueso y palabra clave cursiva amarilla y naranja, como sus plantillas), gráficos, mucho ritmo, clics y otros sonidos, buscador animado al decir el código, y "like para la parte 2".
- Usa dos códigos a la vez porque el usuario lo pidió: ind419826 y alb525285.
- Pasos (`tools/temu/`, rutas de trabajo dentro de cada archivo): `tr.py` transcribe, `cortes.py` elige tomas y quita silencios, `track.py` y `blur.py` tapan la etiqueta de envío, `base.py` corta (poner salto de línea entre las listas de trabajos), `eventos.py` ancla gráficos a palabras, `mezcla.py` hace el audio, `src/temu/Unboxing.tsx` dibuja (Temu1 y Temu2).
- SIEMPRE revisar que no se lea la etiqueta del paquete: tiene nombre, dirección y teléfono del usuario.
- La cámara frontal graba en espejo: voltear.
- Los videos y audios originales no se suben a GitHub.

## Limpieza de la pared (pedido el 28 dic 2026)
- El usuario quiere la pared limpia, sin manchas, pero con su color y su luz naturales. NO blanquearla.
- Programas en `tools/temu/pared/`: `alin.py` (fotograma medio por toma), `alin2.py`/`al3.py`/`junta.py` (alinear con la referencia) y `limpia.py` (quitar manchas). Correr con `OPENBLAS_NUM_THREADS=1` y procesos separados: con `Pool` se queda pegado.
- La referencia es un momento donde se agacha y se ve la pared entera (IMG_9843, segundos 59,6 a 62).
- Orientación (29 dic 2026): el usuario quiere las tomas TAL COMO LAS GRABÓ (espejo, letras al revés). No voltear sus videos sin preguntarle. La base sigue volteada por los programas, y `Unboxing.tsx` la devuelve con `scaleX(-1)`.
