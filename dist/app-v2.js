// Keep the verified restaurant WhatsApp number in international digits.
const RESTAURANT_WHATSAPP = '491781119665';
const menu = [
  {id:1, category:'rice', price:16.90, tag:'classic', image:'photo-1512058564366-18510be2db19'},
  {id:2, category:'grill', price:15.90, tag:'grilled', image:'photo-1532550907401-a500c9a57435'},
  {id:3, category:'dumplings', price:14.90, tag:'comfort', image:'photo-1563245372-f21724e3856d'},
  {id:4, category:'vegetarian', price:8.50, tag:'vegetarian', image:'photo-1601050690597-df0568f70950'},
  {id:5, category:'vegetarian', price:11.90, tag:'vegetarian', image:'photo-1547592180-85f173990554'},
  {id:6, category:'drinks', price:4.50, tag:'refreshing', image:'photo-1623065422902-30a2d299bbe4'}
];
const languages = {en:{html:'en',dir:'ltr'},ps:{html:'ps',dir:'rtl'},fa:{html:'fa-AF',dir:'rtl'}};
let lang='en', cart={}, mode='delivery', category='all';
try {
  const savedLang=localStorage.getItem('kandaharLanguage');
  if(Object.hasOwn(languages,savedLang)) lang=savedLang;
  const saved=JSON.parse(localStorage.getItem('kandaharCart')||'{}');
  for(const m of menu) if(Number.isInteger(saved?.[m.id])&&saved[m.id]>0&&saved[m.id]<=50) cart[m.id]=saved[m.id];
}catch{}
const el=id=>document.getElementById(id);
const money=v=>new Intl.NumberFormat('en-IE',{style:'currency',currency:'EUR'}).format(v);
const categories=['all','rice','grill','dumplings','vegetarian','drinks'];
const t=(key,vars={})=>(translations[lang][key]??translations.en[key]??key).replace(/\{(\w+)\}/g,(_,k)=>String(vars[k]??''));
window.kandaharTranslate=t;
const dish=m=>t('dish'+m.id);
const escapeHTML=value=>String(value).replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
const h=(key,vars)=>escapeHTML(t(key,vars));
function save(){try{localStorage.setItem('kandaharCart',JSON.stringify(cart));localStorage.setItem('kandaharLanguage',lang)}catch{}}
function total(){return menu.reduce((s,m)=>s+m.price*(cart[m.id]||0),0)}
function renderMenu(){
  el('categories').innerHTML=categories.map(c=>`<button class="chip ${category===c?'active':''}" aria-pressed="${category===c}" data-category="${c}">${h(c)}</button>`).join('');
  el('dishes').innerHTML=menu.filter(m=>category==='all'||m.category===category).map(m=>`<article class="card"><div class="dish-art"><img loading="lazy" src="https://images.unsplash.com/${m.image}?auto=format&fit=crop&w=600&q=75" alt="${h('photoAlt',{dish:dish(m)})}"><span class="badge">${h(m.tag)}</span></div><div class="card-body"><h3>${h('dish'+m.id)}</h3><p>${h('desc'+m.id)}</p><div class="price-row"><strong>${money(m.price)}</strong><button class="add" data-add="${m.id}" aria-label="${h('addDish',{dish:dish(m)})}">+ ${h('add')}</button></div></div></article>`).join('');
}
function renderCart(){
  const selected=menu.filter(m=>cart[m.id]);
  el('cartItems').innerHTML=selected.length?selected.map(m=>`<div class="cart-item"><div class="item-line"><strong>${h('dish'+m.id)}</strong><span>${money(m.price*cart[m.id])}</span></div><div class="qty"><button data-change="${m.id}" data-delta="-1" aria-label="${h('removeOne',{dish:dish(m)})}">−</button><span>${cart[m.id]}</span><button data-change="${m.id}" data-delta="1" aria-label="${h('addOne',{dish:dish(m)})}">+</button></div></div>`).join(''):`<div class="empty"><b>♧</b>${h('empty1')}<br>${h('empty2')}</div>`;
  el('total').textContent=money(total());
  el('count').textContent=Object.values(cart).reduce((s,v)=>s+v,0);
  el('checkout').disabled=!selected.length;
  save();
}
let timer;
function notify(msg){const toast=el('toast');toast.textContent=msg;toast.classList.remove('hidden');clearTimeout(timer);timer=setTimeout(()=>toast.classList.add('hidden'),2200)}
function invalidatePreview(){
  el('whatsappLink').classList.add('hidden');el('whatsappLink').removeAttribute('href');
  el('whatsappLink').removeAttribute('data-demo-order');el('whatsappLink').removeAttribute('data-demo-message');
  el('orderPreview').classList.add('hidden');
}
function setMode(next){
  if(!['delivery','pickup'].includes(next)) return;
  mode=next;
  ['delivery','pickup'].forEach(m=>{el(m).classList.toggle('active',m===mode);el(m).setAttribute('aria-pressed',m===mode)});
  el('fees').textContent=t(mode==='delivery'?'feeDelivery':'feePickup');
  el('addressFields').classList.toggle('hidden',mode==='pickup');
  const f=el('orderForm');f.elements.address.required=mode==='delivery';f.elements.city.required=mode==='delivery';
  invalidatePreview();
}
function setLanguage(next){
  if(!Object.hasOwn(languages,next)) return;
  lang=next;
  document.documentElement.lang=languages[lang].html;
  document.documentElement.dir=languages[lang].dir;
  document.title=t('title');
  el('language').value=lang;
  document.querySelectorAll('[data-i18n]').forEach(node=>node.textContent=t(node.dataset.i18n));
  for(const attr of ['alt','aria','placeholder']){
    document.querySelectorAll('[data-i18n-'+attr+']').forEach(node=>node.setAttribute(attr==='aria'?'aria-label':attr,t(node.getAttribute('data-i18n-'+attr))));
  }
  el('toast').classList.add('hidden');
  renderMenu();renderCart();setMode(mode);save();
}
el('language').addEventListener('change',e=>setLanguage(e.target.value));
document.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.dataset.category){category=b.dataset.category;renderMenu()}
  if(b.dataset.add){
    const id=+b.dataset.add;if((cart[id]||0)>=50)return;
    cart[id]=(cart[id]||0)+1;renderCart();invalidatePreview();notify(t('added',{dish:dish(menu.find(m=>m.id===id))}));
  }
  if(b.dataset.change){
    const id=+b.dataset.change;cart[id]=Math.min(50,(cart[id]||0)+ +b.dataset.delta);
    if(cart[id]<=0)delete cart[id];renderCart();invalidatePreview();
  }
});
function openCheckout(){if(!Object.keys(cart).length)return;setMode(mode);el('orderDialog').showModal()}
function buildSummary(fields){
  return [
    t('orderTitle',{mode:t(mode)}),'',
    ...menu.filter(m=>cart[m.id]).map(m=>`${cart[m.id]} × ${dish(m)} — ${money(m.price*cart[m.id])}`),
    '',t('foodSubtotal')+': '+money(total()),t(mode==='delivery'?'deliveryConfirm':'pickupConfirm'),'',
    t('summaryName')+': '+fields.customer.value.trim(),t('summaryPhone')+': '+fields.phone.value.trim(),
    ...(mode==='delivery'?[t('summaryAddress')+': '+fields.address.value.trim()+', '+fields.city.value.trim()]:[]),
    ...(fields.notes.value.trim()?[t('summaryNotes')+': '+fields.notes.value.trim()]:[]),'',t('summaryEnd')
  ].join('\n');
}
el('orderForm').addEventListener('submit',e=>{
  e.preventDefault();const summary=buildSummary(e.target.elements);
  const p=el('orderPreview');p.textContent=summary;p.classList.remove('hidden');
  if(/^\d{8,15}$/.test(RESTAURANT_WHATSAPP)){
    const a=el('whatsappLink');a.href='https://wa.me/'+RESTAURANT_WHATSAPP+'?text='+encodeURIComponent(summary);a.classList.remove('hidden');
  }
});
el('orderForm').addEventListener('input',invalidatePreview);
el('year').textContent=new Date().getFullYear();
setLanguage(lang);
