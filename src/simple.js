/* Diseño sencillo (mezcla de CapCut y Canva). Va encima del editor copiado del CRM sin tocarlo:
   recoloca lo que crea veInit y cambia cómo se llega a cada panel. Ninguna función desaparece:
   - Inicio: la idea, cuatro botones y «Montar vídeo» (antes, los pasos 1 y 2).
   - Editor: seis grupos en vez de doce pestañas, y las opciones del clip salen al tocarlo. */
const SX={open:false,force:0,all:0,last:"media",durAuto:false,foc:false};
const SXI={media:"M4 5h16v14H4z M10 9l5 3-5 3z",text:"M5 6V5h14v1 M12 5v14 M9 19h6",subs:"M3 5h18v14H3z M7 14h4 M14 14h3 M7 10.5h2 M12 10.5h5",aud:"M9 18V6l10-2v12 M9 18a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0z M19 16a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0z",fx:"M12 3l2 7 7 2-7 2-2 7-2-7-7-2 7-2z",magic:"M4 20L15 9 M13 4v3 M20 11h-3 M18 5l-2 2 M8 5v2 M19 16v2",
  split:"M12 3v18 M8 7l-4 5 4 5 M16 7l4 5-4 5",spd:"M4 17a8.5 8.5 0 1 1 16 0 M12 15l4-5",vol:"M4 9v6h4l5 4V5L8 9z M17 9a4 4 0 0 1 0 6",mov:"M12 3v18 M3 12h18 M9 6l3-3 3 3 M9 18l3 3 3-3 M6 9l-3 3 3 3 M18 9l3 3-3 3",fit:"M7 2v15h15 M2 7h15v15",col:"M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z M12 3v18 M12 8h8 M12 13h9 M12 18h6",cut:"M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z M4 21c0-5 4-7 8-7s8 2 8 7",trans:"M3 6h7v12H3z M14 6h7v12h-7z M10 12h4",dup:"M8 8h12v12H8z M4 16V4h12",del:"M4 7h16 M9 7V4h6v3 M6 7l1 13h10l1-13",cutL:"M5 4v16 M19 12H9 M13 8l-4 4 4 4",cutR:"M19 4v16 M5 12h10 M11 8l4 4-4 4",key:"M12 3l8 9-8 9-8-9z",edit:"M4 20l1-5L16 4l4 4L9 19z",
  undo:"M9 7l-5 5 5 5 M4 12h10a6 6 0 0 1 6 6",redo:"M15 7l5 5-5 5 M20 12H10a6 6 0 0 0-6 6",plus:"M12 5v14 M5 12h14",back:"M15 5l-7 7 7 7",ok:"M5 12l5 5 9-10",more:"M5 12h.01 M12 12h.01 M19 12h.01",clock:"M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z M12 7v5l3 2",phone:"M7 3h10v18H7z",eye:"M3 12s3-6 9-6 9 6 9 6-3 6-9 6-9-6-9-6z M12 14.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z",brand:"M12 3l8 5v8l-8 5-8-5V8z",play:"M8 5l11 7-11 7z",pause:"M8 5v14 M16 5v14",prev:"M14 6l-6 6 6 6",next:"M10 6l6 6-6 6",minus:"M5 12h14",start:"M6 5v14 M18 6l-8 6 8 6"};
const sxI=(k,s=22)=>`<svg aria-hidden="true" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${k==="more"?2.6:1.5}" stroke-linecap="round" stroke-linejoin="round"><path d="${SXI[k]}"/></svg>`;
/* grupos del menú: [clave, nombre, paneles que contiene] */
const SXG=[["media","Medios",[["media","Tus clips"],["proj","Formato y logo"]]],["text","Texto",[["text","Mis textos"],["rec","Recomendados"]]],["subs","Subtítulos",[["subs","Subtítulos"]]],["aud","Sonido",[["mus","Música"],["aud","Efectos y voz"]]],["fx","Efectos",[["fx","Animados"],["trans","Transiciones"],["stk","Stickers"]]],["magic","Mágico",[["raw","Del bruto"],["viral","Modo viral"],["ia","Pide un cambio"]]]];
const SXT={edit:"Ajustes",out:"Exportar"};
const sxMob=()=>matchMedia("(max-width:860px),(max-height:500px)").matches;
const sxGrp=t=>SXG.find(g=>g[2].some(p=>p[0]===t));
const sxBtn=(k,ic,l,x="",c="")=>`<button class="sx-b ${c}" data-a="ve" data-k="${k}" ${x}>${sxI(ic)}<span>${l}</span></button>`;

