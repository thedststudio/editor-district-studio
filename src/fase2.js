/* Fase 2 del editor de The District Studio (se carga después de src/viral.js):
   B-roll gratis (Pexels / Pixabay), stickers animados (Noto Animated Emoji + lottie-web),
   voz en off con IA en el navegador (Piper) y traducir subtítulos con la IA de cada persona. */

const X2={q:"",res:[],busy:0,msg:"",tts:null,ttsMsg:"",trMsg:""};
const x2Get=k=>{try{return localStorage.getItem(k)||""}catch(e){return""}},x2Set=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};

/* ---------- utilidades ---------- */
function x2AddOv(id,at,dur){ /* capa a pantalla completa (cubre el encuadre) */
  const o=veNewOv(id,{start:r2(at),vol:0,scale:1,ai:"fade",ao:"fade"});o.outT=Math.min(o.outT,o.inT+dur);
  const k=veFitK(o,false);o.scale=r2(1/Math.max(.05,Math.min(k[0],k[1])));VE.ov.push(o);return o;
}

/* ---------- 1. B-roll ---------- */
async function x2Search(q,n){
  const pk=x2Get("tds-pexels"),px=x2Get("tds-pixabay"),ori=VE.aspect==="16:9"?"landscape":VE.aspect==="1:1"?"square":"portrait",o=[];
  if(!pk&&!px)throw{x2:"Pega tu clave gratis de Pexels o Pixabay."};
  if(pk){const r=await fetch(`https://api.pexels.com/videos/search?query=${encodeURIComponent(q)}&orientation=${ori}&per_page=${n||12}&size=medium`,{headers:{Authorization:pk}});
    if(r.status===401||r.status===403)throw{x2:"La clave de Pexels no es válida."};if(!r.ok)throw{x2:"Pexels no respondió ("+r.status+")."};
    const j=await r.json();for(const v of j.videos||[]){const F=(v.video_files||[]).filter(f=>/mp4/.test(f.file_type||"")&&f.width).sort((a,b)=>Math.abs(Math.min(a.width,a.height)-1080)-Math.abs(Math.min(b.width,b.height)-1080));if(F[0])o.push({id:"pe"+v.id,img:v.image,url:F[0].link,dur:v.duration,by:"Pexels · "+(v.user?.name||""),page:v.url})}}
  if(px&&o.length<(n||12)){const r=await fetch(`https://pixabay.com/api/videos/?key=${encodeURIComponent(px)}&q=${encodeURIComponent(q)}&per_page=${Math.max(3,n||12)}&safesearch=true`);
    if(r.status===400||r.status===401)throw{x2:"La clave de Pixabay no es válida."};if(r.ok){const j=await r.json();for(const h of j.hits||[]){const v=h.videos?.medium||h.videos?.small;if(v?.url)o.push({id:"pb"+h.id,img:v.thumbnail||`https://i.vimeocdn.com/video/${h.picture_id}_640x360.jpg`,url:v.url,dur:h.duration,by:"Pixabay · "+(h.user||""),page:h.pageURL})}}}
  return o;
}
async function x2Fetch(v){
  const r=await fetch(v.url);if(!r.ok)throw 0;const b=await r.blob();return new File([b],`broll-${v.id}.mp4`,{type:b.type||"video/mp4"});
}
async function x2Use(v,at,dur){
  const f=await x2Fetch(v).catch(()=>null);
  if(!f){toast("No se pudo descargar este clip desde la app. Te abro su página para descargarlo y lo sueltas encima del vídeo.");window.open(v.page||v.url,"_blank","noopener");return null}
  const id=await veAddSrc(f,"v","B-roll "+v.by);if(!id)return null;return x2AddOv(id,at??VE.t,dur||Math.min(4,VE.src[id].dur));
}
function x2RenderBroll(){
  let b=veEl("x2-broll");if(!b){const m=document.querySelector('#veRoot [data-pane="media"]');if(!m)return;b=document.createElement("div");b.id="x2-broll";b.style.margin="12px 0";const med=veEl("ve-med");med?m.insertBefore(b,med):m.append(b)}
  const pk=x2Get("tds-pexels"),px=x2Get("tds-pixabay"),has=pk||px;
  b.innerHTML=`<h3>B-roll gratis</h3><p class="note" style="margin:0 0 8px">Vídeos libres de derechos de Pexels y Pixabay. Se ponen como capa encima de tu vídeo donde está el cursor.</p>
  ${has?`<div class="row"><input id="x2-q" placeholder="${esc(i18Str("ej: café, oficina, ciudad de noche"))}" value="${esc(X2.q)}" style="flex:1 1 160px;min-width:0"><button class="btn sm pri" data-a="ve" data-k="x2Find">Buscar</button></div>
  <div class="row" style="margin-top:6px"><button class="btn sm ai" data-a="ve" data-k="x2Auto" ${VE.clips.length?"":"disabled"}>✨ B-roll automático</button><span class="note" style="flex:1 1 150px;min-width:0">${i18Str("Elige momentos de lo que se dice y pone un clip en cada uno.")}</span></div>
  <p class="note" id="x2-msg" role="status" style="margin:6px 0">${esc(X2.msg)}</p>
  <div class="x2-grid">${X2.res.map((v,i)=>`<button class="x2-it" data-a="ve" data-k="x2Pick" data-i="${i}" aria-label="${esc(i18Str("Añadir este clip"))}"><img src="${esc(v.img)}" alt="" loading="lazy"><span data-noi18n>${esc(v.by)} · ${Math.round(v.dur)} s</span></button>`).join("")}</div>`:""}
  <details class="vz-more"><summary>${i18Str(has?"Claves (gratis)":"Activar vídeos gratis (pide una clave)")}</summary>
  <label class="vf"><span>Clave de Pexels · <a href="https://www.pexels.com/api/new/" target="_blank" rel="noopener">${i18Str("conseguirla gratis")}</a></span><input id="x2-pk" type="password" value="${esc(pk)}" autocomplete="off"></label>
  <label class="vf"><span>Clave de Pixabay · <a href="https://pixabay.com/api/docs/" target="_blank" rel="noopener">${i18Str("conseguirla gratis")}</a></span><input id="x2-px" type="password" value="${esc(px)}" autocomplete="off"></label>
  <div class="row"><button class="btn sm" data-a="ve" data-k="x2Keys">Guardar claves</button></div><p class="note" style="margin:6px 0 0">${i18Str("Se guardan solo en este navegador.")}</p></details>`;
  const q=veEl("x2-q");if(q){q.addEventListener("input",()=>{X2.q=q.value});q.addEventListener("keydown",e=>{if(e.key==="Enter"){e.preventDefault();veAct("x2Find")}})}
}
const x2Say=m=>{X2.msg=m;const e=veEl("x2-msg");if(e)e.textContent=m};
const X2STOP=new Set("a al algo como con de del el ella ellos en es esa ese eso esta este esto ha hay la las le lo los me mi muy más no nos o para pero por que qué se si sí sin sobre su sus te tu tú un una uno y ya yo i amb els per però the and of to in is it you that this for on with are be was i'm".split(" "));
async function x2Auto(){
  if(X2.busy)return;X2.busy=1;const snap=veStr();let n=0;
  try{
    /* momentos: frases con voz (si hay subtítulos) o cada 5 s */
    const L=VE.subs?vzList().map(x=>({t:x.t,txt:vzTxt(x.g)})):[];const T=veTotal();let M=[];
    if(L.length){let last=-9;for(const x of L){if(x.t-last>=4.5&&x.t>1.5&&x.t<T-2){M.push(x);last=x.t}}}else for(let t=3;t<T-2;t+=5)M.push({t,txt:""});
    M=M.slice(0,6);if(!M.length){x2Say(i18Str("El vídeo es demasiado corto para poner B-roll."));return}
    x2Say(i18Str("Eligiendo qué buscar…"));let Q=null;
    try{const c=typeof aiCfg==="function"?aiCfg():{};if(c.prov&&c.key&&M.some(m=>m.txt)){const r=await sample.json(`Para cada frase de un reel, da 1 búsqueda corta en inglés (2-3 palabras, cosas que se puedan filmar) para encontrar B-roll en Pexels. Frases: ${JSON.stringify(M.map(m=>m.txt))}. Devuelve JSON {"q":["..."]} con el mismo número de elementos.`);if(Array.isArray(r?.q)&&r.q.length===M.length)Q=r.q.map(String)}}catch(e){}
    if(!Q)Q=M.map(m=>{const w=String(m.txt||"").toLowerCase().replace(/[^\p{L}\s]/gu," ").split(/\s+/).filter(w=>w.length>3&&!X2STOP.has(w)).sort((a,b)=>b.length-a.length);return w[0]||X2.q||"business"});
    for(let i=0;i<M.length;i++){x2Say(`${i18Str("Buscando")} «${Q[i]}» (${i+1}/${M.length})…`);const R=await x2Search(Q[i],3).catch(e=>{if(e?.x2)throw e;return[]});if(!R[0])continue;const o=await x2Use(R[0],M[i].t,2.5);if(o)n++}
    if(n){vePush(snap);VE.sel=null;veRenderAll();veSeek(M[0].t+.3)}
    x2Say(n?`${n} ${i18Str("clips de B-roll añadidos. Muévelos o bórralos en la línea de tiempo.")}`:i18Str("No se encontró B-roll para este vídeo."));
  }catch(e){x2Say(i18Str(e?.x2||"No se pudo buscar B-roll."))}
  finally{X2.busy=0}
}

