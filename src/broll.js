/* B-roll gratis sin clave (lo usa src/fase2.js). Todo es CC0 o dominio público: sirve para trabajos de clientes y no hay que citar a nadie.
   - BRCLIPS: clips elegidos a mano de Wikimedia Commons. La búsqueda libre de vídeos de allí trae de todo (política, desnudos…), por eso no se usa.
   - Fotos que se ponen con movimiento de cámara: las de Unsplash de cuando eran CC0, guardadas en Commons, y de reserva StockSnap y Rawpixel por Openverse.
   A esas webs solo se les manda la palabra que se busca, nunca el vídeo ni lo que se dice en él.
   Para añadir un clip: "carpeta|Nombre_del_archivo|1080 (o 0 si se usa el original)|segundos|temas en inglés". */
const BRCLIPS=`
2/2a|Big_City_Life.webm|1080|14|street city people walking shopping crowd
8/80|Nespresso_machine.ogv|1080|45|coffee espresso breakfast
5/5c|Baking_cookies.ogv|1080|20|baking cookie oven dessert bakery kitchen
e/ef|Running_Stream_Of_Water.webm|1080|23|water nature river
c/c6|First_Great_Western_43035_in_Dawlish_2016.webm|1080|11|train sea travel beach
a/ad|Machine_à_café_à_l'hôtel_de_la_Cloche_(Dole,_Jura,_France).webm|1080|61|coffee hotel breakfast
9/95|Raindrops_against_the_window_in_the_night_city,_Las_Palmas.webm|0|18|night city rain window
0/03|Le_Mot_de_la_Faim_(restaurant)_-_démonstration_Cancoillotte.webm|1080|24|restaurant food cheese
7/7a|Close-up_View_Of_Blue_Flowers.webm|1080|11|flower garden spring nature
e/e9|Pale_Pink_Petunia.webm|1080|13|flower garden spring
4/4f|Howling_Husky_Dog.webm|0|47|dog pet
2/22|Préparation_des_brochettes_dans_un_restaurant_japonais_à_Lyon.webm|1080|15|restaurant cooking barbecue chef food meat
f/f6|Barbecue_coréen_à_Lyon_(France)_en_2019.webm|1080|11|barbecue meat restaurant food
1/15|Vidéo_de_wok_(Sunsep,_Beynost).webm|1080|16|chef cooking kitchen restaurant
8/82|Cuisine_au_wok_au_Sun_Sep_(Beynost).webm|1080|25|chef cooking fire kitchen restaurant
6/6f|Gazeta.ogg|1080|14|newspaper coffee reading news
2/2b|Cooking_Chicken_and_Rice.webm|1080|28|cooking kitchen food chicken
7/75|@sanmartindelosllanosaldia6_sangria_disfrutalavida.webm|0|7|cocktail drink summer bar
7/7d|Milchkochen.webm|1080|11|milk cooking kitchen
2/2d|Hochhäusern.webm|0|22|skyline building sunset city business
2/26|Fruits_and_Vegetables_(20150209-FPAC-KLS-0011).webm|1080|40|vegetable cooking healthy food kitchen
f/fd|Fruits_and_Vegetables_(20150209-FPAC-KLS-0016).webm|1080|66|vegetable cooking healthy food
f/f8|Candles+camera_dolly.ogv|1080|70|candle night relax
5/5b|ABOedit2015-Video.webm|1080|7|fire
2/27|Golden_sunset_filmed_in_January.webm|1080|37|sunset sky cloud
d/d2|DiagonalCrosswalkYongeDundas.webm|1080|57|street city people walking crowd
e/ed|Burmese_Kitten_Grooming_Itself.webm|1080|45|cat pet
5/5d|Ocean_in_Sommaroy.webm|1080|15|sea water relax
a/a9|Sunset_on_Eiffel_Tower_in_Paris_-_Vimeo.webm|1080|15|paris travel sunset city
3/3a|A_grazing_horse_at_the_Écomusée_de_la_Bintinais.webm|1080|37|horse farm
1/18|Marmalade_Hoverfly_garden_31_7_2020_2b_4K_UHD.webm|0|27|flower garden summer
4/47|Tokyo_-_Kawagoe_train_passing_by_platform.webm|1080|19|train travel transport
c/c1|Bigora_waterfall.webm|1080|15|waterfall nature water forest
d/d3|Ajdovscina,_waterfall_near_the_Hubelj_Ironworks_01.webm|1080|7|waterfall nature water
9/91|Shanghai_Bund,_Lujiazui_Skyline_Timelapse.webm|1080|37|skyline city night timelapse business
5/50|View_of_Statue_of_Liberty_on_a_Boat.webm|1080|16|new-york travel
2/29|Sunny_waves_at_Cattle_Point_(40789227201).webm|1080|16|beach sea wave summer
5/56|Snow_falling_in_Charlton_MA_2025-12-14.webm|1080|15|snow winter christmas
e/e0|Black_Cat_walking.webm|1080|19|cat pet
5/54|Cascata_delle_Marmore_(Terni,_Italy).webm|1080|6|waterfall nature water
2/21|Body_surfing_a_wave.webm|1080|18|sea wave surf beach
8/8b|Airport_moving_walkway.webm|1080|20|airport travel
a/aa|Airplane_Landing_Timelapse.webm|1080|3|airplane airport travel
d/dc|2e_étape_du_Tour_de_l'Ain_2018_à_Leyssard.webm|1080|21|bicycle sport race
5/56|Peloton_lors_de_la_première_étape_du_Tour_de_l'Ain_2020_à_Chavannes-sur-Suran.webm|1080|9|bicycle sport race
d/d2|Aerial_view_of_sea_and_boats.webm|1080|37|sea boat drone
1/1e|Machine_pour_creuser_l'emplacement_de_la_canalisation_Route_de_Genève_(Saint-Maurice-de-Beynost)_en_2019.webm|1080|19|construction machine
c/cd|Grue_de_chantier_à_Ambérieux-en-Dombes_en_janvier_2022.webm|1080|21|construction building
8/8e|Fountain_Garden_Patio_Area.webm|1080|27|fountain garden water
e/ef|Welding_a_water_supply_pipe.webm|1080|13|welding work factory
b/b0|EPIC_New_Science_from_1_Million_Miles_Away_I-thjfN-B9c.webm|1080|75|earth world planet
2/2f|GranVia-2020_01_09-11.webm|1080|11|madrid city night street snow winter
2/29|Paseo-de-las-Delicias-2021_01_21-01.webm|1080|25|taxi car night madrid city
4/43|Грнчарско_колце.webm|1080|20|pottery craft handmade
e/e0|StreamOfFlowingWater.webm|1080|56|water river nature
7/7b|FFM_-_Münchener_Straße,_Grünschaltung_Auto-_und_Straßenbahnampel.webm|1080|5|traffic street
5/56|Centre_de_Cultura_Contemporània_de_Barcelona_-_very_long_escalators_-_2026.webm|1080|49|barcelona escalator
1/18|Hyperlapse_Frisco_main_St_and_Coleman_Blvd_-_July_2026.webm|1080|10|traffic street timelapse city car
9/91|3D_printing_time-lapse_2026.webm|1080|25|technology printing
`.trim().split("\n").map(l=>{const [d,n,q,s,t]=l.split("|"),e=encodeURIComponent(n),U="https://upload.wikimedia.org/wikipedia/commons/";
  return{id:"cv"+d.slice(2)+n.length+n.charCodeAt(0),vid:1,tags:t.split(" "),dur:+s,by:"Vídeo",img:`${U}thumb/${d}/${e}/330px--${e}.jpg`,url:+q?`${U}transcoded/${d}/${e}/${e}.${q}p.vp9.webm`:U+d+"/"+e,page:"https://commons.wikimedia.org/wiki/File:"+e}});

