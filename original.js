const keys=originals.map(group=>group.map(r=>'ابجد'[r[6]]).join(''))
const letters=['أ','ب','ج','د']
const savedPaper=i=>state.original[i]||{}
function library(l=0){
 const ids=l?group(l):all,total=ids.reduce((a,i)=>a+keys[i].length,0)
 const right=ids.reduce((a,i)=>a+[...keys[i]].filter((v,j)=>savedPaper(i)[j]===v).length,0)
 show('<article><small>اختر إجابتك ثم راجع تفسير الحل</small><h1>بنك الأسئلة التدريبية</h1><div class="tools">'+[0,1,2,3,4,5,6].map(k=>btn(k?'المستوى '+n(k):'الكل','library('+k+')',l===k?'green':'')).join('')+'</div><p>أجبت بشكل صحيح عن '+n(right)+' من '+n(total)+' سؤالًا. هذا السجل منفصل عن تدريب الدروس.</p>'+meter(100*right/total)+'<div class="tools">'+btn('اختبار مختلط بمؤقت','mockSetup('+l+')','green')+'</div>'+levels.map((t,k)=>l&&l!==k+1?'':'<h3>'+t+'</h3>'+group(k+1).map(i=>{
 const score=[...keys[i]].filter((a,j)=>savedPaper(i)[j]===a).length
 return btn('<span>'+lessons[i][2]+'</span><span>'+n(score)+' / '+n(keys[i].length)+'</span>','paper('+i+')','choice')
 }).join('')).join('')+'</article>',1)
}

