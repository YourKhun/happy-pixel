'use strict';
function plaza(t){
 if(t==='fountain'){
  shadow(0,1,27,13);
  oval(0,0,24,12,ink);oval(0,-1,23,11,'#a17d69');oval(0,-3,24,11,'#fff6dd');
  oval(0,-3,21,10,'#52899d');oval(0,-2,20,9,'#2ccbd5');
  oval(0,-2,15,7,'#70eaf0');oval(0,-2,12,5,'#3ab4d7');
  rect(-2,-16,5,14,'#748398');rect(-1,-14,2,12,'#fff4bf');
  oval(0,-12,9,4,deep);oval(0,-13,9,3,'#ffefbe');oval(0,-14,8,3,'#35becd');
  for(let d of [-1,1]){
   for(let x=0;x<=13;x++){
    const y=Math.round((x-4)**2*.19);
    rect(x*d,-18+y,1,3,'#86f5fc');dot(x*d,-18+y,'#f6ffff');
    if(x>5&&x<10)rect(x*d,-12,1,10-rand(4),'#affbfb')
   }
   rect(13*d-3,-3,7,1,'#d7ffff');rect(13*d-1,-5,2,1,'#ffffff')
  }
  rect(-1,-26,3,12,'#8df8ff');rect(-1,-25,1,10,'#fffde2');
  bush(-33,0);bush(33,0);seat(-14,12);
 }else{
  tree(0,-9,3,14);tree(-27,0,1,8);bush(25,2);bush(30,-2,3);
  seat(12,8);lamp(-17,5);
  for(let j=0;j<15;j++)flower(...iso(rand(13)+7,rand(10)+8));
  if(t==='love'){rect(-2,-12,5,23,'#ac6c45');heart(0,-14,4)}
 }
}
function utility(t){
 shadow(0,0,18,7);
 if(t==='water'){
  for(let i of [-1,1]){line(i*10,1,i*6,-24,ink,3);line(i*10,0,i*6,-24,'#e4e5dc',2);line(i*9,-3,-i*7,-16,rim)}
  rect(-14,-38,29,19,deep);oval(0,-19,14,6,deep);oval(0,-20,13,5,'#4b7d9d');
  rect(-13,-38,27,19,'#5294b6');rect(-12,-38,17,19,'#8fe1e2');rect(-10,-36,4,16,'#dbffe9');
  oval(0,-31,14,6,ink);oval(0,-33,14,6,'#ffefd7');oval(0,-34,14,5,'#75b9d0');
  oval(0,-38,15,7,deep);oval(0,-39,14,6,'#2694c2');
  poly([[-14,-40],[0,-49],[14,-40],[4,-37],[-8,-37]],'#5cc7ea',deep);
 }else{
  oval(0,0,8,4,rim);rect(-3,-43,7,44,rim);rect(-2,-43,4,44,'#fffcdf');rect(-3,-6,6,4,'#f45b43')
 }
 bush(-19,1);bush(16,4);
}
function wind(x,y,t){
 for(let i=0;i<3;i++){
  let a=t+i*2.0944,pt=(l,w)=>[Math.round(x+l*Math.sin(a)+w*Math.cos(a)),Math.round(y+l*Math.cos(a)-w*Math.sin(a))];
  poly([pt(0,0),pt(6,-3),pt(26,0),pt(5,2)],'#fbf6dc',rim);line(...pt(19,0),...pt(22,0),'#ee694b',2)
 }
 oval(x,y,3,3,deep);oval(x,y,2,2,'#f9faf0')
}
function objectTile(t,l,x,y){
 switch(t){
  case 'home':house(l,x,y);if(rand(5))tree(26,-1,pick([0,1,2,3]),7);break;
  case 'hall':hall(l);break;
  case 'shop':case 'cafe':storeBuilding(t,l);break;
  case 'office':case 'clinic':case 'school':case 'flat':block(t,l);break;
  case 'park':case 'love':case 'fountain':plaza(t);break;
  case 'water':case 'power':utility(t);break;
  case 'empty':{
   const edge=x<-6||x>6||y>7||y<-5;
   const N=edge?rand(5)+3:rand(3);
   const trees=[];
   for(let k=0;k<N;k++)trees.push(iso(rand(35)-17,rand(35)-17));
   for(const [a,b] of trees.sort((a,b)=>a[1]-b[1])){
    if(rand(3)===0)pine(a,b,7+rand(5));else tree(a,b,pick([0,0,1,1,2,rand(3)?0:3]),7+rand(6))
   }
   if(!rand(3))bush(rand(30)-15,10);
  }
 }
}
function car(n){
 const [a,b,c]=[['#fff6cf','#e44c35','#ad3543'],['#fefef5','#f3ecde','#99b9cb'],['#ffffa5','#ffb623','#ed721f'],['#99ecff','#229ec4','#287491'],['#ffe3ec','#f67791','#be4557']][n];
 shadow(0,0,12,5);box(-8,-4,16,8,2,5,a,b,c,deep);box(-5,-3,9,6,7,4,a,'#47728a','#284c65',deep);
 facade(0,-1,3,0,8,1,4,b);facade(0,-4,3,0,8,2,2,'#ade8ee');
 for(let i of [-5,5]){let [x,y]=iso(i,4,2);oval(x,y,2,3,ink);oval(x,y,1,1,'#a9b8c2')}
 for(let i of [-3,2])rect(...iso(8,i,5),2,2,'#fff7bc')
}
function walker(x,y,n,step){
 shadow(x,y,3,1);
 rect(x-2,y-3,2,3+step,ink);rect(x+1,y-3,2,4-step,ink);
 rect(x-2,y-6,5,4,ink);rect(x-2,y-6,4,3,['#fff0de','#ff625d','#ffbf2d','#27a8db','#f76baa'][n]);
 rect(x-3,y-11,6,6,ink);rect(x-2,y-9,5,4,'#ffc988');dot(x+1,y-8,ink);
 rect(x-3,y-11,6,3,n%2?'#693930':'#382e41');
 if(n===2||n===3){rect(x-3,y-12,6,3,'#f45a46');rect(x-2,y-10,7,1,'#d53542')}
}
function balloon(x,y){
 for(let i of [-1,1])line(x+3*i,y-4,x+i*10,y-19,ink);
 rect(x-4,y-7,9,8,ink);rect(x-3,y-6,7,6,'#d78544');rect(x-3,y-6,4,5,'#ffbf62');rect(x-5,y-8,11,2,ink);
 for(let i=-20;i<=25;i++){
  let w=i<=5?Math.sqrt(1-(i/20.6)**2)*21:21-(i-5)*.8;
  w=Math.round(w);
  const j=y-37+i;
  rect(x-w-1,j,w*2+3,1,'#773e57');
  rect(x-w,j,w*2+1,1,i>13?'#d74b48':'#fb6555');
  rect(x-w,j,Math.ceil(w*.17),1,'#ffad79');
  rect(x+Math.round(w*.7),j,Math.ceil(w*.3),1,'#c34354');
  rect(x-Math.round(w*.68),j,Math.round(w*.43),1,i>14?'#ffc180':'#fff7c9');
  rect(x+Math.round(w*.24),j,Math.round(w*.4),1,i>14?'#eb8859':'#ffdf94');
  if(i<-11)rect(x-w+4,j,4,1,'#fffce4');
 }
 rect(x-7,y-12,15,3,ink);rect(x-6,y-12,13,2,'#e87d41');heart(x-1,y-33,2);
}
function boat(x,y){
 oval(x,y+1,17,3,'#bafff4');poly([[x-16,y-2],[x+18,y-3],[x+10,y+2],[x-10,y+3]],'#f16b4f',deep);
 rect(x,y-27,2,25,ink);poly([[x-1,y-26],[x-14,y-6],[x-1,y-5]],'#fffce2','#70879c');
 poly([[x+3,y-22],[x+13,y-7],[x+3,y-6]],'#fff6c1','#70879c');rect(x-5,y-28,7,3,'#f65351')
}

