"use strict";
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)], clone=o=>JSON.parse(JSON.stringify(o)), uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,8), esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const key="poser-acto-local-v1";
const bone=(id,name,parent,kind,dir,length,width,depth,offset=[0,0,0])=>({id,name,parent,kind,dir,length,width,depth,offset,rest:[0,0,0],rot:[0,0,0]});
function human(id,name,desc,variant){
 let b=[
bone("pelvis","Pelvis",null,"pelvis",[0,1,0],.34,.43,.27),
bone("abdomen","Abdomen","pelvis","abdomen",[0,1,0],.46,.35,.245),
bone("chest","Tórax","abdomen","chest",[0,1,0],.56,.52,.30),
bone("neck","Cuello","chest","neck",[0,1,0],.17,.102,.105),
bone("head","Cabeza","neck","head",[0,1,0],.62,.24,.23)
];
for(let s of [-1,1]){let l=s===-1?"L":"R",side=s===-1?"izq.":"der.";b.push(
bone("upperarm"+l,"Brazo "+side,"chest","upperarm",[s*.28,-.96,0],.83,.158,.15,[s*.48,-.10,0]),
bone("forearm"+l,"Antebrazo "+side,"upperarm"+l,"forearm",[s*.10,-.995,0],.74,.127,.115),
bone("hand"+l,"Mano "+side,"forearm"+l,"hand",[s*.08,-.99,0],.34,.108,.073),
bone("thigh"+l,"Muslo "+side,"pelvis","thigh",[s*.11,-.994,0],1.11,.213,.205,[s*.24,-.29,0]),
bone("shin"+l,"Pierna "+side,"thigh"+l,"shin",[-s*.035,-.998,0],1.01,.152,.151),
bone("foot"+l,"Pie "+side,"shin"+l,"foot",[0,-.10,.995],.40,.15,.11,[0,-.015,0])
)}
let rig={id,name,desc,scale:1,width:1,muscle:1,rootHeight:2.22,bones:b};
if(variant==="strong"){rig.width=1.12;rig.muscle=1.15;b.find(x=>x.id==="chest").width=.72;b.find(x=>x.id==="chest").length=.64;b.find(x=>x.id==="abdomen").width=.34;b.filter(x=>x.kind==="upperarm").forEach(x=>{x.width*=1.60;x.depth*=1.30;x.offset[0]*=1.38});b.filter(x=>x.kind==="forearm").forEach(x=>x.width*=1.2)}
if(variant==="heavy"){rig.width=1.15;rig.muscle=1.12;b.find(x=>x.id==="abdomen").width=.62;b.find(x=>x.id==="abdomen").depth=.39;b.find(x=>x.id==="pelvis").width=.54;b.find(x=>x.id==="pelvis").depth=.36;b.find(x=>x.id==="chest").width=.59;b.filter(x=>x.kind==="upperarm").forEach(x=>{x.width*=1.3;x.offset[0]*=1.18});b.filter(x=>x.kind==="thigh").forEach(x=>x.width*=1.24)}
if(variant==="curvy"){rig.bodyForm="feminine";rig.width=.93;rig.muscle=.93;b.find(x=>x.id==="chest").width=.44;b.find(x=>x.id==="abdomen").width=.29;b.find(x=>x.id==="pelvis").width=.51;b.filter(x=>x.kind==="upperarm").forEach(x=>{x.width*=.82;x.offset[0]*=.90});b.filter(x=>x.kind==="forearm").forEach(x=>x.width*=.82);b.filter(x=>x.kind==="thigh").forEach(x=>{x.width*=1.08;x.offset[0]*=1.18})}
if(variant==="toddler"){rig.scale=.48;rig.width=1;rig.muscle=.88;rig.rootHeight=1.45;b.forEach(x=>{if(["thigh","shin"].includes(x.kind))x.length*=.65;if(["upperarm","forearm"].includes(x.kind))x.length*=.69;if(x.kind==="head"){x.length*=1.35;x.width*=1.51;x.depth*=1.39}if(x.kind==="chest"){x.length*=.72;x.width*=.82}if(x.kind==="abdomen")x.length*=.71})}

if(variant==="slim"){rig.width=.88;rig.muscle=.80;rig.scale=1.04;b.find(x=>x.id==="chest").width=.48}
if(variant==="adult"){rig.width=.95;rig.muscle=.92}
if(variant==="child"){rig.scale=.70;rig.width=.89;rig.muscle=.80;rig.rootHeight=1.91;b.forEach(x=>{if(["thigh","shin"].includes(x.kind))x.length*=.84;if(["upperarm","forearm"].includes(x.kind))x.length*=.80;if(x.kind==="head"){x.length*=1.12;x.width*=1.26;x.depth*=1.18}if(x.kind==="chest"){x.length*=.83;x.width*=.87}})}
return rig}
function centaur(){let r=human("centaur","Centauro","Cuadrúpedo · 27 huesos","strong");r.width=1;r.muscle=1;r.bones=r.bones.filter(b=>!["thigh","shin","foot"].includes(b.kind));r.rootHeight=2.1;r.bones.push(bone("horseBody","Cuerpo posterior","pelvis","generic",[0,-.08,-.997],1.35,.49,.48,[0,-.16,0]),bone("horseRear","Grupa","horseBody","generic",[0,.04,-.99],.48,.46,.44),bone("tail","Cola","horseRear","generic",[0,-.65,-.76],.95,.09,.09));for(let s of [-1,1]){let l=s<0?"L":"R";for(let f of ["F","B"]){let parent=f==="F"?"pelvis":"horseRear";let name=f==="F"?"delantera":"trasera";r.bones.push(bone("hoofThigh"+f+l,"Pata "+name+" "+l,parent,"thigh",[s*.10,-.98,f==="F"?.07:-.14],.87,.22,.22,[s*.31,f==="F"?-.36:-.12,f==="F"?.05:.07]),bone("hoofShin"+f+l,"Corvejón "+name+" "+l,"hoofThigh"+f+l,"shin",[-s*.02,-.98,f==="F"?-.07:.18],.88,.12,.12),bone("hoof"+f+l,"Pezuña "+name+" "+l,"hoofShin"+f+l,"foot",[0,-.22,.97],.23,.12,.12))}}r.desc="Criatura · "+r.bones.length+" huesos";return r}
const presets=[human("athletic","Adulto atlético","Humano · proporción equilibrada","athletic"),human("adult","Adulto estándar","Humano · complexión media","adult"),human("strong","Adulto musculoso","Humano · torso robusto","strong"),human("slim","Adulto esbelto","Humano · cuerpo delgado","slim"),human("curvy","Adulta curvilínea","Humana · cadera ancha","curvy"),human("heavy","Adulto corpulento","Humano · silueta robusta","heavy"),human("child","Niño","Humano · proporción infantil","child"),human("toddler","Infantil pequeño","Humano · cabeza grande","toddler"),centaur()];
const posePresets=[
{id:"neutral",name:"Neutra",desc:"De pie · relajado",map:{}},
{id:"tpose",name:"Pose T",desc:"Frontal · brazos extendidos",map:{upperarmL:[0,0,-73.74],upperarmR:[0,0,73.74],forearmL:[0,0,-10.52],forearmR:[0,0,10.52],handL:[0,0,-1.12],handR:[0,0,1.12]}},
{id:"contrapposto",name:"Contrapposto",desc:"Peso sobre una pierna",map:{pelvis:[0,0,4],abdomen:[0,0,-8],chest:[0,-10,5],head:[0,13,-4],upperarmL:[-6,0,4],upperarmR:[4,0,-5],forearmL:[-16,0,2],thighL:[-10,0,5],shinL:[14,0,0],thighR:[2,0,-8],shinR:[-3,0,0]}},
{id:"action",name:"Carrera",desc:"Movimiento · zancada",map:{pelvis:[12,-12,0],chest:[6,27,0],head:[-15,-12,0],upperarmL:[-52,6,8],forearmL:[-80,8,7],upperarmR:[32,0,-7],forearmR:[-76,0,-6],thighL:[19,0,-3],shinL:[57,0,0],thighR:[-68,0,3],shinR:[49,0,0]}},
{id:"fight",name:"Guardia",desc:"Acción · combate",map:{pelvis:[0,18,0],abdomen:[6,0,0],chest:[3,-20,0],upperarmL:[-48,15,8],forearmL:[-99,13,6],upperarmR:[-36,-15,-9],forearmR:[-113,-13,-6],thighL:[-25,0,-12],shinL:[32,0,0],thighR:[-12,0,12],shinR:[24,0,0]}},
{id:"sit",name:"Sentado",desc:"Descanso · piernas flexionadas",map:{thighL:[-89,0,4],thighR:[-89,0,-4],shinL:[90,0,0],shinR:[90,0,0],upperarmL:[-12,0,11],forearmL:[-72,14,0],upperarmR:[-12,0,-11],forearmR:[-72,-14,0]}}
];
let stored;try{stored=JSON.parse(localStorage.getItem(key)||"null")}catch{}
let state={rig:clone(stored?.rig||presets[0]),rigs:stored?.rigs||[],poses:stored?.poses||[],selected:stored?.selected||"chest",mode:"pose",style:stored?.style==="skeleton"?"skeleton":"smooth",bg:stored?.bg||"#262c34",grid:stored?.grid??true,library:"rigs",poseId:stored?.poseId||"neutral",tool:"select",frozen:false};
if(!Array.isArray(state.rig.bones)||!state.rig.bones.length)state.rig=clone(presets[0]);let engine;
try{engine=new PoseEngine($("#scene"));engine.cam.fov=cameraFov(stored?.cameraFov);engine.resetCamera(state.rig)}catch(e){try{engine=new SoftwarePoseEngine($("#scene"));engine.cam.fov=cameraFov(stored?.cameraFov);engine.resetCamera(state.rig)}catch(err){$("#fallback").hidden=false;console.error(err)}}
let undo=[],redo=[],renderPending=false,toastTimer,saveTimer;
function saveNow(){try{localStorage.setItem(key,JSON.stringify({rig:state.rig,rigs:state.rigs,poses:state.poses,selected:state.selected,mode:state.mode,style:state.style,bg:state.bg,grid:state.grid,poseId:state.poseId,cameraFov:cameraFov(engine?.cam.fov)}))}catch(e){notify("No se pudo guardar en el almacenamiento local.")}}
function persist(){clearTimeout(saveTimer);saveTimer=setTimeout(saveNow,160)}
window.addEventListener("pagehide",saveNow);
function snapshot(){return clone({rig:state.rig,rigs:state.rigs,poses:state.poses,selected:state.selected,poseId:state.poseId,style:state.style,bg:state.bg,grid:state.grid})}
function history(){undo.push(snapshot());if(undo.length>55)undo.shift();redo=[];updateHistory()}
function restore(s){Object.assign(state,s);updateAll();persist()}
function updateHistory(){$("#undo").disabled=!undo.length;$("#redo").disabled=!redo.length}
$("#undo").onclick=()=>{if(!undo.length)return;redo.push(snapshot());restore(undo.pop());updateHistory()};
$("#redo").onclick=()=>{if(!redo.length)return;undo.push(snapshot());restore(redo.pop());updateHistory()};
function render(){if(!engine)return;engine.resize();engine.render(state.rig,{bg:state.bg,grid:state.grid,style:state.style,selected:state.selected,handles:state.mode==="rig",clean:state.frozen});window.drawWidgets?.();syncFov()}
function requestRender(){if(renderPending)return;renderPending=true;requestAnimationFrame(()=>{renderPending=false;render()})}
function notify(text){const t=$("#toast");t.textContent=text;t.classList.add("visible");clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.classList.remove("visible"),2600)}
function currentBone(){return state.rig.bones.find(x=>x.id===state.selected)}
// Name the actual joint that each limb rotates around, without adding a
// duplicate pivot or changing bone IDs in existing poses and exports.
function boneLabel(b){
 if(!b)return "";
 const names={upperarm:["Brazo","Hombro","brazo"],forearm:["Antebrazo","Codo","antebrazo"],shin:["Pierna","Rodilla","pierna"]};
 const data=names[b.kind],side=b.id===b.kind+"L"?"izq.":b.id===b.kind+"R"?"der.":null;
 return data&&side&&b.name===data[0]+" "+side?data[1]+" "+side+" · "+data[2]:b.name;
}

