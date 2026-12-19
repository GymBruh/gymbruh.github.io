window.links102=(()=>{
 const slug=s=>s.normalize('NFKD').toLowerCase().replace(/[\u0300-\u036f'’]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')
 const routes={exercise:ex.map(x=>slug(x[0])),muscle:groups.map(x=>slug(x[1])),equipment:gearNames.map(slug)}
 const pages={workout:'log',routines:'plans',history:'history',volume:'stats'}
 const panels=['guide','browse','motion','view']
 const main=document.querySelector('main')
 let active=false,applying=false,scheduled=false,pending='',screen='',timer
 function notice(text){
  const el=$('notice102');el.hidden=false;el.textContent=text
  clearTimeout(timer);timer=setTimeout(()=>el.hidden=true,3000)
 }
 function current(){
  if($('weekly').open&&screen)return '/plan='+screen
  if(pending&&$('member6').open)return '/plan='+pending
  if($('creditPanel102').open)return '/panel=credits'
  if($('install101').open)return '/panel=install'
  if($('member6').open)return '/panel=account'
  let path=gear?'/equipment='+routes.equipment[gearNames.indexOf(item)]:
   exercise?'/exercise='+routes.exercise[ex.indexOf(exercise)]:
   pristine102?'/':'/muscle='+routes.muscle[sel]
  const params=new URLSearchParams()
  if(!gear&&vivid)params.set('color','1')
  const panel=main.dataset.panel||(!gear&&exercise&&$('lab94').open?'motion':'')
  if(panels.includes(panel))params.set('panel',panel)
  return path+(params.size?'?'+params:'')
 }
 function sync(){
  if(!active||applying||scheduled||location.protocol==='file:')return
  scheduled=true
  queueMicrotask(()=>{
   scheduled=false
   if(applying||location.hash||new URLSearchParams(location.search).has('code'))return
   const path=current()
   if(location.pathname+location.search!==path){
    const replace=location.pathname===path.split('?')[0]||location.pathname.startsWith('/panel=')||location.pathname.startsWith('/plan=')
    window.history[replace?'replaceState':'pushState'](null,'',path)
   }
  })
 }
 function resume(){
  if(!pending)return
  const page=pending;pending=''
  if($('member6').open)$('member6').close()
  window.dispatchEvent(new CustomEvent('weekly102',{detail:pages[page]}))
  if(!$('weekly').open)pending=page
 }
 function apply(){
  applying=true
  try{
   for(const d of document.querySelectorAll('dialog[open]'))d.close()
   pending='';screen=''
   const params=new URLSearchParams(location.search)
   const match=location.pathname.match(/^\/(exercise|muscle|equipment|plan|panel)=([^/]+)\/?$/)
   let type=match?.[1]||['exercise','muscle','equipment','plan','panel'].find(k=>params.has(k))
   let value=match?decodeURIComponent(match[2]):params.get(type)
   if(!type&&params.has('study')){type='exercise';value=params.get('study')}
   if(!type&&location.protocol!=='file:'&&['/','/index.html'].includes(location.pathname)){
    try{
     const target=sessionStorage.getItem('gymbruh-plan')
     if(Object.hasOwn(pages,target)){type='plan';value=target;sessionStorage.removeItem('gymbruh-plan')}
    }catch{}
   }
   if(gear)setMode(false)
   mobile101.close();$('lab94').open=false
   q.value='';split.selectedIndex=0;isolated=false;home()
   vivid=params.get('color')==='1'
   palette.classList.toggle('on',vivid);palette.setAttribute('aria-pressed',String(vivid))
   let panel=params.get('lab')==='1'?'motion':params.get('panel')
   if(type&&Object.hasOwn(routes,type)){
    const names=routes[type],k=/^\d+$/.test(value)?Number(value):names.indexOf(slug(value))
    if(!names[k]){type='';notice('No match. Choose an item from Browse.');panel='browse'}
    else if(type==='exercise'){$('pilots9').value=String(k);$('pilots9').onchange()}
    else if(type==='muscle')selectM(k,true)
    else{item=gearNames[k];$('eqQ').value='';$('eqType').selectedIndex=0;setMode(true)}
   }
   if(!type||type==='panel'||type==='plan'){
    selectM(1,false);pristine102=true;draw()
   }
   if(type==='plan'&&Object.hasOwn(pages,value)){pending=value;resume()}
   if(type==='panel'){
    if(value==='account')$('account6').click()
    else if(value==='credits')$('credits102').click()
    else if(value==='install')$('installButton').click()
    else panel=value
   }
   if(panels.includes(panel)&&(panel!=='motion'||(exercise&&!gear))){
    mobile101.open(panel)
    if(panel==='motion'){
     $('lab94').open=true
     if(innerWidth>850)document.querySelector('article').scrollTop=$('lab94').offsetTop-$('pilots9').offsetTop
    }
    if(panel==='browse'&&innerWidth>850)$(gear?'eqQ':'q').focus()
   }
  }catch(e){notice('Unable to open this link.');console.error(e)}
  finally{applying=false}
 }
 $('credits102').onclick=()=>$('creditPanel102').showModal()
 $('share102').onclick=async()=>{
  const url=location.origin+current()
  try{await navigator.clipboard.writeText(url);notice('Link copied')}catch{prompt('Copy this link',url)}
 }
 for(const dialog of document.querySelectorAll('dialog')){
  new MutationObserver(sync).observe(dialog,{attributes:true,attributeFilter:['open']})
 }
 $('lab94').addEventListener('toggle',sync)
 window.addEventListener('popstate',()=>{if(active)apply()})
 return {routes,sync,current,resume,start(){active=true;apply()
 const q=new URLSearchParams(location.search)
 if(!location.hash&&!q.has('code')&&['muscle','exercise','equipment','panel','plan'].some(k=>q.has(k)))window.history.replaceState(null,'',current())
},
  plan(page){screen=Object.keys(pages).find(k=>pages[k]===page)||'routines';sync()},
  remember(){if(pending)try{sessionStorage.setItem('gymbruh-plan',pending)}catch{}}
 }
})()
