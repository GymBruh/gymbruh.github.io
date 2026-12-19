const dynamics97=(()=>{
 const supported=[78,79,80,81,83,94,95,96,101,102,167,168,169,180,183]
 const by=id=>document.getElementById(id)
 // Each half-body sums to 50%. Two quadrature points approximate uniform rods.
 function points(m,body,load,site){
  const out=[]
  m.sides.forEach((s,i)=>{
   function rod(group,a,b,f){
    for(const t of [.5-Math.sqrt(1/12),.5+Math.sqrt(1/12)])
     out.push([i,group,body*f/2,a[1]+t*(b[1]-a[1]),a[2]+t*(b[2]-a[2]),a[0]+t*(b[0]-a[0])])
   }
   rod(0,s.hip,s.shoulder,.25);rod(0,s.shoulder,m.head,.04)
   rod(1,s.shoulder,s.elbow,.03);rod(2,s.elbow,s.wrist,.02);rod(2,s.wrist,s.hand,.005)
   rod(3,s.hip,s.knee,.10);rod(4,s.knee,s.ankle,.04);rod(5,s.ankle,s.toe,.015)
   out.push([i,site==='hand'?2:0,load/2,s[site][1],s[site][2],s[site][0]])
  })
  return out
 }
 function solve(frames,body,load,site,dt){
  const [before,now,after]=frames.map(m=>points(m,body,load,site))
  let fy=0,fz=0,total=0
  const forces=now.map(([side,group,m,y,z],j)=>{
   const yForce=m*(after[j][3]+before[j][3]-2*y)/dt**2
   const zForce=m*(9.80665+(after[j][4]+before[j][4]-2*z)/dt**2)
   fy+=yForce;fz+=zForce;total+=y*zForce-z*yForce
   return {side,group,yForce,zForce,moment:y*zForce-z*yForce}
  })
  const floor=Math.min(...frames[1].sides.map(s=>s.toe[2]))
  const cop=(total+floor*fy)/fz
  const joints=frames[1].sides.map((s,i)=>{
   const torque=(p,accept,foot=false)=>forces.reduce((v,f)=>f.side===i&&accept(f.group)?
    v+f.moment-p[1]*f.zForce+p[2]*f.yForce:v,foot?-(total-p[1]*fz+p[2]*fy)/2:0)
   return [torque(s.elbow,g=>g===2),torque(s.shoulder,g=>g===1||g===2),
    torque(s.knee,g=>g>=4,true),torque(s.hip,g=>g>=3,true),torque(s.ankle,g=>g===5,true)]
  })
  const stable=fz>0&&frames[1].sides.every(s=>cop>=Math.min(s.toe[1],s.ankle[1])-.065&&cop<=Math.max(s.toe[1],s.ankle[1])+.065)
  return {joints,fz,stable,cop}
 }
 function update(id){
  const panel=by('dyn97'),enabled=supported.includes(id)
  panel.hidden=!enabled
  const active=enabled&&by('use97').checked
  by('gravity96').hidden=active
  if(!active||!by('lab94').open)return false
  const k=+by('which94').value,leg=k>=2,site=[167,168].includes(id)?'shoulder':'hand'
  const body=+by('body97').value,load=id===180?0:+by('load97').value,seconds=+by('time97').value
  by('weight97').hidden=id===180
  by('site97').textContent=site==='hand'?'Hands':'Shoulders'
  for(const key of ['body','load','time','radius'])by(key+'Out97').textContent=by(key+'97').value
  const t=lab94.phase(id,cycle),h=1/20
  const frames=[-h,0,h].map(d=>frame93(id,(1+t+d)%1))
  const {joints,fz,stable}=solve(frames,body,load,site,seconds*h)
  const values=joints[k%2],v=values[leg?2:0],arm=+by('radius97').value/100
  const valid=stable||!leg
  by('status97').textContent=stable?'Estimated vertical support · '+Math.round(fz)+' N':'Support outside model limits. Leg estimates hidden.'
  by('force97').textContent=valid?Math.round(Math.abs(v)/arm)+' N':'—'
  by('joints97').innerHTML=values.map((x,i)=>{
   const ok=i<2||stable
   return '<div style="display:grid;grid-template-columns:70px 1fr 75px;align-items:center;margin:6px 0;color:'+(i===(leg?2:0)?'#cdff60':'inherit')+'"><span>'+['Elbow','Shoulder','Knee','Hip','Ankle'][i]+'</span><div style="background:#304148"><div style="height:5px;background:currentColor;width:'+(ok?Math.min(100,Math.abs(x)/2):0)+'%"></div></div><span style="text-align:right">'+(ok?Math.abs(x).toFixed(1):'—')+'</span></div>'
  }).join('')
  if(!valid||Math.abs(v)<.1)return null
  const flex=leg?v>0:v<0
  const ids=[[[293],[297]],[[295],[300]],[[385,389],[375]],[[387,391],[379]]]
  return {ids:ids[k][flex?0:1],color:[1,.8-.62*Math.min(1,Math.abs(v)/200),.15]}
 }
 return {update,solve,supported,points}
})()

