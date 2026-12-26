/* Que lo que se pide se haga siempre, o se diga por qué no:
   1. la voz no se pierde si el reconocimiento se atasca o falla la descarga;
   2. más órdenes en «Pide un cambio» (se añaden a IAR, de ia.js);
   3. «Nuevo proyecto» pide confirmación clara y funciona desde cualquier sitio. */

/* ---------- 1. Voz ---------- */
/* a veces el modelo repite lo mismo sin parar («3.3.3.3…») y ese clip se quedaba sin voz, fuera del vídeo */
function cvLoop(w){
  const t=w.map(x=>iaN(x[0]).replace(/[^\p{L}\p{N}]/gu,"")).filter(Boolean);if(t.length<9)return false;
  for(let k=1;k<=6;k++){let n=0;for(let i=k;i<t.length;i++){n=t[i]===t[i-k]?n+1:0;if(n>=Math.max(7,k*3))return true}}
  return t.length>24&&new Set(t).size/t.length<.2;
}
const vzAskCv=vzAsk;
const cvWait=(p,ms,live)=>new Promise((ok,no)=>{let t;const go=()=>{clearTimeout(t);t=setTimeout(()=>no(new Error("sin respuesta")),ms)};live(go);go();p(go).then(ok,no).finally(()=>clearTimeout(t))});
vzAsk=async function(msg,want,onp){
  if(msg.k!=="run")return cvWait(go=>vzAskCv(msg,want,d=>{go();onp?.(d)}),120000,()=>{});
  const S=16000,run=async(pcm,deep)=>{
    const d=await cvWait(()=>vzAskCv({...msg,pcm},want,onp),Math.max(90000,pcm.length/S*15000),()=>{});
    if(!cvLoop(d.w)||pcm.length<S*1.2)return cvLoop(d.w)?[]:d.w;
    if(deep>2)return[];
    /* se parte por el momento más callado del centro y se escucha cada mitad */
    let at=pcm.length>>1,mn=1e9;const st=S*.1|0;for(let i=pcm.length*.3|0;i<pcm.length*.7;i+=st){let q=0;for(let j=i;j<i+st*2&&j<pcm.length;j++)q+=Math.abs(pcm[j]);if(q<mn){mn=q;at=i+st}}
    const A=await run(pcm.slice(0,at),deep+1),B=await run(pcm.slice(at),deep+1),o=at/S;return[...A.map(([t,a,b])=>[t,a,b==null?b:Math.min(b,o)]),...B.map(([t,a,b])=>[t,a==null?a:a+o,b==null?b:b+o])];
  };
  return{k:want,w:await run(msg.pcm,0)};
};
const vzLoadCv=vzLoad;
vzLoad=async function(id){
  for(const [k,m] of [id,id,"base"].entries())try{if(k)await new Promise(r=>setTimeout(r,800));return await vzLoadCv(m)}
    catch(e){vzKill();if(e?.stop)throw e;console.warn("voz: intento",k+1,e);if(k===1&&id==="base"||k===2)throw{vz:"No se ha podido cargar el reconocimiento de voz. Comprueba la conexión y vuelve a pulsar. Si nadie habla en el vídeo, elige «No se habla» en Más detalles."}}
};

