const keys=["دببجببدجدب","بددددا","بدادجب","جدبادببادا","دببجبججباج","ددابا","دباب","ادجبجب","دبجد","ددبج","دابجا","ادد","دبدد","جبداببدجبب","دججدداببداججدجد","دداب","جبجددجاداد","ددبججااباب","بدجبجدباجد","ججبجدبا","ججاابابابد","جددبجباددج","دجاجدبداجد","دباججادجاد","داددب","دبجددبدادد","بجدجب","دججببججددد","دبجدب","ددجبا","جاد","باجاد","داباج","بادبجابا","ددبا","جبجاب","بادبد","جاجبجججبجا","دبدا","دبجدد","دجججد","بجد","جدباد","ددبجد","ببجبدجبدبج"],sheets={},letters=['أ','ب','ج','د']

const savedPaper=i=>state.original[i]||{}
function library(l=0){
 const ids=l?group(l):all,total=ids.reduce((a,i)=>a+keys[i].length,0)
 const right=ids.reduce((a,i)=>a+[...keys[i]].filter((v,j)=>savedPaper(i)[j]===v).length,0)
 show('<article><small>تدرّب بالصياغة والأرقام الأصلية</small><h1>بنك الأسئلة الأصلية</h1><div class="tools">'+[0,1,2,3,4,5,6].map(k=>btn(k?'المستوى '+n(k):'الكل','library('+k+')',l===k?'green':'')).join('')+'</div><p>أجبت بشكل صحيح عن '+n(right)+' من '+n(total)+' سؤالًا. هذا السجل منفصل عن تدريب الدروس.</p>'+meter(100*right/total)+'<div class="tools">'+btn('اختبار مختلط بمؤقت','mockSetup('+l+')','green')+'</div>'+levels.map((t,k)=>l&&l!==k+1?'':'<h3>'+t+'</h3>'+group(k+1).map(i=>{
 const score=[...keys[i]].filter((a,j)=>savedPaper(i)[j]===a).length
 return btn('<span>'+lessons[i][2]+'</span><span>'+n(score)+' / '+n(keys[i].length)+'</span>','paper('+i+')','choice')
 }).join('')).join('')+'</article>',1)
}
function scans(i,target,solution=false){
 const paint=()=>{if(target.isConnected)target.innerHTML=sheets[i][solution?1:0].map((src,j)=>'<img class="scan" alt="'+(solution?'الحل النموذجي':'أسئلة '+lessons[i][2])+' · '+n(j+1)+'" src="'+src+'">').join('')}
 if(sheets[i])return paint()
 target.textContent='جارٍ تحميل الأسئلة…'
 const script=document.createElement('script')
 script.src='sets/'+i+'.js'
 script.onload=paint
 script.onerror=()=>target.innerHTML='تعذر تحميل المحتوى. '+btn('إعادة المحاولة','scans('+i+',this.parentElement,'+solution+')')
 document.head.append(script)
}
function zoomer(){return btn('تكبير النص ↔','this.parentNode.nextElementSibling.classList.toggle("largeScan")','chip')}
function paper(i){
 const l=+lessons[i][0]
 show('<article class="paper"><div class="row">'+btn('→ بنك الأسئلة','library('+l+')','chip')+btn('شرح الدرس','read('+i+')')+'</div><h1>'+lessons[i][2]+'</h1><p>اقرأ الأسئلة بالترتيب. سجّل الحرف المقابل لكل رقم في ورقة الإجابة، ثم اكشف التصحيح.</p><div class="row">'+zoomer()+btn('ورقة الإجابة ↓','jump("ans")','green')+'</div><div class="sheet" id="questions"></div><div id="partans"></div><h2>ورقة الإجابة</h2><div id="bubble"></div><div class="tools">'+btn('تصحيح وعرض الحل','gradePaper('+i+')','green')+btn('الأسئلة ↑','scrollTo(0,0)')+btn('محاولة جديدة','resetPaper('+i+')')+'</div><div id="grade" aria-live="polite"></div></article>',1)
 scans(i,document.getElementById('questions'));drawBubble(i)
}
function drawBubble(i){
 document.getElementById('bubble').innerHTML=[...keys[i]].map((a,j)=>'<div class="bubble" role="group" aria-label="السؤال '+n(j+1)+'"><b>'+n(j+1)+'</b>'+letters.map((letter,k)=>btn(letter,'pick('+i+','+j+','+k+')',savedPaper(i)[j]==='ابجد'[k]?'green':'')).join('')+'</div>').join('')
}
function pick(i,j,k){
 state.original[i]={...savedPaper(i),[j]:'ابجد'[k]};save();drawBubble(i);document.getElementById('grade').innerHTML=''
}
function resetPaper(i){state.original[i]={};save();paper(i)}
function gradePaper(i){
 const list=[...keys[i]],right=list.filter((v,j)=>savedPaper(i)[j]===v).length,t=document.getElementById('grade')
 t.innerHTML='<h2>نتيجتك '+n(right)+' من '+n(list.length)+'</h2>'+table(['السؤال|اختيارك|الصحيح',...list.map((v,j)=>n(j+1)+'|'+(savedPaper(i)[j]||'متروك')+'|'+v+(v===savedPaper(i)[j]?' ✓':' ↻'))])+'<aside>'+cues[i]+'</aside><details><summary>راجع قواعد الحل</summary>'+points(i,1,9)+'</details><div class="row"><h3>الحل النموذجي</h3>'+zoomer()+'</div><div class="sheet"></div>'+lessonLinks(i)
 scans(i,t.querySelector('.sheet'),true);t.scrollIntoView()
}
let exam,clockId
function mockSetup(l=0){
 if(state.pending){
  exam=state.pending
  if(Date.now()>=exam.end)return finishExam()
  return show('<article><h2>لديك اختبار قيد الحل</h2><p>يستمر احتساب الوقت حتى عند مغادرة الاختبار.</p>'+btn('استكمال الاختبار','examPage(exam.index)','green')+' '+btn('تسليم الإجابات الحالية','finishExam()')+'</article>',1)
 }
 show('<article><h1>اختبار تجريبي</h1><p>أجب عن الرقم المحدد في كل مجموعة. يستمر المؤقت عند الخروج ويمكنك العودة من هنا. تظهر النتيجة بعد التسليم أو انتهاء الوقت. الأسئلة المتروكة تحتسب ضمن المجموع. مدة الاختبار وتوزيعه للتدريب الذاتي.</p><form class="setup" onsubmit="beginExam(this);return false"><label>النطاق<select name="scope">'+['جميع المستويات',...levels].map((t,i)=>'<option value="'+i+'" '+(i==l?'selected':'')+'>'+t+'</option>').join('')+'</select></label><label>نوع الأسئلة<select name="kind"><option value="both">مزيج من البنكين</option><option value="source">الأسئلة الأصلية</option><option value="extra">تدريب إضافي</option></select></label><label>عدد الأسئلة<select name="amount"><option>10</option><option>20</option><option>30</option></select></label><label>المدة بالدقائق<select name="time"><option>15</option><option selected>30</option><option>60</option></select></label><button class="green">ابدأ الاختبار</button></form><p>عند اختيار عدد أكبر من المتاح سيضم الاختبار كل المتاح. يمكنك تجاوز السؤال والعودة إليه قبل التسليم.</p>'+(state.report?btn('آخر نتيجة','examReport(state.report)','chip'):'')+'</article>',1)
}
function beginExam(form){
 const l=+form.scope.value,topics=l?group(l):all,count=+form.amount.value,kind=form.kind.value
 const pool=shuffle(topics.flatMap(i=>[...keys[i]].map((v,j)=>({i,j,correct:'ابجد'.indexOf(v)}))))
 const extra=shuffle(topics.flatMap(idsFor)).map(q=>({i:q%45,q,correct:0,order:shuffle(question(q)[1].map((_,k)=>k))}))
 const items=kind==='source'?pool.slice(0,count):kind==='extra'?extra.slice(0,count):shuffle([...pool.slice(0,count/2),...extra.slice(0,count/2)])
 exam={items,end:Date.now()+Number(form.time.value)*60000,index:0};state.pending=exam;examPage(0)
}
function examPage(j){
 clearInterval(clockId);exam.index=j
 const x=exam.items[j],source=x.q===undefined,options=source?letters:question(x.q)[1]
 show('<article class="paper"><div class="row studybar"><b>السؤال '+n(j+1)+' من '+n(exam.items.length)+'</b><b class="count" id="timer"></b>'+btn('تسليم','requestFinish()','chip')+'</div><small>'+lessons[x.i][2]+'</small>'+(source?'<div class="row"><strong>أجب عن السؤال رقم '+n(x.j+1)+' فقط</strong>'+zoomer()+'</div><div class="sheet" id="examScan"></div><b>اختيارك للسؤال '+n(x.j+1)+'</b>':'<h2>'+question(x.q)[0]+'</h2>')+'<div class="examAnswers '+(source?'orig':'')+'">'+(source?[0,1,2,3]:x.order).map(k=>btn(options[k],'recordChoice(this,'+k+')','choice '+(k===x.pick?'green':''))).join('')+'</div><div class="row">'+(j?btn('السابق','examPage('+(j-1)+')'):'')+(j+1<exam.items.length?btn('التالي ←','examPage('+(j+1)+')','green'):btn('تسليم الاختبار','requestFinish()','green'))+'</div><div class="tools" id="jumpExam"></div><dialog id="confirmExam"></dialog></article>',1)
 if(source)scans(x.i,document.getElementById('examScan'))
 drawJump();clockId=setInterval(tick,500);tick()
}
function drawJump(){document.getElementById('jumpExam').innerHTML=exam.items.map((e,k)=>btn(n(k+1),'examPage('+k+')',e.pick!==undefined?'green':k===exam.index?'chip':'')).join('')}
function recordChoice(b,k){
 if(Date.now()>=exam.end)return finishExam()
 exam.items[exam.index].pick=k;save();main.querySelectorAll('.examAnswers button').forEach(e=>e.classList.toggle('green',e===b));drawJump()
}
function tick(){
 const el=document.getElementById('timer');if(!el)return clearInterval(clockId)
 const t=Math.ceil((exam.end-Date.now())/1000);if(t<=0)return finishExam()
 el.textContent=n(Math.floor(t/60))+' د '+n(t%60)+' ث'
}
function requestFinish(){
 let d=document.getElementById('confirmExam')
 d.innerHTML='<h2>تسليم الاختبار؟</h2><p>عدد الأسئلة المتروكة '+n(exam.items.filter(x=>x.pick===undefined).length)+'</p>'+btn('متابعة','this.closest("dialog").close()')+' '+btn('تسليم الآن','finishExam()','green');d.showModal()
}
function finishExam(){clearInterval(clockId);delete state.pending;state.report=exam.items;examReport(state.report)}
function examReport(items){
 const right=items.filter(x=>x.correct===x.pick).length,ids=[...new Set(items.map(x=>x.i))]
 const stats=ids.map(i=>{const a=items.filter(x=>x.i===i);return [i,a.filter(x=>x.correct===x.pick).length,a.length]}).sort((a,b)=>a[1]/a[2]-b[1]/b[2])
 show('<article><h1>النتيجة · '+n(right)+' من '+n(items.length)+'</h1>'+meter(100*right/items.length)+'<h2>ابدأ بالأقل إتقانًا</h2>'+stats.map(([i,c,total])=>btn('<span>'+lessons[i][2]+'</span><span>'+n(c)+' / '+n(total)+'</span>','read('+i+')','choice')).join('')+'<h2>مراجعة الإجابات</h2>'+items.map((x,j)=>{
 const orig=x.q===undefined,opts=orig?letters:question(x.q)[1]
 return '<details><summary>'+n(j+1)+' · '+(x.pick===x.correct?'✓':'↻')+' '+lessons[x.i][2]+'</summary><p>'+(orig?'السؤال الأصلي رقم '+n(x.j+1):question(x.q)[0])+'</p>اختيارك · '+(opts[x.pick]||'متروك')+'<br>الصحيح · '+opts[x.correct]+'<p>'+(orig?cues[x.i]:question(x.q)[2])+'</p>'+(orig?btn('عرض الأسئلة والحل','paper('+x.i+')'):'')+'</details>'
 }).join('')+btn('اختبار جديد','mockSetup()','green')+'</article>',1)
}