function originalData(i,j){
 const d=originals[i][j]
 return [d[0],d.slice(1,5),d[5],d[6]]
}
function solution([title,opts,why,k=0]){
 return '<aside class="explanation"><strong>الإجابة الصحيحة · '+opts[k]+'</strong><p>'+why+'</p></aside>'
}
function paper(i){
 const l=+lessons[i][0]
 show('<article class="paper"><div class="row">'+btn('→ بنك الأسئلة التدريبية','library('+l+')','chip')+btn('شرح الدرس','read('+i+')')+'</div><h1>'+lessons[i][2]+'</h1><div class="row studybar"><b>'+n(keys[i].length)+' أسئلة</b>'+btn('النتيجة ↓','gradePaper('+i+')','green')+'</div><p>اختر إجابتك أو اكشف الحل للمراجعة. كشف الحل قبل الاختيار لا يُسجّل إجابة صحيحة.</p>'+originals[i].map((_,j)=>'<section class="item" id="item'+j+'"></section>').join('')+'<div class="tools">'+btn('تصحيح وعرض الحلول','gradePaper('+i+')','green')+btn('محاولة جديدة','resetPaper('+i+')')+'</div><div id="grade" aria-live="polite"></div></article>',1)
 originals[i].forEach((_,j)=>item(i,j))
}
function item(i,j,reveal=false){
 const data=originalData(i,j),[title,choices,why,correct]=data,selected='ابجد'.indexOf(savedPaper(i)[j]||'?')
 const shown=reveal||selected>=0||savedPaper(i)[j]==='?'
 document.getElementById('item'+j).innerHTML='<hr><small>السؤال '+n(j+1)+'</small><h3>'+title+'</h3>'+choices.map((v,k)=>'<button class="choice '+(shown&&correct===k?'ok':k===selected?'bad':'')+'" '+(shown?'disabled':'onclick="pick('+[i,j,k]+')"')+'><b>'+letters[k]+'</b>'+v+(k===selected?' · اختيارك':'')+'</button>').join('')+(shown?'<div role="status">'+(selected<0?'للمراجعة':selected===correct?'إجابة صحيحة ✓':'إجابة غير صحيحة')+solution(data)+'</div>'+btn('أعد السؤال','retryPaper('+i+','+j+')','chip'):btn('إظهار الحل','pick('+i+','+j+',-1)','chip'))
}
function retryPaper(i,j){
 delete savedPaper(i)[j];save();item(i,j);document.getElementById('grade').innerHTML=''
}
function pick(i,j,k){
 state.original[i]={...savedPaper(i),[j]:'ابجد'[k]||'?'};save();item(i,j);document.getElementById('grade').innerHTML=''
}
function resetPaper(i){state.original[i]={};save();paper(i)}
function gradePaper(i){
 const list=[...keys[i]],right=list.filter((v,j)=>savedPaper(i)[j]===v).length,t=document.getElementById('grade')
 list.forEach((v,j)=>{if(!savedPaper(i)[j])state.original[i]={...savedPaper(i),[j]:'?'};item(i,j,true)})
 save()
 t.innerHTML='<h2>نتيجتك '+n(right)+' من '+n(list.length)+'</h2><p>اختر رقم السؤال لمراجعة الحل</p><div class="tools">'+list.map((v,j)=>btn(n(j+1)+(v===savedPaper(i)[j]?' ✓':' ↻'),'reviewItem('+j+')',v===savedPaper(i)[j]?'ok':'bad')).join('')+'</div>'+lessonLinks(i)
 t.scrollIntoView()
}
function reviewItem(j){document.getElementById('item'+j).scrollIntoView()}
function refreshKey(x){if(!x.final&&!x.factor&&x.q===undefined)x.correct=originals[x.i][x.j][6]}
function examData(x){
 if(x.final){const row=finals[x.i];return [row[1],row.slice(2,6),row[6],0]}
 if(x.factor)return caseQuestion(x)
 if(x.q===undefined)return originalData(x.i,x.j)
 return question(x.q).slice(0,3).concat(0)
}
let exam,clockId
function mockSetup(l=0){
 if(state.pending){
  exam=state.pending;exam.items.forEach(refreshKey)
  if(Date.now()>=exam.end)return finishExam()
  return show('<article><h2>لديك اختبار قيد الحل</h2><p>يستمر احتساب الوقت حتى عند مغادرة الاختبار.</p>'+btn('استكمال الاختبار','examPage(exam.index)','green')+' '+btn('تسليم الإجابات الحالية','finishExam()')+'</article>',1)
 }
 show('<article><h1>اختبار تجريبي</h1><p>يمكن كشف حل أي سؤال، وعندها يُستبعد من الإجابات الصحيحة المستقلة. يستمر المؤقت عند الخروج ويمكنك العودة من هنا. تظهر النتيجة بعد التسليم أو انتهاء الوقت. الأسئلة المتروكة تحتسب ضمن المجموع. مدة الاختبار وتوزيعه للتدريب الذاتي.</p><form class="setup" onsubmit="beginExam(this);return false"><label>النطاق<select name="scope">'+['جميع المستويات',...levels].map((t,i)=>'<option value="'+i+'" '+(i==l?'selected':'')+'>'+t+'</option>').join('')+'</select></label><label>نوع الأسئلة<select name="kind"><option value="both">بنك الأسئلة التدريبية وحالات حسابية</option><option value="case">حالات حسابية متغيرة</option><option value="source">الأسئلة التدريبية</option><option value="extra">تدريب إضافي</option></select></label><label>عدد الأسئلة<select name="amount"><option>10</option><option>20</option><option>30</option></select></label><label>المدة بالدقائق<select name="time"><option>15</option><option selected>30</option><option>60</option></select></label><button class="green">ابدأ الاختبار</button></form><p>عند اختيار عدد أكبر من المتاح سيضم الاختبار كل المتاح. يمكنك تجاوز السؤال والعودة إليه قبل التسليم.</p>'+(state.report?btn('آخر نتيجة','examReport(state.report)','chip'):'')+'</article>',1)
}
function beginExam(form){
 const l=+form.scope.value,topics=l?group(l):all,count=+form.amount.value,kind=form.kind.value
 const pool=shuffle(topics.flatMap(i=>[...keys[i]].map((v,j)=>({i,j,correct:'ابجد'.indexOf(v)}))))
 const extra=shuffle(topics.flatMap(idsFor)).map(q=>({i:q%45,q,correct:0,order:shuffle(question(q)[1].map((_,k)=>k))}))
 const cases=casePool(topics)
 pool.forEach(x=>x.order=shuffle([0,1,2,3]))
 const items=kind==='case'?cases.slice(0,count):kind==='source'?pool.slice(0,count):kind==='extra'?extra.slice(0,count):shuffle([...pool.slice(0,count/2),...cases.slice(0,count/2)])
 exam={items,end:Date.now()+Number(form.time.value)*60000,index:0};state.pending=exam;examPage(0)
}

