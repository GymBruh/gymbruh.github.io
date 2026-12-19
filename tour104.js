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
  target=null
  delete d.dataset.edge
  d.innerHTML='<small>'+label+'</small><h2 tabindex="-1" id="lesson104">'+title+'</h2>'+body+'<footer>'+actions+'</footer>'
  if(!d.open)d.showModal()
  d.querySelector('h2').focus({preventScroll:true})
  d.scrollTop=0
 }
 const close='<button data-go="close">Close</button>'
 function menu(){
  const n=steps.filter(([id])=>done.has(id)).length
  show(n+' / '+steps.length+' complete','Tutorial',steps.map(([id,title],i)=>
   '<button class="topic" data-go="'+i+'" '+(done.has(id)?'data-done aria-label="'+title+', completed"':'')+'><span>'+(done.has(id)?'✓':i+1)+'</span>'+title+'</button>').join(''),close)
 }
 function lesson(i){
  const [id,title,selector,copy]=steps[i]
  show('Tutorial · '+(i+1)+' / '+steps.length,title,'<i hidden></i><p>'+copy+'</p>',
   '<button data-go="menu">Sections</button>'+(i?'<button data-go="'+(i-1)+'">Back</button>':'')+
   '<button class="go" data-go="next">'+(i===steps.length-1?'Finish':'Next')+'</button>')
  target=selector
  position()
  d.querySelector('[data-go=next]').onclick=()=>{
   done.add(id);save()
   if(i+1<steps.length)lesson(i+1)
   else menu()
  }
 }
 d.addEventListener('click',e=>{
  const go=e.target.closest('button')?.dataset.go
  if(go==='close')d.close()
  else if(go==='menu')menu()
  else if(go && /^\d+$/.test(go))lesson(Number(go))
 })
 d.onclose=()=>{if(!d.open)target=null}
 window.addEventListener('resize',position)
 document.querySelector('#tutorial104').onclick=()=>{
  document.querySelector('#member6').close()
  save();menu()
 }
 window.addEventListener('atlas-ready',()=>{
  if(seen||document.querySelector('dialog[open]')||location.hash||new URLSearchParams(location.search).has('code'))return
  show('Welcome to GymBruh','Want a Tour?','<p>Learn how to explore the 3D atlas, plan your week and track your workouts. You can revisit Tutorial from Account or Sign In.</p>','<button data-go="close">Not now</button><button class="go" data-go="0">Sure</button>')
  save()
 },{once:true})
})()
