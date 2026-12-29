(()=>{
const nav=$("#nav3"), overlay=document.createElement("canvas"), colors=["#ff7379","#92e67a","#6aafff"],axes=[[1,0,0],[0,1,0],[0,0,1]]
overlay.id="widget";$("#viewport").append(overlay)
let hits=[],views=[],spin
function ctx(el){let w=el.clientWidth,h=el.clientHeight;el.width=w*2;el.height=h*2;let c=el.getContext("2d");c.scale(2,2);c.lineCap="round";c.lineJoin="round";return c}
function line(c,p,color,w){c.beginPath();p.forEach(([x,y])=>c.lineTo(x,y));c.strokeStyle=color;c.lineWidth=w;c.stroke()}
function dot(c,p,r,color,label="",square=false){c.beginPath();if(square)c.roundRect(p[0]-r,p[1]-r,2*r,2*r,3);else c.arc(...p,r,0,7);c.fillStyle=color;c.fill();c.strokeStyle="#121923bb";c.lineWidth=1.4;c.stroke();c.fillStyle="#101824";c.font="bold 12px sans-serif";c.textAlign="center";c.textBaseline="middle";c.fillText(label,...p)}
function plane(v){let {yaw:a,pitch:b}=engine.cam;return [V.dot(v,[Math.cos(a),0,-Math.sin(a)]),V.dot(v,[Math.sin(a)*Math.sin(b),-Math.cos(b),Math.cos(a)*Math.sin(b)])]}
function spread(v,i){let d=plane(v);return V.len(d)<.42?[[.76,.65],[-.65,-.76],[-.72,.69]][i]:V.norm(d)}
const bar=$(".stage-tools")
bar.setAttribute("role","group");bar.setAttribute("aria-label","Herramientas de huesos")
let flags=0,lastMode=null
function readFlags(mode){try{let raw=localStorage.getItem("poseracto-gizmo-"+mode)??localStorage.getItem("poseracto-gizmo"),v=raw===null?0:Number(raw);if(Number.isInteger(v)&&v>=0&&v<=7)return mode==="rig"?v:v&3}catch{}return 0}
function canMove(){
 const b=currentBone();return !!b&&(state.mode==="rig"||b.parent===null||state.ik&&!!ikChainBones(state.rig,b.id))
}
function effectiveFlags(){return state.mode==="rig"?flags:flags&(canMove()?3:2)}
function syncButtons(){
 const effective=effectiveFlags(),pose=state.mode==="pose";
 [...bar.querySelectorAll("[data-mask]")].forEach(el=>{
  const m=Number(el.dataset.mask),active=m?!!(effective&m):effective===0;
  el.hidden=pose&&m===4;el.disabled=pose&&m===1&&!canMove();el.classList.toggle("active",active);el.setAttribute("aria-pressed",String(active));
  if(m===1)el.title=pose?"Mover pelvis o manos/pies con IK":"Mover hueso";
 })
 const ikButton=$("#ikToggle");if(ikButton){ikButton.hidden=!pose;ikButton.classList.toggle("active",state.ik);ikButton.setAttribute("aria-pressed",String(state.ik));ikButton.title=state.ik?"IK activada: los pies quedan fijos al mover la pelvis":"IK desactivada: mueve la figura sin flexión automática"}
}
function refresh(){
 if(lastMode!==state.mode){lastMode=state.mode;flags=readFlags(lastMode)}
 syncButtons();hits=[];requestRender()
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
const ikButton=document.createElement("button");ikButton.id="ikToggle";ikButton.className="tool ik-toggle";ikButton.setAttribute("aria-label","Cinemática inversa (IK)");ikButton.innerHTML="<b aria-hidden='true'>⌁</b><span>IK</span>";
ikButton.onclick=()=>{if(state.mode!=="pose")return;state.ik=!state.ik;refresh();updateTag();persist();notify(state.ik?"IK activada · pies y manos con flexión automática":"IK desactivada · movimiento libre")};bar.append(ikButton);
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
let parent=engine.objects.find(t=>t.bone.id===b.parent)?.rot||M.id(),k=state.mode==="rig"?"rest":"rot",size=Math.min(88,overlay.clientWidth*.19,overlay.clientHeight*.18)
let add=(pt,type,i,d,rad,pxUnit)=>hits.push({pt,type,i,d,rad,k,b,parent,pxUnit})
c.shadowBlur=3;c.shadowColor="#111a"
if(active&2)for(let i=0;i<3;i++){
let ring=[],radius=size*(.52+i*.135)
for(let t=0;t<=100;t++){
let a=t*Math.PI/50,u=plane(M.apply(obj.rot,V.add(V.mul(axes[(i+1)%3],Math.cos(a)),V.mul(axes[(i+2)%3],Math.sin(a)))))
let pt=V.add(p,V.mul(u,radius));ring.push(pt)
}
line(c,ring,colors[i]+"ce",2.5)
for(let j=1;j<ring.length-1;j++)add(ring[j],"rotate",i,V.norm(V.sub(ring[j+1],ring[j-1])),10)
}
for(let i=0;i<3;i++){
let axis=state.mode==="pose"?axes[i]:M.apply(parent,axes[i]),d=spread(axis,i),n=[-d[1],d[0]],at=(s)=>V.add(p,V.mul(d,size*s)),tip=at(1.19),box=at(-1.04)
if(active&1){line(c,[p,at(1.1)],colors[i],2.4)
let base=at(.97);c.beginPath();c.moveTo(...tip);for(let s of [-1,1])c.lineTo(...V.add(base,V.mul(n,8*s)));c.closePath();c.fillStyle=colors[i];c.fill()
const edge=engine.project(V.add(obj.start,ikScale(state.rig,V.mul(axis,.1)))),pxUnit=edge?Math.max(1,V.len(V.sub(edge.slice(0,2),p))*10):1;
// The whole visible arrow is touchable, not just its tip.
for(let f of [.40,.58,.76,.94,1.10])add(at(f),"move",i,d,f>1?22:14,pxUnit)}
if(active&4){line(c,[p,box],colors[i],2.4);dot(c,box,8,colors[i],"",true);add(box,"scale",i,V.mul(d,-1),17)}
}
if(active&4){dot(c,p,7,"#fff","",true);add(p,"uniform",0,[.707,-.707],12)}
}
$("#proj").onclick=()=>{$("#projection").value=engine.cam.projection==="persp"?"ortho":"persp";$("#projection").onchange()}
function pos(el,e){let r=el.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top]}
nav.onpointerdown=e=>{if(!engine)return;nav.setPointerCapture(e.pointerId);spin={p:pos(nav,e),a:engine.cam.yaw,b:engine.cam.pitch}}
nav.onpointermove=e=>{if(!spin)return;let [x,y]=V.sub(pos(nav,e),spin.p);engine.cam.yaw=spin.a-x*.022;engine.cam.pitch=clamp(spin.b+y*.022,-1.5707,1.5707);requestRender()}
nav.onpointerup=e=>{if(!spin)return;let p=pos(nav,e);if(V.len(V.sub(p,spin.p))<6){let v=views.slice().sort((a,b)=>V.len(V.sub(a.p,p))-V.len(V.sub(b.p,p))).find(t=>V.len(V.sub(t.p,p))<20);if(v){let {i,sign:s}=v;engine.cam.yaw=i===0?s*Math.PI/2:i===2&&s<0?Math.PI:0;engine.cam.pitch=i===1?s*1.5707:0;notify((s>0?["Derecha","Superior","Frontal"]:["Izquierda","Inferior","Trasera"])[i])}else $("#proj").click();requestRender()}spin=null}
nav.onpointercancel=()=>spin=null
window.boneHandles={
 refreshMode(){if(lastMode!==state.mode)refresh();else syncButtons()},
 hit(p,b){return hits.filter(t=>t.b===b).map(t=>({...t,dist:V.len(V.sub(p,t.pt))/t.rad})).filter(t=>t.dist<1).sort((a,b)=>a.dist*(a.type==="move"?.8:1)-b.dist*(b.type==="move"?.8:1))[0]},
 rotateEnabled(){return !!(effectiveFlags()&2)},
 adjust(handle,orig,delta){
 let {b,k,i,d,type,parent}=handle,t=V.dot(delta,d);if(state.mode==="pose"&&type!=="rotate"&&type!=="move")return;
 if(type==="rotate"){b[k]??=[0,0,0];b[k][i]=Math.round(((orig[k]?.[i]||0)+t*.85+180)%360+360)%360-180}
else if(type==="move"&&state.mode==="pose"){
   if(!handle.poseMove)return;const fallback=Math.max(1,canvas.clientHeight*state.rig.scale/(engine.viewSpan?.()||engine.cam.distance*.82)*.32),px=Math.max(fallback,handle.pxUnit||0);
   adjustPoseMove(state.rig,handle.poseMove,V.mul(axes[i],t/px));
 }
else if(type==="move"){let u=M.apply(parent,axes[i]);u[0]*=state.rig.width;let len=Math.max(.35,V.len(plane(u)));b.offset[i]=clamp(orig.offset[i]+t*(engine.viewSpan?.()??engine.cam.distance*.82)/(canvas.clientHeight*state.rig.scale*len),-2.5,2.5)}
else ["width","length","depth"].forEach((key,j)=>{if(type==="uniform"||i===j)b[key]=clamp(orig[key]*Math.exp(t*.009),j===1?.06:.02,j===1?3.8:1.5)})
$("#selectedTag").lastElementChild.textContent=b.name+" · "+({rotate:"Girar",move:"Mover",scale:"Escalar",uniform:"Escala uniforme"})[type]+(type==="uniform"?"":" "+"XYZ"[i]);changed()
}}
const old=updateTag;updateTag=()=>{old();if(state.tool==="select")$("#hint").textContent=state.mode==="rig"?"Flechas para mover · Aros para girar · Cuadrados para escalar":"Mover pelvis y extremidades · IK "+(state.ik?"activada":"desactivada")+" · Aros para rotar";requestRender()};updateTag()
})()
