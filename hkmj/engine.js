/* Hong Kong mahjong engine — independent of UI. Tile types 0–33, flowers 34–41. */
export const WIND=['東','南','西','北'];
export const NAMES=[...Array.from({length:9},(_,i)=>`${i+1}萬`),...Array.from({length:9},(_,i)=>`${i+1}筒`),...Array.from({length:9},(_,i)=>`${i+1}索`),'東','南','西','北','中','發','白','梅','蘭','菊','竹','春','夏','秋','冬'];
export const DEFAULT={minFan:3,cap:8,base:1,payment:'half',drawPass:false,passWater:false,classicBonus:false,allChowAnyPair:false};
export const NPCS=[
 {id:'bun',name:'阿兔 · Bun Bun',short:'Bun Bun',avatar:'rabbit',emoji:'🐰',strategy:'balanced',skill:2,tag:'Balanced',temper:'cheerful',line:'慢慢嚟，飲啖茶先。'},
 {id:'bao',name:'叉燒 · Char Siu',short:'Char Siu',avatar:'dog',emoji:'🐶',strategy:'speed',skill:3,tag:'Fast hand',temper:'impatient',line:'碰！機會嚟喇！'},
 {id:'po',name:'茶茶 · Cha Cha',short:'Cha Cha',avatar:'panda',emoji:'🐼',strategy:'block',skill:3,tag:'Block next seat',temper:'calm',line:'小心啲，唔好出銃。'},
 {id:'miu',name:'招財 · Miu',short:'Miu',avatar:'cat',emoji:'🐱',strategy:'flush',skill:3,tag:'Flush hunter',temper:'competitive',line:'想做清一色！'},
 {id:'siu-mai',name:'燒賣 · Siu Mai',short:'Siu Mai',avatar:'bear',emoji:'🐻',strategy:'speed',skill:1,tag:'Fast hand',temper:'cheerful',line:'慢慢打啦！'},
 {id:'ha-gow',name:'蝦餃 · Ha Gow',short:'Ha Gow',avatar:'tiger',emoji:'🐯',strategy:'pungs',skill:3,tag:'Pung hunter',temper:'impatient',line:'快手上碰！'},
 {id:'milk-tea',name:'奶茶 · Milk Tea',short:'Milk Tea',avatar:'cow',emoji:'🐮',strategy:'defense',skill:2,tag:'Defensive',temper:'calm',line:'穩陣至上。'},
 {id:'bolo',name:'菠蘿包 · Bolo',short:'Bolo',avatar:'fox',emoji:'🦊',strategy:'flush',skill:3,tag:'Flush hunter',temper:'trickster',line:'大牌嚟喇！'},
 {id:'egg-tart',name:'蛋撻 · Egg Tart',short:'Egg Tart',avatar:'koala',emoji:'🐨',strategy:'balanced',skill:1,tag:'Balanced',temper:'calm',line:'飲茶先。'},
 {id:'ching',name:'青仔 · Ching',short:'Ching',avatar:'frog',emoji:'🐸',strategy:'speed',skill:2,tag:'Fast hand',temper:'cheerful',line:'摸到好牌！'},
 {id:'lotus',name:'蓮蓉 · Lotus',short:'Lotus',avatar:'pig',emoji:'🐷',strategy:'defense',skill:1,tag:'Defensive',temper:'grumpy',line:'唔好心急。'},
 {id:'lung',name:'小龍 · Lung',short:'Lung',avatar:'dragon',emoji:'🐲',strategy:'pungs',skill:3,tag:'Pung hunter',temper:'competitive',line:'追大糊！'},
 {id:'lo-mai',name:'糯米 · Lo Mai',short:'Lo Mai',avatar:'hamster',emoji:'🐹',strategy:'balanced',skill:2,tag:'Balanced',temper:'cheerful',line:'祝你好手氣！'},
 {id:'siu-shu',name:'小鼠 · Siu Shu',short:'Siu Shu',avatar:'rat',emoji:'🐭',strategy:'block',skill:3,tag:'Block next seat',temper:'trickster',line:'睇清楚先出！'},
 {id:'se-se',name:'蛇仔 · Se Se',short:'Se Se',avatar:'snake',emoji:'🐍',strategy:'flush',skill:2,tag:'Flush hunter',temper:'grumpy',line:'一步一步嚟。'},
 {id:'ma-zai',name:'馬仔 · Ma Zai',short:'Ma Zai',avatar:'horse',emoji:'🐴',strategy:'speed',skill:2,tag:'Fast hand',temper:'impatient',line:'快馬加鞭！'},
 {id:'yeung',name:'咩咩 · Meh Meh',short:'Meh Meh',avatar:'goat',emoji:'🐐',strategy:'balanced',skill:1,tag:'Balanced',temper:'calm',line:'打得開心就好。'},
 {id:'ma-lao',name:'馬騮 · Ma Lao',short:'Ma Lao',avatar:'monkey',emoji:'🐵',strategy:'block',skill:3,tag:'Block next seat',temper:'trickster',line:'食糊有計！'},
 {id:'gai-zai',name:'雞仔 · Gai Zai',short:'Gai Zai',avatar:'rooster',emoji:'🐔',strategy:'defense',skill:2,tag:'Defensive',temper:'grumpy',line:'早起好手氣！'}
];
export function mergeRoster(saved){
 const map=new Map(NPCS.map(p=>[p.id,{...p}]));
 for(const p of Array.isArray(saved)?saved:[])if(p?.id&&p.short&&!map.has(p.id))map.set(p.id,{temper:'cheerful',...p});
 return [...map.values()];
}
export function chooseOpponents(roster,playerId,picks=[],random=false,rng=Math.random){
 const available=roster.filter(p=>p.id!==playerId),byId=new Map(available.map(p=>[p.id,p]));
 if(random){for(let i=available.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[available[i],available[j]]=[available[j],available[i]]}return available.slice(0,3)}
 const chosen=[...new Set(Array.isArray(picks)?picks:[])].map(id=>byId.get(id)).filter(Boolean).slice(0,3);
 for(const p of available)if(chosen.length<3&&!chosen.some(q=>q.id===p.id))chosen.push(p);
 return chosen;
}
export const count=hand=>{let c=Array(34).fill(0);for(let t of hand)if(t<34)c[t]++;return c};
export const sort=h=>h.sort((a,b)=>a-b);
const orphans=[0,8,9,17,18,26,27,28,29,30,31,32,33];
const isOrphan=t=>orphans.includes(t);
const sameSuit=(a,b)=>a<27&&b<27&&Math.floor(a/9)===Math.floor(b/9);
export function wall(rng=Math.random){let a=[];for(let i=0;i<34;i++)for(let n=0;n<4;n++)a.push(i);for(let i=34;i<42;i++)a.push(i);for(let i=a.length-1;i>0;i--){let j=Math.floor(rng()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function validMeld(m){let a=m.tiles.slice().sort((a,b)=>a-b);return (a.length===3||a.length===4)&&a.every(x=>x>=0&&x<34)&&(a.every(x=>x===a[0])||(a.length===3&&sameSuit(a[0],a[2])&&a[1]===a[0]+1&&a[2]===a[0]+2))}
function chowMeld(m){return m.tiles.length===3&&m.tiles[0]!==m.tiles[1]}
export function decompositions(hand,melds=[]){
 if(melds.length>4||!melds.every(validMeld)||hand.length!==14-3*melds.length||hand.some(t=>t<0||t>=34))return [];
 let c=count(hand),all=count([...hand,...melds.flatMap(m=>m.tiles)]);
 if(all.some(n=>n>4))return [];
 if(!melds.length&&orphans.every(t=>c[t])&&orphans.reduce((s,t)=>s+c[t],0)===14)return [{orphan:true}];
 let result=[];
 function rec(pair,groups){let t=c.findIndex(x=>x>0);if(t<0){if(groups.length+melds.length===4)result.push({pair,groups});return}
  if(c[t]>=3){c[t]-=3;rec(pair,[...groups,{type:'pung',tiles:[t,t,t]}]);c[t]+=3}
  if(t<27&&t%9<7&&c[t+1]&&c[t+2]){c[t]--;c[t+1]--;c[t+2]--;rec(pair,[...groups,{type:'chow',tiles:[t,t+1,t+2]}]);c[t]++;c[t+1]++;c[t+2]++}
 }
 for(let t=0;t<34;t++)if(c[t]>=2){c[t]-=2;rec(t,[]);c[t]+=2}
 return result;
}
export function score(hand,melds=[],ctx={}){
 const rules={...DEFAULT,...ctx.rules},seat=ctx.seat??0,round=ctx.round??0,flowers=ctx.flowers||[];
 let ds=decompositions(hand,melds); if(!ds.length)return null;
 let all=[...hand,...melds.flatMap(m=>m.tiles)], suits=new Set(all.filter(t=>t<27).map(t=>Math.floor(t/9))),honors=all.some(t=>t>=27);
 let best=null;
 for(let d of ds){let patterns=[],limit=null;const add=(name,fan)=>patterns.push({name,fan});
  if(ctx.selfDraw&&!d.orphan)add('自摸 · Self draw',1);
  if(!flowers.length)add('無花 · No flowers',1);
  for(let f of flowers)if((f-34)%4===seat)add('正花 · Seat flower '+NAMES[f],1);
  if(rules.classicBonus){if(ctx.rob)add('搶槓 · Robbing a kong',1);if(ctx.replacement&&ctx.selfDraw)add('槓上開花 · Kong replacement win',1);if(ctx.last)add('海底 · Last tile',1);if(flowers.filter(f=>f<38).length===4)add('一台花 · Four flowers',2);if(flowers.filter(f=>f>=38).length===4)add('一台季 · Four seasons',2)}
  if(d.orphan)add('十三么 · Thirteen orphans',13);
  else {
   let gs=[...d.groups,...melds],ps=gs.filter(m=>!chowMeld(m)).map(m=>m.tiles[0]),chows=gs.length-ps.length;
   let dragons=ps.filter(t=>t>=31).length,winds=ps.filter(t=>t>=27&&t<=30).length;
   if(suits.size===1)add(honors?'混一色 · Half flush':'清一色 · Pure flush',honors?3:7);
   if(suits.size===0)add('字一色 · All honors',10);
   if(dragons===3)add('大三元 · Big three dragons',10);
   else if(dragons===2&&d.pair>=31)add('小三元 · Little three dragons',5);
   else for(let t of ps.filter(t=>t>=31))add(NAMES[t]+' · Dragon pung',1);
   if(winds===4)add('大四喜 · Big four winds',13);
   else if(winds===3&&d.pair>=27&&d.pair<=30)add('小四喜 · Little four winds',10);
   else{if(ps.includes(27+seat))add('門風 · Seat wind',1);if(ps.includes(27+round))add('圈風 · Round wind',1)}
   if(!chows&&suits.size>0)add('對對糊 · All pungs',3);
   if(chows===4&&(rules.allChowAnyPair||(d.pair<31&&d.pair!==27+seat&&d.pair!==27+round)))add('平糊 · All chows',1);
   if(rules.classicBonus){
    if(melds.length===4&&melds.every(m=>m.tiles.length===4))limit={name:'十八羅漢 · Four kongs',fan:18};
    if(!melds.length&&suits.size===1&&!honors){let c=count(hand),start=Math.floor(hand[0]/9)*9;if(c[start]>=3&&c[start+8]>=3&&Array.from({length:7},(_,i)=>c[start+i+1]).every(n=>n>=1))limit={name:'九蓮寶燈 · Nine gates',fan:15}}
   }
   if(suits.size>0&&all.every(isOrphan))add(honors?'混么九 · Mixed terminals':'清么九 · Pure terminals',honors?3:10);
  }
  let fan=patterns.reduce((s,p)=>s+p.fan,0);if(limit&&limit.fan>fan){patterns=[limit];fan=limit.fan}
  if(!best||fan>best.fan)best={fan,patterns:patterns.length?patterns:[{name:'雞糊 · Chicken hand',fan:0}]};
 }
 return best;
}
export function winScore(s,p,t=null,extra={}){let pl=s.players[p];return score(t===null?pl.hand:[...pl.hand,t],pl.melds,{rules:s.rules,seat:(p-s.dealer+4)%4,round:s.round%4,flowers:pl.flowers,selfDraw:t===null&&s.drawn!==null,replacement:s.replacement,last:s.wall.length===0,...extra})}
export const legalWin=(s,sc)=>!!sc&&sc.fan>=s.rules.minFan;
export function payout(winner,discarder,fan,rules=DEFAULT){let a=[0,0,0,0],u=rules.base*2**Math.min(fan,rules.cap);for(let p=0;p<4;p++)if(p!==winner){let loss=discarder===null?2*u:rules.payment==='full'?(p===discarder?4*u:0):(p===discarder?2*u:u);a[p]-=loss;a[winner]+=loss}return a}
function remove(h,t,n=1){while(n--){let i=h.indexOf(t);if(i<0)throw Error('Missing tile');h.splice(i,1)}}
function log(s,msg){s.log.unshift(msg);s.log=s.log.slice(0,36)}
function event(s,type,p=null,extra={}){s.eventSeq=(s.eventSeq||0)+1;(s.events??=[]).unshift({id:s.eventSeq,type,p,...extra});s.events=s.events.slice(0,60)}

function draw(s,p,tail=false){let pl=s.players[p],t;do{if(!s.wall.length)return null;t=tail?s.wall.pop():s.wall.shift();if(t>=34){pl.flowers.push(t);tail=true;log(s,`${pl.short} 補花 · ${NAMES[t]}`);event(s,'flower',p,{tile:t})}}while(t>=34);pl.hand.push(t);pl.passed=false;return t}
export function newGame({rules={},npcs=NPCS.slice(0,3),player=NPCS[3],scores=[1000,1000,1000,1000],dealer=0,round=0,handNo=0,repeats=0,history=[]}={}){
 let s={rules:{...DEFAULT,...rules},players:[{...player,characterId:player.characterId||player.id,id:'you',isHuman:true},...npcs].map((p,i)=>({...p,hand:[],melds:[],flowers:[],river:[],score:scores[i],passed:false})),wall:wall(),dealer,round,handNo,repeats,history,turn:dealer,phase:'discard',drawn:null,replacement:false,last:null,log:[],events:[],eventSeq:0,discardHistory:[],discardHistoryIncomplete:false,result:null};
 for(let n=0;n<13;n++)for(let i=0;i<4;i++)draw(s,(dealer+i)%4);
 s.players.forEach(p=>sort(p.hand));s.drawn=draw(s,dealer);log(s,`${WIND[round%4]}${handNo+1} · ${s.players[dealer].short} is dealer`);event(s,'dealer',dealer);return s
}
export function nextHand(s){let retain=s.result?.winner===s.dealer||(s.result?.winner===null&&!s.rules.drawPass);let dealer=retain?s.dealer:(s.dealer+1)%4;return newGame({rules:s.rules,player:((({hand,melds,flowers,river,score,passed,...p})=>p)(s.players[0])),npcs:s.players.slice(1).map(({hand,melds,flowers,river,score,passed,...p})=>p),scores:s.players.map(p=>p.score),dealer,round:s.round+(!retain&&s.handNo===3?1:0),handNo:retain?s.handNo:(s.handNo+1)%4,repeats:retain?s.repeats+1:0,history:s.history})}
export function finish(s,winner,discarder=null,sc=null,winningTile=null){
 let changes=winner===null?[0,0,0,0]:payout(winner,discarder,sc.fan,s.rules);
 s.players.forEach((p,i)=>p.score+=changes[i]);s.result={winner,discarder,score:sc,changes,winningTile,hand:winner===null?[]:[...s.players[winner].hand,...(discarder!==null?[winningTile]:[])].sort((a,b)=>a-b)};
 s.phase='result';event(s,winner===null?'draw':'win',winner,{from:discarder,fan:sc?.fan??0});log(s,winner===null?'流局 · Exhaustive draw':`${s.players[winner].short} ${discarder===null?'自摸':'食糊'} · ${sc.fan} 番`);
 s.history.unshift({round:`${WIND[s.round%4]}${s.handNo+1}`,winner:winner===null?'Draw':s.players[winner].short,winnerId:winner===null?null:s.players[winner].characterId||s.players[winner].id,fan:sc?.fan??0,change:changes[0]});s.history=s.history.slice(0,60);
}
export function beginDraw(s,p,tail=false){s.turn=p;s.last=null;s.replacement=tail;sort(s.players[p].hand);s.drawn=draw(s,p,tail);if(s.drawn===null){finish(s,null);return}event(s,'drawTile',p);s.phase='discard'}
// The actual draw retains its original hand index, even when it is a duplicate.
// Display the sorted rest independently so older saved games also work.
export function handView(s,p=0){
 const hand=s.players[p].hand,drawIndex=s.phase==='discard'&&s.turn===p&&s.drawn!==null&&s.drawn!==undefined?hand.lastIndexOf(s.drawn):-1;
 const indexed=hand.map((t,index)=>({t,index}));
 return {main:indexed.filter(x=>x.index!==drawIndex).sort((a,b)=>a.t-b.t||a.index-b.index),drawn:drawIndex>=0?indexed[drawIndex]:null};
}
// A chronological, immutable-in-order record of actual discards, separate from
// the live seat rivers used for tile conservation, scoring, and AI. Claimed
// discards remain visible in the history, marked as taken.
export function discardTimeline(s){
 if(Array.isArray(s.discardHistory))return s.discardHistory;
 let events=[...(s.events||[])].sort((a,b)=>a.id-b.id),history=[],last=null;
 for(let e of events){
  if(e.type==='discard'){last={id:e.id,p:e.p,t:e.tile,claimed:null,by:null};history.push(last)}
  else if(['chow','pung','kong'].includes(e.type)&&last&&last.p===e.from&&last.t===e.tile){last.claimed=e.type;last.by=e.p;last=null}
  else if(e.type==='added')last=null; // robbing a kong isn't a discard
  else if(e.type==='win'&&last&&e.from===last.p){last.claimed='win';last.by=e.p;last=null}
  else if(e.type==='drawTile')last=null;
 }
 s.discardHistory=history;
 const remaining=s.players.reduce((n,p)=>n+p.river.length,0),recorded=history.filter(x=>!x.claimed).length;
 s.discardHistoryIncomplete=(events.length>0&&events[0].id>1)||recorded!==remaining;
 return history;
}
function noteClaim(s,from,t,type,by){
 let h=discardTimeline(s),r=h.at(-1);
 if(r&&r.p===from&&r.t===t&&!r.claimed){r.claimed=type;r.by=by}
}
export function discard(s,p,t,index=null){
 if(s.phase!=='discard'||s.turn!==p||!s.players[p].hand.includes(t))return false;
 let history=discardTimeline(s),hand=s.players[p].hand;
 if(index!==null){if(!Number.isInteger(index)||hand[index]!==t)return false;hand.splice(index,1)}else remove(hand,t);
 sort(hand);s.players[p].river.push(t);s.drawn=null;s.replacement=false;s.last={p,t,rob:false};s.phase='claim';event(s,'discard',p,{tile:t});history.push({id:s.eventSeq,p,t,claimed:null,by:null});log(s,`${s.players[p].short} 出 ${NAMES[t]}`);return true
}
export function claimOptions(s,p){if(s.phase!=='claim'||!s.last||p===s.last.p)return [];let {p:from,t,rob}=s.last,pl=s.players[p],c=count(pl.hand),opts=[],sc=winScore(s,p,t,{selfDraw:false,rob,replacement:false});
 if((!s.rules.passWater||!pl.passed)&&legalWin(s,sc))opts.push({type:'win',score:sc});
 if(rob)return opts;
 if(pl.melds.length>=4)return opts;
 if(s.wall.length&&c[t]>=3)opts.push({type:'kong',tiles:[t,t,t]});
 if(c[t]>=2)opts.push({type:'pung',tiles:[t,t]});
 if(p===(from+1)%4&&t<27)for(let a=t-2;a<=t;a++){if(a<0||a%9>6||!sameSuit(a,t)||!sameSuit(a,a+2))continue;let ts=[a,a+1,a+2].filter(x=>x!==t);if(ts.every(x=>c[x]>=1))opts.push({type:'chow',tiles:ts})}
 return opts;
}
export function ownOptions(s,p){if(s.phase!=='discard'||s.turn!==p||s.drawn===null)return [];let pl=s.players[p],c=count(pl.hand),opts=[],sc=winScore(s,p);if(legalWin(s,sc))opts.push({type:'win',score:sc});if(s.wall.length){if(pl.melds.length<4)for(let t=0;t<34;t++)if(c[t]===4)opts.push({type:'concealed',tile:t});pl.melds.forEach((m,i)=>{if(m.type==='pung'&&c[m.tiles[0]])opts.push({type:'added',tile:m.tiles[0],i})})}return opts}
export function ownAction(s,p,o){if(o.type==='win'){finish(s,p,null,o.score,s.drawn);return}
 if(o.type==='concealed'){remove(s.players[p].hand,o.tile,4);s.players[p].melds.push({type:'concealed',tiles:Array(4).fill(o.tile),from:p});log(s,`${s.players[p].short} 暗槓 ${NAMES[o.tile]}`);event(s,'concealed',p);beginDraw(s,p,true)}
 if(o.type==='added'){s.last={p,t:o.tile,rob:true,i:o.i};s.phase='claim';log(s,`${s.players[p].short} 加槓 ${NAMES[o.tile]}`);event(s,'added',p,{tile:o.tile})}
}
export const priority=o=>o.type==='win'?3:o.type==='kong'||o.type==='pung'?2:o.type==='chow'?1:0;
export function resolve(s,decisions){
 let {p:from,t,rob,i}=s.last;
 for(let p=0;p<4;p++)if(p!==from&&claimOptions(s,p).some(o=>o.type==='win')&&decisions[p]?.type!=='win')s.players[p].passed=true;
 let sorted=Object.entries(decisions).filter(([,o])=>o&&o.type!=='pass').map(([p,o])=>({p:+p,o})).sort((a,b)=>priority(b.o)-priority(a.o)||((a.p-from+4)%4)-((b.p-from+4)%4));let pick=sorted[0];
 if(pick?.o.type==='win'){if(rob)remove(s.players[from].hand,t);else {noteClaim(s,from,t,'win',pick.p);s.players[from].river.pop();}finish(s,pick.p,from,pick.o.score,t);return}
 if(rob){let pl=s.players[from];remove(pl.hand,t);pl.melds[i].type='added';pl.melds[i].tiles.push(t);log(s,`${pl.short} 加槓成功`);beginDraw(s,from,true);return}
 if(!pick){beginDraw(s,(from+1)%4);return}
 let {p,o}=pick,pl=s.players[p];noteClaim(s,from,t,o.type,p);s.players[from].river.pop();o.tiles.forEach(t=>remove(pl.hand,t));sort(pl.hand);pl.melds.push({type:o.type,tiles:sort([...o.tiles,t]),from});s.last=null;s.turn=p;s.drawn=null;s.replacement=false;log(s,`${pl.short} ${{chow:'上',pung:'碰',kong:'槓'}[o.type]} ${NAMES[t]}`);event(s,o.type,p,{tile:t,from});if(o.type==='kong')beginDraw(s,p,true);else s.phase='discard'
}
// Exact conventional-hand shanten (distance from ready), plus thirteen orphans.
const shCache=new Map();
export function shanten(hand,open=0){
 let c=count(hand),key=open+':'+c.join('');if(shCache.has(key))return shCache.get(key);
 let best=8;
 function search(i,m,t,p){while(i<34&&!c[i])i++;if(i===34){best=Math.min(best,8-2*(m+open)-Math.min(t,Math.max(0,4-m-open))-p);return}
  if(m+open<4&&c[i]>=3){c[i]-=3;search(i,m+1,t,p);c[i]+=3}
  if(m+open<4&&i<27&&i%9<7&&c[i+1]&&c[i+2]){c[i]--;c[i+1]--;c[i+2]--;search(i,m+1,t,p);c[i]++;c[i+1]++;c[i+2]++}
  if(c[i]>=2){c[i]-=2;if(!p)search(i,m,t,1);if(t<4)search(i,m,t+1,p);c[i]+=2}
  if(t<4&&i<27){for(let k=1;k<=2;k++)if(i%9+k<9&&c[i+k]){c[i]--;c[i+k]--;search(i,m,t+1,p);c[i]++;c[i+k]++}}
  c[i]--;search(i,m,t,p);c[i]++;
 }
 search(0,0,0,0);
 if(!open)best=Math.min(best,13-orphans.filter(t=>c[t]).length-(orphans.some(t=>c[t]>=2)?1:0));
 if(shCache.size>25000)shCache.clear();shCache.set(key,best);return best;
}
// Opponents' concealed tiles (including hidden ends of dark kongs) and wall order are never consulted.
export function publicCount(s,p){return count([...s.players[p].hand,...s.players.flatMap((x,j)=>[...x.river,...x.melds.flatMap(m=>m.type==='concealed'&&j!==p?m.tiles.slice(1,3):m.tiles)])])}
const kind=profile=>profile.strategy==='attack'?'speed':profile.strategy||'balanced';
const suit=t=>t<27?Math.floor(t/9):-1;
function opponentPressure(s,j){let q=s.players[j];return .65+q.melds.length*.54+(s.wall.length<34?.7:0)+(s.wall.length<14?.65:0)+(q.river.length>12?.22:0)}
export function publicDanger(s,p,t,known=publicCount(s,p)){
 const per=s.players.map((q,j)=>{
  if(j===p)return 0;
  let danger=opponentPressure(s,j),meldTiles=q.melds.filter(m=>m.type!=='concealed').flatMap(m=>m.tiles),suits=meldTiles.filter(x=>x<27).map(suit);
  if(q.river.includes(t))danger*=.38; // HK has no permanent furiten: never assume absolutely safe.
  if(known[t]>=4)danger*=.25;else if(known[t]>=3)danger*=t>=27?.22:.63;
  if(t>=27)danger*=known[t]>=2?.60:1.08;
  else {if(t%9===0||t%9===8)danger*=.66;if(suits.length>=3&&suits.every(x=>x===suits[0]))danger*=suit(t)===suits[0]?1.45:.70}
  return danger;
 });
 return per;
}
export function nextSeatFeed(s,p,t,known=publicCount(s,p)){
 const q=s.players[(p+1)%4];let danger=publicDanger(s,p,t,known)[(p+1)%4];
 // Estimate chow/pung availability using public copies only, not their actual concealed tiles.
 if(t<27){let availability=0;for(let a=t-2;a<=t;a++)if(a>=0&&sameSuit(a,t)&&sameSuit(a,a+2)){let neighbors=[a,a+1,a+2].filter(x=>x!==t);availability+=neighbors.reduce((v,k)=>v*Math.max(0,4-known[k])/4,1)}danger+=availability*.72}
 if(known[t]<=1)danger+=.8;
 if(q.river.includes(t))danger*=.65;
 return danger;
}
function fanPotential(hand,melds,s,p,strategy){
 const a=[...hand,...melds.flatMap(m=>m.tiles)],c=count(a),hs=a.filter(t=>t>=27).length,suitCounts=[0,1,2].map(i=>a.filter(t=>suit(t)===i).length),dominant=Math.max(...suitCounts),value=[31,32,33,27+(p-s.dealer+4)%4,27+s.round%4].reduce((v,t)=>v+(c[t]>=3?1:c[t]===2?.45:0),0);
 let flush=(dominant+hs)/Math.max(a.length,1),pure=dominant/Math.max(a.length,1),pairs=c.filter(n=>n>=2).length,chows=melds.filter(chowMeld).length;
 let base=value*3+pairs*.35+(chows===0?pairs*.45:0)+(flush>.7?(flush-.7)*15:0);
 if(strategy==='flush')base+=(flush>.58?(flush-.58)*46:0)+(pure>.78?9:0);
 if(strategy==='pungs')base+=pairs*2.7+c.filter(n=>n>=3).length*1.8-chows*5.5;
 return base;
}
export function rankDiscards(s,p,hand=s.players[p].hand,melds=s.players[p].melds,profile=s.players[p]){
 let known=publicCount(s,p),strategy=kind(profile),skill=profile.skill||2,fast=strategy==='speed',block=strategy==='block',defense=strategy==='defense',builder=strategy==='flush'||strategy==='pungs';
 let late=s.wall.length<30,threat=s.players.some((q,j)=>j!==p&&q.melds.length>=2),dangerWeight=defense?(late||threat?28:13):block?10:fast?2:6;
 return [...new Set(hand)].map(t=>{let h=hand.slice();remove(h,t);let sh=shanten(h,melds.length),uke=0,improve=[];
  if(skill>=2||sh===0)for(let q=0;q<34;q++)if(known[q]<4&&shanten([...h,q],melds.length)<sh){uke+=4-known[q];improve.push(q)}
  let fan=fanPotential(h,melds,s,p,strategy),per=publicDanger(s,p,t,known),r=per.reduce((a,b)=>a+b,0),feed=nextSeatFeed(s,p,t,known);
  let fold=(defense||block)&&skill>=2&&late&&threat&&sh>=2;
  let fanWeight=builder?7:fast&&s.rules.minFan===0?.1:fast?1.6:2.5;
  let v=-sh*(fold?65:builder?88:110)+uke*(skill===3?2.3:1.5)+fan*fanWeight-r*dangerWeight-feed*(block?(late||threat?26:18):0);
  if(sh===0){let legal=0,self=0,big=0;for(let q of improve){let context={rules:s.rules,seat:(p-s.dealer+4)%4,round:s.round%4,flowers:s.players[p].flowers},sc=score([...h,q],melds,context);if(legalWin(s,sc)){legal+=4-known[q];big+=Math.min(sc.fan,8)*(4-known[q])}else if(legalWin(s,score([...h,q],melds,{...context,selfDraw:true})))self+=4-known[q]}v+=legal*(fast?8:5)+self*2+(builder?big*.9:0);if(!legal&&!self)v-=skill===3?145:skill===2?100:45;}
  return {t,sh,uke,improve,risk:r,feed,fan,value:v}
 }).sort((a,b)=>b.value-a.value)
}
export function aiDiscard(s,p,rng=Math.random){let r=rankDiscards(s,p);return r[s.players[p].skill===1&&r.length>1&&rng()<.28?1:0].t}
export function aiClaim(s,p,opts){let win=opts.find(o=>o.type==='win');if(win)return win;if(!opts.length)return null;
 let pl=s.players[p],strategy=kind(pl),fast=strategy==='speed',builder=strategy==='flush'||strategy==='pungs',block=strategy==='block',defense=strategy==='defense',before=shanten(pl.hand,pl.melds.length),base=fanPotential(pl.hand,pl.melds,s,p,strategy),best=null,value=-Infinity;
 for(let o of opts){let h=pl.hand.slice();o.tiles.forEach(t=>remove(h,t));let melds=[...pl.melds,{type:o.type,tiles:sort([...o.tiles,s.last.t])}],pot=fanPotential(h,melds,s,p,strategy);
 let after=o.type==='kong'?shanten(h,melds.length):Math.min(...[...new Set(h)].map(t=>{let a=h.slice();remove(a,t);return shanten(a,melds.length)}));
 let gain=before-after,v=gain*15+(pot-base)*(builder?3:1.5)+(fast?7:block?3:defense?-5:0)-(o.type==='chow'?(strategy==='pungs'?18:builder?6:fast?0:2):0);
 // A fast player prioritizes lawful small hands; builders avoid sacrificing their chosen pattern.
 if(strategy==='flush'&&o.type==='chow'&&pot<base-2&&gain<=1)continue;
 if(strategy==='pungs'&&o.type==='chow'&&gain<=1)continue;
 if(s.rules.minFan>0&&after===0&&o.type!=='kong'){
  let can=false;for(let t of new Set(h)){let remain=h.slice();remove(remain,t);for(let q=0;q<34;q++){let sc=score([...remain,q],melds,{rules:s.rules,seat:(p-s.dealer+4)%4,round:s.round%4,flowers:pl.flowers,selfDraw:true});if(legalWin(s,sc)){can=true;break}}if(can)break}if(!can)v-=30;
 }
 if(after<=before&&(gain>0||o.type==='kong'||v>(fast?1:builder?3:5))&&v>value&&v>(defense?1:-1)){best=o;value=v}
 }
 return best
}
export function aiKong(s,p,opts,rng=Math.random){let pl=s.players[p],strategy=kind(pl),o=opts.find(o=>o.type==='concealed'||o.type==='added');if(!o)return null;let late=s.wall.length<15,prob=strategy==='defense'||strategy==='block'?(late?.12:.55):strategy==='pungs'?.95:strategy==='flush'?.76:.85;return rng()<prob?o:null}
