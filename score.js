// The note sequences and instrument choices from the supplied v61 project.
(function(root){
const scores={intro:[.27,[72,76,79,84,81,79,76,74],48,'triangle'],action:[.19,[67,67,72,74,76,74,72,79],48,'triangle'],mystery:[.40,[69,72,76,71,74,77,72,76],45,'sine'],calm:[.48,[72,76,79,76,74,77,81,77],48,'sine'],play:[.31,[76,79,81,79,74,77,79,72],50,'triangle'],sad:[.56,[69,72,76,74,72,67,65,67],45,'sine'],end:[.38,[72,76,79,84,81,77,74,72],48,'triangle']};
function note(ctx,dest,n,start,len,vol,type,active){
 let o=ctx.createOscillator(),a=ctx.createGain();o.type=type;o.frequency.value=440*2**((n-69)/12);
 let now=ctx.currentTime,age=Math.max(0,now-start),at=Math.max(now,start);
 if(age>=len)return;
 a.gain.setValueAtTime(Math.max(.0001,vol*Math.exp(-age*4/len)),at);
 if(age<.025)a.gain.linearRampToValueAtTime(vol,Math.max(at+.001,start+.025));
 a.gain.exponentialRampToValueAtTime(.0001,start+len);
 o.connect(a);a.connect(dest);o.start(at);o.stop(start+len+.01);active.push(o);
 o.onended=()=>{try{o.disconnect();a.disconnect()}catch(_){}let i=active.indexOf(o);if(i>=0)active.splice(i,1)};
}
function tick(ctx,dest,plan,offset,anchor,from,to,active){
 for(let span of plan){
  if(span.end<from||span.start>to)continue;
  let [step,melody,bass,wave]=scores[span.mode],first=Math.max(0,Math.floor((from-span.start)/step)),last=Math.ceil((Math.min(to,span.end)-span.start)/step);
  for(let k=first;k<=last;k++){
   let p=span.start+k*step;if(p>=span.end||p<from-.001)continue;
   let when=anchor+p-offset;
   if(when<ctx.currentTime-.05)continue;
   note(ctx,dest,melody[k%melody.length],when,step*.9,.19,wave,active);
   if(k%4===0){note(ctx,dest,bass+(k%8===4?5:0),when,step*2.8,.12,'sine',active);note(ctx,dest,bass+12+(k%8===4?5:0),when,step*2.2,.045,'triangle',active)}
   if(span.mode==='action'&&k%2===0)note(ctx,dest,36,when,.08,.12,'sine',active);
  }
 }
}
root.USHKI_SCORE={tick,scores};
})(globalThis);
