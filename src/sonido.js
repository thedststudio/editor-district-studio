/* Voz limpia: quitar el ruido de fondo y dejar todos los clips al mismo volumen, listo para redes.
   En cada clip, capa o sonido:  cl = cuánto ruido se quita (0 a 1)   lv = subida general para llegar al volumen de Instagram y TikTok.
   Lo que se oye al dar a reproducir y lo que se exporta pasan por el mismo filtro (src/rnnoise.js). */
const SN={by:0,busy:0,msg:"",err:"",m:{},wasm:null,ready:0};
const SNL=-14,SNV=[["0","No quitar"],[".6","Suave"],[".85","Normal"],["1","Fuerte"]];
const snAll=()=>[...VE.clips,...VE.ov,...VE.aud.filter(a=>a.kind==="voice")].filter(c=>{const s=VE.src[c.src];return s&&s.kind!=="i"});
const snLv=()=>Math.max(0,...VE.clips.map(c=>c.lv||0));
function snLoad(){return SN.wasm||(SN.wasm=fetch("vendor/rnnoise.wasm").then(r=>{if(!r.ok)throw new Error("rnnoise "+r.status);return r.arrayBuffer()}).catch(e=>{SN.wasm=null;throw e}))}
async function snNode(){
  if(SN.ready||SN.adding||SN.bad>1||!VE.ac)return;SN.adding=1;
  try{SN.bytes=await snLoad();await VE.ac.audioWorklet.addModule("src/rnnoise.js");SN.ready=1}
  catch(e){SN.bad=(SN.bad||0)+1;if(SN.bad>1)toast(i18Str("Aquí no puedo dejarte oír la voz limpia, pero al exportar sí se quita el ruido."))}
  SN.adding=0;
}

/* ---------- 1. Al exportar ---------- */
const snRest=()=>new Promise(r=>setTimeout(r));
async function snTo48(ch,sr){const oc=new OfflineAudioContext(2,Math.max(1,Math.ceil(ch[0].length*48000/sr)),48000),b=oc.createBuffer(2,ch[0].length,sr),n=oc.createBufferSource();ch.forEach((d,i)=>b.copyToChannel(d,i));n.buffer=b;n.connect(oc.destination);n.start();const o=await oc.startRendering();return[0,1].map(i=>o.getChannelData(i))}
/* quita el ruido y descarta los primeros «skip» segundos, que solo sirven para que el filtro conozca el ruido.
   voz = parte del tiempo en la que se oye a alguien; seg = qué parte de eso es seguro; baja = energía que se pierde (dB) */
async function snClean(q,k,skip){
  const w=await snLoad(),N=RnVoz.N;let ch=q.ch;if(q.sr!==48000)ch=await snTo48(ch,q.sr);
  const n=ch[0].length,at=Math.round(skip*48000);let same=true;for(let i=0;i<n;i+=7)if(ch[0][i]!==ch[1][i]){same=false;break}
  let v=0,v9=0,f=0,e0=0,e1=0;const out=[],E=b=>{let e=0;for(const x of b)e+=x*x;return e};
  for(const d of same?[ch[0]]:ch){
    const r=new RnVoz(w),o=new Float32Array(Math.max(0,n-at)),b=new Float32Array(N);
    for(let i=0;i<n+N;i+=N){for(let j=0;j<N;j++)b[j]=i+j<n?d[i+j]:0;if(i>=at&&i<n)e0+=E(b);const p=r.run(b,k);if(i>=at&&i<n){f++;if(p>.6)v++;if(p>.9)v9++}if(i>at)e1+=E(b);
      for(let j=0,t=i-N-at;j<N;j++,t++)if(t>=0&&t<o.length)o[t]=b[j];
      if(i%(N*1500)===0&&i){await snRest();if(VE.stop&&VE.exporting){r.end();throw{stop:1}}}}
    r.end();out.push(o);
  }
  return{sr:48000,ch:same?[out[0],out[0]]:out,voz:f?v/f:0,seg:v?v9/v:0,baja:10*Math.log10((e1+1e-9)/(e0+1e-9))};
}
async function snPcm(id,a,b,k){if(!(k>0))return vePcm(id,a,b);const p=Math.min(1.5,a),q=await vePcm(id,a-p,b);return q&&snClean(q,k,p)}

