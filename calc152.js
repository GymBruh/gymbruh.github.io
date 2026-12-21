(()=>{
const $=id=>document.getElementById(id)
const dlg=document.createElement('dialog')
dlg.id='calc15'
dlg.setAttribute('aria-labelledby','title15')
document.body.append(dlg)
const num=(id,label,min,max,value='',step='any')=>'<label>'+label+'<input type="number" inputmode="decimal" id="c15'+id+'" min="'+min+'" max="'+max+'" step="'+step+'" value="'+value+'" placeholder="'+min+'–'+max+'"></label>'
const select=(id,label,opts)=>'<label>'+label+'<select id="c15'+id+'">'+opts.map(([v,t])=>'<option value="'+v+'">'+t+'</option>').join('')+'</select></label>'
const section=(name,html,open=false)=>'<details '+(open?'open':'')+'><summary>'+name+'</summary>'+html+'</details>'
const grid=html=>'<div class="grid15">'+html+'</div>'
const out=id=>'<div id="o15'+id+'"></div>'
const field=k=>$('c15'+k)
const val=k=>field(k).value===''||!field(k).validity.valid?null:Number(field(k).value)
const render=(k,s)=>$('o15'+k).innerHTML=s
const round=Math.round,one=n=>Number(n.toFixed(1)),kcal=n=>round(n).toLocaleString('en-US')
const card=(label,value,unit)=>'<div class="tile15">'+label+'<strong>'+value+'</strong>'+unit+'</div>'
const ref=(url,t)=>'<a target="_blank" rel="noopener" href="'+url+'">'+t+' ↗</a>'
const refs=[
'Tulane University. (n.d.). '+ref('https://goldringcenter.tulane.edu/wp-content/uploads/sites/10/2025/04/CME-Module-2-Weight-Mgmt-In-Class-PPT.pdf#page=3','Module 2: Weight management, obesity')+' [Lecture slides, p. 3].',
'Mifflin, M. D., St Jeor, S. T., Hill, L. A., Scott, B. J., Daugherty, S. A., & Koh, Y. O. (1990). A new predictive equation for resting energy expenditure in healthy individuals. <i>The American Journal of Clinical Nutrition, 51</i>(2), 241–247. '+ref('https://doi.org/10.1093/ajcn/51.2.241','https://doi.org/10.1093/ajcn/51.2.241'),
'Hall, K. D. (2008). What is the required energy deficit per unit weight loss? <i>International Journal of Obesity, 32</i>(3), 573–576. '+ref('https://doi.org/10.1038/sj.ijo.0803720','https://doi.org/10.1038/sj.ijo.0803720'),
'Jäger, R., Kerksick, C. M., Campbell, B. I., Cribb, P. J., Wells, S. D., Skwiat, T. M., Purpura, M., Ziegenfuss, T. N., Ferrando, A. A., Arent, S. M., Smith-Ryan, A. E., Stout, J. R., Arciero, P. J., Ormsbee, M. J., Taylor, L. W., Wilborn, C. D., Kalman, D. S., Kreider, R. B., Willoughby, D. S., … Antonio, J. (2017). International Society of Sports Nutrition position stand: Protein and exercise. <i>Journal of the International Society of Sports Nutrition, 14</i>, Article 20. '+ref('https://doi.org/10.1186/s12970-017-0177-8','https://doi.org/10.1186/s12970-017-0177-8'),
'Centers for Disease Control and Prevention. (2024). '+ref('https://www.cdc.gov/bmi/adult-calculator/bmi-categories.html','Adult BMI categories'),
'National Institute of Diabetes and Digestive and Kidney Diseases. (n.d.). '+ref('https://www.niddk.nih.gov/bwp','Body weight planner'),
'U.S. Department of Agriculture. (n.d.). '+ref('https://www.nal.usda.gov/programs/fnic','Food and Nutrition Information Center'),
'Institute of Medicine. (2005). <i>Dietary reference intakes for energy, carbohydrate, fiber, fat, fatty acids, cholesterol, protein, and amino acids.</i> National Academies Press. '+ref('https://doi.org/10.17226/10490','https://doi.org/10.17226/10490')]
dlg.innerHTML='<div class="head15"><div><small>GYMBRUH / BODY FUEL</small><h2 id="title15">Calculator</h2></div><button id="close15" aria-label="Close calculator">×</button></div><div class="scroll15"><form id="form15"><h3>1. Estimate your daily needs</h3><p>Start with your measurements to see how much energy you use in a typical day. Then choose a goal to see grams of protein, carbs and fat per meal.</p><p id="source15"></p><button type="button" id="demo151">Try a sample profile</button>'+
grid(num('age','Age (years)',20,78,'',1)+num('height','Height (cm)',120,230)+num('weight','Weight (kg)',35,300))+
grid(select('sex','Sex',[['','Select sex'],[5,'Male'],[-161,'Female']]))+grid(select('pal','Typical activity',[['','Choose your usual week'],[1.2,'Sedentary (desk work, little walking)'],[1.375,'Lightly active (desk work and two walks a week)'],[1.55,'Moderately active (four workouts a week)'],[1.725,'Very active (hard training most days)'],[1.9,'Extra active (manual work and daily training)']]))+
'<p id="activity151"></p><div aria-live="polite">'+out('totals')+'</div><p>Resting energy keeps your body functioning at rest. Maintenance includes everyday movement and workouts. Adding exercise calories again would count them twice.</p>'+
section('How resting energy and maintenance work',out('rest')+'<p>Basal metabolic rate (BMR) is energy used under strict resting conditions. This calculator estimates resting energy expenditure (REE), a practical proxy. TDEE means total daily energy expenditure. Your actual needs can differ.</p><small>Mifflin et al. (1990) · Tulane University (n.d.)</small>')+
section('BMI & body composition','<p>Body mass index (BMI) compares weight with height.</p>'+out('bmi')+num('bf','Body fat % · optional measured value',2,70)+out('lean')+'<p>BMI screens weight relative to height. It cannot distinguish muscle from fat. Fat-free mass includes water, bone and organs as well as muscle.</p><small>CDC (2024)</small>')+
section('2. Plan your daily meals','<p>Start with maintenance if you want to keep your weight steady. Select a different goal to see how the daily calorie budget changes.</p>'+
select('goal','Your goal',[[0,'Maintain weight'],[-5,'Lose weight · 5% less'],[-10,'Lose weight · 10% less'],[5,'Gain weight · 5% more'],[10,'Gain weight · 10% more'],[99,'Enter my own calories']])+
'<div id="custom15" hidden>'+num('custom','Calories per day (kcal)',1500,5500,'',1)+'<p id="range151"></p><button id="use151" type="button">Use maintenance</button></div>'+
num('meals','How many meals do you eat each day?',1,8,4,1)+
'<p>Macros are the three nutrients that supply most food energy. Protein helps repair muscle, carbs fuel activity and fat supplies essential fatty acids.</p>'+
'<div aria-live="polite">'+out('macros')+'</div>'+
section('Adjust protein and fat','<p>For healthy exercising adults, start with the example split or change it below. Protein scales with body weight. Fat takes a share of total calories. The remaining calories go to carbs.</p>'+
grid(num('pro','Protein (g per kg)',1.4,2,1.6)+num('fat','Fat (% of calories)',20,35,30))+'<p>Protein range 1.4–2.0 g/kg per day. Fat range 20–35%. Adjusting either changes the carb total above.</p><button type="button" id="defaults151">Restore example split</button>')+
section('How grams are calculated',out('math')+'<small>Jäger et al. (2017) · Institute of Medicine (2005)</small>'),true)+
section('Convert food grams to calories','<p>Try the example below or enter the protein, carbs and fat listed for a serving on a food label.</p><p>One food Calorie is one kcal. Each gram of protein or carbohydrate provides about 4 kcal. Fat provides about 9 kcal per gram.</p>'+grid(num('p','Protein (g)',0,1000,25)+num('c','Carbs (g)',0,2000,50)+num('f','Fat (g)',0,1000,10))+out('food')+num('energy','Compare equal energy (kcal)',0,10000,100)+out('equal')+'<p>These are alternatives with equal energy, not nutritionally interchangeable foods. Enter nutrient grams from a food label. Label totals can vary with fibre and rounding.</p><small>USDA · Food and Nutrition Information Center</small>')+
section('Calorie balance & weight change','<p>Your body uses energy throughout the day. Eating less than you use creates a deficit. Eating more creates a surplus. Over time, these gaps can change your weight.</p>'+
'<h4>Explore a one-week example</h4><p>Change either number to compare a typical day of eating with total daily energy use. This example is separate from your meal plan.</p>'+
grid(num('burn','Energy used (kcal/day)',1000,8000,2400,1)+num('eat','Food intake (kcal/day)',1000,8000,2100,1))+
'<div aria-live="polite">'+out('gap')+'</div>'+
section('Why the scale can change differently','<p>An older estimate uses about 7,700 kcal of accumulated deficit per kilogram of weight lost. It comes from 3,500 kcal per pound divided by 0.454 kg per pound.</p>'+out('estimate')+'<p>Water, stored carbohydrate, fat and lean tissue all affect weight. Energy needs also change over time. Compare weekly averages below instead of treating this conversion as a prediction.</p><p>'+ref('https://www.niddk.nih.gov/bwp','Explore the NIDDK Body Weight Planner')+'</p><small>Hall (2008)</small>'))+
section('Weekly weight trend','<p>Compare two consecutive seven-day averages measured under similar conditions. Enter kg, separated by spaces or commas.</p><label>Previous week<input id="prev15" maxlength="90" placeholder="70 70.2 70.1 70 69.9 70 70"></label><label>This week<input id="now15" maxlength="90"></label>'+out('trend'))+
section('Sources & assumptions',refs.map(x=>'<p>'+x+'</p>').join(''))+
'<p>Educational estimates for healthy adults aged 20–78. As a design precaution, meal targets are limited to BMI 18.5 to under 40, 1,500–5,500 kcal and at least estimated resting energy. These limits do not establish individual safety. Avoid personal targets during pregnancy, breastfeeding, eating disorder recovery or medical nutrition treatment. Consult a registered dietitian for individual advice.</p><button type="button" id="reset15">Reset to profile</button></form></div>'
function update(){
 const [a,h,w,s,pal,bf,g,m,r,f]=['age','height','weight','sex','pal','bf','goal','meals','pro','fat'].map(val)
 const bmi=a&&h&&w?w/(h/100)**2:null
 const rest=bmi&&s!==null?10*w+6.25*h-5*a+s:null
 const daily=rest&&rest>0&&pal?round(rest*pal):null
 $('custom15').hidden=g!==99
 const target=daily?(g===99?val('custom'):round(daily*(1+g/100))):null
 const low=daily?Math.max(1500,Math.ceil(rest),round(daily*.9)):0
 const high=daily?Math.min(5500,round(daily*1.1)):0
 const eligible=daily&&bmi>=18.5&&bmi<40&&low<=high
 const personal=eligible&&target>=low&&target<=high
 $('range151').textContent=eligible?'Your estimated maintenance is '+kcal(daily)+' kcal/day. This planner uses '+kcal(low)+'–'+kcal(high)+' kcal/day for personal scenarios. Other entries from 1,500 to 5,500 show the arithmetic only.':''
 $('use151').hidden=!daily
 $('activity151').textContent=pal?field('pal').selectedOptions[0].text+' · '+({1.2:'Most days are seated with little planned exercise.',1.375:'Try this for one to three light sessions a week alongside mostly seated days.',1.55:'Think of three to five moderate sessions each week, such as cycling or lifting.',1.725:'Think of demanding sessions six or seven days a week, such as competitive swim practice.',1.9:'For example, a construction worker who also trains hard most days.'})[pal]:'Choose a typical week. Count movement at work, travel and exercise, including quieter days.'
 const missing=['age','height','weight','sex','pal'].filter(k=>val(k)===null).map(k=>({age:'age (20–78)',height:'height (120–230 cm)',weight:'weight (35–300 kg)',sex:'sex',pal:'typical activity'})[k])
 const need='<p class="help151">Complete these fields above to see your results — '+missing.join(', ')+'.</p>'
 render('totals',grid(card('BMI',bmi?one(bmi):'—','kg/m²')+card('Resting',rest>0?kcal(rest):'—','kcal/day')+card('Maintain',daily?kcal(daily):'—','kcal/day'))+(daily?'':need))
 render('rest',rest>0?'<p>10 × '+w+' kg + 6.25 × '+h+' cm − 5 × '+a+' years '+(s===5?'+ 5':'− 161')+' = <b>'+kcal(rest)+' kcal/day</b> at rest.</p>'+(daily?'<p>Resting energy × activity factor '+pal+' ≈ <b>'+kcal(daily)+' kcal/day</b> to maintain weight.</p>':''):need)
 render('bmi',bmi?'<p>'+w+' ÷ '+(h/100)+'² = <b>'+one(bmi)+' · '+(bmi<18.5?'Underweight':bmi<25?'Healthy weight':bmi<30?'Overweight':bmi<35?'Obesity class 1':bmi<40?'Obesity class 2':'Obesity class 3')+'</b></p><p>Adult screening bands use the unrounded value. Below 18.5 · 18.5 to under 25 · 25 to under 30 · 30 and above.</p>':need)
 render('lean',bf&&bmi?'<p>Fat mass ≈ '+one(w*bf/100)+' kg · Fat-free mass ≈ '+one(w*(1-bf/100))+' kg</p>':'')
 const p=w*r,l=target*f/900,c=(target-4*p-9*l)/4,share=400*p/target
 const valid=personal&&m&&r&&f&&c>=0
 let text=''
 render('math','<p>Protein and carbs supply about 4 kcal per gram. Fat supplies about 9 kcal per gram.</p>')
 if(!daily)text=need
 else if(!eligible)text='<p>These measurements fall outside the range used for meal planning here. Check your height and weight. A dietitian can help personalise your intake.</p>'
 else if(!m||!r||!f)text='<p>Choose 1–8 whole meals. Under Adjust protein and fat, use 1.4–2.0 g/kg protein and 20–35% fat.</p>'
 else if(!target||target<1500||target>5500)text='<p>Enter a whole number from 1,500 to 5,500 kcal or choose Maintain weight. Your maintenance estimate is '+kcal(daily)+' kcal/day.</p>'
 else if(c<0)text='<p>Protein and fat together exceed this calorie budget. Lower either value under Adjust protein and fat or use maintenance.</p>'
 else{
  const delta=target-daily
  const carbShare=400*c/target
  const outside=share<10||share>35||carbShare<45||carbShare>65||c<130
  text=(!personal||outside?'<p class="warn151"><b>Calculation only</b> · '+(!personal?'This amount falls outside your planning range. Choose maintenance for a closer starting point. ':'')+(outside?'This split falls outside typical adult ranges. See the percentages below.':'')+'</p>':'')+
  '<h3>'+kcal(target)+' kcal/day</h3><p>'+(delta===0?'This matches your estimated maintenance.':kcal(Math.abs(delta))+' kcal '+(delta>0?'above':'below')+' maintenance each day.')+' Split evenly across '+m+(m===1?' meal, that is ':' meals, that is ')+'<b>'+kcal(target/m)+' kcal per meal</b>.</p>'+
  '<div class="bar15"><i style="width:'+share+'%"></i><i style="width:'+carbShare+'%"></i><i style="width:'+f+'%"></i></div><table><thead><tr><th>Nutrient</th><th>Per day</th><th>Per meal</th><th>Share</th></tr></thead><tbody>'+[['Protein',p,4],['Carbs',c,4],['Fat',l,9]].map(([label,x,k])=>'<tr><td>'+label+'</td><td>'+one(x)+' g</td><td>'+one(x/m)+' g</td><td>'+one(100*x*k/target)+'%</td></tr>').join('')+'</tbody></table>'+
  '<p>Grams refer to nutrients. For example, 25 g of protein means the protein in a serving, not the weight of the food.</p>'+(outside?'<p>Typical adult energy shares are 10–35% protein, 45–65% carbs and 20–35% fat. Check your calories and adjust the split below.</p>':'')
  render('math','<p>Weekly energy = '+kcal(target)+' × 7 = '+kcal(target*7)+' kcal.</p><p>Protein = '+w+' kg × '+r+' g/kg = '+one(p)+' g ('+one(p*4)+' kcal).</p><p>Fat = '+target+' kcal × '+f+'% ÷ 9 kcal/g = '+one(l)+' g.</p><p>Carbs = ('+target+' − '+one(p*4)+' − '+one(l*9)+') kcal ÷ 4 kcal/g = '+one(c)+' g.</p><p>Divide each daily total by '+m+' for the per-meal amounts. Figures are rounded.</p>')
 }
 render('macros',text)
 const food=['p','c','f'].map(val),total=food[0]*4+food[1]*4+food[2]*9,E=val('energy')
 render('food',food.includes(null)?'<p>Enter all three gram amounts. Zero is valid.</p>':'<p>'+one(food[0]*4)+' + '+one(food[1]*4)+' + '+one(food[2]*9)+' = <b>'+one(total)+' kcal</b> · '+kcal(total*4.184)+' kJ'+(valid?' · '+one(100*total/target)+'% of your daily target':'')+'</p>')
 render('equal',E===null?'':'<p>'+E+' kcal ≈ <b>'+one(E/4)+' g</b> protein or carbs, or <b>'+one(E/9)+' g</b> fat.</p>')
 const burn=val('burn'),eat=val('eat'),diff=burn-eat
 const label=diff>0?'deficit':'surplus'
 render('gap',!burn||!eat?'<p>Enter both daily amounts in whole kcal from 1,000 to 8,000.</p>':!diff?'<p><b>Energy balance</b> · Intake matches expenditure. The weekly energy gap is zero.</p>':'<p>You eat '+kcal(Math.abs(diff))+' kcal '+(diff>0?'less':'more')+' than you use each day.</p>'+grid(card('Daily '+label,kcal(Math.abs(diff)),'kcal')+card('Weekly '+label,kcal(Math.abs(diff)*7),'kcal'))+'<p>'+kcal(Math.abs(diff))+' kcal × 7 days = '+kcal(Math.abs(diff)*7)+' kcal of '+label+' if each day is the same.</p>')
 render('estimate',burn&&eat&&diff>0?'<p>For this example, '+kcal(diff*7)+' ÷ 7,700 ≈ '+(diff*7/7700).toFixed(2)+' kg of energy equivalent. Your actual weight change may differ.</p>':'')
 const avg=id=>{const xs=$(id).value.trim().split(/[,\s]+/).map(Number);return xs.length===7&&xs.every(x=>x>=35&&x<=300)?xs.reduce((a,b)=>a+b)/7:null}
 const old=avg('prev15'),now=avg('now15')
 render('trend',old&&now?'<p>'+old.toFixed(2)+' → '+now.toFixed(2)+' kg. Change <b>'+(now-old).toFixed(2)+' kg ('+one(100*(now/old-1))+'%)</b>. A short trend includes changes in water weight.</p>':'<p>Enter seven valid readings per week.</p>')
}
function reset(){
 $('form15').reset()
 $('demo151').hidden=false
 const p=cloud.fitness()||{}
 for(const k of ['age','height','weight'])field(k).value=p[k]||''
 $('source15').textContent=(p.age||p.height||p.weight?'From Fitness Profile':'For adults aged 20–78')+(p.goal?' · '+p.goal:'')+(p.days?' · '+p.days+' training days/week':'')+'. Calculator edits stay here.'
 update()
}
$('demo151').onclick=()=>{
 for(const [key,x] of Object.entries({age:25,height:175,weight:70,sex:5,pal:1.375,meals:4,goal:0,pro:1.6,fat:30,bf:''}))field(key).value=x
 $('source15').textContent='Sample profile · Reset to return to your own measurements.'
 $('demo151').hidden=true
 update()
}
$('defaults151').onclick=()=>{field('pro').value=1.6;field('fat').value=30;update()}
$('use151').onclick=()=>{field('goal').value=0;update()}
$('form15').oninput=update
$('form15').onsubmit=e=>e.preventDefault()
$('reset15').onclick=reset
$('close15').onclick=()=>dlg.close()
$('fuel15').onclick=()=>{reset();dlg.showModal();dlg.querySelector('.scroll15').scrollTop=0}
document.addEventListener('signedOut141',()=>{dlg.close();reset()})
})()