/* ---------- 2. Stickers animados (Noto Animated Emoji, licencia libre de Google) ---------- */
const X2LOT=[["1f525","🔥"],["1f602","😂"],["1f60d","😍"],["1f92f","🤯"],["1f440","👀"],["1f447","👇"],["1f449","👉"],["2705","✅"],["274c","❌"],["1f4a1","💡"],["1f3af","🎯"],["1f4b8","💸"],["1f4c8","📈"],["1f680","🚀"],["2b50","⭐"],["1f389","🎉"],["1f64c","🙌"],["2764_fe0f","❤️"],["1f44f","👏"],["1f631","😱"],["1f914","🤔"],["1f60e","😎"],["1f4af","💯"],["26a1","⚡"],["1f973","🥳"],["1f62d","😭"],["1f44d","👍"],["1faf6","🫶"],["1f929","🤩"],["2728","✨"],["1f4a5","💥"],["1f6a8","🚨"],["1f44b","👋"],["1f970","🥰"],["23f0","⏰"],["1f381","🎁"]];
let x2LotP=null;
const x2Lottie=()=>x2LotP||(x2LotP=new Promise((ok,no)=>{if(window.lottie)return ok(window.lottie);const s=document.createElement("script");s.src="vendor/lottie_canvas.min.js";s.onload=()=>ok(window.lottie);s.onerror=()=>{x2LotP=null;no()};document.head.append(s)}));
const veLoadSrc0=veLoadSrc;
veLoadSrc=async function(f,name,kind){
  if(kind==="i"&&(f.type==="application/json"||/\.json$/i.test(f.name||""))){
    try{
      const L=await x2Lottie(),data=JSON.parse(await f.text()),cv=document.createElement("canvas");cv.width=cv.height=512;
      const anim=L.loadAnimation({renderer:"canvas",loop:true,autoplay:false,animationData:data,rendererSettings:{context:cv.getContext("2d"),clearCanvas:true,preserveAspectRatio:"xMidYMid meet"}});
      await new Promise(r=>{if(anim.isLoaded)r();else{anim.addEventListener("DOMLoaded",r);setTimeout(r,3000)}});
      anim.resize?.(512,512);anim.goToAndStop(0,true);cv.naturalWidth=512;cv.naturalHeight=512;
      return{name,file:f,url:cv.toDataURL("image/png"),dur:3600,kind:"i",img:cv,pk:false,lot:anim};
    }catch(e){console.warn("lottie",e);return null}
  }
  return veLoadSrc0(f,name,kind);
};
const vxFrame0=vxFrame;
vxFrame=function(ctx,cw,ch,t,get,o){
  for(const v of VE.ov){const s=VE.src[v.src];if(!s?.lot)continue;const r=t-v.start;if(r<0||r>clipLen(v))continue;const a=s.lot,tf=Math.max(1,a.totalFrames||60),fr=a.frameRate||30;try{a.goToAndStop((r*fr)%tf,true)}catch(e){}}
  return vxFrame0(ctx,cw,ch,t,get,o);
};
async function x2Sticker(code,emo){
  const snap=veStr();let id=Object.keys(VE.src).find(i=>VE.src[i].lotK===code);
  try{
    if(!id){toast("Descargando el sticker…");const r=await fetch(`https://fonts.gstatic.com/s/e/notoemoji/latest/${code}/lottie.json`);if(!r.ok)throw 0;
      const f=new File([await r.blob()],`sticker-${code}.json`,{type:"application/json"});id=await veAddSrc(f,"i",emo,{stk:1,lotK:code});if(!id)throw 0}
    const o=veNewOv(id,{start:r2(VE.t),scale:.3,ai:"pop",ao:"fade"});o.outT=o.inT+2.5;o.name=emo;VE.ov.push(o);VE.sel={type:"ov",id:o.id};vePush(snap);veRenderAll();veSeek(VE.t);
  }catch(e){toast("No se pudo cargar el sticker animado.")}
}
const veRenderStk0=veRenderStk;
veRenderStk=function(){veRenderStk0();const b=veEl("ve-stks");if(!b)return;const d=document.createElement("div");
  d.innerHTML=`<h3>Animados</h3><div class="vstk x2-anim" data-noi18n>${X2LOT.map(([c,e])=>`<button data-a="ve" data-k="x2Stk" data-i="${c}" data-e="${e}" aria-label="${e}"><img src="https://fonts.gstatic.com/s/e/notoemoji/latest/${c}/512.webp" alt="${e}" loading="lazy" width="36" height="36"></button>`).join("")}</div><p class="note" style="margin:6px 0 0">${i18Str("Se mueven en el vídeo exportado. Emojis animados de Google, libres para uso comercial.")}</p>`;
  b.firstElementChild?b.insertBefore(d,b.querySelector("h3:nth-of-type(2)")||null):b.append(d)};

