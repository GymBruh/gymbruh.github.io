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
 const remote=document.createElement('button'),meter=document.createElement('progress')
 remote.id='mirrorRemote';remote.type='button';remote.hidden=true
 meter.max=1;meter.hidden=true
 panel.insertBefore(remote,controls);panel.insertBefore(meter,controls)
 const idle='Bent arm · by shoulder · 1.2s'
 const actions={Victory:['✌️','Record'],Closed_Fist:['✊','End clip'],Thumb_Up:['👍','Calibrate'],Thumb_Down:['👎','Exit 2s'],Pointing_Up:['☝️','Next lift'],Open_Palm:['🖐️','Zoom stats'],ILoveYou:['🤟','Zoom back']}
 const guide=document.createElement('section'),badge=document.createElement('b')
 guide.id='mirrorHelp';badge.id='clipStatus';badge.hidden=true
 panel.prepend(badge)
 panel.insertBefore(guide,controls)
 cal.hidden=true
 const clips=document.createElement('dialog')
 clips.id='mirrorClips'
 clips.innerHTML='<h2>Motion Mirror clips</h2><p>Save before leaving this page. Silent 3D replay only.</p><button>Close</button>'
 document.body.append(clips)
 clips.querySelector('button').onclick=()=>clips.close()
 const saved=document.createElement('button')
 saved.textContent='Clips';saved.hidden=true
 guide.append(saved)
 saved.onclick=()=>clips.showModal()
 const library=document.createElement('button')
 library.id='mirrorLibrary';library.hidden=true;library.textContent='Saved clips'
 button.after(library);library.onclick=saved.onclick
 let recording=null,frames=0
 function paintClip(now){
  try{recording?.paint(now)}catch{finishClip();message('Clip interrupted')}
 }
 function finishClip(){
  if(!recording)return
  const rec=recording;recording=null;badge.hidden=true
  if(rec.state!=='inactive')rec.stop()
 }
 function startClip(){
  if(recording)return
  try{
   const surface=document.createElement('canvas')
   surface.width=720;surface.height=960
   const pen=surface.getContext('2d'),chunks=[],started=performance.now()
   const rec=new MediaRecorder(surface.captureStream(24),{videoBitsPerSecond:2600000})
   rec.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)}
   rec.onerror=()=>{finishClip();message('Recording interrupted')}
   rec.onstop=()=>{
    rec.stream.getTracks().forEach(t=>t.stop())
    if(!chunks.length){message('No frames saved');return}
    const type=chunks[0].type||rec.mimeType,link=document.createElement('a')
    link.href=URL.createObjectURL(new Blob(chunks,{type}))
    link.download='GymBruh-'+Date.now()+(type.includes('mp4')?'.mp4':'.webm')
    link.textContent='Download clip '+(clips.querySelectorAll('a').length+1)
    clips.append(link);saved.hidden=false;library.hidden=false
    if(panel.hidden&&!clips.open&&!document.hidden)clips.showModal()
   }
   rec.start(1000);recording=rec;badge.hidden=false;frames=0
   rec.paint=now=>{
    if(now-frames<39)return
    frames=now
    const seconds=Math.floor((now-started)/1000)
    if(seconds>=300){finishClip();message('5 min clip saved');return}
    badge.textContent='● REC '+Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0')
    const canvas=$('c'),scale=Math.min(720/canvas.width,700/canvas.height)
    pen.fillStyle='#101612';pen.fillRect(0,0,720,960)
    pen.drawImage(canvas,(720-canvas.width*scale)/2,40+(700-canvas.height*scale)/2,canvas.width*scale,canvas.height*scale)
    pen.font='bold 34px system-ui';pen.fillStyle='#c2ff42'
    pen.fillText('GymBruh  /  '+choice.value,20,40)
    pen.fillText(count.hidden?'Free motion':count.textContent,24,820)
    pen.font='24px monospace';pen.fillStyle='white'
    angles.textContent.split('\n').forEach((s,i)=>pen.fillText(s,400,756+i*33))
    pen.fillText(cue.textContent,24,880,340)
   }
  }catch{badge.hidden=false;badge.textContent='Recording unavailable';message('Recording unavailable')}
 }
 let noticeText='',calibrating=false
 function message(text){noticeText=text;notice=performance.now()+2100;status.textContent=text}
 function command(name){
  cancelHold()
  if(name==='Thumb_Down'){stop();return true}
  if(name==='Thumb_Up'){reset(false);calibrating=true;message('Stand tall · setting height')}
  if(name==='Victory'){startClip();if(recording)message('Recording 3D replay')}
  if(name==='Closed_Fist'){if(recording){finishClip();message('Clip saved')}else message('No active clip')}
  if(name==='Pointing_Up'){choice.selectedIndex=(choice.selectedIndex+1)%choice.length;choice.onchange();message(choice.value)}
  if(name==='Open_Palm'||name==='ILoveYou'){
   panel.classList.toggle('bigStats',name==='Open_Palm');panel.scrollTop=0;resize()
   message(name==='Open_Palm'?'🤟 Zoom back':'Command view')
  }
  return false
 }
 for(const [key,[icon,label]] of Object.entries(actions)){
  const b=document.createElement('button')
  b.dataset.action=key;b.textContent=icon+' '+label;b.onclick=()=>command(key)
  guide.insertBefore(b,saved)
 }
 guide.hidden=true
 remote.title='Hold for 1.2 seconds, or 2 seconds to exit. Lower hand between commands. Tap to disable.'
 let detector,enabled=true,held='',began=0,samples=0,locked=false,lastCheck=0,releaseAt=0,notice=0
 const crop=document.createElement('canvas')
 crop.width=crop.height=256
 const ctx=crop.getContext('2d')
 function cancelHold(){
  held='';samples=0;meter.hidden=true;meter.value=0
 }
 function disable(){
  detector?.close();detector=null;cancelHold()
  remote.textContent='Touch controls only'
  remote.disabled=true
 }
 remote.onclick=()=>{
  enabled=!enabled;cancelHold();locked=false
  remote.setAttribute('aria-pressed',String(enabled))
  remote.textContent=enabled?idle:'Gestures off · tap to enable'
 }
 async function prepare(token,GestureRecognizer,files){
  remote.hidden=false;remote.disabled=true;remote.textContent='Loading hand gestures…'
  enabled=true;locked=false;lastCheck=releaseAt=notice=0
  try{
   const task=await GestureRecognizer.createFromOptions(files,{baseOptions:{modelAssetPath:'https://storage.googleapis.com/mediapipe-models/gesture_recognizer/gesture_recognizer/float16/1/gesture_recognizer.task'},runningMode:'IMAGE',numHands:1})
   if(token!==session){task.close();return}
   detector=task;remote.disabled=false;remote.setAttribute('aria-pressed','true');remote.textContent=idle
  }catch{if(token===session)disable()}
 }
 function hold(signal,now){
  if(now-lastCheck>650)cancelHold()
  lastCheck=now
  if(locked){
   if(signal)releaseAt=0
   else if(!releaseAt)releaseAt=now
   else if(now-releaseAt>550)locked=false
   if(locked)return false
  }
  if(!signal){cancelHold();remote.textContent=idle;return false}
  if(signal!==held){cancelHold();held=signal;began=now}
  samples++
  const name=signal.slice(0,-1),duration=name==='Thumb_Down'?2000:1200
  meter.hidden=false;meter.value=Math.min(1,(now-began)/duration)
  remote.textContent=actions[name].join(' ')+' '+Math.round(meter.value*100)+'%'
  if(meter.value<1||samples<5)return false
  cancelHold()
  locked=true;releaseAt=0;remote.textContent='Lower hand to resume'
  return command(name)
 }
 function checkHands(points,now,tracked){
  if(!detector||!enabled||now-lastCheck<165)return false
  let signal=''
  try{
   if(points){
    const w=video.videoWidth,h=video.videoHeight
    const span=Math.hypot((points[11].x-points[12].x)*w,(points[11].y-points[12].y)*h)
    // Crop around raised wrists to help the hand model at full-body distance.
    for(const i of [0,1]){
     const wrist=points[15+i],shoulder=points[11+i]
     if(wrist.visibility<.55||shoulder.visibility<.5||wrist.y>shoulder.y+.14||wrist.y<shoulder.y-.23)continue
     const elbow=points[13+i]
     if(!elbow||elbow.visibility<.45||wrist.y>elbow.y-.035||
        Math.abs(wrist.x-shoulder.x)*w>span*.87||span<20)continue
     const upper=[(shoulder.x-elbow.x)*w,(shoulder.y-elbow.y)*h,0]
     const lower=[(wrist.x-elbow.x)*w,(wrist.y-elbow.y)*h,0]
     if(!(degrees(upper,lower)<130))continue
     const size=Math.min(w,h,Math.max(92,span*1.12))
     const finger=points[19+i]
     const x=(finger.visibility>.5?(wrist.x+finger.x)/2:wrist.x)*w
     const y=(finger.visibility>.5?(wrist.y+finger.y)/2:wrist.y)*h
     ctx.clearRect(0,0,256,256)
     ctx.drawImage(video,x-size/2,y-size/2,size,size,0,0,256,256)
     const top=detector.recognize(crop).gestures?.[0]?.[0]
     if(top?.score>=.78&&Object.hasOwn(actions,top.categoryName)){
      if(signal){signal='';break}
      signal=top.categoryName+i
     }
    }
   }
  }catch{disable();return false}
  return hold(signal,now)
 }
 function focusView(on){
  $('c').parentElement.classList.toggle('mirrorWide',on)
  resize()
 }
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
  angles.textContent+='\nWrist '+wrists.map(n=>n==null?'   —':String(Math.round(n)).padStart(4)+'°').join('')
  const mode=choice.selectedIndex
  if(!mode){legend.textContent='Calibrate sets standing height. Clips save the 3D model only.';cue.textContent='Choose a lift to count reps';return}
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
   if(phase===2){reps++;if(count.animate&&!matchMedia("(prefers-reduced-motion: reduce)").matches)count.animate([{color:"#fff",transform:"scale(1.07)"},{color:"#c2ff42",transform:"scale(1)"}],250);phase=1}else phase++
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
 // Swing a segment without choosing a new twist axis at every frame.
 const len=v=>Math.hypot(...v)
 const project=(v,n)=>sub(v,mul(n,dot(n,v)))
 const clamp=(x,lo,hi)=>Math.max(lo,Math.min(hi,x))
 const spin=(axis,a,v)=>add(add(mul(v,Math.cos(a)),mul(cross(axis,v),Math.sin(a))),mul(axis,dot(axis,v)*(1-Math.cos(a))))
 function align(a,b){
  const u=unit(a),v=unit(b),axis=cross(u,v),cos=dot(u,v)
  if(len(axis)<1e-7){
   if(cos>0)return x=>x
   const n=unit(cross(u,Math.abs(u[0])<.8?[1,0,0]:[0,1,0]))
   return x=>sub(mul(n,2*dot(n,x)),x)
  }
  const n=unit(axis),angle=Math.atan2(len(axis),cos)
  return x=>spin(n,angle,x)
 }
 function limit(u,v,max){
  const angle=degrees(u,v)
  if(angle<=max)return v
  const n=cross(u,v)
  return len(n)<1e-6?u:spin(unit(n),max*rad,u)
 }
 let axes={},roll=[0,0],wrists=[null,null]
 function transport(key,rest,target){
  const old=axes[key]
  const swing=align(old?.target||rest,target)
  const basis=(old?.basis||[[1,0,0],[0,1,0],[0,0,1]]).map(swing)
  axes[key]={target,basis}
  return v=>add(add(mul(basis[0],v[0]),mul(basis[1],v[1])),mul(basis[2],v[2]))
 }
 function signed(u,v,n){return Math.atan2(dot(n,cross(u,v)),dot(u,v))}
 const midpoint=(a,b)=>mul(add(a,b),.5)
 let timeout,baseline=null,smooth=null,session=0,stream,tracker,raf,last=0,stamp=-1
 let partial=false
 function poseFrame(points){
  const ids=[11,12,23,24,25,26,27,28]
  partial=false
  if(!points||!ids.every(i=>points[i]?.visibility>=.5&&[points[i].x,points[i].y,points[i].z].every(Number.isFinite)))return null
  const p=[]
  for(const i of ids){
   const {x,y,z}=points[i],v=[-x,z,-y]
   p[i]=smooth?add(mul(smooth[i],.55),mul(v,.45)):v
  }
  for(const i of [13,14,15,16]){
   const q=points[i],parent=i-2
   if(q&&q.visibility>=.32&&[q.x,q.y,q.z].every(Number.isFinite)){
    const v=[-q.x,q.z,-q.y]
    p[i]=smooth?add(mul(smooth[i],.55),mul(v,.45)):v
   }else{
    partial=true
    const ref=smooth?sub(smooth[i],smooth[parent]):(i>14?sub(p[parent],p[parent-2]):[0,0,-.28])
    p[i]=add(p[parent],ref)
   }
  }
  if(!smooth){axes={};roll=[0,0]}
  for(const i of [17,18,19,20,21,22,29,30,31,32]){
   const q=points[i]
   if((partial&&i<23)||!q||q.visibility<.55||![q.x,q.y,q.z].every(Number.isFinite))continue
   const v=[-q.x,q.z,-q.y]
   p[i]=smooth?.[i]?add(mul(smooth[i],.55),mul(v,.45)):v
  }
  const dir=(i,j)=>sub(p[j],p[i])
  const up=sub(midpoint(p[11],p[12]),midpoint(p[23],p[24]))
  const front=cross(up,dir(11,12))
  if(Math.hypot(...front)<.015)return null
  smooth=p
  const height=midpoint(p[23],p[24])[2]-midpoint(p[27],p[28])[2]
  if(baseline===null){
   if(height<.42||[23,24].some(i=>degrees(dir(i+2,i),dir(i+2,i+4))<150))return null
   baseline=height
  }
  const base=[0,0,Math.max(-.55,Math.min(.16,.807*(height/baseline-1)))]
  const Z=unit(up),Y=unit(front),X=cross(Y,Z)
  const torso=([x,y,z])=>add(add(mul(X,x),mul(Y,y)),mul(Z,z))
  const hipAxis=len(dir(23,24))>.06?unit(dir(23,24)):X
  const root=bone([0,0,0],base,torso),mat=[root,root]
  for(const i of [0,1]){
   const s=i?1:-1
   for(const arm of [true,false]){
    const j=(arm?11:23)+i
    const [a,b,c]=arm?[[s*.225,.035,.49],[s*.25,.015,.19],[s*.355,-.05,-.05]]:
     [[s*.1,.02,0],[s*.1,.02,-.414],[s*.1,.02,-.807]]
    const first=dir(j,j+2),second=dir(j+2,j+4)
    if(Math.min(Math.hypot(...first),Math.hypot(...second))<.035)return null
    const u=unit(first),raw=unit(second)
    let v=limit(u,raw,150)
    if(!arm){
     // Project flexion onto the thigh's sagittal plane; allow modest stance rotation.
     const side=project(hipAxis,u)
     if(len(side)>.2){
      const axis=unit(side),back=cross(axis,u)
      const depth=dot(raw,back)
      const yaw=depth>.08?clamp(Math.atan2(dot(raw,axis),depth),-.42,.42):0
      const bend=clamp(Math.atan2(depth,dot(raw,u)),0,150*rad)
      v=spin(spin(u,yaw,axis),bend,u)
     }
    }
    // Steer the upper arm toward the observed hinge plane only when bent.
    const swing=transport(j,sub(b,a),u)
    let r=swing
    const bendPlane=project(v,u)
    if(arm&&len(bendPlane)>.18){
     const ref=swing(unit(project([0,-1,0],unit(sub(b,a)))))
     const correction=clamp(signed(ref,unit(bendPlane),u),-.14,.14)
     r=x=>spin(u,correction,swing(x))
     axes[j].basis=[[1,0,0],[0,1,0],[0,0,1]].map(r)
    }
    const lower=transport(j+2,sub(c,b),v)
    let t=lower,distal=x=>x
    if(arm){
     // Infer forearm roll from the index-to-pinky line. Bend only at the wrist.
     const wrist=p[15+i],pink=p[17+i],index=p[19+i],thumb=p[21+i]
     const fingers=index&&pink?sub(midpoint(index,pink),wrist):null
     const palm=fingers&&len(fingers)>.035&&len(fingers)<.24?unit(fingers):null
     const spread=palm&&project(sub(index,pink),palm)
     const neutral=unit(sub(c,b))
     const edge=unit(project([0,-1,0],neutral))
     let twist=0
     if(spread&&len(spread)>.012){
      const across=thumb?add(spread,mul(project(sub(thumb,wrist),palm),.25)):spread
      const ref=align(v,palm)(lower(edge))
      if(len(across)>.01)twist=clamp(signed(ref,across,palm),-1.48,1.48)
     }
     roll[i]+=clamp((twist-roll[i])*.32,-.17,.17)
     t=x=>spin(v,roll[i]*.45,lower(x))
     const axis=spin(v,roll[i],lower(edge)),normal=cross(v,axis)
     let hand=v
     wrists[i]=null
     if(palm){
      const flex=clamp(Math.atan2(dot(palm,normal),dot(palm,v)),-1.05,1.05)
      const dev=clamp(Math.asin(clamp(dot(palm,axis),-1,1)),-.48,.32)
      hand=add(mul(spin(axis,-flex,v),Math.cos(dev)),mul(axis,Math.sin(dev)))
      wrists[i]=degrees(v,hand)
     }
     const bend=align(v,hand)
     const bind=align(rotate(rotate([0,0,-1],0,-s*18),-22),neutral)
     distal=x=>bend(spin(v,roll[i],lower(bind(x))))
    }else{
     const heel=p[29+i],toe=p[31+i],foot=heel&&toe&&sub(toe,heel)
     if(foot&&len(foot)>.055){
      const forward=limit([0,-1,0],unit(foot),65)
      const ankle=clamp(degrees(v,forward),60,135)
      if(len(cross(v,forward))>.001)distal=align([0,-1,0],spin(unit(cross(v,forward)),ankle*rad,v))
     }
    }
    const start=add(base,torso(a)),mid=add(start,r(sub(b,a))),end=add(mid,t(sub(c,b)))
    mat.push(bone(a,start,r),bone(b,mid,t),bone(c,end,distal))
   }
  }
  return {bones:mat.flat()}
 }
 function reset(clearCount=true){
  restart(clearCount);baseline=smooth=state.model=null
  status.textContent='Stand tall, head to feet in frame'
  draw()
 }
 function stop(msg=''){
  finishClip();guide.hidden=true;panel.classList.remove('bigStats');calibrating=false
  remote.hidden=true;cancelHold();detector?.close();detector=null
  clearTimeout(timeout);controls.hidden=true;restart();session++;cancelAnimationFrame(raf)
  stream?.getTracks().forEach(t=>t.stop());stream=null;video.srcObject=null
  tracker?.close();tracker=null;state.model=smooth=baseline=null
  panel.hidden=!msg;button.hidden=!!msg;status.textContent=msg
  video.hidden=cal.hidden=!!msg;exit.hidden=false;exit.textContent=msg?'Close':'Stop'
  focusView(!!msg);if(!msg&&clips.querySelector('a')&&!clips.open&&!document.hidden)clips.showModal()
 }
 function tick(now){
  if(gear||exercise||isolated||document.hidden||!$('c').getClientRects().length)return stop()
  if(now-last>50&&video.readyState>=2&&stamp!==video.currentTime){
   last=now;stamp=video.currentTime
   try{
    const result=tracker.detectForVideo(video,now)
    const frame=poseFrame(result.worldLandmarks?.[0])
    if(checkHands(result.landmarks?.[0],now,!!frame))return
    if(frame&&!smooth){draw();raf=requestAnimationFrame(tick);return}
    if(frame){
     if(calibrating){calibrating=false;message('✓ Standing height set')}
     if(held||locked){phase=0;since=null;cue.textContent=held?'Hold steady':'Lower hand to resume'}
     else if(partial&&choice.selectedIndex!==1){restart(false);cue.textContent='Bring hands into view'}
     else analyse(smooth,now)
     if(partial)angles.textContent=angles.textContent.replace(/^(Elbow|Arm|Wrist).*$/gm,'$1   —   —')
     state.model=frame
     status.textContent=now<notice?noticeText:partial?'Arm estimated':'Live · mirrored'
     draw();paintClip(now)
    }
    else{restart(false);status.textContent=calibrating?'Stand tall · show feet':'Step into view · show hips and feet';if(recording){draw();paintClip(now)}}
   }catch(e){console.warn(e);return stop('Tracking failed. Restart Motion Mirror.')}
  }
  raf=requestAnimationFrame(tick)
 }
 button.onclick=async()=>{
  if(gear||exercise||isolated)return stop('Return to full Anatomy first.')
  const token=++session
  badge.hidden=true;panel.scrollTop=0;focusView(true);button.hidden=true;panel.hidden=false;video.hidden=false;cal.hidden=true
  status.textContent='Allow selfie camera · video stays on device'
  let stage='Camera unavailable. Allow camera access and retry.'
  try{
   const feed=await navigator.mediaDevices.getUserMedia({video:{facingMode:'user',width:{ideal:1280},height:{ideal:720}},audio:false})
   if(session!==token){feed.getTracks().forEach(t=>t.stop());return}
   stream=feed;feed.getVideoTracks()[0].onended=()=>{if(token===session)stop()}
   video.srcObject=feed;await video.play()
   if(token!==session)return
   stage='Could not load tracking. Check connection and retry.'
   status.textContent='Loading pose model…'
   timeout=setTimeout(()=>{if(token===session)stop('Model loading timed out. Try again.')},45000)
   const url='https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14'
   const {FilesetResolver,PoseLandmarker,GestureRecognizer}=await import(url+'/vision_bundle.mjs')
   const files=await FilesetResolver.forVisionTasks(url+'/wasm')
   if(token!==session)return
   const model=await PoseLandmarker.createFromOptions(files,{baseOptions:{modelAssetPath:'https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task'},runningMode:'VIDEO',numPoses:1})
   if(token!==session){model.close();return}
   clearTimeout(timeout);controls.hidden=false;tracker=model;guide.hidden=false;exit.hidden=cal.hidden=true;stamp=-1;home();reset();prepare(token,GestureRecognizer,files);raf=requestAnimationFrame(tick)
  }catch(e){if(token===session){console.warn(String(e));stop(stage)}}
 }
 cal.onclick=()=>reset(false);exit.onclick=()=>stop()
 for(const name of ['pagehide','visibilitychange'])window.addEventListener(name,()=>{if(!panel.hidden&&(name==='pagehide'||document.hidden))stop()})
 return state
})()

