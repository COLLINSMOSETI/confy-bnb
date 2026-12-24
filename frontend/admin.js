(()=>{
const $=id=>document.getElementById(id),base=window.CONFYBNB_ADMIN_API_URL||'';
let token=sessionStorage.getItem('cbnb_token')||'',LIST=[],COUNTIES=[],editing=null,removeImages=[],newFiles=[];
async function api(path,opts={}){opts.headers={...(opts.headers||{}),Authorization:'Bearer '+token};let r=await fetch(base+path,opts),j=await r.json().catch(()=>({}));if(!r.ok)throw Error(j.error||'Request failed');return j}
function logout(){token='';sessionStorage.removeItem('cbnb_token');$('app').hidden=true;$('login').hidden=false}
$('loginForm').onsubmit=async e=>{e.preventDefault();$('loginErr').textContent='';try{let r=await fetch(base+'/api/login',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({username:$('u').value,password:$('p').value})}),j=await r.json();if(!r.ok)throw Error(j.error);token=j.token;sessionStorage.setItem('cbnb_token',token);await start()}catch(x){$('loginErr').textContent=x.message}};
$('logout').onclick=logout;
async function start(){try{COUNTIES=(await api('/api/meta')).counties;$('login').hidden=true;$('app').hidden=false;for(let id of ['fCounty','mCounty'])$(id).innerHTML=(id==='mCounty'?'<option value="">Select county</option>':'<option value="">All counties</option>')+COUNTIES.map(c=>`<option>${c}</option>`).join('');await load()}catch(e){logout()}}
async function load(){LIST=await api('/api/bnbs');render()}
function render(){let q=$('q').value.toLowerCase(),c=$('fCounty').value;let a=LIST.filter(b=>(!c||b.county===c)&&(!q||(b.name+' '+b.area).toLowerCase().includes(q)));$('rows').innerHTML=a.map(b=>`<article class="item"><div><h3>${esc(b.name)}</h3><p>${esc(b.area)}, ${esc(b.county)} · ${b.priceKES?'KES '+Number(b.priceKES).toLocaleString()+'/night':'Price not set'} · ${(b.images||[]).length} photos</p></div><div class="actions"><button class="edit" data-edit="${b.id}">Edit</button><button class="del" data-del="${b.id}">Delete</button></div></article>`).join('')||'<p>No listings found.</p>'}
function esc(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
$('q').oninput=$('fCounty').onchange=render;
$('rows').onclick=async e=>{let ed=e.target.closest('[data-edit]'),del=e.target.closest('[data-del]');if(ed)openForm(LIST.find(b=>b.id==ed.dataset.edit));if(del){let b=LIST.find(x=>x.id==del.dataset.del);if(confirm('Delete '+b.name+'?')){try{await api('/api/bnbs/'+b.id,{method:'DELETE'});await load()}catch(x){alert(x.message)}}}};
const form=$('bnbForm'),modal=$('modal');
$('addBtn').onclick=()=>openForm(null);$('mClose').onclick=$('mCancel').onclick=()=>modal.close();
function openForm(b){editing=b;removeImages=[];newFiles=[];form.reset();$('formErr').textContent='';$('mTitle').textContent=b?'Edit BNB':'Add BNB';if(b){for(let k of ['name','county','area','priceKES','website','mapsUrl','phone','whatsapp','description','sourceUrl'])form.elements[k].value=b[k]??'';form.elements.amenities.value=(b.amenities||[]).join(', ')}draw();modal.showModal()}
function draw(){$('existing').innerHTML=(editing?.images||[]).map(src=>`<img class="preview" src="${esc(src)}" title="Existing image"> <button type="button" data-remove="${esc(src)}">Remove</button>`).join('');$('newPrev').innerHTML=newFiles.map((f,i)=>`<span><img class="preview" src="${URL.createObjectURL(f)}"><button type="button" data-new="${i}">×</button></span>`).join('')}
$('existing').onclick=e=>{let b=e.target.closest('[data-remove]');if(b){removeImages.push(b.dataset.remove);editing.images=editing.images.filter(x=>x!==b.dataset.remove);draw()}};
$('newPrev').onclick=e=>{let b=e.target.closest('[data-new]');if(b){newFiles.splice(+b.dataset.new,1);draw()}};
$('files').onchange=e=>{newFiles=[...newFiles,...e.target.files].slice(0,10);draw();e.target.value=''};
form.onsubmit=async e=>{e.preventDefault();$('formErr').textContent='';let fd=new FormData();for(let k of ['name','county','area','priceKES','website','mapsUrl','phone','whatsapp','description','sourceUrl','amenities'])fd.append(k,form.elements[k].value);newFiles.forEach(f=>fd.append('photos',f));fd.append('removeImages',JSON.stringify(removeImages));$('saveBtn').disabled=true;try{await api(editing?'/api/bnbs/'+editing.id:'/api/bnbs',{method:editing?'PUT':'POST',body:fd});modal.close();await load()}catch(x){$('formErr').textContent=x.message}finally{$('saveBtn').disabled=false}};
if(token)start();
})();
