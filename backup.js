// Only accept the numeric references used by the built-in question banks.
function validateProgress(data){
 const assert=b=>{if(!b)throw Error('invalid backup')}
 const obj=v=>v&&typeof v==='object'&&!Array.isArray(v)
 const index=(v,length)=>Number.isInteger(v)&&v>=0&&v<length
 const list=(a,length)=>Array.isArray(a)&&a.every(v=>index(v,length))&&new Set(a).size===a.length
 function map(o,limit,check){
  assert(obj(o))
  for(const [key,v] of Object.entries(o)){assert(String(+key)===key&&index(+key,limit));check(v,+key)}
 }
 assert(data?.format==='mizan-study-1'&&obj(data.progress))
 const p=data.progress
 assert(list(p.stars,45)&&list(p.passed,450)&&list(p.wrong,450)&&!p.passed.some(q=>p.wrong.includes(q)))
 map(p.original,45,(answers,i)=>map(answers,keys[i].length,v=>assert(['ا','ب','ج','د','?'].includes(v))))
 map(p.applied,45,v=>assert(typeof v==='boolean'))
 map(p.dates,45,v=>assert(obj(v)&&index(v.step,3)&&Number.isSafeInteger(v.next)&&v.next>=0))
 const clean={version:2,done:[],examMiss:{},stars:p.stars,passed:p.passed,wrong:p.wrong,dates:p.dates,original:p.original,applied:p.applied}
 if(p.last!==undefined&&index(p.last,45))clean.last=p.last
 if(index(p.lastPart,5))clean.lastPart=p.lastPart
 if(typeof p.examDate==='string'&&/^\d{4}-\d\d-\d\d$/.test(p.examDate))clean.examDate=p.examDate
 clean.large=p.large===true;clean.night=p.night===true
 if(obj(p.history)){
  clean.history={}
  for(const [k,x] of Object.entries(p.history)){
   assert(/^\d{4}-\d{1,2}-\d{1,2}$/.test(k)&&index(x.tries,1e8)&&index(x.right,x.tries+1))
   clean.history[k]={tries:x.tries,right:x.right}
  }
 }
 if(p.notes){map(p.notes,45,v=>assert(typeof v==='string'&&v.length<=6000));clean.notes=p.notes}
 if(p.day&&p.day.key===today()&&list(p.day.done,3)&&list(p.day.answers,450)&&list(p.day.cards,45))clean.day=p.day
 function items(a){
  assert(Array.isArray(a)&&a.length>0&&a.length<=450)
  const result=a.map(x=>{
   assert(obj(x)&&index(x.i,45))
   const y={i:x.i,correct:0}
   if(x.final===true)y.final=true
   else if(x.factor!==undefined){
    assert(index(x.factor-1,10)&&Number.isInteger(x.factor)&&index(x.step,scenario(x.i,1).steps.length)&&index(x.skip,4))
    Object.assign(y,{factor:x.factor,step:x.step,skip:x.skip})
   }else if(x.q!==undefined){assert(index(x.q,450)&&x.q%45===x.i);y.q=x.q}
   else{assert(index(x.j,keys[x.i].length));y.j=x.j;refreshKey(y)}
   const size=examData(y)[1].length
   if(x.order!==undefined){assert(list(x.order,size)&&x.order.length===size);y.order=x.order}
   else y.order=Array.from({length:size},(_,k)=>k)
   if(x.pick!==undefined){assert(index(x.pick,size));y.pick=x.pick}
   if(x.flag===true)y.flag=true
      if(x.revealed===true)y.revealed=true
   return y
  })
  if(result.some(x=>x.final))assert(result.length===45&&result.every(x=>x.final)&&list(result.map(x=>x.i),45))
  return result
 }
 if(p.report){clean.report=items(p.report);clean.examMiss=missedTopics(clean.report)}
 if(p.finalResult){clean.finalResult=items(p.finalResult);assert(clean.finalResult[0].final)}
 if(p.pending){
  const a=items(p.pending.items)
  assert(index(p.pending.index,a.length)&&Number.isSafeInteger(p.pending.end)&&p.pending.end>0)
  clean.pending={items:a,index:p.pending.index,end:p.pending.end}
 }
 return clean
}
function missedTopics(items){
 const errors={}
 for(const x of items){refreshKey(x);if(x.revealed||x.pick!==x.correct)errors[x.i]=true}
 return errors
}
function backupPage(){
 show('<article>'+btn('→ الرئيسية','home()','chip')+'<h1>نقل التقدم وحمايته</h1><p>تُحفظ البيانات في هذا المتصفح. نزّل نسخة قبل تغيير الجهاز أو مسح بيانات التصفح. انقل الملف للجهاز الآخر ثم افتحه هنا.</p><aside>تشمل النسخة الإجابات والأخطاء والمحفوظات ومواعيد المراجعة وآخر تقرير والاختبار النهائي وأي اختبار جارٍ. يستمر وقت الاختبار أثناء النقل.</aside><div class="tools">'+btn('تنزيل نسخة JSON','downloadProgress()','green')+btn('استعادة ما قبل آخر استيراد','previewBackup(localStorage.getItem(&quot;mizanPrevious&quot;))','chip')+'</div><label>استيراد ملف التقدم<input type="file" accept=".json,application/json" onchange="readBackup(this)"></label><div id="importStatus" role="status"></div></article>',3)
 candidate=null
}
function snapshot(){return JSON.stringify({format:'mizan-study-1',savedAt:Date.now(),progress:state})}
function downloadProgress(){
 const url=URL.createObjectURL(new Blob([snapshot()],{type:'application/json'}))
 const a=document.createElement('a');a.href=url;a.download='Mizan-'+new Date().toISOString().slice(0,10)+'.json';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),3000)
}
let candidate=null
async function readBackup(input){
 candidate=null
 const file=input.files[0],status=document.getElementById('importStatus')
 status.textContent=''
 if(!file)return
 try{
  if(file.size>1000000)throw Error()
  const raw=await file.text()
  if(input.isConnected&&file===input.files[0])previewBackup(raw)
 }catch{status.textContent='تعذرت قراءة النسخة. استخدم ملف ميزان أصغر من ميغابايت.'}
}
function previewBackup(raw){
 const el=document.getElementById('importStatus')
 candidate=null
 if(!raw){el.textContent='لا توجد نسخة سابقة على هذا الجهاز.';return}
 try{
  const p=validateProgress(JSON.parse(raw))
  candidate=p
  el.innerHTML='<h3>معاينة قبل الاستعادة</h3><p>تدريبات صحيحة '+n(p.passed.length)+' · أخطاء تدريب '+n(p.wrong.length)+' · دروس محفوظة '+n(p.stars.length)+' · حالات ناجحة '+n(Object.values(p.applied).filter(Boolean).length)+'</p><p>سيحل الملف محل تقدمك الحالي بما فيه الاختبار الجاري. ستُحفظ نسخة محلية واحدة قبل الاستبدال.</p>'+btn('تأكيد الاستبدال','restoreProgress()','green')+' '+btn('إلغاء','backupPage()')
 }catch{el.textContent='الملف غير صالح أو بنسخة غير مدعومة. تقدمك لم يتغير.'}
}
function restoreProgress(){
 if(!candidate)return
 try{
  localStorage.setItem('mizanPrevious',snapshot())
  localStorage.setItem('mizan44',JSON.stringify(candidate))
 }catch{document.getElementById('importStatus').textContent='تعذّر الحفظ. تحقق من المساحة وسماح المتصفح بالتخزين.';return}
 state=candidate;candidate=null;exam=state.pending;home()
 main.insertAdjacentHTML('afterbegin','<aside role="status">تمت استعادة التقدم. ستجد النتائج في الاختبارات.</aside>')
}
