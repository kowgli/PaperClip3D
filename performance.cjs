const {chromium}=require('playwright-core');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']});
 try{
 const p=await browser.newPage({viewport:{width:1366,height:768}});
 p.on('pageerror',e=>console.error(e.message));
 await p.addInitScript(()=>{
  window.calls=0;
  for(const key of ['drawArrays','drawElements','drawArraysInstanced','drawElementsInstanced']){
   const proto=WebGL2RenderingContext.prototype,fn=proto[key];
   proto[key]=function(...args){calls++;return fn.apply(this,args)};
  }
 });
 await p.goto(require('url').pathToFileURL(require('path').resolve('dist/index.html')).href);
 await p.waitForTimeout(1350);
 console.log('idle draws in 1s',await p.evaluate(async()=>{calls=0;await new Promise(r=>setTimeout(r,1000));return calls}));
 await p.evaluate(()=>{clipmakerLevel=25;wire=1e8;compFlag=projectsFlag=investmentEngineFlag=strategyEngineFlag=qFlag=1;qChips.forEach(c=>c.active=1);document.getElementById('spin').click()});
 await p.waitForTimeout(1300);
 const result=await p.evaluate(async()=>{
  const start=performance.now(),n=ticks,c=clips;calls=0;
  const frames=[];let prev=start,run=true;
  function count(){if(!run)return;const now=performance.now();frames.push(now-prev);prev=now;requestAnimationFrame(count)}requestAnimationFrame(count);
  await new Promise(r=>setTimeout(r,1600));
  // Force a long main-thread stall, then give the game time to catch up.
  const until=performance.now()+620;while(performance.now()<until){}
  await new Promise(r=>setTimeout(r,2000));run=false;
  const elapsed=(performance.now()-start)/1000;
  return {elapsed,tickHz:(ticks-n)/elapsed,clipsPerTick:(clips-c)/(ticks-n),draws:calls,frames:frames.length,medianFrameMs:frames.sort((a,b)=>a-b)[frames.length>>1]};
 });
 console.log(result);
 await p.screenshot({path:'performance.jpg'});
 if(process.argv.includes('--check')){assert.ok(Math.abs(result.tickHz-100)<3);assert.equal(result.clipsPerTick,.25)}
 }finally{await browser.close()}
})();
