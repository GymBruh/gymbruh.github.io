const torque96=(()=>{
 const by=id=>document.getElementById(id)
 // Flexion axis comes from the two links. At extension the plane is undefined.
 function sample(side,knee,kg,cm){
  const [a,b,c]=knee?[side.hip,side.knee,side.ankle]:[side.shoulder,side.elbow,side.wrist]
  const u=unit(sub(b,a)),v=unit(sub(c,b)),axis=cross93(u,v)
  const arm=cm/100*Math.hypot(v[0],v[1]),moment=kg*9.80665*arm
  const demand=Math.hypot(...axis)<.035?null:-kg*9.80665*cm/100*dot(unit(axis),[ -v[1],v[0],0 ])
  return {arm,moment,demand}
 }
 const groups=[[[293],[297]],[[295],[300]],[[385,389],[375]],[[387,391],[379]]]
 function update(model){
  if(!by('lab94').open)return
  const k=+by('which94').value,knee=k>=2,kg=+by('mass96').value,cm=+by(knee?'leg96':'arm96').value
  by('legLabel96').hidden=!knee
  by('armLabel96').hidden=knee
  const {arm,moment,demand}=sample(model.sides[k%2],knee,kg,cm)
  by('load96').textContent=kg+' kg at '+(knee?'ankle':'wrist')
  by('lever96').textContent=(100*arm).toFixed(1)+' cm'
  by('moment96').textContent=moment.toFixed(1)+' N·m'
  const t=Math.abs(demand),flex=demand>0
  const name=knee?(flex?'Hamstrings':'Quads'):(flex?'Biceps':'Triceps')
  by('action96').textContent=demand===null?'Axis unclear near extension':t<.05?'Negligible hinge torque':name+' · '+t.toFixed(1)+' N·m'
  const intensity=Math.min(1,t/50)
  by('bar96').style.width=(100*intensity)+'%'
  if(!by('heat96').checked||t<.05)return
  return {ids:groups[k][flex?0:1],color:[1,.8-.62*intensity,.25-.15*intensity]}
 }
 return {sample,update}
})()
