'use strict';
// Software checks only. No medication arithmetic or clinical validation.
const assert=require('node:assert/strict');
const http=require('node:http'),fs=require('node:fs'),path=require('node:path');
const {chromium,webkit}=require('playwright');
const root=process.cwd();
const server=http.createServer((req,res)=>{
 let name=decodeURIComponent(new URL(req.url,'http://localhost').pathname);
 if(name.endsWith('/'))name+='index.html';
 const file=path.resolve(root,'.'+name);
 if(!file.startsWith(root+path.sep)){res.writeHead(403).end();return;}
 fs.readFile(file,(err,data)=>{
  if(err){res.writeHead(404).end();return;}
  const mime={'.html':'text/html','.js':'application/javascript','.json':'application/json','.webmanifest':'application/manifest+json','.svg':'image/svg+xml','.png':'image/png'};
  res.setHeader('Content-Type',mime[path.extname(file)]||'application/octet-stream');
  res.setHeader('Cache-Control','no-cache');res.end(data);
 });
});
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const base='http://127.0.0.1:'+server.address().port;
 try{
 for(const engine of [chromium,webkit]){
 const browser=await engine.launch();
 try{
 for(const width of [390,1280]){
 const context=await browser.newContext({viewport:{width,height:844}});
 const page=await context.newPage(),errors=[];
 page.on('pageerror',e=>errors.push(String(e)));
 page.setDefaultTimeout(15000);
 for(const module of ['preop','procedures','peds','ob']){
  await page.goto(base+'/'+module+'/',{waitUntil:'load'});
  await page.waitForTimeout(700);
  assert((await page.locator('.oracle-build').innerText()).includes('Personal reference, not affiliated with any hospital'),module+' footer notice');
  assert.equal(await page.locator('#oracle-module-notice').count(),0,module+' no top banner');
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),module+' horizontal overflow');
 }
 await page.goto(base+'/peds/',{waitUntil:'load'});
 await page.waitForTimeout(1000);
 for(const key of ['cat-preop','cat-analgesics']){
  await page.evaluate(k=>window.ORACLE_GOTO(k),key);
  const card=page.locator('.drug').filter({has:page.locator('.d-name',{hasText:'Acetaminophen IV'})});
  assert.equal(await card.count(),1);
  assert.equal(await card.locator('.d-range').innerText(),'Reference');
  assert.equal(await card.locator('.d-ml').count(),0);
  await card.locator('.src-toggle').click();
  assert(await card.locator('.src-body').isVisible());
  assert((await card.locator('.src-body a').getAttribute('href')).includes('8481d9f3'));
 }

 // Visit every screen changed by the shared-rule refactor.
 for(const key of ['cat-nmb','cat-reversal','cat-antiemetics','b-routineGA','b-mask']){
  await page.evaluate(k=>window.ORACLE_GOTO(k),key);
  const cards=page.locator('.drug');
  assert((await cards.count())>0,key+' medication cards');
  for(const card of await cards.all()){
   // Legacy reference cards may have no right-side label or static custom text.
   // Weight-based cards explicitly show a nonnumeric suppression message.
   for(const output of await card.locator('.d-ml').all()){
    assert.equal(await output.innerText(),'No automatic dose or volume',key+' no calculated output');
   }
   assert.equal(await card.locator('.d-mg').count(),0,key+' no calculated mass');
  }
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),key+' horizontal overflow');
 }
 await page.goto(base+'/',{waitUntil:'load'});
 await page.waitForFunction(()=>['if-preop','if-proc','if-peds','if-ob'].every(id=>document.getElementById(id).contentDocument.readyState==='complete'));
 assert.equal(await page.locator('.test-build-notice').count(),0,'no top banner');
 for(const app of ['preop','proc','peds','ob']){
  await page.locator('#seg button[data-app="'+app+'"]').click();
  assert(await page.locator('#if-'+app).isVisible());
  assert((await page.frameLocator('#if-'+app).locator('.oracle-build').innerText()).includes('Personal reference, not affiliated with any hospital'),app+' footer notice');
 }
 await page.locator('#themeToggle').click();
 assert(['light','dark'].includes(await page.locator('html').getAttribute('data-theme')));
 assert.deepEqual(errors,[]);
 if(engine===chromium&&width===390){
  await page.waitForFunction(()=>navigator.serviceWorker.controller!==null);
  await page.evaluate(()=>navigator.serviceWorker.ready);
  await context.setOffline(true);
  await page.reload({waitUntil:'load'});
  assert(await page.locator('#seg').isVisible(),'home page offline');
  await context.setOffline(false);
 }
 console.log(engine.name(),width,'real-origin interface checks passed');
 await context.close();
 }
 }finally{await browser.close();}
 }
 console.log('No dose calculations tested. Cache migration from an older release and physical iOS installation remain outside this smoke test.');
 }finally{server.close();}
})().catch(e=>{console.error(e);process.exitCode=1;server.close();});
