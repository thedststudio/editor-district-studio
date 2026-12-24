/* «Hacerlo viral» con criterio: primero entiende el vídeo (qué se dice, con qué energía, qué se ve)
   y luego decide estilo, titular, zooms, sonidos, textos y transiciones en los momentos que lo piden.
   Dos vídeos distintos salen distintos, y el mismo vídeo cambia con «Otra versión». Sustituye a vxAll de viral.js. */

/* ---------- 1. Más sonidos, para no repetir siempre los mismos ---------- */
Object.assign(VSFX,{swish:"Barrido corto",tick:"Tic",sparkle:"Brillo",cash:"Caja",buzz:"Error",sub:"Golpe suave",shutter:"Cámara",rise:"Subida corta",tape:"Freno"});
const DXS={swish:.32,tick:.09,sparkle:1.1,cash:.9,buzz:.38,sub:.7,shutter:.2,rise:.8,tape:.55};
const veSfxBlobDx=veSfxBlob;
veSfxBlob=async function(k){
  const L=DXS[k];if(!L)return veSfxBlobDx(k);const R=44100,c=new OfflineAudioContext(1,Math.ceil(L*R),R);
  const env=(g,P)=>P.forEach(([t,v],i)=>i?g.gain.linearRampToValueAtTime(v,t):g.gain.setValueAtTime(v,t)),fr=(p,F)=>F.forEach(([t,v],i)=>i?p.exponentialRampToValueAtTime(v,t):p.setValueAtTime(v,t));
  const osc=(ty,F,P)=>{const o=c.createOscillator(),g=c.createGain();o.type=ty;fr(o.frequency,F);g.gain.setValueAtTime(0,0);env(g,P);o.connect(g);g.connect(c.destination);o.start()};
  const nz=(ty,q,F,P)=>{const b=c.createBuffer(1,Math.ceil(L*R),R),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;const n=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();n.buffer=b;f.type=ty;f.Q.value=q;fr(f.frequency,F);g.gain.setValueAtTime(0,0);env(g,P);n.connect(f);f.connect(g);g.connect(c.destination);n.start()};
  if(k==="swish")nz("bandpass",.9,[[0,900],[.12,5200],[.32,1500]],[[0,0],[.1,.75],[.32,0]]);
  else if(k==="tick"){osc("triangle",[[0,1900],[.05,1200]],[[0,.6],[.07,0]]);nz("highpass",.7,[[0,4000]],[[0,.3],[.02,0]])}
  else if(k==="sparkle")[1568,2093,2637,3136].forEach((f,i)=>osc("sine",[[0,f]],[[i*.07,0],[i*.07+.01,.28],[i*.07+.6,0]]));
  else if(k==="cash"){nz("highpass",.7,[[0,5000]],[[0,.5],[.04,.05],[.09,.4],[.13,0]]);osc("sine",[[0,1975]],[[.1,0],[.11,.4],[.85,0]]);osc("sine",[[0,2960]],[[.1,0],[.11,.25],[.7,0]])}
  else if(k==="buzz"){osc("square",[[0,155]],[[0,.28],[.13,.28],[.15,0],[.2,0],[.21,.28],[.35,.28],[.37,0]]);osc("sawtooth",[[0,104]],[[0,.2],[.13,.2],[.15,0],[.2,0],[.21,.2],[.35,.2],[.37,0]])}
  else if(k==="sub")osc("sine",[[0,110],[.5,38]],[[0,0],[.008,.95],[.18,.5],[.7,0]]);
  else if(k==="shutter")nz("bandpass",.8,[[0,3200],[.1,2200]],[[0,.8],[.03,.05],[.09,.05],[.1,.7],[.15,0]]);
  else if(k==="rise"){nz("bandpass",1.6,[[0,400],[.76,7000]],[[0,0],[.74,.55],[.8,0]]);osc("sine",[[0,220],[.76,880]],[[0,0],[.74,.16],[.8,0]])}
  else osc("sawtooth",[[0,420],[.5,40]],[[0,.32],[.4,.22],[.55,0]]);
  return veWav(await c.startRendering());
};

/* ---------- 2. Un estilo por tipo de vídeo ---------- */
/* subs: estilos posibles · zoom: soft|cut|punch|strong|none · ev: apoyos por cada 10 s · emo: admite emojis · mus: qué música pedir */
const DXTY={
  lista:{n:"Lista o consejos",subs:["pill","hormozi","word"],hook:["stomp","marker","pop"],zoom:"cut",tr:["slideL","whip","slideU"],look:["contraste",.35],ev:3.4,emo:1,bar:1,mus:"electrónica ligera o house suave, 105-120 bpm"},
  tutorial:{n:"Tutorial",subs:["word","pill","box"],hook:["marker","slide","pop"],zoom:"cut",tr:["slideU","slideL","wipe"],look:["none",0],ev:2.8,emo:1,bar:1,mus:"lo-fi con ritmo, 85-100 bpm"},
  historia:{n:"Historia personal",subs:["minimal","karaoke","plain"],hook:["blur","word","fade"],zoom:"soft",tr:["cross","fade"],look:["cine",.6],ev:1.2,emo:0,mus:"piano o ambiente que vaya creciendo, 60-80 bpm"},
  venta:{n:"Oferta o venta",subs:["grad","hormozi","beast"],hook:["elastic","stomp","bounce"],zoom:"punch",tr:["white","zoom","whip"],look:["vivo",.35],ev:3.8,emo:1,mus:"pop o funk con energía, 115-128 bpm"},
  opinion:{n:"Opinión o verdad incómoda",subs:["hormozi","one","hollow"],hook:["stomp","glitch","marker"],zoom:"strong",tr:["whip","white"],look:["contraste",.55],ev:3,emo:0,mus:"phonk o trap oscuro muy bajo, 130-140 bpm"},
  humor:{n:"Humor",subs:["beast","one","pill"],hook:["bounce","elastic","glitch"],zoom:"strong",tr:["spin","whip","zoom"],look:["vivo",.3],ev:4.4,emo:1,mus:"algo juguetón o el audio de moda del momento"},
  elegante:{n:"Elegante o premium",subs:["minimal","plain"],hook:["blur","fade","letter"],zoom:"soft",tr:["cross","blur"],look:["suave",.4],ev:.8,emo:0,mus:"deep house suave o jazz, 90-110 bpm"},
  charla:{n:"Hablar a cámara",subs:["word","karaoke","hollow"],hook:["pop","word","slide"],zoom:"cut",tr:["slideL","zoom"],look:["none",0],ev:2.4,emo:0,mus:"lo-fi neutra y baja, 80-95 bpm"}
};
const DXTX={
  lista:/\b((\d+|dos|tres|cuatro|cinco|seis|siete|diez|two|three|four|five|cinc|quatre) (errores?|trucos?|consejos?|cosas|claves|ideas|pasos|formas|maneras|razones|motivos|habitos|senales|herramientas|consells|coses|passos|tips|mistakes|things|ways|steps|reasons|tricks)|numero \d+)\b/g,
  tutorial:/\b(como (hacer|crear|preparar|montar|conseguir|usar|se hace|elegir|poner|configurar)|paso a paso|tutorial|receta|anade|anades|mezcla|corta|abre|pulsa|haz clic|selecciona|configura|a continuacion|necesitas|ingredientes|com fer|how to|step by step|click|add|select)\b/g,
  historia:/\b(recuerdo|cuando era|cuando empece|empece|decidi|mi (vida|madre|padre|abuel[oa]|familia|historia)|llore|llorar|miedo|sonaba|soñaba|me di cuenta|aprendi|deje mi|hace \w+ anos|nunca olvidare|estaba|sentia|senti|vaig|la meva vida|i remember|i was|my (life|mother|father|story)|i realized)\b/g,
  venta:/(\b(oferta|descuento|rebaja|promocion|precio|cuesta|gratis|compra|comprar|reserva|plazas|ultimas|solo hasta|envio|euros?|pack|disponible|tienda|oferta|preu|discount|sale|price|buy|book now)\b|€|%)/g,
  opinion:/\b(opinion|mentira|nadie te|harto|harta|odio|verdad|no funciona|deja de|dejad de|error|equivocad\w+|impopular|falso|estafa|humo|te estan|problema|el peor|mentida|unpopular|lie|truth|stop doing|wrong|nobody)\b/g,
  humor:/\b(jaja\w*|haha\w*|risa|broma|chiste|gracios\w+|ridicul\w+|me parto|cuando tu (jefe|novi[oa]|cliente)|pov|funny|joke)\b/g,
  elegante:/\b(lujo|exclusiv\w+|elegan\w+|artesan\w+|sofisticad\w+|experiencia|calma|bienestar|esencia|atemporal|materiales|coleccion|villa|spa|gourmet|a medida|disseny|luxury|timeless|craft\w*|bespoke)\b/g
};
const DXN2=/^(€|\$|%|euros?|dolares|dollars|mil|millon(es)?|k|m|x|veces|dias?|semanas?|mes(es)?|anos?|horas?|minutos?|segundos?|seguidores|clientes|ventas|personas|kilos?|kg|metros|puntos|por|ciento|times|days|weeks|months|years|hours|minutes|seconds|followers|clients|percent)$/;
const DXNEG=/^(error|errores|nunca|mal|fatal|mentira|problema|fallo|peor|jamas|prohibido|mai|mistake|never|wrong|worst|lie)$/;
const DXTURN=/^(pero|sin embargo|hasta que|en realidad|de repente|y entonces|resulta que|ahora bien|lo que no|but|however|suddenly|until|pero|fins que)\b/;
const dxHash=s=>{let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0};

