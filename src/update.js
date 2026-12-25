/* Aviso de versión nueva: compara la versión abierta con la publicada y ofrece recargar sin perder el proyecto */
const UPD={next:"",hideV:"",hideT:0,last:0,going:false};
const UPD_EVERY=5*60e3,UPD_LATER=30*60e3;
Object.entries({
  "Este proyecto no cabe en el navegador: exporta antes de recargar o lo perderás.":["Aquest projecte no cap al navegador: exporta abans de recarregar o el perdràs.","This project does not fit in the browser: export before reloading or you will lose it."],
  "Descarga antes el vídeo que has exportado. El proyecto se guarda solo.":["Descarrega abans el vídeo que has exportat. El projecte es desa sol.","Download the video you exported first. The project saves itself."],
  "Espera a que termine lo que está en marcha y vuelve a pulsar.":["Espera que acabi el que està en marxa i torna a prémer.","Wait for the current task to finish and press again."],
  "No se ha podido guardar el proyecto. Exporta antes de recargar.":["No s'ha pogut desar el projecte. Exporta abans de recarregar.","The project could not be saved. Export before reloading."]
}).forEach(([k,v])=>{I18N[k]=v});

const updBusy=()=>!!(VE.exporting||VE.aiBusy||IA.busy||DX.busy||VXST.busy||VE.restoring||VZ.job||VRF.job);

/* mismo texto y diseño que el aviso que pone claude.ai en el CRM (en inglés, a petición); la segunda línea solo cambia si de verdad se puede perder algo */
const UPD_TXT={
  ok:"Unsaved work may be lost on reload.",
  out:"Descarga antes el vídeo que has exportado. El proyecto se guarda solo.",
  nosave:"Este proyecto no cabe en el navegador: exporta antes de recargar o lo perderás."
};
const updState=()=>VE.noSave?"nosave":VE.out?"out":"ok";

async function updCheck(force){
  if(UPD.going||document.hidden||(!force&&Date.now()-UPD.last<20e3))return;UPD.last=Date.now();
  try{
    const r=await fetch("src/version.js?check="+Date.now(),{cache:"no-store"});if(!r.ok)return;
    const v=(await r.text()).match(/EDITOR_V="([^"]+)"/)?.[1];if(!v)return;
    UPD.next=v===self.EDITOR_V?"":v;
  }catch(e){return} /* sin conexión: se vuelve a mirar luego */
  updPaint();
}
function updPaint(){
  let n=document.getElementById("upd-bar");
  const show=UPD.next&&!VE.exporting&&!(UPD.hideV===UPD.next&&Date.now()<UPD.hideT);
  if(!show){n?.remove();return}
  const k=updState();if(n?.dataset.st===k)return;
  if(!n){n=document.createElement("div");n.id="upd-bar";n.className="updbar";n.setAttribute("role","status");document.body.append(n)}
  n.dataset.st=k;
  n.innerHTML=`<svg class="updi" viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="7.4"/><path d="M10 9.2v4.3"/><circle class="dot" cx="10" cy="6.7" r=".85"/></svg>
    <div><b data-noi18n>This app has a new version</b><span>${UPD_TXT[k]}</span><button class="updgo" data-upd="go" data-noi18n>Reload</button></div>
    <button class="updx" data-upd="later" aria-label="Cerrar"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5.4 5.4l9.2 9.2M14.6 5.4l-9.2 9.2"/></svg></button>`;
}
/* veSave espera 700 ms antes de escribir; la lectura posterior espera a que acaben las escrituras pendientes */
async function updFlush(){
  veSave();await new Promise(r=>setTimeout(r,800));
  await vdbDo("files","readonly",o=>o.count());
  const d=await vdbDo("state","readonly",o=>o.get("cur"));
  return !!d&&JSON.stringify(d.clips||[])===JSON.stringify(veState().clips||[]);
}
async function updGo(b){
  if(UPD.going)return;
  if(updBusy()){toast("Espera a que termine lo que está en marcha y vuelve a pulsar.");return}
  if(document.getElementById("upd-bar")?.dataset.st!==updState()){updPaint();return} /* algo ha cambiado con el aviso abierto: primero se avisa */
  if(!VE.noSave){
    UPD.going=true;b.disabled=true;if(VE.playing)vePause();
    const ok=await updFlush().catch(()=>false);
    if(!ok||VE.noSave){UPD.going=false;b.disabled=false;VE.noSave=true;updPaint();toast("No se ha podido guardar el proyecto. Exporta antes de recargar.");return}
  }
  location.reload();
}
document.addEventListener("click",e=>{
  const b=e.target.closest("[data-upd]");if(!b)return;
  if(b.dataset.upd==="go")updGo(b);else{UPD.hideV=UPD.next;UPD.hideT=Date.now()+UPD_LATER;updPaint()}
});
document.addEventListener("visibilitychange",()=>updCheck());
addEventListener("focus",()=>updCheck());addEventListener("online",()=>updCheck(true));
setInterval(()=>updCheck(true),UPD_EVERY);setTimeout(()=>updCheck(true),4000);
