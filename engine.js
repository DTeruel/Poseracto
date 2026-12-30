"use strict";
const V={
add:(a,b)=>a.map((x,i)=>x+b[i]),sub:(a,b)=>a.map((x,i)=>x-b[i]),mul:(a,s)=>a.map(x=>x*s),dot:(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0),cross:(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],len:a=>Math.hypot(...a),norm:a=>{const l=Math.hypot(...a)||1;return a.map(x=>x/l)},mix:(a,b,t)=>a.map((x,i)=>x+(b[i]-x)*t)
};
const M={
id:()=>[1,0,0,0,1,0,0,0,1],
apply:(m,v)=>[m[0]*v[0]+m[3]*v[1]+m[6]*v[2],m[1]*v[0]+m[4]*v[1]+m[7]*v[2],m[2]*v[0]+m[5]*v[1]+m[8]*v[2]],
mul:(a,b)=>[...M.apply(a,b.slice(0,3)),...M.apply(a,b.slice(3,6)),...M.apply(a,b.slice(6,9))],
rot:(r)=>{let [x,y,z]=r.map(n=>n*Math.PI/180),cx=Math.cos(x),sx=Math.sin(x),cy=Math.cos(y),sy=Math.sin(y),cz=Math.cos(z),sz=Math.sin(z);return M.mul(M.mul([cz,sz,0,-sz,cz,0,0,0,1],[cy,0,-sy,0,1,0,sy,0,cy]),[1,0,0,0,cx,sx,0,-sx,cx])}
};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const ikZero=[0,0,0];
const poseOffset=rig=>Array.isArray(rig.poseOffset)&&rig.poseOffset.length===3&&rig.poseOffset.every(Number.isFinite)?rig.poseOffset:ikZero;
const col=h=>[parseInt(h.slice(1,3),16)/255,parseInt(h.slice(3,5),16)/255,parseInt(h.slice(5,7),16)/255];
const mat4mult=(a,b)=>{let o=Array(16).fill(0);for(let c=0;c<4;c++)for(let r=0;r<4;r++)for(let k=0;k<4;k++)o[c*4+r]+=a[k*4+r]*b[c*4+k];return o};
const transform4=(m,v)=>[0,1,2,3].map(r=>m[r]*v[0]+m[4+r]*v[1]+m[8+r]*v[2]+m[12+r]*v[3]);
function lookAt(eye,target){const z=V.norm(V.sub(eye,target)),x=V.norm(V.cross([0,1,0],z)),y=V.cross(z,x);return [x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-V.dot(x,eye),-V.dot(y,eye),-V.dot(z,eye),1]}
function cameraFov(value){return typeof value==="number"&&Number.isFinite(value)?clamp(Math.round(value),15,100):45}
function persp(fov,aspect,n,f){const s=1/Math.tan(fov/2);return [s/aspect,0,0,0,0,s,0,0,0,0,(f+n)/(n-f),-1,0,0,2*f*n/(n-f),0]}
function ortho(w,h,n,f){return [2/w,0,0,0,0,2/h,0,0,0,0,-2/(f-n),0,0,0,-(f+n)/(f-n),1]}
function basisAlong(dir,rot){let y=V.norm(dir),ref=V.norm(M.apply(rot,[0,0,1]));if(Math.abs(V.dot(ref,y))>.94)ref=M.apply(rot,[1,0,0]);let x=V.norm(V.cross(y,ref)),z=V.norm(V.cross(x,y));return [x,y,z]}
function computeRig(rig,neutral=false){const out={},order=[];const byId=new Map(rig.bones.map(b=>[b.id,b]));let visiting=new Set();function solve(b){if(out[b.id])return out[b.id];if(visiting.has(b.id))return null;visiting.add(b.id);const parent=byId.has(b.parent)?solve(byId.get(b.parent)):null;let prev=parent?.rot||M.id(),rot=M.mul(prev,M.mul(M.rot(b.rest||[0,0,0]),M.rot(neutral?[0,0,0]:(b.rot||[0,0,0]))));let scale=rig.scale||1;let start=V.add(parent?parent.end:V.add([0,rig.rootHeight||2.43,0],neutral?ikZero:poseOffset(rig)),M.apply(prev,b.offset||[0,0,0]));let dir=V.norm(M.apply(rot,b.dir||[0,1,0]));let end=V.add(start,V.mul(dir,b.length));let o={bone:b,start,end,rot,dir};out[b.id]=o;order.push(o);visiting.delete(b.id);return o}rig.bones.forEach(solve);let s=rig.scale||1;let width=rig.width||1;for(let o of order){for(let k of ["start","end"]){o[k]=o[k].map((n,i)=>n*s*(i===0?width:1));}o.dir=V.norm(V.sub(o.end,o.start));}return order}