/* ---------- 3. Entender el montaje ---------- */
function dxLine(){ /* frases con sus palabras en el tiempo del montaje */
  const o=[];let x=0;const PH={};for(const id of dxVoiced())for(const p of dxPhr(id))p.w.forEach(w=>{(PH[id]=PH[id]||[]).push({p,w})});
  for(const c of VE.clips){const L=clipLen(c);if(!c.dxt&&c.vol>0)for(const {p,w} of PH[c.src]||[]){const m=(w[1]+w[2])/2;if(m<c.inT||m>c.outT)continue;const q=o[o.length-1],v={raw:w[0],n:dxN(w[0]),t:x+clamp(clipRel(c,w[1]),0,L),e:x+clamp(clipRel(c,w[2]),0,L),s:w[1],s1:w[2],c:c.id};if(q&&q.p===p)q.w.push(v);else o.push({p,w:[v]})}x+=L}
  o.forEach(q=>{q.t=q.w[0].t;q.e=q.w[q.w.length-1].e;q.txt=q.w.map(w=>w.raw).join(" ");q.tk=q.w.map(w=>w.n).filter(Boolean);q.k={...q.p,txt:q.txt,tk:q.tk}});return o;
}
function dxRead(L){
  const txt=" "+L.map(q=>q.tk.join(" ")).join(" . ")+" ",raw=L.map(q=>q.txt).join(" "),n=L.reduce((a,q)=>a+q.tk.length,0),talk=L.reduce((a,q)=>a+q.e-q.t,0)||1,rate=n/talk,Z=dxZ(L.map(q=>q.p)),S={};
  for(const k in DXTX)S[k]=(txt.match(DXTX[k])||[]).length/Math.max(2.2,Math.sqrt(n/8));if(/[€%]/.test(raw))S.venta+=.4;
  const ord=new Set(L.map(q=>dxOrd(q.k)).filter(Boolean)).size;if(ord>=2)S.lista+=1.2+ord*.35;S.lista*=1.5;S.humor*=2;S.elegante*=1.5;
  const lv=[];L.forEach(q=>{const s=VE.src[q.p.src];if(s?.pk)for(const w of q.w)lv.push(dxLoud({src:q.p.src,a:w.s,b:Math.max(w.s+.08,w.s1)}))});const m=lv.reduce((a,b)=>a+b,0)/Math.max(1,lv.length),sd=Math.sqrt(lv.reduce((a,b)=>a+(b-m)**2,0)/Math.max(1,lv.length));
  if(rate<2.2){S.historia*=1.3;S.elegante*=1.3}if(rate>3.2){S.humor*=1.15;S.opinion*=1.1;S.venta*=1.1}
  const c=client(VE.cid),tone=dxN2(`${c?.tone||""} ${c?.edit?.like||""}`);if(/elegan|premium|lujo|sobri|minimal|sofistic/.test(tone))S.elegante+=.8;if(/diverti|humor|gambe|atrevid/.test(tone))S.humor+=.5;
  let k="charla",b=.55;for(const i in S)if(S[i]>b){b=S[i];k=i}return{k,S,rate,Z,ord,lm:m,ls:Math.max(2,sd),n};
}
const dxN2=s=>String(s||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"");
/* titular de los primeros segundos: sale de lo que se dice de verdad, nunca inventado */
function dxTitle(L){
  const lim=/^(errores?|trucos?|consejos?|cosas|claves|ideas|pasos|formas|maneras|razones|motivos|habitos|senales|herramientas|consells|coses|passos|tips|mistakes|things|ways|steps|reasons|tricks)$/;
  for(const q of L.slice(0,Math.max(5,Math.ceil(L.length/2)))){const i=q.w.findIndex((w,j)=>/^(\d+|dos|tres|cuatro|cinco|seis|siete|diez|quatre|cinc|two|three|four|five)$/.test(w.n)&&lim.test(q.w[j+1]?.n||""));if(i<0)continue;const st=j=>/[.,;:?!…]$/.test(q.w[j].raw);let e=i+1,ok=i+1;for(let j=i+1;j<q.w.length&&j-i<=7;j++){if(j===q.w.length-1||st(j)||/^(en|para|con|por|cuando|si|in|for|with|when|per|amb)$/.test(q.w[j+1].n))ok=j;if(st(j))break}e=ok;const t=dxClean(q.w.slice(i,e+1));return{text:t,said:q.t<2.5?q.w.slice(i,e+1):null,zero:1}}
  const q=L[0];if(!q)return null;let e=q.w.length-1;if(e>8){e=q.w.findIndex((w,j)=>j>=2&&j<=8&&/[,;:]$/.test(w.raw));if(e<0)return null}if(q.t>2)return null;return{text:dxClean(q.w.slice(0,e+1)),said:q.w.slice(0,e+1)};
}
const dxClean=W=>{let t=W.map(w=>w.raw).join(" ").replace(/[.,;:…]+$/,"").trim();if(/\?$/.test(t)&&!/¿/.test(t)&&vzLang()==="es")t="¿"+t;return t.charAt(0).toUpperCase()+t.slice(1)};

