/* Isolated Chromium long-play runner. npm Playwright and a Chromium binary are required. */
const {chromium}=require('playwright');
const fs=require('node:fs');
const path=require('node:path');
const http=require('node:http');
const {execFileSync}=require('node:child_process');
const {createHash}=require('node:crypto');
const root=path.resolve(__dirname,'..');
const out=path.resolve(process.argv[2] || 'long-play-output');
const seeds=(process.argv[3] || '1,2,3,4,5,6,7,8,9,10').split(',').map(Number);
const target=Number(process.argv[4] || 1000);
const executablePath=process.env.QA_CHROMIUM;
const startSavePath=process.env.QA_START_SAVE;
const fast=process.env.QA_FAST==='1';
const server=http.createServer((req,res)=>{
  const file=path.resolve(root,'.'+new URL(req.url,'http://localhost').pathname.replace(/^\/$/,'/index.html'));
  if(!file.startsWith(root+path.sep)){res.writeHead(403).end();return;}
  try {
    const type={'.js':'text/javascript','.css':'text/css','.html':'text/html'}[path.extname(file)]||'application/octet-stream';
    res.writeHead(200,{'Content-Type':type,'Cache-Control':'no-store'}).end(fs.readFileSync(file));
  } catch {res.writeHead(404).end();}
});
async function main(){
  fs.mkdirSync(out,{recursive:true});
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const url='http://127.0.0.1:'+server.address().port+'/';
  const browser=await chromium.launch({executablePath,args:['--no-sandbox','--disable-gpu','--disable-software-rasterizer']});
  const commit=execFileSync('git',['rev-parse','HEAD'],{cwd:root,encoding:'utf8'}).trim();
  async function test(seed) {
    const page=await browser.newPage({viewport:{width:390,height:844}});
    const pageErrors=[];
    page.on('pageerror',error=>pageErrors.push(error.message));
    await page.route('**/*',route=>route.request().url().startsWith(url)?route.continue():route.abort());
    await page.addInitScript(initial=>{
      let state=Math.imul(initial, 0x9e3779b1)>>>0;
      Math.random=()=>{state^=state<<13;state^=state>>>17;state^=state<<5;return(state>>>0)/4294967296;};
      const timer=window.setTimeout.bind(window);
      window.setTimeout=(callback,delay,...args)=>timer(callback,delay===650?0:delay,...args);
    },seed);
    if(startSavePath){
      await page.addInitScript(raw=>{
        if(!localStorage.getItem('long-play-start')){
          localStorage.setItem('ancestral-life-v1',raw);
          localStorage.setItem('long-play-start','1');
        }
      },fs.readFileSync(startSavePath,'utf8'));
    }
    await page.goto(url);
    await page.locator('.gameTitleScreen').click();
    await page.waitForFunction(()=>gameReady);
    await page.evaluate(()=>{const roulette=document.querySelector('.startRoulette');if(roulette)for(let i=0;i<8;i++)roulette.click();});
    await page.waitForFunction(()=>!rouletteRunning && !document.querySelector('main').inert);
    await page.evaluate(()=>GameStore.flush());
    if(fast)await page.evaluate(()=>{globalThis.longPlayPeriodic=true;});
    const policySource=fs.readFileSync(path.join(__dirname,'long-play-policy.js'),'utf8');
    await page.addScriptTag({content:policySource});
    const initial=await page.evaluate(()=>({build:BUILD,sex:s.p.sex,base:s.p.base,age:s.p.age,mode:GameStore.status().mode}));
    const policy={children:seed%3===0?4:2,village:seed%3===0?8:seed%3===1?3:0,fight:seed%5===0,economy:process.env.QA_ECONOMY==='1',lineage:process.env.QA_LINEAGE==='1',avoidRepeat:process.env.QA_AVOID_REPEAT==='1'};
    const report={seed,commit,target,initial,policy,policyHash:createHash('sha256').update(policySource).digest('hex'),chromium:browser.version(),periodic:fast,startSave:startSavePath&&path.basename(startSavePath),checkpoints:[],pageErrors};
    const write=()=>fs.writeFileSync(path.join(out,'seed-'+seed+'.json'),JSON.stringify(report));
    try {
      report.checkpoints.push(await page.evaluate(()=>longPlay.checkpoint()));
      write();
      while (!report.result?.dead && !report.result?.findings.some(f=>f.type==='former-player-reselected'&&!policy.avoidRepeat) && (report.result?.year||0)<target) {
        const {checkpoints,...result}=await page.evaluate(({policy,target})=>longPlay.batch(policy,target,50),{policy,target});
        report.result=result;
        report.checkpoints.push(...checkpoints);
        if(checkpoints.length||result.findings.length && !fs.existsSync(path.join(out,'seed-'+seed+'-finding-save.json'))){
          const raw=await page.evaluate(()=>GameStore.exportSave(s,BUILD));
          if(checkpoints.length)fs.writeFileSync(path.join(out,'seed-'+seed+'-checkpoint-save.json'),raw);
          if(result.findings.length && !fs.existsSync(path.join(out,'seed-'+seed+'-finding-save.json')))
            fs.writeFileSync(path.join(out,'seed-'+seed+'-finding-save.json'),await page.evaluate(()=>longPlay.firstFinding())||raw);
        }
        write();
        if(checkpoints.length||result.dead)console.log(seed,result.year,result.gen,result.dead,result.findings.length);
      }
    } catch(error) {
      report.error=error.message;
      report.stopped=await page.evaluate(()=>({year:s.year,gen:s.gen,event:s.event.type,hp:s.p.hp}));
      console.error(seed,report.stopped,report.error);
    } finally {
      const raw=await page.evaluate(()=>GameStore.exportSave(s,BUILD));
      fs.writeFileSync(path.join(out,'seed-'+seed+'-save.json'),raw);
      write();
      await page.close();
    }
  }
  try {
    const workers=Array.from({length:Math.min(seeds.length,Number(process.env.QA_WORKERS)||3)},async()=>{
      while(seeds.length)await test(seeds.shift());
    });
    await Promise.all(workers);
  } finally {await browser.close();server.close();}
}
if(require.main===module)main().catch(error=>{console.error(error);server.close();process.exitCode=1;});
module.exports={server,root};
