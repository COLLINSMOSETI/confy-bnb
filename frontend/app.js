(()=>{
const $=id=>document.getElementById(id), api=p=>(window.CONFYBNB_API_URL||'')+p;
const fallback='https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1000&q=80';
let ALL=[],COUNTIES=[],active=null;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const money=n=>n==null?'Ask host':'KES '+Number(n).toLocaleString('en-KE');
const images=b=>(b.images||[]).length?b.images:[fallback];
const map=b=>b.mapsUrl&&/^https?:\/\//i.test(b.mapsUrl)?b.mapsUrl:'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent([b.name,b.area,b.county,'Kenya'].join(', '));
async function init(){
 $('year').textContent=new Date().getFullYear();
 const [a,c]=await Promise.all([fetch(api('/api/bnbs')).then(r=>r.json()),fetch(api('/api/counties')).then(r=>r.json())]);ALL=a;COUNTIES=c;
 $('countySelect').innerHTML='<option value="">All counties in Kenya</option>'+c.map(x=>`<option value="${esc(x.name)}">${esc(x.name)} (${x.count})</option>`).join('');
 $('chips').innerHTML=c.filter(x=>x.count).map(x=>`<button class="chip" data-county="${esc(x.name)}">${esc(x.name)} <small>${x.count}</small></button>`).join('');
 render();
 $('countySelect').onchange=render;$('searchInput').oninput=render;$('sortSelect').onchange=render;
 $('searchBtn').onclick=()=> $('stays').scrollIntoView({behavior:'smooth'});
 $('clearBtn').onclick=()=>{$('countySelect').value='';$('searchInput').value='';$('sortSelect').value='featured';render()};
 $('chips').onclick=e=>{let b=e.target.closest('[data-county]');if(!b)return;$('countySelect').value=b.dataset.county;render();$('stays').scrollIntoView({behavior:'smooth'})};
 $('grid').onclick=e=>{let card=e.target.closest('[data-id]');if(card)openDetails(ALL.find(x=>String(x.id)===card.dataset.id))};
 $('closeDetails').onclick=closeDetails;$('details').onclick=e=>{if(e.target===$('details'))closeDetails()};
 document.addEventListener('keydown',e=>{if(e.key==='Escape')closeDetails()});
}
function filtered(){let county=$('countySelect').value,q=$('searchInput').value.trim().toLowerCase(),a=ALL.filter(b=>(!county||b.county===county)&&(!q||[b.name,b.area,b.county].join(' ').toLowerCase().includes(q)));let s=$('sortSelect').value;if(s==='low')a.sort((x,y)=>(x.priceKES??1e12)-(y.priceKES??1e12));if(s==='high')a.sort((x,y)=>(y.priceKES??-1)-(x.priceKES??-1));if(s==='name')a.sort((x,y)=>x.name.localeCompare(y.name));return a}
function render(){let county=$('countySelect').value,a=filtered();$('resultsTitle').innerHTML=county?`Stays in <em>${esc(county)}</em>`:'Places you’ll love';$('clearBtn').hidden=!(county||$('searchInput').value||$('sortSelect').value!=='featured');$('empty').hidden=!!a.length;$('grid').innerHTML=a.map(b=>`<article class="card" data-id="${b.id}"><div class="card-img"><img src="${esc(images(b)[0])}" alt="${esc(b.name)}" loading="lazy"><span class="tag">${esc(b.county)}</span>${images(b).length>1?`<span class="photo-count">▧ ${images(b).length} photos</span>`:''}</div><div class="card-body"><h3>${esc(b.name)}</h3><div class="place">⌖ ${esc(b.area)}, ${esc(b.county)}</div><p class="card-desc">${esc(b.description||'A place to relax, recharge and explore. Contact the host to confirm details.')}</p><div class="amenities">${(b.amenities||[]).slice(0,4).map(x=>`<span>${esc(x)}</span>`).join('')}</div><div class="card-foot"><div class="price"><strong>${money(b.priceKES)}</strong><small>per night</small></div><span class="more">View stay ↗</span></div></div></article>`).join('');document.querySelectorAll('.chip').forEach(x=>x.classList.toggle('active',x.dataset.county===county))}
function openDetails(b){if(!b)return;active=b;let imgs=images(b);$('detailContent').innerHTML=`<span class="eyebrow dark">${esc(b.county)} · KENYA</span><h2 style="font:800 32px Manrope;margin:12px 45px 5px 0">${esc(b.name)}</h2><p class="detail-meta">⌖ ${esc(b.area)} · ${money(b.priceKES)} per night</p><div class="detail-gallery">${imgs.slice(0,5).map(src=>`<img src="${esc(src)}" alt="${esc(b.name)}">`).join('')}</div><p class="detail-copy">${esc(b.description||'Contact the host to confirm the latest property description and facilities.')}</p><div class="amenities">${(b.amenities||[]).map(x=>`<span>${esc(x)}</span>`).join('')}</div><div class="detail-actions"><a href="${esc(map(b))}" target="_blank" rel="noopener">Open in Google Maps ↗</a>${b.website?`<a class="alt" href="${esc(b.website)}" target="_blank" rel="noopener">Property website ↗</a>`:''}${b.phone?`<a href="tel:${esc(b.phone)}">Call host</a>`:''}${b.whatsapp?`<a class="alt" href="https://wa.me/${esc(b.whatsapp.replace(/\\D/g,''))}" target="_blank" rel="noopener">WhatsApp host</a>`:''}${b.sourceUrl?`<a href="${esc(b.sourceUrl)}" target="_blank" rel="noopener">Original listing ↗</a>`:''}</div><p class="fineprint">Confirm availability, exact address, current nightly rate and house rules directly with the host. Some sample listings do not yet have verified property photos or contact details.</p>`;$('details').classList.add('open');$('details').setAttribute('aria-hidden','false')}
function closeDetails(){$('details').classList.remove('open');$('details').setAttribute('aria-hidden','true')}
init().catch(e=>{$('grid').innerHTML='<p>Could not load stays. Please check that the backend is running.</p>';console.error(e)});
})();
