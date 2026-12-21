'use strict';
const types = {
 road: ['Jalan',50,'Hubungkan lahan dengan jaringan jalan utama.',{cost:1}],
 home: ['Rumah',350,'Rumah mungil dengan kebun untuk 18 warga.',{beds:18,use:2,cost:5}],
 flat: ['Apartemen',1200,'Hunian bertingkat untuk 70 warga.',{beds:70,use:8,cost:24}],
 shop: ['Toko roti',480,'Buka 15 lowongan dan jual roti hangat.',{jobs:15,use:2,tax:48}],
 cafe: ['Kafe',680,'Buka 22 lowongan dan tempat kencan.',{jobs:22,use:3,tax:65}],
 office: ['Perkantoran',1500,'Beri pekerjaan untuk 65 warga.',{jobs:65,use:8,tax:128}],
 power: ['PLTB',920,'Kincir angin memberi 35 unit listrik.',{power:35,jobs:4,cost:30}],
 water: ['Menara air',850,'Sediakan 35 unit air bersih.',{water:35,jobs:4,cost:25}],
 clinic: ['Klinik',1100,'Layani kesehatan 250 warga.',{health:250,jobs:15,use:4,cost:36}],
 school: ['Sekolah',1250,'Pendidikan untuk kawasan berisi 250 warga.',{edu:250,jobs:20,use:4,cost:45}],
 park: ['Taman',250,'Teduhkan jalan dengan pohon sakura.',{green:70,cost:8}],
 fountain: ['Air mancur',450,'Ruang bermain dengan kolam bertingkat.',{green:110,use:1,cost:15}],
 love: ['Taman cinta',800,'Taman berbentuk hati untuk kita berdua.',{green:170,cost:20}],
 hall: ['Balai Kota',0,'Pusat pemerintahan dan jaringan jalan kota.',{power:30,water:30,jobs:12}],
 bridge: ['Jembatan',0,'Penghubung dua sisi sungai.',{}],
 clear:['Bongkar',0,'Kembalikan 50% dari biaya konstruksi.',{}]
};
const groups = {
 Jalan:['road'], Hunian:['home','flat'], Bisnis:['shop','cafe','office'],
 Layanan:['power','water','clinic','school'], Taman:['park','fountain','love'], Bongkar:['clear']
};
const key=(x,y)=>x+','+y;
const isRoad=t=>t==='road'||t==='bridge';
const river=(x,y)=>y===-4||y===-5;
const inside=(x,y)=>x>=-15&&x<=15&&y>=-15&&y<=15;
const dirs=[[1,0],[0,1],[-1,0],[0,-1]];
const near=(x,y,fn)=>dirs.some(([a,b])=>fn(x+a,y+b));
const clamp=(n,lo,hi)=>Math.max(lo,Math.min(n,hi));
const fmt=n=>Math.round(n).toLocaleString('id-ID');
const cash=n=>(n>=0?'+':'−')+fmt(Math.abs(n));
const greeting='Untuk kamu,\n\nKalau aku bisa membangun satu kota dari nol, hal pertama yang kucari tetap rumah di sebelahmu.\n\nDi sini, kamu boleh jadi apa saja. Hari ini, jadi wali kota dulu, ya? ♡';
const GAME_TITLE='Happy Pixel';
const SAVE_VERSION=2;
function fresh({name=GAME_TITLE,mayor='Nara',note=greeting}={}){
 return {version:SAVE_VERSION,name,mayor,note,cells:{},day:1,minute:480,money:5000,pop:0,
  tax:9,bus:false,festival:false,xp:0,quest:0,built:{},collected:{},read:false,upgrades:0,grants:0,tutorial:'active'};
}
function calculate(s){
 const net=new Set(), q=[], count={}, sum={beds:0,jobs:0,power:0,water:0,use:0,cost:0,tax:0,green:0,health:0,edu:0};
 // Old cities keep their town hall. New ones start at the first surviving road.
 const buildings=Object.values(s.cells);
 const hall=s.cells['0,0']?.t==='hall';
 const root=hall?s.cells['0,0']:buildings.find(b=>isRoad(b.t));
 if(root){
  q.push([root.x,root.y]);
  if(!hall)net.add(key(root.x,root.y));
 }
 for(let i=0;i<q.length;i++){
  const [x,y]=q[i];
  for(const [a,b] of dirs){
   let k=key(x+a,y+b);
   if(!net.has(k)&&isRoad(s.cells[k]?.t)){net.add(k);q.push([x+a,y+b]);}
  }
 }
 const linked=(x,y)=>near(x,y,(a,b)=>net.has(key(a,b)));
 let isolated=0;
 for(const b of buildings){
  if(!isRoad(b.t)&&b.t!=='hall'&&!linked(b.x,b.y)){isolated++;continue}
  count[b.t]=(count[b.t]||0)+1;
  for(const [k,v] of Object.entries(types[b.t][3]))sum[k]+=v*b.l;
 }
 let {use,power,water,green,beds,jobs,health,edu}=sum;
 const support=Math.min(1,power/Math.max(1,use),water/Math.max(1,use));
 const p=Math.max(1,s.pop),work=Math.min(1,jobs/(p*.65));
 const happy=clamp(Math.round(33+14*work+13*Math.min(1,green/p)+10*Math.min(1,health/p)+10*Math.min(1,edu/p)+14*support-32*(1-support)-3*(s.tax-9)+(s.bus?4:0)+(s.festival?6:0)),5,100);
 const target=Math.floor(Math.min(beds,60+jobs*1.75)*support*Math.min(1,happy/84));
 const earn=Math.round((Math.min(s.pop,beds)*.14*s.tax+sum.tax*s.tax/10)*(.4+.6*support));
 const spend=sum.cost+(s.bus?95:0)+(s.festival?140:0);
 return {...sum,count,net,linked,hall,isolated,happy,earn,spend,netIncome:earn-spend,target,level:1+Math.floor(s.xp/100)};
}
const missions=[
 ['Bangun 2 rumah','Pilih Hunian lalu letakkan dua rumah di lahan kosong dekat jalan.',2,500,s=>s.built.home||0,'home'],
 ['Tambah ruang hijau','Bangun satu taman sakura untuk warga.',1,400,s=>s.built.park||0,'park'],
 ['Buka usaha lokal','Bangun kafe untuk menciptakan lapangan kerja.',1,550,s=>s.built.cafe||0,'cafe'],
 ['Perluas jaringan jalan','Tarik jalan sampai terpasang enam ruas baru.',6,600,s=>s.built.road||0,'road'],
 ['Tingkatkan bangunan','Ketuk bangunan, lalu tingkatkan dua kali. Bisa di dua lokasi.',2,750,s=>s.upgrades],
 ['Energi bersih','Dirikan satu PLTB dan satu menara air.',2,1200,s=>+!!s.built.power + +!!s.built.water,'power'],
 ['Kota yang peduli','Bangun sekolah dan klinik baru.',2,1500,s=>+!!s.built.school + +!!s.built.clinic,'school'],
 ['Warga bahagia','Atur pajak dan kebijakan agar kebahagiaan mencapai 95%.',95,850,(s,m)=>m.happy],
 ['Rumah untuk semua','Capai 650 warga. Tambah hunian dan bisnis, lalu biarkan waktu berjalan.',650,1600,s=>s.pop,'flat'],
 ['Hadiah untuk kita','Bangun Taman Cinta sebagai kenang-kenangan.',1,2500,s=>s.built.love||0,'love']
];
function objective(s,m){
 const a=missions[s.quest];
 if(!a)return null;
 const [name,info,total,reward,get,tool]=a, progress=Math.min(total,get(s,m));
 if(!m.net.size&&tool==='home'&&progress<total)
  return {name,info:'Buat jalan dahulu, lalu bangun rumah di petak di sampingnya.',total,reward,progress,tool:'road',ready:false};
 return {name,info,total,reward,progress,tool,ready:progress===total};
}
function advance(s,mins){
 s.minute+=mins;
 while(s.minute>=1440){
  s.minute-=1440;s.day++;const m=calculate(s);
  s.money=Math.max(0,s.money+m.netIncome);s.xp+=5;s.collected={};
  if(!s.money){s.bus=false;s.festival=false}
 }
 const m=calculate(s),delta=m.target-s.pop;
 if(delta)s.pop+=Math.sign(delta)*Math.min(Math.abs(delta),Math.ceil(Math.abs(delta)/18));
}
function reason(s,m,x,y,t){
 const b=s.cells[key(x,y)];
 if(!inside(x,y))return 'Di luar batas kota';
 if(river(x,y))return 'Sungai ini dilindungi';
 if(t==='clear')return !b?'Lahan sudah kosong':b.t==='hall'?'Balai Kota dilindungi':'';
 if(b)return 'Lahan sudah terisi';
 if(s.money<types[t][1])return 'Koin belum cukup';
 if(t==='love'&&s.quest<9)return 'Selesaikan 9 misi untuk membukanya';
 return t!=='road'&&!m.linked(x,y)?(m.net.size?'Pilih lahan di sisi jalan utama':'Buat jalan dahulu'):'';
}
function price(b){return Math.floor(types[b.t][1]*[0,1,1.75,3][b.l]/2)}
function setCell(s,x,y,t){
 const k=key(x,y),b=s.cells[k];
 if(t==='clear'){
  s.money+=price(b);delete s.cells[k];
 }else{
  s.money-=types[t][1];s.cells[k]={x,y,t,l:1};
  s.built[t]=(s.built[t]||0)+1;s.xp+=t==='road'?1:10;
 }
}