/* ---------- montar la pantalla con las piezas que crea veInit ---------- */
function sxBuild(){
  const root=document.getElementById("veRoot"),E=veEl,mk=(id,h="",t="div")=>{const d=document.createElement(t);d.id=id;d.innerHTML=h;return d};
  root.querySelector(".vhead").remove();root.querySelector(".ve-steps").remove();
  /* inicio */
  const home=mk("sx-home",`<h1>¿Qué vídeo hacemos?</h1>
  <div class="sx-card"><div id="sx-clips"></div><div id="sx-ref"></div>
    <label for="ve-ai-txt" class="sx-sr">Explica tu idea</label><div id="sx-idea"></div>
    <div class="sx-pills"><span class="sx-pill" id="sx-cli">${sxI("brand",17)}</span><span class="sx-pill">${sxI("clock",17)}<span id="sx-dur"></span></span><span class="sx-pill">${sxI("phone",17)}<select id="sx-asp" data-t="proj" data-p="aspect" aria-label="Formato"></select></span><span class="sx-pill" id="sx-sub">${sxI("subs",17)}</span></div>
    <details id="sx-more"><summary>Más detalles</summary><div id="sx-gap"></div><div class="sx-det" id="sx-det"><div id="sx-lang"></div></div></details>
    <div id="sx-go"></div><div id="sx-plan"></div></div>
  <div class="sx-alt" id="sx-alt"><button class="sx-altb full sx-raw" data-a="ve" data-k="dxHome">${sxI("magic")}<span><b>Montar desde el bruto</b><small>Corta errores, repeticiones y silencios, y ordena lo que dices</small></span></button><button class="sx-altb" data-a="ve" data-k="go" data-n="3">${sxI("split")}<span><b>Editar a mano</b><small>Sin IA, directo al editor</small></span></button></div>
  <div class="sx-foot"><button class="btn ghost" id="sx-new" data-a="ve" data-k="new">Nuevo proyecto</button><p class="note">Los vídeos se editan en tu navegador y no se suben a ningún sitio.</p></div>`);
  const s1=E("ve-s1"),s2=E("ve-s2"),q=i=>home.querySelector("#"+i),drop=E("ve-drop"),ta=E("ve-ai-txt");
  drop.querySelector("span").textContent="Arrástralos aquí o elígelos del ordenador o del móvil";
  q("sx-clips").append(drop,mk("sx-th"));q("sx-ref").append(E("ve-refb"));
  ta.rows=3;ta.placeholder=i18Str("Cuenta tu idea. Ej: un reel de 15 segundos, solo con los momentos en que se ve a la persona pintando");q("sx-idea").append(ta);
  q("sx-cli").append(E("ve-cli"));{const d=E("ve-ai-dur");d.setAttribute("aria-label","Duración objetivo");d.options[0].textContent="Duración libre";q("sx-dur").append(d)}
  q("sx-gap").append(E("ve-gap"));{const f=s2.querySelector(".vgbf");while(f.firstChild)q("sx-det").append(f.firstChild)}
  {const g=q("sx-go");g.append(E("ve-ai-bt"),E("ve-hear"),E("ve-ai-st"))}q("sx-plan").append(E("ve-plan"));q("sx-alt").append(E("ve-ref"));
  /* lo que el editor aún busca pero ya no se enseña */
  const old=mk("sx-old");old.hidden=true;old.append(E("ve-voz"),E("ve-src"),E("ve-nx1"),E("ve-ai-post").closest("label"));root.append(old);
  s1.before(home);s1.remove();s2.remove();
  /* editor */
  const ved=root.querySelector(".ved"),v=ved.querySelector(".ved-v"),t=ved.querySelector(".ved-t"),p=ved.querySelector(".ved-p"),nav=E("ve-tabs"),tr=v.querySelector(".ve-tr"),bar=t.querySelector(".ve-bar"),bt=k=>root.querySelector(`.ve-tr [data-k="${k}"],.ve-bar [data-k="${k}"]`);
  nav.className="sx-nav";nav.id="sx-nav";nav.setAttribute("role","toolbar");/* sin el id viejo, el editor ya no dibuja las doce pestañas */ved.prepend(nav);
  const ctx=mk("sx-ctx");ctx.setAttribute("role","toolbar");ctx.setAttribute("aria-label","Opciones de lo que has tocado");ctx.hidden=true;ved.append(ctx);
  p.prepend(mk("sx-ph"));
  const menu=mk("sx-tm",`<summary aria-label="Más opciones" title="Más opciones">${sxI("more")}</summary><div class="sx-pop"></div>`,"details"),pop=menu.lastElementChild,sp=document.createElement("span");
  const cut=mk("sx-cut","","span");cut.innerHTML=`<button class="btn sm" data-a="ve" data-k="split" title="S">${sxI("split",17)}<span>Dividir</span></button>`;
  sp.className="sx-sp";tr.prepend(cut,sp.cloneNode());
  bt("start").textContent="Ir al inicio";for(const [k,ic] of [["back","prev"],["fwd","next"],["zout","minus"],["zin","plus"]])bt(k).innerHTML=sxI(ic,18);pop.append(bt("start"),E("ve-safeb"),E("ve-snapb"),bt("zfit"),t.querySelector(".ve-keys"));
  tr.append(sp,bt("zout"),bt("zin"),menu);bar.remove();
  /* cabecera */
  const top=document.querySelector(".edtop"),h=mk("sx-top",`<button class="sx-ib" data-a="ve" data-k="go" data-n="1" aria-label="Volver al inicio" title="Volver al inicio">${sxI("back")}</button><span class="sx-ib0" id="sx-save"></span><span class="sx-sp"></span><button class="sx-ib" data-a="ve" data-k="undo" aria-label="Deshacer" title="Deshacer">${sxI("undo")}</button><button class="sx-ib" data-a="ve" data-k="redo" aria-label="Rehacer" title="Rehacer">${sxI("redo")}</button><select id="sx-asp2" aria-label="Formato"></select><button class="sx-exp" data-a="ve" data-k="tab" data-i="out">Exportar</button>`);
  h.querySelector("#sx-save").append(E("ve-save"));root.querySelector("p.note:empty")?.remove();top.append(h);
  const A=[["9:16","Reel 9:16"],["4:5","Post 4:5"],["1:1","Cuadrado 1:1"],["16:9","Horizontal 16:9"]].map(([k,l])=>`<option value="${k}">${l}</option>`).join("");E("sx-asp").innerHTML=E("sx-asp2").innerHTML=A;
  E("sx-asp2").addEventListener("change",e=>{const a=E("sx-asp");a.value=e.target.value;a.dispatchEvent(new Event("change",{bubbles:true}))});
  /* «un reel de 15 segundos» en la idea pone la duración sola, si no la has elegido tú */
  ta.addEventListener("input",()=>{const m=ta.value.match(/(\d+)\s*(?:s|seg|segs|segundos?|seconds?|secs?)(?![\p{L}])/iu)||ta.value.match(/(\d+)\s*(min|minutos?|minutes?)(?![\p{L}])/iu),d=E("ve-ai-dur");if(VE.dur&&!SX.durAuto)return;
    const n=m?String(Number(m[1])*(m[2]?60:1)):"",ok=[...d.options].some(o=>o.value===n)?n:"";if(ok===(VE.dur||""))return;d.value=ok;VE.dur=ok;SX.durAuto=!!ok;veSave()});
  E("ve-ai-dur").addEventListener("change",()=>{SX.durAuto=false});
  document.addEventListener("click",e=>{document.querySelectorAll("#sx-tm[open],.edset[open]").forEach(d=>{if(!d.contains(e.target)||e.target.closest("[data-a],a"))d.open=false})});
  addEventListener("resize",()=>{if(VE.step===3){sxState();sxCtx()}});
  SX.on=true;
}