/* ---------- 2. Volumen como lo mide Instagram (LUFS, norma BS.1770) ---------- */
function snKw(sr){ /* los dos filtros que imitan el oído */
  const bq=(b0,b1,b2,a0,a1,a2)=>[b0/a0,b1/a0,b2/a0,a1/a0,a2/a0];
  let K=Math.tan(Math.PI*1681.974450955533/sr),Q=.7071752369554196,V=10**(3.999843853973347/20),W=V**.4996667741545416;
  const s=bq(V+W*K/Q+K*K,2*(K*K-V),V-W*K/Q+K*K,1+K/Q+K*K,2*(K*K-1),1-K/Q+K*K);
  K=Math.tan(Math.PI*38.13547087602444/sr);Q=.5003270373238773;const h=bq(1+K/Q+K*K,-2*(1+K/Q+K*K),1+K/Q+K*K,1+K/Q+K*K,2*(K*K-1),1-K/Q+K*K);h[0]=1;h[1]=-2;h[2]=1;
  return[s,h];
}
/* energía cada 0,1 s ya filtrada; con varios trozos se van juntando */
function snPow(ch,sr){
  const H=Math.round(sr*.1),n=Math.floor(ch[0].length/H),P=new Float64Array(n),F=snKw(sr);
  for(const d of ch){let x1=0,x2=0,y1=0,y2=0,z1=0,z2=0;const [a,b]=F;
    for(let i=0;i<n;i++){let e=0;for(let j=i*H,t=j+H;j<t;j++){const x=d[j],y=a[0]*x+a[1]*x1+a[2]*x2-a[3]*y1-a[4]*y2,z=y-2*y1+y2-b[3]*z1-b[4]*z2;x2=x1;x1=x;y2=y1;y1=y;z2=z1;z1=z;e+=z*z}P[i]+=e/H}}
  return P;
}
function snLufs(P){
  const B=[];for(let i=0;i+4<=P.length;i++)B.push((P[i]+P[i+1]+P[i+2]+P[i+3])/4);if(!B.length)return-99;
  const L=e=>-.691+10*Math.log10(e+1e-12),avg=A=>A.reduce((a,b)=>a+b,0)/A.length;let A=B.filter(e=>L(e)>-70);if(!A.length)return-99;const t=L(avg(A))-10;A=A.filter(e=>L(e)>t);return A.length?L(avg(A)):-99;
}
/* sube el volumen sin que nada llegue a romperse: se adelanta 5 ms a cada golpe */
function snLimit(ch,gain,sr,top){
  const A=ch[0],B=ch[1],n=A.length,L=Math.round(sr*.005),q=new Float64Array(L),dqI=new Int32Array(L+2),dqV=new Float64Array(L+2),rel=1-Math.exp(-1/(sr*.12));let h=0,t=0,r=1,sum=L;q.fill(1);const M=L+2;
  const put=i=>{const p=i<n?Math.max(Math.abs(A[i]),Math.abs(B[i]))*gain:0,v=p>top?top/p:1;while(t>h&&dqV[(t-1)%M]>=v)t--;dqI[t%M]=i;dqV[t%M]=v;t++};
  for(let i=0;i<L-1;i++)put(i);
  for(let i=0;i<n;i++){put(i+L-1);while(dqI[h%M]<i)h++;const m=dqV[h%M];r=m<r?m:r+(m-r)*rel;const s=i%L;sum+=r-q[s];q[s]=r;const g=gain*Math.min(1,sum/L);A[i]*=g;B[i]*=g}
}
function snMaster(o){
  const ch=[0,1].map(i=>o.getChannelData(i));let l=snLufs(snPow(ch,o.sampleRate));if(l<-60)return;
  for(let i=0;i<2;i++){const g=10**(Math.min(20,SNL-l)/20);if(i&&g<1.06)break;snLimit(ch,g,o.sampleRate,.84);l=snLufs(snPow(ch,o.sampleRate))}
}
/* la misma mezcla del editor, con el ruido quitado y el volumen final ajustado */
veMix=async function(T){
  const R=48000,oc=new OfflineAudioContext(2,Math.max(1,Math.ceil(T*R)),R);let any=false;
  const put=async(c,st,L,env)=>{
    if(!(c.vol>0))return;L=Math.min(L,T-st);if(L<=.02)return;const s=VE.src[c.src],loop=s.kind==="a"&&c.outT>s.dur+.05,end=clipSrc(c,L);
    let q=await snPcm(c.src,loop?0:c.inT,loop?s.dur:Math.min(end+.1,s.dur),c.cl);if(!q)return;any=true;
    let ch=q.ch;if(loop){const n=Math.ceil((end-c.inT)*q.sr),of=Math.floor(c.inT*q.sr);ch=ch.map(d=>{const o=new Float32Array(n),l=Math.max(1,Math.floor(s.dur*q.sr));for(let i=0;i<n;i++)o[i]=d[(i+of)%l];return o})}
    if(c.cv||Math.abs(c.speed-1)>.001)ch=veStretch(ch,q.sr,t=>clipSrc(c,t)-c.inT,L);
    const b=oc.createBuffer(2,Math.max(1,Math.min(ch[0].length,Math.ceil(L*q.sr))),q.sr);ch.forEach((d,i)=>b.copyToChannel(d.subarray(0,b.length),i));
    const n=oc.createBufferSource(),g=oc.createGain(),K=Math.max(2,Math.ceil(L*60)),cu=new Float32Array(K);for(let i=0;i<K;i++){const r=L*i/(K-1);cu[i]=c.vol*env(r)}
    n.buffer=b;n.connect(g);g.connect(oc.destination);g.gain.setValueCurveAtTime(cu,st,L);n.start(st);
  };
  const ed=(r,L)=>Math.min(1,r/.008,Math.max(0,L-r)/.008);let x=0;
  for(let i=0;i<VE.clips.length;i++){const c=VE.clips[i],L=clipLen(c),a=veTrD(i),b=i+1<VE.clips.length?veTrD(i+1):0;await put(c,x,L+b,r=>veFade(c,Math.min(r,L),L)*(a&&r<a?r/a:1)*(b&&r>L?1-(r-L)/b:1)*(a||b?1:ed(r,L)));x+=L}
  for(const v of VE.ov){const L=clipLen(v);await put(v,v.start,L,r=>veFade(v,r,L)*ed(r,L))}
  for(const v of VE.aud){const L=clipLen(v);await put(v,v.start,L,r=>veFade(v,r,L)*veDuck(v,v.start+r)*ed(r,Math.min(L,T-v.start)))}
  if(!any)return null;const o=await oc.startRendering();if(snLv())snMaster(o);
  let pk=0;for(let c=0;c<2;c++)for(const v of o.getChannelData(c))if(Math.abs(v)>pk)pk=Math.abs(v);if(pk>.98){const k=.98/pk;for(let c=0;c<2;c++){const d=o.getChannelData(c);for(let i=0;i<d.length;i++)d[i]*=k}}
  return o;
};