// Two-link inverse kinematics, expressed in unscaled rig coordinates.
// Solving before the global width/height scale keeps every segment length
// intact even on disproportionately stylised characters.
const mt=m=>[m[0],m[3],m[6],m[1],m[4],m[7],m[2],m[5],m[8]];
function eulerFromMatrix(m){
 const y=Math.asin(clamp(-m[2],-1,1)),singular=Math.abs(Math.cos(y))<1e-7;
 return [singular?0:Math.atan2(m[5],m[8]),y,singular?Math.atan2(-m[3],m[4]):Math.atan2(m[1],m[0])].map(a=>a*180/Math.PI)
}
function alignDirections(before,after){
 const a=V.norm(before),b=V.norm(after),c=clamp(V.dot(a,b),-1,1),cross=V.cross(a,b),s=V.len(cross);
 if(s<1e-8&&c>0)return M.id();
 const k=s>1e-8?V.mul(cross,1/s):V.norm(V.cross(a,Math.abs(a[0])<.8?[1,0,0]:[0,1,0]));
 const sin=s>1e-8?s:0,cos=s>1e-8?c:-1;
 return [[1,0,0],[0,1,0],[0,0,1]].flatMap(v=>V.add(V.add(V.mul(v,cos),V.mul(V.cross(k,v),sin)),V.mul(k,V.dot(k,v)*(1-cos))))
}
function ikUnscale(rig,p){const s=rig.scale||1;return p.map((v,i)=>v/(s*(i===0?rig.width||1:1)))}
function ikScale(rig,p){const s=rig.scale||1;return p.map((v,i)=>v*s*(i===0?rig.width||1:1))}
function ikReject(v,axis){return V.sub(v,V.mul(axis,V.dot(v,axis)))}
function ikChainBones(rig,id){
 const m=new Map(rig.bones.map(b=>[b.id,b])),end=m.get(id),lower=m.get(end?.parent),upper=m.get(lower?.parent);
 if(!upper||!lower||!end)return null;
 if(end.kind==="foot"&&lower.kind==="shin"&&upper.kind==="thigh"||end.kind==="hand"&&lower.kind==="forearm"&&upper.kind==="upperarm")return {upper,lower,end};
 return null
}
function captureIKChain(rig,id,objects=computeRig(rig)){
 const bones=ikChainBones(rig,id);if(!bones)return null;
 const {upper,lower,end}=bones,m=new Map(objects.map(o=>[o.bone.id,o])),a=m.get(upper.id),b=m.get(lower.id),c=m.get(end.id);if(!a||!b||!c)return null;
 const v1=V.add(V.mul(V.norm(upper.dir),upper.length),lower.offset||ikZero),v2=V.add(V.mul(V.norm(lower.dir),lower.length),end.offset||ikZero),l1=V.len(v1),l2=V.len(v2);if(Math.min(l1,l2)<.01)return null;
 const H=ikUnscale(rig,a.start),K=ikUnscale(rig,b.start),T=ikUnscale(rig,c.start),axis=V.norm(V.sub(T,H)),bend=ikReject(V.sub(K,H),axis);
 const parent=m.get(upper.parent)?.rot||M.id(),forward=M.apply(parent,end.kind==="foot"?[0,0,1]:[upper.id.endsWith("L")?-.28:.28,0,-1]);
 // Neutral knees have a small sideways angle. Prefer a forward bend for
 // an almost straight leg; retain the existing bend plane in a posed limb.
 let pole=V.len(bend)>Math.min(l1,l2)*.14?V.norm(bend):V.norm(ikReject(forward,axis));
 if(V.len(pole)<.1)pole=V.norm(ikReject(Math.abs(axis[0])<.8?[1,0,0]:[0,1,0],axis));
 return {upper:upper.id,lower:lower.id,end:id,kind:end.kind,v1,v2,l1,l2,H,K,T,pole,upperRot:a.rot.slice(),lowerRot:b.rot.slice(),endRot:c.rot.slice(),
  originals:[...([upper,lower,end].map(b=>[b.id,(b.rot||ikZero).slice()]))]};
}
function setIKWorldRotation(rig,bone,world,parent){
 const local=M.mul(mt(M.rot(bone.rest||ikZero)),M.mul(mt(parent||M.id()),world));
 bone.rot=eulerFromMatrix(local);
}
function solveIKChain(rig,chain,target){
 const m=new Map(rig.bones.map(b=>[b.id,b])),upper=m.get(chain.upper),lower=m.get(chain.lower),end=m.get(chain.end);if(!upper||!lower||!end)return false;
 const o=new Map(computeRig(rig).map(o=>[o.bone.id,o])),H=ikUnscale(rig,o.get(upper.id).start),raw=V.sub(target,H),dist=V.len(raw),u=dist>1e-7?V.mul(raw,1/dist):V.norm(V.sub(chain.T,chain.H));
 if(V.len(u)<.1)return false;
 const eps=1e-5,d=clamp(dist,Math.abs(chain.l1-chain.l2)+eps,chain.l1+chain.l2-eps),along=(chain.l1*chain.l1-chain.l2*chain.l2+d*d)/(2*d),height=Math.sqrt(Math.max(0,chain.l1*chain.l1-along*along));
 let pole=V.norm(ikReject(chain.pole,u));if(V.len(pole)<.1)pole=V.norm(ikReject(Math.abs(u[2])<.8?[0,0,1]:[1,0,0],u));
 const K=V.add(H,V.add(V.mul(u,along),V.mul(pole,height))),T=V.add(H,V.mul(u,d));
 const R1=M.mul(alignDirections(M.apply(chain.upperRot,chain.v1),V.sub(K,H)),chain.upperRot);
 const R2=M.mul(alignDirections(M.apply(chain.lowerRot,chain.v2),V.sub(T,K)),chain.lowerRot);
 setIKWorldRotation(rig,upper,R1,o.get(upper.parent)?.rot||M.id());
 setIKWorldRotation(rig,lower,R2,R1);
 // Keep the hand/foot orientation stable while the two links change.
 setIKWorldRotation(rig,end,chain.endRot,R2);
 return true
}
function capturePoseMove(rig,boneId,enabled){
 const b=rig.bones.find(x=>x.id===boneId);if(!b)return null;
 const objects=computeRig(rig),offset=poseOffset(rig).slice();
 if(b.parent===null){
  const chains=enabled?rig.bones.filter(x=>x.kind==="foot").map(x=>captureIKChain(rig,x.id,objects)).filter(Boolean):[];
  return {type:"root",id:boneId,offset,chains}
 }
 const chain=enabled?captureIKChain(rig,boneId,objects):null;
 if(chain)return {type:"endpoint",id:boneId,offset,chains:[chain]};
 // Elbows and knees control the bend plane when IK is enabled.
 if(enabled&&(b.kind==="shin"||b.kind==="forearm")){
  const endpoint=rig.bones.find(x=>x.parent===b.id&&ikChainBones(rig,x.id)?.lower.id===b.id);
  const c=endpoint&&captureIKChain(rig,endpoint.id,objects);
  if(c)return {type:"pole",id:boneId,offset,chains:[c]};
 }
 // For any other child joint, move it on the sphere of its parent limb.
 // This is a forward-kinematic rotation, never an anatomy/rest-offset edit.
 const parent=objects.find(o=>o.bone.id===b.parent),obj=objects.find(o=>o.bone.id===boneId);
 if(!parent||!obj)return null;
 const H=ikUnscale(rig,parent.start),T=ikUnscale(rig,obj.start);
 return {type:"joint",id:boneId,offset,chains:[],parent:parent.bone.id,H,T,world:parent.rot.slice(),original:(parent.bone.rot||ikZero).slice()};
}
function resetIKRotations(rig,chains){for(const c of chains)for(const [id,rot] of c.originals){const b=rig.bones.find(x=>x.id===id);if(b)b.rot=rot.slice()}}
function rootMoveFraction(chains,delta){
 if(!chains.length)return 1;
 const valid=t=>chains.every(c=>{
  const hip=V.add(c.H,V.mul(delta,t)),d=V.len(V.sub(c.T,hip)),baseline=c.H[1]-c.T[1],minHeight=Math.min(baseline,Math.max(.09,.10*(c.l1+c.l2)));
  return d<=c.l1+c.l2+1e-6&&d>=Math.abs(c.l1-c.l2)+1e-6&&(c.kind!=="foot"||hip[1]-c.T[1]>=minHeight-1e-6)
 });
 // Limit travel before the planted feet would be pulled off the floor.
 // Search from the original pose, so drag reversals never accumulate drift.
 if(valid(1))return 1;let lo=0,hi=1;for(let i=0;i<24;i++){let mid=(lo+hi)/2;if(valid(mid))lo=mid;else hi=mid}return lo
}
function adjustPoseMove(rig,move,delta){
 if(!move||!delta.every(Number.isFinite))return false;
 resetIKRotations(rig,move.chains);
 if(move.type==="root"){
  delta=V.sub(V.add(move.offset,delta).map(v=>clamp(v,-20,20)),move.offset);
  let f=rootMoveFraction(move.chains,delta),d=V.mul(delta,f);rig.poseOffset=V.add(move.offset,d);
  if(V.len(d)>1e-7)for(const c of move.chains)solveIKChain(rig,c,c.T);
 }else if(move.type==="endpoint"){
  const c=move.chains[0];if(V.len(delta)>1e-7)solveIKChain(rig,c,V.add(c.T,delta))
 }else if(move.type==="pole"){
  const c=move.chains[0],axis=V.norm(V.sub(c.T,c.H));
  if(V.len(delta)>1e-7){
   const desired=V.add(c.K,delta),pole=ikReject(V.sub(desired,c.H),axis);
   if(V.len(pole)>1e-6)solveIKChain(rig,{...c,pole:V.norm(pole)},c.T)
  }
 }else if(move.type==="joint"){
  const parent=rig.bones.find(b=>b.id===move.parent);if(!parent)return false;
  parent.rot=move.original.slice();
  const from=V.sub(move.T,move.H),to=V.add(from,delta);
  if(V.len(delta)>1e-7&&V.len(from)>1e-7&&V.len(to)>1e-7){
   const gp=computeRig(rig).find(o=>o.bone.id===parent.parent);
   const world=M.mul(alignDirections(from,to),move.world);
   setIKWorldRotation(rig,parent,world,gp?.rot||M.id())
  }
 }
 return true
}
function groundHeight(rig){const pts=computeRig(rig,true).flatMap(o=>[o.start[1],o.end[1]]);return Math.min(0,Math.min(...pts)-.055)}
// Original smooth procedural sculpt profiles. The cross sections use
// a round cap envelope and broad, continuously differentiable volume
// changes rather than stretched primitives or stacked muscle spheres.
// [cross-section roundness, cap exponent, lateral profile, depth profile,
// front/back centerline shift]; each profile is evaluated along the bone.
const bell=(y,c,w)=>Math.exp(-Math.pow((y-c)/w,2));
const FORMS={
 animalTrunk:[2.38,.26,y=>.96+.07*y-.05*bell(y,-.8,.34),y=>.96+.04*y,y=>0],
 animalSkull:[2.30,.30,y=>1-.20*y,y=>.94-.22*y,y=>0],
 muzzle:[2.85,.25,y=>.88-.14*y,y=>.93-.10*y,y=>0],
 animalEar:[2.22,.30,y=>.92-.47*y,y=>.91-.28*y,y=>0],
 animalTail:[2.10,.33,y=>.82-.44*y,y=>.82-.44*y,y=>0],
 animalUpper:[2.18,.27,y=>.97-.35*y+.08*bell(y,-.30,.55),y=>.93-.29*y,y=>0],
 animalLower:[2.21,.26,y=>.80-.38*y,y=>.82-.36*y,y=>0],
 hoof:[3.35,.20,y=>.91+.13*y,y=>.95+.08*y,y=>0],
 spiderBody:[2.12,.34,y=>1-.06*y,y=>1-.08*y,y=>0],
 spiderLeg:[2.0,.29,y=>.82-.32*y,y=>.86-.30*y,y=>0],
 torso:[2.50,.30,y=>.83+.24*y+.18*bell(y,.46,.54),y=>.96+.06*y-.12*bell(y,.87,.27),y=>.018+.018*bell(y,-.25,.68)],
 torsoFeminine:[2.43,.30,y=>.78+.25*y+.18*bell(y,.45,.54),y=>.95+.045*y-.12*bell(y,.87,.27),y=>.018+.035*bell(y,-.18,.7)],
 waist:[2.34,.23,y=>.92-.18*bell(y,.08,.42)+.19*bell(y,-.53,.39)+.16*bell(y,.59,.37),y=>.96-.10*bell(y,0,.62),y=>.02*bell(y,-.45,.65)],
 pelvis:[2.45,.33,y=>.96+.26*y-.09*bell(y,-.70,.30),y=>.96+.07*y-.05*bell(y,.72,.48),y=>-.055*bell(y,.03,.72)+.035*bell(y,-.72,.35)],
 head:[2.32,.34,y=>.96+.14*y-.07*bell(y,-.72,.43),y=>.99+.09*y-.055*bell(y,-.80,.36),y=>.055-.11*y-.035*bell(y,.38,.55)],
 shoulder:[2.14,.36,y=>1-.10*y,y=>.98-.08*y,y=>0],
 arm:[2.20,.32,y=>.93-.29*y+.08*bell(y,-.36,.52),y=>.91-.28*y+.095*bell(y,-.35,.55),y=>.028*bell(y,-.28,.6)],
 forearm:[2.14,.32,y=>.82-.36*y+.17*bell(y,-.44,.50),y=>.86-.32*y+.13*bell(y,-.38,.50),y=>-.045*bell(y,-.40,.73)],
 thigh:[2.25,.30,y=>.93-.29*y+.09*bell(y,-.50,.55),y=>.95-.28*y+.07*bell(y,-.46,.60),y=>-.035*bell(y,-.38,.62)+.025*bell(y,.62,.40)],
 shin:[2.13,.32,y=>.77-.35*y+.21*bell(y,-.39,.52),y=>.75-.36*y+.22*bell(y,-.42,.51),y=>-.15*bell(y,-.38,.62)],
 hand:[2.59,.30,y=>.93+.04*y+.08*bell(y,.06,.65),y=>.94-.12*y,y=>0],
 finger:[2.04,.38,y=>.94-.12*y,y=>.98-.15*y,y=>.05*bell(y,.48,.54)],
 neck:[2.13,.24,y=>.88-.06*y+.08*bell(y,-.64,.42),y=>.94-.05*y,y=>0],
 foot:[2.55,.29,y=>.83+.23*y+.15*bell(y,.49,.42),y=>.87-.34*y+.13*bell(y,-.4,.6),y=>.08+.11*y-.055*bell(y,-.25,.5)],
 generic:[2.20,.33,y=>.96-.10*y,y=>.96-.10*y,y=>0]
};
// Simple matte mannequin materials. Articulations are a darker tone,
 // not separate muscles. Palette and joint dimensions remain rig-independent.
