(function(){
'use strict';
const $=id=>document.getElementById(id),canvas=$('screen'),g=canvas.getContext('2d');
const D=globalThis.USHKI_DIRECTOR,boards=globalThis.USHKI_BOARDS;
const plans=boards.map((_,i)=>D.compile(i)),buffers=new Map();
let ep=0,position=0,playing=false,ctx=null,master=null,voiceGain=null,musicGain=null,fxGain=null;
let anchor=0,base=0,scoreFrom=0,active=[],timer=0,operation=0,recording=null,lastBlob=null,blobUrl=null;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const format=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0');
const view=()=>({zoom:+$('zoom').value||1,pan:+$('pan').value||0});
function message(s){$('status').textContent=s}
function audioSetup(){
 if(!ctx){
  let AC=window.AudioContext||window.webkitAudioContext;if(!AC)throw Error('Браузер не поддерживает звук');
  ctx=new AC();master=ctx.createGain();master.gain.value=.85;master.connect(ctx.destination);
  voiceGain=ctx.createGain();voiceGain.connect(master);musicGain=ctx.createGain();musicGain.connect(master);fxGain=ctx.createGain();fxGain.gain.value=.45;fxGain.connect(master);
  musicGain.gain.value=+$('music').value/100;voiceGain.gain.value=$('voice').checked?1:0;
 }
 return ctx;
}
async function loadClip(clip){
 if(buffers.has(clip.file))return buffers.get(clip.file);
 let promise=(async()=>{
  let bytes;
  if(globalThis.USHKI_AUDIO&&globalThis.USHKI_AUDIO[clip.file]){
   let bin=atob(globalThis.USHKI_AUDIO[clip.file]);bytes=Uint8Array.from(bin,c=>c.charCodeAt(0)).buffer;
  }else{
   let res=await fetch(clip.file);if(!res.ok)throw Error('Не найдена озвучка '+clip.file+' ('+res.status+')');
   bytes=await res.arrayBuffer();
  }
  return await ctx.decodeAudioData(bytes);
 })();
 buffers.set(clip.file,promise);
 try{return await promise}catch(e){buffers.delete(clip.file);throw e}
}
async function loadEpisode(plan,token){
 let next=0,count=0;
 async function worker(){while(next<plan.speech.length){if(token!==operation)throw Error('cancel');let clip=plan.speech[next++].clip;await loadClip(clip);count++;if(count%10===0)message('Загрузка голосов '+count+' / '+plan.speech.length)}}
 await Promise.all(Array.from({length:6},worker));
}
function stopSources(){
 if(timer){clearInterval(timer);timer=0}
 for(let s of active){try{s.stop()}catch(_){}try{s.disconnect()}catch(_){}}
 active=[];
}
function track(source,extra){
 active.push(source);let list=active;
 source.onended=()=>{try{source.disconnect();extra?.disconnect()}catch(_){}let i=list.indexOf(source);if(i>=0)list.splice(i,1)};
}
function timeNow(){return playing&&ctx?clamp(base+ctx.currentTime-anchor,0,plans[ep].duration):position}
function fx(when,kind){
 if(!ctx)return;
 if(kind==='bell'){
  for(let n of [640,880,1175]){
   let o=ctx.createOscillator(),v=ctx.createGain();o.type='sine';o.frequency.value=n;
   v.gain.setValueAtTime(.0001,when);v.gain.linearRampToValueAtTime(.035,when+.025);v.gain.exponentialRampToValueAtTime(.0001,when+.6);
   o.connect(v);v.connect(fxGain);o.start(when);o.stop(when+.62);track(o,v);
  }
 }else{
  let o=ctx.createOscillator(),v=ctx.createGain();o.type='sine';o.frequency.setValueAtTime(kind==='step'?120:310,when);
  o.frequency.exponentialRampToValueAtTime(kind==='step'?75:180,when+.11);
  v.gain.setValueAtTime(.0001,when);v.gain.linearRampToValueAtTime(.022,when+.018);v.gain.exponentialRampToValueAtTime(.0001,when+.13);
  o.connect(v);v.connect(fxGain);o.start(when);o.stop(when+.14);track(o,v);
 }
}
async function begin(){
 if(playing)return;
 let token=++operation,plan=plans[ep];if(position>=plan.duration-.05)position=0;
 try{
  audioSetup();await ctx.resume();message('Подготовка озвучки…');$('play').disabled=true;
  await loadEpisode(plan,token);if(token!==operation)return;
  stopSources();base=position;anchor=ctx.currentTime+.06;scoreFrom=base;playing=true;
  for(let item of plan.speech){
   let start=item.start+.12;if(start+item.clip.dur<=base)continue;
   let buffer=await loadClip(item.clip);if(token!==operation||!playing)return;
   let s=ctx.createBufferSource();s.buffer=buffer;s.connect(voiceGain);
   let when=anchor+Math.max(0,start-base),offset=Math.max(0,base-start);
   if(offset<buffer.duration){s.start(when,offset);track(s)}
   if(start>=base){
    let kind=Object.keys(item.opt.m||{}).length?'step':null;
    if(/колокольчик|звенит/i.test(item.clip.text))kind='bell';
    if(kind)fx(Math.max(ctx.currentTime+.01,anchor+item.start-base),kind);
   }
  }
  function schedule(){
   if(!playing)return;let now=ctx.currentTime,from=Math.max(base,base+now-anchor);
   let end=Math.min(plan.duration,base+now-anchor+.30);
   if(end>scoreFrom){globalThis.USHKI_SCORE.tick(ctx,musicGain,plan.score,base,anchor,scoreFrom,end,active);scoreFrom=end+.001}
  }
  schedule();timer=setInterval(schedule,90);$('play').textContent='Ⅱ Пауза';message(recording?'Идёт запись со звуком.':'Воспроизведение');
 }catch(e){if(token===operation){playing=false;stopSources();message('Не удалось запустить звук. '+(e.message||''));}}
 finally{if(token===operation)$('play').disabled=!!recording}
}
function pause(){
 if(playing)position=timeNow();playing=false;operation++;stopSources();$('play').disabled=false;$('play').textContent='▶ Смотреть';message('Пауза');
}
function jump(t){
 let was=playing;pause();position=clamp(t,0,plans[ep].duration);if(was)begin();else message('Выбрана позиция '+format(position));paint();
}
function selectEpisode(i){
 if(recording)return;pause();if(i!==ep){buffers.clear();lastBlob=null;$('save').hidden=true;if(blobUrl){URL.revokeObjectURL(blobUrl);blobUrl=null}}ep=i;position=0;$('seek').max=plans[ep].duration;
 $('seek').value=0;fillScript();message('Нажмите «Смотреть» для запуска звука.');paint();
}
function fillScript(){
 let el=$('script');el.replaceChildren();let plan=plans[ep];
 for(let s of plan.scenes){
  let h=document.createElement('h3');h.textContent='Сцена '+(plan.scenes.indexOf(s)+1);el.append(h);
  for(let q of s.entries){
   let b=document.createElement('button');b.textContent=format(q.start)+' · '+q.clip.name+' — '+q.clip.text;
   b.onclick=()=>{if(!recording)jump(q.start)};el.append(b);
  }
 }
}
function paint(){
 let plan=plans[ep],t=playing?timeNow():position;
 if(playing&&t>=plan.duration-.01){
  position=plan.duration;playing=false;operation++;stopSources();$('play').textContent='▶ Смотреть';message('Серия завершена');
  if(recording)endRecording();
 }
 D.render(g,plan,t,canvas.width,canvas.height,view());
 $('clock').textContent=format(t)+' / '+format(plan.duration);$('seek').value=t;
}
function loop(){if(playing||recording)paint();requestAnimationFrame(loop)}
function lock(on){
 for(let id of ['episode','seek','play','restart','record','ratio','zoom','pan','back','forward','credits'])$(id).disabled=on;
 $('stop').hidden=!on;
}
async function startRecording(){
 if(recording)return;
 if(!canvas.captureStream||!window.MediaRecorder){message('Этот браузер не умеет записывать холст со звуком. Откройте страницу в актуальном Chrome или Edge.');return}
 let mime=['video/mp4;codecs=avc1.42E01E,mp4a.40.2','video/mp4','video/webm;codecs=vp9,opus','video/webm;codecs=vp8,opus','video/webm'].find(x=>MediaRecorder.isTypeSupported(x));
 if(!mime){message('В этом браузере нет подходящего формата записи.');return}
 pause();position=0;lock(true);$('stop').hidden=true;
 let dest=null,stream=null;
 try{
  audioSetup();await ctx.resume();message('Подготовка озвучки для записи…');
  let token=++operation;await loadEpisode(plans[ep],token);if(token!==operation)throw Error('Подготовка отменена');
  dest=ctx.createMediaStreamDestination();master.connect(dest);
  let video=canvas.captureStream(24);stream=new MediaStream([...video.getVideoTracks(),...dest.stream.getAudioTracks()]);
  let rec=new MediaRecorder(stream,{mimeType:mime,videoBitsPerSecond:4000000,audioBitsPerSecond:128000}),chunks=[];
  recording={rec,stream,dest};lock(true);
  rec.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)};
  rec.onstop=()=>{
   try{master.disconnect(dest)}catch(_){}stream.getTracks().forEach(x=>x.stop());
   lastBlob=new Blob(chunks,{type:rec.mimeType});recording=null;lock(false);
   $('save').hidden=!lastBlob.size;message(lastBlob.size?'Запись готова к сохранению.':'Запись пуста.');
  };
  rec.onerror=()=>{message('Ошибка записи.');if(rec.state!=='inactive')rec.stop()};
  D.render(g,plans[ep],0,canvas.width,canvas.height,view());rec.start(1000);
  await begin();
  if(!playing)endRecording();
 }catch(e){
  if(recording){try{recording.rec.stop()}catch(_){}}
  else{try{if(dest)master.disconnect(dest)}catch(_){}stream?.getTracks().forEach(x=>x.stop());lock(false)}
  message('Не удалось начать запись. '+e.message);
 }
}
function endRecording(){
 if(!recording)return;
 if(playing){position=timeNow();playing=false;operation++;stopSources();$('play').textContent='▶ Смотреть'}
 if(recording.rec.state!=='inactive')recording.rec.stop();
}
async function deliver(blob,name){
 if(!blob?.size)return;
 let file=new File([blob],name,{type:blob.type});
 if(navigator.canShare?.({files:[file]})){try{await navigator.share({files:[file]});return}catch(e){if(e.name==='AbortError')return}}
 if(blobUrl)URL.revokeObjectURL(blobUrl);blobUrl=URL.createObjectURL(blob);
 let a=document.createElement('a');a.href=blobUrl;a.download=file.name;a.click();
}
async function save(){
 if(!lastBlob?.size)return;
 let ext=lastBlob.type.includes('mp4')?'mp4':'webm';await deliver(lastBlob,'ushki-63-'+(ep+1)+'.'+ext);
}
boards.forEach((b,i)=>{let o=document.createElement('option');o.value=i;o.textContent=(i+1)+'. '+b.title;$('episode').append(o)});
$('play').onclick=()=>playing?pause():begin();
$('restart').onclick=()=>jump(0);$('episode').onchange=e=>selectEpisode(+e.target.value);
$('back').onclick=()=>jump(timeNow()-10);
$('forward').onclick=()=>jump(timeNow()+10);
$('credits').onclick=()=>jump(plans[ep].speech.at(-1).start);
$('frame').onclick=()=>canvas.toBlob(blob=>{if(blob)deliver(blob,'ushki-63-'+(ep+1)+'-frame.png');else message('Не удалось сохранить кадр.')},'image/png');
for(let id of ['zoom','pan'])$(id).oninput=()=>paint();
$('seek').oninput=e=>jump(+e.target.value);
$('record').onclick=startRecording;$('stop').onclick=endRecording;$('save').onclick=save;
$('voice').onchange=()=>{if(voiceGain)voiceGain.gain.setTargetAtTime($('voice').checked?1:0,ctx.currentTime,.025)};
$('music').oninput=()=>{if(musicGain)musicGain.gain.setTargetAtTime(+$('music').value/100,ctx.currentTime,.025)};
$('ratio').onchange=()=>{if(recording)return;let ratio=$('ratio').value;
 [canvas.width,canvas.height]=ratio==='2.35:1'?[1280,544]:ratio==='4:3'?[960,720]:[1280,720];paint()};
selectEpisode(0);requestAnimationFrame(loop);
})();
