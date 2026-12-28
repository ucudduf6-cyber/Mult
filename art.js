(function(root){
'use strict';
const C={ink:'#51465a',light:'#fff3df',wood:'#b87953',wood2:'#e6ab72',leaf:'#68a96f',leaf2:'#8bc782',sky:'#8dd3ec'};
const pathCache=new Map();
function path(g,d,fill,stroke=null,w=2){let p=pathCache.get(d);if(!p){p=new Path2D(d);if(pathCache.size>1800)pathCache.clear();pathCache.set(d,p)}if(fill){g.fillStyle=fill;g.fill(p)}if(stroke){g.strokeStyle=stroke;g.lineWidth=w;g.stroke(p)}}
function oval(g,x,y,rx,ry,col,stroke=null,w=2,angle=0){g.beginPath();g.ellipse(x,y,Math.max(.01,rx),Math.max(.01,ry),angle,0,Math.PI*2);if(col){g.fillStyle=col;g.fill()}if(stroke){g.strokeStyle=stroke;g.lineWidth=w;g.stroke()}}
function rect(g,x,y,w,h,r,col,stroke=null,lw=2){g.beginPath();g.roundRect(x,y,w,h,Math.min(r,Math.abs(w)/2,Math.abs(h)/2));g.fillStyle=col;g.fill();if(stroke){g.strokeStyle=stroke;g.lineWidth=lw;g.stroke()}}
function line(g,pts,col,w=2){g.beginPath();g.moveTo(pts[0][0],pts[0][1]);for(let p of pts.slice(1))g.lineTo(p[0],p[1]);g.strokeStyle=col;g.lineWidth=w;g.stroke()}
function grad(g,y1,y2,a,b){let v=g.createLinearGradient(0,y1,0,y2);v.addColorStop(0,a);v.addColorStop(1,b);return v}
function seed(s){let n=2166136261;for(let ch of s)n=Math.imul(n^ch.charCodeAt(0),16777619);return ()=>((n=(Math.imul(n,1664525)+1013904223)|0)>>>0)/4294967296}
function cloud(g,x,y,k=1){g.save();g.translate(x,y);g.scale(k,k);path(g,'M-79 12 C-88 -4 -74 -20 -53 -19 C-49 -48 -13 -53 3 -30 C25 -47 51 -34 55 -14 C82 -16 92 3 82 15 C59 24 -55 25 -79 12 Z','#fff7e7');path(g,'M-72 14 Q0 25 76 14 Q52 31 -43 25 Z','#d8ebea');g.restore()}
function flower(g,x,y,k=1,col='#f59482',t=0){g.save();g.translate(x,y);g.scale(k,k);let a=Math.sin(t*1.6+x)*.025;g.rotate(a);path(g,'M0 0 Q-6 -23 0 -43',null,'#4e8a61',4);path(g,'M-2 -13 Q-27 -30 -25 -15 Q-16 -5 -2 -13 M-2 -20 Q19 -38 21 -27 Q17 -16 -2 -20','#78b56f');g.translate(a,-43);for(let i=0;i<5;i++){g.save();g.rotate(i*Math.PI*2/5);oval(g,0,-10,7,10,col);g.restore()}oval(g,0,0,6,6,'#ffd56b','#b78043',1.5);g.restore()}
function shrub(g,x,y,k=1,col='#70a978'){g.save();g.translate(x,y);g.scale(k,k);path(g,'M-75 3 C-84 -12 -70 -31 -52 -28 C-49 -53 -22 -60 -7 -41 C13 -60 36 -46 41 -31 C64 -41 83 -18 74 2 Q12 15 -75 3Z',col);path(g,'M-63 -16 Q-54 -29 -41 -23 M-27 -34 Q-16 -45 -6 -37 M24 -27 Q42 -35 54 -20',null,'#a2c989',3);g.restore()}
function tree(g,x,y,k=1,fruit=false,t=0){g.save();g.translate(x,y);g.scale(k,k);oval(g,0,2,85,13,'#568d6340');path(g,'M-24 0 Q-14 -46 -22 -104 L-55 -151 L-45 -157 L-9 -125 L-4 -184 L11 -184 L12 -119 L56 -157 L65 -149 L26 -103 Q16 -48 29 0 Z','#ad7451','#79523e',3);path(g,'M-8 -8 Q0 -53 -3 -108 M13 -22 Q7 -51 13 -81',null,'#d99b69',4);
 path(g,'M-105 -147 C-136 -177 -109 -214 -80 -218 C-83 -249 -46 -268 -17 -249 C8 -276 44 -259 55 -239 C92 -250 121 -220 113 -195 C145 -177 122 -139 96 -137 Q70 -116 39 -132 Q8 -112 -20 -131 Q-63 -112 -82 -137 Z','#6aa874','#568963',3);
 path(g,'M-105 -175 Q-93 -200 -68 -197 M-64 -224 Q-38 -247 -18 -232 M2 -241 Q27 -255 45 -231 M60 -215 Q93 -226 105 -200',null,'#9cc98a',5);
 if(fruit)for(let [a,b] of [[-72,-172],[-24,-205],[40,-170],[74,-194],[0,-149]]){line(g,[[a,b-11],[a+3,b-17]],'#79523e',2.5);oval(g,a,b,10,10,'#ed795d','#b75d48',2);oval(g,a-3,b-4,3,3,'#ffb186')}
 g.restore()}
function fence(g,y=474,x1=0,x2=1280){rect(g,x1,y+18,x2-x1,9,3,'#d39861');rect(g,x1,y+42,x2-x1,8,3,'#bd8356');for(let x=x1+4;x<x2;x+=39){path(g,`M${x} ${y+55} L${x} ${y+7} Q${x+6} ${y-4} ${x+12} ${y+7} L${x+12} ${y+55} Z`,'#e6b781','#b88154',1.5)}}
function outdoors(g,loc,t){rect(g,0,0,1280,720,0,grad(g,0,460,'#83c8e7','#d7ecdf'));
 let hills=[['#a6cba2','M0 340 Q175 235 390 315 Q603 219 812 310 Q1065 230 1280 310 L1280 490 L0 490Z'],['#80b98e','M0 379 Q210 278 445 355 Q690 275 925 359 Q1090 287 1280 336 L1280 487 L0 487Z']];
 for(let [c,d] of hills)path(g,d,c);
 cloud(g,170+(t*3)%1420,104,.82);cloud(g,632+(t*1.8)%1160,76,1.05);cloud(g,1080+(t*2)%1000,155,.55);
 rect(g,0,425,1280,295,0,grad(g,425,720,'#add184','#83b96f'));
 if(['yard','gate','garden','orchard'].includes(loc))fence(g,407);
 if(loc==='yard'||loc==='gate'){path(g,'M0 560 Q230 514 450 552 Q700 589 940 521 Q1120 477 1280 501 L1280 617 Q1023 573 780 636 Q481 688 245 615 Q98 597 0 640 Z','#efd09b');path(g,'M0 566 Q230 523 450 562 Q700 598 940 530 Q1120 490 1280 510',null,'#f8dfa9',5);if(loc==='yard')house(g,55,442,.78)}
 if(loc==='garden'){path(g,'M0 614 Q270 545 540 584 Q845 623 1280 540 L1280 638 Q910 680 640 654 Q247 609 0 692Z','#edcd99');for(let i=0;i<4;i++){let x=74+i*321;path(g,`M${x-73} 501 Q${x} 473 ${x+74} 503 Q${x+2} 521 ${x-73} 501Z`,'#aa7851');for(let j=0;j<4;j++)flower(g,x-47+j*30,503,.63,['#f18773','#f8c763','#b993cd'][i%3],t)}}
 if(loc==='orchard'){tree(g,1025,468,1.15,true,t);tree(g,135,463,.82,true,t);path(g,'M0 575 Q237 523 493 567 Q799 606 1280 523 L1280 649 Q863 683 522 646 Q240 602 0 675Z','#efd2a1')}
 if(loc==='woodland'||loc==='park'){for(let x of [70,275,1080,1255])tree(g,x,455+(x%3)*6,.74+(x%5)*.045,loc==='park',t);path(g,'M0 584 Q260 515 575 552 Q926 588 1280 511 L1280 621 Q895 689 560 632 Q250 589 0 691Z','#e7c796')}
 if(loc==='schoolyard'){house(g,930,440,.62);path(g,'M0 572 Q400 514 700 560 Q980 607 1280 549 L1280 652 Q950 689 670 637 Q350 594 0 668Z','#e8c99a')}
 if(loc==='river'){path(g,'M0 490 Q280 449 562 482 Q880 516 1280 465 L1280 574 Q952 603 640 577 Q277 552 0 595 Z','#8fc7ce');path(g,'M0 501 Q250 470 488 505 Q800 547 1280 482',null,'#d0e7dc',6);path(g,'M0 595 Q277 552 640 577 Q952 603 1280 574 L1280 720 L0 720Z','#e7c796');path(g,'M0 595 Q277 552 640 577 Q952 603 1280 574',null,'#f3d9a8',5);for(let i=0;i<13;i++){let x=(i*111+t*9)%1400-60,y=509+(i*17)%40;path(g,`M${x} ${y} q20 -4 39 0`,null,'#c4e3df',2.5)}}
 let r=seed('grass'+loc);for(let i=0;i<85;i++){let x=r()*1280,y=436+r()*274;if(loc==='river'&&y>500)continue;if(i%9===0)flower(g,x,y,.3+r()*.28,['#f8c56d','#ef8e84','#e8b3ce'][i%3],t);else{let h=3+r()*7;path(g,`M${x-5} ${y} q3 ${-h} 6 ${-h} M${x} ${y} q5 ${-h} 9 ${-h+1}`,null,i%2?'#79aa68':'#94b76e',1.7)}}
}
function house(g,x,y,k=1){g.save();g.translate(x,y);g.scale(k,k);rect(g,-64,-80,158,80,5,'#edbf85','#a97452',2.5);path(g,'M-85 -80 L13 -145 L112 -80 Z','#be705b','#8f554b',3);path(g,'M-66 -84 L13 -135 L97 -84',null,'#e49472',4);rect(g,-8,-57,40,57,8,'#a87758');rect(g,45,-62,32,31,5,'#a3d8e5','#97694f',3);line(g,[[61,-60],[61,-32]],'#f7e2bb',3);line(g,[[46,-47],[76,-47]],'#f7e2bb',3);g.restore()}
function indoors(g,loc,t){let kitchen=loc==='kitchen',classroom=loc==='classroom',work=loc==='workshop',bed=loc==='bedroom';
 let wall=kitchen?'#f3d9aa':classroom?'#d8e7c8':work?'#e7d2ab':bed?'#e0d9eb':'#d7e8d4';
 rect(g,0,0,1280,720,0,wall);rect(g,0,470,1280,250,0,grad(g,470,720,'#e1b385','#c78e68'));
 rect(g,0,459,1280,16,2,'#b78562');rect(g,0,456,1280,5,1,'#f5d6a5');
 for(let i=0;i<10;i++){let x=i*150-55;line(g,[[x,476],[x+(x-640)*.31,720]],'#bb855f',2)}
 for(let i=0;i<4;i++)line(g,[[0,515+i*62],[1280,515+i*62]],'#cf9b71',1.5);
 let r=seed(loc);for(let i=0;i<55;i++){let x=r()*1280,y=r()*430;oval(g,x,y,1.6,2.4,'#ffffff45')}
 // Window and the moving landscape outside.
 let wx=classroom?55:work?50:770,wy=70,ww=classroom?320:360,wh=225;
 rect(g,wx-10,wy-10,ww+20,wh+20,12,'#b37d58','#976448',3);g.save();g.beginPath();g.roundRect(wx,wy,ww,wh,6);g.clip();rect(g,wx,wy,ww,wh,0,grad(g,wy,wy+wh,'#89cde9','#d5eddf'));cloud(g,wx+75+(t*3)%350,wy+52,.45);path(g,`M${wx} ${wy+180} Q${wx+90} ${wy+110} ${wx+180} ${wy+163} Q${wx+270} ${wy+108} ${wx+ww} ${wy+149} L${wx+ww} ${wy+wh} L${wx} ${wy+wh}Z`,'#82ba88');g.restore();
 rect(g,wx+ww/2-5,wy,10,wh,2,'#f8dfb4');rect(g,wx,wy+wh/2,ww,8,2,'#f8dfb4');rect(g,wx-17,wy+wh+4,ww+34,12,4,'#f2ce99','#b67d53',2);
 // A shelf and its objects.
 let sx=classroom?870:60;rect(g,sx,305,245,14,4,'#b47a53','#966448',2);for(let i=0;i<7;i++){let h=35+(i*17)%32;rect(g,sx+14+i*28,305-h,22,h,3,['#db806f','#7daaa1','#c4a26b','#a595ba'][i%4]);line(g,[[sx+18+i*28,313-h],[sx+31+i*28,313-h]],'#f5dfb6',2)}
 if(loc==='living'){
  rect(g,55,375,350,85,22,'#7faeaa','#648d8b',3);rect(g,68,370,323,45,19,'#9cc7bb','#709e98',2);
  rect(g,43,401,42,63,14,'#91baab','#709e98',2);rect(g,376,401,42,63,14,'#91baab','#709e98',2);
  rect(g,80,453,12,17,4,'#a27151');rect(g,368,453,12,17,4,'#a27151');
  rect(g,1025,370,175,18,6,'#cb9462','#a77650',2);rect(g,1041,386,10,75,3,'#a77650');rect(g,1173,386,10,75,3,'#a77650');
 }
 if(loc==='market'){
  rect(g,48,80,620,285,12,'#ba885d','#96684b',3);
  for(let row=0;row<3;row++){
   rect(g,60,155+row*86,596,13,4,'#e1ae76','#a1714c',2);
   for(let j=0;j<10;j++){let h=31+(j*13+row*9)%25;rect(g,73+j*57,154+row*86-h,37,h,5,['#d7896b','#a5b88a','#d7b778','#86aeb2'][j%4],'#a77e60',1.5)}
  }
 }
 if(work){
  rect(g,320,58,385,230,12,'#b38963','#916b4e',3);
  for(let j=0;j<6;j++){let x=350+j*63;oval(g,x,85,3,3,'#785944');line(g,[[x,90],[x+5,175+(j%2)*30]],'#81654d',6);oval(g,x+5,184+(j%2)*30,8,12,'#a1a5a0','#766b59',2)}
 }
 if(kitchen){rect(g,60,384,600,76,8,'#b8845e');rect(g,50,373,620,19,6,'#f1c994','#a97652',2);for(let i=0;i<4;i++){rect(g,75+i*145,400,128,57,5,'#dca870');oval(g,135+i*145,412,5,5,'#996142')}}
 if(bed){rect(g,60,401,395,78,15,'#af795c');rect(g,76,390,368,51,14,'#eacda9');rect(g,184,394,260,43,12,'#87b6bd')}
 if(classroom){rect(g,415,70,290,152,12,'#719a82','#567661',5);for(let i=0;i<3;i++){oval(g,475+i*74,136,18,18,'#e7a679');line(g,[[475+i*74,117],[480+i*74,110]],'#eddfaf',3)}}
 if(work){rect(g,300,292,350,18,4,'#ab754e');for(let i=0;i<5;i++)line(g,[[330+i*65,306],[330+i*65,360]],'#876047',5)}
}
function paintBackground(g,loc,t){g.save();g.lineCap='round';g.lineJoin='round';if(['kitchen','living','bedroom','classroom','workshop','market'].includes(loc))indoors(g,loc,t);else outdoors(g,loc,t);g.restore()}
let backdrop=null,backKey='';
function background(g,loc,t){
 if(typeof document==='undefined'){paintBackground(g,loc,t);return}
 if(!backdrop){backdrop=document.createElement('canvas');backdrop.width=1280;backdrop.height=720}
 let key=loc+'/'+Math.floor(t*8);
 if(key!==backKey){let b=backdrop.getContext('2d');b.clearRect(0,0,1280,720);paintBackground(b,loc,Math.floor(t*8)/8);backKey=key}
 g.drawImage(backdrop,0,0);
}
const castStyle=[
 {fur:'#e6a05c',shade:'#bc7545',cream:'#ffe2b7',inner:'#efaa93',cloth:'#5798bd',trim:'#b8dfd9'},
 {fur:'#dc8c63',shade:'#b86b4a',cream:'#ffe5c5',inner:'#efaa9f',cloth:'#dc7793',trim:'#ffe1ad'},
 {fur:'#d9aa87',shade:'#ad765e',cream:'#ffe7c9',inner:'#e9a29a',cloth:'#71a987',trim:'#fff0c9'},
 {fur:'#af785d',shade:'#865943',cream:'#f3d0a6',inner:'#dc9b8c',cloth:'#6d86ac',trim:'#e2b765'},
 {fur:'#b98c65',shade:'#876046',cream:'#f4d6ad',inner:'#dc9d86',cloth:'#e5ae58',trim:'#f9e4b7'},
 {fur:'#b98663',shade:'#82593f',cream:'#edc6a0',inner:'#d59a82',cloth:'#739e85',trim:'#f1d499'},
 {fur:'#ae9dc6',shade:'#806f9e',cream:'#f8e2d6',inner:'#dbabc0',cloth:'#8d79ad',trim:'#f3ce83'}
];
function actor(g,a){
 const {id,x,y,t=0,face=1,scale=1,walk=0,phase=0,mouth=0,look=[1,-140],reach=null,gesture=0,emotion='calm'}=a;
 let z=castStyle[id], k=scale*[1,.90,1.04,1.13,.91,1.17,1.08][id], f=face<0?-1:1;
 let blink=(t+id*1.731)%4.1<.14, step=Math.sin(phase), bounce=walk*Math.abs(step)*3.2;
 g.save();g.translate(x,y);g.scale(k*f,k);g.lineCap='round';g.lineJoin='round';
 oval(g,0,1,39,7,'#525e6330');
 // Tail, feet and clothing are independently articulated.
 g.save();g.translate(-25,-45);g.rotate(Math.sin(t*2.7+id)*(.07+walk*.16));
 if(id===4||id===5){oval(g,-12,1,10,9,z.fur,z.shade,2)}else{
 path(g,'M-3 3 C-12 15 -31 14 -33 2 C-45 -2 -39 -16 -28 -15 C-25 -27 -12 -24 -8 -14 Q4 -12 -3 3Z',z.cream,z.shade,2);
 }g.restore();
 for(let side of [-1,1]){
  let dx=side*step*walk*18, lift=Math.max(0,side*Math.cos(phase))*walk*11;
  let hip=side*12, knee=side*12+dx*.5;
  line(g,[[hip,-45-bounce],[knee,-24-lift*.45],[hip+dx,-10-lift]],z.shade,13);
  line(g,[[hip,-45-bounce],[knee,-24-lift*.45],[hip+dx,-10-lift]],z.fur,10);
  g.save();g.translate(hip+dx,-8-lift);g.rotate(-side*walk*Math.cos(phase)*.12);
  path(g,'M-11 -7 Q-2 -10 6 -5 Q16 -5 19 1 Q20 6 13 7 L-10 7 Q-15 4 -11 -7Z',id===1?'#bd6278':'#536782','#47566d',1.8);
  line(g,[[-9,5],[15,5]],'#d7d4be',2);g.restore();
 }
 g.translate(0,-bounce);g.rotate(Math.sin(t*1.7+id)*.012+walk*Math.sin(phase)*.018);
 const localLook=[(look[0]-x)/(k*f),(look[1]-y)/k];
 function arm(side,near){
  let sh=[side*22,-100],sw=side*walk*step*21;
  let end=[side*37+sw,-67+Math.abs(walk*step)*2];
  if(near&&gesture>0){end=[side*(37+gesture*19),-69-gesture*39]}
  if(reach&&near){
   let target=[(reach[0]-x)/(k*f),(reach[1]-y+bounce*k)/k];
   let dx=target[0]-sh[0],dy=target[1]-sh[1],d=Math.hypot(dx,dy),max=74;
   if(d>max)target=[sh[0]+dx*max/d,sh[1]+dy*max/d];
   end=target;
  }
  let dx=end[0]-sh[0],dy=end[1]-sh[1],d=Math.max(1,Math.hypot(dx,dy));
  let bend=Math.min(17,Math.sqrt(Math.max(0,39*39-(d/2)**2)));
  let elbow=[(sh[0]+end[0])/2-side*dy/d*bend,(sh[1]+end[1])/2+side*dx/d*bend];
  line(g,[sh,elbow,end],z.shade,15);line(g,[sh,elbow,end],z.cloth,12);
  oval(g,end[0],end[1],8.3,8.7,z.fur,z.shade,1.5);
  oval(g,end[0]+side*4,end[1]-2,3.8,5,z.cream);
 }
 let frontSide=f===1?1:-1; // local right is the visible arm
 arm(-1,false);
 // Outfit silhouette, collar and seams.
 path(g,'M-20 -110 Q-32 -104 -32 -89 L-30 -49 Q-35 -39 -29 -35 Q0 -27 30 -35 Q35 -41 29 -50 L31 -89 Q31 -105 20 -110Z',z.cloth,z.shade,2);
 path(g,'M-20 -108 Q0 -89 20 -108 L15 -96 Q0 -86 -15 -97Z',z.trim);
 if(id===0){rect(g,-15,-77,30,26,6,'#76afc9','#497f9e',1.6);line(g,[[-12,-72],[12,-72]],'#c5e0dc',2)}
 if(id===1){for(let j=0;j<3;j++)for(let i=0;i<3;i++)oval(g,-13+i*13,-78+j*12,2.4,2.4,z.trim)}
 if(id===2){path(g,'M-17 -98 Q0 -90 17 -98 L19 -42 Q0 -35 -19 -42Z','#f4e3bb','#c8ae87',1.5);rect(g,-10,-61,20,11,3,'#e1c89e')}
 if(id===3||id===5){line(g,[[0,-97],[0,-39]],z.trim,2);for(let y of [-84,-70,-55])oval(g,3,y,2.5,2.5,'#ffe5a7')}
 if(id===4){path(g,'M-21 -104 Q0 -88 21 -104 L18 -94 Q2 -80 -19 -93Z','#f5e1ac');rect(g,3,-90,10,21,3,'#e7cb8f')}
 if(id===6){path(g,'M-12 -103 L0 -84 L12 -103 L7 -68 L-7 -68Z','#f4e5c4');path(g,'M-4 -92 L0 -86 L4 -92 L2 -70 L-2 -70Z','#b97880')}
 line(g,[[-23,-39],[22,-38]],'#ffffff55',2);
 // Head and ears lag subtly behind the torso.
 g.save();g.translate(0,-140);g.rotate(Math.sin(t*2+id)*(.018+walk*.025)+(emotion==='surprise'?-0.04:0));
 if(id===4){
  path(g,'M-42 12 Q-58 -9 -43 -32 L-46 -45 L-33 -40 L-31 -53 L-19 -44 L-11 -55 L-2 -44 L10 -55 L16 -42 L29 -49 L31 -35 Q45 -20 36 7Z',z.shade,'#795941',2);
 }else if(id===5){
  for(let side of [-1,1]){oval(g,side*27,-32,15,16,z.fur,z.shade,2);oval(g,side*27,-33,8,9,z.inner)}
 }else{
  for(let side of [-1,1]){
   g.save();g.translate(side*18,-30);g.rotate(side*.15+Math.sin(t*3+id+side)*(.025+walk*.11));
   path(g,'M-10 5 C-18 -14 -16 -51 -8 -63 Q-1 -76 7 -65 C18 -51 16 -18 9 5Z',z.fur,z.shade,2.2);
   path(g,'M-5 -3 Q-12 -34 -6 -54 Q-1 -67 4 -56 Q11 -40 5 -3Z',z.inner);
   g.restore();
  }
 }
 path(g,'M-40 -13 C-37 -36 -16 -45 8 -40 C27 -39 39 -27 42 -10 Q50 7 39 22 Q24 39 -4 35 Q-29 34 -39 17 Q-46 5 -40 -13Z',z.fur,z.shade,2.3);
 path(g,'M-38 8 Q-31 31 -6 33 Q-28 34 -39 18Z',z.shade);
 // A small tuft and soft muzzle give each character a readable silhouette.
 if(id!==5){path(g,'M-18 -36 Q-15 -47 -3 -48 Q-9 -42 -6 -38 Q0 -45 9 -43 Q3 -39 2 -35Z',z.fur,z.shade,1.6)}
 oval(g,24,13,19,14,z.cream);oval(g,7,17,17,12,z.cream);
 let gx=Math.max(-1,Math.min(1,(localLook[0]-10)/130)),gy=Math.max(-1,Math.min(1,(localLook[1]+140)/100));
 for(let side of [-1,1]){
  let ex=side===-1?-9:16,ey=-9;
  if(blink){path(g,`M${ex-9} ${ey} q9 5 18 0`,null,'#51404a',2.4)}
  else{
   let h=emotion==='surprise'?14:11;
   oval(g,ex,ey,9.3,h,'#fff7e8',z.shade,1.2);
   oval(g,ex+gx*3,ey+gy*2,4.7,7.1,'#493e4a');
   oval(g,ex+gx*3-1.6,ey+gy*2-3.1,1.7,2.1,'#fff5df');
  }
  let b=emotion==='surprise'?-5:emotion==='sad'?side*3:0;
  path(g,`M${ex-8} ${-25+b} q8 -4 16 0`,null,z.shade,2.6);
 }
 oval(g,33,5,7.5,5,'#84515b');oval(g,31,3,2.5,1.4,'#e7a699');
 path(g,'M32 9 Q31 15 27 17',null,'#80515a',1.6);
 if(mouth>.18){
  oval(g,22,22,5+mouth*2,2+mouth*6,'#754654');
  if(mouth>.45)oval(g,22,25+mouth,3.5,1.6,'#e58d89');
 }else path(g,emotion==='sad'?'M15 24 Q22 17 29 24':'M15 20 Q22 27 29 18',null,'#86545a',1.9);
 for(let i=0;i<3;i++)oval(g,-24+i*5,10+(i%2)*3,1.5,1.5,z.shade);
 if(id===1){g.save();g.translate(-26,-29);path(g,'M0 0 Q-13 -13 -16 -4 Q-16 7 -2 5 Q6 13 12 4 Q14 -8 2 -2Z','#db7292','#ad5677',1.6);oval(g,0,1,4,4,'#f6c273');g.restore()}
 if(id===6){for(let ex of [-9,16])oval(g,ex,-9,12,14,null,'#655574',2.8);line(g,[[2,-10],[5,-10]],'#655574',2.5)}
 g.restore();
 // The near hand is drawn after the face to allow reaching up to a prop.
 arm(1,true);
 g.restore();
}
function prop(g,kind,x,y,angle=0,k=1,t=0){
 g.save();g.translate(x,y);if(kind!=='wheel'&&kind!=='gate')g.rotate(angle);g.scale(k,k);g.lineJoin='round';g.lineCap='round';
 switch(kind){
 case 'hat':
  oval(g,0,9,47,11,'#d99b48','#9c6439',2.5);
  path(g,'M-28 7 L-23 -22 Q-17 -34 0 -33 Q19 -33 25 -22 L30 7 Q1 17 -28 7Z','#f0c16a','#ad713d',2.3);
  path(g,'M-27 -2 Q0 6 27 -3 L29 6 Q1 16 -29 7Z','#bc6c52');path(g,'M-18 -24 Q-3 -32 14 -24',null,'#ffe09a',3);break;
 case 'flower':flower(g,0,28,1,'#eb85a1',t);break;
 case 'flag':line(g,[[0,35],[0,-35]],'#986441',5);path(g,'M2 -32 Q25 -38 42 -23 Q23 -11 2 -16Z','#e99065','#a76e48',1.5);break;
 case 'birdhouse':rect(g,-5,-9,10,160,3,'#9b694a');rect(g,-25,-38,50,42,5,'#e2a76c','#98664b',2);path(g,'M-33 -35 L0 -57 L33 -35Z','#b96251','#905449',2);oval(g,0,-23,8,8,'#674c40');line(g,[[-9,-9],[11,-9]],'#805a43',3);break;
 case 'gate':{
  // Pivot at the left post. The panel narrows as it swings open.
  rect(g,-59,-67,10,113,3,'#aa744d','#8a603e',2);rect(g,49,-67,10,113,3,'#aa744d','#8a603e',2);
  let open=Math.min(1,Math.abs(angle));g.save();g.translate(-49,0);g.scale(Math.max(.12,1-open*.87),1);for(let i=0;i<5;i++)rect(g,5+i*19,-55,9,90,3,'#e3ac72','#a7764e',1.5);rect(g,0,-39,99,7,2,'#b67c4e');rect(g,0,19,99,7,2,'#b67c4e');g.restore();break;
 }
 case 'leaf':path(g,'M-24 0 Q-6 -25 24 -4 Q7 18 -24 0Z','#7eae67','#5d8a52',2);line(g,[[-28,1],[18,-3]],'#557e4e',2);break;
 case 'paper':path(g,'M-22 -15 Q-2 -12 23 -18 L20 13 Q-3 18 -23 12Z','#fff2d6','#b7a481',1.5);break;
 case 'note':case 'card':
  rect(g,-29,-20,58,40,4,'#fff1d2','#ad916b',1.5);
  if(kind==='card'){for(let i=0;i<3;i++)oval(g,-12+i*12,-2,4.5,4.5,'#df8067');path(g,'M-8 9 Q0 2 10 8',null,'#79a18a',2)}
  else{path(g,'M-20 8 L-10 -7 L2 2 L16 -10 M-19 13 Q-2 2 19 10',null,'#6a9c8b',2.3);oval(g,15,-9,3,3,'#e19366')}break;
 case 'stone':oval(g,0,2,17,9,'#929ba3','#687582',2);path(g,'M-9 -1 Q-2 -7 7 -3',null,'#c7c7ba',2);break;
 case 'wheel':line(g,[[0,1],[0,41]],'#976848',4);g.save();g.rotate(angle);for(let i=0;i<4;i++){g.rotate(Math.PI/2);path(g,'M0 0 L-5 -26 Q8 -25 17 -13Z',['#e89b63','#e77e83','#76b4aa','#e5bb62'][i],'#9c785c',1.2)}oval(g,0,0,5,5,'#f9d487','#a57447',1.5);g.restore();break;
 case 'pot':rect(g,-20,-17,40,8,3,'#cb8059','#9c5e43',1.8);path(g,'M-17 -9 L-12 18 L12 18 L17 -9Z','#d58d62','#9c5e43',2);break;
 case 'can':path(g,'M-23 -9 Q0 -17 22 -6 L20 18 Q0 26 -20 16Z','#e8af50','#a67541',2);path(g,'M19 1 L40 -15 L44 -10 L22 12Z','#d99b45','#a67541',2);path(g,'M-21 -5 C-45 -23 -45 15 -20 14',null,'#a67541',4);break;
 case 'bell':
  path(g,'M-16 10 Q-10 3 -10 -8 Q-9 -21 0 -21 Q9 -21 10 -8 Q11 3 16 10 Q0 19 -16 10Z','#649fd0','#4479a5',2);
  oval(g,0,13,17,4,'#e6b75f','#a37542',1.5);oval(g,0,18,4,4,'#e5af55');oval(g,0,-23,4,4,null,'#a37542',2);
  for(let i=0;i<3;i++)oval(g,-6+i*6,0,2,2,'#e58e78');break;
 case 'table':
  rect(g,-193,-38,12,90,4,'#a86d49');rect(g,181,-38,12,90,4,'#a86d49');
  path(g,'M-218 -45 Q0 -59 218 -45 L224 -35 Q0 -24 -224 -35Z','#e8b47d','#a97550',2);break;
 case 'bowl':
  path(g,'M-27 -5 Q-23 23 0 24 Q23 23 27 -5Z','#83b6bd','#53848c',2);
  oval(g,0,-5,27,7,'#b4d6d3','#53848c',1.7);break;
 case 'cup':
  path(g,'M-14 -14 L-11 13 Q0 18 11 13 L14 -14Z','#e6a17d','#a86c53',1.8);oval(g,0,-14,14,4,'#f7d7a9','#a86c53',1.5);
  path(g,'M13 -8 C28 -10 25 8 12 7',null,'#ad755a',3);break;
 case 'spoon':
  line(g,[[-3,23],[0,-9]],'#a9724c',5);oval(g,0,-15,6,9,'#dbad73','#a9724c',1.6);break;
 case 'flour':
  path(g,'M-19 -22 Q0 -27 19 -22 L22 21 Q0 27 -22 21Z','#f0d7a0','#ac895d',2);rect(g,-13,-10,26,19,3,'#fff0cc');path(g,'M-7 0 Q0 -8 7 0 Q0 7 -7 0Z','#d7a969');break;
 case 'berries':{
  // A low plant, with fruit attached to leaves.
  for(let i=0;i<5;i++){g.save();g.translate(-35+i*18,13);g.rotate((i-2)*.13);path(g,'M0 0 Q-18 -21 -7 -37 Q11 -31 0 0Z','#6ea971','#52875b',1.5);oval(g,0,-12-i%2*6,8,8,'#dd726a','#ad5e57',1.3);oval(g,-2,-15-i%2*6,2,2,'#f4af89');g.restore()}break;
 }
 case 'basket':case 'twigs':case 'leaves':
  if(kind==='twigs'){for(let i=0;i<5;i++)line(g,[[-25+i*8,12],[12+i*8,-16-i%2*5]],'#9e7249',3);break}
  if(kind==='leaves'){for(let i=0;i<3;i++){g.save();g.rotate(i*.55);path(g,'M-16 0 Q0 -20 22 -3 Q2 14 -16 0Z','#84ad68','#648b53',1.5);g.restore()}break}
  path(g,'M-26 -2 L-20 20 Q0 28 20 20 L26 -2Z','#ca905b','#a26a43',2);oval(g,0,-2,27,7,'#e1aa6d','#a26a43',1.8);
  path(g,'M-19 -5 C-20 -35 20 -35 19 -5',null,'#a26a43',3);for(let i=0;i<3;i++)line(g,[[-20,4+i*5],[20,4+i*5]],'#ae7749',1.5);
  if(kind==='basket')for(let i=0;i<5;i++)oval(g,-14+i*7,-6+(i%2)*3,5,5,'#d97168','#a95f54',1);break;
 case 'pie':
  oval(g,0,13,38,10,'#b87949','#8e5e3d',2);path(g,'M-36 10 Q-31 -13 0 -15 Q31 -13 36 10 Q0 25 -36 10Z','#d99950','#a46a37',2);
  for(let i=-1;i<=1;i++)oval(g,i*15,-8+Math.abs(i)*2,6,5,'#d96664','#a7564b',1.3);break;
 case 'box':case 'theater':
  if(kind==='theater'){rect(g,-40,-27,80,54,4,'#b77a55','#845742',2);rect(g,-31,-20,62,39,2,'#674954');path(g,'M-30 -20 L-13 -20 Q-18 0 -29 7Z M30 -20 L13 -20 Q18 0 29 7Z','#d77b7d');oval(g,0,3,7,8,'#e8ae74');break}
  rect(g,-27,-13,54,33,4,'#bd8658','#885f42',2);path(g,'M-29 -14 L-23 -22 L23 -22 L29 -14Z','#e2ae74','#966849',2);rect(g,-5,-10,10,9,2,'#d6b66e');break;
 case 'curtain':
  path(g,'M-35 -28 Q-22 0 -31 27 L-45 27 L-45 -28Z M35 -28 Q22 0 31 27 L45 27 L45 -28Z','#dc938e','#b56e72',2);line(g,[[-47,-30],[47,-30]],'#a77851',4);break;
 case 'boot':
  path(g,'M-15 -25 L6 -25 L8 0 Q22 2 23 13 Q9 23 -18 15Z','#e6b54d','#ab793b',2);rect(g,-17,-28,25,7,3,'#f6cc73','#ab793b',1.5);line(g,[[-16,15],[18,15]],'#9a713b',3);break;
 case 'ball':oval(g,0,0,17,17,'#e69b69','#ad6c4a',2);path(g,'M-13 -10 Q2 0 -10 13 M12 -12 Q0 0 13 11',null,'#f7d59b',2);break;
 case 'mat':oval(g,0,0,53,12,'#b48577','#9a6f60',1.5);break;
 case 'tracks':for(let i=0;i<4;i++){oval(g,-26+i*17,(i%2)*7,7,4,'#8e775f');for(let j=0;j<3;j++)oval(g,-31+i*17+j*4,(i%2)*7-5,1.7,2,'#8e775f')}break;
 case 'bench':rect(g,-39,5,7,25,2,'#976445');rect(g,32,5,7,25,2,'#976445');rect(g,-48,-2,96,10,3,'#d69d63','#a1714c',1.5);rect(g,-46,-22,92,9,3,'#e1aa70','#a1714c',1.5);break;
 case 'door':rect(g,-23,-43,46,86,5,'#b37b57','#8f5d43',2);rect(g,-16,-35,32,31,3,'#d59d70');oval(g,13,9,3,3,'#ebc57e');break;
 case 'driver':line(g,[[-17,14],[18,-18]],'#9aa8a6',4);line(g,[[-21,18],[-8,6]],'#d59555',9);break;
 case 'tool':line(g,[[-34,21],[29,-18]],'#9c6d47',5);path(g,'M24 -15 Q35 -19 40 -27 M24 -15 Q39 -10 43 -18',null,'#637784',4);break;
 case 'hut':
  line(g,[[-36,20],[-34,-4],[0,-35],[34,-4],[36,20]],'#9b6b46',5);
  path(g,'M-41 -2 L0 -39 L41 -2 Q26 -9 19 -3 L0 -25 L-22 -4Z','#b3bd78','#78874d',2);
  path(g,'M-38 -4 L-4 -34 L7 -28 L-25 -2Z','#d5cb85');
  line(g,[[-33,18],[33,18]],'#a77c51',3);break;
 case 'mouse':
  oval(g,0,0,13,8,'#b99885','#866b61',1.4);oval(g,10,-3,8,6,'#c8a58d','#866b61',1.4);oval(g,8,-9,4,4,'#d19c92');oval(g,14,-4,1.6,1.6,'#493d42');path(g,'M-12 0 Q-25 -9 -29 1',null,'#b98277',2);break;
 case 'cloud':
  path(g,'M-79 12 C-88 -4 -74 -20 -53 -19 C-49 -48 -13 -53 3 -30 C25 -47 51 -34 55 -14 C82 -16 92 3 82 15 C59 24 -55 25 -79 12Z','#91aebc','#7395a6',2);
  path(g,'M-72 14 Q0 25 76 14 Q52 31 -43 25Z','#7e9eaf');break;
 case 'blanket':
  path(g,'M-42 -9 L33 -16 L44 10 L-32 19Z','#e7a2a0','#b57173',1.6);
  for(let i=0;i<5;i++)line(g,[[-32+i*15,-10-i],[ -24+i*15,16-i]],'#f6d5bd',2);
  for(let i=0;i<3;i++)line(g,[[-38+i*3,-6+i*9],[35+i*3,-13+i*9]],'#f6d5bd',2);break;
 case 'water':oval(g,0,0,130,21,'#92cbd1','#6fa9b3',2);path(g,'M-81 1 Q-48 -4 -21 0 M22 8 Q45 2 68 5',null,'#d2e8de',3);break;
 case 'boat':
  path(g,'M-23 3 L22 3 L12 13 L-13 13Z','#e9c790','#9d7855',1.5);path(g,'M-16 1 L0 -20 L16 1Z','#f8e4bc','#a17b56',1.5);line(g,[[0,-19],[0,4]],'#b39268',1.4);break;
 case 'key':
  oval(g,-13,0,9,9,null,'#8d9ea7',5);line(g,[[-4,0],[20,0],[20,8],[14,8]],'#a4b4ba',5);break;
 case 'ribbon':
  path(g,'M-22 -4 Q-8 -15 3 -1 Q13 12 23 0 L22 8 Q8 21 -3 7 Q-14 -4 -21 5Z','#81a9ca','#6284a4',1.5);break;
 case 'apples':
  for(let i=-1;i<=1;i++){oval(g,i*18,0,9,9,'#df865f','#b36249',1.3);line(g,[[i*18,-8],[i*18+2,-13]],'#825b3f',2)}break;
 case 'scale':
  rect(g,-22,7,44,12,4,'#7899a1','#527481',1.5);line(g,[[0,7],[0,-15]],'#527481',3);line(g,[[-19,-15],[19,-15]],'#527481',3);oval(g,0,-17,6,5,'#e6c487','#527481',1.5);break;
 case 'book':case 'mark':
  rect(g,-25,-16,50,32,4,'#8eb6b0','#607f7c',2);line(g,[[0,-13],[0,13]],'#e4e5c7',2);break;
 default:break;
 }
 g.restore();
}
root.USHKI_ART={background,actor,prop,castStyle};
})(typeof globalThis!=='undefined'?globalThis:this);
