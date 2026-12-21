const {chromium}=require('playwright-core');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']});
 try{
 const p=await browser.newPage({viewport:{width:1366,height:768}});
 await p.goto(require('url').pathToFileURL(require('path').resolve('dist/index.html')).href);
 const count=()=>p.evaluate(()=>window.presses);
 await p.evaluate(()=>{window.presses=0;document.addEventListener('click',e=>{if(e.target.closest('aside button'))window.presses++})});
 await p.click('#btnRaisePrice');assert.equal(await count(),1);
 await p.hover('#btnLowerPrice');await p.mouse.down();await p.waitForTimeout(900);
 const held=await count();assert.ok(held>=4);await p.mouse.up();await p.waitForTimeout(250);assert.equal(await count(),held);
 assert.equal(await p.evaluate(()=>margin),(26-(held-1))/100);
 await p.hover('#btnMakePaperclip');await p.mouse.down();await p.waitForTimeout(650);await p.mouse.move(1,1);
 const off=await count();assert.ok(off>held);await p.waitForTimeout(350);await p.mouse.up();assert.equal(await count(),off);
 await p.evaluate(()=>{qFlag=compFlag=1;qChips[0].active=1;});await p.hover('#btnQcompute',{timeout:4000});await p.mouse.down();await p.waitForTimeout(800);assert.equal(await count(),off);await p.mouse.up();assert.equal(await count(),off+1);
 console.log('Tap, price repeats, release, move-away and single quantum compute passed.');
 }finally{await browser.close()}
})();
