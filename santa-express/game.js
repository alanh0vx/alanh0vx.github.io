'use strict';
const safeStore={getItem(k){try{return window.localStorage.getItem(k)}catch(e){return null}},setItem(k,v){try{window.localStorage.setItem(k,v)}catch(e){}},removeItem(k){try{window.localStorage.removeItem(k)}catch(e){}}};
const $=id=>document.getElementById(id), canvas=$('world'), gl=canvas.getContext('webgl',{antialias:true,alpha:true});let lang=safeStore.getItem('santaLang')||'zh',musicOn=safeStore.getItem('santaSoundV5')!=='off',sfxOn=musicOn,selected=0,stage=0,mode='menu',score=0,delivered=0,elapsed=0,orders=[],activeId=null,carry=null,work=null,target=null,toastUntil=0,uid=0,last=performance.now(),keys={},player={x:0,z:1.2,yaw:0},staticScene=[],particles=[],children=[],stationLabels=[],childLabels=[],cam={},music=null,deliveryHistory=[],missed=0,lastActionKey='',audioTrack=-1,dashTime=0,dashCooldown=0,lastTap=null,dashTrail=0,nextArrival=0,visitor=null,nextVisitor=0,stationJams={},snowPatches=[];
const MAX_KIDS=5,ROOM={x:11,z:6.5,entryX:-10.1,exitX:10.1,gateZ:6.95,outerZ:8.35},HOME_X=[-8,-4,0,4,8];
const tr=(zh,en)=>lang==='zh'?zh:en, choose=a=>a[Math.floor(Math.random()*a.length)], clamp=(v,a,b)=>Math.max(a,Math.min(v,b)), dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
// Original illustrated atlas assets: numbered cells, never system emojis.
const artSheets={portraits:[4,3],gifts:[4,3],places:[4,3],gifts2:[4,3],gifts3:[2,2],phoneArt:[2,2],hkArt:[4,2],santaA:[2,2],santaB:[2,2],kidsFull:[4,2],kidsUpset:[4,2],kidsFunny:[4,2],funnyUpset:[4,2]};
function art(sheet,i,cls=''){const [w,h]=artSheets[sheet],x=i%w,y=Math.floor(i/w);return '<span aria-hidden="true" class="art '+cls+'" style="--sheet:url(art/'+sheet+'.webp);--sheet-size:'+w*100+'% '+h*100+'%;--sheet-pos:'+(w===1?0:x/(w-1)*100)+'% '+(h===1?0:y/(h-1)*100)+'%"></span>'}
const giftArt=(g,cls='')=>art(g.sheet||'gifts',g.icon,cls),stationArt=(s,cls='')=>s.id==='phone'?art('phoneArt',2,cls):art('places',s.icon,cls);
const placeArt=(i,cls='')=>art('places',i+6,cls);
const characters=[
{sheet:'santaA',icon:0,zh:'圓圓教練',en:'Coach Santa',trait:['全能型','All-rounder'],speed:5.3,craft:1,wrap:1,patience:1,body:1.12,color:'#d63e49',species:'human',size:4.35},
{sheet:'santaA',icon:1,zh:'飛毛腿',en:'Sprint Santa',trait:['移動 +30%','Speed +30%'],speed:6.85,craft:1.08,wrap:1,patience:1,body:.68,color:'#d83d49',species:'human',size:4.0},
{sheet:'santaA',icon:2,zh:'爆肌大師',en:'Manhua Santa',trait:['製作快 30%','Craft 30% faster'],speed:4.9,craft:.7,wrap:1,patience:1,body:1.25,color:'#b72e48',species:'human',size:4.6},
{sheet:'santaA',icon:3,zh:'美男殿下',en:'Prince Santa',trait:['魅力・耐心 +20%','Charm · patience +20%'],speed:5.7,craft:.92,wrap:1,patience:1.2,body:.72,color:'#a62851',species:'human',size:4.45},
{sheet:'santaB',icon:0,zh:'喵喵聖誕',en:'Santa Meow',trait:['包裝快 45%','Wrap 45% faster'],speed:5.65,craft:.85,wrap:.55,patience:1,body:.78,color:'#d64c4a',species:'cat',size:3.8},
{sheet:'santaB',icon:1,zh:'汪汪聖誕',en:'Santa Woof',trait:['耐心 +25%','Patience +25%'],speed:5.4,craft:1,wrap:1,patience:1.25,body:.88,color:'#cc4549',species:'dog',size:3.8},
{sheet:'santaB',icon:2,zh:'聖誕老頑童',en:'Master Santa',trait:['製作快 20%','Craft 20% faster'],speed:4.9,craft:.8,wrap:.85,patience:1.1,body:.68,color:'#b73846',species:'human',size:3.75},
{sheet:'santaB',icon:3,zh:'瘦弱實習生',en:'Rookie Santa',trait:['衝刺快 25%','Dash +25%'],speed:5.1,craft:1.05,wrap:1,patience:1,body:.52,color:'#d64c4a',species:'human',dash:1.25,size:4.2}];
const charArt=(c,cls='')=>art(c.sheet,c.icon,cls), kidArt=(c,cls='')=>art(c.sheet||'kidsFull',c.icon,cls);
function randomStage(exclude=null){let options=stages.map((_,i)=>i).filter(i=>i!==exclude);return choose(options)}

const sourceDefs=[{id:'cloth',icon:0,zh:'衫褲站',en:'Clothing',color:'#d56c84'},{id:'food',icon:1,zh:'美食站',en:'Bakery',color:'#db994b'},{id:'toy',icon:2,zh:'玩具站',en:'Toy bench',color:'#479c82'},{id:'tech',icon:3,zh:'電器舖',en:'Tech shop',color:'#6485c4'},{id:'magic',icon:4,zh:'魔法工場',en:'Magic lab',color:'#ad75c0'},{id:'wrap',icon:5,zh:'包裝站',en:'Wrapping',color:'#c74650'},{id:'phone',icon:2,zh:'聖誕熱線',en:'Santa hotline',color:'#9b627d'}];
const gifts=[
{icon:0,zh:'臭腳防護襪',en:'Anti-stink socks',src:'cloth',color:'#e6616d',duration:1.1},{icon:1,zh:'自動抱抱頸巾',en:'Self-hug scarf',src:'cloth',color:'#65a7d8',duration:1.6},
{icon:2,zh:'識飛菠蘿包',en:'Flying pineapple bun',src:'food',color:'#f2b851',duration:2.0},{icon:3,zh:'無限薑餅人',en:'Infinite gingerbread',src:'food',color:'#be794a',duration:1.5},
{icon:4,zh:'會打鼻鼾熊仔',en:'Snoring teddy',src:'toy',color:'#cf9065',duration:2},{icon:5,zh:'暴走橡皮鴨',en:'Rampaging duck',src:'toy',color:'#f6c54c',duration:1.7},
{icon:6,zh:'超級遊戲機 9000',en:'Game Console 9000',src:'tech',color:'#7b8edf',duration:1.4},{icon:7,zh:'代做功課機械人',en:'Homework robot',src:'tech',color:'#9cc4d4',duration:2.0},
{icon:8,zh:'會放屁獨角獸',en:'Farting unicorn',src:'magic',color:'#d2a0e7',duration:2.2},{icon:9,zh:'袋裝迷你月亮',en:'Pocket-sized moon',src:'magic',color:'#f9d47b',duration:1.8},
{sheet:'gifts2',icon:0,zh:'Nintendo Switch 2',en:'Nintendo Switch 2',src:'tech',color:'#394a58',duration:1.5},
{sheet:'gifts2',icon:1,zh:'PS5 遊戲機',en:'PlayStation 5',src:'tech',color:'#dedfed',duration:1.6},
{sheet:'gifts2',icon:2,zh:'iPad 平板電腦',en:'iPad',src:'tech',color:'#9bbebc',duration:1.4},
{sheet:'gifts2',icon:3,zh:'Instax 即影即有',en:'Instax camera',src:'tech',color:'#7fd1b9',duration:1.4},
{sheet:'gifts2',icon:4,zh:'LEGO 積木套裝',en:'LEGO brick set',src:'toy',color:'#e9aa4a',duration:1.7},
{sheet:'gifts2',icon:5,zh:'隱藏版毛公仔盲盒',en:'Rare mystery plush box',src:'toy',color:'#d68cae',duration:1.5},
{sheet:'gifts2',icon:6,zh:'潮爆飲水杯',en:'Trendy tumbler',src:'cloth',color:'#63b8ac',duration:1.2},
{sheet:'gifts2',icon:7,zh:'閃粉鬼口水',en:'Glitter slime',src:'toy',color:'#c58bd6',duration:1.6},
{sheet:'gifts2',icon:8,zh:'蜜桃捏捏樂',en:'Peach squishy',src:'toy',color:'#f0ae9c',duration:1.2},
{sheet:'gifts2',icon:9,zh:'迷你 K 歌咪',en:'Mini karaoke mic',src:'tech',color:'#e08fae',duration:1.5},
{sheet:'gifts2',icon:10,zh:'珍珠奶茶 DIY',en:'Bubble tea kit',src:'food',color:'#b9906c',duration:1.5},
{sheet:'gifts2',icon:11,zh:'發光波鞋',en:'Light-up sneakers',src:'cloth',color:'#7faedb',duration:1.4},
{sheet:'gifts3',icon:0,zh:'超級跑車（真車！）',en:'Actual supercar!',src:'phone',color:'#d84448',duration:2.6,call:['喂？有冇架超跑現貨呀？','Hello? One supercar in stock, please!']},
{sheet:'gifts3',icon:1,zh:'私人飛機',en:'Private jet',src:'phone',color:'#ebd9ae',duration:2.8,call:['喂！要一架細細部私人飛機！','One pocket-sized private jet, please!']},
{sheet:'gifts3',icon:2,zh:'一球雪糕',en:'Just one ice cream',src:'food',color:'#f0b2a7',duration:.8},
{sheet:'gifts3',icon:3,zh:'私人渡假島',en:'Private tropical island',src:'magic',color:'#78b8ad',duration:2.5},
{sheet:'phoneArt',icon:0,zh:'美斯親筆簽名波衫',en:'Messi-signed jersey',src:'phone',color:'#99cbe5',duration:2.4,call:['喂，美斯？我係聖誕老人呀！','Hello Messi? It’s Santa!']},
{sheet:'phoneArt',icon:1,zh:'C 朗親筆簽名波衫',en:'Ronaldo-signed jersey',src:'phone',color:'#d75151',duration:2.4,call:['喂，C 朗！可以簽多件波衫嗎？','Hey Ronaldo! One more jersey, please!']},
{sheet:'phoneArt',icon:3,zh:'偶像演唱會 VIP 飛',en:'VIP concert pass',src:'phone',color:'#e9b652',duration:2.1,call:['喂！可唔可以留張頭排飛？','Hello! Any front-row tickets left?']},
{sheet:'hkArt',icon:0,zh:'點心捏捏樂',en:'Dim sum squishy',src:'toy',color:'#ebcea1',duration:1.2},
{sheet:'hkArt',icon:1,zh:'激鬥陀螺套裝',en:'Battle spinning tops',src:'toy',color:'#779bc9',duration:1.6},
{sheet:'hkArt',icon:2,zh:'富豪雪糕車積木',en:'HK ice cream van bricks',src:'toy',color:'#e0e6de',duration:1.9},
{sheet:'hkArt',icon:3,zh:'迷你懷舊街機',en:'Mini retro arcade',src:'tech',color:'#c76da3',duration:1.6},
{sheet:'hkArt',icon:4,zh:'發光滑板車',en:'Light-up scooter',src:'toy',color:'#8cc7af',duration:1.7},
{sheet:'hkArt',icon:5,zh:'毛茸茸公仔掛飾',en:'Fluffy plush bag charm',src:'cloth',color:'#c49a78',duration:1.1},
{sheet:'hkArt',icon:6,zh:'香港版家庭桌遊',en:'HK family tile game',src:'toy',color:'#e1be71',duration:1.4},
{sheet:'hkArt',icon:7,zh:'熱辣辣雞蛋仔',en:'Fresh egg waffle',src:'food',color:'#edb55b',duration:1.0}
];
const stages=[
{zh:'北極工場',en:'North Pole Workshop',length:180,goal:12,patience:61,colors:['#a86a47','#ce9b65','#325956'],base:'#6e4639',pos:[[-8.6,-4.3],[-4.3,-4.3],[0,-4.3],[4.3,-4.3],[8.6,-4.3],[8.8,1.9],[-8.8,1.9]],kidZ:5.35},
{zh:'雪地市集',en:'Snowy Christmas Market',length:180,goal:14,patience:55,colors:['#9fbfc7','#dae7e2','#426f83'],base:'#779aa8',pos:[[-8.8,0],[-7.2,-4.6],[-2.2,-4.6],[4.8,-4.6],[8.8,0],[2,1.5],[-2.5,1.5]],kidZ:5.35},
{zh:'天台雪橇站',en:'Rooftop Sleigh Depot',length:180,goal:14,patience:54,colors:['#566a9a','#8899bd','#314667'],base:'#263954',pos:[[-8.8,-4.5],[-8.8,1.6],[-2.4,-4.5],[3,-4.5],[8.8,-4.2],[8.8,2],[-4.2,1.5]],kidZ:5.35},
{zh:'月球聖誕基地',en:'Moonbase Christmas Mall',length:180,goal:14,patience:57,colors:['#777a9e','#a9aed0','#333a67'],base:'#463f70',pos:[[-8.8,-4.4],[-4.4,-4.4],[0,-4.4],[4.4,-4.4],[8.8,-4.4],[8.9,1.2],[-8.9,1.2]],kidZ:5.35},
{zh:'巨型雪人雪糕店',en:'Giant Snowman Ice-Cream Shop',length:180,goal:14,patience:58,colors:['#e6a5a5','#f7d7b4','#865b82'],base:'#b96d88',pos:[[-8.8,-.7],[-7,-4.6],[-2.5,-4.6],[3,-4.6],[8.7,-2.6],[7,1.4],[-2,1.2]],kidZ:5.35},
{zh:'海底聖誕茶餐廳',en:'Undersea Christmas Café',length:180,goal:14,patience:56,colors:['#529ca8','#8dd0c3','#286476'],base:'#276581',pos:[[-8.8,-4.4],[-8.7,1.2],[-3.3,-4.4],[2.2,-4.4],[8.8,-4.4],[8.7,1.2],[-.5,1.3]],kidZ:5.35}
];
const names=[['小明','Ming'],['小晴','Ching'],['小華','Wah'],['樂樂','Lok Lok'],['阿琳','Lam'],['小寶','Bo'],['小瑜','Yue'],['豆豆','Dou Dou'],['阿俊','Jun'],['米米','Mi Mi'],['小桃','Tao'],['小雪','Snowy'],['小龍','Lung'],['阿吉','Kat'],['小恩','Yan']];
const moods=[['好心急','In a hurry'],['乖乖等緊','Patient'],['超興奮','Super excited'],['好挑剔','Very picky'],['幻想力爆棚','Big imagination']];
const childLooks=[
{skin:'#f5be98',hair:'#382b33',coat:'#74c1b0',style:4,gender:'boy'},
{skin:'#ffe0b9',hair:'#382b33',coat:'#f38491',style:1,gender:'girl'},
{skin:'#ab735b',hair:'#382b33',coat:'#7d9ddd',style:2,gender:'boy'},
{skin:'#ffe0b9',hair:'#d79c51',coat:'#b38fd9',style:0,gender:'girl'},
{skin:'#e7ab82',hair:'#242b43',coat:'#edbe56',style:3,gender:'boy'},
{skin:'#ab735b',hair:'#382b33',coat:'#de7849',style:1,gender:'girl'},
{skin:'#f5be98',hair:'#724c40',coat:'#de7849',style:3,gender:'boy'},
{skin:'#f5be98',hair:'#382b33',coat:'#75a9cd',style:4,gender:'boy'},
{sheet:'kidsFunny',skin:'#ffe0b9',hair:'#382b33',coat:'#a1b694',style:4,gender:'boy',nick:['呆呆','Dizzy'],personality:['成日發夢','Daydreamer'],speed:2.0,joke:['咦？我頭先想要乜嘢？','Wait… what did I order again?']},
{sheet:'kidsFunny',skin:'#f5be98',hair:'#724c40',coat:'#d75b59',style:1,gender:'girl',nick:['曳曳','Cheeky'],personality:['百厭星','Little prankster'],speed:4.9,joke:['嘩哈哈！我要搞亂北極！','Mwahaha! North Pole chaos!']},
{sheet:'kidsFunny',skin:'#ffe0b9',hair:'#d79c51',coat:'#e39ebe',style:1,gender:'girl',nick:['喵妹妹','Kitty'],personality:['喵星人','Cat kid'],speed:4.2,joke:['喵！我要投訴喵星球！','MEOW! I’m filing a cat-plaint!']},
{sheet:'kidsFunny',skin:'#f5be98',hair:'#724c40',coat:'#7d9ddd',style:4,gender:'boy',nick:['汪仔','Puppy'],personality:['搖尾狗仔','Puppy kid'],speed:4.6,joke:['汪汪！我要份禮物呀！','Woof! WHERE IS MY PRESENT?']},
{sheet:'kidsFunny',skin:'#d8eff1',hair:'#242b43',coat:'#edbe56',style:3,gender:'boy',nick:['小企鵝','Pengy'],personality:['行路搖下搖下','Waddler'],speed:2.4,joke:['我由南極行到嚟㗎！','I waddled here from Antarctica!']},
{sheet:'kidsFunny',skin:'#e7ab82',hair:'#724c40',coat:'#de7849',style:3,gender:'boy',nick:['小熊貓','Reddy'],personality:['貪玩仔','Playful red panda'],speed:4.0,joke:['我要爬上聖誕樹！','I’m climbing the Christmas tree!']},
{sheet:'kidsFunny',skin:'#ffe0b9',hair:'#d79c51',coat:'#b38fd9',style:1,gender:'girl',nick:['兔兔','Bun Bun'],personality:['膽小兔','Shy bunny'],speed:3.8,joke:['嗚嗚！我跳返月球喇！','Waaah! I’m hopping to the moon!']},
{sheet:'kidsFunny',skin:'#ffe0b9',hair:'#d79c51',coat:'#416851',style:4,gender:'boy',nick:['小老細','Little Boss'],personality:['細細個大老細','Little CEO'],speed:3.1,joke:['三點開會！你超時喇！','Meeting at three! You’re late!']}];
const moodLabels=[['開心等緊','Happy'],['扁晒嘴','Grumpy'],['開始忟憎','Annoyed'],['嬲豬！','Angry'],['喊到停唔到','Crying'],['暴走！','TANTRUM!'],['超開心！','Delighted!']];
const moodQuotes=[['聖誕老人快啲呀！','Santa, pretty please!'],['仲未有？','Still waiting?!'],['我等到雪條溶晒！','My ice lolly is melting!'],['我數到三㗎！','I’m counting to three!'],['嗚哇！我份禮物呀！','Waaah! My present!'],['我要投訴北極！','I’m calling the North Pole manager!'],['好正呀！多謝！','BEST. CHRISTMAS. EVER!']];
function moodFor(o){if(o.served)return 6;if(o.missed)return o.missed>1.8?4:5;const r=o.patience/o.max;return r>.76?0:r>.57?1:r>.36?2:r>.17?3:4}
function availableOrders(){return orders.filter(o=>!o.missed&&!o.served)}
function currentOrder(){return availableOrders().find(o=>o.id===activeId)||availableOrders()[0]}
const seconds=n=>n.toFixed(1)+'s';
function updateLanguage(){
document.documentElement.lang=lang==='zh'?'zh-HK':'en';$('lang').textContent=tr('EN','繁中');$('brand').textContent=tr('聖誕狂送！','Santa Express!');$('ribbon').textContent=tr('✦ 北極禮物工場 ✦','✦ NORTH POLE GIFT SERVICE ✦');
$('menuTitle').innerHTML=tr('聖誕狂送<span>！</span>','Santa Express<span>!</span>');$('subtitle').textContent=tr('平安夜大危機！小朋友等緊禮物，你頂得住嗎？','Christmas Eve emergency! Can you make every wish come true?');
$('choose').textContent=tr('揀你嘅聖誕老人','Choose your Santa');$('chooseSub').textContent=tr('每個角色有獨特能力','Each Santa has a special skill');
['揀訂單','拎禮物','包裝','送俾小朋友'].forEach((s,i)=>$('step'+(i+1)).textContent=tr(s,['Pick a wish','Get gift','Wrap','Deliver!'][i]));
$('start').innerHTML=tr('開工！','Let’s go!')+' <span>✦</span>';$('controlsNote').textContent=tr('場地隨機！點一下移動，連點兩下衝刺，或者按大掣自動帶路。','Random venues! Tap to move, double-tap to dash, or follow the big action button.');
$('timerLabel').textContent=tr('剩餘時間','TIME LEFT');$('avgLabel').textContent=tr('平均用時','AVG TIME');$('missedLabel').textContent=tr('錯過訂單','MISSED');$('goalLabel').textContent=tr('送出禮物','DELIVERED');$('handTitle').textContent=tr('手上物品','CARRYING');$('moveLabel').textContent=tr('移動','Move');$('actionLabel').textContent=tr('互動','Interact');$('dropLabel').textContent=tr('放低','Discard');$('stageLabel').textContent=tr(stages[stage].zh,stages[stage].en);$('randomVenue').textContent=tr('6 個隨機場地・每局 3 分鐘','6 random venues · 3-minute round');$('dashLabel').textContent=tr('衝刺','DASH');$('dashHint').textContent=tr('連點兩下 / Shift','Double-tap / Shift');
renderRoster();renderOrders();renderInventory();updateStationLabels();updateAudio();updateGuide();if(mode==='paused')showPause();if(mode==='result')showResult();
}
function renderRoster(){$('roster').innerHTML=characters.map((c,i)=>'<button class="character '+(i===selected?'selected':'')+'" data-char="'+i+'"><span class="portrait">'+charArt(c,'portrait-art')+'</span><span class="charName">'+tr(c.zh,c.en)+'</span><span class="charTrait">'+tr(...c.trait)+'</span></button>').join('');$('roster').querySelectorAll('button').forEach(b=>b.onclick=()=>{selected=+b.dataset.char;lastActionKey='';renderRoster();updateGuide();playFx(0)})}

