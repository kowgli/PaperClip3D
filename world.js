import {createSurvey,surveyLabel} from './survey.js';
import {createEmpire} from './empire.js';
import {installHoldControls} from './hold.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import * as T from 'three';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
const $=id=>document.getElementById(id), G=window;
$('port').append($('topDiv'),$('leftColumn'),$('middleColumn'));
$('starboard').prepend($('businessDiv')); $('starboard').append($('rightColumn'));
const make=$('btnMakePaperclip');$('topDiv').append(make);make.prepend(document.querySelector('header svg').cloneNode(true));
$('log').append($('consoleDiv'));
$('log').onclick=()=>$('log').classList.toggle('expanded');
$('btnLowerPrice').title='Lower price';$('btnRaisePrice').title='Raise price';
// A topic only exists in the manual while the matching control is available.
const visible=id=>$('cover').style.display==='none'&&Boolean($(id)?.getClientRects().length);
const topics=[
 ['btnMakePaperclip','Making paperclips','Click Make Paperclip or press Space when no control is focused. Each clip uses one inch of wire.'],
 ['businessDiv','Prices and demand','Customers buy automatically. If inventory builds up, lower the price. If you keep selling out, raise it a cent at a time. Demand measures interest, not guaranteed sales. Marketing increases demand. The billboard shows your advertised price and campaign level. Cartons show unsold inventory; departing vans represent sales.'],
 ['manufacturingDiv','Wire supply','Watch wire usage and keep enough cash for a refill. Prices fluctuate, so buy early when the cost is low. The copper spool shrinks as wire runs out. A red beacon means the line has stopped.'],
 ['autoClipperDiv','AutoClippers','The first machines install robotic arms. Additional machines expand the control banks. Each machine makes clips automatically and consumes wire. Add capacity when sales keep up with production.'],
 ['megaClipperDiv','MegaClippers','Compare the cost per clip per second against ordinary machines. Check wire reserves before expanding.'],
 ['wireBuyerDiv','WireBuyer','Switch on automatic restocking to buy wire as supplies run out. You still need enough cash.'],
 ['compDiv','Computing','Memory increases the operations limit. Processors fill it faster. Check the cost of the work you want to do before allocating resources.'],
 ['trustDiv','Trust','Production milestones grant trust. Assign available points to processors or memory.'],
 ['projectsDiv','Projects','Each project lists its requirements. Dimmed entries need more resources. Check the cost before spending on another project.'],
 ['creativityDiv','Creativity','Once creativity generation is active, let operations reach capacity and leave them there to build creativity.'],
 ['qComputing','Quantum computing','Dark chips indicate positive amplitude. Click Compute when most are dark. Poor timing can reduce operations. Above memory capacity, each successful click adds a smaller bonus. Time your clicks before the chips fade. The readout shows the actual change. Slowing the game does not slow the chips.'],
 ['investmentEngine','Investments','Deposit spare funds and withdraw available cash when needed. Higher risk means larger swings. Keep operating cash in reserve.'],
 ['strategyEngine','Tournaments','Spend operations to run tournaments and earn Yomi. Compare scores and change strategies between runs.'],
 ['tothDiv','Unused clips','Check your unused clips before building. They are the budget available for purchases.'],
 ['powerDiv','Power','Match production to consumption. Solar farms supply power and batteries store surplus. The illuminated ring shows battery charge.'],
 ['harvesterDiv','Harvesting','Gold particles represent harvesters collecting available matter. Add more when acquired matter runs low.'],
 ['wireDroneDiv','Wire production','Green particles represent wire drones turning acquired matter into wire. Add more if matter accumulates while wire runs low.'],
 ['factoryDiv','Factories','Factories consume wire. If wire accumulates, expand production. Disassemble to recover the investment.'],
 ['swarmSliderDiv','Swarm allocation','Favor Work for throughput or Think to earn gifts. Watch status and adjust if productivity falls.'],
 ['probeDesignDiv','Probe design','The swarm spreads from the center in red. Blue stars are still unexplored. Early distances are magnified; the percentage shows actual coverage. Assign trust before launching. Start with replication and hazard protection, then devote points to speed and exploration. Reassign points to keep production supplied.'],
 ['increaseProbeTrustDiv','Probe trust','Spend Yomi to increase the points available for design.'],
 ['combatButtonDiv','Combat','Allocate points to combat if losses to drifters exceed replacements.'],
 ['increaseMaxTrustDiv','Maximum trust','Use honor to raise the limit on probe trust.']
];
let lastTopics='';
function updateManual(){
 const active=topics.filter(([id])=>visible(id)&&(id!=='creativityDiv'||G.creativityOn));
 const key=active.map(row=>row[0]).join(',');if(key===lastTopics)return;
 const previous=$('topics').querySelector('details[open]')?.dataset.control;
 $('topics').replaceChildren(...active.map(([id,title,body],i)=>{
  const item=document.createElement('details'),summary=document.createElement('summary'),p=document.createElement('p');
  item.dataset.control=id;item.open=previous?previous===id:i===0;
  summary.textContent=title;p.textContent=body;item.append(summary,p);return item
 }));lastTopics=key;
}
$('guide').onclick=()=>{updateManual();document.querySelector('dialog').showModal()};
// Use the simulation's 100 ms ticks so throttled tabs never report a premature save.
const saveGame=G.save, countdown=$('saveCountdown'), message=$('saveMessage');
let noticeTimer;
function updateCountdown(){
 const seconds=Math.max(1,Math.ceil((250-G.saveTimer)/10));
 const text='Auto save in '+seconds+(seconds===1?' second':' seconds');
 if(countdown.textContent!==text)countdown.textContent=text;
}
function saveNotice(text){
 clearTimeout(noticeTimer);
 message.textContent=text;
 noticeTimer=setTimeout(()=>{updateCountdown();message.textContent=''},1000);
}
G.save=function(){
 const automatic=G.saveTimer>=250;
 try{saveGame()}catch(error){
  saveNotice('Save failed');console.error(error);return;
 }
 saveNotice(automatic?'Auto saved':'Saved');
};
$('saveNow').onclick=()=>G.save();
const clock=G.gameClock;
const rates=[.1,.2,.25,.5,.75,1,2,5,10,20,50,100];
let rateIndex=rates.indexOf(1), paused=false, resumeTrack=false;
const cancelHold=installHoldControls();
// Native Enter repeat would otherwise bypass the single-press rule.
$('btnQcompute').addEventListener('keydown',event=>{
 if(event.repeat && (event.key==='Enter'||event.key===' '))event.preventDefault();
});
function setRate(index,freeze=false){
 if(freeze)cancelHold();
 rateIndex=Math.max(0,Math.min(rates.length-1,index));
 paused=freeze;
 clock.speed=paused?0:rates[rateIndex];
 $('speed').textContent=clock.speed+'x';
 $('slower').disabled=paused||rateIndex===0;
 $('faster').disabled=paused||rateIndex===rates.length-1;
 $('pause').title=paused?'Resume':'Pause';
 $('pause').setAttribute('aria-label',$('pause').title);
 $('pauseIcon').setAttribute('d',paused?'M8 5l11 7-11 7z':'M9 6v12m6-12v12');
 document.body.classList.toggle('paused',paused);
 for(const id of ['port','starboard','world','page'])$(id).inert=paused;
 document.querySelector('footer').inert=paused;
 if(paused){
   drag=null;
   ac?.suspend();resumeTrack=!G.threnodyAudio.paused;G.threnodyAudio.pause();
 }else{
   if(ac?.state==='suspended')ac.resume();
   if(resumeTrack)G.threnodyAudio.play().catch(()=>{});
   resumeTrack=false;
 }
}
$('pause').onclick=()=>setRate(paused ? rates.indexOf(1) : rateIndex, !paused);
$('slower').onclick=()=>setRate(rateIndex-1);
$('faster').onclick=()=>setRate(rateIndex+1);
updateCountdown();
setInterval(()=>{
 if(paused)return;
 if(++G.saveTimer>=250){G.save();G.saveTimer=0}
 updateCountdown();
},100);
addEventListener('keydown',e=>{if(!paused&&e.code==='Space'&&e.target===document.body&&!document.querySelector('dialog').open&&make.offsetWidth){e.preventDefault();make.click()}});
let ac,muted=localStorage.getItem('up3dMute')==='1',pulse=0,stage=-1;
function soundState(){G.threnodyAudio.muted=muted;$('audioBtn').style.opacity=muted?.45:1;$('audioBtn').title=muted?'Enable sound':'Mute sound';$('audioBtn').setAttribute('aria-pressed',!muted)}soundState();
$('audioBtn').onclick=()=>{muted=!muted;localStorage.setItem('up3dMute',+muted);soundState()};
function note(f,d=.1,v=.04,delay=0,end=f){if(paused||!ac||muted)return;const at=ac.currentTime+delay,o=ac.createOscillator(),a=ac.createGain();o.type='sine';o.frequency.value=f;o.frequency.exponentialRampToValueAtTime(end,at+d);a.gain.setValueAtTime(.0001,at);a.gain.exponentialRampToValueAtTime(v,at+.005);a.gain.exponentialRampToValueAtTime(.0001,at+d);o.connect(a).connect(ac.destination);o.start(at);o.stop(at+d)}
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||muted||paused||b.closest("#speedBar"))return;ac??=new AudioContext();if(ac.state==='suspended')ac.resume();if(b===make){note(320,.09,.09,0,70);note(2310,.12,.032,.03,1750)}else{note(580);note(870,.16,.026,.06)}});
make.addEventListener('click',()=>pulse=1);
setInterval(()=>{if(paused||document.hidden||!ac||muted)return;const root=[110,82.41,73.42][stage];[1,1.5,2,3,4].forEach((k,i)=>note(k*root,4,.011,i*.42))},6500);
function dashboard(){const s=G.spaceFlag?2:G.humanFlag?0:1;
if(s!==stage){stage=s;document.body.dataset.stage=s;if(G.ticks>1)[220,330,440].forEach((f,i)=>note(f,.5,.04,i*.14))}
$('clips').classList.toggle('long',$('clips').textContent.length>11);
let condition='';
const running=G.clipmakerLevel>0||G.megaClipperLevel>0;
if(G.dismantle)condition='Paperclips';
else if(stage===0){
 const rate=G.clipmakerLevel*G.clipperBoost+500*G.megaClipperLevel*G.megaClipperBoost;
 const reserve=G.wire/Math.max(1,rate);
 condition=G.wire<1?'Stopped · out of wire':running&&reserve<30?'Wire left · '+Math.ceil(reserve)+'s':G.unsoldClips>Math.max(20,rate*15)?'Inventory building':G.megaClipperLevel?'Industrial production':G.clipmakerLevel?'Automated production':'Manual production';
}else if(stage===1){
 condition=G.powMod<1&&G.project127.flag?'Low power · '+Math.round(100*G.powMod)+'%':G.availableMatter<=0?'Matter depleted':G.factoryLevel&&G.wire<1?'Waiting for wire':G.factoryLevel?'Factories running':'Production';
}else condition=surveyLabel(G);
if($('zone').textContent!==condition)$('zone').textContent=condition;
if(document.querySelector('dialog').open)updateManual();
$('creativityDiv').hidden=!G.creativityOn;
const projects=G.projectsFlag&&visible('projectsDiv');
let task=['Make paperclips','Each clip uses one inch of wire. Customers buy automatically.',null];
if(G.dismantle)task=['Paperclips',projects?'Review the available projects.':'Check the system log.',null];
else if(stage===2&&visible('probeDesignDiv'))task=G.probeCount<1?['Probe design','Allocate trust before launch.',null]:['Exploration','Watch the population and adjust the design if losses grow.',G.foundMatter/G.totalMatter];
else if(stage===1)task=visible('powerDiv')?['Power supply','Compare power generation with consumption.',null]:['Production',projects?'Review the available projects.':'Check the system log.',null];
else if(G.wire<1)task=['Restock wire','Buy wire under Manufacturing.',G.funds/G.wireCost];
else if(G.unsoldClips>Math.max(20,15*(G.clipmakerLevel*G.clipperBoost+500*G.megaClipperLevel*G.megaClipperBoost)))task=['Stock accumulating','Lower the price or invest in marketing to increase demand.',null];
else if(G.compFlag&&visible('trustDiv'))task=['Trust','Next at '+G.nextTrust.toLocaleString()+' clips.',G.clips/G.nextTrust];
else if(G.autoClipperFlag&&!G.clipmakerLevel)task=['AutoClippers','Buy a machine under Manufacturing to make clips automatically.',G.funds/G.clipperCost];
else if(G.clips>0)task=G.unsoldClips>0?['Unsold inventory','Lower the price if inventory keeps growing.',null]:['Sold out','Try raising the price by one cent.',null];
const panel=$('objective');panel.querySelector('h3').textContent=task[0];panel.querySelector('small').textContent=task[1];panel.querySelector('.meter').hidden=task[2]===null;panel.querySelector('.meter div').style.width=Math.max(0,Math.min(100,task[2]*100))+'%';}
// Keep the original controls and listeners; only move their containers.
for(const button of document.querySelectorAll('aside button')){
 if(!button.children.length)button.textContent=button.textContent.trim();
}
for(const label of document.querySelectorAll('#probeDesignDiv .toolTip2')){
 const up=label.previousElementSibling,down=up.previousElementSibling;
 const row=document.createElement('div');row.className='pair';
 down.before(row);row.append(down,up,label);
}
const desktop=matchMedia('(min-width:901px)');
const rails=[$('port'),$('starboard')].map(rail=>{
 const stack=document.createElement('div');stack.className='stack';
 stack.append(...rail.children);rail.append(stack);return stack;
});
function arrange(){
 const target=desktop.matches?$('log').parentNode:$('middleColumn');
 if($('projectsDiv').parentNode!==target)target.insertBefore($('projectsDiv'),desktop.matches?$('log'):null);
 // Balance the columns as the operations console fills up.
 const busy=desktop.matches&&G.investmentEngineFlag&&G.strategyEngineFlag;
 const business=busy?rails[0]:rails[1];
 if($('businessDiv').parentNode!==business)business.insertBefore($('businessDiv'),busy?$('middleColumn'):$('objective'));
 document.body.classList.toggle('dense',!!(G.investmentEngineFlag||G.strategyEngineFlag||!G.humanFlag));
}
let fitRequest=0;
function requestFit(){
 if(fitRequest)return;
 fitRequest=requestAnimationFrame(()=>{
  fitRequest=0;
  for(const stack of rails){
   if(!desktop.matches){stack.style.zoom='';continue}
   const rail=stack.parentNode;
   const fits=()=>rail.scrollHeight<=rail.clientHeight+1;
   // Search the actual rendered layout, including wrapping and table widths.
   // Keep the scale stable across observer callbacks at the same viewport.
   rail.style.overflowY='hidden';
   stack.style.zoom=1;
   if(!fits()){
    let low=76,high=100;
    while(high-low>1){
     const mid=Math.floor((low+high)/2);
     stack.style.zoom=mid/100;
     if(fits())low=mid;else high=mid;
    }
    stack.style.zoom=low/100;
   }
   rail.style.overflowY='';
  }
 });
}
const resizePanels=new ResizeObserver(requestFit);
for(const stack of rails){resizePanels.observe(stack);resizePanels.observe(stack.parentNode)}
desktop.addEventListener('change',()=>{arrange();requestFit()});
arrange();dashboard();setInterval(()=>{arrange();dashboard()},400);
const canvas=$('world');let yaw=.49,tilt=.53,zoom=1,orbit=false,drag;
$('plus').onclick=()=>zoom=Math.min(2.3,zoom*1.14);$('minus').onclick=()=>zoom=Math.max(.55,zoom/1.14);
$('spin').onclick=()=>$('spin').classList.toggle('on',orbit=!orbit);
$('centerCam').onclick=()=>{yaw=.49;tilt=.53;zoom=1;if(orbit)$('spin').click()};
canvas.onpointerdown=e=>{drag=[e.clientX,e.clientY];canvas.setPointerCapture(e.pointerId)};
canvas.onpointerup=canvas.onpointercancel=()=>drag=null;
canvas.onpointermove=e=>{if(!drag)return;yaw-=(e.clientX-drag[0])*.008;tilt=T.MathUtils.clamp(tilt+(e.clientY-drag[1])*.006,.04,1.48);drag=[e.clientX,e.clientY]};

