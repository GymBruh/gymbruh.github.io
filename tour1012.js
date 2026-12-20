;(()=>{
 const phases=[
  ['Learn the Atlas','Anatomy','View Controls','Muscle Search','Muscle Guide'],
  ['Explore Exercises','3D Movement','Equipment','Favourites','Starter Plan'],
  ['Build Your Routine','Weekly Plan','Exercise Order','Log Your Sets','Week Review'],
  ['Meet Dracielite','Local Coach','Gemini Setup','Plan Sharing','Home & Replay']
 ]
 const pick=s=>document.querySelector(s)
 function input(id,v){
  const el=$(id);el.value=v;el.dispatchEvent(new Event('input',{bubbles:true}))
 }
 function anatomy(){
  setMode(false);$('reset').click()
  if(vivid)$('palette').click()
 }
 function chest(){
  anatomy();input('q','chest');mobile101.open('browse')
 }
 function muscle(){
  chest();pick('#list button').click();mobile101.open('guide')
 }
 function move(id=168,frame=260){
  setMode(false);openMove(id)
  const bar=pick('#transport input')
  bar.value=frame;bar.oninput()
 }
 function lab(id=168,frame=260){
  move(id,frame);mobile101.open('motion');$('lab94').open=true
  $('sens11').open=false
  $('which94').value=id===168?'2':'0';$('which94').onchange()
  $('use97').checked=$('use98').checked=true
  $('use97').onchange();draw()
 }
 function gearDemo(){
  setMode(true);loadGear('Leg Press Machine')
  $('seek11').value=50;$('seek11').oninput()
 }
 function likes(){
  favourites105.reset({favourites:[]});move(35)
  pick('#study9 [data-love]').click()
 }
 function starter(generate){
  likes();$('openFav105').click()
  const f=$('make105');f.elements.days.value=4;f.elements.sets.value=40
  if(generate)f.requestSubmit()
 }
 function week(page,stage=0){tracker.demoWeek(page,stage)}
 function chat(){
  $('ask107').click();$('clear107').click()
  inputChat('Front Squat')
 }
 function inputChat(q){
  pick('#send107 input').value=q;$('send107').requestSubmit()
 }
 function sharing(on){
  $('ask107').click()
  $('share107').hidden=false;$('week107').checked=on
  $('mode107').textContent='Preview only · Gemini is disconnected'
 }
 function gravity(knee=false){
  lab(knee?168:96);$('use97').checked=false;$('use97').onchange();draw()
 }
 function sample(){
  lab(168);const rows=Array.from({length:61},(_,j)=>lab94.angles(frame93(168,j/60)).map(x=>x*.8))
  const data=new DataTransfer()
  data.items.add(new File([lab94.mot(rows,4/60)],'example.mot'))
  $('file94').files=data.files;$('file94').dispatchEvent(new Event('change'))
 }
 const steps=[
 ['atlas','Explore Anatomy',[
 ['#c','Start with the full atlas. The model opens with no muscle selected. Drag across it to rotate.',anatomy],
 ['#c','Here is a quarter turn and a closer look. Pinch or use + and − to change the zoom.',()=>{anatomy();angle=1.2;z=1.36;draw()}],
 ['#reset','Reset returns to the starting camera. In an exercise it restores that movement’s camera.',anatomy]]],
 ['view','Adjust the View',[
 ['#back','Back turns the model around. Front brings it back to face you.',()=>{anatomy();$('back').click();mobile101.open('view')}],
 ['#palette','Color separates neighbouring muscle groups. Watch the atlas change behind the controls.',()=>{anatomy();$('palette').click();mobile101.open('view')}],
 ['#gap','Muscle Spacing is now 35%. This pulls the layers apart for inspection. Zero brings them back together.',()=>{anatomy();input('gap',35);mobile101.open('view')}]]],
 ['browse','Find a Muscle',[
 ['#q','Browse is open. Searching for “chest” narrows the muscle index.',chest],
 ['#split','Push is now selected. The split filter works alongside the search term.',()=>{chest();$('split').value='Push';$('split').onchange()}],
 ['#list button','The first match opens its anatomy guide. The exercise selector above the index searches movements separately.',chest]]],
 ['guide','Read the Muscle Guide',[
 [innerWidth<=850?'#name101':'#titleM','The first chest result is selected. Its guide shows the muscle name and its role.',muscle],
 ['#c','Isolate hides neighbouring muscles. Drag the isolated muscle to inspect it, then use Isolate again to bring the body back.',()=>{muscle();$('iso').click();mobile101.close()}],
 ['#c','Zoom to Muscle keeps surrounding anatomy visible for context.',()=>{muscle();$('focusM').click();mobile101.close()}],
 ['#moves button','Exercises appear below the guide. Selecting one loads the movement on the same model.',muscle]]],
 ['motion','Watch an Exercise',[
 ['#c','Front Squat is loaded. Follow the bar and elbows as the model rises. The next step pauses playback.',()=>{move(168,0);pick('#transport button').click()}],
 ['#transport','The slider has moved partway through the rep. Play resumes it. The speed button cycles through full, half and quarter speed.',()=>move()],
 ['#study9 .row','Side View turns the camera. Knee flexion is the estimated bend at this frame, in degrees.',()=>{move();$('side9').click();mobile101.open('motion')}],
 ['#frame9','The frame buttons step through 121 positions. This example advances one frame. The percentage tracks the cycle.',()=>{move();$('next9').click();mobile101.open('motion')}],
 [innerWidth<=850?'#actions101 [data-panel=motion]':'#lab94>summary','Motion Lab is open for Front Squat. The next steps walk through the readings on this paused rep.',()=>lab()],
 ['#which94','Right Knee is selected. Switch sides or choose an elbow here to change the angle trace and the side used for load estimates.',()=>lab()],
 ['#sens11 summary','Joint sensitivity estimates how far the hand or toe moves for one degree of rotation. It holds the other joints fixed.',()=>{lab();$('sens11').open=true;draw()}],
 ['#jac11','The side selector is now Left. Read across a row for displacement in mm per degree around the world X, Y and Z axes. Larger values mean more travel, not more effort.',()=>{lab();$('sens11').open=true;$('side11').value=1;draw()}],
 ['#body97','Whole-Body Dynamics uses a side view. Body mass scales the segment masses. The demo uses 70 kg and never reads your weight.',()=>{lab();input('body97',70)}],
 ['#load97','The example load is now 20 kg total. The label identifies where the model applies that load. Watch the joint bars change.',()=>{lab();input('load97',20)}],
 ['#time97','The modeled rep now lasts six seconds. Duration changes the acceleration estimate. Playback speed only changes how fast you watch.',()=>{lab();input('time97',6)}],
 ['#joints97','Joint moments describe turning demand in newton-metres. Longer bars mean more demand. The display reaches its limit at 200 N·m.',()=>lab()],
 ['#radius97','A moment arm is the perpendicular distance from a joint axis to a force line. Here it changes to 5 cm.',()=>{lab();input('radius97',5)}],
 ['#force97','Equivalent force divides the selected moment by that assumed distance in metres. This assumes one muscle provides the moment. It cannot measure activation.',()=>lab()],
 ['#dyn97 details','Model Assumptions is expanded. Check the fixed proportions, load split and contact assumptions before comparing readings.',()=>{lab();pick('#dyn97 details').open=true}],
 ['#mass96','Turning dynamics off reveals the separate Gravity Demo. This example hangs 8 kg from an isolated limb.',()=>{gravity(true);input('mass96',8)}],
 ['#legLabel96','Shin Length controls the lever for a knee. Selecting an elbow exposes Forearm Length instead. Neither changes the 3D body.',()=>gravity(true)],
 ['#gravity96 .stats94','Moment Arm is the horizontal distance to the load. External Torque multiplies that distance by the load force. Here the example uses an elbow.',()=>gravity()],
 ['#heat96','Highlight Simulated Demand toggles the color overlay. The bar saturates at 50 N·m. The action label describes the opposing torque.',()=>{gravity();$('heat96').checked=false;draw()}],
 ['#mode98','Now the lab shows Cable Curl. The 3D Load Study estimates forces from the cable and joint motion. Its first line identifies the side and external force.',()=>lab(103)],
 ['#period98','Body Mass and Reference Rep control the mass and timing assumptions for this study. Here the reference is five seconds.',()=>{lab(103);input('period98',5)}],
 ['#study98 .stats94','COM speed tracks the body’s centre of mass. Vertical support combines external contacts other than gravity. It cannot separate the force at each foot.',()=>lab(103)],
 ['#resist98','Load sets the example stack mass. We have changed it to 15 kg. This is independent of the workout log.',()=>{lab(103);input('resist98',15)}],
 ['#ratio98','Pulley Ratio is now 2. The model divides the stack force by the ratio to estimate ideal cable tension.',()=>{lab(103);input('ratio98',2)}],
 ['#torques98','These bars show estimated net 3D moments. They saturate at 150 N·m. The note below lists what the model assumes about the equipment.',()=>lab(103)],
 ['#study98 details','How to Read This explains why sharp animation transitions can distort acceleration and why joint moments cannot identify individual muscle forces.',()=>{lab(103);pick('#study98 details').open=true}],
 ['#lab94>.stats94','Back to Front Squat. Flexion is the current angle. Study Range gives the minimum and maximum over one rep. Model Path is a geometric length in millimetres.',()=>lab()],
 ['#lab94>svg','The green curve plots the selected angle from start to finish. The white line now marks a later frame. The vertical scale runs from 0° to 180°.',()=>lab(168,670)],
 ['.load94','Load a short video or a compatible .mot or .sto file. Video tracking uses the first 12 seconds at 10 fps. The tracker downloads on first use.',()=>lab()],
 ['#lab94>svg','A synthetic .mot file has been loaded with 80% of the study angles. Blue is the sample input. Green is the original study. The numbers below identify each trace.',()=>{}],
 ['#match94','Match study to input angle finds the closest reference pose for one joint. The other joints still follow the study. Clear Input removes the comparison.',()=>{$('match94').checked=true;draw()}],
 ['#mot94','Export saves the angle series as .mot. With a tracked video, the camera and side projections show tracked landmarks and Markers exports a .trc file.',()=>{}],
 ['#osim94','Model downloads the reduced OpenSim model. Python replay provides the companion script. No files are downloaded during the tour.',()=>{}]]],

 ['gear','Explore Equipment',[
 ['#c','Equipment now shows one static dumbbell. You can inspect it from any angle without starting an exercise.',()=>{setMode(true);loadGear('Dumbbell')}],
 ['#eqQ','Browse filters equipment by name. Here a search for “leg press” finds the machine.',()=>{setMode(true);input('eqQ','leg press');mobile101.open('browse')}],
 ['#preview11','Leg Press Machine is loaded. The slider moves the sled along the rails. Play and speed controls let you inspect the mechanism.',gearDemo],
 ['#eqMoves','Exercises lists only the linked movements. Leg Press and Leg Press Calf Raise use the same machine.',()=>{gearDemo();mobile101.open('guide')}],
 ['#c','Leg Press is now open with the body in place. Compare the footplate and knee movement with the equipment preview.',()=>move(172)]]],
 ['likes','Save Your Favourites',[
 [innerWidth<=850?'#selected101 [data-love]':'#study9 [data-love]','The heart beside Arnold Press has been tapped. Red means saved. This example only changes the tutorial’s sample list.',()=>{likes();mobile101.open('motion')}],
 ['#openFav105','Open Account or Sign In and choose Favourites to return to your saved movements.',()=>$('account6').click()],
 ['#favs105 [data-open]','Arnold Press is in the example list. Its name opens the movement and its heart removes it.',()=>{likes();$('openFav105').click()}]]],
 ['starter','Get a Starter Plan',[
 ['#make105','Build a Custom Week starts from your favourites. Training Priority is Balanced. The sample uses four days and 40 weekly sets.',()=>starter(false)],
 ['#preview105','The generator has added complementary movements. Review the days and total sets before using the plan.',()=>starter(true)],
 ['#use105','Adjust Plan returns to the inputs. Use This Plan takes the result to the planner. Saving a real routine requires sign-in.',()=>starter(true)]]],
 ['plan','Build a Weekly Plan',[
 ['#nav5','Weekly Plan is open with a practice account. Routines contains saved plans, templates and a custom builder. Nothing in the tour is saved.',()=>week('plans')],
 ['#workview h1','This four-day template shows its weekly structure. Use This Routine activates a plan. Customize First opens the editor.',()=>week('preview')],
 ['#rName','The editor is open. Rename the routine and select a day to edit its title, exercises and set counts.',()=>week('edit')],
 ['#choices button','Searching for “row” shows matching exercises. The plus button adds one to the selected day.',()=>{week('edit');input('finder','row')}]]],
 ['order','Change Exercise Order',[
 ['#workview [data-order="1"]','This exercise is second. Its Position menu lets you move it without deleting its set count.',()=>week('edit')],
 ['#workview [data-order="0"]','It has moved into first place. Save an edited routine to apply the new order to unstarted sessions.',()=>week('edit',1)],
 ['#workview [data-order="0"]','Workout has its own Position menu. Changing the order here affects this date only.',()=>week('log')]]],
 ['log','Track Your Workouts',[
 ['#workview .days5','Monday is selected. Pick a different day or use the date field to review another session.',()=>week('log')],
 ['.entry5:has(input)','The first set now has 20 kg and 8 reps. The previous column is for your last session. Timed movements use seconds.',()=>week('log',1)],
 ['.entry5 .tick5','The check button marks this set complete. Editing a value reopens the set for confirmation.',()=>week('log',2)],
 ['#done5','The completed-set counter and progress bar now include one set. Planned sets remain visible until you finish them.',()=>week('log',2)]]],
 ['review','Review Your Week',[
 ['#week105 summary','Week Review is expanded. Dracielite compares the routine with the work logged so far. A primary set counts as one and secondary work as half.',()=>{week('log',2);pick('#week105 details').open=true}],
 ['#daily105','Daily Insights uses the current session to suggest what comes next. A small sample cannot establish fatigue or recovery.',()=>{week('log',2);$('daily105').parentElement.open=true}],
 ['#pickExercise','History now includes the sample session. Choose an exercise to compare completed sets over time.',()=>week('history',2)],
 ['#workview h1','Volume compares planned and completed work for the selected week. Use the arrows to inspect other weeks.',()=>week('stats',2)]]],
 ['chat','Ask Dracielite',[
 ['#local107','Dracielite is the local option. It uses GymBruh guides and works without a Gemini key.',chat],
 ['#messages107','The tour submitted “Front Squat” locally. The reply shows the movement, equipment, muscle groups and available technique cues.',chat],
 ['#chips107','Alternatives now uses the same exercise. Form Guide returns to technique. Review My Week uses your active plan.',()=>{chat();pick('#chips107 button:nth-child(2)').click()}]]],
 ['gemini','Connect Gemini',[
 ['#gem107','The locked Gemini button leads to Account. The next step opens the connection form without submitting a key.',()=>$('ask107').click()],
 ['#verify107','Create a restricted key in <a href="https://aistudio.google.com/apikey" target="_blank" rel="noopener noreferrer" style="color:#beff39">Google AI Studio</a>. Outside the tour, enter it in BYOK and select Connect. GymBruh keeps the key in tab memory and sends it to Google for Gemini requests.',()=>{$('ask107').click();$('gem107').click()}],
 ['#byok107 summary','Reload or disconnect to forget the key. The tour leaves this field blank and never connects to Gemini.',()=>{$('account6').click();$('byok107').open=true}]]],
 ['sharing','Choose What to Share',[
 ['#share107','Preview with sharing off. Gemini receives your question, retrieved guides and recent Gemini messages. Routine sharing starts off.',()=>sharing(false)],
 ['#share107','Preview with sharing on. A real Gemini chat can now include your schedule and set estimates. Nothing is sent by this demonstration.',()=>sharing(true)],
 ['#share107','Sharing is off again. Changing this setting resets the chat. Keep private information out of questions.',()=>sharing(false)]]],
 ['home','Return Home',[
 ['.brand10','The GymBruh logo reloads the homepage. The demo has returned to the initial atlas without reloading your own session.',anatomy],
 ['#tutorial104','Account → Tutorial reopens the roadmap. Green stations are complete. Select any station to replay it.',()=>$('account6').click()]]]
 ]
 if(window.frameElement?.id==='walk1012'){
  window.practice12=async(i,j)=>{
   for(const dialog of document.querySelectorAll('dialog[open]'))dialog.close()
   mobile101.close()
   if(gear&&i!==5)setMode(false)
   $('eqQ').value=''
   const [selector,,action]=steps[i][2][j]
   if(i===4&&j>=29){sample();await new Promise(resolve=>{
    const obs=new MutationObserver(()=>{if(!$('match94').disabled){obs.disconnect();resolve()}})
    obs.observe($('match94'),{attributes:true})
    if(!$('match94').disabled){obs.disconnect();resolve()}
    setTimeout(()=>{obs.disconnect();resolve()},1200)
   })}
   if(i===4&&j>=29&&$('match94').disabled)throw Error('Sample trace unavailable')
   action()
   if(selector==='#c')window.scrollTo(0,0)
   return pick(selector)
  }
  window.addEventListener('atlas-ready',()=>window.frameElement.dispatchEvent(new Event('practice-ready')),{once:true})
  return
 }

 let phase=0
 const key='gymbruh.tour.1',d=document.createElement('dialog')
 d.id='tour104'
 d.setAttribute('aria-labelledby','lesson104')
 document.body.append(d)
 let seen=false,done=new Set(),target
 try{
  const saved=localStorage.getItem(key)
  if(saved){done=new Set(JSON.parse(saved));seen=true}
 }catch{}
 function save(){try{localStorage.setItem(key,JSON.stringify([...done]))}catch{}}
 function show(label,title,body,actions){
  d.classList.remove("map108")
  target=null
  delete d.dataset.edge
  d.innerHTML='<small>'+label+'</small><h2 tabindex="-1" id="lesson104">'+title+'</h2>'+body+'<footer>'+actions+'</footer>'
  if(!d.open)d.showModal()
  d.querySelector('h2').focus({preventScroll:true})
  d.scrollTop=0
 }

 const next=()=>steps.findIndex(([id])=>!done.has(id))
 function menu(page=phase){
  endDemo();phase=page
  const n=steps.filter(([id])=>done.has(id)).length
  const start=phase*4,part=steps.slice(start,start+4),pending=part.findIndex(([id])=>!done.has(id))
  const resume=pending<0?Math.max(0,next()):start+pending
  const tabs=phases.map(([title],j)=>{
   const completed=steps.slice(j*4,j*4+4).every(([id])=>done.has(id))
   return '<button data-phase="'+j+'" aria-pressed="'+(j===phase)+'" aria-label="Phase '+(j+1)+' '+title+(completed?', complete':'')+'">'+(completed?'✓ ':'')+'Phase '+(j+1)+'</button>'
  }).join('')
  const nodes=part.map(([id,title],j)=>{
   const i=start+j,completed=done.has(id)
   return '<button class="station108 s'+j+'" data-go="'+i+'" aria-label="'+(i+1)+'. '+title+(completed?', completed':'')+'" '+(completed?'data-done':j===pending?'aria-current="step"':'')+'><span>'+(completed?'✓':i+1)+'</span><b>'+phases[phase][j+1]+'</b></button>'
  }).join('')
  const caption=n===steps.length?'Replay Tour':pending<0?'Next Unfinished Lesson':n?'Continue':'Start Here'
  show('Tutorial   ·   '+n+' / '+steps.length+' complete',phases[phase][0],
   '<button data-go="close" aria-label="Close tutorial" class="close108">✕</button><div class="tabs108">'+tabs+'</div><div class="floor108 phase'+phase+'">'+nodes+'</div>',
   '<button class="go" data-go="'+resume+'">'+caption+'  →  '+phases[Math.floor(resume/4)][resume%4+1]+'</button>')
  d.classList.add('map108')
 }
 let practice,loaded,seq=0
 function endDemo(){
  seq++;target=null;practice?.remove();practice=null;loaded=null
  delete d.dataset.side
 }
 function position(){
  if(!target||!target.isConnected)return
  target.scrollIntoView({block:'center',inline:'nearest',behavior:'instant'})
  const box=target.getBoundingClientRect(),ring=d.querySelector('i')
  if(!ring)return
  const right=box.left+box.width/2>innerWidth/2
  d.dataset.side=right?'left':'right'
  d.dataset.edge=box.top+box.height/2<innerHeight/2?'bottom':'top'
  const h=d.getBoundingClientRect()
  const overlap=h.right>box.left&&h.left<box.right
  const top=Math.max(3,box.top-3,overlap&&d.dataset.edge==='top'?h.bottom+8:0)
  const bottom=Math.min(innerHeight-3,box.bottom+3,overlap&&d.dataset.edge==='bottom'?h.top-8:innerHeight)
  ring.hidden=!box.width||bottom<=top
  Object.assign(ring.style,{left:Math.max(3,box.left-3)+'px',top:top+'px',width:Math.min(innerWidth-6,box.width+6)+'px',height:bottom-top+'px'})
 }
 async function lesson(i,j=0){
  const ticket=++seq
  phase=Math.floor(i/4)
  const [id,title,parts]=steps[i]
  const last=j===parts.length-1
  const label='Phase '+(phase+1)+' · Lesson '+(i%4+1)+' · '+(j+1)+' / '+parts.length
  if(!practice){
   practice=document.createElement('iframe')
   practice.id='walk1012';practice.title='GymBruh practice session';practice.tabIndex=-1
   loaded=new Promise((resolve,reject)=>{
    const timer=setTimeout(()=>reject(Error('Loading timed out')),60000)
    practice.addEventListener('practice-ready',()=>{clearTimeout(timer);resolve()},{once:true})
   })
   practice.src='/'
   document.body.append(practice)
   show(label,title,'<p>Opening the interactive demo with sample data…</p>','<button data-go="menu">Map</button><button data-go="close">Exit</button>')
  }
  try{
   await loaded
   if(seq!==ticket)return
   const node=await practice.contentWindow.practice12(i,j)
   if(ticket!==seq)return
   if(!node)throw Error('Missing tutorial control')
   show(label,title,'<i hidden></i><p>'+parts[j][1]+'</p><div class="progress12"><div style="width:'+100*(j+1)/parts.length+'%"></div></div>',
    '<button data-go="menu">Map</button><button data-go="close">Exit</button>'+
    (i||j?'<button data-back>Back</button>':'')+'<button class="go" data-forward>'+(!last?'Next':i===15?'Finish':i%4===3?'Next Phase':'Done')+'</button>')
   if(id==='motion'){
    const chapters=[[0,'Playback'],[4,'Motion Lab'],[6,'Joint sensitivity'],[8,'Whole-body dynamics'],[15,'Gravity demo'],[19,'3D load study'],[26,'Read the graph'],[28,'Compare and export']]
    const jump=document.createElement('select')
    jump.setAttribute('aria-label','Jump to a motion chapter')
    jump.style.cssText='display:block;width:100%;margin:7px 0 0;font-size:16px;color:#beff39;background:#192524;padding:6px;border-radius:9px'
    for(const [start,name] of chapters){
     jump.add(new Option(name,start))
     if(j>=start)jump.value=String(start)
    }
    jump.onchange=()=>lesson(i,+jump.value)
    d.querySelector('h2').replaceChildren(jump)
    d.querySelector('h2').focus({preventScroll:true})
   }
   d.dataset.edge='bottom'
   target=node;position()
   requestAnimationFrame(()=>{if(seq===ticket)position()})
   setTimeout(()=>{if(seq===ticket)position()},260)
   const back=d.querySelector('[data-back]')
   if(back)back.onclick=()=>j?lesson(i,j-1):lesson(i-1,steps[i-1][2].length-1)
   d.querySelector('[data-forward]').onclick=()=>{
    if(!last)return lesson(i,j+1)
    done.add(id);save()
    if(i===15)menu()
    else if(i%4===3)menu(phase+1)
    else lesson(i+1)
   }
  }catch(error){
   if(seq!==ticket)return
   console.error(error);endDemo()
   show(label,title,'<p>The demonstration could not load. Reopen this lesson from the map to retry.</p>','<button data-go="menu">Map</button><button data-go="close">Exit</button>')
  }
 }

 d.addEventListener('click',e=>{
  const tab=e.target.closest('[data-phase]')
  if(tab){menu(+tab.dataset.phase);return}
  const go=e.target.closest('button')?.dataset.go
  if(go==='close')d.close()
  else if(go==='menu')menu()
  else if(go && /^\d+$/.test(go))lesson(Number(go))
 })
 d.onclose=()=>{if(!d.open)endDemo()}
 window.addEventListener('resize',position)
 document.querySelector('#tutorial104').onclick=()=>{
  document.querySelector('#member6').close()
  save();menu(Math.floor(Math.max(0,next())/4))
 }
 window.addEventListener('atlas-ready',()=>{
  if(seen||document.querySelector('dialog[open]')||location.hash||new URLSearchParams(location.search).has('code'))return
  show('Welcome to GymBruh','Want a Tour?','<p>Watch GymBruh use the controls with sample data. Your workout and account stay untouched. You can revisit Tutorial from Account or Sign In.</p>','<button data-go="close">Not now</button><button class="go" data-go="menu">Sure</button>')
  save()
 },{once:true})
})()