/* De lo que se escribe o se dice (español, catalán) a lo que se busca (inglés): "búsqueda en inglés|palabras". Con * vale cualquier final.
   La primera palabra inglesa es el tema; las demás también valen. */
const BRTEMAS=`
coffee,espresso|cafe,cafes,cafeteria*,espresso,capuchino*,cappuccino,barista*,cafete*
tea,teapot|te verde,infusion*,tetera*
breakfast|desayun*,esmorza*
restaurant,dinner,table|restaurant*,bar,bares,terraza*,terrass*,comensal*
chef,cooking,kitchen|chef*,cociner*,cuiner*
cooking,kitchen|cocina,cocinas,cocinar,cocinamos,cocinando,cocinado,receta*,cuina,cuinar,recepta,receptes
food,meal|comida*,comer,plato,platos,menu,menus,menjar,plat,plats,gastronom*,tapas,cena,cenar,sopar,dinar
vegetable,salad|verdura*,hortaliza*,ensalada*,amanida*,vegetal*,vegan*,vegetarian*
fruit|fruta*,fruites,fruita,manzana*,naranja*,fresas
healthy,salad,vegetables|saludable*,nutricion*,dieta*,nutricio*,dietista*
bread,bakery,flour|pan,panaderia*,horno*,pa,forn,fleca,masa madre
cake,dessert|pastel*,tarta*,postre*,pastis*,reposteria,pasteleria*,dulces,cupcake*
chocolate|chocolat*,xocolat*,bombon*
ice cream,dessert|helado*,helader*,gelat*
pizza|pizza*,pizzeria*
hamburger,burger|hamburgues*,burger*
barbecue,meat|carne,carnes,barbacoa*,brasa,parrilla*,carn
fish,seafood|pescado*,marisco*,peix,sushi
wine,vineyard|vino,vinos,bodega*,vins,celler*,cava
beer,pub|cerveza*,cervesa,cerveses,cervecer*
cocktail,drink|coctel*,copas,bebida*,sangria,beguda,begudes
office|oficina*,despacho*,despatx*,coworking
meeting,teamwork|reunion*,equipo,equipos,reunio,reunions,equip
business,office,meeting|negocio*,empresa*,empresari*,negoci,negocis,emprend*,autonom*,startup*,pyme*
laptop,computer|ordenador*,portatil*,ordinador*,web,webs,software,digital*,online,pagina web
smartphone,phone|movil,moviles,telefono*,telefon*,mobil,mobils,app,apps,whatsapp,llamada*,trucada*
instagram,smartphone,social media|instagram,tiktok,redes sociales,xarxes socials,publicaciones,reels,seguidores,contenido,contingut
marketing,startup,brainstorm,business|marketing,publicidad,publicitat,anuncio*,marca,marcas,branding,campana,campanas
writing,notebook|escribir,escribe,libreta*,apuntes,escriure,planifica*,agenda,ideas,idea
money,dollar,coin,cash,wallet|dinero,diners,precio,precios,ahorr*,estalvi*,factura*,pagar,euros,preu,preus,inversion*,impuesto*,banco,hipoteca*
clock,watch,time|tiempo,reloj*,hora,horas,minutos,temps,rellotge*,hores
calendar|calendario*,calendari*,fecha*
contract,signing,pen,writing|contrato*,firma,firmar,contracte*,notari*,gestoria*,legal*
lawyer,contract,suit,writing,handshake|abogad*,advocat*,juridic*,justicia
house,home|casa,casas,hogar*,vivienda*,llar,cases,habitatge*
house,apartment,living room,kitchen|inmobiliari*,immobiliari*,piso,pisos,alquiler*,lloguer*,apartamento*,pis
living room,interior,sofa|interiorismo,decoracion*,decoracio*,salon,salones,mueble*,sofa,sofas,mobles,menjador
bathroom,bathtub,shower|bano,banos,ducha*,lavabo*,dutxa*
bedroom,bed|dormitorio*,cama,camas,dormir,habitacion*,habitacio*,llit*,colchon*
construction,crane,worker|obra,obras,construccion*,construccio*,reforma*,albanil*,paleta*,arquitect*
tools,workshop|herramienta*,taller*,eines,eina,carpinter*,fusta,madera
factory,welding,machine|fabrica*,industria*,soldad*,metal*
cleaning,window,soap|limpieza*,limpiar,neteja*,netejar
hairdresser,barber,hairstyle,hair|peluquer*,perruquer*,barber*,pelo,cabello*,cabell*,cabells,mechas,peinad*,corte de pelo
makeup,beauty,lipstick|maquillaje*,maquillatge*,belleza,bellesa,estetica*,cosmetic*,pestana*,labios
manicure,nail,hands|manicur*,pedicur*,ungles
massage,spa,relaxing,candle|spa,masaj*,massatge*,relax*,bienestar,benestar
skin,cosmetics,face|piel,facial*,crema*,pell
perfume,bottle,fragrance|perfum*,fragancia*,colonia
fashion,clothes|moda*,ropa,ropas,vestido*,roba,vestit*,camiseta*,prenda*,outfit*,coleccion,look,looks,boutique*
shoes|zapato*,zapatilla*,sabates,sabata,calzado,botas
jewelry,ring,necklace|joya*,joyer*,joia,joies,anillo*,collar*,pendientes
shopping,store,shop|tienda*,compra,compras,botiga*,rebaja*,descuento*,oferta*,comercio*,mostrador,comprar,escaparate*
gift,present|regal*
package,box,delivery|paquete*,envio*,caja,cajas,enviament*,pedido*,embalaje*
gym,fitness,workout,exercise|gimnas*,entren*,fitness,crossfit,musculo*,pesas,deporte*,deportist*,esport*
running|correr,corredor*,running,maraton*
yoga,meditation|yoga,pilates,meditacion*,meditar,ioga
bicycle|bici*,ciclis*
football,soccer|futbol*
swimming,pool|piscina*,nadar,natacion*,natacio
surf|surf*
doctor,hospital,stethoscope,medicine,laboratory|medic*,doctor*,clinica*,salud,salut,hospital*,metge*,paciente*,pacient*,enfermer*
dentist,teeth,smile|dentista*,dental*,diente*,dents,sonrisa*,somriure*,ortodoncia*
pills,medicine,pharmacy|farmaci*,pastilla*,vitamina*
therapy,sad,alone,thinking|psicolog*,ansiedad*,ansietat*,estres*,terapia*,terapeut*
baby|bebe,bebes,nado,nadons,embaraz*,maternidad
children,kids|nino,ninos,nina,ninas,infantil*,nens,nena,nenes,hijo,hijos,hijas,fills
family|familia*,padres,madre,padre,pares,mare
couple,love|pareja*,amor*,enamora*,parella,parelles
wedding,bride|boda*,novia,novias,casament*,nuvia
party,celebration|fiesta*,celebra*,cumpleanos,festa,festes,aniversari*,evento*,esdeveniment*
music,concert|musica*,concierto*,concert*,cantante*,cancion*
guitar|guitarra*
dance,dancer|bailar,baile*,danza*,ballar,dansa*
school,classroom,student|escuela*,colegio*,clase,clases,escola,escoles,curso,cursos,curs,formacion,alumn*
student,study|estudiant*,estudiar,estudio,estudios,examen*,universidad*,universitat*,academia*
book,reading|libro*,leer,lectura*,llibre*,llegir,biblioteca*
newspaper,magazine|periodico*,diario,noticia*,diari,diaris
camera,photography|foto,fotos,fotograf*,camara*,camera*,grabar,rodaje*,gravar
painting,art|arte,pintura*,pintar,cuadro*,artista*,art,quadre*
pottery,craft,handmade|ceramic*,artesan*,barro,manualidad*,hecho a mano,fet a ma
design,sketch,creative|diseno*,disseny*,logo,logos,creativ*
technology,computer,code|tecnolog*,innovacion*,innovacio*,inteligencia artificial,robot*,intel·ligencia artificial
car,driving|coche*,cotxe*,conducir,conductor*,vehiculo*,conduir,mecanic*
motorcycle,motorbike|moto,motos,motocicl*
traffic,street|trafico,atasco*,transit
street|calle*,carrer,carrers,acera*,plaza,plazas
city|ciudad*,ciutat*,urban*,barrio*,barri
skyline,building|edificio*,rascacielos,edifici*
people,crowd|gente,personas,gent,persones,publico,clientes,clients,cliente,client
barcelona,spain|barcelona
madrid,spain|madrid
paris|paris
new-york,manhattan|nueva york,nova york
travel|viaj*,viatj*,turis*,vacacion*,vacances,maleta*,destino*,escapada*
hotel,bed,lobby|hotel*,alojamiento*,allotjament*,hostal*
airplane,airport|avion*,aeropuerto*,vuelo*,avio,avions,aeroport*
train|tren,trenes,trens,estacion,metro
boat|barco*,vaixell*,velero*,yate*,puerto,port
map,compass|mapa*,ruta,rutas
beach|playa*,platja,platges
sea,ocean|mar,mares,oceano*,olas,onades
mountain|montana*,muntany*,senderis*,excursion*
forest,tree|bosque*,arbol*,bosc*,arbre*
nature|naturaleza*,natura,paisaj*,paisatge*,ecolog*,sostenib*,medio ambiente
river,water|rio,rios,agua,aguas,riu,rius,aigua
waterfall|cascada*,catarata*
flower|flor,flores,flors,florist*,ramo,ramos,rosas
garden,plant|jardin*,planta,plantas,jardi,plantes,huerto*,hort
sunset|atardecer*,puesta de sol,posta de sol,capvespre*
sunrise,morning|amanecer*,matinada
sky,cloud|cielo*,nube*,cel,nuvol*
night|noche*,nit,nits,nocturn*
summer|verano*,estiu*
snow,winter|nieve*,invierno*,neu,hivern*,esqui*
autumn|otono*,tardor
rain|lluvia*,llover,pluja*
fire|fuego*,foc,llama,llamas,chimenea*
candle|vela,velas,espelma,espelmes
christmas|navidad*,nadal*,reyes magos
dog|perr*,gos,gossos,gossa,cachorro*,mascota*
cat|gato*,gata*,gat,gats
horse|caballo*,cavall*,hipic*
farm,field,tractor|granja*,campo,agricul*,camp,pages*
success,happy,smile|exito*,feliz,felices,alegria,felic,felicos,resultado*,resultat*,contento*
handshake,team,friends|acuerdo*,trato,confianza,acord,confianca
`.trim().split("\n").map(l=>{const [q,w]=l.split("|");return{q:q.split(","),w:w.split(",")}});
const brN=s=>String(s||"").toLowerCase().normalize("NFC").replace(/\buñas?(?![a-zñ])/g,"manicura").normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9\s-]/g," ").replace(/\s+/g," ").trim();
const BRW=new Map(),BRP=[],BRE=new Map();
BRTEMAS.forEach((c,i)=>{c.w.forEach(w=>{w=w.trim();const s=w.endsWith("*"),k=brN(w);if(s)BRP.push([k,i]);else if(!BRW.has(k))BRW.set(k,i)});c.q.forEach(e=>{if(!BRE.has(e))BRE.set(e,i)})});
BRP.sort((a,b)=>b[0].length-a[0].length);
/* temas de los que habla un texto, en orden y sin repetir */
function brTopics(txt){
  const T=brN(txt).split(" "),o=[];
  for(let i=0;i<T.length;i++){let k,n=0;for(const j of[3,2,1]){const s=T.slice(i,i+j).join(" ");if(i+j<=T.length&&BRW.has(s)){k=BRW.get(s);n=j;break}}
    if(k==null){const p=BRP.find(p=>p[0].length>2&&(p[0].includes(" ")?T.slice(i).join(" "):T[i]).startsWith(p[0]));if(p)k=p[1]}
    if(k!=null&&!o.includes(BRTEMAS[k]))o.push(BRTEMAS[k]);if(n)i+=n-1}
  return o;
}
async function brJson(u){const ac=new AbortController(),t=setTimeout(()=>ac.abort(),12000);try{const r=await fetch(u,{signal:ac.signal});if(!r.ok)throw new Error("http "+r.status);return await r.json()}finally{clearTimeout(t)}}
const brPlain=e=>{const a=[e];if(/ies$/.test(e))a.push(e.slice(0,-3)+"y");else if(/s$/.test(e)&&!/ss$/.test(e))a.push(e.slice(0,-1));return a};
/* una palabra que no está en la lista: Wikidata dice cómo se llama en inglés */
async function brAsk(w){
  for(const l of vzLang()==="ca"?["ca","es"]:["es","ca"])try{
    const j=await brJson("https://www.wikidata.org/w/api.php?"+new URLSearchParams({origin:"*",action:"wbsearchentities",format:"json",limit:5,language:l,uselang:"en",search:w}));
    const h=(j.search||[]).filter(x=>x.label&&x.description&&!/\b(name|album|song|film|series|episode|company|story|novel|painting|municipality|village|town|disambiguation|article|band|footballer|politician|writer|singer|actor|actress|born)\b/i.test(x.description)).map(x=>x.label.toLowerCase());
    if(h.length)return[...new Set(h)].slice(0,2)}catch(e){}
  return[];
}
/* fotos de Unsplash (CC0) en Commons */
const BRNO=/\b(nude|naked|topless|lingerie|bikini|cadaver|blood|gun|weapon|cigarette|smoking)\b/i;
async function brPhotos(e,n,src){ /* una palabra por consulta: el buscador de Commons no junta bien varias con OR */
  const j=await brJson("https://commons.wikimedia.org/w/api.php?"+new URLSearchParams({action:"query",format:"json",formatversion:2,origin:"*",generator:"search",gsrnamespace:6,gsrlimit:Math.min(50,n*2+10),gsrsearch:`${e} filemime:image/jpeg haslicense:unrestricted insource:${src||"unsplash"} fileh:>1200`,prop:"imageinfo",iiprop:"url|size",iiurlwidth:330}));
  if(j.error)throw new Error(j.error.code);
  const W=brN(e).split(" ").map(w=>new RegExp(`\\b${w.replace(/([^s])s$/,"$1")}(s|es|ing|ed|er|ers)?\\b`)),hit=t=>W.every(r=>r.test(brN(t)));
  return(j.query?.pages||[]).filter(p=>p.imageinfo?.[0]?.thumburl&&!BRNO.test(p.title)).map(p=>{const v=p.imageinfo[0],t=v.thumburl.split("?")[0],w=v.width,h=v.height,want=w>=h?3840:1920;
    return{id:"cp"+p.pageid,name:brN(p.title).replace(/\d+|jpe?g|unsplash/g,"").trim(),i:p.index,dur:0,by:"Foto",hit:hit(p.title),w,h,img:t,url:w>want?t.replace("/330px-",`/${want}px-`):v.url.split("?")[0],page:v.descriptionurl}}).sort((a,b)=>b.hit-a.hit||a.i-b.i);
}
async function brMore(E){ /* de reserva: fotos más pequeñas */
  const j=await brJson("https://api.openverse.org/v1/images/?"+new URLSearchParams({license:"cc0,pdm",source:"stocksnap,rawpixel",page_size:12,q:E[0]}));
  return(j.results||[]).filter(p=>p.thumbnail&&!BRNO.test(p.title||"")).map(p=>({id:"ov"+p.id,dur:0,by:"Foto",hit:true,w:p.width,h:p.height,img:p.thumbnail,url:p.thumbnail+"?full_size=true&compressed=false",page:p.foreign_landing_url}));
}
/* E: palabras en inglés. Primero los vídeos y luego las fotos; las que ya tienen la forma del vídeo, antes */
async function brGet(E,n){
  const S=new Set(E.flatMap(e=>brPlain(brN(e))).flatMap(e=>[e,...e.split(" ")])),first=brPlain(brN(E[0])),tall=VE.aspect!=="16:9";
  const V=BRCLIPS.map((v,i)=>({v,i,k:v.tags.reduce((a,t,x)=>a+(first.includes(t)?3:S.has(t)?1:0)*(x<2?1.5:1),0)})).filter(x=>x.k).sort((a,b)=>b.k-a.k||a.i-b.i).map(x=>({...x.v,hit:x.k>=3})).slice(0,Math.ceil(n/2));
  /* primero la palabra principal; las parecidas, solo si faltan. De reserva, las fotos CC0 de Pixabay y Pexels que hay en Commons y, al final, Openverse */
  const F0=[],ids=new Set();let bad=0,g=0;const add=async p=>{g++;try{for(const x of await p()){const k=x.name?x.name+x.w+x.h:x.id; /* la misma foto a veces está subida dos veces */if(!ids.has(k)&&(x.hit||g===1)){ids.add(k);F0.push({...x,g})}}}catch(e){console.warn("b-roll",e);bad++}};
  for(const e of E.slice(0,4)){if(F0.filter(p=>p.hit).length>=8)break;await add(()=>brPhotos(e,n))}
  if(F0.length<6)await add(()=>brPhotos(E[0],n,"pixabay"));
  if(F0.length<6)await add(()=>brPhotos(E[0],n,"pexels"));
  if(F0.length<4)await add(()=>brMore(E));
  /* lo que lleva la palabra en el título; lo demás, solo si hay poco */
  const tit=F0.filter(p=>p.hit),shape=p=>p.w&&(p.h>p.w)===tall?0:1;let F=[...tit.sort((a,b)=>a.g-b.g||shape(a)-shape(b)),...(tit.length<8?F0.filter(p=>!p.hit).slice(0,6):[])];
  if(bad&&!F.length&&!V.length)throw{x2:"No se ha podido buscar ahora. Comprueba la conexión y prueba otra vez en un minuto."};
  return[...V,...F].slice(0,n);
}
/* lo que se escribe en el buscador */
async function brSearch(q,n){
  const C=brTopics(q);if(C.length)return brGet([...new Set(C.length>1?C.map(c=>c.q[0]):C[0].q)],n);
  const w=brN(q);if(!w)return[];
  if(BRE.has(w)||BRCLIPS.some(v=>v.tags.includes(w)))return brGet(BRE.has(w)?[w,...BRTEMAS[BRE.get(w)].q.filter(e=>e!==w)]:[w],n);
  const E=await brAsk(q.trim());return brGet([...new Set(E.length?E:[w])],n);
}
/* la foto se guarda al tamaño que hace falta para que el proyecto no pese */
async function brShrink(b){
  const im=await createImageBitmap(b),[W,H]=veDims(),k=Math.min(1,Math.max(W*1.25/im.width,H*1.25/im.height)),c=document.createElement("canvas");
  c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);const x=c.getContext("2d");x.imageSmoothingQuality="high";x.drawImage(im,0,0,c.width,c.height);im.close();
  return await new Promise(r=>c.toBlob(r,"image/jpeg",.9))||b;
}
/* movimiento de cámara de las fotos, siempre dentro de la imagen */
let brK=0;
function brMove(o){
  const s=o.scale,k=veFitK(o,false),w=k[0]*s*100,h=k[1]*s*100,A=["in","lr","out","rl"][brK++%4];
  const px=Math.max(0,(w-100)/2)*.6,z=1.14;
  o.mv={k:A==="in"||A==="out"?"slow":A,s0:s,s1:s,x0:0,y0:0,x1:0,y1:0,d:0,e:"lin"};
  if(A==="in")o.mv.s1=r2(s*z);else if(A==="out")o.mv.s0=r2(s*z);else if(px>4){const d=Math.min(px,16)*(A==="lr"?1:-1);o.mv.x0=r2(d);o.mv.x1=r2(-d)}else o.mv.s1=r2(s*z);
}