function examPage(j){
 clearInterval(clockId);exam.index=j
 const x=exam.items[j],data=examData(x),[title,choices]=data,order=x.order||[0,1,2,3]
 show('<article><div class="row studybar"><b>السؤال '+n(j+1)+' من '+n(exam.items.length)+'</b><b class="count" id="timer"></b>'+btn('تسليم','requestFinish()','chip')+'</div><small>'+(x.final?'نهائي · '+difficulty(x.i):lessons[x.i][2])+'</small><h2>'+title+'</h2><div class="examAnswers">'+order.map((k,r)=>'<button class="choice '+(x.revealed&&x.correct===k?'ok':k===x.pick?(x.revealed?'bad':'green'):'')+'" '+(x.revealed?'disabled':'onclick="recordChoice(this,'+k+')"')+'><b>'+letters[r]+'</b>'+choices[k]+'</button>').join('')+'</div>'+(x.revealed?solution(data):'<div class="tools">'+btn('إظهار الحل','revealExam()','chip')+'<small>عند الكشف يُقفل السؤال دون نقطة.</small></div>')+'<div class="row">'+(j?btn('السابق','examPage('+(j-1)+')'):'')+(j+1<exam.items.length?btn('التالي ←','examPage('+(j+1)+')','green'):btn('تسليم الاختبار','requestFinish()','green'))+'</div><div class="tools" id="jumpExam"></div><dialog id="confirmExam"></dialog></article>',1)
 drawJump();clockId=setInterval(tick,500);tick()
}
function revealExam(){
 if(Date.now()>=exam.end)return finishExam()
 exam.items[exam.index].revealed=true
 examPage(exam.index)
}
function drawJump(){document.getElementById('jumpExam').innerHTML=exam.items.map((e,k)=>btn(n(k+1)+(e.revealed?' ◉':''),'examPage('+k+')',e.pick!==undefined&&!e.revealed?'green':k===exam.index?'chip':'')).join('')}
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
 d.innerHTML='<h2>تسليم الاختبار؟</h2><p>عدد الأسئلة المتروكة '+n(exam.items.filter(x=>x.pick===undefined).length)+'</p>'+btn('متابعة','this.parentElement.close()')+' '+btn('تسليم الآن','finishExam()','green');d.showModal()
}
function finishExam(){clearInterval(clockId);delete state.pending;state.report=exam.items;if(exam.items[0].final)state.finalResult=exam.items;state.examMiss=missedTopics(exam.items);examReport(state.report)}

function examReport(items){
 items.forEach(refreshKey)
 const earned=x=>!x.revealed&&x.correct===x.pick
 const right=items.filter(earned).length,ids=[...new Set(items.map(x=>x.i))]
 const stats=ids.map(i=>{const a=items.filter(x=>x.i===i);return [i,a.filter(earned).length,a.length]}).sort((a,b)=>a[1]/a[2]-b[1]/b[2])
 show('<article><h1>النتيجة · '+n(right)+' من '+n(items.length)+'</h1>'+meter(100*right/items.length)+readiness(items,earned)+'<p>الأسئلة التي كشفت حلها · '+n(items.filter(x=>x.revealed).length)+'</p><h2>ابدأ بالأقل إتقانًا</h2>'+stats.map(([i,c,total])=>btn('<span>'+lessons[i][2]+'</span><span>'+n(c)+' / '+n(total)+'</span>','read('+i+')','choice')).join('')+'<h2>مراجعة الإجابات</h2>'+items.map((x,j)=>{
 const d=examData(x)
 return '<details><summary>'+n(j+1)+' · '+(x.revealed?'كُشف الحل':earned(x)?'✓':x.pick===undefined?'متروك':'خطأ')+' · '+lessons[x.i][2]+'</summary><p>'+d[0]+'</p>اختيارك · '+(d[1][x.pick]||'متروك')+solution(d)+'</details>'
 }).join('')+btn('اختبار جديد',items[0].final?'finalIntro()':'mockSetup()','green')+'</article>',1)
}
