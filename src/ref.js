/* Copiar el estilo de otro vídeo. Mide la referencia de verdad (cortes, transiciones, movimiento, color y textos en
   pantalla) y rehace el montaje con eso: vale para clips con voz (se corta entre palabras, sin perder frases) y sin voz.
   Se usa desde Inicio, desde Mágico > Copiar estilo y escribiéndolo en «Pide un cambio». La IA con clave propia
   (editor.js) lee la ficha; aquí está lo que hace la app sin clave. */

const RF={auto:0,tr:{cross:"fundido",fade:"fundido a negro",white:"destello",whip:"barrido"},mv:{in:"se acerca",out:"se aleja",lr:"se desplaza",rl:"se desplaza",up:"se desplaza",down:"se desplaza"}};
const rfNum=(n,a,b)=>`${n} ${i18Str(n===1?a:b)}`,rfDec=x=>String(r2(x)).replace(".",",");

/* ---------- 1. Medir la referencia ---------- */
const RFW=32,RFH=48;
function rfGray(a){const y=new Float32Array(RFW*RFH);for(let i=0;i<y.length;i++)y[i]=a[i*4]*.3+a[i*4+1]*.59+a[i*4+2]*.11;return y}
const rfDiff=(a,b)=>{let d=0;for(let i=0;i<a.length;i++)d+=Math.abs(a[i]-b[i]);return d/a.length};
function rfStat(a){ /* luz, contraste, color y calidez de un fotograma */
  let l=0,l2=0,s=0,w=0;const n=a.length/4;for(let i=0;i<a.length;i+=4){const r=a[i]/255,g=a[i+1]/255,b=a[i+2]/255,y=r*.3+g*.59+b*.11;l+=y;l2+=y*y;s+=Math.max(r,g,b)-Math.min(r,g,b);w+=r-b}
  l/=n;return{l,c:Math.sqrt(Math.max(0,l2/n-l*l)),s:s/n,w:w/n};
}
const rfMean=L=>{const o={};for(const k of ["l","c","s","w"])o[k]=+(L.reduce((a,x)=>a+x[k],0)/Math.max(1,L.length)).toFixed(3);return o};
/* ¿b es a, ampliado o desplazado? {z, dx, dy, gain}: gain es cuánto mejora frente a dejarlo quieto (0-1) */
function rfMatch(a,b,Z){
  const cost=(z,dx,dy)=>{let d=0,n=0;for(let y=3;y<RFH-3;y+=1)for(let x=2;x<RFW-2;x+=1){const u=(x-RFW/2-dx)/z+RFW/2,v=(y-RFH/2-dy)/z+RFH/2;if(u<0||v<0||u>=RFW-1||v>=RFH-1)continue;const i=u|0,j=v|0,p=u-i,q=v-j,k=j*RFW+i;d+=Math.abs(a[k]*(1-p)*(1-q)+a[k+1]*p*(1-q)+a[k+RFW]*(1-p)*q+a[k+RFW+1]*p*q-b[y*RFW+x]);n++}return n>RFW*RFH*.4?d/n:1e9};
  const c0=cost(1,0,0);let best={z:1,dx:0,dy:0,c:c0};
  const go=(L,D)=>{const o=best;for(const z of L)for(const dx of D)for(const dy of D){const c=cost(z,o.dx+dx,o.dy+dy);if(c<best.c)best={z,dx:o.dx+dx,dy:o.dy+dy,c}}};
  go(Z,[-4,-2,0,2,4]);go([.96,1,1.04].map(k=>k*best.z),[-1,0,1]);return{...best,c0,gain:c0>1.2?1-best.c/c0:0};
}
/* un solo repaso del vídeo: cortes, y lo que hace falta para el resto */
veRefCuts=async function(dur,live,on){
  const hz=dur>90?6:dur>45?10:15,T=[];for(let t=0;t<dur-.02;t+=1/hz)T.push(t);
  const c=document.createElement("canvas");c.width=RFW;c.height=RFH;const x=c.getContext("2d",{willReadFrequently:true}),F=[];let i=0;
  for await(const f of veGrab("ref",T,128)){
    live();if(f){x.drawImage(f.el,0,0,RFW,RFH);const a=x.getImageData(0,0,RFW,RFH).data,h=new Float32Array(48);for(let k=0;k<a.length;k+=4)for(let j=0;j<3;j++)h[j*16+(a[k+j]>>4)]++;F.push({t:T[i],a:new Uint8ClampedArray(a),y:rfGray(a),h,...rfStat(a)})}
    if(++i%10===0){on(i/T.length);await new Promise(r=>setTimeout(r))}
  }
  const n=F.length,D=[0],H=[0],S=[0],px=RFW*RFH;
  for(let k=1;k<n;k++){const a=F[k].a,b=F[k-1].a;let d=0,s=0,q=0;for(let p=0;p<a.length;p+=4){const e=Math.abs(a[p]-b[p])+Math.abs(a[p+1]-b[p+1])+Math.abs(a[p+2]-b[p+2]);d+=e;if(e>24)s++}for(let j=0;j<48;j++)q+=Math.abs(F[k].h[j]-F[k-1].h[j]);D.push(d/px/3);S.push(s/px);H.push(q/px/6)}
  const med=(k,w)=>{const L=[];for(let j=Math.max(1,k-w);j<=Math.min(n-1,k+w);j++)if(j!==k)L.push(D[j]);L.sort((a,b)=>a-b);return L[L.length>>1]||0},cut=[];
  /* transiciones suaves: a mitad de camino la imagen es mezcla de la de antes y la de después, o pasa por negro o blanco */
  const soft=[],peak=(k,w,g)=>{let b=k;for(let j=k;j<=k+w;j++)if((F[j].l-F[b].l)*g>.002)b=j;let e=b;while(e<k+w&&Math.abs(F[e+1].l-F[b].l)<.01)e++;return(F[b].t+F[e].t)/2};
  for(const w of [Math.round(hz*.3),Math.round(hz*.5),Math.round(hz*.8)].filter((v,i,a)=>v>=3&&a.indexOf(v)===i))for(let k=1;k+w<n-1;k++){
    const A=F[k],C=F[k+w],M=F[k+(w>>1)],dd=rfDiff(A.y,C.y);let mx=0;for(let j=k+1;j<=k+w;j++)mx=Math.max(mx,D[j]);
    const lo=Math.min(...F.slice(k,k+w+1).map(f=>f.l)),hi=Math.max(...F.slice(k,k+w+1).map(f=>f.l));
    if(lo<.035&&A.l>.12&&C.l>.12){soft.push({t:peak(k,w,-1),k:"fade",d:w/hz,v:3});continue}
    if(hi>.86&&A.l<.7&&C.l<.7){soft.push({t:peak(k,w,1),k:"white",d:w/hz,v:3});continue}
    if(dd<10||mx>dd*.75||mx>45)continue;let e=0;for(let p=0;p<M.y.length;p++){const u=(w>>1)/w;e+=Math.abs(M.y[p]-(A.y[p]*(1-u)+C.y[p]*u))}e/=M.y.length;
    const st=Math.max(D[k],D[k+w+1]||0);if(e<dd*.2&&st<mx*.6)soft.push({t:M.t,k:"cross",d:w/hz,v:1-e/dd});
  }
  soft.sort((a,b)=>b.v-a.v||(b.k==="cross"?b.d-a.d:a.d-b.d));const tr=[];for(const s of soft)if(tr.every(q=>Math.abs(q.t-s.t)>.6))tr.push(s);
  for(let k=1;k<n;k++){
    const m=med(k,Math.round(hz*.6)),hard=(D[k]>38||D[k]>15&&H[k]>.16)&&D[k]>=m*2.2+4;
    /* mismo plano con otro encuadre (salto de corte): cambia casi toda la imagen de golpe y luego se calma */
    const jump=D[k]>11&&S[k]>.42&&D[k]>m*3.4+3&&D[k]>Math.max(D[k-1],D[k+1]||0)*1.9;
    if(!hard&&!jump)continue;const t=F[k].t-.5/hz;if(tr.some(q=>Math.abs(q.t-t)<Math.max(.4,q.d*.7)))continue;
    const l=cut[cut.length-1];if(l&&t-l.t<.28){if(D[k]>l.d){l.t=t;l.d=D[k];l.i=k}}else cut.push({t,d:D[k],i:k});
  }
  const ok=t=>t>.15&&t<dur-.15,L=[...cut.map(q=>{ /* barrido: justo al lado del corte la imagen se mueve muchísimo */
      const m=med(q.i,Math.round(hz*.8)),n0=[q.i-2,q.i-1,q.i+1,q.i+2].filter(j=>D[j]>Math.max(14,m*3)).length;return{t:q.t,k:n0>=2&&hz>=10?"whip":"",d:.3,i:q.i}}),...tr].filter(q=>ok(q.t)).sort((a,b)=>a.t-b.t);
  VRF.fr={F,L,hz};return L.map(q=>r2(q.t));
};
function rfMotion(cuts,dur){ /* movimiento dentro de cada plano y saltos de encuadre entre planos */
  const {F,L}=VRF.fr,B=[0,...cuts,dur],at=t=>F.reduce((a,f)=>Math.abs(f.t-t)<Math.abs(a.t-t)?f:a),mv=[],Z=[.8,.88,.94,1,1.06,1.13,1.22,1.32];let punch=0;
  for(let i=0;i<B.length-1;i++){const a=B[i],b=B[i+1],pad=Math.min(.12,(b-a)*.15),q=b-a<.35?null:rfMatch(at(a+pad).y,at(b-pad).y,Z);let k="";
    if(q&&q.gain>.22&&q.c0>2.5){if(q.z>=1.045)k="in";else if(q.z<=.955)k="out";else if(Math.abs(q.dx)>=2&&Math.abs(q.dx)>=Math.abs(q.dy))k=q.dx<0?"lr":"rl";else if(Math.abs(q.dy)>=2.5)k=q.dy<0?"up":"down"}
    mv.push(k?{k,z:r2(q.z)}:0);
    if(i&&!L[i-1]?.k){const m=rfMatch(at(a-.1).y,at(a+.1).y,[.75,.82,.9,1,1.1,1.2,1.32]);if(m.gain>.4&&Math.abs(m.z-1)>.05)punch++}}
  return{mv,punch};
}
async function rfText(ref,live){ /* ¿hay textos encima? Filas con muchos trazos claros pegados a oscuro (o al revés) */
  const n=clamp(Math.round(ref.dur*2),6,48),T=[...Array(n)].map((_,i)=>ref.dur*(i+.5)/n),W=180,H=Math.round(W*ref.h/ref.w),c=document.createElement("canvas");c.width=W;c.height=H;const x=c.getContext("2d",{willReadFrequently:true}),B=[];let i=0;
  for await(const f of veGrab("ref",T,Math.max(W,H))){live();if(!f){i++;continue}x.drawImage(f.el,0,0,W,H);const a=x.getImageData(0,0,W,H).data,row=[];
    for(let y=0;y<H;y++){let e=0,lo=W,hi=0;for(let u=Math.round(W*.06);u<W*.94-3;u++){const p=(y*W+u)*4,q=p+12,A=a[p]*.3+a[p+1]*.59+a[p+2]*.11,C=a[q]*.3+a[q+1]*.59+a[q+2]*.11;if(Math.abs(A-C)>120&&(A>215||C>215)){e++;lo=Math.min(lo,u);hi=Math.max(hi,u)}}row.push(e>=9?{lo,hi}:null)}
    /* bandas de filas seguidas con alto de letra */
    let s=-1,g=0;for(let y=0;y<=H;y++){if(row[y]){if(s<0)s=y;g=0}else if(s>=0&&(++g>1||y===H)){const e=y-g,h=(e-s+1)/H*100;if(h>=1.2&&h<=9){const R=row.slice(s,e+1).filter(Boolean);B.push({i,t:T[i],y:(s+e)/2/H*100,h,w:(Math.max(...R.map(r=>r.hi))-Math.min(...R.map(r=>r.lo)))/W*100})}s=-1;g=0}}
    i++}
  /* la altura donde más se repiten, dejando fuera lo que está siempre igual arriba y abajo (la interfaz de la red) */
  let best=null;for(let y=12;y<=84;y+=3){const L=B.filter(b=>Math.abs(b.y-y)<=4),k=new Set(L.map(b=>b.i)).size;if(!best||k>best.k)best={y,k,L}}
  if(!best||best.k<n*.35)return null;const md=(k)=>{const a=best.L.map(b=>b[k]).sort((p,q)=>p-q);return a[a.length>>1]};const wd=best.L.map(b=>b.w),m=wd.reduce((a,b)=>a+b,0)/wd.length,sd=Math.sqrt(wd.reduce((a,b)=>a+(b-m)**2,0)/wd.length);
  return{y:Math.round(md("y")),h:r2(md("h")),w:Math.round(md("w")),share:r2(best.k/n),live:sd>4?1:0}; /* live: cambia de ancho, o sea, de palabras */
}
const veRefSheetsRf=veRefSheets;
veRefSheets=async function(ref,live,on){
  const sh=await veRefSheetsRf(ref,live,p=>on(p*.7));
  try{const m=rfMotion(ref.cuts,ref.dur);live();const tx=await rfText(ref,live).catch(e=>{if(e?.stop)throw e;return null}),{F,L}=VRF.fr;
    ref.x={v:1,tr:L.map(q=>q.k?{k:q.k,d:r2(q.d)}:0),mv:m.mv,punch:m.punch,col:rfMean(F.filter(f=>f.l>.05)),tx}}
  catch(e){if(e?.stop)throw e;console.warn("ref medir",e)}
  VRF.fr=null;on(1);return sh;
};
function rfSee(r){ /* lo medido, en palabras */
  const x=r?.x,n=(r?.cuts?.length||0)+1,o=[];if(!r)return o;
  o.push(n<2?i18Str("un solo plano, sin cortes"):`${n} ${i18Str("planos")}, ${i18Str("un corte cada")} ${rfDec(r.dur/n)} s`);if(!x)return o;
  const T={};x.tr.forEach(q=>{if(q)T[q.k]=(T[q.k]||0)+1});for(const k in T)o.push(`${T[k]} ${i18Str(RF.tr[k])}${T[k]>1?"s":""}`.replace(/fundidos? a negros/,"fundidos a negro"));if(n>1&&!Object.keys(T).length)o.push(i18Str("cortes secos, sin transiciones"));
  const mv=x.mv.filter(Boolean).length;if(mv)o.push(`${i18Str("la cámara se mueve en")} ${mv} ${i18Str(mv===1?"plano":"planos")}`);if(x.punch)o.push(`${rfNum(x.punch,"salto de encuadre","saltos de encuadre")}`);
  const c=x.col;o.push(c.s<.04?i18Str("blanco y negro"):[c.w>.09?i18Str("color cálido"):c.w<-.05?i18Str("color frío"):"",c.s<.12?i18Str("poco saturado"):c.s>.42?i18Str("colores vivos"):"",c.l<.26?i18Str("oscuro"):c.l>.62?i18Str("luminoso"):""].filter(Boolean).join(", ")||i18Str("color natural"));
  if(x.tx)o.push(i18Str(x.tx.live?"textos en pantalla que van cambiando":"texto fijo en pantalla"));return o;
}

