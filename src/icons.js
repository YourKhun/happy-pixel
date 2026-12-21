'use strict';
const icons={};
function iconCanvas(id){
 if(id==='president')return presidentPortrait();
 const brown='#492f38',white='#fff6d9',shadow='#ae6243',red='#ff5b57',sky='#62cbed',gold='#ffcd34';
 function framed(x,y,w,h,c,e=brown){rect(x,y,w,h,e);rect(x+1,y+1,w-2,h-2,c)}
 function round(x,y,w,h,c,k=2){
  rect(x+k,y,w-k*2,h,c);rect(x,y+k,w,h-k*2,c);
  if(k===2)rect(x+1,y+1,w-2,h-2,c)
 }
 function arch(x,y,r,c){oval(x,y,r,r,brown);oval(x,y,r-1,r-1,c)}
 function coin(x,y,r){
  arch(x,y+1,r,'#b96a17');arch(x,y,r,'#ffe76c');oval(x,y,r-3,r-3,'#df7c14');
  oval(x,y+1,r-4,r-4,'#ffb923');rect(x-1,y-r+4,3,2*r-7,'#fff682');
  rect(x-r+3,y-r+3,4,2,white);rect(x-r+2,y-r+5,2,3,white);
 }
 function person(x,y,c,shade){
  round(x-7,y+4,15,10,brown,3);round(x-6,y+5,13,8,shade,3);round(x-5,y+5,9,7,c);
  arch(x,y,6,shade);oval(x-1,y-1,4,4,c);rect(x-3,y-3,3,2,'#fff8e5');
 }
 if(['flat','cafe','office','power','water','school','fountain','love'].includes(id)){
  const pic=imageOf(100,150,50,120,()=>{
   objectTile(id,1,0,0);if(id==='power')wind(0,-42,.35);
  });
  const h=id==='office'?130:id==='power'||id==='flat'?100:80;
  return imageOf(48,48,0,0,()=>g.drawImage(pic,9,140-h,82,h,id==='office'?8:1,0,id==='office'?33:46,48));
 }
 return imageOf(32,32,0,0,()=>{
  switch(id){
  case 'avatar':{
   rect(0,0,32,32,'#84d9da');oval(22,10,11,7,'#b8ebe2');
   rect(1,10,7,2,'#eaffe9');rect(5,8,5,3,'#eaffe9');
   const rows=[
    '         #######        ',
    '      ###bbbbbbb###     ',
    '     #bbbbbbbbbbbbb#    ',
    '    #bbhhbbbbbbdbbbb#   ',
    '   #bbhbbbbbbbbbdbbbb#  ',
    '  #bbhbbhbbbbbbbbdbbbb# ',
    '  #bbbbbhbbdbbbbbbdbbb# ',
    ' #bbbbbbbbbdpbbbbbbdbbb#',
    ' #bbbbbbbdpppdbbbbbddbb#',
    ' #bbbbbbdpppppdbbbbdbbb#',
    ' #bbbbbdsppppppdddbbbdb#',
    ' #bbbbdpsssssssspppdbdb#',
    ' #bdbdss##sssss##sssdbd#',
    ' #bddsss#wsssss#wsssd#d#',
    ' #ddpsss##sssss##sssp#d#',
    ' #ddpsrrssssssssssrrp#d#',
    ' #dd#prrssssmsssssrrp#d#',
    ' #dd#ppsssssmsmsssspp#d#',
    ' #ddd#ppsssssssssspp#dd#',
    ' #ddd##ppsssssssspp##dd#',
    ' #ddd#d##pppppppp##d#dd#',
    ' #ddd#ddd##pppp##ddd#dd#',
    ' #dd#dd##ww#pp#ww##dd#d#',
    ' #dd#d#tt#ww##ww#tt#d#d#',
    ' #d#d#tttt##rr##tttt#dd#',
    ' ##d#tttttt#rr#tttttt#d#',
    ' #d#ttt#ttt#rr#ttt#ttt##',
    ' #d#ttt#tttt##tttt#ttt##',
    ' #d#ttt#tttttttttt#ttt##'
   ];
   const palette={'#':'#402336',b:'#804032',d:'#5c2a2a',h:'#ae5b37',s:'#ffdaaa',p:'#efa175',r:'#fc7877',w:'#fff7de',m:'#a4434e',t:'#4284ae'};
   rows.forEach((s,y)=>[...s].forEach((k,x)=>{if(palette[k])dot(x+4,y+3,palette[k])}));
   for(let i=0;i<4;i++){const x=24+3*Math.cos(i*1.57),y=11+3*Math.sin(i*1.57);oval(x,y,2,2,'#ac3d50');oval(x,y,1,2,'#ff8490')}
   oval(24,11,2,2,gold);dot(23,10,'#fffccc');break
  }
  case 'coins':coin(16,15,12);break;
  case 'people':person(22,12,'#ff957f','#f16263');person(11,14,'#6fcffd','#337bc0');break;
  case 'happy':
   arch(16,16,13,'#ee921e');oval(16,14,11,10,gold);rect(9,7,5,2,'#fff990');
   for(let x of [10,20]){rect(x,12,3,5,brown);rect(x-2,18,5,2,'#f5863f')}
   path([[12,20],[14,22],[17,22],[20,19]],brown,2);break;
  case 'sun':
   for(let a=0;a<8;a++){
    const p=n=>[15+n*Math.cos(a*.7854),15+n*Math.sin(a*.7854)];
    line(...p(11),...p(14),brown,3);line(...p(11),...p(14),gold,2)
   }
   arch(16,16,9,'#f6971e');oval(15,15,7,6,gold);rect(11,11,5,2,'#fffaa1');break;
  case 'moon':arch(15,15,12,'#f8b536');oval(20,11,9,9,'#fff3d7');rect(23,12,3,8,gold);rect(21,15,7,2,gold);break;
  case 'road':
   poly([[1,18],[19,8],[31,14],[31,18],[12,28],[1,22]],'#8c695e',brown);
   poly([[1,18],[19,7],[31,13],[12,24]],'#dfd8bb',brown);
   poly([[4,19],[22,9],[28,12],[10,23]],'#5b6475',brown);
   for(let i=0;i<3;i++)line(8+i*6,20-i*3,10+i*6,19-i*3,'#fff3ac');
   rect(6,7,2,9,brown);framed(3,5,10,6,'#4cbb7e');rect(5,7,6,1,'#c9ffb5');dot(9,6,white);dot(9,8,white);break;
  case 'home':
   framed(5,14,22,14,'#ffc48a');rect(6,15,15,12,'#ffeda9');framed(21,5,4,8,'#c34632');
   poly([[2,15],[12,4],[20,4],[30,15],[29,17],[22,17],[12,9],[4,17]],'#bd3f33',brown);
   poly([[3,14],[12,4],[21,4],[29,14],[22,14],[12,7],[4,15]],red,brown);
   poly([[5,16],[12,8],[20,16]],'#ffeda9');line(13,5,20,5,'#ffa574');line(4,14,12,5,'#ffb577');
   framed(10,18,6,10,'#b15a35');dot(14,23,gold);framed(19,18,6,6,sky);rect(21,19,2,2,'#d6ffff');
   framed(11,13,3,3,sky);arch(5,25,3,'#80cb45');arch(26,25,3,'#58b355');rect(3,28,26,1,brown);break;
  case 'shop':
   framed(4,11,24,17,'#ffb47c');framed(7,16,10,9,'#62cbe4');framed(19,16,6,12,'#4b8fba');
   line(9,22,13,18,'#d2fff8',2);dot(21,23,gold);framed(5,6,22,5,'#eb5550');
   for(let i=0;i<6;i++){
    round(2+i*5,12,6,5,brown);rect(3+i*5,11,4,5,i%2?'#ffebbd':'#cb3a3c');
   }
   for(let j=0;j<5;j++){
    rect(4-j*.5,9+j,24+j,1,brown);
    for(let i=0;i<6;i++)rect(5-j*.5+i*(22+j)/6,9+j,(22+j)/6,1,i%2?'#fff6dd':'#ff695e');
   }
   rect(3,27,26,2,brown);break;
  case 'clinic':
   framed(3,14,26,14,'#5595c7');framed(8,5,16,23,'#fff7e5');framed(7,4,18,3,'#7edbe4');
   rect(14,8,4,10,red);rect(11,11,10,4,red);
   framed(12,20,8,8,'#6cd6f0');rect(15,20,2,8,brown);
   for(let x of [5,25])for(let y of [16,21])rect(x,y,2,3,'#c4f5f9');rect(2,27,28,2,brown);break;
  case 'park':
   oval(16,27,13,3,brown);oval(16,26,12,3,'#87cc47');framed(13,13,6,14,'#b66c3a');
   path([[14,22],[8,16]],brown,2);path([[17,21],[23,14]],brown,2);
   for(let [x,y,r] of [[10,14,7],[21,14,7],[16,9,8],[15,15,5]])arch(x,y,r,'#3c9e51');
   for(let [x,y,r] of [[10,13,5],[19,13,6],[15,9,6]])oval(x,y,r,r,'#83ce47');
   rect(11,6,6,3,'#c0ee5b');rect(6,12,4,2,'#c0ee5b');
   flower(24,26,'#ff7697');break;
  case 'clear':
   round(3,20,21,9,brown,3);for(let x of [8,14,20]){oval(x,24,2,2,'#a4a4a7');dot(x,24,brown)}
   framed(4,14,20,8,'#f79f1c');framed(8,6,12,11,'#93e0f5');framed(6,5,15,4,gold);
   rect(11,9,2,6,'#f1ffef');rect(16,9,3,6,'#5aa0bd');rect(5,15,18,2,gold);rect(4,10,2,6,brown);
   line(17,18,26,24,brown,3);line(17,18,27,25,gold,1);
   poly([[24,15],[28,15],[28,24],[31,27],[25,27],[23,23]],'#b4c6cb',brown);break;
  case 'quest':
   framed(6,6,20,23,'#b96632');framed(8,7,16,19,'#fff2cc');framed(11,3,10,6,'#a9b2bd');
   rect(14,2,4,3,brown);rect(11,13,10,2,'#c8945a');rect(11,18,7,2,'#c8945a');
   path([[14,21],[18,25],[28,15]],brown,4);path([[15,22],[18,25],[28,15]],'#61d459',2);break;
  case 'mail':
   framed(2,7,28,20,'#ffc095');poly([[3,25],[15,13],[28,25]],'#ffe7ae',shadow);
   poly([[3,8],[28,8],[16,19]],'#fff7d3',brown);heart(15,17,2);break;
  case 'manage':
   framed(3,4,25,23,'#fff2c2');framed(6,16,5,8,'#52aeed');framed(13,13,5,11,'#ff9167');framed(20,9,5,15,'#5ec664');
   rect(5,28,22,2,brown);break;
  case 'gear':
   for(let i=0;i<8;i++){
    const p=r=>[13+Math.cos(i*.785)*r,13+Math.sin(i*.785)*r];rect(...p(10),6,6,brown);
   }
   arch(16,16,11,'#8392a7');
   for(let i=0;i<8;i++)rect(14+Math.cos(i*.785)*10,14+Math.sin(i*.785)*10,4,4,'#8594aa');
   oval(15,14,8,7,'#bbc8cf');arch(16,16,5,'#fffce1');break;
  case 'pencil':
   line(6,21,21,6,brown,7);line(8,21,21,8,gold,5);line(19,9,22,6,red,5);line(5,26,9,22,brown,3);break;
  case 'heart':heart(14,14,4);break;
  case 'center':
   arch(16,16,10,white);oval(16,16,4,4,'#db514c');
   for(let i of [2,23]){rect(15,i,3,7,brown);rect(i,15,7,3,brown)}break;
  }
 })
}
function icon(id){
 return icons[id]??(icons[id]=iconCanvas(id).toDataURL())
}
const art=(id,size=30)=>'<img alt="" draggable="false" src="'+icon(id)+'" width="'+size+'" height="'+size+'">';

