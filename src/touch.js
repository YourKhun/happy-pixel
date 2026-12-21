'use strict';
// Pointer positions and movement thresholds use CSS pixels, independent of camera zoom.
const pointers=new Map();
let gesture=null,holdTimer=0,pinchDirty=false;
const canvasPoint=([x,y])=>[x*screen.width/innerWidth,y*screen.height/innerHeight];
const cellAt=p=>unproject(...canvasPoint(p)).map(Math.round);
function touchPair(){
 const [a,b]=pointers.values();
 return {x:(a[0]+b[0])/2,y:(a[1]+b[1])/2,span:Math.max(4,Math.hypot(a[0]-b[0],a[1]-b[1]))}
}
function startPinch(){
 clearTimeout(holdTimer);
 cursor=null;stroke=[];$('float').hidden=true;
 const {x,y,span}=touchPair();
 gesture={kind:'pinch',span,zoom:camera.zoom,
  anchorX:camera.x+(x/innerWidth-.5)*screen.width,
  anchorY:camera.y+(y/innerHeight-.5)*screen.height};
}
function applyPinch(){
 if(!pinchDirty||gesture?.kind!=='pinch'||pointers.size<2)return;
 pinchDirty=false;
 const {x,y,span}=touchPair();
 camera.zoom=clamp(gesture.zoom*span/gesture.span,.56,1.85);
 fit();
 // The original map point between the fingers follows their moving midpoint.
 camera.x=gesture.anchorX-(x/innerWidth-.5)*screen.width;
 camera.y=gesture.anchorY-(y/innerHeight-.5)*screen.height;
 bound()
}
function forgetGesture(){
 clearTimeout(holdTimer);
 gesture=null;pinchDirty=false;cursor=null;stroke=[];pointers.clear();
 $('float').hidden=true;screen.classList.remove('drag')
}
function panFrom(p){
 return {kind:'pan',start:p,cx:camera.x,cy:camera.y}
}
screen.addEventListener('pointerdown',e=>{
 if(!loaded||(panel&&!pending))return;
 screen.setPointerCapture(e.pointerId);
 const pos=[e.clientX,e.clientY];
 pointers.set(e.pointerId,pos);
 $('float').hidden=true;
 if(pointers.size>=2){startPinch();return}
 const touch=e.pointerType==='touch',pt=cellAt(pos);
 if(!mode&&!panel&&e.button===0){
  const cpos=canvasPoint(pos);
  if(findCollectBubble(...cpos,20)){
   gesture={kind:'collect',streak:0,collected:0};
   const got=collectBubbleAt(...cpos,20,0);
   if(got){gesture.streak=1;gesture.collected+=got}
   return
  }
 }
 const road=mode==='road'&&!panel&&!city.occ.has(key(...pt))&&e.button===0;
 const mvHit=mode==='move'&&!panel&&e.button===0?hit(...canvasPoint(pos)):null;
 const moveSrc=mvHit&&canMoveBuilding(city,mvHit)&&(!moving||mvHit===moving)?mvHit:null;
 gesture={...panFrom(pos),kind:pending||e.button!==0?'pan':'tap',pt,road,moveSrc,touch};
 if(road&&touch){
  holdTimer=setTimeout(()=>{
   if(gesture?.kind!=='tap'||pointers.size!==1||mode!=='road'||panel)return;
   gesture.kind='road';stroke=[pt];cursor=pt;
   if(navigator.vibrate)navigator.vibrate(14)
  },320)
 }
});
function movePointer(pos){
 const m=gesture;if(!m)return;
 if(m.kind==='pinch'){pinchDirty=true;return}
 if(m.kind==='collect'){
  const got=collectBubbleAt(...canvasPoint(pos),24,m.streak);
  if(got){m.streak++;m.collected+=got}
  return
 }
 const dx=pos[0]-m.start[0],dy=pos[1]-m.start[1];
 if(m.kind==='tap'){
  if(Math.hypot(dx,dy)<(m.touch?9:4))return;
  clearTimeout(holdTimer);
  if(m.moveSrc){
   if(moving!==m.moveSrc){moving=m.moveSrc;choose('move')}
   m.kind='moveDrag';
  }else m.kind=m.road&&!m.touch?'road':'pan';
 }
 if(m.kind==='moveDrag'){
  cursor=cellAt(pos);return
 }
 if(m.kind==='road'){
  cursor=cellAt(pos);stroke=route(m.pt,cursor);return
 }
 screen.classList.add('drag');cursor=null;
 camera.x=m.cx-dx*screen.width/innerWidth;
 camera.y=m.cy-dy*screen.height/innerHeight;
 bound()
}
screen.addEventListener('pointermove',e=>{
 const p=[e.clientX,e.clientY];
 if(pointers.has(e.pointerId)){
  pointers.set(e.pointerId,p);movePointer(p);return
 }
 if(e.pointerType==='touch'||!mode||panel||pointers.size)return;
 cursor=cellAt(p);
 const msg=mode==='move'?(moving?moveReason(state,city,moving,...cursor):''):reason(state,city,...cursor,mode);
 $('float').hidden=!msg||mode==='clear';
 $('float').textContent=msg;
 $('float').style.left=clamp(e.clientX,98,innerWidth-98)+'px';
 $('float').style.top=Math.max(64,e.clientY-20)+'px'
});
function endPointer(e){
 if(!pointers.has(e.pointerId))return;
 clearTimeout(holdTimer);
 const up=e.type==='pointerup',pos=[e.clientX,e.clientY];
 if(up){pointers.set(e.pointerId,pos);movePointer(pos)}
 applyPinch();
 pointers.delete(e.pointerId);
 if(pointers.size>=2){startPinch();return}
 if(pointers.size===1){
  // A remaining finger may continue panning but must never generate a tap.
  gesture=panFrom(pointers.values().next().value);return
 }
 const last=gesture;
 gesture=null;
 if(last?.kind==='collect'){
  if(last.collected>0)changed();
  return
 }
 if(up&&!panel&&last?.kind==='tap')tap(...canvasPoint(last.start));
 if(up&&!panel&&last?.kind==='road'&&mode==='road')buildPrompt(stroke,'road');
 if(up&&!panel&&last?.kind==='moveDrag'&&mode==='move'&&moving){
  const dest=cellAt(pos);
  if(dest[0]!==moving.x||dest[1]!==moving.y)movePrompt(moving,dest);
 }
 stroke=[];screen.classList.remove('drag');
 if(e.pointerType==='touch'||pending)cursor=null
}
for(const name of ['pointerup','pointercancel','lostpointercapture'])screen.addEventListener(name,endPointer);
screen.addEventListener('pointerleave',()=>{if(!pointers.size){cursor=null;$('float').hidden=true}});
screen.addEventListener('contextmenu',e=>e.preventDefault());
// Prevent iOS Safari page-level pinch-zoom while keeping in-game gestures smooth (touch-action handles double-tap).
for(const ev of ['gesturestart','gesturechange','gestureend'])document.addEventListener(ev,e=>e.preventDefault(),{passive:false});
document.addEventListener('touchmove',e=>{if(e.touches.length>=2)e.preventDefault()},{passive:false});
screen.addEventListener('wheel',e=>{
 e.preventDefault();
 if(!pointers.size)zoom(camera.zoom*(e.deltaY<0?1.12:1/1.12),...canvasPoint([e.clientX,e.clientY]))
},{passive:false});
window.addEventListener('blur',forgetGesture);
document.addEventListener('visibilitychange',()=>{if(document.hidden)forgetGesture()});