/* ---------- 4. Momentos que piden algo ---------- */
function dxMoments(L,R,ai){
  const M=[],add=(k,v,q,w,x)=>M.push({k,v,q,w,t:w.t,...x});
  L.forEach((q,i)=>{
    const ord=dxOrd(q.k);if(ord&&R.ord>=2)add("list",6,q,q.w[0],{ord,text:dxItem(q,ord)});if(dxCta(q.k))return;
    for(let j=0;j<q.w.length;j++){const w=q.w[j],nx=q.w[j+1],un=nx&&DXN2.test(nx.n),wd=/^(cien|mil|doble|triple|mitad|dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez|quince|veinte|treinta|cuarenta|cincuenta|sesenta|setenta|ochenta|noventa)$/.test(w.n);
      if(/\d/.test(w.raw)&&(/[€$%]/.test(w.raw)||un||/\d{2,}/.test(w.raw))||wd&&un&&!/^(por|x|m|k)$/.test(nx.n)&&w.n!=="mil"){let e=j;while(e<q.w.length-1&&e-j<3&&DXN2.test(q.w[e+1].n)&&!/[.,;:?!]$/.test(q.w[e].raw))e++;const tx=q.w.slice(j,e+1).map(x=>x.raw).join(" ").replace(/[.,;:!?…]+$/,"").replace(/ por ciento$/," %");if(/ por$/.test(tx))continue;add("num",/€|\$|euro|dolar/.test(dxN2(tx))?4.2:3.8,q,w,{text:tx,money:/€|\$|euro|dolar/.test(dxN2(tx))});break}}
    const ng=q.w.find(w=>DXNEG.test(w.n));if(ng)add("no",2.5+(R.k==="opinion"?.6:0),q,ng);
    if(DXTURN.test(q.tk.join(" ")))add("turn",2.3,q,q.w[0]);if(/\?\s*$/.test(q.txt)&&L[i+1]&&q.e-q.t>.8)add("ask",2.1,q,q.w[0]);
    let bw=null,bz=1.1;for(const w of q.w){if(w.n.length<4||DXLINK.has(w.n)||!VE.src[q.p.src]?.pk)continue;const z=(dxLoud({src:q.p.src,a:w.s,b:Math.max(w.s+.08,w.s1)})-R.lm)/R.ls;if(z>bz){bz=z;bw=w}}if(bw)add("loud",1.2+bz*.7,q,bw);
    const em=q.w.find(w=>vxEmo(w.raw)&&!/^(ya|si|sí|yes|ok|vale|mas|más|ver|hoy|cor|mal)$/.test(vxNorm(w.raw)));if(em)add("emo",1.7,q,em,{emoji:vxEmo(em.raw)})});
  (ai?.mom||[]).forEach(m=>{const q=L.find(q=>q.p.id===m.id);if(!q)return;const w=q.w.find(w=>w.n===m.word)||q.w[0],k={numero:"num",texto:"txt",emoji:"emo",zoom:"loud",pausa:"turn"}[m.do];if(!k||(k==="num"||k==="txt")&&!m.text||k==="emo"&&!/^\p{Extended_Pictographic}/u.test(m.emoji))return;for(let i=M.length;i--;)if(M[i].k===k&&Math.abs(M[i].t-w.t)<1)M.splice(i,1);add(k,5,q,w,{text:m.text,emoji:m.emoji})});
  return M;
}
function dxItem(q,ord){ /* «El segundo es no poner gancho» → «2. No poner gancho» */
  const W=q.w;let i=W.findIndex((w,j)=>j<7&&(/[:,]$/.test(w.raw)||/^(es|son|consiste|is|es)$/.test(w.n)));if(i<0||i>=W.length-1)return ord+"";let R=W.slice(i+1),e=R.findIndex(w=>/[.,;:?!…]$/.test(w.raw));R=R.slice(0,(e<0?R.length-1:e)+1);if(R.length>6||!R.length)return ord+"";return `${ord}. ${dxClean(R)}`;
}
const dxFx={ /* sonidos que encajan con cada momento; «soft» para vídeos tranquilos */
  list:["swish","whoosh","tick"],num:["ding","tick","sparkle"],money:["cash","ding"],no:["buzz","hit","glitch"],turn:["sub","tape","boom"],ask:["rise","riser"],loud:["sub","hit","pop"],emo:["pop","sparkle","click"],txt:["pop","tick","shutter"],soft:["sub","sparkle"]};
const DXVOL={whoosh:.4,swish:.4,ding:.35,tick:.45,sparkle:.3,cash:.4,buzz:.22,hit:.45,glitch:.22,sub:.6,tape:.25,boom:.45,rise:.32,riser:.28,pop:.5,click:.45,shutter:.4};

/* ---------- 5. Quitar lo automático anterior (lo puesto o cambiado a mano se respeta) ---------- */
function dxClear(){
  const H=dxHold();VE.clips=VE.clips.filter(c=>!c.dxt);const auto=o=>o.dx!=null&&o.dx===(o.fxk?o.fxk+o.text:o.text??1);
  VE.texts=VE.texts.filter(t=>!auto(t));VE.ov=VE.ov.filter(t=>!(t.dx!=null&&auto(t)));VE.aud=VE.aud.filter(a=>!a.vxa&&!a.dx);
  VE.clips.forEach(c=>{if(c.az){delete c.kf;delete c.az}znUnframe(c);if(c.dxm){delete c.mv;delete c.dxm}if(c.dxtr){c.trans="none";delete c.td;delete c.dxtr}if(c.dxf){c.fx="none";delete c.fxA;delete c.dxf}if(c.dxa){delete c.adj;delete c.dxa}});
  if(VE.bar?.dx)VE.bar=null;dxDrop(H);
}

