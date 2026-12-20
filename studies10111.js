let ezSelection=null
function ezProfile(sign){
 return [[0,0],[.155,.064],[.405,-.054],[.48,0],[.51,0]].map(([x,z])=>[sign*x,0,z])
}
// Retarget motion controls to the same 23 bind-space matrices used by the Blender clips.
const cross93=([x,y,z],[a,b,c])=>[y*c-z*b,z*a-x*c,x*b-y*a]
const micro93=new Set([119,148,149,150,195,196,197,198])
const complex93=new Set([26,35,49,50,62,65,88,89,127,134,137,140,141,147,151,153,162,163,174,175,176,177,181,182,199,200,201,202,204,205,207,208,209,210,211,212,213,214,215,216,217,218,219,220,221,222,223,224,225,226])
function frame93(id,phase){
 if(clips9.has(id))return sample9(id,phase)
 phase=still.has(id)?0:Math.round(phase*120)/120
 const w=phase*2*Math.PI,t=.5-.5*Math.cos(w)
 const m=pose(id,t,Math.sin(w),phase)
 const {bones:old,sides,offset,trunk}=m
 const mat=j=>old.slice(16*j,16*j+16)
 const apply=(b,p)=>[0,1,2].map(k=>b[k]*p[0]+b[4+k]*p[1]+b[8+k]*p[2]+b[12+k])
 const core=mat(0),head=mat(1)
 const blocks=[core,core,core,head,head]
 function segment(a,b,start,end){
  const u=unit(sub(b,a)),v=unit(sub(end,start)),h=cross93(u,v),d=dot(u,v)
  return bone(a,start,x=>d<-.99999?rotate(x,180):add(x,add(cross93(h,x),mul(cross93(h,cross93(h,x)),1/(1+d)))))
 }
 for(const [j,p] of sides.entries()){
  const sign=j?1:-1
  const clav=[0,0,.49],blade=[sign*.145,.01,.505],sh=[sign*.225,.035,.49]
  const elbow=[sign*.25,.015,.19],wrist=[sign*.355,-.05,-.05],hand=[sign*.395,-.097,-.124]
  const delta=sub(p.shoulder,apply(core,sh))
  const base=add(apply(core,blade),mul(delta,.48))
  const foot=mat(7+j*6)
  const handMatrix=segment(wrist,hand,p.wrist,p.hand)
  if([35,97,117].includes(id)){
   const axis=unit(sub(p.hand,p.wrist))
   const angle=sign*(id===35?Math.PI*t:id===97?(1-t)*Math.PI/2:(t-.5)*2.1)
   const spin=x=>add(add(mul(x,Math.cos(angle)),mul(cross93(axis,x),Math.sin(angle))),mul(axis,dot(axis,x)*(1-Math.cos(angle))))
   // Rotate the handle in the same plane as the palm.
   p.grip=spin(unit(sub([1,0,0],mul(axis,axis[0]))))
   for(let k=0;k<16;k+=4){
    const v=handMatrix.slice(k,k+3)
    handMatrix.splice(k,3,...(k===12?add(p.wrist,spin(sub(v,p.wrist))):spin(v)))
   }
  }
  blocks.push(segment(clav,blade,apply(core,clav),base),segment(blade,sh,base,p.shoulder),
   segment(sh,elbow,p.shoulder,p.elbow),segment(elbow,wrist,p.elbow,p.wrist),handMatrix,
   mat(5+j*6),mat(6+j*6),foot,foot)
 }
 m.bones=blocks.flat();m.head=apply(head,[0,0,.84])
 if([136,137,147,163,165].includes(id)){
  const roll=id===147?90:id===136||id===137?73:90
  const turn=x=>rotate(x,0,roll)
  for(let j=0;j<m.bones.length;j+=4)m.bones.splice(j,3,...turn(m.bones.slice(j,j+3)))
  for(const side of sides)for(const key in side)side[key]=turn(side[key])
  m.offset=turn(m.offset);m.head=turn(m.head)
 }
 m.parts=kit93(id,m,t,w)
 for(const side of sides)delete side.grip
 m.gripped=!!(m.parts.Shaft||m.parts.Grip||m.parts['Grip.L']&&m.parts['Grip.R'])
 return m
}
function kit93(i,m,t,w){
 const {sides:[a,b],offset:hip,trunk}=m
 const parts={},is=(...ids)=>ids.includes(i),between=(l,h)=>i>=l&&i<=h
 const steel='a5bac6',pad='288f93',dark='465966',gold='e6b957'
 const mid=(a,b)=>mul(add(a,b),.5),h=mid(a.hand,b.hand),k=mid(a.knee,b.knee),ank=mid(a.ankle,b.ankle)
 let serial=0
 function rod(p,q,r=.016,c=steel,key){if(Math.hypot(...sub(p,q))>.00001)parts[key||'r'+serial++]=[p,q,r,c]}
 function axle(p,width,r=.016,c=steel,key,axis=[1,0,0]){const d=mul(axis,width);rod(sub(p,d),add(p,d),r,c,key)}
 function block(p,dir,n,width,r){
  const end=add(p,mul(dir,n-1)),center=mid(p,end),length=Math.hypot(...dir)*(n-1)
  const angle=Math.atan2(dir[2],dir[1])
  function panel(point,w,d,h,color){
   parts['panel'+serial++]=[add(point,[-w/2,0,0]),add(point,[w/2,0,0]),h/2,color,{panel:[...point,w,d,h,color,angle]}]
  }
  panel(center,2*width,length+1.5*r,1.75*r,'224850')
  panel(center,2*width-.012,length+1.25*r,1.85*r,pad)
 }
 function ring(p,r,plane=0){let last;for(let j=0;j<=16;j++){const x=r*Math.cos(j*Math.PI/8),z=r*Math.sin(j*Math.PI/8),q=add(p,plane?[0,x,z]:[x,0,z]);if(last)rod(last,q,.009,gold);last=q}}
 function bench(origin,dir){
  block(origin,mul(dir,.086),9,.15,.049)
  for(const n of [.05,.61]){const top=add(origin,mul(dir,n)),bottom=[0,top[1],origin[2]-.33];rod(top,bottom,.027);axle(bottom,.255,.023,dark)}
 }
 function seat(){
  block(add(hip,[0,.025,-.153]),[0,-.078,0],4,.174,.052)
  rod(add(hip,[0,0,-.15]),add(hip,[0,0,-.49]),.032)
  axle(add(hip,[0,0,-.49]),.26,.024,dark)
 }
 function bar(center,width=.835,grip=true){
  axle(center,width,.014,steel,grip?'Shaft':undefined)
  for(let s of [-1,1]){axle(add(center,[s*(width-.13),0,0]),.038,.145,pad);axle(add(center,[s*(width-.188),0,0]),.014,.031,gold)}
 }
 function cable(handle,guide,x){
  const end=[x,guide[1]+(guide[1]>0?.20:-.20),Math.max(1.12,guide[2])],low=[x,end[1],-.97]
  const stack=add(low,[0,0,Math.hypot(...sub(handle,guide))])
  rod(handle,guide,.005,gold,"Free cable");axle(guide,.033,.034,gold)
  rod(guide,end,.006,gold);axle(end,.032,.046,steel);axle(low,.19,.025,dark);rod(end,stack,.005,gold,"Stack cable")
  for(const s of [-1,1])rod(add(end,[s*.109,0,0]),add(low,[s*.109,0,0]),.014,dark)
  for(let j=0;j<4;j++)axle(add(stack,[0,0,-.044*j]),.097,.021,pad)
 }
 const item=i===ezSelection?'EZ Bar':ex[i][4].split(',')[0]
 if(item==='EZ Bar'){
  // Place the fixed bends around the grip and align each hand with its local segment.
  const width=Math.abs(b.hand[0]),grip=width<.155?0:1
  for(const side of [-1,1]){
   const profile=ezProfile(side)
   const [x,,z]=profile[grip],next=profile[grip+1]
   const rise=z+(width-Math.abs(x))*(next[2]-z)/Math.abs(next[0]-x)
   const points=profile.map(p=>add(p,[h[0],h[1],h[2]-rise]))
   for(let j=0;j<points.length-1;j++)rod(points[j],points[j+1],.014,steel,j===grip?(side<0?'Grip.R':'Grip.L'):undefined)
   const end=points.at(-1)
   rod(end,add(end,[side*.185,0,0]),.024,steel)
   axle(add(end,[side*.068,0,0]),.033,.121,dark)
   axle(add(end,[side*.018,0,0]),.012,.039,gold)
  }
 }
 if(between(1,10)||is(18,19,109,125,134)){
  const axis=is(125,134)?[0,.95,-.31]:trunk([0,0,1])
  bench(add(hip,[0,.015,-.17]),axis)
 }
 if(is(16,17,34,35,36,40,46,67,68,74,76,97,98,99,104,112,113,115,116,117,119,123,157,158,164,186,189,220,221)){
  seat()
  if(is(16,17,34,35,36,40,97,157,158,186)){
   const base=add(hip,[0,.17,.005])
   block(base,trunk([0,0,.086]),6,.167,.054)
   rod(base,add(hip,[0,0,-.18]),.025,dark)
  }
 }
 if(is(73,100,48))bench(add(hip,[0,-.095,-.125]),trunk([0,0,1]))
 if(is(98,104,113))axle(add(mid(a.elbow,b.elbow),[0,0,-.085]),.335,.053,pad)
 if(is(18,19,37,170)){
  for(let s of [-1,1])rod([s*.57,h[1],-.92],[s*.57,h[1],1.31],.023,dark)
 }
 if(item!=='EZ Bar'&&is(1,2,3,18,19,32,33,37,43,57,70,71,78,79,81,84,85,94,95,98,102,109,168,170,199,200,201,202))bar(h)
 if(i===151)bar(add(hip,[0,0,.105]),.78,false)
 if(i===83){
  for(let s of [-1,1]){const p=s<0?a.hand:b.hand;axle(p,.23,.015,steel,s<0?'Grip.R':'Grip.L',[0,1,0]);axle(add(p,[s*.29,0,0]),.043,.164,pad);rod(p,add(p,[s*.29,0,0]))}
  for(let y of [-.23,.23])rod(add(a.hand,[0,y,0]),add(b.hand,[0,y,0]))
 }
 if(is(20,75,77)){
  const p=i===75?h:b.hand,base=[0,-1.13,-.81];rod(base,p,.018);axle(add(p,mul(unit(sub(base,p)),.155)),.042,.155,pad,undefined,unit(sub(base,p)))
 }
 if(item==='Dumbbell'&&!is(10,107,169)){
  for(let [s,side] of [[-1,a],[1,b]]){
   if(s<0&&is(72,99,145,146))continue
   const axis=side.grip||(is(7,8,9,44,48,56,72,73,82,101,114,120,145,146,174,175,176,177,183)?[0,1,0]:[1,0,0])
   axle(side.hand,.131,.014,steel,s<0?'Grip.R':'Grip.L',axis)
   for(let d of [-.1,.1])axle(add(side.hand,mul(axis,d)),.029,.065,pad,undefined,axis)
  }
 }
 if(item!=='EZ Bar'&&is(10,107,169)){axle(h,.115,.014,steel,'Grip',[0,0,1]);for(let z of [-.09,.09])axle(add(h,[0,0,z]),.023,.085,pad,undefined,[0,0,1])}
 if(machinePaths[i]){
  const floor=i===221?-.78:-.52
  for(const [sign,q] of [[-1,a],[1,b]]){
   const pivot=machinePoint(i,sign,t,true),x=sign*.46
   const post=[x,pivot[1],pivot[2]],foot=[x,pivot[1],floor]
   rod(foot,post,.032,dark);rod(post,pivot,.026)
   rod([x,-.76,floor],[x,.36,floor],.031,dark)
   axle(pivot,.044,.054,gold)
   if(i!==221){
    const sleeve=add(pivot,mul(sub(q.hand,pivot),.44))
    rod(sleeve,add(sleeve,[sign*.175,0,0]),.02)
    axle(add(sleeve,[sign*.126,0,0]),.031,.115,dark)
   }
   rod(pivot,q.hand,.022,steel,'Lever'+sign)
   axle(q.hand,.088,.018,'24323b',sign<0?'Grip.R':'Grip.L',i===36?[1,0,0]:[0,0,1])
  }
  for(const y of [-.76,.36])axle([0,y,floor],.49,.032,dark)
 }
 if(i===123){
  const pivot=[0,0,0],point=trunk([0,-.21,.39])
  for(const q of [a,b]){
   const x=q.hand[0]
   rod(add(point,[x,0,0]),q.hand,.018)
   axle(q.hand,.055,.014,steel,x<0?'Grip.R':'Grip.L')
  }
  axle(point,.39,.042,gold);axle(pivot,.42,.034,dark)
  for(const sign of [-1,1]){
   const dx=[.36*sign,0,0]
   rod(dx,add(point,dx),.022,steel,'Lever'+sign)
   rod(dx,add(dx,[0,0,-.51]),.027,dark)
  }
 }
 if(is(17,40,46,104,113)){
  for(const [sign,q] of [[-1,a],[1,b]]){
   const curl=is(104,113),lateral=i===40
   const off=curl?[sign*.115,0,0]:lateral?[0,.15,0]:[0,0,.34]
   const pivot=add(curl?q.elbow:q.shoulder,off),end=add(lateral?q.elbow:q.hand,off)
   const post=[pivot[0],curl?pivot[1]:.28,pivot[2]]
   rod([post[0],post[1],-.52],post,.027,dark);rod(post,pivot,.026)
   rod(pivot,end,.021,steel,'Lever'+sign)
   rod(end,lateral?q.elbow:q.hand,.019)
   axle(pivot,.028,.04,gold,undefined,unit(off))
   if(lateral)axle(q.elbow,.075,.042,pad,undefined,[0,1,0])
   axle(q.hand,.074,.016,'24323b',sign<0?'Grip.R':'Grip.L',curl||lateral?[1,0,0]:[0,0,1])
  }
  axle([0,is(104,113)?a.elbow[1]:.28,-.52],.46,.029,dark)
 }
 if(is(29,31)){for(const q of [a,b]){const p=add(q.hand,[0,0,.08]);ring(p,.08,1);rod(add(p,[0,0,.08]),[p[0],p[1],.97],.009,dark)}}
 if(is(30,111,132,133)){for(const q of [a,b]){axle(q.hand,.245,.019,steel,q===a?'Grip.R':'Grip.L',[0,1,0]);rod(add(q.hand,[0,.19,0]),add(q.hand,[0,.19,-.65]),.02,dark)}}
 if(is(22,23,110,137,151,174,177,211,212)){
  const origin=i===22||i===110?h:i===151?mid(a.shoulder,b.shoulder):i===137?b.ankle:is(177,211,212)?[0,-.38,-.49]:a.ankle
  const p=add(origin,[0,0,-.114])
  block(add(p,[0,-.12,0]),[0,.08,0],4,.39,.045)
  for(const x of [-.31,.31])rod(add(p,[x,0,0]),add(p,[x,0,-.3]),.026,dark)
 }
 if(between(58,65)||is(130,131)){
  if(i===60)for(let q of [a,b])axle(q.hand,.13,.016,steel,q===a?'Grip.R':'Grip.L',[0,1,0])
  else axle(h,.615,.016,steel,'Grip')
 }
 if(is(67,68)){
  axle(h,i===67?.16:.42,.016,steel,'Grip')
  const top=[0,-.175,1.26],rear=[0,-.77,1.26]
  const stack=[0,-.77,-.44+Math.hypot(...sub(top,h))]
  rod(h,top,.005,gold,"Free cable");rod(top,rear,.005,gold);rod(rear,stack,.005,gold,"Stack cable")
  for(const p of [top,rear])axle(p,.05,.034,gold)
  for(let j=0;j<4;j++)axle(add(stack,[0,0,-.044*j]),.16,.02,pad)
  for(let s of [-1,1]){
   rod([s*.164,-.77,-.51],[s*.164,-.77,1.26],.019,dark)
   rod([s*.164,-.77,-.51],[s*.164,.13,-.51],.021)
   rod([s*.164,-.77,1.26],[s*.164,-.175,1.26],.016)
  }
  axle([0,-.26,.118],.21,.047,pad)
 }
 if(is(69,74,103,106,108,122,143,144,154,226,223)){
  if(is(106,108,122,226)){const node=add(h,[0,-.08,.14]);for(let q of [a,b])rod(q.hand,node,.013,dark);cable(node,[0,-.7,1.03],0)}
  else{
   axle(h,Math.max(.17,Math.abs(a.hand[0])+.04),.014,steel,'Grip')
   if(is(103,154,74))cable(h,[0,i===154?.58:-.96,i===103?-.82:-.24],0)
   else if(i===223)rod(h,[0,-.96,-.24],.006,gold)
   else cable(h,[is(143,144)?.83:0,-.4,i===144?.36:1.27],is(143,144)?.83:0)
  }
 }
 if(is(11,12,13,14,15,39,42,45,47,52,53)){
  for(const [s,q] of [[-1,a],[1,b]]){
   if(s<0&&is(15,39,42,52,53))continue
   const guide=[s*(i===45?-.59:.69),is(45,47)?-.7:.3,is(12,39,42)?-.82:is(13,47)?.81:.29]
   axle(q.hand,.072,.014,steel,q===a?'Grip.R':'Grip.L',[0,0,1]);if(is(47,52,53))rod(guide,q.hand,.006,gold);else cable(q.hand,guide,guide[0])
  }
 }
 if(is(55,184))for(const x of [-.29,.29])rod([x,.17,-.88],[x,.17,1.09],.02,dark)
 if(between(90,92)){ring(add(m.head,[0,0,-.11]),.085);const p=add(m.head,[0,.081,-.11]);rod(p,add(p,[0,0,-.26]),.005,gold);axle(add(p,[0,0,-.26]),.056,.035,pad)}
 if(i===72)bench(add(a.hand,[.13,.04,-.13]),[0,1,0])
 if(i===197){for(const q of [a,b])ring(add(q.hand,[0,0,0]),.048+.009*t)}
 if(i===118)for(const q of [a,b])axle(add(q.hand,[0,0,-.105]),.018,.126,pad)
 if(i===119)for(const q of [a,b]){const top=add(q.hand,[0,0,.071]);for(const s of [-1,1])rod(top,add(q.hand,[s*(.046-.032*t),0,-.067]),.012,steel)}
 if(i===141){axle(h,.354,.014,steel,'Grip');axle(h,.043,.129,pad)}
 if(i===147)rod(add(h,[0,0,-.89]),add(h,[0,0,.89]),.024)
 if(is(155,159,160,161,179,194)){
  const p=i===179?b.knee:b.ankle;axle(p,.059,.039,pad);rod(p,[i===160?.7:-.55,i===155?-.61:.45,-.76],.007,gold)
 }
 if(i===156){
  const pivot=add(b.hip,[.2,.06,0]),end=add(b.ankle,[.2,.06,0])
  rod(pivot,end,.028,steel,'Lever');axle(pivot,.04,.05,gold)
  rod([pivot[0],pivot[1],-.95],pivot,.026,dark)
  axle(add(b.ankle,[.07,.06,0]),.14,.05,pad)
  for(const q of [a,b]){
   rod([q.hand[0],q.hand[1],-.95],q.hand,.024,dark)
   rod([q.hand[0],q.hand[1],-.95],[q.hand[0],.55,-.95],.025)
   axle(q.hand,.086,.016,steel,q===a?'Grip.R':'Grip.L')
  }
 }
 if(is(157,158,164,162,163)){
  for(let q of [a,b]){const point=add(q.knee,[Math.sign(q.knee[0])*(i===158?-.066:.066),0,0]);if(is(157,158)){
    const base=add(q.hip,[Math.sign(q.knee[0])*(i===158?-.066:.066),0,0])
    axle(point,.035,.076,pad);rod(point,base,.019,dark);rod(base,add(base,[0,0,-.18]),.024)
   }}
  if(!is(157,158))rod(a.knee,b.knee,.012,gold)
 }
 if(is(172,191)){
  const rail=rotate([0,0,-1],-125),surface=rotate([0,-1,0],-125)
  const toes=mid(a.toe,b.toe)
  const contact=i===172?add(ank,mul(surface,.04)):mul(rail,dot(toes,rail))
  const center=add(contact,mul(rail,i===172?.119:.055))
  const count=i===172?7:4
  block(add(center,mul(surface,i===172?-.18:.056)),mul(surface,.06),count,.35,.037)
  const back=trunk([0,0,1])
  block(trunk([0,.16,-.06]),mul(back,.078),10,.18,.048)
  block([0,.08,-.15],[0,-.07,0],5,.18,.045)
  for(const side of [a,b]){
   const x=Math.sign(side.hip[0])*.32
   const track=[x,0,0],slide=add(track,mul(rail,dot(center,rail)+.045))
   const base=[x,.32,-.33]
   rod(base,add(track,mul(rail,1.12)),.022,dark)
   rod(sub(slide,mul(rail,.06)),add(slide,mul(rail,.06)),.034,gold)
   rod(slide,add(slide,[Math.sign(x)*.183,0,0]),.021)
   axle(add(slide,[Math.sign(x)*.112,0,0]),.035,.131,dark)
   rod(slide,add(add(center,track),mul(surface,i===191?.09:0)),.024)
   rod(base,[x,-.92,-.33],.025,dark)
   rod([x,-.92,-.33],add(track,mul(rail,1.12)),.02,dark)
   rod(base,[0,0,-.15],.025)
   rod(base,add(side.hand,[0,0,-.08]),.017)
   axle(side.hand,.08,.016,steel,x<0?'Grip.R':'Grip.L',[0,0,1])
  }
  rod([0,0,-.15],trunk([0,.19,.57]),.03,dark)
 } 
 if(i===171){
  const rail=trunk([0,0,1]),back=add(hip,trunk([0,.17,0]))
  block(back,mul(rail,.08),8,.19,.047)
  block([0,-.28,-.94],[0,.072,0],7,.42,.043)
  for(const side of [a,b]){
   const sign=Math.sign(side.hip[0]),x=sign*.34
   const base=add(ank,trunk([x,.19,0])),slide=add(back,[x,0,0])
   rod(base,add(base,mul(rail,1.52)),.025,dark)
   rod(base,[x,.12,-.94],.028)
   rod(slide,back,.029)
   rod(slide,add(slide,mul(rail,.56)),.035,gold)
   const top=add(back,trunk([x,0,.59]))
   rod(top,add(top,trunk([0,-.24,0])),.045,pad)
   rod(top,side.hand,.017,steel,sign<0?'Grip.R':'Grip.L')
  }
 }
 if(is(185,186,187)){
  const d=unit(sub(ank,k)),p=add(ank,[0,-d[2]*.071,d[1]*.071])
  axle(p,.214,.043,pad,"Roller")
  if(i===185)block([0,-.57,-.151],[0,.085,0],10,.18,.05)
  if(i===187)axle(add(k,[0,0,-.095]),.26,.067,pad)
  else for(let x of [-.212,.212]){
    const pivot=add(k,[x,0,0])
    axle(pivot,.024,.028,gold);rod(pivot,add(p,[x,0,0]),.02,steel,'Lever'+x)
    rod(pivot,add(hip,[x,0,-.33]),.019,dark)
   }
 }
 if(is(188,189,190,192,193)){
  axle(add(mid(a.toe,b.toe),[0,0,-.043]),.29,.039,dark)
  if(i===189){
   axle(add(k,[0,0,.112]),.22,.052,pad)
   for(const x of [-.22,.22])rod([x,0,.112],[x,k[1],k[2]+.112],.023,dark)
   axle([0,0,.112],.25,.028,steel)
  }
  if(i===188){
   const top=add(mid(a.shoulder,b.shoulder),[0,0,.087])
   axle(top,.36,.046,pad)
   for(const x of [-.36,.36]){
    rod([x,.035,-.93],[x,.035,.86],.023,dark)
    axle([x,top[1],top[2]],.04,.054,gold)
    rod([x,-.36,-.93],[x,.34,-.93],.024)
   }
  }
 }
 if(is(203,204,207)){const p=i===204?b.hand:h;axle(p,.16,.014,steel);axle(add(p,[0,0,-.116]),.083,.096,pad)}
 if(i===205){for(let q of [a,b]){const p=[q.hand[0],q.hand[1],-.85];rod(p,q.hand,.024);rod(p,add(p,[0,-.43,0]),.028,dark)}}
 if(i===206)for(const q of [a,b]){let prev=q.hand;for(let j=1;j<=18;j++){const p=add(q.hand,[0,-.055*j,-.024*j+.072*Math.sin(j*.62-w)*Math.sign(q.hand[0])]);rod(prev,p,.011,dark);prev=p}}
 if(between(217,219)){
  const slope=i===218?-.15:0
  block([0,-.84,-.94-.84*slope],[0,.105,.105*slope],17,.36,.042)
  for(let j=0;j<12;j++){
   const y=(j+w/(2*Math.PI))*.14-.84
   axle([0,y,-.899+y*slope],.33,.005,dark)
  }
  for(const x of [-.37,.37]){
   rod([x,-.72,-.94],[x,-.59,.39],.027,steel)
   rod([x,-.61,.27],[x,-.18,.27],.018,dark)
  }
  block([0,-.59,.38],[0,-.035,.067],3,.37,.04)
 }
 if(is(220,221)){
  const hub=[0,-.318,-.545],fly=[0,-.73,-.52]
  rod([0,0,-.15],hub,.036,dark);rod(hub,fly,.034,dark)
  rod([0,0,-.78],hub,.03);rod(fly,[0,-.64,-.78],.03)
  rod([0,0,-.78],[0,-.64,-.78],.033,dark)
  for(const y of [0,-.64])axle([0,y,-.78],.32,.03)
  axle(fly,.044,.211,'263842');ring(fly,.20,1)
  for(const p of [a,b]){
   const x=p.ankle[0],pin=add(hub,[x,0,0])
   rod(pin,p.ankle,.017);rod(p.ankle,add(p.ankle,[0,-.073,-.09]),.012);axle(add(p.ankle,[0,-.073,-.09]),.067,.022,pad)
   const spoke=mul(sub(p.ankle,pin),1.2),face=add(fly,[Math.sign(x)*.052,0,0])
   rod(face,add(face,spoke),.012,gold)
   if(i===220){rod(fly,p.hand,.021,dark);axle(p.hand,.075,.018,steel,x<0?'Grip.R':'Grip.L')}
  }
  axle(hub,.12,.041,gold)
 }
 if(i===222){
  for(const q of [a,b]){
   const sign=Math.sign(q.hand[0]),x=sign*.28,base=[x,-.5,-.22]
   const foot=add(q.ankle,[0,-.065,-.1])
   block(add(foot,[0,-.135,0]),[0,.067,0],5,.08,.023)
   rod([x,-.62,-.92],[x,.45,-.92],.028,dark)
   rod([x,-.62,-.92],base,.028,dark)
   rod(base,q.hand,.022,steel,'Lever'+sign);axle(base,.039,.054,gold)
   axle(q.hand,.074,.017,dark,sign<0?'Grip.R':'Grip.L',[0,0,1])
   const carrier=[x,foot[1],-.885]
   rod(carrier,foot,.024);axle(carrier,.053,.038,gold)
  }
  for(const y of [-.62,.45])axle([0,y,-.92],.36,.03)
 }
 if(i===223){
  rod([0,-.98,-.25],[0,.38,-.25],.033,dark)
  for(const y of [-.96,.33]){rod([0,y,-.25],[0,y,-.5],.027);axle([0,y,-.5],.32,.03)}
  axle([0,-.96,-.24],.075,.18,dark)
  block([0,-.80,-.16],[0,.04,-.05],4,.22,.034)
  block(add(hip,[0,.08,-.147]),[0,-.064,0],4,.18,.04)
  axle(add(hip,[0,0,-.20]),.087,.041,gold)
 }
 if(i===224)for(const q of [a,b])axle(add(q.ankle,[0,-.03,-.106]),.123,.03,pad)
 if(i===225){let last;for(let j=0;j<=24;j++){const u=j/24,p=add(add(a.hand,mul(sub(b.hand,a.hand),u)),[0,Math.sin(w)*Math.sin(u*Math.PI),Math.cos(w)*Math.sin(u*Math.PI)]);if(last)rod(last,p,.005,gold);last=p}}
 return parts
}
function study93(id){
 if(id===150)return ['Pelvic floor','Isolated muscle illustration. The lift is schematic and does not measure a contraction.']
 const label=limited.has(id)?'Reference only':micro93.has(id)?'Schematic motion':[90,91,92,93].includes(id)?'Head tilt':id>=185&&id<=194?'Ankle angle':id>=167&&id<=184||[120,127,131,140,166,186,187,205,208,209,210,211,212,213,214,215,217,218,219,220,221,222,223,224].includes(id)?'Knee flexion':id>=121&&id<=166||[78,79,81,82,83,84,85,87,88,89,199,200,201,202,203,204,207,226].includes(id)?'Trunk angle':id>=38&&id<=48||[7,8,9,10,11,12,13,17,54,69].includes(id)?'Arm elevation':'Elbow flexion'
 return [label,limited.has(id)?'The atlas cannot show internal contraction.':micro93.has(id)?'Illustrative surface deformation only.':complex93.has(id)?'Simplified phases. Foot contact, balance and timing are approximate.':still.has(id)?'Static hold Â· Approximate joint positions.':'Estimated 3D angles Â· Illustrative technique and equipment.']
}
function read93(m,id){
 const p=m.sides[1]
 const {hip,knee,ankle,shoulder,elbow,wrist,toe}=p
 const vertical=[0,0,1]
 const torso=sub(m.head,m.offset)
 const label=$('joint9').textContent
 const [a,b]=label==='Head tilt'?[sub(m.head,add(m.offset,[0,0,.6])),vertical]:label==='Ankle angle'?[sub(knee,ankle),sub(toe,ankle)]:label==='Knee flexion'?[sub(knee,hip),sub(ankle,knee)]:label==='Trunk angle'?[torso,vertical]:label==='Arm elevation'?[sub(hip,shoulder),sub(elbow,shoulder)]:[sub(elbow,shoulder),sub(wrist,elbow)]
 $('deg9').textContent=micro93.has(id)?'':Math.round(Math.acos(Math.min(1,Math.max(-1,dot(unit(a),unit(b)))))/rad)+'Â°'
 $('frame9').textContent='Frame '+(Math.round(cycle*120)+1)+' / 121'
 $('travel9').textContent=still.has(id)?'':Math.round(cycle*100)+'%'
}
