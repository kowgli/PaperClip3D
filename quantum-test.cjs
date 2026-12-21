const assert=require('node:assert/strict');
const {chromium}=require('playwright-core');
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']});
 try{
  const page=await browser.newPage();
  await page.goto(require('url').pathToFileURL(require('path').resolve('dist/index.html')).href);
  await page.evaluate(()=>{qFlag=compFlag=1;qChips[0].active=1;memory=20});
  await page.waitForSelector('#btnQcompute');
  for(const speed of [1,.1,2,0]){
   const result=await page.evaluate(async rate=>{
    gameClock.speed=rate;
    const q=qClock,n=ticks,t=performance.now();
    await new Promise(resolve=>setTimeout(resolve,1500));
    return {advance:qClock-q,steps:ticks-n,elapsed:(performance.now()-t)/1000};
   },speed);
   console.log(speed,result);
   assert.ok(Math.abs(result.advance-result.steps*.02/Math.min(1,speed||1))<1e-6);
   if(!speed)assert.equal(result.steps,0);
   else assert.ok(Math.abs(result.steps/result.elapsed-100*speed)<5);
  }
  const payouts=await page.evaluate(()=>{
   gameClock.speed=1;
   return [1,-1].map(sign=>{
    standardOps=5000;qClock=sign*Math.PI*5-.02;quantumCompute();
    document.getElementById('btnQcompute').click();return standardOps-5000;
   });
  });
  assert.deepEqual(payouts,[360,-360]);
  const bonus=await page.evaluate(()=>{
    gameClock.speed=1;memory=20;standardOps=19800;tempOps=0;
    qChips[0].value=1;qComp();
    const partial=[standardOps,tempOps,qCompDisplayElement.textContent];
    function sample(interval){
      tempOps=0;standardOps=20000;qClock=0;opFadeTimer=0;
      for(let tick=0;tick<1500;tick++){
        quantumCompute();calculateOperations();
        if(tick%interval===0)qComp();
      }
      return tempOps;
    }
    const slow=sample(25),fast=sample(10),faster=sample(5),stress=sample(1);
    for(let i=0;i<1000;i++)calculateOperations();
    const decayed=tempOps;tempOps=19000;opFade=.01;opFadeTimer=0;save();
    return {partial,slow,fast,faster,stress,decayed};
  });
  console.log(bonus);
  assert.deepEqual(bonus.partial,[20000,32,'qOps: +232']);
  assert.ok(bonus.slow<bonus.fast && bonus.fast<bonus.faster);
  assert.ok(bonus.stress>5000 && bonus.decayed<bonus.stress);
  await page.reload();assert.equal(await page.evaluate(()=>tempOps),19000);
  console.log('Timing, click speed, uncapped bonus, decay and reload checks passed');
 }finally{await browser.close()}
})();