function mannequinPalette(rig){
 const color=/^#[0-9a-f]{6}$/i.test(rig.color||"")?rig.color:"#ded9ce";
 const body=col(color);
 // Same pigment, distinct material value: rounded joints read separately from the limb forms.
 return {body,joint:V.mul(body,.63),connector:V.mul(body,.74),detail:V.mul(body,.94)};
}
function jointSize(b){return Number.isFinite(b.jointScale)?clamp(b.jointScale,.75,1.65):1}
function jointRadius(kind,width,depth,size=1){
 const factor=kind==="upperarm"?.94:kind==="forearm"?.90:kind==="shin"?.92:0;
 return factor*Math.min(width,depth)*size;
}
function formPoint(profile,t,theta){
 const [q,p,wx,wz,offset]=FORMS[profile]||FORMS.generic,y=clamp(Math.cos(t),-1,1),cc=Math.cos(theta),ss=Math.sin(theta),pow=v=>Math.sign(v)*Math.pow(Math.abs(v),2/q);
 const envelope=Math.pow(Math.max(0,1-y*y),p),rx=envelope*wx(y),rz=envelope*wz(y),shift=offset(y);
 let x=rx*pow(cc),z=shift+rz*pow(ss);
 // A gently flattened facial plane and integrated chest volumes; no
 // separate bust spheres or facial details. Continuous all-around geometry.
 if(profile==="head"&&ss>0){
  const plane=.93-.12*bell(y,-.40,.38);
  z=shift+rz*(pow(ss)*.86+Math.min(pow(ss),plane)*.14);
 }
 if(profile==="torsoFeminine"&&ss>0){
  const b=bell(y,.02,.50)*bell(Math.abs(cc),.42,.34);
  z+=rz*.31*b*Math.pow(ss,1.4);
 }
 if(profile==="foot")z=Math.min(z,.65);
 let py=y;if(profile==="pelvis")py-=.10*envelope*Math.max(0,ss)*bell(y,-.40,.55)*(1-Math.abs(cc));if(profile==="torso"||profile==="torsoFeminine")py-=.14*envelope*Math.pow(Math.abs(cc),1.5)*bell(y,.63,.40);
 return [x,py,z]
}
function convexHull(points){const p=points.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);if(p.length<=3)return p;const cross=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]);let l=[],u=[];for(let x of p){while(l.length>1&&cross(l[l.length-2],l[l.length-1],x)<=0)l.pop();l.push(x)}for(let i=p.length-1;i>=0;i--){let x=p[i];while(u.length>1&&cross(u[u.length-2],u[u.length-1],x)<=0)u.pop();u.push(x)}l.pop();u.pop();return l.concat(u)}
// The look of a drawing reference is independent from its rig and its pose.
const VISUAL_STYLES={
 studio:{label:"Estudio mate",ambient:.43,key:.53,fill:.16,bounce:.08,rim:.085,spec:.055,mode:0},
 soft:{label:"Luz suave",ambient:.67,key:.39,fill:.17,bounce:.08,rim:.045,spec:.025,mode:0},
 dramatic:{label:"Claroscuro",ambient:.13,key:.95,fill:.055,bounce:.03,rim:.13,spec:.075,mode:0},
 toon:{label:"Cómic · cel shading",ambient:.37,key:.66,fill:.05,bounce:0,rim:0,spec:0,mode:1},
 outline:{label:"Dibujo · contorno",ambient:.73,key:.29,fill:.025,bounce:0,rim:0,spec:0,mode:2},
 flat:{label:"Color plano",ambient:1,key:0,fill:0,bounce:0,rim:0,spec:0,mode:3},
 silhouette:{label:"Silueta",ambient:1,key:0,fill:0,bounce:0,rim:0,spec:0,mode:4}
};
const DEFAULT_APPEARANCE={preset:"studio",azimuth:-31,elevation:41,intensity:1,ambient:1,lightColor:"#ffffff",lightSpace:"world",shadow:"auto",shadowOpacity:.40};
function normalizeAppearance(value){
 const v=value&&typeof value==="object"?value:{},n=(k,min,max)=>typeof v[k]==="number"&&Number.isFinite(v[k])?clamp(v[k],min,max):DEFAULT_APPEARANCE[k];
 return {preset:Object.hasOwn(VISUAL_STYLES,v.preset)?v.preset:"studio",azimuth:n("azimuth",-180,180),elevation:n("elevation",15,85),intensity:n("intensity",.25,2),ambient:n("ambient",0,1.5),lightColor:/^#[0-9a-f]{6}$/i.test(v.lightColor||"")?v.lightColor:"#ffffff",lightSpace:v.lightSpace==="camera"?"camera":"world",shadow:["auto","contact","cast","none"].includes(v.shadow)?v.shadow:"auto",shadowOpacity:n("shadowOpacity",0,.85)}
}
function lightingFor(opts,cam){
 const look=normalizeAppearance(opts.appearance),style=VISUAL_STYLES[look.preset],a=look.azimuth*Math.PI/180,b=look.elevation*Math.PI/180;
 let direction=[Math.sin(a)*Math.cos(b),Math.sin(b),Math.cos(a)*Math.cos(b)];
 if(look.lightSpace==="camera"){
  const right=[Math.cos(cam.yaw),0,-Math.sin(cam.yaw)],toward=[Math.sin(cam.yaw)*Math.cos(cam.pitch),Math.sin(cam.pitch),Math.cos(cam.yaw)*Math.cos(cam.pitch)],up=V.norm(V.cross(toward,right));
  direction=V.norm(V.add(V.mul(right,direction[0]),V.add(V.mul(up,direction[1]),V.mul(toward,direction[2]))))
 }
 return {look,style,direction,tint:col(look.lightColor)}
}
function shadowKind(opts,lighting){
 if(opts.shadow===false||lighting.look.shadow==="none"||lighting.look.shadowOpacity<=0)return "none";
 if(opts.transparent&&opts.shadow!==true)return "none";
 const kind=lighting.look.shadow==="auto"?(opts.grid||opts.shadow===true?"contact":"none"):lighting.look.shadow;
 return kind==="cast"&&lighting.direction[1]<.14?"contact":kind
}
function projectShadow(p,direction,floor){const h=Math.max(0,p[1]-floor)/Math.max(direction[1],.14);return [p[0]-direction[0]*h,floor+.003,p[2]-direction[2]*h]}
function contactShadowData(rig,objects,floor){
 const scale=rig.scale||1,near=objects.flatMap(o=>[o.start,o.end]).filter(p=>p[1]-floor<.40*scale);
 const points=near.length?near:objects.flatMap(o=>[o.start,o.end]);
 if(!points.length)return {center:[0,floor-.006,0],width:scale*.65,depth:scale*.43,alpha:.35};
 const xx=points.map(p=>p[0]),zz=points.map(p=>p[2]),minx=Math.min(...xx),maxx=Math.max(...xx),minz=Math.min(...zz),maxz=Math.max(...zz),low=Math.min(...objects.flatMap(o=>[o.start[1],o.end[1]]));
 return {center:[(minx+maxx)/2,floor-.006,(minz+maxz)/2],width:Math.max(.36*scale,(maxx-minx)/2+.24*scale),depth:Math.max(.27*scale,(maxz-minz)/2+.22*scale),alpha:clamp(1-Math.max(0,low-floor)/(2*scale),.25,1)}
}
class PoseEngine{
constructor(canvas){this.canvas=canvas;this.gl=canvas.getContext("webgl",{antialias:true,alpha:true,preserveDrawingBuffer:true,premultipliedAlpha:false,stencil:true});if(!this.gl)throw Error("WebGL no disponible");const gl=this.gl;this.mesh=this.sphere();this.meshes={};this.lineBuffer=gl.createBuffer();this.program=this.makeProgram(
'attribute vec3 aPos; attribute vec3 aNormal; uniform mat4 uModel; uniform mat4 uVP; uniform mat3 uNormal; uniform mediump float uShadowPass; uniform mediump vec3 uLight; uniform float uFloor; varying mediump vec3 vNorm; varying mediump vec3 vWorld; void main(){vec4 w=uModel*vec4(aPos,1.0); if(uShadowPass>0.5){float h=max(w.y-uFloor,0.0)/max(uLight.y,0.14); w.xz-=uLight.xz*h; w.y=uFloor+0.003;} vWorld=w.xyz; vNorm=normalize(uNormal*aNormal); gl_Position=uVP*w;}',
'precision mediump float; varying vec3 vNorm; varying vec3 vWorld; uniform vec3 uColor; uniform vec3 uEye; uniform float uAlpha; uniform float uFlat; uniform vec3 uLight; uniform vec3 uTint; uniform vec4 uLighting; uniform vec2 uHighlights; uniform float uLook; uniform float uShadowPass; uniform float uShadowAlpha; void main(){if(uShadowPass>0.5){gl_FragColor=vec4(0.012,0.016,0.022,uShadowAlpha);return;} if(uFlat>0.5){gl_FragColor=vec4(uColor,uAlpha);return;} vec3 n=normalize(vNorm);vec3 e=normalize(uEye-vWorld);vec3 light=normalize(uLight);float nd=max(dot(n,light),0.0);float fill=max(dot(n,normalize(vec3(4.,2.,-3.))),0.0);float rim=pow(1.0-max(dot(n,e),0.0),2.2);float spec=pow(max(dot(n,normalize(light+e)),0.0),30.0);float bounce=max(dot(n,normalize(vec3(-1.,-2.,1.))),0.0);float d=uLook>0.5&&uLook<1.5?(nd<0.24?0.0:nd<0.62?0.48:1.0):nd;vec3 c=uColor*(uLighting.x+uLighting.y*d*uTint+uLighting.z*fill+uLighting.w*bounce)+vec3(1.,1.16,1.40)*uHighlights.x*rim+vec3(uHighlights.y)*spec*uTint;if(uLook>1.5&&uLook<2.5){float edge=1.0-smoothstep(0.08,0.25,abs(dot(n,e)));vec3 paper=mix(vec3(0.96,0.95,0.92),uColor,0.21);c=mix(paper*(0.78+0.22*d),vec3(0.065,0.08,0.09),edge);}else if(uLook>2.5){c=uColor;} gl_FragColor=vec4(clamp(c,0.,1.),uAlpha);}'
);this.loc={};["aPos","aNormal"].forEach(n=>this.loc[n]=gl.getAttribLocation(this.program,n));["uModel","uVP","uNormal","uColor","uEye","uAlpha","uFlat","uLight","uTint","uLighting","uHighlights","uLook","uShadowPass","uShadowAlpha","uFloor"].forEach(n=>this.loc[n]=gl.getUniformLocation(this.program,n));this.cam={yaw:.25,pitch:.10,distance:8.5,target:[0,2.4,0],projection:"persp",fov:45};this.objects=[];this.last=null;gl.enable(gl.DEPTH_TEST);gl.disable(gl.CULL_FACE);gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE_MINUS_SRC_ALPHA);this.hasStencil=!!gl.getContextAttributes()?.stencil}
makeProgram(v,f){let g=this.gl;let compile=(type,src)=>{let s=g.createShader(type);g.shaderSource(s,src);g.compileShader(s);if(!g.getShaderParameter(s,g.COMPILE_STATUS))throw Error(g.getShaderInfoLog(s));return s};let p=g.createProgram();g.attachShader(p,compile(g.VERTEX_SHADER,v));g.attachShader(p,compile(g.FRAGMENT_SHADER,f));g.linkProgram(p);if(!g.getProgramParameter(p,g.LINK_STATUS))throw Error(g.getProgramInfoLog(p));return p}
sphere(){let g=this.gl,a=[],ind=[],rows=20,cols=28;for(let i=0;i<=rows;i++){let p=i*Math.PI/rows;for(let j=0;j<=cols;j++){let t=j*2*Math.PI/cols;let x=Math.sin(p)*Math.cos(t),y=Math.cos(p),z=Math.sin(p)*Math.sin(t);a.push(x,y,z,x,y,z)}}for(let i=0;i<rows;i++)for(let j=0;j<cols;j++){let p=i*(cols+1)+j,q=p+cols+1;ind.push(p,q,p+1,q,q+1,p+1)}let vb=g.createBuffer(),ib=g.createBuffer();g.bindBuffer(g.ARRAY_BUFFER,vb);g.bufferData(g.ARRAY_BUFFER,new Float32Array(a),g.STATIC_DRAW);g.bindBuffer(g.ELEMENT_ARRAY_BUFFER,ib);g.bufferData(g.ELEMENT_ARRAY_BUFFER,new Uint16Array(ind),g.STATIC_DRAW);return {vb,ib,count:ind.length}}
formMesh(profile){if(this.meshes[profile])return this.meshes[profile];let g=this.gl,a=[],ind=[],rows=30,cols=40;for(let i=0;i<=rows;i++){let p=i*Math.PI/rows;for(let j=0;j<=cols;j++){let t=j*2*Math.PI/cols,pt=formPoint(profile,p,t),n;if(i===0)n=[0,1,0];else if(i===rows)n=[0,-1,0];else {let dp=V.sub(formPoint(profile,p+.001,t),formPoint(profile,p-.001,t)),dt=V.sub(formPoint(profile,p,t+.001),formPoint(profile,p,t-.001));n=V.norm(V.cross(dt,dp))}a.push(...pt,...n)}}for(let i=0;i<rows;i++)for(let j=0;j<cols;j++){let p=i*(cols+1)+j,q=p+cols+1;ind.push(p,q,p+1,q,q+1,p+1)}let vb=g.createBuffer(),ib=g.createBuffer();g.bindBuffer(g.ARRAY_BUFFER,vb);g.bufferData(g.ARRAY_BUFFER,new Float32Array(a),g.STATIC_DRAW);g.bindBuffer(g.ELEMENT_ARRAY_BUFFER,ib);g.bufferData(g.ELEMENT_ARRAY_BUFFER,new Uint16Array(ind),g.STATIC_DRAW);return this.meshes[profile]={vb,ib,count:ind.length}}
form(center,axes,size,color,profile){let old=this.mesh;this.mesh=this.formMesh(profile);this.bindMesh();this.ellipsoid(center,axes,size,color);this.mesh=old;this.bindMesh()}
resize(w,h){if(w&&h){this.canvas.width=w;this.canvas.height=h;return}const el=this.canvas.getBoundingClientRect(),d=Math.min(window.devicePixelRatio||1,2);let x=Math.max(1,Math.round(el.width*d)),y=Math.max(1,Math.round(el.height*d));if(this.canvas.width!==x||this.canvas.height!==y){this.canvas.width=x;this.canvas.height=y}}
resetCamera(rig,neutral=false){const pts=computeRig(rig,neutral).flatMap(o=>[o.start,o.end]);const min=[0,1,2].map(i=>Math.min(...pts.map(p=>p[i]))),max=[0,1,2].map(i=>Math.max(...pts.map(p=>p[i])));const center=V.mix(min,max,.5),height=Math.max(max[1]-min[1],max[0]-min[0],max[2]-min[2]);this.cam.target=center;const aspect=Math.max(.15,this.canvas.clientWidth/Math.max(1,this.canvas.clientHeight));const framing=Math.max(1,.72/aspect);const factor=this.cam.projection==="ortho"?1:Math.tan(Math.PI/8)/Math.tan(cameraFov(this.cam.fov)*Math.PI/360);this.cam.distance=Math.max(.75,Math.max(3,height*1.94)*factor*framing);this.cam.yaw=rig.creature==="spider"?.40:["dog","horse","giraffe"].includes(rig.creature)?1.05:.20;this.cam.pitch=rig.creature==="spider"?.62:["dog","horse","giraffe"].includes(rig.creature)?.14:.06;this.baseDistance=this.cam.distance}
cameraMatrix(){const c=this.cam,eye=V.add(c.target,[Math.sin(c.yaw)*Math.cos(c.pitch)*c.distance,Math.sin(c.pitch)*c.distance,Math.cos(c.yaw)*Math.cos(c.pitch)*c.distance]);this.eye=eye;let aspect=this.canvas.width/Math.max(1,this.canvas.height);let fov=cameraFov(c.fov)*Math.PI/180;const view=lookAt(eye,c.target);const far=Math.max(160,c.distance+100);let projection=c.projection==="ortho"?ortho(c.distance*.77*aspect,c.distance*.77,.05,far):persp(fov,aspect,.05,far);this.vp=mat4mult(projection,view)}
bindMesh(){let g=this.gl,l=this.loc;g.bindBuffer(g.ARRAY_BUFFER,this.mesh.vb);g.bindBuffer(g.ELEMENT_ARRAY_BUFFER,this.mesh.ib);g.enableVertexAttribArray(l.aPos);g.enableVertexAttribArray(l.aNormal);g.vertexAttribPointer(l.aPos,3,g.FLOAT,false,24,0);g.vertexAttribPointer(l.aNormal,3,g.FLOAT,false,24,12)}
ellipsoid(center,axes,size,color,alpha=1,flat=0){const g=this.gl,l=this.loc,[x,y,z]=axes;let [a,b,c]=size.map(n=>Math.max(.006,n));const model=[...V.mul(x,a),0,...V.mul(y,b),0,...V.mul(z,c),0,...center,1],normal=[...V.mul(x,1/a),...V.mul(y,1/b),...V.mul(z,1/c)];g.uniformMatrix4fv(l.uModel,false,new Float32Array(model));g.uniformMatrix3fv(l.uNormal,false,new Float32Array(normal));g.uniform3fv(l.uColor,color);g.uniform1f(l.uAlpha,alpha);g.uniform1f(l.uFlat,flat);g.drawElements(g.TRIANGLES,this.mesh.count,g.UNSIGNED_SHORT,0)}
line(points, color,alpha=1){let g=this.gl,l=this.loc;g.bindBuffer(g.ARRAY_BUFFER,this.lineBuffer);g.bufferData(g.ARRAY_BUFFER,new Float32Array(points.flat()),g.DYNAMIC_DRAW);g.enableVertexAttribArray(l.aPos);g.vertexAttribPointer(l.aPos,3,g.FLOAT,false,0,0);g.disableVertexAttribArray(l.aNormal);g.vertexAttrib3f(l.aNormal,0,1,0);g.uniformMatrix4fv(l.uModel,false,new Float32Array([1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]));g.uniformMatrix3fv(l.uNormal,false,new Float32Array(M.id()));g.uniform3fv(l.uColor,color);g.uniform1f(l.uAlpha,alpha);g.uniform1f(l.uFlat,1);g.drawArrays(g.LINES,0,points.length);this.bindMesh()}
render(rig,opts={}){
 this.last={rig,opts};const g=this.gl,l=this.loc;g.viewport(0,0,this.canvas.width,this.canvas.height);const bg=col(opts.bg||"#262c34");
 g.clearColor(opts.transparent?0:bg[0],opts.transparent?0:bg[1],opts.transparent?0:bg[2],opts.transparent?0:1);g.stencilMask(0xff);g.clear(g.COLOR_BUFFER_BIT|g.DEPTH_BUFFER_BIT|g.STENCIL_BUFFER_BIT);g.useProgram(this.program);this.cameraMatrix();
 g.uniformMatrix4fv(l.uVP,false,new Float32Array(this.vp));g.uniform3fv(l.uEye,this.eye);
 this.lighting=lightingFor(opts,this.cam);const {look,style,direction,tint}=this.lighting;
 g.uniform3fv(l.uLight,direction);g.uniform3fv(l.uTint,tint);g.uniform4fv(l.uLighting,[style.ambient*look.ambient,style.key*look.intensity,style.fill*look.ambient,style.bounce*look.ambient]);g.uniform2fv(l.uHighlights,[style.rim,style.spec*look.intensity]);g.uniform1f(l.uLook,style.mode);g.uniform1f(l.uShadowPass,0);
 this.bindMesh();const objs=computeRig(rig,opts.neutral===true);this.objects=objs;const floor=groundHeight(rig);g.uniform1f(l.uFloor,floor);
 if(opts.grid&&!opts.transparent){
  g.depthMask(false);let pts=[];for(let j=-10;j<=10;j++){let n=j*.5;pts.push([n,floor,-5],[n,floor,5],[-5,floor,n],[5,floor,n])}const lum=V.dot(bg,[.2126,.7152,.0722]);this.line(pts,lum>.6?[.35,.37,.38]:[.5,.57,.60],.16);g.depthMask(true)
 }
 const shadow=shadowKind(opts,this.lighting);
 if(shadow==="cast"&&this.hasStencil){
  // Project the same posed mesh to the ground. Stencil limits blending to
  // one contribution per pixel instead of darkening overlapping limbs.
  g.depthMask(false);g.enable(g.STENCIL_TEST);g.stencilFunc(g.EQUAL,0,0xff);g.stencilOp(g.KEEP,g.KEEP,g.INCR);g.uniform1f(l.uShadowPass,1);g.uniform1f(l.uShadowAlpha,look.shadowOpacity);
  const clean={...opts,clean:true};for(const o of objs)this.drawBone(o,rig,clean);
  g.uniform1f(l.uShadowPass,0);g.disable(g.STENCIL_TEST);g.depthMask(true)
 }else if(shadow!=="none"){
  const {center,width,depth,alpha}=contactShadowData(rig,objs,floor),axes=[[1,0,0],[0,1,0],[0,0,1]];
  // A feathered footprint with concentric low-alpha layers.
  g.depthMask(false);for(const factor of [1.32,1.10,.90,.70,.48])this.ellipsoid(center,axes,[width*factor,.005,depth*factor],[.012,.016,.022],look.shadowOpacity*alpha*.18,1);g.depthMask(true)
 }
 for(const o of objs)this.drawBone(o,rig,opts)
}
drawBone(o,rig,opts){
let b=o.bone,style=opts.style||"smooth",sel=opts.selected===b.id&&!opts.clean,scale=rig.scale||1,body=rig.width||1,thick=rig.muscle||1,len=V.len(V.sub(o.end,o.start)),width=b.width*scale*body*thick,depth=b.depth*scale*thick,axes=basisAlong(o.dir,o.rot);
if(b.kind==="foot"){let x=M.apply(o.rot,[1,0,0]);x=V.norm(V.sub(x,V.mul(o.dir,V.dot(x,o.dir))));axes=[x,o.dir,V.norm(V.cross(x,o.dir))]}
let [x,y,z]=axes;const world=[M.apply(o.rot,[1,0,0]),M.apply(o.rot,[0,1,0]),M.apply(o.rot,[0,0,1])],palette=mannequinPalette(rig),look=this.lighting?.look;if(look?.preset==="silhouette"){const pigment=palette.body;palette.joint=pigment;palette.connector=pigment;palette.detail=pigment}const color=sel?V.mix(palette.body,[.74,.90,.38],.35):palette.body,detail=sel?V.mix(palette.detail,[.74,.90,.38],.35):palette.detail,joint=sel?V.mix(palette.joint,[.70,.88,.36],.48):palette.joint,connector=sel?V.mix(palette.connector,[.74,.90,.38],.35):palette.connector,jointScale=jointSize(b),radius=jointRadius(b.kind,width,depth,jointScale),place=(t,xx=0,zz=0)=>V.add(V.mix(o.start,o.end,t),V.add(V.mul(x,xx),V.mul(z,zz))),f=(t,sz,profile,xx=0,zz=0,c=color)=>this.form(place(t,xx,zz),axes,sz,c,profile),e=(t,sz,xx=0,zz=0,c=color)=>this.ellipsoid(place(t,xx,zz),axes,sz,c),j=(p,r,c=joint)=>this.ellipsoid(p,world,[r,r,r],c);
if(style==="skeleton"){const c=sel?[.79,.94,.44]:[.91,.88,.79];f(.5,[Math.max(.038,width*.20),len*.51,Math.max(.038,depth*.23)],"generic",0,0,c);j(o.start,Math.max(.045,radius?radius*.64:Math.min(width,depth)*.30),c);j(o.end,Math.max(.04,Math.min(width,depth)*.26),c);if(b.kind==="head")f(.5,[width*.77,len*.49,depth*.78],"head",0,0,c);if(b.kind==="chest")for(let i=0;i<4;i++)e(.17+i*.21,[width*(.58+i*.06),len*.085,depth*.72],0,0,c);return}
// The animal shells are intentionally simple sculpted volumes and
// reuse the same joints, shading, color and bone selection as the mannequins.
let animal=true;
switch(b.animalPart){
 case "trunk":f(.50,[width,len*.70,depth],"animalTrunk");break;
 case "animalNeck":f(.45,[width,len*.72,depth],"neck");break;
 case "skull":f(.43,[width,len*.70,depth],"animalSkull");break;
 case "muzzle":f(.43,[width,len*.67,depth],"muzzle",0,0,detail);break;
 case "ear":f(.44,[width,len*.62,depth],"animalEar",0,0,detail);break;
 case "flop":f(.47,[width,len*.60,depth],"animalTrunk",0,0,detail);break;
 case "horn":f(.45,[width,len*.62,depth],"animalTail",0,0,connector);j(o.end,Math.min(width,depth)*.91,joint);break;
 case "animalTail":f(.47,[width,len*.64,depth],"animalTail",0,0,detail);break;
 case "tailTuft":f(.52,[width*1.35,len*.58,depth*1.45],"animalTail",0,0,connector);break;
 case "animalUpper":
  j(o.start,Math.min(width,depth)*.86,joint);
  f(.47,[width,len*.53,depth],"animalUpper");break;
 case "animalLower":
  j(o.start,Math.min(width,depth)*1.20,joint);
  f(.49,[width,len*.54,depth],"animalLower");
  j(o.end,Math.min(width,depth)*.68);break;
 case "paw":
  f(.36,[width,len*.86,depth],"muzzle",0,0,detail);break;
 case "hoof":
  f(.37,[width,len*.83,depth],"hoof",0,0,joint);break;
 case "spiderThorax":f(.45,[width,len*.72,depth],"spiderBody");break;
 case "spiderAbdomen":f(.52,[width,len*.63,depth],"spiderBody");break;
 case "spiderUpper":
  j(o.start,Math.min(width,depth)*1.3);
  f(.50,[width,len*.53,depth],"spiderLeg");break;
 case "spiderLower":
  j(o.start,Math.min(width,depth)*1.58);
  f(.51,[width,len*.53,depth],"spiderLeg");
  j(o.end,Math.min(width,depth)*.75);break;
 case "spiderFoot":f(.52,[width,len*.57,depth],"animalTail",0,0,joint);break;
 default:animal=false
}
if(animal){
 if(sel&&opts.handles){j(o.start,Math.max(.037,Math.min(width,depth)*.34),[.73,.92,.28]);j(o.end,Math.max(.03,Math.min(width,depth)*.30),[.73,.92,.28])}
 return
}
switch(b.kind){
case "pelvis":f(.43,[width,len*.72,depth],"pelvis",0,0,connector);break;
case "abdomen":f(.49,[width,len*.66,depth],"waist");break;
case "chest":
 f(.48,[width,len*.65,depth],rig.bodyForm==="feminine"||rig.id==="curvy"?"torsoFeminine":"torso");
 break;
case "neck":f(.49,[width,len*.73,depth],"neck",0,0,connector);break;
case "head":
 f(.51,[width,len*.53,depth],"head");
 for(let s of [-1,1])e(.49,[width*.14,len*.105,depth*.23],s*width*.93,-depth*.16,detail);
 break;
case "upperarm":
 // A rounded shoulder cap separated from the upper-arm segment.
 f(.055,[width*1.08*jointScale,Math.max(radius*.91,len*.19*jointScale),depth*1.07*jointScale],"shoulder",0,0,joint);
 f(.55,[width,len*.45,depth],"arm");
 break;
case "forearm":
 this.ellipsoid(o.start,world,[radius*.87,radius*.98,radius*.9],joint);
 f(.53,[width,len*.48,depth],"forearm");
 j(o.end,Math.min(width,depth)*.56);
 break;
case "hand":{
 f(.26,[width*.84,len*.36,depth*.94],"hand",0,0,detail);
 const hp=opts.neutral?"open":b.handPose||"open";
 const digit=(start,length,radius,curl,spread=0)=>{
  let p=start;
  for(let n=0;n<3;n++){
   const angle=curl*[.52,1.32,2.1][n],dir=V.norm(V.add(V.mul(y,Math.cos(angle)),V.add(V.mul(z,Math.sin(angle)),V.mul(x,spread))));
   const l=length*[.41,.33,.26][n],q=V.add(p,V.mul(dir,l)),frame=basisAlong(dir,o.rot);
   this.form(V.mix(p,q,.5),frame,[radius,l*.64,radius*.85],color,"finger");p=q
  }
 };
 for(let i=0;i<4;i++){const k=(i-1.5)*width*.40,reach=[.36,.43,.40,.32][i],curl=hp==="fist"?1.20:hp==="grasp"?.86:hp==="point"?(i===0?0:1.14):.12;digit(place(.48,k,depth*.10),len*reach,width*.18,curl,hp==="open"?(i-1.5)*.045:0)}
 const side=b.id.endsWith("L")?-1:1;
 if(hp==="open"||hp==="point")f(.43,[width*.24,len*.24,depth*.70],"finger",side*width*.78,depth*.16,detail);
 else digit(place(.30,side*width*.68,depth*.15),len*.33,width*.22,hp==="fist"?1.45:1.05,-side*.75);
 break;
}
case "thigh":
 // The thigh overlaps the pelvic shell; keep the socket inside rather than drawing a protruding ball.
 if(!this.software)this.ellipsoid(o.start,world,[width*.48,Math.min(width,depth)*.52,depth*.49],joint);
 f(.47,[width,len*.52,depth],"thigh");
 break;
case "shin":
 this.ellipsoid(o.start,world,[radius*.88,radius*.98,radius*.88],joint);
 if(/^shin[LR]$/.test(b.id))this.ellipsoid(V.add(o.start,V.mul(world[2],radius*.49)),world,[radius*.80,radius*.90,radius*.43],joint);
 f(.53,[width,len*.48,depth],"shin");
 j(o.end,Math.min(width,depth)*.52);
 break;
case "foot":f(.33,[width*.98,len*.75,depth*1.12],"foot");break;
default:f(.50,[width,len*.51,depth],"generic");j(o.start,Math.min(width,depth)*.49);j(o.end,Math.min(width,depth)*.45)
}
if(sel&&opts.handles){j(o.start,Math.min(width,depth)*.34,[.73,.92,.28]);j(o.end,Math.min(width,depth)*.30,[.73,.92,.28])}
}
project(p){let a=transform4(this.vp,[...p,1]);if(a[3]<=0)return null;return [(a[0]/a[3]*.5+.5)*this.canvas.clientWidth,(-a[1]/a[3]*.5+.5)*this.canvas.clientHeight,a[2]/a[3]]}
pick(x,y){let best=null,jointHit=null;const rig=this.last?.rig||{},right=[Math.cos(this.cam.yaw),0,-Math.sin(this.cam.yaw)];for(let o of this.objects){let a=this.project(o.start),b=this.project(o.end);if(!a||!b)continue;
 const br=jointRadius(o.bone.kind,o.bone.width*(rig.scale||1)*(rig.width||1)*(rig.muscle||1),o.bone.depth*(rig.scale||1)*(rig.muscle||1),jointSize(o.bone));
 if(br>0){
  const edge=this.project(V.add(o.start,V.mul(right,br))),pixels=edge?Math.hypot(edge[0]-a[0],edge[1]-a[1]):0;
  const threshold=Math.max(14,Math.min(32,pixels+6)),d=Math.hypot(x-a[0],y-a[1]);
  if(d<=threshold){const score=d/threshold+a[2]*.1;if(!jointHit||score<jointHit.score)jointHit={id:o.bone.id,score}}
 }
 let dx=b[0]-a[0],dy=b[1]-a[1],t=clamp(((x-a[0])*dx+(y-a[1])*dy)/(dx*dx+dy*dy||1),0,1),d=Math.hypot(x-a[0]-dx*t,y-a[1]-dy*t);let p=this.project(V.add(V.mix(o.start,o.end,.5),V.mul(basisAlong(o.dir,o.rot)[0],o.bone.width*(this.last?.rig.scale||1)*(this.last?.rig.width||1)))),m=this.project(V.mix(o.start,o.end,.5));let radius=p&&m?Math.hypot(p[0]-m[0],p[1]-m[1]):14;let threshold=Math.max(18,radius+8);if(d<threshold){let score=d/threshold+(a[2]+b[2])*.1;if(!best||score<best.score)best={id:o.bone.id,score}}}return jointHit?.id||best?.id||null}
orbit(dx,dy){this.cam.yaw-=dx*.009;this.cam.pitch=clamp(this.cam.pitch+dy*.009,-1.47,1.47)}
// Keep the target plane at the same apparent scale when changing focal length.
setFov(value){
 const c=this.cam,next=cameraFov(value),prev=cameraFov(c.fov);
 if(c.projection==="persp"&&next!==prev){
  const factor=Math.tan(prev*Math.PI/360)/Math.tan(next*Math.PI/360);
  c.distance*=factor;
  if(Number.isFinite(this.baseDistance))this.baseDistance*=factor;
 }
 c.fov=next;
}
setProjection(projection){
 const c=this.cam;
 if(!["persp","ortho"].includes(projection)||projection===c.projection)return;
 const span=this.viewSpan();
 const oldDistance=c.distance;
 c.projection=projection;
 const unitSpan=this.viewSpan(1);
 c.distance=span/unitSpan;
 if(Number.isFinite(this.baseDistance)&&oldDistance>0)this.baseDistance*=c.distance/oldDistance;
}
viewSpan(distance=this.cam.distance){return this.cam.projection==="ortho"?distance*.77:2*distance*Math.tan(cameraFov(this.cam.fov)*Math.PI/360)}
pan(dx,dy){let right=[Math.cos(this.cam.yaw),0,-Math.sin(this.cam.yaw)],up=V.norm(V.cross(V.norm(V.sub(this.eye,this.cam.target)),right));let s=this.viewSpan()/Math.max(1,this.canvas.clientHeight);this.cam.target=V.add(this.cam.target,V.add(V.mul(right,-dx*s),V.mul(up,dy*s)))}
zoom(f){const factor=2*Math.tan(Math.PI/8)/this.viewSpan(1);this.cam.distance=clamp(this.cam.distance*f,.75*factor,Math.max(45*factor,this.baseDistance||0))}
}
/* Software path: project the same 3D ellipsoids to their screen-space
   conics. This fallback preserves the full rig, camera, editing and export. */
