(()=>{
 let pending
 window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();pending=e;const btn=document.getElementById('native101');if(btn)btn.hidden=false})
 window.addEventListener('DOMContentLoaded',()=>{
  const el=id=>document.getElementById(id),panel=el('install101'),install=el('native101'),button=el('installButton')
  const ios=/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1)
  el('steps101').textContent=ios?'In Safari, tap Share, then Add to Home Screen. If prompted, enable Open as Web App.':'If no install button appears, open your browser menu and look for Install App or Add to Home Screen. Availability depends on your browser.'
  button.hidden=!!navigator.standalone
  button.onclick=()=>{install.hidden=!pending;panel.showModal()}
  el('closeInstall').onclick=()=>panel.close()
  install.onclick=async()=>{
   if(!pending)return
   const event=pending;pending=null;install.hidden=true
   try{await event.prompt();if((await event.userChoice).outcome==='accepted')panel.close()}catch{el('steps101').focus()}
  }
  window.addEventListener('appinstalled',()=>{panel.close();button.hidden=true})
  const status=el('cache101')
  status.textContent='Offline atlas unavailable in this browser.'
  if('serviceWorker' in navigator&&isSecureContext&&location.protocol!=='file:'){
   status.textContent='Preparing the offline atlas…'
   navigator.serviceWorker.register('/sw.js').then(()=>navigator.serviceWorker.ready).then(()=>{
    status.textContent='Offline atlas ready.'
   }).catch(()=>status.textContent='Offline setup failed. Reconnect and reload to retry.')
  }
 })
})()
