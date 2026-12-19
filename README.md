# Editor · The District Studio

Editor de vídeo para reels, stories y vídeos de clientes. Es una app web instalable (PWA): funciona en el navegador del ordenador y del móvil, y se puede añadir a la pantalla de inicio como una app.

## Qué hace

- Línea de tiempo con cortes, velocidad, transiciones, textos, stickers, logo y música.
- Subtítulos automáticos por voz (Whisper) en el propio dispositivo: el audio no sale del ordenador.
- Quitar el fondo y seguir a la persona.
- Montaje con IA a partir de un briefing, con la clave de cada persona: Gemini (gratis) o Claude (de pago por uso).
- Marcas de cada cliente (colores, tipografía, logo y reglas de vídeo), importables desde la copia de seguridad del CRM.
- Exportación MP4 hasta 4K.

Todo se guarda en el navegador de cada persona. No hay servidor ni base de datos.

## De dónde sale

El editor es una copia del editor de vídeo del CRM (`copias-hub/index-vNN.html`). El CRM no se modifica.

- `tools/extract-from-crm.js` copia el código del editor y lo que necesita a `src/editor.js`.
- `tools/patch-editor.js` lo adapta para funcionar fuera de claude.ai (modelos, librerías locales y textos).
- `src/glue.js` sustituye lo que el CRM daba: marcas, IA, descargas y arranque.

Para traer una versión nueva del editor del CRM:

```
npm i acorn acorn-walk
node tools/extract-from-crm.js ruta/a/index-vNN.html src/editor.js
node tools/patch-editor.js src/editor.js
```

## Publicar

Es un sitio estático: GitHub Pages lo sirve tal cual desde la rama `main`.
