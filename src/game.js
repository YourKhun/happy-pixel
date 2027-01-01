'use strict';
const tr=(en,id)=>id;
const $=s=>document.getElementById(s);
let source;
const online=/^https?:$/.test(location.protocol);
function readGift(){
 const baked=JSON.parse($('gift').textContent);
 if(!online||!location.hash.startsWith('#hadiah='))return baked;
 try{
  const payload=location.hash.slice(8);
  if(!/^[\w-]{1,6000}$/.test(payload))throw Error();
  const raw=atob(payload.replaceAll('-','+').replaceAll('_','/'));
  const [id,name,mayor,note]=JSON.parse(new TextDecoder().decode(Uint8Array.from(raw,c=>c.charCodeAt(0))));
  if(!Number.isSafeInteger(id)||id<=0||![name,mayor,note].every((s,i)=>typeof s==='string'&&s.length<=[22,24,800][i]))throw Error();
  return {id,name,mayor,note:note||greeting};
 }catch{return {...baked,broken:true}}
}
const gift=readGift(),slot='original';
const cityTitle=name=>!name||name==='Kota Amora'?GAME_TITLE:name;
const custom=()=>({name:cityTitle(gift.name),mayor:gift.mayor||'',note:gift.note||greeting});
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const btn=(act,text,cls='')=>'<button class="btn '+cls+'" data-do="'+act+'">'+text+'</button>';
const row=(name,v,cls='')=>'<div class="row"><span>'+name+'</span><b class="'+cls+'">'+v+'</b></div>';
const actions=(...list)=>'<div class="actions">'+list.join('')+'</div>';
const coins=v=>'<span class="cost">'+art('coins',19)+fmt(v)+'</span>';
const meter=(v,n)=>'<div class="line"><span class="bar"><i style="width:'+clamp(100*v/n,0,100)+'%"></i></span><b>'+v+' / '+n+'</b></div>';
let speed=1,paused=false,panel=null,historyList=[],noticeTimer,storageOK=true,splash=null;
const loadingOpen=()=>!!(splash&&splash.isConnected&&splash.style.opacity!=='0');
function happyFace(s=state,m=city){
 return !s.pop?'happy_ok':m.happy>=75?'happy':m.happy>=45?'happy_ok':'happy_bad';
}
function toast(str){
 $('toast').textContent=str;$('toast').hidden=false;clearTimeout(noticeTimer);
 if(!loadingOpen())noticeTimer=setTimeout(()=>$('toast').hidden=true,2600)
}
function changed(){
 city=calculate(state);
 bubbles=bubbles.filter(p=>p.type!=='collect'||p.owner===state.cells[p.id]&&readyToCollect(p.owner));
 hud();save();
}
function initHUD(){
 const favicon=document.createElement('link');
 favicon.rel='icon';favicon.href=icon('heart');document.head.appendChild(favicon);
 $('face').innerHTML=art('avatar',58);$('edit').innerHTML=art('pencil',20);
 $('xpHeart').innerHTML=art('heart',24);
 $('settings').innerHTML=art('gear',37);$('center').innerHTML=art('center',32);
 $('stats').innerHTML=['coins','people','happy'].map((t,i)=>'<button class="panel stat" title="'+['Keuangan','Penduduk','Kepuasan warga'][i]+'" data-do="'+(i===2?'happiness':'manage')+'">'+(i===2?'<span id="happyIcon">'+art(happyFace())+'</span>':art(t))+'<span id="stat'+i+'"></span></button>').join('');
 $('stats').firstElementChild.insertAdjacentHTML('afterend','<button class="panel" id="collectAll" data-do="collectAll" disabled><span>'+tr('Collect all','Ambil Semua')+'</span><b id="readyCount" hidden></b></button>');
 $('quick').innerHTML=[['quest','Misi'],['mail','Surat'],['manage','Kelola']].map(([id,name])=>'<button class="panel" data-do="'+id+'">'+art(id)+name+'<span class="badge" id="dot'+id+'" hidden></span></button>').join('');
 $('dock').innerHTML=Object.entries(groups).map(([name,a],i)=>'<button data-do="group-'+name+'" title="'+name+' ('+(i+1)+')">'+art(['road','home','shop','clinic','park','move','clear'][i])+name+'</button>').join('');
 hud()
}
function hud(){
 const s=state,m=city,q=objective(s,m);
 document.title=GAME_TITLE+' · '+(s.name===GAME_TITLE?'Kota kita berdua':s.name);
 $('cityName').textContent=s.name;
 $('cityName').style.fontSize=clamp(333/s.name.length,18,34)+'px';
 $('lvl').textContent='Lv. '+m.level;$('xp').style.width=s.xp%100+'%';
 $('profile').title='Wali Kota '+(s.mayor||'Baru')+' · '+s.xp%100+'/100 XP · Ubah profil';
 refreshHarvest();
 $('stat0').textContent=fmt(s.money);$('stat1').textContent=fmt(s.pop);$('stat2').textContent=s.pop?m.happy+'%':'–';
 const face=happyFace(s,m);
 if($('happyIcon')&&$('happyIcon').dataset.face!==face){$('happyIcon').dataset.face=face;$('happyIcon').innerHTML=art(face)}
 $('weather').innerHTML=art(s.minute>=1080||s.minute<360?'moon':'sun',35);
 const pad=n=>String(n).padStart(2,'0');
 $('day').innerHTML='<strong>Hari '+s.day+'</strong><b>'+pad(Math.floor(s.minute/60))+'.'+pad(s.minute%60)+'</b>';
 $('pause').innerHTML='<i class="'+(paused?'play':'pause')+'"></i>';$('pause').setAttribute('aria-label',paused?'Lanjut':'Jeda');
 $('speed').classList.toggle('on',speed>1);$('speed').setAttribute('aria-label','Kecepatan '+speed+' kali');
 $('speed').innerHTML=speed===1?'<i class="play"></i><i class="play"></i>':speed+'×';
 $('dotquest').hidden=!q;$('dotquest').textContent=q?.ready?'✓':'!';
 const unread=typeof unreadLetters==='function'?unreadLetters().length:(s.read?0:1);
 s.read=unread===0;
 $('dotmail').className=unread>1?'badge':'badge new';
 $('dotmail').textContent=unread>1?String(unread):'';
 $('dotmail').hidden=unread===0;
 $('dotmanage').hidden=!m.inactive.size&&!m.isolated&&m.use<=Math.min(m.power,m.water)&&m.netIncome>=0;$('dotmanage').textContent='!';
 updateGuideBadge();
 if(typeof updateEventBadge==='function')updateEventBadge();
 if(typeof updateMoveUndoUI==='function')updateMoveUndoUI();
 
}
function show(title,id,html){
 restoreInspection();
 if(!panel&&typeof sfx==='function')sfx('open');
 panel=id;$('shade').hidden=false;$('float').hidden=true;
 $('dialog').innerHTML='<div class="heading">'+art(id,38)+'<h2 id="dialogTitle">'+title+'</h2><button aria-label="Tutup" data-do="close">×</button></div><div class="body">'+html+'</div>';
}
function closeDialog(){
 restoreInspection();
 if(panel==='president'||panel==='natal'||panel==='newyear')$('shade').classList.remove('presidentDialog');
 if(pending){
  pending=null;cursor=null;stroke=[];
  $('shade').classList.remove('review');
  $('hud').classList.remove('reviewing');
  $('hud').inert=false;
 }
 panel=null;selected=null;$('shade').hidden=true
}
function visibleTools(arr){
 return arr.filter(n=>{
  if(n==='xmas_tree')return typeof xmasTreeVisible==='function'&&xmasTreeVisible(state);
  if(n==='hall')return activeCount(state,'hall')===0;
  if((buildingById[n]?.wave||0)>ACTIVE_WAVE+1)return false;
  return true;
 });
}
let trayGroup=null;
function syncTrayArrows(){
 const build=$('build'),el=build?.querySelector('.items');
 const prev=build?.querySelector('.trayNav.prev'),next=build?.querySelector('.trayNav.next');
 if(!el||!prev||!next)return;
 const max=Math.max(0,el.scrollWidth-el.clientWidth),overflow=max>4;
 prev.hidden=!overflow;next.hidden=!overflow;
 prev.disabled=el.scrollLeft<=2;next.disabled=el.scrollLeft>=max-2;
}
function scrollTray(dir){
 const el=$('build')?.querySelector('.items');
 if(!el)return;
 const step=Math.max(160,Math.round(el.clientWidth*.72));
 el.scrollBy({left:dir*step,behavior:'smooth'});
}
function choose(t){
 if(t&&((t==='hall'&&activeCount(state,'hall')>=1)||(t==='xmas_tree'&&pendingTreeYear(state)===null)))t=null;
 if(t!==mode||(guideTarget&&city.occ.has(key(...guideTarget))))guideTarget=null;
 if(t!=='move')moving=null;
 const prevItems=$('build')?.querySelector('.items'),prevScroll=prevItems?prevItems.scrollLeft:0,prevGroup=trayGroup;
 mode=t;cursor=null;stroke=[];badPreview=null;$('build').hidden=!t;$('float').hidden=true;
 screen.classList.toggle('tool',!!t);$('hud').classList.toggle('construct',!!t);
 document.querySelectorAll('#dock button').forEach(el=>el.classList.toggle('active',groups[el.textContent].includes(t)));
 if(!t){trayGroup=null;return}
 if(t==='xmas_tree'){
  trayGroup=null;
  const yr=pendingTreeYear(state)||2026;
  const label='<div class="cost">'+art('xmas_tree',29)+'Pohon Natal '+yr+' · <b class="plus">Gratis 🎄</b></div>';
  $('build').innerHTML='<div class="choices">'+label+actions(btn('find','Cari lahan'),btn('cancel','Selesai','primary'))+'</div><div id="tip">Hadiah kenangan Natal '+yr+'. Tidak menghasilkan koin, 0 biaya, dan gratis dipindah. Ketuk petak +.</div>';
  return
 }
 if(t==='move'){
  trayGroup=null;
  const m=moving&&state.cells[key(moving.x,moving.y)]===moving?moving:(moving=null);
  const mc=m?moveCost(m):0,mw=m?cellSize(m):1;
  const label=m?'<div class="cost">'+art(m.t,29)+types[m.t][0]+' ('+mw+'×'+mw+') · '+(mc?coins(mc):'<b class="plus">Gratis</b>')+'</div>':
   '<div class="cost">'+art('move',29)+'Pindah bangunan</div>';
  const info=m?'Geser bangunan atau ketuk lahan hijau di sisi jalan untuk memindahkannya. Level & koin tetap utuh.':
   'Ketuk atau tarik bangunan yang ingin dipindahkan. Dekorasi gratis; bangunan 10%–20% sesuai tingkat.';
  $('build').innerHTML='<div class="choices">'+label+actions(m?btn('find','Cari lahan'):'',m?btn('pickOther','Ganti'):'',btn('cancel','Selesai','primary'))+'</div><div id="tip">'+info+'</div>';
  return
 }
 const groupEntry=Object.entries(groups).find(([,v])=>v.includes(t));
 const groupName=groupEntry?groupEntry[0]:null,arr=groupEntry?groupEntry[1]:[];
 const keepScroll=prevGroup===groupName?prevScroll:0;
 trayGroup=groupName;
 const list=visibleTools(arr);
 const card=n=>{
  const sz=newSize(n),teaser=lockedTeasers[n];
  const levelLock=levelLocked(n,city.level);
  const hiOwned=n==='bundaran_hi'&&activeCount(state,'bundaran_hi')>=1;
  const loveLock=n==='love'&&state.quest<9;
  const locked=!!(teaser||levelLock||loveLock);
  const sub=teaser?'<small>Lv. '+teaser.lvl+' · Segera</small>':
   levelLock?'<small>Lv. '+buildingById[n].level+'</small>':
   hiOwned?'<small>Terpasang</small>':
   loveLock?'<small>Misi 10</small>':
   n==='hall'?'<small class="plus">Gratis</small>':
   n==='xmas_tree'?'<small class="plus">Gratis 🎄</small>':
   coins(buildCost(state,n));
  const tag='<em class="sizeTag">'+sz+'×'+sz+'</em>'+(locked?'<span class="lockBadge">'+art('lock',15)+'</span>':'');
  return '<button class="item '+(n===t?'active':'')+(locked?' locked':'')+(hiOwned?' owned':'')+'" data-do="tool-'+n+'">'+tag+art(n,45)+'<span>'+types[n][0]+'</span>'+sub+'</button>';
 };
 const items=list.length===1?'<div class="cost">'+art(t,29)+types[t][0]+(t==='road'?coins(buildCost(state,'road'))+' / ruas':'')+'</div>':
  '<div class="itemsWrap"><button type="button" class="trayNav prev" data-do="trayPrev" aria-label="Geser kiri" title="Geser kiri" hidden>‹</button><div class="items">'+list.map(card).join('')+'</div><button type="button" class="trayNav next" data-do="trayNext" aria-label="Geser kanan" title="Geser kanan" hidden>›</button></div>';
 const sz=newSize(t);
 let info=isDragRoad(t)?(t!=='road'?types[t][2]+' ':'')+(navigator.maxTouchPoints?'Ketuk satu petak atau tahan lalu tarik untuk jalan panjang.':'Klik satu petak atau tarik untuk jalan panjang.'):
  t==='future_bridge'?types[t][2]+' Ketuk petak sungai + di tepi jalan.':
  t==='clear'?'Pilih bangunan atau jalan untuk dibongkar.':
  types[t][2]+(sz>1?' ('+sz+'×'+sz+': hijau = pas, merah = terhalang).':'')+' Ketuk petak + atau tarik bangunan ke peta.';
 $('build').innerHTML='<div class="choices">'+items+actions(arr.length>1?btn('find','Cari lahan'):'',historyList.length?btn('undo','Urungkan'):'',btn('cancel','Selesai','primary'))+'</div><div id="tip">'+info+'</div>';
 const listEl=$('build').querySelector('.items');
 if(listEl){
  if(keepScroll)listEl.scrollLeft=keepScroll;
  const act=listEl.querySelector('.item.active');
  if(act){
   const lr=listEl.getBoundingClientRect(),ar=act.getBoundingClientRect();
   if(ar.left<lr.left)listEl.scrollLeft-=lr.left-ar.left+6;
   else if(ar.right>lr.right)listEl.scrollLeft+=ar.right-lr.right+6;
  }
  listEl.addEventListener('scroll',syncTrayArrows,{passive:true});
  syncTrayArrows();
  requestAnimationFrame(syncTrayArrows);
 }
}
function openMission(){
 const q=objective(state,city);
 if(!q){show('Kota impian','quest','<h3>Semua misi selesai!</h3><p>Selamat, Wali Kota '+esc(state.mayor)+'! Kota ini sudah punya semua yang kita butuhkan.</p><p class="note">Kalau nanti kita lupa jalan pulang, kita ketemu di Taman Cinta, ya? ♡</p><p>Kamu bisa terus membangun dan merawat kota ini.</p>'+actions(btn('mail','Buka surat','primary'),btn('close','Lanjut main')));return}
 show('Misi Wali Kota','quest','<small>MISI '+(state.quest+1)+' DARI '+missions.length+'</small><h3>'+q.name+'</h3><p>'+q.info+'</p>'+meter(q.progress,q.total)+row('Hadiah',coins(q.reward))+row('Pengalaman','+'+q.xp+' XP')+actions(btn(q.ready?'claim':'go',q.ready?'Ambil hadiah':q.tool==='road'&&!city.net.size?'Buat jalan':q.tool?'Mulai bangun':state.quest===4?'Pilih bangunan':'Kelola kota','primary')));
}
function openHappiness(){
 const m=city,s=state,face=happyFace(s,m);
 const mood=!s.pop?'Belum ada warga':m.happy>=75?'Warga sangat bahagia!':m.happy>=45?'Warga cukup nyaman':'Warga mulai mengeluh';
 const factors=happinessFactors(s,m);
 const rows=factors.map(f=>{
  const sign=f.delta>0?'+':'';
  const cls=f.delta<0?'minus':(f.max&&f.delta<f.max)?'':'plus';
  const badge=f.max?sign+f.delta+' / '+f.max:sign+f.delta+'%';
  return '<div class="happyRow"><div><b>'+f.label+'</b><small>'+f.hint+'</small></div><b class="'+cls+'">'+(f.detail||badge)+'</b></div>';
 }).join('');
 show('Kepuasan warga',face,
  '<div class="happyHero">'+art(face,48)+'<div><strong>'+(s.pop?m.happy+'%':'–')+'</strong><span>'+mood+'</span></div></div>'+
  (s.pop?rows:'<p>Bangun jalan, rumah, air, dan listrik supaya warga mulai pindah ke kotamu.</p>')+
  actions(btn('manage','Atur di Kelola','primary'),btn('close','Tutup')));
}
function manage(){
 const m=city,s=state;
 const check=(id,name,v)=>'<label class="row">'+name+'<input type="checkbox" id="'+id+'" '+(v?'checked':'')+'></label>';
 let warnings=[];
 if(m.isolated)warnings.push(m.isolated+' bangunan terputus dari jaringan utama. Sambungkan jalannya.');
 if(m.use>m.power)warnings.push('Tambahkan PLTB.');
 if(m.use>m.water)warnings.push('Bangun menara air.');
 if(m.inactive.size)warnings.push(tr('Residents need power cables and water pipes. Connect the road to both sources.','Warga mengeluhkan layanan terputus. Sambungkan jalan ke sumber listrik dan air.'));
 if(m.outOfPower>0)warnings.push(m.outOfPower+' bangunan tanpa sambungan kabel.');
 if(m.outOfWater>0)warnings.push(m.outOfWater+' bangunan tanpa sambungan pipa.');
 if(m.jobs<s.pop*.65)warnings.push('Buka bisnis untuk menambah pekerjaan.');
 if(m.health<s.pop)warnings.push('Klinik mulai penuh.');
 if(m.edu<s.pop)warnings.push('Tempatkan TK, sekolah, atau perpustakaan di dekat hunian.');
 if(m.green<s.pop)warnings.push('Warga butuh taman.');
 const {pph,biz,pbb}=taxRates(s);
 show('Kelola kota','manage','<small>'+esc(s.name)+' · Wali Kota '+esc(s.mayor||'Baru')+'</small>'+
 '<div class="note" id="finance"></div>'+
 '<h3>Kebijakan Pajak Indonesia (APBD)</h3>'+
 '<label class="row"><span>PPh 21 · Pajak Warga</span><b id="rate"></b></label><input type="range" aria-label="PPh 21 Warga" id="tax" min="4" max="18" value="'+pph+'">'+
 '<label class="row"><span>PPN &amp; PPh Badan · Bisnis</span><b id="bizRate"></b></label><input type="range" aria-label="PPN dan PPh Badan Bisnis" id="bizTax" min="4" max="18" value="'+biz+'">'+
 '<label class="row"><span>PBB-P2 · Pajak Bangunan</span><b id="pbbRate"></b></label><input type="range" aria-label="PBB-P2 Bangunan" id="pbbTax" min="1" max="5" value="'+pbb+'">'+
 '<details class="taxEdu"><summary>Catatan Pajak RI (Akuntansi)</summary>'+
 '<p><b>PPh 21:</b> pajak atas penghasilan warga/karyawan (UU HPP RI progresif 5%–35%).</p>'+
 '<p><b>PPN &amp; PPh Badan:</b> pajak konsumsi usaha (PPN standar RI 11%–12%) &amp; pajak laba badan/UMKM.</p>'+
 '<p><b>PBB-P2:</b> Pajak Bumi &amp; Bangunan daerah yang masuk ke Pendapatan Asli Daerah (PAD).</p>'+
 '<p><b>Surplus / Defisit:</b> pajak dan pendapatan area dikurangi biaya perawatan serta kebijakan setiap hari.</p></details>'+
 check('bus','Bus gratis (95 koin/hari)',s.bus)+check('festival','Festival kota (140 koin/hari)',s.festival)+
 '<small>'+tr('Above 9% income, 11% business or 2% property tax, each increase earns less and lowers happiness.','Di atas 9% pajak warga, 11% bisnis, atau 2% bangunan, setiap kenaikan memberi tambahan yang makin kecil dan menurunkan kepuasan.')+'</small>'+
  '<div id="preview"></div>'+actions(btn('apply','Terapkan','primary'),btn('close','Tutup'))+
 '<h3>Layanan kota</h3>'+row('Warga / hunian',fmt(s.pop)+' / '+fmt(m.beds))+row('Lowongan kerja',fmt(m.jobs))+
 [['Listrik',m.use,m.power],['Air',m.use,m.water],['Kesehatan',s.pop,m.health],['Pendidikan',s.pop,m.edu],['Ruang hijau',s.pop,m.green]].map(([n,v,c])=>row(n,fmt(v)+' / '+fmt(c),v>c?'minus':'plus')).join('')+
 '<p>'+(warnings.join(' ')||'Semua kebutuhan warga terpenuhi.')+'</p>'+(s.money<350&&s.grants!==s.day?btn('grant','Minta dana darurat +500','wide'):'')+
 '<small>Pajak dan pendapatan area masuk ke kas tiap tengah malam. Sebagian pendapatan usaha &amp; hunian juga bisa dipanen langsung dari koin emas di atas bangunan.</small>');
 for(const id of ['tax','bizTax','pbbTax','bus','festival'])$(id).oninput=preview;
 preview();
}
function policy(){return {tax:+$('tax').value,bizTax:+$('bizTax').value,pbbTax:+$('pbbTax').value,bus:$('bus').checked,festival:$('festival').checked}}
function preview(){
 const m=calculate({...state,...policy()});
 $('rate').textContent=$('tax').value+'%';
 $('bizRate').textContent=$('bizTax').value+'%';
 $('pbbRate').textContent=$('pbbTax').value+'%';
 const rate=typeof netPerMinute==='function'?netPerMinute(m):0;
 const rateText=rate>=1?'+'+fmt(Math.floor(rate)):rate>0?'+'+rate.toFixed(1).replace('.',','):'0';
 $('finance').innerHTML=
  row('PPh 21 (Warga)','+'+fmt(m.pphRev))+
  row('PPN &amp; PPh Badan (Bisnis)'+(m.hiBonus?' · HI +8%':''),'+'+fmt(m.bizRev))+
  row('PBB-P2 (Bangunan)','+'+fmt(m.pbbRev))+
  row(tr('Area income per day','Pendapatan area per hari'),'+'+fmt(m.areas.revenue))+
  row('Beban perawatan &amp; kebijakan','−'+fmt(m.spend))+
  row('Surplus / Defisit harian',cash(m.netIncome),m.netIncome<0?'minus':'plus')+
  row('Koin ketuk / jam game','+'+fmt(m.tapPerHour||0),'plus')+
  row('Koin offline / menit',rateText+' · maks. 8 jam',rate>0?'plus':'');
 const change=m.netIncome-city.netIncome;
 const difference=(change>0?'+':change<0?'−':'')+fmt(Math.abs(change));
 $('preview').innerHTML=row(tr('Daily balance change','Perubahan saldo harian'),difference,change<0?'minus':change>0?'plus':'')+
  row('Perkiraan kebahagiaan',m.happy+'%')+row('Perkiraan penduduk',fmt(m.target))+areaSummary(m);
}
function areaSummary(m){
 const a=m.areas;
 return row(tr('Area happiness','Kepuasan area'),'+'+a.mood+' / 6')+
  row(tr('Jobs from transport','Lowongan dari transportasi'),'+'+fmt(a.jobs))+
  row(tr('Education in reach / capacity','Pendidikan terjangkau / kapasitas'),fmt(m.edu)+' / '+fmt(m.eduCapacity))+
  row(tr('Library XP per day','XP perpustakaan per hari'),'+'+a.libraryXP+' XP')+
  row(tr('XP to level ','XP menuju level ')+(m.level+1),fmt(100-state.xp%100)+' XP');
}
function areaDetails(b){
 const id=key(b.x,b.y),areas=city.areas,source=areas.providers.get(id);
 const connect=tr('Connect to a road with power and water to activate bonuses.','Sambungkan ke jaringan jalan, listrik, dan air untuk mengaktifkan bonus.');
 const coinsDay=n=>'+'+fmt(n)+tr(' coins/day',' koin/hari');
 const jobs=n=>'+'+fmt(n)+tr(' jobs',' lowongan');
 if(source){
  const meta=utilityRangeMeta[b.t],covered=source.homes+source.businesses;
  const label=typeof tUtilLabel==='function'?tUtilLabel(b.t):meta.label;
  const area='<div class="areaCard areaProvider"><div class="areaHeader">'+label+' · '+tr('Range ','Radius ')+source.range+tr(' tiles',' petak')+
   '<b class="'+(source.active?'plus':'minus')+'">'+(source.active?tr('Active','Aktif'):tr('Inactive','Nonaktif'))+'</b></div>';
  let body=row(tr('Homes in range','Hunian terjangkau'),source.homes);
  if(source.capacity){
   body+=row(tr('Places assigned / capacity','Tempat terisi / kapasitas'),fmt(source.seats)+' / '+fmt(source.capacity));
   if(source.active&&covered&&!source.seats)body+='<small>'+tr('Nearby homes already have places elsewhere.','Hunian sekitar sudah mendapat tempat di fasilitas lain.')+'</small>';
   if(b.t==='library')body+=row(tr('XP bonus · citywide cap','Bonus XP · batas sekota'),source.active?tr('+1 XP/day','+1 XP/hari'):'0 XP');
  }else{
   body+=row(tr('Businesses in range','Bisnis terjangkau'),source.businesses);
   if(meta.mood){
    body+=row(tr('Local income','Pendapatan sekitar'),coinsDay(source.revenue))+
     (source.active?row(tr('City happiness from ','Kepuasan kota dari ')+label.toLowerCase(),'+'+areas.moodByType[b.t]+' / '+meta.mood):'');
   }else body+=row(tr('Local jobs','Lowongan sekitar'),jobs(source.jobs));
   const rate=meta.homeJobs?tr('Jobs per home / business','Lowongan per hunian / bisnis')+' · +'+meta.homeJobs+' / +'+meta.businessJobs:
    meta.coins?tr('+1 coin per home or business each day.','+1 koin per hunian atau bisnis setiap hari.'):
    tr('+2 coins per business each day.','+2 koin per bisnis setiap hari.');
   body+='<small>'+rate+'</small>';
   if(source.active&&covered>source.credited)body+='<small>'+tr('Lots credited to this provider (nearest only)','Bangunan yang menerima bonus dari sini (layanan terdekat)')+' · '+source.credited+' / '+covered+'</small>';
  }
  return area+body+(!source.active?'<small>'+connect+'</small>':'')+'</div>';
 }
 if(!tapRates[b.t])return '';
 const lot=areas.lots.get(id);
 const rows=(lot?.services||[]).map(s=>{
  const name=typeof tName==='function'?tName(s.t):types[s.t][0];
  const bonuses=[];
  if(utilityRangeMeta[s.t].mood)bonuses.push(tr('Mood','Kepuasan'));
  if(s.coins)bonuses.push(coinsDay(s.coins));
  if(s.jobs)bonuses.push(jobs(s.jobs));
  if(s.seats)bonuses.push(fmt(s.seats)+tr(' places',' tempat'));
  return row(name,bonuses.join(' · '));
 }).join('');
 return '<div class="areaCard"><div class="areaHeader">'+tr('Local services','Layanan sekitar')+'</div>'+
  (rows||'<small>'+(lot?tr('No area bonuses here yet.','Belum ada bonus area di sini.'):connect)+'</small>')+'</div>';
}
function inspect(b){
 selected=b;
 const w=cellSize(b);
 if(b.t==='hall'){
  if(city.v1){manage();return}
  const tier=hallTier(city.level);
  const nextLv=[0,3,6,10,0][tier];
  const pwr=[0,10,20,35,55][tier],jobs=[0,8,14,22,32][tier];
  const ready=city.linked(b.x,b.y,w);
  show('Kantor Wali Kota','hall',
   '<small>TINGKAT BALAI '+tier+' / 4 · UKURAN '+w+'×'+w+'</small>'+
   '<p>'+types.hall[2]+(nextLv?' Tampilan berikutnya terbuka otomatis di <b>Level '+nextLv+'</b>.':' Tampilan puncak Istana Balai Kota Emas sudah aktif!')+'</p>'+
   row('Listrik & air bawaan',fmt(pwr)+' / '+fmt(pwr))+
   row('Jangkauan utilitas',1+' petak')+
   row('Staf pemerintahan',fmt(jobs)+' lowongan')+
   row('Akses jalan',ready?'Terhubung':'Terputus',ready?'plus':'minus')+
   actions(btn('manage','Kelola kota','primary'),btn('startMove','Pindah'),btn('close','Tutup')));
  return
 }
 const [name,,info,effects]=types[b.t];
 const label={jobs:'Pekerjaan',beds:'Hunian',use:'Listrik dan air',green:'Kapasitas taman',cost:'Biaya per hari',tax:'Potensi pajak (10%)',edu:'Pendidikan',health:'Kesehatan',water:'Air bersih',power:'Listrik'};
 const street=isRoad(b.t),unique=b.t==='bundaran_hi'||b.t==='xmas_tree';
 if(b.t==='xmas_tree'){
  const yr=b.year||2026,ready=city.linked(b.x,b.y,w);
  show('Pohon Natal '+yr,'xmas_tree',
   '<small>KENANGAN NATAL '+yr+' · BARANG LIMITED</small>'+
   '<p>Hadiah limited Natal '+yr+' (tidak bisa dibeli dan tidak bisa hilang). Boleh dipajang terus di luar musim dingin, atau disimpan ke koleksi dan dipasang lagi kapan saja.</p>'+
   row('Ruang hijau',fmt(types.xmas_tree[3].green))+
   row('Biaya perawatan','0 koin')+
   row('Pindah / simpan','Gratis','plus')+
   row('Akses jalan',ready?'Terhubung':'Terputus',ready?'plus':'minus')+
   actions(btn('startMove','Pindah'),btn('storeKeepsake','Simpan','primary')));
  return
 }
 const text=Object.entries(effects).filter(([k])=>k!=='edu'||!utilityRangeMeta[b.t]?.area).map(([k,n])=>row(label[k],fmt(n*b.l))).join('');
 let ready=street?city.net.has(key(b.x,b.y)):city.linked(b.x,b.y,w);
 const sub=street?'':(unique?'LANDMARK UNIK':'TINGKAT '+b.l+' / 3')+(w>1?' · UKURAN '+w+'×'+w:'');
 const rng=utilityRangeMeta[b.t]&&!utilityRangeMeta[b.t].area?coverageStats(state,city,b):null;
 const needsUtil=needsService(b.t);
 const bk=key(b.x,b.y);
 const pIn=needsUtil&&city.powerCovered?.has(bk),wIn=needsUtil&&city.waterCovered?.has(bk);
 const networkRow=supplyType(b.t)?row(tr('Road network','Jaringan jalan'),tr('1 tile from cables and pipes','1 petak dari kabel dan pipa')):'';
 const extraRows=networkRow+(rng?row('Jangkauan '+utilityRangeMeta[b.t].label,rng.range+' petak','plus')+(rng.total?row('Bangunan terjangkau',rng.covered+' / '+rng.total,rng.covered===rng.total?'plus':''):''):'')+
  (needsUtil?row('Aliran listrik',pIn?'Terjangkau':'Di luar jangkauan',pIn?'plus':'minus'):'')+
  (needsUtil?row('Aliran air',wIn?'Terjangkau':'Di luar jangkauan',wIn?'plus':'minus'):'');
 show(name,b.t==='bridge'?'future_bridge':b.t,(sub?'<small>'+sub+'</small>':'')+'<p>'+info+'</p>'+areaDetails(b)+text+extraRows+
 (b.t==='bundaran_hi'?row('Bonus landmark','+8% bisnis (PPN &amp; PPh Badan)','plus'):'')+
 row('Akses jalan',ready?'Terhubung':'Terputus',ready?'plus':'minus')+
 (b.t==='love'?'<p>Di antara semua tempat di kota ini, kamu tetap alamat favoritku. ♡</p>':'')+
 actions(!street&&!unique&&b.l<buildingById[b.t].max?btn('upgrade','Tingkatkan '+coins(upgradeFee(b)),'primary'):'',canMoveBuilding(city,b)?btn('startMove','Pindah'):'',b.t!=='bridge'?btn('remove','Bongkar','danger'):btn('close','Tutup')))
 if(utilityRangeMeta[b.t]?.area)focusArea();
}
const upgradeFee=b=>Math.floor(types[b.t][1]*(b.l===1?.75:1.25));
function settings(){
 const ver='v'+GAME_VERSION;
 show('Pengaturan','gear','<small>Happy Pixel '+ver+' · Hari '+state.day+' · <span id="saveStatus">'+saveStatus()+'</span></small>'+
  '<small id="saveLog">'+saveLog()+'</small>'+
 (typeof installPrompt!=='undefined'&&installPrompt?btn('installPWA','Pasang di layar utama','wide primary'):'')+
 (typeof isChristmas==='function'&&isChristmas()?btn('natal',art('gift',24)+'Event Natal','wide primary'):'')+
 (typeof isNewYear==='function'&&isNewYear()?btn('newyear',art('firework',24)+'Event Tahun Baru','wide primary'):'')+
 btn('president',art('president',28)+'Panduan Presiden','wide')+
 btn('personal','Ubah profil','wide primary')+
 btn('music','Musik latar: '+(music?'Aktif':'Nonaktif'),'wide')+
 btn('audio','Efek suara: '+(sound?'Aktif':'Nonaktif'),'wide')+
 (typeof weatherFx==='boolean'?btn('weatherFx','Efek salju & lampu: '+(weatherFx?'Aktif':'Hemat baterai'),'wide'):'')+
 btn('help','Cara main','wide')+
 actions(btn('download','Unduh progres'),btn('import','Muat progres'))+
 actions(btn('copyCode','Salin kode save'),btn('pasteCode','Tempel kode save'))+
 (legacyCity?btn('legacy','Muat salinan kota lama','wide'):''))
}
function personal(){
 show('Profil kota','heart','<div class="form"><label>Nama kota<input id="inputName" maxlength="22" value="'+esc(state.name)+'"></label><label>Nama wali kota<input id="inputMayor" maxlength="24" value="'+esc(state.mayor)+'"></label></div>'+
 '<p>Progres kotamu tersimpan otomatis di satu akun ini.</p>'+actions(btn('close','Batal'),btn('profileSave','Simpan','primary')))
}
function download(name,text,type){
 const url=URL.createObjectURL(new Blob([text],{type}));
 const a=document.createElement('a');a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),3000)
}
function personalize(){
 state.name=$('inputName').value.trim()||GAME_TITLE;state.mayor=$('inputMayor').value.trim()||'Nara';
 closeDialog();changed();
 toast('Profil tersimpan');ding(true)
}

