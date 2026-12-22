import * as THREE from './vendor/three.module.min.js';
import {RoundedBoxGeometry} from './vendor/RoundedBoxGeometry.js';
import {faceCanvas,TILE_LABELS,tileURL} from './tiles.js';
import {tr,wind,name,who,tileName,meld} from './locale.js';
import {handView} from './engine.js';
import {normalizeViewport} from './table-viewport.js';

const TAU=Math.PI*2, TOP=1.47,TW=.30,TH=.42,TD=.145;
const moods={calm:['自在','Relaxed'],thinking:['諗牌','Thinking'],happy:['開心','Happy'],angry:['嬲嬲','Angry'],grumpy:['唔忿氣','Grumpy'],surprised:['嘩！','Surprised'],playing:['出牌','Discarding'],drawing:['摸牌','Drawing']};
const palette={rabbit:{fur:'#fff0dc',muzzle:'#fff8e9',ear:'#e99ca9',cloth:'#db797f',dark:'#6e4c43'},dog:{fur:'#e7a45c',muzzle:'#fff0d7',ear:'#a65b45',cloth:'#e6b450',dark:'#49332e'},panda:{fur:'#f4efe2',muzzle:'#fff9ec',ear:'#353b40',cloth:'#69b19a',dark:'#303c40'},cat:{fur:'#f5e5c7',muzzle:'#fff7e5',ear:'#e6aba2',cloth:'#629ab5',dark:'#795147'},bear:{fur:'#b88958',muzzle:'#f9dbaf',ear:'#d59b86',cloth:'#8eaa77',dark:'#52362a'},fox:{fur:'#df8a42',muzzle:'#fff2d8',ear:'#a75148',cloth:'#517e91',dark:'#603d31'},tiger:{fur:'#f2ae53',muzzle:'#ffe7ca',ear:'#a26b54',cloth:'#6d9a7b',dark:'#52382d'},cow:{fur:'#f4e5d2',muzzle:'#df9d9b',ear:'#c78f87',cloth:'#8aacbc',dark:'#473e3d'},koala:{fur:'#aaa9b4',muzzle:'#e8e3db',ear:'#eac2c6',cloth:'#a88ab6',dark:'#4b4b58'},frog:{fur:'#8fc797',muzzle:'#c8e6ae',ear:'#8fc797',cloth:'#e8b764',dark:'#305f47'},pig:{fur:'#edb0b7',muzzle:'#f9c7c5',ear:'#e58f9f',cloth:'#71aeb7',dark:'#85565a'},dragon:{fur:'#94bf88',muzzle:'#dfedbf',ear:'#eec776',cloth:'#d87856',dark:'#446b45'},hamster:{fur:'#e9bb82',muzzle:'#fff0d3',ear:'#e8a7a0',cloth:'#b18cbf',dark:'#74503b'},rat:{fur:'#ada8b3',muzzle:'#f2dfd6',ear:'#eba5b6',cloth:'#699eb3',dark:'#514650'},snake:{fur:'#91b962',muzzle:'#e1eaa9',ear:'#93b967',cloth:'#d36b58',dark:'#3d633d'},horse:{fur:'#b98452',muzzle:'#f1d4ab',ear:'#c79987',cloth:'#77a17b',dark:'#5c3e30'},goat:{fur:'#f0e6d0',muzzle:'#dbc1a1',ear:'#d6a8a1',cloth:'#ac87b5',dark:'#766052'},monkey:{fur:'#a8754b',muzzle:'#edc397',ear:'#d7a095',cloth:'#dc9d54',dark:'#633e31'},rooster:{fur:'#f6e5b0',muzzle:'#fff0ce',ear:'#e46b54',cloth:'#d98160',dark:'#86503a'}};
const emojiSpecies={'🐻':'bear','🐯':'tiger','🐮':'cow','🦊':'fox','🐨':'koala','🐸':'frog','🐷':'pig','🐲':'dragon','🐹':'hamster','🐭':'rat','🐍':'snake','🐴':'horse','🐐':'goat','🐵':'monkey','🐔':'rooster'};
const modelSpecies=p=>palette[p.avatar]?p.avatar:emojiSpecies[p.emoji]||'bear';
const matCache=new Map(),geoCache=new Map();
function mat(c,rough=.8,metal=0){let k=c+':'+rough+':'+metal;if(!matCache.has(k))matCache.set(k,new THREE.MeshStandardMaterial({color:c,roughness:rough,metalness:metal}));return matCache.get(k)}
function geoBox(x,y,z,r=.08){let k=[x,y,z,r].join(',');if(!geoCache.has(k))geoCache.set(k,new RoundedBoxGeometry(x,y,z,2,Math.min(r,x/2-.001,y/2-.001,z/2-.001)));return geoCache.get(k)}
const sphere=new THREE.SphereGeometry(1,24,16),sphereSmall=new THREE.SphereGeometry(1,16,12),cyl=new THREE.CylinderGeometry(1,1,1,24),cone=new THREE.ConeGeometry(1,1,24);
function mesh(parent,g,m,pos,scale,shadow=true){let a=new THREE.Mesh(g,m);a.position.set(...pos);if(scale)a.scale.set(...scale);a.castShadow=shadow;a.receiveShadow=true;parent.add(a);return a}
function ball(p,c,x,y,z,sx,sy,sz,cast=true){return mesh(p,sx<.15?sphereSmall:sphere,mat(c),[x,y,z],[sx,sy,sz],cast)}
function box(p,c,x,y,z,w,h,d,r=.05,cast=true){return mesh(p,geoBox(w,h,d,r),mat(c),[x,y,z],null,cast)}
function cylinder(p,c,x,y,z,r,h,cast=true){return mesh(p,cyl,mat(c),[x,y,z],[r,h,r],cast)}
function tube(parent,pts,c,r=.02,segments=16){let curve=new THREE.CatmullRomCurve3(pts.map(p=>new THREE.Vector3(...p)));return mesh(parent,new THREE.TubeGeometry(curve,segments,r,8,false),mat(c),[0,0,0],null,false)}
function lookCurve(parent,points,c,r){return tube(parent,points,c,r,12)}
function group(p,x=0,y=0,z=0){let g=new THREE.Group();g.position.set(x,y,z);p.add(g);return g}
function shapeEar(head,c,inside,x,y,z,angle,size=1){let e=group(head,x,y,z);e.rotation.z=angle;let base=mesh(e,cone,mat(c),[0,0,0],[.28*size,.54*size,.18*size]);base.rotation.z=.05;let inn=mesh(e,cone,mat(inside),[0,.005,.064],[.17*size,.36*size,.13*size],false);return e}
function chair(parent){let g=group(parent,0,0,-.20);box(g,'#855134',0,.69,0,1.55,.18,1.40,.13);box(g,'#a54e46',0,.80,.03,1.40,.17,1.25,.15);for(let x of [-.61,.61])for(let z of [-.51,.51])box(g,'#583c2c',x,.34,z,.16,.68,.16,.045);box(g,'#895637',0,1.27,-.58,1.52,.91,.18,.13);box(g,'#b66857',0,1.30,-.47,1.31,.70,.12,.10);return g}
export function createCharacter(parent,p,seat){
 let sp=modelSpecies(p), pal=palette[sp],root=group(parent);root.rotation.y=seat*Math.PI/2+Math.PI;root.position.set(Math.sin(seat*Math.PI/2)*4.14,0,Math.cos(seat*Math.PI/2)*4.14);if(seat===0){root.position.set(-1.65,0,4.12);root.rotation.y=Math.PI-.43;root.scale.setScalar(.85)}chair(root);
 const body=group(root);
 // Sitting legs, shoes, mandarin-collar jacket and round paws.
 if(sp==='snake'){for(let i=0;i<2;i++){let coil=mesh(body,new THREE.TorusGeometry(.43-i*.05,.19,12,36),mat(pal.fur),[0,.91+i*.20,.10]);coil.rotation.x=Math.PI/2}tube(body,[[.37,.8,-.08],[.72,.73,.05],[.90,.77,.35],[.68,.91,.49]],pal.fur,.13)}
 else for(let sg of [-1,1]){ball(body,pal.cloth,sg*.34,.82,.26,.31,.27,.45);ball(body,pal.fur,sg*.36,.51,.54,.30,.20,.36);ball(body,pal.muzzle,sg*.36,.50,.70,.17,.14,.14,false)}
 if(sp==='rat'||sp==='monkey')tube(body,[[.15,1.0,-.3],[.65,.88,-.45],[.98,1.04,-.30],[.97,1.40,-.40]],sp==='rat'?pal.ear:pal.fur,sp==='rat'?.065:.12);
 ball(body,pal.cloth,0,1.34,0,.59,.69,.45);ball(body,pal.cloth,0,1.52,.09,.50,.51,.40);
 const bib=ball(body,pal.cloth,0,1.32,.305,.39,.50,.18); 
 for(let sg of [-1,1]){let collar=box(body,'#f6d096',sg*.135,1.78,.373,.24,.12,.064,.03,false);collar.rotation.z=sg*.37}
 for(let j=0;j<3;j++){ball(body,'#e5b965',.03,1.55-j*.20,.454,.057,.052,.033,false);box(body,'#eacb84',-.06,1.55-j*.20,.446,.18,.034,.035,.014,false)}
 const arms=[];
 for(let sg of [-1,1]){let a=group(body,sg*.48,1.60,.10);ball(a,pal.cloth,sg*.04,-.20,.07,.21,.33,.23);ball(a,pal.fur,sg*.015,-.43,.15,.23,.21,.21);ball(a,pal.muzzle,sg*.015,-.49,.28,.13,.09,.11,false);a.rotation.x=-.75;a.rotation.z=sg*.25;arms.push(a)}
 const head=group(body,0,2.35,.095); 
 ball(head,pal.fur,0,0,0,.74,.67,.62);
 if(sp==='rabbit'){
   for(let sg of [-1,1]){let e=group(head,sg*.39,.58,-.02);e.rotation.z=sg*-.16;ball(e,pal.fur,0,.35,0,.19,.49,.18);ball(e,pal.ear,0,.36,.125,.107,.36,.075,false);ball(e,pal.fur,sg*.06,.12,-.02,.19,.27,.19)}
 }else if(['dog','cat','fox','tiger','dragon','horse','goat'].includes(sp)){
   for(let sg of [-1,1])shapeEar(head,pal.fur,pal.ear,sg*.47,.56,-.03,sg*-.29,sp==='fox'?1.18:1);
   if(sp==='dragon')for(let sg of [-1,1]){let horn=mesh(head,cone,mat('#f0ca86'),[sg*.20,.78,-.08],[.10,.32,.10]);horn.rotation.z=sg*-.3}
 }else if(sp==='snake'){ball(head,pal.fur,0,.35,.05,.69,.35,.57)}
 else if(sp==='rooster'){for(let i=0;i<3;i++)ball(head,'#db5949',0,.65+.09*Math.sin(i*Math.PI/2),-.24+i*.20,.16,.28,.19);for(let sg of [-1,1])ball(head,'#df6452',sg*.12,-.51,.51,.10,.18,.10)}
 else if(sp==='frog'){for(let sg of [-1,1])ball(head,pal.fur,sg*.42,.54,.15,.27,.28,.25)}
 else for(let sg of [-1,1]){let big=sp==='rat'||sp==='monkey';ball(head,sp==='panda'?'#35363e':pal.fur,sg*(big?.60:.53),big?.36:.48,-.055,big?.34:.27,big?.33:.27,.19);ball(head,pal.ear,sg*(big?.60:.53),big?.37:.49,.097,big?.23:.17,big?.22:.16,.07,false)}
 if(sp==='horse'){for(let j=0;j<4;j++)ball(head,pal.dark,0,.57-j*.07,-.12-j*.10,.22,.25,.28);ball(head,pal.muzzle,0,-.30,.53,.43,.34,.31)}
 if(sp==='goat'){for(let sg of [-1,1])tube(head,[[sg*.30,.55,-.01],[sg*.36,.81,-.09],[sg*.30,1.0,-.17],[sg*.20,1.08,-.26]],'#baa079',.10,12);ball(head,'#f5ead5',0,-.60,.28,.18,.24,.17)}
 if(sp==='monkey'){ball(head,pal.muzzle,0,.12,.42,.54,.48,.20,false);ball(head,pal.fur,0,.59,.09,.24,.20,.28)}
 if(sp==='rat')ball(head,pal.muzzle,0,-.19,.59,.31,.25,.29,false);
 if(sp==='rooster'){let tail=group(body,0,1.08,-.40);for(let j=0;j<3;j++){let plume=ball(tail,['#65845e','#7c9361','#cd8e52'][j],(j-1)*.15,.28,-.18,.14,.50,.24);plume.rotation.x=-.45;plume.rotation.z=(j-1)*.20}}

 if(sp==='cow'){for(let sg of [-1,1]){let horn=mesh(head,cone,mat('#d2ae76'),[sg*.29,.72,-.08],[.12,.30,.12]);horn.rotation.z=sg*-.42}ball(head,'#65514b',-.41,.20,.42,.28,.32,.17,false)}
 // Round muzzle and contrasting cheek areas.
 if(sp==='panda'){for(let sg of [-1,1]){let patch=ball(head,'#34353c',sg*.31,.10,.505,.24,.30,.14,false);patch.rotation.z=sg*.30}}
 if(sp==='dog'||sp==='fox'){for(let sg of [-1,1])ball(head,pal.muzzle,sg*.34,-.15,.42,.34,.29,.25,false)}
 ball(head,pal.muzzle,0,-.27,.478,.39,.29,.25,false);
 if(sp==='rooster'){let beak=mesh(head,cone,mat('#e79c4d'),[0,-.20,.73],[.15,.22,.12],false);beak.rotation.x=Math.PI/2}
 else if(sp==='snake'){for(let sg of [-1,1])ball(head,pal.dark,sg*.085,-.13,.70,.029,.026,.020,false)}
 else if(sp==='pig'){ball(head,'#e599a1',0,-.21,.68,.23,.15,.11,false);for(let sg of [-1,1])ball(head,'#985b6a',sg*.085,-.22,.775,.035,.052,.025,false)}
 else ball(head,sp==='rabbit'||sp==='cat'?'#b66b6c':pal.dark,0,-.12,.699,.095,.063,.064,false);
 for(let sg of [-1,1]){ball(head,'#e9a5a2',sg*.46,-.21,.487,.12,.068,.045,false);if(sp==='cat'||sp==='rabbit'||sp==='fox'||sp==='tiger'||sp==='rat')for(let i=0;i<3;i++)lookCurve(head,[[sg*.33,-.27+i*.046,.64],[sg*.56,-.27+i*.08,.55],[sg*.70,-.25+i*.115,.46]],pal.dark,.009)}
 if(sp==='tiger'||sp==='cat')for(let i=0;i<3;i++){let y=.455-i*.08;lookCurve(head,[[-.16+i*.03,y,.42],[0,y-.026,.49],[.14-i*.02,y,.42]],sp==='tiger'?'#78503c':'#bb9770',.019)}
 const eyes=[],brows=[],arcs=[];
 for(let sg of [-1,1]){
  let e=group(head,sg*.28,.10,.56);e.rotation.y=sg*.15;
  ball(e,'#fff9ef',0,0,0,.116,.144,.060,false);let pupil=ball(e,'#352d29',0,0,.049,.083,.111,.039,false);let glint=ball(e,'#fff9ed',-.025,.037,.079,.026,.031,.012,false);eyes.push({group:e,pupil,glint});
  let arc=group(head,sg*.28,.12,.632);lookCurve(arc,[[-.105,-.015,0],[-.06,.055,0],[0,.08,0],[.06,.055,0],[.105,-.015,0]],pal.dark,.025);arc.visible=false;arcs.push(arc);
  let a=group(head,sg*.28,.33,.52);lookCurve(a,[[-.10,0,0],[0,.028,.013],[.10,0,0]],pal.dark,.025);brows.push(a);
 }
 const mouths={};
 function mouth(k,pts){let g=group(head,0,-.29,.708);lookCurve(g,pts,pal.dark,.022);mouths[k]=g}
 mouth('calm',[[-.105,.015,0],[0,-.022,.006],[.105,.015,0]]);
 mouth('thinking',[[-.078,-.012,0],[0,.005,.007],[.073,-.028,0]]);
 mouth('grumpy',[[-.11,-.024,0],[0,.025,.008],[.11,-.024,0]]);
 mouth('angry',[[-.105,-.045,0],[0,.04,.008],[.105,-.045,0]]);
 const happy=group(head,0,-.31,.71);ball(happy,'#6e3d39',0,0,0,.17,.096,.035,false);ball(happy,'#ed9794',0,-.033,.031,.09,.035,.016,false);mouths.happy=happy;
 const surprise=group(head,0,-.29,.71);ball(surprise,'#73413c',0,0,0,.072,.091,.027,false);mouths.surprised=surprise;
 for(let k in mouths)mouths[k].visible=k==='calm';
 // Head turns slightly toward the viewer so face and body language remain visible.
 const yaw=seat===0?-1.60:seat===1?.78:seat===3?-.78:0;
 return {root,body,head,arms,eyes,brows,arcs,mouths,yaw,sp,seat,mood:'calm',phase:Math.random()*TAU,labelHeight:(sp==='rabbit'?4.11:3.64)*(seat===0?.85:1)}
}
function setMood(a,m){if(a.mood===m)return;a.mood=m;for(let k in a.mouths)a.mouths[k].visible=k===(m==='playing'||m==='drawing'?'calm':m);for(let j=0;j<2;j++){a.arcs[j].visible=m==='happy';a.eyes[j].group.visible=m!=='happy'}}
export function animateCharacter(a,m,t,reduced){setMood(a,m);let p=a.phase,osc=reduced?0:Math.sin(t*2.4+p),lift=0,tilt=0,roll=0,ey=1;
 if(m==='happy'){lift=.08+(reduced?0:.06*Math.max(0,Math.sin(t*8)));tilt=-.1;roll=.06*osc}
 if(m==='thinking'){tilt=.13;roll=.14;ey=.78}
 if(m==='angry'){tilt=.15;roll=.07*osc;ey=.78}
 if(m==='grumpy'){tilt=.17;roll=-.09;ey=.48}
 if(m==='surprised'){tilt=-.12;ey=1.24}
 if(m==='playing'||m==='drawing'){tilt=.18;roll=m==='drawing'?.06:-.06}
 const gesture=reduced?0:.5+.5*Math.sin(t*7+p);
 a.body.rotation.x=(m==='playing'||m==='drawing')?.08+.035*gesture:m==='grumpy'?-.08:0;
 a.body.rotation.z=(m==='thinking'?.035*osc:m==='happy'?.055*osc:0)+(a.sp==='snake'?.025*osc:0);
 a.body.position.y=lift+.013*osc;a.head.rotation.y=a.yaw+(m==='thinking'?.14:0)+(a.seat===0&&(m==='happy'||m==='angry'||m==='grumpy'||m==='surprised')?-.54:0)+.06*osc;a.head.rotation.x=tilt+.022*osc;a.head.rotation.z=roll;
 let blink=(!reduced&&Math.sin(t*.9+p)>.997)?.14:1;
 for(let j=0;j<2;j++){let sg=j===0?-1:1,e=a.eyes[j];e.group.scale.y=ey*blink;e.pupil.position.y=m==='thinking'?.027:m==='grumpy'?.026:0;e.glint.position.y=.037+e.pupil.position.y;a.brows[j].position.y=m==='thinking'&&j===1?.385:m==='surprised'?.405:m==='angry'?.255:m==='grumpy'?.285:.33;a.brows[j].rotation.z=m==='angry'?sg*.50:m==='grumpy'?sg*.17:m==='thinking'?(j===1?.19:-.2):m==='happy'?sg*-.12:0;
 let arm=a.arms[j];arm.rotation.x=m==='happy'?-1.9:m==='thinking'&&j===1?-2.35:m==='angry'?-1.23:m==='surprised'?-1.7:-.82;arm.rotation.z=m==='happy'?sg*(1.4+.20*osc):m==='thinking'&&j===1?-.5:m==='grumpy'?sg*-.16:sg*.23;arm.rotation.y=m==='thinking'&&j===1?-.32:0;
 if((m==='playing'||m==='drawing')&&j===1){arm.rotation.x=-1.45-.42*gesture;arm.rotation.z=.08+.12*gesture;arm.rotation.y=-.24}
 if(m==='angry'){arm.rotation.x=-1.06-.22*gesture}
 if(m==='grumpy'){arm.rotation.x=-.66;arm.rotation.z=sg*.08}
 }
}
const texCache=new Map(),faceMatCache=new Map();
function faceMaterial(t){if(!faceMatCache.has(t)){let texture=new THREE.CanvasTexture(faceCanvas(t));texture.colorSpace=THREE.SRGBColorSpace;texture.anisotropy=4;texCache.set(t,texture);faceMatCache.set(t,new THREE.MeshBasicMaterial({map:texture,color:0xffffff,toneMapped:false}))}return faceMatCache.get(t)}
const tileBase=geoBox(TW,TD,TH,.034),tileGreen=geoBox(TW-.006,.047,TH-.006,.018),faceGeo=new THREE.PlaneGeometry(TW-.021,TH-.021);faceGeo.rotateX(-Math.PI/2);
function tile3D(parent,t,x,y,z,{hidden=false,standing=false,scale=1,selected=false}={}){
 let g=group(parent,x,y,z);g.scale.setScalar(scale);if(standing)g.rotation.x=Math.PI/2;
 mesh(g,tileBase,mat('#f5eed8',.61),[0,0,0],null,false);mesh(g,tileGreen,mat('#438c66',.53),[0,-TD/2+.019,0],null,false);
 let face=new THREE.Mesh(faceGeo,hidden?mat('#4a9b73',.5):faceMaterial(t));face.position.y=TD/2+.0009;g.add(face);
 if(selected){let ring=box(g,'#e7b55e',0,-.10,0,TW+.026,.024,TH+.026,.018,false);ring.material=mat('#e7b55e',.6)}
 return g
}
function floorTexture(){let c=document.createElement('canvas');c.width=512;c.height=512;let ctx=c.getContext('2d');ctx.fillStyle='#b48257';ctx.fillRect(0,0,512,512);
 for(let y=0;y<8;y++){for(let x=0;x<2;x++){let gx=x*256-(y%2?128:0),gy=y*64;for(let shift of [0,512]){let xx=gx+shift;ctx.fillStyle=['#aa7750','#b38156','#b98b62','#a9754c'][((x+2*y)*7)%4];ctx.fillRect(xx+1,gy+1,254,62);ctx.strokeStyle='#704c3a28';ctx.lineWidth=1;for(let i=1;i<7;i++){ctx.beginPath();ctx.moveTo(xx+4,gy+6+i*7);ctx.bezierCurveTo(xx+80,gy+4+i*7,xx+160,gy+10+i*7,xx+252,gy+6+i*7);ctx.stroke()}}}}let t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(5,5);t.colorSpace=THREE.SRGBColorSpace;return t}