function stations(){return sourceDefs.map((s,i)=>({...s,x:stages[stage].pos[i][0],z:stages[stage].pos[i][1]}))}
function stageReset(i){stage=i;elapsed=0;delivered=0;score=0;deliveryHistory=[];missed=0;carry=null;work=null;target=null;dashTime=0;dashCooldown=0;lastTap=null;player={x:0,z:2.8,yaw:0,flip:false};orders=[];activeId=null;children=[];staticScene=[];particles=[];visitor=null;stationJams={};snowPatches=[];nextVisitor=17+Math.random()*10;buildScene();for(let n=0;n<3;n++)spawnOrder(n*2,n===2?'phone':n===1?'tech':'simple',true);nextArrival=5+Math.random()*3;selectOrder(orders[0]?.id);updateLanguage();renderInventory();drawHUD()}
function spawnOrder(slot,category=null,initial=false){
 if(orders.length>=MAX_KIDS||orders.some(o=>o.slot===slot))return null;
 // A gift left in Santa's hand after its kid walked out is not wasted: the next kid in asks for it.
 const spare=initial?null:orphanGift();if(spare)category=spare.src==='phone'?'phone':null;
 let name=choose(names.filter(n=>!orders.some(o=>o.child.name===n)))||choose(names),gift=spare||choose(gifts.filter(g=>!orders.some(o=>o.gift===g)&&(!category||(category==='simple'?['food','cloth','toy'].includes(g.src):g.src===category))))||choose(gifts.filter(g=>!orders.some(o=>o.gift===g)))||choose(gifts),look=choose(childLooks.map((_,i)=>i).filter(i=>(category!=='phone'||i>=8)&&!orders.some(o=>o.child.look===i)))??0;
 const homeX=HOME_X[slot],homeZ=stages[stage].kidZ;
 let child={slot,x:initial?homeX:ROOM.entryX,z:initial?homeZ:ROOM.outerZ,...childLooks[look],name:childLooks[look].nick||name,emotion:childLooks[look].personality||choose(moods),icon:look%8,look,mood:0,moveWait:1+Math.random()*2.5,path:[],moving:false,flip:false,homeX,homeZ,phase:initial?'waiting':'entering',package:false};
 if(!initial)child.path=[{x:ROOM.entryX,z:6.2},...planPath({x:ROOM.entryX,z:6.2},homeX,homeZ),{x:homeX,z:homeZ}];
 let patience=stages[stage].patience*characters[selected].patience*(Math.random()*.2+.9);let o={id:++uid,slot,child,gift,patience,max:patience,created:elapsed,mood:0};orders.push(o);children[slot]=child;renderOrders();return o;
}
function orphanGift(){return carry&&!availableOrders().some(o=>o.gift===carry.gift)?carry.gift:null}
function selectOrder(id){if(!availableOrders().some(o=>o.id===id))return;activeId=id;renderOrders();updateGuide()}
function renderOrders(){if(!$('orders'))return;$('orders').innerHTML=orders.slice().sort((a,b)=>a.slot-b.slot).map(o=>{let st=sourceDefs.find(s=>s.id===o.gift.src), m=moodFor(o);return '<button class="order mood-'+m+' '+(o.id===activeId?'active':'')+'" data-id="'+o.id+'" '+(o.missed||o.served?'disabled':'')+' title="'+tr(...o.child.emotion)+'"><div class="orderTop">'+kidArt(o.child,'avatar')+'<div><span class="orderName">'+tr(...o.child.name)+'</span><span class="moodText" data-mood="'+o.id+'">'+tr(...moodLabels[m])+'</span></div></div><div class="orderMiddle">'+giftArt(o.gift,'giftIcon')+'<b class="giftName">'+tr(o.gift.zh,o.gift.en)+'</b></div><div class="sourceText">'+stationArt(st,'tiny-art')+' '+tr(st.zh,st.en)+' <span class="ticket-wrap">'+art('gifts',10,'tiny-art')+'</span></div><div class="patience-row"><div class="patience"><i data-bar="'+o.id+'" style="width:'+clamp(o.patience/o.max*100,0,100)+'%"></i></div><b class="patience-number" data-percent="'+o.id+'">'+(o.served?100:Math.round(clamp(o.patience/o.max*100,0,100)))+'%</b></div></button>'}).join('');$('orders').querySelectorAll('button').forEach(b=>b.onclick=()=>{let o=availableOrders().find(o=>o.id===+b.dataset.id);if(!o)return;if(work||target)return;if(carry&&carry.gift!==o.gift){toast('送咗手上份禮物先啦！','Finish your current gift first!');return}selectOrder(o.id);guideAction()})}
function renderInventory(){$('handIcon').innerHTML=carry?(carry.wrapped?art('gifts',10,'hand-art'):giftArt(carry.gift,'hand-art')):art('gifts',11,'hand-art');$('hand').textContent=carry?(carry.wrapped?tr('已包裝：','Wrapped: '):'')+tr(carry.gift.zh,carry.gift.en):tr('空手','Empty hands');$('drop').style.display=carry?'block':'none';updateGuide()}
function guideInfo(){
 if(work){let jam=stationJams[work.obj.id]>elapsed;let progress=Math.round(clamp(1-work.remaining/work.total,0,1)*100);return {key:'craft-'+progress+'-'+jam,busy:true,progress,title:jam?tr('鹿鹿搞搞震，等陣！','Reindeer mischief — waiting!'):tr(work.type==='wrap'?'包裝緊…':work.obj.id==='phone'?'打緊電話…':'整緊禮物…',work.type==='wrap'?'Wrapping…':work.obj.id==='phone'?'Calling…':'Preparing gift…'),icon:work.type==='wrap'?art('gifts',10,'guide-art'):giftArt(work.gift,'guide-art')}}
 if(target)return {key:'busy',busy:true,title:tr(dashTime>0?'衝呀！':'聖誕老人出發！',dashTime>0?'DASH!':'Santa on the move!'),icon:charArt(characters[selected],'guide-art')};
 let o=carry?availableOrders().find(a=>a.gift===carry.gift):currentOrder();
 if(carry&&!o)return {key:'discard',title:tr('回收走失訂單嘅禮物','Recycle unclaimed gift'),icon:giftArt(carry.gift,'guide-art')};
 if(!o)return {key:'wait',title:tr('新小朋友就嚟到！','More children arriving!'),icon:art('gifts',10,'guide-art')};
 if(!carry){let st=stations().find(s=>s.id===o.gift.src);return {key:'source-'+o.id,title:tr(st.id==='phone'?'打電話訂：':'拎：',st.id==='phone'?'Call for: ':'Get: ')+tr(o.gift.zh,o.gift.en),sub:tr(st.zh,st.en),icon:giftArt(o.gift,'guide-art'),obj:{...st,kind:'station'},o}}
 if(!carry.wrapped){let st=stations().find(s=>s.id==='wrap');return {key:'wrap-'+o.id,title:tr('包裝禮物','Wrap gift'),sub:tr(o.gift.zh,o.gift.en),icon:art('gifts',10,'guide-art'),obj:{...st,kind:'station'},o}}
 return {key:'deliver-'+o.id,title:tr('送俾 ','Deliver to ')+tr(...o.child.name),sub:tr('放喺閃亮交收區','Place on the glowing gift spot'),icon:kidArt(o.child,'guide-art'),obj:childTarget(o),o}
}
function updateGuide(){if(!$('guide'))return;let g=guideInfo(),key=g.key+'-'+lang+'-'+selected+'-'+(dashTime>0);if(lastActionKey===key)return;lastActionKey=key;$('guide').innerHTML=g.icon+'<div><small>'+tr(g.busy?'努力工作中':'點一下出發',g.busy?'Santa is on the job!':'Tap to go · SPACE')+'</small><strong>'+g.title+'</strong>'+(g.sub?'<span>'+g.sub+'</span>':'')+(g.progress!=null?'<div class="craftProgress"><i style="width:'+g.progress+'%"></i><b>'+g.progress+'%</b></div>':'')+'</div>'; $('guide').disabled=!!g.busy||g.key==='wait';$('guide').classList.toggle('busy',!!g.busy);$('guide').setAttribute('aria-label',g.title)}

function guideAction(){if(mode!=='playing'||work||target)return;let g=guideInfo();if(g.key==='discard'){discard();return}if(g.obj){if(g.o.started==null)g.o.started=elapsed;selectOrder(g.o.id);approach(g.obj);updateGuide()}}

function toast(zh,en){$('toast').textContent=tr(zh,en);$('toast').classList.add('show');toastUntil=performance.now()+2700}
function drawHUD(){let st=stages[stage],remain=Math.max(0,Math.ceil(st.length-elapsed));$('time').textContent=Math.floor(remain/60)+':'+String(remain%60).padStart(2,'0');$('timerBar').style.width=(remain/st.length*100)+'%';$('timerPercent').textContent=Math.round(remain/st.length*100)+'%';$('dash').disabled=dashCooldown>0||mode!=='playing';$('dash').classList.toggle('available',dashCooldown<=0);$('dashFill').style.width=(100*(1-clamp(dashCooldown/1.5,0,1)))+'%';$('score').textContent=score;$('crowd').textContent=orders.length+'/'+MAX_KIDS;$('done').textContent=delivered;$('goal').textContent=tr(' 份',' gifts');$('timerBar').style.background=remain<25?'#ff8675':'#ffdc88';$('avg').textContent=deliveryHistory.length?seconds(deliveryHistory.reduce((a,b)=>a+b.duration,0)/deliveryHistory.length):'—';$('missed').textContent=missed;for(let o of orders){let bar=document.querySelector('[data-bar="'+o.id+'"]');if(bar){bar.style.width=o.served?'100%':clamp(o.patience/o.max*100,0,100)+'%';bar.classList.toggle('urgent',o.mood>=3);bar.classList.toggle('warm',o.mood===1||o.mood===2);let pct=document.querySelector('[data-percent="'+o.id+'"]');if(pct)pct.textContent=(o.served?100:Math.round(clamp(o.patience/o.max*100,0,100)))+'%'}}updateGuide()}
function startStage(i=randomStage()){mode='playing';stageReset(i);$('overlay').classList.add('hidden');startMusic();toast('點亮嘅大掣就可以開始送禮物！','Follow the glowing action button!')}
function startMusic(){if(!musicOn)return;if(!music||audioTrack!==stage){if(music)music.pause();music=new Audio(['bgm.mp3','bgm1.mp3','bgm2.mp3'][stage%3]);audioTrack=stage;music.loop=true;music.volume=.35;music.onerror=()=>{if(stage!==0&&music.src.indexOf('bgm.mp3')<0){music.src='bgm.mp3';music.play().catch(()=>{})}}}music.play().catch(()=>{})}
function playFx(n){if(!sfxOn)return;try{let a=new Audio('fx'+n+'.mp3');a.volume=.65;a.play().catch(()=>{})}catch{}}
function updateAudio(){let b=$('sound');b.textContent=tr(musicOn?'聲音 開':'聲音 關',musicOn?'SOUND ON':'SOUND OFF');b.classList.toggle('enabled',musicOn);b.setAttribute('aria-pressed',String(musicOn));b.setAttribute('aria-label',tr('音樂及音效','Music and sound effects'))}
function toggleSound(){musicOn=!musicOn;sfxOn=musicOn;safeStore.setItem('santaSoundV5',musicOn?'on':'off');updateAudio();if(musicOn){if(mode==='playing')startMusic();playFx(0)}else if(music)music.pause()}

