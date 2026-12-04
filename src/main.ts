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
function normalizeSource(v:string){
 const raw=v.trim();if(!raw)return '';
 try{
  const u=new URL(raw);u.hash='';u.search='';
  const host=u.hostname.toLowerCase().startsWith('www.')?u.hostname.slice(4).toLowerCase():u.hostname.toLowerCase();
  if(host==='youtube.com'||host==='m.youtube.com'||host==='youtu.be'){
   const parts=u.pathname.split('/').filter(Boolean);
   const id=host==='youtu.be'?parts[0]:(parts[0]==='channel'?parts[1]:(parts[0]?.startsWith('@')?parts[0]:parts[0]));
   if(id)return 'youtube:'+id.toLowerCase();
  }
  const path=u.pathname.endsWith('/')?u.pathname.slice(0,-1):u.pathname;
  return host+path.toLowerCase();
 }catch{return raw.toLowerCase()}
}
const isDuplicate=(candidate:Lead)=>leads.some(x=>x.id===candidate.id||(candidate.source&&normalizeSource(x.source)===normalizeSource(candidate.source)));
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
 <header><div class="brand">AG <span>AZINGRAPHIC</span></div><div class="tag">GLOBAL CLIENT HUNTER · v0.7</div></header>
 <main>
  <section class="hero"><p class="eyebrow">CLIENT DISCOVERY WORKSPACE</p><h1>فرصت‌های کاری،<br><b>در سراسر جهان</b></h1>
   <p>فرصت‌های تدوین و طراحی را در منابع عمومی جستجو کن، سرنخ‌های مناسب را ثبت کن و پیگیری‌ها را مدیریت کن.</p>
   <div class="searches"><a target="_blank" rel="noopener noreferrer" href="https://www.youtube.com/results?search_query=looking+for+video+editor">فرصت‌های تدوین در YouTube ↗</a><a target="_blank" rel="noopener noreferrer" href="https://www.google.com/search?q=video+editing+agency+freelance+editor+contact">آژانس‌های تدوین ↗</a></div>
  </section>
  <section class="stats"><div><strong>${leads.length}</strong><span>کل سرنخ‌ها</span></div><div><strong>${leads.filter(x=>x.status==='پیگیری').length}</strong><span>در حال پیگیری</span></div><div><strong>${followDue}</strong><span>موعد پیگیری</span></div></section>
  <section class="panel"><div class="section-head"><div><p class="eyebrow">YOUTUBE DISCOVERY</p><h2>جستجوی کانال‌های یوتیوب</h2></div><span class="status">API</span></div>
   <p class="hint">با کلید رسمی YouTube Data API، کانال‌ها را بر اساس عبارت و کشور جستجو کن. نتایج را با شاخص تناسب بررسی کن و موارد مناسب را به فهرست سرنخ‌ها اضافه کن. این شاخص فقط برای اولویت‌بندی اولیه است و قصد خرید را اثبات نمی‌کند.</p>
   <div class="discover"><input id="yt-key" type="password" autocomplete="off" placeholder="کلید YouTube Data API v3 (فقط روی همین دستگاه ذخیره می‌شود)"/>
    <input id="discovery-query" placeholder="مثلاً: business podcast, video creator, education channel"/>
    <div class="quick-search"><button type="button" data-query="looking for freelance video editor">درخواست تدوینگر</button><button type="button" data-query="business podcast weekly episodes">پادکست‌های تجاری</button><button type="button" data-query="education channel online courses">آموزشی‌ها</button><button type="button" data-query="YouTube creator business contact">تولیدکنندگان محتوا</button><button type="button" data-query="video production agency contact">آژانس‌ها</button></div>
    <div class="filter-row"><select id="yt-region"><option value="">همه کشورها</option><option value="US">United States</option><option value="GB">United Kingdom</option><option value="CA">Canada</option><option value="AU">Australia</option><option value="DE">Germany</option><option value="NL">Netherlands</option></select><select id="yt-order"><option value="relevance">مرتبط‌ترین</option><option value="date">جدیدترین فعالیت جستجو</option><option value="videoCount">بیشترین ویدئو</option></select></div>
    <button id="yt-search">جستجوی کانال‌ها</button><div id="yt-message" class="hint" role="status"></div><div id="yt-results"></div>
   </div>
   <p class="hint">کلید API را در Google Cloud محدود به YouTube Data API v3 کن. کلید در فضای محلی همین دستگاه می‌ماند؛ آن را در دستگاه مشترک وارد نکن.</p>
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
  <section class="panel"><div class="section-head"><div><p class="eyebrow">SAVED LEADS</p><h2>مدیریت سرنخ‌ها</h2></div><div class="backup-actions"><button id="export" class="secondary">خروجی CSV</button><button id="backup-export" class="secondary">پشتیبان JSON</button><button id="backup-import" class="secondary">بازیابی پشتیبان</button><input id="backup-file" type="file" accept="application/json,.json" hidden/></div></div>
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
 document.querySelector<HTMLButtonElement>('#backup-export')!.onclick=exportBackup;
 document.querySelector<HTMLButtonElement>('#backup-import')!.onclick=()=>document.querySelector<HTMLInputElement>('#backup-file')!.click();
 document.querySelector<HTMLInputElement>('#backup-file')!.onchange=importBackup;
 document.querySelector<HTMLInputElement>('#filter')!.oninput=drawList;
 document.querySelector<HTMLSelectElement>('#status-filter')!.onchange=drawList;
 document.querySelector<HTMLSelectElement>('#sort')!.onchange=drawList;
 const q=document.querySelector<HTMLInputElement>('#discovery-query')!;
 const keyInput=document.querySelector<HTMLInputElement>('#yt-key')!;
 keyInput.value=localStorage.getItem('azin-yt-api-key')||'';
 keyInput.onchange=()=>localStorage.setItem('azin-yt-api-key',keyInput.value.trim());
 document.querySelector<HTMLButtonElement>('#yt-search')!.onclick=()=>searchYouTube();
 document.querySelectorAll<HTMLButtonElement>('[data-query]').forEach(b=>b.onclick=()=>{q.value=b.dataset.query||'';q.focus()});
 drawList();
}