/* ---------- 3. Al reproducir ---------- */
function snBus(){ /* subida general con un freno para que no distorsione */
  if(!SN.in){const A=VE.ac,g=SN.in=A.createGain(),c=SN.co=A.createDynamicsCompressor();c.threshold.value=-3;c.knee.value=0;c.ratio.value=20;c.attack.value=.002;c.release.value=.12;g.connect(VE.master);SN.lim=0}
  const v=SN.by?0:snLv(),on=v?1:0;if(SN.lim!==on){SN.lim=on;SN.in.disconnect();if(on){SN.in.connect(SN.co);SN.co.connect(VE.master)}else{SN.co.disconnect();SN.in.connect(VE.master)}}
  SN.in.gain.value=v||1;return SN.in;
}
const veRun1Sn=veRun1;
veRun1=function(p,id,s,rate,vol,playing){
  if(playing&&VE.ac){
    const c=VE.clips.find(x=>x.id===id)||VE.ov.find(x=>x.id===id)||VE.aud.find(x=>x.id===id),k=SN.by?0:c?.cl||0,bus=snBus();
    if(!p.g){const v=p.v;p.mn=v._mn||(v._mn=VE.ac.createMediaElementSource(v));p.mn.disconnect();p.g=VE.ac.createGain();p.g.gain.value=0;p.mn.connect(p.g);p.g.connect(bus)}
    if(k>0&&!p.rn){if(!SN.ready)snNode();else try{p.rn=new AudioWorkletNode(VE.ac,"rn-voz",{numberOfInputs:1,numberOfOutputs:1,outputChannelCount:[2],processorOptions:{wasm:SN.bytes}});p.mn.disconnect();p.mn.connect(p.rn);p.rn.connect(p.g)}catch(e){SN.ready=0;SN.bad=2}}
    if(p.rn){const q=p.rn.parameters.get("k");if(q.value!==k)q.value=k}
    if(SN.by&&c?.v0!=null&&c.vol>0)vol*=c.v0/c.vol;
  }
  return veRun1Sn(p,id,s,rate,vol,playing);
};
const snOff=p=>{if(p?.rn){try{p.rn.port.postMessage(0);p.rn.disconnect()}catch(e){}p.rn=null}};
const veKillPlSn=veKillPl;
veKillPl=function(key){snOff(VE.pl[key]);return veKillPlSn(key)};
const veSyncSn=veSync;
veSync=function(playing){const was={...VE.apl};veSyncSn(playing);for(const k in was)if(!VE.apl[k])snOff(was[k])};