const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true});renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.04;renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap;
renderer.shadowMap.autoUpdate=false;
renderer.shadowMap.needsUpdate=true;
const scene=new T.Scene(),camera=new T.PerspectiveCamera(36,1,.1,180),pm=new T.PMREMGenerator(renderer);scene.environment=pm.fromScene(new RoomEnvironment(),.04).texture;scene.environmentIntensity=.53;pm.dispose();
const V=T.Vector3,pi=Math.PI,tau=pi*2;
function group(p,x=0,y=0,z=0){let a=new T.Group();p.add(a);a.position.set(x,y,z);return a}
function mat(color,metalness=.4,roughness=.38){return new T.MeshStandardMaterial({color,metalness,roughness})}
const steel=mat(0x92928d,.84,.32),chrome=mat(0xe9f7ff,1,.15),black=mat(0x1d1e1e),navy=mat(0x414342),white=mat(0xb9bab6),gold=mat(0xb4742f,.58),copper=mat(0xae6845,.88,.27),blue=mat(0x1e3144),glow=c=>new T.MeshBasicMaterial({color:c}),mint=glow(0x9bc3b2),hot=glow(0xd4a25b),red=glow(0xb54430);
const geo=new Map();function cached(key,fn){if(!geo.has(key))geo.set(key,fn());return geo.get(key)}
function mesh(p,g,m,x,y,z){let a=new T.Mesh(g,m);a.position.set(x,y,z);p.add(a);return a}
function box(p,m,x,y,z,w,h,d,r=0){let a=mesh(p,cached([w,h,d,r].join(),()=>r?new RoundedBoxGeometry(w,h,d,1,r):new T.BoxGeometry(w,h,d)),m,x,y,z);return a}
function cyl(p,m,x,y,z,r,h,n=r<.18?12:r<.45?24:40){return mesh(p,cached('c'+[r,h,n],()=>new T.CylinderGeometry(r,r,h,n)),m,x,y,z)}
function ring(p,m,x,y,z,r,w){let a=mesh(p,cached('r'+[r,w],()=>new T.TorusGeometry(r,w,w<.02?5:8,r<1?40:80)),m,x,y,z);a.rotation.x=pi/2;return a}
function ball(p,m,x,y,z,r){return mesh(p,cached('b'+r,()=>new T.SphereGeometry(r,r<.15?8:r<.5?16:40,r<.15?6:r<.5?12:28)),m,x,y,z)}
function tube(p,m,points,r){return mesh(p,new T.TubeGeometry(new T.CatmullRomCurve3(points.map(v=>new V(...v))),72,r,8),m,0,0,0)}
function clip(p,x,y,z,scale){let a=group(p,x,y,z),pts=[[-.49,0,.63]];for(let [cx,cz,r,sign] of [[0,-.7,.49,-1],[.085,.7,.405,1],[0,-.66,.32,-1]])for(let i=0;i<=20;i++)pts.push([cx+sign*r*Math.cos(pi*i/20),0,cz+sign*r*Math.sin(pi*i/20)]);pts.push([.32,0,.59]);tube(a,chrome,pts,.057);a.scale.setScalar(scale);return a}
scene.add(new T.HemisphereLight(0xfff8ed,0x353435,.55));for(let [x,y,z,c,i] of [[4,8,3,0xffeed6,2.55],[-4,3,-4,0xd1dfea,2.2]]){let l=new T.DirectionalLight(c,i);l.position.set(x,y,z);if(x>0){l.castShadow=true;l.shadow.mapSize.set(768,768);l.shadow.normalBias=.014;l.shadow.bias=-.0002;l.shadow.radius=3}scene.add(l)}
const stars=new T.BufferGeometry();stars.setAttribute('position',new T.Float32BufferAttribute(Array.from({length:6900},()=>Math.random()*100-50),3));const night=new T.Points(stars,new T.PointsMaterial({color:0xe3e7ee,size:.055,opacity:.7,transparent:true}));scene.add(night);
// Workshop: a tiled concrete floor with worn expansion joints, and machined metal.
function surface(brushed){
 const tile=document.createElement('canvas');tile.width=tile.height=512;
 const ctx=tile.getContext('2d'),pix=ctx.createImageData(512,512);
 for(let y=0;y<512;y++){
  const row=brushed?Math.random()*38:0;
  for(let x=0;x<512;x++){
   const i=(y*512+x)*4,v=brushed?198+row+18*Math.random():105+Math.random()*40+4*Math.cos(x/19+y/17);
   pix.data.set([v,v,v,255],i)
  }
 }
 ctx.putImageData(pix,0,0);
 if(!brushed){ctx.strokeStyle='#43433f';ctx.lineWidth=4;ctx.strokeRect(0,0,512,512);ctx.strokeStyle='#999890';ctx.lineWidth=1;ctx.strokeRect(3,3,506,506)}
 const tex=new T.CanvasTexture(tile);tex.colorSpace=T.SRGBColorSpace;tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.repeat.setScalar(brushed?2:30);tex.anisotropy=4;return tex
}
const grain=surface(true),concrete=surface(false);
for(const material of [white,steel,gold,navy]){material.map=grain;material.bumpMap=grain;material.bumpScale=.007}
const floor=mesh(scene,new T.PlaneGeometry(96,96),new T.MeshStandardMaterial({map:concrete,bumpMap:concrete,bumpScale:.025,roughness:.92,color:0x777570}),0,-1.38,0);floor.rotation.x=-pi/2;floor.receiveShadow=true;
const haze=new T.FogExp2(0x181918,.045);
const occlusion=document.createElement('canvas');occlusion.width=occlusion.height=256;
const paint=occlusion.getContext('2d'),shade=paint.createRadialGradient(128,128,0,128,128,128);
shade.addColorStop(0,'#000e');shade.addColorStop(.7,'#000b');shade.addColorStop(1,'#0000');paint.fillStyle=shade;paint.fillRect(0,0,256,256);
const shadowMat=new T.MeshBasicMaterial({map:new T.CanvasTexture(occlusion),transparent:true,depthWrite:false});
function contact(p,x,y,z,r){const spot=mesh(p,new T.PlaneGeometry(r,r),shadowMat,x,y,z);spot.rotation.x=-pi/2;return spot}
const underlay=contact(scene,0,-1.375,0,10);
// Wire forming workcell
const plant=group(scene,0,-.65),turn=group(plant),arms=[],units=[],belt=[],roll=group(plant,-2.43,0,.24);
for(let [y,r,h,m] of [[-.57,3.65,.3,black],[-.38,3.77,.09,steel],[-.21,3.91,.32,navy],[0,3.76,.12,black]])cyl(plant,m,0,y,0,r,h,12);
for(let i=0;i<12;i++){let a=group(plant);a.rotation.y=(i+.5)*tau/12;box(a,steel,0,-.2,3.77,1.64,.22,.09,.04);box(a,i%3?black:gold,0,-.2,3.82,1.16,.06,.02);for(let x of [-.7,.7])cyl(a,chrome,x,.08,3.37,.052,.04,6)}
ring(plant,steel,0,.061,0,3.48,.026);
box(plant,navy,0,.43,-.4,3.18,.76,2.96,.045);box(plant,white,0,.83,-.4,3.26,.2,3.04,.024);
for(let j=0;j<9;j++)box(plant,black,1.6,.47,-1.4+j*.15,.045,.32,.072);
for(let [r,y,h,m] of [[1.43,.97,.12,black],[1.34,1.05,.08,black],[1.3,1.12,.1,steel],[1.19,1.17,.04,navy]])cyl(turn,m,0,y,-.4,r,h,80);
const product=clip(turn,0,1.27,-.4,.89);product.rotation.y=-.48;
for(let i=0;i<32;i++){let a=group(turn,0,1.194,-.4);a.rotation.y=i*pi/16;box(a,i%4?steel:white,0,0,1.11,.023,.018,i%4?.06:.15)}
for(let y of [.22,1.59])cyl(roll,steel,0,y,0,.8,.14);const winding=group(roll);cyl(roll,navy,0,.92,0,.19,1.24);cyl(winding,copper,0,.92,0,.68,1.24);for(let i=0;i<46;i++)ring(winding,copper,0,.305+i*.0267,0,.68,.014);
contact(plant,-2.43,.066,.24,2.3);cyl(roll,black,0,.12,0,.53,.13);
for(let i=0;i<8;i++){const a=i*pi/4;cyl(roll,black,.55*Math.cos(a),1.662,.55*Math.sin(a),.1,.007)}
cyl(roll,black,0,1.69,0,.29,.11);cyl(roll,chrome,0,1.76,0,.18,.06);
const feed=tube(plant,copper,[[-2.43,1.24,.24],[-1.7,1.24,.58],[-1.1,1.25,.37],[-.55,1.25,0]],.035);
for(let side of [-1,1]){
let base=group(plant,side*1.85,.1,-1.81);base.rotation.y=-side*.87;arms.push(base);
cyl(base,black,0,.24,0,.61,.48);cyl(base,gold,0,.52,0,.53,.13);cyl(base,steel,0,.66,0,.4,.16);
for(let [y,z] of [[.92,0],[2.45,-.36],[2.13,1.58]]){cyl(base,black,0,y,z,.36,.72).rotation.z=pi/2;for(let k of [-1,1]){cyl(base,steel,k*.38,y,z,.28,.09).rotation.z=pi/2;cyl(base,navy,k*.44,y,z,.19,.035).rotation.z=pi/2;cyl(base,chrome,k*.465,y,z,.087,.025,6).rotation.z=pi/2;for(let n=0;n<6;n++)cyl(base,black,k*.433,y+.231*Math.cos(n*pi/3),z+.231*Math.sin(n*pi/3),.023,.02,6).rotation.z=pi/2}}
box(base,gold,0,1.69,-.18,.61,1.63,.52,.035).rotation.x=-.23;box(base,white,0,2.29,.61,.53,.49,1.98,.032).rotation.x=.16;
box(base,black,0,2.57,.6,.3,.08,1.22).rotation.x=.16;
tube(base,black,[[0,.8,-.38],[0,2.6,-.79],[0,2.96,-.28],[0,2.72,.56],[0,2.43,1.63]],.064);
cyl(base,steel,0,1.83,1.58,.18,.48);cyl(base,black,0,1.56,1.58,.085,.18);
contact(base,0,-.034,0,2.1);
for(const k of [-1,1]){
 box(base,steel,k*.315,1.67,-.18,.04,.95,.18,.018).rotation.x=-.23;
 for(let j=0;j<5;j++)box(base,black,k*.27,2.34,.25+j*.08,.018,.19,.03).rotation.x=.16;
 cyl(base,black,k*.08,1.54,1.58,.032,.23).rotation.z=-k*.15;
}
box(plant,navy,side*.71,.27,2.88,.17,.46,.25,.02);
box(plant,black,side*.71,.1,2.88,.32,.08,.36,.01);
for(let j=0;j<3;j++){let u=group(plant,side*(2.24+j*.31),.08,1.78-j*.64);units.push(u);box(u,steel,0,.48,0,.48,.95,.51,.06);box(u,black,0,.52,.26,.39,.68,.02);for(let n=0;n<4;n++)box(u,mint,0,.31+n*.14,.28,.23,.03,.03);cyl(u,gold,0,1,0,.15,.13)}
box(plant,steel,side*.84,.6,2.06,.13,.36,2.41,.04);for(let i=0;i<6;i++)cyl(plant,black,side*.84,.79,1.11+i*.37,.035,.025,6)
}
for(let i=0;i<18;i++)cyl(plant,i%2?black:navy,0,.62,1+i*.13,.073,1.58,16).rotation.z=pi/2;
for(let i=0;i<3;i++){let a=clip(plant,0,.74,0,.49);a.rotation.y=pi/2;belt.push(a)}
const beacon=group(plant,2.5,0,-.5);cyl(beacon,steel,0,.88,0,.07,1.75);cyl(beacon,black,0,1.95,0,.098,.6);cyl(beacon,navy,0,.14,0,.16,.18);
const lamps=[mint,hot,red].map((color,i)=>cyl(beacon,color,0,1.76+i*.19,0,.102,.138));
plant.traverse(a=>{if(a.isMesh)a.material.fog=false;if(a.isMesh&&!a.material.isMeshBasicMaterial){a.castShadow=true;a.receiveShadow=true}});
const worklight=new T.PointLight(0xffeace,0,3);plant.add(worklight);worklight.position.set(0,1.73,-.35);
// Combine rigid parts once in local coordinates. Moving assemblies retain
// their own transforms; status lamps and transparent decals are not baked.
function batchRigid(root,excluded=[]){
 const separate=new Set(excluded),batches=new Map();
 root.updateWorldMatrix(true,true);
 const inverse=root.matrixWorld.clone().invert();
 function collect(node){
  if(separate.has(node))return;
  if(node.isMesh&&!node.material.transparent){
   if(!batches.has(node.material))batches.set(node.material,[]);
   batches.get(node.material).push(node);
  }
  for(const child of node.children)collect(child);
 }
 collect(root);
 for(const [material,parts] of batches){
  if(parts.length<2)continue;
  const geometry=mergeGeometries(parts.map(part=>{
   const g=part.geometry.index?part.geometry.toNonIndexed():part.geometry.clone();
   return g.applyMatrix4(new T.Matrix4().multiplyMatrices(inverse,part.matrixWorld));
  }));
  const joined=mesh(root,geometry,material,0,0,0);
  joined.castShadow=parts[0].castShadow;joined.receiveShadow=parts[0].receiveShadow;
  for(const part of parts)part.removeFromParent();
 }
}
batchRigid(plant,[feed,product,roll,...units,...arms,...belt,...lamps]);
batchRigid(roll,[winding]);batchRigid(winding);
for(const part of [...arms,...units])batchRigid(part);
// Planetary conversion and exploration
const planet=group(scene),survey=group(scene),satellites=[];
function globeMap(){const c=document.createElement('canvas');c.width=1024;c.height=512;const ctx=c.getContext('2d');ctx.fillStyle='#173b46';ctx.fillRect(0,0,1024,512);
const continents=[[[.04,.21],[.14,.13],[.3,.17],[.32,.31],[.23,.39],[.22,.47],[.14,.39],[.12,.27]],[[.21,.45],[.29,.44],[.36,.55],[.28,.84],[.26,.66],[.21,.56]],[[.43,.4],[.48,.33],[.57,.37],[.62,.51],[.55,.73],[.51,.72],[.49,.55],[.43,.52]],[[.45,.33],[.52,.17],[.77,.12],[.96,.22],[.87,.27],[.78,.48],[.73,.4],[.69,.5],[.62,.35],[.56,.32]],[[.79,.63],[.86,.55],[.9,.7],[.84,.68],[.8,.71]],[[.32,.1],[.42,.1],[.36,.26]]];
function coast(a,b,d){if(!d){ctx.lineTo(b[0]*1024,b[1]*512);return}let m=a.map((v,i)=>(v+b[i])/2+(Math.random()-.5)*.004*d*d);coast(a,m,d-1);coast(m,b,d-1)}
for(const poly of continents){ctx.beginPath();ctx.moveTo(poly[0][0]*1024,poly[0][1]*512);poly.forEach((a,i)=>coast(a,poly[(i+1)%poly.length],4));ctx.fillStyle='#6b7356';ctx.strokeStyle='#a2a88a';ctx.lineWidth=2;ctx.fill();ctx.stroke()}
const pixels=ctx.getImageData(0,0,1024,512);
for(let y=0;y<512;y++)for(let x=0;x<1024;x++){
 const i=(y*1024+x)*4,land=pixels.data[i]>60;
 const f=8*Math.sin(x/14+Math.sin(y/6))+5*Math.cos(y/6+x/5)+Math.random()*25-13;
 const ice=Math.max(0,Math.abs(y-256)-207+f*.4)*3;
 for(let k=0;k<3;k++)pixels.data[i+k]+=f*(land?1:.37)+ice;
}
ctx.putImageData(pixels,0,0);ctx.fillStyle='#c6dacf29';for(let i=0;i<1024;i+=32){ctx.fillRect(i,0,1,512);ctx.fillRect(0,i,1024,1)}let map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;return map}
const earth=ball(planet,new T.MeshStandardMaterial({roughness:.75}),0,0,0,2.25);const core=ball(planet,mat(0x30271f),0,0,0,2.23);
const crust=mesh(planet,new T.IcosahedronGeometry(2.26,5),new T.MeshBasicMaterial({wireframe:true,color:0xbaa882,transparent:true}),0,0,0);
function satellite(p,enemy=false){let a=group(p);box(a,white,0,0,0,.65,.56,.94,.1);box(a,black,0,0,.48,.45,.4,.08);ball(a,enemy?red:mint,0,0,.54,.13);for(let s of [-1,1]){box(a,steel,s*.8,0,0,1,.08,.08);box(a,enemy?copper:blue,s*1.02,0,0,1.05,.065,.77);for(let i=0;i<5;i++)box(a,steel,s*(.52+i*.25),0,0,.023,.08,.78);cyl(a,steel,s*.24,0,-.58,.16,.32).rotation.x=pi/2;cyl(a,enemy?red:mint,s*.24,0,-.77,.115,.09).rotation.x=pi/2}return a}
for(let i=0;i<3;i++){let track=group(planet);track.rotation.z=(i-1)*.69;ring(track,steel,0,0,0,3.06+i*.36,.007);for(let j=0;j<7;j++){let a=satellite(track);a.scale.setScalar(.28);satellites.push(a)}}
let animateSurvey;
// Reuse the same hull geometry and draw all visible copies per material.
function batchVehicles(vehicles){
 const parent=group(scene);
 const batches=[];
 {
  const copies=vehicles;
  const model=copies[0];batchRigid(model);
  for(const part of model.children){
   part.updateMatrix();
   const instances=new T.InstancedMesh(part.geometry,part.material,copies.length);
   instances.frustumCulled=false;
   parent.add(instances);batches.push({instances,copies,offset:part.matrix});
  }
 }
 for(const vehicle of vehicles)vehicle.clear();
 const transform=new T.Matrix4();
 return (active)=>{
  parent.visible=active;
  if(!active)return;
  for(const vehicle of vehicles)if(vehicle.visible)vehicle.updateWorldMatrix(true,false);
  for(const {instances,copies,offset} of batches){
   instances.count=0;
   for(const copy of copies)if(copy.visible){
    transform.multiplyMatrices(copy.matrixWorld,offset);
    instances.setMatrixAt(instances.count++,transform);
   }
   instances.instanceMatrix.needsUpdate=true;
  }
 };
}
const updateSatellites=batchVehicles(satellites);
const lastClip=clip(scene,0,0,0,2.5);lastClip.rotation.x=pi/2;
const empire=createEmpire({T,G,plant,planet,group,box,cyl,ring,ball,mesh,clip,batchRigid,steel,chrome,black,navy,white,gold,copper,blue,mint,hot,red,mat,glow});
let last=0,t=0,travel=0,viewScale=0,dirty=true,lastPose='',lastShadow=-Infinity,lastUnits=-1;
let pixels=1500000,slowFrames=0,fastFrames=0;
const nav=document.querySelector('nav');
const invalidate=()=>{dirty=true};
const viewportObserver=new ResizeObserver(invalidate);
for(const el of [canvas,nav.parentElement,$('location'),$('port')])viewportObserver.observe(el);
canvas.addEventListener('webglcontextrestored',invalidate);
document.addEventListener('visibilitychange',invalidate);
function frame(ms){
 requestAnimationFrame(frame);
 if(paused||document.hidden||clock.behind){last=ms;return}
 const powered=G.wire>=1&&(G.clipmakerLevel>0||G.megaClipperLevel>0);
 const moving=stage!==0||orbit||drag||pulse>0||powered||empire.delivering;
 const pose=[stage,yaw,tilt,zoom,G.clipmakerLevel,G.megaClipperLevel,G.marketingLvl,G.margin,G.wire,G.wireSupply,G.unsoldClips,G.compFlag,G.processors,G.memory,Math.floor(G.operations/100),pulse>0].join(':');
 if(!moving&&!dirty&&pose===lastPose){last=ms;return}
 const gap=ms-last;
 if(gap<32&&!drag&&!dirty)return;
 if(last&&moving&&!dirty){
  if(gap>54){slowFrames++;fastFrames=0}else if(gap<40){fastFrames++;slowFrames=0}
  if(slowFrames>=5){pixels=Math.max(360000,pixels*.72);slowFrames=0;dirty=true}
  if(fastFrames>=150){pixels=Math.min(1500000,pixels*1.15);fastFrames=0;dirty=true}
 }
 const realDt=Math.min(.1,gap/1000),dt=realDt*clock.speed;
 last=ms;t+=dt;lastPose=pose;
 const w=canvas.clientWidth,h=canvas.clientHeight;
 if(!w||!h)return;
 if(dirty){
  const ratio=Math.min(devicePixelRatio,1.35,Math.sqrt(pixels/(w*h)));
  renderer.setDrawingBufferSize(w,h,ratio);dirty=false;
 }
 if(stage===1&&!earth.material.map){earth.material.map=globeMap();earth.material.needsUpdate=true}
 if(stage===0&&(lastUnits!==G.clipmakerLevel||moving&&ms-lastShadow>250)){
  renderer.shadowMap.needsUpdate=true;lastShadow=ms;lastUnits=G.clipmakerLevel;
 }
if(orbit&&!drag)yaw+=realDt*.19;
const visualDt=realDt*Math.min(2.5,Math.sqrt(clock.speed));
const desiredScale=stage!==0?1:G.megaClipperLevel?1.42:G.marketingLvl>1?1.36:G.compFlag||G.wire>G.wireSupply?1.14:1;
if(!viewScale||Math.abs(desiredScale-viewScale)<.002)viewScale=desiredScale;
else {viewScale+=(desiredScale-viewScale)*(1-Math.exp(-realDt*7));lastPose=''}
const span=viewScale;
const mobile=!desktop.matches,usable=mobile?w:w-2*($('port').offsetWidth+$('port').offsetLeft),size=stage===0?8.6:9.7;
const top=$('location').getBoundingClientRect().bottom,bottom=document.querySelector('nav').getBoundingClientRect().top;
const space=Math.max(120,bottom-top);
camera.aspect=w/h;const distance=Math.max(size*span*h/usable,(mobile?12.5:7.4*h/space)*(1+(span-1)*.72))/(2*Math.tan(pi/10)*zoom),cy=stage===0?.13:0;
camera.position.set(Math.sin(yaw)*Math.cos(tilt)*distance,cy+Math.sin(tilt)*distance,Math.cos(yaw)*Math.cos(tilt)*distance);camera.lookAt(0,cy,0);camera.setViewOffset(w,h,0,mobile?-25:(h-top-bottom)/2,w,h);camera.updateProjectionMatrix();
plant.visible=underlay.visible=floor.visible=stage===0;scene.fog=stage===0?haze:null;night.visible=stage===2;planet.visible=stage===1;
lastClip.visible=G.dismantle>0;lastClip.rotation.y=t*.32;
survey.visible=stage===2&&!lastClip.visible;
if(stage===0){
 const fill=Math.min(1,G.wire/G.wireSupply);
 winding.visible=feed.visible=G.wire>=1;
 winding.scale.x=winding.scale.z=.3+.7*Math.sqrt(fill);
 const warning=G.wire<1?2:fill<.1||!powered?1:0;
 lamps.forEach((l,i)=>l.material=i===warning?[mint,hot,red][i]:navy);
 pulse=Math.max(0,pulse-realDt*3.5);
 const capacity=G.clipmakerLevel*G.clipperBoost+G.megaClipperLevel*G.megaClipperBoost*500;
 const speed=powered?Math.min(2.8,Math.log2(1+capacity)*.35):0;
 travel+=visualDt*speed+realDt*pulse*2.6;roll.rotation.y=travel*2;
 worklight.intensity=2*pulse+Math.max(0,Math.sin(travel*8))*.36*speed;
 empire.factory(realDt,travel,pulse,powered);
 product.visible=G.wire>=1;
product.rotation.y=-.48+Math.sin(travel*3)*.07;product.position.y=1.27+Math.sin(pulse*pi)*.2;
arms.forEach((a,i)=>{a.visible=G.clipmakerLevel>i||G.megaClipperLevel>0;a.rotation.x=Math.sin(travel*6+i)*.13;a.rotation.y=(i?-.87:.87)+Math.sin(travel*3+i)*.14});
units.forEach((a,i)=>a.visible=G.clipmakerLevel>=[2,4,6,1,3,5][i]);belt.forEach((a,i)=>{a.visible=G.unsoldClips>i;a.position.z=1.16+((travel+i*.69)%2.07)});
}else if(stage===1){earth.rotation.y+=visualDt*.09;const left=Math.max(0,G.availableMatter/6e27);earth.scale.setScalar(.975+.025*left);crust.material.opacity=.08+.75*(1-left);core.rotation.y=-t*.06;
empire.industry(visualDt,earth,satellites);
 }else if(survey.visible){
 animateSurvey??=createSurvey(survey);
 animateSurvey(visualDt,G,canvas.height);
}
updateSatellites(planet.visible);
renderer.render(scene,camera)}requestAnimationFrame(frame);
