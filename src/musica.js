/* «Sonido → Música»: galería de canciones para escuchar y añadir al vídeo, sin salir del editor.
   Las canciones están en musica/ y su lista en musica/lista.js (MULIST). Son de dominio público (CC0): valen para vídeos de clientes.
   Para añadir una: el .mp3 en musica/, su línea en lista.js y su autor en musica/LICENCIAS.md. */
const MUC={alegre:"Alegre",urbano:"Urbano",relax:"Relax y lo-fi",corp:"Empresa",elegante:"Elegante",funk:"Funk y retro",energia:"Energía",emotivo:"Emotivo",epico:"Épico",mundo:"Del mundo",divertido:"Humor"};
/* otras palabras con las que se busca cada estilo (también las usa «Pide un cambio») */
const MUK={alegre:"alegre feliz happy positiva animada verano optimista ukelele divertida upbeat",urbano:"urbano urbana hip hop hiphop rap trap r&b calle moderna moda",relax:"relax relajada relajante tranquila lofi lo-fi lo fi chill calma suave cafe calm",corp:"empresa corporativa corporativo profesional negocio tecnologia presentacion explicar corporate",elegante:"elegante jazz lujo restaurante sofisticada swing cafe cena elegant",funk:"funk retro disco 80 70 ochenta setenta groove",energia:"energia energica electronica dance house bailar baile deporte gimnasio gym fiesta rapida movida marcha potente energetic",emotivo:"emotiva emotivo triste sentimental romantica romantico piano bonita boda acustica inspiradora emotional sad",epico:"epica epico cine tension trailer accion dramatica heroica epic cinematic",mundo:"mundo latina latino reggae africana bollywood italiana francesa flamenco world",divertido:"humor comedia comica graciosa funny traviesa dibujos"};
const MUPL="M8 5l11 7-11 7z",MUPA="M8 5v14 M16 5v14",MUHE="M12 20S4 15 4 9.2A4.2 4.2 0 0 1 12 7a4.2 4.2 0 0 1 8 2.2C20 15 12 20 12 20z";
const muI=(d,fill)=>`<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="${fill?"currentColor":"none"}" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/></svg>`;
const muN=s=>String(s).normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();
const muT=s=>`${Math.floor(s/60)}:${String(Math.floor(s%60)).padStart(2,"0")}`;
const MU={c:"",q:"",id:"",at:{},au:null,url:"",load:"",busy:0,run:0,raf:0,fav:(()=>{try{return JSON.parse(localStorage.getItem("tds-musica")||"[]")}catch(e){return[]}})()};
/* en «Todas» se van alternando los estilos, para no empezar con diez iguales */
const MUMIX=(()=>{const G=Object.keys(MUC).map(k=>MULIST.filter(m=>m.c===k)),o=[];for(let i=0;o.length<MULIST.length;i++)G.forEach(g=>{if(g[i])o.push(g[i])});return o})();
const muGet=id=>MULIST.find(m=>m.id===id);
const muAll=()=>VE.aud.filter(a=>a.kind==="music");
const muOf=id=>VE.aud.find(a=>a.mus===id);
/* trozo que cabe en el vídeo */
const muLen=m=>Math.min(m.s,veTotal()||m.s);
const muMax=m=>Math.max(0,Math.floor((m.s-Math.min(muLen(m),m.s))*10)/10||Math.max(0,m.s-5));
const muAt=m=>clamp(MU.at[m.id]??muOf(m.id)?.inT??0,0,muMax(m));