/* ---------- 2. Aplicarla al montaje ---------- */
const rfOff=()=>{VE.clips.forEach(c=>{if(c.az){delete c.kf;delete c.az}if(c.dxm){delete c.mv;delete c.dxm}if(c.dxtr){c.trans="none";delete c.td;delete c.dxtr}if(c.dxf){c.fx="none";delete c.fxA;delete c.dxf}if(c.dxa){delete c.adj;delete c.dxa}})};
/* con voz: cambia de plano al ritmo de la referencia, siempre al empezar una palabra */
function rfTalkCut(R){
  const T=veTotal();R=R.map(x=>clamp(x,.45,8));let t=0,n=0;
  for(let i=0;i<120&&t<T-.7;i++){
    const len=R[i%R.length],want=t+len,win=Math.max(.3,len*.4);if(want>T-.45)break;
    let x=0,hit=null;const B=VE.clips.map(c=>x+=clipLen(c)).slice(0,-1);for(const b of B)if(b>t+.3&&b<=want+win&&(hit==null||Math.abs(b-want)<Math.abs(hit-want)))hit=b;
    if(hit!=null&&hit<=want+win&&hit>=want-win){t=hit;continue}if(hit!=null&&hit<want-win){t=hit;continue}
    const W=dxLine().flatMap(q=>q.w),C=W.map((w,j)=>({w,g:j?w.t-W[j-1].e:0})).filter(({w})=>w.t>t+.4&&w.t<T-.4&&Math.abs(w.t-want)<=win*1.5).sort((a,b)=>(Math.abs(a.w.t-want)/win-Math.min(.5,a.g)*1.6)-(Math.abs(b.w.t-want)/win-Math.min(.5,b.g)*1.6))[0];
    if(!C){t=want;continue}
    const c=VE.clips.find(c=>c.id===C.w.c);if(c&&C.w.s-.03>c.inT+.25&&C.w.s-.03<c.outT-.25){const z=veSplitAt(c,+(C.w.s-.03).toFixed(3));VE.clips.splice(VE.clips.indexOf(c)+1,0,z);n++}
    t=C.w.t;
  }
  return n;
}
/* dos encuadres que se alternan, para que cada corte se note aunque sea la misma toma */
function rfPunch(R,x,amp){
  let up=false,n=0;VE.clips.forEach((c,i)=>{
    const s=VE.src[c.src],p=VE.clips[i-1];up=p&&p.src===c.src?!up:false;if(!s||c.dxt||c.kf||c.mv||c.cell||c.cv||c.fit==="contain")return;
    const B=c.scale||1,m=x?.mv?.[i%Math.max(1,x.mv.length)],z=B*(up?amp:1),z2=m&&m.k==="in"?z*1.09:m&&m.k==="out"?z*1.09:z;if(z===B&&z2===z)return;
    const h=dxHeadAt(c.src,(c.inT+c.outT)/2),at=(t,q)=>{const [u,v]=h?znOn()?znAim(c,h,q):veFocus(c,h.x,h.y+.05,q):veClampXY(c,q,(c.px||0)*q/B,(c.py||0)*q/B);return{t:r2(t),s:r2(q),x:r2(u),y:r2(v),r:c.rot||0,o:c.op??1,e:"io"}};
    c.kf=z2===z?[at(c.inT,z)]:m.k==="in"?[at(c.inT,z),at(c.outT,z2)]:[at(c.inT,z2),at(c.outT,z)];c.az=1;n++});return n;
}
/* los clips sin voz tapan planos enteros, uno de cada tres */
function rfBroll(){
  const M=[...new Set(VE.ov.filter(v=>v.dxb).map(v=>v.src))];if(!M.length)return 0;VE.ov=VE.ov.filter(v=>!v.dxb);let x=0,n=0;const used=[];
  VE.clips.forEach((c,i)=>{const L=clipLen(c),a=x;x+=L;if(i%3!==1||L<.45||L>4||i===VE.clips.length-1)return;const id=M[n%M.length],w=dxBest(id,Math.min(L,VE.src[id].dur),20).find(w=>!used.some(u=>u.src===id&&w.a<u.b-.05&&w.b>u.a+.05));if(!w)return;
    const o=x2AddOv(id,a,L);if(VE.src[id].kind!=="i"){o.inT=w.a;o.outT=r2(Math.min(w.a+L,VE.src[id].dur))}o.ai=o.ao="none";o.vol=0;o.dxb=1;used.push({src:id,a:w.a,b:w.a+L});n++});
  if(!n)VE.clips.push(...M.map(id=>veNewClip(id)));return n;
}
async function rfLight(id){ /* color medio de un clip propio */
  const s=VE.src[id];if(s.rfc)return s.rfc;const c=document.createElement("canvas");c.width=RFW;c.height=RFH;const x=c.getContext("2d",{willReadFrequently:true}),L=[],see=el=>{x.drawImage(el,0,0,RFW,RFH);L.push(rfStat(x.getImageData(0,0,RFW,RFH).data))};
  try{if(s.kind==="i")see(s.img);else for await(const f of veGrab(id,[.1,.3,.5,.7,.9].map(k=>k*s.dur),96))if(f)see(f.el)}catch(e){console.warn("ref color",e)}
  return s.rfc=L.length?rfMean(L):null;
}
async function rfColor(k){
  if(!k)return"";if(k.s<.04){VE.clips.forEach(c=>{c.fx="bn";c.fxA=1;c.dxf=1});return i18Str("blanco y negro")}
  let n=0;for(const id of new Set(VE.clips.map(c=>c.src))){const m=await rfLight(id);if(!m)continue;
    const a={bri:clamp((k.l-m.l)*.55,-.14,.16),con:clamp((k.c/Math.max(.05,m.c)-1)*.4,-.18,.25),sat:clamp((k.s/Math.max(.04,m.s)-1)*.45,-.45,.4),temp:clamp((k.w-m.w)*1.4,-.35,.35)},o={};for(const q in a)if(Math.abs(a[q])>.035)o[q]=r2(a[q]);if(!Object.keys(o).length)continue;
    VE.clips.forEach(c=>{if(c.src===id&&!c.adj){c.adj={...o};c.dxa=1;n++}})}
  return n?i18Str("color parecido"):"";
}
async function rfApply(ref,talk){ /* después de cortar y del modo viral: manda la referencia */
  const x=ref.x,R=veRefLens(ref).filter(v=>v>.2),ru=dxRules(),did=[],avg=ref.dur/Math.max(1,R.length);rfOff();
  if(talk){
    if(znOn()&&ru.zoom)znFrame();
    if(R.length>1&&avg<7&&ru.amt)rfTalkCut(R);
    const b=rfBroll();if(b)did.push(rfNum(b,"plano de recurso","planos de recurso"));
    if(ru.zoom&&ru.amt)rfPunch(R,x,avg<1.6?1.22:avg<3.5?1.16:1.1);
  }else if(x&&ru.zoom&&ru.amt)VE.clips.forEach((c,i)=>{
    const m=x.mv[i%Math.max(1,x.mv.length)];if(!m||c.kf||c.mv||c.cell||c.fit==="contain")return;const z=clamp(m.k==="out"?1/m.z:m.k==="in"?m.z:1.18,1.06,1.45),M={in:{s0:1,s1:z},out:{s0:z,s1:1},lr:{s0:z,s1:z,x0:8,x1:-8},rl:{s0:z,s1:z,x0:-8,x1:8},up:{s0:z,s1:z,y0:-8,y1:8},down:{s0:z,s1:z,y0:8,y1:-8}}[m.k];
    c.mv={k:m.k,x0:0,y0:0,x1:0,y1:0,...M,d:0,e:"io"};c.dxm=1});
  /* transiciones, en los mismos cortes que la referencia */
  let nt=0;if(x&&x.tr.length&&ru.amt)VE.clips.forEach((c,i)=>{const p=VE.clips[i-1],q=x.tr[(i-1)%x.tr.length];if(!p||!q)return;if(talk&&p.src===c.src&&Math.abs(p.outT-c.inT)<.4)return;c.trans=q.k;c.td=r2(clamp(q.d,.15,Math.min(clipLen(c),clipLen(p))*.6));c.dxtr=1;nt++});
  if(!talk){VE.aud=VE.aud.filter(a=>!a.vxa);if(ru.snd&&ru.amt){let a=0;for(const c of VE.clips){if(c.trans==="whip")await dxSfx("swish",Math.max(0,a-.05),.35);a+=clipLen(c)}}}
  if(nt)did.push(rfNum(nt,"transición como las suyas","transiciones como las suyas"));
  if(ru.col&&x){const c=await rfColor(x.col);if(c)did.push(c)}
  /* subtítulos: cuántas palabras a la vez y de qué tamaño; el sitio lo decide la plantilla de zonas */
  if(talk&&VE.subs&&x?.tx?.live){const u=VE.subs;if(!u.style||u.style===u.dxs||u.style==="box"){u.style=u.dxs=x.tx.w<26?"one":x.tx.h>3.2?"hormozi":"plain";["up","pop","kw"].forEach(k=>delete u[k]);did.push(i18Str("subtítulos de un tamaño parecido"))}}
  const n=VE.clips.length;did.unshift(`${n} ${i18Str("planos")}, ${i18Str("uno cada")} ${rfDec(veTotal()/Math.max(1,n))} s ${i18Str("de media")} (${i18Str("la referencia, cada")} ${rfDec(avg)} s)`);
  return did;
}