/* ---------- estado de la pantalla ---------- */
function sxState(){
  const ed=VE.step===3,b=document.body.classList;b.toggle("sx-ed",ed);b.toggle("sx-open",ed&&SX.open);b.toggle("sx-sel",ed&&!!sel());
}
function sxCenter(){const b=veEl("ve-tl"),x=VG0+VE.t*VE.pps;if(b&&(x<b.scrollLeft||x>b.scrollLeft+b.clientWidth))b.scrollLeft=Math.max(0,x-b.clientWidth/2)}
function sxOpen(on){const was=SX.open;SX.open=on;sxState();if(was&&!on)sxCenter()}
function sxNav(){
  const n=veEl("sx-nav"),g=sxGrp(VE.tab),mob=sxMob(),h=SXG.map(([k,l])=>{const on=g?.[0]===k&&(!mob||SX.open);return sxBtn("sxGrp",k,l,`data-i="${k}" aria-pressed="${on}"`,on?"on":"")}).join("");
  if(n&&n._h!==h){const f=n.contains(document.activeElement)?document.activeElement.dataset.i:"";n.innerHTML=h;n._h=h;if(f)n.querySelector(`[data-i="${f}"]`)?.focus()}
  const p=veEl("sx-ph");if(!p)return;const S=g?.[2]||[];
  p.innerHTML=`<div class="sx-pt"><h2>${g?g[1]:SXT[VE.tab]||""}</h2><button class="sx-ib sx-x" data-a="ve" data-k="sxClose" aria-label="Listo">${sxI("ok")}</button></div>${S.length>1?`<div class="sx-seg">${S.map(([k,l])=>`<button class="${k===VE.tab?"on":""}" aria-pressed="${k===VE.tab}" data-a="ve" data-k="tab" data-i="${k}">${l}</button>`).join("")}</div>`:""}`;
  const w=p.querySelector(".sx-seg"),on=w?.querySelector(".on");if(on)w.scrollLeft=on.offsetLeft-(w.clientWidth-on.offsetWidth)/2;
}
/* barra con lo que se puede hacer con lo que has tocado */
function sxCtx(){
  const n=veEl("sx-ctx");if(!n)return;const o=sel(),k=VE.sel?.type;n.hidden=!o;if(!o){n.innerHTML="";n._h="";return}
  const ed=VE.tab==="edit"&&(!sxMob()||SX.open),it=(i,ic,l)=>sxBtn("sxEd",ic,l,`data-i="${i}" aria-pressed="${ed&&VE.itab===i}"`,ed&&VE.itab===i?"on":""),vis=k==="clip"||k==="ov",img=VE.src[o.src]?.kind==="i";
  const h=`<button class="sx-b sx-un" data-a="ve" data-k="sxUnsel" aria-label="Volver">${sxI("back")}</button>`+(vis?sxBtn("split","split","Dividir")+(img?"":it("spd","spd","Velocidad")+it("aud","vol","Volumen"))+it("fit","fit","Encuadre")+it("mov","mov","Movimiento")+it("col","col","Color")+it("cut","cut","Fondo"):sxBtn("sxEd",k==="aud"?"vol":"edit",k==="aud"?"Ajustes":"Editar",`aria-pressed="${ed}"`,ed?"on":"")+sxBtn("split","split","Dividir"))
    +(k==="text"?"":sxBtn("cutL","cutL","Cortar antes")+sxBtn("cutR","cutR","Cortar después"))+(vis?sxBtn("kfAdd","key","Fijar plano",`title="Fotograma clave (K)"`):"")+sxBtn("dup","dup","Duplicar")+sxBtn("del","del","Eliminar");
  if(n._h!==h){const x=n._id===o.id?n.scrollLeft:0,f=n.contains(document.activeElement)?document.activeElement.dataset:null;n.innerHTML=h;n._h=h;n._id=o.id;n.scrollLeft=x;if(f)n.querySelector(`[data-k="${f.k}"]${f.i?`[data-i="${f.i}"]`:""}`)?.focus({preventScroll:true})}
}
function sxHome(){
  const L=veSrcs(),t=veEl("sx-th"),d=veEl("ve-drop");if(!t||!d)return;d.hidden=L.length>0;t.hidden=!L.length;
  t.innerHTML=L.map(id=>{const s=VE.src[id],th=veThumb(s);return`<span class="sx-cl" title="${esc(s.name)}">${th?`<img src="${th}" alt="${esc(s.name)}" data-noi18n>`:""}${s.kind==="i"?"":`<i data-noi18n>${fmtT(s.dur).replace(/\.\d$/,"")}</i>`}<button data-a="ve" data-k="srcDel" data-id="${esc(id)}" aria-label="Quitar">✕</button></span>`}).join("")+`<button class="sx-add" data-a="ve" data-k="import" aria-label="Añadir vídeos o fotos">${sxI("plus")}</button>`;
  veEl("sx-new").hidden=!(L.length||VE.texts.length||VE.aud.length||VE.ref);
}

