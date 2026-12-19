const loads98=(()=>{
 const by=id=>document.getElementById(id)
 const free=[0,1,2,3,4,5,6,7,8,9,10,18,19,32,33,34,35,37,38,41,43,44,48,54,56,57,70,71,72,73,82,84,97,98,99,100,107,109,114,118,120,145,146,174,175,176,177,203]
 const cable=[66,67,68,69,74,103,106,108,122,143,144,154,226]
 const hanging=[30,31,50,51,58,59,60,61,63,64,111,130,131,133]
 const legPad=[173,185,186]
 const surface=[119,148,149,150,195,196,197,198]
 const range=(id,a,b)=>id>=a&&id<=b
 function mode(id){
  if(dynamics97.supported.includes(id))return 'standing'
  if(surface.includes(id))return 'surface'
  if([16,17,36,40,46,76,104,112,113].includes(id))return 'handle'
  if([157,158].includes(id))return 'thigh'
  if(free.includes(id))return 'free'
  if([11,12,13,14,15,39,42,45,47].includes(id))return 'grip'
  if([155,159,160,161].includes(id))return 'cuff'
  if(cable.includes(id))return 'cable'
  if(hanging.includes(id))return 'hands'
  if(legPad.includes(id))return 'pad'
  if(range(id,21,25)||[27,28,29,49,65].includes(id))return 'bridge'
  return 'body'
 }
 function select(id){
  by('loads98').hidden=id<0||mode(id)==='standing'
 }
 function guide(id,h){
  if(range(id,66,68))return [0,-.175,1.26]
  if([106,108,122,226].includes(id))return [0,-.7,1.03]
  if([103,154,74].includes(id))return [0,id===154?.58:-.96,id===103?-.82:-.24]
  return [[143,144].includes(id)?.83:0,-.4,id===144?.36:1.27]
 }
 const length=v=>Math.hypot(...v)
 const mean=(a,b)=>mul(add(a,b),.5)
 const accel=(a,b,c,dt)=>mul(add(sub(a,b),sub(c,b)),1/(dt*dt))
 function solve(id,frames,body,load,ratio,dt,side){
  const type=mode(id),[a,b,c]=frames.map(f=>dynamics97.points(f,body,0,'hand'))
  const pos=p=>[p[5],p[3],p[4]]
  const center=rows=>rows.reduce((v,p)=>add(v,mul(pos(p),p[2]/body)),[0,0,0])
  const g=[0,0,9.80665],com=center(b),speed=length(sub(center(c),center(a)))/(2*dt)
  const net=mul(add(g,accel(center(a),com,center(c),dt)),body)
  const result={net,speed}
  if(type==='body')return result
  const m=frames[1],s=m.sides[side],thigh=type==='thigh',pad=type==='pad'||type==='cuff'||thigh
  const site=pad?'ankle':'hand',distal=pad?'knee':'elbow',proximal=pad?'hip':'shoulder'
  const h=mean(...m.sides.map(x=>x.hand)),p=s[site]
  let force=[0,0,0],contact=p
  if(type==='handle'||thigh){
   // Positive work follows the first half of the reference rep. Keep the
   // resistance direction on the return and use a one-sided tangent at turns.
   const key=thigh?'knee':'hand'
   const relative=m=>sub(m.sides[side][key],m.sides[side].hip)
   const path=sub(relative(frames[2]),relative(frames[0]))
   const start=relative(frame93(id,0)),end=relative(frame93(id,.5))
   const travel=sub(end,start)
   let direction=path
   if(length(path)<1e-5){
    const current=relative(m)
    direction=length(sub(current,start))<length(sub(current,end))?
     sub(relative(frames[2]),current):sub(current,relative(frames[0]))
   }
   if(length(direction)<1e-6||length(travel)<1e-6)return result
   if(dot(direction,travel)<0)direction=mul(direction,-1)
   contact=s[key]
   force=mul(unit(direction),load*g[2]/2)
  }else if(type==='free'){
   const single=[72,99,145,146].includes(id)
   if(single&&side===0)return result
   const [u,v,w]=frames.map(f=>f.sides[side].hand)
   force=mul(add(g,accel(u,v,w,dt)),load/(single?1:2))
  }else if(type==='grip'||type==='cuff'){
   const cuff=type==='cuff'
   if(!side&&(cuff||[15,39,42].includes(id)))return result
   // Guide locations in studies94.js, with a separate stack per cable.
   const guidePoint=cuff?[id===160?.7:-.55,id===155?-.61:.45,-.76]:
    [(side?1:-1)*(id===45?-.59:.69),[45,47].includes(id)?-.7:.3,[12,39,42].includes(id)?-.82:[13,47].includes(id)?.81:.29]
   const line=sub(p,guidePoint)
   if(length(line)<.01)return result
   force=mul(unit(line),load*g[2]/ratio)
  }else if(type==='cable'){
   const node=[106,108,122,226].includes(id)?add(h,[0,-.08,.14]):h
   const line=sub(node,guide(id,h))
   if(length(line)<.01)return result
   force=mul(unit(line),load*g[2]/(2*ratio))
  }else if(type==='hands'){
   force=mul(net,-.5)
  }else if(type==='bridge'){
   const toe=mean(...m.sides.map(x=>x.toe))
   const fraction=(com[1]-toe[1])/(h[1]-toe[1])
   if(!(fraction>=0&&fraction<=1)||Math.abs(h[1]-toe[1])<.05)return result
   force=[0,0,-body*g[2]*fraction/2]
  }else if(pad){
   const r=sub(p,s.knee),t=[0,-r[2],r[1]]
   if(length(t)<.01)return result
   contact=add(s.knee,mul(r,.85))
   // Extension machines resist extension, curls resist flexion.
   force=mul(unit(t),(id===173?-1:1)*load*g[2]/2)
  }
  function moment(origin,groups){
   let torque=cross93(sub(contact,origin),force)
   b.forEach((row,j)=>{
    if(row[0]!==side||!groups.includes(row[1]))return
    const inertia=type==='bridge'?g:add(g,accel(pos(a[j]),pos(row),pos(c[j]),dt))
    torque=add(torque,cross93(sub(pos(row),origin),mul(inertia,row[2])))
   })
   return length(torque)
  }
  result.moments=[moment(s[distal],pad?[4,5]:[2]),moment(s[proximal],pad?[3,4,5]:[1,2])]
  result.force=length(force)
  return result
 }
 const notes={
 grip:'Enter the stack mass per cable. Each handle follows its own pulley. Ideal tension excludes stack acceleration and friction.',
 cuff:'Ankle cuff on the left leg. Estimates assume no foot contact on that leg. Stack acceleration and friction are omitted.',
 handle:'Equivalent handle load split equally along the modeled movement path. Actual cams, friction and stack ratios are unknown.',
 thigh:'Equivalent pad load split equally at the knees along the modeled pad path. Hip moment excludes seat and backrest forces.',
 free:'Total free mass split between hands, or placed on the loaded side for unilateral lifts. Ideal vertical rails where applicable. Elbow supports make shoulder estimates unreliable.',
 cable:'Ideal stack divided by pulley ratio. Equal pull at both hands toward the guide. Friction and stack acceleration omitted.',
 hands:'All contact force shared equally between hands. No foot or wall assistance.',
 bridge:'Static joint balance using vertical reactions at hands and toes. Equal shares on each side. Acceleration excluded from moments.',
 pad:'Total equivalent pad load split equally, perpendicular to each shin at 85% of its length. No measured cam or stack curve.'
 }
 function update(id){
  const type=mode(id)
  if(type==='standing')return false
  const active=by('use98').checked
  by('gravity96').hidden=active
  by('study98').hidden=!active
  if(!active)return false
  if(!by('lab94').open)return
  const schematic=type==='surface'
  for(const child of by('study98').children)child.hidden=schematic&&child.id!=='mode98'
  if(schematic){by('mode98').textContent='Schematic motion only. The rig cannot resolve these tissue or digit forces.';return}
  const side=+by('which94').value%2,t=lab94.phase(id,cycle),step=.05
  const params=['massBody','period','resist','ratio'].map(k=>+ (by(k+'Val98').textContent=by(k+'98').value))
  const [body,time,load,ratio]=params
  const r=solve(id,[-step,0,step].map(d=>frame93(id,(1+t+d)%1)),body,load,ratio,time*step,side)
  by('speed98').textContent=r.speed.toFixed(2)+' m/s'
  by('support98').textContent=Math.round(r.net[2])+' N'
  by('local98').hidden=!r.moments
  by('mode98').textContent=type==='body'?'Whole-body motion only. Contact forces are unresolved.':!r.moments?'No reliable load on this side. Try the other side.':(side?'Left':'Right')+(['pad','thigh','cuff'].includes(type)?' Leg':' Arm')+' · '+Math.round(r.force)+' N external load'
  if(!r.moments)return
  by('resist98').parentElement.hidden=!['pad','free','cable','handle','thigh','grip','cuff'].includes(type)
  by('ratio98').parentElement.hidden=!['cable','grip','cuff'].includes(type)
  by('assume98').textContent=notes[type]
  const labels=['pad','thigh','cuff'].includes(type)?['Knee','Hip']:['Elbow','Shoulder']
  by('torques98').innerHTML=r.moments.map((v,i)=>(i===0&&type==="thigh")||(i===1&&[98,99,104,113,173,185,186].includes(id))?'':'<div style="margin:8px 0">'+labels[i]+' · '+v.toFixed(1)+' N·m<div style="height:4px;background:#cdff60;width:'+Math.min(100,v/1.5)+'%"></div></div>').join('')
 }
 return {select,update,solve,mode}
})()
