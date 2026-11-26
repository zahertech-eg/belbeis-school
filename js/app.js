(function(){
"use strict";
var KEY="belbeis_school_v1", AUTH="belbeis_school_auth_v1";
var D=window.SCHOOL_DEFAULT;
function clone(o){return JSON.parse(JSON.stringify(o));}
function load(){try{var s=localStorage.getItem(KEY);if(s){var o=JSON.parse(s);var d=clone(D);for(var k in d){if(o[k]===undefined)o[k]=d[k];}return o;}}catch(e){}return clone(D);}
var S=load();
function save(){try{localStorage.setItem(KEY,JSON.stringify(S));}catch(e){alert("تعذر الحفظ في المتصفح: "+e.message);}}
function esc(t){return String(t==null?"":t).replace(/[&<>"']/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c];});}
function safeUrl(u){u=String(u||"").trim();if(!u)return "";if(/^https?:\/\//i.test(u))return u;if(/^[a-z][a-z0-9+.\-]*:/i.test(u)||/^\/\//.test(u))return "";try{return encodeURI(decodeURI(u));}catch(e){return encodeURI(u);}}
function link(u,label){var s=safeUrl(u);return s?'<a class="btn" target="_blank" rel="noopener" href="'+esc(s)+'">'+esc(label||"فتح")+'</a>':'';}
function media(r){var s=safeUrl(r.url);if(s&&/\.(mp4|webm)(\?.*)?$/i.test(s))return '<video controls preload="metadata" style="width:100%;margin-top:6px" src="'+esc(s)+'"></video>';return link(r.url);}
var IC={book:'<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M8 7h7M8 11h7"/>',cap:'<path d="M2 9l10-5 10 5-10 5z"/><path d="M6 11.5V16c3 2.5 9 2.5 12 0v-4.5"/>',teach:'<circle cx="9" cy="7" r="3"/><path d="M3 20c0-3.5 2.7-6 6-6s6 2.5 6 6"/><path d="M15 5h6v7h-5"/>',build:'<path d="M3 21h18M5 21V9l7-5 7 5v12"/><path d="M9 21v-6h6v6M9 11h.01M15 11h.01"/>',star:'<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>',calc:'<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 7h8M8 12h.01M12 12h.01M16 12h.01M8 16h.01M12 16h.01M16 16h.01"/>',flask:'<path d="M9 3h6M10 3v6L4 19a2 2 0 0 0 2 3h12a2 2 0 0 0 2-3l-6-10V3"/>',code:'<path d="M8 8l-5 4 5 4M16 8l5 4-5 4M14 5l-4 14"/>',text:'<path d="M4 6h16M4 12h10M4 18h16"/>'};
function I(n,sz){return '<svg class="svg" width="'+(sz||28)+'" height="'+(sz||28)+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+IC[n]+'</svg>';}
var app=document.getElementById("app");
var SCHEMA={
 news:{label:"الأخبار",f:[["title","العنوان"],["date","التاريخ","date"],["body","النص","area"]]},
 subjects:{label:"المواد الدراسية",f:[["grade","الصف"],["name","المادة"],["teacher","المعلم"],["desc","وصف","area"]]},
 resources:{label:"المواد التعليمية",f:[["subject","اسم المادة"],["type","النوع","sel:درس,ملف,فيديو,رابط,اختبار"],["title","العنوان"],["url","رابط أو مسار ملف داخل مجلد resources (مثال: resources/lesson1.mp4)"]]},
 studentServices:{label:"خدمات الطلاب",f:[["title","الخدمة"],["desc","الوصف","area"],["link","رابط (اختياري)"]]},
 teacherServices:{label:"خدمات المعلمين",f:[["title","الخدمة"],["desc","الوصف","area"],["link","رابط (اختياري)"]]},
 departments:{label:"أقسام المدرسة",f:[["name","القسم"],["head","المسؤول"],["desc","الوصف","area"]]}
};
var PAGES=[["home","الرئيسية"],["about","عن المدرسة"],["edu","الجزء التعليمي"],["students","خدمات الطلاب"],["teachers","خدمات المعلمين"],["depts","أقسام المدرسة"],["news","الأخبار"],["contact","تواصل"],["admin","لوحة التحكم"]];
function sha(t){if(!(window.crypto&&crypto.subtle))return Promise.reject(new Error("المتصفح لا يدعم التشفير"));
 return crypto.subtle.digest("SHA-256",new TextEncoder().encode(t)).then(function(b){return Array.prototype.map.call(new Uint8Array(b),function(x){return ("0"+x.toString(16)).slice(-2);}).join("");});}
function rnd(n){var a=new Uint8Array(n);crypto.getRandomValues(a);return Array.prototype.map.call(a,function(x){return "abcdefghjkmnpqrstuvwxyz23456789"[x%31];}).join("");}
function chrome(){var s=S.settings;document.title=s.name;document.documentElement.style.setProperty("--c",s.color||"#14532d");
 document.getElementById("sname").textContent=s.name;document.getElementById("stag").textContent=s.tagline;document.getElementById("logo").textContent=(s.name||"م").charAt(0);
 var n=document.getElementById("notice");n.textContent=s.notice||"";n.style.display=s.notice?"block":"none";
 var cur=(location.hash||"#home").slice(1).split("/")[0];
 document.getElementById("nav").innerHTML=PAGES.map(function(p){return '<a href="#'+p[0]+'" class="'+(cur===p[0]?"on":"")+'">'+p[1]+'</a>';}).join("");
 document.getElementById("foot").textContent="© "+s.name+" - نسخة تجريبية";}
function cards(list,fn){return list.length?'<div class="grid">'+list.map(fn).join("")+'</div>':'<p>لا توجد عناصر بعد.</p>';}
var P={
 home:function(){var tiles=[["edu",I("book"),"الجزء التعليمي","مواد وشروحات وفيديوهات"],["students",I("cap"),"خدمات الطلاب","جداول وأنشطة وطلبات"],["teachers",I("teach"),"خدمات المعلمين","مواد ونماذج وإجراءات"],["depts",I("build"),"أقسام المدرسة","تعرّف على الأقسام"]];
  return '<section class="hero"><div class="hero-t"><span class="pill">✦ نسخة تجريبية</span><h2 class="big">'+esc(S.settings.name)+'</h2><p class="lead">'+esc(S.settings.tagline)+'</p><div class="cta"><a class="btn" href="#edu">ابدأ التعلّم</a><a class="btn ghost" href="#students">خدمات الطلاب</a></div></div><div class="hero-v" aria-hidden="true"><div class="orb o1"></div><div class="orb o2"></div><div class="chip c1">'+I("calc",18)+' رياضيات</div><div class="chip c2">'+I("flask",18)+' علوم</div><div class="chip c3">'+I("code",18)+' حاسب</div><div class="chip c4">'+I("text",18)+' لغات</div></div></section>'+
  '<div class="tiles">'+tiles.map(function(x){return '<a class="tile" href="#'+x[0]+'"><span class="ic">'+x[1]+'</span><b>'+x[2]+'</b><small>'+x[3]+'</small></a>';}).join("")+'</div>'+
  '<h2>عن المدرسة</h2><div class="card"><p>'+esc(S.settings.about)+'</p></div><h2>آخر الأخبار</h2>'+cards(S.news.slice(-3).reverse(),function(n){return '<div class="card"><span class="tag">'+esc(n.date)+'</span><h3>'+esc(n.title)+'</h3><p>'+esc(n.body)+'</p></div>';});},
 about:function(){return '<h2>عن المدرسة</h2><div class="card"><p>'+esc(S.settings.about)+'</p></div>';},
 edu:function(){var grades=[];S.subjects.forEach(function(s){if(grades.indexOf(s.grade)<0)grades.push(s.grade);});
  return '<h2>الجزء التعليمي</h2>'+(grades.length?grades.map(function(g){return '<h3 class="grade">'+esc(g)+'</h3>'+cards(S.subjects.filter(function(s){return s.grade===g;}),function(s){
   var rs=S.resources.filter(function(r){return r.subject===s.name;});
   return '<div class="card"><span class="ic">'+I("book")+'</span><h3>'+esc(s.name)+'</h3><small>'+esc(s.teacher)+'</small><p>'+esc(s.desc)+'</p>'+rs.map(function(r){return '<p><span class="tag">'+esc(r.type)+'</span>'+esc(r.title)+' '+media(r)+'</p>';}).join("")+'</div>';});}).join(""):'<p>لا توجد مواد بعد.</p>');},
 students:function(){return '<h2>خدمات الطلاب</h2>'+cards(S.studentServices,function(s){return '<div class="card"><span class="ic">'+I("star")+'</span><h3>'+esc(s.title)+'</h3><p>'+esc(s.desc)+'</p>'+link(s.link)+'</div>';});},
 teachers:function(){return '<h2>خدمات المعلمين</h2>'+cards(S.teacherServices,function(s){return '<div class="card"><span class="ic">'+I("star")+'</span><h3>'+esc(s.title)+'</h3><p>'+esc(s.desc)+'</p>'+link(s.link)+'</div>';});},
 depts:function(){return '<h2>أقسام المدرسة</h2>'+cards(S.departments,function(d){return '<div class="card"><span class="ic">'+I("build")+'</span><h3>'+esc(d.name)+'</h3>'+(d.head?'<small>'+esc(d.head)+'</small>':'')+'<p>'+esc(d.desc)+'</p></div>';});},
 news:function(){return '<h2>الأخبار</h2>'+cards(S.news.slice().reverse(),function(n){return '<div class="card"><h3>'+esc(n.title)+'</h3><small>'+esc(n.date)+'</small><p>'+esc(n.body)+'</p></div>';});},
 contact:function(){var s=S.settings;function row(l,v){return v?'<p><b>'+l+':</b> '+esc(v)+'</p>':'';}
  var any=s.address||s.phone||s.email||s.hours;return '<h2>تواصل معنا</h2><div class="card">'+row("العنوان",s.address)+row("الهاتف",s.phone)+row("البريد",s.email)+row("مواعيد العمل",s.hours)+(any?'':'<p>لم تُضف بيانات التواصل بعد.</p>')+'<p><small>هذه النسخة المحلية لا ترسل رسائل. للتواصل الإلكتروني يلزم خدمة بريد عند النشر.</small></p></div>';},
 admin:function(){return adminView();}
};
var tab="settings", editing=null, flash="";
function authed(){return sessionStorage.getItem(AUTH)==="1";}
function adminView(){
 if(!S.auth)return setupView();
 if(!authed())return loginView();
 var h='<h2>لوحة التحكم</h2>'+(flash?'<div class="msg">'+esc(flash)+'</div>':"");flash="";
 var tabs=[["settings","الإعدادات"]].concat(Object.keys(SCHEMA).map(function(k){return [k,SCHEMA[k].label];})).concat([["backup","نسخ احتياطي"],["pass","كلمة المرور"]]);
 h+='<div class="tabs">'+tabs.map(function(t){return '<button class="btn '+(tab===t[0]?"":"sec")+'" data-tab="'+t[0]+'">'+t[1]+'</button>';}).join("")+'<button class="btn red" id="logout">خروج</button></div>';
 if(tab==="settings")h+=settingsForm();else if(SCHEMA[tab])h+=collView(tab);else if(tab==="backup")h+=backupView();else h+=passView();
 return h;}
function setupView(){return '<h2>إعداد لوحة التحكم</h2><div class="box"><p>أول مرة: اختر كلمة مرور للمدير (8 أحرف أو أكثر). ستظهر لك بعدها <b>شفرة استرجاع</b> مرة واحدة فقط، احتفظ بها.</p><label>كلمة المرور</label><input type="password" id="p1" autocomplete="new-password"><label>إعادة الكتابة</label><input type="password" id="p2" autocomplete="new-password"><button class="btn" id="dosetup">إنشاء</button><div id="err" class="warn" style="display:none"></div><p><small>الحماية هنا للاستخدام المحلي فقط، ولا تمنع من يملك الملفات من قراءتها. ليست بديلاً لنظام دخول على خادم.</small></p></div>';}
function loginView(){return '<h2>دخول المدير</h2><div class="box"><label>كلمة المرور</label><input type="password" id="lp" autocomplete="current-password"><button class="btn" id="dologin">دخول</button> <a href="#admin/recover" id="rec" class="btn sec">نسيت كلمة المرور</a><div id="err" class="warn" style="display:none"></div></div>';}
function recoverView(){return '<h2>استرجاع كلمة المرور</h2><div class="box"><p>اكتب شفرة الاسترجاع التي ظهرت عند الإعداد، ثم كلمة مرور جديدة. لا يُحذف أي محتوى.</p><label>شفرة الاسترجاع</label><input id="rc"><label>كلمة مرور جديدة</label><input type="password" id="np"><button class="btn" id="dorec">تغيير</button><div id="err" class="warn" style="display:none"></div></div>';}
function settingsForm(){var s=S.settings;function f(k,l,t){return '<label>'+l+'</label>'+(t==="area"?'<textarea rows="4" data-s="'+k+'">'+esc(s[k])+'</textarea>':'<input data-s="'+k+'" '+(t==="color"?'type="color"':'')+' value="'+esc(s[k])+'">');}
 return '<div class="box">'+f("name","اسم المدرسة")+f("tagline","العنوان الفرعي")+f("about","نبذة عن المدرسة","area")+f("address","العنوان")+f("phone","الهاتف")+f("email","البريد")+f("hours","مواعيد العمل")+f("color","لون الموقع","color")+f("notice","شريط التنبيه (اتركه فارغاً لإخفائه)")+'<button class="btn" id="savesettings">حفظ الإعدادات</button></div>';}
function collView(k){var sc=SCHEMA[k],L=S[k];
 if(editing&&editing.k===k){var it=editing.i>=0?L[editing.i]:{};return '<div class="box"><h3>'+(editing.i>=0?"تعديل":"إضافة")+'</h3>'+sc.f.map(function(f){var v=esc(it[f[0]]||"");if(f[2]==="area")return '<label>'+f[1]+'</label><textarea rows="4" data-f="'+f[0]+'">'+v+'</textarea>';
  if(f[2]&&f[2].indexOf("sel:")===0)return '<label>'+f[1]+'</label><select data-f="'+f[0]+'">'+f[2].slice(4).split(",").map(function(o){return '<option'+(it[f[0]]===o?" selected":"")+'>'+o+'</option>';}).join("")+'</select>';
  return '<label>'+f[1]+'</label><input data-f="'+f[0]+'" '+(f[2]==="date"?'type="date"':'')+' value="'+v+'">';}).join("")+'<button class="btn" id="saveitem">حفظ</button> <button class="btn sec" id="cancel">إلغاء</button></div>';}
 return '<button class="btn" id="additem">+ إضافة</button><table><tr>'+sc.f.slice(0,3).map(function(f){return '<th>'+f[1]+'</th>';}).join("")+'<th>إجراءات</th></tr>'+L.map(function(it,i){return '<tr>'+sc.f.slice(0,3).map(function(f){return '<td>'+esc(it[f[0]])+'</td>';}).join("")+'<td><button class="btn sec" data-up="'+i+'">↑</button> <button class="btn sec" data-dn="'+i+'">↓</button> <button class="btn" data-ed="'+i+'">تعديل</button> <button class="btn red" data-del="'+i+'">حذف</button></td></tr>';}).join("")+'</table>';}
function backupView(){return '<div class="box"><h3>نسخة احتياطية</h3><p>التعديلات تُحفظ داخل متصفح هذا الجهاز. خذ نسخة بشكل دوري.</p><button class="btn" id="exp">تنزيل نسخة (JSON)</button><hr><label>استرجاع من نسخة</label><input type="file" id="imp" accept=".json"><hr><h3>تثبيت التعديلات داخل ملفات الموقع</h3><p>ينزّل ملف <b>data.js</b> محدّثاً. استبدل به الملف الموجود في site/js ليحمل الموقع التعديلات مع أي جهاز أو متصفح.</p><button class="btn" id="expjs">تنزيل data.js</button><hr><button class="btn red" id="reset">إرجاع المحتوى الافتراضي</button><p><small>لا يمس كلمة المرور. نزّل نسخة قبل الإرجاع.</small></p></div>';}
function passView(){return '<div class="box"><h3>تغيير كلمة المرور</h3><label>الحالية</label><input type="password" id="op"><label>الجديدة (8+)</label><input type="password" id="np"><button class="btn" id="chpass">تغيير</button><div id="err" class="warn" style="display:none"></div></div>';}
function dl(name,text,mime){var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([text],{type:mime}));a.download=name;document.body.appendChild(a);a.click();setTimeout(function(){a.remove();},500);}
function err(m){var e=document.getElementById("err");if(e){e.textContent=m;e.style.display="block";}}
function $(id){return document.getElementById(id);}
function bind(){
 if($("dosetup"))$("dosetup").onclick=function(){var a=$("p1").value,b=$("p2").value;if(a.length<8)return err("كلمة المرور أقصر من 8 أحرف");if(a!==b)return err("غير متطابقتين");
  var salt=rnd(12),code=rnd(16);Promise.all([sha(salt+a),sha(salt+code)]).then(function(h){S.auth={salt:salt,h:h[0],rh:h[1]};save();sessionStorage.setItem(AUTH,"1");
   app.innerHTML='<h2>شفرة الاسترجاع</h2><div class="box"><p>احتفظ بها في مكان آمن. لن تظهر مرة أخرى:</p><h1 dir="ltr" style="letter-spacing:3px">'+code+'</h1><button class="btn" id="cont">تم، متابعة</button></div>';$("cont").onclick=render;}).catch(function(e){err(e.message);});};
 if($("dologin"))$("dologin").onclick=function(){sha(S.auth.salt+$("lp").value).then(function(h){if(h===S.auth.h){sessionStorage.setItem(AUTH,"1");render();}else err("كلمة المرور غير صحيحة");});};
 if($("lp"))$("lp").onkeydown=function(e){if(e.key==="Enter")$("dologin").click();};
 if($("dorec"))$("dorec").onclick=function(){var np=$("np").value;if(np.length<8)return err("الجديدة أقل من 8 أحرف");sha(S.auth.salt+$("rc").value.trim().toLowerCase()).then(function(h){if(h!==S.auth.rh)return err("شفرة غير صحيحة");return sha(S.auth.salt+np).then(function(n){S.auth.h=n;save();location.hash="#admin";});});};
 if($("chpass"))$("chpass").onclick=function(){var np=$("np").value;if(np.length<8)return err("الجديدة أقل من 8 أحرف");sha(S.auth.salt+$("op").value).then(function(h){if(h!==S.auth.h)return err("الحالية غير صحيحة");return sha(S.auth.salt+np).then(function(n){S.auth.h=n;save();flash="تم تغيير كلمة المرور";tab="settings";render();});});};
 var lo=$("logout");if(lo)lo.onclick=function(){sessionStorage.removeItem(AUTH);render();};
 Array.prototype.forEach.call(document.querySelectorAll("[data-tab]"),function(b){b.onclick=function(){tab=b.getAttribute("data-tab");editing=null;render();};});
 if($("savesettings"))$("savesettings").onclick=function(){Array.prototype.forEach.call(document.querySelectorAll("[data-s]"),function(i){S.settings[i.getAttribute("data-s")]=i.value;});save();flash="تم حفظ الإعدادات";render();};
 if($("additem"))$("additem").onclick=function(){editing={k:tab,i:-1};render();};
 if($("cancel"))$("cancel").onclick=function(){editing=null;render();};
 if($("saveitem"))$("saveitem").onclick=function(){var o={};Array.prototype.forEach.call(document.querySelectorAll("[data-f]"),function(i){o[i.getAttribute("data-f")]=i.value.trim();});
  var f0=SCHEMA[tab].f[0][0];if(!o[f0]&&!o[SCHEMA[tab].f[1][0]]){alert("الحقل الأول مطلوب");return;}
  if(editing.i>=0)S[tab][editing.i]=o;else S[tab].push(o);save();editing=null;flash="تم الحفظ";render();};
 function act(attr,fn){Array.prototype.forEach.call(document.querySelectorAll("["+attr+"]"),function(b){b.onclick=function(){fn(+b.getAttribute(attr));};});}
 act("data-ed",function(i){editing={k:tab,i:i};render();});
 act("data-del",function(i){if(confirm("حذف هذا العنصر؟")){S[tab].splice(i,1);save();render();}});
 act("data-up",function(i){if(i>0){var L=S[tab],t=L[i];L[i]=L[i-1];L[i-1]=t;save();render();}});
 act("data-dn",function(i){var L=S[tab];if(i<L.length-1){var t=L[i];L[i]=L[i+1];L[i+1]=t;save();render();}});
 if($("exp"))$("exp").onclick=function(){var c=clone(S);delete c.auth;dl("school-backup-"+new Date().toISOString().slice(0,10)+".json",JSON.stringify(c,null,1),"application/json");};
 if($("expjs"))$("expjs").onclick=function(){var c=clone(S);delete c.auth;dl("data.js","window.SCHOOL_DEFAULT = "+JSON.stringify(c,null,2)+";\n","text/javascript");};
 if($("imp"))$("imp").onchange=function(){var f=this.files[0];if(!f)return;var r=new FileReader();r.onload=function(){try{var o=JSON.parse(r.result);if(!o.settings||!o.news)throw new Error("ملف غير صالح");var a=S.auth;S=o;S.auth=a;save();flash="تم الاسترجاع";tab="settings";render();}catch(e){alert("فشل: "+e.message);}};r.readAsText(f);};
 if($("reset"))$("reset").onclick=function(){if(confirm("إرجاع كل المحتوى للنموذج الافتراضي؟ (كلمة المرور تبقى)")){var a=S.auth;S=clone(D);S.auth=a;save();flash="تم الإرجاع";tab="settings";render();}};
}
var io=null;
function reveal(){var els=document.querySelectorAll("#app .card,#app .tile,#app h2,#app h3.grade,#app table");
 var calm=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches;
 if(calm||!("IntersectionObserver" in window))return;
 if(io)io.disconnect();
 io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add("in");io.unobserve(e.target);}});},{threshold:0.08});
 Array.prototype.forEach.call(els,function(el,i){el.classList.add("rv");el.style.transitionDelay=((i%4)*80)+"ms";io.observe(el);});}
function render(){chrome();var h=(location.hash||"#home").slice(1).split("/"),p=h[0];
 if(p==="admin"&&h[1]==="recover"&&S.auth){app.innerHTML=recoverView();}
 else app.innerHTML=(P[p]||P.home)();
 bind();reveal();}
window.addEventListener("hashchange",function(){editing=null;render();});
render();
})();
