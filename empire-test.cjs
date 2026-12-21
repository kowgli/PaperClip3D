const {chromium}=require('playwright-core');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']});
 try{
 const p=await browser.newPage({viewport:{width:1440,height:900}}),errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 await p.goto(require('url').pathToFileURL(require('path').resolve('dist/index.html')).href);
 async function check(name,text){await p.waitForTimeout(900);assert.match(await p.locator('#zone').textContent(),text);await p.screenshot({path:name+'.jpg',quality:90})}
 await check('manual',/Manual/);
 await p.evaluate(()=>{funds=50000;clipClick(35);unsoldClips=0});
 await p.click('#btnMakeClipper');await p.click('#btnExpandMarketing');
 await check('growing',/Automated/);
 await p.evaluate(()=>{megaClipperFlag=1;funds=1e8;for(let i=0;i<3;i++)makeMegaClipper();for(let i=1;i<18;i++)makeClipper();for(let i=2;i<6;i++)buyAds();wire=200000;wireSupply=50000;compFlag=projectsFlag=1;unsoldClips=50000;clips=300000;clipsSold+=50});
 await check('empire',/Inventory/);
 await p.evaluate(()=>{wire=0;unsoldClips=0});await check('halted',/Stopped/);
 await p.evaluate(()=>{humanFlag=0;creationFlag=1;factoryFlag=1;wireProductionFlag=1;harvesterFlag=1;wireDroneFlag=1;project127.flag=1;farmLevel=500;harvesterLevel=900;wireDroneLevel=450;factoryLevel=100;batteryLevel=10;storedPower=40000;acquiredMatter=1e18;wire=1e16});
 await check('industry',/Factories/);
 await p.evaluate(()=>{storedPower=0;farmLevel=1});await check('shortage',/Low power/);
 await p.evaluate(()=>{spaceFlag=1;probeCount=1e12;probeSpeed=2;probeNav=3});await check('exploring',/Universe explored/);
 assert.deepEqual(errors,[]);console.log('Scene progression and bottleneck checks passed');
 }finally{await browser.close()}
})();
