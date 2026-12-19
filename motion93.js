// Atlas vertex order and bone indices are shared with build.py.
const unpack9=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0))
let weights9,clips9,baked9
async function unpackMotion(){
 if(clips9)return
 baked9=await ready92
 weights9=unpack9(baked9.weights)
clips9=new Map(Object.entries(baked9.clips).map(([id,s])=>[+id,new Float32Array(unpack9(s).buffer)]))
}
function sample9(id,phase){
 const stride=baked9.names.length*16
 const start=Math.round(phase*120)*stride
 const bones=clips9.get(id).subarray(start,start+stride)
 function point(name,x,y,z){
  const j=baked9.names.indexOf(name)*16
  return [0,1,2].map(k=>bones[j+k]*x+bones[j+4+k]*y+bones[j+8+k]*z+bones[j+12+k])
 }
 const sides=[-1,1].map(s=>{
  const p=(n,x,y,z)=>point(n+(s<0?'.R':'.L'),s*x,y,z)
  return {shoulder:p('Arm',.225,.035,.49),elbow:p('Forearm',.25,.015,.19),
   wrist:p('Hand',.355,-.05,-.05),hand:p('Hand',.395,-.097,-.124),
   hip:p('Thigh',.1,.02,0),knee:p('Shin',.1,.02,-.414),
   ankle:p('Foot',.1,.02,-.807),toe:p('Toes',.11,-.149,-.852)}
 })
 return {bones,sides,parts:baked9.tracks[id][start/stride],offset:point('Pelvis',0,0,0),head:point('Head',0,0,.84)}
}
function setup9(){
 const menu=$('pilots9')
 for(const [title,lo,hi] of [['Chest',0,31],['Shoulders',32,55],['Back and neck',56,93],['Arms and grip',94,120],['Core',121,150],['Hips and legs',151,198],['Power and conditioning',199,227]]){
  const group=document.createElement('optgroup');group.label=title
  for(let id=lo;id<=hi;id++)group.append(new Option(ex[id][0],id))
  menu.append(group)
 }
 menu.disabled=false
 menu.onchange=()=>{
  if(!menu.value){selectM(sel,false);return}
  const id=+menu.value
  sel=presets[id]?.p[0]??Math.max(0,groups.findIndex((_,k)=>has(ex[id],k)))
  listing();openMove(id)
 }
 $('side9').onclick=()=>{angle=Math.PI/2;tilt=0;draw()}
}
function panel9(id){
 const panel=$('study9')
 panel.hidden=id<0||gear
 $('pilots9').value=id>=0?id:''
 if(panel.hidden)return
 const locked=still.has(id)||limited.has(id)
 $('prev9').parentElement.hidden=locked
 $('prev9').parentElement.style.display=locked?'none':'flex'
 $('travel9').textContent=$('deg9').textContent=''
 $('studyNote').textContent='Model estimates · Technique not independently validated'
 if(!clips9.has(id)){
  const [label,note]=study93(id)
  $('joint9').textContent=label
  $('mechanism9').textContent=locked?'Static position':'Cycle'
  $('studyNote').textContent=note
  hint.textContent=limited.has(id)?'Anatomy only · Internal movement unavailable':still.has(id)?'Static hold · Drag to rotate':complex93.has(id)?'Partial movement · Drag to rotate':'3D study · Drag to rotate'
  if(limited.has(id))$('mechanism9').textContent='Pelvic floor'
  return
 }
 hint.textContent='3D study · Estimated motion · Drag to rotate'
 angle=id===0?1.16:id===66?.8:id===167?.96:id===105?1.06:id===173?1.1:id===38?.16:id===96?.68:1.28
 $('mechanism9').textContent=({0:'Bar rise',66:'Stack rise',167:'Bar descent',105:'Cable travel · 1:1 guide',173:'Lever rotation',80:'Bar descent',96:'Dumbbell rise',38:'Dumbbell rise',86:'Fixed hip support',180:'Hip descent'})[id]
 const joint=({0:'Elbow flexion',66:'Elbow flexion',167:'Knee flexion',105:'Elbow flexion',173:'Knee flexion',96:'Elbow flexion',38:'Arm elevation',180:'Knee flexion',80:'Hip flexion',86:'Hip flexion'})[id]
 $('joint9').textContent=joint
}
function readout9(model,id){
 if(!clips9.has(id))return read93(model,id)
 const {shoulder,elbow,hand,hip,knee,ankle}=model.sides[0]
 const [a,b]=[0,66,96,105].includes(id)?[sub(elbow,shoulder),sub(hand,elbow)]:
 id===38?[sub(hip,shoulder),sub(elbow,shoulder)]:
 [180,173,167].includes(id)?[sub(knee,hip),sub(ankle,knee)]:[sub(hip,shoulder),sub(knee,hip)]
 $('frame9').textContent='Frame '+(Math.round(cycle*120)+1)+' / 121'
 const start=sample9(id,0)
 const ref=start.sides[0]
 let value=''
 if(id===173)value=Math.round(94-Math.acos(Math.max(-1,Math.min(1,dot(unit(a),unit(b)))))/rad)+'°'
 else if(id!==86){
  const dz=[105,66].includes(id)?model.parts.Stack0[0][2]-start.parts.Stack0[0][2]:id===180?ref.hip[2]-hip[2]:[80,167].includes(id)?ref.hand[2]-hand[2]:hand[2]-ref.hand[2]
  value=Math.round(100*dz)+' cm'
 }
 $('travel9').textContent=value
 const degrees=Math.acos(Math.min(1,Math.max(-1,dot(unit(a),unit(b)))))/rad
 $('deg9').textContent=Math.round(degrees)+'°'
}

// Schematic closed grip. Place each phalanx around the actual handle axis.
function grip9(id,sides,parts,rod){
 for(const [index,side] of sides.entries()){
  const handle=parts.Shaft||parts.Grip||parts['Lat bar']||parts['Grip'+(index?'.L':'.R')]
  if(!handle)continue
  const [a,b,r]=handle,axis=unit(sub(b,a))
  const p=side.hand
  const toward=sub(side.wrist,p)
  const normal=sub(toward,mul(axis,dot(toward,axis)))
  const up=Math.hypot(...normal)<.002?unit(cross93(axis,Math.abs(axis[2])>.9?[1,0,0]:[0,0,1])):unit(normal)
  let cross=[axis[1]*up[2]-axis[2]*up[1],axis[2]*up[0]-axis[0]*up[2],axis[0]*up[1]-axis[1]*up[0]]
  if(id===96||id===0)cross=mul(cross,-1)
  function ring(x,degrees,radius){
   return add(add(p,mul(axis,x)),add(mul(up,Math.cos(degrees*rad)*radius),mul(cross,Math.sin(degrees*rad)*radius)))
  }
  const palm=add(side.wrist,mul(toward,.1))
  rod(palm,ring(0,0,.052),.026,'96a4ad',10)
  for(let f=0;f<4;f++){
   let x=(f-1.5)*.018
   const joint=ring(x,26,r+.017)
   rod(add(palm,mul(axis,x*.5)),joint,.012,'acbac2',8)
   let prev=joint
   for(let angle of [79,137,191,235-f*4]){
    const next=ring(x,angle,r+.012)
    rod(prev,next,.0088,'c6cdd1',8)
    prev=next
   }
  }
  const sign=(index?1:-1)*(id===96?-1:1)
  const base=ring(sign*.037,-30,.04),tip=ring(sign*.015,-97,r+.018)
  rod(palm,base,.014,'abb8c0',9);rod(base,tip,.011,'c6cdd1',9)
 }
}

