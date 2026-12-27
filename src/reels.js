/* «Varios reels»: de un vídeo largo (entrevista, pódcast, charla) a varios reels, sin clave de IA.
   Escucha el vídeo entero, puntúa los trozos que se entienden solos y prepara los que se elijan:
   limpios, encuadrados y con subtítulos. Cada reel guarda su propio montaje y se puede cambiar de uno a otro.
   El reparto de la nota (gancho, se entiende solo, emoción, contenido y cierre) es una idea de AgriciDaniel/claude-shorts (MIT). */
const RL={L:[],src:"",cur:"",base:"",busy:"",msg:"",err:"",stop:0,half:0,len:"m",viral:1,see:""};
const RLEN={s:[15,30,"15-30 s"],m:[30,60,"30-60 s"],l:[60,90,"60-90 s"]},RLMIN=45;
const rlVids=()=>veSrcs().filter(id=>VE.src[id].kind==="v");
const rlSrc=()=>{const V=rlVids();return V.includes(RL.src)?RL.src:V.sort((a,b)=>VE.src[b].dur-VE.src[a].dur)[0]||""};
const rlLive=()=>{if(RL.stop)throw{stop:1}};
const rlSay=m=>{RL.msg=m;const e=veEl("rl-msg");if(e)e.textContent=m};
const rlT=t=>{t=Math.round(t);const h=Math.floor(t/3600),m=Math.floor(t/60)%60,s=String(t%60).padStart(2,"0");return h?`${h}:${String(m).padStart(2,"0")}:${s}`:`${m}:${s}`};

/* ---------- 1. Escuchar, por partes: se puede parar y usar lo escuchado ---------- */
/* VE.vox.part[id] = hasta qué segundo se ha escuchado, si no se ha llegado al final */
async function rlHear(id){
  const s=VE.src[id];if(s.dur>DXMAX)throw{rl:dxMaxTx()};
  for(let i=0;i<2400&&s.pk===undefined;i++){if(!i)rlSay(i18Str("Leyendo el sonido…"));if(!s.pkB)vePeaks(id);await new Promise(r=>setTimeout(r,250));rlLive()}
  if(!s.pk)throw{rl:"No he podido leer el sonido de este vídeo. Prueba con Chrome en el ordenador."};
  const lang=vzLang();let w=vzVox(id),from=VE.vox?.part?.[id];if(w&&from==null)return;from=w?from:0;w=w?w.map(x=>[...x]):[];
  const keep=end=>{if(VE.vox?.lang!==lang)VE.vox={lang,src:{}};VE.vox.src[id]=w.map(x=>[...x]);const P={...VE.vox.part};if(end<s.dur-1)P[id]=end;else delete P[id];VE.vox.part=P};
  clearTimeout(VZ.idle);VZ.on=(m,p)=>rlSay(i18Str(m)+" "+Math.round(p*100)+" %");
  try{
    await vzLoad(s.dur>900?"base":vzModel());rlLive();const pcm=await vzPcm(s);rlLive();if(!pcm)throw{rl:"No he podido leer el sonido de este vídeo. Prueba con Chrome en el ordenador."};
    const t0=performance.now();let done=0;
    for(const [a,b] of vzCut(pcm,from,s.dur)){
      const el=(performance.now()-t0)/1000,left=done>20?el/done*(s.dur-a):0;
      rlSay(`${i18Str("Escuchando")}: ${rlT(a)} ${i18Str("de")} ${rlT(s.dur)}${left?` · ${i18Str("quedan unos")} ${left>90?Math.round(left/60)+" min":Math.max(5,Math.round(left/5)*5)+" s"}`:""}`);
      const d=await vzAsk({k:"run",lang,pcm:pcm.slice(Math.floor(a*16000),Math.floor(b*16000))},"done");if(RL.stop)throw{stop:1};
      w.push(...vzClean(d.w.map(([t,x,y])=>[t,x==null?x:x+a,y==null?y:Math.min(y+a,b)]),s));done+=b-a;from=b;
      if(!RL.half&&w.length>60){RL.half=1;rlRender()}
      if(RL.half===2)break;
    }
    keep(from);
  }catch(e){if(w.length)keep(from);throw e}
  finally{VZ.on=null;RL.half=0;clearTimeout(VZ.idle);VZ.idle=setTimeout(()=>{if(!VZ.job&&!VRF.job&&!VE.hear&&!DX.busy&&!RL.busy)vzKill()},120000)}
}
/* si otra función necesita el vídeo más allá de lo escuchado, se escucha entero */
function rlWhole(){const P=VE.vox?.part;if(!P)return;for(const id in P)if(VE.clips.some(c=>c.src===id&&c.outT>P[id]+.5)){delete VE.vox.src[id];delete P[id];if(VE.subs?.done)delete VE.subs.done[id]}}
const dxHearRl=dxHear;dxHear=async function(){rlWhole();return dxHearRl()};
const vzMakeRl=vzMake;vzMake=async function(all){rlWhole();return vzMakeRl(all)};

