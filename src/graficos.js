/* Rótulos, gráficas y mapas animados (Texto → Rótulos y gráficas). Se carga después de src/simple.js.
   Son efectos como los de src/efectos.js: se mueven, se cortan, se deshacen y se exportan igual que un texto.
   Ideas de los bloques de HyperFrames (Apache-2.0), motion-skills y motion-graphics (MIT), dibujadas aquí desde cero.
   Mapas: Natural Earth (dominio público), IGN y GeoNames (CC BY 4.0). Los datos se preparan con tools/mapas.js. */
Object.assign(FXG,{rot:"Rótulos",gra:"Gráficas",map:"Mapas"});
const GX={d:null,p:null,err:"",miss:new Map()};

/* ---------- 1. Números y textos ---------- */
/* «1.200 €», «3,5 %», «+40»: el número y lo que lo rodea */
function gxNum(s){
  s=String(s??"").trim();const m=/[-−]?\d[\d.,]*/.exec(s);if(!m)return{v:0,d:0,a:"",b:s,no:1};let t=m[0].replace(/[.,]+$/,""),d=0;const end=m.index+t.length;t=t.replace("−","-");
  const i=Math.max(t.lastIndexOf("."),t.lastIndexOf(",")),q=i>=0?t.length-i-1:0,mix=t.includes(".")&&t.includes(","),many=(t.match(/[.,]/g)||[]).length>1;
  if(i>=0&&(mix||!many&&q!==3)){d=q;t=t.slice(0,i).replace(/[.,]/g,"")+"."+t.slice(i+1)}else t=t.replace(/[.,]/g,"");
  return{v:Number(t)||0,d,a:s.slice(0,m.index),b:s.slice(end)};
}
const gxFmt=(v,N)=>{const [a,b]=Math.abs(v).toFixed(N.d).split(".");return N.a+(v<0?"-":"")+a.replace(/\B(?=(\d{3})+(?!\d))/g,".")+(b?","+b:"")+N.b};
/* «Enero::120», «Enero: 120» o «Enero 120» */
function gxRow(l){
  let a,b;if(l.includes("::"))[a,b]=fxPair(l);else{const m=/^(.*?)[\s:=]+([+\-−€$£]?\s?\d[\d.,]*\s*[^\d\s]{0,8})$/.exec(l);[a,b]=m?[m[1].trim(),m[2].trim()]:/^\D*\d[\d.,]*\D*$/.test(l)&&!/[a-zà-ú]{3}/i.test(l)?["",l]:[l,""]}
  return{n:a,x:gxNum(b)};
}
const gxRows=(G,n)=>G.L.map(gxRow).filter(r=>!r.x.no).slice(0,n);
const gxMix=(a,b,t)=>{const h=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)),A=h(a),B=h(b);return"#"+A.map((v,i)=>Math.round(v+(B[i]-v)*t).toString(16).padStart(2,"0")).join("")};
const gxW=(c,s,px,w,f)=>{c.font=`${w} ${px}px ${f||veFam()}`;return c.measureText(s).width};
/* entra con «delay» y se recoge al final */
const gxIO=(G,a,b)=>fxOut(Math.min((G.p-a)/(b||.45),(G.d-G.p)/.32));

