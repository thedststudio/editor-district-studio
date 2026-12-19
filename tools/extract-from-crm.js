// Copia el editor de vídeo del CRM (index-vNN.html) a src/editor.js, sin tocar el original.
// Uso: node tools/extract-from-crm.js ruta/al/index-vNN.html src/editor.js
const fs=require('fs'),acorn=require('acorn'),walk=require('acorn-walk');
const [inp,out]=process.argv.slice(2);
const html=fs.readFileSync(inp,'utf8');
const a=html.indexOf('<script>',html.indexOf('</style>',html.indexOf('<style>',1400)));const b=html.indexOf('</script>',a);
const src=html.slice(a+8,b);
const ast=acorn.parse(src,{ecmaVersion:'latest'});
const top=[],by={};
for(const n of ast.body){const names=[];
  if(n.type==='FunctionDeclaration'||n.type==='ClassDeclaration')names.push(n.id.name);
  else if(n.type==='VariableDeclaration')for(const d of n.declarations){(function g(p){if(!p)return;if(p.type==='Identifier')names.push(p.name);else if(p.type==='ObjectPattern')p.properties.forEach(q=>g(q.value||q.argument));else if(p.type==='ArrayPattern')p.elements.forEach(g)})(d.id)}
  const refs=new Set();walk.full(n,x=>{if(x.type==='Identifier')refs.add(x.name)});
  top.push({n,names,refs});names.forEach(k=>(by[k]=by[k]||[]).push(top.length-1));}
// raíces: el editor, su guardado e idiomas; se corta en lo que es del CRM y se sustituye en glue.js
const ROOTS=['veShow','veAct','veSave','i18Apply','i18Build','setLang','i18Restore','LANGS'];
const STOP=new Set(['render','renderChrome','saveDoc','openSheet','postSheet','closeSheet']);
const seen=new Set(),st=ROOTS.flatMap(r=>by[r]||[]);
while(st.length){const i=st.pop();if(seen.has(i))continue;seen.add(i);for(const r of top[i].refs){if(STOP.has(r))continue;for(const j of by[r]||[])if(!seen.has(j))st.push(j)}}
// sentencias sueltas de traducciones e idioma
top.forEach((t,i)=>{if(t.names.length)return;const R=[...t.refs].filter(r=>by[r]);const s=src.slice(t.n.start,t.n.end);
  if(R.length&&R.every(r=>['I18N','LANGS','LANG','i18Build'].includes(r)))seen.add(i);});
const sel=[...seen].sort((x,y)=>x-y);
fs.writeFileSync(out,'/* Copiado del editor de vídeo del CRM de The District Studio ('+inp.split('/').pop()+'). */\n'+sel.map(i=>src.slice(top[i].n.start,top[i].n.end)).join('\n')+'\n');
console.log(sel.length,'sentencias');