/* ---------- 6. Aplicar ---------- */
/* sitio libre para un texto: ni sobre la cara ni sobre los subtítulos */
function dxSpot(t,hh){ /* hh: alto del texto, en %. En 9:16 manda la plantilla de zonas.js */
  if(znOn()){const f=znFace(t+.05);return{y:znY(t,.1,hh||8),x:50,hx:f?f.x:null,hy:f?.eye,hw:f?.w}}
  const l=veLocate(t+.05),h=l&&dxHeadAt(l.clip.src,l.local),tall=VE.aspect==="9:16";if(!h)return{y:tall?30:24,x:50,hx:null};
  const T=veTrans(l.clip,l.local),[a,b]=veFitK(l.clip,true),Y=v=>50+T.y+(v-.5)*b*T.s*100,X=v=>50+T.x+((l.clip.flip?1-v:v)-.5)*a*T.s*100,top=Y(h.top),bot=Y(h.bot),lo=VE.subs?VE.subs.y-9:78;
  const H=(hh||8)/2,mn=tall?14:5,lim=(VE.subs?VE.subs.y-6:80)-H;let y;if(bot+2+H<=lim)y=Math.min(lim,bot+3+H);else if(top-2-H>=mn+H)y=Math.max(mn+H,top-3-H);else y=lim-bot>-H?lim:mn+H; /* debajo de la barbilla, encima de la cabeza o, si no cabe, lo más lejos posible de los ojos */
  return{y:r2(y),x:50,hx:X(h.x),hy:(top+bot)/2,hw:h.w*a*T.s*100};
}
function dxZooms(st,M,amt){
  const amp={soft:1.07,cut:1.12,punch:1.17,strong:1.25}[st.zoom];let n=0,up=false,px=0;if(!amp||!amt){return 0}
  VE.clips.forEach((c,i)=>{
    const L=clipLen(c),x=px;px+=L;const s=VE.src[c.src];if(!s||c.dxt||c.kf||c.mv||c.cell||c.cv||c.fit==="contain"||s.kind==="i")return;
    const head=dxHeadAt(c.src,(c.inT+c.outT)/2),B=c.scale||1,k=head?1:.55,A=1+(amp-1)*k*(amt>1.2?1.2:amt),fc=z=>{if(z<=1.005)return[c.px||0,c.py||0];if(head&&znOn())return znAim(c,head,z).map(r2);const [u,v]=head?veFocus(c,head.x,head.y+.05,z):veClampXY(c,z,(c.px||0)*z,(c.py||0)*z);return[r2(u),r2(v)]};
    const at=(t,z,e)=>{const [u,v]=fc(z);return{t:r2(t),s:r2(z),x:u,y:v,r:c.rot||0,o:c.op??1,e:e||"io"}},p=VE.clips[i-1],jump=p&&p.src===c.src&&(!c.trans||c.trans==="none"),E=M.filter(m=>m.t>=x-.01&&m.t<x+L-.25&&["loud","no","turn","num","ask"].includes(m.k)).sort((a,b)=>a.t-b.t);
    if(st.zoom==="soft"){if(L<1.6)return;up=!up;c.kf=[at(c.inT,B*(up?1:A),"io"),at(c.outT,B*(up?A:1))];c.az=1;n++;return}
    if(jump)up=!up;else up=false;const K=[];let z=B*(up?A:1);K.push(at(c.inT,z));
    for(const m of E){const a=clipSrc(c,m.t-x);if(a<c.inT+.25)continue;if(m.k==="ask"){const e=Math.min(c.outT,clipSrc(c,m.q.e-x));if(e-a>.6){K.push({...at(a,z),e:"io"},at(e,z*(1+(A-1)*.8)));z*=1+(A-1)*.8}continue}
      const nz=B*(z>B*1.02?1:A);const q=K[K.length-1];if(a-.07<=q.t)continue;K.push({...at(a-.07,z),e:"out"},at(a,nz));z=nz;n++}
    const last=K[K.length-1];if(c.outT-last.t>4.2*c.speed&&L>4.2){K[K.length-1]={...last,e:"io"};K.push(at(c.outT,z*1.06))}
    if(K.length>1||K[0].s!==B){c.kf=K;c.az=1;if(K.length===1||jump)n++}
  });return n;
}
async function dxSfx(k,at,vol){const n=VE.aud.length;await veSfx(k,r2(Math.max(0,at)));const a=VE.aud[VE.aud.length-1];if(VE.aud.length>n&&a){a.vxa=1;a.vol=r2(vol)}}
const DXCT={es:{lista:"Guárdalo para luego 📌",tutorial:"Guárdalo para cuando lo hagas 📌",historia:"¿Te ha pasado? Te leo 👇",venta:"Escríbenos y te contamos",opinion:"¿Estás de acuerdo? 👇",humor:"Envíaselo a quien tú sabes 😂",elegante:"Descubre más en el perfil",charla:"Sígueme para más"},
  ca:{lista:"Desa-ho per després 📌",tutorial:"Desa-ho per quan ho facis 📌",historia:"T'ha passat? Et llegeixo 👇",venta:"Escriu-nos i t'ho expliquem",opinion:"Hi estàs d'acord? 👇",humor:"Envia-ho a qui tu saps 😂",elegante:"Descobreix més al perfil",charla:"Segueix-me per a més"},
  en:{lista:"Save this for later 📌",tutorial:"Save it for when you need it 📌",historia:"Has this happened to you? 👇",venta:"Message us to find out more",opinion:"Do you agree? 👇",humor:"Send this to that friend 😂",elegante:"Discover more on our profile",charla:"Follow for more"}};
const dxPlace=TX=>{for(const t of TX){if(t.fxk)continue;if(znOn()){znText(t);continue}const h=veTBox(t).h;t.y=Math.max(...[.1,.5,.9].map(k=>dxSpot(t.start+t.dur*k,h).y))}}; /* con los zooms ya puestos */
const dxTxt=(text,start,dur,x)=>{const t={id:veId("t"),text,start:r2(start),dur:r2(dur),x:50,y:30,size:72,color:"#FFFFFF",bg:"",anim:"pop",ao:"fade",...x};t.dx=t.text;return t};

