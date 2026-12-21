'use strict';
const screen=document.querySelector('#view');
let state=fresh(),city=calculate(state),camera={x:0,y:-6,zoom:1},time=0;
let cursor=null,mode=null,stroke=[],selected=null;
const coords=(x,y)=>[(x-y)*S,(x+y)*S/2];
function project(x,y){
 const [a,b]=coords(x,y);
 return [Math.round(screen.width/2-camera.x+a),Math.round(screen.height/2-camera.y+b)];
}
function unproject(x,y){
 const a=(x-screen.width/2+camera.x)/(S*2),b=(y-screen.height/2+camera.y)/S;
 return [a+b,b-a];
}
function fit(){
 const scale=clamp(Math.min(innerWidth/710,innerHeight/395),1.45,3.25)*camera.zoom;
 const w=Math.round(innerWidth/scale),h=Math.round(innerHeight/scale);
 if(screen.width!==w)screen.width=w;
 if(screen.height!==h)screen.height=h;
}
const groundCache=new Map(),objCache=new Map(),vehicles=[];
function imageOf(w,h,x,y,fn){
 const prev=g,cv=surface(w,h),orig=seed;
 drawOn(cv,x,y);fn();g=prev;seed=orig;return cv;
}
function tile(x,y){
 const b=state.cells[key(x,y)],t=b?.t||(river(x,y)?'river':'empty'),l=b?.l||1;
 const mask=t==='road'?dirs.reduce((n,[a,d],i)=>n|(isRoad(state.cells[key(x+a,y+d)]?.t)<<i),0):t==='bridge'?y+5:0;
 const bare=t==='empty'&&!city.hall;
 const groundType=bare?'grass':t;
 const k=hash(x,y),id=groundType+'.'+mask+'.'+k%6;
 if(!groundCache.has(id))groundCache.set(id,imageOf(104,76,52,46,()=>{seed=17+9173*(k%6);ground(groundType,mask)}));
 const uid=t+'.'+l+'.'+(t==='empty'?(Math.abs(x)>6||y<-5||y>7?'w':'e')+k%36:key(x,y));
 let pic;
 if(!bare&&!isRoad(t)&&t!=='river'){
  if(!objCache.has(uid)){
   const cv=imageOf(104,202,52,174,()=>{seed=t==='empty'?3723*(k%36)+11:k;objectTile(t,l,x,y)});
   const ctx=cv.getContext('2d'),arr=ctx.getImageData(0,0,104,202).data;
   let start=0;while(start<202&&!arr.subarray(start*416,(start+1)*416).some(v=>v))start++;
   objCache.set(uid,{cv,start,arr});
  }
  pic=objCache.get(uid);
 }
 return {x,y,t,b,l,floor:groundCache.get(id),pic};
}
let hits=[],bubbles=[];
function render(pilot=false){
 drawOn(screen);rect(0,0,screen.width,screen.height,'#99d969');
 lights.length=0;
 const w=screen.width,h=screen.height,tiles=[],items=[],shore=[],waves=[];
 hits=[];bubbles=[];
 const [a,b]=unproject(w/2,h/2);
 let r=Math.ceil((w+2*h)/S/4)+5;
 for(let d=Math.floor(a+b)-r*2;d<=a+b+r*2;d++)for(let i=Math.floor(a-r);i<=a+r;i++){
  let j=d-i;
  const [x,y]=project(i,j);
  if(x<-56||x>w+56||y<-28||y>h+175)continue;
  const cell=tile(i,j);Object.assign(cell,{X:x,Y:y});
  tiles.push(cell);
  g.drawImage(cell.floor,x-52,y-46);
  if((j===-3||j===-6)&&state.cells[key(i,j===-3?-4:-5)]?.t!=='bridge')shore.push(cell);
  if(cell.t==='river')waves.push(cell);
  if(cell.pic)items.push({y,cell});
  if(cell.t==='road'){
   for(const [di,dj] of [[0,1],[1,0],[0,-1],[-1,0]]){
    const nb=state.cells[key(i+di,j+dj)];
    if(!nb||isRoad(nb.t))continue;
    let treeID=hash(i+di*31,j+dj*31);
    if(treeID%7<2||nb.t==='hall')continue;
    const [sx,sy]=iso(di*20+dj*(treeID%2?9:-9),dj*20+di*(treeID%2?9:-9));
    const id='tree'+treeID%24;
    if(!groundCache.has(id))groundCache.set(id,imageOf(38,52,18,45,()=>{
      seed=111+1281*(treeID%24);oval(0,0,7,4,'#7d9375');oval(0,0,6,3,'#86c653');
      tree(0,0,pick([0,1,1,0,2,3,0,1,2,1]),7+rand(4))
    }));
    items.push({y:y+sy,run:()=>g.drawImage(groundCache.get(id),x+sx-18,y+sy-45)});
   }
  }
  if(cell.t==='road'&&(hash(i,j)%4===1||i===-1&&j===2)){
   if(!isRoad(state.cells[key(i,j+1)]?.t))items.push({y:y+10,run:()=>{lamp(x-21,y+10);lights.push([x-21,y-5])}});
   else if(!isRoad(state.cells[key(i+1,j)]?.t))items.push({y:y+10,run:()=>{lamp(x+21,y+10);lights.push([x+21,y-5])}})
  }
 }
 for(let c of shore){
  const img='shore'+c.y+city.hall;
  if(!groundCache.has(img))groundCache.set(img,imageOf(104,64,52,32,()=>bank(c.y===-6,!city.hall)));
  g.drawImage(groundCache.get(img),c.X-52,c.Y-32)
 }
 for(let c of waves){
  seed=hash(c.x,c.y);
  for(let j=0;j<7;j++){
   const x=c.X+rand(36)-18,y=c.Y+rand(23)-12,p=(j+Math.floor(time*7)+rand(12))%16;
   if(p>6)continue;
   const v=p>3?6-p:p;
   rect(x-v,y,2*v+1,1,'#cbfffb');if(j%2===1)rect(x,y-v+1,1,v*2-1,'#f8ffff')
  }
 }
 const [bx,by]=project(.12+Math.sin(time*.08)*.72,-4.48);
 if(city.hall)boat(bx,by+Math.round(Math.sin(time*2)));
 for(const c of tiles){
  if(!c.b||isRoad(c.t)||['park','love','fountain'].includes(c.t))continue;
  const X=c.X,Y=c.Y,L=['office','flat'].includes(c.t)?23:13;
  poly([[X-32,Y],[X,Y+15],[X+30+L,Y+2],[X+L+30,Y-L*.55],[X+6,Y-17-L*.5]],'#27366436')
 }
 const marked=new Set((pending?.points||stroke).map(([i,j])=>key(i,j)));
 if(cursor&&mode)marked.add(key(...cursor));
 for(const c of tiles){
  const {x:i,y:j,X:x,Y:y,t}=c;
  if(!inside(i,j)||river(i,j))continue;
  let active=marked.has(key(i,j));
  if(pending){
   if(!active)continue;
   const remove=pending.t==='clear';
   if(pending.t==='road'){
    const mask=dirs.reduce((n,[a,b],d)=>{
     const k=key(i+a,j+b);
     return n|((marked.has(k)||isRoad(state.cells[k]?.t))<<d)
    },0);
    const id='preview-road-'+mask;
    if(!groundCache.has(id))groundCache.set(id,imageOf(104,76,52,46,()=>street(mask)));
    g.drawImage(groundCache.get(id),x-52,y-46);
   }
   const diamond=[[x,y-23],[x+46,y],[x,y+23],[x-46,y]];
   poly(diamond,remove?'#ff413f88':'#ffef732e',remove?'#e83742':'#965324');
   path([...diamond,diamond[0]],remove?'#ff7476':'#ffe959',2);
   continue
  }
  if(mode||selected&&selected.x===i&&selected.y===j){
   const ok=mode&&!reason(state,city,i,j,mode);
   if(active||ok||!mode){
    const col=active?(ok?'#ffed78':'#ff765f'):'#fffcdc';
    poly([[x,y-23],[x+46,y],[x,y+23],[x-46,y]],active?col+'aa':'#faffca2b',active||!mode?col:'#f5ffbfad');
    if(ok&&t==='empty'&&!active){
     oval(x,y,8,8,'#458758');oval(x,y,7,7,'#66be56');
     rect(x-5,y-1,11,3,'#ffffdd');rect(x-1,y-5,3,11,'#ffffdd')
    }
   }
  }
 }
 if(!pilot&&state.pop>0)addTraffic(items);
 items.sort((a,b)=>a.y-b.y);
 for(const ob of items){
  if(ob.run){ob.run();continue}
  const {x:i,y:j,X:x,Y:y,t,pic,b:building}=ob.cell;
  if(pic.start===202)continue;
  const empty=t==='empty',ghost=mode&&empty&&inside(i,j);
  if(ghost)g.globalAlpha=.22;
  const focus=pending?.points[0]||cursor;
  if((mode||pending)&&focus&&!empty){
   const [cx,cy]=project(...focus);
   if(cy<y&&cy>y-174+pic.start-12&&Math.abs(cx-x)<50)g.globalAlpha=.38;
  }
  g.drawImage(pic.cv,x-52,y-174);
  g.globalAlpha=1;
  if(t==='power')wind(x,y-42,time*1.1+i);
  if(!empty)hits.push(ob.cell);
  if(building&&t!=='hall'&&!city.linked(i,j))bubbles.push({x,y:y+pic.start-182,type:'warn',id:key(i,j)});
  else if(!pilot&&!mode&&!state.collected[key(i,j)]&&((i===-2&&j===1&&building)||(i===3&&j===0&&building)||(i===0&&j===0&&building&&!state.read))){
   bubbles.push({x,y:y+pic.start-193+Math.round(Math.sin(time*2+i)*2),type:i===0?'heart':'coin',id:key(i,j)});
  }
 }
 if(city.hall&&!mode&&!pending&&!pilot){
  const [x,y]=project(-5.3,-.3);
  const ax=x+Math.round(Math.sin(time*.12)*22),ay=y+63+Math.round(Math.cos(time*.45)*6);
  balloon(ax,ay);
  if(!state.collected.balloon)bubbles.push({type:'balloon',id:'balloon',x:ax,y:ay-35});
 }
 if(!pilot){finishWorld();drawGuideTarget()}
}

