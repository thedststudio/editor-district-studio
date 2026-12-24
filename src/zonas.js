/* Dónde va cada cosa en un vídeo vertical (9:16). Medido en la plantilla del vídeo que pasó The District Studio:
   subtítulos en el centro, bajo la barbilla; imágenes y textos centrados, encima de la cabeza o debajo de los subtítulos;
   ojos hacia el 27 % de alto; nada en el lateral derecho (botones) ni abajo (descripción).
   En los demás formatos no se aplica. Todo en % del vídeo. */
const ZN={sub:49,eye:27,top:[10.5,19.5],low:[54,71],side:82,sideTop:42,floor:75,w:66};
const znOn=()=>VE.aspect==="9:16";

/* ---------- 1. Medir ---------- */
function znMap(c,local){ /* del archivo a la pantalla */
  const T=veTrans(c,local),[a,b]=veFitK(c,true);return{X:v=>50+T.x+((c.flip?1-v:v)-.5)*a*T.s*100,Y:v=>50+T.y+(v-.5)*b*T.s*100,kx:a*T.s*100};
}
function znFace(t){
  const l=veLocate(t),h=l&&!l.clip.cell&&dxHeadAt(l.clip.src,l.local);if(!h)return null;const m=znMap(l.clip,l.local);
  return{top:m.Y(h.top),bot:m.Y(h.bot),eye:m.Y((h.top+h.bot)/2),x:m.X(h.x),w:h.w*m.kx};
}
const znFaces=(a,d)=>[.1,.5,.9].map(k=>znFace(a+d*k)).filter(Boolean);
const znHalf=()=>VE.subs?VE.subs.size*1.28/1920*100+1:0; /* media altura de unos subtítulos de dos líneas */

/* ---------- 2. Colocar ---------- */
/* subtítulos: en el centro, y más abajo solo si un primer plano pone ahí la boca */
function znSubY(){
  const B=[];let x=0;for(const c of VE.clips){const L=clipLen(c);znFaces(x,L).forEach(f=>B.push(f.bot));x+=L}
  if(!B.length)return ZN.sub;B.sort((a,b)=>a-b);return r2(clamp(B[Math.floor((B.length-1)*.9)]+1+znHalf(),ZN.sub,60));
}
/* altura para algo de «h» de alto entre «start» y «start+dur». hs: ese texto sustituye a los subtítulos y puede usar su sitio */
function znY(start,dur,h,hs){
  const F=znFaces(start,dur),H=h/2,bot=F.length?Math.max(...F.map(f=>f.bot)):0,top=F.length?Math.min(...F.map(f=>f.top)):ZN.top[1]+4;
  const a=Math.max(hs||!VE.subs?ZN.sub-H:VE.subs.y+znHalf()+.5,bot+1.5),b=ZN.low[1]+2;
  if(b-a>=h)return r2(hs||!VE.subs?a+H:Math.min(b-H,Math.max(a+H,61)));
  if(top-1-ZN.top[0]>=h)return r2(top-1-H);
  return r2(b-H);
}
/* que un texto no llegue a los botones: primero parte la línea, luego baja el tamaño */
function znFit(t){
  if(t.fxk||!t.text)return;const cv=veEl("ve-cv"),g=cv.getContext("2d"),cw=cv.width,m=s=>g.measureText(veTxt({...t,text:s})).width;
  const wrap=(w,L=[])=>{for(const p of t.text.split("\n")){let l="";for(const q of p.split(/\s+/).filter(Boolean)){const n=l?l+" "+q:q;if(l&&m(n)>w){L.push(l);l=q}else l=n}L.push(l)}return L};
  g.save();
  for(let k=0;k<40;k++){
    g.font=veTFont(t,cw/1080);const max=cw*ZN.w/100-t.size*cw/1080*.6,one=Math.max(...t.text.split(/\s+/).map(m)),L=wrap(max),h=(L.length*t.size*1.15+t.size*.33)/1920*100;
    if(t.size>34&&(one>max||h>19)){t.size=Math.round(t.size*.94);continue} /* más alto que esto no cabe debajo de los subtítulos */
    if(L.length>t.text.split("\n").length){let lo=one,hi=max;for(let i=0;i<8;i++){const w=(lo+hi)/2;if(wrap(w).length<=L.length)hi=w;else lo=w}t.text=wrap(hi).join("\n")} /* líneas parejas, sin una palabra suelta */
    break;
  }
  g.restore();
}
function znText(t){const auto=t.dx!=null&&t.dx===t.text;znFit(t);if(auto)t.dx=t.text;t.x=50;t.y=znY(t.start,t.dur,veTBox(t).h,t.hs)}
/* imagen o sticker: centrado encima de la cabeza si cabe; si no, debajo de los subtítulos */
function znOv(o){
  const [a,b]=veFitK(o,false),d=clipLen(o),F=znFaces(o.start,d),top=(F.length?Math.min(...F.map(f=>f.top)):ZN.top[1]+1)-1-ZN.top[0],h=b*o.scale*100;
  const bot=F.length?Math.max(...F.map(f=>f.bot)):0,lo=Math.max(VE.subs?VE.subs.y+znHalf()+.5:ZN.sub-9,bot+1.5),low=ZN.low[1]+1-lo,up=top>=Math.min(h,low,9),H=up?top:low;
  o.scale=r2(Math.max(.08,Math.min(o.scale,ZN.w/(a*100),H/(b*100))));o.px=0;o.py=r2((up?ZN.top[0]+top-b*o.scale*50:lo+low/2)-50);
}
/* encuadre de un clip con la cara a la altura de los ojos de la plantilla */
function znAim(c,h,z){const [,b]=veFitK(c,true),[x]=veFocus(c,h.x,h.y,z);return veClampXY(c,z,x,ZN.eye-50-((h.top+h.bot)/2-.5)*b*z*100)}
function znFrame(){
  let n=0;for(const c of VE.clips){
    if(c.kf||c.mv||c.cell||c.cv||c.rot||c.fit==="contain"||(c.scale||1)!==1||c.px||c.py)continue;const h=dxHeadAt(c.src,(c.inT+c.outT)/2);if(!h)continue;
    const [,b]=veFitK(c,true),e=(h.top+h.bot)/2,at=z=>50+znAim(c,h,z)[1]+(e-.5)*b*z*100,e0=50+(e-.5)*b*100;if(e0>=23&&e0<=32)continue;
    let z=1;while(z<1.12&&Math.abs(at(z)-ZN.eye)>4)z+=.02;if(Math.abs(at(z)-e0)<1.2)continue;
    const [,y]=znAim(c,h,z);c.scale=r2(z);c.py=r2(y);c.dxfr=[c.scale,c.py];n++}
  return n;
}
const znUnframe=c=>{if(!c.dxfr)return;if(c.scale===c.dxfr[0]&&c.py===c.dxfr[1]&&!c.px){c.scale=1;c.py=0}delete c.dxfr};

