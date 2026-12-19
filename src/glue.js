/* Editor · The District Studio
   Pegamento entre el editor copiado del CRM (editor.js) y esta app independiente:
   marcas guardadas en el navegador, IA con clave propia (Gemini gratis o Claude), descargas y arranque. */

/* ---------- almacén local de marcas ---------- */
const ED_BRANDS="ed-brands",ED_AI="ed-ai";
const edLoad=(k,d)=>{try{const v=JSON.parse(localStorage.getItem(k)||"null");return v??d}catch(e){return d}};
const edStore=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true}catch(e){toast("No hay espacio en este navegador para guardarlo.");return false}};
function edBrands(){return edLoad(ED_BRANDS,[])}
function edSetBrands(L){if(!edStore(ED_BRANDS,L))return false;S.clients=L;return true}
const edId=()=>"b"+Date.now().toString(36)+Math.random().toString(36).slice(2,6);

/* ---------- lo que el editor espera del CRM ---------- */
async function saveDoc(col,id,data){toast("Esta app no tiene pipeline: descarga el vídeo y súbelo al CRM.");return false}
function postSheet(){}
function renderChrome(){}
function render(){veShow(true)}
function openSheet(html,wide){document.getElementById("layer").innerHTML=`<div class="scrim" data-a="closeScrim"><div class="sheet${wide?" wide":""}" role="dialog" aria-modal="true">${html}</div></div>`;setTimeout(()=>document.querySelector(".sheet input,.sheet select,.sheet textarea")?.focus(),30)}
function closeSheet(){document.getElementById("layer").innerHTML=""}

/* descargas: en móvil se ofrece compartir (guardar en Fotos / Archivos), en ordenador se descarga */
downloads={async save({filename,data}){
  const blob=data instanceof Blob?data:new Blob([data]);
  const file=new File([blob],filename,{type:blob.type||"application/octet-stream"});
  if(matchMedia("(pointer:coarse)").matches&&navigator.canShare?.({files:[file]})){try{await navigator.share({files:[file]});return}catch(e){if(e?.name==="AbortError")return}}
  const u=URL.createObjectURL(blob),a=document.createElement("a");a.href=u;a.download=filename;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),60000);
}};

