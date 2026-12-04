import {chromium,firefox,webkit} from 'playwright';
import {mkdirSync,writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const base=process.env.AUDIT_BASE||'http://127.0.0.1:3120',output=process.env.AUDIT_OUTPUT||'../audit/safeguards';
const engine=process.env.AUDIT_BROWSER||'chromium';mkdirSync(output,{recursive:true});
const browser=await ({chromium,firefox,webkit}[engine]).launch({headless:true,...(engine==='chromium'&&process.platform==='win32'?{channel:'msedge'}:{})});
const checks=[];const check=async(name,fn)=>{try{await fn();checks.push({name,passed:true});console.log('PASS '+name);}catch(e){checks.push({name,passed:false,error:e.message});console.log('FAIL '+name+': '+e.message.split('\n')[0]);}};
const context=await browser.newContext({viewport:{width:390,height:844}});
await context.addInitScript(()=>{
 window.__loaderShows=0;new MutationObserver(records=>{for(const r of records)if(r.target.id==='first-visit-preloader'&&!r.target.hidden)window.__loaderShows++;}).observe(document,{subtree:true,attributes:true,attributeFilter:['hidden']});
});
// Hold an otherwise ordinary font request so the initial loader can be inspected before load.
await context.route('**/fonts/inter-latin.woff2',async route=>{await new Promise(r=>setTimeout(r,1800));await route.continue().catch(()=>{});});
const page=await context.newPage();
await check('First visit displays the branded nonblocking indicator',async()=>{
 await page.goto(base+'/blog',{waitUntil:'commit'});
 await page.locator('#first-visit-preloader').waitFor({state:'visible',timeout:3000});
 assert.equal(await page.locator('#first-visit-preloader').evaluate(el=>getComputedStyle(el).pointerEvents),'none');
 assert.equal(await page.locator('#first-visit-preloader').getAttribute('aria-hidden'),'true');
 assert.equal(await page.locator('h1').isVisible(),true);
 if(engine==='chromium'){
  const capture=await context.newCDPSession(page);
  const {data}=await capture.send('Page.captureScreenshot',{format:'png'});
  writeFileSync(output+'/first-visit-preloader.png',Buffer.from(data,'base64'));await capture.detach();
 }
});
await check('Preloader clears within its hard timeout',async()=>{await page.waitForTimeout(1000);assert.equal(await page.locator('#first-visit-preloader').isVisible(),false);});
await check('Repeat visits in the tab do not show the preloader',async()=>{await page.reload({waitUntil:'networkidle'});assert.equal(await page.evaluate(()=>window.__loaderShows),0);assert.equal(await page.locator('#first-visit-preloader').isVisible(),false);});
await context.close();
for(const mode of ['reduced-motion','blocked-storage','no-javascript','failed-app-javascript'])await check('Preloader remains safe with '+mode,async()=>{
 const c=await browser.newContext({javaScriptEnabled:mode!=='no-javascript',reducedMotion:mode==='reduced-motion'?'reduce':'no-preference'});
 try{
  if(mode==='blocked-storage')await c.addInitScript(()=>{Storage.prototype.getItem=()=>{throw new Error('Storage disabled');};});
  if(mode==='failed-app-javascript')await c.route('**/_next/static/**/*.js',r=>r.abort());
  const p=await c.newPage();await p.goto(base+'/blog',{waitUntil:'networkidle'});await p.waitForTimeout(900);
  assert.equal(await p.locator('#first-visit-preloader').isVisible(),false);assert.equal(await p.locator('h1').isVisible(),true);
 }finally{await c.close();}
});
const security=await browser.newContext();await security.addInitScript(()=>{window.__csp=[];addEventListener('securitypolicyviolation',e=>window.__csp.push({directive:e.effectiveDirective,blocked:e.blockedURI,disposition:e.disposition}));});
const s=await security.newPage();
for(const path of ['/','/shop','/blog','/authors/karolina-nowak','/laser-hair-removal-machine-cost-uk','/laser-hair-removal-machines/aw3-schnelle-ultra-2024','/contact','/sell-your-laser','/account','/portal'])await check('CSP permits legitimate resources on '+path,async()=>{
 const response=await s.goto(base+path,{waitUntil:'load'});assert.ok(response.headers()['content-security-policy']?.includes("default-src 'self'"));
 if(path==='/account')await s.locator('input[type=email]').waitFor({state:'visible'});
 await s.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
 assert.deepEqual(await s.evaluate(()=>window.__csp),[]);
});
await check('Enforced CSP blocks an unauthorised external script',async()=>{
 await s.route('https://csp-test.invalid/**',r=>r.fulfill({contentType:'text/javascript',body:'window.__unexpectedScript=true'}));
 await s.evaluate(()=>new Promise(resolve=>{const script=document.createElement('script');script.src='https://csp-test.invalid/check.js';script.onload=script.onerror=()=>resolve();document.head.append(script);}));
 assert.equal(await s.evaluate(()=>!!window.__unexpectedScript),false);
 assert.ok((await s.evaluate(()=>window.__csp)).some(e=>e.disposition==='enforce'&&e.blocked.includes('csp-test.invalid')));
});
await browser.close();writeFileSync(output+'/browser-safeguards.json',JSON.stringify({base,engine,checkedAt:new Date().toISOString(),checks},null,2));
if(checks.some(x=>!x.passed))process.exitCode=1;