async function vxAll(){
  if(VXST.busy||DX.busy||VE.exporting||VE.aiBusy||VZ.job||VE.jobB)return;if(!VE.clips.length)return;if(VE.playing)vePause();
  /* un vídeo sin tocar pasa antes por «Del bruto»: no tiene sentido adornar tomas falladas */
  if(VE.clips.every(c=>{const s=VE.src[c.src];return s?.kind==="i"||c.inT<.15&&c.outT>s.dur-.15})&&VE.clips.some(c=>VE.src[c.src]?.kind==="v"&&clipLen(c)>8)){if(!await dxRun())return;veTab("viral")}
  VXST.busy=1;DX.stop=0;VXST.err="";const snap=veStr();vxRender();let ok=false;
  try{
    dxClear();await dxHear();for(const id of new Set(VE.clips.map(c=>c.src))){dxSay(i18Str("Mirando los planos…"));await dxLook(id)}
    dxSay(i18Str("Decidiendo el estilo…"));const L=dxLine(),r=L.length&&L.reduce((a,q)=>a+q.w.length,0)>=6?await dxTalk(L):await dxVis();VXST.rep=r;ok=true;
  }catch(e){veRestore(snap);if(!e?.stop){console.warn("viral",e);vzKill()}VXST.err=i18Str(e?.stop?"Cancelado. No se ha cambiado nada.":e?.vz||"No se ha podido terminar. No se ha cambiado nada.")}
  VXST.busy=0;DX.msg="";if(ok){vePush(snap);VE.sel=null;veSetCanvas();veRenderAll();veSeek(0)}else vxRender();
}
const dxRules=()=>{const e=client(VE.cid)?.edit||{},nv=dxN2(e.never),A={auto:1,low:.5,mid:1,high:1.6}[VXST.amt||"auto"];return{amt:e.motion==="no"?0:e.motion==="sobrio"?Math.min(A,.5):A,mo:e.motion,emo:!/emoji/.test(nv),snd:!/(sonido|efectos de sonido|sfx)/.test(nv),zoom:!/zoom/.test(nv),col:!/(filtro|color)/.test(nv)}};
function dxColor(st,ru){ /* corrige lo que falta y da el aspecto del estilo */
  let fix=0;for(const c of VE.clips){const V=VE.src[c.src]?.dxl;if(V&&!c.adj){const a={};if(V.l<.3)a.bri=r2(clamp((.37-V.l)*.7,.03,.16));if(V.l<.24)a.sh=.18;if(V.c<.12)a.con=.12;if(V.sa<.09&&V.sa>.03)a.sat=.12;if(Object.keys(a).length){c.adj=a;c.dxa=1;fix++}}if(ru.col&&st.look[0]!=="none"&&(!c.fx||c.fx==="none")){c.fx=st.look[0];c.fxA=st.look[1];c.dxf=1}}return fix;
}
async function dxTalk(L){
  const R=dxRead(L);let ai=DX.ai;if(ai&&!L.some(q=>ai.mom.some(m=>m.id===q.p.id)||ai.hook===q.p.id))ai=null;const ty=VXST.ty&&VXST.ty!=="auto"?VXST.ty:DXTY[ai?.type]?ai.type:R.k,st=DXTY[ty],ru=dxRules(),v=VXST.ver||0,h=dxHash(L.map(q=>q.txt).join(" ")),pick=(A,k)=>A[(h%997+(k||0)+v)%A.length],did=[],not=[];R.k=ty;
  /* gancho: si la frase más fuerte está escondida en medio, se adelanta un trozo */
  const ev0=[];const S=L.map((q,i)=>dxHook(q.k,R.Z[i]));let bi=S.reduce((b,x,i)=>x>S[b]?i:b,0);const hi=ai?.hook?L.findIndex(q=>q.p.id===ai.hook):-1;if(hi>=0)bi=hi;const q0=L[bi],T0=veTotal();let tz=0;
  if(VXST.tease!==0&&bi>1&&T0>14&&q0.t>5&&q0.e-q0.t<=4.5&&q0.e-q0.t>=.9&&S[bi]-S[0]>=2){const loc=veLocate(q0.t+.02),a=q0.w[0].s,b=q0.w[q0.w.length-1].s1;if(loc&&loc.clip.src===q0.p.src){const c=veNewClip(q0.p.src,{inT:r2(Math.max(0,a-.06)),outT:r2(Math.min(VE.src[q0.p.src].dur,b+.14)),dxt:1,vol:loc.clip.vol,scale:loc.clip.scale,px:loc.clip.px,py:loc.clip.py});const H=dxHold();VE.clips.unshift(c);VE.clips[1].trans=ty==="historia"||ty==="elegante"?"fade":"white";VE.clips[1].td=.3;VE.clips[1].dxtr=1;dxDrop(H);tz=clipLen(c);L=dxLine();did.push([0,`${i18Str("Empieza con la frase más fuerte")}: «${q0.txt}»`])}}
  /* subtítulos */
  if(!VE.subs)vzShow();{const u=VE.subs;if(u){const own=u.style&&u.style!=="box"&&u.style!==u.dxs;if(!own){u.style=u.dxs=pick(st.subs);["up","pop","kw","emo"].forEach(k=>delete u[k]);u.len="c";did.push([L[0]?.t||0,`${i18Str("Subtítulos")} «${i18Str(VXS[u.style][0])}»`])}else not.push(i18Str("He respetado el estilo de subtítulos que elegiste."))}}
  const M0=dxMoments(L,R,ai),T=veTotal();let tEnd=0;const TX=[],busy=VE.texts.filter(t=>!t.fxk).map(t=>[t.start,t.start+t.dur])/* los textos puestos a mano mandan */,free=(a,b)=>!busy.some(([x,y])=>a<y+.1&&b>x-.1);
  /* titular */
  {let t=null;if(tz){const W=q0.w;t=W.length<=9?{text:dxClean(W),at:.05,dur:tz-.1,hs:1}:null}else if(ai?.title)t={text:ai.title,at:0,dur:2.6};else{const q=dxTitle(L);if(q)t=q.said&&q.zero&&q.said[q.said.length-1].e<5?{text:q.text,at:0,dur:q.said[q.said.length-1].e+.3,hs:1}:q.said&&!q.zero?{text:q.text,at:Math.max(0,q.said[0].t-.05),dur:Math.max(1.1,q.said[q.said.length-1].e-q.said[0].t+.35),hs:1}:{text:q.text,at:0,dur:2.6}}
    if(t&&!free(t.at,t.at+Math.min(t.dur,1.5))){tEnd=t.at;not.push(i18Str("He respetado tu texto del principio, sin titular encima."))}
    else if(t&&ru.mo!=="no"||t&&ai?.title){const n=t.text.length,big=n<18?122:n<34?98:80,an=pick(st.hook),calm=st.zoom==="soft",B=veBrand();TX.push(dxTxt(t.text,t.at,Math.min(t.dur,T-t.at),{size:calm?big*.8|0:big,up:calm?0:1,anim:an,sh:1,st:calm||an==="marker"?"":"#000000",hs:t.hs?1:0,ho:1}));tEnd=t.at+t.dur;busy.push([t.at,tEnd]);did.push([t.at,`${i18Str("Titular")}: «${t.text}»`])}
    else not.push(i18Str("No hay una frase corta que sirva de titular al empezar: elige un gancho abajo."))}
  /* secciones: transición solo cuando cambia el tema */
  const sec=[];for(const m of M0.filter(m=>m.k==="list"))sec.push(m);if(ru.amt){let k=0;for(const m of sec){if(m.t<tz+.8)continue;const w=m.w;if(!VE.clips.some(c=>c.src===m.q.p.src&&!c.dxt&&w.s>=c.inT-.05&&w.s-c.inT<.45))dxSplit(m.q.p.src,Math.max(0,w.s-.07));const c=VE.clips.find(c=>c.src===m.q.p.src&&!c.dxt&&Math.abs(c.inT-w.s)<.5&&w.s1<=c.outT+.05);if(c&&VE.clips.indexOf(c)>0&&(!c.trans||c.trans==="none")){c.trans=pick(st.tr,k++);c.td=.28;c.dxtr=1;m.tr=c.trans}}
    VE.clips.forEach((c,i)=>{const p=VE.clips[i-1];if(p&&!p.dxt&&p.src!==c.src&&(!c.trans||c.trans==="none")&&i%2){c.trans=pick(st.tr,k++);c.td=.28;c.dxtr=1}})}
  /* llamada a la acción */
  const cta=[...L].reverse().find(q=>dxCta(q.k)&&q.t>T*.5),ct=cta?cta.tk.join(" "):"",cw=cta&&cta.w.findIndex(w=>/^(comenta|comentame|comment|escribe)$/.test(w.n));let C=null;
  if(cta){let word="";if(cw>=0){const w=cta.w.slice(cw+1,cw+5).find(w=>/["«“]/.test(w.raw)||w.raw.length>1&&w.raw===w.raw.toUpperCase()&&/\p{L}{2}/u.test(w.raw))||(/^(la|the)$/.test(cta.w[cw+1]?.n)&&/^(palabra|word)$/.test(cta.w[cw+2]?.n)?cta.w[cw+3]:null);if(w)word=w.raw.replace(/["«»“”.,!]/g,"").toUpperCase()}
    const d=Math.min(3.6,T-cta.t);if(word&&d>1.8&&ru.amt)C={...fxItem("comment-box"),id:veId("t"),text:word,start:r2(cta.w[cw].t),dur:r2(Math.min(3.8,T-cta.w[cw].t))};else if(/\b(sigueme|siguenos|seguirme|suscribete|segueix\w*|follow|subscribe)\b/.test(ct)&&d>1.6&&ru.amt)C={...fxItem("tap"),id:veId("t"),start:r2(cta.t),dur:r2(d)}}
  if(C&&!free(C.start,C.start+C.dur))C=null;
  if(C){C.y=znOn()?64:VE.subs?Math.min(C.y,VE.subs.y-14):C.y;C.dx=C.fxk+C.text;C.size=Math.min(C.size||100,znOn()&&C.fxk==="comment-box"?76:86);busy.push([C.start,C.start+C.dur]);TX.push(C);did.push([C.start,C.fxk==="tap"?i18Str("Botón de seguir, justo cuando lo pide"):`${i18Str("Comentario animado")}: «${C.text}»`])}
  else if(!cta&&st.zoom==="soft")not.push(i18Str("Sin llamada a la acción en pantalla: taparía el final. Ponla en el texto de la publicación."));
  else if(T>7){const s=cta?cta.t:Math.max(0,T-2.4),lg=vzLang(),t=cta&&/guarda|desa|save/.test(ct)?DXCT[lg].lista:cta&&/link|enlace|bio/.test(ct)?{es:"Enlace en la bio 👆",ca:"Enllaç a la bio 👆",en:"Link in bio 👆"}[lg]:cta?null:DXCT[lg][ty];if(t&&free(s,T)){const bg=veBrand().primary||"#111111";let tx=ru.emo&&st.zoom!=="soft"?t:t.replace(/\s*\p{Extended_Pictographic}\uFE0F?/gu,"");TX.push(dxTxt(tx,s,T-s,{size:58,bg,color:veInk(bg),anim:st.zoom==="soft"?"fade":"slide",ct:1}));busy.push([s,T]);did.push([s,`${i18Str("Cierre")}: «${tx}»`])}}
  /* reparto: solo los momentos más fuertes, separados entre sí y sin repetir recurso */
  const max=Math.round(T/10*st.ev*ru.amt),gap=st.zoom==="soft"?3.5:ru.amt>1.2?1.3:1.9,E=[];const rn=m=>((dxHash(m.k+m.w.n+v)%100)/100-.5)*.9;
  for(const m of [...M0].sort((a,b)=>b.v+rn(b)-a.v-rn(a))){if(m.k!=="list"&&(E.length>=max||m.t<Math.max(1.1+tz,tEnd-.1)))continue;if(m.k==="num"&&st.zoom==="soft"&&!/\d/.test(m.text))continue;if(m.k==="list"&&!ru.amt)continue;if(m.k==="emo"&&(!st.emo||!ru.emo))continue;if(m.k!=="list"&&E.some(e=>Math.abs(e.t-m.t)<gap))continue;if(E.filter(e=>e.k===m.k).length>=(m.k==="list"?9:m.k==="num"?4:3))continue;E.push(m)}
  E.sort((a,b)=>a.t-b.t);
  const nf=znOn()&&ru.zoom?znFrame():0;if(nf)did.push([null,i18Str("Encuadre: los ojos a la altura buena, sin quedar pegados arriba")]);
  const nz=ru.zoom?dxZooms(st,E,ru.amt):0;if(nz)did.push([null,st.zoom==="soft"?`${nz} ${i18Str("acercamientos lentos, sin golpes")}`:`${nz} ${i18Str("cambios de encuadre hacia la cara, en palabras con fuerza y saltos de corte")}`]);
  if(znOn()&&VE.subs){const u=VE.subs;if(u.y===69||u.y>75||u.y===u.dxy||u.dxy==null&&u.y===ZN.sub)u.y=u.dxy=znSubY();did.push([null,i18Str("Colocación: subtítulos en el centro, textos e imágenes centrados, y nada donde la red pone los botones y la descripción")])}
  let ls="",used={},side=h%2;const soft=st.zoom==="soft",sfx=[];const snd=(k,t)=>{if(!ru.snd||!ru.amt)return"";const A=soft?dxFx.soft:dxFx[k],o=A.map((x,i)=>[x,(used[x]||0)*2+(x===ls?5:0)+((h+i+v)%A.length)*.3]).sort((a,b)=>a[1]-b[1])[0][0];used[o]=(used[o]||0)+1;ls=o;sfx.push([o,t]);return o};
  for(const m of E){let s="",what="";const pre={whoosh:.28,swish:.1,rise:.74,riser:1.5};
    if(m.k==="num"||m.k==="txt"){const d=Math.min(1.9,Math.max(1.1,m.q.e-m.t+.3),T-m.t);if(free(m.t,m.t+d)){busy.push([m.t,m.t+d]);TX.push(dxTxt(m.text,m.t-.03,d,{size:m.text.length<8?(soft?120:170):m.text.length<16?110:78,anim:soft?"fade":pick(["elastic","stomp","pop"],m.t|0),sh:1,st:soft?"":"#000000",color:m.k==="num"&&!soft?(vxCol().p&&hexLum(vxCol().p)>.25?vxCol().p:"#FFE14D"):"#FFFFFF",up:m.k==="txt"?0:1}));s=snd(m.money?"money":m.k,m.t);what=`${i18Str(m.k==="num"?"Cifra en grande":"Texto de apoyo")} «${m.text}»`}else continue}
    else if(m.k==="list"){const d=Math.min(2.4,T-m.t),n=String(m.text).length<3;if(free(m.t,m.t+d)){busy.push([m.t,m.t+d]);const bg=veBrand().primary||"#FFE14D";TX.push(dxTxt(m.text,m.t,d,{size:n?190:66,bg,color:veInk(bg),anim:soft?"fade":pick(["left","slide","marker"]),ao:"fade"}))}s=snd("list",m.t);what=`${i18Str("Punto")} ${m.ord}${n?"":` «${m.text}»`}${m.tr?` + ${i18Str("transición")} «${i18Str(VTR[m.tr])}»`:""}`}
    else if(m.k==="emo"||m.k==="no"&&st.emo&&ru.emo){const e=m.k==="no"?"❌":m.emoji,id=await veStkSrc("emo",e);dxLive();const p=dxSpot(m.t),d=Math.min(1.5,T-m.t);if(id&&d>.5&&free(m.t,m.t+d)){const sx=p.hx==null?(side++%2?74:26):p.hx>50?Math.max(16,p.hx-p.hw*.5-15):Math.min(84,p.hx+p.hw*.5+15),o=veNewOv(id,{start:r2(m.t),outT:r2(d),scale:.2,px:r2(sx-50),py:r2((p.hy??36)-50),ai:"pop",ao:"zoom"});if(znOn())znOv(o);o.dx=1;VE.ov.push(o);busy.push([m.t,m.t+d]);s=snd(m.k,m.t);what=`${e} ${i18Str("al decir")} «${m.w.raw.replace(/[.,;:!?]+$/,"")}»`}else{if(m.k==="no"){s=snd("no",m.t);what=`${i18Str("Énfasis en")} «${m.w.raw.replace(/[.,;:!?]+$/,"")}»`}else continue}}
    else{if(m.k==="loud"&&E.filter(e=>e.k==="loud").indexOf(m)%2&&!soft)s="";else s=snd(m.k,m.t);what=({ask:i18Str("Acercamiento con la pregunta"),turn:i18Str("Cambio de plano en el giro")})[m.k]||`${i18Str("Énfasis en")} «${m.w.raw.replace(/[.,;:!?]+$/,"")}»`}
    did.push([m.t,what+(s?` + ${i18Str("sonido")} «${i18Str(VSFX[s])}»`:"")])}
  VE.texts.push(...TX);dxPlace(TX);
  const pre={whoosh:.28,swish:.1,rise:.74,riser:1.5};for(const [k,t] of sfx){await dxSfx(k,t-(pre[k]||0),(DXVOL[k]||.4)*(soft?.7:1));dxLive()}
  if(st.bar&&T>15&&!VE.bar){VE.bar={p:"t",a:0,dx:1};did.push([null,i18Str("Barra de progreso, porque la gente quiere ver cuánto falta para el final de la lista")])}else if(!st.bar&&!VE.bar)not.push(i18Str("Sin barra de progreso: solo ayuda en listas y tutoriales."));
  const fx=dxColor(st,ru);if(fx)did.push([null,i18Str("Luz corregida: estaba oscuro o apagado")]);if(ru.col&&st.look[0]!=="none")did.push([null,`${i18Str("Color")} «${i18Str(VFX[st.look[0]][0])}»`]);
  if(!st.emo)not.push(i18Str("Sin emojis: en este tipo de vídeo restan credibilidad."));if(soft)not.push(i18Str("Sin golpes de zoom ni ruidos en cada corte: aquí distraen."));else not.push(i18Str("Sin barrido en cada corte: solo suena cuando pasa algo."));if(!ru.amt)not.push(i18Str("Las reglas de esta marca piden vídeos sin animaciones."));
  const V=[...new Set(VE.clips.map(c=>c.src))].map(id=>VE.src[id]?.dxl).filter(Boolean),face=V.some(x=>x.head.length);
  return{ty,seen:[`${i18Str("Habla")} ${R.rate>3.2?i18Str("rápido"):R.rate<2.2?i18Str("pausado"):i18Str("a ritmo normal")} (${R.rate.toFixed(1)} ${i18Str("palabras por segundo")})`,face?i18Str("hay una persona en cámara"):i18Str("no veo a nadie en cámara"),`${M0.length} ${i18Str("momentos que piden apoyo; uso los más fuertes")}`],did:did.sort((a,b)=>(a[0]??1e9)-(b[0]??1e9)),not,mus:st.mus,ai:!!ai};
}
/* vídeo sin voz: manda la imagen */
async function dxVis(){
  const ids=[...new Set(VE.clips.map(c=>c.src))],V=ids.map(id=>VE.src[id].dxl).filter(Boolean),mv=V.reduce((a,x)=>a+x.m,0)/Math.max(1,V.length),fast=VXST.ty&&VXST.ty!=="auto"?!["elegante","historia"].includes(VXST.ty):mv>.045,ru=dxRules(),v=VXST.ver||0,h=dxHash(ids.map(id=>VE.src[id].name+VE.src[id].dur).join()),st=fast?{look:["vivo",.35]}:{look:["cine",.55]},did=[],not=[],TR=fast?["whip","zoom","slideU","white","slideL"]:["cross","blur","cross","fade"],mus=VE.aud.find(a=>a.kind==="music");
  if(mus&&VE.clips.length>2&&!VE.beats){const n=veBeatCut(mus);if(n>0)did.push([null,`${n} ${i18Str("cortes ajustados al golpe de la música")}`])}
  let x=0,k=(h+v)%TR.length,ls="",n=0,m=0;const cuts=[];const step=fast?3:2;VE.clips.forEach((c,i)=>{if(i&&(i+v)%step===step-1&&ru.amt&&(!c.trans||c.trans==="none")){c.trans=TR[k++%TR.length];c.td=fast?.26:.45;c.dxtr=1;cuts.push([x,c.trans]);n++}
    const L=VE.src[c.src].dxl;if(ru.zoom&&ru.amt&&!c.kf&&!c.mv&&!c.cell&&c.fit!=="contain"&&(!L||L.m<.03)){const o=L?.head.length?["slow","out","slow"]:["slow","lr","up","rl","down"],q=o[(h+i+v)%o.length],M=VMV[q][1];c.mv={k:q,...M,d:0,e:"io"};if(q==="out"){c.mv.s0=1.35;c.mv.y0=8}if(L?.head.length){const w=dxHeadAt(c.src,c.inT);["0","1"].forEach(z=>{if(c.mv["s"+z]>1.02)[c.mv["x"+z],c.mv["y"+z]]=znOn()?znAim(c,w,c.mv["s"+z]):veFocus(c,w.x,w.y,c.mv["s"+z])})}c.dxm=1;m++}x+=clipLen(c)});
  if(m)did.push([null,`${m} ${i18Str("planos quietos con movimiento de cámara, cada uno distinto")}`]);cuts.forEach(([t,q])=>did.push([t,`${i18Str("transición")} «${i18Str(VTR[q])}»`]));
  if(ru.snd&&ru.amt&&fast)for(const [t] of cuts){const A=["swish","whoosh","sub"],s=A.filter(q=>q!==ls)[(h+(t|0)+v)%2];ls=s;await dxSfx(s,t-(s==="whoosh"?.2:0),(DXVOL[s]||.4)*(mus?.7:1))}
  const T=veTotal();if(DX.opt.ai&&aiReady()){dxSay(i18Str("Tu IA está mirando el vídeo…"));try{const key=ids.map((id,i)=>[id,"S"+(i+1)]),im=await veSheets(key);const r=await sample.json(`Eres editor de reels de una agencia. ${client(VE.cid)?brandCtx(client(VE.cid)):""} Mira los fotogramas de este vídeo sin voz y escribe un titular de máximo 6 palabras para el primer segundo, cierto según lo que se ve y en el idioma ${vzLang()}. JSON: {"title":""}`,{images:im});dxLive();const t=String(r?.title||"").slice(0,60);if(t){const o=dxTxt(t,0,Math.min(2.8,T),{size:96,anim:fast?"stomp":"blur",sh:1,st:fast?"#000000":"",up:fast?1:0});VE.texts.push(o);dxPlace([o]);did.push([0,`${i18Str("Titular")}: «${t}»`])}}catch(e){if(e?.stop)throw e;not.push(aiErr(e))}}
  else not.push(i18Str("Sin voz no sé de qué trata el vídeo, así que no invento un titular: elige un gancho abajo."));
  const fx=dxColor(st,ru);if(fx)did.push([null,i18Str("Luz corregida: estaba oscuro o apagado")]);if(ru.col)did.push([null,`${i18Str("Color")} «${i18Str(VFX[st.look[0]][0])}»`]);if(!mus)not.push(i18Str("Falta la música: en un vídeo sin voz es lo que marca los cortes. Añádela y vuelve a pulsar."));
  return{ty:fast?"visf":"visc",seen:[i18Str("No se habla"),i18Str(fast?"mucho movimiento":"planos tranquilos"),`${VE.clips.length} ${i18Str("planos")}`],did:did.sort((a,b)=>(a[0]??1e9)-(b[0]??1e9)),not,mus:fast?"con golpe claro, 120-140 bpm":"ambiente o piano, 60-90 bpm"};
}
/* mientras el titular dice lo mismo que la voz, los subtítulos no lo repiten debajo */
const vzDrawDx=vzDraw;
vzDraw=function(ctx,cw,ch,loc){if(loc&&VE.texts.some(t=>t.hs)){const t=loc.start+clipRel(loc.clip,loc.local);if(VE.texts.some(x=>x.hs&&x.text&&t>=x.start-.12&&t<=x.start+x.dur-.05))return null}return vzDrawDx(ctx,cw,ch,loc)};