/* ---------- 2. Buscar los trozos ---------- */
const RLOUT=/\b(asi que|por eso|al final|en resumen|en definitiva|en conclusion|la clave|lo importante|lo que aprendi|moraleja|y ya esta|ese es|esa es|eso es|recuerda|total que|per aixo|en resum|la clau|that s why|in the end|the key|the point is|bottom line|remember)\b/;
const RLEMO=/\b(increible|brutal|locura|miedo|llor\w+|odi\w+|encanta|amor|orgull\w+|vergüenza|verguenza|fracas\w+|arruin\w+|jamas|nunca|peor|mejor|sorprend\w+|flip\w+|horrible|terrible|feliz|triste|duele|dolor|rabia|suen\w+|amazing|crazy|afraid|hate|love|worst|best|never)\b/g;
const RLDEP=/^(pero|y|e|entonces|asi|por eso|porque|luego|despues|tambien|ademas|que|o|esto|eso|esta|este|ese|esa|ellos|ellas|el cual|si claro|exacto|claro|vale|total|i|and|but|so|then|because|this|that|yeah|right|he|she|they|it)\b/;
const RLSPO=/\b(patrocin\w+|codigo de descuento|sponsor\w*|en el proximo episodio|bienvenid\w+ (a|al)|gracias por (venir|escuchar|ver)|nos vemos (en|la))\b/;
const rlStem=w=>w.length>5?w.slice(0,Math.max(5,w.length-3)):w;
function rlTitle(A){
  const p=A.slice(0,3).map(p=>[dxHook(p,0),p]).sort((a,b)=>b[0]-a[0])[0][1],W=p.w.map(x=>({raw:x[0],n:dxN(x[0])}));let e=W.length;
  if(e>(/\?/.test(p.txt)?15:10)){const k=W.findIndex((w,i)=>i>=3&&i<10&&/[,;:]$/.test(w.raw));e=k>=0?k+1:9;while(e>4&&DXLINK.has(W[e-1].n))e--}
  return dxClean(W.slice(0,e))+(e<W.length&&!/[,;:]$/.test(W[e-1].raw)?"…":"");
}
function rlFind(id,min,max){
  const {P:all,off}=dxJudge([id]),P=all.filter(p=>!off[p.id]),n=P.length;if(n<3)return[];
  const Z=dxZ(P),len=P.map((p,i)=>p.b-p.a+(P[i+1]?clamp(P[i+1].a-p.b,0,.4):.2)),bag=P.map(p=>new Set(p.tk.filter(w=>w.length>3&&!DXLINK.has(w)).map(rlStem)));
  /* cambio de tema entre la frase i-1 y la i: pocas palabras en común antes y después, y pausa */
  const near=(a,b)=>{const s=new Set();for(let i=Math.max(0,a);i<Math.min(n,b);i++)bag[i].forEach(w=>s.add(w));return s};
  const turn=P.map((p,i)=>{if(!i)return 1;const A=near(i-5,i),B=near(i,i+5);let k=0;A.forEach(w=>{if(B.has(w))k++});const sim=k/Math.max(1,Math.sqrt(A.size*B.size));return clamp((1-sim*2.6)*.6+clamp((p.gap-.3)/1.4,0,.4),0,1)});turn.push(1);
  const full=p=>/[.?!…]["»)]?$/.test(p.w[p.w.length-1][0])&&!p.open,rate=P.map((p,i)=>bag[i].size/Math.max(1,p.b-p.a)),rs=[...rate].sort((a,b)=>a-b),hi=rs[Math.floor(n*.85)]||1;
  const W=[];
  for(let i=0;i<n;i++){
    const t0=P[i].tk.join(" ");if(P[i].open||P[i].tk.length<3||RLSPO.test(t0))continue;if(i&&!full(P[i-1])&&P[i].gap<.6)continue;
    let T=0,num=0,emo=0,ask=0,dens=0,zz=[],bad=0;
    const h0=dxHook(P[i],Z[i]),h1=P[i+1]?dxHook(P[i+1],Z[i+1]):-3,hook=clamp((Math.max(h0,h1*.7-.3)+1)/6.2,0,1),dep=RLDEP.test(t0)?1:0;
    for(let j=i;j<n;j++){
      const p=P[j],t=p.tk.join(" ");T+=len[j];if(T>max*1.08)break;if(j>i&&p.a-P[j-1].b>25)break;
      if(/\d|%|€|\$/.test(p.txt)||/\b(mil|millon(es)?|doble|triple|mitad)\b/.test(t))num++;emo+=(t.match(RLEMO)||[]).length+(/!/.test(p.txt)?1:0);if(/\?/.test(p.txt))ask++;dens+=clamp(rate[j]/hi,0,1);zz.push(Z[j]);if(RLSPO.test(t)||dxCta(p))bad++;
      if(T<min*.9||!full(p)&&!(P[j+1]?.gap>.8))continue;
      const k=j-i+1,top=zz.slice().sort((a,b)=>b-a).slice(0,Math.ceil(k/3)),c={
        hook,
        solo:clamp(turn[i]*.45+turn[j+1]*.35+(full(p)?.25:0)-dep*.4,0,1),
        emo:clamp(emo/k*1.3+clamp(top.reduce((a,b)=>a+b,0)/top.length,0,1.6)*.35+(ask?.1:0),0,1),
        dens:clamp(dens/k*.75+Math.min(.45,num/k*1.6),0,1),
        end:clamp((RLOUT.test(t)||RLOUT.test(P[j-1]?.tk.join(" ")||"")?.7:0)+(full(p)?.2:0)+turn[j+1]*.3,0,1)};
      const v=100*(c.hook*.3+c.solo*.25+c.emo*.2+c.dens*.15+c.end*.1)-bad*9;W.push({i,j,v,c,num,T});
    }
  }
  W.sort((a,b)=>b.v-a.v);const o=[],want=clamp(Math.round(P.reduce((a,_,i)=>a+len[i],0)/((min+max)/2)/1.6),1,12);
  for(const w of W){if(o.length>=want||o.length>=3&&w.v<38)break;if(o.some(q=>w.i<=q.j&&w.j>=q.i))continue;const B=near(w.i,w.j+1);if(o.some(q=>{const A=near(q.i,q.j+1);let k=0;A.forEach(x=>{if(B.has(x))k++});return k>.75*Math.min(A.size,B.size)}))continue; /* lo mismo contado dos veces */o.push(w)}
  /* el mejor primero; la nota se cuenta de 0 a 100 sobre lo que puede sacar un buen trozo */
  return o.map(w=>{const A=P.slice(w.i,w.j+1),a=A[0],why=[];
    if(/\?/.test(a.txt))why.push("Empieza con una pregunta");else if(w.c.hook>.55)why.push("La primera frase engancha");
    if(w.c.solo>.62)why.push("Se entiende solo");if(w.c.emo>.5)why.push("Se dice con fuerza");if(w.num>1)why.push("Da datos concretos");if(w.c.end>.75)why.push("Cierra la idea");
    return{id:"r"+(VE.uid++),src:id,a:a.ca,b:A[A.length-1].out,sec:w.T,v:Math.round(clamp(w.v,5,99)),title:rlTitle(A),txt:A.map(p=>p.txt).join(" "),why:why.slice(0,3),on:1,ed:null}});
}

/* ---------- 3. Preparar un reel ---------- */
/* un vídeo con varias cámaras se divide en cada cambio de plano, para encuadrar a quien sale en cada uno */
async function rlScenes(){
  const cv=document.createElement("canvas");cv.width=RFW;cv.height=RFH;const g=cv.getContext("2d",{willReadFrequently:true}),gray=el=>{g.drawImage(el,0,0,RFW,RFH);return rfGray(g.getImageData(0,0,RFW,RFH).data)};
  const see=async(id,T)=>{const o=[];let i=0;for await(const f of veGrab(id,T,96)){if(f)o.push({t:T[i],y:gray(f.el)});i++;rlLive()}return o};
  for(const c of VE.clips.slice()){
    if(VE.src[c.src].kind!=="v"||c.outT-c.inT<1)continue;const T=[];for(let t=c.inT+.05;t<c.outT-.05;t+=.4)T.push(t);const F=await see(c.src,T),D=F.map((f,i)=>i?rfDiff(f.y,F[i-1].y):0),md=[...D].sort((a,b)=>a-b)[D.length>>1]||0;
    for(let i=1;i<F.length;i++){if(D[i]<Math.max(22,md*4))continue;const S=[];for(let t=F[i-1].t;t<=F[i].t+.001;t+=1/30)S.push(t);const q=await see(c.src,S);let b=0,at=F[i].t;for(let k=1;k<q.length;k++){const d=rfDiff(q[k].y,q[k-1].y);if(d>b){b=d;at=q[k].t}}
      if(b>D[i]*.5)dxSplit(c.src,at)}
  }
  /* un resto de otra cámara de menos de un tercio de segundo, sin palabras, se vería como un parpadeo */
  const L=VE.clips.filter(c=>clipLen(c)>=.34||(vzVox(c.src)||[]).some(w=>(w[1]+w[2])/2>=c.inT&&(w[1]+w[2])/2<=c.outT));if(L.length)VE.clips=L;
}
async function rlHeads(){ /* la cara de cada plano, y el encuadre centrado en ella */
  let n=0;
  for(const c of VE.clips){
    const s=VE.src[c.src];if(s.kind!=="v"||!s.dxl)continue;const t=(c.inT+c.outT)/2;let h=null;
    try{for await(const f of veGrab(c.src,[t],512))if(f){const m=await veSeg(f.el),q=m&&fxHeadOf(fxClean(m));if(q&&q.w>.025&&q.w<.75){const bot=Math.min(.97,Math.max(q.b,Math.min(q.t+q.w*f.w/f.h*1.12,q.t+(q.b-q.t)*1.65)));h={t,x:q.x,y:(q.t+bot)/2,top:q.t,bot,w:q.w}}}}catch(e){console.warn("cara",e)}
    rlLive();if(!h)continue;s.dxl.head=[...(s.dxl.head||[]).filter(x=>Math.abs(x.t-t)>.05),h];
    if(znOn()){const [,b]=veFitK(c,true),e=(h.top+h.bot)/2,at=z=>50+znAim(c,h,z)[1]+(e-.5)*b*z*100;let z=1;while(z<1.12&&Math.abs(at(z)-ZN.eye)>4)z+=.02;const [x,y]=znAim(c,h,z);Object.assign(c,{scale:r2(z),px:r2(x),py:r2(y)})}
    else{const [x,y]=veFocus(c,h.x,h.y,1);c.px=r2(x);c.py=r2(y)}
    n++;
  }
  return n;
}
/* lo que se está editando se guarda en su reel, o como montaje original */
function rlStash(){const s=veStr(),r=RL.L.find(x=>x.id===RL.cur);if(r){if(r.ed!==s&&r.out){URL.revokeObjectURL(r.out.url);delete r.out}r.ed=s}else RL.base=s}
function rlPut(str){VE.sel=null;VE.t=0;VE.subKeep=null;veRestore(str);VE.hist=[];VE.fut=[]}
async function rlMake(r){
  const o={...DX.opt},dur=VE.dur,say=setInterval(()=>{if(DX.msg)rlSay(RL.pre+DX.msg)},250);
  try{
    Object.assign(VE,{ov:[],texts:[],aud:[],subs:null,subKeep:null,bar:null,cov:null,sel:null,t:0,dur:""});VE.clips=[veNewClip(r.src,{inT:+r.a.toFixed(3),outT:+Math.min(r.b,VE.src[r.src].dur).toFixed(3)})];
    Object.assign(DX.opt,{ord:0,ai:0,bro:0});if(!await dxRun())throw DX.err?{rl:DX.err}:{stop:1};rlLive();
    rlSay(RL.pre+i18Str("Encuadrando a quien habla…"));await rlScenes();await rlHeads();rlLive();
    if(RL.viral){await vxAll();if(VXST.err)throw{rl:VXST.err}}
    else{vzShow();const q=dxTitle(dxLine());if(q){const t=dxTxt(q.text,0,Math.min(2.6,veTotal()),{size:q.text.length<18?110:q.text.length<34?88:72,up:0,anim:"fade",sh:1,ho:1,st:"#000000"});VE.texts.push(t);dxPlace([t])}}
    rlLive();r.ed=veStr();r.sec=veTotal();
  }finally{clearInterval(say);DX.opt=o;VE.dur=dur}
}
async function rlOpen(r){ /* deja este reel en la línea de tiempo; devuelve si ha podido */
  rlStash();const from=RL.cur,back=veStr();
  if(r.ed){RL.cur=r.id;rlPut(r.ed);return true}
  try{await rlMake(r);RL.cur=r.id;VE.hist=[];VE.fut=[];return true}
  catch(e){RL.cur=from;rlPut(back);if(!e?.stop){console.warn("reel",e);RL.err=i18Str(e?.rl||e?.vz||"No se ha podido preparar este reel. Prueba con otro.")}return false}
}
/* ocupa el editor mientras trabaja, para que ningún otro botón se cruce */
async function rlDo(k,fn){
  if(!iaCan()||RL.busy){toast(iaWait());return}if(VE.playing)vePause();RL.busy=k;RL.stop=0;RL.err="";RL.pre="";RL.see="";IA.busy=1;rlRender();
  try{await fn()}catch(e){if(!e?.stop){console.warn("reels",e);if(!e?.rl)vzKill();RL.err=i18Str(e?.rl||e?.vz||"No se ha podido terminar. Vuelve a probar.")}}
  RL.busy="";RL.msg="";IA.busy=0;veSave();rlSave();veRenderAll();veSeek(0);
}
const rlScan=()=>rlDo("scan",async()=>{
  const id=rlSrc();if(!id)return;const s=VE.src[id];if(s.dur<RLMIN)throw{rl:"Este vídeo es corto. Para un solo reel, usa «Del bruto» o «Montar vídeo»."};RL.src=id;
  await rlHear(id);rlSay(i18Str("Eligiendo los mejores trozos…"));await new Promise(r=>setTimeout(r,30));
  const [a,b]=RLEN[RL.len],L=rlFind(id,a,b);if(!L.length)throw{rl:(vzVox(id)||[]).length<20?"No he reconocido voz en este vídeo. Comprueba el idioma y vuelve a buscar.":"No he encontrado trozos que se entiendan solos con esa duración. Prueba con otra."};
  if(RL.cur&&RL.base)rlPut(RL.base);RL.cur="";RL.L.forEach(r=>r.out&&URL.revokeObjectURL(r.out.url));RL.L=L;
});
const rlSlug=t=>dxN2(t).replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"").slice(0,40);
const rlExport=()=>rlDo("exp",async()=>{
  const L=RL.L.filter(r=>r.on);let n=0;
  for(const r of L){
    n++;rlLive();if(RL.cur===r.id)rlStash();if(r.out)continue;RL.pre=`Reel ${n} ${i18Str("de")} ${L.length} · `;RL.now=r.id;rlSay(RL.pre+i18Str("Preparando…"));rlRender();
    if(RL.cur!==r.id&&!await rlOpen(r)){rlLive();r.bad=1;continue}delete r.bad;
    IA.busy=0;let end=0;veExport().catch(()=>{}).finally(()=>{end=1});while(!end||VE.exporting){if(VE.tab==="out")veTab("rls");rlSay(RL.pre+(veEl("ve-exp")?.textContent||""));await new Promise(q=>setTimeout(q,200))}IA.busy=1;rlLive();
    if(!VE.out){r.bad=1;RL.err=veEl("ve-exp")?.textContent||"";continue}
    r.ed=veStr();r.out={blob:VE.out.blob,url:URL.createObjectURL(VE.out.blob),name:`${rlSlug(client(VE.cid)?.name||"reel")}-${RL.L.indexOf(r)+1}-${rlSlug(r.title)}.${VE.out.ext}`};veTab("rls");
  }
  RL.now="";const ok=L.filter(r=>r.out).length;if(ok)toast(`${ok} ${i18Str(ok===1?"reel listo para descargar":"reels listos para descargar")}`);
}).finally(()=>{RL.now=""});
async function rlDown(L){
  const F=L.map(r=>new File([r.out.blob],r.out.name,{type:r.out.blob.type}));
  if(F.length>1&&matchMedia("(pointer:coarse)").matches&&navigator.canShare?.({files:F})){try{await navigator.share({files:F});return}catch(e){if(e?.name==="AbortError")return}}
  for(const r of L){await downloads.save({filename:r.out.name,data:r.out.blob});if(L.length>1)await new Promise(q=>setTimeout(q,600))}
}

