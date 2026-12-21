'use strict';
let network=null,routes=[];
const lights=[];
const lightSprite=imageOf(40,40,20,20,()=>{
 for(let i=19;i>=3;i-=3)oval(0,0,i,i,'#ffbd490f');
 oval(0,0,4,4,'#ffcb5b55');oval(0,0,2,2,'#ffed93');rect(-1,-1,3,3,'#fff9cc')
});
function glow(x,y,w=40){
 g.drawImage(lightSprite,x-w/2,y-w/2,w,w)
}
function updateRoutes(){
 network=city.net;routes=[];
 for(let d=0;d<2;d++){
  const roadAt=(a,b)=>network.has(d?key(b,a):key(a,b));
  for(let j=-15;j<=15;j++)for(let i=-15;i<=15;i++){
   if(!roadAt(i,j))continue;
   let k=i;
   while(roadAt(i+1,j))i++;
   if(i-k>1)routes.push({d,j,k,len:i-k});
  }
 }
}
function addTraffic(items){
 if(city.net!==network)updateRoutes();
 for(const {d,j,k,len} of routes){
  const n=Math.ceil(len/4.6);
  for(let m=0;m<n*2;m++){
   const foot=m>=n,q=hash(j*3+d,m),sign=(foot?q%2:hash(j,d)%2)?1:-1;
   const a=foot?((time*.22+q%77)/len+(m%n)/n)%1:
    ((time*.73+(hash(j,d)%77)*.21)/len+m/n)%1;
   const i=k+len*(sign===1?a:1-a),lane=j+(foot?.39:.12)*sign*(d?-1:1);
   if(foot&&d&&i<-3&&i>-6)continue;
   const [x,y]=d?project(lane,i):project(i,lane);
   if(x<-22||x>screen.width+22||y<-5||y>screen.height+20)continue;
   items.push({y,run:()=>{
    if(foot)walker(x,y,q%5,Math.floor(time*5+q)%2);
    else{
     if(!vehicles[q%5])vehicles[q%5]=imageOf(34,30,17,19,()=>car(q%5));
     if(d){g.save();g.translate(x,y);g.scale(-1,1);g.drawImage(vehicles[q%5],-17,-19);g.restore()}
     else g.drawImage(vehicles[q%5],x-17,y-19);
    }
   }})
  }
 }
}
function finishWorld(){
 const hour=state.minute/60;
 const dark=clamp(Math.max((hour-17)/3,(7-hour)/2),0,1);
 const warm=clamp(1-Math.abs(hour-17.7)/1.8,0,1);
 if(warm)rect(0,0,screen.width,screen.height,'rgba(255,125,49,'+warm*.24+')');
 if(dark){
  rect(0,0,screen.width,screen.height,'rgba(22,27,84,'+dark*.59+')');
  for(const c of hits){
   g.globalAlpha=dark;
   if(c.t==='hall'){
    glow(c.X-9,c.Y-50,58);
    for(const dx of [-12,1,13])glow(c.X+dx,c.Y-7,28)
   }
   if(c.t==='park'||c.t==='love')lights.push([c.X-17,c.Y-10]);
   if(c.t==='fountain'){
    const k=Math.round(Math.sin(time*3)*2);
    oval(c.X,c.Y-4,20,9,'#64fff938');rect(c.X-1,c.Y-24+k,3,18,'#aaffff9a');
    glow(c.X,c.Y-25+k,26)
   }
   g.globalAlpha=1;
   if(!['home','flat','cafe','shop','office','clinic','school'].includes(c.t))continue;
   const home=c.t==='home',tall=c.t==='office',store=c.t==='shop'||c.t==='cafe';
   const N=tall?5:home?c.l:store?c.l:c.t==='flat'?3:2;
   for(let f=0;f<N;f++){
    const u=home?10:tall||store?14:17;
    for(let a of (home?[-12,5]:tall?[-10,-5,5,10]:store?[-12,-2,8]:[-13,-5,3,11])){
     if(hash(c.x+f+a,c.y)%4===0)continue;
     const [x,y]=iso(a,u,(store?20:8)+f*(home||store?12:11));
     g.globalAlpha=.85*dark;rect(x+c.X,y+c.Y,3,3,'#ffbd4e');rect(x+c.X,y+c.Y,2,2,'#fff6b8');
     if(home||store||a%2===0){
      const [u,v]=iso(home?12:store?16:tall?14:17,a,(store?20:8)+f*(home||store?12:11));
      rect(c.X+u-2,c.Y+v,2,3,'#ffb54b');dot(c.X+u-1,c.Y+v,'#fffbd8')
     }
     if(home&&f===0)glow(c.X+x+1,c.Y+y+1,20);
     g.globalAlpha=1
    }
   }
  }
 g.globalAlpha=dark;
  for(const [x,y] of lights)glow(x,y);
  g.globalAlpha=1;
 }
 if(!mode&&!pending)for(const {x,y,type} of bubbles){
  if(type==='balloon')continue;
  oval(x,y,12,11,'#453042');rect(x-3,y+9,7,4,'#453042');rect(x-1,y+12,3,3,'#453042');
  oval(x,y,11,10,'#fffce6');rect(x-2,y+9,5,3,'#fffce6');dot(x,y+12,'#fffce6');
  if(type==='heart')heart(x-1,y-1,2);
  else if(type==='coin'){
   oval(x,y,7,7,'#a14c22');oval(x,y-1,6,6,'#ffce25');oval(x,y-1,4,5,'#f99514');
   rect(x-1,y-5,3,9,'#fff488');rect(x-5,y-5,3,2,'#fff6af')
  }else{rect(x-1,y-7,4,8,'#ee4845');rect(x-1,y+3,4,3,'#ee4845')}
 }
 if(pending?.t==='clear'){
  const [x,y]=project(...pending.points[0]);
  const dy=isRoad(selected.t)?0:14;
  oval(x,y-dy,10,10,'#762938');oval(x,y-dy,9,9,'#f45452');
  for(const sign of [-1,1])line(x-5,y-dy-1-4*sign,x+3,y-dy-1+4*sign,'#fffad9',3)
 }
 const at=pending?.points[0]||cursor,tool=pending?.t||mode;
 if(tool&&at&&tool!=='clear'&&tool!=='road'&&(pending||!reason(state,city,...at,tool))){
  const [x,y]=project(...at),id=tool+key(...at);
  if(previewSprite?.id!==id){
   const cv=imageOf(104,202,52,174,()=>{seed=hash(...at);objectTile(tool,1,...at);if(tool==='power')wind(0,-42,.5)});
   previewSprite={id,cv};
  }
  g.globalAlpha=pending ? .9 : .72;g.drawImage(previewSprite.cv,x-52,y-174);g.globalAlpha=1;
 }
}
let previewSprite=null;

