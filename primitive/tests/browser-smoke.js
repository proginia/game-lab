/* Optional real-browser smoke test. Requires Playwright with Chromium installed.
   Run: node primitive/tests/browser-smoke.js
   Uses a temporary isolated browser context and localhost only. */
const {chromium}=require('playwright');
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..');
const server=http.createServer((req,res)=>{
 let file=path.resolve(root,'.'+new URL(req.url,'http://localhost').pathname);
 if(file===root)file=path.join(root,'index.html');
 if(!file.startsWith(root+path.sep)){res.writeHead(403).end();return}
 try{let data=fs.readFileSync(file),type={'.js':'text/javascript','.css':'text/css','.html':'text/html'}[path.extname(file)]||'application/octet-stream';res.writeHead(200,{'Content-Type':type+'; charset=utf-8','Cache-Control':'no-store'});res.end(data)}catch(e){res.writeHead(404).end()}
});
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 let browser;
 try{
  browser=await chromium.launch({headless:true,args:['--no-sandbox']});
  for(let viewport of [{width:390,height:844},{width:320,height:568}]){
   let context=await browser.newContext({viewport,isMobile:true,hasTouch:true,deviceScaleFactor:2});
   let page=await context.newPage(),errors=[];
   page.on('pageerror',e=>errors.push(e.message));
   let url='http://127.0.0.1:'+server.address().port+'/';
   await page.route('**/*',route=>route.request().url().startsWith(url)?route.continue():route.abort());
   await page.goto(url);await page.locator('.gameTitleScreen').click();
   await page.locator('.startRoulette').waitFor();
   let initial=await page.evaluate(()=>JSON.stringify({fid:s.p.fid,sex:s.p.sex,biome:s.biome,base:s.p.base,luck:s.p.luck,year:s.year}));
   await page.reload();await page.locator('.gameTitleScreen').click();await page.waitForFunction(()=>gameReady);
   let restored=await page.evaluate(()=>JSON.stringify({fid:s.p.fid,sex:s.p.sex,biome:s.biome,base:s.p.base,luck:s.p.luck,year:s.year}));
   assert.equal(initial,restored);assert.equal(await page.locator('.startRoulette').count(),0);
   assert.equal(await page.evaluate(()=>GameStore.status().mode),'IndexedDB');
   for(let label of ['소지품','가족','인물','역사']){
    let b=page.getByRole('button',{name:label,exact:true}).first();await b.click();assert.ok(await page.locator('#inlineInfo').isVisible());await b.click();
   }
   await page.locator('.statusPill').first().click();assert.ok(await page.locator('.statusExplanation').isVisible());await page.locator('.statusExplanation button').click();
   await page.getByRole('button',{name:'설정',exact:true}).click();assert.ok(await page.locator('#settingsPanel').isVisible());await page.locator('#overlay header button').click();
   await page.evaluate(()=>{s.chief=true;s.food=1000;s.wealth=100;let n=npc();n.resident=true;n.job='food';for(let kind of ['창고','밭','작업장','경비초소','가축우리'])GameData.addFacility(s,kind);s.seeds=['밀'];s.livestock.닭=1;s.dogs=[{id:1,age:1,lifespan:20,alive:true,hp:30}];s.event={type:'home'};render();cancelResultCards()});
   const menus=['openHomeSuccession()','openHomePartners()','openDogManagement()','openEquipment()','openCrafting()'];
   for(let menu of menus){await page.evaluate(menu);assert.ok(await page.locator('#choices').isVisible());await page.evaluate(()=>{closeModal();render();cancelResultCards()})}
   await page.evaluate(()=>{s.event={type:'manage'};render()});assert.ok(await page.locator('#choices').isVisible());
   await page.evaluate(()=>{s.event={type:'home'};render();cancelResultCards();openFacilityAssign('경비초소','guard')});assert.ok(await page.locator('#overlay').isVisible());
   await page.evaluate(()=>{closeModal();s.event={type:'home'};startWar();render();cancelResultCards();openWarInfo()});assert.ok(await page.locator('#overlay').isVisible());
   await page.evaluate(()=>{closeModal();s.event={type:'home'};render();cancelResultCards()});
   const metrics=await page.evaluate(()=>({width:innerWidth,documentWidth:document.documentElement.scrollWidth,integrity:GameData.inspect(s).errors,build:BUILD}));
   assert.equal(metrics.documentWidth,metrics.width);assert.deepEqual(metrics.integrity,[]);assert.equal(metrics.build,144);assert.deepEqual(errors,[]);
   console.log('Mobile browser smoke PASS',viewport,metrics);await context.close();
  }
 }finally{if(browser)await browser.close();server.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
