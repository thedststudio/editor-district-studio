/* Funciones virales del editor de The District Studio.
   Se carga después de src/editor.js y amplía el editor sin tocar el código copiado del CRM:
   estilos de subtítulos de creador, animaciones de texto, zoom automático, quitar muletillas,
   ganchos, sonidos automáticos, revisión de viralidad y modo viral en un clic. */

/* ---------- 1. Subtítulos virales ---------- */
const VXS={
  box:["Con fondo de marca"],word:["Palabra resaltada"],plain:["Solo texto"],
  hormozi:["Hormozi (amarillo y verde)",{up:1,pop:1,kw:1}],
  beast:["MrBeast (contorno y rebote)",{up:1,pop:1,kw:1}],
  karaoke:["Karaoke (se va pintando)",{up:0,pop:0,kw:0}],
  neon:["Neón",{up:1,pop:1,kw:0}],
  one:["Una palabra cada vez",{up:1,pop:1,kw:1}],
  minimal:["Minimal",{up:0,pop:0,kw:0}],
  hollow:["Contorno hueco",{up:1,pop:1,kw:0}],
  grad:["Degradado de marca",{up:1,pop:1,kw:1}],
  pill:["Píldora que salta",{up:0,pop:1,kw:0}]
};
/* emojis automáticos por palabra clave (español, catalán e inglés) */
const VXE=[
  [/^(dinero|diners|money|euros?|€|pasta|pagar|precio|preu|price|ganar|guanyar|cobrar|rentable|ingresos?)$/,"💰"],
  [/^(gratis|gratu[iï]t[oa]?|free|regalo|regal|gift)$/,"🎁"],[/^(fuego|foc|fire|brutal|incre[ií]ble|top|bestial)$/,"🔥"],
  [/^(amor|love|encanta|enamora|estimo|corazón|cor)$/,"❤️"],[/^(idea|ideas|truco|trucos|tip|tips|consejo|consejos|consell|hack)$/,"💡"],
  [/^(error|errores|errors?|mal|fallo|mistake|wrong|nunca|never|mai)$/,"❌"],[/^(secreto|secret|secrets|nadie|ningú|nobody)$/,"🤫"],
  [/^(importante|important|cuidado|compte|ojo|atención|warning)$/,"⚠️"],[/^(crecer|créixer|grow|growth|crecimiento|más|seguidores|followers|ventas|vendes)$/,"📈"],
  [/^(rápido|ràpid|fast|quick|segundos|segons|seconds|ya)$/,"⚡"],[/^(tiempo|temps|time|hora|horas|minutos|minuts)$/,"⏰"],
  [/^(comida|menjar|food|comer|restaurante|receta|recepta|delicioso)$/,"🍽️"],[/^(casa|home|hogar|piso|pis)$/,"🏠"],
  [/^(viaje|viatge|travel|viajar|vacaciones|vacances)$/,"✈️"],[/^(cliente|clientes|client|clients|equipo|equip|team)$/,"🤝"],
  [/^(vender|venta|vendre|venda|sell|sales|comprar|compra|buy)$/,"🛒"],[/^(instagram|tiktok|reels?|redes|xarxes|social)$/,"📱"],
  [/^(vídeo|video|videos|vídeos|grabar|gravar|cámara)$/,"🎬"],[/^(marketing|marca|brand|anuncio|anunci|publicidad)$/,"📣"],
  [/^(éxito|èxit|success|ganador|win|ganar|logro)$/,"🏆"],[/^(objetivo|objectiu|goal|meta|foco|focus)$/,"🎯"],
  [/^(mira|mirad|look|fíjate|fixa't|ver)$/,"👀"],[/^(wow|loco|boig|crazy|locura|flipar|flipante)$/,"🤯"],
  [/^(risa|riure|jaja|jajaja|haha|gracioso|divertido|funny)$/,"😂"],[/^(feliz|feliç|happy|contento|content)$/,"😊"],
  [/^(triste|trist|sad|llorar|plorar)$/,"😢"],[/^(nuevo|nueva|nou|nova|new|novedad|lanzamiento)$/,"✨"],
  [/^(hoy|avui|today|mañana|demà|tomorrow|fecha)$/,"📅"],[/^(gracias|gràcies|thanks|thank)$/,"🙏"],
  [/^(sí|si|yes|vale|ok|perfecto|perfecte|correcto)$/,"✅"],[/^(pregunta|preguntas|question|por qué|perquè|why)$/,"❓"],
  [/^(cerebro|cervell|brain|pensar|mente|ment|mind)$/,"🧠"],[/^(fuerza|força|strong|gym|entreno|músculo)$/,"💪"],
  [/^(cohete|rocket|despegar|escalar|lanzar|boost)$/,"🚀"],[/^(estrella|star|famoso|famós|viral)$/,"⭐"],
  [/^(café|coffee|mañanas)$/,"☕"],[/^(música|music|canción|cançó|song)$/,"🎵"]
];
const vxNorm=w=>String(w||"").toLowerCase().replace(/[¿?¡!.,;:"«»()…]/g,"").trim();
const vxEmo=w=>{const n=vxNorm(w);if(!n)return"";for(const [r,e] of VXE)if(r.test(n))return e;return""};
const vxKey=w=>{const n=vxNorm(w);return /\d/.test(n)||/[€$%]/.test(w)||!!vxEmo(w)||n.length>=9};
function vxCol(){const B=veBrand();return{p:B.primary||"#FFD400",s:B.secondary||B.accent||"#2BE37C",a:B.accent||B.secondary||"#FFD400"}}
const vxBack=p=>{const c=1.9;return 1+(c+1)*Math.pow(p-1,3)+c*Math.pow(p-1,2)}; /* sale un poco y vuelve */

vzDraw=function(ctx,cw,ch,loc){
  const x=vzAt(loc);if(!x)return null;const u=VE.subs,st=u.style||"box",B=veBrand(),C=vxCol(),sc=cw/1080,bg=B.primary||"#111111",ink=veInk(bg);
  const lt=loc.local,cap=u.up??VXS[st]?.[1]?.up,pop=u.pop??VXS[st]?.[1]?.pop,kw=u.kw??VXS[st]?.[1]?.kw;
  let words=x.w;if(st==="one")words=[x.w[x.on]];const on=st==="one"?0:x.on;
  const txt=w=>cap?String(w).toUpperCase():String(w);
  const big=st==="one"?1.45:st==="beast"||st==="hormozi"?1.08:st==="minimal"?.78:1,fs=u.size*sc*big,lh=fs*1.28;
  const wt=st==="minimal"?600:900;ctx.save();ctx.font=`${wt} ${fs}px ${veFam()}`;ctx.textBaseline="alphabetic";ctx.textAlign="left";ctx.lineJoin="round";
  const ww=words.map(w=>[txt(w[0]),w[1],w[2]]);
  const {L,W,sp}=vzLines(ctx,ww,cw*(VE.aspect==="9:16"?.76:.84)),h=L.length*lh,y0=clamp(u.y/100*ch-h/2,ch*.02,ch*.98-h),wd=Math.max(...L.map(l=>l.w)),pad=fs*.34;
  const rr=(a,b,c,d,r)=>{ctx.beginPath();if(ctx.roundRect)ctx.roundRect(a,b,c,d,r);else ctx.rect(a,b,c,d);ctx.fill()};
  if(st==="box"){ctx.fillStyle=bg;rr(cw/2-wd/2-pad,y0-pad*.5,wd+pad*2,h+pad,pad*.8)}
  /* emoji encima de la frase */
  if(u.emo){let e="",ei=0;x.w.forEach((w,i)=>{const k=vxEmo(w[0]);if(k&&!e&&lt>=w[1]-.05){e=k;ei=i}});
    if(e){const dt=Math.max(0,lt-x.w[ei][1]),s=dt<.35?vxBack(Math.min(1,dt/.35)):1,es=fs*1.25;ctx.save();ctx.translate(cw/2,y0-es*.55);ctx.scale(s,s);ctx.font=`${es}px 'Apple Color Emoji','Segoe UI Emoji','Noto Color Emoji',sans-serif`;ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillText(e,0,0);ctx.restore();ctx.font=`${wt} ${fs}px ${veFam()}`;ctx.textAlign="left";ctx.textBaseline="alphabetic"}}
  L.forEach((l,k)=>{let px=cw/2-l.w/2;const by=y0+lh*k+lh*.77;l.i.forEach(i=>{
    const w=ww[i],said=lt>=w[1]-.03,act=i===on,isK=kw&&vxKey(w[0]),dt=Math.max(0,lt-w[1]);
    let s=1,col="#FFFFFF",stroke="rgba(0,0,0,.85)",lw=fs*.17,glow="",fill=null,box="";
    if(st==="box"){col=ink;stroke=""}
    else if(st==="word"){if(act){box=bg;col=ink;stroke=""}}
    else if(st==="plain"){}
    else if(st==="hormozi"){lw=fs*.2;col=act?"#FFE14D":isK?"#3BE07A":"#FFFFFF"}
    else if(st==="beast"){lw=fs*.26;col=act?C.p:"#FFFFFF";glow="rgba(0,0,0,.9)"}
    else if(st==="karaoke"){col=said?C.p:"#FFFFFF"}
    else if(st==="neon"){col="#FFFFFF";stroke="";glow=act?C.p:C.s;if(isK)col=C.a}
    else if(st==="one"){lw=fs*.18;col=isK?"#FFE14D":"#FFFFFF"}
    else if(st==="minimal"){stroke="";glow="rgba(0,0,0,.75)";col=act?"#FFFFFF":"rgba(255,255,255,.82)"}
    else if(st==="hollow"){if(act){col="#FFFFFF";stroke=""}else{col="";stroke="#FFFFFF";lw=fs*.06}}
    else if(st==="grad"){fill="g";stroke="rgba(0,0,0,.6)";lw=fs*.14;if(!act&&!isK){fill=null;col="#FFFFFF"}}
    else if(st==="pill"){stroke="";if(act){box=C.p;col=veInk(C.p)}else{col="#FFFFFF";glow="rgba(0,0,0,.7)"}}
    if(isK&&st!=="hormozi"&&st!=="one"&&st!=="grad"&&!act&&st!=="neon"&&st!=="karaoke"&&st!=="minimal"&&st!=="hollow")col=C.a;
    if(pop&&act){const p=Math.min(1,dt/.22);s=dt<.22?.82+.18*vxBack(p)+.08*(1-p):1}
    if(st==="one"&&pop){const p=Math.min(1,dt/.18);s=dt<.18?.6+.4*vxBack(p):1}
    const cx=px+W[i]/2,cy=by-fs*.35;ctx.save();ctx.translate(cx,cy);ctx.scale(s,s);ctx.translate(-cx,-cy);
    if(box){ctx.fillStyle=box;rr(px-fs*.14,y0+lh*k+lh*.04,W[i]+fs*.28,lh*.94,fs*.2)}
    if(glow){ctx.shadowColor=glow;ctx.shadowBlur=st==="neon"?fs*.55:fs*.22;ctx.shadowOffsetY=st==="beast"?fs*.08:0}
    if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=lw;ctx.strokeText(w[0],px,by);if(st!=="neon"&&st!=="minimal")ctx.shadowColor="transparent"}
    if(fill==="g"){const g=ctx.createLinearGradient(px,by-fs,px+W[i],by);g.addColorStop(0,C.p);g.addColorStop(1,C.s);ctx.fillStyle=g;ctx.fillText(w[0],px,by)}
    else if(col){ctx.fillStyle=col;ctx.fillText(w[0],px,by);if(st==="neon"){ctx.fillText(w[0],px,by)}}
    ctx.restore();px+=W[i]+sp})});
  ctx.restore();return{t:(y0-pad*.5)/ch*100,b:(y0+h+pad*.5)/ch*100};
};
/* los nuevos ajustes de subtítulos (casillas) */
const vxField0=vzField;
vzField=function(el){
  const u=VE.subs,p=el.dataset.p;if(!u)return;
  if(p==="up"||p==="pop"||p==="kw"||p==="emo"){u[p]=el.checked?1:0;return}
  if(p==="style"){u.style=el.value;const d=VXS[el.value]?.[1];if(d){delete u.up;delete u.pop;delete u.kw}return}
  return vxField0(el);
};
const vxSubsRender0=vzRender;
vzRender=function(){
  vxSubsRender0();const u=VE.subs,b=veEl("ve-subs");if(!u||!b||VZ.job)return;
  const s=b.querySelector('select[data-p="style"]');
  if(s){s.innerHTML=Object.entries(VXS).map(([k,v])=>`<option value="${k}" ${(u.style||"box")===k?"selected":""}>${i18Str(v[0])}</option>`).join("")}
  const st=u.style||"box",d=VXS[st]?.[1]||{},val=k=>u[k]??d[k]??0;
  const row=document.createElement("div");row.className="row vx-subopt";
  row.innerHTML=[["up","Mayúsculas"],["pop","Palabra que salta"],["kw","Palabras clave en color"],["emo","Emojis automáticos"]].map(([k,l])=>`<label class="vck"><input type="checkbox" data-t="subs" data-p="${k}" ${val(k)?"checked":""}> <span>${i18Str(l)}</span></label>`).join("");
  const g=b.querySelectorAll(".ve-g2")[0];if(g&&!b.querySelector(".vx-subopt"))g.after(row);
};

/* ---------- 2. Animaciones de texto ---------- */
Object.assign(VTA,{bounce:"Rebote",stomp:"Golpe (stomp)",elastic:"Elástico",letter:"Letra a letra",drop:"Cae desde arriba",marker:"Marcador",glitch:"Glitch"});
Object.assign(VTL,{wave:"Ola",glow:"Brillo",glitch:"Glitch",rainbow:"Arcoíris"});
const vxBounce=p=>{const n=7.5625,d=2.75;if(p<1/d)return n*p*p;if(p<2/d)return n*(p-=1.5/d)*p+.75;if(p<2.5/d)return n*(p-=2.25/d)*p+.9375;return n*(p-=2.625/d)*p+.984375};
const vxElastic=p=>p<=0?0:p>=1?1:Math.pow(2,-10*p)*Math.sin((p*10-.75)*(2*Math.PI)/3)+1;
const veText0=veText;
veText=function(ctx,cw,ch,t,now){
  const NEW=["bounce","stomp","elastic","letter","drop","marker","glitch"],LNEW=["wave","glow","glitch","rainbow"];
  if(!NEW.includes(t.anim)&&!LNEW.includes(t.lp))return veText0(ctx,cw,ch,t,now);
  const sc=cw/1080,sz=t.size*sc;ctx.textBaseline="alphabetic";ctx.textAlign="left";ctx.font=veTFont(t,sc);
  const lines=vgWrap(ctx,veTxt(t),cw*.84),lh=sz*1.15,h=lines.length*lh,W=lines.map(l=>ctx.measureText(l).width),wid=Math.max(...W,10);
  const p=now-t.start,out=t.dur-p,ea=VEZ.out[1],ao=t.ao||"fade";let a=1,dx=0,dy=0,s=1,bw=1,gl=0,per=null,col=t.color;
  const q=ea(Math.min(1,p/.4));
  switch(t.anim){
    case "bounce":dy=-(1-vxBounce(Math.min(1,p/.7)))*ch*.22;a=Math.min(1,p/.1);break;
    case "stomp":{const k=Math.min(1,p/.22);s=2.4-1.4*ea(k);a=Math.min(1,p/.08);if(p>.22&&p<.42){const j=(.42-p)/.2;dx=Math.sin(p*90)*6*sc*j;dy=Math.cos(p*70)*5*sc*j}break}
    case "elastic":s=Math.max(.01,vxElastic(Math.min(1,p/.9)));break;
    case "drop":dy=-(1-q)*140*sc;a=q;break;
    case "marker":bw=ea(Math.min(1,p/.45));break;
    case "glitch":if(p<.45){gl=1;a=Math.random()>.25?1:.3;dx=(Math.random()-.5)*30*sc}break;
    case "letter":per="letter";break;
    default:{/* animaciones de siempre */
      const z=VEZ.out[1](Math.min(1,p/.4));
      if(t.anim==="fade")a=Math.min(1,p/.3);else if(t.anim==="pop"){s=p<.5?1-Math.cos(p*18)*Math.exp(-p*9)*.6:1;a=Math.min(1,p/.12)}else if(t.anim==="slide"){dy=(1-z)*70*sc;a=z}else if(t.anim==="zoom"){s=.4+.6*z;a=z}else if(t.anim==="left"){dx=-(1-z)*cw*.5;a=z}else if(t.anim==="right"){dx=(1-z)*cw*.5;a=z}
    }
  }
  if(ao!=="none"&&out<.35){const e=Math.max(0,out/.35);a*=e;if(ao==="zoom")s*=.5+.5*e;else if(ao==="slide")dy+=(1-e)*60*sc;else if(ao==="left")dx-=(1-e)*cw*.4;else if(ao==="right")dx+=(1-e)*cw*.4}
  if(t.lp==="pulse")s*=1+.05*Math.sin(p*6);else if(t.lp==="shake"){dx+=Math.sin(p*50)*4*sc;dy+=Math.cos(p*41)*3*sc}else if(t.lp==="float")dy+=Math.sin(p*2.4)*10*sc;
  else if(t.lp==="glitch"&&(p%1.4)<.16){gl=1;dx+=(Math.random()-.5)*22*sc}else if(t.lp==="rainbow")col=`hsl(${(p*120)%360},95%,62%)`;else if(t.lp==="wave")per=per||"wave";
  ctx.save();ctx.globalAlpha=Math.max(0,Math.min(1,a));ctx.translate(t.x/100*cw+dx,t.y/100*ch+dy);if(t.rot)ctx.rotate(t.rot*Math.PI/180);ctx.scale(s,s);
  const bgc=t.bg||(t.anim==="marker"?(veBrand().primary||"#FFE14D"):"");
  if(bgc){const pad=sz*.3;ctx.fillStyle=bgc;ctx.beginPath();const bx=-wid/2-pad,bwid=(wid+pad*2)*bw;if(ctx.roundRect)ctx.roundRect(bx,-h/2-pad*.55,bwid,h+pad*1.1,pad*.7);else ctx.rect(bx,-h/2-pad*.55,bwid,h+pad*1.1);ctx.fill()}
  if(t.anim==="marker"&&!t.bg&&col===t.color&&bw>.5)col=veInk(bgc);
  ctx.lineJoin="round";
  const put=(x,px,y,al,c)=>{const ga=ctx.globalAlpha;ctx.globalAlpha=ga*al;
    if(t.lp==="glow"){ctx.shadowColor=veBrand().primary||"#FFFFFF";ctx.shadowBlur=sz*(.35+.25*Math.sin(p*5))}else if(t.sh){ctx.shadowColor="rgba(0,0,0,.65)";ctx.shadowBlur=sz*.18;ctx.shadowOffsetY=sz*.05}
    if(gl){const o=sz*.06;ctx.fillStyle="rgba(255,0,80,.85)";ctx.fillText(x,px-o,y);ctx.fillStyle="rgba(0,229,255,.85)";ctx.fillText(x,px+o,y)}
    if(t.st){ctx.strokeStyle=t.st;ctx.lineWidth=sz*.18;ctx.strokeText(x,px,y);if(t.lp!=="glow")ctx.shadowColor="transparent"}
    ctx.fillStyle=c||col;ctx.fillText(x,px,y);ctx.shadowColor="transparent";ctx.shadowBlur=0;ctx.shadowOffsetY=0;ctx.globalAlpha=ga};
  let ci=0;const tot=Math.max(1,veTxt(t).length),step=Math.min(.06,Math.max(.02,(t.dur*.5)/tot));
  lines.forEach((l,i)=>{const x0=t.al==="l"?-wid/2:t.al==="r"?wid/2-W[i]:-W[i]/2,y=-h/2+lh*(i+.82);
    if(per){let px=x0;[...l].forEach(c=>{const cwid=ctx.measureText(c).width;let yy=y,al=1,ss=1;
        if(per==="letter"||t.anim==="letter"){const k=clamp((p-ci*step)/.25,0,1);al=k;ss=k<1?.4+.6*vxBack(k):1}
        if(t.lp==="wave")yy+=Math.sin(p*5-ci*.45)*sz*.09;
        if(al>0){if(ss!==1){ctx.save();ctx.translate(px+cwid/2,yy-sz*.35);ctx.scale(ss,ss);ctx.translate(-(px+cwid/2),-(yy-sz*.35));put(c,px,yy,al);ctx.restore()}else put(c,px,yy,al)}
        px+=cwid;ci++});ci++}
    else put(l,x0,y,1)});
  ctx.restore();
};

/* ---------- utilidades de corte (como «quitar silencios», con tramos a quitar por archivo) ---------- */
function vxCutRanges(rm){ /* rm: {srcId:[[a,b],…]} en segundos del archivo; devuelve {n,sec} */
  const cuts=[],out=[];let x=0,n=0,sec=0;
  for(const c of VE.clips){
    const len=clipLen(c),R=(rm[c.src]||[]).map(([a,b])=>[Math.max(a,c.inT),Math.min(b,c.outT)]).filter(([a,b])=>b-a>.04).sort((p,q)=>p[0]-q[0]);
    if(!R.length||c.kp||c.cv){out.push(c);x+=len;continue}
    const keep=[];let p=c.inT;for(const [a,b] of R){if(a-p>.08)keep.push([p,a]);p=Math.max(p,b)}if(c.outT-p>.08)keep.push([p,c.outT]);
    if(!keep.length){out.push(c);x+=len;continue}
    let q=c.inT;[...keep,[c.outT,c.outT]].forEach(([u,v])=>{if(u-q>.02){const a=clipRel(c,q),b=clipRel(c,u);cuts.push([x+a,x+b]);n++;sec+=b-a}q=v});
    if(keep.length>1)veBake(c);
    keep.forEach(([u,v],k)=>out.push({...JSON.parse(JSON.stringify(c)),id:k?veId("c"):c.id,inT:+u.toFixed(3),outT:+v.toFixed(3),trans:k?"none":c.trans,fi:k?0:c.fi,fo:k===keep.length-1?c.fo:0}));x+=len;
  }
  if(!n)return{n:0,sec:0};
  const mp=t=>t-cuts.reduce((a,[u,v])=>a+Math.max(0,Math.min(t,v)-u),0);
  VE.clips=out;VE.texts=VE.texts.map(t=>{const a=mp(t.start),b=mp(t.start+t.dur);return{...t,start:r2(a),dur:r2(Math.max(.6,b-a))}});
  VE.ov=VE.ov.map(o=>({...o,start:r2(mp(o.start))}));VE.aud=VE.aud.map(a=>a.kind==="music"?a:{...a,start:r2(mp(a.start))});
  if(VE.bar){VE.bar.a=r2(mp(VE.bar.a));if(VE.bar.b)VE.bar.b=r2(mp(VE.bar.b))}
  return{n,sec};
}

/* ---------- 3. Quitar muletillas ---------- */
const VXF1=["eh","ehh","ehhh","em","emm","emmm","mm","mmm","mmmm","hmm","um","umm","uh","uhm","ah","aah","eeh","ehm","este...","ejem"];
const VXF2=[["o","sea"],["en","plan"],["o","sigui"],["you","know"],["i","mean"],["sabes"],["saps"],["vale"],["bueno"],["pues"],["doncs"],["tipo"],["digamos"],["like"],["basically"],["literalmente"],["literally"]];
function vxFillers(level){
  const rm={};let words=0;
  for(const id of new Set(VE.clips.map(c=>c.src))){
    const w=vzVox(id);if(!w?.length)continue;words+=w.length;const N=w.map(x=>vxNorm(x[0]).replace(/\.+$/,""));
    for(let i=0;i<w.length;i++){
      let len=0;if(VXF1.includes(N[i])||/^(e+h*|m+|e+m+|h+m+|u+h*m*)$/.test(N[i]))len=1;
      else if(level>1)for(const f of VXF2){if(f.every((t,j)=>N[i+j]===t)){len=f.length;break}}
      if(!len&&level>1&&i>0&&N[i]&&N[i]===N[i-1]&&N[i].length>1)len=1; /* tartamudeo: «que que» */
      if(len){(rm[id]=rm[id]||[]).push([w[i][1]-.03,w[i+len-1][2]+.03]);i+=len-1}
    }
  }
  return{rm,words};
}

/* ---------- 4. Zoom automático ---------- */
function vxZoom(mode,every){
  let n=0,alt=false;const z=mode==="soft"?1.08:mode==="strong"?1.28:1.16;
  for(const c of VE.clips){
    const s=VE.src[c.src];if(!s||c.cell)continue;
    const base={s:c.scale||1,x:c.px||0,y:c.py||0,r:c.rot||0,o:c.op??1};delete c.mv;
    let T=[];const g=(VE.subs?.segs||[]).filter(g=>g.src===c.src&&g.w.length).map(g=>g.w[0][1]).filter(t=>t>c.inT+.3&&t<c.outT-.3).sort((a,b)=>a-b);
    if(g.length&&every==="phrase")T=g;else{const st=(Number(every)||2.5)*c.speed;for(let t=c.inT+st;t<c.outT-.4;t+=st)T.push(t)}
    const kf=[{t:r2(c.inT),...base,e:"io"}];let up=false;
    for(const t of T){up=!up;const to={...base,s:r2(base.s*(up?z:1)),y:up?base.y+(z-1)*20:base.y};
      if(mode==="soft"){kf.push({t:r2(t),...to,e:"io"})}else{const prev=kf[kf.length-1];kf.push({t:r2(Math.max(prev.t+.01,t-.07)),s:prev.s,x:prev.x,y:prev.y,r:base.r,o:base.o,e:"out"},{t:r2(t),...to,e:"io"})}}
    if(mode==="soft")kf.push({t:r2(c.outT),...base,s:r2(base.s*(up?1:z)),e:"io"});
    if(kf.length>1){c.kf=kf;c.az=1;n++}
    else if(mode!=="soft"&&VE.clips.length>1){alt=!alt;if(alt){c.kf=[{t:r2(c.inT),...base,s:r2(base.s*z),y:base.y+(z-1)*20,e:"io"}];c.az=1;n++}} /* clips cortos: uno sí, otro no (jump cut) */
  }
  return n;
}
function vxZoomOff(){let n=0;VE.clips.forEach(c=>{if(c.az){delete c.kf;delete c.az;n++}});return n}

/* ---------- 5. Ganchos ---------- */
const VXH=[
  ["Curiosidad",["Nadie te cuenta esto sobre {tema}","Esto cambió por completo mi forma de {tema}","El secreto que usan los que más venden","No vas a creer lo que pasó al final","Lo que nadie te dice de {tema}"]],
  ["Error",["El error que te está costando clientes","Deja de hacer esto en tu {tema}","Si haces esto, para ya","3 errores que veo cada día en {tema}"]],
  ["Lista",["3 trucos para {tema} en 30 segundos","5 cosas que haría si empezara hoy","Guarda esto para tu próximo {tema}","Los 3 pasos que nadie sigue"]],
  ["Resultado",["Cómo pasamos de 0 a 10.000 en 30 días","Así conseguimos el doble de clientes","Antes y después de cambiar esto","Hicimos esto y las ventas subieron"]],
  ["Polémica",["Opinión impopular: {tema} no funciona","Esto no te lo dirá ninguna agencia","Todo el mundo lo hace mal","Lo siento, pero tenía que decirlo"]],
  ["Directo",["Para. Esto te interesa si tienes un negocio","Si tienes un negocio, mira esto","Esto es para ti si quieres más clientes","En 30 segundos te explico {tema}"]]
];

/* ---------- 6. Sonidos automáticos ---------- */
async function vxSfxAuto(){
  let n=0;VE.aud=VE.aud.filter(a=>!a.vxa);let x=0;const at=[];
  VE.clips.forEach((c,i)=>{if(i)at.push(["whoosh",Math.max(0,x-.25)]);x+=clipLen(c)});
  VE.texts.forEach(t=>at.push(["pop",t.start]));
  for(const [k,t] of at){const before=VE.aud.length;await veSfx(k,r2(t));const a=VE.aud[VE.aud.length-1];if(VE.aud.length>before&&a){a.vxa=1;a.vol=k==="whoosh"?.45:.55;n++}}
  return n;
}

/* ---------- 7. Revisión de viralidad ---------- */
function vxCheck(){
  const T=veTotal(),cl=VE.clips,S=[],add=(ok,pts,txt,tip,fix)=>S.push({ok,pts,txt,tip,fix});
  const vert=VE.aspect==="9:16";add(vert,10,"Formato vertical 9:16","Reels, TikTok y Shorts se ven a pantalla completa en vertical.","vxV916");
  add(T>=6&&T<=60,15,`Duración: ${T.toFixed(0)} s`,T>60?"Por debajo de 60 s se termina de ver mucho más. Recorta lo que no sume.":T<6?"Muy corto: la gente no llega a entender la idea.":"");
  const hookTxt=VE.texts.some(t=>t.start<1.2),hookVoice=(VE.subs?.segs||[]).length&&vxFirstWord()<1.2;
  add(hookTxt||hookVoice,15,"Gancho en el primer segundo","Pon un texto grande o empieza hablando desde el primer segundo.","vxHookTab");
  add(!!VE.subs,15,"Subtítulos","El 80 % ve los reels sin sonido. Pon subtítulos con un estilo llamativo.","vxSubsTab");
  const shots=cl.length+cl.reduce((a,c)=>a+(c.az&&c.kf?Math.floor(c.kf.length/2):0),0),avg=T/Math.max(1,shots);
  add(avg<=3.5,15,`Ritmo: un cambio cada ${avg.toFixed(1)} s`,"Que algo cambie cada 2 o 3 segundos: corte, zoom o texto.","vxZoomGo");
  add(VE.aud.some(a=>a.kind==="music")||VE.aud.length>2,10,"Música o efectos de sonido","Una música de fondo y algún efecto dan ritmo.","vxSfxGo");
  add(!!VE.bar,5,"Barra de progreso","Ayuda a ver el vídeo hasta el final.","vxBar");
  add(VE.texts.some(t=>t.start+t.dur>=T-3.5&&T>4),10,"Llamada a la acción al final","Termina con «Guarda este vídeo», «Sígueme» o «Escríbenos».","vxCta");
  const sf=veSafe(),bad=VE.texts.filter(t=>{const q=veTBox(t);return q.t<sf.t-1||q.t+q.h>100-sf.b+1}).length;
  add(!bad,5,"Textos dentro de la zona segura",bad?"Hay textos que tapará la interfaz de la red. Activa la zona segura para verlo.":"");
  const score=S.reduce((a,x)=>a+(x.ok?x.pts:0),0);return{score,S};
}
function vxFirstWord(){let x=0;for(const c of VE.clips){const g=(VE.subs?.segs||[]).filter(g=>g.src===c.src).flatMap(g=>g.w).filter(w=>w[1]>=c.inT&&w[1]<=c.outT).sort((a,b)=>a[1]-b[1]);if(g.length)return x+clipRel(c,g[0][1]);x+=clipLen(c)}return 99}

/* ---------- panel «Viral» ---------- */
VTABS.splice(VTABS.findIndex(t=>t[0]==="subs")+1,0,["viral","🔥 Viral"]);
const veTab0=veTab;
veTab=function(k){
  if(!veEl("ve-viral")){const b=document.querySelector("#veRoot .ved-b");if(b){const d=document.createElement("div");d.dataset.pane="viral";d.id="ve-viral";d.hidden=true;b.append(d)}}
  veTab0(k);if(k==="viral")vxRender();
};
const VXST={tema:""};
function vxRender(){
  const b=veEl("ve-viral");if(!b)return;const {btn,chip}=vI,off=VE.exporting||VE.aiBusy||VXST.busy?"disabled":"",has=VE.clips.length>0;
  const r=has?vxCheck():null,col=r?(r.score>=80?"var(--ok,#2e9e5b)":r.score>=55?"var(--warn,#c98a00)":"var(--bad,#d9443a)"):"";
  b.innerHTML=`<h3>Modo viral en un clic</h3><p class="note" style="margin:0 0 8px">Pone subtítulos con estilo, quita silencios y muletillas, añade zooms, barra de progreso y sonidos. Si no te gusta, deshaz con ↶.</p>
  <div class="row"><button class="btn pri" data-a="ve" data-k="vxAll" ${off||(has?"":"disabled")}>🔥 Hacerlo viral</button><span class="note" id="vx-msg" role="status" style="flex:1 1 160px;min-width:0">${esc(VXST.msg||"")}</span></div>
  ${r?`<h3>Revisión de viralidad</h3><div class="vx-score"><b style="color:${col}" data-noi18n>${r.score}</b><span data-noi18n>/100</span></div><ul class="vx-list">${r.S.map(x=>`<li class="${x.ok?"ok":"no"}"><span>${x.ok?"✓":"✗"}</span><div><b>${esc(i18Str(x.txt))}</b>${!x.ok&&x.tip?`<small>${esc(i18Str(x.tip))}</small>`:""}</div>${!x.ok&&x.fix?`<button class="btn sm" data-a="ve" data-k="${x.fix}" ${off}>${i18Str("Arreglar")}</button>`:""}</li>`).join("")}</ul>`:""}
  <h3>Gancho (primeros 3 segundos)</h3><label class="vf"><span>Tema (opcional, para rellenar las frases)</span><input id="vx-tema" value="${esc(VXST.tema)}" placeholder="${esc(i18Str("ej: tu restaurante"))}"></label>
  ${VXH.map(([c,L],i)=>`<details class="vz-more"${i?"":" open"}><summary>${i18Str(c)}</summary><div class="vchips">${L.map((h,j)=>chip("vxHook",esc(vxHk(h)),false,`data-i="${i}.${j}"`)).join("")}</div></details>`).join("")}
  <div class="row" style="margin-top:8px">${btn("vxHookAI","✨ Ganchos con IA","","ai")}</div><div id="vx-hai"></div>
  <h3>Zoom automático</h3><div class="ve-g2"><label class="vf"><span>Estilo</span><select id="vx-zm"><option value="punch">Golpe de zoom (punch-in)</option><option value="soft">Acercar suave</option><option value="strong">Golpe fuerte</option></select></label><label class="vf"><span>Cuándo</span><select id="vx-ze">${VE.subs?`<option value="phrase">En cada frase</option>`:""}<option value="2">Cada 2 s</option><option value="3" selected>Cada 3 s</option><option value="4">Cada 4 s</option></select></label></div>
  <div class="row">${btn("vxZoomGo","Poner zoom automático")}${VE.clips.some(c=>c.az)?btn("vxZoomOff","Quitar zoom automático"):""}</div>
  <h3>Quitar muletillas</h3><p class="note" style="margin:0 0 8px">Usa las palabras de los subtítulos para cortar los «eh», «em», «mmm» y, si quieres, «o sea», «en plan», «bueno»… Necesita subtítulos creados.</p>
  <div class="row"><select id="vx-fl" style="flex:1 1 150px;width:auto;min-width:0"><option value="1">Solo sonidos (eh, em, mmm)</option><option value="2">También coletillas y repeticiones</option></select>${btn("vxFill","Quitar muletillas")}</div>
  <h3>Sonido automático</h3><div class="row">${btn("vxSfxGo","Whoosh en cada corte y pop en cada texto")}${VE.aud.some(a=>a.vxa)?btn("vxSfxOff","Quitarlos"):""}</div>
  <p class="note" style="margin:10px 0 0">Más estilos de subtítulos en «Subtítulos» y animaciones nuevas en cada texto (rebote, golpe, letra a letra, marcador, glitch, ola, brillo…).</p>`;
  const tm=veEl("vx-tema");if(tm)tm.addEventListener("input",()=>{VXST.tema=tm.value});
}
const vxHk=h=>h.replace("{tema}",VXST.tema.trim()||i18Str("tu negocio"));
const vxSay=m=>{VXST.msg=m;const e=veEl("vx-msg");if(e)e.textContent=m};
function vxAddHook(text){
  const snap=veStr(),S=VTS.title[1],t={id:veId("t"),text,start:0,dur:Math.min(3,Math.max(1.5,veTotal()||3)),x:50,y:VE.aspect==="9:16"?30:24,color:"#FFFFFF",...S,size:84,anim:"stomp",ao:"fade",st:"#000000",sh:1,up:1,bg:""};
  VE.texts.push(t);VE.sel={type:"text",id:t.id};vePush(snap);veRenderAll();veSeek(.6);
}
async function vxHookAI(){
  const box=veEl("vx-hai");const said=VE.clips.map(c=>vzSaid(c.src)).join(" ").slice(0,2500);
  if(box)box.innerHTML=`<p class="note">${i18Str("Pensando ganchos…")}</p>`;
  try{
    const r=await sample.json(`Eres editor de reels virales para una agencia de marketing. Escribe 6 ganchos de pantalla (máximo 8 palabras cada uno) en el idioma del vídeo para los primeros 3 segundos de este reel. Variedad: curiosidad, error, lista, resultado, polémica, directo. Nada de clickbait falso. Tema: ${VXST.tema||"(deducirlo de lo que se dice)"}${said?". Lo que se dice"+said:""}. Devuelve JSON: {"hooks":["..."]}`);
    const L=(r?.hooks||[]).map(String).filter(Boolean).slice(0,8);
    if(box)box.innerHTML=L.length?`<div class="vchips">${L.map((h,i)=>vI.chip("vxHookT",esc(h),false,`data-i="${i}" data-noi18n`)).join("")}</div>`:"";VXST.ai=L;
  }catch(e){if(box)box.innerHTML=`<p class="note" style="color:var(--bad)">${esc(typeof aiErr==="function"?aiErr(e):"La IA no respondió.")}</p>`}
}
async function vxAll(){
  if(VXST.busy)return;VXST.busy=1;const snap=veStr();vxRender();const done=[];
  try{
    if(!VE.subs){vxSay(i18Str("Creando subtítulos…"));if(!vzShow()||!VE.subs)await vzMake(false);if(!VE.subs)vzShow()}
    if(VE.subs){VE.subs.style=VE.subs.style&&VXS[VE.subs.style]?.[1]?VE.subs.style:"hormozi";VE.subs.emo=1;done.push(i18Str("subtítulos con estilo"))}
    vxSay(i18Str("Quitando silencios…"));const s=veSilCut(.4);if(s.n)done.push(`${s.n} ${i18Str("silencios")}`);
    const f=vxFillers(1);if(f.words){const q=vxCutRanges(f.rm);if(q.n)done.push(`${q.n} ${i18Str("muletillas")}`)}
    if(vxZoom("punch",VE.subs?"phrase":"3"))done.push(i18Str("zoom automático"));
    if(!VE.bar){VE.bar={p:"b",a:0};done.push(i18Str("barra de progreso"))}
    vxSay(i18Str("Añadiendo sonidos…"));const n=await vxSfxAuto();if(n)done.push(`${n} ${i18Str("sonidos")}`);
    vePush(snap);VE.sel=null;veRenderAll();veSeek(0);
    vxSay(done.length?i18Str("Hecho")+": "+done.join(", ")+".":i18Str("No había nada que cambiar."));
  }catch(e){console.warn("viral",e);vxSay(i18Str("No se pudo terminar. Deshaz con ↶ si hace falta."))}
  VXST.busy=0;vxRender();
}
const veAct0=veAct;
veAct=function(k,el){
  if(!/^vx/.test(k||""))return veAct0(k,el);
  const snap=veStr(),i=el?.dataset?.i,re=()=>{vePush(snap);veRenderAll();veSeek(VE.t)};
  switch(k){
    case "vxAll":vxAll();return;
    case "vxHook":{const [a,b]=String(i).split(".").map(Number);vxAddHook(vxHk(VXH[a][1][b]));return}
    case "vxHookT":vxAddHook(VXST.ai?.[Number(i)]||"");return;
    case "vxHookAI":vxHookAI();return;
    case "vxHookTab":veEl("vx-tema")?.focus();veEl("vx-tema")?.scrollIntoView({block:"center"});return;
    case "vxSubsTab":veTab("subs");return;
    case "vxZoomGo":{const n=vxZoom(veEl("vx-zm")?.value||"punch",veEl("vx-ze")?.value||"3");if(!n){toast("No hay clips donde poner zoom.");return}re();vxSay(`${i18Str("Zoom automático en")} ${n} ${i18Str("clips")}.`);vxRender();return}
    case "vxZoomOff":vxZoomOff();re();vxRender();return;
    case "vxFill":{const f=vxFillers(Number(veEl("vx-fl")?.value||1));if(!f.words){toast("Primero crea los subtítulos: las muletillas se buscan en lo que se dice.");veTab("subs");return}
      const q=vxCutRanges(f.rm);if(!q.n){toast("No se han encontrado muletillas. Whisper a veces ya no las escribe.");return}re();vxSay(`${i18Str("Muletillas quitadas")}: ${q.n} (${q.sec.toFixed(1)} s).`);vxRender();return}
    case "vxSfxGo":vxSfxAuto().then(n=>{re();vxSay(`${n} ${i18Str("sonidos añadidos")}.`);vxRender()});return;
    case "vxSfxOff":VE.aud=VE.aud.filter(a=>!a.vxa);re();vxRender();return;
    case "vxV916":VE.aspect="9:16";if(VE.subs)VE.subs.y=69;veSetCanvas();re();vxRender();return;
    case "vxBar":VE.bar={p:"b",a:0};re();vxRender();return;
    case "vxCta":{const T=veTotal(),S=VTS.box[1],t={id:veId("t"),text:i18Str("Guarda este vídeo 📌"),start:r2(Math.max(0,T-3)),dur:3,x:50,y:VE.aspect==="9:16"?62:70,...S,bg:veBrand().primary||"#000000",anim:"bounce",ao:"fade"};t.color=veInk(t.bg);VE.texts.push(t);VE.sel={type:"text",id:t.id};re();vxRender();return}
  }
};

/* textos en inglés */
for(const [k,v] of Object.entries({"🔥 Viral":"🔥 Viral","Modo viral en un clic":"One-click viral mode","Hacerlo viral":"Make it viral","Revisión de viralidad":"Virality check","Gancho (primeros 3 segundos)":"Hook (first 3 seconds)","Zoom automático":"Auto zoom","Quitar muletillas":"Remove filler words","Sonido automático":"Auto sound","Arreglar":"Fix","Poner zoom automático":"Add auto zoom","Quitar zoom automático":"Remove auto zoom","Mayúsculas":"Uppercase","Palabra que salta":"Bouncing word","Palabras clave en color":"Coloured keywords","Emojis automáticos":"Auto emojis","Rebote":"Bounce","Golpe (stomp)":"Stomp","Elástico":"Elastic","Letra a letra":"Letter by letter","Cae desde arriba":"Drop in","Marcador":"Highlighter","Ola":"Wave","Brillo":"Glow","Arcoíris":"Rainbow","Ganchos con IA":"AI hooks"}))if(!I18N[k])I18N[k]=[k,v];
