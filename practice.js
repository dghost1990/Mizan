// Accept Arabic and Latin digits. Reject malformed groups (e.g. 1,2) instead of silently joining them.
function readAmount(raw){
 const s=normalize(raw).replace(/[۰-۹]/g,c=>'۰۱۲۳۴۵۶۷۸۹'.indexOf(c)).replace(/٫/g,'.')
 if(!/^(?:\d+|\d{1,3}([٬, \u00a0])\d{3}(?:\1\d{3})*)(?:\.\d+)?$/.test(s))return NaN
 return Number(s.replace(/[٬, \u00a0]/g,''))
}
function practice(){
 const x=10+Math.floor(Math.random()*90),y=2+Math.floor(Math.random()*7)
 const cases=[
 ['صافي الأصول','الأصول '+n(x+y)+' ألفًا والالتزامات '+n(y)+' آلاف. احسب صافي الأصول بالآلاف.',x,x+y,x+2*y,'اطرح الالتزامات من الأصول.'],
 ['الاستهلاك','تكلفة آلة '+n(x*y+5)+' ألفًا وقيمتها المتبقية ٥ آلاف وعمرها بالسنوات '+n(y)+'. احسب القسط الثابت السنوي بالآلاف.',x,x*y,x+5,'اطرح ٥ من التكلفة ثم اقسم الناتج على العمر النافع.'],
 ['الهبوط','القيمة الدفترية '+n(x+y)+' والقيمة الاستخدامية '+n(x)+' والقيمة العادلة بعد تكاليف البيع '+n(x-2)+'. احسب خسارة الهبوط لأصل مولد للنقد.',y,y+2,x,'اطرح الأعلى من القيمة الاستخدامية وصافي البيع من القيمة الدفترية.'],
 ['حقوق الملكية','الرصيد الافتتاحي '+n(x)+' وحصتك من الفائض ١٠ والتوزيعات المستلمة '+n(y)+'. احسب رصيد الاستثمار الختامي بطريقة حقوق الملكية دون تغيّرات أخرى.',x+10-y,x+10+y,x+10,'أضف حصة الفائض واطرح التوزيعات.'],
 ['المخزون','تكلفة مخزون تجاري '+n(x+1)+' وهو جاهز للبيع وسعر البيع '+n(x+y)+' ومصاريف البيع '+n(y)+'. ما قيمة المخزون؟',x,x+1,x+y,'اطرح مصاريف البيع من سعر البيع، ثم اختر الأقل بين الناتج والتكلفة.'],
 ['العملات','على الجهة دين بقيمة '+n(x)+' وحدة أجنبية. سعر الإقفال بالريال لكل وحدة '+n(y)+'. احسب الدين بالريال.',x*y,x+y,x,'اضرب عدد الوحدات في سعر الإقفال.']]
 show('<article>'+btn('→ الرئيسية','home()')+'<h1>تمارين حسابية</h1><p>اكتب إجابتك بالأرقام ثم تحقق من خطوات الحل.</p>'+cases.map(([t,q,a,b,c,h],i)=>`<form onsubmit="checkNumber(this,event,${a})"><h3>${t}</h3><p>${q}</p><input aria-label="${t}" inputmode="numeric" required placeholder="إجابتك"> <button class="green">تحقق</button> <button type="button" class="chip" onclick="const box=this.nextElementSibling;box.hidden=false;box.textContent=box.dataset.hint||box.textContent;box.removeAttribute(&quot;class&quot;)">إظهار الحل</button><aside hidden>${h} الإجابة ${n(a)}</aside><hr></form>`).join('')+btn('مسائل بأرقام جديدة','practice()','green')+'</article>')
}
function checkNumber(f,e,a){
 e.preventDefault()
 const val=readAmount(f.querySelector('input').value)
 const box=f.querySelector('aside')
 if(!Number.isFinite(val)){box.hidden=false;box.dataset.hint??=box.textContent;box.className='bad';box.textContent='تحقق من كتابة العدد. مثال صحيح ١٬٢٥٠ أو 1250.';return}
 box.hidden=false
 box.className=Number(val)===a?'ok':'bad'
 box.dataset.hint??=box.textContent
 box.textContent=(Number(val)===a?'صحيح. ':'راجع الحل. ')+box.dataset.hint
}
