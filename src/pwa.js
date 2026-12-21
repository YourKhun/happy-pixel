'use strict';
const APP_VERSION='__APP_VERSION__';
const OFFLINE_MAX_MIN=480; // Maksimal 8 jam
const OFFLINE_DAY_MINS=4.8; // 1 hari game (1440 mnt / 5 mnt per detik) = 4.8 menit nyata
const LETTERS_CACHE_KEY='happy-pixel.letters';
let letters=[],installPrompt=null,swReg=null,reloadingForUpdate=false,letterSyncTimer=0;

function netPerMinute(m=city){
 return Math.max(0,m.netIncome)/OFFLINE_DAY_MINS;
}
function calcOfflineCoins(elapsedMs,m=city){
 if(!Number.isFinite(elapsedMs)||elapsedMs<=0)return {coins:0,minutes:0};
 const minutes=Math.min(OFFLINE_MAX_MIN,Math.floor(elapsedMs/60000));
 if(minutes<1)return {coins:0,minutes:0};
 const coins=Math.floor(netPerMinute(m)*minutes);
 return {coins:Math.max(0,coins),minutes};
}
function applyOfflineEarnings(prevAt,now=Date.now()){
 if(!prevAt||now<=prevAt)return false;
 const {coins,minutes}=calcOfflineCoins(now-prevAt,city);
 if(coins<=0)return false;
 const prev=state.offlineReward;
 const totalMin=Math.min(OFFLINE_MAX_MIN,(prev?.minutes||0)+minutes);
 const cap=Math.floor(netPerMinute(city)*OFFLINE_MAX_MIN);
 const totalCoins=Math.min(cap,(prev?.coins||0)+coins);
 if(totalCoins<=0)return false;
 state.offlineReward={coins:totalCoins,minutes:totalMin};
 return true;
}
function formatAway(minutes){
 const h=Math.floor(minutes/60),m=minutes%60;
 if(h&&m)return h+' jam '+m+' menit';
 if(h)return h+' jam';
 return m+' menit';
}
function openOfflineReward(){
 const r=state.offlineReward;
 if(!r||r.coins<=0||pending)return false;
 closeDialog();choose(null);
 show('Koin offline','coins',
  '<p class="offlineLead">Selama kamu pergi, kota menghasilkan <b>'+fmt(r.coins)+' koin</b>.</p>'+
  '<div class="note">'+row('Waktu pergi',formatAway(r.minutes))+row('Batas maksimal','8 jam')+row('Saldo setelah klaim',fmt(state.money+r.coins),'plus')+'</div>'+
  '<small>Hadiah ini hanya bisa diklaim satu kali.</small>'+
  actions(btn('claimOffline',art('coins',20)+'Ambil '+fmt(r.coins)+' koin','primary')));
 panel='offline';
 const closeBtn=$('dialog').querySelector('.heading [data-do="close"]');
 if(closeBtn)closeBtn.remove();
 return true;
}
function claimOfflineReward(){
 const r=state.offlineReward;
 if(!r||r.coins<=0){closeDialog();return}
 const gain=r.coins;
 state.offlineReward=null;
 state.money+=gain;
 historyList=[];
 closeDialog();changed();ding(true);celebrate();
 toast('+'+fmt(gain)+' koin offline diterima!');
 if(state.tutorial==='active')resumeGuide();
}

