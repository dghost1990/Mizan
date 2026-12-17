const pairs=[[3,7],[9,11],[13,15],[18,20],[22,26],[28,30],[32,34],[36,38],[40,42],[44,46],[48,50],[52,54],[56,58],[60,64],[67,71],[74,76],[78,82],[84,88],[90,94],[96,98],[100,104],[107,111],[113,117],[127,131],[133,135],[137,141],[143,145],[147,151],[153,155],[157,159],[162,164],[166,170],[172,174],[176,180],[182,184],[186,188],[191,193],[195,199],[201,203],[205,207],[209,211],[213,215],[217,219],[221,223],[120,124]]
let sourcePDF=location.protocol==='file:'?'../Questions%20Summary.pdf':''
function selectPDF(file){
 if(!file)return
 if(sourcePDF.startsWith('blob:'))URL.revokeObjectURL(sourcePDF)
 sourcePDF=URL.createObjectURL(file)
 bank()
}
function bank(){
 show(btn('→ الرئيسية','home()')+'<h1>أسئلة الحقيبة وحلولها</h1><p>أرقام الصفحات حسب عدّاد ملف Questions Summary.pdf. اختر الملف من جهازك مرة لكل جلسة لفتح الصفحات مباشرة. يبقى الملف على جهازك.</p><input style="max-width:100%" type="file" accept=".pdf" aria-label="ملف الأسئلة" onchange="selectPDF(this.files[0])">'+(sourcePDF?'<aside>اختر الموضوع ثم افتح الأسئلة أو الحل في تبويب جديد. إذا فتح المتصفح أول الملف، انتقل للصفحة الموضحة.</aside>':'<aside>اختر الملف لتفعيل روابط الصفحات.</aside>')+levels.map((l,j)=>'<details class="bar"><summary style="font-weight:bold;cursor:pointer">'+l+'</summary>'+group(j+1).concat(j===2?[44]:[]).map(i=>'<div class="row choice" style="display:flex;border-bottom:1px solid #ddd"><strong>'+(i===44?'٤٤ · الأصول المحتفظ بها للبيع':lessons[i][2])+'</strong><div>'+pairs[i].map((p,k)=>'<a style="color:#146452;display:inline-block;padding:8px" '+(sourcePDF?'href="'+sourcePDF+'#page='+p+'" target="_blank" rel="noopener"':'')+'>'+(k?'الحل':'الأسئلة')+' ص '+n(p)+'</a>').join('')+'</div></div>').join('')+'</details>').join(''))
}