class SoftwarePoseEngine{
constructor(canvas){this.canvas=canvas;this.ctx=canvas.getContext("2d",{alpha:true});if(!this.ctx)throw Error("Canvas no disponible");this.cam={yaw:.25,pitch:.10,distance:8.5,target:[0,2.4,0],projection:"persp",fov:45};this.objects=[];this.shapes=[];this.last=null;this.software=true}
screen(p){if(Number.isFinite(this.shadowPlane))p=projectShadow(p,this.lighting.direction,this.shadowPlane);let a=transform4(this.vp,[...p,1]);if(a[3]<=0)return null;return [(a[0]/a[3]*.5+.5)*this.canvas.width,(-a[1]/a[3]*.5+.5)*this.canvas.height,a[2]/a[3]]}
ellipsoid(center,axes,size,color,alpha=1,flat=0){let q=this.screen(center);if(!q)return;let v=axes.map((a,i)=>{const pp=this.screen(V.add(center,V.mul(a,size[i]))),nn=this.screen(V.sub(center,V.mul(a,size[i])));return pp&&nn?[(pp[0]-nn[0])*.5,(pp[1]-nn[1])*.5]:[0,0]});let xx=0,xy=0,yy=0;for(let a of v){xx+=a[0]*a[0];xy+=a[0]*a[1];yy+=a[1]*a[1]}const half=(xx+yy)/2,delta=Math.sqrt(Math.max(0,((xx-yy)/2)**2+xy*xy));let rx=Math.sqrt(Math.max(.02,half+delta)),ry=Math.sqrt(Math.max(.02,half-delta));let angle=.5*Math.atan2(2*xy,xx-yy);if(!Number.isFinite(rx+ry+angle)||rx<.1||ry<.1)return;this.shapes.push({q,rx,ry,angle,color,alpha,flat})}
form(center,axes,size,color,profile){let q=this.screen(center);if(!q)return;let points=[];for(let i=0;i<=14;i++){let t=i*Math.PI/14;for(let j=0;j<24;j++){let p=formPoint(profile,t,j*2*Math.PI/24),world=center;for(let k=0;k<3;k++)world=V.add(world,V.mul(axes[k],p[k]*size[k]));let pp=this.screen(world);if(pp)points.push(pp.slice(0,2))}}if(points.length<4)return;let hull=convexHull(points),x0=Math.min(...hull.map(p=>p[0])),x1=Math.max(...hull.map(p=>p[0])),y0=Math.min(...hull.map(p=>p[1])),y1=Math.max(...hull.map(p=>p[1]));const relief=[];if(profile==="torsoFeminine"){let vis=clamp(V.dot(axes[2],V.norm(V.sub(this.eye,center))),0,1);if(vis>.12){for(let sign of [-1,1]){let p=formPoint(profile,Math.acos(.02),Math.acos(sign*.42)),world=center;for(let k=0;k<3;k++)world=V.add(world,V.mul(axes[k],p[k]*size[k]));let pp=this.screen(world);if(pp)relief.push({x:pp[0],y:pp[1],vis})}}}this.shapes.push({q,hull,bounds:[x0,y0,x1,y1],color,alpha:1,relief})}
paint(s){
 const c=this.ctx,[x,y]=s.q,{look,style,tint,direction}=this.lighting||lightingFor({},this.cam),mode=style.mode;
 const right=[Math.cos(this.cam.yaw),0,-Math.sin(this.cam.yaw)],toward=[Math.sin(this.cam.yaw)*Math.cos(this.cam.pitch),Math.sin(this.cam.pitch),Math.cos(this.cam.yaw)*Math.cos(this.cam.pitch)],up=V.norm(V.cross(toward,right));
 const lx=V.dot(direction,right)*.52,ly=-V.dot(direction,up)*.52;
 const color=mode===2&&!s.flat?V.mix([.96,.95,.92],s.color,.21):s.color;
 const rgb=a=>"rgb("+a.map(v=>Math.round(clamp(v,0,1)*255)).join(",")+")";
 const shade=(v,spec=0)=>rgb(color.map((n,i)=>n*(style.ambient*look.ambient+style.fill*look.ambient*.4+style.bounce*look.ambient*.2+v*style.key*look.intensity*tint[i])+spec*style.spec*look.intensity*tint[i]));
 const fill=(ctx,angle=0)=>{
  if(s.flat||mode>=3){ctx.fillStyle=rgb(s.color);return}
  const dx=lx*Math.cos(angle)+ly*Math.sin(angle),dy=-lx*Math.sin(angle)+ly*Math.cos(angle);
  const grad=ctx.createRadialGradient(dx,dy,.025,dx*.15,dy*.15,1.42);
  if(mode===1){grad.addColorStop(0,shade(1));grad.addColorStop(.38,shade(1));grad.addColorStop(.385,shade(.48));grad.addColorStop(.72,shade(.48));grad.addColorStop(.725,shade(0));grad.addColorStop(1,shade(0))}
  else{grad.addColorStop(0,shade(1,1));grad.addColorStop(.36,shade(.92,.3));grad.addColorStop(.68,shade(.52));grad.addColorStop(.91,shade(.12));grad.addColorStop(1,shade(0))}
  ctx.fillStyle=grad
 };
 c.save();c.globalAlpha=s.alpha;
 if(s.hull){
  const [x0,y0,x1,y1]=s.bounds,w=x1-x0,h=y1-y0;
  c.beginPath();for(let i=0;i<s.hull.length;i++){const p=s.hull[i];i?c.lineTo(...p):c.moveTo(...p)}c.closePath();
  c.save();c.clip();c.translate(x0+w/2,y0+h/2);c.scale(Math.max(w/2,.01),Math.max(h/2,.01));fill(c);c.fillRect(-1.1,-1.1,2.2,2.2);
  if(mode===0)for(const p of s.relief||[]){const px=(p.x-(x0+w/2))/Math.max(w/2,.01),py=(p.y-(y0+h/2))/Math.max(h/2,.01);c.save();c.translate(px,py);c.scale(.54,.44);const sh=c.createRadialGradient(.05,.46,.05,.05,.33,1.08);sh.addColorStop(0,"rgba(0,0,0,"+(.15*p.vis)+")");sh.addColorStop(1,"rgba(0,0,0,0)");c.fillStyle=sh;c.fillRect(-1.2,-1.2,2.4,2.4);const hi=c.createRadialGradient(-.22,-.28,.02,0,0,1.05);hi.addColorStop(0,"rgba(255,255,255,"+(.19*p.vis)+")");hi.addColorStop(.6,"rgba(255,255,255,"+(.05*p.vis)+")");hi.addColorStop(1,"rgba(255,255,255,0)");c.fillStyle=hi;c.fillRect(-1.2,-1.2,2.4,2.4);c.restore()}
  c.restore();if(mode===2&&!s.flat){c.strokeStyle="#161b20";c.lineWidth=Math.max(1,this.canvas.width/Math.max(1,this.canvas.clientWidth)*1.25);c.stroke()}
 }else{
  c.save();c.translate(x,y);c.rotate(s.angle);c.scale(s.rx,s.ry);fill(c,s.angle);c.beginPath();c.arc(0,0,1,0,Math.PI*2);c.fill();c.restore();
  if(mode===2&&!s.flat){c.beginPath();c.ellipse(x,y,s.rx,s.ry,s.angle,0,Math.PI*2);c.strokeStyle="#161b20";c.lineWidth=Math.max(1,this.canvas.width/Math.max(1,this.canvas.clientWidth)*1.25);c.stroke()}
 }c.restore()
}
line(points,color,alpha=1){let c=this.ctx;c.save();c.strokeStyle="rgb("+color.map(v=>Math.round(v*255)).join(",")+")";c.globalAlpha=alpha;c.lineWidth=Math.max(1,this.canvas.width/this.canvas.clientWidth);c.beginPath();for(let i=0;i<points.length;i+=2){let a=this.screen(points[i]),b=this.screen(points[i+1]);if(a&&b){c.moveTo(a[0],a[1]);c.lineTo(b[0],b[1])}}c.stroke();c.restore()}
render(rig,opts={}){
 this.last={rig,opts};this.cameraMatrix();this.lighting=lightingFor(opts,this.cam);this.shadowPlane=null;
 const c=this.ctx,w=this.canvas.width,h=this.canvas.height;c.clearRect(0,0,w,h);if(!opts.transparent){c.fillStyle=opts.bg||"#262c34";c.fillRect(0,0,w,h)}
 const objs=computeRig(rig,opts.neutral===true);this.objects=objs;const floor=groundHeight(rig);this.shapes=[];
 if(opts.grid&&!opts.transparent){const bg=col(opts.bg||"#262c34");let pts=[];for(let j=-10;j<=10;j++){let n=j*.5;pts.push([n,floor,-5],[n,floor,5],[-5,floor,n],[5,floor,n])}this.line(pts,V.dot(bg,[.2126,.7152,.0722])>.6?[.35,.37,.38]:[.5,.57,.60],.19)}
 const kind=shadowKind(opts,this.lighting),opacity=this.lighting.look.shadowOpacity;
 if(kind==="cast"){
  this.shadowPlane=floor;for(const o of objs)this.drawBone(o,rig,{...opts,clean:true});this.shadowPlane=null;
  c.save();c.beginPath();
  for(const s of this.shapes){
   if(s.hull){for(let i=0;i<s.hull.length;i++){const p=s.hull[i];i?c.lineTo(...p):c.moveTo(...p)}c.closePath()}
   else {const [x,y]=s.q;c.moveTo(x+Math.cos(s.angle)*s.rx,y+Math.sin(s.angle)*s.rx);c.ellipse(x,y,s.rx,s.ry,s.angle,0,Math.PI*2);c.closePath()}
  }
  c.fillStyle="#040609";c.globalAlpha=opacity;c.fill();c.restore();this.shapes=[]
 }else if(kind==="contact"){
  const {center,width,depth,alpha}=contactShadowData(rig,objs,floor),axes=[[1,0,0],[0,1,0],[0,0,1]];
  for(const factor of [1.32,1.10,.90,.70,.48])this.ellipsoid(center,axes,[width*factor,.005,depth*factor],[.012,.016,.022],opacity*alpha*.18,1);
  this.shapes.forEach(s=>this.paint(s));this.shapes=[]
 }
 for(const o of objs)this.drawBone(o,rig,opts);this.shapes.sort((a,b)=>b.q[2]-a.q[2]);this.shapes.forEach(s=>this.paint(s));this.shapes=[]
}
}
Object.setPrototypeOf(SoftwarePoseEngine.prototype,PoseEngine.prototype);


// Fit built-in drawing poses to the current mannequin's actual surface, not
// just its joint centres. This accommodates different heights and limb lengths.
function settlePresetPose(rig,clearance=0){
 let bottom=Infinity;
 const measure={
  software:false,
  ellipsoid(center,axes,size){
   bottom=Math.min(bottom,center[1]-Math.hypot(...axes.map((axis,i)=>axis[1]*size[i])));
  },
  form(center,axes,size,color,profile){
   const y=axes.map((axis,i)=>axis[1]*size[i]);
   for(let i=0;i<=18;i++)for(let j=0;j<36;j++){
    const pt=formPoint(profile,i*Math.PI/18,j*Math.PI/18);
    bottom=Math.min(bottom,center[1]+V.dot(y,pt));
   }
  }
 };
 for(const o of computeRig(rig))PoseEngine.prototype.drawBone.call(measure,o,rig,{style:"smooth",clean:true});
 const scale=rig.scale||1;
 if(Number.isFinite(bottom)){
  const offset=poseOffset(rig).slice();
  offset[1]=clamp(offset[1]+(groundHeight(rig)+scale*(.012+clearance)-bottom)/scale,-20,20);
  rig.poseOffset=offset;
 }
}