/* ---------- 4. Decidir qué hacer con cada clip ---------- */
const snKey=c=>[c.src,c.inT,c.outT].join();
/* escucha hasta 40 s de cada clip, repartidos: si habla alguien y a qué volumen.
   La música también engaña al detector de voz, pero en ella duda más y el filtro se lleva mucha más energía */
async function snHear(c){
  const key=snKey(c),C=SN.h||(SN.h=new Map());if(C.has(key))return C.get(key);
  const a=c.inT,b=Math.min(c.outT,VE.src[c.src].dur),W=b-a<=40?[[a,b]]:[...Array(8)].map((_,i)=>{const s=a+(b-a-5)*i/7;return[s,s+5]}),P=[];let v=0,g=0,d=0,t=0;
  for(const [x,y] of W){const q=await vePcm(c.src,x,y);if(!q)continue;const z=await snClean(q,.85,0),w=y-x;v+=z.voz*w;g+=z.seg*z.voz*w;d+=z.baja*w;t+=w;P.push(...snPow(z.ch,z.sr))}
  if(!t){const o={voz:0,sec:0,l:-99,no:1};C.set(key,o);return o}
  const X=vzVox(c.src),said=Array.isArray(X)?X.filter(p=>p[1]<b&&p[2]>a).length:-1,seg=v?g/v:0,talk=said>=0?said>1:v/t>=.08&&d/t>-9&&!(seg<.87&&d/t<-3.6);
  const o={voz:talk?1:0,sec:v,l:snLufs(P)};C.set(key,o);return o;
}
const snMed=a=>{const s=[...a].sort((x,y)=>x-y);return s[s.length>>1]};
/* k: ruido a quitar (null = dejarlo como está)   lv: 1 iguala el volumen, 0 lo devuelve, null no lo toca */
async function snDo({k=null,lv=null}){
  const A=snAll().filter(c=>c.vol>0||c.v0>0);if(!A.length)return"!no hay ningún clip con sonido";
  const say=t=>{SN.msg=t;const n=veEl("sn-msg");if(n)n.textContent=t};
  const need=k>0||lv,R=new Map();let i=0;
  if(need)for(const c of A){say(`${i18Str("Escuchando los clips")} ${++i} ${i18Str("de")} ${A.length}…`);await snRest();try{R.set(c.id,await snHear(c))}catch(e){try{console.warn("sonido",e)}catch(_){}}}
  if(need&&![...R.values()].some(x=>!x.no))return"!no he podido leer el sonido de estos vídeos";
  const V=A.filter(c=>R.get(c.id)?.voz),done=[];if(need&&!V.length)return"!no oigo a nadie hablar en estos clips. Si es música o ambiente, quitar el ruido lo estropearía";
  if(k!==null){
    if(k>0){V.forEach(c=>c.cl=k);A.filter(c=>!V.includes(c)).forEach(c=>c.cl=0);const n=V.length;done.push(`${i18Str("ruido de fondo quitado")} (${n} ${i18Str(n===1?"clip":"clips")})`)}
    else{A.forEach(c=>c.cl=0);done.push(i18Str("sonido sin limpiar"))}
  }
  if(lv===0){A.forEach(c=>{if(c.v0!=null)c.vol=c.v0;delete c.v0});VE.clips.forEach(c=>delete c.lv);done.push(i18Str("volumen como estaba"))}
  if(lv){
    /* los trozos muy cortos se guían por el resto del mismo archivo */
    const by={};V.forEach(c=>{const r=R.get(c.id);if(r.sec>=1&&r.l>-60)(by[c.src]=by[c.src]||[]).push(r.l)});
    const L=V.map(c=>{const r=R.get(c.id);return[c,r.sec>=1&&r.l>-60?r.l:by[c.src]?snMed(by[c.src]):r.l]}).filter(x=>x[1]>-60);
    if(!L.length)return"!la voz está demasiado baja para igualarla";
    const md=snMed(L.map(x=>x[1])),lo=Math.min(...L.map(x=>x[1]).filter(l=>l>md-24)),to=Math.min(md,lo+6);let up=0;
    L.forEach(([c,l])=>{if(c.v0==null)c.v0=c.vol;c.vol=Math.round(clamp(10**((to-l)/20),.05,2)*100)/100});up=Math.max(...L.map(x=>x[1]))-Math.min(...L.map(x=>x[1]));
    const g=Math.round(clamp(10**((SNL-to)/20),.2,10)*100)/100;VE.clips.forEach(c=>c.lv=g);
    done.push(up>1.5?i18Str("todos los clips suenan igual de fuerte"):i18Str("volumen ajustado para redes"));
  }
  return done.join(" y ");
}
async function snRun(o){
  if(SN.busy)return;if(!iaCan()){toast(iaWait());return}if(!snAll().length){toast(i18Str("Añade antes un vídeo con sonido."));return}
  const s=veStr();SN.busy=1;SN.err="";VE.jobB=true;if(VE.playing)vePause();snRender();let r;
  try{r=await snDo(o)}catch(e){r="!"+(e?.message||e)}finally{SN.busy=0;VE.jobB=false}
  if(r[0]==="!"){SN.err=i18Str(r.slice(1));SN.msg="";SN.err=SN.err[0].toUpperCase()+SN.err.slice(1)+"."}
  else{SN.msg=r[0].toUpperCase()+r.slice(1)+".";SN.by=0;if(veStr()!==s){vePush(s);veRenderAll();veSave()}}
  snRender();
}
/* si el montaje se rehace desde cero, los clips del mismo archivo siguen limpios */
const veSaveSn=veSave;
veSave=function(){const A=[...VE.clips,...VE.ov];if(!A.length)SN.m={};A.forEach(c=>{if(c.cl!=null)SN.m[c.src]=c.cl});return veSaveSn()};
const dxVolSn=dxVol;
dxVol=function(){VE.clips.forEach(c=>{if(c.cl==null&&SN.m[c.src])c.cl=SN.m[c.src]});return dxVolSn()};
const veSplitLv=()=>{const g=snLv();if(g&&VE.clips.some(c=>!c.lv))VE.clips.forEach(c=>c.lv=g)};

