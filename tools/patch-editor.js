// Adapta el editor copiado del CRM para funcionar fuera de claude.ai.
const fs=require('fs');const f=process.argv[2];let s=fs.readFileSync(f,'utf8');
const rep=(a,b,all)=>{if(!s.includes(a))throw new Error('No encontrado: '+a.slice(0,80));s=all?s.split(a).join(b):s.replace(a,()=>b)};
// 1) Modelos de voz: se descargan de Hugging Face (antes estaban guardados en el hub)
{const i=s.indexOf('const VOZ={'),j=s.indexOf('\n',i);const line=s.slice(i,j);
 const obj=Function('return '+line.slice('const VOZ='.length).replace(/;\s*$/,''))();
 const nv={ver:"2",tf:obj.tf,m:{}};for(const k in obj.m)nv.m[k]={repo:"onnx-community/whisper-"+k+"_timestamped",cfg:obj.m[k].cfg};
 s=s.slice(0,i)+'const VOZ='+JSON.stringify(nv)+';'+s.slice(j);}
rep(`    let got=0;const tot=[...Object.values(m.files),m.ort].reduce((a,f)=>a+f.parts.reduce((x,p)=>x+p[1],0),0),on=n=>{got+=n;say("prog",{p:got/tot})};
    const mem={};for(const n in m.files)mem[n]=await file(m.files[n],on);
    const w=T.env.backends.onnx.wasm;w.wasmBinary=await file(m.ort,on);w.numThreads=self.crossOriginIsolated?Math.min(4,navigator.hardwareConcurrency||1):1;
    Object.assign(T.env,{useWasmCache:false,useBrowserCache:false,allowLocalModels:false,allowRemoteModels:true});
    const enc=new TextEncoder();for(const n in m.cfg)mem[n]=enc.encode(m.cfg[n]).buffer;
    T.env.fetch=async u=>{const s=String(u&&u.url||u),n=Object.keys(mem).find(x=>s.endsWith("/"+x));return n?new Response(mem[n],{headers:{"content-length":String(mem[n].byteLength)}}):new Response("",{status:404})};
    say("start",{});
    pipe=await T.pipeline("automatic-speech-recognition","hub/voz",{device:"wasm",dtype:{encoder_model:"int8",decoder_model_merged:"int8"}});
    for(const n in mem)delete mem[n];say("ready",{});`,
`    const w=T.env.backends.onnx.wasm;w.numThreads=self.crossOriginIsolated?Math.min(4,navigator.hardwareConcurrency||1):1;
    Object.assign(T.env,{useBrowserCache:true,allowLocalModels:false,allowRemoteModels:true});
    const enc=new TextEncoder(),mem={};for(const n in m.cfg)mem[n]=enc.encode(m.cfg[n]).buffer;
    const F=T.env.fetch||fetch;T.env.fetch=async(u,o)=>{const s=String(u&&u.url||u),n=Object.keys(mem).find(x=>s.endsWith("/"+x));return n?new Response(mem[n],{headers:{"content-length":String(mem[n].byteLength)}}):F(u,o)};
    const fl={};
    say("start",{});
    pipe=await T.pipeline("automatic-speech-recognition",m.repo,{device:"wasm",dtype:{encoder_model:"int8",decoder_model_merged:"int8"},progress_callback:p=>{if(p.status==="progress"&&p.total){fl[p.file]=[p.loaded,p.total];let a=0,b=0;for(const k in fl){a+=fl[k][0];b+=fl[k][1]}say("prog",{p:b?a/b:0})}}});
    say("ready",{});`);
