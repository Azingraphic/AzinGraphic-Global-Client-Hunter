import './style.css';

type Status = 'جدید'|'پیگیری'|'تماس گرفته شد'|'پاسخ داده'|'مشتری'|'رد شده';
type Lead = {
 id:string; name:string; company:string; country:string; email:string; source:string;
 category:string; platform:string; status:Status; followUp:string; notes:string; addedAt:string;
};
const KEY='azin-client-hunter-v1';
const statuses:Status[]=['جدید','پیگیری','تماس گرفته شد','پاسخ داده','مشتری','رد شده'];
const read=():Lead[]=>{try{return JSON.parse(localStorage.getItem(KEY)||'[]') as Lead[]}catch{return[]}};
let leads=read().map(x=>({...x,category:x.category||'نامشخص',platform:x.platform||'نامشخص',addedAt:x.addedAt||new Date().toISOString().slice(0,10)}));
let editingId:string|null=null;
const app=document.querySelector<HTMLDivElement>('#app')!;
const esc=(v:string)=>v.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]!));
const safeUrl=(v:string)=>{try{const u=new URL(v);return ['http:','https:'].includes(u.protocol)?u.href:''}catch{return ''}};
function persist(){localStorage.setItem(KEY,JSON.stringify(leads));render()}
function searchLinks(){
 const q=(document.querySelector<HTMLInputElement>('#discovery-query')?.value||'').trim()||'looking for freelance video editor';
 const enc=encodeURIComponent(q);
 const targets=[
  ['YouTube','https://www.youtube.com/results?search_query='+enc],
  ['Google Web','https://www.google.com/search?q='+enc],
  ['Google News','https://www.google.com/search?tbm=nws&q='+enc]
 ];
 return targets.map(([n,u])=>'<a target="_blank" rel="noopener noreferrer" href="'+u+'">'+n+' ↗</a>').join('');
}
function render(){
 const followDue=leads.filter(x=>x.followUp&&x.followUp<=new Date().toISOString().slice(0,10)&&x.status!=='مشتری'&&x.status!=='رد شده').length;
 app.innerHTML=`
 <header><div class="brand">AG <span>AZINGRAPHIC</span></div><div class="tag">GLOBAL CLIENT HUNTER · v0.3</div></header>
 <main>
  <section class="hero"><p class="eyebrow">CLIENT DISCOVERY WORKSPACE</p><h1>فرصت‌های کاری،<br><b>در سراسر جهان</b></h1>
   <p>فرصت‌های تدوین و طراحی را در منابع عمومی جستجو کن، سرنخ‌های مناسب را ثبت کن و پیگیری‌ها را مدیریت کن.</p>
   <div class="searches"><a target="_blank" rel="noopener noreferrer" href="https://www.youtube.com/results?search_query=looking+for+video+editor">فرصت‌های تدوین در YouTube ↗</a><a target="_blank" rel="noopener noreferrer" href="https://www.google.com/search?q=video+editing+agency+freelance+editor+contact">آژانس‌های تدوین ↗</a></div>
  </section>
  <section class="stats"><div><strong>${leads.length}</strong><span>کل سرنخ‌ها</span></div><div><strong>${leads.filter(x=>x.status==='پیگیری').length}</strong><span>در حال پیگیری</span></div><div><strong>${followDue}</strong><span>موعد پیگیری</span></div></section>
  <section class="panel"><div class="section-head"><div><p class="eyebrow">DISCOVER</p><h2>جستجوی فرصت‌های جدید</h2></div></div>
   <p class="hint">عبارت موردنظر را بنویس؛ جستجو در منابع عمومی باز می‌شود. پس از بررسی، اطلاعات تماس عمومی را در فرم پایین ذخیره کن.</p>
   <div class="discover"><input id="discovery-query" placeholder="مثلاً: YouTube creator hiring short form video editor" /><div id="search-links" class="searches"></div></div>
   <div class="quick-search"><button data-query="looking for short form video editor">تدوین ویدئوی کوتاه</button><button data-query="YouTube channel looking for video editor">کانال‌های یوتیوب</button><button data-query="freelance video editor agency contact">آژانس‌های تدوین</button><button data-query="business podcast video editor hiring">پادکست‌های تجاری</button></div>
  </section>
  <section class="panel"><div class="section-head"><div><p class="eyebrow">YOUR PIPELINE</p><h2>${editingId?'ویرایش سرنخ':'ثبت سرنخ جدید'}</h2></div></div>
   <form id="lead-form">
    <input name="name" placeholder="نام شخص یا کانال *" required maxlength="120"/>
    <input name="company" placeholder="شرکت / کانال" maxlength="120"/>
    <input name="country" placeholder="کشور" maxlength="80"/>
    <input name="email" type="email" placeholder="ایمیل تماس عمومی" maxlength="160"/>
    <input name="source" type="url" placeholder="لینک منبع (https://...)" />
    <input name="category" placeholder="نوع مشتری (مثلاً یوتیوبر، آژانس)" maxlength="80"/>
    <select name="platform"><option>YouTube</option><option>وب‌سایت</option><option>جستجوی وب</option><option>معرفی</option><option>سایر</option></select>
    <select name="status">${statuses.map(s=>'<option>'+s+'</option>').join('')}</select>
    <input name="followUp" type="date" aria-label="تاریخ پیگیری"/>
    <textarea name="notes" placeholder="نیاز احتمالی، تعداد ویدئو، زمان انتشار و یادداشت‌ها" maxlength="2000"></textarea>
    <div class="form-actions"><button type="submit">${editingId?'ذخیره تغییرات':'+ ذخیره سرنخ'}</button><button type="button" id="cancel-edit" class="secondary" ${editingId?'':'hidden'}>لغو ویرایش</button></div>
   </form>
  </section>
  <section class="panel"><div class="section-head"><div><p class="eyebrow">SAVED LEADS</p><h2>مدیریت سرنخ‌ها</h2></div><button id="export" class="secondary">خروجی CSV</button></div>
   <input id="filter" class="filter" placeholder="جستجو در نام، شرکت، کشور، ایمیل، یادداشت..."/>
   <div class="filter-row"><select id="status-filter"><option value="">همه وضعیت‌ها</option>${statuses.map(s=>'<option>'+s+'</option>').join('')}</select><select id="sort"><option value="new">جدیدترین</option><option value="follow">نزدیک‌ترین پیگیری</option><option value="name">نام</option></select></div>
   <div id="list"></div>
  </section>
  <footer><span>© AzinGraphic.com</span><small>کلیه حقوق مادی و معنوی این اپلیکیشن متعلق به AzinGraphic.com است.</small></footer>
 </main>`;
 const form=document.querySelector<HTMLFormElement>('#lead-form')!;
 if(editingId){const lead=leads.find(x=>x.id===editingId);if(lead)for(const [k,v] of Object.entries(lead)){const el=form.elements.namedItem(k) as HTMLInputElement|null;if(el)el.value=v}}
 form.onsubmit=e=>{e.preventDefault();const d=new FormData(form);const value={name:String(d.get('name')||'').trim(),company:String(d.get('company')||'').trim(),country:String(d.get('country')||'').trim(),email:String(d.get('email')||'').trim(),source:String(d.get('source')||'').trim(),category:String(d.get('category')||'').trim(),platform:String(d.get('platform')||''),status:String(d.get('status')||'جدید') as Status,followUp:String(d.get('followUp')||''),notes:String(d.get('notes')||'').trim()};
  if(editingId){leads=leads.map(x=>x.id===editingId?{...x,...value}:x);editingId=null}else leads.unshift({id:crypto.randomUUID(),...value,addedAt:new Date().toISOString().slice(0,10)});
  persist();
 };
 document.querySelector<HTMLButtonElement>('#cancel-edit')!.onclick=()=>{editingId=null;render()};
 document.querySelector<HTMLButtonElement>('#export')!.onclick=exportCsv;
 document.querySelector<HTMLInputElement>('#filter')!.oninput=drawList;
 document.querySelector<HTMLSelectElement>('#status-filter')!.onchange=drawList;
 document.querySelector<HTMLSelectElement>('#sort')!.onchange=drawList;
 const q=document.querySelector<HTMLInputElement>('#discovery-query')!;
 const links=document.querySelector<HTMLDivElement>('#search-links')!;
 const updateLinks=()=>links.innerHTML=searchLinks();
 q.addEventListener('input',updateLinks);updateLinks();
 document.querySelectorAll<HTMLButtonElement>('[data-query]').forEach(b=>b.onclick=()=>{q.value=b.dataset.query||'';updateLinks()});
 drawList();
}
function drawList(){
 const host=document.querySelector<HTMLDivElement>('#list')!;if(!host)return;
 const q=(document.querySelector<HTMLInputElement>('#filter')?.value||'').trim().toLowerCase();
 const st=document.querySelector<HTMLSelectElement>('#status-filter')?.value||'';
 const sort=document.querySelector<HTMLSelectElement>('#sort')?.value||'new';
 let rows=leads.filter(x=>[x.name,x.company,x.country,x.email,x.notes,x.category].join(' ').toLowerCase().includes(q)&&(!st||x.status===st));
 rows.sort((a,b)=>sort==='name'?a.name.localeCompare(b.name):sort==='follow'?(a.followUp||'9999').localeCompare(b.followUp||'9999'):b.addedAt.localeCompare(a.addedAt));
 host.innerHTML=rows.length?rows.map(x=>{const link=safeUrl(x.source);return `<article class="lead"><div class="lead-top"><strong>${esc(x.name)}</strong><span class="status">${esc(x.status)}</span></div><p>${esc([x.company,x.country,x.category].filter(Boolean).join(' · '))}</p><div class="meta">${esc(x.platform)} · ثبت: ${esc(x.addedAt)}${x.followUp?' · پیگیری: '+esc(x.followUp):''}</div>${x.email?'<a href="mailto:'+encodeURIComponent(x.email)+'">'+esc(x.email)+'</a>':''}${link?'<a class="source-link" href="'+esc(link)+'" target="_blank" rel="noopener noreferrer">مشاهده منبع ↗</a>':''}${x.notes?'<p class="notes">'+esc(x.notes)+'</p>':''}<div class="actions"><button data-edit="${x.id}">ویرایش</button><button data-status="${x.id}" class="secondary">تغییر وضعیت</button><button data-delete="${x.id}" class="danger">حذف</button></div></article>`}).join(''):'<p class="empty">سرنخی با این مشخصات پیدا نشد.</p>';
 host.querySelectorAll<HTMLButtonElement>('[data-delete]').forEach(b=>b.onclick=()=>{if(confirm('این سرنخ حذف شود؟')){leads=leads.filter(x=>x.id!==b.dataset.delete);persist()}});
 host.querySelectorAll<HTMLButtonElement>('[data-edit]').forEach(b=>b.onclick=()=>{editingId=b.dataset.edit||null;render();document.querySelector('#lead-form')?.scrollIntoView({behavior:'smooth',block:'start'})});
 host.querySelectorAll<HTMLButtonElement>('[data-status]').forEach(b=>b.onclick=()=>{const x=leads.find(y=>y.id===b.dataset.status);if(!x)return;x.status=statuses[(statuses.indexOf(x.status)+1)%statuses.length];persist()});
}
function exportCsv(){
 const cols:(keyof Lead)[]=['name','company','country','email','source','category','platform','status','followUp','notes','addedAt'];
 const labels=['Name','Company','Country','Public email','Source URL','Category','Platform','Status','Follow-up','Notes','Date added'];
 const csv=[labels.join(','),...leads.map(x=>cols.map(k=>'"'+String(x[k]||'').replace(/"/g,'""')+'"').join(','))].join('\r\n');
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\uFEFF'+csv],{type:'text/csv;charset=utf-8'}));a.download='azin-client-hunter-leads.csv';a.click();URL.revokeObjectURL(a.href);
}
render();
if('serviceWorker'in navigator&&import.meta.env.PROD)window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));