/* ---------- 3. Elegirla, analizarla y volver a montar, sin más botones ---------- */
/* el archivo se guarda con el proyecto: antes, al recargar, había que volver a subirlo */
const rfKeep=f=>vdbDo("state","readwrite",o=>f?o.put(f,"ref"):o.delete("ref")).catch(()=>{});
const rfMounted=()=>VE.aiDone||VE.clips.length&&(VE.clips.length!==veSrcs().length||VE.clips.some(c=>VE.src[c.src]?.kind==="v"&&(c.inT>.05||c.outT<VE.src[c.src].dur-.05)));
const veRefPickRf=veRefPick;
veRefPick=async function(f){
  if(!f)return;if(!iaCan()){toast(iaWait());return}const old=VRF.file,snap=VE.ref;await veRefPickRf(f);if(VRF.file!==f||VE.ref===snap&&old===f)return;
  await rfKeep(f);rfGo();
};
async function rfRead(){ /* analiza si falta; true si la ficha está lista */
  if(VE.ref?.c&&(VE.ref.x||!VRF.file))return true;if(!VE.ref)return false;
  if(!VRF.file){const f=await vdbDo("state","readonly",o=>o.get("ref")).catch(()=>null);if(f)VRF.file=f}
  if(!VRF.file){toast(i18Str("Vuelve a subir el vídeo de referencia, o quítalo para montar sin él."));return false}
  await veRefRun();return !!VE.ref?.c;
}
async function rfGo(){ /* si ya hay un montaje, se rehace; si no, espera a «Montar vídeo» */
  if(!iaCan()){toast(iaWait());return false}
  const again=veSrcs().length&&rfMounted();if(!await rfRead()){rfPane();return false}rfPane();
  if(!veSrcs().length){toast(i18Str("Referencia lista. Añade tus clips y pulsa «Montar vídeo»."));return true}
  if(!again){toast(i18Str("Referencia lista. Al pulsar «Montar vídeo» copiaré su estilo."));return true}
  return rfMake();
}
async function rfMake(){if(!veSrcs().length){toast(i18Str("Añade primero los clips que has grabado tú."));return false}if(aiReady()){await veAI();return true}return iaMake()}
const veRefActRf=veRefAct;
veRefAct=function(k){
  if(k==="refPick"){if(!iaCan()){toast(iaWait());return}veEl("ve-reff").click();return}
  if(k==="refGo"){rfRead().then(ok=>{rfPane();if(ok)rfMake()});return}
  veRefActRf(k);if(k==="refDel"&&!VE.ref)rfKeep(null);rfPane();
};
const veLoadProjectRf=veLoadProject;
veLoadProject=async function(){await veLoadProjectRf();if(VE.ref&&!VRF.file){const f=await vdbDo("state","readonly",o=>o.get("ref")).catch(()=>null);if(f&&VE.ref){VRF.file=f;veRefRender();rfPane()}}};