function discard(){if(mode!=='playing')return;if(work){work=null;target=null;updateGuide();toast('取消製作','Cancelled');return}if(carry){carry=null;renderInventory();playFx(3);toast('禮物掉入回收箱！','Gift recycled!')}}
function childTarget(o){return {...o.child,x:o.child.homeX,z:o.child.homeZ,id:o.id,kind:'child'}}
function nearStation(){let opts=stations().map(s=>({...s,kind:'station',d:dist(player,s)})).concat(availableOrders().map(o=>{let c=childTarget(o);return {...c,d:dist(player,c)}}));return opts.sort((a,b)=>a.d-b.d)[0]}
function obstacle(x,z){return stations().some(o=>Math.abs(x-o.x)<1.37&&Math.abs(z-o.z)<.86)}
function planPath(from,x,z){
let gx=v=>Math.round((v+ROOM.x)*2),gz=v=>Math.round((v+ROOM.z)*2),wx=v=>v/2-ROOM.x,wz=v=>v/2-ROOM.z,start=[gx(from.x),gz(from.z)],end=[gx(x),gz(z)],key=(a,b)=>a+','+b,Q=[start],seen=new Map([[key(...start),null]]),finish=null;
for(let i=0;i<Q.length;i++){let [a,b]=Q[i];if(a===end[0]&&b===end[1]){finish=Q[i];break}for(let [da,db] of [[1,0],[-1,0],[0,1],[0,-1]]){let c=a+da,d=b+db,k=key(c,d);if(c<0||c>ROOM.x*4||d<0||d>ROOM.z*4||seen.has(k)||obstacle(wx(c),wz(d)))continue;seen.set(k,[a,b]);Q.push([c,d])}}
let path=[];if(finish){let n=finish;while(n&&key(...n)!==key(...start)){path.unshift({x:wx(n[0]),z:wz(n[1])});n=seen.get(key(...n))}}return path;
}
function routeTo(x,z,obj=null){let path=planPath(player,x,z);path.push({x,z,obj});target=path.shift();target.path=path}
function pathHome(c){if(c.z>ROOM.z)return [{x:ROOM.entryX,z:6.2},...planPath({x:ROOM.entryX,z:6.2},c.homeX,c.homeZ),{x:c.homeX,z:c.homeZ}];return [...planPath(c,c.homeX,c.homeZ),{x:c.homeX,z:c.homeZ}]}
function startExit(c){if(c.phase==='leaving')return;c.phase='leaving';c.returning=false;c.path=[...planPath(c,ROOM.exitX,6.2),{x:ROOM.exitX,z:6.2},{x:ROOM.exitX,z:ROOM.outerZ}];}
function wanderKids(dt){
 let dirty=false;
 for(let o of [...orders]){let c=o.child,returning=carry?.wrapped&&carry.gift===o.gift&&!o.missed&&!o.served;
  if(c.phase==='waiting'){
   if(returning&&!c.returning){c.returning=true;c.path=pathHome(c)}
   else if(!returning&&c.returning){c.returning=false;c.path=[];c.moveWait=.6}
   if(!c.path.length&&!c.returning){c.moveWait-=dt;if(c.moveWait<=0){let x=Math.round((Math.random()*18-9)*2)/2,z=Math.round((Math.random()*5.6-1.6)*2)/2;if(!obstacle(x,z)){c.path=planPath(c,x,z);c.path.push({x,z})}c.moveWait=2+Math.random()*3.6}}
  }
  if(c.phase==='celebrating'){c.celebrate-=dt;if(c.celebrate<=0)startExit(c)}
  let next=c.path[0];c.moving=false;
  if(next){let d=dist(c,next),speed=c.phase==='leaving'?(o.served?4.5:5.4):c.phase==='entering'?3.9:c.phase==='collecting'||c.returning?6.3:o.mood===5?5.4:(c.speed||3.2);
   if(d<.10){c.x=next.x;c.z=next.z;c.path.shift()}else{let vx=(next.x-c.x)/d,vz=(next.z-c.z)/d;c.x+=vx*Math.min(speed*dt,d);c.z+=vz*Math.min(speed*dt,d);c.flip=vx<-.13?true:vx>.13?false:c.flip;c.yaw=Math.atan2(vx,vz);c.moving=true}
  }
  if(!c.path.length){
   if(c.phase==='entering'){c.phase='waiting';c.moveWait=1.2;c.returning=false;o.created=elapsed;dirty=true}
   else if(c.phase==='collecting'){c.package=true;c.phase='celebrating';c.celebrate=.65;c.returning=false}
   else if(c.phase==='leaving'){orders=orders.filter(a=>a.id!==o.id);children[o.slot]=null;nextArrival=Math.max(nextArrival,elapsed+.45);dirty=true}
  }
 }
 if(orders.length<MAX_KIDS&&elapsed>=nextArrival&&elapsed<stages[stage].length-4){let slot=choose([...Array(MAX_KIDS).keys()].filter(i=>!orders.some(o=>o.slot===i)));spawnOrder(slot);nextArrival=elapsed+3.5+Math.random()*4.5;dirty=true}
 if(dirty){if(activeId==null||!availableOrders().some(o=>o.id===activeId))activeId=availableOrders()[0]?.id??null;renderOrders();updateGuide()}
}
function beginDash(){if(mode!=='playing'||work||dashCooldown>0)return;dashTime=.68;dashCooldown=1.5;dashTrail=0;playFx(0);$('game').classList.add('dashing');toast('衝呀！','DASH!')}
function detectDash(e){if(mode!=='playing')return;let now=performance.now(),p={t:now,x:e.clientX??0,y:e.clientY??0};if(lastTap&&now-lastTap.t<340&&Math.hypot(p.x-lastTap.x,p.y-lastTap.y)<55){beginDash();lastTap=null}else lastTap=p}

function approach(obj){if(mode!=='playing'||work)return;let x=obj.x,z=obj.z;if(obj.kind==='child'){x=obj.homeX??obj.x;z=(obj.homeZ??obj.z)-1.28;obj={...obj,x:obj.homeX??obj.x,z:obj.homeZ??obj.z}}else if(obj.z<0||Math.abs(obj.x)<=5)z+=1.48;else x+=obj.x>5?-1.85:1.85;routeTo(clamp(x,-10.8,10.8),clamp(z,-6.05,6.05),obj);work=null}
function act(obj){if(mode!=='playing'||work)return;obj=obj||nearStation();if(!obj||dist(player,obj)>2.1){toast('行近工作枱或者小朋友！','Move closer to a station or child!');return}
if(obj.kind==='child'){let o=availableOrders().find(o=>o.id===obj.id);if(!o)return;if(!carry||!carry.wrapped){toast('要拎住包好嘅禮物先得！','Bring a wrapped gift first!');playFx(3);return}if(carry.gift!==o.gift){toast('唔係佢想要嘅禮物！','Oops! Wrong gift!');playFx(3);return}deliver(o);return}
if(obj.id==='wrap'){if(!carry){toast('先去拎份禮物啦！','Collect a gift first!');return}if(carry.wrapped){toast('已經包好喇！送俾小朋友！','Already wrapped! Deliver it!');return}work={type:'wrap',remaining:1.32*characters[selected].wrap,total:1.32*characters[selected].wrap,obj};toast('包緊禮物…','Wrapping…');playFx(1);return}
if(carry){toast('手上有禮物！先包裝或放低。','Hands full! Wrap or discard your gift.');return}let o=availableOrders().find(o=>o.id===activeId&&o.gift.src===obj.id)||availableOrders().find(o=>o.gift.src===obj.id);if(!o){toast('冇人訂呢款嘢，睇下訂單！','No order for this station. Check the tickets!');return}selectOrder(o.id);if(o.started==null)o.started=elapsed;let t=o.gift.duration*characters[selected].craft;work={type:'make',remaining:t,total:t,gift:o.gift,obj,orderId:o.id};if(o.gift.call)toast(...o.gift.call);else toast('準備緊 '+o.gift.zh+'…','Preparing '+o.gift.en+'…');playFx(0);
}
function deliver(o){let bonus=Math.round(o.patience/o.max*55);score+=100+bonus;delivered++;deliveryHistory.push({gift:o.gift,child:o.child.name,duration:Math.max(.1,elapsed-(o.started??o.created)),wait:Math.max(.1,elapsed-o.created)});carry=null;renderInventory();playFx(2);o.served=true;o.child.mood=6;o.mood=6;o.child.phase='collecting';o.child.path=pathHome(o.child);o.child.returning=false;for(let i=0;i<22;i++)particles.push({x:o.child.homeX,y:1.8,z:o.child.homeZ,vx:(Math.random()-.5)*3,vy:Math.random()*3+2,vz:(Math.random()-.5)*3,c:choose(['#f9d77c','#f9a0b4','#7be8c4','#fff9d5']),life:1});let joke=choose([['好正呀！','Best Christmas ever!'],['好嘢！唔使投訴喇！','No complaint needed!'],['聖誕老人萬歲！','Santa is a legend!'],['聽日又要！','Can I have another tomorrow?']]);toast(tr(...o.child.name)+'：'+joke[0]+' +'+(100+bonus),tr(...o.child.name)+': '+joke[1]+' +'+(100+bonus));activeId=availableOrders()[0]?.id??null;renderOrders();drawHUD()}

function finish(won){mode='result';work=null;target=null;resultWon=won;if(music)music.pause();playFx(2);showResult()}
let resultWon=false;
const originalMenu=$('menu').innerHTML;
function restoreMenu(){if($('menu').classList.contains('results')){$('menu').classList.remove('results');$('menu').innerHTML=originalMenu;$('start').onclick=()=>startStage(randomStage())}}
function showResult(){$('overlay').classList.remove('hidden');$('menu').classList.add('results');const st=stages[stage];let best=Number(safeStore.getItem('santaBest'+stage)||0);if(score>best){best=score;safeStore.setItem('santaBest'+stage,score)}const avg=deliveryHistory.length?seconds(deliveryHistory.reduce((a,b)=>a+b.duration,0)/deliveryHistory.length):'—',fast=deliveryHistory.length?seconds(Math.min(...deliveryHistory.map(h=>h.duration))):'—';$('menu').innerHTML='<div class="ribbon">'+tr(st.zh,st.en)+'</div><div class="round-art">'+art('places',9,'result-art')+'</div><h2>'+tr('收工喇！聖誕快樂！','Round complete! Merry Christmas!')+'</h2><div class="report-grid"><div><small>'+tr('送出禮物','Delivered')+'</small><b>'+delivered+'</b></div><div><small>'+tr('未趕得切','Missed')+'</small><b>'+missed+'</b></div><div><small>'+tr('平均完成時間','Average time')+'</small><b>'+avg+'</b></div><div><small>'+tr('最快完成','Fastest')+'</small><b>'+fast+'</b></div></div><h3>'+tr('送禮物紀錄（開工到交收）','Delivery log (start to handover)')+'</h3><div class="delivery-log">'+(deliveryHistory.length?deliveryHistory.map(h=>'<div>'+giftArt(h.gift,'log-art')+'<span><b>'+tr(h.gift.zh,h.gift.en)+'</b><small>'+tr(...h.child)+' · '+tr('等候 ','Wait ')+seconds(h.wait)+'</small></span><strong>'+seconds(h.duration)+'</strong></div>').join(''):'<p>'+tr('下次再接再厲！','There’s always another round!')+'</p>')+'</div><p class="muted">'+tr('今輪分數：','Round score: ')+score+' · '+tr('最高紀錄：','Best: ')+best+'</p><button class="primary" id="next">'+tr('再玩一輪・隨機場地','Another round · random venue')+'</button><button class="secondary" id="retry">'+tr('再玩一輪','Another round')+'</button><button class="secondary" id="home">'+tr('返回選角','Character selection')+'</button>';$('next').onclick=()=>{restoreMenu();startStage(randomStage(stage))};$('retry').onclick=()=>{restoreMenu();startStage(randomStage(stage))};$('home').onclick=home}