function setupTable(scene){
 const floor=new THREE.Mesh(new THREE.PlaneGeometry(40,40),new THREE.MeshStandardMaterial({map:floorTexture(),roughness:.86,color:0xffffff}));floor.rotation.x=-Math.PI/2;floor.receiveShadow=true;scene.add(floor);
 const rug=new THREE.Mesh(new THREE.CircleGeometry(6.0,96),mat('#5f3036'));rug.rotation.x=-Math.PI/2;rug.position.y=.008;rug.receiveShadow=true;scene.add(rug);
 for(let [r,c] of [[5.87,'#c69b68'],[5.70,'#a65a52']]){let a=new THREE.Mesh(new THREE.RingGeometry(r-.035,r+.035,96),new THREE.MeshBasicMaterial({color:c,side:THREE.DoubleSide}));a.rotation.x=-Math.PI/2;a.position.y=.014;scene.add(a)}
 const table=group(scene);box(table,'#693f29',0,1.15,0,7.05,.49,7.05,.31);box(table,'#ba8454',0,1.39,0,7.22,.24,7.22,.24);box(table,'#dbac75',0,1.47,0,7.17,.10,7.17,.18);box(table,'#226b51',0,1.48,0,6.63,.115,6.63,.18);
 const feltCanvas=document.createElement('canvas');feltCanvas.width=feltCanvas.height=512;const f=feltCanvas.getContext('2d');let gr=f.createRadialGradient(256,256,10,256,256,355);gr.addColorStop(0,'#408966');gr.addColorStop(1,'#24684e');f.fillStyle=gr;f.fillRect(0,0,512,512);
 for(let i=0;i<512;i+=4){f.fillStyle='#ffffff08';f.fillRect(i,0,1,512);f.fillRect(0,i,512,1)}
 f.strokeStyle='#b2cc8b55';f.lineWidth=2;f.strokeRect(12,12,488,488);f.strokeRect(23,23,466,466);f.strokeStyle='#d4dd9b44';f.lineWidth=2;f.beginPath();f.arc(256,256,43,0,TAU);f.stroke();f.font='bold 54px "Noto Serif CJK TC",serif';f.textAlign='center';f.textBaseline='middle';f.fillStyle='#d4dd9b55';f.fillText('發',256,256);
 let ft=new THREE.CanvasTexture(feltCanvas);ft.colorSpace=THREE.SRGBColorSpace;let face=new THREE.Mesh(new THREE.PlaneGeometry(6.51,6.51),new THREE.MeshStandardMaterial({map:ft,roughness:.98}));face.rotation.x=-Math.PI/2;face.position.y=1.541;face.receiveShadow=true;table.add(face);
 for(let x of [-2.8,2.8])for(let z of [-2.8,2.8]){box(table,'#804c31',x,.60,z,.49,1.15,.49,.10);box(table,'#be8653',x,.19,z,.58,.16,.58,.07);box(table,'#b98250',x,1.02,z,.55,.16,.55,.07)}
 // Real sculpted wood edge accents.
 for(let side=0;side<4;side++){let g=group(table);g.rotation.y=side*Math.PI/2;box(g,'#6b432d',0,1.22,3.48,5.94,.09,.047,.02);for(let x of [-2.65,2.65])ball(g,'#e4b77e',x,1.4,3.57,.06,.045,.025,false)}
 // Tea service at the corners, deliberately away from tile lanes.
 for(let [x,z] of [[-3.0,-3.0],[3.0,3.0]]){const g=group(table,x,1.55,z);let saucer=cylinder(g,'#e6e9d4',0,.027,0,.22,.05,false);let cup=cylinder(g,'#f8edd9',0,.13,0,.14,.20,false);cylinder(g,'#936631',0,.237,0,.113,.013,false);let r=new THREE.Mesh(new THREE.TorusGeometry(.083,.023,8,20),mat('#f4e7cc'));r.position.set(.17,.14,0);r.rotation.y=Math.PI/2;g.add(r)}
 return table
}
// Precise public-only tile scene. A copied hand length controls NPC racks; values never enter rendering.
export function layoutTable(parent,s,selected){
 let all=group(parent),count=s.wall.length;all.userData.riverTiles=[];
 // Map the exact remaining wall count to a 2-high physical wall. Tile faces stay hidden.
 let backInst=new THREE.InstancedMesh(tileBase,mat('#f3edd8'),count),greenInst=new THREE.InstancedMesh(tileGreen,mat('#4c9d73'),count);
 const d=new THREE.Object3D(),v=new THREE.Vector3(),q=new THREE.Quaternion(),yaxis=new THREE.Vector3(0,1,0);
 for(let i=0;i<count;i++){let k=i,side=Math.floor(k/36),slot=Math.floor((k%36)/2),layer=k%2,ang=side*Math.PI/2,px=(slot-8.5)*.306,z=2.58;v.set(px,TOP+.145+layer*.146,z).applyAxisAngle(yaxis,ang);d.position.copy(v);d.rotation.set(0,ang,0);d.updateMatrix();backInst.setMatrixAt(i,d.matrix);d.position.y+=TD/2-.017;d.updateMatrix();greenInst.setMatrixAt(i,d.matrix)}all.add(backInst,greenInst);
 for(let p=0;p<4;p++){let pl=s.players[p],g=group(all);g.rotation.y=p*Math.PI/2;let hr=group(g,0,TOP+.29,3.04),view=p===0?handView(s,0):null,hands=p===0?[...view.main,...(view.drawn?[view.drawn]:[])]:Array.from({length:pl.hand.length},()=>({t:null,index:-1}));let step=.307;
  // Concealed hand row: opponents get unmarked backs only. Player's drawn tile remains at end.
  hands.forEach(({t,index},i)=>{let drawn=!!view?.drawn&&index===view.drawn.index;let x=(i-(hands.length-1)/2)*step+(drawn?.18:0);let model=tile3D(hr,t,x,p===0&&selected===index?.10:drawn?.035:0,0,{standing:true,hidden:p!==0,selected:p===0&&(selected===index||drawn)});if(p===0){model.userData.handIndex=index;model.userData.drawn=drawn}});
  if(p===0)all.userData.humanRack=hr;
  // Claimed melds and flowers, placed openly to the side of that player's rack.
  let exposed=pl.melds.flatMap(m=>m.tiles.map((t,i)=>({t,hidden:m.type==='concealed'&&(i===0||i===3)})));
  exposed.forEach((item,i)=>{let columns=5,sc=.85;tile3D(g,item.t,-2.86+(i%columns)*.28,TOP+.15,2.14-Math.floor(i/columns)*.37,{scale:sc,hidden:item.hidden})});
  pl.flowers.forEach((t,i)=>{let sc=1.10;tile3D(g,t,2.85-(i%3)*.36,TOP+.15,2.12-Math.floor(i/3)*.49,{scale:sc})});
  // Separate river per seat. Scale long rivers to keep every tile within its lane.
  let river=pl.river,cols=river.length>20?6:5,rows=Math.max(1,Math.ceil(river.length/cols)),sc=Math.min(1.20,1.98/(cols*(TW+.019)),1.30/(rows*(TH+.020))),pitchX=(TW+.019)*sc,pitchZ=(TH+.020)*sc;
  river.forEach((t,i)=>{let col=i%cols,row=Math.floor(i/cols),xx=(col-(cols-1)/2)*pitchX,zz=1.65+(rows-1)*pitchZ/2-row*pitchZ;let last=s.last&&!s.last.rob?{...s.last,idx:river.length-1}:s.uiLast;let latest=last?.p===p&&last?.t===t&&last?.idx===i;let model=tile3D(g,t,xx,TOP+.146,zz,{scale:sc,selected:latest});model.userData.riverSeat=p;model.userData.riverIndex=i;all.userData.riverTiles.push(model)})
 }
 return all
}
export function fitCamera(camera,aspect,mode,viewport={}){
 let az=12*Math.PI/180,elev=mode*Math.PI/180,dist=22,target=new THREE.Vector3(0,1.55,-.10);
 camera.position.set(target.x+Math.sin(az)*Math.cos(elev)*dist,target.y+Math.sin(elev)*dist,target.z+Math.cos(az)*Math.cos(elev)*dist);camera.lookAt(target);
 const v=normalizeViewport(viewport),vertical=Math.max(mode===70?11.65:11.15,12.0/aspect)/v.zoom,horizontal=vertical*aspect;camera.left=horizontal*(-.5-v.x);camera.right=horizontal*(.5-v.x);camera.top=vertical*(.5+v.y);camera.bottom=vertical*(-.5+v.y);camera.updateProjectionMatrix();camera.updateMatrixWorld(true);return camera
}
export function createStage(host,{onView,onSelect,onRiver,onUnavailable}={}) {
 let canvas=host.querySelector('canvas'),renderer;
 try{renderer=new THREE.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'});}catch(e){throw new Error('WebGL is unavailable')}
 let compact=window.matchMedia('(max-width: 650px)').matches;renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,compact?1.35:1.65));renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.30;renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
 const scene=new THREE.Scene();scene.background=new THREE.Color('#a67a57');scene.add(new THREE.HemisphereLight('#fff3da','#52675c',2.65));let key=new THREE.DirectionalLight('#ffdfa9',3.3);key.position.set(-6,11,6);key.castShadow=true;key.shadow.mapSize.set(compact?1024:1536,compact?1024:1536);Object.assign(key.shadow.camera,{left:-9,right:9,top:9,bottom:-9,near:.5,far:32});key.shadow.bias=-.00055;key.shadow.normalBias=.028;scene.add(key);let fill=new THREE.DirectionalLight('#cce8ff',1.35);fill.position.set(8,7,-8);scene.add(fill);
 setupTable(scene);let models=group(scene),tiles=group(scene),figures=[],labels=[0,1,2,3].map(p=>host.querySelector('[data-seat="'+p+'"]')),tableKey='',rosterKey='',react=[{}, {}, {}, {}],prev=null,state=null,selected=-1,frame=0,lastFrame=0,mode=45,worldRack=null,worldRiverTiles=[],active=true,viewport=normalizeViewport();
 const camera=new THREE.OrthographicCamera(-6,6,4.5,-4.5,.1,60);
 const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
 function setCamera(){let w=host.clientWidth,h=host.clientHeight;if(w<2||h<2)return;fitCamera(camera,w/h,mode,viewport);renderer.setSize(w,h,false)}
 const resize=new ResizeObserver(setCamera);resize.observe(host);setCamera();
 function changeMode(){mode=mode===45?70:45;setCamera();onView?.(mode);return mode}
 function setViewport(v){viewport=normalizeViewport(v);const w=host.clientWidth,h=host.clientHeight;if(w>1&&h>1)fitCamera(camera,w/h,mode,viewport)}
 function clearGroup(g){for(let child of [...g.children]){child.traverse(o=>{if(o.isInstancedMesh)o.dispose()});g.remove(child)}}
 function reaction(p,mood,duration=1850){if(p>=0&&p<4)react[p]={mood,until:performance.now()+duration}}
 function update(s,sel){
  state=s;selected=sel;let rKey=s.players.map(p=>p.id+':'+p.characterId+':'+p.short+':'+p.avatar+':'+p.emoji).join('|');
  if(rKey!==rosterKey){clearGroup(models);figures=[];for(let p=0;p<4;p++)figures[p]=createCharacter(models,s.players[p],p);rosterKey=rKey;react=[{}, {}, {}, {}]}
  let info={phase:s.phase,turn:s.turn,last:s.last?{...s.last}:null,log:s.log[0],melds:s.players.map(p=>p.melds.map(m=>m.tiles.length).join(',')),flowers:s.players.map(p=>p.flowers.length),result:s.result?{...s.result}:null,round:s.round,handNo:s.handNo};
  if(prev&&prev.phase!=='result'){
   if(info.phase==='claim'&&info.last&&!info.last.rob&&(!prev.last||prev.log!==info.log))reaction(info.last.p,'playing',850);
   if(info.phase==='discard'&&(prev.phase!=='discard'||info.turn!==prev.turn))reaction(info.turn,'drawing',750);
   for(let p=0;p<4;p++){if(info.melds[p]!==prev.melds[p]||info.flowers[p]>prev.flowers[p])reaction(p,'happy',2200)}
   if(prev.last&&!s.last&&info.melds.some((m,i)=>i!==prev.last.p&&m!==prev.melds[i]))reaction(prev.last.p,'grumpy',2200);
   if(info.phase==='claim'&&info.last?.rob&&prev.phase!=='claim')reaction(info.last.p,'happy');
  }
  if(s.phase==='result'&&s.result?.winner!==null&&s.result?.winner!==undefined){for(let p=0;p<4;p++)reaction(p,p===s.result.winner?'happy':p===s.result.discarder?'angry':s.result.score?.fan>=7?'surprised':'grumpy',99999)}
  else if(s.phase==='result')for(let p=0;p<4;p++)reaction(p,'grumpy',99999);
  else if(prev?.phase==='result'&&s.phase!=='result')react=[{}, {}, {}, {}];
  prev=info;
  let key=s.wall.length+'|'+s.players.map((p,i)=>[i===0?p.hand.join(','):p.hand.length,p.river.join(','),p.melds.map(m=>m.type+':'+m.tiles.join(',')).join('/'),p.flowers.join(',')].join(';')).join('|')+'|'+s.last?.p+':'+s.last?.t+':'+s.last?.rob+'|'+s.turn+':'+s.drawn+':'+sel;
  if(tableKey!==key){clearGroup(tiles);const table=layoutTable(tiles,s,sel);worldRack=table.userData.humanRack;worldRiverTiles=table.userData.riverTiles;tableKey=key}
  const latest=host.querySelector('.stage-last'),last=s.last||s.uiLast;if(last){latest.hidden=false;let image=latest.querySelector('img');let t=last.t;image.src=tileURL(t);image.alt=tileName(t);latest.querySelector('strong').textContent=who(s.players[last.p])+' '+(last.rob?meld('added'):tr('出牌','discard'));latest.querySelector('small').textContent=tileName(t)}else latest.hidden=true;
 }
 const point=new THREE.Vector3();let lastLabels=['','','',''];
 function loop(now){if(!active)return;frame=requestAnimationFrame(loop);if(!state||document.hidden||now-lastFrame<(compact?39:31))return;lastFrame=now;let t=now/1000;
  for(let p=0;p<4;p++){let fig=figures[p];if(!fig)continue;let mood=react[p].until>now?react[p].mood:(state.phase==='discard'&&state.turn===p?'thinking':'calm');animateCharacter(fig,mood,t,reduced);let label=labels[p];let pl=state.players[p];let sig=pl.short+':'+mood+':'+pl.score+':'+state.dealer+':'+state.phase+':'+state.turn;
   if(sig!==lastLabels[p]){label.querySelector('b').textContent=wind((p-state.dealer+4)%4)+' · '+(p===0?tr('你','You'):name(pl))+(state.dealer===p?tr(' 莊',' Dealer'):'');label.querySelector('span').textContent=tr(...moods[mood]);label.dataset.mood=mood;label.classList.toggle('active',state.turn===p&&state.phase==='discard');lastLabels[p]=sig}
   point.set(fig.root.position.x,fig.labelHeight,fig.root.position.z).project(camera);const padX=Math.max(4,(label.offsetWidth/2+5)/Math.max(host.clientWidth,1)*100),padY=Math.max(5,(label.offsetHeight+5)/Math.max(host.clientHeight,1)*100);const px=Math.max(padX,Math.min(100-padX,(point.x*.5+.5)*100)),py=Math.max(padY,Math.min(95,(-point.y*.5+.5)*100));label.style.left=px+'%';label.style.top=py+'%';
  }
  renderer.render(scene,camera)
 }
 frame=requestAnimationFrame(loop);
 const ray=new THREE.Raycaster(),pointer=new THREE.Vector2();
 canvas.addEventListener('click',event=>{
  if(!state)return;let r=canvas.getBoundingClientRect();if(!r.width||!r.height)return;
  pointer.set((event.clientX-r.left)/r.width*2-1,-(event.clientY-r.top)/r.height*2+1);ray.setFromCamera(pointer,camera);
  let human=worldRack&&state.turn===0&&state.phase==='discard';
  const candidates=[...(human?worldRack.children:[]),...worldRiverTiles];
  let hit=ray.intersectObjects(candidates,true)[0],target=hit?.object;
  while(target&&target.userData.handIndex===undefined&&target.userData.riverSeat===undefined)target=target.parent;
  if(target?.userData.handIndex!==undefined&&human)onSelect?.(target.userData.handIndex);
  else if(target?.userData.riverSeat!==undefined)onRiver?.(target.userData.riverSeat,target.userData.riverIndex);
 });
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();active=false;cancelAnimationFrame(frame);resize.disconnect();host.closest('.scene')?.classList.remove('is-3d');host.hidden=true;onUnavailable?.()});
 return {update,changeMode,setViewport,react:reaction,get mood(){return react},dispose(){active=false;cancelAnimationFrame(frame);resize.disconnect();clearGroup(tiles);clearGroup(models);renderer.dispose()}}
}
