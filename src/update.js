/* Aviso de versión nueva: compara la versión abierta con la publicada y ofrece recargar sin perder el proyecto */
const UPD={next:"",hideV:"",hideT:0,last:0,going:false};
const UPD_EVERY=5*60e3,UPD_LATER=30*60e3;
Object.entries({
  "Hay una versión nueva del editor":["Hi ha una versió nova de l'editor","A new version of the editor is available"],
  "Tu proyecto se guarda antes de recargar.":["El teu projecte es desa abans de recarregar.","Your project is saved before reloading."],
  "Este proyecto no cabe en el navegador: exporta antes de recargar o lo perderás.":["Aquest projecte no cap al navegador: exporta abans de recarregar o el perdràs.","This project does not fit in the browser: export before reloading or you will lose it."],
  "Descarga antes el vídeo que has exportado. El proyecto se guarda solo.":["Descarrega abans el vídeo que has exportat. El projecte es desa sol.","Download the video you exported first. The project saves itself."],
  "Recargar":["Recarregar","Reload"],"Recargar igualmente":["Recarregar igualment","Reload anyway"],"Más tarde":["Més tard","Later"],"Guardando…":["Desant…","Saving…"],
  "Espera a que termine lo que está en marcha y vuelve a pulsar.":["Espera que acabi el que està en marxa i torna a prémer.","Wait for the current task to finish and press again."],
  "No se ha podido guardar el proyecto. Exporta antes de recargar.":["No s'ha pogut desar el projecte. Exporta abans de recarregar.","The project could not be saved. Export before reloading."],
  "Editor actualizado":["Editor actualitzat","Editor updated"]
}).forEach(([k,v])=>{I18N[k]=v});

const updBusy=()=>!!(VE.exporting||VE.aiBusy||IA.busy||DX.busy||VXST.busy||VE.restoring||VZ.job||VRF.job);

const UPD_TXT={
  ok:"Tu proyecto se guarda antes de recargar.",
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
  n.innerHTML=`<div><b>Hay una versión nueva del editor</b><span>${UPD_TXT[k]}</span></div>
    <div class="updbt"><button class="updno" data-upd="later">Más tarde</button><button class="updgo" data-upd="go">${k==="nosave"?"Recargar igualmente":"↻ <span>Recargar</span>"}</button></div>`;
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
    UPD.going=true;b.disabled=true;b.textContent="Guardando…";if(VE.playing)vePause();
    const ok=await updFlush().catch(()=>false);
    if(!ok||VE.noSave){UPD.going=false;VE.noSave=true;updPaint();toast("No se ha podido guardar el proyecto. Exporta antes de recargar.");return}
  }
  try{sessionStorage.setItem("ed-upd","1")}catch(e){}
  location.reload();
}
document.addEventListener("click",e=>{
  const b=e.target.closest("[data-upd]");if(!b)return;
  if(b.dataset.upd==="go")updGo(b);else{UPD.hideV=UPD.next;UPD.hideT=Date.now()+UPD_LATER;updPaint()}
});
document.addEventListener("visibilitychange",()=>updCheck());
addEventListener("focus",()=>updCheck());addEventListener("online",()=>updCheck(true));
setInterval(()=>updCheck(true),UPD_EVERY);setTimeout(()=>updCheck(true),4000);
try{if(sessionStorage.getItem("ed-upd")){sessionStorage.removeItem("ed-upd");toast("Editor actualizado")}}catch(e){}