/* ---------- 3. Voz en off con IA (Piper, en el navegador, gratis) ---------- */
const X2V=[["es_ES-sharvard-medium","Español · Sharvard (mujer y hombre)"],["es_ES-davefx-medium","Español · Dave (hombre)"],["es_MX-claude-high","Español de México · Claude (hombre)"],["es_MX-ald-medium","Español de México · Ald (hombre)"],["ca_ES-upc_ona-medium","Català · Ona (dona)"],["en_US-hfc_female-medium","English · HFC (woman)"],["en_US-ryan-high","English · Ryan (man)"],["en_GB-alba-medium","English UK · Alba (woman)"]];
const X2TTS="https://cdn.jsdelivr.net/npm/@mintplex-labs/piper-tts-web@1.0.5/dist/piper-tts-web.js";
async function x2Voice(){
  const txt=(veEl("x2-vt")?.value||"").trim(),vid=veEl("x2-vv")?.value||X2V[0][0];if(!txt){toast("Escribe el texto de la voz en off.");return}
  if(X2.tts)return;X2.tts=1;x2VSay(i18Str("Preparando la voz… La primera vez descarga el modelo (unos 60 MB)."));x2Set("tds-voice",vid);
  try{
    const T=await import(X2TTS);const snap=veStr();
    const wav=await T.predict({text:txt,voiceId:vid},p=>{if(p?.total)x2VSay(`${i18Str("Descargando la voz…")} ${Math.round(p.loaded/p.total*100)} %`)});
    const f=new File([wav],`voz-${Date.now()}.wav`,{type:"audio/wav"}),id=await veAddSrc(f,"a",i18Str("Voz IA"));if(!id)throw 0;
    const a={id:veId("m"),src:id,name:i18Str("Voz IA")+": "+txt.slice(0,30),kind:"voice",start:r2(VE.t),inT:0,outT:VE.src[id].dur,speed:1,vol:1,fi:0,fo:0};VE.aud.push(a);VE.sel={type:"aud",id:a.id};
    vePush(snap);veRenderAll();x2VSay(i18Str("Voz añadida donde está el cursor."));
  }catch(e){console.warn("voz",e);x2VSay(i18Str("No se pudo crear la voz. Revisa la conexión y prueba otra vez."))}
  X2.tts=null;
}
const x2VSay=m=>{X2.ttsMsg=m;const e=veEl("x2-vmsg");if(e)e.textContent=m};
const veRenderAud0=veRenderAud;
veRenderAud=function(){veRenderAud0();const b=veEl("ve-auds");if(!b)return;const sv=x2Get("tds-voice")||X2V[0][0],d=document.createElement("div");
  d.innerHTML=`<h3>Voz en off con IA</h3><p class="note" style="margin:0 0 8px">${i18Str("Escribe el texto y la app lo lee con una voz natural. Funciona en tu ordenador, gratis y sin enviar el texto a nadie.")}</p>
  <label class="vf"><span>Texto</span><textarea id="x2-vt" rows="3" placeholder="${esc(i18Str("ej: Tres trucos para que tu restaurante se llene este fin de semana"))}"></textarea></label>
  <label class="vf"><span>Voz</span><select id="x2-vv">${X2V.map(([k,l])=>`<option value="${k}" ${k===sv?"selected":""}>${l}</option>`).join("")}</select></label>
  <div class="row"><button class="btn sm pri" data-a="ve" data-k="x2Voice">Crear voz</button>${VE.subs?`<button class="btn sm" data-a="ve" data-k="x2VSubs">${i18Str("Usar el texto de los subtítulos")}</button>`:""}</div><p class="note" id="x2-vmsg" role="status" style="margin:6px 0 0">${esc(X2.ttsMsg)}</p>`;
  const h=[...b.querySelectorAll("h3")].find(x=>/efectos|effects/i.test(x.textContent));h?b.insertBefore(d,h):b.append(d)};

