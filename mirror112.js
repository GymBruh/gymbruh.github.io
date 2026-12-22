// MediaPipe world axes -> mirrored Atlas axes. Preserve Atlas segment lengths.
window.motionMirror=(()=>{
 const button=document.createElement('button'), panel=document.createElement('section')
 button.title='Mirror your movements with the selfie camera'
 button.id='mirrorStart';button.textContent='Motion Mirror'
 panel.id='mirrorPanel';panel.hidden=true
 panel.innerHTML='<video aria-label="Mirrored camera preview" muted playsinline autoplay></video><div role="status"></div><button>Calibrate</button><button>Stop</button>'
 const video=panel.querySelector('video'),status=panel.querySelector('div'),[cal,exit]=panel.querySelectorAll('button')
 $('fuel15').after(button,panel)
 const state={model:null,targets:[],effort:0}
 const controls=document.createElement('section')
 controls.id='mirrorCoach';controls.hidden=true
 controls.innerHTML='<select aria-label="Exercise to track"><option>Free motion</option><option>Squat</option><option>Two-arm curl</option><option>Lateral raise</option><option>Overhead press</option></select><strong></strong><pre></pre><span></span><small></small><button>Reset reps</button>'
 panel.append(controls)
 const [choice,count,angles,cue,legend,clear]=controls.children
 const modes=[
  null,
  ['Knee',155,110,[32,33,34,35,40],'Quads + glutes','Lower','Stand'],
  ['Elbow',150,75,[18,19,20,24],'Elbow flexors','Curl','Lower'],
  ['Arm',25,70,[5,7],'Side delts + cuff','Raise','Lower'],
  ['Elbow',108,150,[4,5,21,22,23],'Delts + triceps','Press','Lower']
 ]
 let reps=0,phase=0,since=null,lastSeen=0,warning='',warnAt=0
 function restart(clearCount=true){
  if(clearCount)reps=0
  phase=0;since=null;lastSeen=0;warning=''
  state.targets=[];state.effort=0
  count.textContent='Reps  '+reps;count.hidden=clear.hidden=!choice.selectedIndex
  angles.textContent=cue.textContent=legend.textContent=''
 }
 choice.onchange=clear.onclick=()=>{restart();draw()}
 const degrees=(u,v)=>Math.acos(Math.max(-1,Math.min(1,dot(unit(u),unit(v)))))*180/Math.PI
 function analyse(p,now){
  const pair=(a,b,c)=>[0,1].map(i=>degrees(sub(p[a+i],p[b+i]),sub(p[c+i],p[b+i])))
  const m={Elbow:pair(11,13,15),Arm:pair(13,11,23),Hip:pair(11,23,25),Knee:pair(23,25,27)}
  if(!Object.values(m).flat().every(Number.isFinite)){restart(false);return}
  if(now-lastSeen>600)restart(false)
  lastSeen=now
  angles.textContent='Joint    L    R\n'+Object.entries(m).map(([k,v])=>k.padEnd(6)+v.map(n=>String(Math.round(n)).padStart(4)+'°').join('')).join('\n')
  const mode=choice.selectedIndex
  if(!mode){cue.textContent='Choose a lift to count reps';return}
  const [key,start,end,targets,label,out,back]=modes[mode]
  const values=m[key],progress=values.map(v=>(v-start)/(end-start))
  const overhead=[0,1].every(i=>p[15+i][2]>p[11+i][2])
  const wide=[0,1].every(i=>Math.abs(p[13+i][0]-p[11+i][0])>.12)
  const valid=mode===4?overhead:mode===3?wide:mode===1?Math.max(...m.Hip)<155:Math.max(...m.Arm)<50
  const atStart=Math.max(...progress)<=0&&(mode!==4||overhead)
  const atEnd=Math.min(...progress)>=1&&valid
  const reached=phase===1?atEnd:atStart
  if(!reached)since=null
  else if(since===null)since=now
  else if(now-since>=110){
   if(phase===2){reps++;phase=1}else phase++
   since=null
  }
  count.textContent='Reps  '+reps
  const delta=Math.abs(values[0]-values[1])
  let tip=''
  if(mode===1&&Math.min(...m.Knee)<125&&Math.max(...m.Hip)>155)tip='Check hip bend or camera view'
  if(mode===2&&Math.max(...m.Arm)>40)tip='Upper arms drifting forward'
  if(mode===3&&Math.min(...m.Elbow)<125)tip='Check elbow bend'
  if(mode===3&&Math.max(...m.Arm)>60&&!wide)tip='Raise to the sides'
  if(mode===4&&!overhead)tip='Start with hands above shoulders'
  if(mode===4&&Math.abs(p[11][0]-p[23][0]+p[12][0]-p[24][0])>.22)tip='Check sideways lean'
  if(delta>24)tip='Sides differ · check symmetry'
  if(tip!==warning){warning=tip;warnAt=now}
  cue.textContent=tip&&now-warnAt>300?tip:phase===0?(mode===4?'Bend elbows to start':mode===3?'Arms down to start':'Straighten to start'):phase===1?out:back
  state.targets=targets
  state.effort=Math.min(1,Math.max(0,(progress[0]+progress[1])/2))
  legend.textContent='Estimated focus · '+label+' · based on pose only'
 }

 const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
 function align(a,b){
  const u=unit(a),v=unit(b),axis=cross(u,v),cos=dot(u,v)
  if(cos<-.9999){
   const n=unit(cross(u,[1,0,0]))
   return x=>sub(mul(n,2*dot(n,x)),x)
  }
  return x=>add(add(mul(x,cos),cross(axis,x)),mul(axis,dot(axis,x)/(1+cos)))
 }
 const midpoint=(a,b)=>mul(add(a,b),.5)
 let timeout,baseline=null,smooth=null,session=0,stream,tracker,raf,last=0,stamp=-1
 function poseFrame(points){
  const ids=[11,12,13,14,15,16,23,24,25,26,27,28]
  if(!points||!ids.every(i=>points[i]?.visibility>=.5&&[points[i].x,points[i].y,points[i].z].every(Number.isFinite)))return null
  const p=[]
  for(const i of ids){
   const {x,y,z}=points[i],v=[-x,z,-y]
   p[i]=smooth?add(mul(smooth[i],.55),mul(v,.45)):v
  }
  const dir=(i,j)=>sub(p[j],p[i])
  const up=sub(midpoint(p[11],p[12]),midpoint(p[23],p[24]))
  const front=cross(up,dir(11,12))
  if(Math.hypot(...front)<.015)return null
  smooth=p
  const height=midpoint(p[23],p[24])[2]-midpoint(p[27],p[28])[2]
  if(baseline===null){
   if(height<.42)return null
   baseline=height
  }
  const base=[0,0,Math.max(-.55,Math.min(.16,.807*(height/baseline-1)))]
  const Z=unit(up),Y=unit(front),X=cross(Y,Z)
  const torso=([x,y,z])=>add(add(mul(X,x),mul(Y,y)),mul(Z,z))
  const root=bone([0,0,0],base,torso),mat=[root,root]
  for(const i of [0,1]){
   const s=i?1:-1
   for(const arm of [true,false]){
    const j=(arm?11:23)+i
    const [a,b,c]=arm?[[s*.225,.035,.49],[s*.25,.015,.19],[s*.355,-.05,-.05]]:
     [[s*.1,.02,0],[s*.1,.02,-.414],[s*.1,.02,-.807]]
    const first=dir(j,j+2),second=dir(j+2,j+4)
    if(Math.min(Math.hypot(...first),Math.hypot(...second))<.035)return null
    const r=align(sub(b,a),first),t=align(sub(c,b),second)
    const start=add(base,torso(a)),mid=add(start,r(sub(b,a))),end=add(mid,t(sub(c,b)))
    mat.push(bone(a,start,r),bone(b,mid,t),bone(c,end,arm?t:v=>v))
   }
  }
  return {bones:mat.flat()}
 }
 function reset(){
  restart();baseline=smooth=state.model=null
  status.textContent='Stand tall, head to feet in frame'
  draw()
 }
 function stop(msg=''){
  clearTimeout(timeout);controls.hidden=true;restart();session++;cancelAnimationFrame(raf)
  stream?.getTracks().forEach(t=>t.stop());stream=null;video.srcObject=null
  tracker?.close();tracker=null;state.model=smooth=baseline=null
  panel.hidden=!msg;button.hidden=!!msg;status.textContent=msg
  video.hidden=cal.hidden=!!msg;exit.textContent=msg?'Close':'Stop'
  draw()
 }
 function tick(now){
  if(gear||exercise||isolated||document.hidden||!$('c').getClientRects().length)return stop()
  if(now-last>50&&video.readyState>=2&&stamp!==video.currentTime){
   last=now;stamp=video.currentTime
   try{
    const result=tracker.detectForVideo(video,now)
    const frame=poseFrame(result.worldLandmarks?.[0])
    if(frame){analyse(smooth,now);state.model=frame;status.textContent='Live · mirrored';draw()}
    else{smooth=null;restart(false);if(state.model){state.model=null;draw()}status.textContent='Paused · stand fully in view'}
   }catch(e){console.warn(e);return stop('Tracking failed. Restart Motion Mirror.')}
  }
  raf=requestAnimationFrame(tick)
 }
 button.onclick=async()=>{
  if(gear||exercise||isolated)return stop('Return to full Anatomy first.')
  const token=++session
  button.hidden=true;panel.hidden=false;video.hidden=false;cal.hidden=true
  status.textContent='Allow selfie camera · video stays on device'
  let stage='Camera unavailable. Allow camera access and retry.'
  try{
   const feed=await navigator.mediaDevices.getUserMedia({video:{facingMode:'user',width:{ideal:640},height:{ideal:480}},audio:false})
   if(session!==token){feed.getTracks().forEach(t=>t.stop());return}
   stream=feed;feed.getVideoTracks()[0].onended=()=>{if(token===session)stop()}
   video.srcObject=feed;await video.play()
   if(token!==session)return
   stage='Could not load tracking. Check connection and retry.'
   status.textContent='Loading pose model…'
   timeout=setTimeout(()=>{if(token===session)stop('Model loading timed out. Try again.')},45000)
   const url='https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14'
   const {FilesetResolver,PoseLandmarker}=await import(url+'/vision_bundle.mjs')
   const files=await FilesetResolver.forVisionTasks(url+'/wasm')
   if(token!==session)return
   const model=await PoseLandmarker.createFromOptions(files,{baseOptions:{modelAssetPath:'https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task'},runningMode:'VIDEO',numPoses:1})
   if(token!==session){model.close();return}
   clearTimeout(timeout);controls.hidden=false;tracker=model;cal.hidden=false;stamp=-1;home();reset();raf=requestAnimationFrame(tick)
  }catch(e){if(token===session)stop(stage)}
 }
 cal.onclick=reset;exit.onclick=()=>stop()
 for(const name of ['pagehide','visibilitychange'])window.addEventListener(name,()=>{if(!panel.hidden&&(name==='pagehide'||document.hidden))stop()})
 return state
})()