function home(){restoreMenu();mode='menu';stageReset(randomStage());$('overlay').classList.remove('hidden');if(music)music.pause()}
function showPause(){$('overlay').classList.remove('hidden');$('menu').classList.add('results');$('menu').innerHTML='<div class="ribbon">✦ SANTA EXPRESS ✦</div><div class="round-art">'+art('places',11,'result-art')+'</div><h2>'+tr('飲啖熱朱古力先','Hot cocoa break')+'</h2><p>'+tr('工場暫停中','Workshop paused')+'</p><button class="primary" id="resume">'+tr('繼續開工！','Resume!')+'</button><button class="secondary" id="home">'+tr('返回主選單','Main menu')+'</button>';$('resume').onclick=resume;$('home').onclick=home}
function pause(){if(mode==='playing'){mode='paused';keys={};if(music)music.pause();showPause()}else if(mode==='paused')resume()}
function resume(){restoreMenu();mode='playing';$('overlay').classList.add('hidden');startMusic()}
$('start').onclick=()=>startStage(randomStage());$('pause').onclick=pause;$('drop').onclick=discard;$('sound').onclick=toggleSound;$('guide').onclick=guideAction;$('dash').onclick=()=>{if(!target&&!work&&!player.moving){guideAction()}beginDash()};updateAudio();$('lang').onclick=()=>{lang=lang==='zh'?'en':'zh';safeStore.setItem('santaLang',lang);restoreMenu();updateLanguage()};
window.addEventListener('keydown',e=>{if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight',' ','Escape'].includes(e.key))e.preventDefault();keys[e.key.toLowerCase()]=true;if(e.repeat)return;if(e.key==='Shift')beginDash();if(e.key.toLowerCase()==='e')act();if(e.key===' ')guideAction();if(e.key.toLowerCase()==='q')discard();if(e.key==='Escape')pause()});window.addEventListener('keyup',e=>keys[e.key.toLowerCase()]=false);window.addEventListener('blur',()=>{keys={};if(mode==='playing')pause()});document.querySelectorAll('[data-key]').forEach(b=>{let k=b.dataset.key.toLowerCase();b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);keys[k]=true};b.onpointerup=b.onpointercancel=()=>keys[k]=false});$('touchAction').onclick=guideAction;
function tick(dt){if(mode!=='playing')return;elapsed+=dt;dashTime=Math.max(0,dashTime-dt);dashCooldown=Math.max(0,dashCooldown-dt);if(dashTime<=0)$('game').classList.remove('dashing');if(elapsed>=stages[stage].length){elapsed=stages[stage].length;drawHUD();finish(true);return}let needsRender=false;for(let o of [...orders]){
if(o.served){}else if(o.missed){if(o.child.phase!=='leaving'){o.missed=Math.max(.05,o.missed-dt);if(o.missed<=.05)startExit(o.child)}}
else{if(o.child.phase!=='entering')o.patience-=dt;if(o.patience<=0){o.missed=3.4;o.patience=0;missed++;playFx(3);if(work?.orderId===o.id)work=null;if(activeId===o.id)activeId=availableOrders()[0]?.id??null;needsRender=true;
if(orphanGift()){nextArrival=Math.min(nextArrival,elapsed+1.5);toast(tr(...o.child.name)+'走咗！留住份禮物，下個小朋友啱啱想要！',tr(...o.child.name)+' left! Keep the gift — the next kid wants it!')}else toast(tr(...o.child.name)+'：嗚哇！我份禮物呀！',tr(...o.child.name)+': WAAAH! My present!')}}
let m=moodFor(o);if(o.mood!==m){o.mood=m;o.child.mood=m;needsRender=true;if(m===5){playFx(3);toast(tr(...o.child.name)+'：暴走！'+(o.child.joke?.[0]||'我要投訴北極！'),tr(...o.child.name)+': TANTRUM! '+(o.child.joke?.[1]||'I demand the North Pole manager!'));for(let k=0;k<12;k++)particles.push({x:o.child.x,y:1.5,z:o.child.z,vx:(Math.random()-.5)*3,vy:Math.random()*2+1,vz:(Math.random()-.5)*3,c:'#ef9568',life:.8})}}}
if(activeId==null&&availableOrders().length)activeId=availableOrders()[0].id;if(needsRender)renderOrders();wanderKids(dt);tickVisitor(dt);

let dx=(keys.d||keys.arrowright?1:0)-(keys.a||keys.arrowleft?1:0),dz=(keys.s||keys.arrowdown?1:0)-(keys.w||keys.arrowup?1:0);if(dx||dz){target=null;work=null;let len=Math.hypot(dx,dz);dx/=len;dz/=len}else if(target){let d=dist(player,target);if(d<.17){let obj=target.obj,path=target.path||[];target=path.shift()||null;if(target)target.path=path;else if(obj)act(obj)}else{dx=(target.x-player.x)/d;dz=(target.z-player.z)/d}}
player.moving=!!(dx||dz);if(player.moving){let s=characters[selected].speed*(carry?.wrapped ? .91 : 1)*(dashTime>0?2.25*(characters[selected].dash||1):1)*(snowPatches.some(p=>dist(player,p)<1.78)?.67:1),step=target?Math.min(s*dt,dist(player,target)):s*dt;let x=clamp(player.x+dx*step,-11,11),z=clamp(player.z+dz*step,-6.3,6.35);let isBlocked=(x,z)=>stations().some(o=>Math.abs(x-o.x)<1.24&&Math.abs(z-o.z)<.72);
if(!isBlocked(x,player.z))player.x=x;if(!isBlocked(player.x,z))player.z=z;player.yaw=Math.atan2(dx,dz);if(Math.abs(dx)>.1)player.flip=dx<0;if(dashTime>0){dashTrail-=dt;if(dashTrail<=0){dashTrail=.045;particles.push({x:player.x-dx*.5,y:.16,z:player.z-dz*.5,vx:-dx*1.2,vy:.8,vz:-dz*1.2,c:'#ffdfa0',life:.34})}}}
if(work){if(!(stationJams[work.obj.id]>elapsed))work.remaining-=dt;if(work.remaining<=0){if(work.type==='wrap'){if(carry)carry.wrapped=true;toast('靚靚禮物包好喇！','Gift wrapped beautifully!');playFx(2)}else{carry={gift:work.gift,wrapped:false};toast('拎到 '+work.gift.zh+'！去包裝站！','Got '+work.gift.en+'! Head to wrapping!');playFx(0)}work=null;renderInventory()}}
for(let p of particles){p.life-=dt;p.x+=p.vx*dt;p.z+=p.vz*dt;p.y+=p.vy*dt;p.vy-=5*dt}particles=particles.filter(p=>p.life>0);drawHUD()}
// Tiny self-contained 3D engine — actual geometry, orthographic camera and directional lighting.
const rgb=h=>{if(Array.isArray(h))return h;h=h.replace('#','');return [parseInt(h.slice(0,2),16)/255,parseInt(h.slice(2,4),16)/255,parseInt(h.slice(4,6),16)/255]};
let prog,loc={},meshes={},boundMesh=null;const vsub=(a,b)=>a.map((x,i)=>x-b[i]),dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],norm=a=>{let l=Math.hypot(...a)||1;return a.map(x=>x/l)};
function compile(type,src){let s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(s));return s}
function mesh(name,verts){let b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(verts),gl.STATIC_DRAW);meshes[name]={b,n:verts.length/6}}
function init3D(){prog=gl.createProgram();gl.attachShader(prog,compile(gl.VERTEX_SHADER,`attribute vec3 aPos; attribute vec3 aNorm; uniform vec3 uPosition,uScale,uRight,uUp,uDepth;uniform vec2 uZoom,uOffset;uniform float uYaw;uniform vec2 uTilt;varying vec3 vN;varying vec3 vP;vec3 tilt(vec3 p){float r=uTilt.y,q=uTilt.x;vec3 v=vec3(cos(r)*p.x-sin(r)*p.y,sin(r)*p.x+cos(r)*p.y,p.z);return vec3(v.x,cos(q)*v.y-sin(q)*v.z,sin(q)*v.y+cos(q)*v.z);}void main(){float c=cos(uYaw),s=sin(uYaw);vec3 p=tilt(aPos*uScale);vec3 w=vec3(c*p.x+s*p.z,p.y,-s*p.x+c*p.z)+uPosition;vec3 n=tilt(aNorm/uScale);vN=normalize(vec3(c*n.x+s*n.z,n.y,-s*n.x+c*n.z));vP=w;gl_Position=vec4(dot(w,uRight)*uZoom.x+uOffset.x,dot(w,uUp)*uZoom.y+uOffset.y,dot(w,uDepth)*.024,1.0);}`));gl.attachShader(prog,compile(gl.FRAGMENT_SHADER,`precision mediump float;uniform vec3 uColor;varying vec3 vN;varying vec3 vP;void main(){vec3 n=normalize(vN);float light=max(0.0,dot(n,normalize(vec3(-.5,.9,.6))));light=mix(light,floor(light*5.0+.5)/5.0,.27);float rim=pow(1.0-max(0.0,dot(n,normalize(vec3(.2,.5,.8)))),2.0)*.08;vec3 c=uColor*(.62+.47*light)+vec3(.075,.05,.025)*light+rim;gl_FragColor=vec4(c,1.0);}`));gl.linkProgram(prog);if(!gl.getProgramParameter(prog,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(prog));gl.useProgram(prog);for(let n of ['aPos','aNorm'])loc[n]=gl.getAttribLocation(prog,n);for(let n of ['uPosition','uScale','uColor','uYaw','uTilt','uRight','uUp','uDepth','uZoom','uOffset'])loc[n]=gl.getUniformLocation(prog,n);gl.enable(gl.DEPTH_TEST);gl.clearColor(0,0,0,0);

let cube=[];function vertex(a,n){cube.push(...a,...n)}function face(a,b,c,d,n){[a,b,c,a,c,d].forEach(v=>vertex(v,n))}
face([-.5,-.5,.5],[.5,-.5,.5],[.5,.5,.5],[-.5,.5,.5],[0,0,1]);face([.5,-.5,-.5],[-.5,-.5,-.5],[-.5,.5,-.5],[.5,.5,-.5],[0,0,-1]);face([.5,-.5,.5],[.5,-.5,-.5],[.5,.5,-.5],[.5,.5,.5],[1,0,0]);face([-.5,-.5,-.5],[-.5,-.5,.5],[-.5,.5,.5],[-.5,.5,-.5],[-1,0,0]);face([-.5,.5,.5],[.5,.5,.5],[.5,.5,-.5],[-.5,.5,-.5],[0,1,0]);face([-.5,-.5,-.5],[.5,-.5,-.5],[.5,-.5,.5],[-.5,-.5,.5],[0,-1,0]);mesh('box',cube);
let sphere=[];function sv(a,b){let p=[Math.sin(a)*Math.cos(b),Math.cos(a),Math.sin(a)*Math.sin(b)];sphere.push(...p.map(x=>x*.5),...p)}for(let i=0;i<11;i++)for(let j=0;j<18;j++){let a=i*Math.PI/11,b=j*2*Math.PI/18,c=(i+1)*Math.PI/11,d=(j+1)*2*Math.PI/18;sv(a,b);sv(c,b);sv(c,d);sv(a,b);sv(c,d);sv(a,d)}mesh('sphere',sphere);
for(let type of ['cone','cyl']){let v=[];function push(p,n){v.push(...p,...n)}for(let i=0;i<24;i++){let a=i*2*Math.PI/24,b=(i+1)*2*Math.PI/24,bt=[Math.cos(a)*.5,-.5,Math.sin(a)*.5],bn=[Math.cos(b)*.5,-.5,Math.sin(b)*.5],tt=type==='cone'?[0,.5,0]:[bt[0],.5,bt[2]],tn=type==='cone'?[0,.5,0]:[bn[0],.5,bn[2]],na=norm([Math.cos(a),type==='cone'?.5:0,Math.sin(a)]),nb=norm([Math.cos(b),type==='cone'?.5:0,Math.sin(b)]);push(bt,na);push(bn,nb);push(tt,na);push(tt,na);push(bn,nb);push(tn,nb);push(bt,[0,-1,0]);push([0,-.5,0],[0,-1,0]);push(bn,[0,-1,0]);if(type==='cyl'){push(tt,[0,1,0]);push(tn,[0,1,0]);push([0,.5,0],[0,1,0])}}mesh(type,v)}
}
function resize(){const dpr=Math.min(devicePixelRatio||1,1.6),w=canvas.clientWidth,h=canvas.clientHeight;if(canvas.width!==Math.round(w*dpr)||canvas.height!==Math.round(h*dpr)){canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);gl.viewport(0,0,canvas.width,canvas.height)}let depth=norm([-.22,-.64,-.78]),right=norm(cross([0,1,0],depth).map(x=>-x)),up=norm(cross(right,depth));if(up[1]<0)up=up.map(x=>-x);let compact=window.matchMedia&&window.matchMedia('(max-width: 700px) and (orientation: portrait)').matches,shortLandscape=window.matchMedia&&window.matchMedia('(max-height: 590px) and (orientation: landscape) and (max-width: 1024px)').matches,viewW=compact?27.5:shortLandscape?27.5:27.5,viewH=viewW*h/w,minView=compact?17:shortLandscape?14:19.5;if(viewH<minView){viewH=minView;viewW=viewH*w/h}let offY=(compact||shortLandscape)?.045:-.18;let offX=0;({viewW,viewH,offX,offY}=fitView(right,up,w,h,viewW,viewH,offY));cam={depth,right,up,zoom:[2/viewW,2/viewH],offset:[offX,offY],w,h};gl.uniform3fv(loc.uRight,right);gl.uniform3fv(loc.uUp,up);gl.uniform3fv(loc.uDepth,depth);gl.uniform2fv(loc.uZoom,cam.zoom);gl.uniform2fv(loc.uOffset,cam.offset)}
function projected(x,y,z){let p=[x,y,z],nx=dot(cam.right,p)*cam.zoom[0]+cam.offset[0],ny=dot(cam.up,p)*cam.zoom[1]+cam.offset[1];return {x:(nx+1)*cam.w*.5,y:(1-ny)*cam.h*.5}}
function renderPart(o){let m=meshes[o.type];if(!m)return;if(boundMesh!==m){boundMesh=m;gl.bindBuffer(gl.ARRAY_BUFFER,m.b);gl.enableVertexAttribArray(loc.aPos);gl.enableVertexAttribArray(loc.aNorm);gl.vertexAttribPointer(loc.aPos,3,gl.FLOAT,false,24,0);gl.vertexAttribPointer(loc.aNorm,3,gl.FLOAT,false,24,12);}gl.uniform3fv(loc.uPosition,o.p);gl.uniform3fv(loc.uScale,o.s);gl.uniform3fv(loc.uColor,o.c);gl.uniform1f(loc.uYaw,o.yaw||0);gl.uniform2fv(loc.uTilt,o.tilt||[0,0]);gl.drawArrays(gl.TRIANGLES,0,m.n)}
function part(type,x,y,z,w,h,d,c,yaw=0,list=null,rx=0,rz=0){let o={type,p:[x,y,z],s:[w,h,d],c:rgb(c),yaw,tilt:[rx,rz]};if(list)list.push(o);else renderPart(o)}
const box=(x,y,z,w,h,d,c,yaw=0,list=staticScene)=>part('box',x,y,z,w,h,d,c,yaw,list),ball=(x,y,z,w,h,d,c,yaw=0,list=staticScene)=>part('sphere',x,y,z,w,h,d,c,yaw,list),cyl=(x,y,z,w,h,d,c,list=staticScene)=>part('cyl',x,y,z,w,h,d,c,0,list),cone=(x,y,z,w,h,d,c,list=staticScene)=>part('cone',x,y,z,w,h,d,c,0,list);
function present(x,y,z,size,col='#bc384c',ribbon='#fce29d',list=staticScene){box(x,y+size*.46,z,size,size*.9,size,col,0,list);box(x,y+size*.94,z,size*1.07,size*.17,size*1.07,col,0,list);box(x,y+size*.5,z,size*.18,size,size*1.09,ribbon,0,list);box(x,y+size*.97,z,size*1.12,size*.05,size*.19,ribbon,0,list);ball(x-.12*size,y+size*1.08,z,size*.34,size*.15,size*.22,ribbon,0,list);ball(x+.12*size,y+size*1.08,z,size*.34,size*.15,size*.22,ribbon,0,list)}
function tree(x,z,h=3.3){cyl(x,.32,z,.36,.65,.36,'#78543c');for(let i=0;i<3;i++){let y=.85+i*h*.2,wd=h*(.71-i*.16);cone(x,y+.4,z,wd,h*.52,wd,['#285f55','#368572','#529d75'][i]);if(stage!==0)cone(x,y+.58,z,wd*.86,h*.38,wd*.86,'#e6ead2')}ball(x,h*.93,z,.37,.37,.37,'#ffdc62');for(let i=0;i<12;i++){let t=i*2.4,r=h*(.28-(i%3)*.05),y=.85+(i%3)*h*.22;ball(x+Math.cos(t)*r,y,z+Math.sin(t)*r,.19,.19,.19,choose(['#d74749','#f8c65e','#e2ebae','#7bcfbd']))}present(x+.95,.02,z+.25,.48,'#b7394b','#ffdb86');present(x-.58,.02,z+.65,.42,'#548e78','#f9d675')}
function buildScene(){
 staticScene=[];let s=stages[stage];
 // Larger 23-by-15 shop, with unobstructed front lanes and two real gateways.
 box(0,-.42,0,24.1,.65,15.2,s.base);box(0,-.13,0,23.3,.22,14.35,s.colors[0]);
 for(let x=-11;x<=11;x++)for(let z=-6;z<=6;z++){let alternate=(x+z+21)%2;box(x,-.018,z,.985,.05,.985,alternate?s.colors[1]:s.colors[0]);if(stage===0&&alternate)box(x,.01,z-.45,.84,.014,.03,'#ad7b52')}
 for(let x=-8;x<=8;x+=2)box(x,.08,7.02,1.95,.15,.30,stage===0?'#986648':'#e0e8da');
 // Bright gift drop mats and lanes, entry at the left and exit at the right.
 for(let e of [true,false]){
  let x=e?ROOM.entryX:ROOM.exitX,col=e?'#3fae92':'#c74650',gold='#fbd58e';
  box(x,-.09,7.55,2.4,.36,2.7,s.base);box(x,.01,7.55,2.02,.08,2.62,e?'#6abf9e':'#d87976');
  for(let a of [-1,1]){box(x+a*1.17,1.23,ROOM.gateZ,.24,2.46,.32,col);ball(x+a*1.17,2.62,ROOM.gateZ,.38,.38,.38,gold);box(x+a*.82,.07,6.78,.27,.07,1.25,gold)}
  box(x,2.33,ROOM.gateZ,2.60,.29,.39,col);
  for(let j=0;j<4;j++)ball(x-.9+j*.6,2.51,ROOM.gateZ+.16,.16,.16,.16,j%2?'#f8e7c3':'#ffd176');
  // Direction arrows inset in the carpet, made from beveled geometry.
  let dz=e?-1:1;box(x,.07,7.53,.15,.05,.71,gold);box(x-.20,.07,7.53+dz*.34,.15,.05,.59,gold,-dz*.68);box(x+.20,.07,7.53+dz*.34,.15,.05,.59,gold,dz*.68);
 }
 for(let x of [-11.45,11.45]){box(x,.36,-.12,.28,.73,13.7,s.base);box(x,.79,-.12,.40,.18,13.7,s.colors[1])}
 if(stage===0){
   box(0,1.31,-6.86,23.6,2.75,.35,'#9f6c4b');box(0,2.7,-6.80,23.8,.22,.45,'#643f38');
   for(let x=-10;x<=10;x+=2)box(x,1.31,-6.62,.15,2.6,.18,'#c49463');
   for(let x of [-7,0,7]){box(x,1.68,-6.58,2.75,1.8,.15,'#f1d391');box(x,1.68,-6.45,2.5,1.52,.08,'#438a9c');box(x,1.68,-6.37,.1,1.5,.1,'#f2d293');box(x,1.68,-6.37,2.5,.11,.1,'#f2d293')}
   for(let x=-11;x<=11;x+=.6)ball(x,2.64,-6.54,.16,.16,.16,choose(['#ffc65b','#ff7485','#84e1c1']));tree(-10.7,-5.65,3.5);tree(10.7,-5.65,3.7);
 }else if(stage===1){
   for(let x=-12;x<=12;x+=2.65){ball(x,-.35,-8.4,3.1,1.3,2.2,'#dce9e6');tree(x,-8.35,2.7+Math.random()*1.2)}
   for(let x of [-11.1,11.1]){cyl(x,1.05,2.9,.14,2.1,.14,'#45646b');cyl(x,2.1,2.9,.56,.45,.56,'#ffc778');cone(x,2.43,2.9,.70,.45,.70,'#ce5b5a')}
   for(let i=0;i<13;i++)ball(-11.2,0,-6+i,.65,.32,.65,'#ecf3ee');
 }else if(stage===2){
   for(let x=-15;x<15;x+=2.6){let h=1.2+Math.random()*4;box(x,h/2-2.7,-9.3,2.1,h,1.7,choose(['#2e4267','#45517c','#3b547d']));for(let a=-.55;a<=.55;a+=.55)for(let y=-2.5;y<h-3;y+=.6)box(x+a,y,-8.42,.23,.25,.03,choose(['#ffd68a','#6485a5','#c2ddcc']))}
   box(0,.49,-6.8,23.5,1,.30,'#b9d1dc');for(let x=-11;x<=11;x+=.75)ball(x,1.03,-6.65,.16,.16,.16,choose(['#ffcb70','#fb778f','#79e3ce']));
   box(0,.03,2.5,11,.045,.17,'#ffd976');tree(10.7,-5.5,3);
   box(-4,.7,-8.0,3.9,.34,1.9,'#c74758');box(-5.2,1.25,-8.0,1.25,.95,1.9,'#c74758');for(let z of [-8.75,-7.25])box(-4,.25,z,4.4,.17,.13,'#f6ca6f');present(-3.4,.9,-8,.80,'#4ab395','#e9d475');present(-2.55,.9,-8,.56,'#d6ad4f','#e0f4c3');
 }else if(stage===3){
   // Lunar mall: lunar rock, Earth, a candy-striped rocket and solar panels.
   box(0,.50,-6.85,23.5,1.05,.28,'#535478');for(let x=-11;x<=11;x+=.7)ball(x,1.08,-6.68,.17,.17,.17,choose(['#84e0f3','#e4bcfd','#f9dc83']));
   for(let x=-12;x<=12;x+=3.0){ball(x,-.38,-8.3,3.1,1.3,2.4,'#9895b5');cyl(x+.3,.04,-8.3,.95,.09,.73,'#676887')}
   ball(7.3,4.25,-9.15,4.0,4.0,3.9,'#62aecd');for(let v of [[-.7,.55,.2],[.65,.4,.7],[-.1,-.65,.95],[.85,-.65,.1]])ball(7.3+v[0],4.25+v[1],-8.15+v[2],1.42,1.04,.46,'#70b985');
   cyl(-7.1,1.65,-8.13,1.9,3.3,1.9,'#f4ebdb');cone(-7.1,3.8,-8.13,1.94,1.42,1.94,'#cf5066');ball(-7.1,2.4,-7.2,.82,.82,.30,'#445d86');ball(-7.1,2.45,-7.03,.62,.62,.12,'#9ee8e0');for(let a of [-1,1]){cone(-7.1+a*.99,.78,-8.13,.73,1.6,.78,'#e16b74');cyl(-7.1+a*.72,.21,-8.13,.46,.3,.46,'#997fb3')}
   for(let x of [-2.8,2.1]){box(x,1.55,-8,2.3,1.3,.15,'#344778');for(let a=-.8;a<1;a+=.43)box(x+a,1.55,-7.89,.07,1.2,.08,'#8fc7df');box(x,1.55,-7.89,2.1,.08,.08,'#8fc7df');cyl(x,.62,-8,.22,1.5,.22,'#aeb2cf')}
   tree(10.7,-5.7,2.9);
 }else if(stage===4){
   // A giant snowman behind the ice cream counter, enormous dessert sculptures.
   box(0,.75,-6.9,23.6,1.55,.33,'#c47d98');for(let x=-11;x<12;x+=1.45){box(x,1.58,-6.85,.7,.12,.50,'#ffe7c7');ball(x,1.72,-6.7,.30,.27,.28,x%2?'#f6e5d7':'#d75876')}
   ball(0,.90,-8.4,4.0,2.9,3.0,'#ffefd7');ball(0,2.65,-8.4,3.1,2.5,2.6,'#f6fff0');ball(0,4.35,-8.4,2.5,2.1,2.2,'#fff0e3');
   for(let a of [-1,1])ball(a*.46,4.52,-7.39,.30,.37,.20,'#4a555b');part('cone',0,4.10,-7.14,.31,.70,.34,'#f39848',0,staticScene,Math.PI/2,0);
   cyl(0,5.4,-8.4,2.68,.18,2.68,'#a94866');cyl(0,5.89,-8.4,1.85,.92,1.85,'#b34e69');cyl(0,5.55,-8.4,1.90,.17,1.90,'#e3bb63');ball(0,3.52,-8.35,2.95,.42,2.70,'#bc4260');
   for(let x of [-8.9,8.9]){part('cone',x,1.1,-8.0,1.63,2.4,1.63,'#c89362',0,staticScene,Math.PI,0);ball(x,2.46,-8.0,2.03,1.85,2.03,x<0?'#eda7c1':'#a5d7c9');ball(x,3.65,-8,1.67,1.47,1.67,'#f8dfb6');ball(x,4.45,-8,.42,.44,.42,'#bd4962');for(let i=0;i<8;i++)box(x+Math.cos(i*2.4)*.69,2.60+Math.sin(i)*.5,-7.34,.11,.26,.11,choose(['#a76dbd','#ffffff','#df6f87']),i)}
   for(let x of [-10.9,10.9]){cyl(x,1.08,-4.85,.43,2.15,.43,'#fcdfc4');for(let j=0;j<6;j++)cyl(x,.18+j*.34,-4.85,.48,.15,.48,'#d24a61');ball(x,2.28,-4.85,.76,.76,.76,'#f2a5b5')}
 }else{
   // Underwater cafe: turquoise window wall, schools of fish, coral Christmas trees.
   box(0,1.34,-6.81,23.55,2.9,.34,'#3c7891');
   for(let x of [-8,-4,0,4,8]){
    part('ring',x,1.63,-6.55,2.66,2.0,2.66,'#dec68b',0,staticScene,Math.PI/2,0);
    ball(x,1.63,-6.52,2.16,2.14,.14,'#176b91');
    for(let j=0;j<3;j++){let xx=x-0.67+j*.64,yy=1.25+(j%2)*.68,col=choose(['#fab862','#e2939e','#96dacb']);ball(xx,yy,-6.42,.53,.29,.16,col);part('cone',xx-.31,yy,-6.42,.27,.40,.18,col,0,staticScene,0,Math.PI/2);ball(xx+.15,yy+.028,-6.31,.065,.065,.06,'#17394f')}
   }
   for(let x of [-10.7,10.7]){for(let i=0;i<6;i++){let a=x+(i%3-1)*.32;ball(a,.72+i*.15,-5.62,.27,.9,.34,choose(['#db889e','#f6bd70','#80c8ac']))}tree(x,-5.9,3.0)}
   for(let x=-10;x<=10;x+=1.35){ball(x,2.98,-6.64,.19,.19,.19,choose(['#ffc46a','#f29eb6','#bdf7d3']));ball(x+.20,3.2+Math.random()*.70,-7.3,.18,.18,.18,'#c2e4d9')}
 }
 for(let o of stations())buildStation(o);
 box(0,.022,5.03,18.25,.04,1.2,stage===1?'#8ccdc5':stage===3?'#7770ac':stage===4?'#d37985':stage===5?'#347e91':'#aa5255');
 for(let x=-8.2;x<=8.2;x+=.8)box(x,.07,5.47,.27,.014,.065,'#f4d492');
 for(let x of [-11.1,11.1])present(x,.03,5.35,.61,'#cc5863','#f7da86');
 updateStationLabels();
}
function buildStation(s){let x=s.x,z=s.z,col=s.color;
box(x,.47,z,2.5,.94,1.4,col);box(x,.98,z,2.72,.2,1.64,'#f4d5a4');box(x,.56,z+.715,2.25,.59,.06,stage===0?'#f0bc85':col);box(x,.48,z+.755,.18,.18,.06,'#fff0bc');for(let a of [-.92,.92])box(x+a,.27,z-.48,.2,.55,.2,'#6d5242');
if(stage===1){for(let a of [-1.32,1.32]){box(x+a,1.65,z-.59,.12,2.9,.12,'#8d6b54')}box(x,2.9,z-.1,2.95,.16,1.83,col);for(let i=0;i<5;i++)box(x-1.19+i*.6,3.005,z-.1,.29,.1,1.85,'#f9eed3')}
if(s.id==='cloth'){for(let i=0;i<3;i++){box(x-.68,1.12+i*.15,z,.88,.14,.82,['#7bd0b7','#dc697d','#f7cb71'][i]);box(x+.64,1.12+i*.14,z-.12,.62,.14,.64,['#8a93de','#f2b77a','#e0e3cd'][i])}}
if(s.id==='food'){box(x-.63,1.45,z,1.15,.76,.92,'#78918b');box(x-.63,1.45,z+.48,.85,.5,.065,'#334e54');box(x-.63,1.67,z+.53,.55,.09,.06,'#f0d49a');for(let i=0;i<3;i++){cyl(x+.45+(i%2)*.45,1.146,z-.25+Math.floor(i/2)*.44,.36,.13,.36,'#c88a50');for(let a=0;a<3;a++)ball(x+.4+a*.09+(i%2)*.45,1.23,z-.25+Math.floor(i/2)*.44,.045,.04,.05,'#754237')}}
if(s.id==='toy'){ball(x-.47,1.5,z,.63,.75,.54,'#ba825b');ball(x-.47,1.93,z,.58,.55,.55,'#c79365');for(let a of [-.21,.21])ball(x-.47+a,2.13,z,.23,.23,.2,'#b77a51');ball(x-.47,1.89,z+.255,.28,.19,.15,'#f6c7a2');ball(x-.47,1.94,z+.32,.12,.08,.06,'#49353a');ball(x+.58,1.29,z,.62,.37,.45,'#f6c540');ball(x+.74,1.56,z,.37,.35,.37,'#ffdb55');box(x+.78,1.52,z+.18,.22,.1,.2,'#ef9155')}
if(s.id==='tech'){box(x-.55,1.22,z,1.03,.36,.77,'#384b6c');box(x-.55,1.27,z+.39,.83,.12,.05,'#8798c6');for(let a of [-.3,.3])ball(x-.55+a,1.28,z+.43,.11,.09,.06,'#97dfd4');box(x+.62,1.5,z, .64,.86,.31,'#4b6791');box(x+.62,1.6,z+.17,.51,.48,.045,'#8ae0d6');ball(x+.62,1.18,z+.2,.12,.12,.04,'#ebd271')}
if(s.id==='magic'){cyl(x-.52,1.28,z,.86,.55,.86,'#64528e');ball(x-.52,1.57,z,.79,.68,.79,'#bc9de6');ball(x-.63,1.8,z+.16,.28,.25,.24,'#e1d7fb');for(let a of [-.85,.85]){cyl(x+a,1.23,z+.42,.21,.32,.21,'#f6dd82');ball(x+a,1.48,z+.42,.16,.24,.16,'#f8a868')}cone(x+.65,1.52,z,.65,.9,.65,'#dbb4e5');cyl(x+.65,1.15,z,.85,.13,.85,'#80639c')}
if(s.id==='phone'){box(x,1.24,z,1.48,.35,.96,'#af394c');cyl(x,1.48,z+.05,.55,.18,.55,'#f4dcb1');cyl(x,1.58,z+.05,.37,.08,.37,'#854c47');box(x,1.64,z-.17,1.24,.25,.29,'#dc5361');for(let k of [-.52,.52])ball(x+k,1.56,z-.07,.43,.4,.45,'#d94959');box(x-.8,1.14,z+.48,.24,.24,.24,'#e3c774')}
if(s.id==='wrap'){present(x-.65,1.07,z,.72,'#d7495b','#f7dc7a');present(x+.35,1.07,z-.22,.5,'#64aa86','#f5cf76');box(x+.72,1.19,z+.34,.73,.19,.51,'#dc879a');box(x+.72,1.29,z+.34,.54,.035,.34,'#fff3d8')}
}
// All playable characters and customers have solid, articulated 3D geometry.
// Their illustrated portraits are UI art only. Geometry shares the scene depth buffer.
function makeActorMeshes(){
  // Smooth profile meshes with individual rings, taper, curvature, and bent tips.
  function revolve(name, rings, sides=24){
    let grids=rings.map(([y,rx,rz,ox=0,oz=0])=>Array.from({length:sides},(_,i)=>{
      let a=i*Math.PI*2/sides;return [ox+rx*Math.cos(a),y,oz+rz*Math.sin(a)];
    }));
    let arr=[], normals=grids.map((g,k)=>g.map((p,i)=>{
      let a=vsub(g[(i+1)%sides],g[(i+sides-1)%sides]),b=vsub(grids[Math.min(k+1,grids.length-1)][i],grids[Math.max(0,k-1)][i]);
      let n=norm(cross(b,a));return Math.hypot(...n)<.01?[0,k===0?-1:1,0]:n;
    }));
    function emit(k,i){i%=sides;arr.push(...grids[k][i],...normals[k][i]);}
    for(let k=0;k<grids.length-1;k++)for(let i=0;i<sides;i++){emit(k,i);emit(k+1,i);emit(k+1,i+1);emit(k,i);emit(k+1,i+1);emit(k,i+1)}
    mesh(name,arr);
  }
  revolve('coatFlare',[[-.5,.01,.01],[-.49,.5,.39],[-.37,.51,.4],[-.13,.44,.35],[.21,.32,.28],[.5,.28,.23],[.51,.01,.01]]);
  revolve('hatBent',[[-.5,.01,.01],[-.49,.5,.45],[-.27,.45,.40],[-.02,.35,.31,.06], [.20,.24,.2,.16], [.31,.14,.14,.30],[.30,.075,.075,.43],[.19,.01,.01,.53,-.015]]);
  revolve('hairLock',[[-.5,.015,.012,.08],[-.35,.24,.20,.08],[-.02,.45,.30,.02],[.26,.42,.32,-.05],[.45,.24,.22,-.08],[.5,.01,.01,-.08]]);
  revolve('pointEar',[[-.5,.02,.02],[-.46,.50,.29],[-.17,.40,.25],[.15,.23,.16,.06],[.49,.025,.035,.13]]);
  revolve('tailCurl',[[-.5,.04,.04],[-.36,.21,.20],[-.12,.3,.29,.09],[.13,.35,.32,.23],[.32,.28,.25,.42],[.44,.12,.13,.54],[.39,.01,.01,.58]]);
  let torus=[];const S=24,R=9;
  function tv(i,j){const a=i*2*Math.PI/S,b=j*2*Math.PI/R,r=.40+.10*Math.cos(b);torus.push(r*Math.cos(a),.10*Math.sin(b),r*Math.sin(a),Math.cos(a)*Math.cos(b),Math.sin(b),Math.sin(a)*Math.cos(b))}
  for(let i=0;i<S;i++)for(let j=0;j<R;j++){tv(i,j);tv(i+1,j);tv(i+1,j+1);tv(i,j);tv(i+1,j+1);tv(i,j+1)}mesh('ring',torus);
}
const santaModels=[
 {form:'coach',height:3.27,head:[1.44,1.27,1.18],body:[1.66,1.25,1.27],hips:.48,leg:.48,skin:'#f6bc92',hair:'#e7e4da',eye:'#674f52',coat:'#b52b39',trim:'#e5b25b',boot:'#674b3c',scale:1.10},
 {form:'runner',height:3.56,head:[1.14,1.20,1.02],body:[.96,1.27,.77],hips:.31,leg:.81,skin:'#e9ac82',hair:'#e9e5d6',eye:'#74514a',coat:'#cf3248',trim:'#ffe9da',boot:'#9e3345',scale:.99},
 {form:'muscle',height:3.63,head:[1.19,1.11,1.05],body:[1.85,1.35,1.02],hips:.44,leg:.69,skin:'#dfa173',hair:'#d7d6d0',eye:'#714748',coat:'#aa263a',trim:'#ddb04f',boot:'#45323c',scale:1.04},
 {form:'prince',height:3.70,head:[1.13,1.25,1.02],body:[1.0,1.27,.78],hips:.34,leg:.74,skin:'#f7c8a9',hair:'#443969',eye:'#9677ac',coat:'#8c2749',trim:'#eebc67',boot:'#463344',scale:1.05},
 {form:'cat',height:3.25,head:[1.51,1.38,1.24],body:[1.04,1.07,.91],hips:.32,leg:.42,skin:'#dc9861',hair:'#c78049',eye:'#719c64',coat:'#cf3845',trim:'#f6ca59',boot:'#a15f42',scale:1.03},
 {form:'dog',height:3.24,head:[1.52,1.39,1.25],body:[1.12,1.11,.94],hips:.34,leg:.43,skin:'#e8bb80',hair:'#b67c49',eye:'#825536',coat:'#cf3743',trim:'#eac56c',boot:'#9f603d',scale:1.04},
 {form:'master',height:3.13,head:[1.35,1.28,1.10],body:[1.04,1.06,.99],hips:.30,leg:.42,skin:'#efb58a',hair:'#e9e4d8',eye:'#84634c',coat:'#ac3337',trim:'#e6b653',boot:'#785a3d',scale:.95},
 {form:'rookie',height:3.44,head:[1.22,1.22,1.08],body:[.77,1.18,.66],hips:.25,leg:.64,skin:'#f3c09a',hair:'#e7b967',eye:'#79985a',coat:'#a92d3c',trim:'#d9b466',boot:'#674c3c',scale:.96}
];
const kidModels=[
 {style:'tuft',hair:'#2a2d35',coat:'#327d7c',scarf:'#f8e7cf',eye:'#624838',skin:'#f1b78e'},
 {style:'pigtails',hair:'#452d32',coat:'#bb3d57',scarf:'#f4d9c9',eye:'#865146',skin:'#f7c6a6',dress:true,bow:'#d64855'},
 {style:'curls',hair:'#463030',coat:'#38558f',scarf:'#dbb66b',eye:'#5c3c39',skin:'#a97151'},
 {style:'bob',hair:'#d8a45b',coat:'#74529b',scarf:'#e8d5f3',eye:'#778c72',skin:'#f4c5a7',dress:true,bow:'#9b73bb'},
 {style:'beanie',hair:'#362d36',coat:'#766342',scarf:'#edba56',eye:'#63514a',skin:'#e6ac80',hat:'#6c7752'},
 {style:'buns',hair:'#4b3338',coat:'#b93647',scarf:'#fceddc',eye:'#714738',skin:'#b97958',dress:true,bow:'#e88d82'},
 {style:'beanie',hair:'#806045',coat:'#d37537',scarf:'#f9bc65',eye:'#846745',skin:'#efb68c',hat:'#668664'},
 {style:'tuft',hair:'#352e40',coat:'#4681a4',scarf:'#cbe9ee',eye:'#667c8c',skin:'#f5c3a4'},
 {style:'dream',hair:'#665042',coat:'#78956f',scarf:'#c4b8a0',eye:'#7b6245',skin:'#f2c29d'},
 {style:'wild',hair:'#6b423a',coat:'#b94d4c',scarf:'#eaca82',eye:'#895b43',skin:'#edb291',hat:null},
 {style:'cat',hair:'#b6754b',coat:'#cb77a0',scarf:'#b095c8',eye:'#729565',skin:'#f0d4b7',dress:true},
 {style:'dog',hair:'#b87d51',coat:'#426b96',scarf:'#e3cba2',eye:'#664b41',skin:'#deb07b'},
 {style:'penguin',hair:'#30384a',coat:'#354f86',scarf:'#e7b14a',eye:'#465574',skin:'#f8eddb',hat:'#d9a951'},
 {style:'panda',hair:'#9e5038',coat:'#ad4145',scarf:'#ead5ac',eye:'#654038',skin:'#cd8156',hat:'#548995'},
 {style:'bunny',hair:'#e7d8cd',coat:'#a084c2',scarf:'#f4e1db',eye:'#9070aa',skin:'#f1e4da',dress:true},
 {style:'boss',hair:'#c6a364',coat:'#40524a',scarf:'#759154',eye:'#5d745a',skin:'#edc7a0'}
];
function drawActor(x,z,yaw,kind,t,child=null){
  const k=child?kidModels[child.look]:santaModels[characters.indexOf(kind)]||santaModels[selected];
  const f=child?k.style:k.form,animal=['cat','dog','penguin','panda','bunny'].includes(f),m=child?child.mood:0;
  const size=child?(f==='penguin'?.84:.87):k.scale,moving=child?child.moving:player.moving,clock=t*(m===5?19:(!child&&dashTime>0)?19:moving?12:3);
  let root=child||player;
  const facing=moving?(child?(child.yaw??.25):yaw):.27;
  if(root.drawYaw==null)root.drawYaw=.27;
  let delta=Math.atan2(Math.sin(facing-root.drawYaw),Math.cos(facing-root.drawYaw));root.drawYaw+=delta*.21;const rot=root.drawYaw;
  const phase=Math.sin(clock),stride=(moving||m===5)?phase*(child?.23:.24):0;
  const bounce=m===5?Math.abs(phase)*.22:m===6?Math.abs(phase)*.16:moving?Math.abs(phase)*.09:Math.sin(clock)*.025;
  const head=child?[1.35,1.28,1.11]:k.head,body=child?[.89,1,.73]:k.body,leg=child?.40:k.leg;
  const hips=child?.29:k.hips,coat=k.coat,trim=child?'#f8e4ca':k.trim,skin=k.skin,hair=k.hair,boot=child?'#765142':k.boot;
  const cream='#fff1db',dark='#49333e',gold='#e9b858';
  const waist=.43+leg*.55,torso=waist+body[1]*.44,neck=waist+body[1]*.90,hy=neck+head[1]*.40,hx=head[0],hh=head[1],hz=head[2],face=hz*.50;
  const lean=(m===5?phase*.075:moving?phase*.035:0);
  const point=(a,b,c)=>{let xx=a*Math.cos(lean)-b*Math.sin(lean), yy=a*Math.sin(lean)+b*Math.cos(lean);return [x+size*(Math.cos(rot)*xx+Math.sin(rot)*c),bounce+size*yy,z+size*(-Math.sin(rot)*xx+Math.cos(rot)*c)]};
  function obj(type,a,b,c,w,h,d,col,rx=0,rz=0){part(type,...point(a,b,c),w*size,h*size,d*size,col,rot,null,rx,rz+lean)}
  const ell=(a,b,c,w,h,d,col,rx=0,rz=0)=>obj('sphere',a,b,c,w,h,d,col,rx,rz);
  const ring=(a,b,c,w,h,d,col,rx=0,rz=0)=>obj('ring',a,b,c,w,h,d,col,rx,rz);
  function link(A,B,w,d,col,type='sphere'){let v=vsub(B,A),len=Math.hypot(...v),n=norm(v),mid=A.map((a,i)=>(a+B[i])*.5),pitch=Math.atan2(n[2],n[1]),roll=-Math.asin(clamp(n[0],-1,1));obj(type,...mid,w,len+w*.45,d,col,pitch,roll)}
  function cuff(a,b,c,w,col=cream){ell(a,b,c,w,.17,w*.9,col)}
  function bow(a,b,c,color,center=gold){ell(a-.12,b,c,.27,.18,.10,color,0,.32);ell(a+.12,b,c,.27,.18,.10,color,0,-.32);ell(a,b,c+.055,.13,.15,.09,center)}
  function ornaments(a,b,c){ell(a,b,c,.10,.10,.07,gold);ell(a-.09,b,c-.015,.075,.075,.06,trim);ell(a+.09,b,c-.015,.075,.075,.06,trim)}
  // Feet, independent legs in the walk cycle, and layered tailored garments.
  part('cyl',x,.022,z,child?1.05:Math.max(1.16,body[0]*.92),.026,child?.80:1.06,child?'#819c8b':'#64715d',0,null);
  for(const a of [-1,1]){
    let zz=a*stride, lift=Math.max(0,a*phase)*(moving||m===5?.13:0),thigh=[a*hips,waist,0],ankle=[a*hips,.25+lift,zz];
    link(thigh,ankle,child?.27:f==='muscle'?.46:f==='coach'?.47:.30,child?.30:.38,child?'#53424a':f==='runner'?'#ac3144':f==='muscle'?'#a72e40':coat);
    ell(a*hips,.17+lift,zz+.075,child?.36:f==='muscle'?.47:.42,.28,child?.47:.55,boot);
    ell(a*hips,.075+lift,zz+.095,child?.37:.44,.12,child?.47:.55,'#44363b');
    cuff(a*hips,.33+lift,zz,child?.29:.37,(f==='runner'?'#e4dacf':trim));
    if(f==='runner'){ell(a*hips,.15+lift,zz+.24,.29,.10,.12,cream);link([a*hips,.37+lift,zz+.16],[a*hips,waist+.03,.27],.075,.06,cream)}
    if(f==='muscle'||f==='prince'||f==='boss'){for(let q=0;q<2;q++)ell(a*hips,.25+q*.095+lift,zz+.24,.23,.055,.07,gold)}
  }
  const flared=child?k.dress:['coach','prince','master','rookie','cat','dog'].includes(f);
  // Coat skirt geometry has depth, a flared hem and gold embroideries.
  if(flared){let sk=f==='prince'?1.08:f==='coach'?.91:child?.53:.72,ww=body[0]*(f==='coach'?1.17:child?1.20:1.25);
    obj('coatFlare',0,waist-.02,-.02,ww,sk,body[2]*1.17,coat);
    ell(0,waist-sk*.39,-.025,ww*1.00,.16,body[2]*.94,cream);
    for(let a of [-1,1]){link([a*ww*.18,waist-sk*.35,body[2]*.37],[a*ww*.12,waist+sk*.27,body[2]*.35],.07,.07,trim);if(!child)ornaments(a*ww*.32,waist-sk*.22,body[2]*.38)}
  }
  ell(0,torso,0,...body,coat);
  if(f==='muscle'){
    // Sleeveless muscular coat: modeled chest, belt, shoulder muscles and a knotted sash.
    ell(-.35,torso+.29,.17,.77,.66,.69,skin,0,-.17);ell(.35,torso+.29,.17,.77,.66,.69,skin,0,.17);
    for(let a of [-1,1]){link([a*.50,torso+.44,.40],[a*.15,torso-.18,.51],.26,.24,coat);link([a*.54,torso+.47,.52],[a*.15,torso-.22,.62],.065,.065,gold)}
    for(let a of [-1,1])ell(a*.19,torso-.12,.50,.31,.24,.15,skin);
  }
  // Fur lapels and raised collar; the sport jacket uses a stripe rather than a cape.
  if(!child&&f!=='runner'){
    ell(0,neck-.05,-.055,body[0]*.83,.27,body[2]*.85,cream);
    for(let a of [-1,1])link([a*body[0]*.34,neck-.11,body[2]*.29],[a*body[0]*.11,torso-.12,body[2]*.47],.18,.13,cream);
  }else if(!child){link([0,waist+.18,body[2]*.50],[0,neck-.07,body[2]*.44],.095,.075,cream);ell(0,neck-.04,0,.65,.135,.61,cream)}
  else{ell(0,neck-.045,.015,body[0]*1.08,.23,body[2]*1.10,k.scarf);link([.22,neck-.09,body[2]*.42],[.31,torso-.10,body[2]*.51],.24,.12,k.scarf);if(k.dress)bow(0,neck-.10,body[2]*.59,k.bow||coat,cream)}
  if(f==='prince'){for(let i=0;i<3;i++)ornaments(0,waist+.25+i*.24,body[2]*.54);link([-.34,waist-.40,body[2]*.37],[-.16,neck-.13,body[2]*.38],.07,.075,gold);link([.34,waist-.40,body[2]*.37],[.16,neck-.13,body[2]*.38],.07,.075,gold)}
  if(!child&&f!=='runner'&&f!=='prince'){
    ell(0,waist+.15,.028,body[0]*.93,.24,body[2]*1.03,f==='muscle'?'#8f2636':'#52404a');obj('box',0,waist+.15,body[2]*.54,.34,.25,.095,gold);obj('box',0,waist+.15,body[2]*.602,.19,.13,.038,'#6b493b');
    for(let a of [-1,1])link([a*body[0]*.24,torso+.31,body[2]*.43],[a*body[0]*.15,waist+.26,body[2]*.47],.05,.06,trim);
  }
  for(let q=0;q<3;q++)ell(0,torso-.19+q*.19,body[2]*(q===2?.45:.52),.105,.105,.07,child?'#f4d39a':gold);
  if(f==='prince'||f==='coach'||f==='master'){
    // Cape and wide sleeve silhouette, colored satin lining and stitched borders.
    let ww=f==='coach'?1.8:f==='prince'?1.64:1.27;obj('coatFlare',0,torso-.22,-body[2]*.43,ww,body[1]*1.52,.41,f==='prince'?'#8d274a':'#9d2a3b');
    for(let a of [-1,1])link([a*ww*.41,torso-.73,-body[2]*.43],[a*ww*.2,neck-.02,-body[2]*.41],.10,.11,gold);
  }
  if(f==='cat'||f==='dog'||f==='panda'||f==='bunny'){
    if(f==='bunny')ell(0,waist,-.52,.45,.43,.43,cream);
    else if(f==='dog'){ell(.48,waist+.10,-.58,.60,.41,.45,hair,0,-.55);ell(.68,waist+.28,-.60,.33,.36,.34,cream)}
    else{obj('tailCurl',.37,waist+.12,-.55,f==='cat'?1.13:1.25,.90,.69,f==='panda'?'#b76847':skin,0,-.53);for(let i=0;i<3;i++)ell(.52+i*.10,waist+.05+i*.17,-.63,.29,.21,.35,hair,0,-.5)}
  }
  // Animated arms with actual shoulder–elbow–wrist geometry, pads, hands and cuffs.
  for(let a of [-1,1]){
    let big=f==='muscle',wide=(f==='coach'||f==='prince'||f==='master'),shoulder=[a*body[0]*.45,neck-.19,0],raise=m===5?.64+Math.sin(clock+a)*.18:m===6?.46:m===4?.39:0;
    let elbow=[a*(body[0]*.48+(big?.25:.13)),torso-.04+raise,a*stride*.42],hand=[a*(body[0]*.48+(big?.28:.14)),torso-.40+raise,a*stride*.84+.08];
    if((!child&&carry)||(child&&child.package)){elbow=[a*body[0]*.52,torso-.15,.28];hand=[a*.37,waist+.48,.76]}
    if(!child&&work){elbow=[a*body[0]*.47,torso-.12,.29];hand=[a*.34,waist+.48+Math.sin(t*13+a)*.1,.7]}
    let thick=big?.49:wide?.46:child?.31:.29;
    link(shoulder,elbow,thick,thick*.88,big?skin:coat);link(elbow,hand,thick*(wide?1.06:.75),thick*.85,big?skin:coat);
    ell(...shoulder,big?.65:thick, big?.68:thick+.09,big?.60:thick,big?skin:coat);
    ell(hand[0],hand[1]+.13,hand[2],thick*1.13,.19,thick*.99,big?gold:cream);
    ell(...hand,big?.35:child?.26:.31,big?.33:.30,big?.37:.28,child||big?skin:cream);
    ell(hand[0]-a*.11,hand[1]+.04,hand[2]+.095,.14,.17,.14,child||big?skin:cream);
  }
  // Face and sculpted hairstyles. Eyes are solid curved geometry with separate iris and glints.
  ell(0,hy,0,hx,hh,hz,skin);
  if(!animal){ell(-hx*.48,hy-.06,0,.24,.31,.23,skin);ell(hx*.48,hy-.06,0,.24,.31,.23,skin);for(let a of [-1,1])ell(a*hx*.51,hy-.065,.065,.12,.18,.12,'#e8a088')}
  if(f==='penguin'){
    ell(0,hy+.045,-.08,hx*1.02,hh*1.0,hz*1.03,'#333c52');
    for(let a of [-1,1])ell(a*.23,hy-.015,face*.71,.67,.91,.38,'#f9eddb');
  }else if(f==='cat'||f==='panda'){
    for(let a of [-1,1]){obj('pointEar',a*hx*.35,hy+hh*.53,-.065,.55,.70,.48,skin,0,-a*.32);obj('pointEar',a*hx*.36,hy+hh*.53,.09,.36,.48,.22,'#efb2a8',0,-a*.32);ell(a*.25,hy-.23,face*.77,.51,.43,.39,cream)}
    if(f==='panda')for(let a of [-1,1])ell(a*.28,hy+.005,face*.68,.47,.49,.19,'#eac0a0');
    else for(let a of [-1,1])for(let j=0;j<2;j++)ell(a*(.46+j*.05),hy+.03-j*.14,face*.62,.22,.085,.09,hair,0,a*.38);
    for(let j=-1;j<=1;j++)link([j*.11,hy+hh*.43,face*.25],[j*.13,hy+hh*.22,face*.76],.065,.077,hair);
  }else if(f==='dog'){
    for(let a of [-1,1]){ell(a*hx*.48,hy-.02,-.02,.52,1.04,.51,hair,0,a*.23);ell(a*hx*.64,hy-.24,.07,.30,.58,.33,'#c7915e',0,a*.24)}
    ell(0,hy-.22,face*.86,.76,.49,.44,cream);
  }else if(f==='bunny'){
    for(let a of [-1,1]){ell(a*.33,hy+hh*.75,-.04,.40,.96,.37,cream,-.12,-a*.18);ell(a*.36,hy+hh*.76,.13,.23,.73,.13,'#e3a7b4',-.12,-a*.18)}
    ell(0,hy-.22,face*.91,.58,.38,.29,'#f8e9df');
  }else{
    // Hair cap plus tapered asymmetric sculpted locks, or polished bald crown.
    if(f!=='coach'&&f!=='master'){
      ell(0,hy+hh*.22,-hz*.15,hx*1.02,hh*.71,hz*1.05,hair);
      let count=f==='curls'?9:f==='wild'?7:5;
      if(f==='curls'){for(let j=0;j<count;j++){let a=j*Math.PI*2/count;ell(Math.cos(a)*hx*.39,hy+hh*.41+Math.sin(j)*.05,Math.sin(a)*hz*.34,.43,.43,.42,hair)}}
      else{
        for(let j=0;j<count;j++){let a=(j-(count-1)/2)/(count-1),yy=hy+hh*(.29+.13*Math.abs(a)),zz=hz*(.42-.21*Math.abs(a));obj('hairLock',a*hx*.88,yy,zz,hx*(count===7?.24:.31),hh*(f==='dream'?.70:f==='muscle'?.39:.50),hz*.36,hair,0,.45-a*.9)}
        if(['tuft','wild','runner','muscle','dream','rookie'].includes(f))for(let j=0;j<3;j++)obj('hairLock',-.31+j*.25,hy+hh*.54,-.02,hx*.27,hh*(f==='muscle'?.57:.48),hz*.4,hair,0,-.48+j*.27);
      }
      if(['buns','pigtails','bob','prince'].includes(f)){
        for(let a of [-1,1]){
          if(f==='buns'||f==='pigtails'){ell(a*hx*.45,hy+hh*.31,-.15,.51,.53,.5,hair);ell(a*hx*.58,hy-.08,-.12,.39,.68,.39,hair,0,-a*.30);bow(a*hx*.50,hy+hh*.37,.06,k.bow||'#d95f69',gold)}
          else if(f==='prince'){obj('hairLock',a*.48,hy-.37,-.19,.48,1.63,.60,hair,0,a*.10);obj('hairLock',a*.31,hy-.90,-.37,.54,1.40,.58,hair,0,-a*.28);obj('hairLock',a*.51,hy-.28,.22,.32,1.26,.42,'#514576',0,a*.16)}
          else{ell(a*hx*.42,hy-.13,-.065,.39,.94,.50,hair,0,a*.09);bow(a*.48,hy+.31,.16,k.bow||'#9671bd')}
        }
      }
      if(f==='prince'){ell(0,hy+hh*.49,-.14,.62,.40,.50,hair);obj('ring',0,hy+hh*.59,-.12,.50,.11,.45,gold);ell(.11,hy+hh*.65,-.10,.17,.23,.18,'#d0b472');ornaments(.4,hy+.24,.42)}
    }else{for(let a of [-1,1]){ell(a*hx*.39,hy+.10,-.18,.46,.75,.70,hair);ell(a*.31,hy+.44,-.13,.56,.35,.75,hair)}}
    if(f==='beanie'){ell(0,hy+hh*.40,-.04,hx*1.05,.67,hz*1.05,k.hat);ring(0,hy+hh*.21,0,hx*1.08,.93,hz*1.07,k.scarf);ell(.11,hy+hh*.73,-.12,.28,.29,.28,cream)}
    if(f==='runner'){ring(0,hy+hh*.30,-.015,hx*1.025,.95,hz*1.04,'#d73e4c');ell(0,hy+hh*.22,face*.83,hx*.88,.16,.23,'#d73e4c');link([.48,hy+.33,-.26],[.82,hy+.18,-.6],.18,.12,'#cd3947');link([.51,hy+.27,-.28],[.68,hy-.07,-.55],.16,.12,'#cf3947')}
    if(f==='coach'||f==='master'){
      // That distinct kindly moustache and layered beard never appear on the young Santas.
      ell(0,hy-.44,face*.56,hx*.88,hh*.70,hz*.65,cream);
      obj('hairLock',0,hy-.64,face*.75,hx*.62,hh*.65,hz*.52,cream);
      for(let a of [-1,1]){ell(a*.31,hy-.21,face*.72,.53,.47,.43,cream);ell(a*.21,hy-.20,face+.04,.49,.19,.24,cream,0,-a*.21)}
    }
  }
  if(!child||f==='penguin'||f==='panda'){
    const hatcolor=child?k.hat||coat:'#c63246',top=hy+hh*(f==='runner'||f==='muscle'||f==='prince'?.49:.34),ww=f==='coach'?hx*1.03:animal?hx*.77:hx*.97;
    ring(0,top,-.09,ww*1.04,1.38,ww*.88,cream);obj('hatBent',0,top+.40,-.12,ww*.94,.83,ww*.86,hatcolor,0,f==='master'?.22:-.08);
    ell(ww*.50,top+.56,-.13,.33,.33,.33,cream);
    if(!child&&f==='master'){ell(-.30,top+.13,.41,.23,.13,.12,'#558566',0,.5);ell(-.18,top+.11,.43,.22,.12,.11,'#558566',0,-.4);ell(-.25,top+.14,.50,.12,.12,.10,'#d65d54')}
  }
  // Anime eyes: sculpted white, colored iris, darker pupil, dual highlights and upper lashes.
  const blink=(Math.sin(t*2.3+(child?child.slot:1))>.997), angry=m>=3&&m<=5,closed=m===4||m===5||blink||f==='dream'||f==='coach',ey=hy+hh*.035,ex=hx*.205,eyh=child?.34:f==='prince'?.27:f==='muscle'?.27:.34,eyw=child?.30:.29;
  for(let a of [-1,1]){
    let xx=a*ex, ez=face*.94;
    if(f==='penguin')ez+=.10;
    if(closed){link([xx-eyw*.37,ey+.015,ez+.045],[xx,ey+(angry?-.045:.045),ez+.085],.075,.075,dark);link([xx,ey+(angry?-.045:.045),ez+.085],[xx+eyw*.36,ey+.018,ez+.045],.075,.075,dark)}
    else{
      ell(xx,ey,ez,eyw,angry?.18:eyh,.16,'#fff9ee',0,a*(angry?-.17:.06));
      ell(xx,ey-.01,ez+.068,eyw*.61,angry?.15:eyh*.77,.088,k.eye);ell(xx,ey-.015,ez+.112,eyw*.36,angry?.115:eyh*.52,.048,'#49333d');
      ell(xx-.045,ey+.064,ez+.141,.075,.079,.024,'#fffdf6');ell(xx+.045,ey-.06,ez+.136,.031,.035,.022,'#fffdf6');
      link([xx-eyw*.48,ey+.10,ez+.04],[xx,ey+.16,ez+.081],.052,.055,dark);link([xx,ey+.16,ez+.081],[xx+eyw*.45,ey+.12,ez+.048],.052,.055,dark);
    }
    let browY=ey+.23;
    if(f!=='penguin'&&f!=='cat'){
      let bc=['coach','master','runner','muscle'].includes(f)?hair:hair;
      link([xx-a*.115,browY+(angry||f==='muscle'?-.065:0),ez-.016],[xx+a*.115,browY+(angry||f==='muscle'?.087:.025),ez-.04],f==='muscle'?.125:.072,.07,bc);
    }
    ell(a*hx*.34,hy-.16,face*.85,.24,angry?.17:.12,.08,angry?'#da7780':'#eb9690',0,a*.12);
    if(m===4||m===5){let drop=(t*1.8+(a===1?.4:0))%1;ell(xx+a*drop*.07,ey-.14-drop*.39,ez+.12,.11,.21,.10,'#78d8f3');ell(xx+a*.12,ey-.13,ez+.10,.17,.11,.08,'#b9efff')}
    if(f==='coach'||f==='master'||f==='boss'){
      ring(xx,ey,ez+.11,.43,.49,.40,f==='master'?'#9d6246':'#71523c',Math.PI/2);link([xx+a*.19,ey,ez+.09],[a*hx*.48,ey+.015,.1],.055,.065,'#76523e');
    }
  }
  if(['coach','master','boss'].includes(f))link([-.085,ey+.02,face+.12],[.085,ey+.02,face+.12],.065,.065,'#79583e');
  // Species-specific nose and mouth, matching animated mood geometry.
  let mouthY=hy-hh*.235,mouthZ=face*.96+(f==='coach'||f==='master'?.21:animal?.15:0);
  if(f==='penguin'){ell(0,mouthY+.11,face+.23,.28,.20,.37,'#efb44a');ell(0,mouthY+.04,face+.20,.27,.09,.26,'#c88036')}
  else if(animal){ell(0,mouthY+.14,mouthZ+.055,.18,.13,.13,'#664043');link([0,mouthY+.11,mouthZ+.065],[0,mouthY-.005,mouthZ+.07],.04,.04,dark)}
  else ell(0,mouthY+.15,face+.04,.20,.16,.17,'#e5a189');
  if(m===4||m===5){ell(0,mouthY-.04,mouthZ+.025,.36,.34,.13,'#743744');ell(0,mouthY-.14,mouthZ+.09,.20,.11,.08,'#ed9196')}
  else if(m===6||f==='cat'||f==='dog'||f==='coach'||f==='master'){ell(0,mouthY-.025,mouthZ+.012,.29,.16,.10,'#854456');ell(0,mouthY-.055,mouthZ+.064,.19,.07,.06,'#ee9f9b')}
  else if(m>=1){link([-.12,mouthY-.055,mouthZ],[0,mouthY+.04,mouthZ+.02],.06,.07,'#984b55');link([0,mouthY+.04,mouthZ+.02],[.12,mouthY-.055,mouthZ],.06,.07,'#984b55')}
  else{link([-.10,mouthY+.02,mouthZ],[0,mouthY-.035,mouthZ+.025],.055,.065,'#975060');link([0,mouthY-.035,mouthZ+.025],[.10,mouthY+.02,mouthZ],.055,.065,'#975060')}
  if(f==='cat'){for(let a of [-1,1])for(let j=0;j<2;j++)link([a*.30,mouthY+.10-j*.085,face+.11],[a*.72,mouthY+.15-j*.13,face+.075],.029,.035,'#895848')}
  if(f==='dog'||f==='cat'){bow(0,neck-.13,body[2]*.57,f==='dog'?'#448b6d':'#e5ac48',gold)}
  if(f==='rookie'){ell(0,neck-.04,.02,.83,.24,.75,'#719267');link([.18,neck-.10,.31],[.29,torso-.10,.40],.24,.13,'#719267')}
  if(f==='master'){let a=.92;link([a,.11,.36],[a,torso+.49,.36],.1,.11,'#c48d57','cyl');ring(a+.09,torso+.53,.36,.33,.33,.33,'#c9a05d',Math.PI/2);for(let i=0;i<4;i++)ell(a,.28+i*.25,.36,.12,.08,.13,cream)}
  if((!child&&carry)||(child&&child.package)){let p=point(0,waist+.21,.80);present(p[0],p[1],p[2],child?.43:.58,child||carry.wrapped?'#d6485a':carry.gift.color,child||carry.wrapped?'#fbd475':carry.gift.color,null)}
  root.modelHeight=(hy+hh*.65+(!child||f==='penguin'||f==='panda'?.65:f==='bunny'?.79:k.hat?.22:.08))*size+bounce;
}

