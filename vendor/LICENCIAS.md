# Librerías incluidas

Se sirven desde la propia app para no depender de un CDN. Todas permiten uso comercial.

| Librería | Versión | Licencia | Para qué |
| --- | --- | --- | --- |
| [mediabunny](https://github.com/Vanilagy/mediabunny) | 1.65.2 | MPL-2.0 (sin cambios) | Exportar MP4 |
| [MediaPipe Tasks Vision](https://github.com/google-ai-edge/mediapipe) | 0.10.35 | Apache-2.0 | Quitar el fondo a una persona |

Los modelos se descargan la primera vez desde Hugging Face (Whisper, `onnx-community/whisper-*_timestamped`, MIT) y Google (selfie segmenter, Apache-2.0), y quedan guardados en el navegador.

Transformers.js 4.3.2 (Apache-2.0) y su motor ONNX Runtime Web (MIT) se cargan desde cdn.jsdelivr.net, igual que en el CRM.