/* ---------- 1. Buscar ---------- */
function muFind(){
  const q=muN(MU.q).split(/\s+/).filter(Boolean);
  return(MU.c||q.length?MULIST:MUMIX).filter(m=>(!MU.c||(MU.c==="fav"?MU.fav.includes(m.id):m.c===MU.c))&&q.every(w=>muN(`${m.t} ${m.by} ${m.d} ${MUC[m.c]} ${i18Str(MUC[m.c])} ${MUK[m.c]}`).includes(w)));
}
/* la que mejor encaja con lo que se pide («una música alegre»), sin repetir la que ya está puesta */
function muPick(txt){
  /* manda el estilo; la descripción solo desempata */
  const W=muN(txt).split(/[^a-z0-9&-]+/).filter(w=>w.length>2&&!/^(una?|unas|unos|con|sin|por|para|del|los|las|que|otra|algo|mas|musica|cancion|melodia|video|pon\w*|quiero|cambia\w*|anade\w*)$/.test(w)),used=new Set(VE.aud.map(a=>a.mus)),st=w=>w.replace(/(o|a|os|as|s)$/,"");let b=null,bs=0;
  const hit=(w,t)=>muN(t).split(/[^a-z0-9&-]+/).some(k=>k===w||w.length>4&&st(k)===st(w));
  for(const m of MULIST){if(used.has(m.id))continue;const s=W.reduce((n,w)=>n+(hit(w,MUK[m.c])?3:0)+(hit(w,m.d)?1:0),0);if(s>bs){bs=s;b=m}}
  return b;
}

/* ---------- 2. Escuchar ---------- */
const muC={};
async function muBlob(m){
  if(muC[m.id])return muC[m.id];const r=await fetch(`musica/${m.id}.mp3`);if(!r.ok)throw new Error("HTTP "+r.status);
  const b=await r.blob();muC[m.id]=new Blob([b],{type:"audio/mpeg"});return muC[m.id];
}
function muStop(){MU.run++;cancelAnimationFrame(MU.raf);if(MU.au){MU.au.pause();MU.au.removeAttribute("src");MU.au.load()}if(MU.url){URL.revokeObjectURL(MU.url);MU.url=""}const on=MU.id||MU.load;MU.load="";MU.on=false;if(on)muRow(MU.id)}
async function muPlay(id){
  const m=muGet(id);if(!m)return;const was=MU.id;
  if(was===id&&MU.on){muStop();return}
  muStop();if(VE.playing)vePause();MU.id=id;MU.load=id;const run=MU.run;if(was&&was!==id)muRow(was);muRow(id);
  /* el permiso para sonar se pide en el propio toque: después de descargar, el móvil ya no lo daría */
  const a=MU.au||(MU.au=new Audio());a.src=MU.mute||(MU.mute="data:audio/wav;base64,UklGRiYAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQIAAACAgA==");a.play().catch(()=>{});
  try{
    const b=await muBlob(m);if(run!==MU.run)return;a.src=MU.url=URL.createObjectURL(b);
    await new Promise((ok,no)=>{a.onloadedmetadata=ok;a.onerror=()=>no(new Error("audio"))});if(run!==MU.run)return;
    a.currentTime=muAt(m);await a.play();if(run!==MU.run)return;MU.load="";MU.on=true;muRow(id);muTick();
  }catch(e){if(run!==MU.run)return;console.warn("música",e);muStop();toast(i18Str(e?.name==="NotAllowedError"?"Vuelve a pulsar para escucharla.":"No se ha podido cargar la canción. Comprueba la conexión."))}
}
function muTick(){
  if(!MU.on)return;const m=muGet(MU.id),a=MU.au,s=muAt(m),e=Math.min(m.s,s+muLen(m));
  if(a.ended||a.currentTime>=e-.03||a.currentTime<s-.3){a.currentTime=s;if(a.paused)a.play().catch(()=>{})}
  const p=document.querySelector("#ve-mus .mu-now");if(p)p.style.left=a.currentTime/m.s*100+"%";MU.raf=requestAnimationFrame(muTick);
}

