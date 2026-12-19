// Reduced joint coordinates shared by the atlas, the local video tracker and OpenSim.
const lab94=(()=>{
const columns=['elbow_flexion_r','elbow_flexion_l','knee_flexion_r','knee_flexion_l']
const labels=['Right Elbow','Left Elbow','Right Knee','Left Knee']
const markerNames='RShoulder RElbow RWrist LShoulder LElbow LWrist RHip RKnee RAnkle LHip LKnee LAnkle'.split(' ')
const by=id=>document.getElementById(id)
const fields=['shoulder','elbow','wrist','hip','knee','ankle']
function coords(points){
 return columns.map((_,j)=>{
  const [a,b,c]=points.slice(j*3,j*3+3),x=sub(b,a),y=sub(c,b),d=Math.hypot(...x)*Math.hypot(...y)
  if(d<1e-6)throw Error('Missing limb segment. Try another recording.')
  return Math.acos(Math.max(-1,Math.min(1,dot(x,y)/d)))*180/Math.PI
 })
}
function angles(m){
 const [a,b]=m.sides
 return coords([a.shoulder,a.elbow,a.wrist,b.shoulder,b.elbow,b.wrist,a.hip,a.knee,a.ankle,b.hip,b.knee,b.ankle])
}
function shortening(angles){
 return angles.map((angle,j)=>{
  const k=j>>1
  return (geometry94[0][k]-geometry94[Math.round(angle)][k])/(geometry94[0][k]-geometry94[180][k])
 })
}
function mot(rows,dt){
 return ['GymBruh','version=1','nRows='+rows.length,'nColumns=5','inDegrees=yes','endheader',['time',...columns].join('\t'),...rows.map((r,i)=>[i*dt,...r].map(x=>x.toFixed(6)).join('\t'))].join('\n')+'\n'
}
function trc(frames){
 return ['PathFileType\t4\t(X/Y/Z)\tGymBruh.trc','DataRate\tCameraRate\tNumFrames\tNumMarkers\tUnits\tOrigDataRate\tOrigDataStartFrame\tOrigNumFrames',
 [10,10,frames.length,12,'m',10,1,frames.length].join('\t'),'Frame#\tTime\t'+markerNames.join('\t\t\t')+'\t\t',
 '\t\t'+markerNames.map((_,i)=>['X','Y','Z'].map(a=>a+(i+1)).join('\t')).join('\t'),'',
 ...frames.map((f,j)=>[j+1,(j/10).toFixed(3),...f.flat().map(x=>x.toFixed(6))].join('\t'))].join('\n')+'\n'
}
function parse(text){
 const lines=text.trim().split(/\r?\n/),idx=lines.findIndex(x=>x.trim().toLowerCase()==='endheader')
 if(idx<0||!lines[idx+1])throw Error('Choose an OpenSim MOT or STO file with a header.')
 const cols=lines[idx+1].trim().split(/\s+/).map(x=>x.replace(/\/value$/,'').split('/').pop())
 const map=['time',...columns].map(n=>cols.indexOf(n))
 if(map.includes(-1))throw Error('Expected time, elbow_flexion_r/l and knee_flexion_r/l. Try a GymBruh .mot export.')
 const factor=/inDegrees\s*=\s*no/i.test(text)?180/Math.PI:1
 const raw=lines.slice(idx+2).filter(x=>x.trim()).map(line=>{
  const values=line.trim().split(/\s+/).map(Number)
  return map.map((j,k)=>values[j]*(k?factor:1))
 })
 if(raw.length<2||raw.length>6000||raw.some((a,i)=>a.some(x=>!Number.isFinite(x))||a.slice(1).some(x=>x<0||x>180)||i&&a[0]<=raw[i-1][0]))throw Error('Use 2–6000 ordered samples with flexion between 0° and 180°.')
 const dt=(raw.at(-1)[0]-raw[0][0])/(raw.length-1)
 // Uniform output times for OpenSim MOT, even with irregular source samples.
 let j=1
 return {dt,rows:raw.map((_,i)=>{
  const time=raw[0][0]+i*dt
  while(j<raw.length-1&&raw[j][0]<time)j++
  const a=raw[j-1],b=raw[j],u=(time-a[0])/(b[0]-a[0])
  return a.slice(1).map((x,k)=>x+(b[k+1]-x)*u)
 })}
}
function save(name,data){
 const url=URL.createObjectURL(new Blob([data],{type:'application/octet-stream'}))
 const a=document.createElement('a');a.href=url;a.download=name;a.click()
 setTimeout(()=>URL.revokeObjectURL(url),30000)
}
let active=-1,ref=[],track=null,controller=null,init=false
function chosen(){return +by('which94').value}
function status(s){by('status94').textContent=s}
function refresh(){
 if(active<0||!by('lab94').open)return
 if(!ref.length)ref=Array.from({length:121},(_,j)=>angles(frame93(active,j/120)))
 const k=chosen(),series=ref.map(r=>r[k]),lo=Math.min(...series),hi=Math.max(...series)
 by('span94').textContent=Math.round(lo)+'° – '+Math.round(hi)+'°'
 const path=rows=>rows.map((r,i)=>(i?'L':'M')+(8+284*i/(rows.length-1)).toFixed(2)+' '+(106-r[k]*.54).toFixed(2)).join(' ')
 by('ref94').setAttribute('d',path(ref))
 by('trace94').setAttribute('d',track?path(track.rows):'')
 by('clear94').hidden=by('source94').hidden=!track
 by('skeleton94').hidden=by('trc94').hidden=!track?.points
 by('mot94').textContent=track?'Export input .mot':'Export study .mot'
 by('match94').disabled=!track||still.has(active)||hi-lo<4
 by('match94').checked=by('match94').checked&&!by('match94').disabled
 if(track){
  track.sync=track.rows.map((r,i)=>{
   const sign=Math.sign(track.rows[Math.min(track.rows.length-1,i+1)][k]-track.rows[Math.max(0,i-1)][k])
   let best=0,min=Infinity
   for(let j=0;j<121;j++){
    let delta=Math.abs(series[j]-r[k]),slope=series[Math.min(120,j+1)]-series[Math.max(0,j-1)]
    if(sign*slope<0)delta+=2
    if(delta<min){min=delta;best=j}
   }
   return best
  })
 }
 tick(angles(frame93(active,cycle)))
}
function tick(q){
 if(active<0||!by('lab94').open)return
 const k=chosen(),a=q[k],p=geometry94[Math.round(a)][k>>1]
 by('live94').textContent=a.toFixed(1)+'°'
 by('path94').textContent=p.toFixed(1)+' mm'
 const x=8+284*cycle
 by('cursor94').setAttribute('x1',x);by('cursor94').setAttribute('x2',x)
 if(track){
  const j=Math.round(cycle*(track.rows.length-1))
  by('input94').textContent=track.rows[j][k].toFixed(1)+'°'
  if(track.points){
   const frame=track.points[j]
   const project=(idx,side)=>{
    const p=frame[idx]
    return ((side?195:65)+p[side?0:2]*track.scale).toFixed(2)+' '+(78-p[1]*track.scale).toFixed(2)
   }
   const path=indices=>[false,true].map(side=>'M'+indices.map(idx=>project(idx,side)).join('L')).join(' ')
   by('limbs94').setAttribute('d',path([2,1,0,3,4,5])+' '+path([8,7,6,9,10,11])+' '+path([0,6])+' '+path([3,9]))
   by('focus94').setAttribute('d',path([3*k,3*k+1,3*k+2]))
  }
 }
}
function reset(){
 controller?.abort();controller=null;track=null
 by('match94').checked=false;by('file94').value=''
 status('Choose a short clip with one person in full view, or a compatible .mot file.')
 refresh()
}
async function load(file){
 if(!file)return
 controller?.abort()
 const task=controller=new AbortController()
 try{
  let next,msg
  if(/\.(mot|sto)$/i.test(file.name)){
   if(file.size>3000000)throw Error('Motion file exceeds 3 MB.')
   next=parse(await file.text());msg=next.rows.length+' motion samples loaded.'
  }else{
   status('Loading pose model…')
   const {points,total}=await capture94(file,task.signal,(j,n)=>status('Tracking '+j+' / '+n))
   const extent=Math.max(.5,...points.flat(2).map(Math.abs))
   next={points,rows:points.map(coords),dt:.1,scale:59/extent}
   msg=points.length+' of '+total+' frames retained · longest continuous track.'
  }
  if(task!==controller)return
  track=next;by('match94').checked=false;refresh();status(msg)
 }catch(err){if(task===controller)status('Could not load input. '+err.message)}
 finally{if(task===controller){controller=null;by('file94').value=''}}
}
function select(id){
 const panel=by('lab94')
 if(!init){
  init=true
  labels.forEach((n,i)=>by('which94').add(new Option(n,i)))
  panel.ontoggle=()=>{refresh();if(ready)draw()}
  by('which94').onchange=()=>{refresh();draw()}
  by('file94').onchange=e=>load(e.target.files[0])
  by('clear94').onclick=reset
  by('match94').onchange=()=>draw()
  by('mot94').onclick=()=>save('GymBruh.mot',mot(track?.rows||ref,track?.dt||((clips9.has(active)?4:4.2)/120)))
  by('trc94').onclick=()=>save('GymBruh.trc',trc(track.points))
  by('osim94').onclick=async()=>save('GymBruh.osim',await new Response(new Blob([unpack9(osim94)]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer())
 }
 panel.hidden=id<0
 if(active===id)return
 active=id;ref=[]
 by('which94').value=[155,159,160,161].includes(id)?'3':[15,39,42].includes(id)?'1':(id>=151&&id<=192||[78,79,80,81,82,83,84,86].includes(id))?'2':'0'
 reset()
}
function phase(id,t){
 return id===active&&track?.sync&&by('lab94').open&&by('match94').checked?track.sync[Math.round(t*(track.rows.length-1))]/120:t
}
return {select,phase,tick,angles,shortening,parse,mot,trc}
})()
