// A read-only view of the simulation. Counts use representative groups at
// industrial scale so rendering cost stays bounded, even after long runs.
export function createEmpire({T,G,plant,planet,group,box,cyl,ring,ball,mesh,clip,batchRigid,steel,chrome,black,navy,white,gold,copper,blue,mint,hot,red,mat,glow}){
 const tau=Math.PI*2,clamp=(x,max=1)=>Math.max(0,Math.min(max,x));
 const count=(n,max)=>n<1?0:Math.min(max,Math.ceil(Math.log2(n+1)));
 const pose=new T.Object3D();
 function pool(root,geometry,material,limit){
  const a=new T.InstancedMesh(geometry,material,limit);a.frustumCulled=false;a.count=0;root.add(a);return a;
 }
 function place(a,i,x,y,z,w,h,d,angle=0){
  pose.position.set(x,y,z);pose.rotation.set(0,angle,0);pose.scale.set(w,h,d);pose.updateMatrix();a.setMatrixAt(i,pose.matrix);
 }
 const cube=new T.BoxGeometry(1,1,1);
 // A hand-powered arbor press precedes the robotic workcell.
 const manual=group(plant,0,0,-1.57),lever=group(manual,0,2.28,.49);
 box(manual,navy,0,1.55,0,.52,1.49,.4,.04);
 box(manual,gold,0,2.26,.49,.58,.41,1.45,.06);
 cyl(manual,black,0,2.14,1.04,.21,.56);
 const die=cyl(manual,steel,0,1.84,1.04,.13,.61);
 cyl(lever,chrome,.43,0,0,.12,.42).rotation.z=Math.PI/2;
 cyl(lever,steel,1.02,.33,0,.045,1.38).rotation.z=-1.08;
 ball(lever,black,1.65,.67,0,.16);batchRigid(manual,[lever,die]);
 // Paired industrial presses and a bank of powered modules.
 const presses=[];
 for(const side of [1,-1]){
  const station=group(plant,side*4.44,-.72,-.15);
  box(station,black,0,.31,0,1.76,.64,2.5,.07);
  box(station,steel,0,.69,0,1.8,.14,2.5,.025);
  for(const x of [-.63,.63])for(const z of [-.76,.76])cyl(station,steel,x,1.63,z,.09,1.96);
  box(station,gold,0,2.52,0,1.65,.48,2.1,.06);
  for(const z of [-.5,.5])cyl(station,navy,0,2.85,z,.39,.32);
  const piston=group(station);box(piston,white,0,0,0,1.13,.27,1.83,.03);
  for(const z of [-.5,.5])cyl(piston,chrome,0,.59,z,.17,1.2);
  const indicators=[];
  for(let i=0;i<6;i++)indicators.push(box(station,mint,(i-2.5)*.22,2.5,1.06,.14,.07,.025));
  batchRigid(station,[piston,...indicators]);presses.push({station,piston,indicators});
 }
 // Finished stock is physical: stack strapped cartons by the outfeed.
 const cartons=pool(plant,cube,Object.assign(mat(0xc19766,.05,.82),{fog:false}),24),tape=pool(plant,cube,white,24);
 for(let i=0;i<24;i++){
  const x=(i%2?1:-1)*(1.28+(i%4>=2?.5:0)),y=.25+Math.floor(i/4)*.365,z=2.4;
  place(cartons,i,x,y,z,.47,.34,.64);place(tape,i,x,y,z,.085,.348,.651);
 }
 // A delivery leaves only once a sale is recorded. Multiple orders within
 // one trip are consolidated rather than queuing unbounded animations.
 const van=group(plant,0,-.72,4.37);
 box(van,black,0,.26,0,2.14,.18,.79,.03);
 box(van,white,-.35,.69,0,1.43,.83,.88,.045);
 box(van,gold,.74,.52,0,.67,.43,.83,.055);
 box(van,navy,.69,.81,0,.55,.31,.82,.04);
 box(van,gold,.69,1,0,.61,.08,.87);
 for(const side of [-1,1]){
  box(van,gold,-.35,.56,side*.445,1.4,.09,.012);
  box(van,hot,1.08,.58,side*.28,.02,.09,.14);
  for(const x of [-.68,.68]){
   cyl(van,black,x,.21,side*.4,.207,.145).rotation.x=Math.PI/2;
   cyl(van,steel,x,.21,side*.48,.105,.02).rotation.x=Math.PI/2;
  }
 }
 batchRigid(van);let dispatch=1,lastSale=G.clipsSold,queued=false;
 // Advertising gantry: the sign shows the current price, not a dummy label.
 const board=group(plant,-4.75,-.72,-2.18);board.rotation.y=.55;
 box(board,black,0,.14,0,1.96,.28,.74,.04);
 for(const x of [-.68,.68])cyl(board,steel,x,1.88,0,.075,3.68);
 const sign=group(board,0,3.74,0);box(sign,navy,0,0,0,2.8,1.38,.18,.04);
 const ad=document.createElement('canvas');ad.width=640;ad.height=300;
 const ctx=ad.getContext('2d'),texture=new T.CanvasTexture(ad);texture.colorSpace=T.SRGBColorSpace;
 mesh(sign,new T.PlaneGeometry(2.66,1.25),new T.MeshBasicMaterial({map:texture,toneMapped:false,fog:false}),0,0,.101);
 const lights=[];for(let i=0;i<12;i++)lights.push(box(sign,hot,(i-5.5)*.217,-.76,0,.175,.055,.1));
 let adKey='';
 function campaign(){
  const key=G.marketingLvl+':'+G.margin;if(key===adKey)return;adKey=key;
  const level=G.marketingLvl-1;board.visible=level>0;if(!board.visible)return;
  sign.scale.setScalar(1+clamp(level-1,8)*.035);
  ctx.fillStyle='#171c20';ctx.fillRect(0,0,640,300);ctx.fillStyle='#edba68';ctx.font='bold 72px Segoe UI';ctx.fillText('PAPERCLIPS',32,88);
  ctx.fillStyle='#ffffff';ctx.font='bold 144px Consolas';ctx.fillText('$'+G.margin.toFixed(2),24,227,575);
  ctx.fillStyle='#edba68';ctx.font='bold 39px Consolas';ctx.fillText('MARKETING  LV '+G.marketingLvl,35,278);texture.needsUpdate=true;
  lights.forEach((l,i)=>l.visible=i<level);
 }
 // Computing equipment appears only when the corresponding resources exist.
 const racks=group(plant,0,-.72,-3.78);
 const blades=pool(racks,cube,navy,24),leds=pool(racks,cube,mint,24);
 for(let i=0;i<24;i++){
  const x=(i%2?1:-1)*.62,y=.23+Math.floor(i/2)*.26;
  place(blades,i,x,y,0,1.14,.24,.7);place(leds,i,x,y,.36,.86,.063,.025);
 }
 const reserve=pool(plant,new T.CylinderGeometry(.36,.36,.86,20),copper,6);
 for(let i=0;i<6;i++)place(reserve,i,-4.42+(i%3)*.78,-.27,2.55+Math.floor(i/3)*.77,1,1,1);
 const warehouse=n=>n<1?0:Math.min(24,Math.ceil(3*Math.log10(n+1)));
 const extensions=pool(plant,cube,steel,48),status=pool(plant,cube,mint,48);
 for(let i=0;i<48;i++){
  const j=Math.floor(i%6/2),x=(i%2?-1:1)*(2.24+j*.31),z=1.78-j*.64,y=1.27+Math.floor(i/6)*.182;
  place(extensions,i,x,y,z,.47,.159,.48);place(status,i,x,y,z+.25,.28,.036,.02);
 }
 function factory(dt,travel,pulse,running){
  extensions.count=Math.min(48,Math.max(0,G.clipmakerLevel-6));status.count=running?extensions.count:0;
  campaign();manual.visible=G.clipmakerLevel<1&&G.megaClipperLevel<1;
  lever.rotation.z=-Math.sin(Math.PI*pulse)*.98;die.position.y=1.84-.23*Math.sin(Math.PI*pulse);
  presses.forEach(({station,piston,indicators},i)=>{
   station.visible=G.megaClipperLevel>i;
   piston.position.y=running?1.35+.42*Math.sin(travel*4+i*Math.PI):1.7;
   indicators.forEach((l,k)=>l.material=!running?red:k<count(G.megaClipperLevel,6)?mint:black);
  });
  cartons.count=tape.count=warehouse(G.unsoldClips);
  reserve.count=Math.min(6,Math.max(0,Math.ceil(G.wire/G.wireSupply)-1));
  racks.visible=!!G.compFlag;blades.count=count(G.processors,12)+count(G.memory,12);
  leds.count=Math.min(blades.count,Math.ceil(blades.count*G.operations/(1000*G.memory)));
  if(G.clipsSold>lastSale)queued=true;
  lastSale=G.clipsSold;
  if(queued&&dispatch>=1){dispatch=0;queued=false}
  if(dispatch<1)dispatch+=dt*(.42+.04*Math.min(8,G.marketingLvl));
  van.visible=dispatch<1;van.position.x=-7+14*dispatch;
 }
 // Surface industrial sites, orbital resource streams and battery charge.
 const sites=group(planet),mills=pool(sites,cube,steel,32),windows=pool(sites,cube,hot,32);
 for(let i=0;i<32;i++){
  const lat=Math.asin(((i*13)%32+.5)/16-1),a=i*2.39996;
  const normal=new T.Vector3(Math.cos(lat)*Math.sin(a),Math.sin(lat),Math.cos(lat)*Math.cos(a));
  pose.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),normal);
  pose.position.copy(normal).multiplyScalar(2.34);pose.scale.set(.21,.24,.24);pose.updateMatrix();mills.setMatrixAt(i,pose.matrix);
  pose.position.copy(normal).multiplyScalar(2.47);pose.scale.set(.14,.04,.18);pose.updateMatrix();windows.setMatrixAt(i,pose.matrix);
 }
 const charge=pool(planet,cube,mint,48);
 for(let i=0;i<48;i++){const a=tau*i/48;place(charge,i,2.65*Math.sin(a),0,2.65*Math.cos(a),.28,.055,.052,a)}
 const streams=[gold,mint].map(color=>pool(planet,new T.OctahedronGeometry(.047),color,96));
 let flow=0;
 function industry(dt,earth,satellites){
  const power=clamp(G.powMod),work=power*(1-clamp((G.sliderPos||0)/200));
  flow+=dt*work;sites.rotation.y=earth.rotation.y;
  mills.count=count(G.factoryLevel,32);windows.count=G.wire>=1&&work?mills.count:0;
  charge.count=G.batteryLevel?Math.round(48*clamp(G.storedPower/(G.batteryLevel*G.batterySize))):0;
  satellites.forEach((a,i)=>{
   const k=Math.floor(i/7),n=[G.farmLevel,G.harvesterLevel,G.wireDroneLevel][k];
   const angle=flow*(.24+k*.09)+i*tau/7,r=3.06+k*.36;
   a.visible=i%7<count(n,7);a.position.set(r*Math.cos(angle),0,r*Math.sin(angle));a.rotation.y=-angle;
  });
  streams.forEach((stream,k)=>{
   const units=k?G.wireDroneLevel:G.harvesterLevel,source=k?G.acquiredMatter:G.availableMatter;
   stream.count=source>0&&work?Math.min(96,Math.ceil(Math.log2(1+units)*6)):0;
   for(let i=0;i<stream.count;i++){
    const a=i*2.4+flow*.2,r=2.3+((flow*.64+i*.139)%1)*(1.1+k*.36);
    place(stream,i,r*Math.cos(a),Math.sin(a)*r*(k?-.64:.64),r*Math.sin(a)*.77,1,1,1);
   }
   stream.instanceMatrix.needsUpdate=true;
  });
 }
 return {factory,industry,get delivering(){return dispatch<1||queued||lastSale!==G.clipsSold}};
}