/* ---------- 3. Poner en el vídeo ---------- */
async function muAdd(m,o={}){ /* cambia la canción de la galería que hubiera, y si no, la añade. Devuelve el clip de sonido */
  await VE.ready;const f=new File([await muBlob(m)],m.t+".mp3",{type:"audio/mpeg"});
  let src=VE.aud.find(a=>a.mus===m.id)?.src||Object.keys(VE.src).find(k=>VE.src[k].mus===m.id&&VE.src[k].url);
  if(!src)src=await veAddSrc(f,"a",m.t,{mus:m.id});if(!src)throw new Error("audio");VE.src[src].off=false;
  const d=VE.src[src].dur,T=veTotal()||Math.min(d,30),inT=r2(Math.min(o.at||0,Math.max(0,d-1))),own=muAll(),old=own.find(a=>a.mus)||(own.length===1?own[0]:null),talk=VE.clips.some(c=>c.vol>0&&VE.src[c.src]?.pk);
  /* si la canción es más corta que el vídeo, se repite */
  const a={id:veId("m"),src,mus:m.id,name:m.t,kind:"music",start:old?.start||0,inT,speed:1,vol:old?.vol||(talk?.35:.8),fi:0,fo:1.5,duck:old?old.duck!==false:true};
  a.outT=r2(inT+Math.max(1,T-a.start));if(old)VE.aud.splice(VE.aud.indexOf(old),1,a);else VE.aud.push(a);return{a,old};
}
async function muUse(id){
  const m=muGet(id);if(!m||MU.busy||VE.exporting||VE.aiBusy)return;MU.busy=id;muRow(id);
  try{
    const f=await muBlob(m);if(!f||VE.exporting||VE.aiBusy)return;const snap=veStr(),{old}=await muAdd(m,{at:muAt(m)});muStop();VE.sel=null;vePush(snap);
    toast(i18Str(old?"Música cambiada":"Música añadida"));
  }catch(e){console.warn("música",e);toast(i18Str("No se ha podido cargar la canción. Comprueba la conexión."))}
  finally{MU.busy=0;veRenderAll();muRender();veSave()}
}
function muMove(m,v){ /* al soltar la barra: si ya está en el vídeo, cambia el trozo que suena */
  MU.at[m.id]=v;const a=muOf(m.id);if(a&&Math.abs(a.inT-v)>.05&&!VE.exporting&&!VE.aiBusy){const snap=veStr(),l=a.outT-a.inT;a.inT=r2(v);a.outT=r2(v+l);vePush(snap);veRenderTL();veSave();if(VE.playing)veSeek(VE.t)}
}

