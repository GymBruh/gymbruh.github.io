;(()=>{
 const el=id=>document.getElementById(id+'107')
 const chat=el('chat'),account=$('member6'),log=el('messages'),input=el('send').querySelector('input')
 const C=coach105,base='https://generativelanguage.googleapis.com/v1beta/'
 let lastName="",key='',model='',remote=false,request=null,connecting=null,history=[],fromChat=false
 function message(text,mine=false){
  const p=document.createElement('p')
  p.textContent=text
  if(mine)p.className='mine107'
  log.append(p);log.scrollTop=log.scrollHeight
  return p
 }
 function reset(){
  lastName="";request?.abort();request=null;history=[];log.replaceChildren();input.value=''
  el('send').querySelector('button').disabled=false
  message(remote?'Ask Gemini about a movement or a training question. Dracielite retrieves relevant GymBruh guides for each message.':'I’m Dracielite. Pick a prompt or type an exercise or muscle name. I use GymBruh’s atlas and planner on this device.')
 }
 function mode(gem){
  remote=gem
  el('local').classList.toggle('on',!gem);el('gem').classList.toggle('on',gem)
  el('gem').textContent=key?'Gemini':'🔒 Gemini'
  el('mode').textContent=gem?'Auto · '+model.slice(7)+' · GymBruh processes your question and guide matches. Google receives the prompt and recent Gemini turns. Avoid sensitive details.':'Local coach · Guided answers, no external AI requests.'
  el('share').hidden=!gem;el('week').checked=false
  el('chips').replaceChildren()
  for(const text of ['Form Guide','Alternatives','Review My Week','Starter Plan']){
   const b=document.createElement('button');b.textContent=text
   b.onclick=()=>{if(text==='Starter Plan'){chat.close();$('coach106').click()}else ask(text)}
   el('chips').append(b)
  }
  reset()
 }
 function open(){lastName='';if(!chat.open)chat.showModal()}
 $('ask107').onclick=el('logChat').onclick=open
 el('exit').onclick=()=>chat.close()
 el('clear').onclick=reset
 el('week').onchange=reset
 el('local').onclick=()=>{if(remote)mode(false)}
 el('gem').onclick=()=>{
  if(key){if(!remote)mode(true);return}
  fromChat=true;chat.close();$('account6').click()
  el('byok').open=true;el('key').focus()
 }
 function disconnect(){
  key=model='';connecting?.abort();connecting=null
  el('key').value='';el('verify').hidden=false;el('forget').hidden=true
  el('check').textContent='';mode(false)
 }
 el('forget').onclick=disconnect
 window.addEventListener('logout107',disconnect)
 window.addEventListener('pagehide',disconnect)
 account.addEventListener('close',()=>{
  el('key').value='';connecting?.abort();connecting=null
  if(!key)el('check').textContent=''
  fromChat=false
 })
 const failure=status=>status===429?'Google quota reached. Check AI Studio or try later.':[400,401,403].includes(status)?'Google rejected this request. Check your API key, model permissions and project restrictions.':'Gemini is unavailable. Retry or switch to Dracielite.'
 el('verify').onsubmit=async e=>{
  e.preventDefault()
  const value=el('key').value.trim();el('key').value=''
  if(!/^[A-Za-z0-9_-]{20,256}$/.test(value)){el('check').textContent='Enter a valid Google AI Studio key.';return}
  connecting?.abort()
  const op=connecting=new AbortController()
  el('check').textContent='Checking available models…'
  try{
   const res=await fetch(base+'models?pageSize=1000',{headers:{'x-goog-api-key':value},cache:'no-store',redirect:'error',signal:AbortSignal.any([op.signal,AbortSignal.timeout(15000)])})
   if(!res.ok){el('check').textContent=failure(res.status);return}
   const data=await res.json()
   if(op.signal.aborted)return
   const available=(data.models||[]).filter(m=>m.supportedGenerationMethods?.includes('generateContent')&&/^models\/gemini-(?:\d+(?:\.\d+)?-)?(?:flash(?:-lite)?|pro)(?:-latest)?$/.test(m.name))
   available.sort((a,b)=>a.name.includes('flash')===b.name.includes('flash')?b.name.localeCompare(a.name,'en',{numeric:true}):a.name.includes('flash')?-1:1)
   if(!available.length){el('check').textContent='No supported Gemini text model was listed for this key.';return}
   key=value;model=available[0].name
   el('verify').hidden=true;el('forget').hidden=false;el('check').textContent='Connected · '+model.slice(7)
   mode(true)
   if(fromChat){account.close();open()}
  }catch{if(!op.signal.aborted)el('check').textContent='Could not reach Google. Check your connection and retry.'}
 }
 function retrieve(q){
  const words=q.toLowerCase().match(/[a-z0-9]+/g)?.filter(w=>w.length>2&&!['the','how','can','for','with','and','what','are','this','guide','form','alternatives','should','does','exercise','work'].includes(w))||[]
  const match=C.moves.map(m=>{
   const name=m.name.toLowerCase(),labels=ex[m.id][1].toLowerCase()
   const score=words.reduce((s,w)=>s+(name.includes(w)?6:labels.includes(w)?2:0),0)+(q.toLowerCase().includes(name)?30:0)
   return {id:m.id,score}
  }).filter(m=>m.score).sort((a,b)=>b.score-a.score)
  if(!match.length&&!remote&&!/form|alternative|guide|instead|replace|selected|this|exercise|muscle/i.test(q))return []
  const first=match[0]?.id??(exercise?ex.indexOf(exercise):null)
  const ids=first===null?[]:[first]
  if(!/alternativ|replace|instead/i.test(q))ids.push(...match.slice(1,4).map(m=>m.id))
  const target=presets[first]?.p||[sel]
  for(const m of C.moves)if(ids.length<4&&!ids.includes(m.id)&&presets[m.id]?.p.some(i=>target.includes(i)))ids.push(m.id)
  return ids.map(id=>{
   const r=presets[id]
   return {name:ex[id][0],equipment:ex[id][4],primary:r?unique(r.p):[ex[id][1]],cue:r?.cue,avoid:r?.avoid}
  })
 }
 function week(){
  const p=tracker.active107()
  if(!p)return null
  const box=document.createElement('div');box.innerHTML=C.report(p)
  return {schedule:p.days.map((d,i)=>['Mon','Tue','Wed','Thu','Fri','Sat','Sun'][i]+' · '+(d.rows.map(r=>ex[r.id][0]+' × '+r.n).join(', ')||'Rest')),review:[...box.querySelectorAll('p')].map(p=>p.textContent).join('\n')}
 }
 function local(q,atlas){
  if(/week|routine|volume|order|plan/i.test(q)){
   const w=week()
   return w?w.review:'No active routine yet. Tap Starter Plan to generate your first week, then save it to get a review.'
  }
  if(/pain|injur|hurt|diagnos/i.test(q))return 'I can’t assess pain or injuries. Stop the painful movement and ask a qualified clinician.'
  if(!atlas.length)return 'Select an exercise in Anatomy or enter its name for a guide.'
  const [a,...other]=atlas
  if(/alternativ|replace|instead/i.test(q))return 'Options for '+a.name+'\n'+(other.map(x=>x.name+' · '+x.equipment).join('\n')||'No close matches in this guide.')
  return a.name+' · '+a.equipment+'\n'+a.primary.join(', ')+'\n\n'+(a.cue?a.cue+'\nAvoid '+a.avoid.charAt(0).toLowerCase()+a.avoid.slice(1):'Reference movement. No detailed coaching cues available.')+(other.length?'\n\nRelated · '+other.map(x=>x.name).join(', '):'')
 }
 async function ask(q){
  if(!q||request)return
  if((key&&q.includes(key))||/AIza[\w-]{25,}/.test(q)){input.value='';message('Use Account → BYOK for keys.');return}
  const follow=lastName&&['Form Guide','Alternatives'].includes(q)
  const atlas=retrieve(follow?q+' '+lastName:q)
  if(atlas.length&&!/week|routine|volume|order|plan/i.test(q))lastName=atlas[0].name
  message(q,true);input.value=''
  if(!remote){message(local(q,atlas));return}
  const w=el('week').checked?week():null
  if(q==='Review My Week'&&!w){message('Enable routine sharing and select an active routine first.');return}
  const op=request=new AbortController(),signal=AbortSignal.any([op.signal,AbortSignal.timeout(45000)])
  const pending=message('Retrieving GymBruh guides…'),cfg=window.MB_CONFIG
  el('send').querySelector('button').disabled=true
  try{
   const context=await fetch(cfg.url+'/functions/v1/dracielite-context',{method:'POST',headers:{apikey:cfg.key,Authorization:'Bearer '+cfg.key,'Content-Type':'application/json'},body:JSON.stringify({question:q,atlas,week:w}),signal,redirect:'error'})
   if(!context.ok){pending.textContent='Dracielite context unavailable. Try again or use local mode.';return}
   const {prompt,system}=await context.json()
   if(signal.aborted)return
   pending.textContent='Waiting for Gemini…'
   const res=await fetch(base+model+':generateContent',{method:'POST',headers:{'x-goog-api-key':key,'Content-Type':'application/json'},signal,redirect:'error',body:JSON.stringify({systemInstruction:{parts:[{text:system}]},contents:[...history,{role:'user',parts:[{text:prompt}]}]})})
   if(!res.ok){pending.textContent=failure(res.status);return}
   const data=await res.json()
   if(signal.aborted)return
   const answer=data.candidates?.[0]?.content?.parts?.filter(x=>!x.thought).map(x=>x.text).join('\n')
   pending.textContent=answer||'No answer returned. Rephrase the question.'
   if(answer)history=[...history,{role:'user',parts:[{text:q}]},{role:'model',parts:[{text:answer.slice(0,3000)}]}].slice(-6)
  }catch{pending.textContent='Request interrupted. Check your connection and try again.'}
  finally{if(request===op){request=null;el('send').querySelector('button').disabled=false;log.scrollTop=log.scrollHeight}}
 }
 el('send').onsubmit=e=>{e.preventDefault();ask(input.value.trim())}
 mode(false)
})()