function normalizeLetters(list){
 if(!Array.isArray(list))return [];
 const out=[],seen=new Set();
 for(const item of list){
  if(!item||typeof item!=='object')continue;
  const id=typeof item.id==='string'?item.id.trim():'';
  const isi=typeof item.isi==='string'?item.isi.trim():'';
  if(!id||id.length>80||!isi||isi.length>4000||seen.has(id))continue;
  seen.add(id);
  const judul=typeof item.judul==='string'&&item.judul.trim()?item.judul.trim().slice(0,80):'Surat untukmu';
  const tanggal=typeof item.tanggal==='string'?item.tanggal.trim().slice(0,60):'';
  out.push({id,judul,tanggal,isi});
 }
 return out;
}
function initLetters(){
 let bundled=[];
 try{bundled=normalizeLetters(JSON.parse($('letters')?.textContent||'[]'))}catch{}
 let cached=[];
 try{cached=normalizeLetters(JSON.parse(localValue(LETTERS_CACHE_KEY)||'[]'))}catch{}
 const merged=new Map();
 for(const l of bundled)merged.set(l.id,l);
 for(const l of cached)merged.set(l.id,l);
 letters=[...merged.values()];
 if(!letters.length)letters=[{id:'surat-1',judul:'Untuk kamu',tanggal:'',isi:state?.note||greeting}];
}
function allLetters(){
 if(!letters.length)initLetters();
 return letters;
}
function unreadLetters(){
 const read=new Set(state.readLetters||[]);
 return allLetters().filter(l=>!read.has(l.id));
}
function markLetterRead(id){
 if(!id)return;
 if(!Array.isArray(state.readLetters))state.readLetters=[];
 if(!state.readLetters.includes(id)){
  state.readLetters.push(id);
  state.read=unreadLetters().length===0;
  hud();save();
 }
}
async function syncLetters(silent=false){
 if(!online||typeof fetch!=='function')return false;
 try{
  const res=await fetch('./surat.json',{cache:'no-store'});
  if(!res.ok)return false;
  const incoming=normalizeLetters(await res.json());
  if(!incoming.length)return false;
  const beforeUnread=new Set(unreadLetters().map(l=>l.id));
  const beforeIds=new Set(allLetters().map(l=>l.id));
  letters=incoming;
  try{localStorage.setItem(LETTERS_CACHE_KEY,JSON.stringify(letters))}catch{}
  const nowUnread=unreadLetters();
  const hasBrandNew=nowUnread.some(l=>!beforeIds.has(l.id)||!beforeUnread.has(l.id));
  if(loaded){
   state.read=nowUnread.length===0;
   hud();
   if(panel==='mail')openMail();
   if(!silent&&hasBrandNew){
    toast('Ada surat baru di menu Surat ♡');ding(true);
   }
  }
  return hasBrandNew;
 }catch{return false}
}
function openMail(activeId){
 const list=[...allLetters()].reverse();
 const readSet=new Set(state.readLetters||[]);
 const current=list.find(l=>l.id===activeId)||list.find(l=>!readSet.has(l.id))||list[0];
 if(current)markLetterRead(current.id);
 const afterRead=new Set(state.readLetters||[]);
 const tabs=list.length>1?'<div class="letterList">'+list.map(l=>
  '<button class="letterItem'+(l.id===current.id?' active':'')+'" data-do="letter-'+esc(l.id)+'">'+
  '<span>'+esc(l.judul)+'</span>'+(l.tanggal?'<small>'+esc(l.tanggal)+'</small>':'')+
  (!afterRead.has(l.id)?'<b class="letterNew">Baru</b>':'')+'</button>'
 ).join('')+'</div>':'';
 const head=current.tanggal?'<small class="letterDate">'+esc(current.tanggal)+'</small>':'';
 show(list.length>1?'Surat untuk '+esc(state.mayor):esc(current.judul),'mail',
  tabs+head+(list.length>1?'<h3>'+esc(current.judul)+'</h3>':'')+
  '<p class="letter">'+esc(current.isi)+'</p>'+
  actions(btn('close','Simpan di hati ♡','primary')));
}

window.addEventListener('beforeinstallprompt',e=>{
 e.preventDefault();installPrompt=e;
 if(panel==='gear')settings();
});
window.addEventListener('appinstalled',()=>{
 installPrompt=null;toast('Happy Pixel terpasang di layar utama ♡');
 if(panel==='gear')settings();
});
async function installPWA(){
 if(!installPrompt)return;
 const p=installPrompt;installPrompt=null;
 p.prompt();
 try{await p.userChoice}catch{}
 if(panel==='gear')settings();
}
function initPWA(){
 initLetters();
 if(online){
  syncLetters(true);
  clearInterval(letterSyncTimer);
  letterSyncTimer=setInterval(()=>{if(!document.hidden)syncLetters(false)},300000);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)syncLetters(false)});
  window.addEventListener('online',()=>syncLetters(false));
 }
 if(!('serviceWorker' in navigator))return;
 if(!(location.protocol==='https:'||location.hostname==='localhost'||location.hostname==='127.0.0.1'))return;
 const hadController=!!navigator.serviceWorker.controller;
 navigator.serviceWorker.addEventListener('controllerchange',()=>{
  if(!hadController||reloadingForUpdate)return;
  reloadingForUpdate=true;
  save();
  toast('Memperbarui Happy Pixel ke versi terbaru…');
  const start=Date.now();
  const wait=()=>{if(savePending===0||Date.now()-start>1200)location.reload();else setTimeout(wait,60)};
  setTimeout(wait,180);
 });
 navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'}).then(reg=>{
  swReg=reg;
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)reg.update().catch(()=>{})});
  window.addEventListener('online',()=>reg.update().catch(()=>{}));
 }).catch(()=>{});
}