type YtChannel={id:string;title:string;description:string;customUrl?:string;publishedAt?:string;country?:string;uploads?:number;views?:string;subs?:string;videoId?:string;score?:number;signals?:string[]};
function scoreChannel(x:YtChannel){
 const text=(x.title+' '+x.description).toLowerCase();
 const groups:[string,string[]][]=[['محتوای آموزشی/تجاری',['business','podcast','education','course','marketing','agency','entrepreneur','interview','company','startup']],['نشانه نیاز به تولید محتوا',['weekly','every week','episodes','episode','series','new videos','content']],['ارتباط با تدوین/ویدئو',['video','youtube','creator','production','filmmaker','media']]];
 const signals:string[]=[];let score=20;
 for(const [label,words] of groups){if(words.some(w=>text.includes(w))){score+=20;signals.push(label)}}
 const subs=Number(x.subs||0);if(subs>=100000) {score+=20;signals.push('مخاطب گسترده')} else if(subs>=10000){score+=12;signals.push('مخاطب متوسط')} else if(subs>=1000){score+=6;signals.push('کانال در حال رشد')}
 const videos=x.uploads||0;if(videos>=100){score+=10;signals.push('آرشیو محتوای فعال')}else if(videos>=20){score+=5;signals.push('دارای آرشیو ویدئو')}
 return {score:Math.min(100,score),signals};
}
async function searchYouTube(){
 const key=(document.querySelector<HTMLInputElement>('#yt-key')?.value||'').trim();
 const query=(document.querySelector<HTMLInputElement>('#discovery-query')?.value||'').trim();
 const msg=document.querySelector<HTMLDivElement>('#yt-message')!;
 const host=document.querySelector<HTMLDivElement>('#yt-results')!;
 if(!key){msg.textContent='ابتدا کلید YouTube Data API v3 را وارد کن.';return}
 if(!query){msg.textContent='عبارت جستجو را وارد کن.';return}
 localStorage.setItem('azin-yt-api-key',key);
 const region=(document.querySelector<HTMLSelectElement>('#yt-region')?.value||'');
 const order=(document.querySelector<HTMLSelectElement>('#yt-order')?.value||'relevance');
 const btn=document.querySelector<HTMLButtonElement>('#yt-search')!;
 btn.disabled=true;msg.textContent='در حال دریافت نتایج از YouTube…';host.innerHTML='';
 try{
  const p=new URLSearchParams({part:'snippet',type:'channel',q:query,maxResults:'25',order,key});
  if(region)p.set('regionCode',region);
  const response=await fetch('https://www.googleapis.com/youtube/v3/search?'+p.toString());
  const data=await response.json() as {error?:{message?:string;errors?:{reason?:string}[]};items?:{id:{channelId:string};snippet:{title:string;description:string;publishedAt:string;channelTitle:string;thumbnails?:{default?:{url:string}}}}[]};
  if(!response.ok)throw new Error(data.error?.message||'خطا در ارتباط با YouTube API');
  const ids=[...new Set((data.items||[]).map(x=>x.id.channelId).filter(Boolean))];
  if(!ids.length){msg.textContent='نتیجه‌ای برای این عبارت پیدا نشد.';return}
  const cp=new URLSearchParams({part:'snippet,statistics,contentDetails',id:ids.join(','),key});
  const cr=await fetch('https://www.googleapis.com/youtube/v3/channels?'+cp.toString());
  const cd=await cr.json() as {items?:{id:string;snippet:{title:string;description:string;customUrl?:string;publishedAt?:string;country?:string};statistics:{videoCount?:string;viewCount?:string;subscriberCount?:string};contentDetails?:{relatedPlaylists?:{uploads?:string}}}[];error?:{message?:string}};
  if(!cr.ok)throw new Error(cd.error?.message||'دریافت مشخصات کانال ناموفق بود');
  const found: YtChannel[]=(cd.items||[]).map(x=>{const item:YtChannel={id:x.id,title:x.snippet.title,description:x.snippet.description||'',customUrl:x.snippet.customUrl,publishedAt:x.snippet.publishedAt,country:x.snippet.country,uploads:Number(x.statistics.videoCount||0),views:x.statistics.viewCount,subs:x.statistics.subscriberCount};const rating=scoreChannel(item);item.score=rating.score;item.signals=rating.signals;return item}).sort((a,b)=>(b.score||0)-(a.score||0));
  msg.textContent=found.length+' کانال دریافت شد؛ مرتب‌سازی بر اساس شاخص تناسب اولیه. این امتیاز پیش‌بینی قطعی مشتری‌بودن نیست.';
  host.innerHTML=found.map(x=>'<article class="lead"><div class="lead-top"><strong>'+esc(x.title)+'</strong><span class="status">'+(x.country?esc(x.country):'کشور نامشخص')+'</span></div><div class="meta">شاخص تناسب: '+(x.score??0)+'/100 · '+esc((x.signals||[]).join('، ')||'نشانه محدود')+'</div><p>'+esc((x.description||'').slice(0,240))+'</p><div class="meta">ویدئوها: '+(x.uploads??'—')+' · بازدید کل: '+(x.views?Number(x.views).toLocaleString('en-US'):'—')+' · مشترکان: '+(x.subs?Number(x.subs).toLocaleString('en-US'):'پنهان')+'</div><a target="_blank" rel="noopener noreferrer" href="https://www.youtube.com/channel/'+encodeURIComponent(x.id)+'">باز کردن کانال ↗</a><div class="actions"><button data-add-channel="'+esc(x.id)+'">افزودن به سرنخ‌ها</button></div></article>').join('');
  host.querySelectorAll<HTMLButtonElement>('[data-add-channel]').forEach(b=>b.onclick=()=>{const x=found.find(y=>y.id===b.dataset.addChannel);if(!x)return;const candidate:Lead={id:crypto.randomUUID(),name:x.title,company:x.title,country:x.country||'',email:'',source:'https://www.youtube.com/channel/'+x.id,category:'کانال یوتیوب',platform:'YouTube',status:'جدید',followUp:'',notes:'آمار عمومی کانال — ویدئوها: '+(x.uploads??'نامشخص')+'؛ بازدید کل: '+(x.views||'نامشخص')+'؛ مشترکان: '+(x.subs||'پنهان')+'؛ شاخص تناسب: '+(x.score??0)+'/100؛ نشانه‌ها: '+(x.signals||[]).join('، ')+'؛ توضیحات: '+x.description.slice(0,700),addedAt:new Date().toISOString().slice(0,10)};if(isDuplicate(candidate)){msg.textContent='این کانال قبلاً ثبت شده است.';return}leads.unshift(candidate);localStorage.setItem(KEY,JSON.stringify(leads));msg.textContent='کانال به فهرست سرنخ‌ها اضافه شد.';render();}); 
 }catch(e){msg.textContent='خطا: '+(e instanceof Error?e.message:'درخواست ناموفق بود')+'. کلید و محدودیت API را بررسی کن.'}
 finally{btn.disabled=false}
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

function exportBackup(){
 const payload={format:'azin-client-hunter-backup',version:1,exportedAt:new Date().toISOString(),leads};
 const blob=new Blob([JSON.stringify(payload,null,2)],{type:'application/json;charset=utf-8'});
 const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='azin-client-hunter-backup.json';a.click();URL.revokeObjectURL(a.href);
}
async function importBackup(e:Event){
 const input=e.target as HTMLInputElement;const file=input.files?.[0];if(!file)return;
 try{
  const raw=JSON.parse(await file.text()) as {format?:string;leads?:unknown};
  if(raw.format!=='azin-client-hunter-backup'||!Array.isArray(raw.leads))throw new Error('ساختار فایل پشتیبان معتبر نیست.');
  const valid=(raw.leads as unknown[]).filter((v):v is Lead=>!!v&&typeof v==='object'&&typeof (v as Lead).id==='string'&&typeof (v as Lead).name==='string'&&typeof (v as Lead).source==='string'&&statuses.includes((v as Lead).status));
  if(!valid.length)throw new Error('هیچ سرنخ معتبر و قابل بازیابی در فایل پیدا نشد.');
  if(!confirm(valid.length+' سرنخ معتبر پیدا شد. موارد جدید اضافه و موارد دارای شناسه یا منبع تکراری رد شوند؟'))return;
  const keys=new Set(leads.flatMap(x=>[x.id,x.source].filter(Boolean)));
  let added=0;
  for(const item of valid){if(keys.has(item.id)||(item.source&&keys.has(item.source)))continue;leads.push({...item,category:item.category||'نامشخص',platform:item.platform||'نامشخص',addedAt:item.addedAt||new Date().toISOString().slice(0,10)});keys.add(item.id);if(item.source)keys.add(item.source);added++}
  localStorage.setItem(KEY,JSON.stringify(leads));alert(added+' سرنخ بازیابی شد. موارد تکراری نادیده گرفته شدند.');render();
 }catch(err){alert('بازیابی انجام نشد: '+(err instanceof Error?err.message:'فایل نامعتبر است'))}
 finally{input.value=''}
}

function exportCsv(){
 const cols:(keyof Lead)[]=['name','company','country','email','source','category','platform','status','followUp','notes','addedAt'];
 const labels=['Name','Company','Country','Public email','Source URL','Category','Platform','Status','Follow-up','Notes','Date added'];
 const csv=[labels.join(','),...leads.map(x=>cols.map(k=>'"'+String(x[k]||'').replace(/"/g,'""')+'"').join(','))].join('\r\n');
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\uFEFF'+csv],{type:'text/csv;charset=utf-8'}));a.download='azin-client-hunter-leads.csv';a.click();URL.revokeObjectURL(a.href);
}
render();
if('serviceWorker'in navigator&&import.meta.env.PROD)window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));