/* ---------- 4. Traducir subtítulos ---------- */
const X2L=[["en","English"],["es","Español"],["ca","Català"],["fr","Français"],["it","Italiano"],["pt","Português"],["de","Deutsch"],["ar","العربية"]];
async function x2Translate(to){
  const u=VE.subs;if(!u?.segs.length)return;const lg=to||veEl("x2-tl")?.value||"en",name=X2L.find(x=>x[0]===lg)?.[1]||lg;
  const S=u.segs.filter(g=>g.w.length),src=S.map(vzTxt);x2TSay(i18Str("Traduciendo…"));
  try{
    const out=[];if(!aiReady())out.push(...await iaTranslate(src,u.tl||vzLang(),lg,x2TSay));else for(let i=0;i<src.length;i+=60){const part=src.slice(i,i+60);
      const r=await sample.json(`Traduce estos subtítulos de un reel al idioma ${name}. Natural y corto, como hablaría un creador de contenido. Mantén el mismo número de elementos y el mismo orden; no juntes ni partas frases. Subtítulos: ${JSON.stringify(part)}. Devuelve JSON {"t":["..."]}.`);
      const t=Array.isArray(r?.t)?r.t.map(String):[];if(t.length!==part.length)throw{x2:"La traducción no cuadra con los subtítulos. Prueba otra vez."};out.push(...t)}
    const snap=veStr();S.forEach((g,i)=>vzEdit(g,out[i],g.w));u.tl=lg;vePush(snap);veRenderAll();veSeek(VE.t);x2TSay(`${i18Str("Subtítulos traducidos a")} ${name}. ${i18Str("Si no te gusta, deshaz con ↶.")}`);
  }catch(e){x2TSay(e?.x2?i18Str(e.x2):typeof aiErr==="function"?aiErr(e):i18Str("La IA no respondió."))}
}
const x2TSay=m=>{X2.trMsg=m;const e=veEl("x2-tmsg");if(e)e.textContent=m};
const vzRender2=vzRender;
vzRender=function(){vzRender2();const u=VE.subs,b=veEl("ve-subs");if(!u||!b||VZ.job||!u.segs.length)return;const d=document.createElement("div");
  d.innerHTML=`<h3>Traducir</h3><div class="row"><select id="x2-tl" aria-label="${esc(i18Str("Idioma"))}" style="flex:1 1 140px;width:auto;min-width:0">${X2L.map(([k,l])=>`<option value="${k}" ${k===(u.tl==="en"?"es":"en")?"selected":""}>${l}</option>`).join("")}</select><button class="btn sm ai" data-a="ve" data-k="x2Tr">Traducir subtítulos</button></div><p class="note" id="x2-tmsg" role="status" style="margin:6px 0 0">${esc(X2.trMsg||i18Str("Se traduce en tu ordenador, sin enviar nada. La primera vez descarga el traductor y tarda más. Los tiempos de cada frase se mantienen."))}</p>`;
  const m=b.querySelector(".vz-more");m?b.insertBefore(d,m):b.append(d)};

