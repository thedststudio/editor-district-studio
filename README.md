# Editor · The District Studio

Editor de vídeo para reels, stories y vídeos de clientes. Es una app web instalable (PWA): funciona en el navegador del ordenador y del móvil, y se puede añadir a la pantalla de inicio como una app.

## Qué hace

- Línea de tiempo con cortes, velocidad, transiciones, textos, stickers, logo y música.
- Subtítulos automáticos por voz (Whisper) en el propio dispositivo: el audio no sale del ordenador.
- Quitar el fondo y seguir a la persona.
- IA sin clave y dentro del navegador (`src/ia.js`): montar el vídeo, proponer 3 ideas, ganchos, textos, pedir cambios con palabras normales, copiar el estilo de otro vídeo, guion y traducir subtítulos. Quien quiera puede poner su clave de Gemini o Claude en Ajustes.
- Marcas de cada cliente (colores, tipografía, logo y reglas de vídeo), importables desde la copia de seguridad del CRM.
- Galería de música (Sonido → Música): 86 canciones de dominio público (CC0) para escuchar, elegir el trozo y añadir al vídeo.
- Varios reels de un vídeo largo (Mágico → Varios reels): escucha una entrevista o un pódcast de hasta 2 horas, propone los mejores trozos con una nota y prepara y exporta los elegidos (`src/reels.js`).
- Voz limpia (Sonido → Voz limpia): quita el ruido de fondo de los clips donde alguien habla, iguala el volumen entre ellos y exporta a unos -14 LUFS. Todo en el navegador, con RNNoise (`src/sonido.js`, `src/rnnoise.js`).
- Rótulos y gráficas (Texto → Rótulos y gráficas): nombres y cargos, titulares, gráficas con tus datos y mapas del mundo y de España, todos animados (`src/graficos.js`, `vendor/mapas/`).
- Exportación MP4 hasta 4K.
- Pestaña «✦ Efectos»: 61 animaciones que se añaden con un clic o escribiendo «/efectos órbita» (órbita, glass, letras detrás, blanco y negro, clones, ojo de pez, golden hour, quitar personas…). Valen para vídeos y fotos (con «Guardar como foto»). No necesitan clave de IA ni envían nada fuera.
- Pestaña «🔥 Viral»: modo viral en un clic, revisión de viralidad (0-100), ganchos (plantillas y con IA), zoom automático, quitar muletillas y sonidos automáticos.
- 12 estilos de subtítulos de creador (Hormozi, MrBeast, karaoke, neón, una palabra…) con emojis automáticos y palabras clave en color, y 7 animaciones de texto nuevas más 4 en bucle.

Todo se guarda en el navegador de cada persona. No hay servidor ni base de datos.

## De dónde sale

El editor es una copia del editor de vídeo del CRM (`copias-hub/index-vNN.html`). El CRM no se modifica.

- `tools/extract-from-crm.js` copia el código del editor y lo que necesita a `src/editor.js`.
- `tools/patch-editor.js` lo adapta para funcionar fuera de claude.ai (modelos, librerías locales y textos).
- `src/glue.js` sustituye lo que el CRM daba: marcas, IA, descargas y arranque.
- Fase 2: B-roll gratis sin clave (también automático; clips elegidos y lista de temas en `src/broll.js`), stickers animados, voz en off con IA en el navegador (Piper) y traducir subtítulos (traductor de Chrome o modelos opus-mt en el navegador).
- `src/viral.js` añade las funciones virales encima del editor copiado, sin tocarlo: así se puede volver a copiar el editor del CRM sin perderlas. `src/fase2.js` hace lo mismo con la fase 2 y `src/efectos.js` con los efectos (el catálogo está en `FX`; ideas del paquete público victorpeel-ux/efectos-claude, dibujadas de nuevo). `src/simple.js` y `src/simple.css` ponen la pantalla de inicio y el editor simplificado (6 grupos en lugar de 12 pestañas, barra al tocar un clip y versión móvil): recolocan lo que ya crea el editor, así que una función nueva solo hay que añadirla a su grupo en `SXG`. `src/pro.css` da el aspecto minimalista (líneas finas, esquinas pequeñas, sin sombras); los colores y las letras siguen en `src/style.css`. `src/bruto.js` («Del bruto») limpia y ordena el material sin editar, y `src/director.js` decide qué lleva cada vídeo en el modo viral (los tipos de vídeo están en `DXTY`). `src/zonas.js` dice dónde va cada cosa en 9:16 (subtítulos, textos, imágenes, ojos y zonas que tapa la red): las medidas están en `ZN`. `src/ia.js` es la IA sin clave: las órdenes que entiende «Pide un cambio» están en `IAR` (para añadir una, basta otra regla); `src/cambios.js` trae más órdenes, «Nuevo proyecto» y los reintentos de la voz. `src/ref.js` («Mágico → Copiar estilo») mide el vídeo de referencia y rehace el montaje con sus cortes, transiciones, movimiento y color. `src/musica.js` es la galería de música: las canciones están en `musica/`, la lista en `musica/lista.js` y las licencias en `musica/LICENCIAS.md`. `src/textos.js` («Texto → Recomendados») propone textos a partir de la voz o de la idea.

Para traer una versión nueva del editor del CRM:

```
npm i acorn acorn-walk
node tools/extract-from-crm.js ruta/a/index-vNN.html src/editor.js
node tools/patch-editor.js src/editor.js
```

## Publicar

Es un sitio estático: GitHub Pages lo sirve tal cual desde la rama `main`.

En cada actualización, sube el número de `src/version.js` (lo usan la app y `sw.js`). Quien tenga el editor abierto ve el aviso «This app has a new version» con el botón «Reload» (igual que el del CRM), que guarda el proyecto antes de recargar (`src/update.js`). Se mira cada 5 minutos y al volver a la ventana.