/* iconos de línea en vez de símbolos y emojis: el editor pinta «▶» y varios botones empiezan por un emoji */
veBtn=function(){const b=veEl("ve-play");if(b){b.innerHTML=sxI(VE.playing?"pause":"play",20);b.setAttribute("aria-label",i18Str(VE.playing?"Pausa":"Reproducir"))}};
const SX_EMO=/^\s*(?:[\u2600-\u27BF✦]|\p{Extended_Pictographic})\uFE0F?\s+(?=\S)/u;
function sxPlain(root){root.querySelectorAll(".btn").forEach(b=>{const t=[...b.childNodes].find(n=>n.nodeType===3&&n.data.trim());if(t&&SX_EMO.test(t.data))t.data=t.data.replace(SX_EMO,"")})}

/* ---------- enganches ---------- */
const sxInit0=veInit;
veInit=function(root){sxInit0(root);sxBuild();veBtn();veRenderAll();sxPlain(root);new MutationObserver(()=>sxPlain(root)).observe(root,{childList:true,subtree:true,characterData:true})};
const sxSteps0=veSteps;
veSteps=function(){
  if(!SX.on)return sxSteps0();
  const ed=VE.step===3,h=veEl("sx-home");h.hidden=ed;veEl("ve-s3").hidden=!ed;if(!ed)SX.open=false;sxState();
  document.querySelectorAll("#sx-asp,#sx-asp2").forEach(a=>{a.value=VE.aspect;a.disabled=!!VE.exporting});
  if(ed){veDraw();veRenderTL()}
};
const sxTab0=veTab;
veTab=function(k){
  if(!SX.on)return sxTab0(k);
  const vis=VE.sel?.type==="clip"||VE.sel?.type==="ov",mob=sxMob();
  /* al tocar un clip solo sale su barra: el panel no salta hasta que eliges una opción */
  if(k==="edit"&&!SX.force&&!SX.all&&(vis||mob)){if(VE.tab!=="edit"){sxCtx();sxState();return}}
  else if(!SX.all)SX.open=true;
  if(k==="edit"&&!sel()){k=SX.last;SX.open=false}
  if(k!=="edit")SX.last=k==="out"?SX.last:k;
  sxTab0(k);sxNav();sxCtx();sxState();
};
const sxAll0=veRenderAll;
veRenderAll=function(){
  const t=VE.tab;SX.all++;try{sxAll0()}finally{SX.all--}
  if(!SX.on)return;
  if(SX.force&&VE.tab==="edit"&&SX.was!=="edit"&&VE.sel?.type==="text")SX.open=true;
  sxNav();sxCtx();sxState();
};
const sxInsp0=veRenderInsp;
veRenderInsp=function(){
  sxInsp0();if(!SX.on)return;sxCtx();sxState();
  if(!sel()&&VE.tab==="edit"){SX.open=false;SX.all++;try{veTab(SX.last)}finally{SX.all--}}
};
const sxDown0=veTLdown;
veTLdown=function(e){const it=VE.itab;sxDown0(e);if(VE.itab!==it&&VE.sel?.type!=="aud"&&it!=="aud"){VE.itab=it;veRenderInsp()}};
const sxSrc0=veRenderSrc;
veRenderSrc=function(){sxSrc0();if(SX.on)sxHome()};
const sxAI0=veRenderAI;
veRenderAI=function(){
  sxAI0();if(!SX.on)return;const b=VE.aiBusy,off=b||!sample?"disabled":"",E=veEl;
  E("ve-ai-bt").innerHTML=`<button class="btn pri sx-main" data-a="ve" data-k="ai" ${off}>${sxI("fx",19)}<span>${b==="gen"?"Montando…":VE.aiDone?"Montar de nuevo":"Montar vídeo"}</span></button><button class="sx-link" data-a="ve" data-k="plan" ${off}>${b==="plan"?"Pensando…":VE.plan?"Proponer otras ideas":"Ver antes 3 ideas"}</button>`;
  const V=E("ve-voz"),put=(id,l)=>{const h=E(id),o=h.querySelector("label");if(l){if(o?.contains(document.activeElement)&&document.activeElement!==document.body)o.remove();else o?.remove();h.append(l)}};
  const [a,c]=V.querySelectorAll("label");put("sx-sub",a);put("sx-lang",c);
  if(!S.clients.length)E("ve-cli").innerHTML=`<button data-a="brands">Añadir mi marca</button>`;
};
const sxEnd0=veAIend;
veAIend=function(...a){sxEnd0(...a);sxOpen(true);sxNav()}; /* en el móvil, que se lea lo que ha hecho la IA */
const sxRef0=veRefRender;
veRefRender=function(soft){
  sxRef0(soft);const n=veEl("ve-ref");if(!n)return;n.classList.toggle("full",!!VE.ref);
  if(!VE.ref)n.innerHTML=`<button class="sx-altb" data-a="ve" data-k="refPick" ${VE.aiBusy?"disabled":""}>${sxI("eye")}<span><b>Copiar el estilo de otro vídeo</b><small>Sube uno que te guste, de hasta 3 minutos</small></span></button>`;
};
const sxMsg0=veSaveMsg;
veSaveMsg=function(t,bad){sxMsg0(t,bad);const n=veEl("ve-save");if(n)n.title=t;if(bad&&SX.bad!==t){SX.bad=t;toast(i18Str(t))}};
const sxAct0=veAct;
veAct=function(k,el){
  const i=el?.dataset?.i;
  if((k==="ai"||k==="plan")&&!veSrcs().length){toast(i18Str("Añade antes tus vídeos o fotos."));veEl("ve-file").click();return}
  switch(k){
    case "sxGrp":{const g=SXG.find(x=>x[0]===i),cur=sxGrp(VE.tab)===g;if(sxMob()&&cur&&SX.open){sxOpen(false);sxNav();return}veTab(cur?VE.tab:g[2][0][0]);return}
    case "sxClose":if(VE.tab==="edit"||VE.tab==="out"){SX.all++;try{veTab(SX.last)}finally{SX.all--}}sxOpen(false);sxNav();sxCtx();return;
    case "sxUnsel":VE.sel=null;SX.open=false;veRenderTL();veRenderInsp();sxNav();sxOpen(false);veDraw();return;
    case "sxEd":if(sxMob()&&SX.open&&VE.tab==="edit"&&(!i||VE.itab===i)){sxAct0("sxNone",el);sxOpen(false);sxNav();sxCtx();return}if(i)VE.itab=i;SX.force++;try{veTab("edit")}finally{SX.force--}return;
  }
  SX.was=VE.tab;SX.force++;try{return sxAct0(k,el)}finally{SX.force--;SX.was=VE.tab;if(SX.on)sxState()}
};

