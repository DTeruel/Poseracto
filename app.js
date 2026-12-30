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
// Eight independent arm chains, with a neutral fan pose that keeps all
// joints visible from the front. Regular limb kinds let the common IK,
// picking, hierarchy and portable pose formats work without special cases.
function octopus(){
 const rig=human("octopus","Octopus","Humanoide · 8 brazos","athletic");
 const bones=rig.bones.filter(b=>!["upperarm","forearm","hand"].includes(b.kind));
 const chest=bones.find(b=>b.id==="chest"),abdomen=bones.find(b=>b.id==="abdomen");
 chest.length=1.05;chest.width=.60;chest.depth=.33;
 abdomen.length=.68;abdomen.width=.42;abdomen.depth=.27;
 // Shoulder attachment, upper-arm angle, forearm angle (degrees from horizontal).
 const pairs=[
  {parent:"chest",x:.53,y:-.10,upper:25,lower:47,l1:.82,l2:.68},
  {parent:"chest",x:.55,y:-.44,upper:5,lower:14,l1:.83,l2:.70},
  {parent:"chest",x:.48,y:-.79,upper:-18,lower:-29,l1:.80,l2:.69},
  {parent:"abdomen",x:.37,y:-.15,upper:-44,lower:-63,l1:.78,l2:.67}
 ];
 for(let i=0;i<pairs.length;i++)for(const s of [-1,1]){
  const n=i+1,p=pairs[i],side=s<0?"izq.":"der.",suffix=(n===1?"":n)+(s<0?"L":"R");
  const dir=deg=>[s*Math.cos(deg*Math.PI/180),Math.sin(deg*Math.PI/180),0];
  const upper="upperarm"+suffix,lower="forearm"+suffix;
  bones.push(
   bone(upper,"Hombro "+n+" "+side+" · brazo",p.parent,"upperarm",dir(p.upper),p.l1,.142,.133,[s*p.x,p.y,0]),
   bone(lower,"Codo "+n+" "+side+" · antebrazo",upper,"forearm",dir(p.lower),p.l2,.118,.105),
   bone("hand"+suffix,"Mano "+n+" "+side,lower,"hand",dir(p.lower),.30,.096,.067)
  );
 }
 rig.bones=bones;rig.desc="Humanoide · 8 brazos · "+bones.length+" huesos";return rig
}
// Creature presets share normal articulated limb kinds so the editor, IK
// and portable library work exactly as for human models.
function animalBone(id,name,parent,kind,vector,width,depth,offset,part){
 const b=bone(id,name,parent,kind,V.norm(vector),V.len(vector),width,depth,offset||[0,0,0]);b.animalPart=part;return b
}
function quadruped(species){
 const cfg={
  dog:{name:"Perro",H:1.55,body:1.70,split:.48,rump:[.38,.29],chest:[.43,.34],legX:.27,legH:1.33,upper:.67,foreBend:-.13,hindBend:.24,upperW:.135,lowerW:.085,foot:[.13,.105,.23],neck:[0,.43,.38],neckW:.22,head:[0,.06,.40],headW:.23,headD:.19,muzzle:[0,-.04,.28],muzzleW:.125,muzzleD:.14,ear:[.12,-.36,.06],earW:.10,earD:.065,tail1:[0,.26,-.45],tail2:[0,.23,-.27],tailW:.085},
  horse:{name:"Caballo",H:2.68,body:2.50,split:.49,rump:[.58,.44],chest:[.63,.43],legX:.34,legH:2.41,upper:1.14,foreBend:-.17,hindBend:.37,upperW:.19,lowerW:.10,foot:[.13,.16,.28],neck:[0,.95,.66],neckW:.30,head:[0,-.22,.47],headW:.25,headD:.23,muzzle:[0,-.24,.39],muzzleW:.16,muzzleD:.16,ear:[.07,.28,.05],earW:.085,earD:.06,tail1:[0,-.48,-.31],tail2:[0,-.66,-.19],tailW:.13},
  giraffe:{name:"Jirafa",H:3.26,body:2.16,split:.48,rump:[.47,.36],chest:[.55,.40],legX:.30,legH:3.00,upper:1.48,foreBend:-.11,hindBend:.32,upperW:.14,lowerW:.075,foot:[.10,.14,.24],neck:[0,1.30,.42],neck2:[0,1.22,.36],neckW:.27,neck2W:.17,head:[0,.02,.47],headW:.20,headD:.15,muzzle:[0,-.07,.27],muzzleW:.105,muzzleD:.12,ear:[.24,.09,.04],earW:.085,earD:.055,tail1:[0,-.40,-.41],tail2:[0,-.37,-.10],tailW:.06}
 }[species];
 const b=[],put=(...args)=>{const q=animalBone(...args);b.push(q);return q};
 const rear=cfg.body*cfg.split,front=cfg.body-rear;
 put("animalBody","Grupa",null,"generic",[0,0,rear],...cfg.rump,[0,0,-cfg.body*.52],"trunk");
 put("animalChest","Tórax","animalBody","generic",[0,0,front],...cfg.chest,[0,0,0],"trunk");
 put("animalNeck","Cuello","animalChest","neck",cfg.neck,cfg.neckW,cfg.neckW*.88,[0,cfg.chest[0]*.37,-front*.28],"animalNeck");
 let headParent="animalNeck";
 if(cfg.neck2){put("animalNeck2","Cuello superior",headParent,"neck",cfg.neck2,cfg.neck2W,cfg.neck2W*.91,[0,0,0],"animalNeck");headParent="animalNeck2"}
 put("animalHead","Cabeza",headParent,"generic",cfg.head,cfg.headW,cfg.headD,[0,0,-.06],"skull");
 put("animalMuzzle","Hocico","animalHead","generic",cfg.muzzle,cfg.muzzleW,cfg.muzzleD,[0,-.025,-.06],"muzzle");
 for(const s of [-1,1]){
  const side=s<0?"izq.":"der.",suffix=s<0?"L":"R";
  put("animalEar"+suffix,"Oreja "+side,"animalHead","generic",[s*cfg.ear[0],cfg.ear[1],cfg.ear[2]],cfg.earW,cfg.earD,[s*cfg.headD*.69,cfg.headW*.47,-cfg.head[2]*.74],species==="dog"?"flop":"ear");
  if(species==="giraffe")put("animalHorn"+suffix,"Osicono "+side,"animalHead","generic",[s*.02,.25,-.015],.051,.051,[s*.075,.13,-.32],"horn");
  for(const f of ["F","B"]){
   const fore=f==="F",label=(fore?"delantera ":"trasera ")+side,parent=fore?"animalChest":"animalBody",suffix2=f+suffix;
   const bend=fore?cfg.foreBend:cfg.hindBend;
   const base=[s*cfg.legX,-(cfg.H-cfg.legH-.16),fore?-front*.20:-rear*.80];
   const upper=[0,-cfg.upper,bend],lower=[0,-(cfg.legH-cfg.upper),-bend*.78];
   const id1="animalThigh"+suffix2,id2="animalShin"+suffix2;
   put(id1,(fore?"Brazo ":"Muslo ")+label,parent,"thigh",upper,cfg.upperW*(fore?.88:1.10),cfg.upperW*1.08,base,"animalUpper");
   put(id2,(fore?"Carpo ":"Corvejón ")+label,id1,"shin",lower,cfg.lowerW,cfg.lowerW*1.04,[0,0,0],"animalLower");
   put("animalFoot"+suffix2,(species==="dog"?"Pata ":"Pezuña ")+label,id2,"foot",[0,-.11,cfg.foot[2]],cfg.foot[0],cfg.foot[1],[0,0,0],species==="dog"?"paw":"hoof");
  }
 }
 put("animalTail","Cola","animalBody","generic",cfg.tail1,cfg.tailW,cfg.tailW,[0,cfg.rump[0]*.32,-rear*.91],"animalTail");
 put("animalTailTip","Punta de la cola","animalTail","generic",cfg.tail2,cfg.tailW*(species==="horse"?.8:.59),cfg.tailW*.63,[0,0,0],species==="horse"?"tailTuft":"animalTail");
 return {id:species,name:cfg.name,desc:"Cuadrúpedo · "+b.length+" huesos",creature:species,scale:1,width:1,muscle:1,rootHeight:cfg.H,bones:b}
}
function spider(){
 const b=[],put=(...args)=>{const q=animalBone(...args);b.push(q);return q};
 put("spiderThorax","Cefalotórax",null,"generic",[0,0,.78],.32,.40,[0,0,-.30],"spiderThorax");
 put("spiderAbdomen","Abdomen","spiderThorax","generic",[0,0,-1.34],.57,.63,[0,.06,-.73],"spiderAbdomen");
 for(const s of [-1,1])for(let i=0;i<4;i++){
  const side=s<0?"izq.":"der.",suffix=(i+1)+(s<0?"L":"R"),z=[.92,.34,-.34,-.92][i],x=[.83,1.13,1.13,.83][i],name=(i+1)+" "+side;
  const upper="spiderThigh"+suffix,lower="spiderShin"+suffix;
  put(upper,"Pata "+name+" · fémur","spiderThorax","thigh",[s*x,.52,z],.085,.087,[s*.31,-.03,-.12-i*.18],"spiderUpper");
  put(lower,"Pata "+name+" · tibia",upper,"shin",[s*.58,-1.36,z*.52],.055,.058,[0,0,0],"spiderLower");
  put("spiderFoot"+suffix,"Punta "+name,lower,"foot",[s*.17,-.09,z*.13],.038,.036,[0,0,0],"spiderFoot");
 }
 for(const s of [-1,1]){const side=s<0?"izq.":"der.",id=s<0?"L":"R";
  put("spiderPalp"+id,"Pedipalpo "+side,"spiderThorax","generic",[s*.15,-.13,.40],.074,.070,[s*.16,-.08,-.03],"spiderUpper");
 }
 return {id:"spider",name:"Araña",desc:"Arácnido · 8 patas · "+b.length+" huesos",creature:"spider",scale:1,width:1,muscle:1,rootHeight:1.03,bones:b}
}
const presets=[human("athletic","Adulto atlético","Humano · proporción equilibrada","athletic"),human("adult","Adulto estándar","Humano · complexión media","adult"),human("strong","Adulto musculoso","Humano · torso robusto","strong"),human("slim","Adulto esbelto","Humano · cuerpo delgado","slim"),human("curvy","Adulta curvilínea","Humana · cadera ancha","curvy"),human("heavy","Adulto corpulento","Humano · silueta robusta","heavy"),human("child","Niño","Humano · proporción infantil","child"),human("toddler","Infantil pequeño","Humano · cabeza grande","toddler"),centaur(),octopus(),quadruped('dog'),quadruped('horse'),spider(),quadruped('giraffe')];
const posePresets=[
{id:"neutral",name:"Neutra",desc:"De pie · relajado",map:{}},
{id:"tpose",name:"Pose T",desc:"Frontal · brazos extendidos",map:{upperarmL:[0,0,-73.74],upperarmR:[0,0,73.74],forearmL:[0,0,-10.52],forearmR:[0,0,10.52],handL:[0,0,-1.12],handR:[0,0,1.12]}},
{id:"contrapposto",name:"Contrapposto",desc:"Peso sobre una pierna",map:{pelvis:[0,0,4],abdomen:[0,0,-8],chest:[0,-10,5],head:[0,13,-4],upperarmL:[-6,0,4],upperarmR:[4,0,-5],forearmL:[-16,0,2],thighL:[-10,0,5],shinL:[14,0,0],thighR:[2,0,-8],shinR:[-3,0,0]}},
{id:"action",name:"Carrera",desc:"Movimiento · zancada",map:{pelvis:[12,-12,0],chest:[6,27,0],head:[-15,-12,0],upperarmL:[-52,6,8],forearmL:[-80,8,7],upperarmR:[32,0,-7],forearmR:[-76,0,-6],thighL:[19,0,-3],shinL:[57,0,0],thighR:[-68,0,3],shinR:[49,0,0]}},
{id:"fight",name:"Guardia",desc:"Acción · combate",map:{pelvis:[0,18,0],abdomen:[6,0,0],chest:[3,-20,0],upperarmL:[-48,15,8],forearmL:[-99,13,6],upperarmR:[-36,-15,-9],forearmR:[-113,-13,-6],thighL:[-25,0,-12],shinL:[32,0,0],thighR:[-12,0,12],shinR:[24,0,0]}},
{id:"sit",name:"Sentado",desc:"Descanso · piernas flexionadas",map:{thighL:[-89,0,4],thighR:[-89,0,-4],shinL:[90,0,0],shinR:[90,0,0],upperarmL:[-12,0,11],forearmL:[-72,14,0],upperarmR:[-12,0,-11],forearmR:[-72,-14,0]}},
// Ten original reference poses, baked from articulated 3D joint directions.
{"id":"leap","name":"Salto dinámico","desc":"Acción · salto en suspensión","map":{"pelvis":[-12,-12,-6],"abdomen":[3.3,10.6,-1.9],"chest":[-5,7.2,-1],"neck":[7.2,3.1,8.9],"head":[0.8,2.5,7],"upperarmL":[-23.3,-15.4,-99.1],"forearmL":[-13.9,-1.7,-25.2],"handL":[-5.4,0.2,-4.6],"thighL":[-36.7,1.9,-6.9],"shinL":[60.5,6.8,-7.7],"footL":[27,1.9,19.3],"upperarmR":[19.9,-17.6,115.4],"forearmR":[-7.9,2.3,43.4],"handR":[0,0,1.1],"thighR":[82.1,0.9,11.6],"shinR":[25.9,-1,0.4],"footR":[-19.7,1.3,-29.4]},"previewYaw":0.65,"groundClearance":0.65,"rootOffset":[0,0.324,0],"rootReference":2.22},
{"id":"squat","name":"Sentadilla","desc":"Ejercicio · flexión profunda","map":{"pelvis":[20,0,0],"abdomen":[12,0,0],"chest":[-8,0,0],"neck":[-24,0,0],"head":[0,0,0],"upperarmL":[-91.4,2,-30.6],"forearmL":[-24.1,1.4,-5],"handL":[1.7,-0.1,-4.1],"thighL":[-85.3,-13.7,-27.4],"shinL":[84.1,-27.2,34.1],"footL":[-32.5,-35.3,10.5],"upperarmR":[-91.4,-2,30.6],"forearmR":[-24.1,-1.4,5],"handR":[1.7,0.1,4.1],"thighR":[-85.3,13.7,27.4],"shinR":[84.1,27.2,-34.1],"footR":[-32.5,35.3,-10.5]},"previewYaw":0.78,"groundClearance":0,"rootOffset":[0,-0.968,0],"rootReference":2.22},
{"id":"kneel","name":"Rodilla en tierra","desc":"Gestual · postura de descanso","map":{"pelvis":[-3,-8,0],"abdomen":[12.5,-1.2,3.9],"chest":[0.4,-5.6,-3.1],"neck":[-5,-3.9,0.7],"head":[-0.2,-0.4,-3.8],"upperarmL":[-32.5,10.9,3.8],"forearmL":[-22.4,7.3,24.1],"handL":[-23.5,0.3,-7.9],"thighL":[-82.3,6.4,-5.3],"shinL":[85.5,-6.3,10.8],"footL":[-1.8,-17.3,-1.2],"upperarmR":[-6.8,-1.8,3.3],"forearmR":[-12.1,-2.8,-14.7],"handR":[-5,0,8.6],"thighR":[12.9,1.1,3.1],"shinR":[78.9,1,-5.2],"footR":[91.1,2,-4.8]},"previewYaw":0.72,"groundClearance":0,"rootOffset":[0,-1.028,0],"rootReference":2.22},
{"id":"lunge","name":"Estocada","desc":"Acción · esgrima sin arma","map":{"pelvis":[5,27,-4],"abdomen":[0,5,-0.4],"chest":[3.4,10.9,-1.8],"neck":[-8.1,-34.1,9.1],"head":[-4.1,-9.9,0.7],"upperarmL":[-47.1,-10.6,-56.5],"forearmL":[-6.2,-0.2,-15.6],"handL":[-2.7,0.2,-0.1],"thighL":[-44.5,-5,-24.9],"shinL":[43.8,-12.9,35.4],"footL":[-14,-41,2.1],"upperarmR":[3.8,-1.4,72],"forearmR":[8.6,-3.3,53.9],"handR":[10.9,0.1,8.7],"thighR":[19.5,-3.5,32.5],"shinR":[-5.8,-0.1,-6.2],"footR":[-21,16,-30.3]},"previewYaw":0.85,"groundClearance":0,"rootOffset":[0,-0.442,0],"rootReference":2.22},
{"id":"arabesque","name":"Arabesco","desc":"Danza · extensión y equilibrio","map":{"pelvis":[12,-8,0],"abdomen":[4.6,-1.6,-2.7],"chest":[2.1,-5.5,2.7],"neck":[-21.3,3.8,1.8],"head":[1,0,0],"upperarmL":[-118.4,15,-23.6],"forearmL":[-1.7,0.1,-5],"handL":[0.2,0,0.1],"thighL":[-14,2,3.3],"shinL":[2.2,0.2,-4.5],"footL":[-0.1,0.7,0.9],"upperarmR":[40.3,-10.5,60.7],"forearmR":[0.7,0,13],"handR":[4.5,0.2,3.6],"thighR":[87.9,11.9,0.3],"shinR":[-0.6,0.1,7.1],"footR":[100.9,-2.2,-3.1]},"previewYaw":1.04,"groundClearance":0,"rootOffset":[0,-0.006,0],"rootReference":2.22},
{"id":"tree","name":"Equilibrio en un pie","desc":"Yoga · postura del árbol","map":{"pelvis":[0,0,-4],"abdomen":[0,0,7],"chest":[0,0,-3],"neck":[0,0,0],"head":[0,0,0],"upperarmL":[-2.7,-3.1,-130.1],"forearmL":[-5.6,-5.7,-102.8],"handL":[3.7,-0.9,18.9],"thighL":[0,0,16.1],"shinL":[0,0,-12.1],"footL":[0,-5,0],"upperarmR":[-2.7,3.1,130.1],"forearmR":[-5.6,5.7,102.8],"handR":[3.7,0.9,-18.9],"thighR":[-6,1.4,39.2],"shinR":[-0.2,-0.4,-125.1],"footR":[95.5,3.3,78]},"previewYaw":0.25,"groundClearance":0,"rootOffset":[0,-0.028,0],"rootReference":2.22},
{"id":"throw","name":"Lanzamiento","desc":"Deporte · impulso y torsión","map":{"pelvis":[-3,22,1],"abdomen":[-1.2,21.5,-5.9],"chest":[-3.9,10.9,1.6],"neck":[10,-37.5,0.4],"head":[-2,-11,0.6],"upperarmL":[-27.7,-10,-71.7],"forearmL":[-17.5,0.5,-8.1],"handL":[-3.1,0.1,-6.6],"thighL":[-33.4,-1.7,-18.2],"shinL":[40.2,-5.6,19.2],"footL":[-5.6,-34.1,1.5],"upperarmR":[-34.5,19.8,91.3],"forearmR":[5.9,-3.8,76.8],"handR":[-8,0,9],"thighR":[9.9,-0.7,20.2],"shinR":[25.1,-3.3,10.5],"footR":[-11,-5.8,-32.9]},"previewYaw":0.68,"groundClearance":0,"rootOffset":[0,-0.301,0],"rootReference":2.22},
{"id":"floorSit","name":"Sentado en el suelo","desc":"Descanso · una rodilla levantada","map":{"pelvis":[-12,-8,-6],"abdomen":[-0.6,-1.6,2.7],"chest":[2,-2.9,-0.7],"neck":[20.4,3.5,7.8],"head":[-1.1,-0.2,-1],"upperarmL":[-14.5,4.6,2.4],"forearmL":[-45.9,14.1,21],"handL":[0.3,0,-7],"thighL":[-108.5,-7.7,-18.2],"shinL":[66,-19.1,33],"footL":[44.3,-30.5,-2.6],"upperarmR":[33.6,4.1,18.9],"forearmR":[17,3.1,-8.9],"handR":[47.3,4.2,-0.3],"thighR":[-72.3,7.6,23.1],"shinR":[1.4,-0.1,3.8],"footR":[39.5,14.9,0.6]},"previewYaw":0.72,"groundClearance":0,"rootOffset":[0,-2.046,0],"rootReference":2.22},
{"id":"crawl","name":"A cuatro patas","desc":"Suelo · manos y rodillas","map":{"pelvis":[72,0,0],"abdomen":[0,0,0],"chest":[3,0,0],"neck":[-45,0,0],"head":[-18,0,0],"upperarmL":[-82.4,9.9,-21.2],"forearmL":[10.4,-1.1,0.5],"handL":[-80.8,-15.6,-27.5],"thighL":[-76,1.4,-10.9],"shinL":[89.3,-7.2,11.3],"footL":[92.5,-9.9,3.8],"upperarmR":[-82.4,-9.9,21.2],"forearmR":[10.4,1.1,-0.5],"handR":[-80.8,15.6,27.5],"thighR":[-76,-1.4,10.9],"shinR":[89.3,7.2,-11.3],"footR":[92.5,9.9,-3.8]},"previewYaw":0.96,"groundClearance":0,"rootOffset":[0,-0.924,0],"rootReference":2.22},
{"id":"hero","name":"Manos en las caderas","desc":"Expresión · postura desafiante","map":{"pelvis":[0,-8,-3],"abdomen":[1.8,5,6],"chest":[-6,5.9,-1.1],"neck":[6.4,-11.4,-7.1],"head":[-1.2,-3,-0.9],"upperarmL":[10.5,-0.5,-27.6],"forearmL":[-11.9,11.6,77.2],"handL":[6.1,0.7,-22.6],"thighL":[-4.3,0.3,-3.5],"shinL":[4.1,0.1,-0.1],"footL":[0.6,-7.4,6.5],"upperarmR":[6.7,0.5,23.8],"forearmR":[-6.9,-6.9,-78.8],"handR":[4.4,-0.5,23.1],"thighR":[5.2,0.1,10],"shinR":[-4.1,0.1,-0.5],"footR":[-0.7,25.6,-6.8]},"previewYaw":0.38,"groundClearance":0,"rootOffset":[0,-0.03,0],"rootReference":2.22}
];
posePresets.push(
{id:"animalAlert",name:"Alerta",desc:"Animales · cabeza elevada",creature:"quadruped",previewYaw:1,groundClearance:0,map:{animalNeck:[-20,0,0],animalHead:[-7,0,0],animalEarL:[12,10,0],animalEarR:[12,-10,0],animalTail:[-20,0,0]}},
{id:"animalWalk",name:"Paso",desc:"Animales · paso en movimiento",creature:"quadruped",previewYaw:1.2,groundClearance:0,map:{animalThighFL:[-25,0,0],animalShinFL:[22,0,0],animalThighFR:[18,0,0],animalShinFR:[-7,0,0],animalThighBL:[18,0,0],animalShinBL:[-15,0,0],animalThighBR:[-23,0,0],animalShinBR:[27,0,0],animalTail:[0,14,0]}},
{id:"animalTrot",name:"Trote",desc:"Animales · zancada dinámica",creature:"quadruped",previewYaw:1.15,groundClearance:0,map:{animalThighFL:[-40,0,0],animalShinFL:[32,0,0],animalThighBR:[-35,0,0],animalShinBR:[48,0,0],animalThighFR:[34,0,0],animalShinFR:[-15,0,0],animalThighBL:[28,0,0],animalShinBL:[-17,0,0],animalNeck:[12,0,0]}},
{id:"animalGraze",name:"Olfatear el suelo",desc:"Animales · cabeza baja",creature:"quadruped",previewYaw:1.1,groundClearance:0,map:{animalNeck:[55,0,0],animalHead:[28,0,0],animalTail:[12,0,0]}},
{id:"spiderAlert",name:"Araña alerta",desc:"Animales · patas delanteras alzadas",creature:"spider",previewYaw:.65,groundClearance:0,map:{spiderThigh1L:[-28,0,-13],spiderThigh1R:[-28,0,13],spiderShin1L:[-32,0,0],spiderShin1R:[-32,0,0],spiderPalpL:[-20,0,-8],spiderPalpR:[-20,0,8]}},
{id:"spiderCrawl",name:"Araña en marcha",desc:"Animales · paso alterno",creature:"spider",previewYaw:.7,groundClearance:0,map:{spiderThigh1L:[-18,15,0],spiderThigh2R:[-12,-15,0],spiderThigh3L:[16,12,0],spiderThigh4R:[16,-12,0],spiderShin1L:[-20,0,0],spiderShin2R:[-20,0,0]}}
);
const settingsKey="poseracto-settings-v1",backupKey="poseracto-backup-v1";
let settings={handed:"right",gizmoSize:1,pinchPan:true,pinchZoom:true,favorites:{rigs:[],poses:[],scenes:[]},cameras:[],symmetry:false};try{const s=JSON.parse(localStorage.getItem(settingsKey)||"null");if(s)Object.assign(settings,s)}catch{};settings.gizmoSize=clamp(Number(settings.gizmoSize)||1,.7,1.5);settings.favorites={rigs:[],poses:[],scenes:[],...settings.favorites};for(const k of ["rigs","poses","scenes"])if(!Array.isArray(settings.favorites[k]))settings.favorites[k]=[];if(!Array.isArray(settings.cameras))settings.cameras=[];
function saveSettings(){try{localStorage.setItem(settingsKey,JSON.stringify(settings))}catch{notify("No se pudieron guardar los ajustes.")}}
function applySettings(){document.body.classList.toggle("left-handed",settings.handed==="left");$("#symmetryToggle").classList.toggle("active",!!settings.symmetry);$("#symmetryToggle").setAttribute("aria-pressed",String(!!settings.symmetry));requestRender()}
let stored;try{stored=JSON.parse(localStorage.getItem(key)||"null")}catch{}
let state={rig:clone(stored?.rig||presets[0]),rigs:stored?.rigs||[],poses:stored?.poses||[],scenes:stored?.scenes||[],sceneId:stored?.sceneId||"",selected:stored?.selected||"chest",mode:stored?.mode==="rig"||!stored?"rig":"pose",style:stored?.style==="skeleton"?"skeleton":"smooth",bg:stored?.bg||"#262c34",appearance:normalizeAppearance(stored?.appearance),grid:stored?.grid??true,library:stored?.mode==="rig"||!stored?"rigs":stored?.library==="scenes"?"scenes":"poses",poseId:stored?.poseId||"neutral",tool:"select",ik:stored?.ik!==false,autoBoneShape:stored?.autoBoneShape!==false,frozen:false};
if(!Array.isArray(state.rig.bones)||!state.rig.bones.length)state.rig=clone(presets[0]);let engine;
try{engine=new PoseEngine($("#scene"));engine.cam.fov=cameraFov(stored?.cameraFov);engine.resetCamera(state.rig,state.mode==="rig")}catch(e){try{engine=new SoftwarePoseEngine($("#scene"));engine.cam.fov=cameraFov(stored?.cameraFov);engine.resetCamera(state.rig,state.mode==="rig")}catch(err){$("#fallback").hidden=false;console.error(err)}}
let undo=[],redo=[],renderPending=false,toastTimer,saveTimer;
function saveNow(){try{automaticBackup();localStorage.setItem(key,JSON.stringify({rig:state.rig,rigs:state.rigs,poses:state.poses,scenes:state.scenes,sceneId:state.sceneId,library:state.library,selected:state.selected,mode:state.mode,ik:state.ik,autoBoneShape:state.autoBoneShape,style:state.style,bg:state.bg,appearance:state.appearance,grid:state.grid,poseId:state.poseId,cameraFov:cameraFov(engine?.cam.fov)}))}catch(e){notify("No se pudo guardar en el almacenamiento local.")}}
function pairedBone(b){if(!b||!/[LR]$/.test(b.id))return null;const flip=id=>id?.replace(/[LR]$/,c=>c==="L"?"R":"L");return state.rig.bones.find(x=>x.id===flip(b.id)&&x.kind===b.kind&&(x.parent===b.parent||x.parent===flip(b.parent)))||null}
function reflectedRotation(r){return [r?.[0]||0,-(r?.[1]||0),-(r?.[2]||0)]}
function mirrorEditedBone(b){if(state.mode!=="pose"||!settings.symmetry)return;const p=pairedBone(b);if(p){p.rot=reflectedRotation(b.rot);if(b.kind==="hand")p.handPose=b.handPose||"open"}}
function mirrorAllPose(){if(state.mode!=="pose")return;history();const originals=new Map(state.rig.bones.map(b=>[b.id,clone(b)]));for(const b of state.rig.bones){const p=pairedBone(b);if(/[LR]$/.test(b.id)&&!p)continue;const src=originals.get(p?.id||b.id);b.rot=reflectedRotation(src.rot);if(b.kind==="hand")b.handPose=src.handPose||"open"}const o=poseOffset(state.rig);state.rig.poseOffset=[-o[0],o[1],o[2]];state.poseId="";state.sceneId="";clearPins();updateAll();persist();notify("Pose reflejada")}
let pinRig=null,pinned=new Set();function clearPins(){pinned.clear();pinRig=state.rig}function activePins(){if(pinRig!==state.rig)clearPins();return pinned}
function pinChains(){if(state.mode!=="pose"||!state.ik||!activePins().size)return [];const objects=computeRig(state.rig);return [...activePins()].map(id=>captureIKChain(state.rig,id,objects)).filter(Boolean)}
function enforcePins(chains){if(state.mode!=="pose"||!state.ik||!chains?.length)return;for(const c of chains)solveIKChain(state.rig,c,c.T)}
function persist(){clearTimeout(saveTimer);saveTimer=setTimeout(saveNow,160)}
window.addEventListener("pagehide",saveNow);
function snapshot(){return clone({rig:state.rig,rigs:state.rigs,poses:state.poses,scenes:state.scenes,sceneId:state.sceneId,selected:state.selected,poseId:state.poseId,camera:engine?clone(engine.cam):null,style:state.style,bg:state.bg,appearance:state.appearance,grid:state.grid})}
function history(){undo.push(snapshot());if(undo.length>55)undo.shift();redo=[];updateHistory()}
function restore(s){const {camera,...data}=s;Object.assign(state,data);clearPins();restoreCamera(camera);updateAll();persist()}
function updateHistory(){$("#undo").disabled=!undo.length;$("#redo").disabled=!redo.length}
$("#undo").onclick=()=>{if(!undo.length)return;redo.push(snapshot());restore(undo.pop());updateHistory()};
$("#redo").onclick=()=>{if(!redo.length)return;undo.push(snapshot());restore(redo.pop());updateHistory()};
function render(){if(!engine)return;engine.resize();engine.render(state.rig,{bg:state.bg,grid:state.grid,style:state.style,appearance:state.appearance,selected:state.selected,handles:state.mode==="rig",neutral:state.mode==="rig",clean:state.frozen});window.drawWidgets?.();syncFov()}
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
function updateAll(){syncWorkspace();if(!currentBone())state.selected=state.rig.bones[0]?.id;$("#currentName").textContent=state.rig.name;$("#workspaceCharacter").textContent=state.rig.name;$("#boneCount").textContent=state.rig.bones.length+" huesos";$$("[data-style]").forEach(b=>b.classList.toggle("active",b.dataset.style===state.style));$$("[data-library]").forEach(b=>b.classList.toggle("active",b.dataset.library===state.library));$$("[data-color]").forEach(b=>b.classList.toggle("active",b.dataset.color===state.bg));$("#bgPicker").value=state.bg;$("#bgSummary").style.backgroundColor=state.bg;$("#ground").checked=state.grid;$("#toggleGrid").classList.toggle("active",state.grid);renderLibrary();renderBody();renderAppearance();renderBones();renderBoneControls();updateTag();requestRender();updateHistory()}
function updateTag(){let b=currentBone();$("#selectedTag").lastElementChild.textContent=b?boneLabel(b):"Sin selección";$("#hint").textContent=state.tool==="orbit"?"Arrastra para orbitar · Pellizca para acercar":state.tool==="pan"?"Arrastra para mover la cámara · Pellizca para acercar":state.mode==="rig"?"Toca un hueso · Arrastra para ajustar su orientación base":"Toca un hueso para seleccionarlo · Arrastra para posar o girar la cámara"}
function syncWorkspace(){
 const isRig=state.mode==="rig";
 if(isRig)state.library="rigs";else if(state.library==="rigs")state.library="poses";
 $$("[data-workspace]").forEach(b=>{const active=b.dataset.workspace===state.mode;b.classList.toggle("active",active);b.setAttribute("aria-pressed",String(active))});
 $("#poseLibraryTabs").hidden=isRig;$("#figureSection").hidden=!isRig;$("#addBone").hidden=!isRig;$("#backgroundSection").hidden=false;$("#poseBottom").hidden=isRig;$("#poseTools").hidden=isRig;
 $("#libraryTitle").textContent=isRig?"Personajes":"Poses y escenas";$("#inspectorTitle").textContent=isRig?"Crear personaje":"Posar";
 $("#mobileProps").textContent=isRig?"☷ Personaje":"☷ Pose";
 window.boneHandles?.refreshMode?.();
}
function switchWorkspace(mode){
 if(state.mode===mode||state.frozen)return;
 clearPins();state.mode=mode;state.library=mode==="rig"?"rigs":"poses";$("#librarySearch").value="";
 // The model editor displays the rest rig. Pose rotations remain untouched.
 closePanels();$("#inspectorPanel .inspector-scroll").scrollTop=0;updateAll();persist();
}
$$("[data-workspace]").forEach(b=>b.onclick=()=>switchWorkspace(b.dataset.workspace));
function rigItems(){return [...presets,...state.rigs]}
function poseItems(){return [...posePresets,...state.poses]}
// Render a miniature from the pose's real 3D joint locations, rather than a
// generic icon. A different viewing angle keeps each silhouette readable.
const poseThumbCache=new Map();
function poseThumb(item){
 if(poseThumbCache.has(item.id))return poseThumbCache.get(item.id);
 const rig=clone(presets.find(p=>p.creature===(item.creature==="quadruped"?"dog":item.creature))||presets[0]);
 rig.bones.forEach(b=>b.rot=clone(item.map?.[b.id]||[0,0,0]));
 const yaw=item.previewYaw??(item.id==="action"?.84:item.id==="sit"?.72:.35),pitch=.10;
 const right=[Math.cos(yaw),0,-Math.sin(yaw)],up=[-Math.sin(yaw)*Math.sin(pitch),Math.cos(pitch),-Math.cos(yaw)*Math.sin(pitch)],eye=V.cross(right,up);
 const project=p=>[V.dot(p,right),-V.dot(p,up),V.dot(p,eye)];
 const parts=computeRig(rig).map(o=>{
  const b=o.bone,body=["pelvis","abdomen","chest","head"].includes(b.kind);
  const a=project(V.mix(o.start,o.end,b.kind==="head"?.26:body?.13:.10)),z=project(V.mix(o.start,o.end,b.kind==="head"?.74:body?.87:.90));
  const radius=b.width*(b.kind==="head"?.97:body?.89:.73);
  return {a,z,radius,depth:(a[2]+z[2])/2};
 });
 const x0=Math.min(...parts.map(p=>Math.min(p.a[0],p.z[0])-p.radius)),x1=Math.max(...parts.map(p=>Math.max(p.a[0],p.z[0])+p.radius));
 const y0=Math.min(...parts.map(p=>Math.min(p.a[1],p.z[1])-p.radius)),y1=Math.max(...parts.map(p=>Math.max(p.a[1],p.z[1])+p.radius));
 const s=Math.min(32/(x1-x0||1),44/(y1-y0||1)),ox=18-(x0+x1)*s/2,oy=24-(y0+y1)*s/2;
 const xy=p=>(p[0]*s+ox).toFixed(2)+" "+(p[1]*s+oy).toFixed(2);
 let svg='<svg viewBox="0 0 36 48" aria-hidden="true"><g fill="none" stroke-linecap="round">';
 for(const p of parts.sort((a,b)=>a.depth-b.depth)){
  const path='M'+xy(p.a)+' L'+xy(p.z),w=Math.max(1.3,p.radius*2*s);
  svg+='<path d="'+path+'" stroke="#2e373f" stroke-width="'+(w+1.05).toFixed(2)+'"/><path d="'+path+'" stroke="#c8d0ca" stroke-width="'+w.toFixed(2)+'"/>';
 }
 svg+='</g></svg>';poseThumbCache.set(item.id,svg);return svg
}
function thumb(item,isPose){
 if(isPose&&posePresets.includes(item))return poseThumb(item);
 if(!isPose&&["dog","horse","giraffe","spider"].includes(item.creature)){
 const shapes={
  dog:'<path d="M5 22Q14 17 25 21L29 16 32 17 34 22 31 25 26 25 24 30 10 30 7 28Z" fill="#b8c2bd" stroke="none"/><path d="M10 28L9 39 M15 28L16 39 M23 28L22 39 M26 26L27 39 M6 23L2 17" stroke-width="2.7"/><path d="M28 17L29 24" stroke-width="3"/>',
  horse:'<path d="M5 20Q15 16 24 21L27 11 30 8 34 14 33 19 29 18 26 27Q16 31 6 27Z" fill="#b8c2bd" stroke="none"/><path d="M8 26L7 41 M13 27L14 41 M22 27L22 41 M26 25L27 41 M5 21L2 36" stroke-width="2.5"/><path d="M29 10L28 5 M31 10L32 5" stroke-width="1.8"/>',
  giraffe:'<path d="M5 26Q15 23 24 27L25 9 28 5 34 7 34 11 29 12 27 33 6 33Z" fill="#b8c2bd" stroke="none"/><path d="M8 31L8 45 M13 31L14 45 M22 31L22 45 M26 29L27 45 M5 28L2 35" stroke-width="2"/><path d="M27 6L26 2 M30 6L31 2" stroke-width="1.7"/>',
  spider:'<ellipse cx="18" cy="27" rx="6.8" ry="10" fill="#b8c2bd" stroke="none"/><ellipse cx="18" cy="16" rx="5.3" ry="5.7" fill="#b8c2bd" stroke="none"/><path d="M14 14L7 8 2 12 M22 14L29 8 34 12 M13 17L6 15 1 21 M23 17L30 15 35 21 M13 19L6 25 2 33 M23 19L30 25 34 33 M14 22L8 34 5 42 M22 22L28 34 31 42" stroke-width="2.1"/>'
 };
 return '<svg viewBox="0 0 36 48" aria-hidden="true"><g fill="none" stroke="#b8c2bd" stroke-linecap="round" stroke-linejoin="round">'+shapes[item.creature]+'</g></svg>'
 }
 if(!isPose&&Array.isArray(item.bones)&&item.bones.filter(b=>b.kind==="upperarm").length===8){
return '<svg viewBox="0 0 36 48" aria-hidden="true"><g fill="none" stroke="#b8c2bd" stroke-linecap="round" stroke-linejoin="round"><circle cx="18" cy="5.7" r="4.3" fill="#b8c2bd" stroke="none"/><path d="M18 11 L18 29" stroke-width="8.5"/><path d="M14 13 L8 10 3 6 M22 13 L28 10 33 6 M14 16.5 L8 16 2.5 15 M22 16.5 L28 16 33.5 15 M14 20 L8 23 3 26 M22 20 L28 23 33 26 M14 23.5 L10 29 7 34 M22 23.5 L26 29 29 34" stroke-width="2.5"/><path d="M16 28 L13 43 M20 28 L23 43" stroke-width="3.5"/></g></svg>'
}let strong=item.id==="strong",child=item.id==="child",cent=item.id==="centaur",p=isPose?item.id:"",torso=strong?12:child?7:9;const stroke="#b8c2bd",limb=strong?4.8:child?3.3:4;let ly=p==="tpose"?13:p==="action"?18:29,rx=p==="tpose"?31:p==="fight"?28:27;return '<svg viewBox="0 0 36 48" aria-hidden="true"><g fill="none" stroke="'+stroke+'" stroke-linecap="round" stroke-linejoin="round"><circle cx="18" cy="'+(child?8:6)+'" r="'+(child?5.4:4.7)+'" fill="'+stroke+'" stroke="none"/><path d="M18 12 L18 27" stroke-width="'+torso+'"/><path d="M13 14 L'+(p==="tpose"?3:6)+' '+(p==="tpose"?14:ly)+' M23 14 L'+rx+' '+ly+'" stroke-width="'+limb+'"/><path d="M16 27 L'+(p==="action"?7:12)+' 42 M20 27 L'+(p==="action"?29:24)+' 42" stroke-width="'+limb+'"/>'+(cent?'<path d="M18 25 L30 25 M30 25 L31 41 M25 25 L23 40" stroke-width="5"/>':'')+'</g></svg>'}
function sceneItems(){return state.scenes}
function libraryMeta(type=state.library){return type==="rigs"?{items:rigItems(),builtins:presets,custom:state.rigs,label:"personaje"}:type==="poses"?{items:poseItems(),builtins:posePresets,custom:state.poses,label:"pose"}:{items:sceneItems(),builtins:[],custom:state.scenes,label:"escena"}}
let favoriteOnly=false,category="",lastFilterType="";
function itemCategory(i,type){if(type==="rigs")return i.creature?"Animales":i.id==="centaur"||i.id==="octopus"?"Criaturas":i.desc?.startsWith("Human")?"Humanos":"Personalizados";if(type==="scenes")return "Escenas";if(i.creature)return "Animales";return posePresets.includes(i)?(["neutral","tpose","contrapposto"].includes(i.id)?"Básicas":["sit","kneel","floorSit","crawl"].includes(i.id)?"Suelo y descanso":["tree","arabesque","squat"].includes(i.id)?"Equilibrio y ejercicio":"Acción y expresión"):"Personalizadas"}
function poseCompatible(i){return (!i.creature&&(!state.rig.creature||i.id==="neutral"||!posePresets.includes(i)))||i.creature===state.rig.creature||i.creature==="quadruped"&&["dog","horse","giraffe"].includes(state.rig.creature)}
function toggleFavorite(item,type){const f=settings.favorites[type],i=f.indexOf(item.id),active=i<0;if(active)f.push(item.id);else f.splice(i,1);saveSettings();return active}
function syncFavoriteStar(button,item){const active=settings.favorites.rigs.includes(item.id);button.classList.toggle("active",active);button.setAttribute("aria-pressed",String(active));const label=(active?"Quitar de favoritos: ":"Añadir a favoritos: ")+item.name;button.setAttribute("aria-label",label);button.title=label}
function renderLibrary(){
 const target=$("#libraryList"),type=state.library,r=type==="rigs",meta=libraryMeta(),search=$("#librarySearch").value.toLowerCase(),selected=r?state.rig.id:type==="poses"?state.poseId:state.sceneId;
 if(lastFilterType!==type){category="";lastFilterType=type}const cat=$("#categoryFilter");const cats=[...new Set(meta.items.filter(i=>type!=="poses"||poseCompatible(i)).map(i=>itemCategory(i,type)))].sort();cat.replaceChildren(new Option("Todas las categorías",""),...cats.map(s=>new Option(s,s)));if(!cats.includes(category))category="";cat.value=category;cat.hidden=type==="scenes";$("#favoriteFilter").setAttribute("aria-pressed",String(favoriteOnly));$("#favoriteFilter").classList.toggle("active",favoriteOnly);$("#favoriteFilter").textContent=(favoriteOnly?"★":"☆")+" Favoritos";target.replaceChildren();let gs=[[ "Predefinidos",meta.builtins],["Mis "+(r?"personajes":type),meta.custom]];
 if(!meta.builtins.length)gs.shift();
 for(const [label,group] of gs){
  const filtered=group.filter(i=>(i.name+" "+(i.desc||"")).toLowerCase().includes(search)&&(!favoriteOnly||settings.favorites[type].includes(i.id))&&(!category||itemCategory(i,type)===category)&&(type!=="poses"||group!==meta.builtins||poseCompatible(i)));if(!filtered.length&&(search||favoriteOnly||category||group===meta.builtins))continue;
  const title=document.createElement("h3");title.className="group-heading";title.textContent=label;target.append(title);
  if(!filtered.length){const ph=document.createElement("div");ph.className="empty";ph.textContent=r?"Crea o guarda tu primer personaje.":type==="poses"?"Guarda una pose reutilizable.":"Guarda el personaje, pose, cámara y fondo actuales.";target.append(ph)}
  for(const item of filtered){
   const el=document.createElement("div");el.className="library-item"+(r?" rig-item":"")+(selected===item.id?" selected":"");el.tabIndex=0;el.role="button";el.setAttribute("aria-label","Cargar "+item.name);
   el.innerHTML='<div class="rig-thumb">'+thumb(item,!r)+'</div><div class="item-info"><strong>'+esc(item.name)+(!r&&settings.favorites[type].includes(item.id)?' <span class="favorite-mark" aria-label="Favorito">★</span>':"")+'</strong><small>'+esc(item.desc||(r?item.bones.length+" huesos":meta.label))+ '</small></div>'+(r?'<button type="button" class="favorite-star"><svg viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" aria-hidden="true"><path d="m12 2.8 2.8 5.7 6.3.9-4.55 4.43 1.08 6.3L12 17.15l-5.63 2.98 1.08-6.3L2.9 9.4l6.3-.9Z"/></svg></button>':'')+'<button class="menu-btn" title="Opciones de '+esc(item.name)+'" aria-label="Opciones de '+esc(item.name)+'">⋯</button>';
   el.onclick=()=>loadItem(item,type);el.onkeydown=e=>{if(e.key==="Enter"&&e.target===el)loadItem(item,type)};
   if(r){const star=el.querySelector(".favorite-star");syncFavoriteStar(star,item);star.onclick=e=>{e.stopPropagation();const active=toggleFavorite(item,type);if(favoriteOnly&&!active){const scroll=target.scrollTop,index=[...target.querySelectorAll(".favorite-star")].indexOf(star),keyboard=e.detail===0;renderLibrary();target.scrollTop=scroll;if(keyboard){const next=target.querySelectorAll(".favorite-star");(next[Math.min(index,next.length-1)]||$("#favoriteFilter")).focus({preventScroll:true})}}else syncFavoriteStar(star,item)}}
   el.querySelector(".menu-btn").onclick=e=>{e.stopPropagation();itemMenu(item,type,group===meta.builtins)};target.append(el)
  }
 }
 if(!target.children.length){const empty=document.createElement("p");empty.className="empty";empty.textContent="No hay referencias con estos filtros.";target.append(empty)}$("#saveItem").textContent="Guardar "+meta.label+"…";$("#newItem").title="Crear "+meta.label;$("#newItem").setAttribute("aria-label","Crear "+meta.label);
 $$("[data-library]").forEach(b=>b.classList.toggle("active",b.dataset.library===type))
}
function restoreCamera(camera){
 if(camera&&engine&&Number.isFinite(camera.yaw)&&Number.isFinite(camera.pitch)&&Number.isFinite(camera.distance)&&camera.distance>0&&Array.isArray(camera.target)&&camera.target.length===3&&camera.target.every(Number.isFinite)){
  engine.cam=clone(camera);engine.cam.fov=cameraFov(engine.cam.fov);$("#projection").value=engine.cam.projection;return true
 }return false
}
function rigSignature(rig){return rig.bones.map(b=>({id:b.id,parent:b.parent,kind:b.kind}))}
function missingPoseBones(item,rig){
 const byId=new Map(rig.bones.map(b=>[b.id,b])),sig=item.skeleton||(item.rig?rigSignature(item.rig):null);
 return sig?sig.filter(b=>{let current=byId.get(b.id);return !current||current.kind!==b.kind||current.parent!==b.parent}).map(b=>b.id):Object.keys(item.map||{}).filter(id=>!byId.has(id))
}
function applyPose(item,skip=[]){clearPins();
 const excluded=new Set(skip);
 const signature=item.skeleton||(item.rig?rigSignature(item.rig):null),included=signature?new Set(signature.map(b=>b.id)):null;for(const b of state.rig.bones)if(!excluded.has(b.id)&&(!included||included.has(b.id))){b.rot=clone(Object.hasOwn(item.map||{},b.id)?item.map[b.id]:[0,0,0]);if(b.kind==="hand")b.handPose=validHandPose(item.hands?.[b.id])}
 const r=Number.isFinite(item.rootReference)&&item.rootReference>0?state.rig.rootHeight/item.rootReference:1;
 state.rig.poseOffset=Array.isArray(item.rootOffset)&&item.rootOffset.length===3&&item.rootOffset.every(Number.isFinite)?item.rootOffset.map(v=>clamp(v*r,-20,20)):[0,0,0];
 if(!skip.length&&Number.isFinite(item.groundClearance)&&item.groundClearance>=0&&item.groundClearance<=3)settlePresetPose(state.rig,item.groundClearance);
 state.poseId=item.id;state.sceneId=""
}
function finishLoad(message){updateAll();persist();if(isDrawer())closePanels();notify(message)}
function loadScene(item){
 history();state.rig=clone(item.rig);if(item.map)applyPose(item);state.poseId=item.poseId||"";state.sceneId=item.id;state.mode="pose";state.library="scenes";$("#librarySearch").value="";
 if(!restoreCamera(item.camera))engine?.resetCamera(state.rig);
 if(["smooth","muscle","skeleton"].includes(item.style))state.style=item.style==="muscle"?"smooth":item.style;
 if(/^#[0-9a-f]{6}$/i.test(item.bg||""))state.bg=item.bg;if(typeof item.grid==="boolean")state.grid=item.grid;state.appearance=normalizeAppearance(item.appearance);
 finishLoad("Escena cargada")
}
function loadItem(item,type){
 if(type==="rigs"){
  history();state.rig=clone(item);state.rig.bones.forEach(b=>{b.rot=[0,0,0];if(b.kind==="hand")b.handPose="open"});state.rig.poseOffset=[0,0,0];state.poseId="neutral";state.sceneId="";state.selected=state.rig.bones.some(b=>b.id==="chest")?"chest":state.rig.bones[0].id;engine?.resetCamera(state.rig,true);finishLoad("Personaje cargado");return
 }
 if(type==="scenes"){loadScene(item);return}
 const missing=missingPoseBones(item,state.rig),run=()=>{history();applyPose(item,missing);finishLoad(missing.length?"Pose aplicada a los huesos compatibles":"Pose aplicada")};
 if(missing.length){
  const matched=(item.skeleton|| (item.rig?rigSignature(item.rig):Object.keys(item.map||{}).map(id=>({id})))).length-missing.length;
  if(matched<=0){notify("Esta pose no tiene huesos compatibles con el personaje.");return}
  confirmModal("Pose parcialmente compatible",missing.length+" huesos no coinciden. Se aplicará la pose solo a los huesos compatibles, sin cambiar el personaje.",run)
 }else run()
}
function renderBody(){let e=$("#bodyControls");e.replaceChildren();for(let [label,k,min,max,step] of [["Altura","scale",.35,2.2,.01],["Anchura","width",.45,1.9,.01],["Volumen muscular","muscle",.4,1.8,.01],["Altura de la raíz","rootHeight",.15,4.5,.01]])e.append(makeRange(label,state.rig[k]||1,min,max,step,v=>{state.rig[k]=v;changed()},()=>state.rig[k],k));
 const row=document.createElement("div");row.className="control material-control";
 const colorRow=document.createElement("div");colorRow.className="control-top";
 const title=document.createElement("label");title.htmlFor="rigColor";title.textContent="Color del muñeco";
 const picker=document.createElement("input");picker.type="color";picker.id="rigColor";picker.setAttribute("aria-label","Color personalizado del muñeco");
 const colorValue=()=>/^#[0-9a-f]{6}$/i.test(state.rig.color||"")?state.rig.color.toLowerCase():"#ded9ce";
 picker.value=colorValue();colorRow.append(title,picker);
 const swatches=document.createElement("div");swatches.className="swatches material-swatches";swatches.setAttribute("role","group");swatches.setAttribute("aria-label","Colores del muñeco");
 const updateSwatches=()=>{for(const button of swatches.children){const selected=button.dataset.materialColor===colorValue();button.classList.toggle("active",selected);button.setAttribute("aria-pressed",String(selected))}};
 for(const [name,color] of [["Marfil","#ded9ce"],["Azul","#98bde2"],["Rosa","#e8a4b8"],["Gris","#b7bcc7"],["Blanco","#f4f3ed"],["Verde","#9ec9ad"],["Negro","#181c22"]]){
  const button=document.createElement("button");button.type="button";button.style.setProperty("--sw",color);button.dataset.materialColor=color;
  button.setAttribute("aria-label","Muñeco "+name);button.title=name;
  button.onclick=()=>{if(color===colorValue())return;history();state.rig.color=color;picker.value=color;updateSwatches();changed()};swatches.append(button);
 }
 let started=false;
 const changeColor=()=>{const value=picker.value.toLowerCase();if(value===colorValue())return;if(!started){history();started=true}state.rig.color=value;updateSwatches();changed()};
 picker.oninput=changeColor;picker.onchange=()=>{changeColor();started=false;persist()};
 updateSwatches();row.append(colorRow,swatches);$("#appearanceMaterial").replaceChildren(row)
}
function renderAppearance(){
 const look=state.appearance=normalizeAppearance(state.appearance),controls=$("#appearanceControls"),label=$("#appearanceLabel"),sample=$("#lookSample"),visual=$("#lookPreset"),space=$("#lightSpace"),shadow=$("#shadowMode"),picker=$("#lightColor");
 label.textContent=VISUAL_STYLES[look.preset].label;sample.dataset.look=look.preset;visual.value=look.preset;space.value=look.lightSpace;shadow.value=look.shadow;picker.value=look.lightColor;
 const directional=look.shadow==="cast"||!["flat","silhouette"].includes(look.preset),materials=!["flat","silhouette","outline"].includes(look.preset);
 $("#lookDirection").hidden=!directional;$("#lookMaterial").hidden=!materials;$("#shadowControls").hidden=look.shadow==="none";
 const fill=(el,definitions)=>{el.replaceChildren();for(const [title,key,min,max,step] of definitions)el.append(makeRange(title,look[key],min,max,step,v=>{state.appearance[key]=v;changed()},()=>state.appearance[key]))};
 fill($("#directionRanges"),[["Dirección · °","azimuth",-180,180,1],["Altura de la luz · °","elevation",15,85,1]]);
 fill($("#lightRanges"),[["Intensidad","intensity",.25,2,.05],["Luz ambiental","ambient",0,1.5,.05]]);
 fill($("#shadowRanges"),[["Opacidad de la sombra","shadowOpacity",0,.85,.05]]);
}
function initAppearance(){
 const preset=$("#lookPreset");preset.replaceChildren(...Object.entries(VISUAL_STYLES).map(([k,v])=>new Option(v.label,k)));
 const set=(key,value)=>{if(state.appearance[key]===value)return;history();state.appearance[key]=value;renderAppearance();changed()};
 preset.onchange=()=>set("preset",preset.value);$("#lightSpace").onchange=()=>set("lightSpace",$("#lightSpace").value);$("#shadowMode").onchange=()=>set("shadow",$("#shadowMode").value);
 let colorStarted=false;const changeColor=()=>{let v=$("#lightColor").value;if(v===state.appearance.lightColor)return;if(!colorStarted){history();colorStarted=true}state.appearance.lightColor=v;changed()};
 $("#lightColor").oninput=changeColor;$("#lightColor").onchange=()=>{changeColor();colorStarted=false;persist()};
 $("#resetLook").onclick=()=>{history();state.appearance=normalizeAppearance(null);renderAppearance();changed();notify("Aspecto restablecido")};
 $("#appearanceBtn").onclick=()=>{
  if(state.frozen)return;const section=$("#appearanceSection");
  if(isDrawer())openPanel("inspector");else{document.body.classList.remove("inspector-collapsed");requestRender()}
  section.open=true;requestAnimationFrame(()=>section.scrollIntoView({block:"start",behavior:"auto"}));
 };
}
function initInspectorDisclosures(){
 const ids=["appearanceSection","figureSection","hierarchySection","boneSection","backgroundSection"],saved=settings.inspectorSections&&typeof settings.inspectorSections==="object"?settings.inspectorSections:{};
 settings.inspectorSections=saved;
 for(const id of ids){const el=$("#"+id);if(typeof saved[id]==="boolean")el.open=saved[id];el.addEventListener("toggle",()=>{if(saved[id]===el.open)return;saved[id]=el.open;saveSettings()})}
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
// Types describe the rendering form and the functional joint kind. Keep
// the catalogue shared by Add Bone and the properties panel so any new
// or existing bone can use the same shapes (including creature shells).
const BONE_TYPE_GROUPS=[
 ["General y humanoide",[
  ["generic","Segmento genérico","generic"],["pelvis","Pelvis","pelvis"],
  ["abdomen","Abdomen","abdomen"],["chest","Tórax","chest"],["neck","Cuello","neck"],["head","Cabeza","head"],
  ["upperarm","Brazo / hombro","upperarm"],["forearm","Antebrazo / codo","forearm"],["hand","Mano","hand"],
  ["thigh","Muslo","thigh"],["shin","Pierna / rodilla","shin"],["foot","Pie","foot"]
 ]],
 ["Animales",[
  ["animal:trunk","Tronco animal","generic","trunk"],["animal:animalNeck","Cuello animal","neck","animalNeck"],
  ["animal:skull","Cabeza animal","generic","skull"],["animal:muzzle","Hocico","generic","muzzle"],
  ["animal:ear","Oreja puntiaguda","generic","ear"],["animal:flop","Oreja caída","generic","flop"],["animal:horn","Cuerno / osicono","generic","horn"],
  ["animal:animalTail","Cola","generic","animalTail"],["animal:tailTuft","Punta de cola","generic","tailTuft"],
  ["animal:animalUpper","Pata · segmento superior","thigh","animalUpper"],["animal:animalLower","Pata · segmento inferior","shin","animalLower"],
  ["animal:paw","Pata / almohadilla","foot","paw"],["animal:hoof","Pezuña","foot","hoof"]
 ]],
 ["Arácnidos",[
  ["animal:spiderThorax","Cefalotórax","generic","spiderThorax"],["animal:spiderAbdomen","Abdomen de araña","generic","spiderAbdomen"],
  ["animal:spiderPalp","Pedipalpo","generic","spiderUpper"],["animal:spiderUpper","Pata de araña · fémur","thigh","spiderUpper"],["animal:spiderLower","Pata de araña · tibia","shin","spiderLower"],["animal:spiderFoot","Punta de pata de araña","foot","spiderFoot"]
 ]]
];
const BONE_TYPES=new Map(BONE_TYPE_GROUPS.flatMap(([,items])=>items.map(([value,label,kind,part])=>[value,{label,kind,part}])));
function boneTypeValue(b){
 if(b.animalPart){
  for(const [value,type] of BONE_TYPES)if(type.part===b.animalPart&&type.kind===b.kind)return value;
  const animal="animal:"+b.animalPart;if(BONE_TYPES.has(animal))return animal;
 }
 return BONE_TYPES.has(b.kind)?b.kind:"generic";
}
// Width/depth relative to the segment length. Changing the shape should
// never change its joint-to-joint length or move its children.
const BONE_SHAPE_RATIOS={
 generic:[.22,.19],pelvis:[1.26,.79],abdomen:[.76,.53],chest:[.93,.55],neck:[.60,.59],head:[.39,.37],
 upperarm:[.19,.18],forearm:[.17,.155],hand:[.32,.22],thigh:[.195,.19],shin:[.151,.15],foot:[.375,.275],
 "animal:trunk":[.56,.40],"animal:animalNeck":[.24,.21],"animal:skull":[.50,.43],"animal:muzzle":[.42,.45],
 "animal:ear":[.32,.20],"animal:flop":[.29,.17],"animal:horn":[.18,.18],"animal:animalTail":[.13,.13],"animal:tailTuft":[.25,.25],
 "animal:animalUpper":[.15,.16],"animal:animalLower":[.085,.087],"animal:paw":[.47,.40],"animal:hoof":[.47,.56],
 "animal:spiderThorax":[.44,.50],"animal:spiderAbdomen":[.43,.47],"animal:spiderPalp":[.16,.16],
 "animal:spiderUpper":[.070,.072],"animal:spiderLower":[.040,.041],"animal:spiderFoot":[.16,.15]
};
function adaptBoneShape(b,value=boneTypeValue(b)){
 const ratio=BONE_SHAPE_RATIOS[value];if(!ratio)return false;
 b.width=clamp(b.length*ratio[0],.02,1.5);b.depth=clamp(b.length*ratio[1],.02,1.5);
 return true
}
function applyBoneType(b,value,adapt=false){
 const type=BONE_TYPES.get(value);if(!type)return false;
 b.kind=type.kind;
 if(type.part)b.animalPart=type.part;else delete b.animalPart;
 if(adapt)adaptBoneShape(b,value);
 return true
}
function boneTypeOptions(selected="generic"){
 return BONE_TYPE_GROUPS.map(([label,items])=>'<optgroup label="'+esc(label)+'">'+items.map(([value,name])=>'<option value="'+esc(value)+'"'+(selected===value?' selected':'')+'>'+esc(name)+'</option>').join("")+'</optgroup>').join("");
}
const handPoses={open:"Abierta",fist:"Puño",point:"Señalar",grasp:"Agarre"};function validHandPose(v){return Object.hasOwn(handPoses,v)?v:"open"}
function renderBoneControls(){const isRig=state.mode==="rig";let b=currentBone(),e=$("#boneControls");e.replaceChildren();$("#boneTitle").textContent=$("#boneSummaryName").textContent=b?boneLabel(b):"Sin selección";$("#resetBone").disabled=!b;if(!b)return;
 if(isRig){
  const field=document.createElement("label");field.className="bone-type-field";field.htmlFor="boneKind";field.textContent="Tipo de hueso";
  const select=document.createElement("select");select.id="boneKind";select.setAttribute("aria-label","Tipo de hueso");select.innerHTML=boneTypeOptions(boneTypeValue(b));field.append(select);e.append(field);
  const controls=document.createElement("div");controls.className="bone-shape-options";
  const autoLabel=document.createElement("label");autoLabel.className="bone-shape-auto";
  const auto=document.createElement("input");auto.type="checkbox";auto.checked=state.autoBoneShape;auto.id="autoBoneShape";autoLabel.append(auto,document.createTextNode("Adaptar proporciones"));
  auto.onchange=()=>{state.autoBoneShape=auto.checked;persist()};
  const fit=document.createElement("button");fit.className="text-btn bone-fit";fit.type="button";fit.textContent="Ajustar ahora";fit.title="Aplica el grosor y la profundidad propios del tipo actual, sin cambiar la longitud";controls.append(autoLabel,fit);e.append(controls);
  const showShape=message=>{
   const wasSkeleton=state.style==="skeleton";state.style="smooth";state.sceneId="";updateAll();persist();notify(message+(wasSkeleton?" · vista Liso":""))
  };
  select.onchange=()=>{
   if(state.mode!=="rig"||currentBone()!==b||select.value===boneTypeValue(b)||!BONE_TYPES.has(select.value))return;
   const value=select.value,type=BONE_TYPES.get(value);history();applyBoneType(b,value,state.autoBoneShape);showShape(type.label+" · "+(state.autoBoneShape?"forma y proporciones":"forma actualizada"))
  };
  fit.onclick=()=>{
   if(state.mode!=="rig"||currentBone()!==b)return;history();adaptBoneShape(b);showShape("Proporciones del tipo aplicadas")
  };
 }
 let rkey=isRig?"rest":"rot";b[rkey] ||= [0,0,0];let title=document.createElement("div");title.className="subhead";title.textContent=isRig?"Orientación base":"Rotación de la pose";e.append(title);for(let i=0;i<3;i++){let axis=["X · inclinación","Y · giro","Z · lateral"][i];e.append(makeRange(axis,b[rkey][i],-180,180,1,v=>{const chains=pinChains();b[rkey][i]=v;if(!isRig){mirrorEditedBone(b);enforcePins(chains)}changed()},()=>b[rkey][i]))}
 if(!isRig){if(b.kind==="hand"){const field=document.createElement("label");field.className="bone-type-field";field.textContent="Forma de la mano";const sel=document.createElement("select");sel.setAttribute("aria-label","Forma de la mano");for(const [k,v] of Object.entries(handPoses))sel.add(new Option(v,k));sel.value=validHandPose(b.handPose);sel.onchange=()=>{history();b.handPose=sel.value;mirrorEditedBone(b);changed()};field.append(sel);e.append(field)}if(ikChainBones(state.rig,b.id)){const btn=document.createElement("button");btn.className="button secondary full pin-btn";const sync=()=>{const on=activePins().has(b.id);btn.textContent=on?"🔒 Desanclar "+(b.kind==="hand"?"mano":"pie"):"Anclar "+(b.kind==="hand"?"mano":"pie");btn.classList.toggle("active",on);btn.setAttribute("aria-pressed",String(on))};sync();btn.onclick=()=>{if(activePins().has(b.id)){activePins().delete(b.id)}else{activePins().add(b.id);state.ik=true;window.boneHandles?.refreshMode?.()}sync();persist();notify(activePins().has(b.id)?"Articulación anclada con IK":"Articulación liberada")};e.append(btn)}return;}
 title=document.createElement("div");title.className="subhead";title.textContent="Dimensiones del hueso";e.append(title);for(let [label,k,min,max] of [["Longitud","length",.06,3.8],["Anchura","width",.02,1.5],["Profundidad","depth",.02,1.5]])e.append(makeRange(label,b[k],min,max,.01,v=>{b[k]=v;changed()},()=>b[k]));
 if(["upperarm","forearm","shin"].includes(b.kind))e.append(makeRange("Tamaño articulación",Number.isFinite(b.jointScale)?b.jointScale:1,.75,1.65,.01,v=>{b.jointScale=v;changed()},()=>b.jointScale??1));
 {let h=document.createElement("div");h.className="subhead";h.textContent="Punto de anclaje";e.append(h);for(let i=0;i<3;i++)e.append(makeRange(["Posición X","Posición Y","Posición Z"][i],b.offset[i],-2.5,2.5,.01,v=>{b.offset[i]=v;changed()},()=>b.offset[i]));let buttons=document.createElement("div");buttons.className="bone-buttons";buttons.innerHTML='<button class="button secondary" id="renameBone">Renombrar</button><button class="button secondary danger" id="deleteBone">Eliminar</button>';e.append(buttons);$("#renameBone").onclick=()=>nameModal("Renombrar hueso",boneLabel(b),n=>{history();b.name=n;updateAll();persist()});$("#deleteBone").disabled=state.rig.bones.length===1;$("#deleteBone").onclick=()=>{confirmModal("Eliminar hueso", "Se eliminará este hueso y toda su rama de hijos.",()=>{if(state.rig.bones.length<=1)return;history();let ids=new Set([b.id]);let grew=true;while(grew){grew=false;for(let x of state.rig.bones)if(ids.has(x.parent)&&!ids.has(x.id)){ids.add(x.id);grew=true}}if(ids.size===state.rig.bones.length){notify("Debe quedar al menos un hueso.");return}state.rig.bones=state.rig.bones.filter(x=>!ids.has(x.id));state.selected=b.parent||state.rig.bones[0].id;updateAll();persist()})}}
}
const dialog=$("#dialog");function modal(title,content){$("#modalTitle").textContent=title;$("#modalContent").innerHTML=content;if(!dialog.open)dialog.showModal()};function closeModal(){if(dialog.open)dialog.close()};$("#modalClose").onclick=closeModal;dialog.onclick=e=>{if(e.target===dialog)closeModal()};
function nameModal(title,initial,handler){modal(title,'<label class="modal-field">Nombre<input id="nameInput" maxlength="70" value="'+esc(initial||"")+'"></label><div class="modal-actions"><button class="button secondary" id="cancelModal">Cancelar</button><button class="button accent" id="confirmName">Guardar</button></div>');$("#cancelModal").onclick=closeModal;let done=()=>{let n=$("#nameInput").value.trim();if(!n){notify("Introduce un nombre.");return}closeModal();handler(n)};$("#confirmName").onclick=done;$("#nameInput").onkeydown=e=>{if(e.key==="Enter")done()};$("#nameInput").focus();$("#nameInput").select()}
function confirmModal(title,copy,handler){modal(title,'<p class="modal-copy">'+esc(copy)+'</p><div class="modal-actions"><button class="button secondary" id="cancelModal">Cancelar</button><button class="button accent" id="confirmModal">Confirmar</button></div>');$("#cancelModal").onclick=closeModal;$("#confirmModal").onclick=()=>{closeModal();handler()}}
function saveRig(name,id=null){
 history();const r=clone(state.rig);r.id=id||"rig-"+uid();r.name=name;r.desc=r.bones.length+" huesos · personalizado";r.bones.forEach(b=>{b.rot=[0,0,0];if(b.kind==="hand")b.handPose="open"});r.poseOffset=[0,0,0];
 const idx=state.rigs.findIndex(x=>x.id===r.id);if(idx>=0)state.rigs[idx]=r;else state.rigs.push(r);
 state.rig.id=r.id;state.rig.name=r.name;state.rig.desc=r.desc;updateAll();persist();notify("Personaje guardado")
}
function makePose(name,id=null){
 const map={},hands={};for(const b of state.rig.bones){map[b.id]=clone(b.rot||[0,0,0]);if(b.kind==="hand")hands[b.id]=validHandPose(b.handPose)}
 return {id:id||"pose-"+uid(),name,desc:"Pose reutilizable · "+state.rig.bones.length+" huesos",map,hands,skeleton:rigSignature(state.rig),rootOffset:poseOffset(state.rig).slice(),rootReference:state.rig.rootHeight}
}
function savePose(name,id=null){history();let p=makePose(name,id),idx=state.poses.findIndex(x=>x.id===p.id);if(idx>=0)state.poses[idx]=p;else state.poses.push(p);state.poseId=p.id;updateAll();persist();notify("Pose guardada")}
function makeScene(name,id=null){return {id:id||"scene-"+uid(),name,desc:state.rig.name+" · escena",rig:clone(state.rig),poseId:state.poseId,camera:engine?clone(engine.cam):null,style:state.style,bg:state.bg,appearance:clone(state.appearance),grid:state.grid}}
function saveScene(name,id=null){history();const scene=makeScene(name,id),i=state.scenes.findIndex(x=>x.id===scene.id);if(i>=0)state.scenes[i]=scene;else state.scenes.push(scene);state.sceneId=scene.id;updateAll();persist();notify("Escena guardada")}
function saveActive(forceNew=false){
 const type=state.library,meta=libraryMeta(),id=type==="rigs"?state.rig.id:type==="poses"?state.poseId:state.sceneId,custom=meta.custom.find(x=>x.id===id),save=type==="rigs"?saveRig:type==="poses"?savePose:saveScene;
 if(custom&&!forceNew)nameModal("Actualizar "+meta.label,custom.name,n=>save(n,id));
 else nameModal("Guardar "+meta.label,type==="rigs"?state.rig.name+" copia":type==="poses"?"Nueva pose":"Nueva escena",n=>save(n))
}
function itemMenu(item,type,builtin){
 const meta=libraryMeta(type),r=type==="rigs",legacy=type==="poses"&&item.rig;
 modal(item.name,'<div class="modal-actions" style="flex-wrap:wrap;justify-content:stretch;flex-direction:column"><button class="button accent full" id="menuLoad">'+(type==="poses"?"Aplicar al personaje":"Cargar en el visor")+'</button>'+(legacy?'<button class="button secondary full" id="menuLegacy">Recuperar escena original</button>':'')+'<button class="button secondary full" id="menuFavorite">'+(settings.favorites[type].includes(item.id)?"★ Quitar de favoritos":"☆ Añadir a favoritos")+'</button><button class="button secondary full" id="menuDup">Duplicar</button>'+(!builtin?'<button class="button secondary full" id="menuRename">Renombrar</button><button class="button secondary full danger" id="menuDelete">Eliminar</button>':'')+'</div>');
 $("#menuFavorite").onclick=()=>{toggleFavorite(item,type);closeModal();renderLibrary()};
 $("#menuLoad").onclick=()=>{closeModal();loadItem(item,type)};
 if(legacy)$("#menuLegacy").onclick=()=>{closeModal();loadScene({...item,id:"",poseId:item.id});notify("Escena original recuperada; guárdala en Escenas")};
 $("#menuDup").onclick=()=>{closeModal();nameModal("Duplicar",item.name+" copia",n=>{history();let x=clone(item);x.id=(r?"rig-":type==="poses"?"pose-":"scene-")+uid();x.name=n;state[type].push(x);updateAll();persist();notify("Copia creada")})};
 if(!builtin){
  $("#menuRename").onclick=()=>{closeModal();nameModal("Renombrar",item.name,n=>{history();item.name=n;if(r&&state.rig.id===item.id)state.rig.name=n;updateAll();persist()})};
  $("#menuDelete").onclick=()=>{closeModal();confirmModal("Eliminar "+item.name,"Se eliminará de la biblioteca de este dispositivo.",()=>{history();state[type]=state[type].filter(x=>x.id!==item.id);updateAll();persist();notify("Elemento eliminado")})}
 }
}
$("#saveItem").onclick=()=>saveActive();
$("#newItem").onclick=()=>{if(state.library!=="rigs"){saveActive(true);return}modal("Nuevo esqueleto",'<p class="modal-copy">Empieza desde un preset o construye un esqueleto desde un único hueso.</p><label class="modal-field">Plantilla<select id="newRigBase"><option value="empty">Vacío · hueso raíz</option>'+presets.map(x=>'<option value="'+x.id+'">'+esc(x.name)+'</option>').join("")+'<option value="current">Duplicar el esqueleto actual</option></select></label><label class="modal-field">Nombre<input id="newRigName" value="Esqueleto personalizado" maxlength="70"></label><div class="modal-actions"><button class="button secondary" id="cancelModal">Cancelar</button><button class="button accent" id="createRig">Crear</button></div>');$("#cancelModal").onclick=closeModal;$("#createRig").onclick=()=>{let name=$("#newRigName").value.trim(),base=$("#newRigBase").value;if(!name)return;history();let r=base==="empty"?{name,scale:1,width:1,muscle:1,rootHeight:1,bones:[bone("root","Raíz",null,"generic",[0,1,0],.8,.2,.2)]}:clone(base==="current"?state.rig:presets.find(x=>x.id===base));r.bones.forEach(b=>b.rot=[0,0,0]);r.poseOffset=[0,0,0];r.name=name;r.id="rig-"+uid();r.desc=r.bones.length+" huesos · personalizado";state.rigs.push(clone(r));state.rig=r;state.poseId="neutral";state.sceneId="";state.selected=r.bones[0].id;engine?.resetCamera(state.rig);closeModal();updateAll();persist();notify("Esqueleto creado")}}
$("#addBone").onclick=()=>{modal("Añadir hueso",'<label class="modal-field">Nombre<input id="addName" value="Hueso nuevo" maxlength="70"></label><label class="modal-field">Conectar a<select id="addParent">'+state.rig.bones.map(b=>'<option value="'+esc(b.id)+'" '+(b.id===state.selected?"selected":"")+'>'+esc(b.name)+'</option>').join("")+'</select></label><label class="modal-field">Tipo de pieza<select id="addKind">'+boneTypeOptions()+'</select></label><label class="modal-field">Dirección inicial<select id="addDir"><option value="0,1,0">Arriba (+Y)</option><option value="0,-1,0">Abajo (−Y)</option><option value="1,0,0">Derecha (+X)</option><option value="-1,0,0">Izquierda (−X)</option><option value="0,0,1">Delante (+Z)</option><option value="0,0,-1">Detrás (−Z)</option></select></label><div class="modal-actions"><button class="button secondary" id="cancelModal">Cancelar</button><button class="button accent" id="createBone">Añadir</button></div>');$("#cancelModal").onclick=closeModal;$("#createBone").onclick=()=>{if(state.rig.bones.length>=100){notify("Límite de 100 huesos.");return}let n=$("#addName").value.trim();if(!n)return;history();let b=bone("bone-"+uid(),n,$("#addParent").value,"generic",$("#addDir").value.split(",").map(Number),.6,.15,.14);applyBoneType(b,$("#addKind").value,true);state.rig.bones.push(b);state.selected=b.id;closeModal();updateAll();renderBones(true);persist();notify("Hueso añadido")}}
$("#resetBone").onclick=()=>{let b=currentBone();if(!b)return;history();const chains=pinChains();b[state.mode==="rig"?"rest":"rot"]=[0,0,0];if(state.mode==="pose"){mirrorEditedBone(b);enforcePins(chains)}updateAll();persist()};$("#resetPose").onclick=()=>{history();clearPins();state.rig.bones.forEach(b=>{b.rot=[0,0,0];if(b.kind==="hand")b.handPose="open"});state.rig.poseOffset=[0,0,0];state.poseId="neutral";state.sceneId="";updateAll();persist();notify("Pose neutra restaurada")};
$$("[data-library]").forEach(b=>b.onclick=()=>{state.library=b.dataset.library;$("#librarySearch").value="";renderLibrary()});$("#librarySearch").oninput=renderLibrary;$("#favoriteFilter").onclick=()=>{favoriteOnly=!favoriteOnly;renderLibrary()};$("#categoryFilter").onchange=()=>{category=$("#categoryFilter").value;renderLibrary()};$("#symmetryToggle").onclick=()=>{settings.symmetry=!settings.symmetry;saveSettings();applySettings();notify(settings.symmetry?"Simetría de rotación activada":"Simetría desactivada")};$("#mirrorPose").onclick=mirrorAllPose;
$$("[data-style]").forEach(b=>b.onclick=()=>{history();state.style=b.dataset.style;updateAll();persist()});
$$("[data-color]").forEach(b=>b.onclick=()=>{history();state.bg=b.dataset.color;updateAll();persist()});$("#bgPicker").oninput=()=>{state.bg=$("#bgPicker").value;$("#bgSummary").style.backgroundColor=state.bg;changed();$$("[data-color]").forEach(b=>b.classList.toggle("active",b.dataset.color===state.bg))};$("#bgPicker").onchange=persist;
$("#ground").onchange=()=>{state.grid=$("#ground").checked;$("#toggleGrid").classList.toggle("active",state.grid);changed()};$("#toggleGrid").onclick=()=>{state.grid=!state.grid;$("#ground").checked=state.grid;$("#toggleGrid").classList.toggle("active",state.grid);changed()};
const setTool=()=>$("#selectTool").click();
$("#resetCamera").onclick=()=>{engine?.resetCamera(state.rig,state.mode==="rig");requestRender()};$$("[data-view]").forEach(b=>b.onclick=()=>{if(!engine)return;engine.cam.yaw=b.dataset.view==="right"?Math.PI/2:0;engine.cam.pitch=b.dataset.view==="top"?1.5707:0;requestRender()});$("#projection").onchange=()=>{if(engine)engine.setProjection($("#projection").value);requestRender()};
function syncFov(){const slider=$("#cameraFov"),readout=$("#fovValue");if(!slider||!engine)return;const value=cameraFov(engine.cam.fov);engine.cam.fov=value;slider.disabled=engine.cam.projection==="ortho";slider.value=String(value);slider.style.setProperty("--val",((value-15)/85*100)+"%");slider.setAttribute("aria-valuetext",value+" grados");readout.textContent=value+"°";$("#fovControl").classList.toggle("inactive",slider.disabled);$("#fovControl").title=slider.disabled?"FOV disponible en perspectiva":"Perspectiva (FOV) · conserva el encuadre"}
if($("#cameraFov"))$("#cameraFov").oninput=()=>{if(!engine||engine.cam.projection==="ortho")return;engine.setFov(Number($("#cameraFov").value));syncFov();requestRender();persist()};

const isDrawer=()=>matchMedia("(max-width: 1100px), (pointer:coarse)").matches;function closePanels(){$$(".panel").forEach(e=>e.classList.remove("open"));$$(".mobile-nav button").forEach(b=>b.classList.toggle("active",b.id==="mobileMain"))}function openPanel(p){closePanels();$("#"+p+"Panel").classList.add("open");$$(".mobile-nav button").forEach(b=>b.classList.toggle("active",b.id===(p==="library"?"mobileLib":"mobileProps")))}$("#showLibrary").onclick=()=>{if(isDrawer())openPanel("library");else {document.body.classList.toggle("library-collapsed");requestRender()}};$("#showInspector").onclick=()=>{if(isDrawer())openPanel("inspector");else {document.body.classList.toggle("inspector-collapsed");requestRender()}};$("#closeLibrary").onclick=()=>{if(isDrawer())closePanels();else {document.body.classList.toggle("library-collapsed");requestRender()}};$("#closeInspector").onclick=()=>{if(isDrawer())closePanels();else {document.body.classList.toggle("inspector-collapsed");requestRender()}};$("#mobileLib").onclick=()=>openPanel("library");$("#mobileProps").onclick=()=>openPanel("inspector");$("#mobileMain").onclick=closePanels;
const canvas=$("#scene");let pointers=new Map(),gesture=null;function local(e){let r=canvas.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top]}
canvas.addEventListener("pointerdown",e=>{
 if(state.frozen||!engine||e.defaultPrevented)return
 e.preventDefault();canvas.setPointerCapture(e.pointerId)
 const p=local(e);pointers.set(e.pointerId,p)
 if(pointers.size>=2){
  window.boneHandles?.end();
  if(gesture?.moved&&gesture.kind==="pose"){renderBoneControls();updateTag()}
  const [u,v]=[...pointers.values()]
  gesture={kind:"pinch",dist:V.len(V.sub(u,v)),mid:V.mix(u,v,.5)}
  return
 }
 const pan=e.shiftKey||e.button===1||e.button===2
 const editing=!pan&&state.tool==="select"&&!e.altKey,b=currentBone()
 const candidate=editing?engine.pick(...p):null,handle=editing&&b?window.boneHandles?.hit(p,b):null
 gesture={kind:pan?"pan":handle||candidate?"pose":"orbit",candidate,handle,b,origin:p,last:p,moved:false,threshold:handle?(e.pointerType==="touch"?4:2):(e.pointerType==="touch"?9:e.pointerType==="pen"?3:5)};
 if(handle)window.boneHandles.begin(handle,p);
})
canvas.addEventListener("pointermove",e=>{
 if(state.frozen||!gesture||!pointers.has(e.pointerId))return
 e.preventDefault();let p=local(e);pointers.set(e.pointerId,p)
 if(gesture.kind==="pinch"){
  if(pointers.size!==2)return
  let [u,v]=[...pointers.values()],dist=V.len(V.sub(u,v)),mid=V.mix(u,v,.5)
  if(settings.pinchZoom&&gesture.dist>0)engine.zoom(gesture.dist/Math.max(1,dist))
  if(settings.pinchPan)engine.pan(mid[0]-gesture.mid[0],mid[1]-gesture.mid[1]);gesture={kind:"pinch",dist,mid};requestRender();return
 }
 const delta=V.sub(p,gesture.origin)
 if(!gesture.moved&&V.len(delta)<gesture.threshold)return
 const [dx,dy]=V.sub(p,gesture.last);gesture.last=p;gesture.moved=true
 if(gesture.kind==="pose"){
  const {b,handle}=gesture
  if(!b||b!==currentBone()||(!handle&&window.boneHandles&&!window.boneHandles.rotateEnabled()))return
  if(!gesture.orig){history();gesture.orig=clone(b);gesture.pins=pinChains();if(handle&&state.mode==="pose"&&["move","movePlane"].includes(handle.type)){handle.poseMove=capturePoseMove(state.rig,b.id,state.ik);if(handle.poseMove?.type==="root"&&state.ik)for(const chain of gesture.pins)if(!handle.poseMove.chains.some(c=>c.end===chain.end))handle.poseMove.chains.push(chain)}}
  if(handle){if(state.mode==="pose"&&state.ik&&activePins().has(b.id)&&["move","movePlane"].includes(handle.type))return;window.boneHandles.adjust(handle,gesture.orig,delta);if(state.mode==="pose"&&handle.type==="rotate")mirrorEditedBone(b);if(handle.poseMove?.type!=="root")enforcePins(gesture.pins);return}
  const k=state.mode==="rig"?"rest":"rot";b[k]??=[0,0,0];if(e.ctrlKey||e.metaKey)b[k][1]=clamp(b[k][1]+dx*.7,-180,180)
  else {b[k][2]=clamp(b[k][2]-dx*.6,-180,180);b[k][0]=clamp(b[k][0]+dy*.6,-180,180)}
  if(state.mode==="pose"){mirrorEditedBone(b);enforcePins(gesture.pins)}changed()
 }else if(gesture.kind==="pan")engine.pan(dx,dy);else engine.orbit(dx,dy)
 requestRender()
})
function finishPointer(e){
 if(!pointers.delete(e.pointerId)||pointers.size)return
 const g=gesture;gesture=null;window.boneHandles?.end();
 if(g?.kind!=="pose")return
 if(e.type==="pointerup"&&!state.frozen&&!g.moved&&!g.handle&&g.candidate&&V.len(V.sub(local(e),g.origin))<g.threshold)selectBone(g.candidate)
 else if(g.moved){renderBoneControls();updateTag();persist()}
}
for(const type of ["pointerup","pointercancel","lostpointercapture"])canvas.addEventListener(type,finishPointer)
canvas.addEventListener("wheel",e=>{if(state.frozen||!engine)return;e.preventDefault();engine.zoom(Math.exp(e.deltaY*.0012));requestRender()},{passive:false});canvas.addEventListener("contextmenu",e=>e.preventDefault());
$("#freezeBtn").onclick=()=>{window.boneHandles?.end();state.frozen=true;closePanels();document.body.classList.add("frozen");if(document.documentElement.requestFullscreen&&!document.fullscreenElement){try{let p=document.documentElement.requestFullscreen();if(p?.catch)p.catch(()=>{})}catch{}}requestRender();setTimeout(requestRender,80)};const unlock=$("#unlock");let unlockStart=0,unlockRAF=0;
function releaseUnlock(){cancelAnimationFrame(unlockRAF);unlockStart=0;unlock.querySelector(".unlock-fill").style.width="0%"}function unlockNow(){releaseUnlock();state.frozen=false;document.body.classList.remove("frozen");if(document.fullscreenElement&&document.exitFullscreen){try{let p=document.exitFullscreen();if(p?.catch)p.catch(()=>{})}catch{}}requestRender();setTimeout(requestRender,80);notify("Vista desbloqueada")}
unlock.addEventListener("pointerdown",e=>{e.preventDefault();unlock.setPointerCapture(e.pointerId);unlockStart=performance.now();let run=t=>{if(!unlockStart)return;let p=Math.min(1,(t-unlockStart)/1300);unlock.querySelector(".unlock-fill").style.width=p*100+"%";if(p>=1)unlockNow();else unlockRAF=requestAnimationFrame(run)};unlockRAF=requestAnimationFrame(run)});unlock.addEventListener("pointerup",releaseUnlock);unlock.addEventListener("pointercancel",releaseUnlock);unlock.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();unlockNow()}});
document.addEventListener("keydown",e=>{if(state.frozen){if(e.key==="Escape")unlockNow();return}if(["INPUT","SELECT","TEXTAREA"].includes(e.target.tagName)||dialog.open)return;if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==="z"){e.preventDefault();e.shiftKey?$("#redo").click():$("#undo").click()}else if(e.key.toLowerCase()==="f")$("#freezeBtn").click();else if(e.key.toLowerCase()==="p")setTool("select");else if(e.key.toLowerCase()==="g")$("#toggleGrid").click();});
function downloadBlob(blob,name){let url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),2000)}
function safeName(n){return n.toLowerCase().replace(/[^a-z0-9áéíóúñ]+/gi,"-").replace(/^-|-$/g,"")||"pose"}
$("#exportBtn").onclick=()=>{if(!engine){notify("WebGL no disponible.");return}modal("Exportar imagen",'<p class="modal-copy">Referencia limpia, sin controles.</p><label class="modal-field">Composición<select id="imgViews"><option value="single">Vista actual</option><option value="sheet">Lámina de 4 vistas · frontal, lateral, posterior y ¾</option></select></label><label class="modal-field">Formato<select id="imgFormat"><option value="png">PNG · máxima calidad</option><option value="jpeg">JPG · archivo ligero</option></select></label><label class="modal-field">Resolución<select id="imgResolution"><option value="1">Tamaño del visor</option><option value="2" selected>2× alta resolución</option><option value="3">3× máxima resolución</option><option value="custom">Personalizada</option></select></label><div class="export-size" id="customSize" hidden><label class="modal-field">Ancho (px)<input type="number" id="imgW" min="128" max="4096" value="2048"></label><label class="modal-field">Alto (px)<input type="number" id="imgH" min="128" max="4096" value="2048"></label></div><label class="switch-row"><input type="checkbox" id="transparent"> Fondo transparente (PNG)</label><label class="switch-row"><input type="checkbox" id="includeGrid"> Incluir suelo y cuadrícula</label><label class="switch-row"><input type="checkbox" id="includeShadow"> Incluir sombra proyectada o de contacto</label><div class="modal-actions"><button class="button secondary" id="cancelModal">Cancelar</button><button class="button accent" id="doExport">Descargar imagen</button></div>');
 $("#includeShadow").checked=["contact","cast"].includes(state.appearance.shadow);$("#includeShadow").disabled=state.appearance.shadow==="none";$("#cancelModal").onclick=closeModal;$("#imgResolution").onchange=()=>{$("#customSize").hidden=$("#imgResolution").value!=="custom"};$("#imgFormat").onchange=()=>{$("#transparent").disabled=$("#imgFormat").value==="jpeg";if($("#transparent").disabled)$("#transparent").checked=false};
 $("#doExport").onclick=()=>{
 const fmt=$("#imgFormat").value,m=$("#imgResolution").value,sheet=$("#imgViews").value==="sheet",transparent=$("#transparent").checked,grid=$("#includeGrid").checked,shadow=$("#includeShadow").checked,original=clone(engine.cam),base=engine.baseDistance,w0=canvas.width,h0=canvas.height;
 let scale=Math.min(Number(m)||1,4096/Math.max(w0,h0)),w=m==="custom"?Math.round(Number($("#imgW").value)):Math.round(w0*scale),h=m==="custom"?Math.round(Number($("#imgH").value)):Math.round(h0*scale);
 if(![w,h].every(n=>Number.isFinite(n)&&n>=128&&n<=4096)){notify("Introduce un ancho y alto entre 128 y 4096 px.");return}
 closeModal();const opts={style:state.style,bg:state.bg,appearance:state.appearance,shadow,transparent,grid,neutral:state.mode==="rig",clean:true};
 try{let out=document.createElement("canvas");out.width=w;out.height=h;const ctx=out.getContext("2d");if(!ctx)throw Error();const tileW=sheet?Math.floor(w/2):w,tileH=sheet?Math.floor(h/2):h;engine.resize(tileW,tileH);
 if(sheet){engine.resetCamera(state.rig,state.mode==="rig");engine.setProjection("ortho");const fit=engine.cam.distance*Math.max(1,.90*tileH/tileW);for(const [i,yaw,pitch] of [[0,0,0],[1,Math.PI/2,0],[2,Math.PI,0],[3,.65,.16]]){engine.cam.yaw=yaw;engine.cam.pitch=pitch;engine.cam.distance=fit;engine.render(state.rig,opts);ctx.drawImage(canvas,(i%2)*tileW,Math.floor(i/2)*tileH,tileW,tileH)}}
 else {engine.render(state.rig,opts);ctx.drawImage(canvas,0,0,w,h)}
 out.toBlob(blob=>{if(blob){downloadBlob(blob,safeName(state.rig.name)+(sheet?"-4-vistas":"")+"."+(fmt==="png"?"png":"jpg"));notify("Imagen exportada")}else notify("No se pudo exportar la imagen")},"image/"+fmt,.95)
 }catch(e){notify("No se pudo generar la imagen.")}finally{engine.cam=original;engine.baseDistance=base;engine.resize(w0,h0);render()}
 }
};
function transfer(){modal("Biblioteca portátil",'<p class="modal-copy">Exporta solo los personajes, poses y escenas que quieras compartir. Puedes importarlos en cualquier dispositivo, sin cuenta.</p><div class="modal-actions" style="justify-content:stretch;flex-direction:column"><button class="button accent full" id="selectExport">Seleccionar y exportar</button><button class="button secondary full" id="selectImport">Importar archivo JSON</button></div>');$("#selectExport").onclick=showExportLibrary;$("#selectImport").onclick=()=>{modal("Importar biblioteca",'<p class="modal-copy">Selecciona un archivo de Poseracto. Podrás elegir los elementos antes de guardarlos.</p><label class="modal-field">Archivo<input type="file" accept=".json,application/json" id="importFile"></label><div class="modal-actions"><button class="button secondary" id="backTransfer">Atrás</button></div>');$("#backTransfer").onclick=transfer;$("#importFile").onchange=async()=>{let f=$("#importFile").files[0];if(!f)return;if(f.size>5e6){notify("Archivo demasiado grande.");return}try{let x=JSON.parse(await f.text());if(x.format!=="poser-acto"||!Array.isArray(x.rigs)||!Array.isArray(x.poses))throw Error();let rigs=x.rigs.filter(validRig),poses=x.poses.filter(validPose),scenes=Array.isArray(x.scenes)?x.scenes.filter(validScene):[];if(!rigs.length&&!poses.length&&!scenes.length)throw Error();showImportSelection(rigs,poses,scenes)}catch{notify("Archivo inválido o sin elementos compatibles.")}}}}
function validRig(r){let kinds=["generic","pelvis","abdomen","chest","neck","head","upperarm","forearm","hand","thigh","shin","foot"];const vec=(v,max=360)=>Array.isArray(v)&&v.length===3&&v.every(n=>Number.isFinite(n)&&Math.abs(n)<=max);if(!r||typeof r.name!=="string"||!Array.isArray(r.bones)||!r.bones.length||r.bones.length>100||!["scale","width","muscle","rootHeight"].every(k=>Number.isFinite(r[k])&&Math.abs(r[k])<20)||r.scale<=0||r.width<=0||r.muscle<=0||r.poseOffset!==undefined&&!vec(r.poseOffset,20))return false;let ids=new Set(r.bones.map(b=>b.id));if(ids.size!==r.bones.length)return false;for(let b of r.bones){if(typeof b.id!=="string"||typeof b.name!=="string"||!kinds.includes(b.kind)||!vec(b.dir,5)||V.len(b.dir)<.01||!vec(b.rot)||!vec(b.offset,10)||b.rest&&!vec(b.rest)||!["length","width","depth"].every(k=>Number.isFinite(b[k])&&b[k]>0&&b[k]<10))return false;if(b.parent!==null&&!ids.has(b.parent))return false;let seen=new Set([b.id]),p=b.parent;while(p!==null){if(seen.has(p))return false;seen.add(p);p=r.bones.find(x=>x.id===p)?.parent??null}}return true}
function validPose(p){return p&&typeof p.name==="string"&&p.map&&typeof p.map==="object"&&!Array.isArray(p.map)&&Object.values(p.map).every(v=>Array.isArray(v)&&v.length===3&&v.every(n=>Number.isFinite(n)&&Math.abs(n)<=360))&&(!p.rig||validRig(p.rig))&&(p.rootOffset===undefined||Array.isArray(p.rootOffset)&&p.rootOffset.length===3&&p.rootOffset.every(n=>Number.isFinite(n)&&Math.abs(n)<=20))&&(!p.skeleton||(Array.isArray(p.skeleton)&&p.skeleton.length<=100&&p.skeleton.every(b=>b&&typeof b.id==="string"&&typeof b.kind==="string"&&(b.parent===null||typeof b.parent==="string"))))}
function validScene(s){return s&&typeof s.name==="string"&&validRig(s.rig)}
function checkList(rigs,poses,scenes,selected=true){
 return '<div class="checklist">'+[["Personajes","rigs",rigs],["Poses","poses",poses],["Escenas","scenes",scenes]].map(([label,type,items])=>'<h3>'+label+'</h3>'+(items.length?items.map((x,i)=>'<label><input type="checkbox" data-type="'+type+'" value="'+i+'" '+(selected?"checked":"")+'>'+esc(x.name)+'</label>').join(""):'<p class="modal-copy">No hay elementos.</p>')).join("")+'</div>'
}
function selectedItems(rigs,poses,scenes){const out={rigs:[],poses:[],scenes:[]},src={rigs,poses,scenes};$$(".checklist input:checked").forEach(x=>out[x.dataset.type].push(src[x.dataset.type][Number(x.value)]));return out}
function showExportLibrary(){
 const rigs=rigItems(),poses=poseItems(),scenes=sceneItems();
 modal("Exportar selección",'<p class="modal-copy">Marca las referencias que deseas incluir.</p><button class="text-btn" id="checkAll">Seleccionar todo / nada</button>'+checkList(rigs,poses,scenes,false)+'<div class="modal-actions"><button class="button secondary" id="backTransfer">Atrás</button><button class="button accent" id="doLibExport">Exportar JSON</button></div>');
 $("#checkAll").onclick=()=>{let c=$$(".checklist input"),all=c.every(x=>x.checked);c.forEach(x=>x.checked=!all)};$("#backTransfer").onclick=transfer;
 $("#doLibExport").onclick=()=>{let x=selectedItems(rigs,poses,scenes);if(!x.rigs.length&&!x.poses.length&&!x.scenes.length){notify("Selecciona al menos un elemento.");return}let data={format:"poser-acto",version:2,...x};downloadBlob(new Blob([JSON.stringify(data,null,2)],{type:"application/json"}),"poseracto-biblioteca.json");closeModal();notify("Biblioteca exportada")}
}
function showImportSelection(rigs,poses,scenes){
 modal("Importar selección",'<p class="modal-copy">Los elementos elegidos se añadirán como copias independientes.</p>'+checkList(rigs,poses,scenes,true)+'<div class="modal-actions"><button class="button secondary" id="backTransfer">Atrás</button><button class="button accent" id="doLibImport">Importar seleccionados</button></div>');
 $("#backTransfer").onclick=transfer;$("#doLibImport").onclick=()=>{
  const x=selectedItems(rigs,poses,scenes);if(!x.rigs.length&&!x.poses.length&&!x.scenes.length){notify("Selecciona al menos un elemento.");return}history();
  for(const [type,prefix] of [["rigs","rig-"],["poses","pose-"],["scenes","scene-"]])for(const item of x[type]){let n=clone(item);n.id=prefix+uid();n.desc=type==="rigs"?n.bones.length+" huesos · importado":type==="poses"?"Pose importada":"Escena importada";state[type].push(n)}
  closeModal();updateAll();persist();notify("Referencias importadas")
 }
}
let installPrompt=null;
window.addEventListener("beforeinstallprompt",e=>{e.preventDefault();installPrompt=e});
function backupData(s){return {format:"poser-acto",version:2,rigs:clone(s.rigs||[]),poses:clone(s.poses||[]),scenes:clone(s.scenes||[])}}
function automaticBackup(){try{const prev=JSON.parse(localStorage.getItem(key)||"null");if(!prev)return;const data=backupData(prev),cur=backupData(state),old=localStorage.getItem(backupKey);if(JSON.stringify(data)===JSON.stringify(cur)&&old)return;if(!data.rigs.length&&!data.poses.length&&!data.scenes.length)return;const payload=JSON.stringify({date:Date.now(),data});if(payload.length<1800000){const previous=JSON.parse(old||"null");if(!previous||Date.now()-previous.date>86400000||data.rigs.length>cur.rigs.length||data.poses.length>cur.poses.length||data.scenes.length>cur.scenes.length)localStorage.setItem(backupKey,payload)}}catch{}}
function readBackup(){try{return JSON.parse(localStorage.getItem(backupKey)||"null")}catch{return null}}
function downloadBackup(){const data=backupData(state);data.scenes.push(makeScene("Última sesión"));downloadBlob(new Blob([JSON.stringify(data,null,2)],{type:"application/json"}),"poseracto-copia-"+new Date().toISOString().slice(0,10)+".json");notify("Copia de seguridad descargada")}
function openSettings(){const backup=readBackup();modal("Ajustes",'<label class="modal-field">Ubicación de las herramientas<select id="handed"><option value="right">Izquierda (predeterminada)</option><option value="left">Derecha (modo zurdo)</option></select></label><label class="modal-field">Tamaño del gizmo <output id="gizmoSizeValue">'+Math.round(settings.gizmoSize*100)+'%</output><input type="range" id="gizmoSize" min="70" max="150" step="5" value="'+Math.round(settings.gizmoSize*100)+'"></label><label class="switch-row"><input type="checkbox" id="pinchZoom"> Pellizco para zoom</label><label class="switch-row"><input type="checkbox" id="pinchPan"> Desplazar con dos dedos</label><div class="modal-actions" style="flex-direction:column"><button class="button secondary full" id="installApp">Instalar / modo sin conexión</button><button class="button secondary full" id="downloadBackup">Descargar copia completa</button><button class="button secondary full" id="restoreBackup" '+(backup?"":"disabled")+'>Recuperar copia local</button></div><p class="backup-details">'+(backup?"Última copia automática: "+new Date(backup.date).toLocaleString("es-ES"):"La copia automática se activa al guardar tu biblioteca.")+'</p>');$("#handed").value=settings.handed;$("#handed").onchange=()=>{settings.handed=$("#handed").value;saveSettings();applySettings()};$("#gizmoSize").oninput=()=>{settings.gizmoSize=Number($("#gizmoSize").value)/100;$("#gizmoSizeValue").textContent=Math.round(settings.gizmoSize*100)+"%";saveSettings();applySettings()};$("#pinchZoom").checked=settings.pinchZoom;$("#pinchPan").checked=settings.pinchPan;$("#pinchZoom").onchange=()=>{settings.pinchZoom=$("#pinchZoom").checked;saveSettings()};$("#pinchPan").onchange=()=>{settings.pinchPan=$("#pinchPan").checked;saveSettings()};$("#downloadBackup").onclick=downloadBackup;$("#restoreBackup").onclick=()=>{if(backup?.data)showImportSelection(backup.data.rigs.filter(validRig),backup.data.poses.filter(validPose),backup.data.scenes.filter(validScene))};$("#installApp").onclick=async()=>{if(installPrompt){const p=installPrompt;installPrompt=null;await p.prompt();return}modal("Instalar Poseracto",'<p class="modal-copy">iPad o iPhone: abre Safari, pulsa Compartir y elige Añadir a pantalla de inicio. Android, PC o Mac: busca Instalar aplicación o Añadir a pantalla de inicio en el menú del navegador.</p><p class="modal-copy">Después de la primera carga completa online, la aplicación puede abrirse sin conexión. La biblioteca permanece en este dispositivo.</p><button class="button secondary full" id="settingsBack">Volver a ajustes</button>');$("#settingsBack").onclick=openSettings}}
function openCameras(){if(!engine)return;modal("Cámaras guardadas",'<button class="button accent full" id="saveCamera">Guardar cámara actual</button><div class="camera-list" id="savedCameras"></div>');$("#saveCamera").onclick=()=>nameModal("Guardar cámara","Cámara "+(settings.cameras.length+1),n=>{if(settings.cameras.length>=50){notify("Máximo de 50 cámaras.");return}settings.cameras.push({id:uid(),name:n,camera:clone(engine.cam)});saveSettings();openCameras()});const list=$("#savedCameras");if(!settings.cameras.length)list.textContent="No hay cámaras guardadas.";for(const item of settings.cameras){const row=document.createElement("div");row.className="camera-list-row";const load=document.createElement("button"),del=document.createElement("button");load.className="button secondary";load.textContent=item.name;load.onclick=()=>{if(restoreCamera(item.camera)){closeModal();requestRender();persist();notify("Cámara recuperada")}};del.className="button secondary danger";del.textContent="×";del.setAttribute("aria-label","Eliminar cámara "+item.name);del.onclick=()=>confirmModal("Eliminar cámara",item.name,()=>{settings.cameras=settings.cameras.filter(c=>c.id!==item.id);saveSettings();openCameras()});row.append(load,del);list.append(row)}}
$("#settingsBtn").onclick=openSettings;$("#cameraBookmarks").onclick=openCameras;applySettings();
$("#transferBtn").onclick=transfer;$("#transferBottom").onclick=transfer;
initAppearance();initInspectorDisclosures();new ResizeObserver(requestRender).observe($("#stage"));window.addEventListener("resize",requestRender);updateAll();saveNow();