/* ---------- 4. Guardar y recuperar ---------- */
const rlSave=()=>{if(VE.restoring)return;vdbDo("state","readwrite",o=>RL.L.length?o.put({L:RL.L.map(({out,bad,...r})=>r),src:RL.src,cur:RL.cur,base:RL.base,len:RL.len,viral:RL.viral},"reels"):o.delete("reels")).catch(()=>{})};
const rlReset=()=>{RL.stop=1;RL.L.forEach(r=>r.out&&URL.revokeObjectURL(r.out.url));Object.assign(RL,{L:[],src:"",cur:"",base:"",err:"",see:""})};
const veLoadProjectRl=veLoadProject;
veLoadProject=async function(){await veLoadProjectRl();try{const d=await vdbDo("state","readonly",o=>o.get("reels"));if(d?.L){Object.assign(RL,d);RL.L=d.L.filter(r=>VE.src[r.src]);if(!RL.L.some(r=>r.id===RL.cur))RL.cur="";rlRender()}}catch(e){}};
const veNewRl=veNew;veNew=function(){rlReset();return veNewRl()};

/* ---------- 5. Panel ---------- */
VTABS.splice(VTABS.findIndex(t=>t[0]==="viral"),0,["rls","Varios reels"]);
SXG.find(g=>g[0]==="magic")[2].splice(1,0,["rls","Varios reels"]);
const veTabRl=veTab;
veTab=function(k){
  if(!veEl("ve-rls")){const b=document.querySelector("#veRoot .ved-b");if(b){const d=document.createElement("div");d.dataset.pane="rls";d.id="ve-rls";d.hidden=true;b.append(d)}}
  veTabRl(k);if(k==="rls"&&VE.tab==="rls")rlRender();
};
function rlRender(){
  const b=veEl("ve-rls");if(!b||b.hidden)return;const id=rlSrc(),s=VE.src[id],V=rlVids(),box=b.closest(".ved-b"),y=box?.scrollTop,sel=RL.L.filter(r=>r.on),out=RL.L.filter(r=>r.out),dis=RL.busy||VE.exporting?"disabled":"",op=(v,c,l)=>`<option value="${esc(v)}" ${v===c?"selected":""}>${l}</option>`;
  const wait=RL.busy?`<div class="rl-w"><p class="note" id="rl-msg" role="status">${esc(RL.msg)}</p>${RL.busy==="scan"?`<p class="note">${i18Str("Puede tardar tanto como dura el vídeo. Deja esta pestaña abierta.")}</p>`:""}<div class="row">${RL.half===1?`<button class="btn sm" data-a="ve" data-k="rlHalf">${i18Str("Usar lo escuchado hasta ahora")}</button>`:""}<button class="btn sm" data-a="ve" data-k="rlStop">${i18Str("Cancelar")}</button></div></div>`:"";
  const card=(r,i)=>`<div class="rl-c${RL.cur===r.id?" on":""}"><label class="rl-h"><input type="checkbox" data-rl="on" data-i="${r.id}" ${r.on?"checked":""} ${dis}><b data-noi18n>${i+1}. ${esc(r.title)}</b><span class="rl-v" title="${i18Str("Nota orientativa")}" data-noi18n>${r.v}</span></label>
    <p class="note"><span data-noi18n>${rlT(r.a)} · ${Math.round(r.sec)} s</span>${r.why.map(w=>` · ${i18Str(w)}`).join("")}</p>
    ${RL.see===r.id?`<video class="rl-p" src="${esc(VE.src[r.src].url)}" controls playsinline data-s="${r.a}" data-e="${r.b}"></video><p class="rl-x" data-noi18n>${esc(r.txt)}</p>`:""}
    ${r.bad?`<p class="note" style="color:var(--bad)">${i18Str("Este no se ha podido hacer.")}</p>`:""}
    <div class="row"><button class="btn sm" data-a="ve" data-k="rlSee" data-i="${r.id}" aria-expanded="${RL.see===r.id}" ${dis}>${i18Str(RL.see===r.id?"Cerrar":"Ver")}</button>${RL.cur===r.id?`<span class="note">${i18Str("Es el que tienes abierto")}</span>`:`<button class="btn sm" data-a="ve" data-k="rlEdit" data-i="${r.id}" ${dis}>${i18Str(r.ed?"Abrir":"Preparar y abrir")}</button>`}${r.out?`<button class="btn sm pri" data-a="ve" data-k="rlDl" data-i="${r.id}">${i18Str("Descargar")}</button>`:""}</div></div>`;
  b.innerHTML=`<p class="note" style="margin:0 0 10px">${i18Str("Sube una entrevista, un pódcast o una charla. El editor la escucha y te propone los trozos que mejor funcionan como reel.")}</p>
  ${!id?`<button class="btn pri" data-a="ve" data-k="import">${i18Str("Añadir el vídeo")}</button>`:RL.busy?wait:`
  ${V.length>1?`<label class="vf"><span>${i18Str("Vídeo")}</span><select data-rl="src">${V.map(v=>op(v,id,`${esc(VE.src[v].name)} · ${rlT(VE.src[v].dur)}`)).join("")}</select></label>`:`<p class="note"><b data-noi18n>${esc(s.name)}</b> <span data-noi18n>· ${rlT(s.dur)}</span></p>`}
  <div class="ve-g2"><label class="vf"><span>${i18Str("Duración de cada reel")}</span><select data-rl="len">${Object.entries(RLEN).map(([k,v])=>op(k,RL.len,v[2])).join("")}</select></label><label class="vf"><span>${i18Str("Idioma que se habla")}</span><select data-rl="lang">${op("es",vzLang(),"Español")}${op("ca",vzLang(),"Català")}${op("en",vzLang(),"English")}</select></label></div>
  <button class="btn${RL.L.length?"":" pri"} dx-go" data-a="ve" data-k="rlScan" ${dis}>${i18Str(VE.vox?.part?.[id]?"Seguir escuchando y buscar":RL.L.length?"Volver a buscar":"Buscar los mejores trozos")}</button>`}
  ${RL.err?`<p class="note" role="alert" style="color:var(--bad)">${esc(RL.err)}</p>`:""}
  ${RL.L.length?`<h3>${RL.L.length} ${i18Str(RL.L.length===1?"trozo encontrado":"trozos encontrados")}</h3><p class="note" style="margin:0 0 8px">${i18Str("El primero es el que mejor pinta tiene. La nota es orientativa: míralos antes de elegir.")}</p>
  <label class="vck"><input type="checkbox" data-rl="viral" ${RL.viral?"checked":""} ${dis}> <span>${i18Str("Añadir también titulares, zooms y sonidos (modo viral)")}</span></label>
  <div class="rl-l">${RL.L.map(card).join("")}</div>
  ${RL.busy?"":`<button class="btn pri dx-go" data-a="ve" data-k="rlExp" ${sel.some(r=>!r.out)?"":"disabled"}>${i18Str("Exportar los elegidos")} (${sel.length})</button>${out.length>1?`<button class="btn dx-go" data-a="ve" data-k="rlAll">${i18Str("Descargar todos")} (${out.length})</button>`:""}${RL.cur?`<button class="btn ghost dx-go" data-a="ve" data-k="rlBase">${i18Str("Volver al vídeo entero")}</button>`:""}`}`:""}`;
  b.querySelectorAll("[data-rl]").forEach(e=>e.addEventListener("change",ev=>{ev.stopPropagation();const k=e.dataset.rl;
    if(k==="on")RL.L.find(r=>r.id===e.dataset.i).on=e.checked?1:0;else if(k==="lang"){VE.vlang=VZ.lang=e.value;veSave()}else if(k==="viral")RL.viral=e.checked?1:0;else RL[k]=e.value;rlSave();rlRender()}));
  const v=b.querySelector(".rl-p");if(v){const a=Number(v.dataset.s),e=Number(v.dataset.e);v.onloadedmetadata=()=>{v.currentTime=a;v.play().catch(()=>{})};v.ontimeupdate=()=>{if(v.currentTime>=e&&!v.paused){v.pause();v.currentTime=a}}}
  if(y&&box)box.scrollTop=y;
}
const veActRl=veAct;
veAct=function(k,el){
  if(k==="srcDel"&&!RL.busy){const d=el.dataset.id;if(RL.L.some(r=>r.src===d)){rlReset();rlSave()}}
  if(!/^rl[A-Z]/.test(k||"")){if(RL.busy&&!["tab","sxGrp","sxClose","play","safe"].includes(k)){toast(i18Str("Estoy con los reels. Espera a que termine o pulsa Cancelar."));return}return veActRl(k,el)}
  const r=RL.L.find(x=>x.id===el?.dataset?.i);
  switch(k){
    case "rlHome":if(!rlVids().length){toast(i18Str("Añade antes el vídeo largo."));veEl("ve-file").click();return}VE.sel=null;VE.tab="rls";veGo(3);veTab("rls");if(!RL.L.length)rlScan();return;
    case "rlScan":rlScan();return;
    case "rlHalf":RL.half=2;rlSay(i18Str("Termino esta frase y busco…"));return;
    case "rlStop":RL.stop=1;DX.stop=1;if(VE.exporting)VE.stop=true;if(RL.busy==="scan"){vzKill();VZ.no?.({stop:1})}rlSay(i18Str("Cancelando…"));return;
    case "rlSee":RL.see=RL.see===r?.id?"":r?.id||"";if(VE.playing)vePause();rlRender();return;
    case "rlEdit":if(r)rlDo("open",()=>rlOpen(r));return;
    case "rlBase":rlDo("open",async()=>{rlStash();RL.cur="";rlPut(RL.base)});return;
    case "rlExp":rlExport();return;
    case "rlDl":if(r?.out)rlDown([r]);return;
    case "rlAll":rlDown(RL.L.filter(x=>x.out));return;
  }
};
const veInitRl=veInit;
veInit=function(root){veInitRl(root);const a=root.querySelector("#sx-alt .sx-raw");if(a){const b=document.createElement("button");b.className="sx-altb full";b.dataset.a="ve";b.dataset.k="rlHome";b.innerHTML=`${sxI("cutL")}<span><b>Sacar varios reels de un vídeo largo</b><small>Entrevistas, pódcasts o charlas: elige los mejores trozos</small></span>`;a.after(b)}};
IAR.unshift([/\b(varios|varias|muchos|\d+|dos|tres|cuatro|cinco) (reels|shorts|clips cortos|videos cortos)\b/,()=>"!eso se hace en Mágico > Varios reels: busca los mejores trozos y exporta cada uno"]);

