import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

// Original instrumental for the Corner yearbook. No samples or external recordings.
export function writeOriginalSoundtrack(destination){
 const rate=44100,beat=60/88,bar=beat*4,bars=12,frames=Math.round(rate*bar*bars);
 const left=new Float32Array(frames),right=new Float32Array(frames);
 const tau=2*Math.PI;
 let seed=72819;
 const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/2147483648-1;};
 const hz=n=>440*Math.pow(2,(n-69)/12);
 function voice(t,d,pan,volume,signal){
  const start=Math.round(t*rate),length=Math.round(d*rate);
  const l=Math.sqrt((1-pan)/2)*volume,r=Math.sqrt((1+pan)/2)*volume;
  for(let i=0;i<length;i++){
   const value=signal(i/rate,i/length),at=(start+i)%frames;
   left[at]+=value*l;right[at]+=value*r;
  }
 }
 function keys(t,n,d,v,pan=0){
  const f=hz(n);
  voice(t,d,pan,v,(s,x)=>{
   const attack=1-Math.exp(-s*210),release=Math.min(1,(1-x)*12);
   const phase=tau*f*s;
   return attack*release*(Math.sin(phase)*Math.exp(-s*1.7)
    +.31*Math.sin(phase*1.999+.15)*Math.exp(-s*3.8)
    +.11*Math.sin(phase*3.012)*Math.exp(-s*5.5)
    +.045*Math.sin(phase*4.031)*Math.exp(-s*8));
  });
 }
 function bass(t,n,d,v){
  const f=hz(n);
  voice(t,d,0,v,(s,x)=>{
   const p=tau*f*s;
   return (1-Math.exp(-s*130))*Math.min(1,(1-x)*9)*
    (Math.sin(p)*Math.exp(-s*1.4)+.27*Math.sin(p*2)*Math.exp(-s*3)+.08*Math.sin(p*3)*Math.exp(-s*5));
  });
 }
 function kick(t,v){
  voice(t,.32,0,v,(s,x)=>{
   const p=tau*(45*s+45*(1-Math.exp(-s*34))/34);
   return Math.sin(p)*Math.exp(-s*15)*(1-Math.exp(-s*180))*Math.min(1,(1-x)*15);
  });
 }
 function brush(t,d,v,pan,body=false){
  let last=0,low=0;
  voice(t,d,pan,v,(s,x)=>{
   const white=random();low+=.16*(white-low);
   const high=white-last;last=white;
   const noise=body?(white-low)*.72:high*.43;
   const tone=body?.23*Math.sin(tau*185*s)*Math.exp(-s*23):0;
   return (noise+tone)*(1-Math.exp(-s*260))*Math.exp(-x*(body?5:7));
  });
 }
 const harmony=[
  [38,[57,61,64,66]],[42,[57,61,64,68]],[35,[54,57,61,64]],
  [43,[54,57,59,62]],[40,[55,59,62,66]],[45,[55,59,61,64]],
  [38,[54,57,59,64]],[43,[54,57,59,62]],[35,[54,57,61,64]],
  [40,[55,59,62,66]],[45,[55,59,62,64]],[38,[54,57,61,64]]
 ];
 // Beat positions and pitches are an original, lightly syncopated melody.
 const melody=[
  [[.75,66],[1.5,64],[2.75,61],[3.5,57]],
  [[.5,61],[1.75,64],[2.5,68],[3.25,66]],
  [[0,62],[1.25,61],[2,57],[3,59]],
  [[.75,62],[1.5,59],[2.75,57]],
  [[.5,59],[1.25,62],[2.5,66],[3.25,64]],
  [[0,61],[1.5,64],[2.25,66],[3.5,61]],
  [[.75,57],[1.75,61],[2.5,64],[3.25,66]],
  [[0,62],[1.25,59],[2.5,57]],
  [[.5,61],[1.25,62],[2.25,66],[3.25,64]],
  [[0,62],[1.5,59],[2.25,57],[3.25,59]],
  [[.75,62],[1.5,64],[2.5,61],[3.25,59]],
  [[0,57],[1.25,61],[2,64],[3,62]]
 ];
 for(let b=0;b<bars;b++){
  const t=b*bar,[root,tones]=harmony[b];
  bass(t,root,beat*1.45,.19);
  bass(t+beat*2,root+(b%2?7:0),beat*.8,.13);
  if(b<bars-1)bass(t+beat*3.5,harmony[b+1][0]-1,beat*.43,.095);
  for(const [pos,vel,dur] of [[0,.069,1.8],[1.75,.043,.8],[2.75,.052,1.1]]){
   tones.forEach((n,j)=>keys(t+pos*beat+j*.012,n,dur*beat,vel*(1-j*.045),-.48+j*.23));
  }
  for(const [pos,n] of melody[b])keys(t+pos*beat+.012,n,beat*.85,.078,.24);
  kick(t,.17);kick(t+beat*(b%2?2.5:2.75),.11);
  brush(t+beat,.19,.115,-.12,true);brush(t+beat*3,.21,.12,-.12,true);
  for(let j=0;j<8;j++){
   const off=j%2?.035:0;
   brush(t+beat*(j/2)+off,.085,j%2?.034:.045,j%2?.53:.38);
  }
 }
 // Short stereo room reflections wrap around the loop boundary.
 const dryL=left.slice(),dryR=right.slice();
 for(const [seconds,g,cross] of [[.029,.13,false],[.047,.10,true],[.083,.075,false],[.127,.055,true],[.193,.035,true],[.271,.022,false]]){
  const delay=Math.round(seconds*rate);
  for(let i=0;i<frames;i++){
   const at=(i+delay)%frames;
   left[at]+=g*(cross?dryR[i]:dryL[i]);right[at]+=g*(cross?dryL[i]:dryR[i]);
  }
 }
 let peak=0;
 for(let i=0;i<frames;i++)peak=Math.max(peak,Math.abs(left[i]),Math.abs(right[i]));
 const scale=.78/Math.max(peak,.001),bytes=frames*4,buf=Buffer.alloc(44+bytes);
 buf.write('RIFF',0);buf.writeUInt32LE(36+bytes,4);buf.write('WAVEfmt ',8);buf.writeUInt32LE(16,16);
 buf.writeUInt16LE(1,20);buf.writeUInt16LE(2,22);buf.writeUInt32LE(rate,24);buf.writeUInt32LE(rate*4,28);
 buf.writeUInt16LE(4,32);buf.writeUInt16LE(16,34);buf.write('data',36);buf.writeUInt32LE(bytes,40);
 for(let i=0;i<frames;i++){
  buf.writeInt16LE(Math.round(Math.max(-1,Math.min(1,left[i]*scale))*32767),44+i*4);
  buf.writeInt16LE(Math.round(Math.max(-1,Math.min(1,right[i]*scale))*32767),46+i*4);
 }
 fs.mkdirSync(path.dirname(destination),{recursive:true});fs.writeFileSync(destination,buf);
 return {seconds:frames/rate,bytes:buf.length};
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 if(!process.argv[2])throw Error('Provide an output WAV path');
 console.log(writeOriginalSoundtrack(path.resolve(process.argv[2])));
}
