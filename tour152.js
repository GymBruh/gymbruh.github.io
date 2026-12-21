;(()=>{
 const phases=[
  ['Learn the Atlas','Anatomy','View Controls','Muscle Search','Muscle Guide'],
  ['Explore Exercises','3D Movement','Equipment','Favourites','Starter Plan'],
  ['Build Your Routine','Weekly Plan','Exercise Order','Log Your Sets','Week Review'],
  ['Plan Your Nutrition','Daily Needs','Meal Targets','Food Labels','Weight Trends'],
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
 function fuel(id,edit){
  $('fuel15').click()
  $('demo151').click()
  edit?.()
  for(let el=$(id);el;el=el.parentElement)if(el.tagName==='DETAILS')el.open=true
 }
 const steps=[
 ['atlas','Explore Anatomy',[
 ['#c','Drag to turn the atlas. Here it’s rotated and zoomed in. Pinch or use + and − to adjust the scale.',()=>{anatomy();angle=1.2;z=1.36;draw()}],
 ['#reset','Reset brings the full body back into view. During an exercise, it restores that movement’s camera.',anatomy]]],
 ['view','Adjust the View',[
 ['#palette','Back turns the model around. Color separates neighbouring muscle groups. Both are on here. Front turns the model back.',()=>{anatomy();$('back').click();$('palette').click();mobile101.open('view')}],
 ['#gap','Muscle Spacing is at 35% so you can see the layers. Slide back to zero to bring them together.',()=>{anatomy();input('gap',35);mobile101.open('view')}]]],
 ['browse','Find a Muscle',[
 ['#q','Browse now shows matches for “chest”. You can search by muscle or exercise name.',chest],
 ['#split','Push narrows the results further. Choose All Muscles to clear the split filter, then select a result to open its guide.',()=>{chest();$('split').value='Push';$('split').onchange()}]]],
 ['guide','Read the Muscle Guide',[
 ['#toolsM','The first chest result is open. Zoom to Muscle moves closer while keeping the surrounding anatomy visible.',()=>{muscle();$('focusM').click()}],
 ['#c','Isolate hides neighbouring muscles. Select it again to bring the body back.',()=>{muscle();$('iso').click();mobile101.close()}],
 ['#moves button','Back in the guide, choose a linked exercise to see its movement on the model.',muscle]]],
 ['motion','Watch an Exercise',[
 ['#c','Follow the bar and elbows during Front Squat. Play pauses or resumes the rep. Drag the slider to scrub or tap the speed button to slow down.',()=>{move(168,0);if(!matchMedia('(prefers-reduced-motion: reduce)').matches)pick('#transport button').click()},'Playback'],
 ['#study9','Side View shows the knee bend at this point in the rep. The percentage tracks the cycle. Use −1 and +1 to inspect individual frames.',()=>{move();$('side9').click();$('next9').click();mobile101.open('motion')},'Frame controls'],
 ['#which94','Motion Lab is open for Front Squat. Right Knee is selected. Choosing another knee or elbow changes the angle trace and the side used for load estimates.',()=>lab(),'Motion Lab'],
 ['#jac11','The side selector is set to Left. Each row estimates how far the hand or toe moves in mm for one degree around X, Y or Z, holding other joints fixed. Larger values mean more travel, not more effort.',()=>{lab();$('sens11').open=true;$('side11').value=1;draw()},'Joint sensitivity'],
 ['#weight97','This side-view example uses 70 kg body mass and 20 kg at the shoulders. Modeled Rep Duration is six seconds. It affects acceleration estimates. Playback speed only changes how fast you watch.',()=>{lab();input('body97',70);input('load97',20);input('time97',6)},'Whole-body dynamics'],
 ['#joints97','Bars show turning demand in N·m and stop growing at 200. Equivalent force divides the selected moment by the assumed muscle moment arm, here 5 cm. Model Assumptions explains why this cannot measure muscle activation.',()=>{lab();input('radius97',5);pick('#dyn97 details').open=true},'Moments and force'],
 ['#gravity96','With dynamics off, an 8 kg mass hangs from an isolated lever. Forearm or shin length affects the horizontal moment arm. Multiply that distance by the load force to get external torque. Highlight shows demand up to 50 N·m.',()=>{gravity();input('mass96',8);$('heat96').checked=true;draw()},'Gravity demo'],
 ['#study98 .stats94','Cable Curl uses the 3D Load Study. Body mass and reference time drive the estimates. COM speed tracks the body’s centre of mass. Vertical support combines all external contacts except gravity.',()=>{lab(103);input('period98',5)},'3D load study'],
 ['#local98','The example uses a 15 kg stack and a 2:1 pulley. The model divides stack force by two for ideal cable tension. Bars show net joint moments up to 150 N·m. How to Read This explains the assumptions.',()=>{lab(103);input('resist98',15);input('ratio98',2);pick('#study98 details').open=true},'Load and pulleys'],
 ['#lab94>svg','Back to Front Squat. Green traces flexion from 0° to 180° over one rep. The white cursor marks the current angle. Study Range gives the minimum and maximum. Model Path is a geometric length in mm.',()=>lab(168,670),'Read the graph'],
 ['.load94','Compare a short full-body video or compatible .mot or .sto file. Video tracking runs locally after the tracker downloads, using the first 12 seconds at 10 fps. The next step loads a sample file.',()=>lab(),'Import motion'],
 ['#lab94>svg','Blue shows synthetic input at 80% of the green study angles. Match is on. It finds a nearby pose for the chosen joint while the other joints follow the study. Clear Input removes the comparison.',()=>{$('match94').checked=true;draw()},'Compare traces'],
 ['#mot94','Export saves angles as .mot. Video tracking adds camera and side views plus .trc markers. Model downloads the reduced .osim model and Python replay supplies its script. The tour downloads nothing.',()=>{},'Export and replay']]],
 ['gear','Explore Equipment',[
 ['#c','A dumbbell stays still for inspection. Drag to rotate it or pinch to zoom.',()=>{setMode(true);loadGear('Dumbbell')}],
 ['#preview11','The leg press has moving parts. Use the slider, playback and speed controls to inspect the sled.',gearDemo],
 ['#eqMoves','Exercises shows the two movements linked to this machine. Select one to see the body and sled together.',()=>{gearDemo();mobile101.open('guide')}]]],
 ['likes','Save Your Favourites',[
 [innerWidth<=850?'#selected101 [data-love]':'#study9 [data-love]','Arnold Press now has a red heart. Tap the heart again to remove it. This practice list is separate from yours.',()=>{likes();mobile101.open('motion')}],
 ['#favs105 [data-open]','Account or Sign In → Favourites opens this list. Select the exercise name to replay it.',()=>{likes();$('openFav105').click()}]]],
 ['starter','Get a Starter Plan',[
 ['#make105','The custom week starts with Arnold Press. This example uses Balanced priority, four training days and 40 weekly sets.',()=>starter(false)],
 ['#preview105','The preview adds complementary exercises. Review the week, use Adjust Plan to change the inputs or sign in to save the routine.',()=>starter(true)]]],
 ['plan','Build a Weekly Plan',[
 ['#nav5','Weekly Plan is open with sample data. Routines contains saved plans, templates and a custom builder. Your own log requires sign-in.',()=>week('plans')],
 ['#workview h1','Here is a four-day template. Use This Routine activates it. Customize First opens the editor to rename it and change training days.',()=>week('preview')],
 ['#choices button','In the editor we searched for “row”. Select a match to add it to the selected day, then adjust the set count.',()=>{week('edit');input('finder','row')}]]],
 ['order','Change Exercise Order',[
 ['#workview [data-order="1"]','Lat Pulldown is second in this sample. Use Position to move it without losing its set count.',()=>week('edit')],
 ['#workview [data-order="0"]','Lat Pulldown is now first. Save routine edits for future unstarted sessions. The same menu in Workout changes only that date.',()=>week('edit',1)]]],
 ['log','Track Your Workouts',[
 ['.entry5:has(input)','Workout is open on Monday. We entered 20 kg and 8 reps. Last shows your previous performance. Timed movements use seconds.',()=>week('log',1)],
 ['.entry5 .tick5','The tick confirms the set and advances the progress counter. Changing either value reopens the set for confirmation.',()=>week('log',2)]]],
 ['review','Review Your Week',[
 ['#week105 summary','Week Review compares planned and completed work. Primary sets count as one and secondary sets as half. Daily Insights focuses on the current session.',()=>{week('log',2);pick('#week105 details').open=true}],
 ['#pickExercise','History now contains the sample session. Select an exercise and a metric to compare completed sets over time.',()=>week('history',2)],
 ['#workview h1','Volume compares planned and completed work for the week. The arrows move between weeks.',()=>week('stats',2)]]],
 ['needs','Estimate Daily Needs',[
 ['#fuel15','On Anatomy, open Calculator. Your Fitness Profile can fill in age, height and weight. We will use sample measurements.',anatomy],
 ['#c15pal','Our example student sits in lectures and takes two walks a week. Lightly active fits their usual week. Include rest days when choosing yours.',()=>fuel('c15pal')],
 ['#o15totals','Resting estimates energy use at rest. Maintain includes everyday activity and training. Avoid counting workouts twice.',()=>fuel('o15totals')],
 ['#o15totals','Now the same student trains four times a week. The maintenance estimate rises while resting energy and body mass index stay the same.',()=>fuel('o15totals',()=>input('c15pal',1.55))]]],
 ['meals','Plan Daily Meals',[
 ['#c15goal','Back to the lightly active example. Maintain weight uses the estimated daily calories. A different goal changes the budget.',()=>fuel('c15goal')],
 ['#o15macros table','Here we split the day into three meals. Read across each row for daily grams, grams per meal and the share of calories.',()=>fuel('o15macros',()=>input('c15meals',3))],
 ['#c15pro','The example uses protein per kilogram of body weight and fat as a percentage of calories. Carbs use the remaining calories.',()=>fuel('c15pro')]]],
 ['food','Read a Food Label',[
 ['#o15food','Enter grams of protein, carbs and fat for one serving. The example adds their energy to give 390 kcal. Check how many servings you ate.',()=>fuel('o15food')],
 ['#o15equal','Compare the same calories from each nutrient. Fat supplies more energy per gram, so it takes fewer grams to reach the same total.',()=>fuel('o15equal')]]],
 ['balance','Understand Weight Trends',[
 ['#o15gap','This separate example compares 2,400 kcal used with 2,100 eaten each day. The daily gap of 300 adds up to 2,100 kcal over a week.',()=>fuel('o15gap')],
 ['#o15estimate','The conversion is a rough illustration. Water and other changes make actual scale readings vary.',()=>fuel('o15estimate')],
 ['#o15trend','Here we entered seven morning weights for each week. Compare the averages over several weeks before drawing conclusions from a single reading.',()=>fuel('o15trend',()=>{input('prev15','70 70.2 70.1 70 69.9 70 70');input('now15','69.9 70 69.8 70 69.7 69.8 69.9')})]]],
 ['chat','Ask Dracielite',[
 ['#messages107','Dracielite answered “Front Squat” locally using the atlas. Form Guide shows equipment, muscle groups and available technique cues without a Gemini key.',chat],
 ['#chips107','Alternatives uses the same exercise. Review My Week uses your active routine. Starter Plan opens the generator.',()=>{chat();pick('#chips107 button:nth-child(2)').click()}]]],
 ['gemini','Connect Gemini',[
 ['#gem107','The locked Gemini button leads to Account → BYOK. The next step opens that form without connecting.',()=>$('ask107').click()],
 ['#verify107','Get a restricted key from <a href="https://aistudio.google.com/apikey" target="_blank" rel="noopener noreferrer" style="color:#beff39">Google AI Studio</a>. Outside this tour, enter it and tap Connect. GymBruh sends it only to Google and keeps it in tab memory until reload or disconnect.',()=>{$('ask107').click();$('gem107').click()}]]],
 ['sharing','Choose What to Share',[
 ['#share107','Sharing starts off. Gemini receives your question, retrieved guides and recent Gemini messages. Keep private details out of questions.',()=>sharing(false)],
 ['#share107','Turning sharing on adds the schedule and set estimates. Changing this setting resets the chat. This disconnected preview sends nothing.',()=>sharing(true)]]],
 ['home','Return Home',[
 ['.brand10','The logo reloads the homepage. The demo has reset the atlas while your own session stays intact.',anatomy],
 ['#tutorial104','Account → Tutorial returns to your roadmap. Green stations are complete. Pick any station to replay it.',()=>$('account6').click()]]]
 ]

 if(window.frameElement?.id==='walk1012'){
  window.pausePractice=()=>{
   const slider=pick('#transport input')
   if(slider&&exercise)slider.oninput()
   if(gear&&preview11)$('seek11').oninput()
  }
  window.practice12=async(i,j)=>{
   for(const dialog of document.querySelectorAll('dialog[open]'))dialog.close()
   window.pausePractice();if(i!==4||j<11)mobile101.close()
   if(gear&&i!==5)setMode(false)
   $('eqQ').value=''
   const [selector,,action]=steps[i][2][j]
   if(i===4&&j>=11&&($('match94').disabled||exercise!==ex[168])){sample();await new Promise(resolve=>{
    const obs=new MutationObserver(()=>{if(!$('match94').disabled){obs.disconnect();resolve()}})
    obs.observe($('match94'),{attributes:true})
    if(!$('match94').disabled){obs.disconnect();resolve()}
    setTimeout(()=>{obs.disconnect();resolve()},1200)
   })}
   if(i===4&&j>=11&&$('match94').disabled)throw Error('Sample trace unavailable')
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
  d.dataset.started='yes'
  seq++;target=null
  if(practice){
   practice.hidden=true
   practice.contentWindow.pausePractice?.()
  }
  phase=page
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
  const old=target.getBoundingClientRect()
  if(target.id!=='c'&&(old.top<innerHeight*.22||old.bottom>innerHeight*.78||old.left<0||old.right>innerWidth||target.closest('article,dialog,aside')))
   target.scrollIntoView({block:'center',inline:'nearest',behavior:'instant'})
  const box=target.getBoundingClientRect(),ring=d.querySelector('i')
  if(!ring)return
  const right=box.left+box.width/2>innerWidth/2
  d.dataset.side=right?'left':'right'
  const middle=box.top+box.height/2
  d.dataset.edge=target.id==='c'||middle<innerHeight/2?'bottom':'top'
  const h=d.getBoundingClientRect()
  const overlap=h.right>box.left&&h.left<box.right
  const top=Math.max(3,box.top-3,overlap&&d.dataset.edge==='top'?h.bottom+8:0)
  const bottom=Math.min(innerHeight-3,box.bottom+3,overlap&&d.dataset.edge==='bottom'?h.top-8:innerHeight)
  ring.hidden=!box.width||bottom<=top
  Object.assign(ring.style,{left:Math.max(3,box.left-3)+'px',top:top+'px',width:Math.min(innerWidth-6,box.width+6)+'px',height:bottom-top+'px'})
 }
 async function lesson(i,j=0){
  if(d.querySelector('[data-forward]:disabled'))return
  for(const el of d.querySelectorAll('[data-forward],[data-back],select'))el.disabled=true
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
   practice.hidden=false
   await loaded
   if(seq!==ticket)return
   const animate=!matchMedia('(prefers-reduced-motion: reduce)').matches
   if(animate&&target){
    const fade=practice.animate([{opacity:1},{opacity:.28}],{duration:85,fill:'forwards'})
    await fade.finished
    fade.cancel()
    if(ticket!==seq)return
   }
   const node=await practice.contentWindow.practice12(i,j)
   if(ticket!==seq)return
   if(!node)throw Error('Missing tutorial control')
   show(label,title,'<i hidden></i><p>'+parts[j][1]+'</p><div class="progress12"><div style="width:'+100*(j+1)/parts.length+'%"></div></div>',
    '<button data-go="menu">Map</button><button data-go="close">Exit</button>'+
    (i||j?'<button data-back>Back</button>':'')+'<button class="go" data-forward>'+(!last?'Next':i===steps.length-1?'Finish':i%4===3?'Next Phase':'Done')+'</button>')
   if(id==='motion'){
    const chapters=parts.map((part,index)=>[index,part[3]])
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
   if(animate){
    practice.animate([{opacity:.28},{opacity:1}],{duration:155,easing:'ease-out'})
    for(const el of d.querySelectorAll('p,i'))el.animate([{opacity:0},{opacity:1}],{duration:165,easing:'ease-out'})
   }
   requestAnimationFrame(()=>{if(seq===ticket)position()})

   const back=d.querySelector('[data-back]')
   if(back)back.onclick=()=>j?lesson(i,j-1):lesson(i-1,steps[i-1][2].length-1)
   d.querySelector('[data-forward]').onclick=()=>{
    if(!last)return lesson(i,j+1)
    done.add(id);save()
    if(i===steps.length-1)menu()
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