/* ---------- acciones y pestañas ---------- */
const veAct2=veAct;
veAct=function(k,el){
  if(!/^x2/.test(k||""))return veAct2(k,el);const i=el?.dataset?.i;
  switch(k){
    case "x2Keys":x2Set("tds-pexels",(veEl("x2-pk")?.value||"").trim());x2Set("tds-pixabay",(veEl("x2-px")?.value||"").trim());toast("Claves guardadas.");x2RenderBroll();return;
    case "x2Find":{const q=(veEl("x2-q")?.value||X2.q).trim();if(!q)return;X2.q=q;x2Say(i18Str("Buscando…"));x2Search(q,12).then(r=>{X2.res=r;X2.msg=r.length?"":i18Str("Sin resultados. Prueba con otra palabra, mejor en inglés.");x2RenderBroll()}).catch(e=>x2Say(i18Str(e?.x2||"No se pudo buscar.")));return}
    case "x2Pick":{const v=X2.res[Number(i)];if(!v)return;x2Say(i18Str("Descargando el clip…"));const snap=veStr();x2Use(v).then(o=>{if(!o){x2Say("");return}VE.sel={type:"ov",id:o.id};vePush(snap);veRenderAll();veSeek(VE.t);x2Say(i18Str("Añadido como capa donde está el cursor."))});return}
    case "x2Auto":x2Auto();return;
    case "x2Stk":x2Sticker(i,el.dataset.e||"");return;
    case "x2Voice":x2Voice();return;
    case "x2VSubs":{const t=veEl("x2-vt");if(t&&VE.subs)t.value=vzList().map(x=>vzTxt(x.g)).join(" ");return}
    case "x2Tr":x2Translate();return;
  }
};
const veTab2=veTab;
veTab=function(k){veTab2(k);if(k==="media")x2RenderBroll()};

for(const [k,v] of Object.entries({"B-roll gratis":"Free B-roll","B-roll automático":"Auto B-roll","Buscar":"Search","Guardar claves":"Save keys","Animados":"Animated","Voz en off con IA":"AI voice-over","Crear voz":"Create voice","Texto":"Text","Voz":"Voice","Traducir":"Translate","Traducir subtítulos":"Translate subtitles","Claves (gratis)":"Keys (free)","conseguirla gratis":"get it free"}))if(!I18N[k])I18N[k]=[k,v];