/* ---------- 3. Revisar y corregir lo que ya está puesto ---------- */
const znSmall=o=>{if(o.cell||o.mv||o.kf)return null;const b=veOBox(o);return b.w>=92||b.h>=70?null:b};
function znHits(b,start,dur,ov){ /* qué regla incumple una caja */
  if(b.t+b.h>ZN.floor+.8)return"low";if(b.l+b.w>ZN.side+2&&b.t+b.h>ZN.sideTop)return"side";
  if(b.t<8.5||ov&&b.l<10&&b.t+b.h<30)return"top";
  if(znFaces(start,dur).some(f=>b.t<f.eye+3&&b.t+b.h>f.eye-2&&b.l<f.x+f.w*.3&&b.l+b.w>f.x-f.w*.3))return"eye";return"";
}
function znBad(){
  const o=[];if(!znOn()||!VE.clips.length)return o;
  if(VE.subs&&vzUsed()&&(VE.subs.y>63||VE.subs.y<40))o.push({k:"sub"});
  for(const t of VE.texts){if(t.fxk)continue;const k=znHits(veTBox(t),t.start,t.dur);if(k)o.push({k,t})}
  for(const v of VE.ov){const b=znSmall(v),k=b&&znHits(b,v.start,clipLen(v),1);if(k)o.push({k,v})}
  return o;
}
const vzUsed=()=>!!VE.subs?.segs?.length;
const ZNT={sub:"Subtítulos fuera del centro: abajo los tapa la descripción.",low:"Hay algo abajo, donde salen el nombre y la descripción.",side:"Hay algo en el lateral derecho, donde salen los botones.",top:"Hay algo en una esquina o pegado al borde de arriba.",eye:"Hay algo tapando los ojos."};
async function znFix(){
  if(!VE.clips.length||VE.exporting||VE.aiBusy||VXST.busy||DX.busy)return;const snap=veStr();toast(i18Str("Colocando…"));
  for(const id of new Set(VE.clips.map(c=>c.src)))await dxLook(id);
  if(snap!==veStr())return;const B=znBad();if(B.some(q=>q.k==="sub"))VE.subs.y=znSubY();
  for(const q of znBad()){if(q.t)znText(q.t);if(q.v)znOv(q.v)}
  if(snap===veStr()){toast(i18Str("Todo está en su sitio."));vxRender();return}
  vePush(snap);veRenderAll();veDraw();if(VE.tab==="viral")vxRender();toast(i18Str("Colocado según la plantilla. Puedes deshacerlo con ↶."));
}

