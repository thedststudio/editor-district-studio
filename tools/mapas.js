/* Prepara vendor/mapas/mapas.json: países, provincias y comunidades de España y ciudades, ya reducidos para el editor.
   Uso: node tools/mapas.js <carpeta con los paquetes de npm world-atlas, es-atlas, all-the-cities, i18n-iso-countries y topojson-client> */
const fs=require("fs"),path=require("path"),dir=path.resolve(process.argv[2]||"node_modules"),R=n=>require(path.join(dir,n));
const {feature}=R("topojson-client"),world=R("world-atlas/countries-50m.json"),es=R("es-atlas/es/provinces.json"),iso=R("i18n-iso-countries/codes.json"),cities=R("all-the-cities");
const a2={};iso.forEach(([a,,n])=>a2[n]=a);
/* cada contorno: enteros, el primero suelto y los demás como diferencia con el anterior */
function rings(g,k,min){
  const P=g.type==="Polygon"?[g.coordinates]:g.coordinates,out=[];
  for(const p of P)for(const r of p){
    const o=[];let px,py;for(const [x,y] of r){const a=Math.round(x*k),b=Math.round(y*k);if(o.length&&a===px&&b===py)continue;o.push(o.length?a-px:a,o.length?b-py:b);px=a;py=b}
    if(o.length>=min*2)out.push(o)}
  return out;
}
const c=feature(world,world.objects.countries).features.filter(f=>f.id!=="010").map(f=>({i:a2[f.id]||"",r:rings(f.geometry,100,4)}));
/* Canarias se acerca a la península, como en los mapas del tiempo */
const near=f=>{if(!["35","38","05"].includes(f.id))return f;const mv=a=>typeof a[0]==="number"?[a[0]+4.7,a[1]+7.1]:a.map(mv);return{...f,geometry:{...f.geometry,coordinates:mv(f.geometry.coordinates)}}};
const part=(o,cut)=>feature(es,es.objects[o]).features.filter(f=>!/Gibraltar/.test(f.properties.name)).map(f=>{const q=(cut&&f.id==="35"||cut&&f.id==="38"||!cut&&f.id==="05")?near(f):f;return{n:f.properties.name,r:rings(q.geometry,250,4)}});
const L=cities.filter(x=>x.population>=60000||x.featureCode==="PPLC"||x.country==="ES"&&x.population>=2500||["AE","AD"].includes(x.country)&&x.population>=2000);
L.sort((a,b)=>(b.country==="ES"&&b.population>=50000)-(a.country==="ES"&&a.population>=50000)||b.population-a.population);
const t=L.map(x=>`${x.name}|${x.country}|${x.loc.coordinates.map(v=>Math.round(v*100)).join("|")}`).join("\n");
const out=path.join(__dirname,"../vendor/mapas");fs.mkdirSync(out,{recursive:true});const s=JSON.stringify({c,p:part("provinces",1),a:part("autonomous_regions",0),t});fs.writeFileSync(path.join(out,"mapas.json"),s);
console.log(c.length,"países",L.length,"ciudades",Math.round(s.length/1024),"KB",Math.round(require("zlib").gzipSync(s).length/1024),"KB comprimido");