// Mischief is short, reversible, and never a failure condition.
function spawnVisitor(){
 let type=Math.random()<.5?'reindeer':'snowman',goal=null,st=null;
 if(type==='reindeer'){st=choose(stations());let x=st.x,z=st.z;if(z<0||Math.abs(x)<=5)z+=1.5;else x+=x>5?-1.85:1.85;goal={x,z}}
 else goal=choose([{x:0,z:2.9},{x:-4.6,z:2.8},{x:4.5,z:.2},{x:-.3,z:-1.6}].filter(p=>!obstacle(p.x,p.z)))||{x:0,z:3};
 visitor={type,phase:'entering',x:ROOM.entryX,z:ROOM.outerZ,yaw:0,path:[{x:ROOM.entryX,z:6.2},...planPath({x:ROOM.entryX,z:6.2},goal.x,goal.z),goal],goal,station:st?.id};
 toast(type==='reindeer'?'小心！百厭鹿鹿入咗嚟！':'小心！雪人偷偷溜入嚟！',type==='reindeer'?'Uh-oh, a mischievous reindeer!':'Uh-oh, a sneaky snowman!');playFx(3)
}
function tickVisitor(dt){
 for(let id in stationJams)if(stationJams[id]<=elapsed)delete stationJams[id];
 snowPatches=snowPatches.filter(p=>p.until>elapsed);
 if(!visitor){if(elapsed>=nextVisitor&&elapsed<stages[stage].length-18)spawnVisitor();return}
 let v=visitor,p=v.path[0];v.moving=false;
 if(p){let d=dist(v,p);if(d<.1){v.x=p.x;v.z=p.z;v.path.shift()}else{let dx=(p.x-v.x)/d,dz=(p.z-v.z)/d,step=Math.min(d,dt*(v.type==='reindeer'?5.1:3.5));v.x+=dx*step;v.z+=dz*step;v.yaw=Math.atan2(dx,dz);v.moving=true}}
 if(v.path.length)return;
 if(v.phase==='entering'){
  v.phase='pranking';v.pause=.80;
  if(v.type==='reindeer'){stationJams[v.station]=elapsed+4;let st=stations().find(s=>s.id===v.station);toast('鹿鹿咬走工具！'+st.zh+'暫停 4 秒', 'Reindeer ran off with the tools! '+st.en+' paused for 4s.')}
  else{snowPatches.push({x:v.x,z:v.z,until:elapsed+7});toast('雪人漏晒雪！小心跣腳！','Snowman left a slippery patch!')}
  playFx(3);for(let i=0;i<15;i++)particles.push({x:v.x,y:1.5,z:v.z,vx:(Math.random()-.5)*4,vy:Math.random()*2+1,vz:(Math.random()-.5)*4,c:'#e7f6f9',life:.8});
 }else if(v.phase==='pranking'){v.pause-=dt;if(v.pause<=0){v.phase='leaving';v.path=[...planPath(v,ROOM.exitX,6.2),{x:ROOM.exitX,z:6.2},{x:ROOM.exitX,z:ROOM.outerZ}]}}
 else if(v.phase==='leaving'){visitor=null;nextVisitor=elapsed+18+Math.random()*16}
}
function drawMischief(v,t){
 if(!v)return;let {x,z,yaw,type}=v,phase=Math.sin(t*(v.moving?13:4)),bob=v.moving?Math.abs(phase)*.09:Math.sin(t*4)*.025;
 function obj(type,a,b,c,w,h,d,col,rx=0,rz=0){let co=Math.cos(yaw),si=Math.sin(yaw);part(type,x+co*a+si*c,b+bob,z-si*a+co*c,w,h,d,col,yaw,null,rx,rz)}
 const ell=(a,b,c,w,h,d,col,rx=0,rz=0)=>obj('sphere',a,b,c,w,h,d,col,rx,rz);
 function link(A,B,w,d,col){let vec=vsub(B,A),len=Math.hypot(...vec),n=norm(vec),mid=A.map((q,i)=>(q+B[i])*.5);obj('cyl',...mid,w,len,d,col,Math.atan2(n[2],n[1]),-Math.asin(clamp(n[0],-1,1)))}
 part('cyl',x,.025,z,1.5,.018,1.16,'#80918d',0,null);
 if(type==='reindeer'){
  const fur='#b98153',cream='#f6deb6',horn='#ad7649',hoof='#513d3c';
  ell(0,.90,-.15,1.14,1.05,1.94,fur);ell(0,.95,.43,.80,1.13,.73,cream);
  for(let a of [-1,1])for(let b of [-1,1]){let stride=v.moving?a*b*phase*.24:0;ell(a*.37,.45,b*.58+stride,.29,.78,.31,fur,0,a*.07);ell(a*.37,.12,b*.58+stride,.34,.23,.39,hoof)}
  ell(0,1.51,.58,.74,1.03,.81,fur);ell(0,2.02,.65,1.12,1.04,.96,fur);
  ell(0,1.80,1.00,.77,.58,.68,cream);ell(0,1.92,1.26,.32,.23,.21,'#533c3e');
  for(let a of [-1,1]){ell(a*.29,2.13,1.05,.22,.29,.13,'#fff2dc');ell(a*.29,2.13,1.12,.15,.22,.07,'#47373e');ell(a*.32,2.20,1.17,.065,.065,.04,'#fff9e4');ell(a*.59,2.11,.60,.44,.26,.37,fur,0,-a*.25);ell(a*.60,2.14,.77,.29,.15,.10,'#efb8a9');
   link([a*.32,2.40,.49],[a*.48,2.91,.38],.115,.12,horn);link([a*.48,2.91,.38],[a*.76,3.13,.27],.105,.11,horn);link([a*.45,2.72,.40],[a*.84,2.89,.57],.093,.10,horn);link([a*.40,2.63,.42],[a*.23,2.93,.30],.08,.09,horn);
  }
  ell(0,1.29,-1.04,.39,.34,.48,cream,-.45);ell(0,1.46,.61,.82,.24,.74,'#d44356');ell(.25,1.36,.93,.27,.40,.18,'#d44356',0,-.33);ell(0,1.34,.97,.22,.23,.16,'#edc55f');
 }else{
  ell(0,.61,0,1.38,1.17,1.32,'#e8f3ef');ell(0,1.43,0,1.12,.98,1.10,'#f9f3e1');ell(0,2.18,0,1.00,.98,.99,'#fffaed');
  for(let a of [-1,1]){ell(a*.22,2.28,.44,.14,.17,.085,'#453c4a');ell(a*.23,2.32,.47,.05,.05,.04,'#fff8de');link([a*.48,1.46,0],[a*1.02,1.80+.12*phase,.16],.11,.12,'#9b694c');link([a*.93,1.76+.12*phase,.16],[a*1.05,2.03+.12*phase,.27],.074,.075,'#9b694c')}
  obj('cone',0,2.13,.64,.23,.52,.23,'#f49d52',Math.PI/2);for(let j=0;j<3;j++)ell(0,1.12+j*.25,.52,.13,.13,.10,'#4a414b');
  ell(0,1.78,.03,1.0,.23,1.0,'#ce4761');ell(.35,1.54,.43,.25,.49,.13,'#ce4761',0,-.24);obj('cyl',0,2.65,0,1.22,.14,1.15,'#3e4869');obj('cyl',0,2.92,0,.83,.51,.83,'#3e4869');obj('cyl',0,2.73,0,.85,.12,.85,'#dd757a');
 }
}
function drawSnowPatches(t){for(let p of snowPatches){part('cyl',p.x,.027,p.z,3.55,.046,3.12,'#c7e2e8',0,null);part('cyl',p.x,.06,p.z,3.03,.039,2.70,'#e7f1ed',0,null);for(let i=0;i<6;i++)part('sphere',p.x+Math.cos(i*2.4)*1.1,.095,p.z+Math.sin(i*2.4)*.9,.35,.14,.37,'#f7fffa',0,null)}}

