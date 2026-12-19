# Librerías incluidas

Se sirven desde la propia app para no depender de un CDN. Todas permiten uso comercial.

| Librería | Versión | Licencia | Para qué |
| --- | --- | --- | --- |
| [mediabunny](https://github.com/Vanilagy/mediabunny) | 1.65.2 | MPL-2.0 (sin cambios) | Exportar MP4 |
| [lottie-web](https://github.com/airbnb/lottie-web) (lottie_canvas) | 5.13.0 | MIT | Stickers animados |
| [MediaPipe Tasks Vision](https://github.com/google-ai-edge/mediapipe) | 0.10.35 | Apache-2.0 | Quitar el fondo a una persona |

Los modelos se descargan la primera vez desde Hugging Face (Whisper, `onnx-community/whisper-*_timestamped`, MIT) y Google (selfie segmenter, Apache-2.0), y quedan guardados en el navegador.

Transformers.js 4.3.2 (Apache-2.0) y su motor ONNX Runtime Web (MIT) se cargan desde cdn.jsdelivr.net, igual que en el CRM.

Fase 2:
- Stickers animados: Noto Animated Emoji de Google (fonts.gstatic.com, Apache-2.0 / CC BY 4.0).
- Voz en off: Piper TTS en el navegador (@mintplex-labs/piper-tts-web 1.0.5, MIT) desde cdn.jsdelivr.net; voces de Piper (huggingface.co/diffusionstudio/piper-voices), ONNX Runtime desde cdnjs.
- B-roll: API de Pexels y de Pixabay con la clave gratis de cada persona. Vídeos con licencia libre de cada servicio.
