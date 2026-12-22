import {NPCS,WIND,NAMES} from './engine.js';
import {TILE_LABELS,EN_LABELS} from './tiles.js';
export const lang=(()=>{try{return JSON.parse(localStorage.getItem('hk-tea-language'))==='en'?'en':'zh-HK'}catch{return 'zh-HK'}})();
export const tr=(zh,en)=>lang==='en'?en:zh;
export const wind=i=>tr(WIND[i%4],['East','South','West','North'][i%4]);
export const fan=n=>tr(n+'番',n+' fan');
export const tileName=t=>tr(TILE_LABELS[t]||NAMES[t],EN_LABELS[t]||NAMES[t]);
export const name=p=>{if(!p)return '';let native=NPCS.find(x=>x.id===(p.characterId||p.id));return lang==='en'?(native?.short||p.short||p.name):(native?.name.split(' · ')[0]||p.name?.split(' · ')[0]||p.short)};
export const who=p=>p?.id==='you'?tr('你','You'):name(p);
export const tag=p=>({balanced:tr('穩打穩紮','Balanced'),attack:tr('快攻','Fast hand'),speed:tr('雞糊快攻','Fast hand'),defense:tr('守牌防銃','Defensive'),block:tr('扣死下家','Block next seat'),flush:tr('做清混一色','Flush hunter'),pungs:tr('做對對糊','Pung hunter')})[p.strategy]||tr('穩打穩紮','Balanced');
export const skill=p=>[null,tr('新手','Easy'),tr('熟手','Skilled'),tr('高手','Expert')][p.skill]||tr('熟手','Skilled');
export const temper=p=>({cheerful:tr('樂天','Cheerful'),impatient:tr('心急','Impatient'),competitive:tr('好勝','Competitive'),calm:tr('淡定','Calm'),grumpy:tr('口硬','Grumpy'),trickster:tr('古惑','Mischievous')})[p.temper]||tr('樂天','Cheerful');
export const meld=t=>({chow:tr('上','Chow'),pung:tr('碰','Pung'),kong:tr('明槓','Kong'),added:tr('加槓','Added kong'),concealed:tr('暗槓','Concealed kong')})[t];
export const pattern=(s)=>{let [zh,en]=s.split(' · ');if(zh==='正花'&&en){let f=NAMES.indexOf(en.slice(-1));if(f>=34)return tr(zh+' '+tileName(f),'Seat flower '+tileName(f))}if(en==='Dragon pung')return tr(zh+'刻',tileName(NAMES.indexOf(zh))+' pung');return tr(zh,en||zh)};
export const speciesName=p=>({rabbit:tr('兔','Rabbit'),dog:tr('狗','Dog'),panda:tr('熊貓','Panda'),cat:tr('貓','Cat'),bear:tr('熊','Bear'),tiger:tr('虎','Tiger'),cow:tr('牛','Ox'),fox:tr('狐狸','Fox'),koala:tr('樹熊','Koala'),frog:tr('青蛙','Frog'),pig:tr('豬','Pig'),dragon:tr('龍','Dragon'),hamster:tr('倉鼠','Hamster'),rat:tr('鼠','Rat'),snake:tr('蛇','Snake'),horse:tr('馬','Horse'),goat:tr('羊','Goat'),monkey:tr('猴','Monkey'),rooster:tr('雞','Rooster')})[p.avatar]||tr('動物','Animal');
export function eventText(e,players){const n=who(players[e.p]),tile=e.tile===undefined?'':tileName(e.tile);switch(e.type){case 'dealer':return tr(n+'坐莊',n+' is dealer');case 'draw':return tr('流局','Exhaustive draw');case 'win':return tr(n+(e.from===null?'自摸':'食糊')+'，'+fan(e.fan),n+(e.from===null?' self-draws':' wins')+' · '+fan(e.fan));case 'flower':return tr(n+'補花：'+tile,n+' exposes '+tile);case 'discard':return tr(n+'打出'+tile,n+' discards '+tile);default:return n+' '+meld(e.type)+(tile?' '+tile:'')}}
export function localizeStatic(){document.documentElement.lang=lang;document.title=tr('港雀館','Mahjong Tea House');for(let el of document.querySelectorAll('[data-en]'))if(lang==='en')el.textContent=el.dataset.en;for(let el of document.querySelectorAll('[data-en-title]'))if(lang==='en'){el.title=el.dataset.enTitle;el.setAttribute('aria-label',el.dataset.enTitle)}}
