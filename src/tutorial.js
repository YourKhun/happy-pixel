'use strict';

// The president is a separate, original portrait drawn on the game's pixel grid.
function presidentPortrait(){
 return imageOf(56,56,0,0,()=>{
  const outline='#382535',hair='#51414a',skin='#ffcb91',shade='#d98759',blush='#f28c6d';
  const cream='#fff5d8',navy='#293451',blue='#414f74',red='#f54b42';
  rect(0,0,56,56,'#84d8ef');rect(0,14,56,27,'#a7e5ed');
  rect(36,12,20,5,'#fff9db');rect(41,9,8,5,'#fff9db');rect(49,11,4,3,'#fff9db');
  for(let x=0;x<56;x+=2){
   rect(x,29+Math.round(Math.sin(x*.19)*3),2,29,'#69bda9');
   rect(x,35+Math.round(Math.sin(x*.24)*2),2,28,'#40957d');
  }
  // Flag behind the shoulder
  rect(3,6,2,50,outline);rect(4,6,1,50,'#ffc755');oval(4,5,2,2,'#e49130');dot(3,4,cream);
  for(let x=5;x<25;x++){
   const y=7+Math.round(Math.sin((x-5)/3));
   rect(x,y,1,8,x<10?'#f44140':'#db3345');
   rect(x,y+8,1,8,x<10?cream:'#ffe3c2')
  }
  // Jacket, shirt, narrow tie and lapel medal
  poly([[3,57],[6,48],[9,46],[21,42],[36,42],[48,46],[52,49],[55,57]],navy,outline);
  poly([[7,55],[9,48],[19,44],[14,50],[16,55]],blue);
  poly([[17,45],[23,42],[35,42],[39,46],[33,55],[24,55]],cream,outline);
  poly([[23,41],[24,45],[29,50],[34,45],[35,41]],shade,outline);
  poly([[25,50],[29,48],[32,50],[30,52],[32,56],[26,56],[27,52]],red,'#84303b');
  poly([[14,48],[23,42],[25,56],[16,51],[19,48]],blue,outline);
  poly([[43,48],[35,42],[32,56],[41,51],[38,48]],blue,outline);
  rect(41,48,6,4,outline);rect(42,48,2,3,red);rect(44,48,2,3,cream);
  oval(44,52,2,2,'#85532d');oval(44,52,1,1,'#ffcf3f');dot(44,51,cream);
  // Face and ears
  for(const x of [11,44]){
   oval(x,30,4,5,outline);oval(x,30,3,4,shade);rect(x-1,28,3,3,'#a95b40');
  }
  poly([[11,16],[18,12],[38,12],[45,18],[44,33],[41,39],[35,44],[31,45],[23,44],[17,41],[12,35]],shade,outline);
  poly([[14,19],[37,16],[42,20],[42,33],[39,38],[33,42],[24,42],[17,38],[14,33]],skin);
  rect(18,19,17,3,'#ffdc9e');
  for(const x of [11,41]){
   rect(x,16,5,10,hair);rect(x+1,20,3,9,'#b5a4a0');rect(x+1,21,1,6,'#e4d6b5');
  }
  for(const x of [20,35]){
   rect(x-4,21,8,2,hair);rect(x-2,20,5,1,hair);
   rect(x-6,25,13,6,outline);rect(x-5,24,11,9,outline);rect(x-4,32,9,2,outline);
   rect(x-5,26,11,4,'#ffebb9');rect(x-4,25,9,7,'#ffdcab');rect(x-3,32,7,1,shade);
   rect(x-4,26,3,2,cream);rect(x-1,26,3,5,outline);dot(x,26,cream);
   rect(x-3,34,5,2,blush);
  }
  rect(25,26,6,2,outline);rect(27,31,2,3,shade);rect(26,33,4,1,'#c3734c');
  rect(22,37,11,2,'#813844');rect(24,39,7,1,'#a84b3b');rect(23,37,9,1,cream);
  dot(21,36,hair);dot(33,36,hair);
  // Peci
  poly([[10,18],[11,10],[14,6],[22,4],[34,4],[41,6],[44,9],[46,18]],'#222036',outline);
  poly([[13,10],[16,7],[22,6],[34,6],[41,8],[39,10]],'#45405a');
  rect(13,11,29,5,'#343047');rect(14,12,5,4,'#413d58');
  rect(11,17,34,2,outline);rect(16,19,24,1,'#a95f42');
 })
}

const guideSteps=[
 {title:'Jalan pertama',tools:['road'],count:1},
 {title:'Tiga rumah',tools:['home'],count:3},
 {title:'Air dan listrik',tools:['water','power'],count:2},
 {title:'Toko roti',tools:['shop'],count:1},
 {title:'Taman warga',tools:['park'],count:1},
 {title:'Klinik',tools:['clinic'],count:1}
];
let guideTarget=null;
const tutorialModalLocked=()=>panel==='president'&&!!guideGoal();