/* ---------- 2. Rótulos ---------- */
/* sitio: a la izquierda, sobre la zona de la descripción; si se arrastra, donde se deje */
function gxLow(G,o,w,h){const F=FX[o.fxk],x=o.x===F.x?Math.max(G.W*.08+w/2,0):o.x/100*G.W,y=o.y/100*G.H;G.box(x,y,w,h);return[x-w/2,y-h/2]}
const gxMaxW=G=>G.W*(G.H>G.W*1.5?.72:.5);
const gxClip=(c,x,y,w,h,fn)=>{c.save();c.beginPath();c.rect(x,y,w,h);c.clip();fn();c.restore()};
const GXN={g:"rot",dur:4.5,mv:1,x:30,y:66,txt:"Marta Ruiz",t2l:1,t2n:"Cargo o empresa",t2:"Directora de marketing",f:["text","t2l","col","size"]};
const GXC=[["dark","Tarjeta oscura"],["light","Tarjeta clara"],["none","Sin fondo"]];
const GXG={g:"gra",dur:5,mv:1,x:50,y:63,opt:GXC,optn:"Fondo",f:["text","t2","opt","col","size"]};
/* fondo de una gráfica: devuelve los colores que toca usar encima */
function gxCard(G,o,w,h){
  const {ctx,u,k}=G,s=u*k,[x,y]=[o.x/100*G.W,o.y/100*G.H],m=o.opt||FX[o.fxk].opt[0][0],e=gxIO(G,0,.45);G.box(x,y,w*s,h*s);ctx.translate(x,y+(1-e)*70*u);ctx.globalAlpha=fxC1(e*1.4);ctx.scale(s,s);
  if(m!=="none")fxCard(ctx,-w/2,-h/2,w,h,36,m==="light"?"rgba(255,255,255,.97)":"rgba(18,19,22,.95)");else{ctx.shadowColor="rgba(0,0,0,.75)";ctx.shadowBlur=22*s;ctx.shadowOffsetY=2*s}
  const ink=m==="light"?"#17181B":"#FFFFFF",bg=m==="light"?"#FFFFFF":"#121316",c=fxCol(o,"@"),ac=m!=="none"&&Math.abs(hexLum(c)-hexLum(bg))<.16?gxMix(c,ink,.45):c;
  if(o.t2)fxT(ctx,o.t2,-w/2+44,-h/2+58,38,{w:700,al:"left",c:ink,max:w-88});
  return{ink,ac,dim:m==="light"?"rgba(23,24,27,.62)":"rgba(255,255,255,.72)",low:m==="light"?"#C9CCD3":m==="none"?"rgba(255,255,255,.62)":"#575B66",track:m==="light"?"rgba(23,24,27,.09)":"rgba(255,255,255,.13)",top:o.t2?-h/2+96:-h/2+40};
}
Object.assign(FX,{
"lt-bar":{...GXN,n:"Nombre con barra",a:"rotulo nombre cargo lower third barra",d:"Una barra de tu color crece y el nombre sale de detrás.",
  draw(G,o){const {ctx,u,k}=G,s=u*k,M=gxMaxW(G)-60*s,nm=G.L.join(" "),a=Math.min(M,gxW(ctx,nm,64*s,800)),b=Math.min(M,gxW(ctx,o.t2||"",36*s,500)),w=Math.max(a,b)+76*s,h=(o.t2?152:104)*s,[x,y]=gxLow(G,o,w,h),c=fxCol(o),e=gxIO(G,0,.35),e2=gxIO(G,.2,.5),e3=gxIO(G,.36,.5);
    gxClip(ctx,x+10*s,y,w*e2,h,()=>{ctx.fillStyle="rgba(14,15,18,.78)";ctx.fillRect(x,y,w,h)});ctx.fillStyle=c;ctx.fillRect(x,y+h*(1-e)/2,10*s,h*e);
    gxClip(ctx,x+10*s,y,w,h,()=>{ctx.globalAlpha=e2;fxT(ctx,nm,x+40*s-(1-e2)*w*.6,y+(o.t2?56:52)*s,64*s,{w:800,al:"left",max:M});ctx.globalAlpha=e3;fxT(ctx,o.t2||"",x+40*s-(1-e3)*w*.6,y+112*s,36*s,{w:500,al:"left",c:"rgba(255,255,255,.86)",max:M})})}},
"lt-block":{...GXN,n:"Nombre en bloques",a:"rotulo nombre bloque noticias tv lower third",d:"Dos bloques que se abren, como en las noticias.",
  draw(G,o){const {ctx,u,k}=G,s=u*k,M=gxMaxW(G)-60*s,nm=G.L.join(" ").toUpperCase(),a=Math.min(M,gxW(ctx,nm,58*s,800))+60*s,b=o.t2?Math.min(M,gxW(ctx,o.t2,34*s,600))+60*s:0,w=Math.max(a,b),h=(o.t2?160:98)*s,[x,y]=gxLow(G,o,w,h),c=fxCol(o),e=gxIO(G,0,.42),e2=gxIO(G,.18,.42);
    gxClip(ctx,x,y,a*e,98*s,()=>{ctx.fillStyle=c;ctx.fillRect(x,y,a,98*s);fxT(ctx,nm,x+30*s,y+51*s,58*s,{w:800,al:"left",c:fxInk(c),max:M})});if(b)gxClip(ctx,x,y+98*s,b*e2,62*s,()=>{ctx.fillStyle=hexLum(c)>.75?"#17181B":"#FFFFFF";ctx.fillRect(x,y+98*s,b,62*s);fxT(ctx,o.t2,x+30*s,y+130*s,34*s,{w:600,al:"left",c:hexLum(c)>.75?"#FFFFFF":"#17181B",max:M})})}},
"lt-fine":{...GXN,n:"Nombre elegante",a:"rotulo nombre elegante fino linea serif lujo",d:"Letra con serifa y una línea fina que se dibuja. Para marcas de lujo, restaurantes o moda.",
  draw(G,o){const {ctx,u,k}=G,s=u*k,M=gxMaxW(G),nm=G.L.join(" "),r=(o.t2||"").toUpperCase(),px=74*s,a=Math.min(M,gxW(ctx,nm,px,500,FXSE)),sp=5*s;ctx.save();if("letterSpacing"in ctx)ctx.letterSpacing=sp+"px";const b=Math.min(M,gxW(ctx,r,27*s,600));ctx.restore();const w=Math.max(a,b),h=(r?160:104)*s,[x,y]=gxLow(G,o,w,h),c=fxCol(o),e=gxIO(G,0,.6),e2=gxIO(G,.25,.6),e3=gxIO(G,.5,.6);
    ctx.shadowColor="rgba(0,0,0,.6)";ctx.shadowBlur=18*s;gxClip(ctx,x-20*s,y-10*s,w+60*s,104*s,()=>fxT(ctx,nm,x,y+46*s+(1-e2)*90*s,px,{f:FXSE,w:500,al:"left",max:M}));ctx.fillStyle=c;ctx.fillRect(x,y+99*s,w*e,3.5*s);if(r){if("letterSpacing"in ctx)ctx.letterSpacing=sp+"px";ctx.globalAlpha=e3;fxT(ctx,r,x,y+136*s-(1-e3)*16*s,27*s,{w:600,al:"left",max:M});if("letterSpacing"in ctx)ctx.letterSpacing="0px"}}},
"lt-glass":{...GXN,n:"Nombre en cristal",a:"rotulo nombre cristal pildora glass inicial",d:"Una píldora de cristal con la inicial. Queda bien sobre fondos con mucho detalle.",
  draw(G,o){const {ctx,u,k}=G,s=u*k,M=gxMaxW(G)-190*s,nm=G.L.join(" "),w=Math.max(Math.min(M,gxW(ctx,nm,50*s,700)),Math.min(M,gxW(ctx,o.t2||"",30*s,500)))+190*s,h=132*s,[x,y]=gxLow(G,o,w,h),c=fxCol(o),e=gxIO(G,0,.4),e2=gxIO(G,.18,.5),W=h+(w-h)*e2;
    ctx.globalAlpha=fxC1(e*1.5);G.glass(x,y+(1-e)*50*s,W,h,h/2,.3);const Y=y+(1-e)*50*s;ctx.fillStyle=c;ctx.beginPath();ctx.arc(x+h/2,Y+h/2,h*.39*e,0,7);ctx.fill();fxT(ctx,(nm[0]||"").toUpperCase(),x+h/2,Y+h/2+2*s,52*s*e,{w:800,c:fxInk(c)});gxClip(ctx,x+h,Y,Math.max(0,W-h-20*s),h,()=>{ctx.globalAlpha=e2;fxT(ctx,nm,x+h+10*s,Y+(o.t2?48:67)*s,50*s,{w:700,al:"left",max:M});fxT(ctx,o.t2||"",x+h+10*s,Y+94*s,30*s,{w:500,al:"left",c:"rgba(255,255,255,.9)",max:M})})}},
"lt-place":{...GXN,n:"Lugar",a:"rotulo ubicacion lugar sitio direccion pin chincheta",dur:4,txt:"Barcelona",t2n:"Dirección o fecha",t2:"Passeig de Gràcia, 43",d:"Una chincheta que cae y el nombre del sitio.",
  draw(G,o){const {ctx,u,k}=G,s=u*k,M=gxMaxW(G)-120*s,nm=G.L.join(" "),w=Math.max(Math.min(M,gxW(ctx,nm,64*s,800)),Math.min(M,gxW(ctx,o.t2||"",34*s,500)))+110*s,h=(o.t2?136:92)*s,[x,y]=gxLow(G,o,w,h),c=fxCol(o),q=G.q(0,.5),e=Math.min(fxPop(q),fxC1((G.d-G.p)/.25)),e2=gxIO(G,.3,.45),cy=y+h*.44-(1-fxOut(q))*150*s;
    ctx.save();ctx.globalAlpha=.35*fxC1(q*2);ctx.fillStyle="#000";ctx.beginPath();ctx.ellipse(x+40*s,y+h*.95,22*s*q,6*s*q,0,0,7);ctx.fill();ctx.restore();gxPin(ctx,x+40*s,cy+h*.5,58*s*Math.max(.01,e),c);
    ctx.shadowColor="rgba(0,0,0,.65)";ctx.shadowBlur=20*s;gxClip(ctx,x+92*s,y-20*s,w,h+40*s,()=>{ctx.globalAlpha=e2;fxT(ctx,nm,x+104*s-(1-e2)*120*s,y+(o.t2?42:46)*s,64*s,{w:800,al:"left",max:M});fxT(ctx,o.t2||"",x+104*s-(1-e2)*180*s,y+102*s,34*s,{w:500,al:"left",max:M})})}},
"lt-news":{...GXN,n:"Titular de noticia",a:"rotulo titular noticia ultima hora breaking news faldon",x:50,y:67,txt:"Abrimos nueva tienda en el centro",t2n:"Etiqueta",t2:"Novedad",d:"Una etiqueta y una frase, como el faldón de un informativo.",
  draw(G,o){const {ctx,u,k,W}=G,s=u*k,w=Math.min(W*.84,(G.H>W*1.5?720:1100)*s),px=46*s;ctx.font=`700 ${px}px ${veFam()}`;const T=vgWrap(ctx,G.L.join(" "),w-64*s).slice(0,3),h=T.length*px*1.22+44*s,th=o.t2?58*s:0,x=o.x/100*W-w/2,y=o.y/100*G.H-(h+th)/2,c=fxCol(o),e=gxIO(G,0,.35),e2=gxIO(G,.15,.45);G.box(x+w/2,y+(h+th)/2,w,h+th);
    if(th){const tw=gxW(ctx,o.t2.toUpperCase(),32*s,800)+48*s;gxClip(ctx,x,y,tw*e,th,()=>{ctx.fillStyle=c;ctx.fillRect(x,y,tw,th);fxT(ctx,o.t2.toUpperCase(),x+24*s,y+th/2+2*s,32*s,{w:800,al:"left",c:fxInk(c)})})}
    gxClip(ctx,x,y+th,w*e2,h,()=>{ctx.fillStyle="rgba(255,255,255,.97)";ctx.fillRect(x,y+th,w,h);T.forEach((l,i)=>{const q=gxIO(G,.35+i*.12,.4);ctx.globalAlpha=q;fxT(ctx,l,x+32*s,y+th+22*s+px*1.22*(i+.5)+(1-q)*20*s,px,{w:700,al:"left",c:"#17181B",max:w-64*s})})})}},

/* ---------- 3. Gráficas ---------- */
"ch-bars":{...GXG,n:"Barras",a:"grafica barras columnas ventas meses",t2:"Ventas por mes",txt:"Ene::120\nFeb::180\nMar::150\nAbr::260",d:"Barras que crecen una a una; la más alta sale con tu color. Una línea por barra: nombre::cifra. Hasta 8.",
  draw(G,o){const R=gxRows(G,8),w=720,h=450,C=gxCard(G,o,w,h),{ctx}=G;if(!R.length)return;const mx=Math.max(...R.map(r=>Math.abs(r.x.v)),1e-9),n=R.length,cw=(w-88)/n,bw=Math.min(110,cw*.66),y0=h/2-76,H=y0-C.top-46,top=R.findIndex(r=>Math.abs(r.x.v)===mx);ctx.fillStyle=C.track;ctx.fillRect(-w/2+44,y0,w-88,3);
    R.forEach((r,i)=>{const e=fxOut(G.q(.35+i*Math.min(.16,.9/n),.7)),x=-w/2+44+cw*(i+.5),bh=Math.max(4,H*Math.abs(r.x.v)/mx*e);ctx.fillStyle=i===top?C.ac:C.low;fxRR(ctx,x-bw/2,y0-bh,bw,bh,Math.min(12,bh/2));ctx.fill();const a=ctx.globalAlpha;ctx.globalAlpha=a*fxC1(e*2);fxT(ctx,gxFmt(r.x.v*e,r.x),x,y0-bh-26,n>6?26:32,{w:800,c:i===top?C.ink:C.dim,max:cw-6});ctx.globalAlpha=a;fxT(ctx,r.n,x,y0+34,n>6?24:28,{w:600,c:C.dim,max:cw-8})})}},
"ch-rows":{...GXG,n:"Comparativa",a:"grafica barras horizontales comparativa ranking porcentajes",t2:"¿De dónde vienen los clientes?",txt:"Instagram::48 %\nRecomendación::31 %\nGoogle::21 %",d:"Barras horizontales, para nombres largos. Una línea por barra: nombre::cifra. Hasta 6.",
  draw(G,o){const R=gxRows(G,6),w=720,n=Math.max(1,R.length),h=(o.t2?120:60)+n*Math.min(104,330/n)+20,C=gxCard(G,o,w,h),{ctx}=G,rh=(h/2-24-C.top)/n,mx=Math.max(...R.map(r=>Math.abs(r.x.v)),1e-9),full=R.every(r=>/%/.test(r.x.b)&&r.x.v<=100)?Math.max(mx,Math.min(100,mx*1.25)):mx,z=Math.min(34,rh*.46);
    R.forEach((r,i)=>{const e=fxOut(G.q(.35+i*.16,.8)),y=C.top+rh*i,W=w-88;ctx.fillStyle=C.track;fxRR(ctx,-w/2+44,y+rh*.56,W,rh*.22,rh*.11);ctx.fill();const b=Math.max(rh*.22,W*Math.abs(r.x.v)/full*e);ctx.fillStyle=Math.abs(r.x.v)===mx?C.ac:C.low;fxRR(ctx,-w/2+44,y+rh*.56,b,rh*.22,rh*.11);ctx.fill();const v=gxFmt(r.x.v*e,r.x);fxT(ctx,v,w/2-44,y+rh*.3,z*1.08,{w:800,al:"right",c:C.ink});fxT(ctx,r.n,-w/2+44,y+rh*.3,z,{w:600,al:"left",c:C.ink,max:W-gxW(ctx,v,z*1.08,800)-24})})}},
"ch-line":{...GXG,n:"Línea",a:"grafica linea evolucion crecimiento seguidores",t2:"Seguidores",txt:"Ene::1.200\nFeb::1.900\nMar::2.400\nAbr::4.100\nMay::6.800",d:"Una línea que se dibuja y acaba en la última cifra. Una línea de texto por punto: nombre::cifra. Hasta 12.",
  draw(G,o){const R=gxRows(G,12),w=720,h=450,C=gxCard(G,o,w,h),{ctx}=G,n=R.length;if(n<2)return;const V=R.map(r=>r.x.v),lo=Math.min(...V),hi=Math.max(...V),z=(hi-lo)||1,b0=Math.max(lo-z*.18,lo>=0?0:-1e18),y0=h/2-76,top=C.top+58,X=i=>-w/2+64+(w-190)*i/(n-1),Y=v=>y0-12-(y0-12-top)*(v-b0)/(hi-b0||1),e=fxIO(G.q(.35,Math.min(2.2,G.d*.45)))*(n-1),i0=Math.min(n-2,Math.floor(e)),f=e-i0,ex=X(e),ys=V.map(Y);
    const tan=i=>i<=0?ys[1]-ys[0]:i>=n-1?ys[n-1]-ys[n-2]:(ys[i]-ys[i-1])*(ys[i+1]-ys[i])<=0?0:(ys[i+1]-ys[i-1])/2,at=x=>{const i=Math.min(n-2,Math.floor(x)),t=x-i,t2=t*t,t3=t2*t;return(2*t3-3*t2+1)*ys[i]+(t3-2*t2+t)*tan(i)+(3*t2-2*t3)*ys[i+1]+(t3-t2)*tan(i+1)};
    ctx.fillStyle=C.track;for(let i=0;i<3;i++)ctx.fillRect(-w/2+44,top+(y0-top)*i/2,w-88,2);const path=()=>{ctx.beginPath();for(let x=0;x<=e;x+=.05)x?ctx.lineTo(X(x),at(x)):ctx.moveTo(X(0),ys[0]);ctx.lineTo(ex,at(e))};path();ctx.lineTo(ex,y0);ctx.lineTo(X(0),y0);const g=ctx.createLinearGradient(0,top,0,y0),a=ctx.globalAlpha;g.addColorStop(0,C.ac);g.addColorStop(1,C.ac+"00");ctx.fillStyle=g;ctx.globalAlpha=a*.28;ctx.fill();ctx.globalAlpha=a;path();ctx.strokeStyle=C.ac;ctx.lineWidth=9;ctx.lineCap=ctx.lineJoin="round";ctx.stroke();
    ctx.fillStyle=C.ac;ctx.strokeStyle=C.ink;ctx.lineWidth=5;ctx.beginPath();ctx.arc(ex,at(e),14,0,7);ctx.fill();ctx.stroke();const q=R[Math.round(e)].x;fxT(ctx,gxFmt(V[i0]+(V[i0+1]-V[i0])*f,q),Math.max(-w/2+60,Math.min(w/2-40,ex+70)),at(e)-44,44,{w:800,al:ex>60?"right":"center",c:C.ink});const st=Math.ceil(n/6);R.forEach((r,i)=>{if((n-1-i)%st===0)fxT(ctx,r.n,X(i),y0+34,26,{w:600,c:C.dim,max:(w-190)/(n-1)*st-8})})}},
"ch-donut":{...GXG,n:"Circular",a:"grafica circular tarta donut quesito reparto porcentaje",t2:"En qué se va el presupuesto",txt:"Anuncios::50 %\nContenido::30 %\nHerramientas::20 %",d:"El reparto de un total. Una línea por parte: nombre::cifra. Hasta 5.",
  draw(G,o){const R=gxRows(G,5),w=720,h=450,C=gxCard(G,o,w,h),{ctx}=G,T=R.reduce((a,r)=>a+Math.abs(r.x.v),0);if(!T)return;const cy=(C.top+h/2-24)/2,r=Math.min(118,(h/2-24-C.top)/2-24),cx=-w/2+60+r+18,e=fxIO(G.q(.3,1.3)),inv=o.opt==="light",P=[C.ac,...[.12,.42,.62,.78].map(t=>gxMix(inv?"#17181B":"#FFFFFF",inv?"#FFFFFF":"#121316",t))];let a=-Math.PI/2;ctx.lineWidth=46;ctx.lineCap="butt";
    R.forEach((q,i)=>{const d=Math.abs(q.x.v)/T*6.28318*e,g=R.length>1?.035:0;ctx.strokeStyle=P[i];ctx.beginPath();ctx.arc(cx,cy,r,a+g/2,Math.max(a+g/2,a+d-g/2));ctx.stroke();a+=d});const lh=Math.min(74,(h/2-24-C.top)/R.length),x=cx+r+66;R.forEach((q,i)=>{const s=G.q(.5+i*.18,.4),y=cy+(i-(R.length-1)/2)*lh,al=ctx.globalAlpha;ctx.globalAlpha=al*s;ctx.fillStyle=P[i];ctx.beginPath();ctx.arc(x,y,11,0,7);ctx.fill();const v=gxFmt(q.x.v,q.x);fxT(ctx,v,w/2-40,y,34,{w:800,al:"right",c:C.ink});fxT(ctx,q.n,x+26,y,29,{w:600,al:"left",c:C.dim,max:w/2-40-x-26-gxW(ctx,v,34,800)-14});ctx.globalAlpha=al})}},
"ch-pct":{...GXG,n:"Porcentaje",a:"grafica porcentaje anillo progreso tanto por ciento",t2:"",txt:"87 %\nde nuestros clientes repite",f:["text","opt","col","size"],d:"Un anillo que se llena. Primera línea, el porcentaje; segunda, qué significa.",
  draw(G,o){const N=gxNum(G.L[0]),w=720,h=300,C=gxCard(G,o,w,h),{ctx}=G,e=fxIO(G.q(.3,1.4)),r=100,cx=-w/2+44+r+14;ctx.lineWidth=28;ctx.lineCap="round";ctx.strokeStyle=C.track;ctx.beginPath();ctx.arc(cx,0,r,0,7);ctx.stroke();const p=fxC1(N.v/100)*e;if(p>.002){ctx.strokeStyle=C.ac;ctx.beginPath();ctx.arc(cx,0,r,-Math.PI/2,-Math.PI/2+6.28318*p);ctx.stroke()}fxT(ctx,gxFmt(N.v*e,N),cx,3,56,{w:800,c:C.ink,max:r*1.5});ctx.font=`700 46px ${veFam()}`;const T=vgWrap(ctx,G.L.slice(1).join(" "),w-2*r-150).slice(0,4);T.forEach((l,i)=>{const q=G.q(.5+i*.12,.4),a=ctx.globalAlpha;ctx.globalAlpha=a*q;fxT(ctx,l,cx+r+54,(i-(T.length-1)/2)*56,46,{w:700,al:"left",c:C.ink,max:w-2*r-150});ctx.globalAlpha=a})}},
"ch-num":{...GXG,n:"Cifra grande",a:"numero cifra contador grande dato kpi",dur:4,t2:"",txt:"+1.200\nclientes nuevos este año",opt:[["none","Sin fondo"],["dark","Tarjeta oscura"],["light","Tarjeta clara"]],f:["text","opt","col","size"],d:"Un número que sube hasta su valor. Primera línea, la cifra; segunda, qué es.",
  draw(G,o){const N=gxNum(G.L[0]),w=720,h=340,C=gxCard(G,o,w,h),{ctx}=G,e=fxOut(G.q(.15,Math.min(1.8,G.d*.5))),s=.86+.14*fxPop(G.q(0,.45));ctx.save();ctx.translate(0,-46);ctx.scale(s,s);fxT(ctx,gxFmt(N.v*e,N),0,0,190,{w:800,c:C.ac,max:w-70});ctx.restore();ctx.font=`700 46px ${veFam()}`;vgWrap(ctx,G.L.slice(1).join(" "),w-90).slice(0,2).forEach((l,i)=>{const q=G.q(.5+i*.12,.4),a=ctx.globalAlpha;ctx.globalAlpha=a*q;fxT(ctx,l,0,82+i*54+(1-fxOut(q))*24,46,{w:700,c:C.ink,max:w-90});ctx.globalAlpha=a})}},
"ch-vs":{...GXG,n:"Antes y después",a:"grafica antes despues comparar dos crecimiento",t2:"Visitas al mes",txt:"Antes::1.200\nAhora::4.800",d:"Dos cifras y cuánto ha cambiado. Dos líneas: nombre::cifra.",
  draw(G,o){const R=gxRows(G,2),w=720,h=450,C=gxCard(G,o,w,h),{ctx}=G;if(R.length<2)return;const [A,B]=R,mx=Math.max(Math.abs(A.x.v),Math.abs(B.x.v),1e-9),y0=h/2-76,H=y0-C.top-56,bw=170,X=[-w/2+44+bw/2+20,w/2-44-bw/2-20];ctx.fillStyle=C.track;ctx.fillRect(-w/2+44,y0,w-88,3);
    R.forEach((r,i)=>{const e=fxOut(G.q(.35+i*.7,.8)),bh=Math.max(6,H*Math.abs(r.x.v)/mx*e),x=X[i],a=ctx.globalAlpha;ctx.fillStyle=i?C.ac:C.low;fxRR(ctx,x-bw/2,y0-bh,bw,bh,14);ctx.fill();ctx.globalAlpha=a*fxC1(e*3);fxT(ctx,gxFmt(r.x.v*e,r.x),x,y0-bh-30,44,{w:800,c:C.ink,max:bw+70});ctx.globalAlpha=a;fxT(ctx,r.n,x,y0+36,30,{w:600,c:C.dim,max:bw+60})});
    if(A.x.v){const q=G.q(1.5,.4),p=(B.x.v-A.x.v)/Math.abs(A.x.v)*100,t=(p>=0?"+":"−")+fxNum(Math.abs(p))+" %";if(q>0)G.at(0,(C.top+y0)/2,fxPop(q),0,()=>{const W=gxW(ctx,t,40,800)+44;ctx.fillStyle=C.ink;fxRR(ctx,-W/2,-36,W,72,36);ctx.fill();fxNoSh(ctx);fxT(ctx,t,0,2,40,{w:800,c:fxInk(C.ink)})})}}}
});
function gxPin(c,x,y,s,col){ /* la punta cae en x,y */
  c.save();c.translate(x,y);c.scale(s,s);c.beginPath();c.moveTo(0,0);c.bezierCurveTo(-.12,-.32,-.5,-.55,-.5,-.95);c.arc(0,-.95,.5,Math.PI,0);c.bezierCurveTo(.5,-.55,.12,-.32,0,0);c.closePath();fxSh(c,s*.2,s*.05,.4);c.fillStyle=col;c.fill();fxNoSh(c);c.lineWidth=.07;c.strokeStyle="#fff";c.stroke();c.fillStyle="#fff";c.beginPath();c.arc(0,-.95,.2,0,7);c.fill();c.restore();
}