/* ---------- 4. Pantalla ---------- */
function muRowH(m){
  const on=MU.id===m.id,play=on&&MU.on,load=MU.load===m.id,use=muOf(m.id),fav=MU.fav.includes(m.id),s=muAt(m),e=Math.min(m.s,s+muLen(m)),off=MU.busy||VE.exporting||VE.aiBusy?"disabled":"";
  return`<div class="mu-h"><button class="mu-p mu-${m.c}" data-a="ve" data-k="muPlay" data-i="${m.id}" aria-label="${esc(i18Str(play?"Parar":"Escuchar"))} ${esc(m.t)}">${load?`<i class="mu-sp"></i>`:muI(play?MUPA:MUPL,!play)}</button>
  <button class="mu-t" data-a="ve" data-k="muPlay" data-i="${m.id}" tabindex="-1"><b data-noi18n>${esc(m.t)}</b><small>${esc(i18Str(m.d))}</small></button>
  <button class="mu-f${fav?" on":""}" data-a="ve" data-k="muFav" data-i="${m.id}" aria-pressed="${fav}" aria-label="${esc(i18Str("Guardar en favoritas"))}">${muI(MUHE,fav)}</button>
  <button class="btn sm${use?"":" pri"}" data-a="ve" data-k="${use?"muDel":"muUse"}" data-i="${m.id}" ${off}>${i18Str(MU.busy===m.id?"Poniendo…":use?"Quitar":"Usar")}</button></div>
  ${on?`<div class="mu-w"><div class="mu-b">${[...m.w].map((h,i)=>{const t=(i+.5)/m.w.length*m.s;return`<i class="${t>=s&&t<=e?"in":""}" style="height:${h*11}%"></i>`}).join("")}<span class="mu-now" style="left:${s/m.s*100}%"></span></div>
  <input type="range" data-mu="${m.id}" min="0" max="${m.s}" step=".5" value="${s}" aria-label="${esc(i18Str("Desde dónde suena la canción"))}"><small><span>${i18Str("Empieza en")} <b>${muT(s)}</b></span><span data-noi18n>${esc(m.by)} · ${muT(m.s)}</span></small></div>`:""}`;
}
function muRow(id){const r=id&&document.querySelector(`#ve-mus [data-mr="${id}"]`);if(!r)return;const f=r.contains(document.activeElement)?document.activeElement.dataset.k||"mu":"",m=muGet(id);r.className="mu-r"+(MU.id===id?" on":"")+(muOf(id)?" use":"");r.innerHTML=muRowH(m);if(f)r.querySelector(f==="mu"?"input":`[data-k="${f}"]`)?.focus({preventScroll:true})}
function muList(){
  const n=veEl("mu-list");if(!n)return;const L=muFind();
  n.innerHTML=L.length?L.map(m=>`<div class="mu-r${MU.id===m.id?" on":""}${muOf(m.id)?" use":""}" data-mr="${m.id}">${muRowH(m)}</div>`).join(""):`<p class="note">${i18Str(MU.c==="fav"&&!MU.q?"Aún no has guardado ninguna. Toca el corazón de las que te gusten.":"No hay canciones así. Prueba con otra palabra o con otro estilo.")}</p>`;
}
const muUsed=()=>{const A=muAll();return A.length?`<div class="mu-use"><h3>${i18Str("Suena en el vídeo")}</h3>${A.map(a=>`<div class="mu-u"><b data-noi18n>${esc(a.name)}</b><button class="btn sm ghost" data-a="ve" data-k="audDel" data-id="${esc(a.id)}">${i18Str("Quitar")}</button><label><span>${i18Str("Volumen")}</span><input type="range" data-mv="${esc(a.id)}" min="0" max="1.5" step=".05" value="${a.vol}"><output data-noi18n>${Math.round(a.vol*100)} %</output></label></div>`).join("")}</div>`:""};
function muRender(){
  const b=veEl("ve-mus");if(!b)return;const y=b.closest(".ved-b")?.scrollTop,cx=b.querySelector(".mu-c")?.scrollLeft||0,chip=(k,l)=>`<button class="vchip${MU.c===k?" on":""}" aria-pressed="${MU.c===k}" data-a="ve" data-k="muCat" data-i="${k}">${i18Str(l)}</button>`;
  b.innerHTML=`${muUsed()}<div class="mu-s"><input id="mu-q" type="search" placeholder="${esc(i18Str("Busca: alegre, piano, verano…"))}" aria-label="${esc(i18Str("Buscar música"))}" value="${esc(MU.q)}"></div>
  <div class="mu-c">${chip("","Todas")}${chip("fav","Favoritas")}${Object.entries(MUC).map(([k,l])=>chip(k,l)).join("")}</div><div id="mu-list"></div>
  <div class="mu-o"><button class="btn sm" data-a="ve" data-k="music">${i18Str("Subir mi canción")}</button><p class="note">${i18Str("Las canciones de esta galería son de dominio público: puedes usarlas en vídeos de clientes, también en anuncios, sin pagar ni nombrar al autor.")}</p></div>`;
  muList();b.querySelector(".mu-c").scrollLeft=cx;if(y)b.closest(".ved-b").scrollTop=y;
}
function muBind(d){
  /* la galería se encarga de sus propias barras: que el editor no las tome por ajustes de un clip */
  d.addEventListener("input",ev=>{const e=ev.target;ev.stopPropagation();
    if(e.id==="mu-q"){MU.q=e.value;muList();return}
    if(e.dataset.mu){const m=muGet(e.dataset.mu),v=Math.min(Number(e.value),muMax(m)),r=e.closest(".mu-w"),z=Math.min(m.s,v+muLen(m));MU.at[m.id]=v;e.value=v;r.querySelector("small b").textContent=muT(v);r.querySelectorAll(".mu-b i").forEach((i,n,L)=>{const t=(n+.5)/L.length*m.s;i.className=t>=v&&t<=z?"in":""});if(!MU.on)r.querySelector(".mu-now").style.left=v/m.s*100+"%";else MU.au.currentTime=v;return}
    if(e.dataset.mv){const a=VE.aud.find(x=>x.id===e.dataset.mv);if(!a)return;if(!MU.snap)MU.snap=veStr();a.vol=Number(e.value);e.nextElementSibling.textContent=Math.round(a.vol*100)+" %"}});
  d.addEventListener("change",ev=>{const e=ev.target;ev.stopPropagation();if(e.dataset.mu)muMove(muGet(e.dataset.mu),Number(e.value));if(e.dataset.mv&&MU.snap){vePush(MU.snap);MU.snap="";veRenderTL();veSave()}});
}