function stationLabel(s){return stationArt(s,'station-art')+'<div>'+tr(s.zh,s.en)+'<small>'+tr(s.id==='wrap'?'包裝':s.id==='phone'?'打電話訂購':'拎 / 製作',s.id==='wrap'?'Wrap':s.id==='phone'?'Phone orders':'Get / make')+'</small></div>'}
function updateStationLabels(){let root=$('labels');root.innerHTML='';stationLabels=stations().map(s=>{let b=document.createElement('button');b.className='station-label';b.innerHTML=stationLabel(s);b.onpointerdown=detectDash;b.onclick=()=>approach({...s,kind:'station'});root.appendChild(b);return {el:b,s}});childLabels=[];for(let i=0;i<MAX_KIDS;i++){let b=document.createElement('button');b.className='child-label';b.onpointerdown=detectDash;b.onclick=()=>{let o=availableOrders().find(o=>o.slot===i);if(o){if(carry?.gift===o.gift&&carry.wrapped){selectOrder(o.id);approach(childTarget(o))}else if(!carry&&!work&&!target){selectOrder(o.id);guideAction()}else toast('包好先交收！','Wrap the gift before handover!')}};root.appendChild(b);childLabels.push(b)}let p=document.createElement('div');p.className='player-label';p.id='playerLabel';root.appendChild(p);let sign=document.createElement('div');sign.className='delivery-sign';sign.id='deliverySign';sign.textContent=tr('禮物交收區','GIFT HANDOVER');root.appendChild(sign);for(let entry of [true,false]){let gate=document.createElement('div');gate.className='door-label '+(entry?'entry':'exit');gate.id=entry?'entryLabel':'exitLabel';gate.textContent=entry?tr('入口','ENTRANCE'):tr('出口','EXIT');root.appendChild(gate)}let trouble=document.createElement('div');trouble.id='visitorLabel';trouble.className='visitor-label';root.appendChild(trouble)}