rep(`  const abs=(k,f)=>({key:VOZ.ver+"/"+k,size:f.size,parts:f.parts.map(([i,n])=>[new URL("/_blob/"+i,location.href).href,n])}),M=VOZ.m[id];`,`  const M=VOZ.m[id];`);
rep(`await vzAsk({k:"load",tf:VOZ.tf,ort:abs("ort",VOZ.ort),files:Object.fromEntries(Object.entries(M.files).map(([n,f])=>[n,abs(id+"/"+n,f)])),cfg:M.cfg},"ready"`,`await vzAsk({k:"load",tf:VOZ.tf,repo:M.repo,cfg:M.cfg},"ready"`);
// 2) Persona (quitar fondo): MediaPipe Tasks Vision en vez del modelo guardado en el hub
{const i=s.indexOf('const VSEG={'),j=s.indexOf('const veCutMsg=');
 s=s.slice(0,i)+`const VSEG={};
const VSEG_MP={v:"0.10.22",model:"https://storage.googleapis.com/mediapipe-models/image_segmenter/selfie_segmenter/float16/latest/selfie_segmenter.tflite"};
`+s.slice(j);}
{const i=s.indexOf('function veSegAsk('),j=s.indexOf('function veSeg(');s=s.slice(0,i)+s.slice(j);}
{const i=s.indexOf('function veSeg('),j=s.indexOf('const VMF=');
 s=s.slice(0,i)+`function veSeg(im,w,h){
  const run=async()=>{
    if(!VSEG.m){veCutMsg(i18Str("Descargando el modelo…"));
      const base="https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@"+VSEG_MP.v;
      const V=await import(base+"/vision_bundle.mjs");const fs=await V.FilesetResolver.forVisionTasks(base+"/wasm");
      VSEG.m=await V.ImageSegmenter.createFromOptions(fs,{baseOptions:{modelAssetPath:VSEG_MP.model},runningMode:"IMAGE",outputConfidenceMasks:true,outputCategoryMask:false});veCutMsg("")}
    const c=VSEG.c||(VSEG.c=document.createElement("canvas"));c.width=c.height=256;const g=c.getContext("2d",{willReadFrequently:true});g.drawImage(im,0,0,256,256);
    const o=new Uint8Array(65536);VSEG.m.segment(c,r=>{const d=r.confidenceMasks[0].getAsFloat32Array();for(let i=0;i<65536;i++)o[i]=Math.max(0,Math.min(255,d[i]*255))});
    return o;
  };
  return VSEG.q=(VSEG.q||Promise.resolve()).catch(()=>{}).then(run);
}
`+s.slice(j);}
fs.writeFileSync(f,s);console.log('ok');
// 3) Textos: aquí la IA puede ser Gemini o Claude, y no hay piezas del CRM
{let s2=fs.readFileSync(f,'utf8');const R=[
 ["Que lo decida Claude","Que lo decida la IA"],["Esto es lo que ha entendido Claude","Esto es lo que ha entendido la IA"],["Lo que ha entendido Claude","Lo que ha entendido la IA"],
 ["Claude está entendiendo","La IA está entendiendo"],["Claude no abre enlaces","la IA no abre enlaces"],["y Claude entiende","y la IA entiende"],[": Claude recibe solo",": la IA recibe solo"],
 ["Aquí Claude no puede ver imágenes","Aquí la IA no puede ver imágenes"],["Claude no deja usar el micrófono aquí.","El micrófono no está disponible aquí."],["y Claude monta el vídeo","y la IA monta el vídeo"],
 ["Claude no pudo responder","La IA no pudo responder"],["Claude no está disponible para esta cuenta.","La IA no está disponible."],["No has permitido usar Claude en esta página.","La IA no tiene permiso en esta página."],
 ["Los vídeos se editan en tu navegador y solo se suben si guardas el resultado en una pieza.","Los vídeos se editan en tu navegador y no se suben a ningún sitio."],
 ["and Claude understands","and the AI understands"],["Claude edits the video","the AI edits the video"],["What Claude has understood","What the AI understood"]];
 for(const [a,b] of R)s2=s2.split(a).join(b);fs.writeFileSync(f,s2);}
// 4) Librerías servidas desde la propia app (carpeta vendor/). Transformers.js sigue en jsdelivr, como en el CRM.
{let s3=fs.readFileSync(f,'utf8');const R=[
 ['const VMB="https://cdn.jsdelivr.net/npm/mediabunny@1.65.2/dist/bundles/mediabunny.min.mjs";','const VMB=new URL("vendor/mediabunny.min.mjs",location.href).href;'],
 ['const base="https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@"+VSEG_MP.v;','const base=new URL("vendor/tasks-vision",location.href).href;'],
 ['const VSEG_MP={v:"0.10.22",','const VSEG_MP={']];
 for(const [a,b] of R){if(!s3.includes(a))throw new Error('No encontrado: '+a.slice(0,60));s3=s3.split(a).join(b)}fs.writeFileSync(f,s3);}