/* ---------- 2. Más órdenes ---------- */
IAV.more=new RegExp(IAV.more.source+"|\\bsub(ele|eles|idle|ime)\\b|\\bmas alto\\b");IAV.less=new RegExp(IAV.less.source+"|\\bbaj(ale|ales|adle)\\b");
const cvWord=s=>{const n=iaN(s).replace(/[^a-z0-9]/g,"");return n.length>5?n.slice(0,Math.max(5,n.length-3)):n};
const cvEnd=n=>/\b(al final|del final|final|acab\w+|termin\w+|cierr\w+|ultim[oa]s?)\b/.test(n),cvIni=n=>/\b(principio|inicio|comienzo|empie\w+|empez\w+|al empezar|primer[oa]?)\b/.test(n);
const cvLen=()=>VE.clips.map(clipLen),cvTalk=()=>dxVoiced().length>0;
/* cierre o entrada en negro: imagen y sonido */
function cvFade(end){
  const c=VE.clips[end?VE.clips.length-1:0];if(!c)return"!no hay clips";const L=clipLen(c),d=Math.min(.7,L*.45);veBake(c);
  const K=(c.kf||[]).slice(),A=veTrans(c,c.inT),B=veTrans(c,c.outT),s=clipSrc(c,end?L-d:d),M=veTrans(c,s),k=(q,t,o)=>({s:q.s,x:q.x,y:q.y,r:q.r||0,t:r2(t),o,e:"io"});
  c.kf=end?[...(K.length?K.filter(q=>q.t<s-.02):[k(A,c.inT,1)]),k(M,s,1),k(B,c.outT,0)]:[k(A,c.inT,0),k(M,s,1),...K.filter(q=>q.t>s+.02)];delete c.az;
  if(end){c.fo=r2(d);VE.aud.forEach(a=>{if(a.kind==="music")a.fo=Math.max(a.fo||0,r2(d+.4))})}else c.fi=r2(d);return end?"acaba con un fundido a negro":"empieza con un fundido desde negro";
}
function cvMoreCuts(k){ /* k>1: más cortes; k<1: menos */
  const n0=VE.clips.length,was=veStr(),H=dxHold(),T=veTotal(),avg=T/n0;
  if(k>1){
    if(cvTalk()){rfTalkCut([Math.max(.6,avg/k)]);VE.clips.forEach(c=>{if(c.az){delete c.kf;delete c.az}});rfPunch([1],null,1.18)}
    else{const o=[];for(const c of VE.clips){o.push(c);if(clipLen(c)>=.9&&!c.cv){const z=veSplitAt(c,clipSrc(c,clipLen(c)/2));o.push(z)}}
      /* las mitades se separan para que el corte se vea */const A=o.filter((_,i)=>!(i%2)),B=o.filter((_,i)=>i%2);if(A.length>2&&o.length===n0*2)VE.clips=A.flatMap((c,i)=>[c,B[(i+1)%B.length]]);else{VE.clips=o;rfPunch([1],null,1.18)}}
  }else{
    if(cvTalk()){VE.clips.forEach(c=>{if(c.az){delete c.kf;delete c.az}if(c.dxtr){c.trans="none";delete c.dxtr;delete c.td}});dxMerge()}
    else if(n0>2){const K=VE.clips.filter((_,i)=>i%2===0),gap=T-K.reduce((a,c)=>a+clipLen(c),0);K.forEach(c=>{const s=VE.src[c.src],w=gap/K.length*c.speed;if(s.kind==="i")c.outT+=w;else{const r=Math.min(w,s.dur-c.outT);c.outT=r2(c.outT+r);c.inT=r2(Math.max(0,c.inT-(w-r)))}});VE.clips=K}
  }
  VE.clips[0].trans="none";dxDrop(H);const n=VE.clips.length;if(n===n0)veRestore(was);return n===n0?k>1?"!los planos ya son muy cortos":"!no quedan cortes que quitar sin perder lo que se dice":`${n} planos en vez de ${n0}`;
}
async function cvFixColor(){
  let n=0;for(const id of new Set(VE.clips.map(c=>c.src))){const m=await rfLight(id);if(!m)continue;const a={bri:clamp((.46-m.l)*.6,-.1,.18),con:clamp((.21-m.c)*1.2,-.05,.2),sat:clamp((.26-m.s)*.8,0,.2),temp:clamp(-(m.w-.03)*.6,-.15,.15)},o={};for(const k in a)if(Math.abs(a[k])>.025)o[k]=r2(a[k]);if(!Object.keys(o).length)continue;
    VE.clips.forEach(c=>{if(c.src===id){c.adj=o&&{...o};delete c.dxa;n++}})}
  return n?"luz y color corregidos":"!la luz y el color ya están bien; dime si lo quieres más cálido, más vivo o con más contraste";
}
/* «que dure 10 s» con voz: si quitar otra frase lo deja muy corto, se queda la frase y se acelera un poco */
const iaFitCv=iaFit;
iaFit=function(T){
  const T0=veTotal(),was=veStr();if(!cvTalk()||T>=T0-.2)return iaFitCv(T);
  let prev=was;for(let g=0;g<200;g++){const b=veTotal();prev=veStr();iaFitCv(b/1.0801);const n=veTotal();if(n>b-.05)break;if(n<=T*1.02){if(n<T*.93&&b<=T*1.2)veRestore(prev);break}}
  const k=veTotal()/T;if(k>1.02&&k<=1.2){const H=dxHold();VE.clips.forEach(c=>c.speed=r2(clamp(c.speed*k,.25,4)));dxDrop(H)}
  return T0-veTotal();
};
const cvNoVoice="!en este vídeo no he reconocido voz";
IAR.unshift(
  [/\bfundido\b|\ben negro\b/,q=>{if(q.off||/\b(subtitul|texto|letra|titular)/.test(q.n))return"";const e=cvEnd(q.n),i=cvIni(q.n);return e?cvFade(true):i?cvFade(false):""}],
  [/\bentre\b.*&/,q=>{if(!/\b(transicion|fundid|barrid|desliz|destello|corte)/.test(q.n))return"";const o=[...q.n.matchAll(/\b(primer|segund|tercer|cuart|quint|ultim)[oa]?\b/g)].map(m=>IAORD.find(x=>x[0].test(m[0]))?.[1]??-1),d=[...q.n.matchAll(/\b(\d+)\b/g)].map(m=>Number(m[1])-1),L=(o.length>1?o:d).map(i=>i<0?VE.clips.length-1:i),i=Math.max(...L),c=VE.clips[i];if(L.length<2||!c||!i)return"!no encuentro esos dos clips";
    c.trans=q.off?"none":/\bnegro\b/.test(q.n)?"fade":/\bfundid|suave/.test(q.n)?"cross":/\bdestello|blanco/.test(q.n)?"white":/\bbarrid/.test(q.n)?"whip":"slideL";c.td=c.trans==="cross"?.45:.3;delete c.dxtr;return q.off?`sin transición entre el ${i} y el ${i+1}`:`transición «${VTR[c.trans]}» entre el clip ${i} y el ${i+1}`}],
  /* «el texto del principio» no son todos */
  [/\b(textos?|titular|titulo|frase|letrero|rotulo)\b.*\b(principio|inicio|comienzo|empezar)\b/,q=>{if(!q.off||q.Q.length)return"";const t=[...VE.texts].sort((a,b)=>a.start-b.start)[0];if(!t||t.start>4)return"!no hay ningún texto al principio";VE.texts=VE.texts.filter(x=>x!==t);return`he quitado «${t.text.replace(/\n/g," ")}»`}],
  [/\b(recort\w*|cort[ae]\w*|quit\w+|acort\w+)\b.*\b(el|del|al) (principio|inicio|comienzo|final)\b/,q=>{if(/\b(texto|titular|titulo|subtitul|logo|clip|plano|video \d|music|transicion|fundid|frase|silenci|pausa)/.test(q.n)||iaWhich(q.n)!==null)return"";const e=/\bfinal\b/.test(q.n),d=IAS1(q.n)||1,T=veTotal();return(e?iaCutT(T-d,T):iaCutT(0,d))?`he quitado ${d} s ${e?"del final":"del principio"}`:"!no puedo quitar tanto: se quedaría vacío"}],
  [new RegExp(`\\b(empie\\w+|empez\\w+|comien\\w+|abr[ae])\\b.*\\b${IACW}\\b`),q=>{const c=iaWhich(q.n);if(c===null)return"";if(!c)return"!no encuentro ese clip";const i=VE.clips.indexOf(c);if(!i)return"!ya empieza por ese clip";const H=dxHold();VE.clips.splice(i,1);VE.clips.unshift(c);c.trans="none";dxDrop(H);return`ahora empieza por el clip ${i+1}`}],
  [new RegExp(`\\b${IACW}\\b.*\\b(dure|dura|duren|mas (largo|corto|larga|corta|tiempo)|menos( tiempo)?)\\b`),q=>{const c=iaWhich(q.n);if(c===null)return"";if(!c)return"!no encuentro ese clip";if(/\b(luz|color|contraste|volumen|sonido|voz|zoom|brillo)/.test(q.n))return"";const i=VE.clips.indexOf(c)+1,H=dxHold(),L=clipLen(c),s=IAS1(q.n),up=s?s>L:/\bmas\b/.test(q.n)&&!/\bcort/.test(q.n),d=s||(up?L*1.5:L*.65),S=VE.src[c.src];veBake(c);
    if(up){const w=(d-L)*c.speed,mx=S.kind==="i"?w:Math.min(w,S.dur-c.outT),b=S.kind==="i"?0:Math.min(w-mx,c.inT);c.outT=r2(c.outT+mx);c.inT=r2(c.inT-b)}else c.outT=r2(clipSrc(c,Math.max(.3,d)));dxDrop(H);const n=clipLen(c);return Math.abs(n-L)<.05?"!ese clip no tiene más grabación":`el clip ${i} dura ahora ${n.toFixed(1).replace(".",",")} s`}],
  [new RegExp(`\\b(usa|usar|saca|sacar|sale|salga|ense\\w+|pon|aprovecha)\\w* (mucho )?(mas|menos)\\b.*\\b${IACW}\\b`),(q,m)=>{const k=iaWhich(q.n);if(!k)return k===null?"":"!no encuentro ese clip";
    if(cvTalk())return"!con voz manda lo que se dice: toca ese clip y alárgalo o recórtalo por los bordes";const up=m[3]==="mas",g=q.n.match(IAORD.find(x=>x[0].test(q.n))?.[0]||/$^/),L=veSrcs().filter(s=>VE.clips.some(c=>c.src===s)),i=Math.max(0,IAORD.find(x=>x[0].test(q.n))?.[1]??0),id=g&&L[i]||k.src,H=dxHold();let n=0;
    VE.clips.forEach(c=>{const s=VE.src[c.src],me=c.src===id,f=me===up?1.45:.7;veBake(c);const w=(c.outT-c.inT)*f,o=c.inT+w;c.outT=r2(s.kind==="i"?o:Math.min(o,s.dur));if(w>c.outT-c.inT+.05)c.inT=r2(Math.max(0,c.outT-w));if(clipLen(c)<.4)c.outT=r2(c.inT+.4*c.speed);if(me)n++});dxDrop(H);return n?`«${VE.src[id].name.replace(/\.\w+$/,"")}» sale ahora ${up?"más":"menos"} tiempo`:"!no encuentro ese clip"}],
  [/\b(mas|menos) (cortes?|planos|cambios de plano)\b/,(q,m)=>cvMoreCuts(m[1]==="mas"?1.7:.5)],
  [/\b(orden|mezcl\w+|desorden\w*|altern\w+|barajar?|reorden\w+)\b/,q=>{if(!/\b(clips?|planos?|videos?|escenas?|tomas?)\b/.test(q.n)||iaWhich(q.n)!==null)return"";if(VE.clips.length<2)return"!solo hay un clip";if(cvTalk())return"!si cambio el orden de lo que se dice pierde el sentido. En Mágico > Del bruto puedes subir o bajar cada frase con las flechas";
    const H=dxHold(),G={},was=VE.clips.map(c=>c.id).join();VE.clips.forEach(c=>(G[c.src]=G[c.src]||[]).push(c));const K=Object.values(G),o=[];while(K.some(g=>g.length))K.forEach(g=>{if(g.length)o.push(g.shift())});if(o.map(c=>c.id).join()===was)o.push(o.shift());VE.clips=o;o[0].trans="none";dxDrop(H);return"planos en otro orden"}],
  /* quitar lo que se dice de algo */
  [/\b(?:lo que (?:dic\w+|digo|cuent\w+|habl\w+)|cuando (?:dic\w+|digo|habl\w+)|(?:la |las )?(?:partes?|trozos?|frases?|momentos?) (?:donde|en (?:la |el )?que|que|cuando|de|del|sobre)(?: (?:dic\w+|digo|habl\w+|sale|menciona\w*))?)\s*(?:de|del|sobre|que|lo de)?\s*(?:el |la |los |las |un |una )?(.+)$/,(q,m)=>{if(!q.off)return"";if(!cvTalk())return cvNoVoice;const W=(q.Q[0]||m[1]).split(/\s+/).map(cvWord).filter(w=>w.length>3||/^\d+$/.test(w));if(!W.length)return"";const L=dxList().filter(x=>x.on&&W.every(w=>x.p.tk.some(t=>iaN(t).startsWith(w))));if(!L.length)return`!no encuentro ninguna frase que hable de «${(q.Q[0]||m[1]).slice(0,40)}»`;if(L.length>=dxList().filter(x=>x.on).length)return"!se quedaría el vídeo vacío";L.forEach(x=>{DX.why[x.p.id]="hand";dxRemove(x.p)});VE.texts=VE.texts.filter(t=>t.dx==null||!W.every(w=>iaN(t.text).replace(/\n/g," ").split(/[^a-z0-9]+/).some(k=>k.startsWith(w))));return`he quitado ${L.length===1?`la frase «${L[0].p.txt.slice(0,60)}»`:L.length+" frases"}`}],
  [/\bsubtitul\w*/,q=>{const c=iaColor(q.n),u=VE.subs;if(q.off||!u)return"";if(c&&!/\bcon fondo\b/.test(q.n)){u.col=c;if(u.style==="box"||!u.style)u.style="plain";return"color de los subtítulos cambiado"}
    if(/\b(letra|tipografia|fuente|estilo|diseno|otros?|distint\w+|diferent\w+)\b/.test(q.n)&&/\b(cambi\w+|otr[oa]s?|pon\w*|distint\w+|diferent\w+)\b/.test(q.n)&&!/\b(hormozi|beast|karaoke|neon|minimal|contorno|degradado|pildora|resalt|elegant|discret|sencill)/.test(q.n)){const K=Object.keys(VXS),k=K[(K.indexOf(u.style||"box")+1)%K.length];u.style=k;["up","pop","kw"].forEach(x=>delete u[x]);return`subtítulos «${VXS[k][0]}». Hay más estilos en Subtítulos`}return""}],
  [/\b(mejor\w*|corrig\w+|corrige|arregl\w+|ajust\w+|iguala\w*)\b.*\b(color\w*|luz|imagen|exposicion)\b/,q=>{q.X.push(cvFixColor);return" "}],
  [/\b(gancho|hook)\b/,q=>{if(q.Q.length)return"";if(q.off){const n=VE.texts.length;VE.texts=VE.texts.filter(t=>!t.ho);return n>VE.texts.length?"gancho quitado":"!no hay ningún gancho puesto"}q.X.push(async()=>{const H=await iaHooks().catch(e=>{if(e?.ia)return e.ia;throw e});if(typeof H==="string")return"!"+H;const t=VE.texts.find(t=>t.ho)||[...VE.texts].sort((a,b)=>a.start-b.start).find(t=>t.start<1.5&&!t.fxk),h=H.find(x=>!t||iaN(x)!==iaN(t.text.replace(/\n/g," ")))||H[0];if(t){t.text=h;delete t.hs;if(znOn())znText(t)}else iaAddText(h,0,2.6,{ho:1});return`gancho: «${h}»`});return" "}],
  [/\b(efectos?|animacion\w*)\b/,q=>{if(!q.off||/\b(sonido|sonoro)/.test(q.n))return"";const s=veStr();VE.clips.forEach(c=>{c.fx="none";delete c.fxA;delete c.dxf;c.efx="none";c.trans="none";delete c.td;delete c.dxtr;if(c.az){delete c.kf;delete c.az}delete c.mv;delete c.dxm});VE.texts=VE.texts.filter(t=>!t.fxk);VE.ov=VE.ov.filter(v=>!VE.src[v.src]?.stk);VE.aud=VE.aud.filter(a=>a.kind!=="sfx");return s===veStr()?"!no había efectos":"efectos quitados: filtros, zooms, transiciones, stickers y sonidos"}],
  [/\b(espejo|voltea\w*|invierte|refleja)\b/,q=>{const c=iaWhich(q.n);if(c===0)return"!no encuentro ese clip";(c?[c]:VE.clips).forEach(x=>{x.flip=!q.off&&!x.flip});return q.off?"sin efecto espejo":"imagen en espejo"}],
  [/\bruido\b/,()=>"!no puedo limpiar el ruido de fondo todavía. Puedo bajar el sonido de los clips o quitar las pausas"],
  [/\b(musica|cancion)\b/,q=>/\b(cambi\w+|otra|distinta|diferente)\b/.test(q.n)&&iaMus().length?"!la música la eliges tú: quita la que hay y añade otra en Sonido":""]
);
/* lo que no va entre comillas pero se entiende igual */
function cvPrep(t){
  t=String(t).normalize("NFC").replace(/palabra por palabra/gi,"palabra a palabra");
  t=t.replace(/(entre\s+(?:el|la|los)?\s*[\p{L}\d]+(?:\s+(?:clip|plano|v[ií]deo))?)\s+(?:y|i)\s+/giu,"$1 & ");
  if(/["«“]/.test(t))return t;
  t=t.replace(/\b(que (?:diga|ponga|se lea)|con el texto|titulado)\s*:?\s+(.+?)(?=\s+(?:al (?:final|principio|inicio)|arriba|abajo|en (?:el )?(?:centro|blanco|negro|amarillo|rojo|grande))\b|[.;\n]|$)/giu,'$1 "$2"');
  /* «pon el texto Reserva ya al final»: solo si lo escrito no describe el texto (tamaño, sitio, color) */
  t=t.replace(/\b((?:pon(?:me|le)?|añade|anade|escribe|mete) (?:un |el |una |la )?(?:texto|t[ií]tulo|titular|frase))\s*:?\s+(?!que\b|con\b|más\b|mas\b|menos\b|en\b|al\b|a la\b|arriba|abajo|de\b|del\b|grande|pequeñ|blanc|negr|amarill|roj|azul|verde|encima|debajo|aquí|centrad|animad|bonit|llamativ)(.+?)(?=\s+(?:al (?:final|principio|inicio)|arriba|abajo|en (?:el )?(?:centro|blanco|negro|amarillo|rojo|grande))(?![\p{L}])|[.;\n]|$)/giu,'$1 "$2"');
  const has=x=>{const k=iaN(x).trim();return k&&(VE.texts.some(q=>iaN(q.text.replace(/\n/g," ")).includes(k))||VE.subs?.segs.some(g=>iaN(vzTxt(g)).includes(k)))};
  return t.replace(/\b(cambia|sustituye|reemplaza|corrige)\s+(?:la palabra |el texto |donde pone )?(.+?)\s+por\s+([^.;\n]+)/giu,(m,v,a,b)=>has(a)?`${v} "${a.trim()}" por "${b.trim()}"`:m);
}
const iaSplitCv=iaSplit;
iaSplit=t=>iaSplitCv(cvPrep(t));
/* órdenes que afectan al vídeo entero: van antes que el resto de la petición */
const CVALL=[
  ["refdel",/\b(quita|quitar|elimina|borra|olvida|sin|no (copies|uses|sigas)) (la |el (estilo|video) de (la )?)?referencia\b/],
  ["ref",/\b(referencia|como (el|ese|este) otro video|(copia\w*|imita\w*|igual que|mism[oa]s?) .*\b(video que (te )?he (subido|pasado|puesto)|otro video))\b/],
  ["new",/\b((proyecto|video) nuevo|nuevo (proyecto|video)|(empez\w+|empiez\w+) (de|desde) (cero|nuevo)|borra(r|lo)? todo)\b/],
  ["undo",/^(deshaz\w*|deshacer|vuelve (a lo de antes|atras|a como estaba)|como estaba antes|undo)\b/],
  ["make",/\b((vuelve|volver|vuelva) a (montar|hacer|editar)\w*|(remonta|rehaz)(lo|la)?|(hazlo|haz|montalo|monta|editalo)( el video)? (otra vez|de nuevo|diferente|distinto|de otra (forma|manera))|otra version|no me (gusta|convence))\b/],
  ["best",/^(por favor )?(mejor(a|alo|ar)( el (video|montaje))?|hazlo mejor|arregla(lo)?|mas profesional|hazlo mas profesional)$/]];
const iaChangeCv=iaChange;
iaChange=async function(){
  const el=veEl("ve-ai-chg"),txt=(el?.value||VE.chg||"").trim();if(!txt||!iaCan())return iaChangeCv();
  const L=iaSplit(txt),W=[],rest=[];for(const q of L){const k=CVALL.find(([,r])=>r.test(q.n))?.[0];k?W.push(k):rest.push(q)}
  if(!W.length)return iaChangeCv();
  const left=rest.map(q=>q.raw.replace(/\u0001(\d+)\u0002/g,()=>`"${q.Q.shift()||""}"`)).join(". "),set=t=>{VE.chg=t;if(el)el.value=t;veSave()};
  if(W.includes("new")){set("");cvNew();return}
  if(W.includes("undo")){if(!VE.hist.length){veAIst(i18Str("No hay nada que deshacer."));return}set(left);veAct("undo");veTab("ia");veAIst(i18Str("Deshecho."));if(left)return iaChangeCv();return}
  if(W.includes("refdel")){if(!VE.ref){veAIst(i18Str("No hay ningún vídeo de referencia puesto."));return}set(left);veAct("refDel");veTab("ia");veAIst(i18Str("Referencia quitada. El montaje se queda como está; pide «vuelve a montarlo» para hacerlo sin ella."));if(left)return iaChangeCv();return}
  if(W.includes("ref")&&!VE.ref){veTab("ref");toast(i18Str("Sube primero el vídeo de referencia y lo copio."));return}
  const ref=W.includes("ref");let ok;
  if(W.includes("best")){if(VE.ref)ok=await iaMake();else{const s=veStr(),h=VE.hist.slice();await vxAll();await cvFixColor();VE.hist=h;ok=!VXST.err;if(ok)veAIend(s,i18Str("Repasado: textos, encuadres, sonido, luz y color"),"","");else veAIst("⚠ "+VXST.err)}}
  else{CV.ver=ref?CV.ver:CV.ver+1;ok=await iaMake({ver:ref?0:CV.ver})}
  if(!ok)return;set(left);if(!left)return;
  const h=VE.hist.slice(),m=(veEl("ve-ai-st3")?.textContent||"").split(" · ")[0];await iaChangeCv();if(VE.hist.length>h.length)VE.hist=h; /* todo junto se deshace de una vez */
  const b=veEl("ve-ai-st3");if(b)veAIst(`${m} · ${b.textContent}`);
};
const CV={ver:0};

/* ---------- 3. Nuevo proyecto ---------- */
function cvNew(){
  const busy=!iaCan()&&!DX.busy&&!VXST.busy&&!VRF.job;if(busy||VE.restoring){toast(iaWait());return}
  const has=veSrcs().length||VE.clips.length||VE.texts.length||VE.aud.length||VE.ref||(veEl("ve-ai-txt")?.value||"").trim();if(!has){cvNewGo();return}
  openSheet(`<div class="top"><div><h2>${i18Str("¿Empezar un proyecto nuevo?")}</h2></div><button class="btn ghost" data-a="close" aria-label="Cerrar">✕</button></div><p>${i18Str("Se borran los clips, los textos y el montaje de este navegador. Tus marcas se quedan. Si quieres conservar el vídeo, expórtalo antes.")}</p><div class="row"><button class="btn pri" data-a="ve" data-k="cvNewGo">${i18Str("Empezar de cero")}</button><button class="btn" data-a="close">${i18Str("Seguir con este")}</button></div>`);
}
async function cvNewGo(){
  closeSheet();
  /* si algo estaba en marcha se cancela y se espera a que suelte, para que no escriba en el proyecto nuevo */
  if(!iaCan()){DX.stop=1;if(VRF.job)veRefStop();vzKill();VZ.no?.({stop:1});for(let i=0;i<100&&!iaCan();i++)await new Promise(r=>setTimeout(r,100));if(!iaCan()){toast(iaWait());return}}
  veAct("new",{dataset:{sure:"1"}});CV.ver=0;rfPane();
}
const veActCv=veAct;
veAct=function(k,el){
  if(k==="new"&&!el?.dataset?.sure){cvNew();return}
  if(k==="cvNewGo"){cvNewGo();return}
  /* con algo en marcha, se dice qué es; antes el botón no hacía nada */
  if(["dxRun","dxHome","dxNext","vxAll","vxMore","rcMake","change","ai","plan","use"].includes(k)&&(!iaCan()||IA.pre)){toast(iaWait());return}
  return veActCv(k,el);
};
/* ya se monta solo: ese aviso mandaba a repasar una ficha que no hace falta tocar */
const toastCv=toast;
toast=function(t,...a){if(!/^Referencia analizada\. Repasa/.test(t))return toastCv(t,...a)};
const veInitCv=veInit;
veInit=function(root){veInitCv(root);const p=document.querySelector("#sx-tm .sx-pop");if(p){const b=document.createElement("button");b.className="btn sm";b.dataset.a="ve";b.dataset.k="new";b.textContent="Nuevo proyecto";p.append(b)}};
for(const [k,v] of Object.entries({"¿Empezar un proyecto nuevo?":"Start a new project?","Empezar de cero":"Start over","Seguir con este":"Keep this one","Se borran los clips, los textos y el montaje de este navegador. Tus marcas se quedan. Si quieres conservar el vídeo, expórtalo antes.":"This removes the clips, texts and edit from this browser. Your brands stay. Export the video first if you want to keep it.","Deshecho.":"Undone.","No hay nada que deshacer.":"Nothing to undo."}))if(!I18N[k])I18N[k]=[k,v];