/* ---------- 4. Mapas ---------- */
const gxMy=la=>{la=Math.max(-83,Math.min(83,la));return-180/Math.PI*Math.log(Math.tan(Math.PI/4+la*Math.PI/360))};
const gxN=s=>String(s||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[’'`·]/g,"").replace(/[^a-z0-9]+/g," ").trim();
/* nombres en español, catalán o inglés que no coinciden con el de los datos */
const GXAL={londres:"london","nueva york":"new york city","nova york":"new york city","new york":"new york city",lisboa:"lisbon",roma:"rome",milan:"milan",mila:"milan",florencia:"florence",venecia:"venice",turin:"turin",napoles:"naples",genova:"genoa",atenas:"athens",bruselas:"brussels",brusselles:"brussels",amberes:"antwerpen",brujas:"brugge",ginebra:"geneve",geneva:"geneve",zurich:"zurich",berna:"bern",viena:"vienna",praga:"prague",varsovia:"warsaw",cracovia:"krakow",moscu:"moscow",estambul:"istanbul",copenhague:"copenhagen",estocolmo:"stockholm",edimburgo:"edinburgh",munchen:"munich",colonia:"koln",cologne:"koln",francfort:"frankfurt am main",frankfurt:"frankfurt am main",hamburgo:"hamburg",marsella:"marseille",burdeos:"bordeaux",niza:"nice",lyon:"lyon",perpinan:"perpignan",perpinya:"perpignan",tolosa:"toulouse",oporto:"porto","el cairo":"cairo",marraquech:"marrakesh",marrakech:"marrakesh",tanger:"tangier",rabat:"rabat",fes:"fez",dubay:"dubai","abu dabi":"abu dhabi","la meca":"mecca",riad:"riyadh",jerusalen:"jerusalem",tokio:"tokyo",pekin:"beijing",seul:"seoul",singapur:"singapore",nueva_delhi:"new delhi","nueva delhi":"new delhi",bombay:"mumbai",sidney:"sydney","ciudad de mexico":"mexico city",mexico_df:"mexico city",cdmx:"mexico city","la habana":"havana",bogota:"bogota","los angeles":"los angeles","san francisco":"san francisco",filadelfia:"philadelphia",washington:"washington d c","rio de janeiro":"rio de janeiro",
"la coruna":"a coruna",coruna:"a coruna",gerona:"girona",lerida:"lleida",orense:"ourense",vitoria:"gasteiz",seville:"sevilla",saragossa:"zaragoza","san sebastian":"donostia",eivissa:"ibiza",mahon:"mao","palma de mallorca":"palma","santa cruz de tenerife":"santa cruz de tenerife","las palmas":"las palmas de gran canaria",alacant:"alicante",castello:"castello de la plana",castellon:"castello de la plana",elx:"elche",sitges:"sitges","sant cugat":"sant cugat del valles",hospitalet:"l hospitalet de llobregat"};
const GXPR={"la coruna":"a coruna",gerona:"girona",lerida:"lleida",orense:"ourense",vizcaya:"bizkaia",guipuzcoa:"gipuzkoa",baleares:"illes balears","islas baleares":"illes balears",mallorca:"illes balears",vitoria:"araba",tenerife:"santa cruz de tenerife","gran canaria":"las palmas","comunidad valenciana":"comunitat valenciana","castilla la mancha":"castilla la mancha","islas canarias":"canarias"};
function gxLoad(){
  if(GX.d)return Promise.resolve(GX.d);if(GX.p)return GX.p;
  return GX.p=fetch("vendor/mapas/mapas.json").then(r=>{if(!r.ok)throw new Error("mapas "+r.status);return r.json()}).then(j=>{
    const un=(o,k)=>{const b=[1e9,-1e9,1e9,-1e9],p=new Path2D();let best=null,L=[];
      for(const r of o.r){let x=0,y=0,a=0,sx=0,sy=0,c=[1e9,-1e9,1e9,-1e9],px,py;for(let i=0;i<r.length;i+=2){x+=r[i];y+=r[i+1];if(i)while(x/k-px>180)x-=360*k;if(i)while(x/k-px<-180)x+=360*k;/* Rusia y Fiyi cruzan el meridiano 180 */const X=x/k,Y=gxMy(y/k);i?p.lineTo(X,Y):p.moveTo(X,Y);if(i){const q=px*Y-X*py;a+=q;sx+=(px+X)*q;sy+=(py+Y)*q}px=X;py=Y;if(X<c[0])c[0]=X;if(X>c[1])c[1]=X;if(Y<c[2])c[2]=Y;if(Y>c[3])c[3]=Y}
        p.closePath();const la=(c[2]+c[3])/2,A=Math.abs(a)*Math.cos(Math.atan(Math.sinh(la*Math.PI/180)))**2;L.push([A,c,a?[sx/(3*a),sy/(3*a)]:[(c[0]+c[1])/2,la]]);b[0]=Math.min(b[0],c[0]);b[1]=Math.max(b[1],c[1]);b[2]=Math.min(b[2],c[2]);b[3]=Math.max(b[3],c[3])}
      L.sort((p,q)=>q[0]-p[0]);best=L[0]||[0,b,[0,0]];const m=L.filter(q=>q[0]>=best[0]*.25).map(q=>q[1]);return{p,b,main:[Math.min(...m.map(q=>q[0])),Math.max(...m.map(q=>q[1])),Math.min(...m.map(q=>q[2])),Math.max(...m.map(q=>q[3]))],c:best[2]}};
    const D={c:j.c.map(o=>({i:o.i,...un(o,100)})),p:j.p.map(o=>({n:o.n,...un(o,250)})),a:j.a.map(o=>({n:o.n,...un(o,250)})),t:new Map(),k:new Map(),pr:new Map()};
    for(const l of j.t.split("\n")){const [n,cc,x,y]=l.split("|"),v={cc,x:x/100,y:gxMy(y/100)};for(const q of new Set([n,...n.split("/")])){const z=gxN(q);if(!z)continue;const L=D.t.get(z);L?L.push(v):D.t.set(z,[v])}}
    for(const lg of["es","ca","en"]){let N;try{N=new Intl.DisplayNames([lg],{type:"region"})}catch(e){continue}for(const c of D.c)if(c.i){const z=gxN(N.of(c.i));if(!D.k.has(z))D.k.set(z,c);if(lg==="es")c.n=N.of(c.i)}}
    for(const [z,i] of[["emiratos arabes","AE"],["emiratos","AE"],["uae","AE"],["eau","AE"],["eeuu","US"],["ee uu","US"],["usa","US"],["estats units","US"],["inglaterra","GB"],["uk","GB"],["holanda","NL"],["corea del sur","KR"],["republica checa","CZ"],["turquia","TR"],["arabia saudi","SA"],["costa de marfil","CI"],["marruecos","MA"]]){const c=D.c.find(q=>q.i===i);if(c&&!D.k.has(z))D.k.set(z,c)}
    [...D.p,...D.a].forEach(o=>{for(const q of[o.n,...o.n.split("/")]){const z=gxN(q);for(const w of[z,z.replace(/^(comunidad autonoma del?|comunidad foral de|comunidad de|comunitat|region de|principado de|ciudad autonoma de|illes) /,"")])if(!D.pr.has(w))D.pr.set(w,o)}});
    GX.d=D;GX.err="";return D;
  }).catch(e=>{GX.p=null;GX.err=1;GX.at=Date.now();throw e});
}
const gxCountry=s=>GX.d.k.get(gxN(s))||null,gxProv=s=>{const z=gxN(s);return GX.d.pr.get(GXPR[z]||z)||GX.d.pr.get(z)||null};
/* «Córdoba, Argentina» distingue entre ciudades con el mismo nombre */
function gxPlace(s){
  const [a,...b]=s.split(","),z=gxN(a),L=GX.d.t.get(GXAL[z]||z)||GX.d.t.get(z),c=b.length&&gxCountry(b.join(","));
  if(L){const v=c?L.find(q=>q.cc===c.i):L[0];if(v)return v}const k=gxCountry(s)||(c?null:gxCountry(a));if(k)return{x:k.c[0],y:k.c[1],land:k};const p=gxProv(a);return p?{x:p.c[0],y:p.c[1]}:null;
}
const GXM=[["full","Pantalla completa, oscuro"],["light","Pantalla completa, claro"],["card","Tarjeta"]];
const GXMP={g:"map",mv:1,x:50,y:63,opt:GXM,optn:"Aspecto",f:["text","t2","opt","col","size"],mapa:1};
/* prepara el lienzo, la cámara y los países. fit: caja que debe verse; from: cuánto más lejos empieza */
function gxMap(G,o,fit,from,secs,extra){
  const {ctx,W,H,u,k}=G,m=o.opt||"full",card=m==="card",lt=m==="light",s=u*k,c=fxCol(o),R=card?{x:o.x/100*W-360*s,y:o.y/100*H-225*s,w:720*s,h:450*s}:{x:0,y:0,w:W,h:H},e=gxIO(G,0,.4),tall=H>W*1.5;
  const K=lt?{sea:"#DCE6EC",land:"#FBFAF7",line:"#B9C4CB",ink:"#17181B",pill:"#17181B",pin:"#FFFFFF"}:{sea:"#10161D",land:"#2A333D",line:"#55626F",ink:"#FFFFFF",pill:"#FFFFFF",pin:"#17181B"};
  if(card){ctx.globalAlpha=fxC1(e*1.4);ctx.translate(0,(1-e)*70*u);fxCard(ctx,R.x,R.y,R.w,R.h,36*s,K.sea);G.box(R.x+R.w/2,R.y+R.h/2,R.w,R.h)}else{ctx.globalAlpha=fxC1(Math.min(1,G.p/.3));G.box(W/2,H/2,W*.8,H*.6)}
  ctx.save();if(card)fxRR(ctx,R.x,R.y,R.w,R.h,36*s);else{ctx.beginPath();ctx.rect(0,0,W,H)}ctx.clip();ctx.fillStyle=K.sea;ctx.fillRect(R.x,R.y,R.w,R.h);
  /* zona útil: sin tapar el título, los subtítulos ni los botones de la red social */
  const t=o.t2?(card?74*s:H*.09):0,A=card?{x:R.x+80*s,y:R.y+54*s+t,w:R.w-160*s,h:R.h-90*s-t}:tall?{x:W*.15,y:H*.13+t,w:W*.66,h:H*(VE.subs?.32:.55)-t}:{x:W*.14,y:H*.16+t,w:W*.72,h:H*(VE.subs?.52:.64)-t};
  const fw=Math.max(fit[1]-fit[0],1e-6),fh=Math.max(fit[3]-fit[2],1e-6),z1=Math.min(A.w/fw,A.h/fh),cx=(fit[0]+fit[1])/2,cy=(fit[2]+fit[3])/2,q=fxIO(G.q(0,secs)),z=z1*Math.pow(from,1-q),ox=A.x+A.w/2,oy=A.y+A.h/2;
  const X=(x,Z)=>ox+(x-cx)*(Z||z),Y=(y,Z)=>oy+(y-cy)*(Z||z),off=[-360,0,360].filter(d=>X(-180+d)<R.x+R.w&&X(180+d)>R.x),see=(b,d)=>X(b[0]+d)<R.x+R.w&&X(b[1]+d)>R.x&&Y(b[2])<R.y+R.h&&Y(b[3])>R.y;
  const V={K,R,A,X,Y,z,z1,q,s,c,off,see,lt,card,
    fill(it,col,a,line,lw){for(const d of off)if(see(it.b,d)){ctx.save();ctx.translate(X(d),Y(0));ctx.scale(z,z);ctx.globalAlpha*=a??1;if(col){ctx.fillStyle=col;ctx.fill(it.p)}if(line){ctx.strokeStyle=line;ctx.lineWidth=(lw||1.6)*u/z;ctx.lineJoin="round";ctx.stroke(it.p)}ctx.restore()}},
    /* etiqueta que busca un hueco libre */
    tag(txt,x,y,a,used,gap){const px=(card?26:36)*s,G0=gap<0?px*.5:gap,w=Math.min(gxW(ctx,txt,px,700)+px*1.1,A.w*.8),h=px*1.7,g=G0??px*.9,ok=b=>b[0]>=R.x+8*u&&b[0]+w<=R.x+R.w*(tall&&!card?.86:1)-8*u&&b[1]>=R.y+8*u&&b[1]+h<=R.y+R.h-8*u&&!used.some(p=>b[0]<p[0]+p[2]&&b[0]+w>p[0]&&b[1]<p[1]+p[3]&&b[1]+h>p[1]);
      const P=[[x-w/2,y-g-h],[x-w/2,y+g*.7],[x+g*.8,y-h/2],[x-g*.8-w,y-h/2],[x-w*.1,y-g*1.4-h],[x-w*.9,y+g*1.2]];if(gap<0)P.unshift([x-w/2,y-h/2]);const near=P.length;for(const d of[1.3,2.2,3.2,4.4])for(let i=0;i<12;i++){const n=i*.5236-1.5708;P.push([x+Math.cos(n)*(d*h+w*.45)-w/2,y+Math.sin(n)*d*h-h/2])}const i=P.findIndex(ok),b=P[Math.max(0,i)];used.push([b[0],b[1],w,h]);if(a<=0)return;ctx.save();ctx.globalAlpha*=fxC1(a*1.5);if(i>=near){ctx.strokeStyle=K.pill;ctx.lineWidth=3*s;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(b[0]+w/2,b[1]+h/2);ctx.stroke()}ctx.translate(b[0]+w/2,b[1]+h/2);const t=.7+.3*fxPop(a);ctx.scale(t,t);fxCard(ctx,-w/2,-h/2,w,h,h/2,K.pill);fxT(ctx,txt,0,px*.05,px,{w:700,c:K.pin,max:w-px});ctx.restore()}};
  (extra||GX.d.c).forEach(q=>V.fill(q,K.land,1,K.line));
  return V;
}
function gxMapEnd(G,o,V){
  const {ctx,W,H}=G;if(o.t2){const px=(V.card?38:62)*V.s,y=V.card?V.R.y+58*V.s:H>W*1.5?H*.145:H*.11;if(!V.card){const g=ctx.createLinearGradient(0,0,0,H*.26);g.addColorStop(0,V.K.sea);g.addColorStop(1,V.K.sea+"00");ctx.fillStyle=g;ctx.fillRect(0,0,W,H*.26)}const a=ctx.globalAlpha,q=gxIO(G,.25,.5);ctx.globalAlpha=a*q;fxT(ctx,o.t2,V.R.x+V.R.w/2,y+(1-q)*20*V.s,px,{w:800,c:V.K.ink,max:V.card?V.R.w-80*V.s:W*.72});ctx.globalAlpha=a}ctx.restore();
}
/* la etiqueta va dentro si la zona es grande; si no, justo encima, para no taparla */
const gxTop=L=>L.map((q,i)=>[q,i]).sort((a,b)=>(a[0].c?a[0].c[1]:a[0].y)-(b[0].c?b[0].c[1]:b[0].y)); /* las etiquetas del norte, primero */
const gxGap=(V,q)=>{const h=(q.main[3]-q.main[2])*V.z1;return h>(V.card?120:165)*V.s?-1:h/2+8*V.s};
/* caja que contiene los sitios, sin acercarse más de la cuenta */
function gxFit(P,min){const X=P.map(p=>p.x),Y=P.map(p=>p.y);let b=[Math.min(...X),Math.max(...X),Math.min(...Y),Math.max(...Y)];const w=Math.max(b[1]-b[0],min),h=Math.max(b[3]-b[2],min*.7),x=(b[0]+b[1])/2,y=(b[2]+b[3])/2;return[x-w/2,x+w/2,y-h/2,y+h/2]}
/* si el camino más corto cruza el Pacífico, se cruza */
function gxNear(P,seq){const o=[];P.forEach((p,i)=>{let x=p.x;const r=seq?o[i-1]?.x:o[0]?.x;if(r!=null){while(x-r>180)x-=360;while(x-r<-180)x+=360}o.push({...p,x})});return o}
/* carga los datos la primera vez; mientras, no dibuja nada */
function gxReady(G,o,need){
  if(!GX.d){if(!GX.err||Date.now()-GX.at>8000)gxLoad().then(()=>{veDrawSoon();if(VE.tab==="gfx")gxGrid();else if(sel()?.fxk&&FX[sel().fxk].mapa)veRenderInsp()}).catch(()=>{if(!GX.told){GX.told=1;toast(i18Str("No se ha podido cargar el mapa. Comprueba la conexión."))}});return null}
  const miss=[],L=G.L.map(t=>{const [n,sub]=fxPair(t),p=need(n);if(!p)miss.push(n);return p?{...p,t:sub||n.split(",")[0],o:p}:null}).filter(Boolean);GX.miss.set(o.id,miss);return L;
}
function gxDot(ctx,x,y,r,c,p,ring){ctx.save();if(ring){const q=(p*.8)%1;ctx.globalAlpha*=(1-q)*.6;ctx.fillStyle=c;ctx.beginPath();ctx.arc(x,y,r*(1+q*2.4),0,7);ctx.fill();ctx.restore();ctx.save()}ctx.fillStyle=c;ctx.strokeStyle="#fff";ctx.lineWidth=r*.38;ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fill();ctx.stroke();ctx.restore()}
function gxPlane(c,x,y,s,a,col,line){c.save();c.translate(x,y);c.rotate(a);c.scale(s,s);c.beginPath();[[1,0],[.8,.11],[.25,.13],[-.2,.85],[-.42,.85],[-.18,.13],[-.68,.11],[-.88,.38],[-1.02,.38],[-.9,0],[-1.02,-.38],[-.88,-.38],[-.68,-.11],[-.18,-.13],[-.42,-.85],[-.2,-.85],[.25,-.13],[.8,-.11]].forEach(([p,q],i)=>i?c.lineTo(p,q):c.moveTo(p,q));c.closePath();c.fillStyle=col;c.strokeStyle=line;c.lineWidth=.16;c.lineJoin="round";c.stroke();c.fill();c.restore()}
Object.assign(FX,{
"map-pins":{...GXMP,n:"Mapa con puntos",a:"mapa puntos ciudades tiendas donde estamos chinchetas",dur:5,t2:"Dónde estamos",txt:"Barcelona\nMadrid\nValencia\nSevilla",d:"Un punto por sitio, en cualquier parte del mundo. Escribe una ciudad o un país por línea. Si hay dos con el mismo nombre, añade el país: Córdoba, Argentina.",
  draw(G,o){const L=gxReady(G,o,gxPlace);if(!L)return;const P=gxNear(L),V=gxMap(G,o,P.length?gxFit(P,5):[-60,60,-60,40],.45,1.3),{ctx}=G,U=[];const st=Math.min(.28,Math.max(.05,(G.d-2.4)/Math.max(1,P.length)));
    P.forEach((p,i)=>{const e=G.q(.9+i*st,.4);if(e>0)U.push([V.X(p.x)-16*V.s,V.Y(p.y)-16*V.s,32*V.s,32*V.s])});P.forEach((p,i)=>{const e=G.q(.9+i*st,.4);if(e>0)gxDot(ctx,V.X(p.x),V.Y(p.y),(V.card?11:15)*V.s*fxPop(e),V.c,G.p+i*.3,1)});if(P.length<=14)gxTop(P).forEach(([p,i])=>{const e=G.q(1+i*st,.4);V.tag(p.t,V.X(p.x),V.Y(p.y),e,U)});gxMapEnd(G,o,V)}},
"map-route":{...GXMP,n:"Mapa con ruta",a:"mapa ruta viaje avion trayecto envio recorrido",dur:5,t2:"",txt:"Barcelona\nDubái",f:["text","t2l","opt","col","size"],t2l:1,t2n:"Título (opcional)",d:"Una línea viaja de un sitio al siguiente. Escribe un sitio por línea, en orden.",
  draw(G,o){const L=gxReady(G,o,gxPlace);if(!L)return;const P=gxNear(L,1),S=[];for(let i=1;i<P.length;i++){const a=P[i-1],b=P[i],dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy),n=dx>=0?1:-1;S.push({a,b,d,m:{x:(a.x+b.x)/2+dy*.22*n,y:(a.y+b.y)/2-dx*.22*n}})}
    const at=(q,t)=>({x:(1-t)**2*q.a.x+2*t*(1-t)*q.m.x+t*t*q.b.x,y:(1-t)**2*q.a.y+2*t*(1-t)*q.m.y+t*t*q.b.y}),V=gxMap(G,o,P.length?gxFit([...P,...S.map(q=>at(q,.5))],4):[-60,60,-60,40],.6,1.2),{ctx}=G,U=[],s=V.s,T=S.reduce((a,q)=>a+q.d,0),go=fxIO(G.q(.9,Math.min(3.4,Math.max(1,G.d-2.2))))*T;let ac=0,tip=null;
    ctx.lineCap="round";for(const q of S){const e=fxC1((go-ac)/q.d),dr=(t,c,w,ds)=>{if(t<=0)return;ctx.save();ctx.setLineDash(ds);ctx.strokeStyle=c;ctx.lineWidth=w*s;ctx.beginPath();for(let i=0;i<=40;i++){const p=at(q,t*i/40);i?ctx.lineTo(V.X(p.x),V.Y(p.y)):ctx.moveTo(V.X(p.x),V.Y(p.y))}ctx.stroke();ctx.restore()};ctx.save();ctx.globalAlpha*=.35;dr(1,V.K.ink,4,[2*s,14*s]);ctx.restore();dr(e,V.c,V.card?7:9,[]);if(e>0&&(e<1||q===S[S.length-1]))tip=[q,e];ac+=q.d}
    ac=0;const hit=P.map((p,i)=>{const h=i?(ac+=S[i-1].d):0;return G.p>.6&&go>=h-T*.02?1:0});P.forEach((p,i)=>{const X=V.X(p.x),Y=V.Y(p.y);U.push([X-18*s,Y-18*s,36*s,36*s]);if(hit[i]||!i)gxDot(ctx,X,Y,(V.card?11:15)*s*fxPop(G.q(.4,.4)),V.c,G.p,1)});P.forEach((p,i)=>V.tag(p.t,V.X(p.x),V.Y(p.y),i?hit[i]?1:0:G.q(.6,.4),U));
    if(tip&&tip[1]<.985){const [q,e]=tip,a=at(q,e),b=at(q,Math.min(1,e+.02)),X=V.X(a.x),Y=V.Y(a.y);if(q.d>4)gxPlane(ctx,X,Y,(V.card?30:42)*s,Math.atan2(V.Y(b.y)-Y,V.X(b.x)-X),"#FFFFFF","#17181B");else gxDot(ctx,X,Y,18*s,"#FFFFFF",0,0)}gxMapEnd(G,o,V)}},
"map-country":{...GXMP,n:"País destacado",a:"mapa pais destacado mundo zoom",dur:4.5,t2:"",txt:"Emiratos Árabes Unidos",f:["text","t2l","opt","col","size"],t2l:1,t2n:"Título (opcional)",d:"Del mundo entero al país, que se ilumina con tu color. Escribe un país por línea.",
  draw(G,o){const L=gxReady(G,o,s=>gxCountry(s)||gxPlace(s)?.land||null);if(!L)return;const B=L.map(q=>q.main),b=B.length?[Math.min(...B.map(q=>q[0])),Math.max(...B.map(q=>q[1])),Math.min(...B.map(q=>q[2])),Math.max(...B.map(q=>q[3]))]:[-60,60,-60,40],w=Math.max(b[1]-b[0],2.5)*.18,h=Math.max(b[3]-b[2],2)*.18,f=[b[0]-w,b[1]+w,b[2]-h,b[3]+h],V=gxMap(G,o,f,Math.max(.02,Math.min(.6,Math.max(f[1]-f[0],(f[3]-f[2])*.8)/170)),1.9),{ctx}=G,U=[];
    L.forEach((q,i)=>{const e=G.q(1.2+i*.2,.6);V.fill(q.o,V.c,e,e>.2?"#FFFFFF":0,3)});gxTop(L).forEach(([q,i])=>V.tag(q.t,V.X(q.c[0]),V.Y(q.c[1]),G.q(1.7+i*.2,.4),U,gxGap(V,q)));gxMapEnd(G,o,V)}},
"map-spain":{...GXMP,n:"Mapa de España",a:"mapa espana provincias comunidades autonomas catalunya",dur:5,t2:"Enviamos a",txt:"Barcelona\nGirona\nMadrid",d:"Provincias o comunidades que se iluminan una a una. Escribe una por línea.",
  draw(G,o){const L=gxReady(G,o,gxProv);if(!L)return;const can=L.some(q=>q.b[0]<-9.6&&q.b[2]>gxMy(37)),full=can?[-13.8,4.6,gxMy(43.9),gxMy(34.4)]:[-9.5,4.5,gxMy(43.9),gxMy(35.8)],bb=L.map(q=>q.main),b=bb.length?[Math.min(...bb.map(q=>q[0])),Math.max(...bb.map(q=>q[1])),Math.min(...bb.map(q=>q[2])),Math.max(...bb.map(q=>q[3]))]:full,near=b[1]-b[0]<5&&b[0]>-9.5,x=(b[0]+b[1])/2,y=(b[2]+b[3])/2,f=near?[x-4,x+4,y-3.6,y+3.6]:full,V=gxMap(G,o,f,near?.44:.8,near?1.8:1,GX.d.c.filter(c=>["PT","FR","AD","MA","DZ"].includes(c.i))),{ctx}=G,U=[],st=Math.min(.35,Math.max(.05,(G.d-2)/Math.max(1,L.length))),t0=near?1.3:.8;
    const all=L.some(q=>GX.d.p.includes(q.o)),base=all||!L.length?GX.d.p:GX.d.a;base.forEach(q=>V.fill(q,V.lt?"#FFFFFF":"#3A4552",1,V.K.line,1.4));if(can){const bx=[V.X(-13.75),V.Y(gxMy(36.75)),V.X(-8.3)-V.X(-13.75),V.Y(gxMy(34.55))-V.Y(gxMy(36.75))];ctx.strokeStyle=V.K.line;ctx.lineWidth=2*G.u;ctx.strokeRect(...bx)}
    L.forEach((q,i)=>V.fill(q.o,V.c,G.q(t0+i*st,.45),"#FFFFFF",2.4));if(L.length<=12)gxTop(L).forEach(([q,i])=>V.tag(q.t,V.X(q.c[0]),V.Y(q.c[1]),G.q(t0+.15+i*st,.4),U,gxGap(V,q)));gxMapEnd(G,o,V)}}
});
for(const [k,F] of Object.entries(FX))if(["rot","gra","map"].includes(F.g)&&!I18N[F.n])I18N[F.n]=[F.n,F.n];

/* al exportar, el mapa tiene que estar cargado antes del primer fotograma */
const fxEnsureGx=fxEnsure;
fxEnsure=async function(){if(VE.texts.some(t=>FX[t.fxk]?.mapa))await gxLoad().catch(()=>{});return fxEnsureGx()};

/* ---------- 5. Ajustes y panel ---------- */
const veInspTextGx=veInspText;
veInspText=function(o){
  const h=veInspTextGx(o),F=FX[o.fxk];if(!F||!["rot","gra","map"].includes(F.g))return h;const M=F.mapa&&GX.miss.get(o.id)||[],bad=F.g==="gra"&&!["ch-pct","ch-num"].includes(o.fxk)?fxLines(o).filter(l=>gxRow(l).x.no):[];
  const w=M.length?`${i18Str("No encuentro en el mapa")}: ${M.map(esc).join(", ")}. ${i18Str("Prueba con la ciudad grande más cercana.")}`:bad.length?`${i18Str("Falta la cifra en")}: ${bad.map(esc).join(", ")}. ${i18Str("Escríbelo así: Enero::120")}`:"";
  return h.replace("</textarea></label>",`</textarea></label>${w?`<p class="note" role="alert" style="margin:0 0 10px;color:var(--bad)">${w}</p>`:""}`).replace('data-i="fx"','data-i="gfx"').replace(F.mapa&&o.opt!=="card"?`<p class="note" style="margin:8px 0 0">Arrástralo sobre el vídeo para moverlo.</p>`:"\0","")+(F.mapa?`<p class="note" style="margin:8px 0 12px" data-noi18n>${i18Str("Mapas")}: Natural Earth, IGN, GeoNames</p>`:"");
};
function gxGrid(){
  const b=veEl("ve-gfx");if(!b)return;const S=[["rot","Rótulos","El nombre de quien habla, un sitio o un titular."],["gra","Gráficas","Escribe tus datos y se dibujan solos."],["map","Mapas","Ciudades, rutas, países y provincias."]];
  b.innerHTML=`<p class="note" style="margin:0 0 6px">${i18Str("Toca uno y se pone donde está el cursor. Después cambias el texto y los datos.")}</p>`+S.map(([g,n,d])=>`<h3>${i18Str(n)}</h3><p class="note" style="margin:0 0 8px">${i18Str(d)}</p><div class="fx-grid">${Object.entries(FX).filter(([,F])=>F.g===g).map(([k,F])=>`<button class="fx-it" data-a="ve" data-k="fxAdd" data-i="${k}" title="${esc(i18Str(F.d))}"><canvas width="135" height="240" data-fx="${k}"></canvas><span>${esc(i18Str(F.n))}</span></button>`).join("")}</div>`).join("");
  const C=[...b.querySelectorAll("canvas")];let i=0;const go=()=>{const c=C[i++];if(c?.isConnected){fxDemo(c,.58);requestAnimationFrame(go)}};(document.fonts?.ready||Promise.resolve()).then(()=>requestAnimationFrame(go));
}
VTABS.splice(VTABS.findIndex(t=>t[0]==="text")+1,0,["gfx","Rótulos y gráficas"]);
SXG.find(g=>g[0]==="text")[2].push(["gfx","Rótulos y gráficas"]);
const veTabGx=veTab;
veTab=function(k){
  if(!veEl("ve-gfx")){const b=document.querySelector("#veRoot .ved-b");if(b){const d=document.createElement("div");d.dataset.pane="gfx";d.id="ve-gfx";d.hidden=true;b.append(d);
    const on=e=>{const c=e.target.closest(".fx-it")?.querySelector("canvas");if(c)fxLoop(c)},off=e=>{if(!e.relatedTarget?.closest?.(".fx-it"))fxLoop(null)};d.addEventListener("pointerover",on);d.addEventListener("focusin",on);d.addEventListener("pointerout",off);d.addEventListener("focusout",off)}}
  veTabGx(k);if(k==="gfx")gxGrid();
};

/* ---------- 6. «Pide un cambio» ---------- */
function gxPut(k,text,t2){
  const T=veTotal(),o={...fxItem(k),id:veId("t"),text};if(t2!=null)o.t2=t2;o.start=r2(Math.max(0,Math.min(VE.t,T-Math.min(T,2.5))));o.dur=r2(Math.max(.5,Math.min(o.dur,T-o.start)));VE.texts.unshift(o);return o;
}
const gxDel=g=>{const n=VE.texts.length;VE.texts=VE.texts.filter(t=>FX[t.fxk]?.g!==g);return n-VE.texts.length};
/* sitios que se nombran en una frase */
function gxNames(s){
  const W=s.replace(/[.:;()]/g," ").split(/\s+/).filter(Boolean),o=[],skip=/^(un|una|el|la|los|las|de|del|a|al|en|y|e|i|con|por|para|que|mapa|ruta|viaje|pon|ponme|haz|anade|crea|quiero|desde|hasta|se|vea|donde|estamos|video|provincias?|pais|paises|ciudades?|comunidades|gran|vic|as|son|van|sal|os|ir|tras)$/;
  for(let i=0;i<W.length;){let hit=0;for(let n=Math.min(4,W.length-i);n>0;n--){const t=W.slice(i,i+n).join(" ").replace(/^,+|,+$/g,"");if(n===1&&skip.test(gxN(t))&&!/^\p{Lu}/u.test(t)||/,\s/.test(t)||t.length<3)continue;if(n>1&&skip.test(gxN(W[i]))&&!/^\p{Lu}/u.test(W[i]))continue;if(gxProv(t)||gxPlace(t)){o.push(t);hit=n;break}}i+=hit||1}
  return[...new Set(o)];
}
async function gxAskMap(q){
  try{await gxLoad()}catch(e){return"!no se ha podido cargar el mapa: comprueba la conexión"}
  const L=q.Q.length?q.Q:gxNames(q.raw);if(!L.length)return"!dime qué sitios salen en el mapa: «mapa con Barcelona, Madrid y Valencia» o «mapa de Barcelona a Dubái»";
  const route=L.length>1&&(/\b(ruta|viaje|recorrido|trayecto|vuelo|envio)\b/.test(q.n)||/\b(de|desde) .+ (a|hasta) /.test(q.n)&&!/,/.test(q.raw)),prov=/\b(provincias?|comunidad(es)?( autonomas?)?)\b/.test(q.n)&&L.every(gxProv),land=L.every(gxCountry);
  gxPut(route?"map-route":prov?"map-spain":land?"map-country":"map-pins",L.join("\n"),"");return`${i18Str("mapa puesto con")} ${L.join(", ")}`;
}
function gxAskChart(q){
  const t=q.raw.replace(/\u0001\d+\u0002/g," ").replace(/^.*?\b(?:gr[aá]fic[oa]s?|barras|circular|l[ií]neas?|porcentaje|datos)\b(?:\s+(?:de|en))?(?:\s+(?:barras|l[ií]neas?|circular|tarta))?\s*(?:con|de|:)?\s*/i,""),R=[];
  for(const p of t.split(/,(?!\d)|\s+(?:y|i|and)\s+|\n|;/)){const r=gxRow(p.trim().replace(/^(?:con|de|en)\s+/i,""));if(!r.x.no)R.push([r.n,gxFmt(r.x.v,r.x).trim()])}
  if(!R.length)return"!dime los datos de la gráfica: «gráfica con Enero 10, Febrero 25 y Marzo 60»";
  const one=R.length===1,pc=/%|\bpor ciento\b/.test(q.raw),k=one?pc?"ch-pct":"ch-num":/\b(circular|tarta|quesito|donut|reparto)\b/.test(q.n)?"ch-donut":/\b(linea|evolucion)\b/.test(q.n)?"ch-line":R.length===2&&/\b(antes|despues|ahora)\b/.test(q.n)?"ch-vs":R.some(r=>r[0].length>9)?"ch-rows":"ch-bars";
  gxPut(k,one?`${R[0][1]}\n${R[0][0]}`.trim():R.map(r=>r.join("::")).join("\n"),q.Q[0]||"");return`${i18Str("gráfica puesta con")} ${R.length} ${i18Str(R.length===1?"dato":"datos")}`;
}
IAR.unshift(
  [/\bmapas?\b/,q=>{if(q.off)return gxDel("map")?"mapa quitado":"!no hay ningún mapa puesto";const z={...q};q.X.push(()=>gxAskMap(z));return" "}],
  [/\bgrafic[oa]s?\b/,q=>q.off?gxDel("gra")?"gráfica quitada":"!no hay ninguna gráfica puesta":gxAskChart(q)],
  [/\b(rotulos?|nombre y cargo|lower thirds?)\b/,q=>{if(q.off)return gxDel("rot")?"rótulo quitado":"";if(!q.Q.length)return"!escribe el nombre entre comillas: «pon un rótulo \"Marta Ruiz\" \"Directora\"»";gxPut("lt-bar",q.Q[0],q.Q[1]||"");return`${i18Str("rótulo puesto")}: «${q.Q[0]}»`}]
);
/* una gráfica o un mapa llevan comas y cifras: la frase se lee entera, hasta la siguiente orden */
const iaSplitGx=iaSplit;
iaSplit=t=>{
  const O=[],re=/(?:^|(?<=[.;\n,]\s*|\s[yi]\s+))((?:[^.;\n,"«“]|\.(?=\d))*?(?:mapa|gr[aá]fic[oa]|r[oó]tulo)(?:[^;\n.]|\.(?=\d))*?)(?=$|[;\n]|\.(?!\d)|(?:,|\s+[yi])\s+(?:pon|quita|sube|baja|cambia|añade|haz|mejora|iguala|corta|recorta|acelera|(?:los |unos )?subt[ií]tul|m[uú]sica|m[aá]s |menos )[^\s]*)/giu;
  const rest=String(t).normalize("NFC").replace(re,m=>{const Q=[],raw=m.trim().replace(/^(?:,|y|i)\s+/,"").replace(/[«“"]([^«»“”"]{1,160})[»”"]/g,(_,q)=>{Q.push(q.trim());return` \u0001${Q.length-1}\u0002`});O.push({raw,n:iaN(raw.replace(/\u0001\d+\u0002/g," ")).replace(/\s+/g," ").trim(),Q});return" "}).replace(/^[\s,.;]*(?:[yi]\s+)?|[\s,;]+$/g,"");
  return O.length?[...O,...rest.trim()?iaSplitGx(rest):[]]:iaSplitGx(t);
};
for(const [k,v] of Object.entries({
"Rótulos":["Rètols","Lower thirds"],"Gráficas":["Gràfiques","Charts"],"Mapas":["Mapes","Maps"],"Rótulos y gráficas":["Rètols i gràfiques","Titles and charts"],
"Nombre con barra":["Nom amb barra","Name with bar"],"Nombre en bloques":["Nom en blocs","Name in blocks"],"Nombre elegante":["Nom elegant","Elegant name"],"Nombre en cristal":["Nom en vidre","Glass name"],"Lugar":["Lloc","Place"],"Titular de noticia":["Titular de notícia","News headline"],
"Barras":["Barres","Bars"],"Comparativa":["Comparativa","Comparison"],"Línea":["Línia","Line"],"Circular":["Circular","Donut"],"Porcentaje":["Percentatge","Percentage"],"Cifra grande":["Xifra gran","Big number"],"Antes y después":["Abans i després","Before and after"],
"Mapa con puntos":["Mapa amb punts","Map with pins"],"Mapa con ruta":["Mapa amb ruta","Route map"],"País destacado":["País destacat","Highlighted country"],"Mapa de España":["Mapa d'Espanya","Map of Spain"],
"El nombre de quien habla, un sitio o un titular.":["El nom de qui parla, un lloc o un titular.","The speaker's name, a place or a headline."],"Escribe tus datos y se dibujan solos.":["Escriu les teves dades i es dibuixen soles.","Type your data and it draws itself."],"Ciudades, rutas, países y provincias.":["Ciutats, rutes, països i províncies.","Cities, routes, countries and provinces."],
"Toca uno y se pone donde está el cursor. Después cambias el texto y los datos.":["Toca'n un i es posa on hi ha el cursor. Després canvies el text i les dades.","Tap one to place it at the playhead. Then change the text and data."],
"Tarjeta oscura":["Targeta fosca","Dark card"],"Tarjeta clara":["Targeta clara","Light card"],"Sin fondo":["Sense fons","No background"],"Pantalla completa, oscuro":["Pantalla completa, fosc","Full screen, dark"],"Pantalla completa, claro":["Pantalla completa, clar","Full screen, light"],"Tarjeta":["Targeta","Card"],
"Cargo o empresa":["Càrrec o empresa","Role or company"],"Dirección o fecha":["Adreça o data","Address or date"],"Etiqueta":["Etiqueta","Tag"],"Título (opcional)":["Títol (opcional)","Title (optional)"],"Fondo":["Fons","Background"],"Aspecto":["Aspecte","Look"],
"No encuentro en el mapa":["No trobo al mapa","Not found on the map"],"Prueba con la ciudad grande más cercana.":["Prova amb la ciutat gran més propera.","Try the nearest large city."],"Falta la cifra en":["Falta la xifra a","Number missing in"],"Escríbelo así: Enero::120":["Escriu-ho així: Gener::120","Write it like this: January::120"],
"No se ha podido cargar el mapa. Comprueba la conexión.":["No s'ha pogut carregar el mapa. Comprova la connexió.","The map could not be loaded. Check your connection."]
}))I18N[k]=I18N[k]&&I18N[k][0]!==I18N[k][1]?I18N[k]:v;
