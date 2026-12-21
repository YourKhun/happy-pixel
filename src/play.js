'use strict';
let simClock=0;
function record(coords){
 historyList.push({entries:coords.map(([x,y])=>[key(x,y),state.cells[key(x,y)]||null]),xp:state.xp,built:{...state.built},money:state.money});
 if(historyList.length>15)historyList.shift()
}
// A preview never owns or mutates a map cell. Check again at confirmation.
let pending=null;
function plan(points,t){
 const valid=points.filter(([x,y])=>t!=='road'||!isRoad(state.cells[key(x,y)]?.t));
 if(!valid.length){toast('Jalan sudah ada');return}
 for(const pt of valid){
  const msg=reason(state,city,...pt,t);
  if(msg){toast(msg);return}
 }
 const cost=types[t][1]*valid.length;
 if(cost>state.money){toast('Koin belum cukup untuk seluruh jalur');return}
 return {points:valid,t,cost};
}
function confirmWork(action){
 if(!pending||((pending.t==='clear')!==(action==='confirmRemove')))return;
 const job=plan(pending.points,pending.t);
 closeDialog();
 if(!job)return;
 const {points:valid,t}=job;
 const q=objective(state,city),prev=city.level,before=state.money,previousGuide=guideGoal();
 const previousExt=!!(previousGuide&&nextGuideAction(previousGuide).extension);
 record(valid);
 for(const [x,y] of valid)setCell(state,x,y,t);
 changed();ding();choose(mode);
 if(afterGuideBuild(previousGuide,t,previousExt))return;
 if(!q?.ready&&objective(state,city)?.ready){toast('Misi selesai! Ambil hadiah di Misi.');ding(true)}
 else if(city.level>prev)toast('Naik ke level '+city.level+'!');
 else toast((t==='clear'?'Dibongkar':types[t][0]+(valid.length>1?' × '+valid.length:''))+'  ·  '+cash(state.money-before)+' koin')
}
function review(job,name,icon,warning=''){
 pending=job;
 cursor=null;stroke=[];$('toast').hidden=true;
 const remove=job.t==='clear';
 const amount=remove?price(selected):-job.cost;
 panel='review';
 $('hud').inert=true;
 $('hud').classList.add('reviewing');
 $('float').hidden=true;
 $('shade').classList.add('review');
 $('shade').hidden=false;
 $('dialog').innerHTML='<div class="reviewInfo">'+art(icon,44)+'<div><h2 id="dialogTitle">'+
  (remove?'Bongkar ':'Bangun ')+name+'?</h2><div class="reviewPrice">'+art('coins',20)+
  '<b class="'+(remove?'plus':'minus')+'">'+cash(amount)+'</b><span>Saldo akhir '+fmt(state.money+amount)+'</span></div></div></div>'+
  actions(btn('close','Batal'),remove?btn('confirmRemove','Bongkar','danger'):btn('confirmBuild','Bangun','primary'))+
  (warning?'<div class="warning">'+warning+'</div>':'');
 $('dialog').querySelector('[data-do="close"]').focus({preventScroll:true});
}
function buildPrompt(points,t){
 const job=plan(points,t);
 if(!job)return;
 const label=t==='road'?job.points.length+' ruas jalan':types[t][0];
 review(job,label,t);
}
function removePrompt(b){
 const job=plan([[b.x,b.y]],'clear');
 if(!job)return;
 selected=b;const cells={...state.cells};delete cells[key(b.x,b.y)];
 const after=calculate({...state,cells});
 const cut=Object.values(cells).filter(c=>!isRoad(c.t)&&c.t!=='hall'&&city.linked(c.x,c.y)&&!after.linked(c.x,c.y)).length;
 review(job,types[b.t][0],b.t,cut?cut+' bangunan akan kehilangan akses jalan.':'')
}
function findLot(){
 let best=Infinity,lot,tilePos;
 for(let i=-15;i<=15;i++)for(let j=-15;j<=15;j++){
  if(river(i,j)||state.cells[key(i,j)]||!city.linked(i,j))continue;
  if(guideTarget&&i===guideTarget[0]&&j===guideTarget[1])continue;
  const [x,y]=coords(i,j),d=Math.hypot(x-camera.x,y-camera.y);
  if(d<best&&d>15){best=d;lot=[x,y];tilePos=[i,j]}
 }
 if(!lot){toast('Perluas jalan untuk membuka lahan baru');return}
 if(guideTarget){focusGuideSpot(tilePos);return}
 [camera.x,camera.y]=lot;cursor=null;
}
function goHome(){
 camera={x:0,y:-6,zoom:1};fit();cursor=null;
}
function zoom(n,x=screen.width/2,y=screen.height/2){
 const a=x/screen.width-.5,b=y/screen.height-.5,oldW=screen.width,oldH=screen.height;
 camera.zoom=clamp(n,.56,1.85);fit();camera.x+=a*(oldW-screen.width);camera.y+=b*(oldH-screen.height);bound()
}
function bound(){
 const [u,v]=unproject(screen.width/2,screen.height/2);
 [camera.x,camera.y]=coords(clamp(u,-15,15),clamp(v,-15,15));
}
function celebrate(){
 if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 const count=state.quest===missions.length?42:16;
 for(let i=0;i<count;i++){
  const fx=new Image();fx.src=icon('heart');
  const x=Math.random()*100,y=16+Math.random()*86,size=12+Math.floor(Math.random()*18);
  fx.style.cssText='position:fixed;pointer-events:none;left:'+x+'%;top:'+y+'%;width:'+size+'px;height:'+size+'px';
  document.body.appendChild(fx);
  const motion=fx.animate([{opacity:0,transform:'translateY(10px)'},{opacity:1,offset:.18},{opacity:0,transform:'translateY(-140px)'}],{duration:1350+Math.random()*700,delay:Math.random()*400,fill:'both'});
  motion.onfinish=()=>fx.remove()
 }
}
function handle(action){
 if(pending&&!['close','confirmBuild','confirmRemove'].includes(action))return;
 if(action.startsWith('group-')){
  const arr=groups[action.slice(6)];choose(arr.includes(mode)?null:arr[0]);return
 }
 if(action.startsWith('tool-')){
  const t=action.slice(5);
  if(t==='love'&&state.quest<9){toast('Taman Cinta terbuka pada misi terakhir');return}
  choose(t);return
 }
 if(action.startsWith('letter-')){openMail(action.slice(7));return}
 const q=objective(state,city);
 switch(action){
  case 'president':openGuide();break;
  case 'guideNext':followGuide();break;
  case 'guideFunds':closeDialog();objective(state,city)?.ready?openMission():manage();break;
  case 'pause':paused=!paused;hud();break;
  case 'speed':speed=speed===1?3:speed===3?8:1;paused=false;hud();break;
  case 'center':goHome();break;
  case 'landscape':toggleLandscape();break;
  case 'in':zoom(camera.zoom*1.2);break;
  case 'out':zoom(camera.zoom/1.2);break;
  case 'cancel':choose(null);break;
  case 'find':findLot();break;
  case 'undo':{
   const h=historyList.pop();
   if(!h)return;
   const hadGuide=!!guideTarget;
   for(const [k,v] of h.entries)if(v)state.cells[k]=v;else delete state.cells[k];
   Object.assign(state,{money:h.money,xp:h.xp,built:h.built});changed();choose(mode);
   if(hadGuide&&state.tutorial==='active'){
    const goal=guideGoal(),act=goal&&nextGuideAction(goal);
    if(act?.spot&&act.tool===mode)focusGuideSpot(act.spot);
   }
   toast('Perubahan diurungkan');break
  }
  case 'settings':settings();break;
  case 'personal':personal();break;
  case 'profileSave':personalize();break;
  case 'audio':sound=!sound;try{localStorage.setItem('amora.sound',sound?'on':'off')}catch{}ding();settings();break;
  case 'download':save();download('Happy-Pixel-hari-'+state.day+'.json',JSON.stringify(state),'application/json');break;
  case 'import':$('import').click();break;
  case 'legacy':if(legacyCity)confirmLoad(JSON.parse(JSON.stringify(legacyCity)));break;
  case 'help':
   show('Cara main','quest','<h3>1. Buat jalan</h3><p>Ketuk Jalan, lalu ketuk petak untuk satu ruas. Di HP, tahan lalu tarik untuk beberapa ruas. Cek harga dan tekan Bangun untuk menyetujui. Sambungkan ruas berikutnya ke jalan pertama. Ketuk Selesai untuk kembali ke menu.</p><h3>2. Pilih lahan</h3><p>Ketuk Hunian, pilih Rumah, lalu ketuk petak bertanda + di sisi jalan. Geser dengan satu jari untuk menjelajah. Cubit dengan dua jari untuk zoom. Putar HP ke samping atau pilih Mendatar untuk layar lebar. Ketuk bangunan untuk meningkatkan kapasitasnya.</p><h3>3. Penuhi kebutuhan</h3><p>Lihat kebutuhan dan atur pajak di Kelola. Setiap tengah malam, kota menerima pemasukan setelah dikurangi biaya.</p><h3>4. Selesaikan misi</h3><p>Ambil hadiah di Misi. Selesaikan sembilan misi untuk membuka Taman Cinta.</p><small>Spasi untuk jeda, 1–6 untuk menu bangun, Esc untuk menutup. Kota tersimpan di browser ini. Unduh progres untuk pindah perangkat.</small>'+actions(btn('close','Mengerti','primary')));break;
  case 'mail':openMail();break;
  case 'claimOffline':claimOfflineReward();break;
  case 'installPWA':installPWA();break;
  case 'quest':openMission();break;
  case 'go':closeDialog();if(q.tool){choose(q.tool);if(innerWidth<611&&mode!=='road')findLot()}else if(state.quest===4){choose(null);toast('Ketuk rumah, toko, atau layanan untuk meningkatkannya.')}else manage();break;
  case 'claim':
   if(q?.ready){
    historyList=[];state.money+=q.reward;state.xp+=40;state.quest++;changed();choose(null);ding(true);celebrate();
    if(state.quest===missions.length){openMission();break}
    show('Misi selesai!','quest','<h3>'+esc(q.name)+'</h3>'+row('Hadiah diterima',coins(q.reward))+row('Pengalaman','+40 XP')+'<p>Misi berikutnya · '+objective(state,city).name+'</p>'+actions(btn('close','Tutup'),btn('quest','Lihat misi','primary')))
   }break;
  case 'manage':manage();break;
  case 'apply':Object.assign(state,policy());changed();closeDialog();toast('Kebijakan baru diterapkan');break;
  case 'grant':
   if(state.money<350&&state.grants!==state.day){state.money+=500;state.grants=state.day;historyList=[];changed();choose(mode);manage()}break;
  case 'upgrade':{
   const b=selected,cost=upgradeFee(b);
   if(state.money<cost){toast('Koin belum cukup');$('dialog').querySelector('h2').textContent='Koin belum cukup';break}
   b.l++;state.money-=cost;state.upgrades++;state.xp+=15;historyList=[];
   changed();ding(true);closeDialog();choose(mode);
   toast(objective(state,city)?.ready?'Misi selesai! Ambil hadiahnya.':types[b.t][0]+' kini tingkat '+b.l);break
  }
  case 'remove':removePrompt(selected);break;
  case 'confirmBuild':case 'confirmRemove':confirmWork(action);break;
  case 'close':{
   const was=panel;closeDialog();
   if(was!=='offline'&&was!=='president'&&state.offlineReward&&!storageBlocked)openOfflineReward();
   break
  }
 }
}
function startOver(){
 historyList=[];paused=false;speed=1;simClock=0;
 closeDialog();choose(null);goHome();changed();resumeGuide()
}
function hit(x,y){
 for(let i=hits.length-1;i>=0;i--){
  const c=hits[i],dx=Math.floor(x-c.X)+52,dy=Math.floor(y-c.Y)+174;
  if(dx>=0&&dx<104&&dy>=0&&dy<202&&c.pic.arr[4*(dy*104+dx)+3]>120)return c.b;
 }
 const [i,j]=unproject(x,y).map(Math.round);
 return state.cells[key(i,j)]
}
function tap(x,y){
 if(panel)return;
 const [i,j]=unproject(x,y).map(Math.round);
 if(mode==='clear'){
  const b=hit(x,y);
  if(!b){toast('Pilih bangunan atau jalan');return}
  const msg=reason(state,city,b.x,b.y,mode);
  if(msg)toast(msg);else removePrompt(b);return
 }
 if(mode){buildPrompt(stroke.length?stroke:[[i,j]],mode);return}
 for(const p of bubbles)if(Math.hypot(p.x-x,p.y-y)<(p.type==='balloon'?23:14)){
  if(p.type==='warn')manage();
  else if(p.type==='heart'){handle('mail')}
  else if(!state.collected[p.id]){
   const n=p.type==='balloon'?150:75;historyList=[];state.collected[p.id]=true;state.money+=n;state.xp+=3;
   toast('Hadiah harian +'+n+' koin');ding(true);changed()
  }
  return
 }
 const b=hit(x,y);
 if(b){inspect(b);return}
  if(!inside(i,j)||river(i,j)){toast(river(i,j)?'Sungai':'Di luar batas kota');return}
 choose(city.linked(i,j)?'home':'road');cursor=[i,j];
}
function route([x,y],[i,j]){
 const a=[[x,y]];
 while(x!==i){x+=Math.sign(i-x);a.push([x,y])}
 while(y!==j){y+=Math.sign(j-y);a.push([x,y])}
 return a;
}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-do]');
 if(b)handle(b.dataset.do);
 else if(e.target===$('shade')&&!tutorialModalLocked()&&panel!=='offline')closeDialog()
});
window.onkeydown=e=>{
 if(loadingOpen())return;
 if(e.key==='Escape'){if(panel){if(!tutorialModalLocked()&&panel!=='offline')closeDialog()}else choose(null);return}
 if(panel||!loaded)return;
 if(e.key===' '){e.preventDefault();handle('pause')}
 if('123456'.includes(e.key))handle('group-'+Object.keys(groups)[+e.key-1]);
 if(e.key==='+'||e.key==='=')handle('in');if(e.key==='-')handle('out')
};
function confirmLoad(data){
 show('Muat kota?','manage','<p>Ganti progres saat ini dengan '+esc(data.name)+' dari hari '+data.day+'?</p>'+actions(btn('close','Batal'),'<button id="confirmImport" class="btn primary">Muat kota</button>'));
 $('confirmImport').onclick=()=>{state=data;startOver();toast('Kota berhasil dimuat')}
}
$('import').onchange=async e=>{
 const file=e.target.files[0];if(!file)return;
 try{
  if(file.size>500000)throw Error();
  const data=validate(JSON.parse(await file.text()));
  confirmLoad(data);
 }catch{closeDialog();toast('File progres tidak dapat dibaca')}
 e.target.value=''
};