// A browser may suppress the synthetic click after a touch drag/swipe.
// Accept a deliberate lift on the same button in #hud or review #dialog, never a slide onto it.
let hudPress=null;
$('hud').addEventListener('touchstart',e=>{
 const button=e.target.closest('button[data-do]');
 hudPress=!panel&&button&&!button.disabled&&e.touches.length===1?
  {button,x:e.touches[0].clientX,y:e.touches[0].clientY}:null;
},{passive:true});
$('hud').addEventListener('touchcancel',()=>{hudPress=null});
$('hud').addEventListener('touchend',e=>{
 const press=hudPress;
 hudPress=null;
 if(!press||panel||e.touches.length||!e.changedTouches.length)return;
 const {clientX:x,clientY:y}=e.changedTouches[0];
 if(Math.hypot(x-press.x,y-press.y)<14&&press.button.contains(document.elementFromPoint(x,y))){
  if(e.cancelable)e.preventDefault();
  handle(press.button.dataset.do);
 }
},{passive:false});
let reviewPress=null;
$('dialog').addEventListener('touchstart',e=>{
 const button=e.target.closest('button[data-do]');
 reviewPress=pending&&button&&!button.disabled&&e.touches.length===1?
  {button,x:e.touches[0].clientX,y:e.touches[0].clientY}:null;
},{passive:true});
$('dialog').addEventListener('touchcancel',()=>{reviewPress=null});
$('dialog').addEventListener('touchend',e=>{
 if(!pending)return;
 if(e.cancelable)e.preventDefault();
 const press=reviewPress;
 reviewPress=null;
 if(!press||e.touches.length||!e.changedTouches.length)return;
 const {clientX:x,clientY:y}=e.changedTouches[0];
 if(Math.hypot(x-press.x,y-press.y)<14&&press.button.contains(document.elementFromPoint(x,y))){
  handle(press.button.dataset.do);
 }
},{passive:false});

function landscapeLabel(){
 const wide=innerWidth>innerHeight;
 const label=document.fullscreenElement?'Keluar layar penuh':wide?'Layar penuh':'Main mendatar';
 $('landscape').title=label;
 $('landscape').setAttribute('aria-label',label);
 $('orientationLabel').textContent=document.fullscreenElement?'Keluar':'Mendatar';
 $('landscape').classList.toggle('full',!!document.fullscreenElement)
}
async function toggleLandscape(){
 const orientation=window.screen.orientation;
 if(document.fullscreenElement){
  try{orientation?.unlock?.()}catch{}
  try{await document.exitFullscreen()}catch{}
  return
 }
 if(document.documentElement.requestFullscreen){
  try{await document.documentElement.requestFullscreen({navigationUI:'hide'})}catch{}
 }
 if(orientation?.lock){
  try{await orientation.lock('landscape');return}catch{}
 }
 if(innerHeight>innerWidth)toast('Putar HP ke samping untuk tampilan mendatar.');
 else if(!document.fullscreenElement)toast('Tampilan mendatar aktif. Layar penuh tidak tersedia di browser ini.')
}
function resizeGame(){
 forgetGesture();fit();landscapeLabel();
 if(guideTarget&&!panel)focusGuideSpot(guideTarget)
}
document.addEventListener('fullscreenchange',resizeGame);
window.addEventListener('resize',resizeGame);
landscapeLabel();

