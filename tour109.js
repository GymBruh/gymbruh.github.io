;(()=>{
 const steps=[
  ['atlas','Explore Anatomy','#c','Drag to rotate the body. Tap a muscle to select it. Pinch with two fingers or use + and − to zoom. Reset restores the starting view.'],
  ['view','Adjust the View','[data-panel="view"]|nav','Use Front or Back to turn the model around. Turn on Color to distinguish muscles. In Anatomy, increase Muscle Spacing to see how they fit together.'],
  ['browse','Find a Muscle','[data-panel="browse"]|#q','Open Browse on mobile or use the search box on desktop. Search for a muscle or exercise, or filter by Push, Pull or Legs.'],
  ['guide','Read the Muscle Guide','[data-panel="guide"]|#toolsM','Select a muscle, then open Guide on mobile. Use Isolate to hide surrounding muscles or Zoom to Muscle for a closer look. Scroll down for exercises.'],
  ['motion','Watch an Exercise','#pilots9|#bodyTab','In Anatomy, choose an exercise from the exercise list to see it on the model. Open Motion Lab for joint and muscle estimates. These are illustrative, not personal measurements.'],
  ['gear','Explore Equipment','#gearTab','Switch to Equipment and choose a machine or free weight. Rotate its model and check the exercise list to see what you can do with it.'],
  ['plan','Build a Weekly Plan','#openWeek','Sign in and open Weekly Plan. Choose a routine or build your own. Arrange exercises in the order you want to perform them.'],
  ['log','Track Your Workouts','#openWeek','In Weekly Plan, open Workout and select the day. Log weight and reps for each set. Review History to compare sessions and Volume to check your training totals.'],
  ['home','Return Home','.brand10','Tap the GymBruh logo to reload the starting view. You can revisit any lesson from Tutorial under Account or Sign In.']
 ]

 const phases=[
  ['Learn the Atlas','Anatomy','View Controls','Muscle Search','Muscle Guide'],
  ['Explore Exercises','3D Movement','Equipment','Favourites','Starter Plan'],
  ['Build Your Routine','Weekly Plan','Exercise Order','Log Your Sets','Week Review'],
  ['Meet Dracielite','Local Coach','Gemini Setup','Plan Sharing','Home & Replay']
 ]
 steps.splice(6,0,
  ['likes','Save Your Favourites','#account6','Tap the heart beside an exercise to save it. Open Account or Sign In, then Favourites to see your picks. Tap a name to view its movement or the heart to remove it.'],
  ['starter','Get a Starter Plan','#account6','Choose Get My Starter Plan in Account or Sign In. Select Adjust Plan to change your priority, training days or weekly sets. Preview the result, then sign in to edit and save it.'])
 steps.splice(9,0,['order','Change Exercise Order','#openWeek','Open Weekly Plan and use Position to move an exercise earlier or later. In Workout this changes only that date. Use Edit Routine to change upcoming sessions.'])
 steps.splice(11,0,
  ['review','Review Your Week','#openWeek','Open Week Review to compare planned and completed sets. Dracielite counts primary work as one set and secondary work as half. Use the suggestions to check gaps and recovery.'],
  ['chat','Ask Dracielite','#ask107','Open the chat bubble and choose Dracielite. Type an exercise name, then tap Form Guide or Alternatives. Review My Week uses your active plan. These guided answers work without a Gemini key.'],
  ['gemini','Connect Gemini','#ask107','Open <a href="https://aistudio.google.com/apikey" target="_blank" rel="noopener noreferrer" style="color:#beff39;text-decoration:underline">Google AI Studio ↗</a> to create a restricted Gemini API key. Tap locked Gemini, paste the key in Account → BYOK and tap Connect. GymBruh sends your key only to Google and keeps it in this tab’s memory. Reload or disconnect to clear it.'],
  ['sharing','Choose What to Share','#ask107','Gemini receives your question, relevant guides and recent Gemini messages. Routine sharing starts off. Enable Include my routine and set estimates only if you want to share your plan. Keep private details out of chat.'])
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
 function position(){
  if(!target)return
  const box=target.split('|').map(s=>document.querySelector(s)?.getBoundingClientRect()).find(b=>b?.width&&b.bottom>0&&b.top<innerHeight)
  const ring=d.querySelector('i')
  ring.hidden=!box
  if(!box)return
  const top=target==='#c'||box.top+box.height/2<innerHeight/2
  d.dataset.edge=top?'bottom':'top'
  Object.assign(ring.style,{left:box.left+'px',top:box.top+'px',width:box.width+'px',height:box.height+'px'})
 }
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
 function lesson(i){
  phase=Math.floor(i/4)
  const [id,title,selector,copy]=steps[i]
  show('Phase '+(phase+1)+' · Lesson '+(i%4+1)+' of 4',title,'<i hidden></i><p>'+copy+'</p>',
   '<button data-go="menu">Map</button>'+(i?'<button data-go="'+(i-1)+'">Back</button>':'')+
   '<button class="go" data-go="next">'+(i===steps.length-1?'Finish':i%4===3?'Next Phase':'Next')+'</button>')
  target=selector
  position()
  d.querySelector('[data-go=next]').onclick=()=>{
   done.add(id);save()
   if(i+1<steps.length){if(i%4===3)menu(phase+1);else lesson(i+1)}
   else menu()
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
 d.onclose=()=>{if(!d.open)target=null}
 window.addEventListener('resize',position)
 document.querySelector('#tutorial104').onclick=()=>{
  document.querySelector('#member6').close()
  save();menu(Math.floor(Math.max(0,next())/4))
 }
 window.addEventListener('atlas-ready',()=>{
  if(seen||document.querySelector('dialog[open]')||location.hash||new URLSearchParams(location.search).has('code'))return
  show('Welcome to GymBruh','Want a Tour?','<p>Learn how to explore the 3D atlas, plan your week and track your workouts. You can revisit Tutorial from Account or Sign In.</p>','<button data-go="close">Not now</button><button class="go" data-go="menu">Sure</button>')
  save()
 },{once:true})
})()
