"use strict";
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s).replace(/[&<>"']/g,x=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[x]));
let lang=localStorage.getItem("vh-language")==="en"?"en":"zh";
const L=(e,z)=>lang==="zh"?z:e;
const PHASES=[["Invite Deities","請神","🕯️"],["Declaration","稟告","📜"],["Hit Villain","打小人","🩴"],["Feed Tiger","祭白虎","🐯"],["Dissolve","化解","💧"],["Blessing","祈福","福"],["Burn Offerings","燒衣","🔥"],["Divination","擲筊","🌙"]];
const NPCS=[
 {n:"Mr. Grump",z:"黑面大叔",gender:"m"},
 {n:"Mr. Side-Eye",z:"白眼大叔",gender:"m"},
 {n:"Sneaky Sam",z:"古惑仔",gender:"m"},
 {n:"Bossy Bo",z:"扮晒大佬",gender:"m"},
 {n:"Madam Grump",z:"黑面阿姐",gender:"f"},
 {n:"Miss Posh",z:"扮高貴",gender:"f"},
 {n:"Gossip Auntie",z:"口水姨",gender:"f"},
 {n:"Drama Queen",z:"大驚小怪",gender:"f"},
 {n:"Mr. Huff",z:"燥底仔",gender:"m"},
 {n:"Old Mr. Scowl",z:"躁底阿伯",gender:"m"},
 {n:"Mr. Smirk",z:"假笑王",gender:"m"},
 {n:"Mr. Nitpick",z:"挑剔叔",gender:"m"},
 {n:"Miss Eye-Roll",z:"白眼妹",gender:"f"},
 {n:"Stern Auntie",z:"嚴厲姨媽",gender:"f"},
 {n:"Madam Side-Eye",z:"多疑阿姐",gender:"f"},
 {n:"Miss Grumble",z:"埋怨女王",gender:"f"}
];
const HITTERS=[
 {id:"lin",asset:"lin-seated",n:"Granny Lin",z:"林婆婆",desc:"Gentle and experienced",zh:"和藹老練"},
 {id:"wong",asset:"wong-soft-seated",n:"Granny Wong",z:"黃婆婆",desc:"Cheeky but kind-hearted",zh:"口硬心軟 · 串得可愛"},
 {id:"chan",asset:"chan-lean-seated",n:"Granny Chan",z:"陳婆婆",desc:"Slender blind ritual expert",zh:"精瘦墨鏡婆婆"},
 {id:"mei",asset:"mei-seated",n:"Ah Mei",z:"學生妹阿美",desc:"Humble but agile",zh:"校服少女 · 身手敏捷"}
];
const currentHitter=()=>HITTERS[state.hitter]||HITTERS[0];
const hitterName=()=>L(currentHitter().n,currentHitter().z);
const hitterAsset=(i=state.hitter)=>{const h=HITTERS[i]||HITTERS[0];return h.asset||h.id};
const hitterPortrait=(i=state.hitter)=>"action/hitter-"+hitterAsset(i)+"-portrait.webp";
const hitterIdle=(i=state.hitter)=>"action/hitter-"+hitterAsset(i)+"-0.webp";
// The roster portraits stay welcoming. On the board the sighted characters
// use a separately painted, right-and-down eyeline toward the low brick.
const hasTargetGaze=(i=state.hitter)=>(HITTERS[i]||HITTERS[0]).id!=="chan";
const targetGazeFrame=(i=state.hitter)=>"hitter-"+hitterAsset(i)+"-look";
const paperInView=()=>state.phase===1||state.phase===2||state.phase===3&&state.hp>0;
const PHOTO_ALIASES=[
 {n:"Troublemaker",z:"搞事精"},{n:"Gossip King",z:"是非王"},{n:"Bad Luck Boss",z:"衰運大王"},
 {n:"Drama Starter",z:"生事精"},{n:"Two-Face",z:"兩面人"},{n:"Fake Nice",z:"假面人"},
 {n:"Grumble King",z:"怨氣王"},{n:"Sneaky One",z:"古惑精"},{n:"Nuisance",z:"麻煩精"},
 {n:"Smug Pest",z:"扮晒嘢"},{n:"Chronic Complainer",z:"挑剔王"},{n:"Gloomy Mug",z:"黑面王"}
];
const RITUAL_ART=Array.from({length:8},(_,i)=>i===1?"action/paper-tiger.webp":"action/ritual-"+i+".webp");
const ITEM_ART=["action/tea-cup.webp","action/golden-talisman.webp",RITUAL_ART[0],"action/paper-money.webp"];
const MOVE_ART=[7,5,8,10,11].map(i=>"action/hitter-lin-seated-"+i+".webp");
const art=(src,cls="ui-art")=>`<img class="${cls}" src="${src}" alt="" draggable="false">`;
const heroArt=(id)=>art(RITUAL_ART[id],"ritual-card-art");
const WEAPONS=[
 {n:"Sandal",z:"拖鞋",sound:"sandal",icon:"🩴",mult:1,cost:0,desc:"Balanced · 1×",zh:"平衡 · 1×"},
 {n:"Wooden Clog",z:"木屐",sound:"clog",icon:"👞",mult:1.3,cost:4,desc:"Heavy · 1.3×",zh:"重擊 · 1.3×"},
 {n:"Brick",z:"磚頭",sound:"brick",icon:"🧱",mult:1.5,cost:8,desc:"Power · 1.5×",zh:"威力 · 1.5×"},
 {n:"Incense Burner",z:"香爐",sound:"incense",icon:"🏺",mult:.8,cost:-3,desc:"Low effort · 0.8×",zh:"省力 · 0.8×"},
 {n:"Newspaper",z:"報紙",sound:"newspaper",icon:"🗞️",mult:.6,cost:1,taps:2,desc:"Two taps · 0.6× each",zh:"雙擊 · 每次 0.6×"},
 {n:"Lucky Fan",z:"招福扇",sound:"fan",icon:"🪭",mult:1.1,cost:2,chargeChance:.45,desc:"1.1× · 45% bonus charge",zh:"1.1× · 45% 額外集氣"},
 {n:"Rice Paddle",z:"木飯勺",sound:"paddle",mult:1.15,cost:2,recover:5,size:34,desc:"1.15× · recover 5 stamina",zh:"1.15× · 回體力 +5"},
 {n:"Bamboo Ruler",z:"竹尺",sound:"ruler",mult:.54,cost:1,taps:2,criticalBonus:.10,size:37,desc:"2 taps · crit +10%",zh:"雙擊 · 暴擊 +10%"},
 {n:"Feather Duster",z:"雞毛掃",sound:"duster",mult:.44,cost:-6,taps:2,size:38,desc:"2 light taps · low effort",zh:"輕快雙擊 · 省體力"},
 {n:"Rolled Towel",z:"毛巾卷",sound:"towel",mult:.90,cost:-4,recover:8,size:30,desc:"0.9× · recover 8 stamina",zh:"0.9× · 回體力 +8"},
 {n:"Rolling Pin",z:"擀麵棍",sound:"rollingpin",mult:1.65,cost:11,size:35,desc:"1.65× · high effort",zh:"1.65× · 高體力"},
 {n:"Hand Broom",z:"小掃把",sound:"broom",mult:1.08,cost:3,sweepBonus:1.25,size:38,desc:"1.08× · sweep +25%",zh:"1.08× · 旋風掃蕩 +25%"},
 {n:"Wok Spatula",z:"鑊鏟",sound:"spatula",mult:1.08,cost:3,criticalBonus:.13,size:36,desc:"1.08× · crit +13%",zh:"1.08× · 暴擊 +13%"},
 {n:"Cloth Shoe",z:"布鞋",sound:"clothshoe",mult:1,cost:-2,chargeChance:.30,size:30,desc:"1× · 30% bonus charge",zh:"1× · 30% 額外集氣"}
];
const weaponArt=i=>"action/weapon-"+i+".webp";
const weaponFilters=[["all","All","全部"],["classic","Classic","經典"],["household","Household","家常"]];
const filteredWeapons=()=>WEAPONS.map((w,i)=>({w,i})).filter(({i})=>state.weaponFilter==="all"||(state.weaponFilter==="classic"?i<6:i>=6));
const MOVES=[
 {n:"Normal Slap",z:"普通拍打",icon:"✋",mult:1,cost:20,hits:1,desc:"1× · 20 stamina",zh:"1× · 20 體力"},
 {n:"Combo Sole",z:"連環鞋底",icon:"💫",mult:.5,cost:24,hits:3,desc:"0.5× × 3 · 24 stamina",zh:"三連擊 · 24 體力"},
 {n:"Justice From Above",z:"天降正義",icon:"⚡",mult:2,cost:35,hits:1,desc:"2× · 35 stamina",zh:"2× · 35 體力"},
 {n:"Whirlwind Sweep",z:"旋風掃蕩",icon:"🌪️",mult:1.5,cost:28,hits:1,desc:"1.5× · 28 stamina",zh:"1.5× · 28 體力"},
 {n:"Granny’s Wrath",z:"阿婆之怒",icon:"🔥",mult:5,cost:25,hits:1,desc:"ULTIMATE · 3 charge",zh:"必殺技 · 3 格集氣",ultimate:true}
];
const BASE_CHANTS=[
 {n:"Smack your villain head, till you never get a moment's rest.",z:"打你個小人頭，打到你有氣冇掟唞。",desc:"+15% power",zh:"攻擊 +15%",effect:"power",zone:"head"},
 {n:"Smack your villain face, till your nasty tricks are plain to see.",z:"打你塊小人面，打到你衰嘢畀人見。",desc:"20% critical chance",zh:"20% 暴擊機率",effect:"crit",zone:"face"},
 {n:"Smack your villain eyes, till every scheme hits a brick wall.",z:"打你個小人眼，打到你成世都撞板。",desc:"Weakens defences",zh:"降低防禦",effect:"def",zone:"eyes"},
 {n:"Smack your villain ears, till all you hear is bad news.",z:"打你對小人耳，打到你日日聽衰事。",desc:"Lingering damage",zh:"持續傷害",effect:"dot",zone:"ears"},
 {n:"Smack your villain mouth, till every meal makes you retch.",z:"打你個小人口，打到你食完嘢就嘔。",desc:"+1 charge chance",zh:"額外集氣機率",effect:"charge",zone:"mouth"},
 {n:"Smack your villain belly, till rotten luck follows you into old age.",z:"打你個小人肚，打到你惡運行到老。",desc:"+10 stamina recovery",zh:"回復體力 +10",effect:"heal",zone:"belly"},
 {n:"Smack your villain hands, till you can't even collect your own money.",z:"打你隻小人手，打到你有錢唔識收。",desc:"35% critical chance",zh:"35% 暴擊機率",effect:"crit2",zone:"hands"},
 {n:"Smack your villain feet, till you don't even know how to put your shoes on.",z:"打你對小人腳，打到你有鞋唔識着。",desc:"+8% power & damage over time",zh:"攻擊 +8% 及持續傷害",effect:"both",zone:"feet"}
];
const ZONES={
 head:["Head","頭"],face:["Face","面"],eyes:["Eyes","眼"],ears:["Ears","耳"],
 mouth:["Mouth","嘴"],belly:["Belly","肚"],hands:["Hands","手"],feet:["Feet","腳"]
};
// Traditional-style villain-hitting insults, not blessing verses.
const POEM_VARIANTS={
 head:[["Smack your villain head, till you never get ahead.", "打你個小人頭，打到你成世冇出頭。"], ["Smack your villain head, till you spend your days hanging it in shame.", "打你個小人頭，打到你成日耷低頭。"]],
 face:[["Smack your villain face, till nobody wants to see it.", "打你塊小人面，打到你出街冇人想見。"], ["Smack your villain face, till no one gives you any respect.", "打你塊小人面，打到你冇人畀面。"]],
 eyes:[["Smack your villain eyes, till everybody rolls their eyes at you.", "打你對小人眼，打到你日日畀人白眼。"], ["Smack your villain eyes, till you misread every account.", "打你對小人眼，打到你計嚟計去計錯晒單。"]],
 ears:[["Smack your villain ears, till eavesdropping always lands you in trouble.", "打你對小人耳，打到你偷聽次次出事。"], ["Smack your villain ears, till you get caught spreading every bit of gossip.", "打你對小人耳，打到你講是非畀人知。"]],
 mouth:[["Smack your villain mouth, till every lie makes you look a fool.", "打你個小人口，打到你講親大話就出醜。"], ["Smack your villain mouth, till your tall tales get you told to shut up.", "打你個小人口，打到你吹水畀人識穿收口。"]],
 belly:[["Smack your villain belly, till your rotten schemes earn you nothing.", "打你個小人肚，打到你心腸衰冇好報。"], ["Smack your villain belly, till none of your calculating pays off.", "打你個小人肚，打到你打晒算盤冇着數。"]],
 hands:[["Smack your villain hands, till you can't even steal a thing.", "打你隻小人手，打到你有嘢都唔識偷。"], ["Smack your villain hands, till every sneaky stunt leaves you red-faced.", "打你隻小人手，打到你搞鬼次次出醜。"]],
 feet:[["Smack your villain feet, till you can't even put on your trousers.", "打你對小人腳，打到你有褲唔識着。"], ["Smack your villain feet, till everyone stands you up.", "打你對小人腳，打到你約親人都畀人爽約。"]]
};
const CHANTS=[...BASE_CHANTS,...BASE_CHANTS.flatMap(base=>POEM_VARIANTS[base.zone].map(([n,z])=>({...base,n,z})))];
const zoneLabel=zone=>L(...(ZONES[zone]||ZONES.head));
const ITEMS=[
 {n:"Jasmine Tea",z:"茉莉茶",icon:"🍵",desc:"+45 stamina",zh:"回復 45 體力",count:3},
 {n:"Golden Talisman",z:"金符",icon:"🧧",desc:"Next hit +50% power",zh:"下次攻擊 +50%",count:2},
 {n:"Lucky Incense",z:"招福香",icon:"🕯️",desc:"+1 ultimate charge",zh:"集氣 +1",count:2},
 {n:"Paper Offering",z:"紙錢",icon:"🪙",desc:"Restore 20 stamina · +1 charge",zh:"回復 20 體力 · 集氣 +1",count:2}
];
const strings={location:["CANAL ROAD FLYOVER, HONG KONG","香港 · 鵝頸橋下"],symbolic:["SYMBOLIC PAPER-EFFIGY RITUAL","象徵紙紮打小人儀式"],stamina:["GRANNY’S STAMINA","阿婆體力"],charge:["ULTIMATE","必殺集氣"],journal:["RITUAL JOURNAL","儀式紀錄"],footer:["Inspired by Hong Kong’s folk tradition","香港民間習俗"],completed:["CEREMONIES COMPLETED","已完成儀式"]};
let completed=Number(localStorage.getItem("vh-completed")||0), soundOn=false,musicOn=false,audioCtx,sfxBus;
const DIFFICULTY_HP=[800,1600,2800];
const state={phase:0,hitter:0,npc:0,rosterFilter:"all",rosterPage:0,photo:null,pixelPhoto:null,photoAlias:0,photoStyle:"clay",photoEyeY:.43,photoMouthY:.70,photoEyeSpacing:.30,photoCenterX:.50,name:"",custom:[],difficulty:1,maxHp:DIFFICULTY_HP[1],hp:DIFFICULTY_HP[1],stamina:100,charge:0,weapon:0,weaponFilter:"all",move:0,chant:0,chantFilter:"all",zoneCounts:{},lastHitZone:"head",tab:"weapons",turn:1,hits:0,totalDamage:0,maxDamage:0,items:ITEMS.map(x=>x.count),buff:false,def:0,dot:0,busy:false,tigerSeen:false,tigerEncounter:false,divination:null,divinationFaces:null,logs:[],incense:false,cleansed:false,blessed:false,burned:false,finished:false};
function msg(en,zh){return L(en,zh)}
function nameOf(x){return x===MOVES[4]&&currentHitter().id==="mei"?L("Student’s Wrath","學生妹之怒"):L(x.n,x.z)}
function audioControls(){
 const snd=$("#sound"), mus=$("#music");
 for(const [el,on,label,localized] of [[snd,soundOn,"SFX","音效"],[mus,musicOn,"BGM","音樂"]]){
  el.innerHTML='<span>'+L(label,localized)+'</span><b>'+L(on?"ON":"OFF",on?"開":"關")+'</b>';
  el.classList.toggle("enabled",on);el.setAttribute("aria-pressed",String(on));el.setAttribute("aria-label",L(label,localized));el.title=el===snd?L(on?"Mute effects":"Enable effects",on?"關閉音效":"開啟音效"):L((on?"Mute ":"Enable ")+label,(on?"關閉":"開啟")+localized);
 }
}
// Per-tool recorded foley. Critical/ultimate hits retain the same contact
// sample rather than replacing it with a generic impact. No vocal audio.
const FX_FILES=Object.freeze({...Object.fromEntries(WEAPONS.map(w=>[w.sound,"audio/impact-"+w.sound+".wav"])),heavy:"audio/heavy.wav",cups:"audio/cups.wav"});
// Material-specific synthesis is only an immediate fallback while the actual
// files decode (or when an unusually constrained device cannot load a sample).
// [lowpass, impact fundamental, decay seconds, noise level, knock level, ring]
const IMPACT_PROFILES={
 sandal:[3000,168,.115,.17,.13,0],
 clog:[2400,240,.16,.12,.17,0],
 brick:[1150,90,.20,.21,.20,0],
 incense:[4400,285,.21,.10,.12,690],
 newspaper:[5500,215,.095,.13,.045,0],
 fan:[4800,325,.10,.11,.055,0],
 paddle:[2550,290,.115,.12,.13,0],
 ruler:[6100,400,.065,.13,.06,0],
 duster:[1900,145,.115,.048,.022,0],
 towel:[900,88,.13,.07,.10,0],
 rollingpin:[1450,122,.21,.15,.20,0],
 broom:[3700,182,.14,.13,.05,0],
 spatula:[5600,420,.18,.09,.09,1140],
 clothshoe:[1550,125,.10,.10,.09,0]
};
const fxBuffers={},fxMedia={},fxRequests={};let fxSerial=0;
const isContact=kind=>kind==="hit"||kind==="critical"||kind==="ultimate";
function effectSample(kind,material){
 if(kind==="cup")return "cups";
 if(kind==="ko")return "heavy";
 if(!isContact(kind))return null;
 if(material==="🐯")return "newspaper";
 return Object.hasOwn(IMPACT_PROFILES,material)?material:WEAPONS[state.weapon]?.sound||"sandal";
}
function loadFxSample(key){
 if(!audioCtx||typeof fetch!=="function"||fxBuffers[key]||fxRequests[key]||!FX_FILES[key])return;
 fxRequests[key]=true;
 fetch(FX_FILES[key]).then(r=>{if(!r.ok)throw Error("audio");return r.arrayBuffer()})
 .then(bytes=>audioCtx.decodeAudioData(bytes)).then(buffer=>{fxBuffers[key]=buffer})
 .catch(()=>{}).finally(()=>{delete fxRequests[key]});
}
function loadFxSamples(){
 // Begin with the currently equipped tool to minimise delay on the first hit.
 loadFxSample(WEAPONS[state.weapon].sound);
 for(const key of Object.keys(FX_FILES))loadFxSample(key);
}
function strikeRate(kind){
 const variant=[1,1.035,.97,1.022,.985][fxSerial++%5];
 return variant*(kind==="ultimate"?.89:kind==="critical"?.96:1);
}
function strikeVolume(kind){return kind==="ultimate"?1:kind==="critical"?.94:kind==="hit"?.84:.91}
function playMediaFx(kind,material){
 // No impacts during wind-up or menu clicks if Web Audio is unavailable.
 if(!soundOn||typeof Audio!=="function")return;
 const key=effectSample(kind,material);if(!key)return;
 try{
  const pool=fxMedia[key]||(fxMedia[key]=[]);
  let el=pool.find(a=>a.paused||a.ended);
  if(!el&&pool.length<4){el=new Audio(FX_FILES[key]);pool.push(el)}
  el=el||pool[0];el.currentTime=0;el.volume=strikeVolume(kind);
  el.playbackRate=isContact(kind)?strikeRate(kind):1;
  el.play()?.catch(()=>{});
 }catch{}
}
function unlockSfx(){
 if(!soundOn)return false;
 try{
  if(!audioCtx){
   const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return false;
   audioCtx=new AC();sfxBus=audioCtx.createGain();sfxBus.connect(audioCtx.destination);loadFxSamples();
  }
  if(audioCtx.state==="suspended"||audioCtx.state==="interrupted")return audioCtx.resume();
  return true;
 }catch{return false}
}
function tone(kind="tap",material=""){
 if(!soundOn)return;
 const ready=unlockSfx();
 if(ready&&typeof ready.then==="function"){ready.then(()=>{if(soundOn)playTone(kind,material)}).catch(()=>playMediaFx(kind,material));return}
 if(ready)playTone(kind,material);else playMediaFx(kind,material);
}
function playTone(kind,material){
 if(!soundOn||!audioCtx)return;
 try{
  const t=audioCtx.currentTime;sfxBus.gain.setValueAtTime(1.0,t);
  if(isContact(kind)||kind==="ko")duckMusicForImpact();
  const key=effectSample(kind,material),buffer=fxBuffers[key];
  const play=(f,end,start,len,amp,type="sine")=>{const o=audioCtx.createOscillator(),g=audioCtx.createGain();o.type=type;o.frequency.setValueAtTime(f,start);o.frequency.exponentialRampToValueAtTime(end,start+len*.85);g.gain.setValueAtTime(.001,start);g.gain.exponentialRampToValueAtTime(amp,start+.009);g.gain.exponentialRampToValueAtTime(.001,start+len);o.connect(g);g.connect(sfxBus);o.start(start);o.stop(start+len+.02)};
  const noise=(start,len,amp,freq)=>{const n=Math.ceil(audioCtx.sampleRate*len),buf=audioCtx.createBuffer(1,n,audioCtx.sampleRate),data=buf.getChannelData(0);for(let i=0;i<n;i++)data[i]=(2*Math.random()-1)*Math.exp(-5*i/n);const src=audioCtx.createBufferSource(),filter=audioCtx.createBiquadFilter(),g=audioCtx.createGain();src.buffer=buf;filter.type="lowpass";filter.frequency.value=freq;g.gain.value=amp;src.connect(filter);filter.connect(g);g.connect(sfxBus);src.start(start)};
  if(buffer){
   const player=audioCtx.createBufferSource(),gain=audioCtx.createGain();
   player.buffer=buffer;player.playbackRate.value=isContact(kind)?strikeRate(kind):1;
   gain.gain.value=strikeVolume(kind);player.connect(gain);gain.connect(sfxBus);player.start(t);
   // Low, understated arcade punch under the original material, not a voice.
   if(kind==="ultimate")play(98,34,t,.24,.075,"triangle");
   else if(kind==="critical")play(125,54,t,.11,.045,"triangle");
   return;
  }
  if(isContact(kind)){
   loadFxSample(key);
   const [sharp,pitch,len,amp,knock,ring]=IMPACT_PROFILES[key]||IMPACT_PROFILES.sandal;
   const force=kind==="ultimate"?1.32:kind==="critical"?1.15:1;
   noise(t,len,amp*force,sharp);play(pitch,Math.max(45,pitch*.44),t,Math.max(.075,len),knock*force,"triangle");
   if(ring)play(ring,ring*.95,t+.009,len+.09,.045*force,"sine");
   if(kind==="ultimate")play(98,34,t,.24,.075,"triangle");
  }
  else if(kind==="whoosh"){
   // Air movement before contact only; light, papery tools move more softly.
   const light=["duster","fan","newspaper","broom"].includes(material);
   noise(t,light?.085:.12,light?.025:.037,light?4400:3000);
  }
  else if(kind==="ko"){noise(t,.24,.17,1650);play(145,42,t,.36,.20,"triangle")}
  else if(kind==="cup"){noise(t,.065,.18,3400);play(670,250,t,.075,.12,"triangle")}
  else if(kind==="paper"){noise(t,.27,.11,4500);noise(t+.15,.12,.07,3000)}
  else if(kind==="win"){[392,494,587,784].forEach((f,i)=>play(f,f*.999,t+i*.09,.27,.05,"sine"))}
  else if(kind==="tap")play(430,330,t,.08,.035,"sine");
 }catch{playMediaFx(kind,material)}
}
const isBattleMusic=()=>state.phase===2||state.phase===3&&state.hp>0;
const musicTrack=()=>"audio/battle-"+currentHitter().id+".mp3";
const musicVolume=()=>isBattleMusic()?.94:.88;
let musicDuckTimer=null,musicPlayEpoch=0;
function duckMusicForImpact(){
 if(!musicOn||!isBattleMusic())return;
 const player=$("#bgm");player.volume=.52;
 if(musicDuckTimer!=null)clearTimeout(musicDuckTimer);
 musicDuckTimer=setTimeout(()=>{musicDuckTimer=null;if(musicOn)player.volume=musicVolume()},160)
}
function startMusic(){
 const player=$("#bgm"),epoch=++musicPlayEpoch;player.volume=musicVolume();const result=player.play();
 if(result&&result.catch)result.catch(()=>{if(!musicOn||epoch!==musicPlayEpoch)return;musicOn=false;audioControls();toast(L("Music could not start. Tap BGM to retry.","未能播放音樂，請再按音樂鍵。"))});
}
function syncMusicTrack(){
 const player=$("#bgm"),track=musicTrack();
 if(player.getAttribute("src")!==track){player.src=track;if(musicOn)startMusic()}else if(musicDuckTimer==null)player.volume=musicVolume();
}
function toggleMusic(){
 const player=$("#bgm");musicOn=!musicOn;audioControls();
 if(musicOn){if(player.getAttribute("src")!==musicTrack())player.src=musicTrack();startMusic()}else{musicPlayEpoch++;player.pause()}
 toast(L(musicOn?"Background music on":"Background music muted",musicOn?"背景音樂已開啟":"背景音樂已關閉"))
}
// No device text-to-speech: spoken "hey" is inappropriate for combat.
function toggleSfx(){
 soundOn=!soundOn;
 if(!soundOn){if(audioCtx&&sfxBus)sfxBus.gain.setValueAtTime(0,audioCtx.currentTime);for(const pool of Object.values(fxMedia))for(const el of pool)el.pause()}
 audioControls();if(state.phase===2&&!state.busy)renderPanel();
 toast(L(soundOn?"Sound effects enabled":"Sound effects muted",soundOn?"音效已開啟":"音效已關閉"));
 if(soundOn){tone("hit",WEAPONS[state.weapon].sound);}
}

function addLog(en,zh){state.logs.unshift({en,zh,time:Date.now()});if(state.logs.length>40)state.logs.pop();renderLogs()}
function renderLogs(){if(state.phase===2&&$("#chantBubble").hidden)updateChantRail();$("#logCount").textContent=state.logs.length;$("#log").innerHTML=state.logs.map((x,i)=>`<div class="entry"><time>${String(state.logs.length-i).padStart(2,"0")}</time><span>${esc(L(x.en,x.zh))}</span></div>`).join("")}
function toast(text){const el=$("#toast");el.textContent=text;el.classList.add("show");clearTimeout(toast.timer);toast.timer=setTimeout(()=>el.classList.remove("show"),2300)}
const avatars=NPCS.map((_,i)=>"portraits/villain-"+i+".webp");
function displayName(){return state.name.trim()||(state.photo?nameOf(PHOTO_ALIASES[state.photoAlias]||PHOTO_ALIASES[0]):nameOf(NPCS[state.npc]))}
function randomAlias(){state.photoAlias=(state.photoAlias+1+Math.floor(Math.random()*(PHOTO_ALIASES.length-1)))%PHOTO_ALIASES.length;return displayName()}
let faceEmotion="neutral",reactionEpoch=0;
const MOODS={light:["Oof!","哎吔！"],pain:["Ouch!","好痛！"],heavy:["OUCH!!","痛到喊！"],ko:["K.O.!","被打敗！"],shock:["Shock!","嚇親！"],dizzy:["Dizzy…","頭暈暈"],tired:["Exhausted…","冇晒力"],angry:["Grr!","激氣！"]};
const spriteMode={light:"light",pain:"pain",heavy:"heavy",ko:"ko",shock:"shock",dizzy:"shock",tired:"light",angry:"villain"};
function updatePaper(){
 const img=$("#effigyFace"),src=(state.photo&&state.photoStyle==="pixel"?state.pixelPhoto:state.photo)||avatars[state.npc];
 if(img.getAttribute("src")!==src){img.src=src;setFaceEmotion("neutral");if(!state.photo&&typeof Image!=="undefined"){for(const kind of ["light","pain","heavy","shock","ko"]){let preload=new Image();preload.src="portraits/"+kind+"-"+state.npc+".webp"}}}
 img.style.imageRendering=state.photoStyle==="pixel"&&state.photo?"pixelated":"auto";
 $("#paperName").textContent=displayName();$("#hudName").textContent=displayName();$("#paperMarks").style.opacity=state.phase===2?((1-state.hp/state.maxHp)*.9):0;
 if(state.phase!==2)setFaceEmotion("neutral");
}
// Paint expressive eyes, mouth and a soft facial deformation on the selected
// image. The same local-only canvas works for uploaded and gallery portraits.
function setFaceEmotion(mood){
 faceEmotion=mood;const frame=$("#faceFrame"),canvas=$("#faceReaction"),badge=$("#faceMood");
 frame.dataset.emotion=mood;badge.hidden=mood==="neutral";canvas.hidden=true;$("#emotionSprite").hidden=true;
 if(mood==="neutral"){refreshDockFace();return;}
 badge.textContent=L(...MOODS[mood]);
 if(!state.photo&&spriteMode[mood]){
  const sprite=$("#emotionSprite"),which=spriteMode[mood];
  sprite.src="portraits/"+which+"-"+state.npc+".webp";sprite.hidden=false;
 }else drawFaceEmotion();
 refreshDockFace();
}
function reactionImage(){
 if(!state.photo&&spriteMode[faceEmotion])return "portraits/"+spriteMode[faceEmotion]+"-"+state.npc+".webp";
 if(state.photo&&faceEmotion!=="neutral"&&!$("#faceReaction").hidden){try{return $("#faceReaction").toDataURL("image/webp",.88)}catch{}}
 return (state.photo&&state.photoStyle==="pixel"?state.pixelPhoto:state.photo)||avatars[state.npc];
}
function refreshDockFace(){for(const sel of ["#dockFace","#hudFace","#zoomFace"]){const d=$(sel);if(d){d.src=reactionImage();d.dataset.emotion=faceEmotion;d.alt=faceEmotion==="neutral"?displayName():L(...MOODS[faceEmotion]);}}}
function drawFaceEmotion(force=false){
 const mood=faceEmotion,img=$("#effigyFace"),canvas=$("#faceReaction");if(mood==="neutral"||!img.complete||!img.naturalWidth||(!force&&!state.photo&&spriteMode[mood]))return;
 try{
  const g=canvas.getContext("2d",{willReadFrequently:true}),N=canvas.width;
  g.clearRect(0,0,N,N);g.drawImage(img,0,0,N,N);
  const src=state.photo?[[state.photoCenterX-state.photoEyeSpacing/2,state.photoEyeY],[state.photoCenterX+state.photoEyeSpacing/2,state.photoEyeY],state.photoCenterX,state.photoMouthY]:LANDMARKS[state.npc]||[[.36,.44],[.64,.44],.5,.70];
  const [[lx,ly],[rx,ry],mx,my]=src,eyes=[[lx*N,ly*N],[rx*N,ry*N]],mouth=[mx*N,my*N];
  const unit=Math.abs(rx-lx)*N/2,eyeW=unit*.78,eyeH=unit*.58,mouthW=unit*1.14;
  // Sample nearby skin tones so the cartoon overlays blend into the image.
  function color(x,y){const cx=Math.max(0,Math.min(N-1,Math.round(x))),cy=Math.max(0,Math.min(N-1,Math.round(y))),p=g.getImageData(cx,cy,1,1).data;return [p[0],p[1],p[2]]}
  function patch(x,y,w,h,skin){g.save();g.translate(x,y);g.scale(w,h);const grad=g.createRadialGradient(0,0,.60,0,0,1);grad.addColorStop(0,`rgb(${skin.join(",")})`);grad.addColorStop(1,`rgba(${skin.join(",")},0)`);g.fillStyle=grad;g.beginPath();g.arc(0,0,1,0,Math.PI*2);g.fill();g.restore()}
  const ink="#3c2525",white="#fff7e8";
  function stroke(points,width=4,col=ink){g.beginPath();g.moveTo(...points[0]);for(let i=1;i<points.length;i++)g.lineTo(...points[i]);g.lineCap="round";g.lineJoin="round";g.lineWidth=width;g.strokeStyle=col;g.stroke()}
  function ell(x,y,w,h,fill,outline=ink,lw=3){g.beginPath();g.ellipse(x,y,w,h,0,0,Math.PI*2);g.fillStyle=fill;g.fill();if(outline){g.strokeStyle=outline;g.lineWidth=lw;g.stroke()}}
  function arc(x,y,w,h,from,to,col=ink,lw=5){g.beginPath();g.ellipse(x,y,w,h,0,from,to);g.lineCap="round";g.strokeStyle=col;g.lineWidth=lw;g.stroke()}
  for(let i=0;i<2;i++){
   const [x,y]=eyes[i],side=i===0?1:-1,skin=color(x,y+eyeH*1.35);
   patch(x,y,eyeW*1.45,eyeH*1.65,skin);
   if(mood==="pain"||mood==="heavy"||mood==="angry"||(mood==="light"&&i===0)){
    // squeezed, asymmetric cartoon eyes with tense eyebrows
    stroke([[x-side*eyeW*.9,y-eyeH*.50],[x+side*eyeW*.55,y],[x-side*eyeW*.9,y+eyeH*.50]],5);
    stroke([[x-eyeW*.85,y-eyeH*1.05-side*4],[x+eyeW*.85,y-eyeH*.64+side*4]],6);
   }else if(mood==="shock"){
    ell(x,y,eyeW*.9,eyeH*1.15,white);ell(x+side*eyeW*.1,y+eyeH*.1,eyeW*.22,eyeH*.36,ink,null);ell(x+side*eyeW*.1-2,y-2,2,2,white,null);
    arc(x,y-eyeH*.94,eyeW*.8,eyeH*.54,Math.PI*1.1,Math.PI*1.9,ink,4);
   }else if(mood==="dizzy"||mood==="ko"){
    ell(x,y,eyeW*.8,eyeH*.85,white);stroke([[x-eyeW*.46,y-eyeH*.48],[x+eyeW*.46,y+eyeH*.48]],4);stroke([[x+eyeW*.46,y-eyeH*.48],[x-eyeW*.46,y+eyeH*.48]],4);
   }else{
    ell(x,y,eyeW*.86,eyeH*.48,white);ell(x,y+eyeH*.17,eyeW*.22,eyeH*.25,ink,null);stroke([[x-eyeW*.9,y-eyeH*.27],[x+eyeW*.9,y+eyeH*.1]],5);
   }
  }
  const [x,y]=mouth,skin=color(x-mouthW*1.03,y-mouthW*.24);
  patch(x,y,mouthW*1.45,mouthW*.82,skin);
  if(mood==="pain"||mood==="angry"){
   g.save();g.translate(x,y);g.rotate(mood==="pain"?-.09:.06);g.fillStyle="#fff8de";g.strokeStyle=ink;g.lineWidth=4;g.beginPath();if(g.roundRect)g.roundRect(-mouthW*.82,-mouthW*.29,mouthW*1.64,mouthW*.58,7);else g.rect(-mouthW*.82,-mouthW*.29,mouthW*1.64,mouthW*.58);g.fill();g.stroke();stroke([[-mouthW*.75,0],[mouthW*.75,0]],2.5);for(let i=-2;i<=2;i++)stroke([[i*mouthW*.28,-mouthW*.22],[i*mouthW*.28,mouthW*.22]],1.5);g.restore();
  }else if(mood==="shock"||mood==="heavy"||mood==="ko"){const width=mood==="heavy"?mouthW*.76:mouthW*.43;ell(x,y,width,mouthW*.62,"#572e31");ell(x,y+mouthW*.34,width*.60,mouthW*.15,"#e89b97",null);if(mood==="heavy")ell(x,y-mouthW*.35,width*.63,mouthW*.13,white,null);}
  else if(mood==="dizzy"){g.beginPath();g.moveTo(x-mouthW*.74,y+4);g.bezierCurveTo(x-mouthW*.25,y-17,x+mouthW*.15,y+18,x+mouthW*.74,y-7);g.strokeStyle=ink;g.lineWidth=5;g.lineCap="round";g.stroke();}
  else{arc(x,y+mouthW*.31,mouthW*.68,mouthW*.42,Math.PI*1.05,Math.PI*1.95,ink,5)}
  if(mood==="pain"||mood==="heavy"||mood==="tired"||mood==="light"){const [sx,sy]=eyes[1];g.save();g.translate(sx+eyeW*1.32,sy+eyeH*.2);g.rotate(.25);g.beginPath();g.moveTo(0,-10);g.quadraticCurveTo(-13,10,0,13);g.quadraticCurveTo(13,10,0,-10);g.fillStyle="#91dcf5";g.fill();g.strokeStyle="#356f9c";g.lineWidth=2;g.stroke();g.restore()}
  if(mood==="ko"){for(const [sx,sy,sz] of [[N*.24,N*.18,N*.05],[N*.50,N*.11,N*.065],[N*.76,N*.18,N*.05]]){g.beginPath();for(let i=0;i<10;i++){const r=i%2?sz*.45:sz,a=-Math.PI/2+i*Math.PI/5;const xx=sx+Math.cos(a)*r,yy=sy+Math.sin(a)*r;i?g.lineTo(xx,yy):g.moveTo(xx,yy)}g.closePath();g.fillStyle="#ffdb65";g.fill();g.strokeStyle="#845520";g.lineWidth=2;g.stroke()}}
  canvas.hidden=false;refreshDockFace();
 }catch{canvas.hidden=true}
}
const LANDMARKS=[
 [[.38,.46],[.65,.46],.51,.73],[[.36,.47],[.63,.47],.49,.69],
 [[.36,.50],[.64,.50],.51,.68],[[.38,.41],[.65,.41],.52,.70],
 [[.30,.60],[.61,.52],.50,.75],[[.37,.43],[.61,.41],.52,.57],
 [[.38,.45],[.65,.42],.53,.61],[[.43,.45],[.67,.43],.57,.67],
 [[.36,.46],[.63,.45],.53,.67],[[.38,.43],[.69,.39],.63,.68],
 [[.32,.33],[.55,.29],.46,.54],[[.41,.36],[.64,.35],.50,.71],
 [[.42,.52],[.72,.47],.62,.67],[[.36,.47],[.68,.46],.60,.66],
 [[.35,.53],[.61,.53],.48,.77],[[.41,.49],[.66,.47],.55,.69]
];
function hitSeverity(damage,crit,ultimate){
 const ratio=state.hp/state.maxHp,impact=damage/state.maxHp;
 if(ultimate||ratio<=.18||impact>=.26||damage>=145||crit&&(impact>=.13||damage>=95))return "heavy";
 if(crit||impact>=.12||damage>=75||ratio<=.43)return "pain";
 return "light";
}
function triggerReaction(damage,crit,ultimate){
 const epoch=++reactionEpoch,ratio=state.hp/state.maxHp,severity=hitSeverity(damage,crit,ultimate);
 setFaceEmotion(severity);
 const next=ratio===0?"ko":ratio<=.18?"tired":ultimate||crit?"dizzy":state.hits%3===0?"shock":state.hits%3===1?"angry":"dizzy";
 setTimeout(()=>{if(epoch===reactionEpoch&&state.phase===2)setFaceEmotion(next)},350);
 if(ratio>0)setTimeout(()=>{if(epoch===reactionEpoch&&state.phase===2)setFaceEmotion(ratio<=.18?"tired":"neutral")},1350);
}
$("#effigyFace").addEventListener("load",()=>drawFaceEmotion());$("#emotionSprite").addEventListener("error",()=>{$("#emotionSprite").hidden=true;drawFaceEmotion(true)});

function progress(){
 $("#progress").innerHTML=PHASES.map((p,i)=>`<div class="phase ${i===state.phase?"current":i<state.phase||state.finished?"done":""}" ${i===state.phase?'aria-current="step"':""}><span class="number">${i<state.phase||state.finished?"✓":i+1}</span><span class="phase-label">${esc(L(p[0],p[1]))}</span></div>`).join("");
 // The progress grid fits all eight steps; never auto-scroll it sideways.
}
function meter(){
 const battle=state.phase>=2,hp=state.phase>=1?(battle?state.hp:state.maxHp):0,pct=Math.max(0,Math.min(100,hp/state.maxHp*100));
 $("#staminaText").textContent=state.stamina+" / 100";$("#staminaBar").style.width=state.stamina+"%";
 const character=currentHitter(),label=L(character.n+" · Stamina",(character.id==="mei"?"阿美":character.z)+"體力");
 const sm=$("#staminaMeter");sm.setAttribute("aria-valuenow",state.stamina);sm.setAttribute("aria-label",label);
 $("#hitterStaminaLabel").textContent=label;const portrait=$("#hitterHudFace"),portraitSrc=hitterPortrait();if(portrait.getAttribute("src")!==portraitSrc)portrait.src=portraitSrc;
 $("#hpLabel").textContent=L("VILLAIN HP","小人生命");$("#hpText").textContent=state.phase>=1?hp+" / "+state.maxHp:"—";
 $("#healthBar").style.width=pct+"%";$("#healthTrail").style.width=pct+"%";
 const hm=$("#healthMeter");hm.dataset.low=String(pct<=25&&state.phase===2);hm.setAttribute("aria-valuemax",state.maxHp);hm.setAttribute("aria-valuenow",hp);hm.setAttribute("aria-label",L("Villain health","小人生命"));
 $("#hudName").textContent=state.phase>=1?displayName():"";$("#hudTurnLabel").textContent=L("TURN","回合");$("#hudTurnNum").textContent=String(state.turn).padStart(2,"0");
 $("#chargeText").textContent=state.charge+"/3";$("#charges").innerHTML=Array.from({length:3},(_,i)=>'<i class="'+(i<state.charge?"full":"")+'"></i>').join("");
 $("#best").innerHTML="✦ "+L(...strings.completed)+" <b>"+completed+"</b>";
 $("#roundPill").innerHTML='<i></i> '+(state.phase===2?L("TURN ","回合 ")+state.turn:state.finished?L("COMPLETE","完成"):L("RITUAL READY","儀式準備"));
}
const scenes=[
 ["Invite the deities","請神","A little luck goes a long way.","請神庇佑，好運常來。","Light the incense and leave your troubles behind.","點起一炷香，放下心中煩惱。"],
 ["Reveal the villain","揭露小人","Choose a paper effigy.","挑選一張小人紙紮。","Pick a mischievous face or bring your own photo.","選擇小人樣貌，或匯入自己的相片。"],
 ["Banishing bad luck","打走霉運","Choose your chant, tool, and move.","選擇咒語、法器與招式。","Let the symbolic ritual begin!","打走霉運，好運來！"],
 ["Feed the white tiger","祭白虎","Appease the guardian of the ritual.","祭白虎，化解是非。","An offering helps keep misfortune away.","供奉白虎，驅走霉運。"],
 ["Dissolve misfortune","化解霉運","Release the paper’s bad luck.","把霉運化解。","Let yesterday’s troubles flow away.","讓昨日煩惱隨水而去。"],
 ["Pray for blessings","祈福","Welcome good luck and peace.","迎來平安與福氣。","Now make space for something good.","迎接福氣與平安。"],
 ["Burn the offerings","燒衣謝神","Give thanks to the deities.","答謝神明。","A little gratitude completes the circle.","以紙錢答謝神明。"],
 ["Seek a final sign","擲筊","Cast the divination blocks.","擲筊問神。","Let the final sign guide the ritual to a close.","擲筊求得吉兆，完成儀式。"]
];
// Choreographed 2D combat actor, independently positioned held tool and scene effects.
// Seated fighters use a single anchored cell size across every pose.
// Sprite sheets include their small stool; movement happens in the artwork,
// not by translating the entire character or changing its proportions.
const GENTLE_FRAMES={idle:0,welcome:1,pray:2,offer:3,victory:11};
const COMBAT_POSES=new Set(["wind","swing","follow","overhead","slam","sweep"]);
const POSES=Object.fromEntries([...Object.keys(GENTLE_FRAMES),...COMBAT_POSES].map(p=>[p,true]));
const HITTER_POSES={
 lin:{wind:[5,20,26,-74,1],swing:[7,79,73,64,1],follow:[6,81,48,64,1],overhead:[8,29,7,-62,1],slam:[9,72,74,64,1],sweep:[10,91,78,64,1]},
 wong:{wind:[5,20,31,-74,1],swing:[7,78,81,64,1],follow:[6,83,56,64,1],overhead:[8,28,10,-62,1],slam:[9,71,73,64,1],sweep:[10,91,84,64,1]},
 chan:{wind:[5,17,24,-74,1],swing:[7,79,82,64,1],follow:[6,84,58,64,1],overhead:[8,32,11,-62,1],slam:[9,75,76,64,1],sweep:[10,88,79,64,1]},
 mei:{wind:[5,29,27,-74,1],swing:[7,83,76,64,1],follow:[6,76,54,64,1],overhead:[8,36,11,-62,1],slam:[9,72,74,64,1],sweep:[10,88,82,64,1]}
};
function poseFor(pose,i=state.hitter){
 const id=(HITTERS[i]||HITTERS[0]).id,config=HITTER_POSES[id][pose],asset=hitterAsset(i);
 if(pose==="idle"&&paperInView()&&hasTargetGaze(i))return [targetGazeFrame(i),50,60,0,1];
 return config?["hitter-"+asset+"-"+config[0],...config.slice(1)]:["hitter-"+asset+"-"+(GENTLE_FRAMES[pose]??0),50,60,0,1];
}
const moveArt=i=>"action/"+poseFor(["swing","wind","overhead","sweep","victory"][i]||"idle")[0]+".webp";
let activeAim=null;
function seatedToolAngle(pose,x,y,angle,actor){
 if(!activeAim||!["swing","slam","sweep","follow"].includes(pose))return angle;
 const ar=actor.getBoundingClientRect(),sr=$("#arena").getBoundingClientRect();
 if(!ar.width||!ar.height||!sr.width||!sr.height)return angle;
 const dx=sr.left+sr.width*activeAim.x/100-(ar.left+ar.width*x/100),dy=sr.top+sr.height*activeAim.y/100-(ar.top+ar.height*y/100);
 return Math.max(-38,Math.min(145,Math.atan2(dy,dx)*180/Math.PI+45));
}
const CHOREO=[
 {wind:"wind",strike:"swing",follow:"follow",kind:"normal",windMs:150,quick:95,followMs:80,gap:90,recovery:180},
 {wind:"wind",strike:"swing",follow:"follow",kind:"combo",windMs:220,quick:92,followMs:95,gap:65,recovery:205},
 {wind:"overhead",strike:"slam",follow:"follow",kind:"overhead",windMs:480,quick:105,followMs:185,gap:120,recovery:300},
 {wind:"wind",strike:"sweep",follow:"sweep",kind:"sweep",windMs:370,quick:105,followMs:150,gap:105,recovery:280},
 {wind:"overhead",strike:"slam",follow:"follow",kind:"ultimate",windMs:850,quick:115,followMs:240,gap:140,recovery:400}
];
let combatEpoch=0,ritualEpoch=0;
const spriteCache=[],preloaded=new Set();
function preloadSprites(paths){
 if(typeof Image==="undefined")return;
 for(const path of paths){if(preloaded.has(path))continue;preloaded.add(path);const pic=new Image();pic.src=path;spriteCache.push(pic)}
}
function preloadHitter(i){preloadSprites([...Object.keys(POSES).map(p=>"action/"+poseFor(p,i)[0]+".webp"),hitterIdle(i),...(hasTargetGaze(i)?["action/"+targetGazeFrame(i)+".webp"]:[]),"action/cutin-"+hitterAsset(i)+".webp"])}
function selectHitter(i){
 if(state.phase!==0||state.busy||!Number.isInteger(i)||!HITTERS[i])return false;
 state.hitter=i;preloadHitter(i);render();tone();return true;
}
function preloadActions(){
 if(typeof Image==="undefined")return;
 preloadHitter(state.hitter);preloadSprites([...HITTERS.flatMap((_,i)=>[hitterIdle(i),hitterPortrait(i)]),"action/arena-traditional.webp","action/low-brick-stack.webp","action/paper-effigy.webp",...WEAPONS.map((_,i)=>weaponArt(i)),"action/ko-paper.webp",...RITUAL_ART,...ITEM_ART,...MOVE_ART])
}
function setGrannyPose(pose,armed=state.phase===2,weapon=state.weapon){
 if(state.phase!==2&&COMBAT_POSES.has(pose))pose="offer";
 const [frame,x,y,angle,scale=1]=poseFor(pose);
 const actor=$("#grannyActor"),sprite=$("#grannyPose");$("#arena").dataset.hitter=currentHitter().id;
 actor.dataset.pose=pose;actor.dataset.hitter=currentHitter().id;const fighting=state.phase===2&&COMBAT_POSES.has(pose);actor.dataset.mode=fighting?"fighting":"gentle";actor.classList.toggle("armed",armed&&fighting);
 actor.style.setProperty("--pose-scale",scale);actor.style.setProperty("--tool-size",(WEAPONS[weapon]?.size||34)+"%");actor.style.setProperty("--hand-x",x+"%");actor.style.setProperty("--hand-y",y+"%");actor.style.setProperty("--weapon-angle",seatedToolAngle(pose,x,y,angle,actor)+"deg");
 const src="action/"+frame+".webp";if(sprite.getAttribute("src")!==src)sprite.src=src;
 const tool=$("#heldWeapon"),asset=weaponArt(weapon);if(tool.getAttribute("src")!==asset)tool.src=asset;
 if(!$("#chantBubble").hidden&&$("#chantBubble").dataset.placement==="arena")positionChantBubble();
}
function showAction(move,total=0,n=0,ultimate=false){
 const HUD=$("#arenaAction");HUD.hidden=false;HUD.classList.toggle("ultimate",ultimate);$("#actionLabel").textContent=typeof move==="string"?move:nameOf(move);
 $("#comboLabel").textContent=total>1?(n?n+"/"+total+" "+L("HITS","連擊"):total+"× "+L("COMBO","連擊")):"";
}
// All cinema overlays are non-interactive; target placement and actor scale
// stay unchanged, and the paper receives the impact at its actual tap point.
function endSkillCinema(){
 const a=$("#arena");a.dataset.cinema="idle";a.dataset.cue="idle";
 for(const id of ["#skillBackdrop","#skillCutin","#skillImpact"])$(id).hidden=true;
 $("#skillImpact").classList.remove("active");$("#skillParticles").innerHTML="";
}
function beginSkillCinema(kind,move){
 endSkillCinema();if(kind==="normal")return;
 const a=$("#arena");a.dataset.cinema=kind;a.dataset.cue="wind";
 $("#skillBackdrop").hidden=false;
 if(kind==="ultimate"){
  $("#skillPortrait").src="action/cutin-"+hitterAsset()+".webp";
  $("#skillKicker").textContent=L("ULTIMATE","必殺技");$("#skillName").textContent=nameOf(move);
  $("#skillCutin").hidden=false;
 }
}
function skillWind(kind,i){
 if(kind==="normal")return;
 const a=$("#arena");a.dataset.cue="wind";
 if(i>0)$("#skillCutin").hidden=true;
}
function skillContact(kind,i){
 if(kind==="normal")return;
 const a=$("#arena"),fx=$("#skillImpact");a.dataset.cue="impact";a.dataset.cineHit=String(i+1);
 $("#skillCutin").hidden=true;
 fx.hidden=false;fx.classList.remove("active");
 const count={combo:10,overhead:16,sweep:18,ultimate:24}[kind]||10;
 $("#skillParticles").innerHTML=Array.from({length:count},(_,n)=>{
  const angle=n*2.399963+i*.4,distance=42+(n%5)*12;
  return `<i style="--px:${Math.round(50+Math.cos(angle)*distance)}%;--py:${Math.round(50+Math.sin(angle)*distance*.75)}%;--spin:${n*49}deg;--delay:${n%4*14}ms;--bit:${4+n%4*2}px"></i>`
 }).join("");
 void fx.offsetWidth;fx.classList.add("active");
}
const CHANT_BUBBLE_MS=1800;
let chantBubbleEpoch=0,chantBubbleTimer=null;
// Protect the actor's full visual footprint (including attack travel), HUD
// and target. When there is not enough room, use the separate comic lane.
function chooseChantPlacement(stage,actor,hud,target,viewport,aim=0,actorWidth=0,actorLeft=0){
 if(viewport<=760||!stage.width||stage.width<620||!Number.isFinite(actor.right)||!Number.isFinite(hud.bottom)||!Number.isFinite(target.top))return null;
 const predicted=stage.left+actorLeft+actorWidth*(1+Math.max(0,.25+aim/100))+24;
 const left=Math.ceil(Math.max(stage.left+stage.width*.57,actor.right+24,predicted));
 const top=Math.ceil(Math.max(stage.top+stage.height*.17,hud.bottom+10));
 const right=stage.right-14,bottom=target.top-12,width=right-left;
 if(width<230||bottom-top<95)return null;
 return {left:left-stage.left,top:top-stage.top,width,bottom:bottom-stage.top};
}
function positionChantBubble(){
 $("#chantBubble").dataset.placement="rail";$("#chantRail").dataset.placement="rail";
}
function updateChantRail(){
 $("#chantRailHint").textContent=state.phase!==2?$("#grannySpeech").textContent:L("Tap the paper effigy to strike","直接點擊紙小人出招")+(state.hits?L(" · "+state.hits+" hits · "+state.totalDamage+" damage"," · "+state.hits+" 次攻擊 · "+state.totalDamage+" 傷害"):"");
 $("#chantRailHint").hidden=!$("#chantBubble").hidden;
}
window.addEventListener?.("resize",()=>{if(!$("#chantBubble").hidden)positionChantBubble()});
function clearChantBubble(){
 ++chantBubbleEpoch;
 if(chantBubbleTimer!=null)clearTimeout(chantBubbleTimer);
 chantBubbleTimer=null;$("#chantBubble").hidden=true;$("#chantRail").dataset.placement="rail";updateChantRail();
}
function showChantBubble(ch,firstContact=false){
 const bubble=$("#chantBubble"),text=nameOf(ch),split=text.search(/[，,；;]/);
 const opening=split>=0?text.slice(0,split+1):"",punchline=split>=0?text.slice(split+1).trim():text;
 $("#chantBubbleOpening").textContent=opening;$("#chantBubbleOpening").hidden=!opening;
 $("#chantBubblePunchline").textContent=punchline;
 bubble.classList.toggle("long",text.length>(lang==="zh"?28:55));
 if(bubble.hidden||firstContact){bubble.hidden=false;positionChantBubble();updateChantRail();bubble.classList.remove("shouting");void bubble.offsetWidth;bubble.classList.add("shouting")}
 const token=++chantBubbleEpoch;if(chantBubbleTimer!=null)clearTimeout(chantBubbleTimer);
 chantBubbleTimer=setTimeout(()=>{if(token===chantBubbleEpoch){bubble.hidden=true;chantBubbleTimer=null;$("#chantRail").dataset.placement="rail";updateChantRail()}},CHANT_BUBBLE_MS);
}
function resetStageAction(){
 endSkillCinema();const arena=$("#arena");arena.dataset.action="idle";arena.dataset.ritual="idle";arena.dataset.ko="idle";resetAim();clearChantBubble();
 $("#arenaAction").hidden=true;$("#koBanner").hidden=true;$("#koPaper").hidden=true;$("#koResult").hidden=true;$("#koDebris").hidden=true;$("#koDebris").innerHTML="";$("#effigy").classList.remove("ko-folding","defeat");
 for(const id of ["#strikeTrail","#impactStar","#shockwave","#ritualFX"])$(id).classList.remove("active");
 $("#ritualVisual").dataset.act="idle";$("#ritualOffering").hidden=true;setGrannyPose(state.finished?"victory":"idle",state.phase===2&&!state.finished);
}
function showRitualProp(id){
 const el=$("#ritualVisual");el.hidden=id==null;el.dataset.prop=String(id);el.dataset.encounter=String(state.phase===3&&state.hp>0);if(id!=null)$("#ritualProp").src=RITUAL_ART[id];$("#ritualProp").hidden=id===6;$("#divinationPair").hidden=id!==6;if(id===6)showCupFaces(state.divinationFaces||["convex","flat"]);$("#ritualOffering").hidden=true;
}
function showCupFaces(faces){
 $("#cupA").dataset.face=faces[0];$("#cupB").dataset.face=faces[1];
}
function rollDivination(random=Math.random){
 const faces=[random()<.5?"flat":"convex",random()<.5?"flat":"convex"];
 return {faces,result:faces[0]!==faces[1]?"yes":faces[0]==="flat"?"laugh":"no"};
}
function divinationMessage(r){
 return r==="yes"?L("聖筊 · One flat, one convex — consent.","聖筊 · 一平一凸，表示允許。"):r==="no"?L("陰筊 · Both convex — no consent.","陰筊 · 兩凸面向上，表示不允許。"):r==="laugh"?L("笑筊 · Both flat — ask again.","笑筊 · 兩平面向上，可重新請示。"):L("Ask a question, then toss both blocks.","誠心請示，再擲出一對筊杯。");
}
function castDivination(){
 if(state.phase!==7||state.busy||state.finished)return;
 const roll=rollDivination();showCupFaces(roll.faces);
 performRitual("cast",()=>{
  state.divinationFaces=roll.faces;state.divination=roll.result;
  showCupFaces(roll.faces);$("#grannySpeech").textContent=divinationMessage(roll.result);updateChantRail();
  addLog(roll.result==="yes"?"聖筊 · One flat, one convex.":roll.result==="no"?"陰筊 · Both convex.":"笑筊 · Both flat.",divinationMessage(roll.result));
  renderPanel();
 },1050);
}
function setParticleFX(color="#ffe396"){
 const el=$("#ritualFX");el.style.setProperty("--spark",color);el.innerHTML=Array.from({length:18},(_,i)=>`<i style="--dx:${Math.round(Math.cos(i*.349)*100)}px;--dy:${Math.round(Math.sin(i*.349)*80)}px"></i>`).join("");
 el.classList.remove("active");void el.offsetWidth;el.classList.add("active");
}
function ensureArenaVisible(){/* Every stage is already in the viewport. */}
function performRitual(kind,done,hold=650){
 if(state.busy)return;state.busy=true;const epoch=++ritualEpoch;$("#control").setAttribute("aria-busy","true");$("#arena").dataset.ritual=kind;
 const prop=$("#ritualVisual");prop.dataset.act="active";if(kind==="feed")$("#ritualOffering").hidden=false;
 setGrannyPose(kind==="cast"?"offer":kind==="bless"||kind==="invite"?"pray":"welcome",false);
 ensureArenaVisible();tone("tap");
 setTimeout(()=>{if(epoch!==ritualEpoch)return;setGrannyPose(kind==="cast"||kind==="dissolve"||kind==="feed"||kind==="burn"?"offer":kind==="bless"?"pray":"welcome",false);setParticleFX(kind==="dissolve"?"#7dd8fa":kind==="burn"?"#ff9c42":"#ffe396");if(kind!=="cast")tone("win")},170);
 if(kind==="cast"){setTimeout(()=>{if(epoch===ritualEpoch)tone("cup")},590);setTimeout(()=>{if(epoch===ritualEpoch&&!fxBuffers.cups&&audioCtx)tone("cup")},720)}
 setTimeout(()=>{if(epoch!==ritualEpoch)return;state.busy=false;$("#control").setAttribute("aria-busy","false");resetStageAction();done()},hold);
}
function scene(){let p=scenes[state.phase];$("#arenaKicker").textContent=L("CEREMONY · PHASE ","儀式 · 階段 ")+(state.phase+1);$("#arenaTitle").textContent=state.finished?L("Good fortune awaits","福氣臨門"):L(p[0],p[1]);$("#arenaSub").textContent=L(p[2],p[3]);$("#grannyLabel").textContent=hitterName();$("#chantRail").hidden=state.phase<2;$("#grannySpeech").textContent=state.finished?L("May your days be peaceful and bright.","祝你平安順利，福氣滿滿。"):L(p[4],p[5]);$("#scenePhase").textContent=String(state.phase+1).padStart(2,"0")+" / 08";
 $("#paperSpace").hidden=!(state.phase===1||state.phase===2||state.phase===3);$("#effigy").classList.remove("defeat");if(state.phase===3&&state.hp===0)$("#paperSpace").hidden=true;if(state.phase===7&&!state.finished&&state.divination)$("#grannySpeech").textContent=divinationMessage(state.divination);showRitualProp(state.phase===0?0:state.phase===3?1:state.phase===4?3:state.phase===5?4:state.phase===6?5:state.phase===7?(state.finished?7:6):null);resetStageAction();updatePaper()}
const panelHeader=(k,t,d)=>`<div class="panel-header"><div class="eyebrow">${esc(k)}</div><h2>${esc(t)}</h2><p>${esc(d)}</p></div>`;
const primary=(action,label,disabled=false)=>`<button class="primary" data-act="${action}" ${disabled?"disabled":""}>${label}</button>`;
const checkRow=(icon,title,desc)=>`<div class="check-row"><span class="check-icon">${icon}</span><div><strong>${title}</strong><small>${desc}</small></div></div>`;
// The combat deck is a single screen, not a scrollable equipment panel.
// On a compact viewport the same choices open as small, focused pickers.
const DECK_LABELS={weapons:["Tools","法器"],moves:["Skills","招式"],chants:["Chants","口訣"],items:["Items","道具"]};
const deckLabel=kind=>L(...DECK_LABELS[kind]);
const deckOff=()=>state.phase!==2||state.busy||state.hp<=0;
function deckTile(v,i,kind,selected=false,disabled=false,full=false){
 const isWeapon=kind==="weapons",isMove=kind==="moves";
 const act=isWeapon?"weapon":isMove?"move":"item";
 const src=isWeapon?weaponArt(i):isMove?moveArt(i):ITEM_ART[i];
 const ultimate=isMove&&v.ultimate;
 const stat=isWeapon?(v.taps?v.taps+"× "+v.mult:v.mult+"×"):isMove?(ultimate?state.charge+"/3":v.mult+"×"+(v.hits>1?" · "+v.hits+L(" hit","連"):"")):[L("+45 STA","+45 體"),"+50%",L("+1 charge","+1 氣"),L("+20 · +1","+20 · +1")][i];
 const label=nameOf(v),description=L(v.desc,v.zh),count=kind==="items"?state.items[i]:null;
 return `<button type="button" class="deck-tile ${selected?"selected":""} ${ultimate?"ultimate-tile":""} ${ultimate&&state.charge===3?"charged":""}" data-act="${act}" data-i="${i}" ${disabled||deckOff()?"disabled":""} ${kind!=="items"?`aria-pressed="${selected}"`:""} title="${esc(label+" · "+description)}" aria-label="${esc(label+" · "+description+(count!=null?" · "+count:""))}"><span class="deck-tile-art">${art(src,"deck-art")}${count!=null?`<b class="item-count">${count}</b>`:""}</span><strong>${esc(label)}</strong><small>${esc(full?description:stat)}</small></button>`;
}
function deckTiles(kind,filtered=false,full=false){
 if(kind==="weapons")return (filtered?filteredWeapons():WEAPONS.map((w,i)=>({w,i}))).map(({w,i})=>deckTile(w,i,kind,state.weapon===i,false,full)).join("");
 if(kind==="moves")return MOVES.map((m,i)=>deckTile(m,i,kind,state.move===i,m.ultimate&&state.charge<3,full)).join("");
 return ITEMS.map((item,i)=>deckTile(item,i,kind,false,state.items[i]<=0,full)).join("");
}
function quickPicker(kind,src,label,detail){
 return `<button type="button" class="quick-picker" data-act="picker" data-kind="${kind}" ${deckOff()?"disabled":""} aria-label="${esc(deckLabel(kind)+" · "+label)}" aria-haspopup="dialog">${art(src,"quick-art")}<span><small>${deckLabel(kind)}</small><b>${esc(label)}</b><small>${esc(detail)}</small></span><span class="picker-caret" aria-hidden="true">⌄</span></button>`;
}
function combatDeck(){
 const w=WEAPONS[state.weapon],m=MOVES[state.move],ch=allChants()[state.chant]||CHANTS[0],cost=attackCost();
 const attackDisabled=deckOff()||cost>state.stamina||m.ultimate&&state.charge<3;
 const attackLabel=state.hp===0?L("K.O.!","擊倒！"):state.busy?L("STRIKING…","攻擊中…"):cost>state.stamina?L("LOW STAMINA","體力不足"):m.ultimate&&state.charge<3?L("CHARGE NEEDED","必殺未集滿"):L("HIT!","打小人！");
 const zone=ch.zone?zoneLabel(ch.zone):L("Custom","自訂");
 return `<div class="combat-deck" aria-label="${L("Combat controls","戰鬥控制台")}">
   <div class="deck-tools deck-section"><div class="deck-heading"><h2>${deckLabel("weapons")}</h2><span class="deck-current" title="${esc(L(w.desc,w.zh))}">${esc(nameOf(w))} · ${esc(L(w.desc,w.zh))}</span></div><div class="deck-grid deck-weapons" role="group" aria-label="${L("Choose tool","選擇法器")}">${deckTiles("weapons")}</div></div>
   <div class="deck-tactics deck-section"><div class="deck-heading"><h2>${deckLabel("moves")}</h2><span class="deck-current" title="${esc(L(m.desc,m.zh))}">${esc(nameOf(m))}</span></div><div class="deck-grid deck-moves" role="group" aria-label="${L("Choose skill","選擇招式")}">${deckTiles("moves")}</div><div class="deck-heading deck-items-heading"><h2>${deckLabel("items")}</h2><span class="deck-current">${L("Tap to use","點擊即用")}</span></div><div class="deck-grid deck-items" role="group" aria-label="${L("Use item","使用道具")}">${deckTiles("items")}</div></div>
   <div class="deck-quick" role="group" aria-label="${L("Quick loadout","快捷配裝")}">
     ${quickPicker("weapons",weaponArt(state.weapon),nameOf(w),L(w.desc,w.zh))}
     ${quickPicker("moves",moveArt(state.move),nameOf(m),L(m.desc,m.zh))}
     ${quickPicker("items",ITEM_ART[0],L("Use","使用")+" ×"+state.items.reduce((a,b)=>a+b,0),L("Tap to use","點擊即用"))}
     <div class="mobile-chant-picker">${quickPicker("chants",RITUAL_ART[4],zone,L("Choose verse","選擇口訣"))}</div>
   </div>
   <div class="deck-action deck-section">
     <div class="deck-heading chant-heading"><h2>${deckLabel("chants")}</h2><button class="deck-textbtn" data-act="cycleChant" ${deckOff()?"disabled":""} title="${L("Next verse for this body part","換同部位下一句")}">${L("Next verse","換句")}</button></div>
     <button type="button" class="deck-chant" data-act="picker" data-kind="chants" aria-haspopup="dialog" title="${esc(nameOf(ch))}" aria-label="${esc(L("Choose chant","選擇口訣")+" · "+nameOf(ch))}" ${deckOff()?"disabled":""}><span class="chant-meta"><b>${esc(zone)}</b><span>${esc(L(ch.desc,ch.zh))}</span><span class="picker-caret" aria-hidden="true">⌄</span></span><strong>${esc(nameOf(ch))}</strong></button>
     <div class="deck-status"><span>${L("STA cost","耗體")} <b>${cost}</b></span><span class="${state.charge===3?"charge-ready":""}">${L("Charge","集氣")} <b>${state.charge}/3</b></span>${state.buff?`<span class="charge-ready">+50%</span>`:""}</div>
     <div class="deck-buttons"><button class="deck-rest" data-act="rest" ${deckOff()||state.stamina===100?"disabled":""} aria-label="${L("Rest, recover 35 stamina","休息，回復 35 體力")}">${art(ITEM_ART[0],"button-art")}<span>${L("Rest","休息")} <b>+35</b></span></button><button class="primary deck-hit ${m.ultimate&&state.charge===3?"deck-ultimate":""}" data-act="attack" ${attackDisabled?"disabled":""}>${art(m.ultimate?moveArt(4):weaponArt(state.weapon),"button-art")}<span>${attackLabel}</span></button></div>
     <div class="deck-utility"><button data-act="journal" ${state.busy?"disabled":""}>${L("Battle log","戰況紀錄")}</button><button class="mobile-next-verse" data-act="cycleChant" ${deckOff()?"disabled":""}>${L("Next verse","換句")}</button><span class="deck-keyhint">${L("Space: hit · 1–4: pick","空白鍵攻擊 · 1–4 選單")}</span><button data-act="reset" ${state.busy?"disabled":""}>${L("Restart","重啟儀式")}</button></div>
   </div>
 </div>`;
}
let activePicker=null,customPickerPage=0,weaponPickerPage=0;
function weaponPageSize(w=innerWidth,h=innerHeight){return w<=760||h<=550?6:14}
function pickerContent(kind){
 if(kind==="chants"){
  const current=allChants()[state.chant]||CHANTS[0];
  const filter=state.chantFilter==="all"?(current.zone||"custom"):state.chantFilter;
  const groups=[...Object.keys(ZONES),...(state.custom.length?["custom"]:[])];
  const allVerses=allChants().map((v,i)=>({v,i})).filter(({v})=>(v.zone||"custom")===filter),pages=Math.max(1,Math.ceil(allVerses.length/3));
  customPickerPage=Math.max(0,Math.min(pages-1,customPickerPage));const verses=filter==="custom"?allVerses.slice(customPickerPage*3,(customPickerPage+1)*3):allVerses;
  return `<div class="picker-heading"><span>${CHANTS.length} ${L("verses","句咒語")}</span><span>${L("Tap the effigy for automatic, matching chants.","點擊紙小人，自動配合部位口訣。")}</span></div><div class="zone-picker" role="group" aria-label="${L("Body part","部位")}">${groups.map(z=>`<button data-act="pickerZone" data-zone="${z}" class="${filter===z?"selected":""}" aria-pressed="${filter===z}">${z==="custom"?L("Custom","自訂"):zoneLabel(z)}</button>`).join("")}</div><div class="verse-picker">${verses.map(({v,i})=>`<button data-act="chant" data-i="${i}" class="${state.chant===i?"selected":""}" aria-pressed="${state.chant===i}"><strong>${esc(nameOf(v))}</strong><small>${esc(L(v.desc,v.zh))}</small></button>`).join("")||`<p class="note">${L("No custom chants yet.","尚未新增自訂咒語。")}</p>`}</div>${filter==="custom"&&pages>1?dialogPager("customPickerPage",customPickerPage,pages):""}`;
 }
 const filters=kind==="weapons"?`<div class="picker-filters" role="group" aria-label="${L("Filter tools","法器分類")}">${weaponFilters.map(([id,en,zh])=>`<button data-act="weaponFilter" data-filter="${id}" class="${state.weaponFilter===id?"selected":""}" aria-pressed="${state.weaponFilter===id}">${L(en,zh)}</button>`).join("")}</div>`:"";
 let tiles=deckTiles(kind,kind==="weapons",true),pages="";
 if(kind==="weapons"&&activePicker==="weapons"){
  const entries=filteredWeapons(),size=weaponPageSize(),count=Math.max(1,Math.ceil(entries.length/size));
  weaponPickerPage=Math.max(0,Math.min(count-1,weaponPickerPage));
  tiles=entries.slice(weaponPickerPage*size,(weaponPickerPage+1)*size).map(({w,i})=>deckTile(w,i,"weapons",state.weapon===i,false,true)).join("");
  if(count>1)pages=dialogPager("weaponPickerPage",weaponPickerPage,count);
 }
 return `${filters}<div class="deck-grid picker-grid picker-${kind}">${tiles}</div>${pages}<p class="picker-note">${kind==="items"?L("Tap an item to use it immediately.","點擊道具即時使用。"):L("Tap a choice to equip it and return to the arena.","點選後即時裝備，返回戰鬥。")}</p>`;
}
function openPicker(kind){
 if(state.phase!==2||deckOff()||!DECK_LABELS[kind])return false;
 if(kind==="chants"&&activePicker!==kind){state.chantFilter=(allChants()[state.chant]||CHANTS[0]).zone||"custom";customPickerPage=state.chantFilter==="custom"?Math.floor((state.chant-CHANTS.length)/3):0;}
 if(kind==="weapons"&&activePicker!==kind){const index=filteredWeapons().findIndex(x=>x.i===state.weapon);weaponPickerPage=Math.floor(Math.max(0,index)/weaponPageSize())}activePicker=kind;state.tab=kind;
 const dlg=$("#modal");dlg.dataset.picker=kind;
 $("#modalTitle").textContent=deckLabel(kind);$("#modalBody").innerHTML=pickerContent(kind);if(!dlg.open)dlg.showModal();return true;
}
function closePicker(){
 const dlg=$("#modal");const old=activePicker;activePicker=null;delete dlg.dataset.picker;if(dlg.open)dlg.close();return old;
}
function focusDeckChoice(act,i,kind){
 const first=i==null?null:$(`#control [data-act="${act}"][data-i="${i}"]`);
 const fallback=$(`#control [data-act="picker"][data-kind="${kind}"]`);
 if(first?.offsetParent&&!first.disabled)first.focus?.({preventScroll:true});else if(fallback?.offsetParent)fallback.focus?.({preventScroll:true});
}
function cycleChant(){
 if(state.phase!==2||deckOff())return false;
 const all=allChants(),zone=all[state.chant]?.zone||"custom",ids=all.map((v,i)=>(v.zone||"custom")===zone?i:-1).filter(i=>i>=0);
 if(!ids.length)return false;state.chant=ids[(ids.indexOf(state.chant)+1)%ids.length];state.chantFilter=zone;renderPanel();tone();$("#control [data-act=cycleChant]")?.focus?.({preventScroll:true});return true;
}
function dialogPager(action,page,count){
 return `<div class="dialog-pager"><button type="button" data-act="${action}" data-i="${page-1}" ${page===0?"disabled":""} aria-label="${L("Previous page","上一頁")}">‹</button><b>${page+1}/${count}</b><button type="button" data-act="${action}" data-i="${page+1}" ${page+1===count?"disabled":""} aria-label="${L("Next page","下一頁")}">›</button></div>`;
}
function openJournal(requested=0){
 const dlg=$("#modal");activePicker=null;dlg.dataset.picker="journal";$("#modalTitle").textContent=L("Ritual journal","儀式紀錄");
 const size=innerHeight<500?3:5,count=Math.max(1,Math.ceil(state.logs.length/size)),page=Math.max(0,Math.min(count-1,Number(requested)||0));
 $("#modalBody").innerHTML=`<div class="journal-summary"><b>${state.hits} ${L("hits","連擊")}</b><b>${state.totalDamage} ${L("damage","總傷害")}</b><b>${state.turn} ${L("turn","回合")}</b></div><div class="journal-list">${state.logs.slice(page*size,(page+1)*size).map((x,i)=>`<div class="entry"><time>${String(state.logs.length-page*size-i).padStart(2,"0")}</time><span>${esc(L(x.en,x.zh))}</span></div>`).join("")}</div>${dialogPager("journalPage",page,count)}<button class="primary" data-act="close">${L("Return","返回")}</button>`;
 if(!dlg.open)dlg.showModal();
}
function hitterGallery(){
 return `<div class="subheading hitter-heading">${L("CHOOSE YOUR HITTER","選擇打小人高手")} <small>${HITTERS.length} ${L("characters","位打手")}</small></div><div class="hitter-roster" role="group" aria-label="${L("Select hitter","選擇打手")}">${HITTERS.map((h,i)=>`<button class="hitter-card ${state.hitter===i?"selected":""}" data-act="hitter" data-i="${i}" ${state.busy?"disabled":""} aria-pressed="${state.hitter===i}"><span class="hitter-art"><img src="${hitterIdle(i)}" alt="" draggable="false"></span><strong>${esc(nameOf(h))}</strong><small>${esc(L(h.desc,h.zh))}</small></button>`).join("")}</div>`;
}
// A finite, paginated gallery never needs an inner or page scrollbar.
function rosterPageSize(w=innerWidth,h=innerHeight){return h<520||(w<=760&&h<740)?4:8}
function rosterPageData(w=innerWidth,h=innerHeight){
 const size=rosterPageSize(w,h),all=NPCS.map((n,i)=>({n,i})).filter(({n})=>state.rosterFilter==="all"||n.gender===state.rosterFilter);
 const count=Math.max(1,Math.ceil(all.length/size)),page=Math.max(0,Math.min(count-1,state.rosterPage||0));
 return {count,page,size,visible:all.slice(page*size,(page+1)*size)};
}
function galleryContent(){
 const {count,page,size,visible}=rosterPageData();state.rosterPage=page;
 return `<div class="gallery-toolbar"><div class="roster-filter" role="group" aria-label="${L("Filter gallery","篩選樣貌")}">${[["all",L("All","全部"),16],["m",L("Male","男"),8],["f",L("Female","女"),8]].map(([f,label,num])=>`<button data-act="filter" data-filter="${f}" class="${state.rosterFilter===f?"selected":""}" aria-pressed="${state.rosterFilter===f}">${label} <small>${num}</small></button>`).join("")}</div><div class="gallery-pager" aria-label="${L("Gallery page","樣貌頁數")}"><button data-act="rosterPage" data-i="${page-1}" ${page===0?"disabled":""} aria-label="${L("Previous page","上一頁")}">‹</button><b>${page+1}/${count}</b><button data-act="rosterPage" data-i="${page+1}" ${page+1===count?"disabled":""} aria-label="${L("Next page","下一頁")}">›</button></div></div>
 <div class="faces gallery-page" data-count="${size}">${visible.map(({n,i})=>`<button class="face-card ${!state.photo&&state.npc===i?"selected":""}" data-act="face" data-i="${i}" aria-pressed="${!state.photo&&state.npc===i}"><img src="${avatars[i]}" alt="" loading="eager"><span>${esc(nameOf(n))}</span></button>`).join("")}</div>`;
}
function openFaceGallery(){
 const dlg=$("#modal");activePicker=null;dlg.dataset.picker="faces";
 $("#modalTitle").textContent=L("Choose a villain","選擇小人樣貌");
 $("#modalBody").innerHTML=galleryContent();if(!dlg.open)dlg.showModal();
}
function configurationSummary(){
 return `<div class="selected-effigy"><img src="${state.photo?(state.photoStyle==="pixel"?state.pixelPhoto:state.photo):avatars[state.npc]}" alt=""><div><small>${L("Selected villain","已選小人")}</small><strong>${esc(displayName())}</strong></div><button data-act="setupOptions" class="setup-option">${L("Name / chants","名稱／口訣")}${state.custom.length?" ("+state.custom.length+")":""}</button>${state.photo?`<button data-act="photoOptions" class="setup-option">${L("Photo settings","相片設定")}</button>`:""}</div>`;
}
let customPage=0;
function setupDialog(kind){
 const dlg=$("#modal");activePicker=null;dlg.dataset.picker=kind;
 if(kind==="photoOptions"){
  if(!state.photo)return;
  $("#modalTitle").textContent=L("Photo settings","相片設定");
  $("#modalBody").innerHTML=`<div class="setup-dialog"><div class="photo-style"><button class="${state.photoStyle==="clay"?"selected":""}" data-act="photoStyle" data-style="clay"><img src="${state.photo}" alt="">${L("Original","原相")}</button><button class="${state.photoStyle==="pixel"?"selected":""}" data-act="photoStyle" data-style="pixel"><img class="pixel-preview" src="${state.pixelPhoto}" alt="">${L("Pixelated","像素化")}</button></div><div class="face-align"><p class="note">${L("Fine-tune the comic reaction landmarks.","微調卡通表情位置。")}</p><label>${L("Eye height","眼睛高度")}<input type="range" data-align="photoEyeY" min=".24" max=".64" step=".01" value="${state.photoEyeY}"></label><label>${L("Eye spacing","眼睛距離")}<input type="range" data-align="photoEyeSpacing" min=".17" max=".46" step=".01" value="${state.photoEyeSpacing}"></label><label>${L("Mouth height","嘴巴高度")}<input type="range" data-align="photoMouthY" min=".50" max=".87" step=".01" value="${state.photoMouthY}"></label></div><div class="setup-dialog-actions"><button class="secondary" data-act="previewReaction">${L("Preview pain / KO","預覽痛樣／KO")}</button><button class="primary" data-act="close">${L("Done","完成")}</button></div></div>`;
 }else{
  customPage=Math.max(0,Math.min(Math.max(0,state.custom.length-1),customPage));
  $("#modalTitle").textContent=L("Name and custom chants","小人名稱及自訂口訣");
  $("#modalBody").innerHTML=`<div class="setup-dialog"><div class="field"><label for="villainName">${L("Villain name (optional)","小人名稱（選填）")}</label><div class="field-row"><input id="villainName" maxlength="30" value="${esc(state.name)}" placeholder="${esc(displayName())}">${state.photo?`<button class="alias-btn" data-act="alias">${L("Rename","換花名")}</button>`:""}</div></div><div class="field"><label for="customChant">${L("Custom chant (optional)","自訂咒語（選填）")}</label><div class="field-row"><input id="customChant" maxlength="90" placeholder="${L("Write your own chant…","輸入自訂咒語…")}"><button class="add" data-act="addchant" aria-label="${L("Add chant","新增咒語")}">+</button></div></div><div class="custom-verse-list">${state.custom.length?`<div class="custom-pager"><button data-act="customPage" data-i="${customPage-1}" ${customPage===0?"disabled":""}>‹</button><span>${customPage+1}/${state.custom.length} · ${L("custom chants","自訂口訣")}</span><button data-act="customPage" data-i="${customPage+1}" ${customPage+1===state.custom.length?"disabled":""}>›</button></div><div class="custom-verse"><span>${esc(state.custom[customPage])}</span><button data-act="removechant" data-i="${customPage}" aria-label="${L("Remove chant","移除口訣")}">×</button></div>`:`<p class="note">${L("Add up to eight custom chants.","最多八句自訂口訣。")}</p>`}</div><button class="primary" data-act="saveSetup">${L("Done","完成")}</button></div>`;
 }
 if(!dlg.open)dlg.showModal();
}
// Lock the actual tray footprint after its first render. On a real viewport
// resize, measure again; on stage transitions, do not change board geometry.
let trayViewport="";
function syncBoardView(){
 const body=document.body;body.dataset.phase=String(state.phase);body.dataset.board=state.phase>=2?"battle":"setup";
 body.dataset.tigerLive=String(state.phase===3&&state.hp>0);
 body.dataset.postfight=String(state.phase>=3&&state.hp<=0);
 if(state.phase<2){trayViewport="";body.style.removeProperty?.("--battle-tray-height")}
}
function lockTrayHeight(force=false){
 if(state.phase<2)return;
 const w=window.innerWidth||innerWidth,h=window.innerHeight||innerHeight,key=w+"x"+h;
 if(!force&&key===trayViewport)return;
 const body=document.body;
 body.style.removeProperty?.("--battle-tray-height");
 if((w>=1001&&h<=790)||(w>=500&&h<=550&&w>h)){trayViewport=key;return}
 const deck=$("#control").querySelector?.(".combat-deck"),height=Math.ceil(deck?.getBoundingClientRect().height||0);
 if(height>0){body.style.setProperty("--battle-tray-height",height+"px");trayViewport=key}
}
let galleryViewportSize=rosterPageSize();
window.addEventListener?.("resize",()=>{
 if(state.phase===1&&galleryViewportSize!==rosterPageSize()){
  galleryViewportSize=rosterPageSize();renderPanel();if($("#modal").dataset.picker==="faces")openFaceGallery();
 }
 lockTrayHeight(true);
});
function renderPanel(){
 syncBoardView();
 let h="",p=state.phase;
 if(p===0){h=panelHeader(L("THE CEREMONY","儀式開始"),L("Choose your hitter","選擇打手"),L("Under the flyover, "+currentHitter().n+" is ready to clear away bad luck.","鵝頸橋底，"+currentHitter().z+"準備好為你打走霉運。"))+`<div class="panel-content intro-panel">${hitterGallery()}<p class="intro-p">${L("Choose a hitter, then light incense to begin the eight-stage ritual.","揀選打手，點香開始香港打小人八個階段。")}</p><button class="primary ritual-start" data-act="invite">${art(RITUAL_ART[0],"button-art")}${L("Light incense & begin","點香開始儀式")}</button><button class="secondary compact-help" data-act="help">${L("How to play","玩法教學")}</button></div>`}
 if(p===1){h=panelHeader(L("PHASE 2 · DECLARATION","第二階段 · 稟告"),L("Choose a villain","選擇小人"),L("Pick a face or import your own photo.","揀選小人樣貌，或匯入相片。"))+`<div class="panel-content declaration-panel"><div class="inline-gallery">${galleryContent()}</div><button class="gallery-launch" data-act="faceGallery">${L("Browse all 16 faces","揀選 16 款小人樣貌")}</button><div class="upload-row"><button data-act="file" title="${L("Photos stay on this device","相片只在本機處理，不會上傳")}">${L("Import face","匯入相片")}</button><button data-act="camera" title="${L("Photos stay on this device","相片只在本機處理，不會上傳")}">${L("Take photo","影相")}</button></div>${configurationSummary()}<div class="setup-difficulty"><div class="subheading">${L("Ritual difficulty","儀式難度")}</div><div class="difficulty">${[[L("Easy","簡單"),DIFFICULTY_HP[0]],[L("Normal","普通"),DIFFICULTY_HP[1]],[L("Hard","困難"),DIFFICULTY_HP[2]]].map((a,i)=>`<button data-act="difficulty" data-i="${i}" aria-pressed="${state.difficulty===i}" class="${state.difficulty===i?"selected":""}">${a[0]}<small>${a[1]} HP</small></button>`).join("")}</div></div>${primary("battle",L("Begin villain hitting","開始打小人"))}</div>`}
 if(p===2)h=combatDeck();
 if(p===3){const encountered=state.tigerEncounter;h=panelHeader(L("PHASE 4 · FEED TIGER","第四階段 · 祭白虎"),L("The white tiger","白虎守護"),L("Offer pork to the tiger to appease ill fortune.","向白虎獻上豬肉，消災解厄。"))+`<div class="panel-content"><div class="hero-ritual">${heroArt(1)}<small>${encountered?L("GUARDIAN APPEARS","白虎出現"):L("RITUAL GUARDIAN","守護神")}</small></div><p class="intro-p">${state.hp>0?L("The paper tiger has appeared. Make an offering for a bonus strike against the effigy.","黃紙白虎出現！供奉豬肉可額外打擊小人。"):L("Your effigy has been banished. Leave a small symbolic offering to calm the white tiger.","小人已被打走，奉上象徵供品祭白虎。")}</p>${primary("feed",L("Offer pork","供奉豬肉"))}${state.hp>0?'<button class="secondary" data-act="skipTiger">'+L("Skip offering","略過供奉")+'</button>':""}</div>`}
 if(p>=4&&p<=6){
 const parts=[
 {k:L("PHASE 5 · DISSOLVE","第五階段 · 化解"),title:L("Wash away misfortune","化解霉運"),desc:L("Dissolve the symbolic paper effigy.","化解象徵霉運的小人紙。"),artId:3,text:L("Let the bad luck drift away. This step represents letting go of the worries carried by the paper effigy.","將小人帶走的煩惱化解，把霉運放下。"),action:"dissolve",label:L("Dissolve bad luck","化解霉運")},
 {k:L("PHASE 6 · BLESSING","第六階段 · 祈福"),title:L("Welcome good fortune","迎接福氣"),desc:L("Set a positive intention for the days ahead.","祈求未來平安順利。"),artId:4,text:L("Choose a blessing to welcome into your life.","選擇想要迎接的福氣。"),action:"bless",label:L("Receive blessing","接受祝福")},
 {k:L("PHASE 7 · OFFERINGS","第七階段 · 燒衣"),title:L("Thank the deities","答謝神明"),desc:L("Make a symbolic offering of joss paper.","象徵燒紙答謝神明。"),artId:5,text:L("Give thanks for the ritual. The digital flame carries the offering away.","感謝神明庇佑，虛擬火焰帶走供品。"),action:"burn",label:L("Burn gold paper","燒金紙")}
 ][p-4];
 h=panelHeader(parts.k,parts.title,parts.desc)+`<div class="panel-content"><div class="hero-ritual">${heroArt(parts.artId)}</div><p class="intro-p">${parts.text}</p>${p===5?`<div class="field"><label for="blessing">${L("Your blessing","你的祝福")}</label><select id="blessing"><option>${L("Peace & harmony","平安和諧")}</option><option>${L("Health & happiness","健康快樂")}</option><option>${L("Prosperity & good luck","財運亨通")}</option><option>${L("New opportunities","新的機遇")}</option></select></div>`:""}${primary(parts.action,parts.label)}</div>`
 }
 if(p===7){
 if(state.finished){h=panelHeader(L("CEREMONY COMPLETE","儀式完成"),L("Bad luck banished!","霉運退散！"),L("The ritual has come to a peaceful close.","儀式圓滿結束。"))+`<div class="panel-content"><div class="result-big">${art(RITUAL_ART[7],"result-art")}<h3>${L("Good luck follows","福氣常伴")}</h3><p class="result-message">${L("May you carry the good and leave the troubles behind.","祝你放下煩惱，好運常來。")}</p></div><div class="result-grid"><div><strong>${state.hits}</strong><small>${L("Strikes landed","攻擊次數")}</small></div><div><strong>${state.totalDamage}</strong><small>${L("Total damage","總傷害")}</small></div><div><strong>${state.turn-1}</strong><small>${L("Turns","回合")}</small></div><div><strong>${state.maxDamage}</strong><small>${L("Biggest hit","最高傷害")}</small></div></div>${primary("replay",L("↻  New ceremony","↻  再次打小人"))}<button class="secondary" data-act="help">${L("View ritual guide","查看儀式教學")}</button></div>`}
 else{const r=state.divination;h=panelHeader(L("PHASE 8 · DIVINATION","第八階段 · 擲筊"),L("Cast the blocks","擲筊"),L("Seek a symbolic final sign.","誠心請示。"))+`<div class="panel-content"><p class="divination-result" data-result="${r||"ready"}">${divinationMessage(r)}</p>${r==="yes"?primary("finish",L("Complete ceremony","完成儀式")):primary("cast",L(r?"Toss again":"Toss blocks",r?"再擲筊":"擲筊"))}${r&&r!=="yes"?'<button class="secondary" data-act="finish">'+L("Close ceremony peacefully","平安完成儀式")+'</button>':""}</div>`}
 }
 if(p>=3)h='<div class="combat-deck-spacer" inert aria-hidden="true">'+combatDeck()+'</div><div class="ritual-console">'+h+'</div>';
 $("#control").innerHTML=h;lockTrayHeight();
 document.body.dataset.phase=String(state.phase);$("#control").setAttribute("aria-busy",String(state.busy));
 const zoomButton=$("#targetZoomToggle");zoomButton.hidden=state.phase!==2||state.hp<=0;zoomButton.disabled=state.busy;zoomButton.textContent=L("Aim zoom","放大瞄準");$("#targetZoomTitle").textContent=L("Tap a body part","點紙小人部位");$("#targetZoomClose").setAttribute("aria-label",L("Close aim zoom","關閉放大瞄準"));$("#targetZoomPaper").setAttribute("aria-label",L("Tap the enlarged paper effigy to strike","點擊放大紙小人部位以攻擊"));$("#paperSpace").setAttribute("aria-label",L("Tap a paper effigy body part to strike","直接點擊紙小人部位以攻擊"));$("#paperSpace").tabIndex=state.phase===2&&!state.busy&&state.hp>0?0:-1;$("#paperSpace").setAttribute("aria-disabled",String(state.phase!==2||state.busy||state.hp<=0));if(state.phase===2&&!state.busy)setGrannyPose("idle",true);
 const dock=$("#mobileDock");dock.hidden=true;dock.innerHTML="";
}
function allChants(){return [...CHANTS,...state.custom.map(s=>({n:s,z:s,desc:"+10% power",zh:"攻擊 +10%",effect:"custom"}))]}
function choice(v,i,act,selected=false,disabled=false,extra=""){return `<button class="choice ${selected?"selected":""}" data-act="${act}" data-i="${i}" ${disabled?"disabled":""} aria-pressed="${selected}"><span class="choice-icon">${art(act==="weapon"?weaponArt(i):act==="move"?moveArt(i):ITEM_ART[i],"weapon-card-art")}</span><span><strong>${esc(nameOf(v))}${extra}</strong><small>${esc(L(v.desc,v.zh))}</small></span></button>`}
function attackCost(){return Math.max(5,MOVES[state.move].cost+WEAPONS[state.weapon].cost)}
function render(){syncBoardView();document.documentElement.lang=lang==="zh"?"zh-HK":"en";document.title=L("Villain Hitting · Ritual Arcade","打小人 · 儀式遊戲");$("#brandTitle").textContent=L("VILLAIN HITTING","打小人");$("#brandSub").textContent=L("打小人 · RITUAL ARCADE","VILLAIN HITTING");$$("[data-t]").forEach(e=>e.textContent=L(...strings[e.dataset.t]));$("#language").textContent=L("廣東話","English");$("#help").title=L("How to play","玩法教學");$("#help").setAttribute("aria-label",L("How to play","玩法教學"));audioControls();syncMusicTrack();progress();scene();meter();renderPanel();renderLogs()}
function setPhase(p){combatEpoch++;ritualEpoch++;reactionEpoch++;setFaceEmotion("neutral");state.phase=p;render()}
function start(){performRitual("invite",()=>{state.incense=true;addLog("Incense lit. "+currentHitter().n+" welcomes the deities.","點香請神，"+currentHitter().z+"恭迎神明。");setPhase(1)})}
function addChant(){const e=$("#customChant");if(!e)return false;const s=e.value.trim();if(!s)return false;if(state.custom.length>=8){toast(L("Maximum 8 custom chants.","最多八句自訂咒語。"));return false}state.custom.push(s);customPage=state.custom.length-1;renderPanel();if($("#modal").open&&$("#modal").dataset.picker==="setupOptions")setupDialog("setupOptions");return true}
function startBattle(){addChant();state.hp=state.maxHp;state.stamina=100;state.tab="weapons";state.turn=1;state.zoneCounts={};state.lastHitZone="head";addLog("Effigy revealed: "+displayName()+". Ready for the ritual.","已揭露小人："+displayName()+"。開始儀式。");tone("win");setPhase(2)}
function animateHit(damage,crit,icon,ultimate=false,kind="normal"){
 const e=$("#effigy"),a=$("#arena"),fx=$("#flytext"),trail=$("#strikeTrail"),star=$("#impactStar"),ring=$("#shockwave");
 const heavy=ultimate||crit||kind==="overhead"||damage/state.maxHp>.17;
 for(const n of [e,a,fx,trail,star,ring]){n.classList.remove("hit","heavy-hit","shake","strong","pop","active");void n.offsetWidth}
 e.classList.add(heavy?"heavy-hit":"hit");a.classList.add("shake");if(heavy)a.classList.add("strong");
 for(const n of [trail,star,ring]){n.dataset.kind=kind;n.classList.add("active")}
 fx.textContent=(crit?L("CRIT! ","暴擊！"):"")+"−"+damage;fx.classList.add("pop");
 $("#burst").innerHTML=Array.from({length:heavy?23:13},(_,i)=>`<i style="--dx:${Math.cos(i*.43)*(heavy?112:75)*(.5+Math.random())}px;--dy:${Math.sin(i*.43)*(heavy?100:70)*(.5+Math.random())}px;animation-delay:${Math.random()*.045}s"></i>`).join("");
 tone(ultimate?"ultimate":crit?"critical":"hit",icon);triggerReaction(damage,crit,ultimate);
}
// A phased finish preserves the final hit, KO face, physical paper crumple
// and Granny's calm victory instead of instantly advancing the ceremony.
const KO_TIME={fold:620,release:1300,bless:2100,next:3650};
function markFinalImpact(){
 $("#arena").dataset.ko="impact";$("#arenaAction").hidden=true;
 $("#impactStar").dataset.kind="ultimate";$("#shockwave").dataset.kind="ultimate";
}
function paperDebris(){
 const mobile=innerWidth<=760,reach=mobile?60:106,el=$("#koDebris");
 el.hidden=false;
 el.innerHTML=Array.from({length:14},(_,i)=>{
  const a=i*2.399963,dist=reach*(.45+(i%5)*.11),x=Math.round(Math.cos(a)*dist),y=Math.round(Math.sin(a)*dist*.68);
  return `<i style="--dx:${x}px;--dy:${y}px;--spin:${(i%2?-1:1)*(80+i*29)}deg;--delay:${i%5*.035}s;--bit:${5+i%4*2}px"></i>`;
 }).join("");
}
function playKnockout(nextPhase,epoch){
 const valid=()=>epoch===combatEpoch&&state.phase===2&&state.busy&&state.hp===0;
 if(!valid())return;
 endSkillCinema();const arena=$("#arena");arena.dataset.action="idle";arena.dataset.ko="announce";
 reactionEpoch++;setFaceEmotion("ko");setGrannyPose("victory",false);
 $("#koBanner").hidden=false;$("#arenaAction").hidden=true;
 $("#koResultTitle").textContent="YOU WIN!";$("#koResultText").textContent=L("BAD LUCK BANISHED!","霉運退散！");
 meter();renderPanel();addLog("The paper effigy has been defeated!","紙小人已被擊倒！");tone("ko");
 setTimeout(()=>{if(!valid())return;arena.dataset.ko="fold";$("#effigy").classList.remove("hit","heavy-hit","defeat");$("#effigy").classList.add("ko-folding");paperDebris();tone("paper")},KO_TIME.fold);
 setTimeout(()=>{if(!valid())return;arena.dataset.ko="release";$("#paperSpace").hidden=true;$("#koPaper").hidden=false;$("#koBanner").hidden=true;$("#koResult").hidden=false;clearChantBubble();$("#grannySpeech").textContent=L("Bad luck is gone. May good fortune return.","霉運走晒，好運返嚟。");setParticleFX("#ffe2a1");tone("win")},KO_TIME.release);
 setTimeout(()=>{if(!valid())return;setGrannyPose("pray",false);arena.dataset.ko="blessing"},KO_TIME.bless);
 setTimeout(()=>{if(!valid())return;state.busy=false;setPhase(nextPhase)},KO_TIME.next)
}
// The printed face and body are projected together onto the brick. Invert the
// paper's actual CSS matrix so a screen tap resolves to the original cutout.
const limit=(v,min=0,max=1)=>Math.max(min,Math.min(max,v));
function aimLandmarks(){
 return state.photo?[[state.photoCenterX-state.photoEyeSpacing/2,state.photoEyeY],[state.photoCenterX+state.photoEyeSpacing/2,state.photoEyeY],state.photoCenterX,state.photoMouthY]:LANDMARKS[state.npc]||LANDMARKS[0];
}
function facePoint(x,y){return {x:.205+.59*x,y:.018+.4425*y}}
function classifyPaperPoint(x,y,landmarks=aimLandmarks()){
 if(y>=.735)return "feet";
 if(y>=.455)return x<.29||x>.71?"hands":"belly";
 const fx=(x-.205)/.59,fy=(y-.018)/.4425,[[lx,ly],[rx,ry],mx,my]=landmarks,ey=(ly+ry)/2;
 const eyeDist=Math.min(Math.hypot((fx-lx)/.17,(fy-ly)/.115),Math.hypot((fx-rx)/.17,(fy-ry)/.115));
 const mouthDist=Math.hypot((fx-mx)/.28,(fy-my)/.14);
 if(eyeDist<=1&&eyeDist<=mouthDist)return "eyes";
 if(mouthDist<=1)return "mouth";
 if(fy<Math.max(.16,ey-.15))return "head";
 if((fx<.17||fx>.85)&&fy<.85)return "ears";
 return "face";
}
function canonicalTarget(zone){
 const [[lx,ly],[rx,ry],mx,my]=aimLandmarks(),ey=(ly+ry)/2;
 const points={head:facePoint(.5,.09),face:facePoint(.50,limit((ey+my)/2,ey+.13,my-.06)),eyes:facePoint(lx,ly),ears:facePoint(.07,ey+.07),mouth:facePoint(mx,my),belly:{x:.5,y:.60},hands:{x:.16,y:.59},feet:{x:.70,y:.89}};
 // On narrow faces, choose a free cheek rather than an overlapping eye/mouth.
 if(classifyPaperPoint(points.face.x,points.face.y)!=="face"){
  for(const [fx,fy] of [[.78,.66],[.22,.65],[.5,.89],[.79,.82],[.24,.83]]){const p=facePoint(fx,fy);if(classifyPaperPoint(p.x,p.y)==="face"){points.face=p;break}}
 }
 const z=ZONES[zone]?zone:"head";return {zone:z,...points[z],automatic:false};
}
function paperGeometry(zoom=false){
 const el=$(zoom?"#targetZoomPaper":"#paperPlane"),r=el.getBoundingClientRect(),w=el.offsetWidth,h=el.offsetHeight;
 if(!w||!h||!Number.isFinite(r.left)||!r.width||!r.height)return null;
 let a=1,b=0,c=0,d=1;
 if(!zoom){
  const angle=-88*Math.PI/180;a=Math.cos(angle);b=.40*Math.sin(angle);c=-Math.sin(angle);d=.40*Math.cos(angle);
  if(typeof getComputedStyle==="function"){const raw=getComputedStyle(el).transform,match=raw?.match(/^matrix\(([^)]+)\)$/);if(match){const v=match[1].split(",").map(Number);if(v.length===6&&v.every(Number.isFinite))[a,b,c,d]=v}}
 }
 return {w,h,cx:r.left+r.width/2,cy:r.top+r.height/2,a,b,c,d};
}
function paperPointFromLocal(p,g){const dx=(p.x-.5)*g.w,dy=(p.y-.5)*g.h;return {x:g.cx+g.a*dx+g.c*dy,y:g.cy+g.b*dx+g.d*dy}}
function paperLocalFromPoint(x,y,g){
 const dx=x-g.cx,dy=y-g.cy,det=g.a*g.d-g.b*g.c;if(!det)return null;
 return {x:.5+(g.d*dx-g.c*dy)/det/g.w,y:.5+(-g.b*dx+g.a*dy)/det/g.h};
}
function targetFromEvent(e,zoom=false){
 const g=paperGeometry(zoom);if(!g)return null;
 const p=paperLocalFromPoint(e.clientX,e.clientY,g);
 if(!p||!Number.isFinite(p.x)||!Number.isFinite(p.y)||p.x<-.10||p.x>1.10||p.y<-.055||p.y>1.055)return null;
 const x=limit(p.x,.02,.98),y=limit(p.y,.02,.98);return {x,y,zone:classifyPaperPoint(x,y),automatic:true};
}
function stagePoint(shot){
 const g=paperGeometry(),r=$("#arena").getBoundingClientRect();
 if(g&&r.width&&r.height){const p=paperPointFromLocal(shot,g);return {x:100*(p.x-r.left)/r.width,y:100*(p.y-r.top)/r.height}}
 return {x:70+(shot.y-.5)*32,y:71-(shot.x-.5)*13};
}
function showTargetReticle(shot,locked=false){
 const marker=$("#targetReticle"),p=stagePoint(shot);marker.style.left=limit(p.x,6,94)+"%";marker.style.top=limit(p.y,8,88)+"%";marker.dataset.locked=String(locked);$("#targetReticleLabel").textContent=zoneLabel(shot.zone);marker.hidden=false;
}
function aimAtTarget(shot){
 const stage=$("#arena"),p=stagePoint(shot);
 activeAim=p;
 stage.style.setProperty("--hit-x",p.x+"%");stage.style.setProperty("--hit-y",p.y+"%");
 const label=$("#hitZoneLabel");label.textContent=zoneLabel(shot.zone);label.hidden=false;showTargetReticle(shot,true);
}
function openAimZoom(){
 if(state.phase!==2||state.busy||state.hp<=0)return;
 $("#targetZoom").hidden=false;$("#targetReticle").hidden=true;$("#targetZoomToggle").setAttribute("aria-expanded","true");refreshDockFace();$("#targetZoomPaper").focus?.({preventScroll:true});
}
function closeAimZoom(focus=false){
 $("#targetZoom").hidden=true;$("#zoomTargetMarker").hidden=true;$("#targetZoomToggle").setAttribute("aria-expanded","false");
 if(focus)$("#targetZoomToggle").focus?.({preventScroll:true});
}
function resetAim(){
 closeAimZoom();$("#targetReticle").hidden=true;$("#hitZoneLabel").hidden=true;
 activeAim=null;const a=$("#arena");a.style.setProperty("--hit-x","64%");a.style.setProperty("--hit-y","69%");
}
function selectTargetVerse(zone){
 const ids=CHANTS.map((c,i)=>c.zone===zone?i:-1).filter(i=>i>=0);
 const n=state.zoneCounts[zone]||0;state.zoneCounts[zone]=n+1;return ids[n%ids.length]??0;
}
function attack(target=null){
 if(state.phase!==2||state.busy||state.hp<=0)return;
 const moveIndex=state.move,weaponIndex=state.weapon,m=MOVES[moveIndex],w=WEAPONS[weaponIndex],cost=attackCost(),anim=CHOREO[moveIndex];
 if(m.ultimate&&state.charge<3){toast(L("Charge your ultimate first.","必殺技尚未集滿。"));return}
 if(state.stamina<cost){toast(L("Not enough stamina. Rest or use tea.","體力不足，請休息或飲茶。"));return}
 if(target?.automatic&&ZONES[target.zone])state.chant=selectTargetVerse(target.zone);
 const ch=allChants()[state.chant]||CHANTS[0],shot=target&&ZONES[target.zone]?target:canonicalTarget(ch.zone||state.lastHitZone);
 state.lastHitZone=shot.zone;closeAimZoom();aimAtTarget(shot);
 const epoch=++combatEpoch;state.busy=true;state.stamina-=cost;const effect=ch.effect;
 const crit=Math.random()<Math.min(.75,(effect==="crit2"?.35:effect==="crit"?.20:.07)+(w.criticalBonus||0)),mult=effect==="power"?1.15:effect==="custom"?1.10:effect==="both"?1.08:1;
 if(effect==="def")state.def=Math.min(.30,state.def+.10);
 if(effect==="dot"||effect==="both")state.dot=3;
 const hits=m.hits*(w.taps||1),base=Math.max(1,Math.round((48+Math.random()*12)*w.mult*m.mult*(moveIndex===3?(w.sweepBonus||1):1)*mult*(1+state.def)*(crit?1.65:1)*(state.buff?1.5:1))),dot=state.dot?12:0;
 state.dot=Math.max(0,state.dot-1);state.buff=false;
 let done=0,landed=0;
 const valid=()=>epoch===combatEpoch&&state.phase===2&&state.busy;
 const arena=$("#arena");
 if(m.ultimate)state.charge=0;
 $("#grannySpeech").textContent=nameOf(ch);meter();renderPanel();ensureArenaVisible();showAction(m,hits,0,m.ultimate);beginSkillCinema(anim.kind,m);
 function wind(i){
  if(!valid())return;
  arena.dataset.action=m.ultimate?"ultimate-wind":"windup";setGrannyPose(anim.wind,true,weaponIndex);
  skillWind(anim.kind,i);tone("whoosh",w.sound);setTimeout(()=>contact(i),i===0?anim.windMs:anim.quick);
 }
 function contact(i){
  if(!valid())return;
  const amount=Math.min(state.hp,base+(i===hits-1?dot:0));if(amount<=0){finishTurn();return}
  arena.dataset.action=m.ultimate?"ultimate-impact":"impact";setGrannyPose(anim.strike,true,weaponIndex);
  state.hp-=amount;state.hits++;state.totalDamage+=amount;landed++;done+=amount;
  showAction(m,hits,landed,m.ultimate);skillContact(anim.kind,i);
  $("#targetReticle").hidden=true;showChantBubble(ch,i===0);animateHit(amount,crit,w.sound,m.ultimate,anim.kind);meter();updatePaper();refreshDockFace();
  if(state.hp===0){markFinalImpact();setTimeout(()=>{if(valid())finishTurn()},m.ultimate?490:420);return;}
  setTimeout(()=>{if(!valid())return;arena.dataset.action="recovery";if(anim.kind!=="normal")arena.dataset.cue="recovery";setGrannyPose(anim.follow,true,weaponIndex);
   if(state.hp>0&&i+1<hits)setTimeout(()=>wind(i+1),anim.gap);
   else setTimeout(finishTurn,anim.recovery);
  },anim.followMs);
 }
 function finishTurn(){
  if(!valid())return;
  state.maxDamage=Math.max(state.maxDamage,done);
  if(m.ultimate)state.move=0;else{const chance=Math.max(effect==="charge"?.45:0,w.chargeChance||0);state.charge=Math.min(3,state.charge+1+(chance>0&&Math.random()<chance?1:0))}
  addLog(w.n+" · "+(m.ultimate&&currentHitter().id==="mei"?"Student’s Wrath":m.n)+" · "+ZONES[shot.zone][0]+" dealt "+done+" damage"+(crit?" (critical!)":"")+(landed>1?" · "+landed+" hits":""),w.z+" · "+(m.ultimate&&currentHitter().id==="mei"?"學生妹之怒":m.z)+" · "+ZONES[shot.zone][1]+" 造成 "+done+" 傷害"+(crit?"（暴擊）":"")+(landed>1?" · "+landed+" 連擊":""));
  state.turn++;state.stamina=Math.min(100,state.stamina+18+(effect==="heal"?10:0)+(w.recover||0));arena.dataset.action="idle";
  if(state.hp===0){playKnockout(state.tigerSeen?4:3,epoch);return;}
  endSkillCinema();state.busy=false;setGrannyPose("idle",true);$("#arenaAction").hidden=true;
  if(!state.tigerSeen&&(state.turn===5||state.turn>=3&&Math.random()<.25)){state.tigerSeen=true;state.tigerEncounter=true;state.busy=true;meter();renderPanel();setTimeout(()=>{if(epoch===combatEpoch&&state.phase===2&&state.busy){state.busy=false;addLog("A white tiger appeared! Offer pork for bonus damage.","白虎出現！供奉豬肉可額外打擊小人。");setPhase(3)}},CHANT_BUBBLE_MS);return}
  meter();renderPanel();
 }
 wind(0);return true;
}
function useItem(i){if(state.phase!==2||state.busy||!state.items[i])return;state.items[i]--;if(i===0)state.stamina=Math.min(100,state.stamina+45);if(i===1)state.buff=true;if(i===2)state.charge=Math.min(3,state.charge+1);if(i===3){state.stamina=Math.min(100,state.stamina+20);state.charge=Math.min(3,state.charge+1)}addLog(nameOf(ITEMS[i])+" used.",nameOf(ITEMS[i])+" 已使用。");tone("win");meter();renderPanel();setParticleFX(i===0?"#a8e3be":i===1?"#ffb65d":"#ffe396");showAction(nameOf(ITEMS[i]));const epoch=combatEpoch;setTimeout(()=>{if(epoch===combatEpoch&&!state.busy)$("#arenaAction").hidden=true},650)}
function doFeed(skip=false){
 state.tigerSeen=true;state.tigerEncounter=false;
 if(state.hp<=0){addLog("An offering was made to the white tiger.","已祭白虎。");setPhase(4);return}
 if(skip){addLog("The tiger returned to its shrine.","白虎返回神壇。");setPhase(2);return}
 setPhase(2);state.busy=true;const epoch=++combatEpoch;renderPanel();showAction(L("White Tiger Strike","白虎助攻"));setGrannyPose("victory",false);
 setTimeout(()=>{if(epoch!==combatEpoch)return;const d=Math.min(105,state.hp);state.hp-=d;state.totalDamage+=d;state.maxDamage=Math.max(state.maxDamage,d);addLog("The tiger grants "+d+" bonus damage.","白虎賜予 "+d+" 額外傷害。");animateHit(d,false,"🐯",false,"sweep");meter();updatePaper();refreshDockFace();
 if(!state.hp){markFinalImpact();setTimeout(()=>{if(epoch===combatEpoch&&state.busy)playKnockout(4,epoch)},420);return}
 setTimeout(()=>{if(epoch!==combatEpoch)return;state.busy=false;resetStageAction();meter();renderPanel()},600)
 },240);
}
function finish(){if(state.finished)return;state.finished=true;completed++;localStorage.setItem("vh-completed",String(completed));tone("win");addLog("Ceremony complete. May good fortune follow.","儀式完成，祝福氣常伴。");render()}
function replay(){if(state.busy)return;combatEpoch++;ritualEpoch++;reactionEpoch++;setFaceEmotion("neutral");Object.assign(state,{phase:0,npc:0,rosterFilter:"all",rosterPage:0,photo:null,pixelPhoto:null,photoAlias:0,photoStyle:"clay",photoEyeY:.43,photoMouthY:.70,photoEyeSpacing:.30,photoCenterX:.50,name:"",custom:[],difficulty:1,maxHp:DIFFICULTY_HP[1],hp:DIFFICULTY_HP[1],stamina:100,charge:0,weapon:0,weaponFilter:"all",move:0,chant:0,chantFilter:"all",zoneCounts:{},lastHitZone:"head",tab:"weapons",turn:1,hits:0,totalDamage:0,maxDamage:0,items:ITEMS.map(i=>i.count),buff:false,def:0,dot:0,busy:false,tigerSeen:false,tigerEncounter:false,divination:null,divinationFaces:null,logs:[],incense:false,cleansed:false,blessed:false,burned:false,finished:false});addLog(currentHitter().n+" awaits the next ceremony.",currentHitter().z+"等候下一次儀式。");render()}
function showHelp(requested=0){
 const d=$("#modal");activePicker=null;d.dataset.picker="help";$("#modalTitle").textContent=L("How to play","玩法教學");
 const en=["Choose a hitter and light incense to start.","Choose a caricature or import a photo, name the villain and add optional chants.","Tap body parts for matching verses. Equip tools and skills. Rest or use items to restore stamina; build three charges for the ultimate. Enable SFX for impact sounds.","Offer pork to the paper tiger for bonus damage.","Release bad luck.","Choose a blessing.","Give thanks with symbolic gold paper.","Cast divination blocks to finish."];
 const zh=["揀選打手，點香開始。","選擇小人或匯入相片，選填名稱及咒語。","點擊紙小人部位配合口訣，選擇法器及招式。休息或用道具回體力，集滿三格發動必殺技。可開啟拍打音效。","供奉黃紙白虎，獲額外傷害。","化解霉運。","選擇祝福。","燒金紙答謝。","擲筊完成。"];
 const size=innerHeight<500?2:4,count=Math.ceil(PHASES.length/size),page=Math.max(0,Math.min(count-1,Number(requested)||0));
 $("#modalBody").innerHTML=`<p class="help-intro">${L("A playful, symbolic Hong Kong paper-effigy ritual. Imported photos stay on your device.","香港民間打小人習俗的虛構遊戲，相片只在本機處理。")}</p><ol class="help-steps" start="${page*size+1}">${PHASES.slice(page*size,(page+1)*size).map((p,j)=>{let i=page*size+j;return `<li><b>${L(p[0],p[1])}</b> — ${L(en[i],zh[i])}</li>`}).join("")}</ol>${dialogPager("helpPage",page,count)}<div class="setup-dialog-actions"><button class="secondary" data-act="journal">${L("Ritual journal","儀式紀錄")}</button><button class="primary" data-act="close">${L("Got it!","明白！")}</button></div>`;
 if(!d.open)d.showModal();
}
function resetConfirm(){const d=$("#modal");activePicker=null;delete d.dataset.picker;$("#modalTitle").textContent=L("Restart ceremony?","重啟儀式？");$("#modalBody").innerHTML=`<p>${L("Your current ritual progress will be lost.","目前儀式進度將會重置。")}</p><button class="primary" data-act="confirmReset">${L("Restart","重啟")}</button><button class="secondary" data-act="close">${L("Keep playing","繼續遊戲")}</button>`;d.showModal()}
// Keep native single-click activation (including touch and keyboard).
// Never cancel touchend/pointerup: doing so can swallow the next strike.
function editableGestureTarget(el){return !!el?.closest?.('input,textarea,select,[contenteditable]:not([contenteditable="false"])')}
function suppressArcadeGesture(e){if(!editableGestureTarget(e.target)&&e.cancelable!==false)e.preventDefault()}
for(const event of ["dblclick","contextmenu","selectstart","dragstart"]){document.addEventListener(event,suppressArcadeGesture)}
document.addEventListener("pointerdown",()=>{if(soundOn){const ready=unlockSfx();if(ready&&typeof ready.catch==="function")ready.catch(()=>{})}},{passive:true});
document.addEventListener("click",e=>{let b=e.target.closest("[data-act]");if(!b||b.disabled)return;let act=b.dataset.act,i=Number(b.dataset.i);if(state.busy&&!["help","close","journal","helpPage","journalPage"].includes(act))return;switch(act){
 case "hitter":selectHitter(i);break;case "invite":start();break;case "help":showHelp();break;case "helpPage":showHelp(i);break;case "journalPage":openJournal(i);break;case "faceGallery":openFaceGallery();break;case "filter":state.rosterFilter=b.dataset.filter;state.rosterPage=0;renderPanel();if($("#modal").dataset.picker==="faces")openFaceGallery();break;case "rosterPage":state.rosterPage=i;renderPanel();if($("#modal").dataset.picker==="faces")openFaceGallery();tone();break;case "face":{if(!NPCS[i])break;state.npc=i;state.photo=null;state.pixelPhoto=null;state.photoStyle="clay";if($("#modal").dataset.picker==="faces")closePicker();updatePaper();renderPanel();tone();break;}
 case "setupOptions":setupDialog("setupOptions");break;case "photoOptions":setupDialog("photoOptions");break;case "customPage":customPage=i;setupDialog("setupOptions");break;case "saveSetup":addChant();closePicker();renderPanel();break;
 case "previewReaction":{closePicker();const epoch=++reactionEpoch;setFaceEmotion("light");setTimeout(()=>{if(epoch===reactionEpoch&&state.phase===1)setFaceEmotion("pain")},350);setTimeout(()=>{if(epoch===reactionEpoch&&state.phase===1)setFaceEmotion("heavy")},750);setTimeout(()=>{if(epoch===reactionEpoch&&state.phase===1)setFaceEmotion("ko")},1150);setTimeout(()=>{if(epoch===reactionEpoch&&state.phase===1)setFaceEmotion("neutral")},1900);break;}case "photoStyle":state.photoStyle=b.dataset.style;updatePaper();renderPanel();setupDialog("photoOptions");break;case "file":$("#file").click();break;case "camera":$("#camera").click();break;case "difficulty":state.difficulty=i;state.maxHp=DIFFICULTY_HP[i];state.hp=state.maxHp;meter();renderPanel();break;
 case "alias":state.name="";randomAlias();updatePaper();renderPanel();if($("#modal").open)setupDialog("setupOptions");tone();break;case "addchant":addChant();break;case "removechant":state.custom.splice(i,1);renderPanel();if($("#modal").open)setupDialog("setupOptions");break;case "battle":startBattle();break;
 case "picker":openPicker(b.dataset.kind);break;
 case "tab":openPicker(b.dataset.tab);break;
 case "pickerZone":state.chantFilter=b.dataset.zone;customPickerPage=0;openPicker("chants");break;case "customPickerPage":customPickerPage=i;openPicker("chants");break;
 case "weaponPickerPage":weaponPickerPage=i;openPicker("weapons");break;
 case "weaponFilter":state.weaponFilter=b.dataset.filter;weaponPickerPage=0;if(activePicker==="weapons")openPicker("weapons");tone();break;
 case "cycleChant":cycleChant();break;
 case "journal":openJournal();break;
 case "weapon":if(WEAPONS[i]){state.weapon=i;if(activePicker)closePicker();renderPanel();tone();focusDeckChoice("weapon",i,"weapons")}break;
 case "move":if(MOVES[i]&&(!MOVES[i].ultimate||state.charge>=3)){state.move=i;if(activePicker)closePicker();renderPanel();tone();focusDeckChoice("move",i,"moves")}break;
 case "chant":if(allChants()[i]){state.chant=i;state.chantFilter=allChants()[i].zone||"custom";if(activePicker)closePicker();renderPanel();tone();focusDeckChoice("picker",null,"chants")}break;
 case "item":if(activePicker)closePicker();useItem(i);focusDeckChoice("item",i,"items");break;
 case "attack":attack();break;case "rest":if(state.stamina===100){toast(L("Stamina already full.","體力已滿。"));break}state.stamina=Math.min(100,state.stamina+35);state.turn++;addLog(currentHitter().n+" rested and recovered stamina.",currentHitter().z+"休息回復體力。");meter();renderPanel();tone();setParticleFX("#b5e2bb");showAction(L("Rest +35","休息 +35"));setGrannyPose("victory",false);{const epoch=combatEpoch;setTimeout(()=>{if(epoch===combatEpoch&&!state.busy)resetStageAction()},650)}break;
 case "feed":performRitual("feed",()=>doFeed(),780);break;case "skipTiger":doFeed(true);break;case "dissolve":performRitual("dissolve",()=>{state.cleansed=true;addLog("Misfortune dissolved.","霉運已化解。");setPhase(5)});break;
 case "bless":{const choice=$("#blessing").value;performRitual("bless",()=>{state.blessed=true;addLog("A blessing was received: "+choice,"已祈福："+choice);setPhase(6)});break;}
 case "burn":performRitual("burn",()=>{state.burned=true;addLog("Gold paper offered in thanks.","已燒金紙答謝神明。");setPhase(7)});break;
 case "cast":castDivination();break;case "finish":finish();break;case "reset":resetConfirm();break;case "confirmReset":$("#modal").close();replay();break;case "replay":replay();break;case "close":closePicker();break;
}});
document.addEventListener("input",e=>{if(e.target.id==="villainName"){state.name=e.target.value;updatePaper();if(state.phase===1&&!state.busy)renderPanel()}else if(e.target.dataset.align){state[e.target.dataset.align]=Number(e.target.value);const epoch=++reactionEpoch;setFaceEmotion("pain");setTimeout(()=>{if(epoch===reactionEpoch&&state.phase===1)setFaceEmotion("neutral")},1000)}});
$("#modal").addEventListener("keydown",e=>{if(e.key==="Enter"&&e.target.id==="customChant"){e.preventDefault();addChant()}});
for(const selector of ["#file","#camera"]){$(selector).addEventListener("change",async e=>{let f=e.target.files[0];if(!f)return;if(!f.type.startsWith("image/")){toast(L("Please choose an image.","請選擇相片。"));return}if(f.size>25*1024*1024){toast(L("Please choose an image under 25 MB.","請選擇 25MB 以下的相片。"));return}try{const url=URL.createObjectURL(f),img=new Image();await new Promise((ok,fail)=>{img.onload=ok;img.onerror=fail;img.src=url});const c=document.createElement("canvas");c.width=c.height=320;const g=c.getContext("2d"),size=Math.min(img.width,img.height);g.drawImage(img,(img.width-size)/2,(img.height-size)/2,size,size,0,0,320,320);URL.revokeObjectURL(url);state.photo=c.toDataURL("image/jpeg",.9);randomAlias();state.photoEyeY=.43;state.photoMouthY=.70;state.photoEyeSpacing=.30;state.photoCenterX=.50;const pc=document.createElement("canvas");pc.width=pc.height=28;pc.getContext("2d").drawImage(c,0,0,28,28);state.pixelPhoto=pc.toDataURL("image/png");state.photoStyle="clay";updatePaper();renderPanel();toast(L("Face imported successfully.","相片已匯入。"))}catch{toast(L("Couldn't read this image. Try JPEG or PNG.","無法讀取相片，請使用 JPEG 或 PNG。"))}finally{e.target.value=""}})}
$("#paperSpace").addEventListener("click",e=>{if(state.phase!==2||state.busy||state.hp<=0)return;const shot=targetFromEvent(e,false);if(shot)attack(shot)});
$("#paperSpace").addEventListener("pointermove",e=>{if(e.pointerType==="touch"||state.phase!==2||state.busy||state.hp<=0)return;const shot=targetFromEvent(e,false);if(shot)showTargetReticle(shot,false);else $("#targetReticle").hidden=true});
$("#paperSpace").addEventListener("pointerleave",()=>{if(!state.busy)$("#targetReticle").hidden=true});
$("#paperSpace").addEventListener("keydown",e=>{if(e.key==="Enter"||e.code==="Space"){e.preventDefault();e.stopPropagation();attack()}});
$("#targetZoomToggle").addEventListener("click",openAimZoom);
$("#targetZoomClose").addEventListener("click",()=>closeAimZoom(true));
$("#targetZoomPaper").addEventListener("click",e=>{if(state.phase!==2||state.busy||state.hp<=0)return;const shot=targetFromEvent(e,true);if(shot)attack(shot)});
$("#targetZoomPaper").addEventListener("pointermove",e=>{if(e.pointerType==="touch")return;const shot=targetFromEvent(e,true);if(shot){const m=$("#zoomTargetMarker");m.hidden=false;m.style.left=(shot.x*100)+"%";m.style.top=(shot.y*100)+"%";m.textContent=zoneLabel(shot.zone)}else $("#zoomTargetMarker").hidden=true});
$("#targetZoomPaper").addEventListener("pointerleave",()=>{$("#zoomTargetMarker").hidden=true});
$("#targetZoomPaper").addEventListener("keydown",e=>{if(e.key==="Enter"||e.code==="Space"){e.preventDefault();e.stopPropagation();attack({...canonicalTarget(state.lastHitZone),automatic:true})}else if(/^[1-8]$/.test(e.key)){e.preventDefault();e.stopPropagation();attack({...canonicalTarget(Object.keys(ZONES)[Number(e.key)-1]),automatic:true})}});
$("#targetZoom").addEventListener("keydown",e=>{if(e.key==="Escape"){e.preventDefault();e.stopPropagation();closeAimZoom(true)}});
$("#control").addEventListener("change",e=>{if(e.target.id==="chantZoneFilter"){state.chantFilter=e.target.value;renderPanel()}});$("#sound").addEventListener("click",toggleSfx);$("#music").addEventListener("click",toggleMusic);
$("#language").addEventListener("click",()=>{if(state.busy)return;lang=lang==="en"?"zh":"en";localStorage.setItem("vh-language",lang);render()});
$("#help").addEventListener("click",showHelp);$("#closeModal").addEventListener("click",closePicker);$("#modal").addEventListener("close",()=>{activePicker=null;delete $("#modal").dataset.picker});$("#home").addEventListener("click",e=>{e.preventDefault();if(state.phase===0)return;if(!state.busy)resetConfirm()});
document.addEventListener("keydown",e=>{if(e.target.matches("input,select,textarea")||$("#modal").open||!$("#targetZoom").hidden||state.phase!==2||e.altKey||e.ctrlKey||e.metaKey)return;if(e.code==="Space"&&!e.target.matches("button,a")){e.preventDefault();attack()}if(["1","2","3","4"].includes(e.key)){e.preventDefault();openPicker(["weapons","moves","chants","items"][Number(e.key)-1])}});
let lastRosterSize=rosterPageSize();
window.addEventListener?.("resize",()=>{const next=rosterPageSize();if(next!==lastRosterSize){const old=lastRosterSize;lastRosterSize=next;if(state.phase===1){state.rosterPage=Math.floor(state.rosterPage*old/next);renderPanel()}}});
preloadActions();addLog("Granny Lin awaits the first ceremony.","林婆婆等候儀式開始。");render();