for(const [k,v] of Object.entries({
"Varios reels":["Diversos reels","Several reels"],"Sacar varios reels de un vídeo largo":["Treure diversos reels d'un vídeo llarg","Get several reels from a long video"],"Entrevistas, pódcasts o charlas: elige los mejores trozos":["Entrevistes, pòdcasts o xerrades: tria els millors trossos","Interviews, podcasts or talks: pick the best parts"],
"Escuchando":["Escoltant","Listening"],"de":["de","of"],"quedan unos":["queden uns","about"],"Usar lo escuchado hasta ahora":["Fer servir el que s'ha escoltat fins ara","Use what has been heard so far"],"Puede tardar tanto como dura el vídeo. Deja esta pestaña abierta.":["Pot trigar tant com dura el vídeo. Deixa aquesta pestanya oberta.","It can take as long as the video itself. Keep this tab open."],
"Sube una entrevista, un pódcast o una charla. El editor la escucha y te propone los trozos que mejor funcionan como reel.":["Puja una entrevista, un pòdcast o una xerrada. L'editor l'escolta i et proposa els trossos que millor funcionen com a reel.","Upload an interview, podcast or talk. The editor listens and suggests the parts that work best as reels."],
"Añadir el vídeo":["Afegir el vídeo","Add the video"],"Duración de cada reel":["Durada de cada reel","Length of each reel"],"Buscar los mejores trozos":["Buscar els millors trossos","Find the best parts"],"Volver a buscar":["Tornar a buscar","Search again"],"Seguir escuchando y buscar":["Seguir escoltant i buscar","Keep listening and search"],"Eligiendo los mejores trozos…":["Triant els millors trossos…","Choosing the best parts…"],
"trozo encontrado":["tros trobat","part found"],"trozos encontrados":["trossos trobats","parts found"],"El primero es el que mejor pinta tiene. La nota es orientativa: míralos antes de elegir.":["El primer és el que fa més bona pinta. La nota és orientativa: mira'ls abans de triar.","The first one looks the most promising. The score is a guide: watch them before choosing."],"Añadir también titulares, zooms y sonidos (modo viral)":["Afegir també titulars, zooms i sons (mode viral)","Also add headlines, zooms and sounds (viral mode)"],
"Nota orientativa":["Nota orientativa","Guide score"],"Preparar y abrir":["Preparar i obrir","Prepare and open"],"Abrir":["Obrir","Open"],"Ver":["Veure","Watch"],"Es el que tienes abierto":["És el que tens obert","This one is open"],"Exportar los elegidos":["Exportar els triats","Export selected"],"Descargar todos":["Descarregar-los tots","Download all"],"Volver al vídeo entero":["Tornar al vídeo sencer","Back to the full video"],
"Empieza con una pregunta":["Comença amb una pregunta","Opens with a question"],"La primera frase engancha":["La primera frase enganxa","Strong first line"],"Se entiende solo":["S'entén sol","Makes sense on its own"],"Se dice con fuerza":["Es diu amb força","Said with energy"],"Da datos concretos":["Dona dades concretes","Gives concrete facts"],"Cierra la idea":["Tanca la idea","Wraps up the idea"],
"reel listo para descargar":["reel a punt per descarregar","reel ready to download"],"reels listos para descargar":["reels a punt per descarregar","reels ready to download"],"Encuadrando a quien habla…":["Enquadrant qui parla…","Framing the speaker…"],"Este no se ha podido hacer.":["Aquest no s'ha pogut fer.","This one could not be made."]}))if(!I18N[k])I18N[k]=v;
