import * as E from './engine.js';
import {tileURL,TILE_LABELS,EN_LABELS} from './tiles.js';
import {lang,tr,wind,fan,tileName,name,who,tag,skill,temper,meld,pattern,speciesName,eventText,localizeStatic} from './locale.js';
import {speakLine,flowerRemark} from './talk.js';
import {createSfx,SOUND_EVENTS} from './sfx.js';
import {normalizeViewport,zoomStep,installTableGestures} from './table-viewport.js';
const $=id=>document.getElementById(id);
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const read=(key,fallback)=>{try{return JSON.parse(localStorage.getItem(key))??fallback}catch{return fallback}};
const save=(key,v)=>{try{localStorage.setItem(key,JSON.stringify(v))}catch{}};
let roster=E.mergeRoster(read('hk-tea-roster',E.NPCS)),picked=read('hk-tea-picks',['bun','bao','po']),playerId=read('hk-tea-player','miu'),randomMode=read('hk-tea-random-npcs',true),rules={...E.DEFAULT,...read('hk-tea-rules',{})},speed=read('hk-tea-speed',650),sound=read('hk-tea-sound',false);
const sfx=createSfx(sound);
if(!roster.some(p=>p.id===playerId))playerId='miu';
const profile=id=>roster.find(p=>p.id===id)||E.NPCS[3];
const pickedNPCs=(random=randomMode)=>E.chooseOpponents(roster,playerId,picked,random);
let s=read('hk-tea-state-v2',null);
if(!s||s.players?.length!==4||!s.rules||!s.wall||!['discard','claim','result'].includes(s.phase))s=E.newGame({rules,player:profile(playerId),npcs:pickedNPCs()});
else if(!s.players[0].characterId){let old=s.players[0],chosen=roster.find(p=>p.id==='miu'&&!s.players.slice(1).some(q=>q.id===p.id))||roster.find(p=>!s.players.slice(1).some(q=>q.id===p.id));s.players[0]={...old,...chosen,characterId:chosen.id,id:'you',isHuman:true};if(!read('hk-tea-player',null))playerId=chosen.id}
// Refresh built-in personalities without altering the saved hand, scores or custom characters.
s.players=s.players.map(p=>{let fresh=roster.find(q=>q.id===(p.characterId||p.id));return fresh?{...p,strategy:fresh.strategy,skill:fresh.skill,tag:fresh.tag,temper:fresh.temper}:p});
s.events??=[];s.eventSeq??=0;E.discardTimeline(s);
let talkEnabled=read('hk-tea-talk',true),talkTimer=null,talkQueue=[],seenEvent=s.eventSeq,waitSince=0,urgeCount=0,lastWaitKey='',talkBusy=false;
let selected=null,hint=null,timer=null,modalType='',resultShown=false,ownPassed=false,toastTimer,rosterDraft=[],draftPlayer=playerId,draftRandom=randomMode,rosterMode='player',publicSig='';
const Chinese=['一','二','三','四','五','六','七','八','九'];
const windEN=['East','South','West','North'];
let stage=null,tableView=normalizeViewport();
function applyTableView(v){
 tableView=normalizeViewport(v);
 const z=tableView.zoom,zoomed=z>1.001;
 const surface=$('tableViewport');
 surface.classList.toggle('table-zoomed',zoomed);
 $('tableZoomOut').disabled=z<=1.001;$('tableZoomIn').disabled=z>=2.999;
 $('tableZoomReset').textContent=(Math.round(z*100)/100)+'×';
 $('tableZoomReset').setAttribute('aria-label',tr('還原視角，現時 '+Math.round(z*100)+'%','Reset table view, current '+Math.round(z*100)+'%'));
 $('tableZoomHelp').hidden=!zoomed;
 $('fallbackScene').style.transform=`translate(${tableView.x*100}%, ${tableView.y*100}%) scale(${z})`;
 stage?.setViewport(tableView);
}
function initTableView(){
 $('tableZoomOut').onclick=()=>applyTableView(zoomStep(tableView,-1));
 $('tableZoomIn').onclick=()=>applyTableView(zoomStep(tableView,1));
 $('tableZoomReset').onclick=()=>applyTableView({});
 installTableGestures($('tableViewport'),()=>tableView,applyTableView);
 applyTableView(tableView);
}
function stageUnavailable(){stage=null;$('viewMode').hidden=true;applyTableView(tableView)}

let mobileLarge=read('hk-tea-large-hand-v3',false),seniorMode=read('hk-tea-senior-mode',false)===true;
function applySeniorMode(value,remember=true){
 seniorMode=!!value;
 $('gameApp').classList.toggle('senior-mode',seniorMode);
 $('modal').classList.toggle('senior-dialog',seniorMode);
 const button=$('seniorMode');
 button.textContent=seniorMode?tr('退出長者模式','Exit senior mode'):tr('長者模式','Senior mode');
 button.setAttribute('aria-pressed',String(seniorMode));button.setAttribute('aria-label',button.textContent);
 button.title=button.textContent;
 if(remember){save('hk-tea-senior-mode',seniorMode);render()}
}
function initSeniorMode(){
 $('seniorMode').onclick=()=>applySeniorMode(!seniorMode);
 $('moreMenu').onclick=showMoreMenu;
 applySeniorMode(seniorMode,false);
}
function showMoreMenu(){
 const choices=[
 ['moreSettings',tr('設定','Settings'),'settings'],
 ['moreRoster',tr('揀角色','Characters'),'roster'],
 ['moreRules',tr('牌例','Rules'),'rules'],
 ['moreTiles',tr('認牌','Tile guide'),'tiles'],
 ['morePublic',tr('枱面花牌及副露','Public tiles'),'allPublic'],
 ['moreHistory',tr('戰績','Match history'),'history'],
 ['moreLog',tr('牌局動態','Table log'),'tableLog'],
 ['moreSound',sound?tr('關閉聲效','Mute sound'):tr('開啟聲效','Enable sound'),'sound'],
 ['moreLanguage',tr('切換英文','Switch to Chinese'),'language']
 ];
 openModal('more',tr('更多功能','More options'),'',`<div class="more-options-grid">${choices.map(([id,label])=>`<button id="${id}" type="button">${esc(label)}</button>`).join('')}</div><div class="modal-footer"><button id="moreDone" class="modal-button">${tr('返回牌局','Back to game')}</button></div>`);
 for(let [id,,target] of choices)$(id).onclick=()=>{ $(target).onclick();if(target==='sound')showMoreMenu() };
 $('moreDone').onclick=()=>closeModal();
}