/* ---------- 4. Panel en el editor: Mágico > Copiar estilo ---------- */
SXG.find(g=>g[0]==="magic")[2].push(["ref","Copiar estilo"]);
const veTabRf=veTab;
veTab=function(k){
  if(!veEl("rf-pane")){const b=document.querySelector("#veRoot .ved-b");if(b){const d=document.createElement("div");d.dataset.pane="ref";d.id="rf-pane";d.hidden=true;b.append(d)}}
  veTabRf(k);if(k==="ref")rfPane();
};
function rfPane(){
  const n=veEl("rf-pane");if(!n)return;const R=VE.ref,off=iaCan()?"":"disabled";
  let h=`<p class="note" style="margin:0 0 12px">${i18Str("Sube un vídeo que te guste y vuelvo a montar el tuyo con sus cortes, transiciones, movimiento y color. Se copia la forma, no las imágenes.")}</p>`;
  if(!R)h+=`<button class="btn pri" data-a="ve" data-k="refPick" ${off}>${i18Str("Subir vídeo de referencia")}</button><p class="note">${i18Str("Hasta 3 minutos. No se envía a ningún sitio.")}</p>`;
  else if(VRF.job)h+=`<p class="note" role="status"><span data-rfm>${esc(i18Str(VRF.msg))}</span> <span data-rfp data-noi18n>${Math.round(VRF.p*100)} %</span></p><button class="btn sm" data-a="ve" data-k="refStop">${i18Str("Cancelar")}</button>`;
  else h+=`<p style="margin:0 0 8px;overflow-wrap:anywhere"><b data-noi18n>${esc(R.name)}</b> <span class="note" data-noi18n>${fmtT(R.dur)}</span></p>${R.th?.length?`<div class="vrt">${R.th.slice(0,6).map(x=>`<figure><img src="${x.u}" alt=""></figure>`).join("")}</div>`:""}
    ${R.c?`<h3>${i18Str("Lo que he visto")}</h3><ul class="dx-not">${rfSee(R).map(x=>`<li>${esc(iaCap(x))}</li>`).join("")}</ul>`:`<p class="note">${i18Str("Aún no está analizado.")}</p>`}
    <div class="row" style="margin-top:12px"><button class="btn pri" data-a="ve" data-k="refGo" ${off}>${i18Str("Volver a montar con este estilo")}</button><button class="btn" data-a="ve" data-k="refPick" ${off}>${i18Str("Cambiar vídeo")}</button><button class="btn ghost" data-a="ve" data-k="refDel" ${off}>${i18Str("Quitar referencia")}</button></div>
    <p class="note">${i18Str("Si no te convence, deshaz y vuelves a lo de antes.")}</p>`;
  if(n._h!==h){n.innerHTML=h;n._h=h}
}
const veRefStRf=veRefSt;
veRefSt=function(m,p){veRefStRf(m,p);const a=document.querySelector("[data-rfm]"),b=document.querySelector("[data-rfp]");if(a)a.textContent=i18Str(m);if(b)b.textContent=Math.round(p*100)+" %";else rfPane()};
const veRefRenderRf=veRefRender;
veRefRender=function(soft){
  veRefRenderRf(soft);rfPane();const n=veEl("ve-ref"),R=VE.ref;if(!n||!R)return;
  if(R.c&&!VRF.job&&!n.querySelector(".rf-see")){const f=n.querySelector(".bfh");if(f){const p=document.createElement("p");p.className="note rf-see";p.style.margin="12px 0 0";p.innerHTML=`<b>${i18Str("Lo que voy a copiar")}:</b> ${esc(rfSee(R).join(" · "))}`;f.before(p);
    /* la ficha larga queda plegada: para copiar el estilo no hace falta tocarla */
    const g=n.querySelector(".vgbf");if(g&&!soft||g){const d=document.createElement("details");d.className="vrl";d.innerHTML=`<summary>${i18Str("Ver y corregir la ficha")}</summary>`;f.before(d);d.append(f,g)}}}
};
for(const [k,v] of Object.entries({"Copiar estilo":"Copy style","Subir vídeo de referencia":"Upload reference video","Lo que he visto":"What I saw","Lo que voy a copiar":"What I'll copy","Volver a montar con este estilo":"Re-edit with this style","Aún no está analizado.":"Not analysed yet.","Ver y corregir la ficha":"See and correct the notes","Cambiar vídeo":"Change video","Quitar referencia":"Remove reference","Hasta 3 minutos. No se envía a ningún sitio.":"Up to 3 minutes. It is not sent anywhere.","Si no te convence, deshaz y vuelves a lo de antes.":"If you don't like it, undo to go back.","Referencia lista. Al pulsar «Montar vídeo» copiaré su estilo.":"Reference ready. Press “Make video” and I'll copy its style."}))if(!I18N[k])I18N[k]=[k,v];
