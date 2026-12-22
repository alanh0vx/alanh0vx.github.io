// One source of truth for the full Hong Kong set: DOM art, table textures and reference guide.
// Positions in a 100×140 face, hand-defined (never generic auto-flow grids).
export const INK={blue:'#244f83',green:'#23734d',red:'#c13e36',dark:'#26393a'};
const B='blue',G='green',R='red';
export const DOT_LAYOUTS=[
 null,[[50,70,G,35]],
 [[50,39,G,23],[50,101,B,23]],
 [[26,30,G,17],[50,70,R,17],[74,110,B,17]],
 [[29,38,B,18],[71,38,G,18],[29,102,G,18],[71,102,B,18]],
 [[28,32,B,16],[72,32,G,16],[50,70,R,16],[28,108,G,16],[72,108,B,16]],
 [[28,28,G,16],[72,28,G,16],[28,70,R,16],[72,70,R,16],[28,112,R,16],[72,112,R,16]],
 [[20,20,G,12],[50,31,G,12],[80,42,G,12],[30,78,R,16],[70,78,R,16],[30,116,R,16],[70,116,R,16]],
 [[29,18,B,13],[71,18,B,13],[29,53,B,13],[71,53,B,13],[29,87,B,13],[71,87,B,13],[29,122,B,13],[71,122,B,13]],
 [[20,27,G,12],[50,27,G,12],[80,27,G,12],[20,70,R,12],[50,70,R,12],[80,70,R,12],[20,113,B,12],[50,113,B,12],[80,113,B,12]]
];
// [x,y,colour,halfLength,rotationDegrees] — 1索 is the traditional decorative bird.
export const BAMBOO_LAYOUTS=[
 null,[],
 [[50,37,G,24,0],[50,103,G,24,0]],
 [[50,29,G,22,0],[29,102,G,22,0],[71,102,G,22,0]],
 [[29,38,G,24,0],[71,38,G,24,0],[29,102,G,24,0],[71,102,G,24,0]],
 [[28,35,G,20,0],[72,35,G,20,0],[50,70,R,19,0],[28,105,G,20,0],[72,105,G,20,0]],
 [[20,38,G,23,0],[50,38,G,23,0],[80,38,G,23,0],[20,102,G,23,0],[50,102,G,23,0],[80,102,G,23,0]],
 [[50,20,R,15,0],[20,65,G,17,0],[50,65,G,17,0],[80,65,G,17,0],[20,113,G,17,0],[50,113,G,17,0],[80,113,G,17,0]],
 [[21,36,G,22,-25],[40,36,G,22,25],[60,36,G,22,-25],[79,36,G,22,25],[21,104,G,22,25],[40,104,G,22,-25],[60,104,G,22,25],[79,104,G,22,-25]],
 [[20,26,G,17,0],[50,26,R,17,0],[80,26,G,17,0],[20,70,G,17,0],[50,70,R,17,0],[80,70,G,17,0],[20,114,G,17,0],[50,114,R,17,0],[80,114,G,17,0]]
];
export const GLYPHS=['一','二','三','四','伍','六','七','八','九'];
const HONORS=['東','南','西','北','中','發','白'];
const FLOWERS=['梅','蘭','菊','竹','春','夏','秋','冬'];
export const TILE_LABELS=[...GLYPHS.map(n=>n+'萬'),...GLYPHS.map(n=>(n==='伍'?'五':n)+'筒'),...GLYPHS.map(n=>(n==='伍'?'五':n)+'索'),...HONORS,...FLOWERS];
export const EN_LABELS=[...Array.from({length:9},(_,i)=>i+1+' Characters'),...Array.from({length:9},(_,i)=>i+1+' Circles'),...Array.from({length:9},(_,i)=>i+1+' Bamboo'),'East','South','West','North','Red dragon','Green dragon','White dragon','Plum','Orchid','Chrysanthemum','Bamboo flower','Spring','Summer','Autumn','Winter'];
export function tileLayout(t){if(!Number.isInteger(t)||t<0||t>41)throw Error('Invalid tile index');return t<9?{kind:'wan',glyph:GLYPHS[t]}:t<18?{kind:'dots',n:t-8,marks:DOT_LAYOUTS[t-8]}:t<27?{kind:t===18?'bird':'bamboo',n:t-17,marks:BAMBOO_LAYOUTS[t-17]}:t<34?{kind:'honor',glyph:HONORS[t-27]}:{kind:'flower',glyph:FLOWERS[t-34],n:(t-34)%4+1,season:t>=38}}
const canvases=new Map(),urls=new Map();
function ellipse(ctx,x,y,rx,ry,color,rot=0){ctx.beginPath();ctx.ellipse(x,y,rx,ry,rot,0,Math.PI*2);ctx.fillStyle=color;ctx.fill()}
function line(ctx,coords,color,w=2){ctx.beginPath();ctx.moveTo(...coords[0]);for(let p of coords.slice(1))ctx.lineTo(...p);ctx.strokeStyle=color;ctx.lineWidth=w;ctx.lineCap='round';ctx.lineJoin='round';ctx.stroke()}
function ring(ctx,x,y,r,color){ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.lineWidth=Math.max(1.8,r*.12);ctx.strokeStyle=color;ctx.stroke();ctx.beginPath();ctx.arc(x,y,r*.68,0,Math.PI*2);ctx.lineWidth=Math.max(1.4,r*.11);ctx.stroke();ctx.beginPath();ctx.arc(x,y,r*.29,0,Math.PI*2);ctx.fillStyle=color;ctx.fill();for(let i=0;i<8;i++){let a=i*Math.PI/4;ellipse(ctx,x+Math.cos(a)*r*.48,y+Math.sin(a)*r*.48,r*.055,r*.055,color)}}
function oneDot(ctx){ring(ctx,50,70,37,INK.green);ring(ctx,50,70,26,INK.blue);ring(ctx,50,70,13,INK.red);for(let i=0;i<12;i++){let a=i*Math.PI/6;ellipse(ctx,50+Math.cos(a)*31,70+Math.sin(a)*31,2,2,INK.green)}}
function bamboo(ctx,x,y,color,h,angle){ctx.save();ctx.translate(x,y);ctx.rotate(angle*Math.PI/180);let c=INK[color],r=h>=20?5.1:4.4;ctx.lineCap='round';ctx.lineJoin='round';ctx.strokeStyle=c;ctx.lineWidth=r*2;ctx.beginPath();ctx.moveTo(0,-h+4);ctx.lineTo(0,h-4);ctx.stroke();
 ctx.strokeStyle='#fff7df';ctx.lineWidth=1.3;ctx.beginPath();ctx.moveTo(-1.5,-h+5);ctx.lineTo(-1.5,h-5);ctx.stroke();for(let k of [-.63,0,.63]){let py=k*h;line(ctx,[[-r-1,py+1],[r+1,py-1]],c,3.1);line(ctx,[[-r+1,py+2],[r-1,py+1]],'#f8eac4',1)}ctx.restore()}
