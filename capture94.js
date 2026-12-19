// Inference stays in the user's browser. No media upload or persistence.
async function capture94(file,signal,progress){
 const source='https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.22-rc.20250304'
 const {FilesetResolver,PoseLandmarker}=await import(source+'/vision_bundle.mjs')
 signal.throwIfAborted()
 const detector=await PoseLandmarker.createFromOptions(await FilesetResolver.forVisionTasks(source+'/wasm'),{
  baseOptions:{modelAssetPath:'https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task'},runningMode:'VIDEO',numPoses:1})
 const video=document.createElement('video'),url=URL.createObjectURL(file)
 video.muted=true;video.playsInline=true;video.preload='auto'
 function wait(event,action){
  return new Promise((resolve,reject)=>{
   const timer=setTimeout(fail,10000)
   function done(){clearTimeout(timer);video.removeEventListener(event,pass);video.removeEventListener('error',fail);signal.removeEventListener('abort',fail)}
   function pass(){done();resolve()}
   function fail(){done();reject(Error('Unable to decode video. Try an MP4 or WebM clip.'))}
   signal.throwIfAborted()
   signal.addEventListener('abort',fail,{once:true})
   video.addEventListener(event,pass,{once:true});video.addEventListener('error',fail,{once:true});action()
  })
 }
 try{
  await wait('loadeddata',()=>video.src=url)
  if(!Number.isFinite(video.duration))await wait('seeked',()=>video.currentTime=1e6)
  const n=Math.min(120,Math.floor(video.duration*10))
  if(!Number.isFinite(n)||n<5)throw Error('Use a clip of at least half a second with a known duration.')
  const markers=[12,14,16,11,13,15,24,26,28,23,25,27]
  const frames=[]
  for(let j=0;j<n;j++){
   signal.throwIfAborted()
   await wait('seeked',()=>video.currentTime=(j+.3)/10)
   const result=detector.detectForVideo(video,100*j+1)
   const p=result.worldLandmarks[0]
   frames.push(p&&markers.every(k=>(p[k].visibility??0)>=.45)?markers.map(k=>[-p[k].z,-p[k].y,p[k].x]):null)
   progress(j+1,n)
  }
  let start=0,longest=[]
  for(let j=0;j<=n;j++)if(!frames[j]){
   if(j-start>longest.length)longest=frames.slice(start,j)
   start=j+1
  }
  if(longest.length<Math.max(5,n*.45))throw Error('Tracking lost. Keep both shoulders, elbows, wrists, hips, knees and ankles visible.')
  return {points:longest,total:n}
 }finally{
  detector.close();video.removeAttribute('src');video.load();URL.revokeObjectURL(url)
 }
}