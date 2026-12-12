const {chromium}=require('playwright');
const {server,root}=require('./long-play');
const fs=require('node:fs');
const path=require('node:path');
const crypto=require('node:crypto');
const saves=path.join(root,'docs/architecture-refactor/stage8-round2-data');
const digest=value=>crypto.createHash('sha256').update(JSON.stringify(value)).digest('hex');
async function main(){
 const source=process.argv[2]||root, out=process.argv[3];
 const memoryOnly=process.env.QA_MEMORY_ONLY==='1';
 const ioOnly=process.env.QA_IO_ONLY==='1';
 const fixtures=[['500',path.join(root,'tests/benchmark-fixtures/year-500.json')],...Object.entries({
  1000:'former-player-repeat-before.json',2523:'people-view-2523-save.json',5020:'repeated-succession-5000-range-save.json',10000:'longevity-10000-save.json'
 }).map(([year,file])=>[year,path.join(saves,file)])];
 const browser=await chromium.launch({executablePath:process.env.QA_CHROMIUM,args:['--no-sandbox','--disable-gpu','--enable-precise-memory-info',...(memoryOnly?['--js-flags=--expose-gc']:[])]});
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 const url='http://127.0.0.1:'+server.address().port+'/';
 const results=[];
 try{
  for(const [year,file] of fixtures){
   const page=await browser.newPage({viewport:{width:390,height:844}});
   await page.route('**/*',async route=>{
    if(!route.request().url().startsWith(url))return route.abort();
    const name=new URL(route.request().url()).pathname;
    const local=path.join(source,name==='/'?'index.html':name);
    if(!fs.existsSync(local)||!fs.statSync(local).isFile())return route.fulfill({status:404});
    return route.fulfill({path:local});
   });
   await page.goto(url);
   await page.locator('.gameTitleScreen').click();
   await page.waitForFunction(()=>gameReady);
   const raw=fs.readFileSync(file,'utf8');
   if(ioOnly){
    const timings=await page.evaluate(async raw=>{
     await GameStore.flush();
     s=GameData.decode(raw).state;normalizeWorld();
     const save=[],load=[];
     for(let i=0;i<11;i++){
      let t=performance.now();await GameStore.save(s,BUILD);if(i)save.push(performance.now()-t);
      t=performance.now();const loaded=await GameStore.load();if(!loaded.state)throw Error(loaded.error);
      if(i)load.push(performance.now()-t);
     }
     return {save,load};
    },raw);
    results.push({fixture:year,timings});
    fs.writeFileSync(out,JSON.stringify(results,null,2)+'\n');
    await page.close();
    continue;
   }
   if(memoryOnly){
    const heap=await page.evaluate(raw=>{
     const samples=[];
     for(let n=0;n<6;n++){
      s=GameData.decode(raw).state;normalizeWorld();
      globalThis.gc();
      if(n)samples.push(performance.memory.usedJSHeapSize);
     }
     return samples;
    },raw);
    results.push({fixture:year,heap});
    fs.writeFileSync(out,JSON.stringify(results,null,2)+'\n');
    await page.close();
    continue;
   }
   const measured=await page.evaluate(async raw=>{
    await GameStore.flush();
    const restore=()=>{s=GameData.decode(raw).state;normalizeWorld();};
    restore();render();await GameStore.flush();
    $('inlineInfo').hidden=false;
    const html=()=>$('inlineDetails').innerHTML;
    const output={};
    const layout=()=>void $('inlineDetails').offsetHeight;
    const samples=async(fn,setup=()=>{})=>{
     const values=[];
     for(let n=0;n<6;n++){await setup();const t=performance.now();await fn();if(n)values.push(performance.now()-t);}
     return values;
    };
    const people=knownPeople();
    const relations=()=>withAncestorQuery(()=>people.map(n=>[n.fid,bloodRelation(s.p,n),kinCategory(s.p,n),kinLabel(s.p,n),marriageRelationship(s.p,n),enemy(n)]));
    output.relations=relations();
    output.heirs=heirCandidates().map(c=>[c.n.fid,c.relation,c.pending,chiefInheritanceChance(s.ancestors.at(-1)||s.p,c.n)]);
    output.people={};
    for(const filter of ['all','single','married','enemy','injured','abducted','family']){
     if(filter==='family')familyTree();else{peopleFilter=filter;peopleView();}
     output.people[filter]=html();
    }
    peopleFilter='all';
    const measures={
     known:()=>knownPeople(), people:()=>{peopleView();layout();},
     familyRelations:()=>withAncestorQuery(()=>{const members=householdIds();return people.map(n=>familyRelationHere(n,members));}),
     labels:()=>withAncestorQuery(()=>people.map(n=>kinLabel(s.p,n))),
     graph:()=>familyGraph(), tree:()=>{familyTree();layout();}
    };
    const timings={};
    for(const [name,fn] of Object.entries(measures))timings[name]=await samples(fn);
    timings.annual=await samples(()=>tick(),restore);
    restore();
    timings.save=await samples(()=>GameStore.save(s,BUILD));
    timings.load=await samples(()=>GameStore.load());
    return {year:s.year,people:people.length,heap:performance.memory?.usedJSHeapSize,timings,output};
   },raw);
   const {output,...row}=measured;
   results.push({...row,fixture:year,displayHash:digest(output.people),relationHash:digest(output.relations),heirs:output.heirs});
   fs.writeFileSync(out,JSON.stringify(results,null,2)+'\n');
   console.log(year,'complete');
   await page.close();
  }
 }finally{await browser.close();server.close();}
}
main().catch(error=>{console.error(error);process.exitCode=1;});