function glyph(ctx,g,x,y,size,color){ctx.font=`bold ${size}px "Noto Serif CJK TC","Noto Serif TC","PingFang TC","Microsoft JhengHei","KaiTi","Songti TC",serif`;ctx.fillStyle=color;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(g,x,y,90)}
function bird(ctx){
 // A stylised green and blue rooster (幺雞), rather than an emoji or a bamboo stick.
 const c=INK.green,d=INK.blue,r=INK.red;
 ctx.lineCap='round';ctx.lineJoin='round';
 for(let j=0;j<3;j++){ctx.beginPath();ctx.moveTo(50,80);ctx.bezierCurveTo(17-j*4,76,6+j*5,29+j*5,22+j*7,18+j*8);ctx.bezierCurveTo(29+j*4,46+j*7,41,49,48,67);ctx.fillStyle=j===1?d:c;ctx.fill();ctx.strokeStyle='#f1e9c9';ctx.lineWidth=1.1;ctx.stroke()}
 ellipse(ctx,52,78,24,29,c,-.4);ellipse(ctx,57,79,14,19,d,-.55);ellipse(ctx,66,49,14,18,c,.25);
 ctx.beginPath();ctx.moveTo(66,34);ctx.lineTo(62,21);ctx.lineTo(69,26);ctx.lineTo(75,20);ctx.lineTo(79,32);ctx.closePath();ctx.fillStyle=r;ctx.fill();
 ctx.beginPath();ctx.moveTo(77,46);ctx.lineTo(91,51);ctx.lineTo(78,55);ctx.closePath();ctx.fillStyle='#ce8b3f';ctx.fill();
 ellipse(ctx,71,43,4.1,4.1,'#f8efcf');ellipse(ctx,72,43,2.3,2.3,INK.dark);ellipse(ctx,78,58,4,6,r);
 for(let i=0;i<3;i++)line(ctx,[[45+i*5,78-i*4],[55+i*4,90-i*4]],'#e5e6be',1.7);
 line(ctx,[[48,102],[45,118],[36,121]],r,3);line(ctx,[[61,103],[67,116],[77,119]],r,3);line(ctx,[[45,118],[48,124]],r,2);line(ctx,[[67,116],[64,124]],r,2)
}
function flower(ctx,t){let j=t-34,n=j%4+1,season=j>=4;glyph(ctx,String(n),13,15,20,INK.blue);glyph(ctx,FLOWERS[j],74,18,29,INK.red);
 let petals=[5,5,12,4,5,8,8,5][j],fy=68,fx=51;
 line(ctx,[[50,127],[48,100],[51,79],[fx,fy]],INK.green,3);
 for(let k=0;k<3;k++){let y=111-k*12,side=k%2===0?-1:1;ctx.beginPath();ctx.moveTo(50,y+5);ctx.quadraticCurveTo(50+side*36,y-18,50+side*29,y-22);ctx.quadraticCurveTo(50+side*15,y-15,50,y+5);ctx.fillStyle='#3a8a58';ctx.fill();line(ctx,[[50,y+5],[50+side*26,y-19]],INK.green,1.4)}
 if(j===3){for(let k=0;k<5;k++){line(ctx,[[40+k*5,126],[36+k*5,42+(k%2)*8]],INK.green,3);line(ctx,[[40+k*5,70],[26+k*5,55]],INK.green,2);line(ctx,[[39+k*5,87],[58+k*5,75]],INK.green,2)}}else{let col=season?['#c7555a','#d65d43','#b37d32','#8f5369'][n-1]:['#d0404a','#9d70a6','#d5a43c','#6d9d55'][n-1];for(let k=0;k<petals;k++){let a=k*Math.PI*2/petals;ellipse(ctx,fx+Math.cos(a)*15,fy+Math.sin(a)*15,j===2?7:11,j===2?14:17,col,a+Math.PI/2);ellipse(ctx,fx+Math.cos(a)*12,fy+Math.sin(a)*12,3,7,'#f5dcc1',a+Math.PI/2)}ellipse(ctx,fx,fy,9,9,'#d9a347');ellipse(ctx,fx,fy,4,4,INK.red)}
}
export function drawTileFace(ctx,t,w=ctx.canvas.width,h=ctx.canvas.height){
 let spec=tileLayout(t);ctx.save();ctx.clearRect(0,0,w,h);ctx.scale(w/100,h/140);
 let grad=ctx.createLinearGradient(0,0,100,140);grad.addColorStop(0,'#fffdf3');grad.addColorStop(.65,'#fffaf0');grad.addColorStop(1,'#f1e9ce');ctx.fillStyle=grad;ctx.fillRect(0,0,100,140);
 if(spec.kind==='wan'){glyph(ctx,spec.glyph,50,39,55,INK.blue);glyph(ctx,'萬',50,102,59,INK.red)}
 else if(spec.kind==='dots'){if(spec.n===1)oneDot(ctx);else for(let [x,y,c,r] of spec.marks)ring(ctx,x,y,r,INK[c])}
 else if(spec.kind==='bird')bird(ctx);
 else if(spec.kind==='bamboo')for(let [x,y,c,h,rot] of spec.marks)bamboo(ctx,x,y,c,h,rot)
 else if(spec.kind==='flower')flower(ctx,t);
 else if(t===33){ctx.strokeStyle=INK.blue;ctx.lineWidth=4;ctx.beginPath();ctx.roundRect(21,18,58,104,3);ctx.stroke();ctx.strokeStyle='#2c7374';ctx.lineWidth=2;ctx.strokeRect(28,25,44,90);for(let [x,y,dx,dy] of [[28,25,1,1],[72,25,-1,1],[28,115,1,-1],[72,115,-1,-1]])line(ctx,[[x,y+dy*14],[x+dx*14,y]],INK.blue,2.5)}
 else glyph(ctx,spec.glyph,50,70,79,t===31?INK.red:t===32?INK.green:INK.blue);
 ctx.restore()
}
export function faceCanvas(t){if(!canvases.has(t)){let c=document.createElement('canvas');c.width=200;c.height=280;drawTileFace(c.getContext('2d'),t);canvases.set(t,c)}return canvases.get(t)}
export function tileURL(t){if(!urls.has(t))urls.set(t,faceCanvas(t).toDataURL('image/png'));return urls.get(t)}