/* ---------- 5. Panel «Voz limpia» ---------- */
function snRender(){
  const b=veEl("ve-snd");if(!b)return;const A=snAll(),k=A.map(c=>c.cl||0),mx=k.length?Math.max(...k):0,cur=SNV.find(([x])=>Math.abs(x-mx)<.02)?.[0],lv=snLv(),dis=SN.busy||!A.length?"disabled":"",f=b.contains(document.activeElement)?document.activeElement.dataset:null;
  b.innerHTML=`<p class="note" style="margin:0 0 10px">${i18Str("Para vídeos donde alguien habla: quita el ruido de la calle, del aire o de la sala y deja todos los clips al volumen habitual en Instagram y TikTok.")}</p>
  <button class="btn pri dx-go" data-a="ve" data-k="snAuto" ${dis}>${i18Str("Mejorar la voz")}</button>
  <p class="note" id="sn-msg" role="status" ${SN.err?`hidden`:""}>${esc(SN.msg)}</p>${SN.err?`<p class="note" role="alert" style="color:var(--bad)">${esc(SN.err)}</p>`:""}
  ${A.length?`<h3>${i18Str("Ruido de fondo")}</h3><div class="vchips">${SNV.map(([x,l])=>`<button class="vchip${cur===x?" on":""}" aria-pressed="${cur===x}" data-a="ve" data-k="snK" data-i="${x}" ${dis}>${i18Str(l)}</button>`).join("")}</div>
  <h3>${i18Str("Volumen")}</h3><div class="vchips">${[["1","Igualado para redes"],["0","Como estaba"]].map(([x,l])=>`<button class="vchip${!!lv===(x==="1")?" on":""}" aria-pressed="${!!lv===(x==="1")}" data-a="ve" data-k="snLv" data-i="${x}" ${dis}>${i18Str(l)}</button>`).join("")}</div>
  ${mx||lv?`<label class="vck" style="margin-top:12px"><input type="checkbox" id="sn-by" ${SN.by?"checked":""}> <span>${i18Str("Escuchar cómo sonaba antes")}</span></label><p class="note" style="margin:4px 0 0">${i18Str("Es solo para comparar: el vídeo se exporta siempre con la voz mejorada.")}</p>`:""}
  <p class="note" style="margin-top:12px">${i18Str("Para cambiarlo en un solo clip, tócalo y entra en Volumen.")}</p>`:`<p class="note">${i18Str("Añade antes un vídeo con sonido.")}</p>`}`;
  const y=veEl("sn-by");if(y)y.addEventListener("change",e=>{e.stopPropagation();SN.by=y.checked?1:0});
  if(f?.k)b.querySelector(`[data-k="${f.k}"]${f.i!=null?`[data-i="${f.i}"]`:""}`)?.focus({preventScroll:true});
}
VTABS.splice(VTABS.findIndex(t=>t[0]==="aud"),0,["snd","Voz limpia"]);
SXG.find(g=>g[0]==="aud")[2].push(["snd","Voz limpia"]);
const veTabSn=veTab;
veTab=function(k){
  if(!veEl("ve-snd")){const b=document.querySelector("#veRoot .ved-b");if(b){const d=document.createElement("div");d.dataset.pane="snd";d.id="ve-snd";d.hidden=true;b.append(d)}}
  veTabSn(k);if(k==="snd")snRender();
};
const veRenderAllSn=veRenderAll;
veRenderAll=function(){veSplitLv();veRenderAllSn();if(VE.tab==="snd"&&!SN.busy)snRender()};
const veActSn=veAct;
veAct=function(k,el){
  if(SN.busy&&!["tab","sxGrp","sxClose","safe"].includes(k)){toast(i18Str("Estoy con el sonido. Espera a que termine."));return}
  switch(k){
    case "snAuto":snRun({k:.85,lv:1});return;
    case "snK":snRun({k:Number(el.dataset.i)});return;
    case "snLv":snRun({lv:Number(el.dataset.i)});return;
  }
  return veActSn(k,el);
};
/* en cada clip, junto al volumen */
const veRenderInspSn=veRenderInsp;
veRenderInsp=function(){
  veRenderInspSn();const o=sel(),k=VE.sel?.type,v=document.querySelector('#ve-insp input[type="range"][data-p="vol"]');if(!o?.src||!v||(k==="aud"&&o.kind!=="voice"))return;
  v.closest("label").insertAdjacentHTML("afterend",vI.rng(k,"cl",i18Str("Quitar el ruido de fondo (si hablan)"),0,1,.05,o.cl||0));
};
const snAsk=(q,o)=>{if(q.X.some(f=>f.sn))return" ";const f=()=>snDo(o);f.sn=1;q.X.push(f);return" "};
/* «quita el ruido», «mejora el sonido», «iguala el volumen» */
IAR.unshift(
  [/\bruidos?\b/,q=>{if(/\b(anade|pon(me|le|er)?|mete)\b/.test(q.n))return"";return snAsk(q,{k:/\b(poco|suave|algo)\b/.test(q.n)?.6:/\b(todo|mucho|del todo|al maximo|completamente)\b/.test(q.n)?1:.85})}],
  [/\b(iguala\w*|nivela\w*|equilibra\w*|normaliza\w*|mism[oa])\b.*\b(volumen|sonido|audio|voz|voces)\b/,q=>snAsk(q,{lv:1})],
  [/\b(mejor\w*|limpi\w*|arregl\w*|aclar\w*)\b.*\b(sonido|audio|voz|voces)\b|\b(se (oye|escucha) (muy |fatal|mal)|voz (mas )?(limpia|clara|nitida))/,q=>{if(/\bmusica\b/.test(q.n))return"";return snAsk(q,{k:.85,lv:1})}]
);
for(const [k,v] of Object.entries({
"Voz limpia":["Veu neta","Clean voice"],"Mejorar la voz":["Millorar la veu","Improve the voice"],"Ruido de fondo":["Soroll de fons","Background noise"],"No quitar":["No treure","Keep it"],"Suave":["Suau","Light"],"Fuerte":["Fort","Strong"],
"Igualado para redes":["Igualat per a xarxes","Levelled for social"],"Como estaba":["Com estava","As it was"],"Escuchar cómo sonaba antes":["Escoltar com sonava abans","Hear how it sounded before"],
"Es solo para comparar: el vídeo se exporta siempre con la voz mejorada.":["És només per comparar: el vídeo s'exporta sempre amb la veu millorada.","Only for comparing: the video is always exported with the improved voice."],
"Para cambiarlo en un solo clip, tócalo y entra en Volumen.":["Per canviar-ho en un sol clip, toca'l i entra a Volum.","To change it in one clip only, tap it and open Volume."],
"Para vídeos donde alguien habla: quita el ruido de la calle, del aire o de la sala y deja todos los clips al volumen habitual en Instagram y TikTok.":["Per a vídeos on algú parla: treu el soroll del carrer, de l'aire o de la sala i deixa tots els clips al volum habitual a Instagram i TikTok.","For videos where someone speaks: removes street, air or room noise and sets every clip to the usual volume on Instagram and TikTok."],
"Añade antes un vídeo con sonido.":["Afegeix abans un vídeo amb so.","Add a video with sound first."],"Estoy con el sonido. Espera a que termine.":["Estic amb el so. Espera que acabi.","Working on the sound. Please wait."],"Escuchando los clips":["Escoltant els clips","Listening to the clips"],
"ruido de fondo quitado":["soroll de fons tret","background noise removed"],"sonido sin limpiar":["so sense netejar","sound left as recorded"],"volumen como estaba":["volum com estava","volume as it was"],"todos los clips suenan igual de fuerte":["tots els clips sonen igual de fort","all clips are equally loud"],"volumen ajustado para redes":["volum ajustat per a xarxes","volume set for social"],
"Quitar el ruido de fondo (si hablan)":["Treure el soroll de fons (si parlen)","Remove background noise (speech)"],
"no hay ningún clip con sonido":["no hi ha cap clip amb so","no clip has sound"],"no he podido leer el sonido de estos vídeos":["no he pogut llegir el so d'aquests vídeos","the sound of these videos could not be read"],"la voz está demasiado baja para igualarla":["la veu és massa baixa per igualar-la","the voice is too quiet to level"],
"no oigo a nadie hablar en estos clips. Si es música o ambiente, quitar el ruido lo estropearía":["no sento ningú parlar en aquests clips. Si és música o ambient, treure el soroll ho espatllaria","nobody seems to speak in these clips. If it is music or ambience, removing noise would spoil it"],
"Aquí no puedo dejarte oír la voz limpia, pero al exportar sí se quita el ruido.":["Aquí no et puc deixar sentir la veu neta, però en exportar sí que es treu el soroll.","The clean voice can't be previewed here, but the export does remove the noise."]
}))I18N[k]??=v;
