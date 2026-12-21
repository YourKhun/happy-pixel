'use strict';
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
const custom=()=>({name:cityTitle(gift.name),mayor:gift.mayor||'Nara',note:gift.note||greeting});
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const btn=(act,text,cls='')=>'<button class="btn '+cls+'" data-do="'+act+'">'+text+'</button>';
const row=(name,v,cls='')=>'<div class="row"><span>'+name+'</span><b class="'+cls+'">'+v+'</b></div>';
const actions=(...list)=>'<div class="actions">'+list.join('')+'</div>';
const coins=v=>'<span class="cost">'+art('coins',19)+fmt(v)+'</span>';
const meter=(v,n)=>'<div class="line"><span class="bar"><i style="width:'+clamp(100*v/n,0,100)+'%"></i></span><b>'+v+' / '+n+'</b></div>';
let speed=1,paused=false,sound=true,panel=null,historyList=[],noticeTimer,storageOK=true,audioCtx,splash=null;
const loadingOpen=()=>!!(splash&&splash.isConnected&&splash.style.opacity!=='0');
function ding(win=false){
 if(!sound||!window.AudioContext)return;
 try{
  audioCtx??=new AudioContext();
  if(audioCtx.state==='suspended')audioCtx.resume();
  const t=audioCtx.currentTime;
  (win?[523,659,784,1046]:[690,880]).forEach((f,i)=>{
   const o=audioCtx.createOscillator(),a=audioCtx.createGain(),at=t+i*(win?.085:.048);
   o.type='sine';o.frequency.value=f;a.gain.setValueAtTime(.045,at);a.gain.exponentialRampToValueAtTime(.0001,at+.2);
   o.connect(a).connect(audioCtx.destination);o.start(at);o.stop(at+.21);
  })
 }catch{}
}
function toast(str){
 $('toast').textContent=str;$('toast').hidden=false;clearTimeout(noticeTimer);
 if(!loadingOpen())noticeTimer=setTimeout(()=>$('toast').hidden=true,2600)
}
function changed(){city=calculate(state);hud();save()}
function initHUD(){
 const favicon=document.createElement('link');
 favicon.rel='icon';favicon.href=icon('heart');document.head.appendChild(favicon);
 $('face').innerHTML=art('avatar',58);$('edit').innerHTML=art('pencil',20);
 $('xpHeart').innerHTML=art('heart',24);
 $('settings').innerHTML=art('gear',37);$('center').innerHTML=art('center',32);
 $('stats').innerHTML=['coins','people','happy'].map((t,i)=>'<button class="panel stat" title="'+['Keuangan','Penduduk','Kebahagiaan'][i]+'" data-do="manage">'+art(t)+'<span id="stat'+i+'"></span></button>').join('');
 $('quick').innerHTML=[['quest','Misi'],['mail','Surat'],['manage','Kelola']].map(([id,name])=>'<button class="panel" data-do="'+id+'">'+art(id)+name+'<span class="badge" id="dot'+id+'" hidden></span></button>').join('');
 $('dock').innerHTML=Object.entries(groups).map(([name,a],i)=>'<button data-do="group-'+name+'" title="'+name+' ('+(i+1)+')">'+art(['road','home','shop','clinic','park','clear'][i])+name+'</button>').join('');
 hud()
}
function hud(){
 const s=state,m=city,q=objective(s,m);
 document.title=GAME_TITLE+' · '+(s.name===GAME_TITLE?'Kota kita berdua':s.name);
 $('cityName').textContent=s.name;
 $('cityName').style.fontSize=clamp(333/s.name.length,18,34)+'px';
 $('lvl').textContent='Lv. '+m.level;$('xp').style.width=s.xp%100+'%';
 $('profile').title='Wali Kota '+s.mayor+' · '+s.xp%100+'/100 XP · Ubah profil';
 $('stat0').textContent=fmt(s.money);$('stat1').textContent=fmt(s.pop);$('stat2').textContent=s.pop?m.happy+'%':'–';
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
 $('dotmanage').hidden=!m.isolated&&m.use<=Math.min(m.power,m.water)&&m.netIncome>=0;$('dotmanage').textContent='!';
 updateGuideBadge();
 
}
function show(title,id,html){
 panel=id;$('shade').hidden=false;$('float').hidden=true;
 $('dialog').innerHTML='<div class="heading">'+art(id,38)+'<h2 id="dialogTitle">'+title+'</h2><button aria-label="Tutup" data-do="close">×</button></div><div class="body">'+html+'</div>';
}
function closeDialog(){
 if(panel==='president')$('shade').classList.remove('presidentDialog');
 if(pending){
  pending=null;cursor=null;stroke=[];
  $('shade').classList.remove('review');
  $('hud').classList.remove('reviewing');
  $('hud').inert=false;
 }
 panel=null;selected=null;$('shade').hidden=true
}
function choose(t){
 if(t!==mode||(guideTarget&&state.cells[key(...guideTarget)]))guideTarget=null;
 mode=t;cursor=null;stroke=[];$('build').hidden=!t;$('float').hidden=true;
 screen.classList.toggle('tool',!!t);$('hud').classList.toggle('construct',!!t);
 document.querySelectorAll('#dock button').forEach(el=>el.classList.toggle('active',groups[el.textContent].includes(t)));
 if(!t)return;
 const arr=Object.values(groups).find(v=>v.includes(t));
 const items=arr.length===1?'<div class="cost">'+art(t,29)+types[t][0]+(t==='road'?coins(50)+' / ruas':'')+'</div>':
 '<div class="items">'+arr.map(n=>'<button class="item '+(n===t?'active':'')+'" data-do="tool-'+n+'">'+art(n,45)+types[n][0]+(n==='love'&&state.quest<9?'<small>Misi 10</small>':coins(types[n][1]))+'</button>').join('')+'</div>';
 let info=t==='road'?(navigator.maxTouchPoints?'Ketuk satu petak atau tahan lalu tarik untuk jalan panjang.':'Klik satu petak atau tarik untuk jalan panjang.'):t==='clear'?'Pilih bangunan atau jalan untuk dibongkar.':types[t][2]+' Ketuk petak +.';
 $('build').innerHTML='<div class="choices">'+items+actions(arr.length>1?btn('find','Cari lahan'):'',historyList.length?btn('undo','Urungkan'):'',btn('cancel','Selesai','primary'))+'</div><div id="tip">'+info+'</div>'
}
function openMission(){
 const q=objective(state,city);
 if(!q){show('Kota impian','quest','<h3>Semua misi selesai!</h3><p>Selamat, Wali Kota '+esc(state.mayor)+'! Kota ini sudah punya semua yang kita butuhkan.</p><p class="note">Kalau nanti kita lupa jalan pulang, kita ketemu di Taman Cinta, ya? ♡</p><p>Kamu bisa terus membangun dan merawat kota ini.</p>'+actions(btn('mail','Buka surat','primary'),btn('close','Lanjut main')));return}
 show('Misi Wali Kota','quest','<small>MISI '+(state.quest+1)+' DARI '+missions.length+'</small><h3>'+q.name+'</h3><p>'+q.info+'</p>'+meter(q.progress,q.total)+row('Hadiah',coins(q.reward))+row('Pengalaman','+40 XP')+actions(btn(q.ready?'claim':'go',q.ready?'Ambil hadiah':q.tool==='road'&&!city.net.size?'Buat jalan':q.tool?'Mulai bangun':state.quest===4?'Pilih bangunan':'Kelola kota','primary')));
}
function manage(){
 const m=city,s=state;
 const check=(id,name,v)=>'<label class="row">'+name+'<input type="checkbox" id="'+id+'" '+(v?'checked':'')+'></label>';
 let warnings=[];
 if(m.isolated)warnings.push(m.isolated+' bangunan terputus dari jaringan utama. Sambungkan jalannya.');
 if(m.use>m.power)warnings.push('Tambahkan PLTB.');
 if(m.use>m.water)warnings.push('Bangun menara air.');
 if(m.jobs<s.pop*.65)warnings.push('Buka bisnis untuk menambah pekerjaan.');
 if(m.health<s.pop)warnings.push('Klinik mulai penuh.');
 if(m.edu<s.pop)warnings.push('Tambahkan sekolah.');
 if(m.green<s.pop)warnings.push('Warga butuh taman.');
 show('Kelola kota','manage','<small>'+esc(s.name)+' · Wali Kota '+esc(s.mayor)+'</small>'+
 '<div class="note" id="finance"></div>'+
 '<label class="row">Pajak warga dan bisnis <b id="rate"></b></label><input type="range" aria-label="Pajak" id="tax" min="4" max="18" value="'+s.tax+'">'+
 check('bus','Bus gratis (95 koin/hari)',s.bus)+check('festival','Festival kota (140 koin/hari)',s.festival)+
 '<div id="preview"></div>'+actions(btn('apply','Terapkan','primary'),btn('close','Tutup'))+
 '<h3>Layanan kota</h3>'+row('Warga / hunian',fmt(s.pop)+' / '+fmt(m.beds))+row('Lowongan kerja',fmt(m.jobs))+
 [['Listrik',m.use,m.power],['Air',m.use,m.water],['Kesehatan',s.pop,m.health],['Pendidikan',s.pop,m.edu],['Ruang hijau',s.pop,m.green]].map(([n,v,c])=>row(n,fmt(v)+' / '+fmt(c),v>c?'minus':'plus')).join('')+
 '<p>'+(warnings.join(' ')||'Semua kebutuhan warga terpenuhi.')+'</p>'+(s.money<350&&s.grants!==s.day?btn('grant','Minta dana darurat +500','wide'):'')+
 '<small>Pemasukan dan biaya dihitung saat tengah malam. Warga pindah secara bertahap mengikuti kapasitas hunian, akses layanan, dan pekerjaan.</small>');
 for(const id of ['tax','bus','festival'])$(id).oninput=preview;
 preview();
}
function policy(){return {tax:+$('tax').value,bus:$('bus').checked,festival:$('festival').checked}}
function preview(){
 const m=calculate({...state,...policy()});$('rate').textContent=$('tax').value+'%';
 const rate=typeof netPerMinute==='function'?netPerMinute(m):0;
 const rateText=rate>=1?'+'+fmt(Math.floor(rate)):rate>0?'+'+rate.toFixed(1).replace('.',','):'0';
 $('finance').innerHTML=row('Pendapatan harian','+'+fmt(m.earn))+row('Biaya harian','−'+fmt(m.spend))+row('Saldo per hari',cash(m.netIncome),m.netIncome<0?'minus':'plus')+row('Koin offline / menit',rateText+' · maks. 8 jam',rate>0?'plus':'');
 $('preview').innerHTML=row('Perkiraan kebahagiaan',m.happy+'%')+row('Perkiraan penduduk',fmt(m.target));
}
function inspect(b){
 selected=b;
 if(b.t==='hall'){manage();return}
 const [name,,info,effects]=types[b.t];
 const label={jobs:'Pekerjaan',beds:'Hunian',use:'Listrik dan air',green:'Kapasitas taman',cost:'Biaya per hari',tax:'Potensi pajak (10%)',edu:'Pendidikan',health:'Kesehatan',water:'Air bersih',power:'Listrik'};
 const street=isRoad(b.t);
 const text=Object.entries(effects).map(([k,n])=>row(label[k],fmt(n*b.l))).join('');
 let ready=street?city.net.has(key(b.x,b.y)):city.linked(b.x,b.y);
 show(name,street?'road':b.t,(!street?'<small>TINGKAT '+b.l+' / 3</small>':'')+'<p>'+info+'</p>'+text+row('Akses jalan',ready?'Terhubung':'Terputus',ready?'plus':'minus')+
 (b.t==='love'?'<p>Di antara semua tempat di kota ini, kamu tetap alamat favoritku. ♡</p>':'')+
 actions(!street&&b.l<3?btn('upgrade','Tingkatkan '+coins(upgradeFee(b)),'primary'):'',b.t!=='bridge'?btn('remove','Bongkar','danger'):btn('close','Tutup')))
}
const upgradeFee=b=>Math.floor(types[b.t][1]*(b.l===1?.75:1.25));
function settings(){
 const ver=typeof APP_VERSION==='string'?APP_VERSION:'v5';
 show('Pengaturan','gear','<small>Happy Pixel '+ver+' · Hari '+state.day+' · <span id="saveStatus">'+saveStatus()+'</span></small>'+
 (typeof installPrompt!=='undefined'&&installPrompt?btn('installPWA','Pasang di layar utama','wide primary'):'')+
 btn('president',art('president',28)+'Panduan Presiden','wide')+
 btn('personal','Ubah profil','wide primary')+btn('audio','Suara '+(sound?'aktif':'nonaktif'),'wide')+btn('help','Cara main','wide')+
 actions(btn('download','Unduh progres'),btn('import','Muat progres'))+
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

