const {chromium}=require('playwright-core');
(async()=>{const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']});try{const p=await browser.newPage({viewport:{width:1366,height:768}});let errors=new Set();p.on('pageerror',e=>{if(!errors.has(e.message))console.log(e.stack.slice(0,400));errors.add(e.message)});p.on('console',e=>{if(e.type()==='error')console.log(e.text().slice(0,200))});await p.goto(require('url').pathToFileURL(require('path').resolve('dist/index.html')).href);const snap=async n=>{await p.waitForTimeout(1200);await p.screenshot({path:n+'.jpg',quality:84})};await snap('start');
const check=require('node:assert/strict');
const speeds=async(id,n)=>p.evaluate(([id,n])=>{while(n--)document.getElementById(id).click();return document.querySelector('#speed').textContent},[id,n]);
check.equal(await speeds('slower',20),'0.1x');
await p.click('#pause');
const state=()=>p.evaluate(()=>[ticks,saveTimer,wire,funds,clips,document.querySelector('#speed').textContent]);
const frozen=await state();check.equal(frozen.at(-1),'0x');
await p.waitForTimeout(1150);check.deepEqual(await state(),frozen);
await p.click('#pause');check.equal((await state()).at(-1),'1x');
check.equal(await speeds('faster',30),'100x');
const measured=await p.evaluate(async()=>{const t=performance.now(),n=ticks;await new Promise(r=>setTimeout(r,1100));return (ticks-n)*10/(performance.now()-t)});
console.log('100x measured:',measured.toFixed(1));check.ok(measured>1);
await p.click('#pause');await p.click('#pause');check.equal((await state()).at(-1),'1x');check.equal(await p.evaluate(()=>gameClock.speed),1);await p.click('#btnMakePaperclip',{timeout:4000});await p.click('#guide');const assert=require('node:assert/strict');
assert.doesNotMatch(await p.locator('body').innerText(),/phase|swarm|probe|factory|combat|AutoClipper|processor|project|solar/i);
await p.click('dialog button');await p.click('#saveNow');assert.equal(await p.locator('#saveMessage').textContent(),'Saved');
await p.evaluate(()=>{clipClick(1);saveTimer=230});
await p.waitForSelector('#saveCountdown:visible:text("Auto save in 1 second")',{timeout:4000});
const box=await p.locator('#saveNow').boundingBox();
await p.waitForSelector('#saveMessage:text("Auto saved")',{timeout:4000});
assert.deepEqual(await p.locator('#saveNow').boundingBox(),box);
await p.waitForSelector('#saveCountdown:visible',{timeout:2000});
assert.match(await p.locator('#saveCountdown').textContent(),/Auto save in 2[34] seconds/);
await p.reload();await p.waitForTimeout(600);require('assert').strictEqual(await p.evaluate(()=>clips),2);await p.evaluate(()=>{funds=60;clipClick(999);wire=2000;clipClick(1300)});await p.waitForTimeout(500);await p.click('#btnMakeClipper',{timeout:4000});require('assert').strictEqual(await p.evaluate(()=>clipmakerLevel),1);await snap('auto');await snap('projects');
await p.evaluate(()=>{standardOps=1000;investmentEngineFlag=1;strategyEngineFlag=1;bankroll=204;investmentBankrollElement.textContent=bankroll;stocks=["GYT","IABY","JEJP","DPHU","LRSG"].map((symbol,i)=>({symbol,amount:i+1,price:182-i*10,total:(i+1)*(182-i*10),profit:55-i*27,age:0}));portfolioSize=5;});await p.waitForTimeout(800);await snap('panels');await p.waitForSelector('.projectButton:enabled');
for(const [width,height] of [[1024,640],[1920,1080],[2560,1080],[1366,768]]){
 await p.setViewportSize({width,height});
 const buttons=p.locator('.projectButton');assert.ok(await buttons.count()>=2);
 await p.waitForTimeout(600);
 const layout=await p.evaluate(()=>['port','starboard','projectListTop','investmentEngine','strategyEngine','tournamentManagement'].map(id=>{const el=document.getElementById(id);return [id,el.scrollWidth-el.clientWidth,el.scrollHeight-el.clientHeight]}));for(const [panel,x,y] of layout)check.ok(x<=1&&y<=1,panel+' overflow at '+width+': '+x+', '+y);
 check.equal(await p.evaluate(()=>document.getElementById('world').onwheel),null);if(width===1024)await snap('compact');
 for(const id of ['btnInvest','btnWithdraw'])check.ok(await p.locator('#'+id).evaluate(el=>el.offsetHeight<parseFloat(getComputedStyle(el).fontSize)*3));await p.mouse.move(1,1);
 const geometry=()=>buttons.evaluateAll(nodes=>nodes.map(el=>{const {x,y,width,height}=el.getBoundingClientRect();return [x,y,width,height]}));
 const before=await geometry();await buttons.first().hover();assert.deepEqual(await geometry(),before);
 console.log(width,await p.evaluate(()=>getComputedStyle(document.querySelector('.projectButton')).fontSize),before[0]);
}
await p.click('#guide');assert.match(await p.locator('dialog').innerText(),/Computing/);await p.click('dialog button');await p.setViewportSize({width:390,height:844});await p.evaluate(()=>scrollTo(0,0));await snap('mobile');await p.setViewportSize({width:1366,height:768});await p.evaluate(()=>{document.querySelector('#port').scrollTop=0});await p.evaluate(()=>{humanFlag=0;creationFlag=1;factoryFlag=1;wireProductionFlag=1;harvesterFlag=1;wireDroneFlag=1;farmLevel=100;harvesterLevel=500;wireDroneLevel=1200});await snap('planet');await p.evaluate(()=>{spaceFlag=1;probeCount=1e12;drifterCount=1000});await snap('space');await p.evaluate(()=>{foundMatter=totalMatter*.36;probeSpeed=2;probeNav=2;battleFlag=1;drifterCount=1e10;createBattle()});await snap('battle');assert.match(await p.locator('#zone').textContent(),/Universe explored · 36.000%/);assert.ok(await p.locator('#battleCanvasDiv').isVisible());await p.evaluate(()=>{dismantle=4});await snap('final');console.log('Errors:',errors.size);if(errors.size)process.exitCode=1}finally{await browser.close()}})();