function changed(){requestRender();persist()}
function updateAll(){if(!currentBone())state.selected=state.rig.bones[0]?.id;$("#currentName").textContent=state.rig.name;$("#boneCount").textContent=state.rig.bones.length+" huesos";$$("[data-style]").forEach(b=>b.classList.toggle("active",b.dataset.style===state.style));$$("[data-library]").forEach(b=>b.classList.toggle("active",b.dataset.library===state.library));$$("[data-color]").forEach(b=>b.classList.toggle("active",b.dataset.color===state.bg));$("#bgPicker").value=state.bg;$("#ground").checked=state.grid;$("#toggleGrid").classList.toggle("active",state.grid);renderLibrary();renderBody();renderBones();renderBoneControls();updateTag();requestRender();updateHistory()}
function updateTag(){let b=currentBone();$("#selectedTag").lastElementChild.textContent=b?boneLabel(b):"Sin selección";$("#hint").textContent=state.tool==="orbit"?"Arrastra para orbitar · Pellizca para acercar":state.tool==="pan"?"Arrastra para mover la cámara · Pellizca para acercar":state.mode==="rig"?"Toca un hueso · Arrastra para ajustar su orientación base":"Toca un hueso para seleccionarlo · Arrastra para posar o girar la cámara"}
function rigItems(){return [...presets,...state.rigs]}
function poseItems(){return [...posePresets,...state.poses]}
function thumb(item,isPose){let strong=item.id==="strong",child=item.id==="child",cent=item.id==="centaur",p=isPose?item.id:"",torso=strong?12:child?7:9;const stroke="#b8c2bd",limb=strong?4.8:child?3.3:4;let ly=p==="tpose"?13:p==="action"?18:29,rx=p==="tpose"?31:p==="fight"?28:27;return '<svg viewBox="0 0 36 48" aria-hidden="true"><g fill="none" stroke="'+stroke+'" stroke-linecap="round" stroke-linejoin="round"><circle cx="18" cy="'+(child?8:6)+'" r="'+(child?5.4:4.7)+'" fill="'+stroke+'" stroke="none"/><path d="M18 12 L18 27" stroke-width="'+torso+'"/><path d="M13 14 L'+(p==="tpose"?3:6)+' '+(p==="tpose"?14:ly)+' M23 14 L'+rx+' '+ly+'" stroke-width="'+limb+'"/><path d="M16 27 L'+(p==="action"?7:12)+' 42 M20 27 L'+(p==="action"?29:24)+' 42" stroke-width="'+limb+'"/>'+(cent?'<path d="M18 25 L30 25 M30 25 L31 41 M25 25 L23 40" stroke-width="5"/>':'')+'</g></svg>'}
function renderLibrary(){let target=$("#libraryList"),r=state.library==="rigs",items=r?rigItems():poseItems(),search=$("#librarySearch").value.toLowerCase();target.replaceChildren();let gs=[["Predefinidos",r?presets:posePresets],["Mis "+(r?"esqueletos":"poses"),r?state.rigs:state.poses]];for(let [label,group] of gs){let filtered=group.filter(i=>i.name.toLowerCase().includes(search));if(!filtered.length&&search)continue;let title=document.createElement("h3");title.className="group-heading";title.textContent=label;target.append(title);if(!filtered.length){let ph=document.createElement("div");ph.className="empty";ph.textContent=r?"Crea o guarda tu primer esqueleto.":"Guarda una pose personalizada.";target.append(ph)}for(let item of filtered){let el=document.createElement("div");el.className="library-item"+((r?state.rig.id:state.poseId)===item.id?" selected":"");el.tabIndex=0;el.role="button";el.setAttribute("aria-label","Cargar "+item.name);el.innerHTML='<div class="rig-thumb">'+thumb(item,!r)+'</div><div class="item-info"><strong>'+esc(item.name)+'</strong><small>'+esc(item.desc|| (r?item.bones.length+" huesos":"Pose personalizada"))+'</small></div><button class="menu-btn" title="Opciones de '+esc(item.name)+'" aria-label="Opciones de '+esc(item.name)+'">⋯</button>';el.onclick=()=>loadItem(item,r);el.onkeydown=e=>{if(e.key==="Enter"&&e.target===el)loadItem(item,r)};el.querySelector("button").onclick=e=>{e.stopPropagation();itemMenu(item,r,group=== (r?presets:posePresets))};target.append(el)}}$("#saveItem").textContent="Guardar…";$("#newItem").title=r?"Crear esqueleto":"Crear pose"}
function loadItem(item,r){history();if(r){state.rig=clone(item);state.poseId="neutral";state.selected=state.rig.bones.some(b=>b.id==="chest")?"chest":state.rig.bones[0].id;engine?.resetCamera(state.rig)}else{if(item.rig){state.rig=clone(item.rig);if(!currentBone())state.selected=state.rig.bones[0].id;engine?.resetCamera(state.rig)}state.rig.bones.forEach(b=>b.rot=clone(item.map?.[b.id]||[0,0,0]));state.poseId=item.id;if(item.camera&&engine&&Number.isFinite(item.camera.yaw)&&Number.isFinite(item.camera.pitch)&&Number.isFinite(item.camera.distance)&&item.camera.distance>0&&Array.isArray(item.camera.target)&&item.camera.target.length===3&&item.camera.target.every(Number.isFinite)){engine.cam=clone(item.camera);engine.cam.fov=cameraFov(engine.cam.fov);$("#projection").value=engine.cam.projection}if(["smooth","muscle","skeleton"].includes(item.style))state.style=item.style==="muscle"?"smooth":item.style;if(/^#[0-9a-f]{6}$/i.test(item.bg||""))state.bg=item.bg;if(typeof item.grid==="boolean")state.grid=item.grid}updateAll();persist();if(isDrawer()){closePanels()}notify(r?"Esqueleto cargado":"Pose cargada")}
function renderBody(){let e=$("#bodyControls");e.replaceChildren();for(let [label,k,min,max,step] of [["Altura","scale",.35,2.2,.01],["Anchura","width",.45,1.9,.01],["Volumen muscular","muscle",.4,1.8,.01],["Altura de la raíz","rootHeight",.15,4.5,.01]])e.append(makeRange(label,state.rig[k]||1,min,max,step,v=>{state.rig[k]=v;changed()},()=>state.rig[k],k));
 const row=document.createElement("div");row.className="control material-control";
 const colorRow=document.createElement("div");colorRow.className="control-top";
 const title=document.createElement("label");title.htmlFor="rigColor";title.textContent="Color del muñeco";
 const picker=document.createElement("input");picker.type="color";picker.id="rigColor";picker.setAttribute("aria-label","Color personalizado del muñeco");
 const colorValue=()=>/^#[0-9a-f]{6}$/i.test(state.rig.color||"")?state.rig.color.toLowerCase():"#ded9ce";
 picker.value=colorValue();colorRow.append(title,picker);
 const swatches=document.createElement("div");swatches.className="swatches material-swatches";swatches.setAttribute("role","group");swatches.setAttribute("aria-label","Colores del muñeco");
 const updateSwatches=()=>{for(const button of swatches.children){const selected=button.dataset.materialColor===colorValue();button.classList.toggle("active",selected);button.setAttribute("aria-pressed",String(selected))}};
 for(const [name,color] of [["Marfil","#ded9ce"],["Azul","#98bde2"],["Rosa","#e8a4b8"],["Gris","#b7bcc7"],["Blanco","#f4f3ed"],["Verde","#9ec9ad"]]){
  const button=document.createElement("button");button.type="button";button.style.setProperty("--sw",color);button.dataset.materialColor=color;
  button.setAttribute("aria-label","Muñeco "+name);button.title=name;
  button.onclick=()=>{if(color===colorValue())return;history();state.rig.color=color;picker.value=color;updateSwatches();changed()};swatches.append(button);
 }
 let started=false;
 const changeColor=()=>{const value=picker.value.toLowerCase();if(value===colorValue())return;if(!started){history();started=true}state.rig.color=value;updateSwatches();changed()};
 picker.oninput=changeColor;picker.onchange=()=>{changeColor();started=false;persist()};
 updateSwatches();row.append(colorRow,swatches);e.append(row)
}
function makeRange(label,value,min,max,step,apply,get,k){let e=document.createElement("div");e.className="control";let id="field-"+uid();e.innerHTML='<div class="control-top"><label for="'+id+'">'+esc(label)+'</label><input class="readout" type="number" aria-label="'+esc(label)+' valor" min="'+min+'" max="'+max+'" step="'+step+'"></div><input id="'+id+'" type="range" min="'+min+'" max="'+max+'" step="'+step+'" aria-label="'+esc(label)+'">';let r=e.querySelector("[type=range]"),n=e.querySelector("[type=number]"),format=v=>step<1?Number(v).toFixed(2):Math.round(v);const set=v=>{r.value=v;n.value=format(v);r.style.setProperty("--val",((v-min)/(max-min)*100)+"%")};set(value);let started=false;const begin=()=>{if(!started){history();started=true}};r.addEventListener("pointerdown",begin);r.addEventListener("keydown",begin);r.oninput=()=>{begin();let v=Number(r.value);apply(v);set(v)};r.onchange=()=>{started=false;persist()};r.onpointerup=()=>started=false;r.onblur=()=>started=false;n.onchange=()=>{history();let v=clamp(Number(n.value)||0,min,max);apply(v);set(v);persist()};return e}
function depthOf(b){let d=0,p=b.parent,seen=new Set();while(p&&!seen.has(p)){seen.add(p);let x=state.rig.bones.find(c=>c.id===p);if(!x)break;d++;p=x.parent}return Math.min(d,5)}
const folds=new Map()
const allBranches=document.createElement("button")
allBranches.id="allBranches";allBranches.className="text-btn"
$("#addBone").before(allBranches)
const treeStyle=document.createElement("style")
treeStyle.textContent=`
#boneTree{max-height:clamp(195px,30dvh,360px);gap:2px;overscroll-behavior:contain}
#allBranches{margin-left:auto;min-height:36px;font-size:13px}
#boneTree .bone-row{padding:0 3px 0 calc(var(--depth)*10px);gap:0;align-items:stretch;min-height:36px}
#boneTree button{color:inherit;min-width:0;border-radius:6px}
#boneTree button:hover{background:#ffffff0b}
#boneTree .branch,#boneTree .leaf{width:36px;flex:none;display:grid;place-items:center}
#boneTree .branch:before{content:"";width:7px;height:7px;border:solid currentColor;border-width:0 2px 2px 0;transform:rotate(-45deg)}
#boneTree .branch[aria-expanded=true]:before{transform:rotate(45deg) translate(-1px,-1px)}
#boneTree .leaf:before{content:"";width:5px;height:5px;background:currentColor;opacity:.5;border-radius:50%}
#boneTree .bone-name{flex:1;text-align:left;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:13px;padding:0 3px}
#boneTree .bone-row.ancestor{box-shadow:inset 3px 0 #a9d039}
@media(pointer:coarse),(max-width:1100px){#boneTree .bone-row,#allBranches{min-height:44px}#boneTree .branch,#boneTree .leaf{width:44px}}
`
document.head.append(treeStyle)
function renderBones(reveal=false){
 const e=$("#boneTree"),oldScroll=e.scrollTop, bones=state.rig.bones,key=state.rig.id
 if(!folds.has(key))folds.set(key,new Set())
 const closed=folds.get(key),children=new Map(),parents=new Set()
 for(const b of bones){if(!children.has(b.parent))children.set(b.parent,[]);children.get(b.parent).push(b)}
 let current=currentBone()
 while(current?.parent&&!parents.has(current.parent)){parents.add(current.parent);if(reveal)closed.delete(current.parent);current=bones.find(b=>b.id===current.parent)}
 const branches=bones.filter(b=>children.has(b.id)),expand=branches.some(b=>closed.has(b.id))
 allBranches.hidden=!branches.length;allBranches.textContent=expand?"Expandir todo":"Plegar todo"
 allBranches.onclick=()=>{closed.clear();if(!expand)branches.forEach(b=>closed.add(b.id));renderBones(expand)}
 e.replaceChildren()
 function walk(id,depth){
 for(const b of children.get(id)||[]){
 const row=document.createElement("div"),has=children.has(b.id),open=!closed.has(b.id)
 row.className="bone-row"+(b.id===state.selected?" active":!open&&parents.has(b.id)?" ancestor":"")
 row.style.setProperty("--depth",Math.min(depth,10))
 let toggle=document.createElement(has?"button":"span");toggle.className=has?"branch":"leaf"
 if(has){
 toggle.setAttribute("aria-expanded",String(open));toggle.setAttribute("aria-label",(open?"Plegar ":"Expandir ")+boneLabel(b))
 toggle.onclick=()=>{let top=row.offsetTop-e.scrollTop;open?closed.add(b.id):closed.delete(b.id);renderBones();let replacement=[...e.children].find(r=>r.dataset.id===b.id);if(replacement){e.scrollTop=replacement.offsetTop-top;replacement.firstChild.focus({preventScroll:true})}}
 }
 row.dataset.id=b.id
 let name=document.createElement("button");name.className="bone-name";name.textContent=boneLabel(b);name.title=boneLabel(b);name.onclick=()=>selectBone(b.id)
 row.append(toggle,name);e.append(row);if(has&&open)walk(b.id,depth+1)
 }}
 walk(null,0);e.scrollTop=oldScroll
 let active=e.querySelector(".active")
 if(reveal&&active){let a=active.getBoundingClientRect(),box=e.getBoundingClientRect();if(a.top<box.top)e.scrollTop+=a.top-box.top;else if(a.bottom>box.bottom)e.scrollTop+=a.bottom-box.bottom}
}
function selectBone(id){state.selected=id;renderBones(true);renderBoneControls();updateTag();changed()}
function renderBoneControls(){let b=currentBone(),e=$("#boneControls");e.replaceChildren();if(!b){$("#boneTitle").textContent="Transformación";return}$("#boneTitle").textContent=boneLabel(b);let rkey="rot";b[rkey] ||= [0,0,0];let title=document.createElement("div");title.className="subhead";title.textContent="Rotación";e.append(title);for(let i=0;i<3;i++){let axis=["X · inclinación","Y · giro","Z · lateral"][i];e.append(makeRange(axis,b[rkey][i],-180,180,1,v=>{b[rkey][i]=v;changed()},()=>b[rkey][i]))}
 title=document.createElement("div");title.className="subhead";title.textContent="Dimensiones del hueso";e.append(title);for(let [label,k,min,max] of [["Longitud","length",.06,3.8],["Anchura","width",.02,1.5],["Profundidad","depth",.02,1.5]])e.append(makeRange(label,b[k],min,max,.01,v=>{b[k]=v;changed()},()=>b[k]));
 if(["upperarm","forearm","shin"].includes(b.kind))e.append(makeRange("Tamaño articulación",Number.isFinite(b.jointScale)?b.jointScale:1,.75,1.65,.01,v=>{b.jointScale=v;changed()},()=>b.jointScale??1));
 {let h=document.createElement("div");h.className="subhead";h.textContent="Punto de anclaje";e.append(h);for(let i=0;i<3;i++)e.append(makeRange(["Posición X","Posición Y","Posición Z"][i],b.offset[i],-2.5,2.5,.01,v=>{b.offset[i]=v;changed()},()=>b.offset[i]));let buttons=document.createElement("div");buttons.className="bone-buttons";buttons.innerHTML='<button class="button secondary" id="renameBone">Renombrar</button><button class="button secondary danger" id="deleteBone">Eliminar</button>';e.append(buttons);$("#renameBone").onclick=()=>nameModal("Renombrar hueso",boneLabel(b),n=>{history();b.name=n;updateAll();persist()});$("#deleteBone").disabled=state.rig.bones.length===1;$("#deleteBone").onclick=()=>{confirmModal("Eliminar hueso", "Se eliminará este hueso y toda su rama de hijos.",()=>{if(state.rig.bones.length<=1)return;history();let ids=new Set([b.id]);let grew=true;while(grew){grew=false;for(let x of state.rig.bones)if(ids.has(x.parent)&&!ids.has(x.id)){ids.add(x.id);grew=true}}if(ids.size===state.rig.bones.length){notify("Debe quedar al menos un hueso.");return}state.rig.bones=state.rig.bones.filter(x=>!ids.has(x.id));state.selected=b.parent||state.rig.bones[0].id;updateAll();persist()})}}
}
const dialog=$("#dialog");function modal(title,content){$("#modalTitle").textContent=title;$("#modalContent").innerHTML=content;if(!dialog.open)dialog.showModal()};function closeModal(){if(dialog.open)dialog.close()};$("#modalClose").onclick=closeModal;dialog.onclick=e=>{if(e.target===dialog)closeModal()};
function nameModal(title,initial,handler){modal(title,'<label class="modal-field">Nombre<input id="nameInput" maxlength="70" value="'+esc(initial||"")+'"></label><div class="modal-actions"><button class="button secondary" id="cancelModal">Cancelar</button><button class="button accent" id="confirmName">Guardar</button></div>');$("#cancelModal").onclick=closeModal;let done=()=>{let n=$("#nameInput").value.trim();if(!n){notify("Introduce un nombre.");return}closeModal();handler(n)};$("#confirmName").onclick=done;$("#nameInput").onkeydown=e=>{if(e.key==="Enter")done()};$("#nameInput").focus();$("#nameInput").select()}
function confirmModal(title,copy,handler){modal(title,'<p class="modal-copy">'+esc(copy)+'</p><div class="modal-actions"><button class="button secondary" id="cancelModal">Cancelar</button><button class="button accent" id="confirmModal">Confirmar</button></div>');$("#cancelModal").onclick=closeModal;$("#confirmModal").onclick=()=>{closeModal();handler()}}
function saveRig(name,id=null){history();let r=clone(state.rig);r.id=id||"rig-"+uid();r.name=name;r.desc=r.bones.length+" huesos · personalizado";r.bones.forEach(b=>{
const m=M.mul(M.rot(b.rest||[0,0,0]),M.rot(b.rot||[0,0,0])),y=Math.asin(clamp(-m[2],-1,1)),singular=Math.abs(Math.cos(y))<1e-7;
b.rest=[singular?0:Math.atan2(m[5],m[8]),y,singular?Math.atan2(-m[3],m[4]):Math.atan2(m[1],m[0])].map(a=>a*180/Math.PI);b.rot=[0,0,0]});let idx=state.rigs.findIndex(x=>x.id===r.id);if(idx>=0)state.rigs[idx]=r;else state.rigs.push(r);state.rig=clone(r);state.poseId="neutral";updateAll();persist();notify("Esqueleto guardado")}
function makePose(name,id=null){let r=clone(state.rig),map={};r.bones.forEach(b=>{map[b.id]=clone(b.rot||[0,0,0]);b.rot=[0,0,0]});return {id:id||"pose-"+uid(),name,desc:state.rig.name+" · personalizado",map,rig:r,camera:engine?clone(engine.cam):null,style:state.style,bg:state.bg,grid:state.grid}}
function savePose(name,id=null){history();let p=makePose(name,id),idx=state.poses.findIndex(x=>x.id===p.id);if(idx>=0)state.poses[idx]=p;else state.poses.push(p);state.poseId=p.id;updateAll();persist();notify("Pose guardada")}
function saveActive(forceNew=false){let r=state.library==="rigs",id=r?state.rig.id:state.poseId,custom=(r?state.rigs:state.poses).find(x=>x.id===id);if(custom&&!forceNew){nameModal(r?"Actualizar esqueleto":"Actualizar pose",custom.name,n=>r?saveRig(n,id):savePose(n,id))}else nameModal(r?"Guardar nuevo esqueleto":"Guardar nueva pose",r?state.rig.name+" copia":"Nueva pose",n=>r?saveRig(n):savePose(n))}
function itemMenu(item,r,builtin){modal(item.name,'<div class="modal-actions" style="flex-wrap:wrap;justify-content:stretch;flex-direction:column"><button class="button accent full" id="menuLoad">Cargar en el visor</button><button class="button secondary full" id="menuDup">Duplicar</button>'+(!builtin?'<button class="button secondary full" id="menuRename">Renombrar</button><button class="button secondary full danger" id="menuDelete">Eliminar</button>':'')+'</div>');$("#menuLoad").onclick=()=>{closeModal();loadItem(item,r)};$("#menuDup").onclick=()=>{closeModal();nameModal("Duplicar",item.name+" copia",n=>{history();let x=clone(item);x.id=(r?"rig-":"pose-")+uid();x.name=n;(r?state.rigs:state.poses).push(x);updateAll();persist();notify("Copia creada")})};if(!builtin){$("#menuRename").onclick=()=>{closeModal();nameModal("Renombrar",item.name,n=>{history();item.name=n;if(r&&state.rig.id===item.id)state.rig.name=n;updateAll();persist()})};$("#menuDelete").onclick=()=>{closeModal();confirmModal("Eliminar "+item.name,"Se eliminará de la biblioteca de este dispositivo.",()=>{history();if(r)state.rigs=state.rigs.filter(x=>x.id!==item.id);else state.poses=state.poses.filter(x=>x.id!==item.id);updateAll();persist();notify("Elemento eliminado")})}}}
$("#saveItem").onclick=()=>{
modal("Guardar como",'<p class="modal-copy">La pose conserva también la cámara y el fondo. El esqueleto usa la postura actual como posición neutra.</p><div class="modal-actions"><button class="button secondary" id="asRig">Esqueleto base</button><button class="button accent" id="asPose">Pose</button></div>');
for(let [id,type] of [["asRig","rigs"],["asPose","poses"]])$("#"+id).onclick=()=>{closeModal();state.library=type;$("#librarySearch").value="";updateAll();saveActive()}
};$("#newItem").onclick=()=>{if(state.library==="poses"){saveActive(true);return}modal("Nuevo esqueleto",'<p class="modal-copy">Empieza desde un preset o construye un esqueleto desde un único hueso.</p><label class="modal-field">Plantilla<select id="newRigBase"><option value="empty">Vacío · hueso raíz</option>'+presets.map(x=>'<option value="'+x.id+'">'+esc(x.name)+'</option>').join("")+'<option value="current">Duplicar el esqueleto actual</option></select></label><label class="modal-field">Nombre<input id="newRigName" value="Esqueleto personalizado" maxlength="70"></label><div class="modal-actions"><button class="button secondary" id="cancelModal">Cancelar</button><button class="button accent" id="createRig">Crear</button></div>');$("#cancelModal").onclick=closeModal;$("#createRig").onclick=()=>{let name=$("#newRigName").value.trim(),base=$("#newRigBase").value;if(!name)return;history();let r=base==="empty"?{name,scale:1,width:1,muscle:1,rootHeight:1,bones:[bone("root","Raíz",null,"generic",[0,1,0],.8,.2,.2)]}:clone(base==="current"?state.rig:presets.find(x=>x.id===base));r.name=name;r.id="rig-"+uid();r.desc=r.bones.length+" huesos · personalizado";state.rigs.push(clone(r));state.rig=r;state.poseId="";state.selected=r.bones[0].id;engine?.resetCamera(state.rig);closeModal();updateAll();persist();notify("Esqueleto creado")}}
$("#addBone").onclick=()=>{modal("Añadir hueso",'<label class="modal-field">Nombre<input id="addName" value="Hueso nuevo" maxlength="70"></label><label class="modal-field">Conectar a<select id="addParent">'+state.rig.bones.map(b=>'<option value="'+esc(b.id)+'" '+(b.id===state.selected?"selected":"")+'>'+esc(b.name)+'</option>').join("")+'</select></label><label class="modal-field">Tipo de pieza<select id="addKind"><option value="generic">Segmento genérico</option><option value="upperarm">Brazo</option><option value="thigh">Muslo</option><option value="shin">Pierna</option><option value="hand">Mano</option><option value="foot">Pie</option><option value="head">Cabeza</option><option value="chest">Tórax</option></select></label><label class="modal-field">Dirección inicial<select id="addDir"><option value="0,1,0">Arriba (+Y)</option><option value="0,-1,0">Abajo (−Y)</option><option value="1,0,0">Derecha (+X)</option><option value="-1,0,0">Izquierda (−X)</option><option value="0,0,1">Delante (+Z)</option><option value="0,0,-1">Detrás (−Z)</option></select></label><div class="modal-actions"><button class="button secondary" id="cancelModal">Cancelar</button><button class="button accent" id="createBone">Añadir</button></div>');$("#cancelModal").onclick=closeModal;$("#createBone").onclick=()=>{if(state.rig.bones.length>=100){notify("Límite de 100 huesos.");return}let n=$("#addName").value.trim();if(!n)return;history();let b=bone("bone-"+uid(),n,$("#addParent").value,$("#addKind").value,$("#addDir").value.split(",").map(Number),.6,.15,.14);state.rig.bones.push(b);state.selected=b.id;closeModal();updateAll();renderBones(true);persist();notify("Hueso añadido")}}
$("#resetBone").onclick=()=>{let b=currentBone();if(!b)return;history();b["rot"]=[0,0,0];updateAll();persist()};$("#resetPose").onclick=()=>{history();state.rig.bones.forEach(b=>b.rot=[0,0,0]);state.poseId="neutral";updateAll();persist();notify("Pose neutra restaurada")};
$$("[data-library]").forEach(b=>b.onclick=()=>{state.library=b.dataset.library;$("#librarySearch").value="";renderLibrary()});$("#librarySearch").oninput=renderLibrary;
$$("[data-style]").forEach(b=>b.onclick=()=>{history();state.style=b.dataset.style;updateAll();persist()});
$$("[data-color]").forEach(b=>b.onclick=()=>{history();state.bg=b.dataset.color;updateAll();persist()});$("#bgPicker").oninput=()=>{state.bg=$("#bgPicker").value;changed();$$("[data-color]").forEach(b=>b.classList.toggle("active",b.dataset.color===state.bg))};$("#bgPicker").onchange=persist;
$("#ground").onchange=()=>{state.grid=$("#ground").checked;$("#toggleGrid").classList.toggle("active",state.grid);changed()};$("#toggleGrid").onclick=()=>{state.grid=!state.grid;$("#ground").checked=state.grid;$("#toggleGrid").classList.toggle("active",state.grid);changed()};
const setTool=()=>$("#selectTool").click();
$("#resetCamera").onclick=()=>{engine?.resetCamera(state.rig);requestRender()};$$("[data-view]").forEach(b=>b.onclick=()=>{if(!engine)return;engine.cam.yaw=b.dataset.view==="right"?Math.PI/2:0;engine.cam.pitch=b.dataset.view==="top"?1.5707:0;requestRender()});$("#projection").onchange=()=>{if(engine)engine.setProjection($("#projection").value);requestRender()};
function syncFov(){const slider=$("#cameraFov"),readout=$("#fovValue");if(!slider||!engine)return;const value=cameraFov(engine.cam.fov);engine.cam.fov=value;slider.disabled=engine.cam.projection==="ortho";slider.value=String(value);slider.style.setProperty("--val",((value-15)/85*100)+"%");slider.setAttribute("aria-valuetext",value+" grados");readout.textContent=value+"°";$("#fovControl").classList.toggle("inactive",slider.disabled);$("#fovControl").title=slider.disabled?"FOV disponible en perspectiva":"Perspectiva (FOV) · conserva el encuadre"}
if($("#cameraFov"))$("#cameraFov").oninput=()=>{if(!engine||engine.cam.projection==="ortho")return;engine.setFov(Number($("#cameraFov").value));syncFov();requestRender();persist()};

const isDrawer=()=>matchMedia("(max-width: 1100px), (pointer:coarse)").matches;function closePanels(){$$(".panel").forEach(e=>e.classList.remove("open"));$$(".mobile-nav button").forEach(b=>b.classList.toggle("active",b.id==="mobileMain"))}function openPanel(p){closePanels();$("#"+p+"Panel").classList.add("open");$$(".mobile-nav button").forEach(b=>b.classList.toggle("active",b.id===(p==="library"?"mobileLib":"mobileProps")))}$("#showLibrary").onclick=()=>{if(isDrawer())openPanel("library");else {document.body.classList.toggle("library-collapsed");requestRender()}};$("#showInspector").onclick=()=>{if(isDrawer())openPanel("inspector");else {document.body.classList.toggle("inspector-collapsed");requestRender()}};$("#closeLibrary").onclick=()=>{if(isDrawer())closePanels();else {document.body.classList.toggle("library-collapsed");requestRender()}};$("#closeInspector").onclick=()=>{if(isDrawer())closePanels();else {document.body.classList.toggle("inspector-collapsed");requestRender()}};$("#mobileLib").onclick=()=>openPanel("library");$("#mobileProps").onclick=()=>openPanel("inspector");$("#mobileMain").onclick=closePanels;
const canvas=$("#scene");let pointers=new Map(),gesture=null;function local(e){let r=canvas.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top]}
canvas.addEventListener("pointerdown",e=>{
 if(state.frozen||!engine||e.defaultPrevented)return
 e.preventDefault();canvas.setPointerCapture(e.pointerId)
 const p=local(e);pointers.set(e.pointerId,p)
 if(pointers.size>=2){
  if(gesture?.moved&&gesture.kind==="pose"){renderBoneControls();updateTag()}
  const [u,v]=[...pointers.values()]
  gesture={kind:"pinch",dist:V.len(V.sub(u,v)),mid:V.mix(u,v,.5)}
  return
 }
 const pan=e.shiftKey||e.button===1||e.button===2
 const editing=!pan&&state.tool==="select"&&!e.altKey,b=currentBone()
 const candidate=editing?engine.pick(...p):null,handle=editing&&b?window.boneHandles?.hit(p,b):null
 gesture={kind:pan?"pan":handle||candidate?"pose":"orbit",candidate,handle,b,origin:p,last:p,moved:false,threshold:e.pointerType==="touch"?9:5}
})
canvas.addEventListener("pointermove",e=>{
 if(state.frozen||!gesture||!pointers.has(e.pointerId))return
 e.preventDefault();let p=local(e);pointers.set(e.pointerId,p)
 if(gesture.kind==="pinch"){
  if(pointers.size!==2)return
  let [u,v]=[...pointers.values()],dist=V.len(V.sub(u,v)),mid=V.mix(u,v,.5)
  if(gesture.dist>0)engine.zoom(gesture.dist/Math.max(1,dist))
  engine.pan(mid[0]-gesture.mid[0],mid[1]-gesture.mid[1]);gesture={kind:"pinch",dist,mid};requestRender();return
 }
 const delta=V.sub(p,gesture.origin)
 if(!gesture.moved&&V.len(delta)<gesture.threshold)return
 const [dx,dy]=V.sub(p,gesture.last);gesture.last=p;gesture.moved=true
 if(gesture.kind==="pose"){
  const {b,handle}=gesture
  if(!b||b!==currentBone()||(!handle&&window.boneHandles&&!window.boneHandles.rotateEnabled()))return
  if(!gesture.orig){history();gesture.orig=clone(b)}
  if(handle){window.boneHandles.adjust(handle,gesture.orig,delta);return}
  if(e.ctrlKey||e.metaKey)b.rot[1]=clamp(b.rot[1]+dx*.7,-180,180)
  else {b.rot[2]=clamp(b.rot[2]-dx*.6,-180,180);b.rot[0]=clamp(b.rot[0]+dy*.6,-180,180)}
  changed()
 }else if(gesture.kind==="pan")engine.pan(dx,dy);else engine.orbit(dx,dy)
 requestRender()
})
function finishPointer(e){
 if(!pointers.delete(e.pointerId)||pointers.size)return
 const g=gesture;gesture=null
 if(g?.kind!=="pose")return
 if(e.type==="pointerup"&&!state.frozen&&!g.moved&&g.candidate&&V.len(V.sub(local(e),g.origin))<g.threshold)selectBone(g.candidate)
 else if(g.moved){renderBoneControls();updateTag();persist()}
}
for(const type of ["pointerup","pointercancel","lostpointercapture"])canvas.addEventListener(type,finishPointer)
canvas.addEventListener("wheel",e=>{if(state.frozen||!engine)return;e.preventDefault();engine.zoom(Math.exp(e.deltaY*.0012));requestRender()},{passive:false});canvas.addEventListener("contextmenu",e=>e.preventDefault());
$("#freezeBtn").onclick=()=>{state.frozen=true;closePanels();document.body.classList.add("frozen");if(document.documentElement.requestFullscreen&&!document.fullscreenElement){try{let p=document.documentElement.requestFullscreen();if(p?.catch)p.catch(()=>{})}catch{}}requestRender();setTimeout(requestRender,80)};const unlock=$("#unlock");let unlockStart=0,unlockRAF=0;
function releaseUnlock(){cancelAnimationFrame(unlockRAF);unlockStart=0;unlock.querySelector(".unlock-fill").style.width="0%"}function unlockNow(){releaseUnlock();state.frozen=false;document.body.classList.remove("frozen");if(document.fullscreenElement&&document.exitFullscreen){try{let p=document.exitFullscreen();if(p?.catch)p.catch(()=>{})}catch{}}requestRender();setTimeout(requestRender,80);notify("Vista desbloqueada")}
unlock.addEventListener("pointerdown",e=>{e.preventDefault();unlock.setPointerCapture(e.pointerId);unlockStart=performance.now();let run=t=>{if(!unlockStart)return;let p=Math.min(1,(t-unlockStart)/1300);unlock.querySelector(".unlock-fill").style.width=p*100+"%";if(p>=1)unlockNow();else unlockRAF=requestAnimationFrame(run)};unlockRAF=requestAnimationFrame(run)});unlock.addEventListener("pointerup",releaseUnlock);unlock.addEventListener("pointercancel",releaseUnlock);unlock.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();unlockNow()}});
document.addEventListener("keydown",e=>{if(state.frozen){if(e.key==="Escape")unlockNow();return}if(["INPUT","SELECT","TEXTAREA"].includes(e.target.tagName)||dialog.open)return;if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==="z"){e.preventDefault();e.shiftKey?$("#redo").click():$("#undo").click()}else if(e.key.toLowerCase()==="f")$("#freezeBtn").click();else if(e.key.toLowerCase()==="p")setTool("select");else if(e.key.toLowerCase()==="g")$("#toggleGrid").click();});
function downloadBlob(blob,name){let url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),2000)}
function safeName(n){return n.toLowerCase().replace(/[^a-z0-9áéíóúñ]+/gi,"-").replace(/^-|-$/g,"")||"pose"}
$("#exportBtn").onclick=()=>{if(!engine){notify("WebGL no disponible.");return}modal("Exportar imagen",'<p class="modal-copy">Obtén una referencia sin paneles, selección ni controles.</p><label class="modal-field">Formato<select id="imgFormat"><option value="png">PNG · máxima calidad</option><option value="jpeg">JPG · archivo ligero</option></select></label><label class="modal-field">Resolución<select id="imgResolution"><option value="1">Tamaño del visor</option><option value="2" selected>2× alta resolución</option><option value="3">3× máxima resolución</option></select></label><label class="switch-row"><input type="checkbox" id="transparent"> Fondo transparente (PNG)</label><label class="switch-row"><input type="checkbox" id="includeGrid"> Incluir suelo y cuadrícula</label><div class="modal-actions"><button class="button secondary" id="cancelModal">Cancelar</button><button class="button accent" id="doExport">Descargar imagen</button></div>');$("#cancelModal").onclick=closeModal;$("#imgFormat").onchange=()=>{$("#transparent").disabled=$("#imgFormat").value==="jpeg";if($("#transparent").disabled)$("#transparent").checked=false};$("#doExport").onclick=()=>{let fmt=$("#imgFormat").value,m=Number($("#imgResolution").value),transparent=$("#transparent").checked,grid=$("#includeGrid").checked;closeModal();let w=canvas.width,h=canvas.height,scale=Math.min(m,4096/Math.max(w,h));try{engine.resize(Math.round(w*scale),Math.round(h*scale));engine.render(state.rig,{style:state.style,bg:state.bg,transparent,grid,clean:true});canvas.toBlob(blob=>{if(blob){downloadBlob(blob,safeName(state.rig.name)+"."+ (fmt==="png"?"png":"jpg"));notify("Imagen exportada")}else notify("No se pudo exportar la imagen")},"image/"+fmt,.95);engine.resize(w,h);render()}catch(e){render();notify("No se pudo generar la imagen.")}}};
function transfer(){modal("Biblioteca portátil",'<p class="modal-copy">Exporta solo los esqueletos y las poses que quieras compartir. Puedes importarlos en cualquier dispositivo, sin cuenta.</p><div class="modal-actions" style="justify-content:stretch;flex-direction:column"><button class="button accent full" id="selectExport">Seleccionar y exportar</button><button class="button secondary full" id="selectImport">Importar archivo JSON</button></div>');$("#selectExport").onclick=showExportLibrary;$("#selectImport").onclick=()=>{modal("Importar biblioteca",'<p class="modal-copy">Selecciona un archivo de Poseracto. Podrás elegir los elementos antes de guardarlos.</p><label class="modal-field">Archivo<input type="file" accept=".json,application/json" id="importFile"></label><div class="modal-actions"><button class="button secondary" id="backTransfer">Atrás</button></div>');$("#backTransfer").onclick=transfer;$("#importFile").onchange=async()=>{let f=$("#importFile").files[0];if(!f)return;if(f.size>5e6){notify("Archivo demasiado grande.");return}try{let x=JSON.parse(await f.text());if(x.format!=="poser-acto"||!Array.isArray(x.rigs)||!Array.isArray(x.poses))throw Error();let rigs=x.rigs.filter(validRig),poses=x.poses.filter(validPose);if(!rigs.length&&!poses.length)throw Error();showImportSelection(rigs,poses)}catch{notify("Archivo inválido o sin elementos compatibles.")}}}}
function validRig(r){let kinds=["generic","pelvis","abdomen","chest","neck","head","upperarm","forearm","hand","thigh","shin","foot"];const vec=(v,max=360)=>Array.isArray(v)&&v.length===3&&v.every(n=>Number.isFinite(n)&&Math.abs(n)<=max);if(!r||typeof r.name!=="string"||!Array.isArray(r.bones)||!r.bones.length||r.bones.length>100||!["scale","width","muscle","rootHeight"].every(k=>Number.isFinite(r[k])&&Math.abs(r[k])<20)||r.scale<=0||r.width<=0||r.muscle<=0)return false;let ids=new Set(r.bones.map(b=>b.id));if(ids.size!==r.bones.length)return false;for(let b of r.bones){if(typeof b.id!=="string"||typeof b.name!=="string"||!kinds.includes(b.kind)||!vec(b.dir,5)||V.len(b.dir)<.01||!vec(b.rot)||!vec(b.offset,10)||b.rest&&!vec(b.rest)||!["length","width","depth"].every(k=>Number.isFinite(b[k])&&b[k]>0&&b[k]<10))return false;if(b.parent!==null&&!ids.has(b.parent))return false;let seen=new Set([b.id]),p=b.parent;while(p!==null){if(seen.has(p))return false;seen.add(p);p=r.bones.find(x=>x.id===p)?.parent??null}}return true}
function validPose(p){return p&&typeof p.name==="string"&&p.map&&typeof p.map==="object"&&!Array.isArray(p.map)&&Object.values(p.map).every(v=>Array.isArray(v)&&v.length===3&&v.every(n=>Number.isFinite(n)&&Math.abs(n)<=360))&&(!p.rig||validRig(p.rig))}
function checkList(rigs,poses,selected=true){return '<div class="checklist"><h3>Esqueletos</h3>'+(rigs.length?rigs.map((x,i)=>'<label><input type="checkbox" data-type="rigs" value="'+i+'" '+(selected?"checked":"")+'>'+esc(x.name)+'</label>').join(""):'<p class="modal-copy">No hay esqueletos.</p>')+'<h3>Poses</h3>'+(poses.length?poses.map((x,i)=>'<label><input type="checkbox" data-type="poses" value="'+i+'" '+(selected?"checked":"")+'>'+esc(x.name)+'</label>').join(""):'<p class="modal-copy">No hay poses.</p>')+'</div>'}
function selectedItems(rigs,poses){let r=[],p=[];$$(".checklist input:checked").forEach(x=>(x.dataset.type==="rigs"?r:p).push((x.dataset.type==="rigs"?rigs:poses)[Number(x.value)]));return {rigs:r,poses:p}}
function showExportLibrary(){let rigs=rigItems(),poses=poseItems();modal("Exportar selección",'<p class="modal-copy">Marca las referencias que deseas incluir.</p><button class="text-btn" id="checkAll">Seleccionar todo / nada</button>'+checkList(rigs,poses,false)+'<div class="modal-actions"><button class="button secondary" id="backTransfer">Atrás</button><button class="button accent" id="doLibExport">Exportar JSON</button></div>');$("#checkAll").onclick=()=>{let c=$$(".checklist input"),all=c.every(x=>x.checked);c.forEach(x=>x.checked=!all)};$("#backTransfer").onclick=transfer;$("#doLibExport").onclick=()=>{let x=selectedItems(rigs,poses);if(!x.rigs.length&&!x.poses.length){notify("Selecciona al menos un elemento.");return}let data={format:"poser-acto",version:1,...x};downloadBlob(new Blob([JSON.stringify(data,null,2)],{type:"application/json"}),"poseracto-biblioteca.json");closeModal();notify("Biblioteca exportada")}}
function showImportSelection(rigs,poses){modal("Importar selección",'<p class="modal-copy">Los elementos elegidos se añadirán como copias independientes.</p>'+checkList(rigs,poses,true)+'<div class="modal-actions"><button class="button secondary" id="backTransfer">Atrás</button><button class="button accent" id="doLibImport">Importar seleccionados</button></div>');$("#backTransfer").onclick=transfer;$("#doLibImport").onclick=()=>{let x=selectedItems(rigs,poses);if(!x.rigs.length&&!x.poses.length){notify("Selecciona al menos un elemento.");return}history();for(let r of x.rigs){let n=clone(r);n.id="rig-"+uid();n.desc=n.bones.length+" huesos · importado";state.rigs.push(n)}for(let p of x.poses){let n=clone(p);n.id="pose-"+uid();n.desc="Pose importada";state.poses.push(n)}closeModal();updateAll();persist();notify("Referencias importadas")}}
$("#transferBtn").onclick=transfer;$("#transferBottom").onclick=transfer;
new ResizeObserver(requestRender).observe($("#stage"));window.addEventListener("resize",requestRender);updateAll();saveNow();
