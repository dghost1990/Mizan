const strokes={
scale:'M12 3v17M7 21h10M4 6l8-2 8 2M4 6l-3 8h6L4 6m16 0-3 8h6l-3-8M1 14q3 5 6 0m10 0q3 5 6 0M11 3a1 1 0 1 0 2 0 1 1 0 1 0-2 0',
home:'M3 10l9-7 9 7v11h-6v-7H9v7H3Z',levels:'M2 7l10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5',
test:'M9 5H5v16h14V5h-4M9 3h6v4H9zM8 14l3 3 5-6',
book:'M12 6Q8 3 2 5v15q6-2 10 1 4-3 10-1V5q-6-2-10 1v15',
star:'M5 3h14v19l-7-5-7 5z',time:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 6v6l4 2',
stats:'M4 21V12m5 9V7m6 14V10m5 11V3',sun:'M12 3V1m0 22v-2M3 12H1m22 0h-2M4 4l2 2m14 14-2-2M4 20l2-2M20 4l-2 2M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0',
moon:'M21 15A10 10 0 0 1 9 3a9 9 0 0 0 12 12Z',search:'M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0M16 16l6 6',
calendar:'M3 5h18v16H3zM3 10h18M7 3v4m10-4v4M7 14h2m4 0h2m-8 3h2',
cards:'M4 9l-2 1 4 12 12-4M7 3h14v13H7zM10 7h8m-8 4h5',
case:'M3 7h18v14H3zM9 7V3h6v4M3 12l9 2 9-2m-9 1v3',
flag:'M5 22V3c5-5 9 5 15 0v11c-6 5-10-5-15 0',bulb:'M9 18h6m-5 3h4M9 15c0-2-4-3-4-7a7 7 0 0 1 14 0c0 4-4 5-4 7',
settings:'M4 7h6m4 0h6M4 17h10m4 0h2M10 4h4v6h-4zM14 14h4v6h-4z',
bell:'M3 18h18l-2-4V9a7 7 0 0 0-14 0v5zM10 21q2 2 4 0',
left:'M20 12H4m7-7-7 7 7 7',check:'M4 12l6 6L21 6',close:'M5 5l14 14M5 19 19 5'}
function glyph(id){return '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+strokes[id]+'"/></svg>'}
const brand=()=>btn(glyph('scale')+'ميزان','home()','wordmark')
function today(){const d=new Date();return [d.getFullYear(),d.getMonth()+1,d.getDate()].join('-')}
function daily(){
 if(state.day?.key!==today())state.day={key:today(),done:[],answers:[],cards:[]}
 return state.day
}
function completeTask(k){const t=daily();if(!t.done.includes(k))t.done.push(k)}
function countAnswer(q){
 const t=daily();if(!t.answers.includes(q))t.answers.push(q)
 if(t.answers.length>=10)completeTask(1)
}
function countCard(i){
 const t=daily();if(!t.cards.includes(i))t.cards.push(i)
 if(t.cards.length>=5)completeTask(0)
 save()
}
function theme(){
 state.night=!state.night
 document.documentElement.classList.toggle('night',state.night)
 save()
}
function navUI(){
 const items=[['home','الرئيسية','home()',0],['levels','المستويات','browse()',4],['test','الاختبارات','tests()',1],['book','الموسوعة','reference()',5],['star','المحفوظات','saved()',3],['cards','بطاقات المراجعة','cards()',2],['stats','تقدمي','insights()',6],['settings','الإعدادات','preferences()',7]]
 document.documentElement.classList.toggle('night',!!state.night)
 document.documentElement.classList.toggle('large',!!state.large)
 const active=main.querySelector('#refList')?5:main.querySelector('.lessonView')?4:tab
 return brand()+'<div class="rail">'+items.map(([ic,t,a,k])=>btn(glyph(ic)+'<span>'+t+'</span>',a,k===active?'active':'')).join('')+'</div>'
}
function toolIcon(ic,label,action,extra=''){
 return '<button title="'+label+'" aria-label="'+label+'" class="plain" onclick="'+action+'">'+glyph(ic)+extra+'</button>'
}
function toolbar(){
 if(main.querySelector('.examView'))return '<div class="topTools">'+toolIcon('close','خروج',main.querySelector('#timer')?'mockSetup()':study?'read('+queue[pos]%45+')':'tests()')+'</div>'
 const reminder=due().length+all.filter(trouble).length
 return '<div class="topTools">'+toolIcon('time','مؤقت التركيز','focusSession()','<span id="focusStatus"></span>')+toolIcon('search','البحث في الدروس','browse(true)')+toolIcon('bell','المراجعات والأخطاء','notifications()',reminder?'<i></i>':'')+toolIcon(state.night?'sun':'moon',state.night?'الوضع النهاري':'الوضع الليلي','theme()')+toolIcon('settings','الإعدادات','preferences()')+'</div>'
}
function resumeId(){return Number.isInteger(state.last)&&all.includes(state.last)?state.last:all.find(i=>!state.done.includes(i))??0}
function taskRow(k,title,min,action){
 const t=daily(),checked=t.done.includes(k)
 return '<div class="task"><input aria-label="إنجاز '+title+'" type="checkbox" '+(checked?'checked':'')+' onchange="toggleTask('+k+',this.checked)">'+btn(glyph(['cards','test','case'][k])+title+'<small>'+glyph('time')+n(min)+' دقيقة</small>',action)+'</div>'
}
function toggleTask(k,on){
 const t=daily()
 if(on)completeTask(k);else t.done=t.done.filter(x=>x!==k)
 save()
}
function levelSearch(){
 return '<div class="row bar"><h2>مستويات المذاكرة</h2><input type="search" aria-label="البحث في الدروس" placeholder="ابحث عن موضوع أو معيار…" oninput="findLessons(this.value)"></div><div id="list"></div>'
}
function browse(search=false){
 show(levelSearch()+'<div class="tools">'+btn('خطة المذاكرة والملخصات','plan()')+btn('الخرائط الذهنية','atlas()')+'</div>',4)
 findLessons('')
 if(search)main.querySelector('input').focus()
}
function ring(count){
 const percent=Math.round(count/45*100)
 return '<button class="panel total" onclick="insights()"><h2>'+glyph('stats')+'تقدمك العام</h2><span class="donut" style="--pct:'+percent+'%"><b>'+n(percent)+'٪</b></span><small>أتقنت '+n(count)+' من ٤٥ درسًا</small></button>'
}
function home(){
 const i=resumeId(),l=+lessons[i][0],d=lessons[i][2].split(' · ').pop()
 const pct=Math.round(group(l).filter(k=>progressOf(k).passed).length/group(l).length*100)
 const next=state.pending?btn(state.pending.end>Date.now()?'استكمال الاختبار الجاري':'عرض نتيجة الاختبار المنتهي','mockSetup()','green continueTest'):''
 show('<section class="welcome"><small>'+glyph('star')+(state.last===undefined?'ابدأ رحلتك في محاسبة القطاع العام':'تابع من حيث توقفت')+'</small><h1>'+d+'</h1><p>المستوى '+['الأول','الثاني','الثالث','الرابع','الخامس','السادس'][l-1]+' · '+levels[l-1]+'</p><div class="progressLine"><small>إتقان المستوى</small>'+meter(pct)+'<b>'+n(pct)+'٪</b></div>'+btn((state.last===undefined?'ابدأ الدرس':'متابعة الدرس')+glyph('left'),'read('+i+',false,'+([0,1,2,3,4].includes(state.lastPart)?state.lastPart:0)+')')+'</section>'+
 next+countdown()+'<div class="dashboard"><section class="panel agenda"><h2>'+glyph('calendar')+'خطة اليوم</h2>'+
 taskRow(0,'مراجعة ٥ بطاقات',10,'fiveCards()')+
 taskRow(1,'حل ١٠ أسئلة',15,'lessonQuiz('+i+')')+taskRow(2,'حل حالة عملية',20,'workshop('+i+')')+'</section>'+ring(state.done.length)+'</div>'+
 '<div class="tools">'+(due().length?btn('مراجعة اليوم · '+n(due().length),'reviewDay()','green'):'')+btn('دفتر المراجعة','notebook()')+btn('الاختبار النهائي','finalIntro()')+btn('خطة المذاكرة','plan()')+btn('نقل التقدم','backupPage()','chip')+btn('بطاقات المراجعة','cards()')+'</div>'+levelSearch()+shortcut(),0)
 findLessons('')
}
function fiveCards(){cards(shuffle(all).slice(0,5))}
function insights(){
 const p=all.map(i=>progressOf(i))
 show('<article><h1>تقدمي في ميزان</h1>'+activityChart()+'<div class="statsRow">'+[['درسًا متقنًا',state.done.length],['إجابة تدريب صحيحة',state.passed.length],['إجابة صحيحة في البنك',p.reduce((s,x)=>s+x.right,0)],['حالة ناجحة',p.filter(x=>x.applied).length]].map(([t,k])=>'<div><b>'+n(k)+'</b>'+t+'</div>').join('')+'</div>'+
 levels.map((name,j)=>{
 const ids=group(j+1),passed=ids.filter(i=>p[i].passed).length
 return btn(name+' · '+n(passed)+' / '+n(ids.length)+meter(100*passed/ids.length),'openLevel('+(j+1)+')','levelScore')
 }).join('')+'<div class="tools">'+btn('راجع نقاط الضعف','notebook()','green')+(state.finalResult?btn('نتيجة النهائي','examReport(state.finalResult)'):'')+btn('نقل التقدم','backupPage()')+'</div></article>',6)
}
function preferences(){
 show('<article><h1>الإعدادات</h1><label>موعد اختبارك <input type="date" id="examDate" onchange="state.examDate=this.value;save()"></label><h2>تفضيلات القراءة</h2><div class="tools">'+btn(glyph(state.night?'sun':'moon')+(state.night?'الوضع النهاري':'الوضع الليلي'),'theme();preferences()')+btn(state.large?'حجم النص العادي':'تكبير نص الدروس','state.large=!state.large;preferences()')+'</div><h2>بيانات المذاكرة</h2><p>تُحفظ إجاباتك وملاحظاتك على هذا المتصفح. نزّل نسخة لنقلها إلى جهاز آخر.</p>'+btn('نسخ احتياطي واستعادة','backupPage()','green')+'</article>',7)
 document.getElementById('examDate').value=state.examDate||''
}
function illustration(i){
 const data={
 0:['إيراد الخدمة','المقبوض','الذمم','٣٬٠٠٠','٠','٣٬٠٠٠','−'],
 3:['الأصول','الالتزامات','صافي الأصول','٩٠٠','٣٤٠','٥٦٠','−'],
 14:['تكلفة الآلة','المتبقي','القابل للاستهلاك','٣٢٬٠٠٠','٢٬٠٠٠','٣٠٬٠٠٠','−'],
 18:['الدفترية','مبلغ الخدمة','الهبوط','٩٠٠٬٠٠٠','٧٥٠٬٠٠٠','١٥٠٬٠٠٠','−'],
 19:['الدفترية','المسترد','الهبوط','٢٥٠٬٠٠٠','٢٣٠٬٠٠٠','٢٠٬٠٠٠','−'],
 20:['التزام الإيجار','دفعة مقدمة','حق الاستخدام','٩٠٬٠٠٠','١٠٬٠٠٠','١٠٠٬٠٠٠','+'],
 22:['القيمة العادلة','تكاليف البيع','تكلفة المخزون','٥٬٠٠٠','٢٠٠','٤٬٨٠٠','−'],
 25:['تكلفة الرواتب','المدفوع','المستحق','١٨٬٠٠٠','١٥٬٠٠٠','٣٬٠٠٠','−'],
 27:['المنحة','الإيراد المكتسب','التزام متبقٍ','٢٠٠٬٠٠٠','١٢٠٬٠٠٠','٨٠٬٠٠٠','−'],
 29:['التراكمي','السابق','إيراد الفترة','٣٠٠٬٠٠٠','١٨٠٬٠٠٠','١٢٠٬٠٠٠','−'],
 38:['المستحق','النقد','الفجوة','٩٠٬٠٠٠','٥٠٬٠٠٠','٤٠٬٠٠٠','−'],
 44:['العادلة','تكاليف البيع','صافي البيع','٩٨٬٠٠٠','٣٬٠٠٠','٩٥٬٠٠٠','−']
 }[i]
 if(!data)return ''
 return '<div class="calc">'+[0,1,2].map(k=>(k?'<strong>'+(k===1?data[6]:'=')+'</strong>':'')+'<div>'+glyph(['case','stats','levels'][k])+'<span>'+data[k]+'</span><b>'+data[k+3]+'</b></div>').join('')+'</div>'
}
function noteLesson(i,v){state.notes??={};if(v.trim())state.notes[i]=v;else delete state.notes[i];save()}
function read(i,quiz=false,part=0){
 if(quiz)return lessonQuiz(i)
 state.last=i;state.lastPart=part
 const d=lessons[i],l=+d[0],parts=d[2].split(' · '),next=levels.flatMap((_,k)=>group(k+1))
 const following=next[next.indexOf(i)+1],labels=['الشرح','الأمثلة','القيود','التدريب','الملخص']
 const tabs=labels.map((s,k)=>btn(s,'read('+i+',false,'+k+')',part===k?'current':'')).join('')
 const rail=['الفكرة الأساسية','مثال محلول','القيود المحاسبية','اختبر نفسك','ملخص الدرس'].map((s,k)=>btn('<i></i>'+s,'read('+i+',false,'+k+')',part===k?'current':'')).join('')
 const more=deep[i]?'<h3>تعمّق في المعالجة</h3><p>'+deep[i][0]+'</p>'+btn('حل المسائل المتدرجة','lab('+i+')','chip'):''
 const e=additionalEntries[i]
 const baseJournal=i===20?'<h3>القيد المحاسبي عند بدء الإيجار</h3>'+table(['الحساب|مدين|دائن','حق الاستخدام|١٠٠٬٠٠٠|—','التزام الإيجار|—|٩٠٬٠٠٠','النقدية|—|١٠٬٠٠٠']):journal(i)
 const journals=baseJournal+(e?'<h3>'+e[0]+'</h3>'+table(['الحدث|مدين|دائن',...e.slice(1)]):'')
 const example='<h2>تطبيق محلول</h2><p>'+worked[i]+'</p>'+illustration(i)
 const contents=[
 (i===20?'<h2>القياس الأولي</h2><p>نخصم دفعات الإيجار غير المسددة لحساب الالتزام. في هذا المثال تبلغ قيمتها الحالية ٩٠ ألف ريال. دفع المستأجر ١٠ آلاف عند البدء، فتدخل في تكلفة الحق دون أن تبقى ضمن الدين.</p>':'<h2>الفكرة الأساسية</h2><p>'+d[3]+'</p>')+illustration(i)+(i===20?baseJournal:'')+deeper(i)+'<p>'+course[i][0]+'</p><h3>كيف تميّز الحالة؟</h3>'+points(i,1,5)+'<h3>كيف تطبّق القاعدة؟</h3>'+points(i,5,9)+more,
 example+more+'<h3>من الفهم إلى التطبيق</h3>'+btn('جرّب حالة بأرقام جديدة','workshop('+i+')','green'),
 (journals||'<h2>أثر المعالجة</h2><p>'+worked[i]+'</p><aside>يركز هذا المثال على التحليل أو العرض. راجع القيود المرتبطة بالموضوع من موسوعة المستوى.</aside>')+btn('قيود المستوى','reference(2,'+l+')','chip'),
 checkpoints(i)+(solved(i)>0&&solved(i)<10?btn('أكمل المتبقي','lessonQuiz('+i+',true)'):'')+more,
 '<p>'+d[3]+'</p>'+points(i,1,9)+btn('ملخص المستوى كاملًا','summary('+l+','+i+')','green')
 ]
 show('<section class="lessonView"><div class="chapters"><h3>'+glyph('book')+'محتوى الدرس</h3>'+rail+'<hr>'+btn('الخريطة الذهنية','atlas('+l+')','chip')+'</div><article><div class="row">'+btn('→ '+levels[l-1],'openLevel('+l+')','chip')+mark(i)+'</div><small class="tag">'+(parts.length>1?(/^\d|^[٠-٩]/.test(parts[0])?'معيار ':'')+parts[0]:'المستوى '+n(l))+'</small><h1>'+parts.pop()+'</h1><div class="lessonNav">'+tabs+'</div>'+contents[part]+
 '<details><summary>ملاحظاتي على الدرس</summary><textarea maxlength="6000" aria-label="ملاحظاتي" placeholder="اكتب ملاحظاتك، تُحفظ تلقائيًا" oninput="noteLesson('+i+',this.value)"></textarea></details>'+
 (part===3?'':checkpoints(i))+'<div class="row">'+btn('خريطة المستوى','atlas('+l+')','chip')+(following===undefined?btn('الاختبار النهائي','finalIntro()','green'):btn('الدرس التالي '+glyph('left'),'read('+following+')','green'))+'</div></article></section>',0)
 main.querySelector('.lessonNav .current').setAttribute('aria-current','step')
 main.querySelector('textarea').value=state.notes?.[i]||''
}
function flagExam(){
 const x=exam.items[exam.index]
 x.flag=!x.flag;save();drawJump()
 const f=document.getElementById('flagExam')
 f.classList.toggle('flagged',x.flag);f.setAttribute('aria-pressed',String(x.flag))
}
function examPage(j){
 clearInterval(clockId);exam.index=j
 const x=exam.items[j],data=examData(x),[title,choices]=data,order=x.order||[0,1,2,3],total=exam.items.length
 const heading=x.final?'الاختبار النهائي':lessons[x.i][2]
 show('<article class="examView"><div class="row"><h1>'+heading+'</h1>'+btn('تسليم','requestFinish()','chip')+'</div><div class="row"><strong>السؤال '+n(j+1)+' من '+n(total)+'</strong><b class="count">'+glyph('time')+'<span id="timer"></span></b></div>'+meter((j+1)/total*100)+
 (x.final?'<small>'+difficulty(x.i)+'</small>':'')+'<h2>'+title+'</h2><div class="examAnswers">'+order.map((k,r)=>'<button class="choice '+(x.revealed&&x.correct===k?'ok':k===x.pick?(x.revealed?'bad':'green'):'')+'" '+(x.revealed?'disabled':'onclick="recordChoice(this,'+k+')"')+'><b>'+letters[r]+'</b>'+choices[k]+'</button>').join('')+'</div>'+
 '<div class="row">'+(x.revealed?'':btn(glyph('bulb')+'إظهار الحل','revealExam()','chip'))+'<button id="flagExam" aria-pressed="'+!!x.flag+'" class="'+(x.flag?'flagged':'')+'" onclick="flagExam()">'+glyph('flag')+'للمراجعة</button></div>'+
 (x.revealed?solution(data):'<small>كشف الحل يقفل السؤال دون نقطة.</small>')+'<div class="examActions">'+(j?btn('السابق','examPage('+(j-1)+')'):'')+(j+1<total?btn('السؤال التالي '+glyph('left'),'examPage('+(j+1)+')','green'):btn('تسليم الاختبار','requestFinish()','green'))+'</div><details><summary>التنقل بين الأسئلة · '+n(exam.items.filter(t=>t.flag).length)+' للمراجعة</summary><div id="jumpExam" class="tools"></div></details><dialog id="confirmExam"></dialog></article>',1)
 main.querySelectorAll('.examAnswers button').forEach((b,k)=>b.setAttribute('aria-pressed',String(order[k]===x.pick)))
 drawJump();clockId=setInterval(tick,500);tick()
}
function drawJump(){
 const box=document.getElementById('jumpExam')
 box.previousElementSibling.textContent='التنقل بين الأسئلة · '+n(exam.items.filter(t=>t.flag).length)+' للمراجعة'
 box.innerHTML=exam.items.map((e,k)=>btn(n(k+1)+(e.flag?' ⚑':'')+(e.revealed?' ◉':''),'examPage('+k+')',e.flag?'flagged':e.pick!==undefined&&!e.revealed?'green':k===exam.index?'chip':'')).join('')
 box.children[exam.index].setAttribute('aria-current','step')
}
function notifications(){
 show('<article><h1>تنبيهات المذاكرة</h1>'+(state.pending?btn('استكمال الاختبار','mockSetup()','green'):'')+'<h2>مراجعات مستحقة</h2>'+(due().length?btn('ابدأ المراجعة','reviewDay()','green')+rows(due()):'<p>لا توجد مراجعة مستحقة الآن.</p>')+'<h2>دروس تحتاج مراجعة</h2>'+rows(all.filter(trouble))+btn('دفتر المراجعة','notebook()')+'</article>',6)
}
function countdown(){
 if(!state.examDate)return ''
 const days=Math.ceil((new Date(state.examDate+'T00:00:00')-Date.now())/86400000)
 return days>=0?'<div class="tools">'+btn(glyph('calendar')+(days?'الأيام المتبقية لاختبارك · '+n(days):'اختبارك اليوم')+' · تعديل','preferences()','chip')+'</div>':''
}
function focusSession(){
 const d=document.getElementById('focusBox')
 const active=state.focusEnd>Date.now()
 d.innerHTML='<h2>جلسة تركيز</h2><p>'+(active?'تستمر الجلسة وأنت تتنقل بين الدروس.':state.focusEnd?'انتهت الجلسة. خذ استراحة قصيرة قبل أن تبدأ من جديد.':'خصص ٢٥ دقيقة للدراسة، ثم خذ استراحة من ٥ دقائق.')+'</p><div class="tools">'+(active?btn('إيقاف المؤقت','setFocus(0)'):btn('ابدأ ٢٥ دقيقة','setFocus(25)','green')+btn('استراحة ٥ دقائق','setFocus(5)'))+btn('إغلاق','this.closest(&quot;dialog&quot;).close()','chip')+'</div>'
 d.showModal()
}
function setFocus(min){
 state.focusEnd=min?Date.now()+60000*min:0
 document.getElementById('focusBox').close();save()
}
function focusTick(){
 const el=document.getElementById('focusStatus')
 if(!el||!state.focusEnd)return
 const t=Math.ceil((state.focusEnd-Date.now())/1000)
 el.textContent=t>0?String(Math.floor(t/60)).padStart(2,'0')+':'+String(t%60).padStart(2,'0'):'✓'
}
function trackQuestion(yes){
 const h=state.history??={}
 const item=h[today()]??={tries:0,right:0}
 item.tries++;if(yes)item.right++
}
function activityChart(){
 const days=Array.from({length:7},(_,k)=>{const d=new Date();d.setDate(d.getDate()-6+k)
 const x=state.history?.[[d.getFullYear(),d.getMonth()+1,d.getDate()].join('-')]
 return [d.toLocaleDateString('ar-SA',{weekday:'short'}),x?.tries||0,x?.right||0]})
 return '<h2>أداء آخر ٧ أيام</h2><small>إجابات تدريبات الدروس الصحيحة من إجمالي المحاولات منذ تحديث التصميم</small><div class="history">'+days.map(([day,t,r])=>'<div><small>'+(t?n(r)+' / '+n(t):'—')+'</small><span><i style="height:'+(t?100*r/t:0)+'%"></i></span>'+day+'</div>').join('')+'</div>'
}
setInterval(focusTick,1000)
if('serviceWorker' in navigator&&location.protocol!=='file:')window.addEventListener('load',()=>navigator.serviceWorker.register('./worker.js').catch(()=>{}))
