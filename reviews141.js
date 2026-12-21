(()=>{
 if(window!==top)return
 const by=id=>document.getElementById(id),d=document.createElement('dialog')
 d.id='reviews13'
 d.setAttribute('aria-labelledby','heading13')
 document.body.append(d)
 const topics=['Posture Animations','Exercise Catalogue','Tutorials','ChatBot','Motion Lab','Equipment','Weekly Planner','3D Anatomy']
 const locked='#open13,#ask107,#logChat107,#openWeek,#coach106,#byok107>summary,#lab94>summary,[data-panel="motion"],#add,#make105 button.on,[data-start106]'
 function guard(e){
  if(cloud.member)return
  e.preventDefault();e.stopImmediatePropagation()
  if(by('favs105')?.open)by('favs105').close()
  cloud.enter()
  by('google6')?.scrollIntoView({block:'center'})
 }
 document.addEventListener('click',e=>{if(e.target.closest(locked))guard(e)},true)
 document.addEventListener('submit',e=>{if(e.target.id==='make105')guard(e)},true)
 document.addEventListener('signedOut141',()=>{exit=false;d.replaceChildren()})
 const api=async()=>{
  const {url,key}=window.MB_CONFIG
  const r=await fetch(url+'/rest/v1/gym_reviews'+'?select=feedback&limit=12',{
   headers:{apikey:key,'Content-Type':'application/json'},
   signal:AbortSignal.timeout(15000)})
  if(!r.ok)throw Error('Review service unavailable')
  return r.json()
 }
 const later='<button type="button" data-close>Not Now</button>'
 function screen(title,content){
  d.innerHTML='<button type="button" data-close aria-label="Close reviews" class="x13">×</button><small>/// GYMBRUH &nbsp; / &nbsp; FEEDBACK</small><h2 tabindex="-1" id="heading13">'+title+'</h2>'+content
  if(!d.open)d.showModal()
  by('heading13').focus()
  d.scrollTop=0
 }
 d.onclick=e=>{if(e.target.closest('[data-close]'))d.close()}
 const stars=t=>'<fieldset><legend>'+t+'</legend><div class="stars13">'+[0,1,2,3,4,5].map(n=>
  '<label><input type="radio" aria-label="'+n+' out of 5" name="'+t+'" value="'+n+'"><span>'+(n?'★':'0')+'</span></label>').join('')+'</div><textarea maxlength="600" rows="2" aria-label="'+t+' comment" placeholder="Optional comment"></textarea></fieldset>'
 function form(detail=false){
  const owner=cloud.member
  if(!owner)return cloud.enter()
  const batch=crypto.randomUUID()
  screen(detail?'Detailed Review':'How’s GymBruh?',(detail?'<p>Rate the features you’ve tried. Skip the rest. These answers stay private.</p>':'')+
   '<form>'+(detail?topics:['Overall']).map(stars).join('')+
   '<label hidden id="consent13"><input type="checkbox"> Allow GymBruh to feature my comment publicly without my name.</label><p role="alert"></p><footer>'+later+'<button class="on">Submit Review</button></footer></form>')
  const f=d.querySelector('form'),note=f.querySelector('p'),share=by('consent13'),box=share.querySelector('input')
  f.oninput=()=>{
   note.textContent=''
   share.hidden=detail||f.elements.Overall.value!=='5'||!f.querySelector('textarea').value.trim()
   if(share.hidden)box.checked=false
  }
  f.onsubmit=async e=>{
   e.preventDefault()
   const rows=[]
   for(const field of f.querySelectorAll('fieldset')){
    const selected=field.querySelector(':checked'),feedback=field.querySelector('textarea').value.trim()
    if(selected)rows.push({batch,topic:selected.name,stars:+selected.value,feedback,consent:!share.hidden&&box.checked})
    else if(feedback){note.textContent='Choose a rating for '+field.querySelector('legend').textContent+'.';field.querySelector('input').focus();return}
   }
   if(!rows.length){note.textContent='Choose a rating from 0 to 5.';return}
   f.inert=true
   note.textContent='Sending…'
   try{
    await cloud.rate(rows,owner)
    completed=owner
    exit=false
    try{localStorage.setItem('gymbruh.rated.'+owner,'1')}catch{}
   }catch{
    f.inert=false
    note.textContent='Could not confirm submission. Check your connection and try again.'
    return
   }
   if(!d.open||!f.isConnected)return
   if(detail)screen('Thank you!','<p>Your feature ratings have been submitted.</p><button class="on" data-close>Done</button>')
   else{
    screen('Thanks for the review!','<p>Want to rate individual features? You can also do this later from Account → Reviews.</p><footer>'+later+'<button class="on" id="sure13">Sure</button></footer>')
    by('sure13').onclick=()=>form(true)
   }
  }
 }
 by('open13').onclick=async()=>{
  by('member6').close()
  screen('Community Reviews','<footer><button class="on" id="quick13">Rate GymBruh</button><button id="deep13">Detailed Review</button></footer><h3>Five-star highlights</h3><section aria-live="polite">Loading comments…</section>')
  by('quick13').onclick=()=>form()
  by('deep13').onclick=()=>form(true)
  const wall=d.querySelector('section')
  try{
   const list=await api()
   wall.textContent=list.length?'':'Selected five-star comments will appear here.'
   for(const row of list){
    const quote=document.createElement('blockquote')
    quote.textContent=row.feedback
    wall.append(quote)
   }
  }catch{wall.textContent='Highlights are unavailable right now.'}
 }
 let completed=null,checking=false,exit=false,last=performance.now(),visible=!document.hidden
 async function tick(){
  const now=performance.now(),id=cloud.member
  const elapsed=visible?Math.min(5000,now-last):0
  last=now;visible=!document.hidden
  if(!id||completed===id||checking)return
  const key='gymbruh.review.remaining.'+id
  let remaining
  try{
   if(localStorage.getItem('gymbruh.rated.'+id)){completed=id;return}
   remaining=Number(localStorage.getItem(key)??300000)-elapsed
   localStorage.setItem(key,String(remaining))
  }catch{return}
  if(!visible||(!exit&&remaining>0)||document.querySelector('dialog[open]'))return
  checking=true
  try{
   const rated=await cloud.rpc('has_rated')
   if(cloud.member!==id)return
   if(rated===true){completed=id;return}
   if(rated!==false||document.hidden||completed===id||document.querySelector('dialog[open]'))return
   if(remaining<=0)localStorage.setItem(key,'3600000')
   exit=false
   form()
  }catch{
   exit=false
   try{localStorage.setItem(key,'60000')}catch{}
  }finally{checking=false}
 }
 document.addEventListener('close',e=>{
  if(e.target.id==='tour104'&&!e.target.open&&e.target.dataset.started){
   delete e.target.dataset.started
   exit=!!cloud.member
   tick()
  }
 },true)
 document.addEventListener('visibilitychange',tick)
 window.addEventListener('pagehide',tick)
 setInterval(()=>{if(!document.hidden)tick()},1000)
})()
