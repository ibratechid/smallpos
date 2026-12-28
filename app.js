const LABELS={Dashboard:'Home',Kasir:'Cashier',Beli:'Purchases',HPP:'Costing',Master:'Master Data',Cadangan:'Backup','Bahan Baku':'Ingredients',Pengeluaran:'Expenses',Stok:'Stock',Cabang:'Branches','Metode Pembayaran':'Payment Methods','Target Omzet':'Sales Target'},LB=k=>LABELS[k]||k;
const T=v=>({Tunai:'Cash',Tempo:'Credit','Cabang Pusat':'Main Branch'})[v]||v;
const $=s=>document.querySelector(s),LEGACY='pengabdiketan1';let KEY=LEGACY,STORE='My Store';
const rp=n=>(n<0?'-':'')+'Rp '+Math.abs(Math.round(n)).toLocaleString('id-ID');
const rpu=n=>'Rp '+(+n).toLocaleString('id-ID',{maximumFractionDigits:2});
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const day=(o=0)=>{const d=new Date();d.setDate(d.getDate()-o);return d.toLocaleDateString('sv')};
const id=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const sum=(a,f)=>a.reduce((t,x)=>t+f(x),0);
const find=(l,i)=>D[l].find(x=>x.id===i);
const cost=p=>sum(Object.entries(p.r),([k,q])=>q*(find('b',k)?.h||0));
const names=a=>a.map((n,i)=>({id:'m'+i,n}));
const extra=()=>({cab:[{id:'c1',n:'Cabang Pusat',a:'',tel:''}],mbeli:names(['Tunai','Transfer','Tempo']),mbayar:names(['Tunai','QRIS','Transfer'])});
function seed(){D={b:[],p:[],j:[],k:[],...extra()};return D}
let D;try{D=JSON.parse(localStorage.getItem(KEY))}catch(e){}
D=D?{...extra(),...D}:seed();migrate();
function safe(t){return String(t).replace(/[<>"'`]/g,c=>({'<':'‹','>':'›','"':'”',"'":'’','`':'’'})[c])}
function clean(o){for(const k of Object.keys(o)){if(safe(k)!==k){delete o[k];continue}const v=o[k];if(typeof v==='string')o[k]=safe(v);else if(v&&typeof v==='object')clean(v)}return o}
function migrate(){clean(D);for(const b of D.b){if(b.y)continue;const base=Math.max(0,...D.p.map(p=>p.r[b.id]||0))||1,pcs=b.u==='pcs';b.y=pcs?1:Math.round(1000/base*10)/10||1;b.kem=pcs?'1 pcs':'1 '+(b.u==='ml'?'liter':'kg');b.h*=base;b.hb=Math.round(b.h*b.y);b.s/=base;
for(const p of D.p)if(p.r[b.id])p.r[b.id]/=base;for(const j of D.j)if(j.use?.[b.id])j.use[b.id]/=base;for(const k of D.k)if(k.b===b.id){k.pp=k.q/base;k.q=k.pp/b.y}}}
let save=()=>{clean(D);try{localStorage.setItem(KEY,JSON.stringify(D))}catch(e){setTimeout(()=>toast('Save failed: browser storage is full or blocked'),50)}};
const toast=m=>{$('#toast').textContent=m;clearTimeout(toast.t);toast.t=setTimeout(()=>$('#toast').textContent='',2500)};
let month=day().slice(0,7),sel,sub='Menu',cart={},pos={cu:'',cab:'',pay:'',cash:0},last,dl=null;
const HOST=typeof window.claude?.use==='function';
if(HOST)claude.use('downloads').then(x=>dl=x).catch(()=>{});
const table=(h,rows,cls='')=>rows.length?`<div class="scroll ${cls}"><table><tr>${h.map(x=>`<th>${x}</th>`).join('')}</tr>${rows.map(r=>`<tr>${r.map((c,i)=>`<td data-l="${h[i]}">${c}</td>`).join('')}</tr>`).join('')}</table></div>`:'<small>No data yet.</small>';
const card=(t,b)=>`<section><h2>${t}</h2>${b}</section>`;
const act=(l,i,nota)=>`<span class="act">${nota?`<button class="x g" data-nota="${nota}">Receipt</button>`:''}<button class="x g" data-edit="${l}:${i}">Edit</button><button class="x" data-del="${l}:${i}">${l==='j'?'Void':'Delete'}</button></span>`;
/* field: [nama,label,jenis,nilai,opsi] */
const field=([n,l,t,v,o])=>{if(t==='foto')return `<div class="fotobox"><label>${l}<input type="file" accept="image/*" class="foto"></label><input type="hidden" name="${n}" value="${esc(v||'')}"><img alt="Preview" class="prev" ${v?`src="${esc(v)}"`:'hidden'}><button type="button" class="x nofoto">Remove photo</button></div>`;if(t==='sel'){const a=v&&!o.some(x=>x[0]===v)?[[v,v],...o]:o;return `<label>${l}<select name="${n}">${a.map(([k,x])=>`<option value="${esc(k)}" ${k===v?'selected':''}>${esc(x)}</option>`).join('')}</select></label>`}
if(t==='rp')return `<label>${l}<input name="${n}" class="rp" inputmode="numeric" placeholder="Rp 0" value="${v!=null?rp(v):''}" required></label>`;
return `<label>${l}<input name="${n}" type="${t}" value="${esc(v??'')}" ${t==='number'?'min="0" step="any"':''} required></label>`};
const form=(f,fields,btn)=>`<form data-f="${f}">${fields.map(field).join('')}<button>${btn}</button></form>`;
const num=s=>+String(s).replace(/\D/g,'');
const nm=l=>D[l].map(x=>[x.n,T(x.n)]),ids=l=>D[l].map(x=>[x.id,T(x.n)]);
const UNIT=[['gram','gram'],['pcs','pcs'],['ml','ml']];
const F={
p:x=>[['n','Menu name','text',x.n],['h','Selling price','rp',x.h],['img','Product photo','foto',x.img]],
b:x=>[['n','Ingredient name','text',x.n],['kem','Pack size (e.g. 1 kg)','text',x.kem],['hb','Purchase price','rp',x.hb],['y','Servings per pack','number',x.y],['s','Stock left (servings)','number',x.s==null?0:Math.round(x.s*10)/10]],
cab:x=>[['n','Branch name','text',x.n],['a','Address','text',x.a],['tel','Phone','text',x.tel]],
mbeli:x=>[['n','Method name','text',x.n]],mbayar:x=>[['n','Method name','text',x.n]],
j:x=>[['t','Date','date',x.t],['q','Servings','number',x.q],['h','Price per serving','rp',x.h],['pay','Payment method','sel',x.pay,nm('mbayar')],['cab','Branch','sel',x.cab,nm('cab')]],
k:x=>x.op?[['t','Date','date',x.t],['n','Description','text',x.n],['v','Amount','rp',x.v]]:[['t','Date','date',x.t],['q','Packs bought','number',x.q],['v','Total paid','rp',x.v]]};
const pl=f=>{const j=D.j.filter(f),o=D.k.filter(x=>x.op&&f(x)),rev=sum(j,x=>x.q*x.h),hpp=sum(j,x=>x.q*x.c),ops=sum(o,x=>x.v);return{o,rev,hpp,net:rev-hpp-ops,q:sum(j,x=>x.q)}};
const recent=a=>[...a].reverse().sort((x,y)=>y.t.localeCompare(x.t)).slice(0,200);
const P={Dashboard:'M3 11l9-8 9 8M5 10v11h14V10M9 21v-6h6v6',Kasir:'M5 8h14l-1 13H6zM9 9V6a3 3 0 016 0v3',Beli:'M3 9h18l-2 11H5zM8 9l4-6 4 6M9 13v3M15 13v3','P&L':'M4 20V4M4 20h16M7 15l4-5 3 3 5-7',HPP:'M6 3h12v18H6zM9 7h6M9 12h.1M12 12h.1M15 12h.1M9 16h.1M12 16h.1M15 16h.1',Master:'M12 3l9 5-9 5-9-5zM3 12l9 5 9-5M3 16l9 5 9-5'};
const HASH={Dashboard:'dashboard',Kasir:'penjualan',Beli:'pembelian','P&L':'pnl',HPP:'hpp',Master:'master'};
const food=p=>{if(p.img)return `<img src="${esc(p.img)}" alt="" class="ph">`;const n=p.n.toLowerCase(),c=n.includes('durian')?'#f2cf45':n.includes('gula')?'#9a4f1c':n.includes('serundeng')?'#d98e2b':'#7fb069';return `<svg viewBox="0 0 100 70"><path d="M4 50Q50 80 96 50 80 30 50 34 20 30 4 50z" fill="#2f7d4f"/><path d="M22 50Q24 18 50 18t28 32Q50 62 22 50z" fill="#fbf7ea"/><path d="M32 29Q50 12 68 29q-6 10-12 4-8 10-12 0-8 6-12-4z" fill="${c}"/></svg>`};
const pot=`<svg viewBox="0 0 120 120" aria-hidden="true"><path class="steam" d="M40 42q-10-10 0-20t0-18"/><path class="steam" d="M60 40q-10-10 0-20t0-16"/><path class="steam" d="M80 42q-10-10 0-20t0-18"/><path d="M18 62q42-30 84 0z" fill="#e9ab33"/><path d="M20 64h80l-10 46H30z" fill="#c98a4b"/><path d="M24 78h72M28 94h64M45 64l3 46M75 64l-3 46" stroke="#8a5526" stroke-width="3"/></svg>`;
const total=()=>sum(D.p,p=>p.h*(cart[p.id]||0));
const change=()=>pos.pay==='Tunai'&&pos.cash?'Change '+rp(Math.max(0,pos.cash-total())):'';
const V={
Dashboard(){const t=pl(x=>x.t===day()),w=[6,5,4,3,2,1,0].map(i=>({d:day(i),v:pl(x=>x.t===day(i)).rev})),max=Math.max(1,...w.map(x=>x.v)),low=D.b.filter(b=>b.s<30);
return `<section class="hero"><div>Today's net profit<strong>${rp(t.net)}</strong>${t.q} warm servings sold<br><a href="#penjualan"><button style="background:#e9ab33;color:#20190a;margin-top:12px">Open cashier</button></a></div>${pot}</section>`+card('Today’s sales target',D.target?`<meter max="${D.target}" value="${t.rev}" style="width:100%"></meter>${rp(t.rev)} of ${rp(D.target)} (${Math.round(t.rev/D.target*100)}%)<br><small>${t.rev>=D.target?'Target reached!':'Remaining '+rp(D.target-t.rev)}</small>`:'<small>No target yet. Set it in Master Data → Sales Target.</small>')+`<div class="grid">${card('Sales, last 7 days',`<div class="bars">${w.map(x=>`<div title="${rp(x.v)}">${Math.round(x.v/1000)}k<i style="height:${x.v/max*75}%"></i>${x.d.slice(8)}</div>`).join('')}</div>`)}${card('Low stock',low.length?table(['Ingredient','Left'],low.map(b=>[esc(b.n),Math.round(b.s)+' servings'])):'<small>All stock is fine.</small>')}</div>`},
Kasir(){pos.cab=find('cab',pos.cab)?pos.cab:D.cab[0]?.id;pos.pay=D.mbayar.some(m=>m.n===pos.pay)?pos.pay:D.mbayar[0]?.n;const items=D.p.filter(p=>cart[p.id]);
return card('New order',`${D.p.length?'':'<small>No menu yet. Add one in Master Data.</small>'}<div class="tiles">${D.p.map(p=>`<button class="tile" data-add="${p.id}">${cart[p.id]?`<em>${cart[p.id]}</em>`:''}${food(p)}<b>${esc(p.n)}</b><br>${rp(p.h)}</button>`).join('')}</div>`+(items.length?table(['Menu','Qty','Total'],items.map(p=>[esc(p.n),`<span class="stp"><button class="x g" data-min="${p.id}">−</button><input class="qty" data-qty="${p.id}" type="number" min="0" value="${cart[p.id]}"><button class="x g" data-add="${p.id}">+</button></span>`,rp(p.h*cart[p.id])]),'keep'):'')+`<div class="pos">${field(['t','Transaction date','date',pos.t||day()])}${field(['cab','Branch','sel',pos.cab,ids('cab')])}${field(['pay','Payment','sel',pos.pay,nm('mbayar')])}<label>Customer name<input name="cu" value="${esc(pos.cu)}" placeholder="Optional"></label>${pos.pay==='Tunai'?`<label>Cash received<input name="cash" class="rp" inputmode="numeric" placeholder="Exact amount" value="${pos.cash?rp(pos.cash):''}"></label>`:''}</div><div class="pay"><b>Total ${rp(total())}</b><span id="change">${change()}</span><button data-pay="1">Pay order</button></div>`)+card('Sales history',table(['Date','Menu','Qty','Total','Payment',''],recent(D.j).map(x=>[x.t,esc(x.n),x.q,rp(x.q*x.h),esc(T(x.pay||'-')),act('j',x.id,x.o||x.id)])))},
Beli(){return card('Buy ingredients',form('beli',[['t','Date','date',day()],['b','Ingredient','sel','',ids('b')],['q','Packs bought','number'],['v','Total paid','rp']],'Save purchase'))+card('Biaya operasional',form('ops',[['t','Date','date',day()],['n','Description','text'],['v','Amount','rp']],'Simpan biaya'))+card('Riwayat pembelian',table(['Tanggal','Item','Jumlah','Total',''],recent(D.k).map(x=>[x.t,esc(x.n),x.op?'-':x.q,rp(x.v),act('k',x.id)])))},
'P&L'(){const m=pl(x=>x.t.startsWith(month));return card('Period',`<label>Bulan<input type="month" id="month" value="${month}"></label>`)+card('Profit and loss',table(['Item','Amount'],[['Sales',rp(m.rev)],['COGS',rp(-m.hpp)],['<b>Gross profit</b>','<b>'+rp(m.rev-m.hpp)+'</b>'],...m.o.map(x=>[esc(x.n)+' ('+x.t.slice(8)+')',rp(-x.v)]),['<b>Net profit</b>','<b>'+rp(m.net)+'</b>']],'keep'))},
HPP(){return card('Menu costing',table(['Menu','Price','Cost','Margin',''],D.p.map(p=>{const m=cost(p);return[esc(p.n),rp(p.h),m?rp(m):'<small>Not set</small>',m&&p.h?((p.h-m)/p.h*100).toFixed(0)+'%':'-',act('p',p.id)]})))},
Master(){const S={'Menu':'p','Bahan Baku':'b','Cabang':'cab','Metode Pembayaran':'mbayar'},l=S[sub];
const head={p:['Name','Price'],b:['Name','Purchase price','Yield','Cost/serving','Stock'],cab:['Name','Address','Phone'],mbeli:['Name'],mbayar:['Name']}[l];
const row=x=>({p:()=>[(x.img?`<img src="${esc(x.img)}" alt="" class="th"> `:'')+esc(x.n),rp(x.h)],b:()=>[esc(x.n),rp(x.hb)+' / '+esc(x.kem),x.y+' servings',rp(x.h),Math.round(x.s)+' servings'],cab:()=>[esc(x.n),esc(x.a),esc(x.tel)]}[l]||(()=>[esc(T(x.n))]))();
let h=`<div class="tabs">${Object.keys(S).map(k=>`<button data-sub="${k}" class="${k===sub?'on':''}">${k}</button>`).join('')}</div>`+card('Add '+LB(sub),form(l,F[l]({}),'Save'))+card(LB(sub)+' list',table([...head,''],D[l].map(x=>[...row(x),act(l,x.id)])));
const p=find('p',sel)||D.p[0];if(l==='p'&&p){sel=p.id;h+=card('Recipe (per serving)',field(['sel','Menu','sel',p.id,ids('p')])+table(['Ingredient','Quantity','Cost',''],Object.entries(p.r).map(([i,q])=>{const b=find('b',i);return[esc(b.n),q+'x',rp(q*b.h),`<button class="x" data-del="r:${i}">Remove</button>`]}))+'<p><small>1 = one ingredient serving, 2 = double, 0 = remove.</small></p>'+form('resep',[['b','Ingredient','sel','',ids('b')],['q','Quantity','number',1]],'Save recipe'))}
return h}};
const baseMaster=V.Master;
V.Master=()=>{const cur=sub,isT=cur==='Target Omzet';if(isT)sub='Menu';let h=baseMaster();sub=cur;const tab=`<button data-sub="Target Omzet" class="${isT?'on':''}">Target Omzet</button>`;
if(!isT)return h.replace('</div>',tab+'</div>');
return h.slice(0,h.indexOf('</div>')).replace('class="on"','class=""')+tab+'</div>'+card('Daily sales target',form('target',[['v','Target per day','rp',D.target||null]],'Save target')+`<p><small>${D.target?'Current target: '+rp(D.target)+' per day.':'No target yet.'}</small></p>`)};
let per='bulan';
const baseDash=V.Dashboard;
V.Dashboard=()=>{const ok=x=>per==='semua'||x.t.startsWith(per==='hari'?day():day().slice(0,7)),m=pl(ok),beli=sum(D.k.filter(x=>!x.op&&ok(x)),x=>x.v),h=baseDash();
const stat=(l,v,n,c='')=>`<section class="${c}"><div>${l}<strong class="big">${rp(v)}</strong><small>${n}</small></div></section>`;
return `<div class="tabs">${[['hari','Today'],['bulan','This month'],['semua','All time']].map(([k,l])=>`<button data-per="${k}" class="${per===k?'on':''}">${l}</button>`).join('')}</div><div class="stats">${stat('Total sales',m.rev,m.q+' servings sold')}${stat('Expenses',m.rev-m.net,'COGS '+rp(m.hpp)+' + operating '+rp(m.rev-m.hpp-m.net))}${stat('Net profit',m.net,'Sales minus expenses','hero')}</div><p><small>Ingredients bought this period: ${rp(beli)} (added to stock, counted as COGS when sold).</small></p>`+h.slice(h.indexOf('</section>')+10)};
addEventListener('click',e=>{const b=e.target.closest('[data-per]');if(b){per=b.dataset.per;render()}});
addEventListener('click',e=>{const b=e.target.closest('.nofoto');if(!b)return;const x=b.parentNode;x.querySelector('[type=hidden]').value='';x.querySelector('.foto').value='';x.querySelector('.prev').hidden=true});
addEventListener('change',e=>{const t=e.target,file=t.classList.contains('foto')&&t.files[0];if(!file)return;const x=t.closest('.fotobox'),url=URL.createObjectURL(file),img=new Image();
img.onload=()=>{const c=document.createElement('canvas'),z=Math.min(img.width,img.height),w=Math.min(360,z);c.width=c.height=w;c.getContext('2d').drawImage(img,(img.width-z)/2,(img.height-z)/2,z,z,0,0,w,w);
const d=c.toDataURL('image/jpeg',.75);x.querySelector('[type=hidden]').value=d;const p=x.querySelector('.prev');p.src=d;p.hidden=false;URL.revokeObjectURL(url)};
img.onerror=()=>{toast('Could not read the photo. Use JPG or PNG.');t.value=''};img.src=url});
function render(){const c=Object.keys(V).find(k=>HASH[k]===location.hash.slice(1))||'Dashboard',m=$('main'),fresh=c!==last;last=c;
const extra2=k=>['HPP','Master','Cadangan'].includes(k);
$('nav').innerHTML='<b>'+esc(STORE)+'</b>'+Object.keys(V).map(k=>`<a data-k="${k}" aria-label="${LB(k)}" href="#${HASH[k]}" class="${k===c?'on':''}"><svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="${P[k]}"/></svg><span>${LB(k)}</span></a>`).join('');
for(const[k,list]of Object.entries(SUB))$('nav a[data-k='+k+']').insertAdjacentHTML('afterend',list.map(([v,l])=>`<button type="button" class="sm ${k===c&&v===(k==='Beli'?tb:sub)?'on':''}" data-k="${k}" data-go="${v}">- ${LB(l)}</button>`).join(''));
$('#pop').innerHTML=[...$('nav').querySelectorAll('.sm[data-k=Beli]')].map(x=>x.outerHTML).join('');pop(false);
$('#side').innerHTML='<div class="sh">'+esc(STORE)+'<button type="button" id="tutup" aria-label="Close menu">×</button></div>'+[...$('nav').querySelectorAll('a,.sm')].filter(a=>extra2(a.dataset.k)).map(a=>a.outerHTML).join('');$('#more').classList.toggle('on',extra2(c));laci(false);if(fresh)buka=c;lipat();m.className=fresh?'enter':'';m.innerHTML=`<h1>${LB(c)}</h1>`+V[c]()+`<footer>© ${new Date().getFullYear()} ${esc(STORE)}. All rights reserved.</footer>`}
const SUB={Beli:[['bahan','Bahan Baku'],['ops','Pengeluaran'],['stok','Stok']],Master:['Menu','Bahan Baku','Cabang','Metode Pembayaran','Target Omzet'].map(x=>[x,x])};
const masterTabs=V.Master;V.Master=()=>masterTabs().replace(/<div class="tabs">.*?<\/div>/,'');
let buka=null;
function lipat(){for(const a of document.querySelectorAll('nav a[data-k],#side a[data-k]'))if(SUB[a.dataset.k])a.setAttribute('aria-expanded',buka===a.dataset.k);for(const x of document.querySelectorAll('nav .sm,#side .sm'))x.classList.toggle('tutup',x.dataset.k!==buka)}
addEventListener('click',e=>{const a=e.target.closest('nav a[data-k],#side a[data-k]');if(!a||!SUB[a.dataset.k])return;const k=a.dataset.k,hp=matchMedia('(max-width:799px)').matches;if(hp&&k==='Beli')return;e.preventDefault();e.stopImmediatePropagation();
const diSini=location.hash==='#'+HASH[k];buka=buka===k&&(diSini||hp)?null:k;lipat();if(!hp&&!diSini)location.hash=HASH[k]});
function pop(o){document.body.classList.toggle('pop',o)}
addEventListener('click',e=>{const g=e.target.closest('[data-go]');if(g){const k=g.dataset.k;if(k==='Beli')tb=g.dataset.go;else sub=g.dataset.go;if(location.hash==='#'+HASH[k])render();else location.hash=HASH[k];return}
if(e.target.closest('nav a[data-k=Beli]')&&matchMedia('(max-width:799px)').matches){e.preventDefault();laci(false);pop(!document.body.classList.contains('pop'))}else if(!e.target.closest('#pop'))pop(false)});
addEventListener('keydown',e=>{if(e.key==='Escape')pop(false)});
function laci(o){document.body.classList.toggle('laci',o);$('#more').setAttribute('aria-expanded',o)}
addEventListener('click',e=>{if(e.target.closest('#more'))laci(!document.body.classList.contains('laci'));else if(e.target.closest('#shade,#side a,#tutup'))laci(false)});
addEventListener('keydown',e=>{if(e.key==='Escape')laci(false)});
function modal(html){const d=document.createElement('dialog');d.innerHTML=html;document.body.append(d);d.showModal();
const close=()=>{if(d.className)return;d.className='out';setTimeout(()=>{d.close();d.remove()},200)};d.oncancel=e=>{e.preventDefault();close()};return{d,close}}
function ask(all,info,perlu,judul,aksi){return new Promise(done=>{const{d,close}=modal(`<h2>${judul||(perlu?'Void this transaction?':'Delete this entry?')}</h2><p>${esc(info)}</p>${perlu?'<label>Reason for voiding<input class="why"></label>':''}<div class="row"><button class="no">Cancel</button><button class="yes">${aksi||(perlu?'Void transaction':'Delete')}</button></div>`);
const end=v=>{close();done(v)};d.querySelector('.no').onclick=()=>end(false);d.querySelector('.yes').onclick=()=>{if(!perlu)return end(true);const w=d.querySelector('.why');if(!w.value.trim()){w.placeholder='Required';return w.focus()}end(w.value.trim())};d.oncancel=e=>{e.preventDefault();end(false)}})}
function apply(l,x,f){
for(const k of['h','v','hb'])if(k in f){const n=num(f[k]);f[k]=x&&n===Math.round(x[k])?x[k]:n}
for(const k of['q','s'])if(k in f)f[k]=+f[k];
if(l==='b'){if(!(f.y>0)){toast('Servings must be more than 0');return}f.h=f.hb/f.y}
if(!x){D[l].push({id:id(),...f,...(l==='p'?{r:{}}:{})});return true}
if(l==='j'){if(!f.q){toast('Minimum 1 serving');return}if(x.use){const r=f.q/x.q;for(const[b,q]of Object.entries(x.use)){const m=find('b',b);if(m&&m.s<q*(r-1)){toast('Stock of '+m.n+' is not enough');return}}for(const b in x.use){const m=find('b',b);if(m)m.s-=x.use[b]*(r-1);x.use[b]*=r}}}
if(l==='k'&&!x.op){if(!f.q){toast('Minimum quantity is 1');return}const m=find('b',x.b);if(m){const per=(x.pp??x.q*m.y)/x.q;m.s+=(f.q-x.q)*per;f.pp=f.q*per;if(D.k.filter(y=>y.b===x.b).pop()===x){m.hb=f.v/f.q;m.h=m.hb/m.y}}}
Object.assign(x,f);return true}
function edit(l,i){const x=find(l,i),{d,close}=modal(`<h2>Edit entry</h2>${form('edit',F[l](x),'Save changes')}<button class="no">Cancel</button>`);
d.querySelector('.no').onclick=close;d.querySelector('form').onsubmit=e=>{e.preventDefault();e.stopPropagation();if(apply(l,x,Object.fromEntries(new FormData(e.target)))){close();save();render();toast('Changes saved')}}}
function checkout(){const items=D.p.filter(p=>cart[p.id]),need={},t=total();if(!items.length)return toast('Choose a menu item first');
const cab=find('cab',pos.cab);if(!cab||!pos.pay)return toast('Add a branch and payment method in Master Data');
const tgl=pos.t||day();if(tgl>day())return toast('Date cannot be in the future');
if(pos.pay==='Tunai'&&pos.cash&&pos.cash<t)return toast('Cash received is not enough');
for(const p of items)for(const[b,q]of Object.entries(p.r))need[b]=(need[b]||0)+q*cart[p.id];
for(const b in need){const m=find('b',b);if(m.s<need[b])return toast('Stock of '+m.n+' is not enough')}
const o=id(),jam=tgl===day()?new Date().toLocaleTimeString('en-US',{hour:'2-digit',minute:'2-digit'}):'';
for(const p of items){const q=cart[p.id],use={};for(const[b,n]of Object.entries(p.r)){use[b]=n*q;find('b',b).s-=n*q}D.j.push({id:id(),o,jam,t:tgl,n:p.n,q,h:p.h,c:cost(p),use,cu:pos.cu.trim(),cab:cab.n,pay:pos.pay,cash:pos.pay==='Tunai'?pos.cash||t:t})}
cart={};pos.cu='';pos.cash=0;pos.t='';save();render();struk(o)}
const NS='.nota{width:48mm;margin:auto;padding:2mm;background:#fff;color:#000;font:10px/1.35 monospace;text-align:left;overflow-wrap:anywhere}.nota h3{margin:0;font-size:13px}.nota .c{text-align:center}.nota hr{border:0;border-top:1px dashed #000;margin:4px 0}.nota p{display:flex;justify-content:space-between;gap:6px;margin:0}';
function struk(o){const r=D.j.filter(x=>(x.o||x.id)===o),a=r[0],cab=D.cab.find(c=>c.n===a.cab),no=o.slice(0,8).toUpperCase(),t=sum(r,x=>x.q*x.h),line=(k,v)=>`<p><span>${k}</span><span>${v}</span></p>`;
const bayar=a.pay==='Tunai'?Math.max(a.cash||t,t):t;
const html=`<div class="nota"><div class="c"><h3>${esc(STORE.toUpperCase())}</h3>${esc(a.cab||'')}<br>${esc(cab?.a||'')}<br>${cab?.tel?'Phone '+esc(cab.tel):''}</div><hr>${line('No',no)}${line('Date',a.t.slice(5).replace('-','/')+'/'+a.t.slice(0,4)+' '+(a.jam||''))}${line('Cashier','Admin')}${line('Customer',esc(a.cu||'-'))}<hr>${r.map(x=>`${esc(x.n)}${line(x.q+' x '+rp(x.h),rp(x.q*x.h))}`).join('')}<hr>${line('Total servings',sum(r,x=>x.q))}${line('<b>TOTAL</b>','<b>'+rp(t)+'</b>')}${line('Method',esc(T(a.pay||'-')))}${line('Paid',rp(bayar))}${line('Change',rp(bayar-t))}<hr><div class="c">Thank you!<br>Enjoy it while warm.</div></div>`;
const{d,close}=modal(html+`<div class="row"><button class="no">Close</button><button class="yes">${HOST?'Download receipt':'Print receipt'}</button></div>`);
d.querySelector('.no').onclick=close;d.querySelector('.yes').onclick=()=>{
if(!HOST){const p=document.createElement('div');p.id='print';p.innerHTML=html;document.body.append(p);print();p.remove();return}
if(!dl)return toast('Downloads are not available in this view');
dl.save({filename:`struk-${no}.html`,data:`<!doctype html><meta charset="utf-8"><title>Receipt ${no}</title><style>@page{margin:0}body{margin:0}${NS}@media print{button{display:none}}dialog .nota div{display:block}
</style>${html}<p style="text-align:center"><button onclick="print()">Print</button></p><script>onload=()=>print()<\/script>`}).catch(()=>toast('Receipt download cancelled'))}}
document.head.insertAdjacentHTML('beforeend',`<style>@page{margin:0}${NS}#print{display:none}@media print{:root{padding:0}#bar{display:none!important}body>*{display:none!important}body>#print{display:block!important}body{background:#fff}}
.act{display:inline-flex;gap:4px}button.x.g{color:var(--leaf)}input.qty{display:inline-block;width:58px;padding:4px;text-align:center}
.tabs{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:14px}.tabs button{background:var(--card);color:var(--ink);border:1px solid var(--line)}.tabs button.on{background:#e9ab33;color:#20190a}
.pos{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px}dialog{max-height:90vh;overflow:auto}dialog form{text-align:left;margin-bottom:8px}dialog label{flex-basis:100%}dialog form button{width:100%}.row{display:flex;gap:10px;margin-top:12px}.row button{flex:1}.no{background:var(--line);color:var(--ink)}dialog .row .yes{background:#248a5c;color:#fff}dialog h2+p+.row .yes{background:#b3341f}dialog .nota div{display:block}
</style>`);
addEventListener('hashchange',()=>{document.querySelectorAll('dialog').forEach(d=>d.remove());render()});
addEventListener('input',e=>{const t=e.target;if(t.classList.contains('rp')){const n=num(t.value);t.value=t.value.match(/\d/)?rp(n):''}
const el=t.form?.elements;if(el?.hb&&el.y){let n=t.form.querySelector('.hint');if(!n){n=document.createElement('b');n.className='hint';n.style.flexBasis='100%';t.form.append(n)}n.textContent=+el.y.value>0?'Modal per porsi: '+rp(num(el.hb.value)/el.y.value):''}
if(t.closest('.pos')){pos[t.name]=t.name==='cash'?num(t.value):t.value;const c=$('#change');if(c)c.textContent=change()}});
addEventListener('change',e=>{const t=e.target;if(t.id==='month'&&t.value){month=t.value;render()}if(t.name==='sel'){sel=t.value;render()}if(t.name==='pay'&&t.closest('.pos'))render();if(t.dataset.qty){const n=Math.max(0,Math.floor(+t.value));if(n)cart[t.dataset.qty]=n;else delete cart[t.dataset.qty];render()}});
addEventListener('click',async e=>{const b=e.target.closest('button');if(!b)return;const{add,min,pay,nota,sub:s,edit:ed,del}=b.dataset;
if(add){cart[add]=(cart[add]||0)+1;render()}if(min){if(!--cart[min])delete cart[min];render()}if(pay)checkout();if(nota)struk(nota);if(s){sub=s;render()}if(ed)edit(...ed.split(':'));
if(!del)return;const[l,i]=del.split(':'),all=l==='all',row=b.closest('tr');
const why=await ask(all,all?'All entries will be replaced with sample data.':[...row.cells].slice(0,-1).map(c=>c.textContent).join(', '),l==='j');if(!why)return;
if(l==='r'){delete find('p',sel).r[i]}else{if(l==='b'&&D.p.some(p=>p.r[i]))return toast('This ingredient is used in a recipe');const x=find(l,i);
if(l==='j')(D.void=D.void||[]).push({t:day(),n:x.n,total:x.q*x.h,alasan:why});
if((l==='j'||l==='k')&&x.use)for(const[m,q]of Object.entries(x.use)){const y=find('b',m);if(y)y.s+=q}
if(l==='k'&&!x.op){const y=find('b',x.b);if(y)y.s-=x.pp??x.q*y.y}
if(l==='p')delete cart[i];D[l]=D[l].filter(y=>y!==x)}save();render();toast('Data updated')});
addEventListener('submit',e=>{e.preventDefault();const f=Object.fromEntries(new FormData(e.target)),t=e.target.dataset.f;if(t==='sisa'||t==='opname')return;
if(t==='beli'){const b=find('b',f.b);f.q=+f.q;f.v=num(f.v);if(!b||!f.q)return toast('Choose an ingredient and quantity');f.pp=f.q*b.y;b.s+=f.pp;b.hb=f.v/f.q;b.h=b.hb/b.y;D.k.push({id:id(),...f,n:b.n})}
else if(t==='target')D.target=num(f.v);
else if(t==='ops'){if(!f.kat||!num(f.v)){toast('Choose a category and amount');return}const ket=f.ket.trim();D.k.push({id:id(),t:f.t,n:ket?f.kat+': '+ket:f.kat,v:num(f.v),op:1})}
else if(t==='resep'){const p=find('p',sel);if(!f.b){toast('Add an ingredient first');return}if(+f.q)p.r[f.b]=+f.q;else delete p.r[f.b]}
else if(t!=='edit'&&!apply(t,null,f))return;
save();render();toast('Saved')});
let from=day().slice(0,8)+'01',to=day();
async function unduh(name,text){if(HOST){if(!dl)return toast('Downloads are not available in this view');try{await dl.save({filename:name,data:text});return true}catch(e){toast('Download cancelled')}return}
const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text]));a.download=name;a.click();return true}
const inRange=x=>x.t>=from&&x.t<=to;
const group=(a,key,val)=>Object.entries(a.reduce((o,x)=>(o[key(x)]=(o[key(x)]||0)+val(x),o),{})).sort((a,b)=>b[1]-a[1]);
V['P&L']=()=>{const m=pl(inRange),j=D.j.filter(inRange),v=(D.void||[]).filter(inRange);
return card('Period',`<div class="pos"><label>From<input type="date" id="from" value="${from}"></label><label>To<input type="date" id="to" value="${to}"></label></div><p><button data-csv="1">Export to Excel (CSV)</button></p>`)+card('Profit and loss',table(['Item','Amount'],[['Sales',rp(m.rev)],['COGS',rp(-m.hpp)],['<b>Gross profit</b>','<b>'+rp(m.rev-m.hpp)+'</b>'],...m.o.map(x=>[esc(x.n)+' ('+x.t.slice(5)+')',rp(-x.v)]),['<b>Net profit</b>','<b>'+rp(m.net)+'</b>']],'keep'))+card('Best sellers',table(['Menu','Qty'],group(j,x=>x.n,x=>x.q).map(([n,q])=>[esc(n),q]),'keep'))+card('By payment method',table(['Method','Total'],group(j,x=>T(x.pay||'-'),x=>x.q*x.h).map(([n,t])=>[esc(n),rp(t)]),'keep'))+card('Voided transactions',table(['Date','Menu','Total','Reason'],v.map(x=>[x.t,esc(x.n),rp(x.total),esc(x.alasan)])))};
const beliBase=V.Beli;
let tb='bahan';
V.Beli=()=>{const riwayat=(judul,f,qty)=>card(judul,table(['Date','Item',...(qty?['Qty']:[]),'Total',''],recent(D.k.filter(f)).map(x=>[x.t,esc(x.n),...(qty?[x.q]:[]),rp(x.v),act('k',x.id)])));
if(tb==='bahan')return card('Buy ingredients',form('beli',[['t','Date','date',day()],['b','Ingredient','sel','',ids('b')],['q','Packs bought','number'],['v','Total paid','rp']],'Save purchase'))+riwayat('Ingredient purchases',x=>!x.op,true);
if(tb==='ops')return card('Record an expense',`<form data-f="ops">${field(['t','Date','date',day()])}<label>Category<select name="kat" required><option value="">Choose category</option>${['Salary','Electricity','Fuel','Rent','Other'].map(k=>`<option>${k}</option>`).join('')}</select></label>${field(['v','Amount','rp'])}<label>Note (optional)<input name="ket"></label><button>Save expense</button></form>`)+riwayat('Expense history',x=>x.op&&!x.use);
return card('Record waste',form('sisa',[['t','Date','date',day()],['p','Menu','sel','',ids('p')],['q','Servings wasted','number']],'Save waste'))+card('Stock count',form('opname',[['b','Ingredient','sel','',ids('b')],['s','Actual stock (servings)','number']],'Adjust stock')+'<p><small>Any shortage is recorded as a loss today.</small></p>')+riwayat('Waste and adjustments',x=>x.op&&x.use)};
addEventListener('click',e=>{const b=e.target.closest('[data-tb]');if(b){tb=b.dataset.tb;render()}});
P.Cadangan='M12 3v12M7 10l5 5 5-5M4 17v4h16v-4';HASH.Cadangan='cadangan';
V.Cadangan=()=>card('Download all data',`<p>One download includes all your data: menu, photos, recipes, stock, sales, purchases, expenses, voids, branches, payment methods, and target.</p><button data-backup="1">Download all data</button><p><small>${D.lastBackup?'Last backup: '+esc(D.lastBackup):'Never downloaded.'}</small></p>`)+card('Current data',table(['Data','Count'],[['Menu',D.p.length],['Ingredients',D.b.length],['Sales',D.j.length],['Purchases and expenses',D.k.length],['Voided',(D.void||[]).length],['Branches',D.cab.length]],'keep'))+card('Restore data','<label>Choose a backup file<input type="file" id="restore" accept=".json"></label><p><small>All current data will be replaced.</small></p>');
addEventListener('change',async e=>{const t=e.target;if((t.id==='from'||t.id==='to')&&t.value){if(t.id==='from')from=t.value;else to=t.value;render()}
if(t.id==='restore'&&t.files[0]){let x;try{const s=await t.files[0].text();if(s.includes('<'))throw 0;x=JSON.parse(s);if(!['b','p','j','k','cab','mbayar'].every(k=>Array.isArray(x[k])))throw 0}catch(err){t.value='';return toast('Invalid backup file')}
if(!await ask(false,'All current data will be replaced by the backup.',false,'Restore data?','Restore')){t.value='';return}D=clean(x);cart={};save();render();toast('Data restored')}});
addEventListener('click',e=>{if(e.target.closest('[data-backup]')){const at=new Date().toLocaleString('en-US');unduh(`cadangan-toko-${day()}.json`,JSON.stringify({...D,lastBackup:at})).then(ok=>{if(ok){D.lastBackup=at;save();render()}})}
if(e.target.closest('[data-csv]')){const q=v=>{let s=String(v??'');if(typeof v==='string'&&/^[=+\-@]/.test(s))s="'"+s;return '"'+s.replace(/"/g,'""')+'"'};
const rows=[['Type','Date','Item','Qty','Total','Method'],...D.j.filter(inRange).map(x=>['Sale',x.t,x.n,x.q,x.q*x.h,x.pay]),...D.k.filter(inRange).map(x=>[x.op?'Expense':'Purchase',x.t,x.n,x.op?'':x.q,Math.round(x.v),''])];
unduh(`report-${from}-to-${to}.csv`,'\ufeff'+rows.map(r=>r.map(q).join(';')).join('\r\n'))}});
addEventListener('submit',e=>{const t=e.target.dataset.f;if(t!=='sisa'&&t!=='opname')return;const f=Object.fromEntries(new FormData(e.target));
if(t==='sisa'){const p=find('p',f.p),n=+f.q;if(!p||!(n>0))return toast('Choose a menu item and servings');if(!cost(p))return toast('Set this menu’s recipe first');const use={};for(const[b,q]of Object.entries(p.r)){if(find('b',b).s<q*n)return toast('Stock of '+find('b',b).n+' is not enough');use[b]=q*n}for(const b in use)find('b',b).s-=use[b];D.k.push({id:id(),t:f.t,n:`Waste: ${p.n} (${n} servings)`,v:cost(p)*n,op:1,use})}
else{const b=find('b',f.b),s=+f.s;if(!b||f.s==='')return toast('Choose an ingredient and stock');const d=b.s-s;b.s=s;if(d>0)D.k.push({id:id(),t:day(),n:'Stock difference: '+b.n,v:d*b.h,op:1,use:{[b.id]:d}})}
save();render();toast('Saved')});
render();
const firebaseConfig=window.FIREBASE_CONFIG||{};

const online=!!(firebaseConfig.apiKey&&window.firebase),LOCAL='toko_local_account';
if(online)firebase.initializeApp(firebaseConfig);
let daftar=false,uid=null,busy=false,step=0;
const af=$('#auth form'),lock=o=>{$('#auth').hidden=!o;document.querySelectorAll('nav,main,#more,#side,#bar').forEach(x=>x.inert=o)};
function mode(d){daftar=d;$('#at').textContent=d?'Register your store':'Admin log in';$('#ab').textContent=d?'Register':'Log in';$('#as').textContent=d?'I already have an account':'Register a new store';$('#ls').hidden=!d;af.store.required=d;$('#af').hidden=d||!online;$('#ae').textContent='';
$('#am').textContent=online?'':firebaseConfig.apiKey?'Cannot reach Firebase. Check your internet connection, then reload.':'Trial mode: Firebase config is empty, so the account is stored on this device only.'}
function open_(id,name){uid=id;STORE=safe(name||'My Store');KEY=LEGACY+':'+id;
let x;try{x=JSON.parse(localStorage.getItem(KEY));if(!x&&!localStorage.getItem(LEGACY+':owner')){x=JSON.parse(localStorage.getItem(LEGACY));localStorage.setItem(LEGACY+':owner',id)}}catch(e){}
if(x){D={...extra(),...x};migrate()}else seed();save();
document.title=STORE+' · Mini POS';$('#bar').textContent=STORE;cart={};lock(false);render();
let seen;try{seen=localStorage.getItem('tour:'+id)}catch(e){}if(!seen)tour(0)}
const ERR={'auth/email-already-in-use':'This email is already registered. Log in instead.','auth/invalid-credential':'Wrong email or password.','auth/invalid-email':'Check the email address.','auth/weak-password':'Use at least 6 characters.','auth/network-request-failed':'No internet connection.','auth/operation-not-allowed':'Enable this sign-in method in Firebase Console.','auth/popup-closed-by-user':'Google sign-in was cancelled.','auth/popup-blocked':'Allow pop-ups for this site, then try again.','auth/unauthorized-domain':'Add this domain to Authorized domains in Firebase Console.','auth/too-many-requests':'Too many attempts. Try again later.'};
const hash=async t=>window.crypto?.subtle?Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(t)))).join('.'):btoa(encodeURIComponent(t));
af.addEventListener('submit',async e=>{e.preventDefault();e.stopPropagation();const email=af.email.value.trim().toLowerCase(),pass=af.pass.value,store=af.store.value.trim();
if(daftar&&!store)return $('#ae').textContent='Enter your store name.';
try{if(online){const a=firebase.auth();if(daftar){busy=true;const c=await a.createUserWithEmailAndPassword(email,pass);await c.user.updateProfile({displayName:store});busy=false;open_(c.user.uid,store)}else await a.signInWithEmailAndPassword(email,pass)}
else{let u=JSON.parse(localStorage.getItem(LOCAL));const h=await hash(pass);
if(daftar){if(u)return $('#ae').textContent='A trial account already exists on this device. Log in instead.';u={email,h,store};localStorage.setItem(LOCAL,JSON.stringify(u))}else if(!u||u.email!==email||u.h!==h)return $('#ae').textContent='Wrong email or password.';
sessionStorage.setItem('in','1');open_('local',u.store)}af.reset()}
catch(x){busy=false;$('#ae').textContent=ERR[x.code]||'Could not continue: '+x.message}});
$('#as').onclick=()=>mode(!daftar);
$('#af').onclick=async()=>{const m=af.email.value.trim();if(!m)return $('#ae').textContent='Enter your email first.';try{await firebase.auth().sendPasswordResetEmail(m);$('#ae').textContent='If the email is registered, a reset link has been sent.'}catch(x){$('#ae').textContent=ERR[x.code]||x.message}};
const TOUR=[['Dashboard','Home','See today’s profit, total sales and low stock.'],['Kasir','Cashier','Tap menu items, choose payment, then print the receipt.'],['Beli','Purchases','Record ingredient purchases, expenses and stock counts.'],['P&L','Profit and loss','Check profit for any date range and export it to CSV.'],['HPP','Costing','Compare each menu’s price, cost and margin. Open it from the ☰ button.'],['Master','Master Data','Start here: add ingredients, menu, recipes, branches and payment methods. Open it from the ☰ button.'],['Cadangan','Backup','Download your data regularly, and restore it when needed. Open it from the ☰ button.']];
function tour(i){step=i;const t=$('#tour');document.querySelectorAll('.tur').forEach(x=>x.classList.remove('tur'));
if(i>=TOUR.length){t.hidden=true;try{localStorage.setItem('tour:'+uid,'1')}catch(e){}location.hash='dashboard';return}
const[k,n,d]=TOUR[i];location.hash=HASH[k];t.hidden=false;
t.innerHTML=`<small>${i+1} of ${TOUR.length}</small><h2>${n}</h2><p>${d}</p><div><button data-t="${TOUR.length}">Skip tour</button><button class="main" data-t="${i+1}">${i===TOUR.length-1?'Finish':'Next'}</button></div>`;
setTimeout(mark,50)}
function mark(){if($('#tour').hidden)return;const a=$(`nav a[data-k="${TOUR[step][0]}"]`);(a&&a.offsetParent!==null&&getComputedStyle(a).display!=='none'?a:$('#more')).classList.add('tur')}
const baseRender=render;
render=function(){baseRender();const akun='<div class="akunbar"><button type="button" class="akun" data-akun="tour">Menu tour</button><button type="button" class="akun" data-akun="out">Log out</button></div>';
for(const q of['#side','nav'])$(q).insertAdjacentHTML('beforeend',akun)};
addEventListener('click',async e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.t)tour(+b.dataset.t);if(b.dataset.akun==='tour'){laci(false);tour(0)}
if(b.dataset.akun==='out'){if(online){if(!await beforeLogout())return;await firebase.auth().signOut()}try{sessionStorage.removeItem('in')}catch(x){}location.reload()}});
mode(false);lock(true);
function enter(u){const g=u.providerData.find(p=>p.providerId==='google.com');
if(!g||(u.displayName&&u.displayName!==g.displayName))return open_(u.uid,u.displayName);
af.hidden=true;$('#sf').hidden=false}
$('#sf').addEventListener('submit',async e=>{e.preventDefault();e.stopPropagation();const n=e.target.toko.value.trim();if(!n)return;
try{const u=firebase.auth().currentUser;await u.updateProfile({displayName:n});open_(u.uid,n)}catch(x){$('#se').textContent=ERR[x.code]||x.message}});
$('#gg').onclick=async()=>{if(!online)return $('#ae').textContent='Google login needs your Firebase config first.';
const store=daftar?af.store.value.trim():'';busy=true;$('#ae').textContent='';
try{const c=await firebase.auth().signInWithPopup(new firebase.auth.GoogleAuthProvider());
if(store&&c.additionalUserInfo?.isNewUser){await c.user.updateProfile({displayName:store});open_(c.user.uid,store)}else enter(c.user)}
catch(x){$('#ae').textContent=ERR[x.code]||'Could not continue: '+x.message}busy=false};
if(!online)$('#auth').classList.remove('checking');
if(online)firebase.auth().onAuthStateChanged(u=>{$('#auth').classList.remove('checking');if(u&&!busy&&!uid)enter(u)});
else{let u;try{u=JSON.parse(localStorage.getItem(LOCAL));if(u&&sessionStorage.getItem('in'))open_('local',u.store);else if(!u)mode(true)}catch(e){}}
// Cloud data: stores/{uid}/data/{0,1,2...} (split because a document is limited to 1 MB)
let db=null,col=null,ready=false,sent='',parts=0,stop=null;
const SIZE=250000,wait=m=>{$('#load').hidden=!m;$('#load p').textContent=m||''};
function push(){const t=JSON.stringify(D);if(!ready||t===sent)return;sent=t;const b=db.batch(),n=Math.ceil(t.length/SIZE);
for(let i=0;i<n;i++)b.set(col.doc(String(i)),{i,n,t:t.slice(i*SIZE,(i+1)*SIZE)});
for(let i=n;i<parts;i++)b.delete(col.doc(String(i)));parts=n;
b.commit().catch(()=>{sent='';toast('Cloud save failed. Data is only on this device.')})}
const localSave=save;save=()=>{localSave();if(online)push()};
function sync(id){if(!db){db=firebase.firestore();db.enablePersistence({synchronizeTabs:true}).catch(()=>{})}
col=db.collection('stores').doc(id).collection('data');wait('Loading your data…');
stop=col.onSnapshot({includeMetadataChanges:true},q=>{const docs=q.docs.map(d=>d.data()).sort((a,b)=>a.i-b.i);
if(!docs.length){if(q.metadata.fromCache)return wait('Waiting for internet connection…');if(!ready){ready=true;push();wait()}return}
parts=docs.length;const t=docs.map(d=>d.t).join(''),first=!ready;ready=true;wait();
if(q.metadata.hasPendingWrites||t===sent)return;
let x;try{x=JSON.parse(t)}catch(e){ready=false;return toast('Cloud data could not be read')}
sent=t;D={...extra(),...x};migrate();localSave();if(!first)toast('Data updated from another device');
document.querySelectorAll('dialog').forEach(d=>d.remove());cart={};render()},
e=>{ready=false;wait();toast(e.code==='permission-denied'?'Cloud sync blocked. Check Firestore rules.':'Cloud sync is not available.')})}
async function beforeLogout(){if(!db||!ready)return true;
const ok=await Promise.race([db.waitForPendingWrites().then(()=>true),new Promise(r=>setTimeout(()=>r(false),5000))]);
if(!ok){toast('Still syncing. Connect to the internet, then log out.');return false}
ready=false;stop();try{await db.terminate();await db.clearPersistence()}catch(e){}
try{localStorage.removeItem(KEY)}catch(e){}return true}
const baseOpen=open_;open_=function(id,name){baseOpen(id,name);if(online)sync(id)};
// ikon user di kanan atas
const um=o=>{$('#um').hidden=!o;$('#ub').setAttribute('aria-expanded',o)};
const prevOpen=open_;open_=function(id,name){prevOpen(id,name);$('#user').hidden=false;$('#un').textContent=STORE;
let m='';try{m=online?firebase.auth().currentUser.email:JSON.parse(localStorage.getItem(LOCAL)).email}catch(e){}$('#ue').textContent=m||''};
addEventListener('click',e=>um(!!e.target.closest('#ub')&&$('#um').hidden),true);
addEventListener('keydown',e=>{if(e.key==='Escape')um(false)});
if(uid){$('#user').hidden=false;$('#un').textContent=STORE;try{$('#ue').textContent=JSON.parse(localStorage.getItem(LOCAL)).email}catch(e){}}
