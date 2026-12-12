/* Faster supplemental profile. The VM pattern comes from architecture-benchmark.js.
   It runs the same game scripts and policy with a detached DOM and memory-backed localStorage. */
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const {performance}=require('node:perf_hooks');
const {execFileSync}=require('node:child_process');
const {parseHTML}=require('linkedom');
const root=path.resolve(__dirname,'..');
const out=process.argv[2];
const seed=Number(process.argv[3]);
const target=Number(process.argv[4]);
const source=process.argv[5];
if(!out||!seed||!target)throw Error('Usage: node long-play-node.js OUTPUT_DIR SEED TARGET [START_SAVE]');
fs.mkdirSync(out,{recursive:true});
const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
const {window,document}=parseHTML(html);
const noop=()=>{};
const canvas=new Proxy(noop,{get:(_,k)=>k==='measureText'?()=>({width:20}):canvas,apply:()=>canvas});
window.HTMLCanvasElement.prototype.getContext=()=>canvas;
window.Element.prototype.getBoundingClientRect=()=>({left:0,top:0,width:480,height:216});
window.HTMLDialogElement && (window.HTMLDialogElement.prototype.showModal=noop);
window.HTMLDialogElement && (window.HTMLDialogElement.prototype.close=noop);
const local=new Map();
const localStorage={get length(){return local.size;},key:i=>[...local.keys()][i]??null,
  getItem:k=>local.get(k)??null,setItem:(k,v)=>local.set(k,String(v)),removeItem:k=>local.delete(k)};
if(source)localStorage.setItem('ancestral-life-v1',fs.readFileSync(source,'utf8'));
let randomState=Math.imul(seed,0x9e3779b1)>>>0;
const random=()=>{randomState^=randomState<<13;randomState^=randomState>>>17;randomState^=randomState<<5;return(randomState>>>0)/4294967296;};
const context=vm.createContext({
  window,document,localStorage,navigator:{},location:{search:'',href:'http://localhost/'},
  performance,Blob,Response,TextEncoder,TextDecoder,CompressionStream,DecompressionStream,btoa,atob,
  console,random,confirm:()=>true,getComputedStyle:()=>({getPropertyValue:()=>''}),
  requestAnimationFrame:noop,cancelAnimationFrame:noop,setInterval:noop,clearInterval:noop,
  setTimeout:(fn,ms,...args)=>setTimeout(fn,ms===650?0:ms,...args),clearTimeout,
  fetch:async()=>({ok:false}),longPlayPeriodic:true,crypto:globalThis.crypto
});
const run=(text,name)=>vm.runInContext(text,context,{filename:name||'long-play-node'});
const files=[...html.matchAll(/<script src="([^"?]+)/g)].map(m=>m[1]);
for(const file of files)run(fs.readFileSync(path.join(root,file),'utf8').replace(/startGame\(\);\s*$/,''),file);
const longevity=process.env.QA_LONGEVITY==='1';
const policy={children:longevity?0:3,village:longevity?0:4,fight:false,economy:false,lineage:!longevity,
  longevity,avoidRepeat:process.env.QA_AVOID_REPEAT==='1'};
context.policy=policy;
context.target=target;
async function main(){
  await run(`(async()=>{Math.random=random;const restored=await GameStore.load();if(restored.error)throw Error(restored.error);
    s=restored.state||fresh();gameReady=true;render();await GameStore.flush();})()`);
  run(fs.readFileSync(path.join(__dirname,'long-play-policy.js'),'utf8'),'long-play-policy.js');
  const initial=run('({build:BUILD,year:s.year,sex:s.p.sex,base:s.p.base,age:s.p.age,mode:GameStore.status().mode})');
  const report={seed,target,initial,policy,startSave:source&&path.basename(source),periodic:true,
    commit:execFileSync('git',['rev-parse','HEAD'],{cwd:root,encoding:'utf8'}).trim(),
    mode:'Node / detached DOM / memory localStorage',checkpoints:[],pageErrors:[]};
  const name=path.join(out,'seed-'+seed);
  const write=()=>fs.writeFileSync(name+'.json',JSON.stringify(report));
  try {
    report.checkpoints.push(await run('longPlay.checkpoint()'));
    while(!report.result?.dead&&!report.result?.findings.some(f=>f.type==='former-player-reselected'&&!policy.avoidRepeat)&&(report.result?.year||0)<target){
      const {checkpoints,...result}=await run('longPlay.batch(policy,target,100)');
      report.result=result;
      report.checkpoints.push(...checkpoints);
      for(const checkpoint of checkpoints)
        fs.writeFileSync(name+'-year-'+checkpoint.year+'-save.json',run('longPlay.checkpointSave('+checkpoint.year+')'));
      if(result.findings.length&&!fs.existsSync(name+'-finding-save.json'))
        fs.writeFileSync(name+'-finding-save.json',run('longPlay.firstFinding()'));
      write();
      console.log(seed,result.year,result.gen,result.dead,result.findings.length,Math.round(process.memoryUsage().heapUsed/1024**2)+'MiB');
    }
  } catch(error) {
    report.error=error.stack;
    report.stopped=run('({year:s.year,gen:s.gen,event:s.event.type,hp:s.p.hp})');
    console.error(error);
    process.exitCode=1;
  } finally {
    fs.writeFileSync(name+'-save.json',run('GameStore.exportSave(s,BUILD)'));
    write();
  }
}
main().catch(error=>{console.error(error);process.exitCode=1;});