function place(el,x,y,z){let p=projected(x,y,z);el.style.left=p.x+'px';el.style.top=p.y+'px'}
function render(t){if(!gl)return;gl.useProgram(prog);boundMesh=null;resize();gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);for(let o of staticScene)renderPart(o);
drawSnowPatches(t);let goal=guideInfo(),highlight=goal.obj||work?.obj||target?.obj||target?.path?.at(-1)?.obj;
for(let o of orders){let ready=carry?.wrapped&&carry.gift===o.gift&&!o.missed&&!o.served,x=o.child.homeX,z=o.child.homeZ-1.30;part('cyl',x,.055,z,1.7,.095,1.33,ready?'#eac65d':'#d9b77c',0,null);part('cyl',x,.11,z,1.45,.09,1.13,ready?(Math.sin(t*7)>.0?'#a9f5bb':'#73d99c'):'#bd7265',0,null);if(ready){part('cyl',x,.20,z,1.18,.11,1.0,'#a6dcc3',0,null);part('cone',x,.46,z,.46,.4,.46,'#fff1a2',0,null)}if(o.served&&!o.child.package)present(x,.15,z,.68,'#d6495b','#fbe0a0',null);let sway=o.mood===5?Math.sin(t*18)*.13:0;drawActor(o.child.x+sway,o.child.z,.18,false,t,o.child)}
drawActor(player.x,player.z,player.yaw,characters[selected],t);drawMischief(visitor,t);
for(let p of particles)if(p.y>0)part('box',p.x,p.y,p.z,.13,.13,.13,p.c,t*7,null);
for(let {el,s} of stationLabels){place(el,s.x,2.15,s.z+.12);el.classList.toggle('near',dist(player,s)<2.05);el.classList.toggle('objective',highlight?.kind==='station'&&highlight.id===s.id);if(stationJams[s.id]>elapsed){let text=tr('暫停 ','Paused ')+Math.ceil(stationJams[s.id]-elapsed)+'s';if(el.dataset.value!==text){el.dataset.value=text;el.innerHTML=stationArt(s,'station-art')+'<div>'+text+'<small>'+tr('鹿鹿搞事','Reindeer trouble')+'</small></div>'}}else if(work&&work.obj.id===s.id){let text=Math.ceil((1-work.remaining/work.total)*100)+'%';if(el.dataset.value!==text){el.dataset.value=text;el.innerHTML=stationArt(s,'station-art')+'<div>'+text+'<small>'+tr('準備緊','Preparing')+'</small></div>'}}else if(el.dataset.value){el.dataset.value='';el.innerHTML=stationLabel(s)}}
beginBubbles();for(let i=0;i<MAX_KIDS;i++){let o=orders.find(o=>o.slot===i),el=childLabels[i];if(!o){el.style.display='none';continue}el.style.display='';let ready=carry?.wrapped&&carry.gift===o.gift&&!o.missed&&!o.served, key=[o.id,o.mood,ready,lang,o.child.phase].join('-');if(el.dataset.value!==key){el.dataset.value=key;el.className='child-label mood-'+o.mood+(ready?' ready':'');el.innerHTML=(o.served?art('gifts',10,'child-art'):giftArt(o.gift,'child-art'))+'<div><strong>'+tr(...o.child.name)+'</strong><small>'+tr(ready?'放禮物喺度！':moodLabels[o.mood][0],ready?'Drop gift here!':moodLabels[o.mood][1])+'</small></div>';el.title=tr(...moodQuotes[o.mood])}el.classList.toggle('selected',o.id===activeId);placeBubble(el,o,ready);if(o.mood===5)el.classList.add('tantrum');if(o.served)el.classList.add('served');el.classList.toggle('running',o.child.moving)}
let pl=$('playerLabel');if(pl){let key=work?'work-'+Math.ceil((1-work.remaining/work.total)*100):carry?((carry.wrapped?'wrapped':'gift')+carry.gift.zh):'you';if(pl.dataset.value!==key+lang){pl.dataset.value=key+lang;pl.innerHTML=work?Math.ceil((1-work.remaining/work.total)*100)+'%':carry?(carry.wrapped?art('gifts',10,'player-art'):giftArt(carry.gift,'player-art')):tr('你','YOU')}place(pl,player.x,(player.modelHeight||3.55)+.16,player.z)}
let vl=$('visitorLabel');if(vl){vl.style.display=visitor?'':'none';if(visitor){let key=visitor.type+'-'+visitor.phase+'-'+lang;if(vl.dataset.value!==key){vl.dataset.value=key;vl.textContent=visitor.type==='reindeer'?tr('百厭鹿鹿','Naughty reindeer'):tr('搞事雪人','Troublemaker snowman')}place(vl,visitor.x,3.50,visitor.z)}}let sign=$('deliverySign');if(sign)place(sign,0,.35,6.65);let entry=$('entryLabel'),exit=$('exitLabel');if(entry)place(entry,ROOM.entryX,2.45,ROOM.gateZ);if(exit)place(exit,ROOM.exitX,2.45,ROOM.gateZ);
}