// Derive progress from connected buildings, including those built before this update.
function guideGoal(){
 for(const [index,step] of guideSteps.entries()){
  const have=t=>t==='road'?city.net.size:(city.count[t]||0);
  const progress=step.tools.length===1?have(step.tools[0]):step.tools.filter(t=>have(t)>0).length;
  if(progress<step.count){
   const tool=step.tools.find(t=>!have(t))||step.tools[0];
   return {...step,tool,index,progress}
  }
 }
 return null;
}
function updateGuideBadge(){
 const el=$('presidentGuide');
 const goal=state.tutorial==='active'?guideGoal():null;
 el.hidden=!goal;
 if(!goal)return;
 const label=(goal.tool==='home'?'Rumah':types[goal.tool][0])+(goal.count>1?' '+goal.progress+'/'+goal.count:'');
 if(el.dataset.label===label)return;
 el.dataset.label=label;
 el.setAttribute('aria-label','Panduan Presiden · '+label);
 el.innerHTML=art('president',32)+'<span>'+label+'</span><b>?</b>'
}
function guideSites(){
 const spots=new Map();
 for(const k of city.net){
  const b=state.cells[k];
  for(const [i,j] of dirs){
   const x=b.x+i,y=b.y+j;
   if(inside(x,y)&&!river(x,y)&&!state.cells[key(x,y)])spots.set(key(x,y),[x,y])
  }
 }
 return [...spots.values()].sort(([x,y],[i,j])=>Math.hypot(x,y)-Math.hypot(i,j))
}
function nextGuideAction(goal){
 const sites=guideSites();
 if(goal.tool==='road'){
  const starter=[[-2,0],[-1,0],[0,0],[1,0]];
  const ready=starter.every(([x,y])=>!state.cells[key(x,y)])&&state.money>=4*types.road[1];
  return {tool:'road',road:ready?starter:null}
 }
 const missing=goal.count-goal.progress+guideSteps.length-1-goal.index;
 if(sites.length===0)return {tool:'clear',blocked:true};
 // Keep an exit open when a player starts with just one road segment.
 if(sites.length===1&&missing>1)return {tool:'road',extension:true,road:sites};
 return {tool:goal.tool,spot:sites[0]}
}
function guideSpeech(goal,action){
 const mayor=esc(state.mayor);
 if(action.blocked)return 'Semua sisi jalan sudah terisi. Bongkar satu bangunan di tepi jalan untuk membuka jalur baru, lalu ketuk potretku lagi.';
 if(action.extension)return 'Kita perlu lahan tambahan. Sambungkan satu ruas jalan di petak terakhir agar masih ada tempat untuk bangunan berikutnya.';
 switch(goal.tool){
  case 'road':return action.road?
    'Selamat datang, Wali Kota '+mayor+'! Aku siapkan jalur 4 ruas. Periksa biayanya, lalu pilih <b>Bangun</b>. Nanti, tahan dan tarik untuk menyambung jalan.':
    'Wali Kota '+mayor+', ketuk lahan kosong untuk satu ruas jalan. Untuk jalan panjang, tahan lalu tarik. Pilih <b>Bangun</b> setelah melihat biayanya.';
  case 'home':return (goal.progress?'Kita sudah punya '+goal.progress+' rumah. Bangun <b>'+(3-goal.progress)+' rumah lagi</b>.':'Jalan sudah siap! Mari bangun <b>3 rumah</b> di tepi jalan.')+
    ' Ketuk petak kuning, lalu pilih <b>Bangun</b> untuk setiap rumah.';
  case 'water':return goal.progress?'Listrik sudah tersedia. Bangun <b>menara air</b> agar warga mendapat air bersih.':
    'Rumah sudah siap, tapi warga butuh air dan listrik sebelum pindah. Kita mulai dengan <b>menara air</b> di tepi jalan.';
  case 'power':return 'Air sudah mengalir. Sekarang bangun <b>PLTB</b>. Kincir anginnya menghasilkan listrik untuk rumah warga.';
  case 'shop':return 'Warga perlu pekerjaan. Buka <b>toko roti</b> di tepi jalan untuk menyediakan 15 lapangan kerja dan menambah pemasukan kota.';
  case 'park':return 'Sepulang kerja, warga butuh tempat bersantai. Bangun <b>taman</b> dengan pohon sakura di dekat rumah mereka.';
  case 'clinic':return 'Satu tugas terakhir, Wali Kota '+mayor+'! Bangun <b>klinik</b> agar warga bisa berobat di kota sendiri.';
 }
}
function openGuide(){
 if(pending)return;
 closeDialog();choose(null);$('toast').hidden=true;
 const goal=guideGoal(),action=goal&&nextGuideAction(goal);
 const completed=!goal;
 state.tutorial=completed?'done':'active';updateGuideBadge();save();
 const step=completed?guideSteps.length:goal.index+1;
 const title=completed?'Kota kita siap!':action.extension||action.blocked?'Perluas jalan':goal.title;
 let text=completed?'Terima kasih, Wali Kota '+esc(state.mayor)+'! Tiga rumah, air, listrik, toko, taman, dan klinik sudah terhubung. Sekarang kota ini milikmu. Lihat <b>Misi</b> untuk tantangan berikutnya.':guideSpeech(goal,action);
 let main=btn('close','Lanjut bermain','primary');
 if(!completed){
  const cost=types[action.tool][1]*(action.road?.length||1);
  const low=state.money<cost;
  const label=action.road?'Lihat jalur':action.blocked?'Pilih bangunan':'Pilih '+types[action.tool][0];
  if(low)text+=' Koin belum cukup. '+(objective(state,city)?.ready?'Ambil hadiah misi dahulu.':'Periksa anggaran di Kelola.');
  main=low?btn('guideFunds',objective(state,city)?.ready?'Lihat misi':'Kelola kota','primary'):
   btn('guideNext',art(action.tool,28)+label,'primary');
 }
 const steps=guideSteps.map((s,i)=>'<i class="'+(completed||i+1<step?'passed':i+1===step?'current':'')+'"></i>').join('');
 panel='president';
 $('shade').classList.add('presidentDialog');
 $('shade').hidden=false;
 $('dialog').innerHTML='<div class="presidentContent"><div class="presidentImage">'+art('president',120)+'</div>'+
  '<div class="presidentText"><div class="presidentTop"><span class="speaker">Presiden Bima</span><div class="progressDots">'+steps+'</div><small>'+step+' / 6</small></div>'+
  '<h2 id="dialogTitle">'+title+'</h2><p>'+text+'</p></div></div>'+
  '<div class="presidentActions">'+main+'</div>';
}
function resumeGuide(){
 if(state.tutorial!=='active'||storageBlocked)return;
 if(!guideGoal()){state.tutorial='done';updateGuideBadge();save();return}
 openGuide()
}
function focusGuideSpot(pt){
 guideTarget=pt;
 [camera.x,camera.y]=coords(...pt);
 cursor=null;
 // Keep the target clear of the construction tray on short landscape screens.
 const ceiling=$('presidentGuide').getBoundingClientRect().bottom;
 const buildBox=$('build').getBoundingClientRect();
 const floor=buildBox.height?buildBox.top:innerHeight;
 const aim=Math.min(innerHeight*.5,(ceiling+floor)*.5,floor-42);
 camera.y+=(innerHeight*.5-aim)*screen.height/innerHeight;
}
function followGuide(){
 const goal=guideGoal();closeDialog();
 if(!goal)return;
 const a=nextGuideAction(goal);
 choose(a.tool);
 if(a.road){
  if(a.extension)focusGuideSpot(a.road[0]);
  else goHome();
  buildPrompt(a.road,'road');
 }else if(a.spot)focusGuideSpot(a.spot);
}
function afterGuideBuild(previous,t,extended=false){
 if(state.tutorial!=='active'||!previous)return false;
 const next=guideGoal();
 if(!next||next.index!==previous.index||next.tool!==previous.tool||(t==='road'&&extended)||(next.progress>previous.progress&&next.tool!==t)){
  if(!next){ding(true);celebrate()}
  openGuide();return true
 }
 if(next.tool===t&&next.progress>previous.progress){
  const action=nextGuideAction(next);
  if(action.spot)focusGuideSpot(action.spot);
  else openGuide();
  return true
 }
 return false;
}
function drawGuideTarget(){
 if(!guideTarget||panel||state.tutorial!=='active'||stroke.length)return;
 const [x,y]=project(...guideTarget);
 const a=[[x,y-23],[x+46,y],[x,y+23],[x-46,y]];
 poly(a,'#fff07287','#8d521c');path([...a,a[0]],'#fff59c',2);
 oval(x,y,11,11,'#783f2c');oval(x,y,10,10,'#ffb025');oval(x,y-1,9,8,'#ffdb46');
 rect(x-6,y-2,13,4,'#713b2e');rect(x-2,y-6,4,13,'#713b2e');
 const top=y-23+Math.round(Math.sin(time*4)*2);
 poly([[x-6,top-3],[x+6,top-3],[x,top+3]],'#fff17e','#7c432b');
}

