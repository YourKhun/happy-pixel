'use strict';
// Database schema and the game data format are versioned separately.
const DB_NAME='HappyPixel', DB_SCHEMA=1, STORE='saves';
const recoveryKey='happy-pixel.pending.'+slot,legacyKey='amora.1.'+slot;
let db=null,loaded=false,legacyCity=null,storageBlocked=false,savePending=0,lastSaved=0;

function validate(s){
 const ok=(v,max)=>Number.isSafeInteger(v)&&v>=0&&v<=max;
 const record=v=>v&&typeof v==='object'&&!Array.isArray(v);
 const validOffline=r=>r===undefined||r===null||(record(r)&&ok(r.coins,1e12)&&ok(r.minutes,480));
 const validReadLetters=a=>a===undefined||(Array.isArray(a)&&a.length<=500&&a.every(v=>typeof v==='string'&&v.length<=80));
 if(!record(s)||![1,SAVE_VERSION].includes(s.version)||!record(s.cells)||!record(s.built)||!record(s.collected)||
    !['name','mayor','note'].every(n=>typeof s[n]==='string'&&s[n].length<=800)||
    !['xp','day','money','pop','upgrades','grants','minute','quest','tax'].every(n=>ok(s[n],1e12))||
    !['bus','festival','read'].every(n=>typeof s[n]==='boolean')||
    s.minute>=1440||s.quest>missions.length||s.tax>20||s.tax<1||!Object.values(s.built).every(n=>ok(n,1e9))||
    (s.lastPlayedAt!==undefined&&!ok(s.lastPlayedAt,Number.MAX_SAFE_INTEGER))||
    !validOffline(s.offlineReward)||!validReadLetters(s.readLetters))throw Error('Format simpanan tidak didukung');
 for(const [k,b] of Object.entries(s.cells)){
  if(!record(b)||typeof b.t!=='string'||!Array.isArray(types[b.t])||b.t==='clear'||(b.t==='hall'&&k!=='0,0')||
    !Number.isInteger(b.x)||!Number.isInteger(b.y)||!inside(b.x,b.y)||
    key(b.x,b.y)!==k||![1,2,3].includes(b.l)||river(b.x,b.y)!==(b.t==='bridge'))throw Error('Petak tidak valid')
 }
 const tutorial=s.tutorial==='done'?'done':'active';
 const offlineReward=s.offlineReward?{coins:s.offlineReward.coins,minutes:s.offlineReward.minutes}:null;
 const readLetters=Array.isArray(s.readLetters)?[...new Set(s.readLetters)]:(s.read?['surat-1']:[]);
 return {...s,version:SAVE_VERSION,name:cityTitle(s.name),tutorial,offlineReward,readLetters}
}

function openSaves(){
 return new Promise((resolve,reject)=>{
  const req=indexedDB.open(DB_NAME,DB_SCHEMA);
  req.onupgradeneeded=()=>{if(!req.result.objectStoreNames.contains(STORE))req.result.createObjectStore(STORE)};
  req.onblocked=()=>reject(Error('Basis data sedang digunakan'));
  req.onerror=()=>reject(req.error);
  req.onsuccess=()=>{
   const connection=req.result;
   connection.onversionchange=()=>{connection.close();storageBlocked=true;saveError()};
   resolve(connection)
  };
 })
}
function readSlot(){
 return new Promise((resolve,reject)=>{
  const req=db.transaction(STORE,'readonly').objectStore(STORE).get(slot);
  req.onsuccess=()=>resolve(req.result);
  req.onerror=()=>reject(req.error)
 })
}
function saveStatus(){
 if(!storageOK||storageBlocked)return 'Unduh progres untuk menyimpan';
 if(savePending)return 'Menyimpan…';
 return lastSaved?'Tersimpan '+new Date(lastSaved).toLocaleTimeString('id-ID',{hour12:false}):'Simpan otomatis';
}
function refreshStatus(){if($('saveStatus'))$('saveStatus').textContent=saveStatus()}
function saveError(){
 if(storageOK)toast('Simpan otomatis terganggu. Unduh progres di Pengaturan.');
 storageOK=false;refreshStatus()
}
function localValue(key){
 try{return localStorage.getItem(key)}catch{return null}
}
function save(){
 if(!loaded||storageBlocked)return;
 state.lastPlayedAt=Date.now();
 // Keep a short-lived synchronous copy until this exact transaction commits.
 // A closing mobile tab may be suspended before IndexedDB can finish.
 const snapshot=JSON.stringify(state);
 try{localStorage.setItem(recoveryKey,snapshot)}catch{}
 if(!db){saveError();return}
 savePending++;refreshStatus();
 const failed=()=>{savePending--;saveError()};
 try{
  const tx=db.transaction(STORE,'readwrite');
  tx.objectStore(STORE).put(state,slot);
  const stamped=state.lastPlayedAt;
  tx.onabort=failed;
  tx.oncomplete=()=>{
   savePending--;lastSaved=stamped;storageOK=true;
   try{if(localStorage.getItem(recoveryKey)===snapshot)localStorage.removeItem(recoveryKey)}catch{}
   refreshStatus()
  }
 }catch{failed()}
}
async function loadState(){
 sound=localValue('amora.sound')!=='off';
 const original=localValue(legacyKey);
 if(original!==null){
  try{legacyCity=validate(JSON.parse(original))}
  catch{toast('Simpanan lama tidak terbaca. Data aslinya tetap disimpan.')}
 }
 let saved,firstMigration=false;
 try{db=await openSaves();saved=await readSlot()}
 catch{db=null;saveError()}
 try{
  if(saved!==undefined)saved=validate(saved);
  const tmp=localValue(recoveryKey);
  if(tmp!==null){
   const recovered=validate(JSON.parse(tmp));
   if(!saved||recovered.lastPlayedAt>=(saved.lastPlayedAt||0))saved=recovered;
  }
  firstMigration=!saved&&!!legacyCity;
  state=saved||(legacyCity?validate(JSON.parse(original)):fresh(custom()));
 }catch{
  // Never replace an unreadable or newer save with an empty map.
  storageBlocked=true;storageOK=false;
  state=fresh(custom());
  toast('Versi simpanan tidak terbaca. Data asli dilindungi, simpan otomatis dijeda.')
 }
 city=calculate(state);loaded=true;
 if(saved&&state.lastPlayedAt&&typeof applyOfflineEarnings==='function')applyOfflineEarnings(state.lastPlayedAt);
 save();
 return firstMigration
}
function installAutosave(){
 let hiddenAt=0;
 setInterval(()=>{if(!document.hidden)save()},30000);
 document.addEventListener('visibilitychange',()=>{
  if(document.hidden){hiddenAt=Date.now();save()}
  else if(hiddenAt){
   const since=hiddenAt;hiddenAt=0;
   if(typeof applyOfflineEarnings==='function'&&applyOfflineEarnings(since)){
    save();
    if(!panel&&!loadingOpen())openOfflineReward();
   }
  }
 });
 document.addEventListener('freeze',save);
 window.addEventListener('pagehide',save)
}

