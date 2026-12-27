# Librerías incluidas

Se sirven desde la propia app para no depender de un CDN. Todas permiten uso comercial.

| Librería | Versión | Licencia | Para qué |
| --- | --- | --- | --- |
| [mediabunny](https://github.com/Vanilagy/mediabunny) | 1.65.2 | MPL-2.0 (sin cambios) | Exportar MP4 |
| [lottie-web](https://github.com/airbnb/lottie-web) (lottie_canvas) | 5.13.0 | MIT | Stickers animados |
| [MediaPipe Tasks Vision](https://github.com/google-ai-edge/mediapipe) | 0.10.35 | Apache-2.0 | Quitar el fondo a una persona |
| [RNNoise](https://github.com/xiph/rnnoise), compilado por [shiguredo/rnnoise-wasm](https://github.com/shiguredo/rnnoise-wasm) (`rnnoise.wasm`, sin cambios) | 2022.2.0 | BSD-3-Clause / Apache-2.0 | Quitar el ruido de fondo de la voz |

Los modelos se descargan la primera vez desde Hugging Face (Whisper, `onnx-community/whisper-*_timestamped`, MIT) y Google (selfie segmenter, Apache-2.0), y quedan guardados en el navegador.

Transformers.js 4.3.2 (Apache-2.0) y su motor ONNX Runtime Web (MIT) se cargan desde cdn.jsdelivr.net, igual que en el CRM.

Fase 2:
- Stickers animados: Noto Animated Emoji de Google (fonts.gstatic.com, Apache-2.0 / CC BY 4.0).
- Voz en off: Piper TTS en el navegador (@mintplex-labs/piper-tts-web 1.0.5, MIT) desde cdn.jsdelivr.net; voces de Piper (huggingface.co/diffusionstudio/piper-voices), ONNX Runtime desde cdnjs.
- B-roll: API de Pexels y de Pixabay con la clave gratis de cada persona. Vídeos con licencia libre de cada servicio.

Efectos (`src/efectos.js`), se descargan solo al usarlos:
- Recorte preciso de personas en fotos y en «Quitar personas»: selfie multiclass de MediaPipe (Google, Apache-2.0).
- Relleno del fondo en «Quitar personas»: LaMa (Apache-2.0), versión reducida `huggingface.co/othytenk/lama-int4-int8`, con ONNX Runtime Web 1.31.1 (MIT) desde cdn.jsdelivr.net.
