// Atlas6 bind pose, in atlas units. Angles in degrees, +Z up, -Y forward.
const rad=Math.PI/180, add=(a,b)=>a.map((x,i)=>x+b[i]), sub=(a,b)=>a.map((x,i)=>x-b[i])
function rotate([x,y,z],pitch,roll=0,yaw=0){
 const turn=(a,b,t)=>[a*Math.cos(t*rad)-b*Math.sin(t*rad),a*Math.sin(t*rad)+b*Math.cos(t*rad)]
 ;[z,x]=turn(z,x,roll);[y,z]=turn(y,z,pitch);[x,y]=turn(x,y,yaw)
 return [x,y,z]
}
const dot=(a,b)=>a.reduce((v,x,i)=>v+x*b[i],0)
const mul=(v,s)=>v.map(x=>x*s)
const unit=v=>mul(v,1/Math.hypot(...v))
// Two-link solve with a preferred elbow direction and fixed segment lengths.
function solve(root,target,pole){
 const line=sub(target,root),axis=unit(line),d=Math.min(.658,Math.max(.191,Math.hypot(...line)))
 const along=(.302**2-.357**2+d*d)/(2*d)
 const projected=sub(pole,mul(axis,dot(axis,pole)))
 const side=Math.hypot(...projected)<1e-7?unit(cross93(axis,Math.abs(axis[2])<.95?[0,0,1]:[0,1,0])):unit(projected)
 const elbow=add(mul(axis,along),mul(side,Math.sqrt(Math.max(0,.302**2-along**2))))
 function orient(vector){
 const [x,y,z]=unit(vector)
 return v=>rotate(v,Math.atan2(y,-z)/rad,-Math.asin(Math.max(-1,Math.min(1,x)))/rad)
 }
 return [orient(elbow),orient(sub(mul(axis,d),elbow))]
}
function bone(from,to,transform){
 const axis=[[1,0,0],[0,1,0],[0,0,1]].map(transform)
 return [...axis.flatMap(v=>[...v,0]),...sub(to,transform(from)),1]
}
const still=new Set([51,63,64,118,133,135,136,137,138,147,184])
const limited=new Set()
// Fixed pivots in world space. Each handle sweeps a circular arc.
// [lateral offset, forward, height, radius, start and end angle]
const machinePaths={
 16:[.32,-.37,1.14,.68,-17,19],
 36:[.34,.38,.82,.55,16,-29],
 76:[.32,-.35,-.19,.63,-19,13],
 112:[.30,.16,.24,.43,-30,16],
 221:[.29,-.56,-.49,.83,-9,9]
}
function machinePoint(id,side,t,pivot=false){
 const [x,y,z,r,a,b]=machinePaths[id],origin=[side*x,y,z]
 if(pivot)return origin
 const angle=(a+(b-a)*t)*rad
 if(id===36||id===112)return add(origin,[0,-r*Math.cos(angle),-r*Math.sin(angle)])
 return add(origin,[0,(id===16?-1:1)*r*Math.sin(angle),(id===16?-1:1)*r*Math.cos(angle)])
}
function pose(id,t,wave,phase){
 const blend=(...points)=>{const x=Math.min(points.length-1.0000001,(id===208?(phase<.85?phase*11/10.2:(11+(phase-.85)/.15)/12):t)*(points.length-1)),j=Math.floor(x),u=x-j;return points[j]+(points[j+1]-points[j])*u*u*(3-2*u)}
 const stride=Math.sin(phase*2*Math.PI)
 const drive=Math.cos(phase*2*Math.PI)
 const is=(...ids)=>ids.includes(id), between=(a,b)=>id>=a&&id<=b
 let pitch=0,lean=0,twist=0,neck=0,nod=0,thigh=0,shin=0,foot=0,upper=5,fore=12,spread=6,out=0,anchor='ankle',rise=0,wide=0
 function sit(){thigh=90;shin=0;upper=15;fore=35}
 function bench(){pitch=is(1,5,8,19)?-57:is(2,6,9)?-103:-90;thigh=90;shin=0;anchor='hip'}
 function squat(q){thigh=4+78*q;shin=-3-25*q;pitch=3+30*q}
 function hinge(q){pitch=5+65*q;thigh=8+38*q;shin=-4-8*q;upper=pitch;fore=pitch+4}
 function reach(){upper=165;fore=176;spread=8}
 function push(q){
 pitch=81-14*q+(is(22)?-18:is(23)?18:0);thigh=shin=-pitch;foot=12
 upper=10+pitch*q;fore=pitch;spread=24-18*q;anchor='hand'
 }
 if(id<=20){
 if(id<=10||is(18,19))bench()
 if(is(16,17))sit()
 upper=12+74*t;fore=90;spread=(id===3?9:39)*(1-t)+4;out=-spread*.32
 if(is(7,8,9,11,12,13,17)){upper=80+(id===12?32*t:id===13?-32*t:0);fore=upper+14;spread=71-81*t;out=56-73*t}
 if(id===10){upper=154-68*t;fore=upper+14;spread=4}
 if(id===20){upper=50+73*t;fore=130}
 if(id===10){spread=-10;out=-14}
 if(id===15){upper=24+60*t;fore=128-36*t}
 }else if(between(21,29)||id===216){push(t);if(id===25)spread+=14;if(id===24)out=-25;if(id===27)upper-=14;if(id===28){push(1);upper=87;fore=90}}
 else if(is(30,31,110,111,112)){pitch=id===30?20:6;upper=-44+42*t;fore=pitch;anchor='hand';if(id===110){thigh=72;shin=45};if(id===112){sit();upper=-35+38*t;fore=5;anchor='hip'}}
 else if(between(32,37)){if(is(34,35,36))sit();if(id===33)squat(.28*Math.max(0,1-3*t));upper=65+97*t;fore=172;spread=46-38*t}
 else if(between(38,48)||id===54){
 if(is(38,39,40,54)){spread=9+74*t;out=spread-6;upper=id===54?34:12;fore=upper+15;if(id===40){sit();fore=50}}
 if(is(41,42)){upper=8+82*t;fore=upper+9}
 if(id===43){spread=12+62*t;fore=25+120*t;out=-22*t}
 if(is(44,45,46,48)){pitch=is(44,48)?72:0;if(id===46)sit();upper=id===48?146:80;fore=upper+12;spread=8+68*t;out=spread-8}
 if(id===47){upper=86;fore=90+72*t;spread=42*t;out=8}
 }else if(between(49,51)){pitch=id===49?141:180;thigh=shin=id===49?-36:-180;upper=108+61*t;fore=176;anchor='hand';if(id===51)reach()}
 else if(is(52,53)){fore=90;out=-22+58*(id===52?t:1-t)}
 else if(id===55){spread=68-50*t;upper=50+104*t;fore=176}
 else if(is(56,57)){rise=.048*t}
 else if(between(58,64)||between(130,132)){
 reach();anchor='hand'
 if(id<=60||id===62){upper=166-143*t;fore=176-38*t;spread=(id===58?32:15)*t;out=12-spread*.65}
 if(id===61)rise=-.04*t
 if(id===62){upper=blend(165,39,-31,0);fore=blend(170,145,52,6);pitch=blend(-6,-20,26,6);thigh=shin=-pitch}
 if(id===63){pitch=-90;thigh=shin=90;upper=fore=90;spread=out=0}
 if(id>=130){thigh=90*t;shin=id===131?-12*t:thigh;foot=-shin}
 if(id===132){upper=0;fore=90;anchor="elbow"}
 }else if(id===65){pitch=-64;thigh=shin=64;upper=108-91*t;fore=116;anchor='hand'}
 else if(between(66,69)){sit();pitch=-8;upper=160-146*t;fore=168-40*t;spread=id===67?6:22+15*t;out=id===67?-8:5;if(id===69){thigh=0;pitch=14;upper=145-120*t;fore=upper+10}}
 else if(between(70,77)||id===223){
 if(is(74,76,223)){sit();pitch=12-20*t;if(id===223){const flex=(108-96*Math.min(1,t/.8))*rad
  const d=Math.hypot(.414+.393*Math.cos(flex),.393*Math.sin(flex))
  thigh=(Math.acos(.235/d)+Math.atan2(.393*Math.sin(flex),.414+.393*Math.cos(flex)))/rad
  shin=thigh-flex/rad;foot=-54}}
 else hinge(id===71?1:.82)
 upper=80-103*t;fore=85;spread=12;if(is(74,76,223))anchor="hip"
 }else if(between(78,86)||id===154||between(199,203)){
 hinge(1-t);if(is(78,79,83,199,201,202)){thigh+=22*(1-t);shin-=9*(1-t)}
 if(id===79)wide=18
 if(is(85,86)){upper=28;fore=145}
 if(id===86){pitch=105-60*t;thigh=shin=-45;anchor='hip'}
 if(id===203){upper=42+41*t;fore=upper+6;spread=-13;out=-20}
 if(id===81){thigh=12+9*(1-t);shin=-2}
 if(id===84){pitch*=.63;thigh*=.6}
 if(id===83){spread=14;out=6}
 if(between(199,202)){
  const pull=Math.min(1,t*2)
  hinge((1-pull)*(id===200?.58:1))
  thigh+=18*(1-pull)
  const landing= Math.max(0,1-Math.abs(t-.76)*6)
  thigh+=40*landing;shin-=14*landing;pitch+=12*landing
 }
 if(between(199,202)){upper=blend(pitch,pitch,6,65,66);fore=blend(pitch+4,pitch+4,12,144,148);spread=12;if(id===202||id===201){upper+=93*Math.max(0,(t-.72)/.28);fore+=27*Math.max(0,(t-.72)/.28);spread=id===202?30:15}}
 }else if(id===87){pitch=90-12*t;thigh=shin=-90-12*t;reach();anchor='hip'}
 else if(is(88,89,209)){pitch=90;thigh=0;shin=-90;upper=fore=90;anchor='hip';if(id===89){nod=20*wave;pitch+=7*wave}}
 else if(between(90,93)){nod=id===90?-20*t:id===91?26*t:id===93?7*t:0;neck=id===92?22*t:0}
 else if(between(94,104)){if(is(97,98,99,104))sit();if(id===97)pitch=-18;if(id===100)pitch=55;upper=is(98,99,100,104)?48:5;fore=upper+10+113*t;if(id===97){upper=-pitch;fore=upper+12+108*t}if(id===99){pitch=25;upper=22;fore=upper+9+114*t}}
 else if(between(105,109)||is(113,114)){
 if(id===109)bench()
 upper=is(107,108)?156:id===109?94:id===114?-20:4
 if(id===114)hinge(.76)
 if(id===114)upper=-18;if(id===113){sit();upper=50}
 fore=upper+104-95*t
 }else if(between(115,119)){sit();fore=86;upper=12;if(id===118){thigh=0;upper=5;fore=9}}
 else if(between(121,129)||between(134,142)||is(153,151,152,163,165)){
 pitch=-90;anchor='hip';thigh=36;shin=0;upper=40;fore=145
 if(id<=125){pitch+=is(124,125)?68*t:24*t;if(is(122,123)){sit();pitch=32*t;fore=150}}
 if(between(126,129)){thigh=92-76*t;shin=id===126?-8:thigh;upper=5;fore=8;if(id===128){pitch+=48*t;upper=140;fore=146}}
 if(id===134){pitch=-88+50*t;thigh=shin=-pitch;reach();anchor='shoulder'}
 if(between(135,137)||is(140,141)){push(1);if(id===135){upper=90;fore=180;anchor='elbow'}if(id===141){upper=fore=93+58*t;anchor='hip'}}
 if(id===138){pitch=-74;thigh=shin=65;reach()}
 if(id===139){thigh=0;shin=-90;upper=fore=90}
 if(id===142){pitch=-44;twist=32*wave;upper=68;fore=110;spread=-14;out=-16}
 if(between(151,153)){pitch=-114+24*t;thigh=51+39*t;shin=-12+12*t;upper=0;fore=8;anchor='shoulder'}
 if(is(136,137)){pitch=0;thigh=shin=0;lean=0;anchor="hip";spread=90;out=90}
 if(id===127){pitch=-66;twist=21*wave;thigh=26;shin=12;upper=64;fore=165}
 if(id===126){pitch=-90-14*t;thigh=5-28*t;shin=thigh-80;upper=fore=0}
 if(id===121||id===124||id===125){upper=16;fore=131}
 if(id===122){thigh=0;shin=-90;pitch=18+48*t;upper=18;fore=142}
 if(is(163,165)){pitch=0;lean=0;thigh=id===163?34:0;shin=id===163?-28:0;upper=fore=8}
 }else if(id===143){twist=40*wave;upper=32+100*t;fore=upper+15}
 else if(id===144){upper=12+76*t;fore=114-20*t;out=-25}
 else if(id===145)lean=20*wave
 else if(id===147){lean=0;spread=40;out=36;anchor='hip'}
 else if(id===155||id===156){pitch=19}
 else if(id===162){squat(.24)}
 else if(id===150){thigh=shin=0}
 else if(id===157||id===158||id===164){sit();wide=6+26*(id===158?1-t:t);anchor='hip'}

 else if(between(167,184)||is(210,211,212,213,214,215)){
 squat(id===184?1:1-t);upper=72;fore=92
 if(is(167,170,171)){upper=-15;fore=116;spread=44}
 if(is(168,169)){upper=65;fore=155}
 if(id===183)wide=16

 if(id===173){sit();shin=84*t;anchor='hip'}
 if(id===184){pitch=0;thigh=90;shin=0;upper=fore=7}
 if(is(174,175,176,177,183)){upper=pitch;fore=pitch+5;spread=10;out=4}
 if(id===178){thigh=35*(1-t);shin=-43*(1-t);pitch=-thigh;foot=22*(1-t)}
 if(id===182){wide=26}
 if(id===168){
  // Place the bar over the midfoot. Solve the torso inclination from planted ankles.
  thigh=5+75*(1-t);shin=-4-28*(1-t)
  const hipY=.414*Math.sin(thigh*rad)+.393*Math.sin(shin*rad)
  pitch=Math.asin((hipY+.015)/.51)/rad
  upper=90;spread=0;nod=-pitch*.7
 }
 if(id===169){upper=16;fore=147;spread=-12;out=-14}
 if(id===179){thigh=16*(1-t);shin=-12*(1-t)}
 if(id>=210){
  const jump=Math.max(0,(t-.55)/.45)
  squat(Math.max(0,1-t/.55));rise=.26*jump*(2-jump);upper=blend(-30,25,120,159);fore=upper+12
  if(id===211){thigh+=56*jump;shin-=12*jump}
  if(id===212)rise=.28*(1-t)
  if(id===213)rise*=.68
  if(id===215)lean=18*wave
 }
 }else if(between(185,187)){
 if(id===185){pitch=90;thigh=-90;shin=-90-99*t;foot=-shin;anchor='hip'}
 if(id===186){sit();shin=84-94*t;foot=-shin;anchor='hip'}
 if(id===187){pitch=46*t;thigh=-pitch;shin=-90;anchor='knee'}
 }else if(between(188,196)){if(id===189)sit();if(id===190)pitch=60;foot=(id===193?-18*t:id===194?0:24*t)}
 else if(id===204){pitch=blend(-90,-42,0,10,0);thigh=blend(90,65,25,60,0);shin=blend(72,28,-64,-12,0);upper=fore=176+pitch;anchor="hip"}
 else if(id===205){pitch=40;upper=fore=115}
 else if(id===207){pitch=48*t;upper=fore=166-101*t}
 else if(between(220,222)){if(id!==222)sit();pitch=18;upper=52;fore=95;anchor='hip'}
 else if(id===225){rise=.09*t;spread=20;out=23}
 else if(id===226){pitch=55*t;upper=160-170*t;fore=upper+16}
 if(id===117||id===119||id===197){upper=10;fore=92;spread=19;out=9}
 if(id===148||id===149){spread=15;out=12}
 if(id===189){
  anchor='hip'
  const [,y,z]=sub([0,-.559,-.453],rotate([0,-.145,-.06],foot))
  const bend=Math.acos((y*y+z*z-.414**2-.393**2)/(2*.414*.393))
  thigh=(Math.atan2(-y,-z)+Math.atan2(.393*Math.sin(bend),.414+.393*Math.cos(bend)))/rad
  shin=thigh-bend/rad
 }

 if(is(22,23,24,25,27,29,216))foot=10
 if(id===203)out=-16
 if(id===89){thigh=0;shin=-90}
 if(id===133){thigh=shin=90;foot=-70;upper=fore=0;anchor="hand"}
 if(id===135){pitch=78;thigh=shin=-78;upper=78;fore=168;spread=out=2;anchor="elbow"}
 if(id===141){pitch=52+24*t;thigh=-pitch;shin=-90;upper=fore=77+62*t;anchor="knee"}
 if(id===134){upper=156;fore=178;spread=12}
 if(id===185){upper=fore=162}
 if(id===187){upper=25;fore=140}
 if(id===121||id===124){thigh=48;shin=-21}
 if(id===125){thigh=64;shin=-15}
 if(id===151||id===152||id===153){pitch=-119+26*t;thigh=46+36*t;shin=-14+12*t}
 if(id===49){upper=103+38*t;fore=141}
 if(id===50){upper=98+74*t;fore=177}
 if(id===190){upper=58;fore=79}
 if(is(172,191)){
  // Solve both links along the rail. Keep the knee soft at full travel.
  anchor='hip';pitch=-50;upper=50;fore=120;spread=out=3
  foot=-125+(id===191?24*t-8:0)
 }
 if(id===171){pitch=-24;upper=22;fore=151}
 if(is(171,172,191)){
  const flex=(id===171?96-84*t:id===172?84-72*t:12)*rad
  thigh=(id===171?24:125)+Math.atan2(.393*Math.sin(flex),.414+.393*Math.cos(flex))/rad
  shin=thigh-flex/rad
 }
 if(id===65){pitch=-65+20*t;thigh=shin=-pitch;upper=110-101*t;fore=118}
 if(id===97){thigh=90;anchor='hip'}
 if(id===95){spread=12;out=-10}
 if(id===101){spread=11;out=3}
 if(id===102){spread=8;fore=upper+10+98*t}
 if(id===35){spread=45*t;out=10}
 if(id===67||id===68){pitch=-9;thigh=90;shin=0}
 if(id===99){spread=8;out=-12}
 if(id===108){spread=11;out=-12}
 if(id===106){spread=7;out=12*t}
 if(id===107){spread=4;out=-25}
 if(id===10){spread=-5;out=-17}
 if(id===81){pitch=68*(1-t)}
 if(id===144){spread=-6;out=-19}
 if(id===206){thigh=24;shin=-12;pitch=14}
 if(id===208){
  thigh=blend(2,67,33,-29,-69,-81,-69,-27,33,67,16,0,2)
  shin=blend(-1,-26,-51,-71,-73,-81,-73,-71,-51,-26,-8,0,-1)
  pitch=blend(0,49,64,67,69,80,69,67,64,49,10,0,0)
  upper=blend(5,49,64,67,69,18,69,67,64,49,82,138,5)
  fore=blend(9,54,66,68,69,80,69,68,66,54,90,149,9)
  rise=blend(0,0,0,0,0,0,0,0,0,0,0,.18,0)
 }
 if(id===204){lean=12*Math.sin(Math.PI*t)}
 if(id===93)nod=3*t
 // Solve the Smith back squat around planted ankles and a vertical bar path.
 if(id===170){
  const pelvisY=.414*Math.sin(thigh*rad)+.393*Math.sin(shin*rad)-.02
  pitch=(Math.atan2(.107,.53)-Math.asin((.059-pelvisY)/Math.hypot(.107,.53)))/rad
 }
 if((machinePaths[id]||is(17,40,46,104,113))&&id!==221){anchor='hip';pitch=0;thigh=90;shin=0}
 const trunk=v=>rotate(v,pitch,lean,twist)
 const bones=[bone([0,0,0],[0,0,0],trunk),bone([0,0,.6],trunk([0,0,.6]),v=>trunk(rotate(v,nod,neck)))]
 if(id===93)bones[1][13]+=.022*t
 const sides=[]
 for(let s of [-1,1]){
 let a=upper,b=fore,h=thigh,k=shin,l=wide,f=foot
 let u=(1+s*wave)/2
 if(is(15,26,72,77,99)&&s<0){a=b=id===26?87:10}
 if(id===204&&s<0){a=20;b=27}
 if(id===147){a=b=158}
 if(id===137&&s>0)l=20
 if(is(136,137)){a=b=0}
 if(is(163,165)){a=b=s>0?169:12}
 if(id===155||id===156||is(159,160,161)){a=42;b=82}
 if(id===26&&s<0){a=b=86}
 if(id===72&&s<0){a=b=pitch}
 if(id===204&&s>0){a=b=175+pitch}
 if(id===209){h=12+26*s*wave;k=-56+15*s*wave}
 if(id===82&&s<0)h=k=-pitch
 if(is(88,139)){if(s>0)a=b=90+76*t;else h=k=(id===88?-85:78)*t}
 if(is(127,140,209)){h=thigh+68*u;k=shin-26*u}
 if(id===127){h=72-80*u;k=h-78*u}
 if(id===139&&s<0){h=73*t;k=-90+162*t}
 if(id===88&&s<0){h=-86*t;k=-90}
 if(id===163&&s<0)l=30*t
 if(id===182&&s<0){h=0;k=0;l=37}
 if(id===214){h=18+45*s*stride;k=-26+24*s*stride}
 if(id===215){h=21+18*u;k=-40*u;l=22*u}
 if(id===177&&s<0){h=34*(1-t);k=-20*(1-t)}
 if(id===164){l=6+21*t}
 if(id===194)f=0
 if(id===153&&s<0)h=k=38
 if(is(155,156,161)&&s>0)h=k=(id===161?60:-25)*t
 if(is(159,160,162)&&s>0||id===165&&s<0)l=id===160?30-35*t:33*t
 if(is(174,175,176)&&s<0){h=-15;k=-32-42*(1-t)}
 if(id===181&&s<0)h=k=74
 if(id===192&&s<0)k=-55
 if(is(120,146,166,205,217,218,219,224)){h=-12+u*(id===166?94:55);k=h-12-47*Math.max(0,-s*wave);if(id>=217){a=20-38*s*wave;b=a+77}}
 if(between(220,222)){h=54+27*s*wave;k=12+27*s*(2*t-1);if(id!==220){a+=25*s*wave;b+=24*s*wave}}
 if(id===222){
  const y=.055+s*.205*drive,z=.69+s*.055*stride
  const bend=Math.acos((y*y+z*z-.414**2-.393**2)/(2*.414*.393))
  h=(Math.atan2(y,z)+Math.atan2(.393*Math.sin(bend),.414+.393*Math.cos(bend)))/rad
  k=h-bend/rad
 }
 if(id===206){a=38+29*s*wave;b=a+24}
 if(is(220,221)){
  const y=.318+s*.146*drive,z=.545+s*.146*stride
  const bend=Math.acos(Math.max(-1,Math.min(1,(y*y+z*z-.414**2-.393**2)/(2*.414*.393))))
  h=(Math.atan2(y,z)+Math.atan2(.393*Math.sin(bend),.414+.393*Math.cos(bend)))/rad;k=h-bend/rad
 }
 if(is(217,218,219,224,205,120,146,166)){
  const step=id===218?.65:id===219?1.28:1
  h=(id===166?39:12)+s*stride*(id===166?47:30*step)
  k=h-8-((id===218?24:57)*step)*(1+s*drive)/2
  if(id===224){h=46+36*s*stride;k=-12+17*s*drive}
 }
 if(id===209){a=90+22*s*stride;b=a+13}
 if(id===117){a=15;b=90}
 if(id===227){a=18+67*u;b=142-48*u}
 const elev=is(17,40,46,104,113)?0:Math.min(1,Math.max(0,(Math.abs(a)+spread-62)/110))
 const shoulder=add(trunk([s*(.225-.015*elev),.035-(id===28?.035*t:0),.49+.035*elev]),[0,0,is(56,57,61)?rise:0])
 let arm=v=>trunk(rotate(v,-a,-s*spread)),lower=v=>trunk(rotate(v,-b,-s*out))
 if(id===171){
  ;[arm,lower]=solve(shoulder,trunk([s*.34,-.15,.52]),[s*.5,-.5,-1])
 }
 if(is(85,167,170)){
 ;[arm,lower]=solve(shoulder,trunk([s*.525,.107,.53]),trunk([s*.52,.32,-1]))
 }
 if(is(58,59,60,61,64,130,131)){
 const dx=id===58?.145:id===59?-.042:0
 const pull=id<=60?t:0
 ;[arm,lower]=solve(shoulder,add(shoulder,[s*dx,-.16,.61-.51*pull]),[s*(id===58?.8:.25),.35,-1])
 }
 if(is(0,1,2,3,4,5,6,18,19)){
 const width=id===3?.177:is(4,5,6)?.36-.19*t:.35
 ;[arm,lower]=solve(shoulder,add(shoulder,[s*(width-.225),.15*(1-t),.245+.38*t]),[s*.7,.75,-1])
 }
 if(is(21,22,23,24,25,27,29,216)){
 const width=id===24?.08:id===25?.415:.26
 ;[arm,lower]=solve(shoulder,add(shoulder,[s*(width-.225),id===27?.18:.05,-.27-.36*t]),[s*.55,1,-.1])
 }
 if(is(14,16,17)&&id!==17){
 ;[arm,lower]=solve(shoulder,add(shoulder,[s*.09,-.27-.36*t,-.09]),[s*.6,.4,-1])
 }
 if(is(32,33,34,35,36,37)){
 const q=id===33?Math.max(0,(t-.18)/.82):t
 ;[arm,lower]=solve(shoulder,add(shoulder,[s*.105,-.27+.19*q,.15+.48*q]),[s*.68,-.25,-1])
 }
 if(id===35){
  ;[arm,lower]=solve(shoulder,add(shoulder,[s*(-.038+.105*t+.12*Math.sin(Math.PI*t)),-.31+.21*t,.12+.50*t]),[s*(.05+.86*t),-.62*(1-t),-1])
 }
 if(is(67,68)){
 const target=[s*(id===67?.11:.255),-.175,1.08-.65*t]
 ;[arm,lower]=solve(shoulder,target,[s*.35,.2,-1])
 }
 if(id===168){
  // The rack rests on the anterior deltoids. Extend the wrist separately.
  arm=v=>rotate(v,-77,-s*2)
  lower=v=>rotate(v,-103,s*31,180)
 }
 if(id===169){
  ;[arm,lower]=solve(shoulder,trunk([s*.076,-.19,.49]),[s*.15,-.15,-.7])
 }
 if(is(17,46)){
  // A horizontal arc about the shoulder with a small, fixed elbow bend.
  const theta=s*(id===17?72-79*t:-7+79*t)
  arm=v=>rotate(v,-84,0,theta)
  lower=v=>rotate(v,-94,0,theta-s*15)
 }
 if(id===40){
  const theta=-s*(10+70*t)
  arm=v=>rotate(v,0,theta)
  lower=v=>rotate(v,-84,theta)
 }
 if(is(104,113)){
  const bend=id===104?52+98*t:148-96*t
  arm=v=>rotate(v,-41)
  lower=v=>rotate(v,-bend)
 }
 if(id===123){
  ;[arm,lower]=solve(shoulder,trunk([s*.32,-.255,.41]),[s*.55,-.25,-1])
 }
 if(id===223){
  const pull=Math.max(0,(t-.57)/.43)
  ;[arm,lower]=solve(shoulder,add(shoulder,[s*-.04,-.61+.44*pull,-.16]),[s*.55,.5,-.55])
 }
 if(id===222){
  const lever=rotate([0,0,.62],-s*14*drive)
  ;[arm,lower]=solve(shoulder,add([s*.28,-.48,-.22],lever),[s*.2,.45,-1])
 }
 if(id===220){
  ;[arm,lower]=solve(shoulder,[s*.245,-.59,.23],[s*.22,.42,-1])
 }
 if(machinePaths[id]){
  const target=machinePoint(id,s,id===221?(1+s*wave)/2:t)
  ;[arm,lower]=solve(shoulder,add(target,[0,.02,0]),[s*.65,.32,-1])
 }
 if(id===62){
 const target=add(shoulder,[s*.09,-.16-.13*Math.sin(t*Math.PI),.6-1.16*t])
 ;[arm,lower]=solve(shoulder,target,[s*.85,.3,-.6])
 }
 if(is(18,19,37)){
  const target=id===37?[s*.33,-.164,.682+.423*t]:[s*.35,trunk([0,.035,.49])[1]+.124,shoulder[2]+.237+.367*t]
  ;[arm,lower]=solve(shoulder,target,[s*.7,id===37?-.2:.72,-1])
 }
 if(is(172,191)){
  ;[arm,lower]=solve(shoulder,[s*.27,-.075,.01],[s*.2,.2,-1])
 }
 if(id===28){arm=lower=v=>rotate(v,0)}
 if(id===147){arm=lower=v=>rotate(v,-173,-s*32)}
 if(id===136||id===137){arm=v=>rotate(v,0,-s*90);lower=s>0?v=>rotate(v,-90):arm}
 if(id===26){;[arm,lower]=solve(shoulder,add(shoulder,[s*(s<0?.45:.08),.025,-.34-.12*t]),[s*.6,.78,-.05])}
 if(id===20&&s<0){arm=lower=v=>rotate(v,-15)}
 // Limit flexion while preserving segment lengths and the original bend plane.
 const direction=arm([0,0,-1]),distal=lower([0,0,-1])
 const bend=Math.acos(Math.max(-1,Math.min(1,dot(direction,distal))))
 if(bend>150*rad){
  const cross=cross93(distal,direction)
  const axis=Math.hypot(...cross)<1e-7?[1,0,0]:unit(cross)
  const angle=bend-150*rad,oldLower=lower
  lower=v=>{const x=oldLower(v);return add(add(mul(x,Math.cos(angle)),mul(cross93(axis,x),Math.sin(angle))),mul(axis,dot(axis,x)*(1-Math.cos(angle))))}
 }
 k=Math.max(h-150,Math.min(h,k))
 const elbow=add(shoulder,arm([0,0,-.302])),wrist=add(elbow,lower([0,0,-.265]))
 const handRot=id===168?v=>rotate(v,-169):v=>lower(rotate(v,between(21,28)?-65:id===115?-35*t:id===116?35*t:0,0,id===117?s*110*t:0))
 const hand=add(wrist,handRot([0,0,-.092]))
 const hip=[s*.10,.02,0],leg=v=>rotate(v,-h,-s*l),calf=v=>rotate(v,-k,-s*l)
 const knee=add(hip,leg([0,0,-.414])),ankle=add(knee,calf([0,0,-.393]))
 const shoe=v=>rotate(v,f,0,id===194?s*16*t:0)
 const toe=add(ankle,shoe([0,-.145,-.06]))
 bones.push(bone([s*.225,.035,.49],shoulder,v=>arm(rotate(v,4,s*5))),
 bone([s*.25,.015,.19],elbow,v=>lower(rotate(v,14,s*23))),
 bone([s*.355,-.05,-.05],wrist,v=>handRot(rotate(v,22,s*18))),
 bone([s*.10,.02,0],hip,leg),bone([s*.10,.02,-.414],knee,calf),bone([s*.10,.02,-.807],ankle,shoe))
 sides.push({shoulder,elbow,wrist,hand,hip,knee,ankle,toe})
 }
 if(is(188,190,192))anchor='toe'
 if(is(50,51))anchor='hand'
 if(is(67,68,74,76,157,158,164))anchor='hip'
 if(is(120,146,166,205,217,218,219,224,209,162,82,192,155,156,159,160,161,174,175,176,177,181))anchor='hip'
 const origin=sides[0][anchor].map((v,i)=>(v+sides[1][anchor][i])/2)
 const height=anchor==='ankle'?-.807:anchor==='toe'?-.867:anchor==='hand'?(between(58,64)||between(130,132)?.88:-.45):anchor==='shoulder'?0:anchor==='knee'?-.42:0
 let offset=sub([0,0,height+(is(56,57,61)?0:rise)],origin)
 if(is(82,155,156,159,160,161))offset=sub([-.1,.02,-.807],sides[0].ankle)
 if(is(174,175,176,177,181,182))offset=sub([.1,-.18,-.807],sides[1].ankle)
 if(id===192)offset=sub([.1,-.125,-.867],sides[1].toe)
 if(id===223)offset[1]=-.76-sides[0].ankle[1]
 if(id===213)offset[1]-=.62*t
 if(id===215)offset[0]+=.31*wave
 if(id===216)offset[2]+=.115*Math.max(0,(t-.75)*4)
 if(id===208){
  offset[1]=blend(0,.15,.3,.5,.56,.56,.56,.5,.3,.15,0,0,0)
  offset[2]=-.807+rise-Math.min(sides[0].ankle[2],sides[0].hand[2])
 }
 if(is(120,146,166,205,217,218,219,224))offset[2]=-.807-Math.min(...sides.map(x=>x.ankle[2]))
 for(const m of bones)for(let j=0;j<3;j++)m[12+j]+=offset[j]
 for(const side of sides)for(const key in side)side[key]=add(side[key],offset)
 return {bones:bones.flat(),sides,offset,trunk}
}
// Rigid bone rotations for dual-quaternion skinning. Column-major matrices.
function rotations11(m){
 const result=new Float32Array(23*4)
 for(let j=0;j<23;j++){
  const k=j*16,a=m[k],b=m[k+5],c=m[k+10],trace=a+b+c
  let q
  if(trace>0)q=[m[k+6]-m[k+9],m[k+8]-m[k+2],m[k+1]-m[k+4],1+trace]
  else if(a>b&&a>c)q=[1+a-b-c,m[k+4]+m[k+1],m[k+8]+m[k+2],m[k+6]-m[k+9]]
  else if(b>c)q=[m[k+4]+m[k+1],1+b-a-c,m[k+9]+m[k+6],m[k+8]-m[k+2]]
  else q=[m[k+8]+m[k+2],m[k+9]+m[k+6],1+c-a-b,m[k+1]-m[k+4]]
  result.set(unit(q),j*4)
 }
 return result
}
const skinShader=`
mat4 mixBone(mat4 a,mat4 b,float t){return a*(1.-t)+b*t;}
layout(location=2) in vec3 binding9;
uniform mat4 joints[23];
uniform int region;
uniform vec4 rotation11[23];
vec4 product11(vec4 a,vec4 b){
 return vec4(a.w*b.xyz+b.w*a.xyz+cross(a.xyz,b.xyz),a.w*b.w-dot(a.xyz,b.xyz));
}
vec3 turn11(vec4 q,vec3 v){return v+2.*cross(q.xyz,cross(q.xyz,v)+q.w*v);}
mat4 blend11(int i,int j,float t){
 if(i==j||t==0.)return joints[i];
 vec4 a=rotation11[i],b=rotation11[j];
 if(dot(a,b)<0.)b=-b;
 vec4 q=mix(a,b,t);
 vec4 d=mix(product11(vec4(joints[i][3].xyz,0.),a),product11(vec4(joints[j][3].xyz,0.),b),t);
 vec3 shift=product11(d,vec4(-q.xyz,q.w)).xyz/dot(q,q);
 q=normalize(q);
 return mat4(vec4(turn11(q,vec3(1,0,0)),0),vec4(turn11(q,vec3(0,1,0)),0),vec4(turn11(q,vec3(0,0,1)),0),vec4(shift,1));
}
mat4 skin(){
 if(region==0)return mat4(1.);
 if(region==4)return blend11(int(binding9.x),int(binding9.y),binding9.z/255.);
 float z=pos.z;
 int i=pos.x<0.?2:8;
 if(region==2){
 mat4 distal=mixBone(joints[i+1],joints[i+2],1.-smoothstep(-.09,-.015,z));
 mat4 arm=mixBone(distal,joints[i],smoothstep(.14,.24,z));
 return mixBone(joints[0],arm,smoothstep(.105,.21,abs(pos.x)));
 }
 if(region==3){
 mat4 calf=mixBone(joints[i+5],joints[i+4],smoothstep(-.84,-.77,z));
 mat4 leg=mixBone(calf,joints[i+3],smoothstep(-.465,-.36,z));
 return mixBone(leg,joints[0],smoothstep(-.09,.08,z));
 }
 return mixBone(joints[0],joints[1],smoothstep(.53,.65,z));
}`
function regionFor(i){return i<4||i>=275&&i<=280||i>=289&&i<=374||i===495||i===498?2:i>=375&&i<491||i>=4&&i<16||[493,494,496,497].includes(i)?3:1}