/* ---------- 5. Enganches ---------- */
VTABS.splice(VTABS.findIndex(t=>t[0]==="aud"),0,["mus","Música"]);
const veTabMu=veTab;
veTab=function(k){
  if(!veEl("ve-mus")){const b=document.querySelector("#veRoot .ved-b");if(b){const d=document.createElement("div");d.dataset.pane="mus";d.id="ve-mus";d.hidden=true;b.append(d);muBind(d)}}
  if(k!=="mus"&&(MU.on||MU.load))muStop();veTabMu(k);if(k==="mus")muRender();
};
const veRenderAllMu=veRenderAll;
veRenderAll=function(){veRenderAllMu();if(VE.tab==="mus"&&!veEl("ve-mus")?.contains(document.activeElement?.matches?.("input")?document.activeElement:null))muRender()};
const vePlayMu=vePlay;
vePlay=function(){if(MU.on||MU.load)muStop();return vePlayMu()};
const veRenderAudMu=veRenderAud;
veRenderAud=function(){veRenderAudMu();const b=document.querySelector('#ve-auds [data-k="music"]');if(b){b.dataset.k="muOpen";b.textContent=i18Str("Elegir música")}};
const veActMu=veAct;
veAct=function(k,el){
  const i=el?.dataset?.i;
  if(k==="new"||k==="go")muStop();
  switch(k){
    case "muOpen":veTab("mus");return;
    case "muPlay":muPlay(i);return;
    case "muUse":muUse(i);return;
    case "muCat":MU.c=i;muRender();{const c=document.querySelector("#ve-mus .mu-c .on");c?.focus({preventScroll:true});c?.scrollIntoView({block:"nearest",inline:"nearest"})}return;
    case "muFav":{const n=MU.fav.indexOf(i);n<0?MU.fav.push(i):MU.fav.splice(n,1);try{localStorage.setItem("tds-musica",JSON.stringify(MU.fav))}catch(e){}if(MU.c==="fav")muList();else muRow(i);return}
    case "muDel":{if(VE.exporting||VE.aiBusy)return;const snap=veStr();VE.aud=VE.aud.filter(a=>a.mus!==i);VE.sel=null;vePush(snap);veRenderAll();muRender();veSave();return}
  }
  return veActMu(k,el);
};
for(const [k,v] of Object.entries({"Música":"Music","Efectos y voz":"Effects and voice","Alegre":"Happy","Urbano":"Urban","Relax y lo-fi":"Chill and lo-fi","Empresa":"Business","Elegante":"Elegant","Funk y retro":"Funk and retro","Energía":"Energy","Emotivo":"Emotional","Épico":"Epic","Del mundo":"World","Humor":"Comedy","Todas":"All","Favoritas":"Favourites","Usar":"Use","Quitar":"Remove","Poniendo…":"Adding…","Escuchar":"Listen to","Parar":"Stop","Empieza en":"Starts at","Suena en el vídeo":"Playing in the video","Busca: alegre, piano, verano…":"Search: happy, piano, summer…","Buscar música":"Search music","Subir mi canción":"Upload my song","Elegir música":"Choose music","Música añadida":"Music added","Música cambiada":"Music changed","Guardar en favoritas":"Save to favourites","No hay canciones así. Prueba con otra palabra o con otro estilo.":"No songs like that. Try another word or style."}))if(!I18N[k])I18N[k]=[k,v];
