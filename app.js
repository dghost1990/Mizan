const main=document.querySelector('main'),nav=document.querySelector('nav')
const n=x=>Number(x).toLocaleString('ar-SA'),all=lessons.map((_,i)=>i),group=l=>all.filter(i=>lessons[i][0]==l)
const shapes=['M12 4v16M3 7l9-3 9 3M6 20h12M4 7l-3 7q3 4 6 0L4 7M20 7l-3 7q3 4 6 0l-3-7','M3 3v18h18M8 16V9m5 7V4m5 12v-5','M2 9l10-6 10 6H2M5 12v6m5-6v6m4-6v6m5-6v6M2 21h20','M3 7h17v14H3zM3 7V5l15-3v5M21 12h-6v4h6z','M8 7a4 4 0 1 0 0 .1M1 21v-2a7 6 0 0 1 14 0v2M16 4q7 3 0 7m2 3q5 2 4 7','M12 2v10h10A10 10 0 1 1 12 2M16 2v6h6q-1-5-6-6','M3 4q5-2 9 1 4-3 9-1v16q-5-2-9 0-4-2-9 0zM12 5v15','M6 3h12v18l-6-4-6 4z']
const icon=k=>'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+shapes[k]+'"/></svg>'
const btn=(label,action,c='')=>'<button class="'+c+'" onclick="'+action+'">'+label+'</button>'
const meter=p=>'<span class="meter"><i style="width:'+p+'%"></i></span>'
let state={done:[],wrong:[],stars:[],passed:[]},queue,pos,score,study,missed,deck,tab=0
try{Object.assign(state,JSON.parse(localStorage.mizan44||'{}'))}catch{}
function save(){
 try{localStorage.mizan44=JSON.stringify(state)}catch{}
 nav.innerHTML=btn(icon(0)+'ميزان','home()','logo')+'<div class="tabs">'+['الدروس','الاختبارات','بطاقات المراجعة','المحفوظات'].map((t,i)=>btn(t,['home()','tests()','cards()','saved()'][i],tab===i?'active':'')).join('')+'</div>'+btn('أخطائي · '+n(state.wrong.length),'start(state.wrong)','chip')
}
function show(html,t=tab){tab=t;main.innerHTML=html;save();scrollTo(0,0)}
function home(){
 const count=state.done.length,next=all.find(i=>!state.done.includes(i))??0
 show(`<section class="hero"><img src="books.svg" alt=""><div class="eyebrow">مسار المذاكرة　 /　 ٦ مستويات</div><h1>معايير المحاسبة للقطاع العام</h1><p>أنجزت ${n(count)} من ٤٥ درسًا　 •　 ${n(Math.round(count/45*100))}٪ من المسار</p><div class="actions">${btn((count===45?'راجع الدروس':count?'تابع المذاكرة':'ابدأ المذاكرة')+'　←','read('+next+')')}${btn('اختبار شامل','mixed()')}</div></section><div class="row bar"><h2>مستويات المذاكرة</h2><input type="search" aria-label="البحث في الدروس" placeholder="ابحث عن موضوع أو معيار…" oninput="findLessons(this.value)"></div><div id="list"></div>`,0);findLessons('')
}
function normalize(s){return s.replace(/[أإآ]/g,'ا').replace(/[٠-٩]/g,c=>'٠١٢٣٤٥٦٧٨٩'.indexOf(c)).replace(/[ً-ْ]/g,'').trim()}
function findLessons(v){
 const palette=['5949ce efeaff','147f72 dff7ef','b06016 fff0d9','2766b5 e3efff','b93e73 ffe6f0','256976 dbf4f7']
 document.querySelector('#list').innerHTML=v.trim()?rows(all.filter(i=>normalize(lessons[i].slice(2,5).join(' ')).includes(normalize(v)))):'<div class="grid">'+levels.map((t,j)=>{
 let ids=group(j+1),c=ids.filter(i=>state.done.includes(i)).length,[fg,bg]=palette[j].split(' ')
 return `<button class="card" style="--c:#${fg};--bg:#${bg}" onclick="openLevel(${j+1})"><span class="row"><b>${icon(j)}</b><small>المستوى ٠${n(j+1)}</small><span class="arrow">←</span></span><strong>${t}</strong><span class="row"><small>${n(c)} من ${n(ids.length)} دروس</small><small>${n(Math.round(c/ids.length*100))}٪</small></span>${meter(c/ids.length*100)}</button>`
 }).join('')+'</div>'
}
function rows(ids){return ids.map(i=>btn('<span>'+lessons[i][2]+'</span><span>'+(state.wrong.some(q=>q%45===i)?'مراجعة':state.done.includes(i)?'✓':'←')+'</span>','read('+i+')','choice')).join('')||'<p>ما فيه دروس هنا حاليًا.</p>'}
function openLevel(l){show('<article>'+btn('→ المستويات','home()','chip')+'<h1>'+levels[l-1]+'</h1><div class="tools">'+btn('اختبار المستوى','levelQuiz('+l+')','green')+btn('بطاقات المراجعة','cards(group('+l+'))')+'</div>'+rows(group(l))+'</article>',0)}
function saved(){show('<article><h1>الدروس المحفوظة</h1><p>اضغط «حفظ الدرس» داخل أي درس للرجوع إليه هنا.</p>'+rows(state.stars)+'</article>',3)}
function mark(i){return btn(icon(7)+(state.stars.includes(i)?'محفوظ':'حفظ الدرس'),'toggleStar('+i+',this)',state.stars.includes(i)?'saved':'')}
function toggleStar(i,b){state.stars=state.stars.includes(i)?state.stars.filter(x=>x!==i):[i,...state.stars];b.outerHTML=mark(i);save()}
function shuffle(a){a=[...a];for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function cards(ids=all){deck=shuffle(ids);flip(0)}
function flip(j){let i=deck[j],d=lessons[i];show('<article class="flip"><div class="row"><small>بطاقة '+n(j+1)+' من '+n(deck.length)+'</small>'+mark(i)+'</div>'+meter((j+1)/deck.length*100)+'<h2>'+d[4]+'</h2>'+btn('اكشف الحل','this.hidden=true;this.nextElementSibling.hidden=false','green')+'<div hidden class="note"><strong>'+d[5]+'</strong><p>'+d[8]+'</p>'+d[3]+'</div><hr><div class="row">'+btn('السابقة','flip('+Math.max(0,j-1)+')')+btn('شرح الدرس','read('+i+')')+(j+1<deck.length?btn('التالية ←','flip('+(j+1)+')','chip'):btn('إعادة الخلط','cards(deck)','chip'))+'</div></article>',2)}
function tests(){show('<article><h1>الاختبارات والتمارين</h1><p>٩٠ سؤالًا تشمل الاختيار من متعدد والصواب والخطأ. بعد كل إجابة ستجد تفسير الحل. يكتمل الدرس عند الإجابة الصحيحة عن سؤاليه.</p><div class="tools">'+btn('اختبار شامل · ١٢ سؤالًا','mixed()','green')+btn('تمارين حسابية','practice()','chip')+btn('صح أم خطأ · ١٠ أسئلة','start(shuffle(all).slice(0,10).map(i=>i+45))')+'</div><h2>اختبر نفسك حسب المستوى</h2>'+levels.map((t,j)=>btn('<span>'+t+'</span><span>'+n(group(j+1).length*2)+' سؤالًا</span>','levelQuiz('+(j+1)+')','choice')).join('')+'</article>',1)}
function mixed(){start(levels.flatMap((_,j)=>{let [a,b]=shuffle(group(j+1));return [a,b+45]}))}
function levelQuiz(l){start(group(l).flatMap(i=>[i,i+45]))}
function start(ids){if(!ids.length)return show('<article><h2>ما عندك أخطاء للمراجعة</h2>'+btn('ابدأ اختبارًا','tests()','green')+'</article>',1);queue=shuffle(ids);study=false;pos=score=0;missed=[];ask()}
function read(i){queue=[i,i+45];study=true;pos=score=0;missed=[];ask()}
function ask(){
 let q=queue[pos],i=q%45,d=lessons[i],ex=examples[i],alt=q>=45
 const opts=alt?[ex[1]==='1'?'صح':'خطأ',ex[1]==='1'?'خطأ':'صح']:d.slice(5,8)
 const head=study?btn('→ '+levels[d[0]-1],'openLevel('+d[0]+')','chip')+mark(i):btn('إنهاء الاختبار','tests()')+'<small>السؤال '+n(pos+1)+' من '+n(queue.length)+'</small>'
 show(`<article><div class="row">${head}</div>${study?'<h1>'+d[2]+'</h1><div class="note"><strong>الفكرة الأساسية</strong><p>'+d[3]+'</p></div><details><summary>مثال محلول</summary><p>'+worked[i]+'</p></details><hr>':meter((pos+1)/queue.length*100)}<small>${study?'تطبيق '+n(pos+1)+' من ٢　·　':''}${alt?'صح أم خطأ؟':'اختر الإجابة الصحيحة'}</small><h2>${alt?ex[0]:d[4]}</h2>${(alt?opts.map((_,k)=>k).sort((a,b)=>opts[a]==='صح'?-1:1):shuffle([0,1,2])).map((k,j)=>btn('<b>'+'أبج'[j]+'</b>'+opts[k],'answer(this,'+k+')','choice k'+k)).join('')}<div id="feedback" aria-live="polite"></div></article>`,study?0:1)
}
function answer(el,k){
 if(el.disabled)return
 let q=queue[pos],i=q%45,d=lessons[i],yes=k===0,ex=examples[i],alt=q>=45
 main.querySelectorAll('.choice').forEach(b=>b.disabled=true)
 main.querySelector('.k0').classList.add('ok');if(!yes)el.classList.add('bad')
 state.wrong=state.wrong.filter(x=>x!==q)
 if(yes){score++;if(!state.passed.includes(q))state.passed.push(q);if(!state.done.includes(i)&&state.passed.includes(i)&&state.passed.includes(i+45))state.done.push(i)}else{missed.push(q);state.wrong.push(q);state.passed=state.passed.filter(x=>x!==q);state.done=state.done.filter(x=>x!==i)}
 save()
 const next=pos+1<queue.length?'السؤال التالي':study?(group(d[0]).includes(i+1)?'الدرس التالي':'عودة للمستوى'):'عرض النتيجة'
 let f=document.querySelector('#feedback')
 f.innerHTML='<aside class="'+(yes?'ok':'bad')+'"><strong>'+(yes?'إجابة صحيحة':'الصحيح هو '+(alt?(ex[1]==='1'?'صح':'خطأ'):d[5]))+'</strong><br>'+(alt?ex[2]:d[8])+'</aside>'+(!study?'<details><summary>شرح الدرس · '+d[2]+'</summary><p>'+d[3]+'</p>'+mark(i)+'</details>':'')+btn(next+' ←','advance()','green')+(!yes&&study?' '+btn('حاول مجددًا','ask()'):'')
 f.scrollIntoView({block:'nearest'})
}
function advance(){
 if(++pos<queue.length)return ask()
 if(study){let i=queue[0],l=lessons[i][0];return group(l).includes(i+1)?read(i+1):openLevel(l)}
 show('<article><h1>نتيجتك '+n(score)+' من '+n(queue.length)+'</h1>'+meter(score/queue.length*100)+'<div class="tools">'+btn('اختبار جديد','tests()')+(missed.length?btn('أعد أسئلة الخطأ','start(missed)','green'):'')+'</div>'+(missed.length?'<h2>دروس للمراجعة</h2>'+rows([...new Set(missed.map(q=>q%45))]):'<aside>أجبت عن جميع الأسئلة بشكل صحيح.</aside>')+'</article>',1)
}
home()