let cycle=0,frame=0,propVAO,propBuffer
function movementUI(id){
 lab94.select(id)
 cancelAnimationFrame(frame)
 const bar=$('transport')
 bar.replaceChildren();bar.hidden=id<0||gear||still.has(id)||limited.has(id)
 gap.disabled=id>=0
 if(id<0||gear){panel9(id);return}
 cycle=0;angle=[172,191].includes(id)?1.27:id===35?.34:.86;tilt=-.09
 const hold=still.has(id),ref=limited.has(id)
 hint.textContent=ref?'Anatomy reference only  -  Action unavailable on this mesh':hold?'Static study  -  Approximate posture':'3D movement study  -  Approximate, partial motion  -  Drag to rotate'
 panel9(id);if(ref)return
 // Fit the entire cycle once so the camera stays stationary during a rep.
 const bounds=[[],[],[]]
 for(let j=0;j<16;j++){
 const phase=Math.PI*j/8
 const m=frame93(id,j/16)
 const head=m.head??m.bones.slice(28,31).map((v,i)=>v+.84*m.bones[24+i])
 for(const p of [head,...Object.values(m.parts||{}).flatMap(([a,b])=>[a,b]),...m.sides.flatMap(side=>Object.values(side))])p.forEach((v,i)=>bounds[i].push(v))
 }
 center=bounds.map(xs=>(Math.min(...xs)+Math.max(...xs))/2)
 const size=Math.max(...bounds.map(xs=>Math.max(...xs)-Math.min(...xs)))
 z=Math.min(1.52,1.87/(size+.21))
 if(!limited.has(id))center[2]-=(innerWidth<=850?.068:.034)*size
 if(machinePaths[id]){angle=.44;tilt=-.15}
 if(id===168){angle=.58;tilt=-.08}
 if(id===150){center=[0,.032,-.037];angle=.4;tilt=-.64;z=11.5}
 if(micro93.has(id)&&![148,149,150].includes(id)){
  const ref=frame93(id,0).sides[1]
  center=id>=195&&id!==197?ref.toe:ref.hand
  z=4.1
 }
 if(hold)return
 bar.innerHTML='<button>Play</button><input type=range min=0 max=1000 value=0 aria-label="Exercise cycle" style="width:45%"><button>1x</button>'
 const [play,slider,speed]=bar.children
 let active=false,last=0,rate=1
 function tick(now){
 if(!active||gear||exercise!==ex[id]||!ready)return
 if(last)cycle=(cycle+Math.min(now-last,100)*rate/(clips9.has(id)?4000:4200))%1
 last=now;slider.value=cycle*1000;draw();frame=requestAnimationFrame(tick)
 }
 function pause(){active=false;cancelAnimationFrame(frame);play.textContent='Play'}
 play.onclick=()=>{if(active)return pause();active=true;last=0;play.textContent='Pause';frame=requestAnimationFrame(tick)}
 speed.onclick=()=>{rate=rate===1?.5:rate===.5?.25:1;speed.textContent=rate+'x'}
 slider.oninput=()=>{pause();cycle=slider.value/1000;draw()}
 if(!limited.has(id)){
  function step(delta){
   pause()
   cycle=Math.max(0,Math.min(120,Math.round(cycle*120)+delta))/120
   slider.value=Math.round(cycle*1000)
   draw()
  }
  $('prev9').onclick=()=>step(-1)
  $('next9').onclick=()=>step(1)
 }
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches)play.click()
}
function attachments({sides,parts,displayOnly},id,rod,box){

 if(!parts)return
 if(!displayOnly)grip9(id,sides,parts,rod)
 for(const [key,[a,b,r,color,shape]] of Object.entries(parts)){
  if(shape?.panel){box(...shape.panel);continue}
  const d=unit(sub(b,a)),length=Math.hypot(...sub(b,a))
  const plate=r>=.06&&length<.13
  rod(a,b,r,plate?'26333c':color,plate?32:14)
  if(plate)for(const [p,sign] of [[a,-1],[b,1]]){
   const cap=(u,v,r,c)=>rod(add(p,mul(d,u*sign)),add(p,mul(d,v*sign)),r,c,24)
   cap(0,.003,r*.86,'49606a');cap(.003,.005,r*.78,'202d36')
   cap(.005,.008,r*.37,'b4e657');cap(.008,.013,r*.24,'c0cdd4')
  }
  if(key.startsWith('Grip')||key==='Shaft'){
   for(const [p,sign] of [[a,1],[b,-1]])rod(add(p,mul(d,sign*.01)),add(p,mul(d,sign*.018)),r*1.18,'c3f659')
  }
 }
}
function drawProps(model,id,color){
 if(!propVAO){
 propVAO=g.createVertexArray();propBuffer=g.createBuffer();g.bindVertexArray(propVAO);g.bindBuffer(g.ARRAY_BUFFER,propBuffer)
 for(let j=0;j<2;j++){g.enableVertexAttribArray(j);g.vertexAttribPointer(j,3,g.FLOAT,false,24,j*12)}
 }
 g.bindVertexArray(propVAO);g.bindBuffer(g.ARRAY_BUFFER,propBuffer)
 for(const [hex,data] of Object.entries(build('',model,id))){
 g.bufferData(g.ARRAY_BUFFER,new Float32Array(data),g.DYNAMIC_DRAW)
 g.uniform3fv(color,hex.match(/../g).map(v=>parseInt(v,16)/255));g.drawArrays(g.TRIANGLES,0,data.length/6)
 }
}
