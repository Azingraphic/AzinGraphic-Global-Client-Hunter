import './style.css';

type Client = {
  id: string; name: string; company: string; country: string;
  email: string; source: string; status: string; followUp: string; notes: string;
};

const KEY = 'azin-client-hunter-v1';
const read = (): Client[] => {
  try { return JSON.parse(localStorage.getItem(KEY) || '[]') as Client[]; }
  catch { return []; }
};
let clients = read();
const app = document.querySelector<HTMLDivElement>('#app')!;

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]!));
}
function save() { localStorage.setItem(KEY, JSON.stringify(clients)); render(); }
function render() {
  app.innerHTML = `
    <header><div class="brand">AG <span>AZINGRAPHIC</span></div><div class="tag">GLOBAL CLIENT HUNTER · v0.1</div></header>
    <main>
      <section class="hero"><p class="eyebrow">CLIENT DISCOVERY WORKSPACE</p><h1>فرصت‌های کاری،<br><b>در سراسر جهان</b></h1>
        <p>کانال‌ها و شرکت‌های مناسب تدوین و طراحی را پیدا کن، پیگیری کن و فرصت‌ها را از دست نده.</p>
        <div class="searches">
          <a target="_blank" rel="noreferrer" href="https://www.youtube.com/results?search_query=looking+for+video+editor">جستجوی فرصت در YouTube ↗</a>
          <a target="_blank" rel="noreferrer" href="https://www.google.com/search?q=hiring+video+editor+freelance">جستجوی وب ↗</a>
        </div>
      </section>
      <section class="stats"><div><strong>${clients.length}</strong><span>کل مخاطبان</span></div><div><strong>${clients.filter(c=>c.status==='پیگیری').length}</strong><span>در حال پیگیری</span></div><div><strong>${clients.filter(c=>c.status==='مشتری').length}</strong><span>مشتری</span></div></section>
      <section class="panel"><div class="section-head"><div><p class="eyebrow">YOUR PIPELINE</p><h2>افزودن مخاطب جدید</h2></div></div>
        <form id="client-form">
          <input name="name" placeholder="نام شخص یا کانال *" required />
          <input name="company" placeholder="شرکت / کانال" />
          <input name="country" placeholder="کشور" />
          <input name="email" type="email" placeholder="ایمیل تماس" />
          <input name="source" placeholder="لینک منبع یا وب‌سایت" />
          <select name="status"><option>جدید</option><option>پیگیری</option><option>تماس گرفته شد</option><option>پاسخ داده</option><option>مشتری</option><option>رد شده</option></select>
          <input name="followUp" type="date" aria-label="تاریخ پیگیری" />
          <textarea name="notes" placeholder="یادداشت و نیاز احتمالی"></textarea>
          <button type="submit">+ ذخیره مخاطب</button>
        </form>
      </section>
      <section class="panel"><div class="section-head"><div><p class="eyebrow">SAVED LEADS</p><h2>فهرست مخاطبان</h2></div><button id="export" class="secondary">خروجی CSV</button></div>
        <input id="filter" class="filter" placeholder="جستجو در نام، شرکت، کشور یا ایمیل..." />
        <div id="list"></div>
      </section>
      <footer>© AzinGraphic · تمامی حقوق محفوظ است</footer>
    </main>`;
  const form = document.querySelector<HTMLFormElement>('#client-form')!;
  form.onsubmit = e => {
    e.preventDefault(); const d = new FormData(form);
    clients.unshift({ id: crypto.randomUUID(), name: String(d.get('name')||''), company: String(d.get('company')||''), country: String(d.get('country')||''), email: String(d.get('email')||''), source: String(d.get('source')||''), status: String(d.get('status')||'جدید'), followUp: String(d.get('followUp')||''), notes: String(d.get('notes')||'') });
    save();
  };
  document.querySelector<HTMLButtonElement>('#export')!.onclick = exportCsv;
  document.querySelector<HTMLInputElement>('#filter')!.oninput = e => drawList((e.target as HTMLInputElement).value);
  drawList('');
}
function drawList(query: string) {
  const host = document.querySelector<HTMLDivElement>('#list')!;
  const q = query.trim().toLowerCase();
  const rows = clients.filter(c => [c.name,c.company,c.country,c.email].join(' ').toLowerCase().includes(q));
  host.innerHTML = rows.length ? rows.map(c => `<article class="lead"><div class="lead-top"><strong>${escapeHtml(c.name)}</strong><span class="status">${escapeHtml(c.status)}</span></div><p>${escapeHtml([c.company,c.country].filter(Boolean).join(' · '))}</p>${c.email ? `<a href="mailto:${encodeURIComponent(c.email)}">${escapeHtml(c.email)}</a>` : ''}${c.followUp ? `<small>پیگیری: ${escapeHtml(c.followUp)}</small>` : ''}${c.notes ? `<p class="notes">${escapeHtml(c.notes)}</p>` : ''}<div class="actions"><button data-status="${c.id}">تغییر وضعیت</button><button data-delete="${c.id}" class="danger">حذف</button></div></article>`).join('') : '<p class="empty">هنوز مخاطبی ثبت نشده است.</p>';
  host.querySelectorAll<HTMLButtonElement>('[data-delete]').forEach(b => b.onclick = () => { clients = clients.filter(c=>c.id!==b.dataset.delete); save(); });
  host.querySelectorAll<HTMLButtonElement>('[data-status]').forEach(b => b.onclick = () => { const c=clients.find(x=>x.id===b.dataset.status); if(!c)return; const states=['جدید','پیگیری','تماس گرفته شد','پاسخ داده','مشتری','رد شده']; c.status=states[(states.indexOf(c.status)+1)%states.length]; save(); });
}
function exportCsv() {
  const cols: (keyof Client)[]=['name','company','country','email','source','status','followUp','notes'];
  const csv=[cols.join(','),...clients.map(c=>cols.map(k=>'"'+String(c[k]||'').replace(/"/g,'""')+'"').join(','))].join('\r\n');
  const a=document.createElement('a'); a.href=URL.createObjectURL(new Blob(['\uFEFF'+csv],{type:'text/csv;charset=utf-8'})); a.download='azin-client-leads.csv'; a.click(); URL.revokeObjectURL(a.href);
}
render();
if ('serviceWorker' in navigator && import.meta.env.PROD) window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));
