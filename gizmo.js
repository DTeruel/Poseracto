(()=>{
const nav=$("#nav3"), overlay=document.createElement("canvas"), colors=["#ff7379","#92e67a","#6aafff"],axes=[[1,0,0],[0,1,0],[0,0,1]]
overlay.id="widget";$("#viewport").append(overlay)
let hits=[],views=[],spin,dragHandle=null
const hotColor="#e5ff78",axisNames="XYZ";
let space="local";try{if(localStorage.getItem("poseracto-gizmo-space")==="global")space="global"}catch{}
function ctx(el){let w=el.clientWidth,h=el.clientHeight;el.width=w*2;el.height=h*2;let c=el.getContext("2d");c.scale(2,2);c.lineCap="round";c.lineJoin="round";return c}
function line(c,p,color,w){c.beginPath();p.forEach(([x,y])=>c.lineTo(x,y));c.strokeStyle=color;c.lineWidth=w;c.stroke()}
function polygon(c,points,fill,stroke,width=1.5){c.beginPath();points.forEach(pt=>c.lineTo(...pt));c.closePath();c.fillStyle=fill;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke()}}
function cross2(a,b){return a[0]*b[1]-a[1]*b[0]}
function solve2(a,b,v){const det=cross2(a,b);return Math.abs(det)<1e-6?null:[cross2(v,b)/det,cross2(a,v)/det]}
function wrapAngle(a){return Math.atan2(Math.sin(a),Math.cos(a))}
function axisRotation(axis,angle){const v=V.norm(axis),c=Math.cos(angle),s=Math.sin(angle);return axes.flatMap(u=>V.add(V.add(V.mul(u,c),V.mul(V.cross(v,u),s)),V.mul(v,V.dot(v,u)*(1-c))))}
function ringPoint(r,t){return V.add(r.center,V.add(V.mul(r.u,Math.cos(t)),V.mul(r.v,Math.sin(t))))}
function ringAngle(r,p){const uv=solve2(r.u,r.v,V.sub(p,r.center));return uv&&V.len(uv)>.15?Math.atan2(uv[1],uv[0]):null}
function dot(c,p,r,color,label="",square=false){c.beginPath();if(square)c.roundRect(p[0]-r,p[1]-r,2*r,2*r,3);else c.arc(...p,r,0,7);c.fillStyle=color;c.fill();c.strokeStyle="#121923bb";c.lineWidth=1.4;c.stroke();c.fillStyle="#101824";c.font="bold 12px sans-serif";c.textAlign="center";c.textBaseline="middle";c.fillText(label,...p)}
function plane(v){let {yaw:a,pitch:b}=engine.cam;return [V.dot(v,[Math.cos(a),0,-Math.sin(a)]),V.dot(v,[Math.sin(a)*Math.sin(b),-Math.cos(b),Math.cos(a)*Math.sin(b)])]}
function spread(v,i){let d=plane(v);return V.len(d)<.42?[[.76,.65],[-.65,-.76],[-.72,.69]][i]:V.norm(d)}
const bar=$(".stage-tools")
bar.setAttribute("role","group");bar.setAttribute("aria-label","Herramientas de huesos")
let flags=0,lastMode=null
function readFlags(mode){try{let raw=localStorage.getItem("poseracto-gizmo-"+mode)??localStorage.getItem("poseracto-gizmo"),v=raw===null?0:Number(raw);if(Number.isInteger(v)&&v>=0&&v<=7)return mode==="rig"?v:v&3}catch{}return 0}
function canMove(){
 return !!currentBone()
}
function effectiveFlags(){return state.mode==="rig"?flags:flags&(canMove()?3:2)}
function syncButtons(){
 const effective=effectiveFlags(),pose=state.mode==="pose";
 [...bar.querySelectorAll("[data-mask]")].forEach(el=>{
  const m=Number(el.dataset.mask),active=m?!!(effective&m):effective===0;
  el.hidden=pose&&m===4;el.disabled=pose&&m===1&&!canMove();el.classList.toggle("active",active);el.setAttribute("aria-pressed",String(active));
  if(m===1)el.title=pose?"Mover articulación sin cambiar las proporciones":"Mover hueso";
 })
 const ikButton=$("#ikToggle");if(ikButton){ikButton.classList.toggle("active",state.ik);ikButton.setAttribute("aria-pressed",String(state.ik));ikButton.title=state.ik?"IK activada · articulaciones automáticas en Posar":"IK desactivada · movimiento sin flexión automática";}
}
function refresh(){
 if(lastMode!==state.mode){lastMode=state.mode;flags=readFlags(lastMode)}
 dragHandle=null;syncButtons();hits=[];requestRender()
}
function choose(mask){
 if(state.mode==="pose"&&(mask===4||mask===1&&!canMove()))return;
 flags=mask?flags^mask:0
 try{localStorage.setItem("poseracto-gizmo-"+state.mode,String(flags))}catch{}
 refresh()
}
$("#selectTool").dataset.mask=0;$("#selectTool").onclick=()=>choose(0)
;["Mover","Rotar","Escalar"].forEach((label,i)=>{
 let b=document.createElement("button");b.className="tool";b.dataset.mask=1<<i;b.title=label;b.setAttribute("aria-label",label);b.innerHTML="<b aria-hidden='true'>"+["✥","⟳","⤢"][i]+"</b><span>"+label+"</span>"
 b.onclick=()=>choose(1<<i);bar.append(b)
})
const spaceButton=document.createElement("button");spaceButton.className="tool gizmo-space";spaceButton.type="button";spaceButton.innerHTML='<b aria-hidden="true">⌖</b><span></span>';bar.append(spaceButton);
function syncSpace(){const local=space==="local";spaceButton.querySelector("span").textContent=local?"Local":"Global";spaceButton.querySelector("b").textContent=local?"⌖":"◎";spaceButton.setAttribute("aria-label","Ejes "+(local?"locales":"globales")+" · cambiar a "+(local?"globales":"locales"));spaceButton.title=local?"Local · ejes del hueso":"Global · ejes del mundo";spaceButton.setAttribute("aria-pressed",String(!local))}
spaceButton.onclick=()=>{if(state.frozen)return;space=space==="local"?"global":"local";try{localStorage.setItem("poseracto-gizmo-space",space)}catch{}syncSpace();refresh()};syncSpace();
const ikButton=$("#ikToggle");
ikButton.onclick=()=>{if(state.frozen)return;state.ik=!state.ik;refresh();updateTag();persist();notify(state.mode==="rig"?(state.ik?"IK activada para Posar":"IK desactivada para Posar"):(state.ik?"IK activada · flexión automática":"IK desactivada · movimiento libre"))};
refresh()
window.drawWidgets=()=>{
if(state.frozen)return
let c=ctx(nav),r=nav.clientWidth/2,o=[r,r];views=[]
let angles=axes.map(v=>Math.atan2(...plane(v).reverse()))
let order=[0,1,2].sort((a,b)=>V.len(plane(axes[b]))-V.len(plane(axes[a])))
let used=[]
for(let i of order){
let a=angles[i],gap=t=>Math.min(...used.map(u=>Math.acos(Math.min(1,Math.abs(Math.cos(t-u))))))
if(gap(a)<.75||V.len(plane(axes[i]))<.25){
let list=Array.from({length:72},(_,k)=>k*Math.PI/36)
a=list.sort((x,y)=>(gap(y)+.18*Math.cos(y-angles[i]))-(gap(x)+.18*Math.cos(x-angles[i])))[0]}
used.push(a)
for(let sign of [-1,1]){
let d=[sign*Math.cos(a),sign*Math.sin(a)],n=[-d[1],d[0]],at=(x,y=0)=>V.add(o,V.add(V.mul(d,x),V.mul(n,y)))
views.push({p:at(33),i,sign})
let color=sign>0?colors[i]:"#98a4b3"
c.beginPath();c.moveTo(...at(41));c.lineTo(...at(17,7));c.lineTo(...at(17,-7));c.closePath();c.fillStyle=color;c.fill()
if(sign>0){c.fillStyle=color;c.font="bold 12px sans-serif";c.textAlign="center";c.textBaseline="middle";c.fillText("XYZ"[i],...at(48))}
}}
for(let [color,points] of [["#f3f6fa",[[0,-14],[13,-7],[0,0],[-13,-7]]],["#a2b0c1",[[-13,-7],[0,0],[0,14],[-13,7]]],["#cbd5e1",[[0,0],[13,-7],[13,7],[0,14]]]]){
c.beginPath();points.forEach(v=>c.lineTo(...V.add(o,v)));c.fillStyle=color;c.fill()}
$("#proj").textContent=engine.cam.projection==="ortho"?"Orto":"Persp"
c=ctx(overlay);hits=[];syncButtons();const active=effectiveFlags();
let b=currentBone(),obj=engine.objects.find(t=>t.bone===b);if(!active||!obj||state.tool!=="select")return
let p=engine.project(obj.start);if(!p)return;p=p.slice(0,2)
let parent=engine.objects.find(t=>t.bone.id===b.parent)?.rot||M.id(),k=state.mode==="rig"?"rest":"rot",size=Math.min(138,overlay.clientWidth*.30,overlay.clientHeight*.28,Math.min(92,overlay.clientWidth*.21,overlay.clientHeight*.19)*settings.gizmoSize);
const base=k==="rest"?parent:M.mul(parent,M.rot(b.rest||[0,0,0]));
const live=dragHandle?.b===b&&dragHandle.k===k?dragHandle:null;
const axisFrame=live?.frame||{rotation:space==="local"?obj.rot:M.id(),shape:basisAlong(obj.dir,obj.rot),base,parent,space,world:obj.rot};
const rotateAxes=axes.map(v=>M.apply(axisFrame.rotation,v));
const moveAxes=rotateAxes,scaleAxes=axisFrame.space==="local"?axisFrame.shape:axes;
const isHot=(type,i)=>!!live&&(live.type===type||live.type===type+"Plane"||type==="scale"&&live.type==="uniform")&&(live.indices||[live.i]).includes(i);
const tint=(type,i)=>isHot(type,i)?hotColor:colors[i]+(live?"56":"");
const weight=(type,i)=>isHot(type,i)?4.2:2.5;
const add=(pt,type,i,d,rad,extra={})=>hits.push({pt,type,i,d,rad,k,b,parent,frame:axisFrame,center:p,...extra});
c.shadowBlur=2;c.shadowColor="#111b";
if(active&2){
 const rSize=size*(((active&1)||(active&4)) ? .83 : 1);
 const eye=V.norm(V.sub(engine.eye,engine.cam.target));
 const rings=rotateAxes.map((axis,i)=>{
  if(live?.type==="rotate"&&live.i===i)return {...live.ring,center:p};
  const u3=rotateAxes[(i+1)%3],v3=rotateAxes[(i+2)%3];
  return {i,center:p,radius:rSize,u:V.mul(plane(u3),rSize),v:V.mul(plane(v3),rSize),depthU:V.dot(u3,eye),depthV:V.dot(v3,eye),axis}
 });
 const sampled=rings.map(r=>({r,pts:Array.from({length:121},(_,j)=>ringPoint(r,j*Math.PI/60))}));
 // Back arcs are subdued and dashed; front arcs are solid. Keep active ring on top.
 for(const front of [false,true])for(const {r,pts} of sampled.sort((a,b)=>Number(isHot("rotate",a.r.i))-Number(isHot("rotate",b.r.i)))){
  const hot=isHot("rotate",r.i);c.globalAlpha=live&&!hot ? .24 : front ? 1 : .40;
  c.setLineDash(front||hot?[]:[4,5]);
  let segment=[];
  for(let j=0;j<120;j++){
   const t=(j+.5)*Math.PI/60,near=r.depthU*Math.cos(t)+r.depthV*Math.sin(t)>=-1e-7;
   if(near===front){if(!segment.length)segment.push(pts[j]);segment.push(pts[j+1])}
   else if(segment.length){line(c,segment,hot?hotColor:colors[r.i],hot?4.5:2.8);segment=[]}
   if(front&&near||!front&&!near){
    const ang=j*Math.PI/60,der=V.add(V.mul(r.u,-Math.sin(ang)),V.mul(r.v,Math.cos(ang)));
    if(!live)add(pts[j],"rotate",r.i,V.norm(der),12,{ring:r,theta:ang,front:near});
   }
  }
  if(segment.length)line(c,segment,hot?hotColor:colors[r.i],hot?4.5:2.8);
 }
 c.globalAlpha=1;c.setLineDash([]);
 if(live?.type==="rotate"){
  const r={...live.ring,center:p},s=live.theta,t=live.angle||0;
  let sector=[p],arc=[],n=Math.min(240,Math.max(2,Math.ceil(Math.abs(t)*24)));
  for(let j=0;j<=n;j++){const v=ringPoint(r,s+t*j/n);sector.push(v);arc.push(v)}
  polygon(c,sector,hotColor+"27",null);line(c,arc,hotColor,5);
  line(c,[p,ringPoint(r,s)],hotColor+"aa",1.3);line(c,[p,ringPoint(r,s+t)],hotColor,2);
  dot(c,ringPoint(r,s+t),5,hotColor);
 }
}
function axisInfo(frameAxes){
 return frameAxes.map((axis,i)=>{
  const world=ikScale(state.rig,axis),d=spread(world,i);
  const edge=engine.project(V.add(obj.start,V.mul(world,.1))),pxUnit=edge?Math.max(1,V.len(V.sub(edge.slice(0,2),p))*10):1;
  return {axis,d,pxUnit}
 })
}
const move=axisInfo(moveAxes),scale=axisInfo(scaleAxes);
function drawPlanes(type,info,sign){
 for(const [i,j] of [[0,1],[0,2],[1,2]]){
  const u=V.mul(info[i].d,sign),v=V.mul(info[j].d,sign);
  if(Math.abs(cross2(u,v))<.40)continue;
  const lo=.22,hi=.43,at=(a,b)=>V.add(p,V.mul(V.add(V.mul(u,a),V.mul(v,b)),size));
  const poly=[at(lo,lo),at(hi,lo),at(hi,hi),at(lo,hi)],center=at((lo+hi)/2,(lo+hi)/2);
  const hot=live?.type===type+"Plane"&&live.indices.includes(i)&&live.indices.includes(j);
  const c1=hot?hotColor:tint(type,i),c2=hot?hotColor:tint(type,j);
  polygon(c,poly,hot?hotColor+"77":live?"#17212b55":"#bbc9df35",null);
  line(c,[poly[0],poly[1],poly[2]],c1,hot?3.5:1.9);line(c,[poly[2],poly[3],poly[0]],c2,hot?3.5:1.9);
  if(!live)add(center,type+"Plane",i,u,Math.max(11,size*.18),{indices:[i,j],vectors:[info[i],info[j]],planeDirs:[u,v]});
 }
}
if(active&1)drawPlanes("move",move,1);
if(active&4)drawPlanes("scale",scale,active&1?-1:1);
for(let i=0;i<3;i++){
 if(active&1){
  const {d,axis,pxUnit}=move[i],n=[-d[1],d[0]],at=s=>V.add(p,V.mul(d,size*s)),tip=at(1.19),baseAt=at(.97),color=tint("move",i);
  line(c,[p,at(1.1)],color,weight("move",i));
  polygon(c,[tip,V.add(baseAt,V.mul(n,8)),V.add(baseAt,V.mul(n,-8))],color,null);
  for(let f of [.52,.68,.84,1,1.12])if(!live)add(at(f),"move",i,d,f>1?20:11,{axis,pxUnit})
 }
 if(active&4){
  const {d,axis}=scale[i],sign=active&1?-1:1,sd=V.mul(d,sign),box=V.add(p,V.mul(sd,size*1.04)),color=tint("scale",i);
  line(c,[p,box],color,weight("scale",i));dot(c,box,isHot("scale",i)?10:8,color,"",true);
  if(!live)add(box,"scale",i,sd,18,{axis});
 }
}
if(active&4){
 const hot=live?.type==="uniform";
 dot(c,p,hot?10:7,hot?hotColor:live?"#ffffff66":"#fff","",true);
 if(!live)add(p,"uniform",0,[.707,-.707],13,{indices:[0,1,2]});
}
if(live){
 const label=live.label||({rotate:"Rotar",move:"Mover",movePlane:"Mover",scale:"Escalar",scalePlane:"Escalar",uniform:"Escala uniforme"})[live.type]+" "+(live.indices||[live.i]).map(i=>axisNames[i]).join("");
 c.font="600 12px system-ui";let width=c.measureText(label).width+18,x=clamp(p[0]-width/2,4,Math.max(4,overlay.clientWidth-width-4)),y=clamp(p[1]-size-28,4,overlay.clientHeight-25);
 c.beginPath();c.roundRect(x,y,width,23,6);c.fillStyle="#101820ed";c.fill();c.strokeStyle=hotColor+"aa";c.lineWidth=1;c.stroke();c.fillStyle=hotColor;c.textAlign="center";c.textBaseline="middle";c.fillText(label,x+width/2,y+11.5);
}
}
$("#proj").onclick=()=>{$("#projection").value=engine.cam.projection==="persp"?"ortho":"persp";$("#projection").onchange()}
function pos(el,e){let r=el.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top]}
nav.onpointerdown=e=>{if(!engine)return;nav.setPointerCapture(e.pointerId);spin={p:pos(nav,e),a:engine.cam.yaw,b:engine.cam.pitch}}
nav.onpointermove=e=>{if(!spin)return;let [x,y]=V.sub(pos(nav,e),spin.p);engine.cam.yaw=spin.a-x*.022;engine.cam.pitch=clamp(spin.b+y*.022,-1.5707,1.5707);requestRender()}
nav.onpointerup=e=>{if(!spin)return;let p=pos(nav,e);if(V.len(V.sub(p,spin.p))<6){let v=views.slice().sort((a,b)=>V.len(V.sub(a.p,p))-V.len(V.sub(b.p,p))).find(t=>V.len(V.sub(t.p,p))<20);if(v){let {i,sign:s}=v;engine.cam.yaw=i===0?s*Math.PI/2:i===2&&s<0?Math.PI:0;engine.cam.pitch=i===1?s*1.5707:0;notify((s>0?["Derecha","Superior","Frontal"]:["Izquierda","Inferior","Trasera"])[i])}else $("#proj").click();requestRender()}spin=null}
nav.onpointercancel=()=>spin=null
window.boneHandles={
 refreshMode(){if(lastMode!==state.mode)refresh();else syncButtons()},
 hit(p,b){
  const priority=t=>t.type==="uniform"?.65:t.type.endsWith("Plane")?.77:t.type==="rotate"?t.front?1:1.22:.87;
  return hits.filter(t=>t.b===b).map(t=>({...t,dist:V.len(V.sub(p,t.pt))/t.rad})).filter(t=>t.dist<1).sort((a,b)=>(a.dist*priority(a)+(a.type==="rotate"&&!a.front?.075:0))-(b.dist*priority(b)+(b.type==="rotate"&&!b.front?.075:0)))[0]
 },
 begin(handle,p){
  dragHandle=handle;handle.label="";handle.pointerOrigin=p;
  if(handle.type==="rotate"){const r=handle.ring;handle.angle=0;handle.circular=Math.abs(cross2(r.u,r.v))/(r.radius*r.radius)>.25;handle.lastAngle=ringAngle(r,p)??handle.theta;handle.tangent=V.len(handle.d)>.1?handle.d:V.norm(V.len(r.u)>V.len(r.v)?r.u:r.v)}
  requestRender()
 },
 end(){if(dragHandle){dragHandle=null;requestRender()}},
 rotateEnabled(){return !!(effectiveFlags()&2)},
 adjust(handle,orig,delta){
  let {b,k,i,d,type,frame}=handle,indices=handle.indices||[i],t=V.dot(delta,d);if(state.mode==="pose"&&!["rotate","move","movePlane"].includes(type))return;
  const labels=indices.map(j=>axisNames[j]).join("");
  if(type==="rotate"){
   const r=handle.ring;
   if(handle.circular){const angle=ringAngle(r,V.add(handle.pointerOrigin,delta));if(angle!==null){handle.angle+=wrapAngle(angle-handle.lastAngle);handle.lastAngle=angle}}
   else handle.angle=V.dot(delta,handle.tangent)/Math.max(24,r.radius);
   const initial=M.mul(frame.base,M.rot(orig[k]||[0,0,0])),rotated=M.mul(axisRotation(r.axis,handle.angle),initial);
   b[k]=eulerFromMatrix(M.mul(mt(frame.base),rotated)).map(v=>Math.round(v*10)/10);
   const angle=Math.round(handle.angle*180/Math.PI);handle.label="Rotar "+labels+" · "+(angle>0?"+":"")+angle+"°";
  }else if(type==="move"||type==="movePlane"){
   const vals=type==="move"?[t]:solve2(...handle.planeDirs,delta)||[0,0];
   const info=type==="move"?[{axis:handle.axis,pxUnit:handle.pxUnit}]:handle.vectors;
   const fallback=Math.max(1,canvas.clientHeight*state.rig.scale/(engine.viewSpan?.()||engine.cam.distance*.82)*.32);
   const tr=info.reduce((v,u,j)=>V.add(v,V.mul(u.axis,vals[j]/Math.max(fallback,u.pxUnit||0))),[0,0,0]);
   if(state.mode==="pose"){if(!handle.poseMove)return;adjustPoseMove(state.rig,handle.poseMove,tr)}
   else {const local=M.apply(mt(frame.parent),tr);b.offset=orig.offset.map((n,j)=>clamp(n+local[j],-2.5,2.5))}
   handle.label="Mover "+labels;
  }else {
   const vals=type==="scalePlane"?solve2(...handle.planeDirs,delta)||[0,0]:[t];
   ["width","length","depth"].forEach((key,j)=>{
    let amount=type==="uniform"?t:indices.reduce((s,axis,n)=>s+(frame.space==="local"?Number(axis===j):Math.pow(V.dot(frame.shape[j],axes[axis]),2))*vals[n],0);
    b[key]=clamp(orig[key]*Math.exp(amount*.009),j===1?.06:.02,j===1?3.8:1.5)
   });
   handle.label=type==="uniform"?"Escala uniforme · XYZ":"Escalar "+labels;
  }
  $("#selectedTag").lastElementChild.textContent=b.name+" · "+handle.label;changed()
 }
}

const old=updateTag;updateTag=()=>{old();if(state.tool==="select")$("#hint").textContent=state.mode==="rig"?"Flechas para mover · Aros para girar · Cuadrados para escalar":"Mover articulaciones · IK "+(state.ik?"activada":"desactivada")+" · Aros para rotar";requestRender()};updateTag()
})()
