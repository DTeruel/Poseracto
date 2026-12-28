(()=>{
const nav=$("#nav3"), overlay=document.createElement("canvas"), colors=["#ff7379","#92e67a","#6aafff"],axes=[[1,0,0],[0,1,0],[0,0,1]]
overlay.id="widget";$("#viewport").append(overlay)
let hits=[],views=[],drag,spin
function ctx(el){let w=el.clientWidth,h=el.clientHeight;el.width=w*2;el.height=h*2;let c=el.getContext("2d");c.scale(2,2);c.lineCap="round";c.lineJoin="round";return c}
function line(c,p,color,w){c.beginPath();p.forEach(([x,y])=>c.lineTo(x,y));c.strokeStyle=color;c.lineWidth=w;c.stroke()}
function dot(c,p,r,color,label="",square=false){c.beginPath();if(square)c.roundRect(p[0]-r,p[1]-r,2*r,2*r,3);else c.arc(...p,r,0,7);c.fillStyle=color;c.fill();c.strokeStyle="#121923bb";c.lineWidth=1.4;c.stroke();c.fillStyle="#101824";c.font="bold 12px sans-serif";c.textAlign="center";c.textBaseline="middle";c.fillText(label,...p)}
function plane(v){let {yaw:a,pitch:b}=engine.cam;return [V.dot(v,[Math.cos(a),0,-Math.sin(a)]),V.dot(v,[Math.sin(a)*Math.sin(b),-Math.cos(b),Math.cos(a)*Math.sin(b)])]}
function spread(v,i){let d=plane(v);return V.len(d)<.42?[[.76,.65],[-.65,-.76],[-.72,.69]][i]:V.norm(d)}
window.drawWidgets=()=>{
if(state.frozen)return
let c=ctx(nav),r=nav.clientWidth/2,o=[r,r];views=[]
dot(c,o,r-1,"#141b2488")
axes.forEach((v,i)=>{let d=spread(v,i);for(let sign of [-1,1]){
let p=V.add(o,V.mul(d,sign*(r-15)));line(c,[o,p],colors[i],2);views.push({p,i,sign})}})
for(let {p,i,sign} of views)dot(c,p,sign>0?13:10,sign>0?colors[i]:"#bac5d2",(sign<0?"−":"")+"XYZ"[i])
dot(c,o,10,"#f1f5fa","",true)
$("#proj").textContent=engine.cam.projection==="ortho"?"Ortográfica":"Perspectiva"
c=ctx(overlay);hits=[]
let b=currentBone(),obj=engine.objects.find(t=>t.bone===b);if(!obj||state.tool!=="select")return
let p=engine.project(obj.start);if(!p)return;p=p.slice(0,2)
let parent=engine.objects.find(t=>t.bone.id===b.parent)?.rot||M.id(),k=state.mode==="rig"?"rest":"rot",size=Math.min(88,overlay.clientWidth*.19,overlay.clientHeight*.18)
let add=(pt,type,i,d,rad)=>hits.push({pt,type,i,d,rad,k,b,parent})
c.shadowBlur=3;c.shadowColor="#111a"
for(let i=0;i<3;i++){
let ring=[],radius=size*(.52+i*.135)
for(let t=0;t<=100;t++){
let a=t*Math.PI/50,u=plane(M.apply(obj.rot,V.add(V.mul(axes[(i+1)%3],Math.cos(a)),V.mul(axes[(i+2)%3],Math.sin(a)))))
let pt=V.add(p,V.mul(u,radius));ring.push(pt)
}
line(c,ring,colors[i]+"ce",2.5)
for(let j=1;j<ring.length-1;j++)add(ring[j],"rotate",i,V.norm(V.sub(ring[j+1],ring[j-1])),10)
}
for(let i=0;i<3;i++){
let d=spread(M.apply(parent,axes[i]),i),n=[-d[1],d[0]],at=(s)=>V.add(p,V.mul(d,size*s)),tip=at(1.19),box=at(-1.04)
line(c,[box,at(1.1)],colors[i],2.4)
let base=at(.97);c.beginPath();c.moveTo(...tip);for(let s of [-1,1])c.lineTo(...V.add(base,V.mul(n,8*s)));c.closePath();c.fillStyle=colors[i];c.fill()
dot(c,box,8,colors[i],"",true);add(box,"scale",i,V.mul(d,-1),17);add(at(1.08),"move",i,d,18)
}
dot(c,p,7,"#fff","",true);add(p,"uniform",0,[.707,-.707],12)
}
$("#proj").onclick=()=>{$("#projection").value=engine.cam.projection==="persp"?"ortho":"persp";$("#projection").onchange()}
function pos(el,e){let r=el.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top]}
nav.onpointerdown=e=>{if(!engine)return;nav.setPointerCapture(e.pointerId);spin={p:pos(nav,e),a:engine.cam.yaw,b:engine.cam.pitch}}
nav.onpointermove=e=>{if(!spin)return;let [x,y]=V.sub(pos(nav,e),spin.p);engine.cam.yaw=spin.a-x*.022;engine.cam.pitch=clamp(spin.b+y*.022,-1.5707,1.5707);requestRender()}
nav.onpointerup=e=>{if(!spin)return;let p=pos(nav,e);if(V.len(V.sub(p,spin.p))<6){let v=views.find(t=>V.len(V.sub(t.p,p))<17);if(v){let {i,sign:s}=v;engine.cam.yaw=i===0?s*Math.PI/2:i===2&&s<0?Math.PI:0;engine.cam.pitch=i===1?s*1.5707:0;notify((s>0?["Derecha","Superior","Frontal"]:["Izquierda","Inferior","Trasera"])[i])}else $("#proj").click();requestRender()}spin=null}
nav.onpointercancel=()=>spin=null
canvas.addEventListener("pointerdown",e=>{
if(state.frozen||pointers.size||drag||state.tool!=="select")return
let p=local(e),h=hits.map(t=>({...t,dist:V.len(V.sub(p,t.pt))/t.rad})).filter(t=>t.dist<1).sort((a,b)=>a.dist-b.dist)[0]
if(!h)return;e.preventDefault();canvas.setPointerCapture(e.pointerId);drag={...h,p,id:e.pointerId,orig:clone(h.b)}
},true)
canvas.addEventListener("pointermove",e=>{
if(!drag||drag.id!==e.pointerId)return
let {b,orig,k,i,d,type,p,parent}=drag,delta=V.sub(local(e),p),t=V.dot(delta,d)
if(!drag.started){if(V.len(delta)<3)return;history();drag.started=true}
if(type==="rotate"){b[k]??=[0,0,0];b[k][i]=Math.round(((orig[k]?.[i]||0)+t*.85+180)%360+360)%360-180}
else if(type==="move"){let u=M.apply(parent,axes[i]);u[0]*=state.rig.width;let len=Math.max(.35,V.len(plane(u)));b.offset[i]=clamp(orig.offset[i]+t*engine.cam.distance*.82/(canvas.clientHeight*state.rig.scale*len),-2.5,2.5)}
else ["width","length","depth"].forEach((key,j)=>{if(type==="uniform"||i===j)b[key]=clamp(orig[key]*Math.exp(t*.009),j===1?.06:.02,j===1?3.8:1.5)})
$("#selectedTag").lastElementChild.textContent=b.name+" · "+({rotate:"Girar",move:"Mover",scale:"Escalar",uniform:"Escala uniforme"})[type]+(type==="uniform"?"":" "+"XYZ"[i]);changed()
})
for(let event of ["pointerup","pointercancel","lostpointercapture"])canvas.addEventListener(event,e=>{if(drag?.id===e.pointerId){if(!drag.started){let id=engine.pick(...drag.p);if(id)selectBone(id)}drag=null;renderBoneControls();updateTag();persist()}})
const old=updateTag;updateTag=()=>{old();if(state.tool==="select")$("#hint").textContent="Flechas para mover · Aros para girar · Cuadrados para escalar";requestRender()};updateTag()
})()
