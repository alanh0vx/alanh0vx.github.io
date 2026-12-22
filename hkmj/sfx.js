// Lightweight original game sounds synthesized locally; no audio is initialized
// until explicitly enabled or a saved enabled preference is unlocked by a gesture.
export const SOUND_EVENTS=new Set(['tap','shuffle','discard','drawTile','chow','pung','kong','concealed','added','flower','win','draw']);
export function createSfx(enabled=false){
 let context=null,bus=null,noise=null,on=!!enabled;
 function unlock(){
  if(!on)return Promise.resolve(false);
  try{
   const Audio=globalThis.AudioContext||globalThis.webkitAudioContext||globalThis.window?.AudioContext||globalThis.window?.webkitAudioContext;
   if(!Audio)return Promise.resolve(false);
   if(!context){context=new Audio();bus=context.createGain();bus.gain.value=.32;bus.connect(context.destination);noise=context.createBuffer(1,Math.floor(context.sampleRate*.24),context.sampleRate);let data=noise.getChannelData(0);for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1}
   bus.gain.setTargetAtTime(on ? .32 : 0,context.currentTime,.012);
   if(context.state==='suspended'||context.state==='interrupted')return context.resume().then(()=>context.state==='running').catch(()=>false);
   return Promise.resolve(context.state==='running');
  }catch{return Promise.resolve(false)}
 }
 function setEnabled(value){on=!!value;if(bus)bus.gain.setTargetAtTime(on ? .32 : 0,context.currentTime,.012);return on?unlock():Promise.resolve(false)}
 function tone(t,f,decay=.10,amp=.16,kind='sine'){
  let o=context.createOscillator(),g=context.createGain();o.type=kind;o.frequency.value=f;g.gain.setValueAtTime(.001,t);g.gain.exponentialRampToValueAtTime(amp,t+.008);g.gain.exponentialRampToValueAtTime(.001,t+decay);o.connect(g);g.connect(bus);o.start(t);o.stop(t+decay+.015)
 }
 function impact(t,f=2500,length=.052,amp=.34){
  let b=context.createBufferSource(),filter=context.createBiquadFilter(),g=context.createGain();b.buffer=noise;filter.type='bandpass';filter.frequency.value=f;filter.Q.value=.75;g.gain.setValueAtTime(amp,t);g.gain.exponentialRampToValueAtTime(.001,t+length);b.connect(filter);filter.connect(g);g.connect(bus);b.start(t,0,length);b.stop(t+length+.008)
 }
 function clack(t,amp=.40){impact(t,3000,.048,amp);tone(t,480,.045,amp*.32,'triangle');tone(t,1240,.030,amp*.17,'sine');impact(t+.018,1800,.043,amp*.38)}
 function play(kind,delay=0){
  if(!on||!context||context.state!=='running'||!SOUND_EVENTS.has(kind))return false;
  const t=context.currentTime+Math.max(0,delay)+.012;
  switch(kind){
    case 'tap':clack(t,.16);break;
    case 'discard':clack(t,.56);break;
    case 'drawTile':impact(t,1100,.10,.15);clack(t+.077,.22);break;
    case 'shuffle':for(let i=0;i<7;i++)clack(t+i*.047,.15+(i%3)*.045);break;
    case 'chow':clack(t,.44);tone(t+.06,600,.10,.13,'triangle');break;
    case 'pung':clack(t,.44);clack(t+.083,.43);tone(t+.16,690,.11,.13,'triangle');break;
    case 'kong':case 'concealed':case 'added':for(let i=0;i<3;i++)clack(t+i*.065,.40);tone(t+.22,510,.16,.18,'triangle');break;
    case 'flower':tone(t,860,.22,.14);tone(t+.075,1290,.25,.11);break;
    case 'win':clack(t,.54);[520,650,780,1040].forEach((f,i)=>tone(t+.09+i*.08,f,.22,.18,'triangle'));break;
    case 'draw':tone(t,330,.20,.13,'triangle');tone(t+.15,250,.30,.10);break;
  }
  return true
 }
 return {setEnabled,unlock,play,get enabled(){return on}};
}
