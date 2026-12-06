// A* on a half-metre occupancy grid. Validate segments as well as cells.
export function bounds(f,e){return {x:f.x,z:f.z,w:f.rot%2?e.d:e.w,d:f.rot%2?e.w:e.d}}
export function overlap(a,b,pad=0){return Math.abs(a.x-b.x)<(a.w+b.w)/2+pad&&Math.abs(a.z-b.z)<(a.d+b.d)/2+pad}
export const orderDesk={x:3.65,z:4.08,w:1.55,d:.66};
export function storageWalls(state){let W=state.width,back=5-state.depth,sx=W/2-2.5,sz=back+2.65;return [{x:sx,z:back+1.325,w:.10,d:2.65},{x:W/2-.41,z:sz,w:.82,d:.10},{x:sx+.275,z:sz,w:.55,d:.10}]};
export function makeNavigator(state,equipment){
 const step=.5,W=state.width,D=state.depth,back=5-D;
 let obstacles=[{x:-3.55,z:2.1,w:2.25,d:.85},orderDesk,...storageWalls(state),...state.fixtures.map(f=>bounds(f,equipment(f.kind)))];
 function blocked(x,z,r=.22){if(x<-W/2+r||x>W/2-r||z<back+r||z>9.15)return true;if(Math.abs(z-5)<r+.13&&Math.abs(x)>1.05-r)return true;return obstacles.some(a=>Math.abs(x-a.x)<a.w/2+r&&Math.abs(z-a.z)<a.d/2+r)}
 function route(x,z,tx,tz,avoid=[]){
  const radius=.23, gap=.65, key=(a,b)=>a+','+b;
  const occupied=(X,Z)=>avoid.some(q=>Math.hypot(X-q.x,Z-q.z)<gap);
  const solid=(X,Z)=>blocked(X,Z,radius)||occupied(X,Z);
  function segment(ax,az,bx,bz,escape=false){let count=Math.max(1,Math.ceil(Math.hypot(bx-ax,bz-az)/.10));for(let i=1;i<=count;i++){let t=i/count,X=ax+(bx-ax)*t,Z=az+(bz-az)*t;if(blocked(X,Z,radius))return false;if(avoid.some(q=>{let d=Math.hypot(X-q.x,Z-q.z);return d<gap&&(!escape||d<=Math.hypot(ax-q.x,az-q.z)+.001)}))return false}return true}
  if(blocked(tx,tz,radius)||occupied(tx,tz))return [];
  if(segment(x,z,tx,tz,true))return [{x:tx,z:tz}];
  function nearest(X,Z,start){let a=Math.round(X/step),b=Math.round(Z/step),best=null,dist=Infinity;for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++){let xx=(a+i)*step,zz=(b+j)*step,d=Math.hypot(xx-X,zz-Z);if(d>=dist||solid(xx,zz))continue;if(start?segment(X,Z,xx,zz,true):segment(xx,zz,X,Z)){best=[a+i,b+j];dist=d}}return best}
  let start=nearest(x,z,true),end=nearest(tx,tz,false);if(!start||!end)return [];
  let sk=key(...start),ek=key(...end),open=[{a:start[0],b:start[1],g:0,f:0}],cost=new Map([[sk,0]]),parents=new Map;let max=12000;
  while(open.length&&max--){open.sort((a,b)=>b.f-a.f);let n=open.pop(),k=key(n.a,n.b);if(n.g!==cost.get(k))continue;
   if(k===ek){let path=[{x:tx,z:tz}];while(k!==sk){let [a,b]=k.split(',').map(Number);path.unshift({x:a*step,z:b*step});k=parents.get(k)}path.unshift({x:start[0]*step,z:start[1]*step});let smooth=[],ax=x,az=z,i=0;while(i<path.length){let j=path.length-1;while(j>i&&!segment(ax,az,path[j].x,path[j].z,i===0))j--;let p=path[j];smooth.push(p);ax=p.x;az=p.z;i=j+1}return smooth}
   for(let [da,db] of [[1,0],[-1,0],[0,1],[0,-1]]){let a=n.a+da,b=n.b+db;if(solid(a*step,b*step)||!segment(n.a*step,n.b*step,a*step,b*step))continue;let kk=key(a,b),g=n.g+1;if(g>=(cost.get(kk)??Infinity))continue;cost.set(kk,g);parents.set(kk,k);open.push({a,b,g,f:g+Math.abs(a-end[0])+Math.abs(b-end[1])})}
  }return [];
 }
 return {blocked,route,obstacles};
}