/* ---------- 7. Panel ---------- */
const dxTyN=k=>k==="visf"?"Vídeo visual con ritmo":k==="visc"?"Vídeo visual tranquilo":DXTY[k]?.n||"";
function dxBox(){
  const off=VE.exporting||VE.aiBusy||VXST.busy||DX.busy?"disabled":"",r=VXST.rep,has=VE.clips.length,o=(v,c,l)=>`<option value="${v}" ${v===c?"selected":""}>${i18Str(l)}</option>`;
  if(VXST.busy)return`<h3>${i18Str("Analizando tu vídeo")}</h3><p class="note" id="vx-msg" role="status">${esc(DX.msg)}</p><button class="btn sm" data-a="ve" data-k="dxStop">Cancelar</button>`;
  return`<p class="note" style="margin:0 0 10px">${i18Str("Escucha lo que se dice, mira los planos y decide qué necesita este vídeo: titular, subtítulos, zooms, sonidos, textos y transiciones. Lo que pongas a mano se respeta.")}</p>
  <div class="ve-g2"><label class="vf"><span>${i18Str("Tipo de vídeo")}</span><select data-vx="ty">${o("auto",VXST.ty||"auto","Que lo decida solo")}${Object.entries(DXTY).map(([k,t])=>o(k,VXST.ty,t.n)).join("")}</select></label><label class="vf"><span>${i18Str("Intensidad")}</span><select data-vx="amt">${o("auto",VXST.amt||"auto","Equilibrada")}${o("low",VXST.amt,"Sobria")}${o("high",VXST.amt,"Intensa")}</select></label></div>
  <div class="row"><button class="btn pri" data-a="ve" data-k="vxAll" ${off||(has?"":"disabled")}>🔥 ${i18Str("Hacerlo viral")}</button>${r?`<button class="btn" data-a="ve" data-k="vxMore" ${off}>↻ ${i18Str("Otra versión")}</button>`:""}</div>
  ${VXST.err?`<p class="note" role="alert" style="color:var(--bad)">${esc(VXST.err)}</p>`:""}
  ${r?`<div class="dx-card" role="status"><b>${i18Str("He visto")}: ${esc(i18Str(dxTyN(r.ty)))}</b><p>${esc(r.seen.join(" · "))}</p></div>
  <h3>${i18Str("Qué he puesto y dónde")}</h3><div class="dx-did">${r.did.map(([t,x])=>t==null?`<div class="dx-dl"><b>•</b><span>${esc(x)}</span></div>`:`<button class="dx-dl" data-a="ve" data-k="vxSee" data-i="${t.toFixed(2)}"><b data-noi18n>${fmtT(t)}</b><span>${esc(x)}</span></button>`).join("")}</div>
  ${r.not.length?`<h3>${i18Str("Qué no he puesto y por qué")}</h3><ul class="dx-not">${r.not.map(x=>`<li>${esc(x)}</li>`).join("")}</ul>`:""}
  ${VE.aud.some(a=>a.kind==="music")?"":`<p class="note"><b>${i18Str("Música que le va")}:</b> ${esc(i18Str(r.mus))}. ${i18Str("Añádela en Sonido o al publicar en la red, donde los audios tienen licencia.")}</p>`}`:""}`;
}
const vxRenderDx=vxRender;
vxRender=function(){vxRenderDx();const b=veEl("ve-viral");b?.querySelectorAll("[data-vx]").forEach(e=>e.addEventListener("change",ev=>{ev.stopPropagation();VXST[e.dataset.vx]=e.value}))};
const veActVx=veAct;
veAct=function(k,el){
  if(k==="new"){VXST.rep=null;VXST.err="";VXST.ver=0;VXST.ty="auto";VXST.msg=""}
  if(k==="vxMore"){VXST.ver=(VXST.ver||0)+1;vxAll();return}
  if(k==="vxSee"){veSeek(Math.max(0,Number(el.dataset.i)-.6));if(!VE.playing)vePlay();return}
  return veActVx(k,el);
};
