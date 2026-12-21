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
'Mifflin, M. D., St Jeor, S. T., Hill, L. A., Scott, B. J., Daugherty, S. A., & Koh, Y. O. (1990). A new predictive equation for resting energy expenditure in healthy individuals. <i>The American Journal of Clinical Nutrition, 51</i>(2), 241–247. '+ref('https://doi.org/10.1093/ajcn/51.2.241','https://doi.org/10.1093/ajcn/51.2.241'),
'Hall, K. D. (2008). What is the required energy deficit per unit weight loss? <i>International Journal of Obesity, 32</i>(3), 573–576. '+ref('https://doi.org/10.1038/sj.ijo.0803720','https://doi.org/10.1038/sj.ijo.0803720'),
'Jäger, R., Kerksick, C. M., Campbell, B. I., Cribb, P. J., Wells, S. D., Skwiat, T. M., Purpura, M., Ziegenfuss, T. N., Ferrando, A. A., Arent, S. M., Smith-Ryan, A. E., Stout, J. R., Arciero, P. J., Ormsbee, M. J., Taylor, L. W., Wilborn, C. D., Kalman, D. S., Kreider, R. B., Willoughby, D. S., … Antonio, J. (2017). International Society of Sports Nutrition position stand: Protein and exercise. <i>Journal of the International Society of Sports Nutrition, 14</i>, Article 20. '+ref('https://doi.org/10.1186/s12970-017-0177-8','https://doi.org/10.1186/s12970-017-0177-8'),
'Centers for Disease Control and Prevention. (2024). '+ref('https://www.cdc.gov/bmi/adult-calculator/bmi-categories.html','Adult BMI categories'),
'National Institute of Diabetes and Digestive and Kidney Diseases. (n.d.). '+ref('https://www.niddk.nih.gov/bwp','Body weight planner'),
'U.S. Department of Agriculture. (n.d.). '+ref('https://www.nal.usda.gov/programs/fnic','Food and Nutrition Information Center'),
'Institute of Medicine. (2005). <i>Dietary reference intakes for energy, carbohydrate, fiber, fat, fatty acids, cholesterol, protein, and amino acids.</i> National Academies Press. '+ref('https://doi.org/10.17226/10490','https://doi.org/10.17226/10490')]
dlg.innerHTML='<div class="head15"><div><small>GYMBRUH / BODY FUEL</small><h2 id="title15">Calculator</h2></div><button id="close15" aria-label="Close calculator">×</button></div><div class="scroll15"><form id="form15"><p id="source15"></p>'+
grid(num('age','Age (years)',20,78,'',1)+num('height','Height (cm)',120,230)+num('weight','Weight (kg)',35,300))+
grid(select('sex','Sex for formula',[['','Choose…'],[5,'Male (+5)'],[-161,'Female (−161)']]))+grid(select('pal','Whole-day activity',[['','Choose…'],[1.4,'1.4 · Mostly seated'],[1.6,'1.6 · Lightly active'],[1.8,'1.8 · Active'],[2,'2.0 · Very active'],[2.2,'2.2 · Physical work + sport']]))+
'<p>Include work, walking and exercise. Count each workout only once. Activity labels are approximate.</p><div aria-live="polite">'+out('totals')+'</div>'+
section('BMR & daily energy',out('rest')+'<p>BMR is energy used under strict resting conditions. This calculator estimates resting energy expenditure (REE), a practical proxy. TDEE means total daily energy expenditure. Your actual needs can differ.</p><small>Mifflin et al. (1990) · NIDDK</small>')+
section('BMI & body composition',out('bmi')+num('bf','Body fat % · optional measured value',2,70)+out('lean')+'<p>BMI screens weight relative to height. It cannot distinguish muscle from fat. Fat-free mass includes water, bone and organs as well as muscle.</p><small>CDC (2024)</small>')+
section('Daily target & macros',grid(select('goal','Energy scenario',[[0,'Maintain'],[5,'Surplus +5%'],[10,'Surplus +10%'],[-5,'Deficit −5%'],[-10,'Deficit −10%'],[99,'Custom kcal']])+num('meals','Meals per day',1,8,4,1))+grid(num('pro','Protein (g/kg)',1.4,2,1.6)+num('fat','Fat (% of energy)',20,35,30))+'<div id="custom15" hidden>'+num('custom','Daily kcal · within 10% of maintenance',1500,5500,'',1)+'</div>'+out('macros')+'<p>For healthy exercising adults. The default split is an example. Protein uses 1.4–2.0 g/kg. Fat uses 20–35% of energy. Carbs fill the remainder. Meal figures divide the totals equally.</p><small>Jäger et al. (2017) · Institute of Medicine (2005)</small>',true)+
section('Body fuel & food equivalents','<p>One food Calorie is one kcal. Each gram of protein or carbohydrate provides about 4 kcal. Fat provides about 9 kcal per gram.</p>'+grid(num('p','Protein (g)',0,1000,25)+num('c','Carbs (g)',0,2000,50)+num('f','Fat (g)',0,1000,10))+out('food')+num('energy','Compare equal energy (kcal)',0,10000,100)+out('equal')+'<p>These are alternatives with equal energy, not nutritionally interchangeable foods. Enter nutrient grams from a food label. Label totals can vary with fibre and rounding.</p><small>USDA · Food and Nutrition Information Center</small>')+
section('What does 1 kg mean?','<p>Burning 7,000 kcal in total is different from accumulating a 7,000 kcal deficit. If you use 2,400 kcal and eat 2,100 kcal, the gap is 300 kcal that day.</p><p>The old 3,500 kcal per pound rule gives 3,500 ÷ 0.4536 ≈ 7,700 kcal/kg. It is a rough energy comparison. A kilogram of pure dietary fat provides about 9,000 kcal. Body tissue also contains water and other material.</p>'+num('gap','Cumulative energy deficit (kcal)',0,100000,7000)+out('gap')+'<p>Water, glycogen, lean tissue and changing energy expenditure affect the scale. There is no fixed calorie cost or guaranteed date for losing 1 kg. For a dynamic model, try the '+ref('https://www.niddk.nih.gov/bwp','NIDDK Body Weight Planner')+'.</p><small>Hall (2008)</small>')+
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
 const customError=g===99&&(!target||target<round(daily*.9)||target>round(daily*1.1))
 const personal=!customError&&bmi&&bmi>=18.5&&bmi<40&&target>=1500&&target<=5500&&target>=rest
 const need='<p>Enter age, height and weight within the shown ranges. Choose the equation constant and activity for energy estimates.</p>'
 render('totals',grid(card('BMI',bmi?one(bmi):'—','kg/m²')+card('Resting',rest>0?kcal(rest):'—','kcal/day')+card('Maintain',daily?kcal(daily):'—','kcal/day'))+(daily?'':need))
 render('rest',rest>0?'<p>10 × '+w+' kg + 6.25 × '+h+' cm − 5 × '+a+' years '+(s===5?'+ 5':'− 161')+' = <b>'+kcal(rest)+' kcal/day</b> at rest.</p>'+(daily?'<p>Resting energy × activity factor '+pal+' ≈ <b>'+kcal(daily)+' kcal/day</b> to maintain weight.</p>':''):need)
 render('bmi',bmi?'<p>'+w+' ÷ '+(h/100)+'² = <b>'+one(bmi)+' · '+(bmi<18.5?'Underweight':bmi<25?'Healthy weight':bmi<30?'Overweight':bmi<35?'Obesity class 1':bmi<40?'Obesity class 2':'Obesity class 3')+'</b></p><p>Adult screening bands use the unrounded value. Below 18.5 · 18.5 to under 25 · 25 to under 30 · 30 and above.</p>':need)
 render('lean',bf&&bmi?'<p>Fat mass ≈ '+one(w*bf/100)+' kg · Fat-free mass ≈ '+one(w*(1-bf/100))+' kg</p>':'')
 const p=w*r,l=target*f/900,c=(target-4*p-9*l)/4,share=400*p/target
 const valid=personal&&m&&r&&f&&share>=10&&share<=35&&400*c/target>=45&&400*c/target<=65&&c>=130
 let text=!daily?need:customError?'<p>Enter a target within 10% of maintenance. This tool also limits scenarios to 1,500–5,500 kcal and at least resting expenditure.</p>':!personal?'<p>Personal targets are outside this tool’s conservative limits. Ask a dietitian for a tailored plan.</p>':!m||!r||!f?'<p>Check meals, protein and fat against the input ranges.</p>':'<p>This combination falls outside the adult macro ranges. Try adjusting protein or fat to leave 45–65% of energy for carbs and 10–35% for protein.</p>'
 if(valid){
  const delta=target-daily
  text='<h3>'+kcal(target)+' kcal/day</h3><p>'+kcal(daily)+' maintenance '+(delta<0?'− ':'+ ')+Math.abs(delta)+' kcal · '+kcal(target*7)+' kcal/week</p><div class="bar15"><i style="width:'+share+'%"></i><i style="width:'+(100-share-f)+'%"></i><i style="width:'+f+'%"></i></div><table><thead><tr><th>Nutrient</th><th>Daily</th><th>Per meal</th><th>kcal/day</th></tr></thead><tbody>'+[['Protein',p,4],['Carbs',c,4],['Fat',l,9]].map(([label,x,k])=>'<tr><td>'+label+'</td><td>'+one(x)+' g</td><td>'+one(x/m)+' g</td><td>'+kcal(x*k)+'</td></tr>').join('')+'</tbody></table><p>Protein = '+w+' × '+r+' g/kg. Fat (g) = '+target+' × '+f+'% ÷ 9. Carbs (g) = ('+target+' − '+one(p*4)+' − '+one(l*9)+') ÷ 4.</p>'
 }
 render('macros',text)
 const food=['p','c','f'].map(val),total=food[0]*4+food[1]*4+food[2]*9,E=val('energy'),gap=val('gap')
 render('food',food.includes(null)?'<p>Enter all three gram amounts. Zero is valid.</p>':'<p>'+one(food[0]*4)+' + '+one(food[1]*4)+' + '+one(food[2]*9)+' = <b>'+one(total)+' kcal</b> · '+kcal(total*4.184)+' kJ'+(valid?' · '+one(100*total/target)+'% of your daily target':'')+'</p>')
 render('equal',E===null?'':'<p>'+E+' kcal ≈ <b>'+one(E/4)+' g</b> protein or carbs, or <b>'+one(E/9)+' g</b> fat.</p>')
 render('gap',gap===null?'':'<p>'+gap+' ÷ 7,700 ≈ <b>'+(gap/7700).toFixed(2)+' kg</b> by the old rule alone.</p>'+(valid&&target<daily?'<p>Your example daily deficit is '+(daily-target)+' kcal. Over seven days that adds to '+7*(daily-target)+' kcal if expenditure stays constant.</p>':''))
 const avg=id=>{const xs=$(id).value.trim().split(/[,\s]+/).map(Number);return xs.length===7&&xs.every(x=>x>=35&&x<=300)?xs.reduce((a,b)=>a+b)/7:null}
 const old=avg('prev15'),now=avg('now15')
 render('trend',old&&now?'<p>'+old.toFixed(2)+' → '+now.toFixed(2)+' kg. Change <b>'+(now-old).toFixed(2)+' kg ('+one(100*(now/old-1))+'%)</b>. A short trend includes changes in water weight.</p>':'<p>Enter seven valid readings per week.</p>')
}
function reset(){
 $('form15').reset()
 const p=cloud.fitness()||{}
 for(const k of ['age','height','weight'])field(k).value=p[k]||''
 $('source15').textContent=(p.age||p.height||p.weight?'From Fitness Profile':'Enter your measurements')+(p.goal?' · '+p.goal:'')+(p.days?' · '+p.days+' training days/week':'')+'. Calculator edits stay here.'
 update()
}
$('form15').oninput=update
$('form15').onsubmit=e=>e.preventDefault()
$('reset15').onclick=reset
$('close15').onclick=()=>dlg.close()
$('fuel15').onclick=()=>{reset();dlg.showModal();dlg.querySelector('.scroll15').scrollTop=0}
document.addEventListener('signedOut141',()=>{dlg.close();reset()})
})()
