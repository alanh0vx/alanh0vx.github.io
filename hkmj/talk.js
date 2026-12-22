import {tr} from './locale.js';

// Original Hong Kong festive-comedy banter; the three explicitly supplied lines
// are included verbatim. Each entry has an independent English localization.
const voices={
 cheerful:{
 greet:[['飲啖茶，祝大家好手氣！','Tea first, good luck everyone!'],['贏輸其次，今晚食幾籠點心先！','Win or lose, tonight we’re getting dim sum!'],['開枱喇！邊個負責請宵夜？','Let’s play! Who’s buying supper?']],
 urge:[['快啲啦，站長！','Come on, boss!'],['諗掂未呀？我杯茶等到冇晒氣喇！','Decided yet? Even my tea is losing patience!'],['一隻牌啫，又唔係揀吉日！','It’s a tile, not a wedding date!']],
 win:[['哈哈！今日行運，連茶錢都有埋！','Ha! Lucky day, even the tea is paid for!'],['唔該晒各位，等陣我請飲茶！','Thank you all, tea’s on me later!']],
 lose:[['唔緊要，下鋪再嚟！','Never mind, next hand!'],['輸牌唔輸笑容，笑住畀分囉！','Lost the hand, kept the smile!']],
 claim:[['啱晒！好似點心啱啱出爐咁！','Perfect, fresh out of the dim sum steamer!'],['多謝街坊，今餐有着落！','Thanks, neighbor, supper is sorted!']],
 reply:[['好啦好啦，畀你威多陣！','All right, enjoy your moment!'],['你好叻呀，等陣記得請茶！','Very clever. Remember the tea bill!']]},
 impatient:{
 greet:[['快啲開波啦，茶未沖好都打得！','Come on, we can play before the tea’s ready!'],['咪淨係吹水，開枱先！','Less chatting, more mahjong!']],
 urge:[['快啲啦，站長！','Come on, boss!'],['喂！你係咪等隻牌自己行出嚟㗎？','Waiting for the tile to walk out by itself?'],['諗牌定諗緊食咩呀？','Thinking about tiles or dinner?'],['我等到想叫多籠燒賣喇！','I’ve waited long enough to order more siu mai!']],
 win:[['食！唔使咁多程序！','Win! No lengthy procedures needed!'],['你哋仲諗緊，我已經收工喇！','While you’re thinking, I’ve finished!']],
 lose:[['吓？我啱啱先坐暖張櫈喎！','What? I only just warmed the chair!'],['等一等！咁快收工？','Hang on! Finished already?']],
 claim:[['等你呢隻好耐喇！','I’ve been waiting for that!'],['快啲畀我，唔該借借！','Hand it over, please make way!']],
 reply:[['講完未呀？畀我摸牌啦！','Done talking? Let me draw!'],['你咪妨礙我收工啦！','Don’t delay my finishing time!']]},
 competitive:{
 greet:[['今日唔係嚟睇風景，係嚟做靚牌！','I’m not here for the scenery, I’m making a big hand!'],['各位坐穩，今日有好戲睇！','Hold on to your chairs, there’s a show today!']],
 urge:[['出招啦，高手！','Your move, champion!'],['咁大陣仗，莫非有秘密武器？','Such suspense! A secret weapon perhaps?']],
 win:[['唔開聲唔代表我冇料㗎！','Silence doesn’t mean I’m not good!'],['呢鋪唔使掌聲，畀分就得！','No applause necessary, just the points!']],
 lose:[['下鋪先同你計數！','We’ll settle this next hand!'],['今鋪畀你威，下鋪到我喇！','Your moment now, mine next!']],
 claim:[['有得做大牌喇，你哋坐定定睇！','A big hand is shaping up, just watch!'],['呢隻先叫識得做人！','Now there’s a tile with good manners!']],
 reply:[['咁都畀你碰到，算你叻！','You managed that one. Fair play!'],['威還威，未食到糊㗎！','Looking impressive isn’t winning yet!']]},
 calm:{
 greet:[['坐定定，慢慢打，茶要熱牌要靚。','Settle in: hot tea, good tiles.'],['打牌要平常心，分數慢慢追。','Stay calm; points come with time.']],
 urge:[['催乜啫？好嘢係要等㗎！','Why rush? Good things take time!'],['唔係催你，不過下家杯茶真係凍喇。','No rush, but the next player’s tea really is cold.']],
 win:[['唔使大聲，食到糊先算數。','No need to shout, a win speaks for itself.'],['穩穩陣陣，又過一關。','Steady as ever, another one done.']],
 lose:[['好牌，好牌。下局再努力。','Well played. On to the next hand.'],['一局半局，咪咁緊張。','One hand or two, no need to worry.']],
 claim:[['啱數就要喇。','That fits nicely.'],['啱啱好，唔多唔少。','Just right, no more and no less.']],
 reply:[['有商有量就得，打牌啫。','We can talk it through, it’s only mahjong.'],['好啦，下一隻牌見真章。','All right, the next tile will tell.']]},
 grumpy:{
 greet:[['咪搞到我出銃呀，茶錢都未畀。','Don’t make me deal in, the tea isn’t even paid for.'],['開枱還開枱，唔好成日針對我喎！','Let’s play, but stop picking on me!']],
 urge:[['快啲啦，站長！','Come on, boss!'],['茶都凍晒喇，仲未出？','My tea’s gone cold. Still thinking?'],['一隻牌諗咗三幕戲，幾時大結局呀？','Three acts to choose a tile; when’s the finale?']],
 win:[['終於輪到我食喇！','Finally, my turn to win!'],['頭先邊個笑我？而家笑多次吖！','Who was laughing at me earlier? Laugh now!']],
 lose:[['下鋪先同你計數！','We’ll settle this next hand!'],['哎吔，我係咪坐錯位呀？','Oh dear, did I sit in the wrong seat?']],
 claim:[['哼，今次啱用。','Hmph, I’ll take that.'],['唔好意思喎，阻住你行運。','So sorry to interrupt your luck.']],
 reply:[['做乜又朱我？','Why are you blocking me again?'],['喂！你專登唔畀我摸牌㗎？','Hey! Are you trying to stop me drawing?'],['我係嚟打牌，唔係嚟睇你表演呀！','I came to play, not watch you perform!']]},
 trickster:{
 greet:[['今鋪小心我呀，嘿嘿！','Watch out for me this hand, hehe!'],['笑住打就得喇，笑聲唔代表我冇計！','Keep smiling, but don’t mistake it for a lack of plans!']],
 urge:[['你諗咁耐，唔通有寶？','Taking this long? A secret treasure?'],['快啲啦，站長！','Come on, boss!'],['你唔出，我點知點樣朱你呀？','If you won’t discard, how can I block you?']],
 win:[['估唔到係我呢！','Bet you didn’t see me coming!'],['你哋傾得咁開心，我唯有靜靜雞食糊！','You were chatting so happily, I quietly won!']],
 lose:[['畀你過咗骨添！','You slipped past me this time!'],['今次借分畀你，下次記得還！','I’m lending you points, remember to return them!']],
 claim:[['多謝晒，啱啱好執到寶！','Thanks, found a little treasure!'],['呢隻牌同我有緣，借過！','This tile and I were meant to meet, excuse me!']],
 reply:[['做乜又朱我？','Why are you blocking me again?'],['我都係做生意啫，你唔好咁落力！','I’m just doing business, don’t work so hard against me!']]}
};
// The flower number is its public identity (1–4), matching the seat wind.
// Number three occurs exactly twice: 菊 (36) and 秋 (40).
export function flowerRemark(state,event){
 if(event?.type!=='flower'||!Number.isInteger(event.p)||event.tile<34||event.tile>41)return null;
 const flowers=state.players[event.p].flowers,seat=(event.p-state.dealer+4)%4,t=event.tile,proper=(t-34)%4===seat;
 const other=t===36?40:t===40?36:null;
 // Test the order of exposure, so the completed pair is announced just once.
 if(other!==null&&flowers.includes(other)&&flowers.indexOf(other)<flowers.indexOf(t))return seat===2?'doubleThreeProper':'doubleThree';
 return proper?'properFlower':'flower';
}
const situational={
 dealIn:[['俾你睇醫生！','Here, put it towards a doctor’s visit!'],['我打牌啫，唔係做善事呀！','I’m playing mahjong, not running a charity!'],['弊！呢隻原來係送禮㗎？','Oh no, was that tile a gift?'],['我以為送你一隻牌，點知送埋成局！','I meant to give you a tile, not the whole hand!']],
 draw:[['摸到牌牆都冇晒，點心仲未叫！','The wall is empty and we haven’t even ordered dim sum!'],['成枱都做唔成大事，下鋪再嚟！','Nobody got anything done. Next hand!']],
 lostPoints:[['俾你睇醫生！','Here, put it towards a doctor’s visit!'],['今鋪俾你，唔好使晒喎！','You can have this one, don’t spend it all!']],
 properFlower:[['正花！好意頭先嚟！','Seat flower! Lucky start!'],['正花！未開波已經有番喇！','Seat flower! A fan already!']],
 doubleThree:[['孖三！菊秋齊晒喇！','Both number-three flowers! Chrysanthemum and autumn!'],['孖三呀，花都一對對！','Double threes, a matching pair of flowers!']],
 doubleThreeProper:[['孖三，兩隻正花！','Double threes, both seat flowers!'],['孖三正花！一齊加兩番呀！','Two matching number-three seat flowers! Two fan!']],
 flower:[['補花！花開富貴呀！','A flower! Blooming luck!'],['睇吓，未食糊先收花！','Look, flowers before a win!'],['今日做花王定做雀王呀？','Am I the flower king or the mahjong king?']],
 chicken:[['雞都係雞，食得就得！','A small win is still a win!'],['雞糊又點呀？有雞食好過冇飯食！','What’s wrong with a tiny win? Better than going hungry!'],['唔需要大魚大肉，食到就收工！','No feast needed, a win is enough!']],
 bigWin:[['呢鋪夠晒番，唔使加餸喇！','Enough fan this hand, no extra dishes needed!'],['嘩！呢鋪我自己都要拍手！','Wow! Even I have to applaud this hand!']],
 discard:[['咦？呢隻都打得出？','Oh? That’s what you’re discarding?'],['風平浪靜呀可？','Calm seas so far, right?'],['你哋打牌，我飲啖茶先。','You all play, I’ll sip my tea.']],
 taken:[['做乜又朱我？','Why are you blocking me again?'],['喂，你同我張櫈有仇呀？','Hey, have you got a grudge against my chair?'],['下家都未坐定，你又截我！','I haven’t even settled and you’ve cut in again!']],
 doubleTake:[['連我兩次摸牌都截埋，你係咪想請我飲茶？','You cut in twice, are you trying to buy me tea?'],['做乜又朱我？今晚包咗我張枱呀？','Blocking me again? Have you reserved my seat tonight?']],
 selfDraw:[['唔使靠你哋，我自己嚟！','Don’t need anyone else, I did it myself!'],['自己摸先至夠痛快！','Nothing beats drawing it myself!']],
 rob:[['加槓都畀人搶，今鋪真係有戲！','Even the added kong was robbed. What a scene!']],
};
export function speakLine(p,event,rng=Math.random){
 const v=voices[p.temper]||voices.cheerful,choose=a=>a[Math.min(a.length-1,Math.floor(rng()*a.length))],kind=event.type;
 const pick=key=>tr(...choose(v[key]||voices.cheerful[key]));
 const situation=key=>tr(...choose(situational[key]));
 if(kind==='win'||kind==='selfWin'){
  let line=event.fan!==undefined&&event.fan<=1?situation('chicken'):event.fan>=7?situation('bigWin'):kind==='selfWin'?situation('selfDraw'):pick('win');
  return (kind==='selfWin'?tr('自摸！','Self-draw!'):tr('食糊！','Mahjong!'))+' '+line;
 }
 if(event.other&&['properFlower','doubleThree','doubleThreeProper'].includes(kind)){
  return kind==='properFlower'?tr('喂，站長正花喎！','Look, you got your seat flower!'):kind==='doubleThreeProper'?tr('嘩，站長孖三，兩隻正花！','Wow, both matching number-three flowers!'):tr('嘩，站長孖三！','Wow, both number-three flowers!');
 }
 if(kind==='lose'&&event.paid&&rng()<.45)return situation('lostPoints');
 if(kind==='urge'&&event.level===0&&rng()<.50)return tr('快啲啦，站長！','Come on, boss!');
 if(['greet','urge','lose','reply'].includes(kind))return pick(kind);
 if(kind in situational)return situation(kind);
 if(['chow','pung','kong','concealed','added'].includes(kind)){
  const call={chow:tr('上！','Chow!'),pung:tr('碰！','Pung!'),kong:tr('槓！','Kong!'),concealed:tr('暗槓！','Concealed kong!'),added:tr('加槓！','Added kong!')}[kind];
  if(kind==='pung'&&rng()<.38)return tr('碰過你！','Pung, over to me!');
  return call+' '+pick('claim');
 }
 return '';
}