function face(t){return `<img class="tile-art" src="${tileURL(t)}" alt="" draggable="false">`}
function tile(t,cls='',btn=false,idx=-1){let tag=btn?'button':'span',drawn=cls.split(/\s+/).includes('drawn');return `<${tag} class="tile ${cls}" title="${esc(tileName(t))}" ${drawn?`data-draw-label="${tr('新摸','Drawn')}"`:''} ${btn?`data-index="${idx}" aria-label="${drawn?tr('新摸，','New draw, '):''}${tr('選擇','Select ')}${esc(tileName(t))}" aria-pressed="${selected===idx}"`:''}><span class="face">${face(t)}</span></${tag}>`}
const species=E.NPCS.map(p=>p.avatar);
const speciesEmoji=Object.fromEntries(E.NPCS.map(p=>[p.emoji,p.avatar]));
const zodiacOrder=['rat','cow','tiger','rabbit','dragon','snake','horse','goat','monkey','rooster','dog','pig'];
const zodiacNames=['鼠','牛','虎','兔','龍','蛇','馬','羊','猴','雞','狗','豬'];
function portrait(p){let sp=species.includes(p.avatar)?p.avatar:speciesEmoji[p.emoji]||'custom';return `<div class="portrait ${sp}" role="img" aria-label="${esc(name(p))}">${sp==='custom'?esc(p.emoji||'🐾'):''}</div>`}
function pub(p){return p.melds.map(m=>`<span class="meld-group" title="${meld(m.type)}">${m.tiles.map((t,i)=>m.type==='concealed'&&(i===0||i===3)?`<span class="tile tile-back" title="${tr('暗牌','Concealed tile')}"><span class="face">◆</span></span>`:tile(t)).join('')}</span>`).join('')+p.flowers.map(t=>tile(t,'flower-tile')).join('')}
function seat(p,i){let active=(s.turn===i&&s.phase==='discard')||(s.phase==='claim'&&s.last?.p===i);return `${portrait(p)}<div class="seat-info"><b><span class="seat-wind">${wind((i-s.dealer+4)%4)}</span> ${esc(name(p))} ${i===s.dealer?tr('· 莊','· Dealer'):''}</b><small>${active&&s.phase!=='result'?tr('諗牌中…','Thinking…'):tag(p)+' · '+tr(p.hand.length+'隻牌',p.hand.length+' tiles')}</small><div class="concealed" aria-label="${tr(p.hand.length+'隻暗牌',p.hand.length+' concealed tiles')}">${'<i></i>'.repeat(p.hand.length)}</div></div><div class="seat-public">${pub(p)}</div>`}
function currentOptions(){return s.phase==='claim'&&s.last&&s.last.p!==0?E.claimOptions(s,0):[]}
const claimKey=()=>s.phase==='claim'&&s.last?[s.eventSeq,s.last.p,s.last.t,!!s.last.rob].join(':'):null;
const sameClaim=(a,b)=>a?.type===b?.type&&JSON.stringify(a?.tiles||[])===JSON.stringify(b?.tiles||[]);
function actionLabel(o){return ({win:tr('食糊','Win')+' · '+fan(o.score?.fan),chow:meld('chow')+' '+(o.tiles?[...o.tiles,s.last?.t].filter(x=>x!==undefined).sort((a,b)=>a-b).map(tileName).join(' '):''),pung:meld('pung'),kong:tr('槓','Kong'),concealed:meld('concealed')+' '+tileName(o.tile),added:meld('added')+' '+tileName(o.tile)})[o.type]}
function latestDiscard(){return s.last&&!s.last.rob?{...s.last,idx:s.players[s.last.p].river.length-1}:s.uiLast||null}
function publicTiles(p,kind,i,interactive=false,start=0){let tiles=p[kind];return tiles.length?tiles.slice(start).map((t,j)=>{j+=start;let art=tile(t,kind==='river'&&latestDiscard()?.p===i&&latestDiscard()?.idx===j&&latestDiscard()?.t===t?'latest-public':'');return interactive&&kind==='river'?`<button class="public-zoom-tile" data-river-seat="${i}" data-river-index="${j}" aria-label="${esc(tr('放大','Enlarge ')+tileName(t))}">${art}</button>`:art}).join(''):'<span class="no-public">—</span>'}
let zoomSeat=-1,zoomTarget=null,zoomPage=-1,zoomLevel=read('hk-tea-river-zoom',1.5);
if(![1,1.5,2].includes(zoomLevel))zoomLevel=1.5;
function historyArt(r,i,preview=false){
 const h=E.discardTimeline(s),latest=i===h.length-1,claimed=r.claimed;
 const label=tr('第'+(i+1)+'隻：','Discard '+(i+1)+': ')+tileName(r.t)+(claimed?tr('（已叫牌）',' (claimed)'):'');
 return `<button class="public-zoom-tile chronological-tile ${preview&&i<h.length-8?'older-preview':''} ${claimed?'claimed-history':''}" data-history-index="${i}" aria-label="${esc(label)}" title="${esc(label)}">${tile(r.t,latest?'latest-public':'')}${claimed?`<span class="claimed-tag" aria-hidden="true">${claimed==='win'?tr('食','W'):tr('叫','C')}</span>`:''}</button>`;
}
function timelineSelection(seat,index){
 const h=E.discardTimeline(s),live=h.map((r,i)=>({r,i})).filter(x=>x.r.p===seat&&!x.r.claimed),missing=Math.max(0,s.players[seat].river.length-live.length),match=live[index-missing];
 return match&&match.r.t===s.players[seat].river[index]?match.i:null;
}
function showRiverZoom(seat=-1,index=null){
 // A tap on the 3D table also opens the chronological view, focused on that tile.
 const hi=seat>=0&&index!==null?timelineSelection(seat,index):null;
 zoomSeat=seat>=0&&index!==null&&hi===null?seat:-1;
 zoomTarget=hi!==null?{history:hi}:zoomSeat>=0?{seat,index}:null;zoomPage=-1;renderRiverZoom();
}
function showTimelineTile(index){zoomSeat=-1;zoomTarget={history:index};zoomPage=-1;renderRiverZoom()}
function renderRiverZoom(){
 const history=E.discardTimeline(s),all=zoomSeat===-1;
 const items=all?history.map((r,i)=>({r,i})):s.players[zoomSeat].river.map((t,i)=>({r:{t,p:zoomSeat},i}));
 const target=zoomTarget?(Number.isInteger(zoomTarget.history)?history[zoomTarget.history]:Number.isInteger(s.players[zoomTarget.seat]?.river[zoomTarget.index])?{t:s.players[zoomTarget.seat].river[zoomTarget.index],p:zoomTarget.seat}:null):null;
 const pageSize=zoomLevel===1?24:zoomLevel===1.5?16:8,pages=Math.max(1,Math.ceil(items.length/pageSize));
 if(zoomPage===-1)zoomPage=target&&all&&Number.isInteger(zoomTarget.history)?Math.floor(zoomTarget.history/pageSize):pages-1;
 zoomPage=Math.min(pages-1,Math.max(0,zoomPage));
 const start=zoomPage*pageSize,page=items.slice(start,start+pageSize);
 openModal('riverZoom',tr('出牌次序','Discard order'),tr('由早到遲排列；淡色「叫」或「食」係已被取走嘅牌。','Oldest to newest. Dimmed C/W tiles were claimed.'),`
 <div class="zoom-controls"><div class="zoom-seats" role="group" aria-label="${tr('睇邊家','Choose seat')}">${[-1,0,1,2,3].map(i=>`<button data-zoom-seat="${i}" class="${i===zoomSeat?'chosen':''}" aria-pressed="${i===zoomSeat}">${i===-1?tr('全部次序','All in order'):esc(wind((i-s.dealer+4)%4)+' '+who(s.players[i]))}</button>`).join('')}</div><div class="zoom-levels" role="group" aria-label="${tr('放大倍數','Magnification')}">${[1,1.5,2].map(n=>`<button data-zoom-level="${n}" class="${zoomLevel===n?'chosen':''}" aria-pressed="${zoomLevel===n}">${n}×</button>`).join('')}</div></div>
 ${all&&s.discardHistoryIncomplete?`<p class="legacy-history-note">${tr('舊局較早嘅出牌次序未有保存；可到各家睇現有牌河。','Earlier discards in this saved hand have no recorded order. See individual rivers.')}</p>`:''}
 ${target?`<div class="zoom-focus">${tile(target.t)}<div><b>${esc(tileName(target.t))}</b><small>${all?tr('第'+(zoomTarget.history+1)+'隻記錄','Recorded discard '+(zoomTarget.history+1)):esc(who(s.players[target.p]))}${target.claimed?' · '+tr('已被叫牌','Claimed'):''}</small></div></div>`:''}
 <div class="timeline-pages"><button id="earlierRiver" ${zoomPage===0?'disabled':''}>${tr('較早','Earlier')}</button><b>${items.length?start+1:0}–${Math.min(items.length,start+pageSize)} / ${items.length}</b><button id="laterRiver" ${zoomPage===pages-1?'disabled':''}>${tr('較新','Later')}</button></div>
 <div class="river-zoom-grid" style="--zoom-tile-width:${Math.round(42*zoomLevel)}px"><div class="public-detail-tiles zoomed-tiles timeline-zoom">${page.length?page.map(({r,i})=>all?historyArt(r,i):`<button class="public-zoom-tile" data-river-index="${i}" data-river-seat="${zoomSeat}" aria-label="${esc(tileName(r.t))}">${tile(r.t)}</button>`).join(''):'<span class="no-public">—</span>'}</div></div>
 <div class="modal-footer"><button id="doneRiverZoom" class="modal-button">${tr('關閉','Close')}</button></div>`);
 $('modalBody').querySelectorAll('[data-zoom-seat]').forEach(b=>b.onclick=()=>{zoomSeat=Number(b.dataset.zoomSeat);zoomTarget=null;zoomPage=-1;renderRiverZoom()});
 $('modalBody').querySelectorAll('[data-zoom-level]').forEach(b=>b.onclick=()=>{zoomLevel=Number(b.dataset.zoomLevel);zoomPage=-1;save('hk-tea-river-zoom',zoomLevel);renderRiverZoom()});
 $('modalBody').querySelectorAll('[data-history-index]').forEach(b=>b.onclick=()=>{zoomTarget={history:Number(b.dataset.historyIndex)};renderRiverZoom()});
 $('modalBody').querySelectorAll('[data-river-index]').forEach(b=>b.onclick=()=>{zoomTarget={seat:Number(b.dataset.riverSeat),index:Number(b.dataset.riverIndex)};renderRiverZoom()});
 $('earlierRiver').onclick=()=>{if(zoomPage>0){zoomTarget=null;zoomPage--;renderRiverZoom()}};
 $('laterRiver').onclick=()=>{if(zoomPage<pages-1){zoomTarget=null;zoomPage++;renderRiverZoom()}};
 $('doneRiverZoom').onclick=()=>closeModal();
}