/* textos en inglés */
for(const [k,v] of Object.entries({"¿Qué vídeo hacemos?":"What video are we making?","Dividir":"Split","Más detalles":"More details","Editar a mano":"Edit by hand","Sin IA, directo al editor":"No AI, straight to the editor","Copiar el estilo de otro vídeo":"Copy another video's style","Sube uno que te guste, de hasta 3 minutos":"Upload one you like, up to 3 minutes","Montar vídeo":"Make video","Ver antes 3 ideas":"See 3 ideas first","Proponer otras ideas":"Suggest other ideas","Duración libre":"Any length","Reel 9:16":"Reel 9:16","Post 4:5":"Post 4:5","Cuadrado 1:1":"Square 1:1","Horizontal 16:9":"Landscape 16:9","Añadir mi marca":"Add my brand","Arrástralos aquí o elígelos del ordenador o del móvil":"Drag them here or choose them from your computer or phone","Los vídeos se editan en tu navegador y no se suben a ningún sitio.":"Videos are edited in your browser and never uploaded.","Cuenta tu idea. Ej: un reel de 15 segundos, solo con los momentos en que se ve a la persona pintando":"Tell us your idea. E.g. a 15-second reel with only the moments where the person is painting","Medios":"Media","Tus clips":"Your clips","Formato y logo":"Format and logo","Efectos":"Effects","Mágico":"Magic","Modo viral":"Viral mode","Ajustes":"Settings","Encuadre":"Framing","Fondo":"Background","Volumen":"Volume","Editar":"Edit","Fijar plano":"Keyframe","Listo":"Done","Volver":"Back","Volver al inicio":"Back to start","Más opciones":"More options","⏮ Ir al inicio":"⏮ Go to start","Añade antes tus vídeos o fotos.":"Add your videos or photos first.","Opciones de lo que has tocado":"Options for the selected item","Mis marcas":"My brands","Ajustes de IA":"AI settings","Idioma":"Language","Activar vídeos gratis (pide una clave)":"Turn on free videos (needs a key)"}))if(!I18N[k])I18N[k]=[k,v];