canvas.addEventListener('pointerdown',e=>{if(mode!=='playing')return;detectDash(e);let b=canvas.getBoundingClientRect(),nx=(e.clientX-b.left)/cam.w*2-1,ny=1-(e.clientY-b.top)/cam.h*2,A=(nx-cam.offset[0])/cam.zoom[0],B=(ny-cam.offset[1])/cam.zoom[1],det=cam.right[0]*cam.up[2]-cam.right[2]*cam.up[0],x=(A*cam.up[2]-B*cam.right[2])/det,z=(B*cam.right[0]-A*cam.up[0])/det, p={x,z};let nearest=stations().map(o=>({...o,kind:'station'})).concat(availableOrders().map(o=>({...o.child,id:o.id,kind:'child'}))).sort((a,b)=>dist(a,p)-dist(b,p))[0];if(work)return;if(nearest&&dist(p,nearest)<1.4&&nearest.kind==='station'){approach(nearest)}else if(nearest&&dist(p,nearest)<1.5&&nearest.kind==='child'&&carry?.wrapped){let o=availableOrders().find(a=>a.id===nearest.id);if(o)approach(childTarget(o))}else {let xx=clamp(x,-10.9,10.9),zz=clamp(z,-6.2,6.25);if(obstacle(xx,zz)){let near=stations().sort((a,b)=>dist(a,{x:xx,z:zz})-dist(b,{x:xx,z:zz}))[0];if(near)approach({...near,kind:'station'})}else routeTo(xx,zz)}});
for(let i=0;i<25;i++){let d=document.createElement('div');d.className='snowflake';d.textContent='';d.style.left=Math.random()*100+'%';d.style.fontSize=(7+Math.random()*10)+'px';d.style.animationDuration=(8+Math.random()*15)+'s';d.style.animationDelay=(-Math.random()*20)+'s';$('snow').appendChild(d)}
/* ===== Fix pack: keep kid request bubbles + HUD clear of the gift stands; mobile guards ===== */
let viewFit={key:'',left:0,tops:{},bots:{},at:0,rev:0},fitCache={key:''},bubbleObs=[],bubbleFree={t:0,b:1e9,l:0};
// Where the HUD, order cards (top row or side column) and bottom buttons sit over the canvas, in canvas pixels.
function measureFree(w,h){let now=performance.now(),key=w+'x'+h,same=viewFit.key===key;if(same&&now-viewFit.at<300)return viewFit;
 let c=canvas.getBoundingClientRect(),left=same?viewFit.left:0,tops=same?viewFit.tops:{},bots=same?viewFit.bots:{},sig='';
 const box=el=>{let r=el.getBoundingClientRect();return r.width&&r.height&&r.right>c.left&&r.left<c.right&&r.bottom>c.top&&r.top<c.bottom?[r.left-c.left,r.top-c.top,r.right-c.left,r.bottom-c.top]:null},
  grow=(m,k,v)=>{let o=m[k];m[k]=o?[Math.min(o[0],v[0]),Math.min(o[1],v[1]),Math.max(o[2],v[2]),Math.max(o[3],v[3])]:v};
 for(let q of ['#hud','#orders','.brand','.topbuttons']){let el=document.querySelector(q),v=el&&box(el);if(!v)continue;if(q==='#orders'&&v[2]-v[0]<w*.35&&v[0]<70){left=Math.max(left,v[2]+10);continue}grow(tops,q,v)}
 for(let q of ['#guide','#dash','#inventory']){let el=document.querySelector(q),v=el&&box(el);if(!v)continue;let mw=parseFloat(getComputedStyle(el).maxWidth),m=(v[0]+v[2])/2;
  if(mw>v[2]-v[0]){if(q==='#guide'&&Math.abs(m+c.left-window.innerWidth/2)<6){v[0]=m-mw/2;v[2]=m+mw/2}else if(q==='#inventory')v[2]=v[0]+mw}grow(bots,q,v)}
 for(let m of [tops,bots])for(let k in m)sig+=k+m[k].map(Math.round).join()+';';sig+=Math.round(left);
 viewFit={key,left,tops,bots,at:now,sig,rev:same&&viewFit.sig===sig?viewFit.rev:viewFit.rev+1};return viewFit}
// Shrink / shift the camera only as much as needed so every stand, its label and the kids stay clear of the HUD.
function fitView(right,up,w,h,viewW,viewH,offY){let f=measureFree(w,h),L0=stationLabels[0]&&stationLabels[0].el,key=[w,h,stage,f.rev,L0&&L0._h,L0&&L0._w].join();
 if(fitCache.key!==key){let s=w/viewW,offX=0,lh=(L0&&L0._h)||(w<700?24:46),lw=((L0&&L0._w)||(w<700?70:120))/2+4,tops=Object.values(f.tops),bots=Object.values(f.bots),
   P=(x,y,z,o)=>({r:dot(right,[x,y,z]),u:dot(up,[x,y,z]),...o}),pts=stations().map(o=>P(o.x,2.15,o.z+.12,{hw:lw,pad:lh+6,top:1}));
  for(let x of [-8,-4,0,4,8])pts.push(P(x,0,6.3,{unit:1.2,pad:8}));pts.push(P(0,.35,6.65,{hw:70,pad:18}));
  if(f.left>0&&w-f.left>200){let rMax=0;for(let x of [-11.3,11.3])for(let z of [-6.6,6.9])rMax=Math.max(rMax,Math.abs(dot(right,[x,0,z])));s=Math.min(s,(w-f.left-10)/(2*rMax));offX=f.left/w}
  let ok=false,lo=0,hi=0;
  for(let n=0;n<70&&!ok;n++){hi=1e9;lo=-1e9;
   for(let p of pts){let x=w/2+p.r*s+offX*w/2,hw=p.unit?p.unit*s:p.hw;
    if(p.top){let T=4;for(let v of tops)if(x+hw>v[0]&&x-hw<v[2])T=Math.max(T,v[3]+6);hi=Math.min(hi,(h-2*p.u*s-2*(T+p.pad))/h)}
    else{let B=h-4;for(let v of bots)if(x+hw>v[0]&&x-hw<v[2])B=Math.min(B,v[1]-4);lo=Math.max(lo,(h-2*p.u*s-2*(B-p.pad))/h)}}
   ok=lo<=hi;if(!ok)s*=.975}
  fitCache={key,viewW:w/s,viewH:h/s,offX,offY:ok?Math.max(lo,Math.min(offY,hi)):(lo+hi)/2}}
 let t=0;for(let k of ['#hud','#orders'])if(f.tops[k])t=Math.max(t,f.tops[k][3]);bubbleFree={t,b:f.bots['#guide']?f.bots['#guide'][1]:h,l:f.left};return fitCache}
const rectOf=(cx,bottom,w,h)=>[cx-w/2,bottom-h,cx+w/2,bottom];
function overlapArea(a,b){let x=Math.min(a[2],b[2])-Math.max(a[0],b[0]),y=Math.min(a[3],b[3])-Math.max(a[1],b[1]);return x>0&&y>0?x*y:0}
function measured(el){let k=(el.dataset.value||'')+'|'+cam.w+'x'+cam.h+'|'+lang;if(el._k!==k||!el._w){el._k=k;el._w=el.offsetWidth;el._h=el.offsetHeight}return el}
// Screen-space "keep clear" boxes: stand bodies, stand labels, Santa and the kids themselves.
function beginBubbles(){bubbleObs=[];let s=cam.w*cam.zoom[0]/2;
 for(let {el,s:st} of stationLabels){measured(el);let p=projected(st.x,2.15,st.z+.12);bubbleObs.push({r:rectOf(p.x,p.y+3,el._w+8,el._h+8),k:6});
  let a=projected(st.x,0,st.z+.75),b=projected(st.x,1.5,st.z-.55);bubbleObs.push({r:[a.x-1.3*s,b.y,a.x+1.3*s,a.y],k:4})}
 let pf=projected(player.x,0,player.z),pt=projected(player.x,(player.modelHeight||3.55)+.16,player.z);bubbleObs.push({r:[pf.x-.8*s,pt.y-24,pf.x+.8*s,pf.y],k:1.5});
 for(let o of orders){let f=projected(o.child.x,0,o.child.z),t=projected(o.child.x,o.child.modelHeight||2.5,o.child.z);bubbleObs.push({r:[f.x-.55*s,t.y,f.x+.55*s,f.y],k:1.5,kid:o.id})}
 let sg=projected(0,.35,6.65);bubbleObs.push({r:[sg.x-3.2*s,sg.y-14,sg.x+3.2*s,sg.y+14],k:.8});
 for(let gx of [ROOM.entryX,ROOM.exitX]){let g=projected(gx,2.45,ROOM.gateZ);bubbleObs.push({r:[g.x-24,g.y-26,g.x+24,g.y+2],k:.8})}}
// Put a kid's request bubble in the first spot (above / below / beside) that does not cover a stand.
function placeBubble(el,o,ready){measured(el);let c=o.child,s=cam.w*cam.zoom[0]/2,w=el._w,h=el._h,bx=ready?c.homeX:c.x,bz=ready?c.homeZ-1.3:c.z,
 H=projected(bx,ready?1.05:(c.modelHeight||2.5)+.16,bz),F=projected(bx,0,bz),bw=(ready?.8:.6)*s,mid=(H.y+F.y)/2+h/2,
 cands=[[H.x,H.y],[F.x,F.y+h+9],[F.x+bw+w/2+5,mid],[F.x-bw-w/2-5,mid],[H.x+w*.6,H.y-3],[H.x-w*.6,H.y-3],[H.x,H.y-h-8]],
 st=el._st||(el._st={i:0,t:0}),best=null,cur=null;
 cands.forEach(([x,y],n)=>{let r=rectOf(x,y,w,h),p=n*45-(n===st.i?260:0);
  for(let ob of bubbleObs)if(ob.kid!==o.id)p+=overlapArea(r,ob.r)*ob.k;
  p+=((Math.max(0,bubbleFree.l+2-r[0])+Math.max(0,r[2]-cam.w+2))*h+(Math.max(0,bubbleFree.t-r[1])+Math.max(0,r[3]-bubbleFree.b))*w)*8;
  let cd={x,y,n,r,p};if(!best||p<best.p)best=cd;if(n===st.i)cur=cd});
 let now=performance.now();if(best.n!==st.i){if(cur&&now-st.t<400)best=cur;else{st.i=best.n;st.t=now}}
 el.style.left=best.x+'px';el.style.top=best.y+'px';el.classList.toggle('float',best.n!==0);el.classList.toggle('below',best.n===1);bubbleObs.push({r:best.r,k:4})}
// Mobile guards: no pinch / double-tap zoom, no text selection or long-press menu, pause when hidden.
(function(){const stop=e=>e.preventDefault(),opt={passive:false};
 ['gesturestart','gesturechange','gestureend','dblclick','selectstart','dragstart'].forEach(t=>document.addEventListener(t,stop,opt));
 document.addEventListener('contextmenu',e=>{if(window.matchMedia&&window.matchMedia('(pointer:coarse)').matches)e.preventDefault()});
 document.addEventListener('touchmove',e=>{if(e.touches.length>1)e.preventDefault()},opt);
 let lastEnd=0;document.addEventListener('touchend',e=>{let now=e.timeStamp,t=e.target;if(now-lastEnd<350&&!(t.closest&&t.closest('button,a,.panel')))e.preventDefault();lastEnd=now},opt);
 document.addEventListener('visibilitychange',()=>{if(document.hidden){keys={};if(mode==='playing')pause()}});
})();
// If WebGL is unavailable, show a useful compatibility message rather than a blank game.
if(gl){init3D();makeActorMeshes();stageReset(randomStage());mode='menu';function frame(now){let dt=Math.min(.05,(now-last)/1000);last=now;tick(dt);if(toastUntil&&now>toastUntil)$('toast').classList.remove('show');render(now/1000);requestAnimationFrame(frame)}requestAnimationFrame(frame)}else{$('subtitle').textContent='This 3D game requires a browser with WebGL enabled.';$('start').disabled=true}
