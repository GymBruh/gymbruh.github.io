const coach105=(()=>{
 const names=Object.keys(targets), bounds=names.map(k=>targets[k][0].match(/\d+/g).map(Number))
 const main=new Set([0,3,4,6,8,10,11,13,14,15,16,20])
 const moves=ex.map(([name],id)=>{
  const r=presets[id],p=r?unique(r.p):[],s=r?unique(r.s):[]
  const w=names.map(k=>p.includes(k)?1:s.includes(k) ? 0.5 : 0)
  const compound=/Press|Push-Up|Dip$|Pull-Up|Chin-Up|Row|Deadlift|Squat|Lunge|Step-Up|Pulldown|Leg Press|Thruster|Clean|Snatch|Muscle-Up/i.test(name)&&!(/Pushdown|Straight-Arm|Upright Row|Pallof/i.test(name))
  return {id,name,w,compound,known:!!r}
 })
 const fillers=[74,16,34,169,80,186,188,135,38,47,66,96,106,56,115,193,161,157,158,52,55,87,173,86,44,121,172]
 const zero=()=>names.map(()=>0)
 const add=(v,id,n)=>moves[id].w.forEach((w,k)=>v[k]+=w*n)
 function total(rows){
  const v=zero()
  for(const {id,n} of rows)add(v,id,n)
  return v
 }
 const flatten=p=>p.days.flatMap(d=>d.rows)
 const coverage=v=>names.filter((_,k)=>v[k]>0)
 const utility=(v,id)=>moves[id].w.reduce((score,w,k)=>{
  if(!w)return score
  const [lo,hi]=bounds[k],priority=main.has(k)?2:1
  return score+(v[k]===0?priority*30:0)+priority*w*(v[k]<lo?3:1)*(1-v[k]/hi)
 },0)
 const gap=(v,k)=>Math.max(0,bounds[k][0]-v[k])/Math.max(1,bounds[k][0])
 function score(v,id,focus,fav){
  const m=moves[id],x=[0,0,0,0,0,0,m.w[focus]||0,focus>=0?gap(v,focus):0,+m.compound,+fav.includes(id),0]
  m.w.forEach((w,k)=>{
   if(!w)return
   const hi=bounds[k][1],a=w*gap(v,k)
   if(!v[k]){x[1]++;if(main.has(k))x[0]++}
   x[2]+=a;if(main.has(k))x[3]+=a
   x[4]+=w*v[k]/hi;x[5]+=w*Math.max(0,v[k]+w-hi);x[10]+=w*(1-v[k]/hi)
  })
  let sum=0
  for(const tree of rank106){
   let j=0,node=tree[0]
   while(node[0]>=0){j=x[node[0]]<=node[1]?j+1:node[2];node=tree[j]}
   sum+=node[1]
  }
  return sum
 }
 function best(v,pool=fillers,focus=-1,fav=[]){
  let top=-Infinity,pick
  for(const id of pool){
   const value=typeof rank106==='undefined'?utility(v,id):score(v,id,focus,fav)
   if(value>top){pick=id;top=value}
  }
  return pick
 }
 function generate(fav,count,budget,focus=-1){
  const days=Array.from({length:7},()=>({title:'Rest',rows:[]}))
  const slots=Array.from({length:count},(_,j)=>Math.floor(j*7/count))
  const v=zero(),units=[]
  function take(id){units.push(id);add(v,id,1)}
  fav.forEach(take)
  const pool=[...new Set([...fav.filter(i=>moves[i].known),...fillers,41,48,66,105,87,158])]
  while(units.length<budget){
   const choices=pool.filter(id=>!moves[id].w.some((w,k)=>w===1&&v[k]>=bounds[k][1]))
   if(!choices.length)break
   const uncovered=choices.filter(id=>moves[id].w.some((w,k)=>w&&!v[k]))
   const focusMoves=focus>=0&&v[focus]===0?choices.filter(i=>moves[i].w[focus]===1):[]
   const shortlist=focusMoves.length?focusMoves:uncovered.length?uncovered:choices
   const id=best(v,shortlist,focus,fav)
   if(utility(v,id)<=0&&!uncovered.length&&!choices.some(i=>utility(v,i)>0))break
   take(id)
  }
  const cap=slots.map((_,j)=>Math.floor(units.length/count)+(j<units.length%count?1:0))
  const loads=slots.map(zero),used=slots.map(()=>0)
  const blocks=[...new Set(units)].map(id=>({id,n:units.filter(i=>i===id).length}))
  blocks.sort((a,b)=>b.n-a.n)
  for(let {id,n} of blocks){
   while(n){
    const score=j=>{
     const free=cap[j]-used[j]
     if(!free)return -Infinity
     let overlap=moves[id].w.reduce((a,w,k)=>a+w*(loads[j][k]+slots.reduce((s,d,i)=>s+([1,6].includes(Math.abs(d-slots[j]))?loads[i][k]*.35:0),0)),0)
     return free+Math.min(n,free,3)*3-overlap
    }
    const j=slots.map((_,i)=>i).reduce((a,b)=>score(b)>score(a)?b:a)
    const d=days[slots[j]],size=Math.min(n,3,cap[j]-used[j])
    const row=d.rows.find(r=>r.id===id)
    if(row)row.n+=size
    else d.rows.push({id,n:size})
    used[j]+=size;add(loads[j],id,size);n-=size
   }
  }
  slots.forEach((i,j)=>{
   days[i].title='Session '+(j+1)
   days[i].rows.sort((a,b)=>(moves[b.id].w[focus]||0)-(moves[a.id].w[focus]||0)||Number(moves[b.id].compound)-Number(moves[a.id].compound))
  })
  if(focus>=0){
   const first=slots.find(i=>days[i].rows.some(r=>moves[r.id].w[focus]===1))
   if(first>0){
    const swap=days[0].rows;days[0].rows=days[first].rows;days[first].rows=swap
   }
  }
  return {name:focus>=0?names[focus]+' Focus':fav.length?'My Favourites':'Balanced Week',days,focus}
 }
 function order(rows){
  for(const {id} of rows){
   const m=moves[id]
   if(!m.compound)continue
   const first=rows.slice(0,rows.findIndex(r=>r.id===id)).find(r=>!moves[r.id].compound&&moves[r.id].w.some((w,k)=>w===1&&m.w[k]))
   if(first)return 'If '+m.name+' is the priority, move it before '+moves[first.id].name+' so shared muscles are fresher.'
  }
  return ''
 }
 function report(plan,logs){
  const rows=flatten(plan),v=total(rows),actual=logs?total(logs):null
  const missing=names.filter((_,k)=>!v[k]),high=names.filter((_,k)=>v[k]>bounds[k][1])
  const low=names.filter((_,k)=>v[k]>0&&v[k]<bounds[k][0])
  const unknown=rows.filter(r=>!moves[r.id].known).reduce((a,r)=>a+r.n,0)
  const byDay=plan.days.map(d=>total(d.rows))
  const consecutive=names.filter((_,k)=>byDay.some((v,i)=>v[k]>=3&&byDay[(i+1)%7][k]>=3))
  const notes=plan.days.map((d,i)=>['Mon','Tue','Wed','Thu','Fri','Sat','Sun'][i]+' · '+order(d.rows)).filter(s=>!s.endsWith(' · '))
  const tips=[]
  let test=v.slice()
  const available=rows.map(r=>({...r}))
  for(let i=0;i<3;i++){
   const candidates=fillers.filter(id=>moves[id].w.some((w,k)=>w&&(test[k]===0||test[k]<bounds[k][0]))&&!moves[id].w.some((w,k)=>w===1&&test[k]>=bounds[k][1]))
   if(!candidates.length)break
   const id=best(test,candidates,plan.focus??-1),newGroups=names.filter((_,k)=>moves[id].w[k]&&!test[k])
   if(!newGroups.length&&!moves[id].w.some((w,k)=>w&&test[k]<bounds[k][0]))break
   const spare=available.find(r=>r.n>1&&moves[r.id].w.some((w,k)=>w===1&&test[k]>bounds[k][1])&&moves[r.id].w.every((w,k)=>!w||test[k]-w>=bounds[k][0]))
   const n=spare?1:Math.min(2,...moves[id].w.flatMap((w,k)=>w===1?[Math.max(1,Math.floor(bounds[k][1]-test[k]))]:[]))
   if(spare){spare.n--;add(test,spare.id,-1)}
   tips.push((spare?'Swap one set of '+moves[spare.id].name+' for one of ':'Consider '+n+(n===1?' set of ':' sets of '))+moves[id].name+' · '+(newGroups.length?newGroups:names.filter((_,k)=>moves[id].w[k]&&test[k]<bounds[k][0])).join(', ')+'.')
   add(test,id,n)
  }
  const line=(title,list)=>list.length?'<p><b>'+title+'</b> · '+list.join(', ')+'</p>':''
  return '<details class="review105"><summary>Week Review · '+coverage(v).length+'/'+names.length+' groups reached</summary>'+
   '<p>Current routine · '+rows.reduce((a,r)=>a+r.n,0)+' sets. Coverage includes indirect work. A single set does not meet every goal.</p>'+
   (unknown?'<p>'+unknown+' reference sets count toward the schedule only. Muscle estimates exclude them.</p>':'')+
   line('No mapped work',missing)+line('Below guide',low)+line('Above guide',high)+
   (consecutive.length?'<p><b>Check recovery</b> · '+consecutive.join(', ')+' have at least 3 estimated sets on consecutive days. If performance suffers, space the sessions apart.</p>':'')+
   (actual?line('Completed above guide',names.filter((_,k)=>actual[k]>bounds[k][1])):'')+
   '<h3>Exercise Order</h3>'+(notes.length?notes.map(n=>'<p>'+n+'</p>').join(''):'<p>No obvious isolation work before a related compound lift. Put your priority movement first.</p>')+
   (tips.length?'<h3>Options to Consider</h3>'+tips.map(t=>'<p>'+t+'</p>').join(''):'')+
   '<p>Adjust one thing at a time. For high volume, check recovery before adding sets. These flags cannot diagnose overtraining.</p>'+
   '<div class="grid105"><b>Muscle</b><b>Guide</b><b>Plan</b><b>'+(actual?'Done':'')+'</b>'+
   names.map((k,i)=>'<span>'+k+'</span><span>'+targets[k][0]+'</span><strong>'+v[i]+'</strong><span>'+(actual?actual[i]:'')+'</span>').join('')+'</div>'+
   '<p>GymBruh estimates 1 set for a primary group and ½ for a secondary group. The guides are rough weekly comparisons, not individual prescriptions. Volume shows raw counts separately.</p><a href="https://acsm.org/resistance-training-guidelines-update-2026/" target="_blank" rel="noopener">Training guidance</a> · <a href="https://pubmed.ncbi.nlm.nih.gov/32077380/" target="_blank" rel="noopener">Exercise order</a></details>'
 }
 // Instance-based regression. One comparable observation per earlier workout.
 function estimate(history,id,index,kg){
  const points=[]
  for(const l of history){
   const s=l.rows.find(r=>r.id===id)?.sets[index]
   if(!s?.done||s.kg===''||!(+s.reps>0)||Math.abs(+s.kg-kg)>kg*.1)continue
   points.push({distance:Math.abs(+s.kg-kg),reps:+s.reps})
  }
  if(points.length<3)return null
  const near=points.sort((a,b)=>a.distance-b.distance).slice(0,5)
  return {value:Math.round(near.reduce((a,x)=>a+x.reps,0)/near.length),n:near.length}
 }
 function daily(session,history,valid,timed){
  const done=session.rows.map(r=>({id:r.id,n:r.sets.filter(valid).length}))
  const v=total(done),msg=order(session.rows)
  const pending=session.rows.find(r=>r.sets.some(s=>!valid(s)))
  let lines=[]
  if(pending){
   const id=pending.id,r=presets[id],left=pending.sets.filter(s=>!valid(s)).length
   lines.push('Up next · '+moves[id].name+' · '+left+' sets remaining. '+(r?r.cue+' Avoid '+r.avoid:'Review the movement in the atlas before starting.'))
  }else if(session.rows.length)lines.push('All planned sets complete. Record how the session felt in Notes.')

  for(const {id,sets} of session.rows){
   const i=sets.findLastIndex(valid)
   if(i<0||sets[i].kg===''||!Number.isFinite(+sets[i].kg))continue
   const s=sets[i],pred=estimate(history,id,i,+s.kg)
   if(pred)lines.push(moves[id].name+' · Set '+(i+1)+' at '+s.kg+' kg · '+s.reps+' vs '+pred.value+(timed(id)?' seconds':' reps')+' typical across '+pred.n+' similar sessions.')
  }
  return '<b>Session Review</b><p>'+(msg||'No obvious order conflict. Start with your priority lift.')+'</p><p>'+ (coverage(v).length?'Completed set estimates · '+names.flatMap((k,i)=>v[i]?[k+' '+v[i]]:[]).join(' · '):'Tick completed sets to see mapped muscle work.')+'</p>'+
   (lines.length?lines.map(x=>'<p>'+x+'</p>').join(''):'<p>Tick a set to update the review.</p>')
 }
 return {names,generate,report,daily,estimate,coverage,total,flatten,moves}
})()
const favourites105=(()=>{
 const panel=document.createElement('dialog')
 panel.id='favs105';panel.setAttribute('aria-label','Favourites')
 document.body.append(panel)
 const key='gymbruh.guest.likes',read=()=>{try{return JSON.parse(localStorage.getItem(key))||[]}catch{return []}}
 let guest=read(),doc=null,draft=null
 const list=()=>doc?doc.favourites||[]:guest
 function update(ids){
  if(doc){doc.favourites=ids;cloud.changed(doc)}
  else {guest=ids;try{localStorage.setItem(key,JSON.stringify(ids))}catch{alert('Storage unavailable. Favourites will last for this page only.')}}
  draft=null;paint()
 }
 function paint(){
  for(const b of document.querySelectorAll('[data-love]')){
   const id=+b.dataset.love,on=list().includes(id)
   b.hidden=id<0
   b.setAttribute('aria-pressed',String(on))
   b.setAttribute('aria-label',(on?'Remove from favourites · ':'Add to favourites · ')+(ex[id]?.[0]||''))
   b.textContent=on?'♥':'♡'
  }
 }
 function heart(id){return '<button type="button" data-love="'+id+'"></button>'}
 function select(id){
  for(const b of document.querySelectorAll('.selected105'))b.dataset.love=id
  paint()
 }
 document.addEventListener('click',e=>{
  const b=e.target.closest('[data-love]')
  if(!b)return
  const id=+b.dataset.love
  if(!ex[id])return
  update(list().includes(id)?list().filter(x=>x!==id):[...list(),id])
  if(panel.open){
   const query=$('search105').value,form=$('make105'),offset=panel.scrollTop
   const priority=form.elements.focus.value,count=form.elements.days.value,sets=form.elements.sets.value
   render()
   $('make105').elements.focus.value=priority;$('make105').elements.days.value=count;$('make105').elements.sets.value=sets
   $('search105').value=query;$('search105').oninput({target:$('search105')})
   panel.scrollTop=offset
  }
 })
 function render(){
  const ids=list(),n=ids.length
  panel.innerHTML='<button id="dismiss105" style="float:right">Close</button><small>'+ (doc?'My Account':'This Browser')+'</small><h2>Favourites · '+n+'</h2>'+
   (doc&&guest.some(i=>!ids.includes(i))?'<button id="import105">Include Browser Favourites</button>':'')+
   '<p>Tap a heart to remove it, or an exercise to open its model.</p>'+
   '<form id="make105"><small>Workout Coach</small><h3>Build a Custom Week</h3><label>Training Priority<select name="focus" style="width:100%;margin:6px 0 12px"><option value="-1">Balanced</option>'+coach105.names.map((name,i)=>'<option value="'+i+'">'+name+'</option>').join('')+'</select></label><div class="cols105"><label>Training Days<input type="number" name="days" min="1" max="7" placeholder="Auto"></label><label>Weekly Sets<input type="number" name="sets" min="1" max="120" placeholder="Auto"></label></div><p>Enter either or both. Auto uses about 10 sets per day. All favourites are included at least once. Extra exercises fill gaps within your budget.</p><button class="on">Generate Routine</button></form><div id="preview105"></div>'+
   (n?ids.map(i=>'<div class="fav105">'+heart(i)+'<button data-open="'+i+'">'+ex[i][0]+'</button></div>').join(''):'<p>No favourites yet. Open an exercise and tap ♡ to save it.</p>')+
   '<input id="search105" placeholder="Find an exercise" aria-label="Find an exercise to favourite"><div id="matches105"></div>'
  $('dismiss105').onclick=()=>panel.close()
  if($('import105'))$('import105').onclick=()=>{update([...new Set([...ids,...guest])]);render()}
  $('search105').oninput=e=>{
   const q=e.target.value.trim().toLowerCase()
   $('matches105').innerHTML=q?ex.flatMap(([name],id)=>name.toLowerCase().includes(q)?['<div class="fav105">'+heart(id)+'<span>'+name+'</span></div>']:[]).join('')||'No matches':''
   paint()
  }
  const preferred=Number(doc?.profile?.days)
  if(preferred>=1&&preferred<=7)$('make105').elements.days.value=preferred
  $('make105').oninput=()=>{draft=null;$('preview105').replaceChildren()}
  $('make105').onsubmit=e=>{
   e.preventDefault()
   const data=new FormData(e.target),budget=+data.get('sets'),count=+data.get('days')||Math.min(7,Math.ceil((budget||Math.max(n,30))/10))
   const limit=budget||Math.max(count*10,n)
   if(limit<Math.max(n,count)||limit>Math.min(120,count*20)){
    $('preview105').textContent='Choose at least one set per favourite and training day. This builder allows up to 20 sets per day and 120 per week. Adjust days, sets or favourites.';return
   }
   draft=coach105.generate(ids,count,limit,+data.get("focus"))
   preview(limit)
  }
  paint()
 }
 function preview(limit){
  const rows=coach105.flatten(draft),used=rows.reduce((a,r)=>a+r.n,0)
  const output=$('preview105')
  const first=rows[0].id,rule=presets[first],focus=draft.focus
  const reason=focus>=0?coach105.names[focus]+' · '+coach105.total(rows)[focus]+' estimated sets including indirect work.':'Balanced · '+coach105.coverage(coach105.total(rows)).length+' of 22 groups reached.'
  output.innerHTML='<button id="adjust106" style="float:right">Adjust Plan</button><small>Coach Recommendation</small><p>'+reason+'</p><p><b>Start with '+ex[first][0]+'</b> · '+rows[0].n+' sets. '+(rule?rule.cue:'Check the movement guide first.')+'</p><h3>'+used+' sets · '+list().length+' favourites</h3>'+
   (used<limit?'<p>Stopped short of your limit because further sets score poorly against the volume guides.</p>':'')+
   '<p>♥ marks your picks. Review equipment, difficulty and recovery before saving.</p>'+
   draft.days.map((d,i)=>'<div class="day105"><b>'+['Mon','Tue','Wed','Thu','Fri','Sat','Sun'][i]+'</b><div>'+(d.rows.map(r=>(list().includes(r.id)?'♥ ':'')+ex[r.id][0]+' × '+r.n).join('<br>')||'Rest')+'</div></div>').join('')+
   coach105.report(draft)+'<p>Exercise ranking uses simulated examples based on GymBruh’s set guides. Your past performance is compared separately once 3 similar sessions are available.</p><button class="on" id="use105">'+(doc?'Edit Before Saving':'Sign In to Save')+'</button>'
  $('adjust106').onclick=()=>{$('make105').scrollIntoView({block:'start'});$('make105').elements.focus.focus({preventScroll:true})}
  $('use105').onclick=()=>{
   panel.close()
   if(!doc){
    try{sessionStorage.setItem('gymbruh.pending105',JSON.stringify({draft,ids:list()}))}catch{}
    cloud.enter();return
   }
   tracker.custom105(draft)
  }
  output.scrollIntoView({block:'start'})
 }
 panel.addEventListener('click',e=>{
  const b=e.target.closest('[data-open]')
  if(!b)return
  const id=+b.dataset.open
  panel.close();$('weekly').close();setMode(false);sel=presets[id]?.p[0]??sel;listing();openMove(id)
 })
 function start(){
  $('member6').close()
  render();panel.showModal();panel.scrollTop=0
  $('make105').requestSubmit()
 }
 $('openFav105').onclick=()=>{$('member6').close();render();panel.showModal();panel.scrollTop=0}
 $('coach106').onclick=start
 document.addEventListener('click',e=>{if(e.target.closest('[data-start106]'))start()})
 function reset(data){
  doc=data;paint()
  if(panel.open){if(!doc)panel.close();else render()}
  if(!doc)return
  try{
   const raw=sessionStorage.getItem('gymbruh.pending105')
   if(!raw)return
   sessionStorage.removeItem('gymbruh.pending105')
   const saved=JSON.parse(raw)
   if(!confirm('Open your generated routine and include its favourites in this account?'))return
   update([...new Set([...list(),...saved.ids])])
   $('member6').close();tracker.custom105(saved.draft)
  }catch{}
 }
 function decorate(container,xs){
  const buttons=[...container.querySelectorAll(':scope > button')]
  buttons.forEach((button,i)=>{
   const row=document.createElement('div')
   row.className='pick105'
   button.replaceWith(row);row.append(button)
   row.insertAdjacentHTML('beforeend',heart(ex.indexOf(xs[i])))
  })
  paint()
 }
 return {reset,select,paint,heart,decorate}
})()