function renderPublic(){
 if(s.last&&!s.last.rob)s.uiLast=latestDiscard();
 const h=E.discardTimeline(s),flowers=s.players.flatMap(p=>p.flowers),sig=JSON.stringify([h,flowers,s.discardHistoryIncomplete]);
 if(sig===publicSig)return;publicSig=sig;
 $('riverCount').textContent=tr(h.length+'隻 · 最新喺後',h.length+' · Newest last');
 const preview=h.slice(-16),start=h.length-preview.length;
 $('trayRiver').style.cssText='--public-count:'+Math.max(1,preview.length);
 $('trayRiver').innerHTML=preview.length?preview.map((r,i)=>historyArt(r,start+i,true)).join(''):'<span class="no-public">—</span>';
 $('trayRiver').querySelectorAll('[data-history-index]').forEach(b=>b.onclick=()=>showTimelineTile(Number(b.dataset.historyIndex)));
 $('trayFlowers').style.cssText='--public-count:'+Math.max(1,flowers.length);
 $('trayFlowers').innerHTML=flowers.length?flowers.map(t=>tile(t)).join(''):'<span class="no-public">—</span>';
}
function showPublic(){openModal('public',tr('枱面牌','Public tiles'),tr('四家花牌、牌河及副露。','All four players’ flowers, discards and exposed sets.'),s.players.map((p,i)=>`<section class="public-detail"><h3>${wind((i-s.dealer+4)%4)} · ${i===0?tr('你 · ','You · '):''}${esc(name(p))}</h3><small>${tr('花牌','Flowers')} (${p.flowers.length})</small><div class="public-detail-tiles">${publicTiles(p,'flowers',i)}</div><small>${tr('打出嘅牌','Discards')} (${p.river.length})</small><div class="public-detail-tiles">${publicTiles(p,'river',i)}</div>${p.melds.length?`<small>${tr('副露','Melds')}</small><div class="public-detail-tiles">${pub({...p,flowers:[]})}</div>`:''}</section>`).join('')+`<div class="modal-footer"><button id="donePublic" class="modal-button">${tr('關閉','Close')}</button></div>`);$('donePublic').onclick=()=>closeModal()}
function render(){
 renderPublic();
 $('roundWind').textContent=wind(s.round%4);$('roundTitle').textContent=tr(`${E.WIND[s.round%4]}${Chinese[s.handNo]}局`,`${windEN[s.round%4]} ${s.handNo+1}`);$('dealer').textContent=tr('莊家：','Dealer: ')+who(s.players[s.dealer])+(s.repeats?tr(' · 連莊 ',' · Repeat ')+s.repeats:'');$('wallCount').innerHTML=String(s.wall.length)+'<span class="wall-unit">'+tr(' 隻','')+'</span>';$('minFan').innerHTML=`${fan(s.rules.minFan)}`;$('payment').textContent=s.rules.payment==='full'?tr('全銃','Full'):tr('半銃','Half');
 for(let i=1;i<4;i++){let el=$('seat'+i);el.innerHTML=seat(s.players[i],i);el.classList.toggle('active',s.phase==='discard'&&s.turn===i)}
 let me=s.players[0],active=s.phase==='discard'&&s.turn===0;
 $('you').classList.toggle('active',active);$('you').innerHTML=`${portrait(me)}<div><b>${wind((0-s.dealer+4)%4)} ${tr('你','You')} · ${esc(name(me))} ${s.dealer===0?tr('· 莊','· Dealer'):''}</b><small>${me.score.toLocaleString()} ${tr('分','pts')}</small></div>`;
 $('public0').innerHTML=pub(me);$('public0').style.cssText='--public-own-count:'+Math.max(1,me.flowers.length+me.melds.reduce((n,m)=>n+m.tiles.length,0))+';';
 $('you').title=tr('揀角色','Choose your character');$('you').setAttribute('role','button');$('you').tabIndex=0;$('you').onclick=()=>showRoster();$('you').onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();showRoster()}};
 let opts=currentOptions(),own=active&&!ownPassed?E.ownOptions(s,0):[];
 const view=E.handView(s,0);
 const makeTile=({t,index},drawn=false)=>tile(t,`${active?'clickable':''} ${selected===index?'selected':''} ${hint?.t===t?'suggested':''} ${drawn?'drawn':''}`,active,index);
 $('hand').innerHTML=view.main.map(x=>makeTile(x)).join('');
 $('hand').style.cssText='--hand-count:'+Math.max(view.main.length,1);
 $('drawSlot').hidden=!view.drawn;
 $('drawSlot').innerHTML=view.drawn?`<span class="draw-label">${tr('新摸','Drawn')}</span>${makeTile(view.drawn,true)}`:'';
 const mainCount=Math.max(1,view.main.length);
 $('handRail').style.cssText='--rack-main:'+mainCount+';--rack-large-cols:'+Math.min(mainCount,7)+';--rack-senior-cols:'+Math.min(7,Math.max(1,view.main.length+(view.drawn?1:0)));
 $('handRail').classList.toggle('has-draw',!!view.drawn);
 $('handRail').classList.toggle('large-rack',!!(mobileLarge||seniorMode));
 for(let el of [$('hand'),$('drawSlot')])el.querySelectorAll('button').forEach(b=>b.onclick=()=>{selected=Number(b.dataset.index);playSound('tap');render()});
 $('hand').classList.toggle('mobile-large',!!(mobileLarge||seniorMode));
 $('handLayout').textContent=mobileLarge?tr('單排','Single row'):tr('大牌','Large tiles');
 $('handLayout').setAttribute('aria-label',mobileLarge?tr('切換單排','Switch to compact single row'):tr('切換大牌','Switch to large two-row hand'));
 try{stage?.update(s,selected)}catch(err){console.warn('3D stage fallback:',err);document.querySelector('.scene').classList.remove('is-3d');$('stage3d').hidden=true;stage?.dispose();stageUnavailable()}

 for(let i=0;i<4;i++){let el=$('river'+i);el.innerHTML=publicTiles(s.players[i],'river',i,true);el.querySelectorAll('[data-river-index]').forEach(b=>b.onclick=()=>showRiverZoom(i,Number(b.dataset.riverIndex)))}
 ['N','E','S','W'].forEach((d,i)=>{$('wall'+d).innerHTML='<i></i>'.repeat(Math.min(18,Math.ceil(Math.max(0,s.wall.length-i*36)/2)))});
 let last=s.last||s.uiLast;$('latest').innerHTML=last?`<small>${esc(who(s.players[last.p]))} ${last.rob?meld('added'):tr('打出','discards')}</small>${tile(last.t)}`:'';
 let turn=s.phase==='result'?tr('本局完結','Hand complete'):active?tr('到你喇！','Your turn'):s.phase==='claim'&&opts.length?tr('等你叫牌 · 已暫停','Paused · Your claim'):s.phase==='claim'?tr('等候叫牌…','Checking claims…'):tr(name(s.players[s.turn])+'諗牌中…',name(s.players[s.turn])+' is thinking…');
 let sub=s.phase==='result'?tr('查看結果或開下一局。','Review the result or start the next hand.'):s.phase==='claim'&&opts.length?tr((s.last.rob?'搶槓：':'打出：')+tileName(s.last.t)+' · 揀叫牌或過',''+(s.last.rob?'Rob kong: ':'Discard: ')+tileName(s.last.t)+' · Claim or pass'):active?(selected!==null?(hint?.t===me.hand[selected]?tr('建議打 '+tileName(hint.t)+' · '+hint.uke+'隻有效牌','Suggest '+tileName(hint.t)+' · '+hint.uke+' effective tiles'):tr('已揀'+tileName(me.hand[selected])+'，撳出牌。','Selected '+tileName(me.hand[selected])+' · Confirm discard.')) :view.drawn?tr('摸到 '+tileName(view.drawn.t)+'，揀牌再出牌。','Drew '+tileName(view.drawn.t)+'. Select a tile to discard.'):tr('揀一隻牌，再撳出牌。','Select a tile, then confirm discard.')):tr('等候你嘅回合。','Wait for your turn.');
 $('turnText').textContent=turn;$('turnSub').textContent=sub;$('turnDot').classList.toggle('ready',active||opts.length>0);
 $('turnBar').classList.toggle('claim-pending',opts.length>0);
 $('claimTile').hidden=!opts.length;$('claimTile').innerHTML=opts.length?tile(s.last.t):'';
 const actions=$('actions');actions.innerHTML='';
 function button(label,cls,fn,disabled=false){const b=document.createElement('button');b.className=cls;b.textContent=label;b.disabled=disabled;b.onclick=fn;actions.append(b)}
 if(s.phase==='result'){button(tr('查看結果','Results'),'gold',showResult);button(tr('下一局','Next hand'),'pass',next)}
 else if(opts.length){const key=claimKey();opts.forEach(o=>button(actionLabel(o),o.type==='win'?'win':'claim',()=>userClaim(o,key)));button(tr('過','Pass'),'pass',()=>userClaim(null,key))}
 else if(active){own.forEach(o=>button(actionLabel(o),o.type==='win'?'win':'claim',()=>{selected=null;hint=null;E.ownAction(s,0,o);ownPassed=false;update()}));button(tr('出牌','Discard'),'gold',()=>{if(selected===null)return;let index=selected,t=me.hand[index];if(!E.discard(s,0,t,index))return;selected=null;hint=null;ownPassed=false;update()},selected===null)}
 else button(tr('等待中','Wait'),'secondary',()=>{},true);
 $('mates').innerHTML=s.players.slice(1).map((p,i)=>`<div class="mate ${s.turn===i+1&&s.phase==='discard'?'active':''}">${portrait(p)}<div class="mate-info"><b>${esc(name(p))}</b><small>${tag(p)} · ${skill(p)} · ${temper(p)}</small></div><div class="mate-score"><b>${p.score.toLocaleString()}</b><small>${wind((i+1-s.dealer+4)%4)}</small></div></div>`).join('');
 $('log').innerHTML=s.events.filter(e=>e.type!=='drawTile'&&e.type!=='discard').map(e=>`<div class="log-line">${esc(eventText(e,s.players))}</div>`).join('');$('turnNumber').textContent=tr(E.discardTimeline(s).length+'隻牌',E.discardTimeline(s).length+' discards');
 $('sound').textContent=sound?'🔊':'🔇';$('sound').ariaPressed=sound;$('sound').title=sound?tr('關閉聲效','Mute sound effects'):tr('開啟聲效','Enable sound effects');$('sound').setAttribute('aria-label',$('sound').title);
 save('hk-tea-state-v2',s)
}
function update(){clearTimeout(timer);render();checkTalk();pumpTalk();if(modalType)return;
 if(s.phase==='result'){if(!resultShown){resultShown=true;timer=setTimeout(showResult,talkEnabled&&talkBusy?(talkQueue.length?7600:4200):1850)}return}
 if(s.phase==='claim'){if(currentOptions().length)return;const key=claimKey();timer=setTimeout(()=>resolveClaims(undefined,key),Math.max(120,speed*.35));return}
 if(s.turn!==0)timer=setTimeout(aiTurn,speed)
}
function resolveClaims(user,key){
 if(s.phase!=='claim'||modalType||key!==claimKey())return;
 const options=currentOptions();
 // Undefined = automatic NPC-only resolution; null = owner's deliberate Pass.
 // No scheduled callback, including a stale callback, can auto-pass a claim.
 if(user===undefined&&options.length)return;
 if(user!==undefined&&(!options.length||(user!==null&&!options.some(o=>sameClaim(o,user)))))return;
 let d={};for(let p=1;p<4;p++){if(p===s.last.p)continue;let opts=E.claimOptions(s,p);let o=E.aiClaim(s,p,opts);if(o)d[p]=o}if(user)d[0]=user;
 E.resolve(s,d);selected=null;hint=null;ownPassed=false;update()}
