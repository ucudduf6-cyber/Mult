(function(root){
'use strict';
const clamp=x=>Math.max(0,Math.min(1,x)), smooth=x=>{x=clamp(x);return x*x*(3-2*x)};
const mix=(a,b,p)=>a+(b-a)*p;
const recapKeys=['0/30','1/18','2/97','3/32','4/100','5/7','6/48','7/115'];
const sizes=[1,.90,1.04,1.13,.91,1.17,1.08];
function perspective(y){return Math.max(.80,Math.min(1.05,.88+(y-575)*.003))}
function actorSize(id,y){return sizes[id]*perspective(y)}
function compile(ep,boards=root.USHKI_BOARDS,clips=root.USHKI_CLIPS){
 let t=5.5,scenes=[],speech=[],score=[{start:0,end:5.5,mode:'intro'}];
 for(let si=0;si<boards[ep].scenes.length;si++){
  let s=boards[ep].scenes[si],start=t,entries=[];t+=.55;
  for(let ci=0;ci<s.cues.length;ci++){
   let [index,opt={}]=s.cues[ci],clip=clips[ep+'/'+index];
   if(!clip)throw Error('Missing clip '+ep+'/'+index);
   let action=Object.keys(opt.m||{}).length||Object.keys(opt.p||{}).length;
   let duration=Math.max(2.1,clip.dur+.72,action?3.15:0);
   let item={index,opt,clip,start:t,end:t+duration,duration,si,ci};
   entries.push(item);speech.push(item);t+=duration;
  }
  t+=.45;
  let mode=({0:'mystery',1:'play',2:'calm',3:'mystery',4:'play',5:'calm',6:'calm',7:'mystery'})[ep];
  score.push({start,end:t,mode});scenes.push({...s,entries,start,end:t});
 }
 // A familiar character recalls the discovery aloud. Reuse its recorded voice.
 let recap=clips[recapKeys[ep]],outStart=t;
 if(recap){let duration=Math.max(7.5,recap.dur+3.1);speech.push({clip:recap,index:recapKeys[ep],start:t,end:t+duration,duration,opt:{},recap:true});}
 let endDuration=Math.max(7.5,(recap?.dur||0)+3.1);
 score.push({start:outStart,end:outStart+endDuration,mode:'end'});t+=endDuration;
 return {ep,title:boards[ep].title,lesson:boards[ep].lesson,scenes,speech,score,duration:t};
}
function at(plan,t){
 if(t<5.5)return {intro:true,t};
 if(t>=plan.speech.at(-1).start)return {outro:true,t,elapsed:t-plan.speech.at(-1).start,recap:plan.speech.at(-1)};
 let s=plan.scenes.find(q=>t<q.end)||plan.scenes.at(-1);
 let item=s.entries.find(q=>t>=q.start&&t<q.end);
 if(!item)item=t<s.entries[0].start?s.entries[0]:s.entries.at(-1);
 return {s,item,elapsed:Math.max(0,t-item.start),t};
}
function point(a,id,side=1,kind='hand'){
 let [x,y]=a[id]||[640,610],k=actorSize(+id,y);
 return kind==='head'?[x,y-172*k,0, k]:[x+side*35*k,y-69*k,0,k];
}
function resolve(v,cast){
 if(!v)return null;
 if(v[0]==='head')return point(cast,v[1],1,'head');
 if(v[0]==='hand')return point(cast,v[1],v[2]||1);
 return [v[0],v[1],v[2]||0,v[3]??1];
}
function blend(a,b,p,kind){
 if(!a&&!b)return null;
 if(!a)return [b[0],b[1],b[2],b[3]*p];
 if(!b)return [a[0],a[1],a[2],a[3]*(1-p)];
 let d=Math.hypot(b[0]-a[0],b[1]-a[1]),arc=(kind==='hat'||kind==='paper'||kind==='leaf')?Math.min(65,d*.12):0;
 return [mix(a[0],b[0],p),mix(a[1],b[1],p)-Math.sin(Math.PI*p)*arc,mix(a[2],b[2],p),mix(a[3],b[3],p)];
}
function stage(frame){
 let {s,item,elapsed,t}=frame,cast=Object.fromEntries(Object.entries(s.cast).map(([id,v])=>[id,[...v]]));
 let props=Object.fromEntries(Object.entries(s.props).map(([k,v])=>[k,v[1]])),motion={},prior=null;
 for(let j=0;j<=item.ci;j++){
  let o=s.entries[j].opt,cur=j===item.ci;
  for(let [id,dest] of Object.entries(o.m||{})){
   let orig=cast[id],d=Math.hypot(dest[0]-orig[0],dest[1]-orig[1]);
   let raw=cur?clamp(elapsed/Math.min(item.duration-.07,Math.max(.5,d/155))):1,p=smooth(raw);
   cast[id]=[mix(orig[0],dest[0],p),mix(orig[1],dest[1],p)];
   if(cur&&raw>0&&raw<1)motion[id]={walk:Math.min(1,raw*7,(1-raw)*7),phase:d*p*Math.PI*2/66,dir:Math.sign(dest[0]-orig[0])};
  }
  if(!cur)Object.assign(props,o.p||{});
  else prior=o.p||{};
 }
 // Separate silhouettes during crossings while preserving the original staging.
 let ids=Object.keys(cast).map(Number);
 for(let pass=0;pass<3;pass++)for(let a=0;a<ids.length;a++)for(let b=a+1;b<ids.length;b++){
  let u=ids[a],v=ids[b],dx=cast[v][0]-cast[u][0],dy=Math.abs(cast[u][1]-cast[v][1]);
  if(Math.abs(dx)<112&&dy<72){
   let dir=dx===0?(u<v?1:-1):Math.sign(dx),push=(112-Math.abs(dx))*.38*(1-dy/72);
   cast[u][0]=Math.max(58,Math.min(1222,cast[u][0]-dir*push));
   cast[v][0]=Math.max(58,Math.min(1222,cast[v][0]+dir*push));
  }
 }
 // Give passing characters different depths so their faces remain readable.
 for(let a=0;a<ids.length;a++)for(let b=a+1;b<ids.length;b++){
  let u=ids[a],v=ids[b],dx=Math.abs(cast[u][0]-cast[v][0]),dy=Math.abs(cast[u][1]-cast[v][1]);
  if(dx<94&&dy<48){
   let back=cast[u][1]<cast[v][1]?u:cast[u][1]>cast[v][1]?v:Math.min(u,v);
   cast[back][1]-=42*(1-dx/94)*(1-dy/48);
  }
 }
 let objects={};
 for(let [name,[kind]] of Object.entries(s.props)){
  let a=resolve(props[name],cast),v=prior?.[name],b=v===undefined?a:resolve(v,cast),p=1;
  if(v!==undefined){
   let d=a&&b?Math.hypot(b[0]-a[0],b[1]-a[1]):100;
   p=smooth(elapsed/Math.min(item.duration-.05,Math.max(.65,d/240)));
  }
  let pos=v===undefined?a:blend(a,b,p,kind);
  if(pos&&kind==='wheel'){
   let angle=t*5;
   // The jammed wheel only turns after the thread is removed and air reaches it.
   if(frame.ep===2&&frame.si===1)angle=Math.max(0,t-(s.entries[6]?.start??t))*5;
   pos=[pos[0],pos[1],angle,pos[3]];
  }
  objects[name]=pos?{kind,pos}:null;
 }
 return {cast,objects,motion};
}
function mouth(clip,sec){
 let i=Math.floor(sec/.1),a=clip.env;
 if(i<0||i>=a.length)return 0;
 let f=sec/.1-i;return mix(a[i]||0,a[i+1]||0,f);
}
function title(g,text,subtitle,alpha=1){
 g.save();g.globalAlpha=clamp(alpha);g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';
 g.font='800 79px system-ui, sans-serif';g.lineWidth=14;g.strokeStyle='#fff0ce';g.strokeText('Ушки на макушке',640,215);g.fillStyle='#be654d';g.fillText('Ушки на макушке',640,215);
 g.font='650 32px system-ui, sans-serif';g.lineWidth=7;g.strokeStyle='#fff0ce';g.strokeText(text,640,281);g.fillStyle='#386d69';g.fillText(text,640,281);
 if(subtitle){g.font='600 20px system-ui, sans-serif';g.fillStyle='#386d69';g.fillText(subtitle,640,319)}
 g.restore();
}
function render(g,plan,t,w=1280,h=720,view={}){
 const art=root.USHKI_ART,frame=at(plan,t);
 g.save();g.setTransform(1,0,0,1,0,0);g.fillStyle='#223638';g.fillRect(0,0,w,h);
 // Wide output crops the sky. A 4:3 frame keeps the whole composition with bars.
 let scale,ox,oy;
 if(w/h>1.9){scale=w/1280;ox=0;oy=(h-720*scale)*.68}
 else{scale=Math.min(w/1280,h/720);ox=(w-1280*scale)/2;oy=(h-720*scale)/2}
 g.translate(ox,oy);g.scale(scale,scale);g.beginPath();g.rect(0,0,1280,720);g.clip();
 let extra=Math.max(1,Math.min(1.35,view.zoom||1));
 if(extra>1){
  let shift=Math.max(-1,Math.min(1,view.pan||0))*640*(1-1/extra);
  g.translate(640,360);g.scale(extra,extra);g.translate(-640-shift,-360);
 }
 if(frame.intro||frame.outro){
  // One continuous world: the camera tilts up from the yard into the same sky.
  let local=frame.intro?t:frame.elapsed, span=frame.intro?5.5:plan.duration-plan.speech.at(-1).start;
  let lift=frame.outro?Math.max(1.65,(frame.recap?.clip.dur||0)+.25):1.65;
  let rise=smooth((local-lift)/(span-lift)),shift=rise*790;
  let sky=g.createLinearGradient(0,0,0,720);
  sky.addColorStop(0,'#83c8e7');sky.addColorStop(.64,'#83c8e7');sky.addColorStop(1,'#d7ecdf');
  g.fillStyle=sky;g.fillRect(0,0,1280,720);
  // Sky is painted continuously behind the moving landscape, with no horizontal seam.
  g.save();g.translate(0,shift);
  if(shift<720){
   g.save();g.beginPath();g.rect(0,0,1280,720);g.clip();art.background(g,'yard',t);
   let recap=frame.outro?frame.recap?.clip:null;
   let cast=[3,0,1,4],recapId=frame.outro?frame.recap?.clip.speaker:null;
   if(recapId!=null&&!cast.includes(recapId))cast[0]=recapId;
   for(let id of cast){
    let n=cast.indexOf(id),p=frame.intro?smooth(local/1.5):1;
    let x=mix(n%2?-110:1390,[330,530,780,970][n],p),speaking=recap?.speaker===id;
    let sec=local-.12,vol=speaking?mouth(recap,sec):0;
    art.actor(g,{id,x,y:622+(n%2)*8,t,face:n%2?1:-1,scale:.94,
     walk:p<1?.75:0,phase:t*12,look:[640,470],mouth:vol,gesture:speaking&&vol>0?.5:0});
   }
   g.restore();
  }
  g.restore();
  // Clouds share the sky coordinates throughout the tilt.
  function puff(x,y,k){
   g.save();g.translate(x,y);g.scale(k,k);g.beginPath();
   g.moveTo(-78,10);g.bezierCurveTo(-95,-12,-64,-27,-46,-22);
   g.bezierCurveTo(-42,-53,-5,-54,11,-31);g.bezierCurveTo(35,-48,59,-31,62,-13);
   g.bezierCurveTo(88,-15,94,5,80,15);g.quadraticCurveTo(0,29,-78,10);
   g.fillStyle='#fff7e7';g.fill();g.restore();
  }
  if(rise>0){
   for(let [x,y,k] of [[150,-480,.85],[690,-570,1.25],[1110,-390,.74],[390,-220,.55]]){
    puff(x+Math.sin(t*.3+x)*8,y+shift,k);
   }
  }
  if(frame.intro){
   let a=smooth((local-2.7)/1.1);
   if(a>0){
    g.save();g.globalAlpha=a;g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';
    g.font='800 79px system-ui, sans-serif';
    let letters=Array.from('Ушки на макушке'),widths=letters.map(c=>g.measureText(c).width),x=640-widths.reduce((a,b)=>a+b,0)/2;
    letters.forEach((c,i)=>{
     let wave=Math.sin(local*2.7-i*.53)*3.2;
     g.save();g.translate(x+widths[i]/2,255+18*(1-a)+wave);
     g.rotate(Math.sin(local*2.7-i*.53)*.018);
     g.lineWidth=14;g.strokeStyle='#fff0ce';g.strokeText(c,0,0);
     g.fillStyle='#be654d';g.fillText(c,0,0);g.restore();x+=widths[i];
    });g.restore();
   }
  }else if(rise>.65){
   let a=smooth((rise-.65)/.35);g.save();g.globalAlpha=a;g.translate(640,280+15*(1-a));
   g.textAlign='center';g.textBaseline='middle';g.font='800 74px system-ui, sans-serif';
   g.lineWidth=12;g.lineJoin='round';g.strokeStyle='#fff0ce';g.strokeText('Конец',0,0);g.fillStyle='#be654d';g.fillText('Конец',0,0);g.restore();
  }
  g.restore();return;
 }
 frame.ep=plan.ep;frame.si=plan.scenes.indexOf(frame.s);
 let {s,item,elapsed}=frame,{cast,objects,motion}=stage(frame);
 // Compose a steady shot around the people and objects used in each short passage.
 function camera(group){
  let entries=s.entries.slice(group*5,group*5+5),xs=[];
  for(let q of entries){
   let id=q.clip.speaker;if(cast[id])xs.push(cast[id][0]);
   for(let [a,key] of Object.entries(q.opt.r||{})){if(cast[a])xs.push(cast[a][0]);if(objects[key]?.pos)xs.push(objects[key].pos[0]);}
  }
  if(!xs.length)xs=[640];
  let lo=Math.min(...xs),hi=Math.max(...xs),z=Math.max(1,Math.min(1.28,1280/(hi-lo+220)));
  let x=clamp((lo+hi)/2/(1280))*1280;
  x=Math.max(640/z,Math.min(1280-640/z,x));
  let y=Math.max(360/z,Math.min(720-360/z,420));
  return [x,y,z];
 }
 let group=Math.floor(item.ci/5),now=camera(group),prev=camera(Math.max(0,group-1));
 let cp=group===0?1:smooth(elapsed/.8);
 let cx=mix(prev[0],now[0],cp),cy=mix(prev[1],now[1],cp),zoom=mix(prev[2],now[2],cp);
 g.translate(640,360);g.scale(zoom,zoom);g.translate(-cx,-cy);
 art.background(g,s.loc,t);
 let active=item.clip.speaker,spoken=elapsed-.12;
 let volume=mouth(item.clip,spoken),speak=spoken>=0&&spoken<item.clip.dur;
 let order=Object.keys(cast).map(Number).sort((a,b)=>cast[a][1]-cast[b][1]);
 // Ground objects and furniture are placed consistently across the shot.
 for(let o of Object.values(objects)){if(!o||!['water','mat'].includes(o.kind))continue;let [x,y,a,k]=o.pos;if(k>0)art.prop(g,o.kind,x,y,a,k,t)}
 for(let id of order){
  let [x,y]=cast[id],m=motion[id],target=objects[item.opt.r?.[id]],other=id===active?null:[cast[active]?.[0]??640,(cast[active]?.[1]??610)-140];
  let look=target?.pos?[target.pos[0],target.pos[1]]:other||[cast[active]?.[0]??640,(cast[active]?.[1]??610)-140];
  if(id===active&&!target){let partner=order.filter(v=>v!==id).sort((a,b)=>Math.abs(cast[a][0]-x)-Math.abs(cast[b][0]-x))[0];if(partner!==undefined)look=[cast[partner][0],cast[partner][1]-140]}
  let face=m?.dir||Math.sign(look[0]-x)||1;
  let gesture=id===active&&speak&&!target?Math.sin(Math.PI*clamp((spoken%2.1)/.8))*.75:0;
  let emotion=/ой|ух|ура|ого|вот он|наш[её]л/i.test(item.clip.text)&&id===active?'surprise':'calm';
  art.actor(g,{id,x,y,t,face,scale:perspective(y),walk:m?.walk||0,phase:m?.phase||0,
   mouth:id===active&&speak?volume:0,look,reach:target?.pos?[target.pos[0],target.pos[1]]:null,gesture,emotion});
 }
 if(plan.ep===0&&frame.si===4&&objects.tool?.pos&&cast[3]){
  let tip=objects.tool.pos,hand=point(cast,3,1);
  if(Math.hypot(tip[0]-hand[0],tip[1]-hand[1])>55){
   g.beginPath();g.moveTo(hand[0],hand[1]);g.lineTo(tip[0],tip[1]);g.strokeStyle='#8c654a';g.lineWidth=7;g.lineCap='round';g.stroke();
   g.strokeStyle='#d3a575';g.lineWidth=3;g.stroke();
  }
 }
 for(let o of Object.values(objects)){if(!o||!['table','bench','hut','door'].includes(o.kind))continue;let [x,y,a,k]=o.pos;if(k>0)art.prop(g,o.kind,x,y,a,k,t)}
 for(let o of Object.values(objects)){if(!o||['water','mat','table','bench','hut','door'].includes(o.kind))continue;let [x,y,a,k]=o.pos;if(o.kind==='boat')y+=Math.sin(t*2+x)*1.6;if(k>0)art.prop(g,o.kind,x,y,a,k,t)}
 g.restore();
}
root.USHKI_DIRECTOR={compile,at,stage,render,actorSize,mouth};
})(globalThis);