/* ---------- IA: Gemini (nivel gratis) o Claude (de pago por uso) con la clave de cada persona ---------- */
const AI_DEF={prov:"",key:"",gm:"gemini-3.8-flash",cm:"claude-sonnet-5-5"};
const aiCfg=()=>({...AI_DEF,...edLoad(ED_AI,{})});
const b64=b=>new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok(String(r.result).split(",")[1]);r.onerror=()=>no(r.error);r.readAsDataURL(b)});
function aiParse(t){
  t=String(t||"").trim().replace(/^```(?:json)?\s*/i,"").replace(/```\s*$/,"");
  try{return JSON.parse(t)}catch(e){}
  const a=t.search(/[\[{]/),b=Math.max(t.lastIndexOf("}"),t.lastIndexOf("]"));
  if(a>=0&&b>a){try{return JSON.parse(t.slice(a,b+1))}catch(e){}}
  throw{code:"invalid_json"};
}
async function aiGemini(c,prompt,imgs){
  const parts=[{text:prompt}];for(const b of imgs)parts.push({inline_data:{mime_type:b.type||"image/jpeg",data:await b64(b)}});
  const models=[c.gm,"gemini-3.6-flash","gemini-2.5-flash-lite"].filter((m,i,a)=>m&&a.indexOf(m)===i);let last;
  for(const m of models){
    const r=await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(m)}:generateContent`,{method:"POST",headers:{"content-type":"application/json","x-goog-api-key":c.key},
      body:JSON.stringify({contents:[{role:"user",parts}],generationConfig:{responseMimeType:"application/json",temperature:.7}})});
    if(r.status===404){last={code:"model",message:m};continue}
    if(r.status===429)throw{code:"rate_limited"};
    if(r.status===400||r.status===401||r.status===403){const t=await r.text();throw{code:/API key|PERMISSION|API_KEY/i.test(t)?"bad_key":"refused",message:t.slice(0,300)}}
    if(!r.ok)throw{code:"http",message:"HTTP "+r.status};
    const j=await r.json(),t=(j.candidates?.[0]?.content?.parts||[]).map(p=>p.text||"").join("");
    if(!t)throw{code:"refused"};return aiParse(t);
  }
  throw last||{code:"model"};
}
async function aiClaude(c,prompt,imgs){
  const content=[];for(const b of imgs)content.push({type:"image",source:{type:"base64",media_type:b.type||"image/jpeg",data:await b64(b)}});
  content.push({type:"text",text:prompt+"\n\nResponde solo con JSON válido, sin texto alrededor."});
  const r=await fetch("https://api.anthropic.com/v1/messages",{method:"POST",headers:{"content-type":"application/json","x-api-key":c.key,"anthropic-version":"2023-06-01","anthropic-dangerous-direct-browser-access":"true"},
    body:JSON.stringify({model:c.cm,max_tokens:16000,messages:[{role:"user",content}]})});
  if(r.status===429)throw{code:"rate_limited"};
  if(r.status===401||r.status===403)throw{code:"bad_key"};
  if(!r.ok){const t=await r.text();throw{code:r.status===400?"refused":"http",message:t.slice(0,300)}}
  const j=await r.json();return aiParse((j.content||[]).filter(x=>x.type==="text").map(x=>x.text).join(""));
}
sample={
  limits:()=>({images:true}),
  async json(prompt,opt={}){
    if(!aiReady()){aiNeed();throw{code:"no_key"}}
    const imgs=(opt.images||[]).filter(b=>b instanceof Blob).slice(0,16);
    return c.prov==="claude"?aiClaude(c,prompt,imgs):aiGemini(c,prompt,imgs);
  }
};
const aiErrCRM=aiErr;
aiErr=function(e){return({no_key:"Esto lo hace la IA y necesita tu clave. Puedes ponerla en «IA» (arriba) o seguir editando a mano.",bad_key:"La clave de la IA no es válida. Revísala en «IA».",model:"Ese modelo de IA no está disponible. Revisa el nombre en «IA».",http:"La IA no respondió. Prueba otra vez en un momento."})[e?.code]||aiErrCRM(e)};

function aiSheet(why){
  const c=aiCfg();
  openSheet(`<div class="top"><div><div class="eyebrow">Ajustes</div><h2>IA del editor</h2></div><button class="btn ghost" data-a="close" aria-label="Cerrar">✕</button></div>
  ${why?`<p class="note" style="color:var(--warn)">Para que la IA monte o cambie el vídeo, elige un servicio y pega tu clave. La clave se guarda solo en este navegador.</p>`:""}
  <div class="f"><label for="ai-prov">Servicio</label><select id="ai-prov">
    <option value="" ${c.prov?"":"selected"}>Sin IA (editar a mano)</option>
    <option value="gemini" ${c.prov==="gemini"?"selected":""}>Gemini de Google: gratis</option>
    <option value="claude" ${c.prov==="claude"?"selected":""}>Claude de Anthropic: de pago por uso</option></select></div>
  <div class="f"><label for="ai-key">Clave (API key)</label><input id="ai-key" type="password" autocomplete="off" value="${esc(c.key)}" placeholder="Pega aquí la clave"></div>
  <div class="note" id="ai-help"></div>
  <details><summary class="note">Opciones avanzadas</summary>
    <div class="f"><label for="ai-gm">Modelo de Gemini</label><input id="ai-gm" value="${esc(c.gm)}"></div>
    <div class="f"><label for="ai-cm">Modelo de Claude</label><input id="ai-cm" value="${esc(c.cm)}"></div></details>
  <div class="row"><button class="btn pri" data-a="aiSave">Guardar</button><button class="btn" data-a="aiTest">Probar la clave</button></div>
  <p class="note" id="ai-msg" role="status"></p>`);
  aiHelp();
}
function aiHelp(){
  const p=document.getElementById("ai-prov")?.value,h=document.getElementById("ai-help");if(!h)return;
  h.innerHTML=p==="gemini"?`Consigue la clave gratis en <a href="https://aistudio.google.com/apikey" target="_blank" rel="noopener">Google AI Studio</a> con tu cuenta de Google. <b>Ojo:</b> en el nivel gratuito Google puede usar lo que envías (fotogramas y textos) para mejorar sus productos. No lo uses con material confidencial de clientes.`
   :p==="claude"?`Consigue la clave en <a href="https://console.anthropic.com/settings/keys" target="_blank" rel="noopener">la consola de Anthropic</a>. Se paga por uso, aparte del plan Pro de claude.ai. Anthropic no usa estos datos para entrenar.`
   :`Sin IA puedes editar todo a mano: cortar, textos, subtítulos por voz, música y exportar.`;
}
function aiRead(){return{...aiCfg(),prov:document.getElementById("ai-prov").value,key:document.getElementById("ai-key").value.trim(),gm:document.getElementById("ai-gm").value.trim()||AI_DEF.gm,cm:document.getElementById("ai-cm").value.trim()||AI_DEF.cm}}

/* ---------- IA opcional: sin clave se edita todo a mano; solo se avisa al pulsar un botón de IA ---------- */
function aiReady(){const c=aiCfg();return!!(c.prov&&c.key)}
const AI_BTNS=new Set(["plan","ai","use","change","refRun","refScript","refMake","vxHookAI","x2Tr"]);
function aiNeed(){
  openSheet(`<div class="top"><div><div class="eyebrow">${esc(i18Str("IA (opcional)"))}</div><h2>${esc(i18Str("Este botón usa la IA"))}</h2></div><button class="btn ghost" data-a="close" aria-label="Cerrar">✕</button></div>
  <p>${esc(i18Str("Para editar no hace falta ninguna clave. Cortar, recortar, textos, subtítulos, música, stickers, efectos y exportar funcionan sin ella."))}</p>
  <p class="note">${esc(i18Str("Solo lo que hace la IA por ti (montar el vídeo, proponer enfoques, escribir ganchos, traducir…) necesita una clave de Gemini (gratis) o de Claude. Se pone una sola vez y se guarda en este navegador."))}</p>
  <div class="row"><button class="btn pri" data-a="aiManual">${esc(i18Str("Seguir editando a mano"))}</button><button class="btn" data-a="ai">${esc(i18Str("Poner mi clave de IA"))}</button></div>`);
}
const veActKey=veAct;
veAct=function(k,el){if(AI_BTNS.has(k)&&!aiReady()){aiNeed();return}return veActKey(k,el)};
const veRenderAIKey=veRenderAI;
veRenderAI=function(){veRenderAIKey();const bt=veEl("ve-ai-bt");if(!bt||aiReady())return;
  const d=document.createElement("p");d.className="note";d.style.cssText="flex-basis:100%;margin:8px 0 0";
  d.innerHTML=`${esc(i18Str("La IA necesita una clave, pero no es obligatoria."))} <button class="btn sm" data-a="ve" data-k="go" data-n="3">${esc(i18Str("Editar a mano"))}</button> <button class="btn sm ghost" data-a="ai">${esc(i18Str("Poner mi clave de IA"))}</button>`;
  bt.append(d)};
for(const [k,v] of Object.entries({"IA (opcional)":"AI (optional)","Este botón usa la IA":"This button uses AI","Para editar no hace falta ninguna clave. Cortar, recortar, textos, subtítulos, música, stickers, efectos y exportar funcionan sin ella.":"You don't need any key to edit. Cutting, trimming, text, subtitles, music, stickers, effects and export all work without it.","Solo lo que hace la IA por ti (montar el vídeo, proponer enfoques, escribir ganchos, traducir…) necesita una clave de Gemini (gratis) o de Claude. Se pone una sola vez y se guarda en este navegador.":"Only what AI does for you (editing the video, suggesting approaches, writing hooks, translating…) needs a Gemini (free) or Claude key. You set it once and it stays in this browser.","Seguir editando a mano":"Keep editing by hand","Poner mi clave de IA":"Add my AI key","La IA necesita una clave, pero no es obligatoria.":"AI needs a key, but it's optional.","Esto lo hace la IA y necesita tu clave. Puedes ponerla en «IA» (arriba) o seguir editando a mano.":"This is done by AI and needs your key. Add it under “IA” (top) or keep editing by hand."}))if(!I18N[k])I18N[k]=[k,v];

/* ---------- marcas (clientes) ---------- */
const BR_COLS=[["primary","Principal"],["secondary","Secundario"],["accent","Acento"],["dark","Oscuro"],["light","Claro"]];
const BR_FONTS=["Bricolage Grotesque","Inter","Montserrat","Playfair Display","Space Mono","Poppins","DM Sans","Archivo","Lora","Oswald"];
function brandsSheet(){
  const L=edBrands();
  openSheet(`<div class="top"><div><div class="eyebrow">Marcas</div><h2>Clientes y sus marcas</h2></div><button class="btn ghost" data-a="close" aria-label="Cerrar">✕</button></div>
  <p class="note">Colores, tipografía y logo de cada cliente. El editor los usa en textos, subtítulos y logo. Se guardan en este navegador.</p>
  <div class="edlist">${L.length?L.map(c=>`<button class="edrow" data-a="brEdit" data-id="${esc(c.id)}"><i style="background:${esc(c.branding?.primary||c.color||"#888")}"></i><b>${esc(c.name)}</b><span class="note">${c.branding?.logo?"con logo":"sin logo"}</span></button>`).join(""):`<p class="muted">Aún no hay marcas.</p>`}</div>
  <div class="row"><button class="btn pri" data-a="brEdit">+ Nueva marca</button><button class="btn" data-a="brImport">Importar del CRM</button><button class="btn ghost" data-a="brExport" ${L.length?"":"disabled"}>Exportar marcas</button></div>
  ${typeof crmSyncBox==="function"?crmSyncBox():""}
  <p class="note">«Importar del CRM» lee una copia de seguridad del hub una sola vez (archivo <code>hub-AAAA-MM-DD.json</code> de la carpeta <code>copias-datos</code>). Los logos del CRM no se pueden leer desde fuera de Claude: súbelos aquí otra vez (no se pierden al actualizar).</p>
  <input type="file" id="br-file" accept=".json,application/json" hidden>`,false);
}
function brandSheet(id){
  const c=edBrands().find(x=>x.id===id)||{name:"",branding:{},lang:"Español",edit:{}},B=c.branding||{};
  openSheet(`<div class="top"><div><div class="eyebrow">${c.id?"Editar marca":"Nueva marca"}</div><h2>${esc(c.name||"Marca")}</h2></div><button class="btn ghost" data-a="close" aria-label="Cerrar">✕</button></div>
  <div class="f"><label for="br-name">Nombre del cliente</label><input id="br-name" value="${esc(c.name)}" placeholder="Nombre"></div>
  <div class="edcols">${BR_COLS.map(([k,l])=>`<div class="f"><label for="br-${k}">${l}</label><input type="color" id="br-${k}" value="${esc(/^#[0-9a-f]{6}$/i.test(B[k]||"")?B[k]:k==="dark"?"#352e2e":k==="light"?"#f2f0ee":"#b7ae98")}"></div>`).join("")}</div>
  <div class="f"><label for="br-font">Tipografía</label><input id="br-font" list="br-fonts" value="${esc(B.font||"")}" placeholder="Bricolage Grotesque"><datalist id="br-fonts">${BR_FONTS.map(f=>`<option value="${esc(f)}">`).join("")}</datalist><span class="note">Nombre exacto de Google Fonts.</span></div>
  <div class="f"><label>Logo (PNG con fondo transparente)</label><div class="row"><img id="br-logo-img" alt="" style="max-height:48px;max-width:160px;${B.logo?"":"display:none"};background:var(--sunk);border-radius:6px;padding:4px" src="${esc(B.logo||"")}"><button class="btn sm" data-a="brLogo" data-k="logo">Subir logo</button>${B.logo?`<button class="btn sm ghost" data-a="brLogoDel" data-k="logo">Quitar</button>`:""}</div></div>
  <div class="f"><label>Logo para fondos oscuros (opcional)</label><div class="row"><img id="br-logoDark-img" alt="" style="max-height:48px;max-width:160px;${B.logoDark?"":"display:none"};background:#222;border-radius:6px;padding:4px" src="${esc(B.logoDark||"")}"><button class="btn sm" data-a="brLogo" data-k="logoDark">Subir logo</button>${B.logoDark?`<button class="btn sm ghost" data-a="brLogoDel" data-k="logoDark">Quitar</button>`:""}</div></div>
  <div class="f"><label for="br-lang">Idioma de los textos</label><input id="br-lang" value="${esc(c.lang||"Español")}"></div>
  <div class="f"><label for="br-tone">Tono de marca</label><textarea id="br-tone" rows="2" placeholder="Ej: cercano, directo, con humor">${esc(c.tone||"")}</textarea></div>
  <div class="f"><label for="br-like">Reglas de vídeo (lo que le gusta)</label><textarea id="br-like" rows="2" placeholder="Ej: cortes rápidos, subtítulos grandes en blanco">${esc(c.edit?.like||"")}</textarea></div>
  <div class="f"><label for="br-never">Lo que nunca hay que hacer</label><textarea id="br-never" rows="2" placeholder="Ej: nada de emojis">${esc(c.edit?.never||"")}</textarea></div>
  <div class="row"><button class="btn pri" data-a="brSave" data-id="${esc(c.id||"")}">Guardar</button>${c.id?`<button class="btn ghost" data-a="brDel" data-id="${esc(c.id)}">Borrar marca</button>`:""}<button class="btn ghost" data-a="brands">Volver</button></div>
  <input type="file" id="br-logo-file" accept="image/png,image/svg+xml,image/webp,image/jpeg" hidden>`);
  BRD.logo=B.logo||"";BRD.logoDark=B.logoDark||"";BRD.k="logo";
}
const BRD={logo:"",logoDark:"",k:"logo"};
function brSave(id){
  const L=edBrands(),old=L.find(x=>x.id===id),v=k=>document.getElementById(k)?.value??"";
  const name=v("br-name").trim();if(!name){toast("Pon el nombre del cliente.");return}
  const B={...(old?.branding||{})};BR_COLS.forEach(([k])=>B[k]=v("br-"+k));B.font=v("br-font").trim();B.logo=BRD.logo;B.logoDark=BRD.logoDark;
  const c={...(old||{id:edId()}),name,branding:B,color:B.primary,lang:v("br-lang").trim()||"Español",tone:v("br-tone").trim(),edit:{...(old?.edit||{}),like:v("br-like").trim(),never:v("br-never").trim()}};
  const N=old?L.map(x=>x.id===id?c:x):[...L,c];
  if(edSetBrands(N)){toast("Marca guardada");if(!VE.cid)VE.cid=c.id;veRenderAll?.();brandsSheet()}
}
/* el logo se reduce a 600 px y se guarda como imagen dentro del navegador */
function brLogoFile(f){
  if(!f)return;const im=new Image(),u=URL.createObjectURL(f);
  im.onload=()=>{const r=Math.min(1,600/Math.max(im.naturalWidth,im.naturalHeight)),c=document.createElement("canvas");c.width=Math.round(im.naturalWidth*r)||600;c.height=Math.round(im.naturalHeight*r)||600;
    c.getContext("2d").drawImage(im,0,0,c.width,c.height);URL.revokeObjectURL(u);const d=c.toDataURL("image/png");BRD[BRD.k]=d;
    const el=document.getElementById("br-"+BRD.k+"-img");if(el){el.src=d;el.style.display=""}};
  im.onerror=()=>{URL.revokeObjectURL(u);toast("No se pudo leer esa imagen.")};im.src=u;
}
async function brImport(f,quiet){
  let d;try{d=JSON.parse(await f.text())}catch(e){if(!quiet)toast("Ese archivo no es una copia del CRM.");return false}
  let C=d?.data?.clients||d?.clients;if(C&&!Array.isArray(C))C=Object.entries(C).map(([id,x])=>({id,...x}));
  if(!Array.isArray(C)||!C.length){if(!quiet)toast("No hay clientes en ese archivo.");return false}
  const L=edBrands();let n=0,u=0;
  for(const x of C){if(!x?.name||x.ex)continue;
    const B={...(x.branding||{})};for(const k of ["logo","logoDark"])if(!/^data:image\//.test(B[k]||""))B[k]=(L.find(y=>y.id===x.id)?.branding||{})[k]||"";
    const c={id:x.id||edId(),name:x.name,color:x.color||B.primary||"",branding:B,lang:x.lang||"Español",tone:x.tone||"",sector:x.sector||"",audience:x.audience||"",pillars:x.pillars||"",market:x.market||"",networks:x.networks||[],edit:x.edit||{}};
    const i=L.findIndex(y=>y.id===c.id);if(i>=0){L[i]={...L[i],...c};u++}else{L.push(c);n++}}
  if(!edSetBrands(L))return false;
  if(quiet){veRenderAll?.();if(document.querySelector("#layer .edlist"))brandsSheet()}else{toast(`${n} marcas nuevas, ${u} actualizadas.`);veRenderAll?.();brandsSheet()}
  return {n,u};
}

/* ---------- eventos de la app ---------- */
document.addEventListener("click",async e=>{
  const el=e.target.closest("[data-a]");if(!el)return;const a=el.dataset.a,id=el.dataset.id;
  switch(a){
    case "closeScrim":if(e.target===el)closeSheet();return;
    case "close":closeSheet();return;
    case "ve":veAct(el.dataset.k,el);return;
    case "editClient":case "brands":brandsSheet();return;
    case "brEdit":brandSheet(id);return;
    case "brSave":brSave(id);return;
    case "brDel":if(el.dataset.ok){edSetBrands(edBrands().filter(x=>x.id!==id));if(VE.cid===id)VE.cid="";veRenderAll?.();brandsSheet()}else{el.dataset.ok="1";el.textContent="Pulsa otra vez para borrar"}return;
    case "brLogo":BRD.k=el.dataset.k;document.getElementById("br-logo-file")?.click();return;
    case "brLogoDel":BRD[el.dataset.k]="";{const i=document.getElementById("br-"+el.dataset.k+"-img");if(i)i.style.display="none"}el.remove();return;
    case "brImport":document.getElementById("br-file")?.click();return;
    case "brExport":downloads.save({filename:"marcas-editor-"+new Date().toISOString().slice(0,10)+".json",data:new Blob([JSON.stringify({app:"editor-district",clients:edBrands()},null,1)],{type:"application/json"})});return;
    case "ai":aiSheet();return;
    case "aiManual":closeSheet();if(VE.step!==3&&veSrcs().length)veGo(3);return;
    case "aiSave":{const c=aiRead();if(c.prov&&!c.key){toast("Pega la clave o elige «Sin IA».");return}if(edStore(ED_AI,c)){toast("Guardado");closeSheet()}return}
    case "aiTest":{const c=aiRead(),m=document.getElementById("ai-msg");if(!c.prov||!c.key){m.textContent="Elige un servicio y pega la clave.";return}
      m.textContent="Probando…";el.disabled=true;
      try{const r=await(c.prov==="claude"?aiClaude:aiGemini)(c,'Responde exactamente con este JSON: {"ok":true}',[]);m.textContent=r?.ok?"La clave funciona.":"Responde, pero raro. Prueba a montar un vídeo."}
      catch(x){m.textContent=aiErr(x)+(x?.message?" ("+String(x.message).slice(0,140)+")":"")}el.disabled=false;return}
    case "mic":toast("El dictado no está disponible aquí: usa el dictado del teclado de tu móvil u ordenador.");return;
    case "editPost":return;
  }
});
document.addEventListener("input",e=>{const t=e.target;if(t.dataset?.bf&&t.closest("#veRoot")){VE.bf[t.dataset.bf]=t.value;veSave()}});
document.addEventListener("change",e=>{
  const t=e.target;
  if(t.id==="ai-prov")aiHelp();
  else if(t.id==="br-logo-file"){brLogoFile(t.files[0]);t.value=""}
  else if(t.id==="br-file"){const f=t.files[0];t.value="";if(f)brImport(f)}
  else if(t.id==="langSel")setLang(t.value);
});
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&document.querySelector("#layer .scrim"))closeSheet()});

/* ---------- arranque ---------- */
(function boot(){
  S.view="video";S.clients=edBrands();S.posts=[];S.loaded.clients=true;
  const sel=document.getElementById("langSel");if(sel){sel.innerHTML=LANGS.map(([k,s,n])=>`<option value="${k}" ${k===LANG?"selected":""}>${s}</option>`).join("")}
  i18Apply();
  veShow(true);
  if("serviceWorker" in navigator&&location.protocol==="https:"){let r=0;const had=!!navigator.serviceWorker.controller;navigator.serviceWorker.addEventListener("controllerchange",()=>{if(had&&!r){r=1;location.reload()}});navigator.serviceWorker.register("sw.js",{updateViaCache:"none"}).then(g=>g.update()).catch(()=>{})}
})();