function userClaim(o,key){resolveClaims(o,key)}
function aiTurn(){if(s.phase!=='discard'||s.turn===0||modalType)return;let p=s.turn,opts=E.ownOptions(s,p),win=opts.find(o=>o.type==='win');if(win){E.ownAction(s,p,win);update();return}
 let kong=E.aiKong(s,p,opts);if(kong){E.ownAction(s,p,kong);update();return}
 let t=E.aiDiscard(s,p);E.discard(s,p,t);update()
}
function next(){closeModal(false);s=E.nextHand(s);clearTalk();welcomeTalk();playSound('shuffle');publicSig='';selected=null;hint=null;resultShown=false;ownPassed=false;resetCoach();update()}
function resetCoach(){$('coachContent').innerHTML=`<div class="coach-illustration">茶</div><p>${tr('需要提示？','Need help?')}</p><small>${tr('只根據你嘅手牌同公開牌分析。','Uses only your hand and visible tiles.')}</small><button id="sideHint" class="secondary wide">${tr('分析手牌','Analyse hand')}</button>`;$('sideHint').onclick=showHint}
function showHint(){if(s.phase!=='discard'||s.turn!==0){toast(tr('等你出牌先','Available on your turn'));return}let a=E.rankDiscards(s,0,s.players[0].hand,s.players[0].melds,{strategy:'balanced',skill:3})[0];hint=a;selected=s.players[0].hand.indexOf(a.t);$('coachContent').innerHTML=`<div class="hint-result">${tile(a.t)}<div><p>${tr('打','Discard ')}${tileName(a.t)}</p><small>${a.sh===0?tr('聽牌','Ready'):tr(a.sh+'向聽',a.sh+' steps to ready')} · ${tr(a.uke+'隻有效牌',a.uke+' effective tiles')}</small></div></div><small style="margin-top:10px">${tr('進張（未必夠番）：','Improving draws (may not meet minimum fan):')}</small><div class="waits">${a.improve.length?a.improve.map(t=>tile(t)).join(''):'–'}</div><button class="secondary wide" id="sideHint">${tr('重新分析','Refresh hint')}</button>`;$('sideHint').onclick=showHint;render()}
let previousTalk={},blockedCount=[0,0,0,0],lastTalkAt=0;
function clearTalk(){clearTimeout(talkTimer);talkTimer=null;talkQueue=[];talkBusy=false;$('tableTalk').hidden=true;waitSince=0;lastWaitKey='';urgeCount=0;seenEvent=s.eventSeq||0;previousTalk={};blockedCount=[0,0,0,0];lastTalkAt=0}
function queueTalk(p,type,urgent=false,context={}){if(!talkEnabled||p===0||p===null||p===undefined)return;let text=speakLine(s.players[p],{...context,type});for(let j=0;j<5&&text===previousTalk[p];j++)text=speakLine(s.players[p],{...context,type});if(!text||text===previousTalk[p])return;previousTalk[p]=text;if(urgent){talkQueue=[];clearTimeout(talkTimer);talkBusy=false}talkQueue.push({p,text,type});if(talkQueue.length>3)talkQueue.shift();pumpTalk()}
function pumpTalk(){if(talkBusy||!talkQueue.length||modalType||document.hidden||!talkEnabled)return;let {p,text,type}=talkQueue.shift();talkBusy=true;lastTalkAt=Date.now();$('talkPortrait').innerHTML=portrait(s.players[p]);$('talkName').textContent=name(s.players[p]);$('talkText').textContent=text;$('tableTalk').hidden=false;stage?.react?.(p,['urge','lose','taken','doubleTake'].includes(type)?'grumpy':type==='dealIn'?'angry':type==='rob'?'surprised':type==='greet'||type==='discard'?'calm':'happy',2800);talkTimer=setTimeout(()=>{talkBusy=false;$('tableTalk').hidden=true;pumpTalk()},['win','selfWin','dealIn'].includes(type)?4200:3200)}
function flowerTalk(e,initial=false){
 let kind=flowerRemark(s,e);if(!kind)return;
 if(kind==='flower'){if(!initial&&Math.random()<.58)queueTalk(e.p,'flower');return}
 let p=e.p||1+Math.floor(Math.random()*3);
 queueTalk(p,kind,false,{...e,other:e.p===0});
}
function welcomeTalk(){
 queueTalk(1+Math.floor(Math.random()*3),'greet');
 // New hand's flowers were exposed during dealing; announce completed pairs first.
 let flowers=(s.events||[]).filter(e=>e.type==='flower').map(e=>({e,kind:flowerRemark(s,e)})).filter(x=>x.kind&&x.kind!=='flower');
 flowers.sort((a,b)=>Number(b.kind.startsWith('double'))-Number(a.kind.startsWith('double')));
 const seen=new Set();for(let {e,kind} of flowers){if(seen.has(e.p))continue;seen.add(e.p);flowerTalk(e,true);if(seen.size>=2)break}
}
function checkTalk(){const events=(s.events||[]).filter(e=>e.id>seenEvent).reverse();seenEvent=s.eventSeq||0;let sounds=events.filter(e=>SOUND_EVENTS.has(e.type));sounds.forEach((e,i)=>playSound(e.type,i*.09));if(!talkEnabled)return;for(const e of events){
 if(e.type==='win'){queueTalk(e.p,e.from===null?'selfWin':'win',true,e);if(e.from!==null&&e.from!==0)queueTalk(e.from,'dealIn');else {let losers=[1,2,3].filter(i=>i!==e.p&&s.result?.changes[i]<0);if(losers.length)queueTalk(losers[Math.floor(Math.random()*losers.length)],'lose',false,{paid:true})}}
 else if(e.type==='draw')queueTalk(1+Math.floor(Math.random()*3),'draw',true);
 else if(['chow','pung','kong','concealed','added'].includes(e.type)){
   queueTalk(e.p,e.type,true,e);
   if(Number.isInteger(e.from)&&e.from!==e.p){
    let skipped=(e.from+1)%4;
    // Only react to an actual skipped turn, not a prediction of private hands.
    if(skipped!==e.p&&skipped!==0){blockedCount[skipped]++;if(blockedCount[skipped]>=2||Math.random()<.72)queueTalk(skipped,blockedCount[skipped]>=2?'doubleTake':'taken')}
    else if(e.from!==0&&Math.random()<.53)queueTalk(e.from,'reply');
   }
 }
 else if(e.type==='flower')flowerTalk(e);
 else if(e.type==='discard'&&!talkBusy&&!talkQueue.length&&Date.now()-lastTalkAt>7000&&Math.random()<.16){let choices=[1,2,3].filter(i=>i!==e.p);queueTalk(choices[Math.floor(Math.random()*choices.length)],'discard')}
 }}
