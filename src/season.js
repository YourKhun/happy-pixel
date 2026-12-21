'use strict';
// Seasonal & annual event engine (lightweight, cache-friendly, uses trusted time without punishing offline play).
let weatherFx=true,seasonDateOverride=null;

function initSeasonPrefs(){
 try{weatherFx=localStorage.getItem('happy-pixel.fx')!=='off'}catch{weatherFx=true}
}
function toggleWeatherFx(){
 weatherFx=!weatherFx;
 try{localStorage.setItem('happy-pixel.fx',weatherFx?'on':'off')}catch{}
 if(typeof sfx==='function')sfx('tap');else ding();
 settings();
 toast(weatherFx?'Efek salju & lampu aktif':'Mode hemat baterai: efek gerak dimatikan');
}
function gameCalendarDate(){
 if(seasonDateOverride)return new Date(seasonDateOverride);
 const now=typeof trustedNow==='function'?trustedNow():Date.now();
 const floor=(typeof state!=='undefined'&&state?.maxTime)||0;
 return new Date(Math.max(now,floor));
}
function activeSeason(){
 const d=gameCalendarDate();
 // December automatically displays cozy Snow season for Christmas.
 return d.getMonth()===11?'snow':'normal';
}
const isSnow=()=>activeSeason()==='snow';
function activeEvent(){
 const d=gameCalendarDate(),m=d.getMonth()+1,day=d.getDate();
 if(m===12&&day>=20&&day<=28)return {id:'natal-'+d.getFullYear(),kind:'natal',year:d.getFullYear(),name:'Natal'};
 return null;
}
const isChristmas=()=>activeEvent()?.kind==='natal';
function christmasTreeClaimed(year,s=state){
 return !!(s?.christmasTree?.[String(year)]||(Array.isArray(s?.claimed)&&s.claimed.includes('natal-'+year)));
}
function xmasTreeUnlocked(s=state){
 return Object.values(s?.christmasTree||{}).some(Boolean)||(Array.isArray(s?.claimed)&&s.claimed.some(k=>k.startsWith('natal-')));
}
function xmasTreeVisible(s=state){
 return typeof pendingTreeYear==='function'&&pendingTreeYear(s)!==null;
}
function updateEventBadge(){
 const el=$('eventBtn');
 if(!el)return;
 const ev=activeEvent();
 const done=state.tutorial==='done'&&!storageBlocked;
 const unclaimedNatal=done&&ev?.kind==='natal'&&!christmasTreeClaimed(ev.year,state);
 const freeHall=done&&activeCount(state,'hall')===0;
 const pendingYr=done&&typeof pendingTreeYear==='function'?pendingTreeYear(state):null;
 const showBtn=unclaimedNatal||freeHall||!!pendingYr;
 el.hidden=!showBtn;
 if(!showBtn)return;
 const act=unclaimedNatal?'natal':freeHall?'placeHall':'placeXmasTree';
 const pic=unclaimedNatal||!freeHall?'gift':'hall';
 const label=unclaimedNatal?'Hadiah Natal!':freeHall?'Kantor Wali Kota · Gratis':'Pasang Pohon Natal '+pendingYr;
 const dot=unclaimedNatal||freeHall;
 const sig=act+':'+label;
 if(el.dataset.label===sig)return;
 el.dataset.label=sig;
 el.dataset.do=act;
 el.setAttribute('aria-label',label);
 el.innerHTML=art(pic,28)+'<span>'+label+'</span>'+(dot?'<b class="evDot">!</b>':'');
}
function openChristmasEvent(){
 const ev=activeEvent();
 if(!ev||ev.kind!=='natal'){toast('Event Natal aktif tanggal 20–28 Desember.');return}
 closeDialog();choose(null);
 const claimed=christmasTreeClaimed(ev.year,state);
 const pendingYr=typeof pendingTreeYear==='function'?pendingTreeYear(state):null;
 const mayor=esc(state.mayor||'Wali Kota');
 const msg=claimed?
  (pendingYr?'Hadiah Natal '+ev.year+' sudah kamu terima! Pohon Natal kenangan '+pendingYr+' siap dipasang gratis di tepi jalan kota (tidak bisa dibeli, gratis dipindah).':
   'Selamat Natal, '+mayor+'! Pohon Natal '+ev.year+' sudah jadi kenangan permanen di kotamu. Salju lembut dan lampu Natal aktif hingga 28 Desember. Cek juga menu <b>Surat</b> ya ♡'):
  'Selamat Natal, '+mayor+'! Kota kita diselimuti salju dan lampu berkelip. Ambil hadiah Natal '+ev.year+': <b>+500 koin</b> dan <b>Pohon Natal '+ev.year+'</b> (hadiah event 1× per tahun, tidak bisa dibeli, berplakat tahun '+ev.year+', gratis dipindah). Cek juga menu <b>Surat</b> ya ♡';
 const actionBtn=!claimed?btn('claimNatal',art('gift',22)+'Ambil hadiah Natal','primary'):
  pendingYr?btn('placeXmasTree',art('xmas_tree',24)+'Pasang Pohon Natal '+pendingYr,'primary'):
  btn('close','Tutup','primary');
 panel='natal';
 $('shade').classList.add('presidentDialog');
 $('shade').hidden=false;
 $('dialog').innerHTML='<div class="presidentContent"><div class="presidentImage">'+art('president',120)+'</div>'+
  '<div class="presidentText"><div class="presidentTop"><span class="speaker">Presiden Bima</span><small>Event Natal '+ev.year+'</small></div>'+
  '<h2 id="dialogTitle">Selamat Natal!</h2><p>'+msg+'</p></div></div>'+
  '<div class="presidentActions">'+(claimed&&!pendingYr?'':btn('close','Nanti saja'))+actionBtn+'</div>';
}
function claimChristmasGift(yearOverride){
 const ev=activeEvent();
 if(!ev||ev.kind!=='natal'){toast('Hadiah Natal hanya tersedia saat event Natal (20–28 Des).');return}
 if(yearOverride!==undefined&&Number(yearOverride)!==ev.year){toast('Hadiah hanya berlaku untuk tahun '+ev.year+'.');return}
 if(christmasTreeClaimed(ev.year,state)){openChristmasEvent();return}
 if(!state.christmasTree||typeof state.christmasTree!=='object')state.christmasTree={};
 state.christmasTree[String(ev.year)]=true;
 markClaimed(ev.id);
 state.money+=500;
 historyList=[];
 changed();ding(true);celebrate();
 toast('Hadiah Natal '+ev.year+' +500 koin & Pohon Natal '+ev.year+' terbuka!');
 openChristmasEvent();
}
function placeChristmasTree(){
 const yr=typeof pendingTreeYear==='function'?pendingTreeYear(state):null;
 if(!yr){closeDialog();return}
 closeDialog();choose('xmas_tree');
 toast('Pasang Pohon Natal '+yr+' (gratis) di tepi jalan.');
}
