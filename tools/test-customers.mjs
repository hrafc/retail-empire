import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {makeNavigator} from '../js/pathfinding.js';
import {eq} from '../js/products.js';
const src=readFileSync(new URL('../js/main.js',import.meta.url),'utf8');
const code=src.slice(src.indexOf('function frontPoint('),src.indexOf('function openCheckout()'));
const run=new Function('makeNavigator','eq','layout','staff',`
let seed=123456;Math.random=()=>{seed=(1664525*seed+1013904223)>>>0;return seed/4294967296};
let customers=[],queue=[],checkout=null,spawnTimer=0,settings={npc:8},screen='play',id=0,sales=0,units=0,minGap=Infinity,maxShelf=0,maxQueue=0;
let state={width:10,depth:12,fixtures:layout.map((f,i)=>({...f,id:'f'+i,rows:[{id:0,qty:500,cap:500},{id:1,qty:500,cap:500}]})),boxes:[],time:480,open:true,reputation:3.5,staff:staff?['Cashier']:[]};let nav=makeNavigator(state,eq);
let world={makeHuman:()=>({position:{set(){}},rotation:{y:0},limbs:[{rotation:{x:0}},{rotation:{x:0}},{rotation:{x:0}},{rotation:{x:0}}]}),basket(){},updateBasket(){},refreshFurniture(){},refreshBoxes(){},updateBelt(){},actorRoot:{remove(){}}};
let nextId=()=>String(++id),price=()=>1.5,wholesale=()=>1,clamp=(n,a,b)=>Math.max(a,Math.min(b,n)),round=n=>Math.round(n*100)/100,toast=()=>{};
function scan(){checkout.scanned++}function completePayment(){let c=checkout.customer;c.paid=true;sales++;units+=c.items.length;queue=queue.filter(q=>q!==c);checkout=null;leave(c);assignQueue()}
${code}
for(let i=0;i<18000;i++){updateCustomers(.05,i*50);if(!staff&&checkout&&i%1200===1199){checkout.scanned=checkout.customer.items.length;completePayment()}for(let j=0;j<customers.length;j++)for(let k=j+1;k<customers.length;k++)minGap=Math.min(minGap,Math.hypot(customers[j].x-customers[k].x,customers[j].z-customers[k].z));for(let f of state.fixtures)maxShelf=Math.max(maxShelf,customers.filter(c=>c.target?.fixture===f.id&&['shop','browse'].includes(c.phase)).length);maxQueue=Math.max(maxQueue,queue.length)}
return {sales,units,minGap,maxShelf,maxQueue,remaining:customers.map(c=>({phase:c.phase,x:c.x,z:c.z,blocked:c.blockedTime})),stock:state.fixtures.reduce((a,f)=>a+f.rows.reduce((b,r)=>b+r.qty,0),0),unpaid:customers.filter(c=>!c.paid).reduce((a,c)=>a+c.items.length,0),boxes:state.boxes.reduce((a,b)=>a+b.qty,0)};
`);
for(let layout of [[{kind:'standard',x:-3,z:-3,rot:0}],[{kind:'standard',x:-3,z:-3,rot:0},{kind:'standard',x:0,z:-3,rot:0}],[{kind:'standard',x:0,z:-4,rot:2},{kind:'standard',x:-3,z:-2,rot:1}]])for(let staff of [true,false]){let result=run(makeNavigator,eq,layout,staff);console.log(JSON.stringify({layout,staff,...result}));assert(result.sales>=3,'Sales stalled');assert(result.minGap>=.609,'Customers overlap');assert(result.maxShelf<=1,'Shelf reservation violated');assert.equal(result.stock+result.units+result.unpaid+result.boxes,layout.length*1000,'Inventory lost');}
