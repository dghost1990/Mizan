const main=document.querySelector('main'),nav=document.querySelector('nav')
const n=x=>Number(x).toLocaleString('ar-SA'),all=lessons.map((_,i)=>i),group=l=>all.filter(i=>lessons[i][0]==l)
const shapes=['M12 4v16M3 7l9-3 9 3M6 20h12M4 7l-3 7q3 4 6 0L4 7M20 7l-3 7q3 4 6 0l-3-7','M3 3v18h18M8 16V9m5 7V4m5 12v-5','M2 9l10-6 10 6H2M5 12v6m5-6v6m4-6v6m5-6v6M2 21h20','M3 7h17v14H3zM3 7V5l15-3v5M21 12h-6v4h6z','M8 7a4 4 0 1 0 0 .1M1 21v-2a7 6 0 0 1 14 0v2M16 4q7 3 0 7m2 3q5 2 4 7','M12 2v10h10A10 10 0 1 1 12 2M16 2v6h6q-1-5-6-6','M3 4q5-2 9 1 4-3 9-1v16q-5-2-9 0-4-2-9 0zM12 5v15','M6 3h12v18l-6-4-6 4z']
const icon=k=>'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+shapes[k]+'"/></svg>'
const btn=(label,action,c='')=>'<button class="'+c+'" onclick="'+action+'">'+label+'</button>'
const meter=p=>'<span class="meter"><i style="width:'+p+'%"></i></span>'
let state={done:[],wrong:[],stars:[],passed:[]},queue,pos,score,study,missed,deck,tab=0
try{Object.assign(state,JSON.parse(localStorage.mizan44||'{}'))}catch{}
if(!state.version){state.passed=state.passed.filter(q=>q!==15&&q!==60);state.version=2}
state.passed=[...new Set(state.passed)].filter(q=>!state.wrong.includes(q))
state.applied??={};state.examMiss??={}
state.original=state.original||{};state.dates=state.dates||{}
if(state.report)state.examMiss=missedTopics(state.report)
state.done=all.filter(i=>progressOf(i).passed)
function due(){return all.filter(i=>state.dates[i]&&state.dates[i].next<=Date.now())}
function save(){
 state.done=all.filter(i=>progressOf(i).passed)
 try{localStorage.mizan44=JSON.stringify(state)}catch{}
 nav.innerHTML=btn(icon(0)+'ميزان','home()','logo')+'<div class="tabs">'+['الدروس','الاختبارات','بطاقات المراجعة','المحفوظات'].map((t,i)=>btn(t,['home()','tests()','cards()','saved()'][i],tab===i?'active':'')).join('')+'</div>'+btn('مراجعة · '+n(all.filter(trouble).length),'notebook()','chip')
}
function show(html,t=tab){clearInterval(clockId);if(/^#(summary-|map-|bank|exam|lab|reference|final|backup)/.test(location.hash))history.replaceState(null,'',location.pathname+location.search);tab=t;main.innerHTML=html;save();scrollTo(0,0)}
function home(){
 const count=state.done.length,next=all.find(i=>!state.done.includes(i))??0
 show(`<section class="hero"><img src="books.svg" alt=""><div class="eyebrow">مسار المذاكرة　 /　 ٦ مستويات</div><h1>معايير المحاسبة للقطاع العام</h1><p>أنجزت ${n(count)} من ٤٥ درسًا　 •　 ${n(Math.round(count/45*100))}٪ من المسار</p><div class="actions">${btn((count===45?'راجع الدروس':count?'تابع المذاكرة':'ابدأ المذاكرة')+'　←','read('+next+')')}${btn('خطة المذاكرة والملخصات','plan()')}</div></section>${studyTools()}${shortcut()}<div class="tools">${btn("دفتر المراجعة وقياس الإتقان","notebook()","green")}${btn("تطبيقات الدروس","workshop("+next+")","chip")}</div>${due().length?'<div class="tools">'+btn('مراجعة اليوم · '+n(due().length)+' دروس','reviewDay()','green')+'</div>':''}<div class="row bar"><h2>مستويات المذاكرة</h2><input type="search" aria-label="البحث في الدروس" placeholder="ابحث عن موضوع أو معيار…" oninput="findLessons(this.value)"></div><div id="list"></div>`,0);findLessons('')
}
function normalize(s){return s.replace(/[أإآ]/g,'ا').replace(/[٠-٩]/g,c=>'٠١٢٣٤٥٦٧٨٩'.indexOf(c)).replace(/[ً-ْ]/g,'').trim()}
function findLessons(v){
 const palette=['5949ce efeaff','147f72 dff7ef','b06016 fff0d9','2766b5 e3efff','b93e73 ffe6f0','256976 dbf4f7']
 document.querySelector('#list').innerHTML=v.trim()?rows(all.filter(i=>normalize(lessons[i].slice(2,5).concat(course[i]).join(' ')).includes(normalize(v)))):'<div class="grid">'+levels.map((t,j)=>{
 let ids=group(j+1),c=ids.filter(i=>state.done.includes(i)).length,[fg,bg]=palette[j].split(' ')
 return `<button class="card" style="--c:#${fg};--bg:#${bg}" onclick="openLevel(${j+1})"><span class="row"><b>${icon(j)}</b><small>المستوى ٠${n(j+1)}</small><span class="arrow">←</span></span><strong>${t}</strong><span class="row"><small>${n(c)} من ${n(ids.length)} دروس</small><small>${n(Math.round(c/ids.length*100))}٪</small></span>${meter(c/ids.length*100)}</button>`
 }).join('')+'</div>'
}
function rows(ids){return ids.map(i=>btn('<span>'+lessons[i][2]+'</span><span>'+(state.wrong.some(q=>q%45===i)?'مراجعة':state.done.includes(i)?'✓':n(solved(i))+' من ١٠')+'</span>','read('+i+')','choice')).join('')||'<p>ما فيه دروس هنا حاليًا.</p>'}
function openLevel(l){show('<article>'+btn('→ المستويات','home()','chip')+'<h1>'+levels[l-1]+'</h1><div class="tools">'+btn('الخريطة الذهنية','atlas('+l+')','green')+btn('بنك الأسئلة التدريبية','library('+l+')')+btn('ملخص المستوى كاملًا','summary('+l+')','chip')+btn('اختبار المستوى','levelQuiz('+l+')','green')+btn('بطاقات المراجعة','cards(group('+l+'))')+'</div>'+rows(group(l))+'</article>',0)}
function saved(){show('<article><h1>الدروس المحفوظة</h1>'+btn('نقل التقدم وحمايته','backupPage()','chip')+'<p>اضغط «حفظ الدرس» داخل أي درس للرجوع إليه هنا.</p>'+rows(state.stars)+'</article>',3)}
function mark(i){return btn(icon(7)+(state.stars.includes(i)?'محفوظ':'حفظ الدرس'),'toggleStar('+i+',this)',state.stars.includes(i)?'saved':'')}
function toggleStar(i,b){state.stars=state.stars.includes(i)?state.stars.filter(x=>x!==i):[i,...state.stars];b.outerHTML=mark(i);save()}
function shuffle(a){a=[...a];for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function cards(ids=all){deck=shuffle(ids);flip(0)}
function flip(j){let i=deck[j],d=lessons[i];show('<article class="flip"><div class="row"><small>بطاقة '+n(j+1)+' من '+n(deck.length)+'</small>'+mark(i)+'</div>'+meter((j+1)/deck.length*100)+'<h2>'+d[4]+'</h2>'+btn('اكشف الحل','this.hidden=true;this.nextElementSibling.hidden=false','green')+'<div hidden class="note"><strong>'+d[5]+'</strong><p>'+d[8]+'</p>'+d[3]+'</div><hr><div class="row">'+btn('السابقة','flip('+Math.max(0,j-1)+')')+btn('شرح الدرس','read('+i+')')+(j+1<deck.length?btn('التالية ←','flip('+(j+1)+')','chip'):btn('إعادة الخلط','cards(deck)','chip'))+'</div></article>',2)}
function tests(){show('<article><h1>الاختبارات والتمارين</h1>'+studyTools()+shortcut()+'<p>٤٥٠ سؤالًا · سؤال اختيار من متعدد وسؤال صح أو خطأ و٨ أسئلة إكمال لكل درس. للإتقان أكمل العشرة و٨٠٪ من بنك الدرس والحالة العملية دون كشف.</p><div class="tools">'+btn('اختبار شامل ومسائل بمؤقت','mockSetup()','green')+btn('حالات الدروس ودفتر المراجعة','notebook()')+btn('تمارين حسابية','practice()','chip')+btn('صح أم خطأ · ١٠ أسئلة','trueFalseQuiz()')+'</div><h2>اختبار قصير لكل مستوى</h2>'+levels.map((t,j)=>btn('<span>'+t+'</span><span>'+n(group(j+1).length*2)+' سؤالًا</span>','levelQuiz('+(j+1)+')','choice')).join('')+'</article>',1)}
function trueFalseQuiz(){start(shuffle(all).slice(0,10).map(i=>i+45))}
function mixed(){start(levels.flatMap((_,j)=>shuffle(group(j+1).flatMap(idsFor)).slice(0,5)))}
function levelQuiz(l){start(group(l).flatMap(i=>shuffle(idsFor(i)).slice(0,2)))}
function reviewDay(){start(due().flatMap(i=>shuffle(idsFor(i)).slice(0,2)))}
function start(ids){if(!ids.length)return show('<article><h2>ما عندك أخطاء للمراجعة</h2>'+btn('ابدأ اختبارًا','tests()','green')+'</article>',1);queue=shuffle(ids);study=false;pos=score=0;missed=[];ask()}
function read(i,quiz=false){
 const d=lessons[i],l=+d[0]
 if(quiz)return lessonQuiz(i)
 show('<article><div class="row">'+btn('→ '+levels[l-1],'openLevel('+l+')','chip')+mark(i)+'</div><div class="row studybar">'+btn('ملخص المستوى كاملًا','summary('+l+','+i+')','chip')+btn('اختبر نفسك · ١٠','lessonQuiz('+i+')','green')+'</div><small>أتقنت '+n(solved(i))+' من ١٠ أسئلة</small>'+meter(solved(i)*10)+'<h1>'+d[2]+'</h1>'+lessonLinks(i)+checkpoints(i)+'<div class="note"><strong>الفكرة الأساسية</strong><p>'+d[3]+'</p></div>'+deeper(i)+lessonGuide(i)+(deep[i]?'<h3>تعمّق في المعالجة</h3><p>'+deep[i][0]+'</p>'+btn('حل المسائل المتدرجة','lab('+i+')','chip'):'')+'<hr><div class="tools">'+btn('تدريب الدرس · ١٠ أسئلة','lessonQuiz('+i+')','green')+(solved(i)>0&&solved(i)<10?btn('أكمل المتبقي','lessonQuiz('+i+',true)'):'')+btn('ملخص المستوى','summary('+l+','+i+')','chip')+'</div></article>',0)
}
function lessonQuiz(i,remaining=false){
 queue=idsFor(i).filter(q=>!remaining||!state.passed.includes(q));if(!queue.length)queue=idsFor(i)
 study=true;pos=score=0;missed=[];ask()
}
function question(q){
 let i=q%45,k=Math.floor(q/45),d=lessons[i],e=examples[i]
 if(!k)return [d[4],d.slice(5,8),d[8],'اختر الإجابة الصحيحة']
 if(k===1)return [e[0],e[1]==='1'?['صح','خطأ']:['خطأ','صح'],e[2],'صح أم خطأ؟']
 const s=course[i][k-1],m=s.match(/\[([^|]+)\|([^\]]+)\]/)
 const prompt=(s.slice(0,m.index)+' ____ '+s.slice(m.index+m[0].length).split('. ')[0]).trim()
 return [prompt,[m[1],m[2]],lineText(s),'أكمل العبارة']
}
function ask(){
 const q=queue[pos],i=q%45,d=lessons[i],[prompt,options,,label]=question(q)
 let order=shuffle(options.map((_,j)=>j))
 if(Math.floor(q/45)===1)order=options[0]==='صح'?[0,1]:[1,0]
 show(`<article><div class="row">${btn(study?'→ الشرح':'إنهاء الاختبار',study?'read('+i+')':'tests()','chip')}<small>السؤال ${n(pos+1)} من ${n(queue.length)}</small></div>${meter((pos+1)/queue.length*100)}<p><small>${d[2]} · ${label}</small></p><h2>${prompt}</h2>${order.map((k,j)=>btn('<b>'+'أبج'[j]+'</b>'+options[k],'answer(this,'+k+')','choice k'+k)).join('')}${btn('إظهار الحل','answer(this,-1)','chip reveal')}<div id="feedback" aria-live="polite"></div></article>`,study?0:1)
}
function answer(el,k){
 if(el.disabled)return
 let q=queue[pos],i=q%45,d=lessons[i],yes=k===0,[,opts,why]=question(q)
 main.querySelectorAll('.choice').forEach(b=>b.disabled=true)
 main.querySelector('.k0').classList.add('ok');if(k>0)el.classList.add('bad');main.querySelector('.reveal').hidden=true
 if(k<0){missed.push(q)}else{
 state.wrong=state.wrong.filter(x=>x!==q)
 if(yes){score++;if(!state.passed.includes(q))state.passed.push(q)

 }else{missed.push(q);state.wrong.push(q);state.passed=state.passed.filter(x=>x!==q);state.done=state.done.filter(x=>x!==i)}}
 save()
 let f=document.querySelector('#feedback')
 f.innerHTML='<aside class="'+(yes?'ok':'bad')+'"><strong>'+(yes?'إجابة صحيحة · '+opts[0]:k<0?'للمراجعة دون نقطة · '+opts[0]:'الصحيح هو '+opts[0])+'</strong><br>'+why+'</aside><details><summary>راجع الشرح</summary><p>'+d[3]+'</p>'+lessonGuide(i)+'</details>'+btn((pos+1<queue.length?'السؤال التالي':'عرض النتيجة')+' ←','advance()','green')
 f.scrollIntoView({block:'nearest'})
}
function advance(){
 if(++pos<queue.length)return ask()
 const topics=[...new Set(queue.map(q=>q%45))],i=topics[0],l=Number(lessons[i][0]),next=group(l)[group(l).indexOf(i)+1]
 for(const id of topics){
  const old=state.dates[id],wrong=missed.some(q=>q%45===id)
  if(!old||wrong||old.next<=Date.now()){
   const step=!old||wrong?0:Math.min(2,old.step+1)
   state.dates[id]={step,next:Date.now()+[1,3,7][step]*86400000}
  }
 }
 show('<article><h1>نتيجتك '+n(score)+' من '+n(queue.length)+'</h1>'+meter(score/queue.length*100)+'<div class="tools">'+(missed.length?btn('أعد الأسئلة غير المحتسبة','start(missed)','green'):'')+(topics.length===1?btn('ملخص المستوى','summary('+l+','+i+')','chip')+btn('شرح الدرس','read('+i+')')+(next===undefined?btn('اختبار المستوى','levelQuiz('+l+')'):btn('الدرس التالي','read('+next+')','green')):btn('اختبار جديد','tests()'))+'</div>'+(missed.length?'<h2>دروس للمراجعة</h2>'+rows([...new Set(missed.map(q=>q%45))]):'<aside>أجبت عن جميع الأسئلة بشكل صحيح.</aside>')+'<h2>حلول الأسئلة</h2>'+queue.map((q,j)=>{const d=question(q);return '<details><summary>'+n(j+1)+' · '+d[0]+'</summary>'+solution(d.slice(0,3))+'</details>'}).join('')+'<p>تظهر المراجعات المستحقة في الصفحة الرئيسية. ارجع غدًا لبدء المراجعة المتباعدة.</p></article>',1)
}
function route(){
 if(location.hash==='#reference')return reference()
 if(location.hash==='#final')return finalIntro()
 if(location.hash==='#backup')return backupPage()
 const map=location.hash.match(/^#map-([1-6])$/);if(map)return atlas(+map[1]);if(location.hash==='#bank')return library();if(location.hash==='#exam')return mockSetup();if(location.hash==='#lab')return lab()
 const m=location.hash.match(/^#summary-([1-6])$/)
 if(m)summary(Number(m[1]));else home()
}
window.addEventListener('hashchange',route)
route()
