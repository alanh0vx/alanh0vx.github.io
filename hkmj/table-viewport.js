// Camera-only state shared by the WebGL table and the accessible 2D fallback.
// x/y are screen-relative translation fractions, independent of aspect ratio.
export const MIN_ZOOM=1,MAX_ZOOM=3;
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
export function normalizeViewport(v={}){
 const z=clamp(Number.isFinite(v.zoom)?v.zoom:1,MIN_ZOOM,MAX_ZOOM),limit=(z-1)/2;
 if(!limit)return {zoom:1,x:0,y:0};
 return {zoom:z,x:clamp(Number.isFinite(v.x)?v.x:0,-limit,limit),y:clamp(Number.isFinite(v.y)?v.y:0,-limit,limit)};
}
export function zoomAt(v,zoom,anchor={x:0,y:0},destination=anchor){
 v=normalizeViewport(v);const z=clamp(zoom,MIN_ZOOM,MAX_ZOOM),ratio=z/v.zoom;
 return normalizeViewport({zoom:z,x:destination.x-(anchor.x-v.x)*ratio,y:destination.y-(anchor.y-v.y)*ratio});
}
export function panBy(v,x,y){return normalizeViewport({...v,x:v.x+x,y:v.y+y})}
export function zoomStep(v,direction){const z=v.zoom,step=.5;let next=direction>0?(Math.floor((z+.0001)/step)+1)*step:(Math.ceil((z-.0001)/step)-1)*step;return zoomAt(v,next)}

export function installTableGestures(surface,getView,setView){
 const pointers=new Map();let start=null,gesture=false,suppressUntil=0;
 const controls=e=>!!e.target?.closest?.('.table-view-controls');
 const geometry=()=>surface.getBoundingClientRect();
 const point=(p,r)=>({x:(p.x-r.left)/Math.max(1,r.width)-.5,y:(p.y-r.top)/Math.max(1,r.height)-.5});
 const current=()=>Array.from(pointers.values());
 const midpoint=(a,b)=>({x:(a.x+b.x)/2,y:(a.y+b.y)/2});
 const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
 const baseline=()=>{let p=current();if(!p.length){start=null;return}start={view:getView(),points:p.map(x=>({...x})),rect:geometry()};};
 const capture=id=>{try{surface.setPointerCapture?.(id)}catch{}};
 function down(e){
  if(controls(e)||e.button>0)return;
  if(!pointers.size){gesture=false;suppressUntil=0}
  pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(pointers.size>=2){gesture=true;for(const id of pointers.keys())capture(id)}
  baseline();
 }
 function move(e){
  if(!pointers.has(e.pointerId)||!start)return;
  pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
  let p=current(),b=start.points,r=start.rect;
  if(p.length>=2&&b.length>=2){
   gesture=true;const a=point(midpoint(b[0],b[1]),r),dest=point(midpoint(p[0],p[1]),r),initial=Math.max(8,distance(b[0],b[1]));
   setView(zoomAt(start.view,start.view.zoom*distance(p[0],p[1])/initial,a,dest));e.preventDefault();
  }else if(p.length===1&&b.length===1&&start.view.zoom>1){
   const dx=p[0].x-b[0].x,dy=p[0].y-b[0].y;
   if(!gesture&&Math.hypot(dx,dy)<7)return;
   gesture=true;capture(e.pointerId);setView(panBy(start.view,dx/Math.max(1,r.width),dy/Math.max(1,r.height)));e.preventDefault();
  }
 }
 function end(e){
  if(!pointers.has(e.pointerId))return;
  pointers.delete(e.pointerId);
  if(gesture)suppressUntil=Date.now()+450;
  baseline();
 }
 surface.addEventListener('pointerdown',down);
 surface.addEventListener('pointermove',move,{passive:false});
 surface.addEventListener('pointerup',end);
 surface.addEventListener('pointercancel',end);
 surface.addEventListener('lostpointercapture',e=>{if(e.target===surface)end(e)});
 surface.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse'&&!gesture&&!surface.hasPointerCapture?.(e.pointerId))end(e)});
 surface.addEventListener('click',e=>{if(!controls(e)&&Date.now()<suppressUntil){e.preventDefault();e.stopImmediatePropagation()}},true);
 surface.addEventListener('wheel',e=>{
  if(controls(e))return;
  const r=geometry();if(!r.width||!r.height)return;
  e.preventDefault();const delta=e.deltaY*(e.deltaMode===1?18:e.deltaMode===2?Math.max(1,r.height):1);
  setView(zoomAt(getView(),getView().zoom*Math.exp(-clamp(delta,-500,500)*.002),point({x:e.clientX,y:e.clientY},r)));
 },{passive:false});
}