setInterval(()=>{if(!talkEnabled||modalType||document.hidden||s.phase==='result'){lastWaitKey='';waitSince=0;return}let human=s.phase==='discard'&&s.turn===0||s.phase==='claim'&&currentOptions().length>0;if(!human){lastWaitKey='';waitSince=0;return}let key=s.phase+':'+s.eventSeq;if(key!==lastWaitKey){lastWaitKey=key;waitSince=Date.now();urgeCount=0}let delay=[9000,23000,45000][urgeCount];if(delay&&Date.now()-waitSince>=delay){let candidates=[1,2,3].sort((a,b)=>(s.players[b].temper==='impatient'?2:s.players[b].temper==='grumpy'?1:0)-(s.players[a].temper==='impatient'?2:s.players[a].temper==='grumpy'?1:0));queueTalk(candidates[urgeCount%3],'urge',true,{level:urgeCount});urgeCount++}pumpTalk()},1000);
function toast(message){$('toast').textContent=message;$('toast').classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').classList.remove('show'),2300)}
function playSound(type,delay=0){if(sound)sfx.play(type,delay)}
function openModal(type,title,sub,body){modalType=type;clearTimeout(timer);clearTimeout(talkTimer);talkBusy=false;$('tableTalk').hidden=true;$('modalTitle').textContent=title;$('modalSubtitle').textContent=sub;$('modalBody').innerHTML=body;if(!$('modal').open)$('modal').showModal()}
function closeModal(resume=true){if($('modal').open)$('modal').close();modalType='';if(resume)update()}
$('closeModal').onclick=()=>closeModal();$('modal').addEventListener('cancel',e=>{e.preventDefault();closeModal()});
function showTiles(){
 const groups=[[tr('萬子','Characters'),0,9],[tr('筒子','Circles'),9,18],[tr('索子','Bamboo'),18,27],[tr('風牌及三元牌','Honors'),27,34],[tr('花牌及季牌','Flowers & seasons'),34,42]];
 openModal('tiles',tr('牌譜','Tile atlas'),tr('香港麻雀全部42款牌面。','All 42 Hong Kong tile faces.'),groups.map(([label,from,to])=>`<section class="tile-atlas-section"><h3>${label}</h3><div class="tile-atlas">${Array.from({length:to-from},(_,i)=>{let t=from+i;return `<figure>${tile(t)}<figcaption>${tileName(t)}</figcaption></figure>`}).join('')}</div></section>`).join('')+`<div class="modal-footer"><button id="doneTiles" class="modal-button">${tr('關閉','Close')}</button></div>`);$('doneTiles').onclick=()=>closeModal()
}
function showRules(){
 const blocks=[
 [tr('牌局','Turn order'),tr('全副共144隻：136隻普通牌及8隻花季牌。莊家先有14隻，其餘13隻。摸牌後打出一隻；補花由牌尾摸。依東南西北順序打牌。','144 tiles: 136 regular tiles and 8 flowers. Dealer starts with 14; the others 13. Draw from the head, discard one; flowers are replaced from the tail. Turn order is East, South, West, North.')],
 [tr('上、碰、槓、食糊','Calling tiles'),tr('上：只可上上家剛打出嘅牌，組成同一花色連續三隻。碰：手上兩隻相同牌，可碰任何一家最新棄牌。明槓：手上三隻相同牌，可槓第四隻。暗槓：手上四隻相同牌。加槓：將第四隻加入已碰嘅牌，其他人可搶槓。槓後由牌尾補一隻，冇牌補就唔可以槓。上碰後唔摸牌，直接出牌。食糊：四組牌加一對眼，或十三么，並符合起糊番數。優先次序：食糊＞碰或槓＞上；同級以離出牌者最近為先，一炮一響。','Chow: only next seat may claim a discard to form a suited sequence. Pung: any opponent with two matches may claim. Kong: three matches plus discard, four concealed matches, or add a fourth to a pung (may be robbed). Kong takes a tail replacement; no kong without remaining tiles. Chow or pung is followed by a discard without drawing. Win: four groups and a pair or thirteen orphans, subject to minimum fan. Priority: win, pung/kong, chow; nearest eligible seat wins ties.')],
 [tr('計番','Scoring'),tr('預設三番起糊、八番封頂。1番：自摸、平糊、三元牌、門風、圈風、正花、無花；3番：對對糊、混一色、混么九；5番：小三元；7番：清一色；10番：字一色、清么九、大三元、小四喜；13番：大四喜、十三么。按原版房規，平糊不可用三元牌或計番風牌做眼，不計七對。可選傳統額外番種，例如搶槓、槓上開花、海底、一台花、一台季、九蓮寶燈及十八羅漢。','Default 3 fan minimum, 8 fan cap. 1: self-draw, all chows, dragons, seat/round wind, matching flower, no flowers. 3: all pungs, half flush, mixed terminals. 5: little three dragons. 7: pure flush. 10: all honors, pure terminals, big three dragons, little four winds. 13: big four winds, thirteen orphans. House rules exclude paying honor pairs in all chows and seven pairs; optional special bonuses and limit hands are available.')],
 [tr('半銃、全銃、自摸','Settlement'),tr('每份＝底分×2的番數次方（受封頂限制）。半銃：出銃者付兩份，其他兩家各一份。全銃：出銃者付四份。自摸：三家各付兩份。不另計槓錢。莊家食糊或預設流局時連莊，否則輪莊。過水可選：放過合法食糊後，須等自己摸牌先可再食棄牌。全部係虛擬分數。','One share = base × 2 to capped fan. Half: discarder pays two shares, other losers one each. Full: discarder pays four. Self-draw: three losers pay two each. No separate kong charge. Dealer repeats on a dealer win and normally on draw. Optional passed-win restriction lasts until own draw. Virtual points only.')],
 [tr('牌友打法','Opponent styles'),tr('雞糊快攻：優先進張，夠番即食。做牌：追清一色、混一色或對對糊。守牌：局尾或多副露時減低出銃風險。扣死下家：按公開牌估算下家上碰風險，優先避免餵牌。高手會計進張、番數及風險；新手較多失誤。所有牌友只可見自己手牌與公開資訊，不會偷睇牌牆或其他人暗牌。','Fast hands prioritize efficiency and take legal small wins. Builders pursue flushes or all pungs. Defenders protect against dangerous discards; blockers avoid feeding the next seat. Experts weigh effective draws, fan and risk. Novices make more mistakes. No AI reads other concealed hands or future wall tiles.')],
 [tr('房規說明','House rules'),tr('沿用你原本嘅港式房規，其他港式枱可能有不同番種、計分及食糊要求。','Follows the original house rules. Hong Kong tables may differ in scoring and win requirements.')]];
 openModal('rules',tr('港雀牌例','Hong Kong rules'),tr('本遊戲房規及可選玩法。','House rules and optional variants.'),blocks.map(([h,t])=>`<div class="rule-block"><h3>${h}</h3><p>${t}</p></div>`).join('')+`<div class="modal-footer"><button id="doneRules" class="modal-button">${tr('明白','Got it')}</button></div>`);$('doneRules').onclick=()=>closeModal()
}
function showSettings(){openModal('settings',tr('設定','Settings'),tr('牌例設定會喺開新枱時生效。','Rule changes apply at a new table.'),`
<div class="form-row"><div><b>${tr('起糊番數','Minimum fan')}</b><small>${tr('預設三番起糊。','Default is 3 fan.')}</small></div><select id="settingFan"><option value="0">${tr('0番（雞糊）','0 fan')}</option><option value="1">${fan(1)}</option><option value="3">${fan(3)}</option></select></div>
<div class="form-row"><div><b>${tr('出銃','Payment method')}</b><small>${tr('半銃或全銃。','Half or full settlement.')}</small></div><select id="settingPay"><option value="half">${tr('半銃','Half')}</option><option value="full">${tr('全銃','Full')}</option></select></div>
<div class="form-row"><div><b>${tr('封頂','Payout fan cap')}</b><small>${tr('照顯示實際番數。','Actual fan is always shown.')}</small></div><select id="settingCap"><option value="8">${fan(8)}</option><option value="10">${fan(10)}</option><option value="13">${fan(13)}</option></select></div>
<div class="form-row"><div><b>${tr('底分','Base points')}</b><small>${tr('每份虛擬分數。','Virtual points per share.')}</small></div><select id="settingBase"><option>1</option><option>2</option><option>5</option></select></div>
<div class="form-row"><div><b>${tr('過水','Passed win restriction')}</b><small>${tr('直至自己下次摸牌。','Until your next draw.')}</small></div><input type="checkbox" id="settingPass"></div>
<div class="form-row"><div><b>${tr('流局輪莊','Rotate on draw')}</b><small>${tr('預設流局連莊。','Default: dealer repeats.')}</small></div><input type="checkbox" id="settingDraw"></div>
<div class="form-row"><div><b>${tr('平糊可用任何眼','All-chow hand: any pair')}</b><small>${tr('取消原版有番眼限制。','Remove value-pair restriction.')}</small></div><input type="checkbox" id="settingChow"></div>
<div class="form-row"><div><b>${tr('傳統額外番種','Traditional extra fan')}</b><small>${tr('搶槓、槓上開花、海底、花季、九蓮寶燈及十八羅漢。','Robbing, kong replacement, last tile, flowers, nine gates and four kongs.')}</small></div><input type="checkbox" id="settingBonus"></div>
<div class="form-row"><div><b>${tr('牌友出牌速度','Opponent pace')}</b><small>${tr('電腦出牌間隔。','Time between computer turns.')}</small></div><select id="settingSpeed"><option value="350">${tr('快','Fast')}</option><option value="650">${tr('正常','Normal')}</option><option value="1100">${tr('慢慢嚟','Relaxed')}</option></select></div>
<div class="form-row"><div><b>${tr('牌友吹水','Table chatter')}</b><small>${tr('開關對白、催牌及玩笑。','Toggle comments, nudges and teasing.')}</small></div><input type="checkbox" id="settingTalk" ${talkEnabled?'checked':''}></div><p class="warning">${tr('新牌例下次開枱生效；開新枱會重置本局同分數。','New rules apply to the next table; starting one resets the hand and balances.')}</p><div class="modal-footer"><button class="modal-gold" id="saveSettings">${tr('儲存設定','Save preferences')}</button><button class="modal-button" id="applySettings">${tr('儲存並開新枱','Save & start new table')}</button></div>`);
 $('settingFan').value=rules.minFan;$('settingPay').value=rules.payment;$('settingCap').value=rules.cap;$('settingBase').value=rules.base;$('settingPass').checked=rules.passWater;$('settingDraw').checked=rules.drawPass;$('settingChow').checked=rules.allChowAnyPair;$('settingBonus').checked=rules.classicBonus;$('settingSpeed').value=speed;
 const vals=()=>{talkEnabled=$('settingTalk').checked;save('hk-tea-talk',talkEnabled);if(!talkEnabled)clearTalk();rules={minFan:+$('settingFan').value,payment:$('settingPay').value,cap:+$('settingCap').value,base:+$('settingBase').value,passWater:$('settingPass').checked,drawPass:$('settingDraw').checked,allChowAnyPair:$('settingChow').checked,classicBonus:$('settingBonus').checked};speed=+$('settingSpeed').value;save('hk-tea-rules',rules);save('hk-tea-speed',speed)};
 $('saveSettings').onclick=()=>{vals();closeModal();toast(tr('設定已儲存','Settings saved'))};$('applySettings').onclick=()=>{vals();startNew()}}
function showRoster(newTable=false){draftPlayer=playerId;draftRandom=randomMode;rosterMode='player';rosterDraft=E.chooseOpponents(roster,draftPlayer,picked,draftRandom).map(p=>p.id);renderRoster(newTable)}
function renderRoster(newTable){
 let lineup=[profile(draftPlayer),...rosterDraft.map(profile)];
 openModal('roster',tr('開枱','Choose your table'),tr('十二生肖及其他動物任你揀，全部可做玩家或牌友。','All zodiac and other animals can be player or opponent.'),`
<div class="lineup">${lineup.map((p,i)=>`<div>${portrait(p)}<b>${esc(name(p))}</b><small>${i===0?tr('你','You'):tr('牌友','Opponent ')+i}</small></div>`).join('')}</div>
<div class="roster-controls"><div class="roster-modes"><button data-role="player" class="${rosterMode==='player'?'active':''}">${tr('揀自己','Player')}</button><button data-role="opponents" class="${rosterMode==='opponents'?'active':''}">${tr('揀牌友','Opponents')}</button></div><button id="shuffleNPC" class="modal-gold">${tr('隨機','Shuffle')}</button></div>
<label class="random-setting"><input id="randomNPC" type="checkbox" ${draftRandom?'checked':''}> ${tr('每次開新枱隨機牌友','Random opponents at each new table')}</label>
<p class="roster-help">${rosterMode==='player'?tr('揀你想用嘅角色。','Choose your character.'):tr('揀三個唔同牌友，唔可以揀自己。','Choose three different opponents, excluding yourself.')}</p>
<div class="roster-grid expanded">${[...roster].sort((a,b)=>{let rank=p=>zodiacOrder.includes(p.avatar)?zodiacOrder.indexOf(p.avatar):99;return rank(a)-rank(b)}).map(p=>{let chosen=rosterMode==='player'?draftPlayer===p.id:rosterDraft.includes(p.id);return `<button class="roster-card ${chosen?'selected':''}" data-npc="${esc(p.id)}" ${rosterMode==='opponents'&&p.id===draftPlayer?'disabled':''} aria-pressed="${chosen}">${portrait(p)}<div><b>${esc(name(p))} ${chosen?'✓':''}</b><small>${zodiacOrder.includes(p.avatar)?speciesName(p)+' · ':''}${tag(p)} · ${skill(p)} · ${temper(p)}</small></div></button>`}).join('')}</div>
<details class="add-character"><summary>${tr('＋ 新角色','Create a character')}</summary><div class="custom-form"><label>${tr('名','Name')}<input id="npcName" placeholder="${tr('例如：燒賣','e.g. Siu Mai')}" maxlength="20"></label><label>${tr('動物','Species')}<select id="npcEmoji">${E.NPCS.map(p=>`<option value="${p.emoji}">${p.emoji} ${speciesName(p)}</option>`).join('')}</select></label><label>${tr('打法','Strategy')}<select id="npcStrategy">${['balanced','speed','defense','block','flush','pungs'].map(v=>`<option value="${v}">${tag({strategy:v})}</option>`).join('')}</select></label><label>${tr('實力','Difficulty')}<select id="npcSkill"><option value="1">${tr('新手','Easy')}</option><option value="2" selected>${tr('熟手','Skilled')}</option><option value="3">${tr('高手','Expert')}</option></select></label><label>${tr('性格','Personality')}<select id="npcTemper">${['cheerful','impatient','competitive','calm','grumpy','trickster'].map(v=>`<option value="${v}">${temper({temper:v})}</option>`).join('')}</select></label><button class="modal-button" id="addNPC">${tr('加入角色','Add character')}</button></div></details>
<p class="roster-help">${rosterDraft.length}/3 ${tr('位牌友已選。開新枱會重置本局及分數。',' opponents selected. New table resets hand and balances.')}</p><div class="modal-footer"><button class="modal-gold" id="storeRoster" ${rosterDraft.length!==3?'disabled':''}>${tr('儲存選擇','Save choices')}</button><button class="modal-button" id="playRoster" ${rosterDraft.length!==3?'disabled':''}>${tr('開枱','Start game')}</button></div>`);
 const rerender=()=>renderRoster(newTable);
 $('modalBody').querySelectorAll('[data-role]').forEach(b=>b.onclick=()=>{rosterMode=b.dataset.role;rerender()});
 $('shuffleNPC').onclick=()=>{rosterDraft=E.chooseOpponents(roster,draftPlayer,[],true).map(p=>p.id);rosterMode='opponents';rerender()};
 $('randomNPC').onchange=e=>{draftRandom=e.target.checked;if(draftRandom)rosterDraft=E.chooseOpponents(roster,draftPlayer,[],true).map(p=>p.id);rerender()};
 $('modalBody').querySelectorAll('[data-npc]').forEach(b=>b.onclick=()=>{let id=b.dataset.npc;if(rosterMode==='player'){draftPlayer=id;rosterDraft=E.chooseOpponents(roster,draftPlayer,rosterDraft,draftRandom).map(p=>p.id)}else{draftRandom=false;if(rosterDraft.includes(id))rosterDraft=rosterDraft.filter(x=>x!==id);else if(rosterDraft.length<3)rosterDraft.push(id);else{toast(tr('先取消一位牌友','Deselect an opponent first'));return}}rerender()});
 $('addNPC').onclick=()=>{let name=$('npcName').value.trim();if(!name){toast(tr('請輸入角色名','Enter a name'));return}let strategy=$('npcStrategy').value,emoji=$('npcEmoji').value;roster.push({id:'custom-'+Date.now(),name,short:name,avatar:speciesEmoji[emoji]||'custom',emoji,strategy,temper:$('npcTemper').value,tag:strategy,skill:+$('npcSkill').value,line:'祝你好手氣！'});save('hk-tea-roster',roster);rerender()};
 const store=()=>{picked=rosterDraft.slice();playerId=draftPlayer;randomMode=draftRandom;save('hk-tea-picks',picked);save('hk-tea-player',playerId);save('hk-tea-random-npcs',randomMode)};
 $('storeRoster').onclick=()=>{store();closeModal();toast(tr('已儲存選擇','Choices saved for next table'))};$('playRoster').onclick=()=>{store();startNew(rosterDraft.map(profile))}
}
function startNew(override=null){closeModal(false);s=E.newGame({rules,player:profile(playerId),npcs:override||pickedNPCs(),history:s.history||[]});clearTalk();welcomeTalk();playSound('shuffle');publicSig='';selected=null;hint=null;ownPassed=false;resultShown=false;resetCoach();update();toast(tr('新局開始，好手氣！','Good luck!'))}
function showResult(){if(!s.result)return;resultShown=true;let r=s.result,w=r.winner===null?null:s.players[r.winner];
 openModal('result',tr('本局結果','Hand result'),tr(E.WIND[s.round%4]+Chinese[s.handNo]+'局',wind(s.round%4)+' '+(s.handNo+1)),`<div class="result-head">${w?portrait(w):''}<h2>${w?esc(who(w))+(r.discarder===null?tr(' 自摸！',' self-draws!'):tr(' 食糊！',' wins!')):tr('流局','Draw')}</h2><p>${w?tr('實際'+fan(r.score.fan)+' · 封頂計'+fan(Math.min(r.score.fan,s.rules.cap))+' · '+(r.discarder===null?'自摸':who(s.players[r.discarder])+'出銃'),fan(r.score.fan)+' actual · '+fan(Math.min(r.score.fan,s.rules.cap))+' paid · '+(r.discarder===null?'Self draw':who(s.players[r.discarder])+' dealt in')):tr('牌牆已摸完，不交換分數。','No tiles remain; no points exchanged.')}</p></div>${w?`<div class="result-tiles">${r.hand.map(t=>tile(t)).join('')}</div><div class="result-tiles">${pub(w)}</div><div class="result-patterns">${r.score.patterns.map(x=>`<div><span>${esc(pattern(x.name))}</span><b>${fan(x.fan)}</b></div>`).join('')}</div>`:''}<div class="settlement">${s.players.map((p,i)=>`<div><b>${esc(who(p))}</b><span class="${r.changes[i]>=0?'positive':'negative'}">${r.changes[i]>=0?'+':''}${r.changes[i]} ${tr('分','pts')}</span><span>${p.score.toLocaleString()} ${tr('總分','balance')}</span></div>`).join('')}</div><div class="modal-footer"><button id="reviewResult" class="modal-gold">${tr('查看枱面','Review table')}</button><button id="nextHand" class="modal-button">${tr('下一局','Next hand')}</button></div>`);
 $('nextHand').onclick=next;$('reviewResult').onclick=()=>closeModal()}
function showHistory(){openModal('history',tr('戰績','Match history'),tr('戰績儲存喺本機。','Results saved on this device.'),(s.history||[]).length?(s.history||[]).map(h=>{let p=roster.find(q=>q.id===h.winnerId||q.short===h.winner),winner=h.winner==='Draw'?tr('流局','Draw'):p?name(p):h.winner;return `<div class="history-line"><span>${esc(h.round.replace(/^[東南西北]/,c=>wind(E.WIND.indexOf(c))))}</span><b>${esc(winner)}</b><span>${fan(h.fan)}</span><span class="${h.change>=0?'positive':'negative'}">${h.change>=0?'+':''}${h.change} ${tr('分','pts')}</span></div>`}).join(''):`<p>${tr('打一局先會有戰績。','Play a hand to create your first result.')}</p>`)}
$('tableLog').onclick=()=>openModal('tableLog',tr('牌局動態','Table log'),tr('今局出牌及叫牌紀錄。','Discards and claims in the current hand.'),s.events.filter(e=>e.type!=='drawTile').map(e=>`<div class="log-line">${esc(eventText(e,s.players))}</div>`).join('')||'<p>—</p>');
$('allPublic').onclick=showPublic;$('riverZoom').onclick=()=>showRiverZoom();$('tiles').onclick=showTiles;$('handLayout').onclick=()=>{mobileLarge=!mobileLarge;save('hk-tea-large-hand-v3',mobileLarge);render()};
$('rules').onclick=showRules;$('settings').onclick=showSettings;$('new').onclick=()=>showRoster(true);$('roster').onclick=()=>showRoster(false);$('history').onclick=showHistory;$('hint').onclick=showHint;$('sideHint').onclick=showHint;$('sound').onclick=()=>{sound=!sound;save('hk-tea-sound',sound);sfx.setEnabled(sound).then(ready=>{if(ready&&sound)sfx.play('tap')});render()};window.addEventListener('pointerdown',()=>{if(sound)sfx.unlock()},{passive:true});window.addEventListener('keydown',e=>{if($('modal').open)return;if(e.key==='Enter'&&s.phase==='discard'&&s.turn===0&&selected!==null){$('actions').querySelector('.gold')?.click()}});
localizeStatic();initSeniorMode();initTableView();$('language').textContent=tr('EN','中');$('language').title=tr('切換英文','Switch to Chinese');$('language').setAttribute('aria-label',$('language').title);$('language').onclick=()=>{save('hk-tea-language',lang==='en'?'zh-HK':'en');location.reload()};resetCoach();update();if(s.events.length&&s.events.every(e=>e.type==='flower'||e.type==='dealer'))welcomeTalk();

// A true WebGL scene augments the accessible HTML game, but the 2D game continues if WebGL is unavailable.
import('./stage3d.js').then(({createStage})=>{
 const host=$('stage3d');host.hidden=false;document.querySelector('.scene').classList.add('is-3d');
 try{
  stage=createStage(host,{onRiver:(seat,index)=>showRiverZoom(seat,index),onSelect:i=>{if(s.phase==='discard'&&s.turn===0&&i>=0&&i<s.players[0].hand.length){selected=i;playSound('tap');render()}},onView:angle=>{$('viewMode').innerHTML=angle+'°'},onUnavailable:stageUnavailable});
  $('viewMode').hidden=false;$('viewMode').onclick=()=>stage?.changeMode();
  stage.setViewport(tableView);stage.update(s,selected);
 }catch(err){stageUnavailable();host.hidden=true;document.querySelector('.scene').classList.remove('is-3d');console.warn('3D scene not available:',err)}
}).catch(err=>console.warn('3D module unavailable:',err));
