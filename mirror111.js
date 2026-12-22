// MediaPipe world axes -> mirrored Atlas axes. Preserve Atlas segment lengths.
window.motionMirror=(()=>{
 const button=document.createElement('button'), panel=document.createElement('section')
 button.title='Mirror your movements with the selfie camera'
 button.id='mirrorStart';button.textContent='Motion Mirror'
 panel.id='mirrorPanel';panel.hidden=true
 panel.innerHTML='<video aria-label="Mirrored camera preview" muted playsinline autoplay></video><div role="status"></div><button>Calibrate</button><button>Stop</button>'
 const video=panel.querySelector('video'),status=panel.querySelector('div'),[cal,exit]=panel.querySelectorAll('button')
 $('fuel15').after(button,panel)
 const state={model:null}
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
  baseline=smooth=state.model=null
  status.textContent='Stand tall, head to feet in frame'
  draw()
 }
 function stop(msg=''){
  clearTimeout(timeout);session++;cancelAnimationFrame(raf)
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
    if(frame){state.model=frame;status.textContent='Live · mirrored';draw()}
    else{smooth=null;status.textContent='Paused · stand fully in view'}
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
   clearTimeout(timeout);tracker=model;cal.hidden=false;stamp=-1;home();reset();raf=requestAnimationFrame(tick)
  }catch(e){if(token===session)stop(stage)}
 }
 cal.onclick=reset;exit.onclick=()=>stop()
 for(const name of ['pagehide','visibilitychange'])window.addEventListener(name,()=>{if(!panel.hidden&&(name==='pagehide'||document.hidden))stop()})
 return state
})()
