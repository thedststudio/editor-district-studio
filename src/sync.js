/* Conexión con el CRM: el editor recuerda la carpeta de copias del CRM (en Google Drive del ordenador)
   y, cada vez que se abre, lee la copia más nueva y actualiza las marcas solo. */
const CRM_DB="editor-crm",CRM_KEY="dir",CRM_LAST="ed-crm-last";
const crmOk=()=>typeof window.showDirectoryPicker==="function";
function crmIdb(mode,fn){return new Promise((res,rej)=>{const r=indexedDB.open(CRM_DB,1);r.onupgradeneeded=()=>r.result.createObjectStore("h");
  r.onerror=()=>rej(r.error);r.onsuccess=()=>{try{const t=r.result.transaction("h",mode),q=fn(t.objectStore("h"));t.oncomplete=()=>res(q?.result);t.onerror=()=>rej(t.error)}catch(e){rej(e)}}})}
const crmGetDir=()=>crmIdb("readonly",s=>s.get(CRM_KEY)).catch(()=>null);
const crmSetDir=h=>crmIdb("readwrite",s=>s.put(h,CRM_KEY));
const crmDelDir=()=>crmIdb("readwrite",s=>s.delete(CRM_KEY));
function crmLast(){try{return JSON.parse(localStorage.getItem(CRM_LAST)||"null")}catch(e){return null}}
const CRM={dir:null,state:"",busy:false};
const crmDate=n=>{const m=/(\d{4})-(\d{2})-(\d{2})/.exec(n||"");return m?new Date(+m[1],m[2]-1,+m[3]).toLocaleDateString(LANG==="en"?"en-GB":"es-ES",{day:"numeric",month:"long"}):n};

/* busca la copia más nueva: hub-AAAA-MM-DD.json en la carpeta elegida o en su subcarpeta copias-datos */
async function crmNewest(dir){
  let best=null;
  const scan=async d=>{for await(const [n,h] of d.entries()){if(h.kind==="file"&&/^(hub|district-hub-backup)-\d{4}-\d{2}-\d{2}.*\.json$/i.test(n)){const f=await h.getFile();if(!best||f.lastModified>best.lastModified)best=f}}};
  await scan(dir);
  if(!best){try{await scan(await dir.getDirectoryHandle("copias-datos"))}catch(e){}}
  return best;
}
async function crmSync(ask,force){
  if(!CRM.dir||CRM.busy)return;
  let p=await CRM.dir.queryPermission({mode:"read"});
  if(p!=="granted"&&ask){try{p=await CRM.dir.requestPermission({mode:"read"})}catch(e){}}
  if(p!=="granted"){CRM.state="ask";crmPaint();return}
  CRM.busy=true;
  try{
    const f=await crmNewest(CRM.dir);
    if(!f){CRM.state="none";crmPaint();if(ask)toast("No encuentro copias del CRM en esa carpeta. Elige «copias-datos».");return}
    const last=crmLast(),fresh=!last||last.name!==f.name||last.mod!==f.lastModified;
    if(fresh||force){const r=await brImport(f,true);
      if(r){localStorage.setItem(CRM_LAST,JSON.stringify({name:f.name,mod:f.lastModified,at:Date.now()}));if(fresh||ask)toast(`Marcas al día con el CRM (copia del ${crmDate(f.name)}).`)}
      else if(ask)toast("No he podido leer la copia del CRM.")}
    else if(ask)toast(`Ya estaba al día (copia del ${crmDate(f.name)}).`);
    CRM.state="ok";
  }catch(e){CRM.state="ask";if(ask)toast("No he podido leer la carpeta del CRM.")}
  finally{CRM.busy=false;crmPaint()}
}
async function crmConnect(){
  if(!crmOk()){toast("Este navegador no deja conectar carpetas. Usa Chrome o Edge en el ordenador.");return}
  let h;try{h=await window.showDirectoryPicker({id:"crm-copias",mode:"read",startIn:"documents"})}catch(e){return}
  CRM.dir=h;await crmSetDir(h).catch(()=>{});localStorage.removeItem(CRM_LAST);await crmSync(true,true);
}
async function crmDisconnect(){CRM.dir=null;CRM.state="";await crmDelDir().catch(()=>{});localStorage.removeItem(CRM_LAST);crmPaint();toast("Desconectado del CRM. Tus marcas se quedan.")}

/* recuadro dentro de «Marcas» */
function crmSyncBox(){
  if(!crmOk())return `<div class="crmbox" id="crm-box"><b>Conexión automática con el CRM</b><p class="note">Solo funciona en Chrome o Edge de ordenador. Aquí puedes usar «Importar del CRM» a mano.</p></div>`;
  const last=crmLast();
  return `<div class="crmbox" id="crm-box">${CRM.dir
    ?`<b>✓ Conectado con el CRM</b><p class="note">Carpeta «${esc(CRM.dir.name)}». Cada vez que abres el editor, las marcas se actualizan con la copia más nueva del CRM.${last?` Última: copia del ${esc(crmDate(last.name))}.`:""}${CRM.state==="ask"?" <b>Falta tu permiso para leerla.</b>":""}</p>
      <div class="row"><button class="btn sm pri" data-a="crmSync">Actualizar ahora</button><button class="btn sm ghost" data-a="crmOff">Desconectar</button></div>`
    :`<b>Conectar con el CRM (se actualiza solo)</b><p class="note">Elige una vez la carpeta <code>copias-datos</code> del CRM, en Google Drive › La meva unitat › CRM - THE DISTRICT STUDIO HUB. Después, el editor lee la copia más nueva cada vez que lo abres.</p>
      <div class="row"><button class="btn sm pri" data-a="crmOn">Conectar carpeta del CRM</button></div>`}</div>`;
}
/* aviso arriba cuando el navegador pide volver a dar permiso */
function crmPaint(){
  const b=document.getElementById("crm-box");if(b)b.outerHTML=crmSyncBox();
  let n=document.getElementById("crm-bar");
  if(CRM.dir&&CRM.state==="ask"){if(!n){n=document.createElement("button");n.id="crm-bar";n.className="crmbar";n.dataset.a="crmSync";document.body.append(n)}n.textContent="↻ Pulsa para actualizar las marcas del CRM"}
  else n?.remove();
}
document.addEventListener("click",e=>{const el=e.target.closest("[data-a]");if(!el)return;
  switch(el.dataset.a){case "crmOn":crmConnect();break;case "crmSync":crmSync(true);break;case "crmOff":crmDisconnect();break}});
document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="visible")crmSync(false)});
(async()=>{if(!crmOk())return;CRM.dir=await crmGetDir();if(CRM.dir)crmSync(false)})();