/* ---------- 4. Lo nuevo entra ya bien colocado ---------- */
const vzPutZn=vzPut;
vzPut=function(res){const nw=!VE.subs&&!VE.subKeep;vzPutZn(res);if(nw&&znOn())VE.subs.y=znSubY()};
const vePushZn=vePush;
vePush=function(snap){
  try{if(znOn()&&snap&&VE.clips.length){const S=JSON.parse(snap),had=(L,o)=>(L||[]).some(x=>x.id===o.id);
    if(VE.subs&&S.aspect!=="9:16"&&VE.subs.y===69)VE.subs.y=znSubY();
    /* solo lo recién añadido que sigue en el sitio por defecto */
    for(const t of VE.texts)if(!t.fxk&&t.dx==null&&t.x===50&&[45,66].includes(t.y)&&!had(S.texts,t)&&!(S.texts||[]).some(x=>x.y===t.y&&x.text===t.text))znText(t);
    for(const o of VE.ov)if(o.dx==null&&!o.px&&!o.py&&!o.cell&&[.6,.35,.3].includes(o.scale)&&!had(S.ov,o)&&!(S.ov||[]).some(x=>x.src===o.src))znOv(o)}}catch(e){console.warn("zonas",e)}
  return vePushZn(snap);
};
const veMkTextZn=veMkText;
veMkText=function(t,T){const o=veMkTextZn(t,T);if(znOn()){if(t.y==null||!isFinite(t.y))o.y=t.pos==="top"?16:t.pos==="middle"&&!VE.subs?.segs.length?ZN.sub:62;const w=veTBox(o);if(t.y!=null)o.y=r2(clamp(o.y,ZN.top[0]+w.h/2,Math.max(20,ZN.floor-w.h/2)));if(o.y>ZN.sideTop-w.h/2)znFit(o)}return o};
const ZNAI=`\nDónde va cada cosa (plantilla de la agencia para 9:16, en % de alto y ancho; cúmplela salvo que el usuario pida otro sitio):
- Subtítulos automáticos: centro de la pantalla, sobre y=49, debajo de la barbilla. No pongas textos, stickers ni capas entre y=44 e y=54 mientras se habla.
- Imágenes, stickers y textos de apoyo: centrados (x=50), encima de la cabeza (y entre 11 y 19) o debajo de los subtítulos (y entre 54 y 71). Máximo 66 de ancho. Nunca en una esquina.
- Nada en el lateral derecho (x>82 desde y=42 hacia abajo: ahí salen los botones) ni por debajo de y=75 (nombre y descripción).
- No tapes los ojos. Encuadra a la persona con los ojos hacia y=27, no pegados arriba.\n`;
const veCtxZn=veCtx;
veCtx=async function(){const x=await veCtxZn();if(znOn())x.head=x.head.replace("y deja libre la parte baja","y deja libre el centro")+ZNAI;return x};

/* ---------- 5. La plantilla encima del vídeo (botón «Zonas seguras»): solo se ve en el editor ---------- */
const veOverZn=veOver;
veOver=function(){
  const o=veEl("ve-ov"),on=VE.safe&&znOn()&&VE.clips.length;if(on){VE.safe=false;try{veOverZn()}finally{VE.safe=true}}else veOverZn();
  let g=veEl("zn-g");if(!on){g?.remove();return}if(g||!o)return;g=document.createElement("div");g.id="zn-g";g.setAttribute("aria-hidden","true");
  const bx=(c,l,t,w,h,x)=>`<div class="${c}" style="left:${l}%;top:${t}%;width:${w}%;height:${h}%"><span>${x?i18Str(x):""}</span></div>`,W=(100-ZN.w)/2;
  g.innerHTML=bx("no",0,0,100,8.5)+bx("no",ZN.side,ZN.sideTop,100-ZN.side,ZN.floor-ZN.sideTop,"Botones")+bx("no",0,ZN.floor,100,100-ZN.floor,"Nombre y descripción")+bx("ok",W,ZN.top[0],ZN.w,ZN.top[1]-ZN.top[0],"Imagen o texto")+bx("eye",0,ZN.eye,100,0,"Ojos")+bx("sub",W-5,ZN.sub-3.3,ZN.w+10,6.6,"Subtítulos")+bx("ok",W,ZN.low[0],ZN.w,ZN.low[1]-ZN.low[0],"Imagen o texto");
  o.before(g);
};
const veActZn=veAct;
veAct=function(k,el){if(k==="znFix"){znFix();return}if(k==="znSee"){veActZn("safe",veEl("ve-safeb")||el);if(VE.tab==="viral")vxRender();return}return veActZn(k,el)};