let prevFrame=0;
function frame(now){
 requestAnimationFrame(frame);
 if(document.hidden||now-prevFrame<32)return;
 const dt=prevFrame?Math.min(.2,(now-prevFrame)/1000):0;prevFrame=now;
 if(!paused&&!panel&&!loadingOpen()){
  time+=dt*Math.min(speed,2);simClock+=dt*speed;
  if(simClock>=1){
   const prev=state.day;simClock-=1;advance(state,5);city=calculate(state);
   if(state.day!==prev){historyList=[];choose(mode);toast('Hari '+state.day+' · Saldo '+fmt(state.money)+' koin')}
   hud();if(state.day!==prev)save()
  }
 }
 applyPinch();render();
}
document.addEventListener('DOMContentLoaded',async()=>{
 splash=[...document.body.children].find(el=>el.tagName==='DIV'&&!el.id&&el.style.zIndex==='99999')||null;
 if(splash){
  const done=()=>{
   if(splash)splash.style.pointerEvents='none';
   if(!$('toast').hidden){clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>$('toast').hidden=true,2600)}
  };
  const mo=new MutationObserver(()=>{if(!splash.isConnected||splash.style.opacity==='0'){mo.disconnect();done()}});
  mo.observe(splash,{attributes:true,attributeFilter:['style']});
  mo.observe(document.body,{childList:true});
 }
 const clean=document.documentElement.cloneNode(true);
 for(const el of clean.querySelectorAll('body > div:not([id])'))if(el.style.zIndex==='99999')el.remove();
 source='<!doctype html>\n'+clean.outerHTML;
 document.body.inert=true;
 const migrated=await loadState();
 initPWA();initHUD();fit();installAutosave();requestAnimationFrame(frame);
 document.body.inert=false;
 if(state.tutorial==='active'&&!storageBlocked&&!guideGoal()){state.tutorial='done';updateGuideBadge();save()}
 if(migrated)show('Progres lama ditemukan','manage','<p>Kota dari hari '+state.day+' sudah dimuat. Salinan aslinya tetap tersedia di Pengaturan.</p>'+actions(btn('close','Lanjutkan','primary')));
 else if(state.offlineReward&&!storageBlocked)openOfflineReward();
 else resumeGuide();
 if(gift.broken)toast('Link hadiah tidak lengkap. Minta link utuh dari pengirim.');
});

