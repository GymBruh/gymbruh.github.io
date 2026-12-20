const mobile101=(()=>{
 const find=id=>document.getElementById(id),small=matchMedia('(max-width:850px)')
 const main=document.querySelector('main'),dock=find('dock101'),view=find('view101')
 const nav=main.querySelector('nav'),spread=document.querySelector('.spread'),menu=find('pilots9')
 const lab=find('lab94'),buttons=[...dock.querySelectorAll('[data-panel]')]
 const camera=find('camera103'),resetView=document.createElement('button')
 resetView.textContent='Reset'
 resetView.onclick=()=>find('reset').click()
 const original=[nav,spread,menu].map(el=>{const slot=document.createComment('desktop');el.before(slot);return slot})
 function update(){
  if(!small.matches)return
  const equipment=document.body.classList.contains('equipment'),move=!equipment&&!find('study9').hidden
  find('name101').textContent=find(equipment?'eqName':'titleM').textContent||'Loading…'
  find('kind101').textContent=equipment?'Equipment':move?'Exercise · Model estimate':sel==null?'Anatomy':'Selected muscle'
  find('back101').hidden=!move
  buttons[1].textContent=equipment?'Exercises':'Guide'
  buttons[2].hidden=!move
  spread.hidden=equipment||move
  main.classList.toggle('moving101',move)
 }
 function open(panel){
  if(!small.matches)return
  update()
  main.dataset.panel=panel
  window.links102?.sync()
  view.hidden=panel!=='view'
  for(const btn of buttons)btn.setAttribute('aria-expanded',String(panel===btn.dataset.panel))
  lab.open=panel==='motion'
  if(panel){
   const target=panel==='browse'?find(document.body.classList.contains('equipment')?'gearPanel':'muscles'):panel==='view'?view:find(document.body.classList.contains('equipment')?'eqInfo':'guide101')
   target.scrollTop=0
  }
 }
 function close(){open('')}
 function layout(){
  dock.hidden=!small.matches
  if(small.matches){
   camera.append(find('plus'),find('minus'),find('reset'))
   nav.append(resetView)
   view.append(nav,spread)
   find('muscles').prepend(menu)
   open(lab.open?'motion':'')
  }else{
   resetView.remove()
   find('palette').before(find('minus'),find('plus'))
   nav.append(find('reset'))
   ;[nav,spread,menu].forEach((el,i)=>original[i].after(el))
   spread.hidden=false;view.hidden=true;delete main.dataset.panel
  }
 }
 for(const b of buttons)b.onclick=()=>open(main.dataset.panel===b.dataset.panel?'':b.dataset.panel)
 find('back101').onclick=()=>find('returnM').click()
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!document.querySelector('dialog[open]'))close()})
 const watch=new MutationObserver(update)
 for(const id of ['titleM','eqName','study9'])watch.observe(find(id),{childList:true,attributes:true,attributeFilter:['hidden']})
 watch.observe(document.body,{attributes:true,attributeFilter:['class']})
 small.addEventListener('change',layout)
 layout()
 new ResizeObserver(()=>{if(ready)resize()}).observe(find('c'))
 return {open,close}
})()
