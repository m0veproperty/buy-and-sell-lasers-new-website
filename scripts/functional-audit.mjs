import {chromium,firefox,webkit} from 'playwright';
import {mkdirSync,writeFileSync,readFileSync} from 'node:fs';
import assert from 'node:assert/strict';

const base=process.env.AUDIT_BASE||'https://www.buyandselllasers.com';
const output=process.env.AUDIT_OUTPUT||'../audit/followup';
mkdirSync(output,{recursive:true});
const engine=process.env.AUDIT_BROWSER||'chromium';
const browser=await ({chromium,firefox,webkit}[engine]).launch({headless:true,...(engine==='chromium'&&process.platform==='win32'?{channel:'msedge'}:{})});
const context=await browser.newContext({viewport:{width:1440,height:1000},acceptDownloads:true});
const page=await context.newPage();
page.setDefaultTimeout(10000);
const fixture=process.env.AUDIT_INVENTORY_FILE?JSON.parse(readFileSync(process.env.AUDIT_INVENTORY_FILE,'utf8')):process.env.AUDIT_INVENTORY_URL?await(await fetch(process.env.AUDIT_INVENTORY_URL)).json():null;
const checks=[],errors=[],mutations=[];
page.on('pageerror',error=>errors.push(error.message));
// This audit must not send messages, create accounts or charge a card.
await context.route('**/api/marketplace/**',async route=>{
 if(!['GET','HEAD'].includes(route.request().method())){mutations.push(route.request().url());await route.abort();}
 else if(fixture&&new URL(route.request().url()).pathname==='/api/marketplace/home-machines')await route.fulfill({json:fixture});
 else await route.continue();
});
async function check(name,fn){try{await fn();checks.push({name,passed:true});console.log('PASS '+name);}catch(error){checks.push({name,passed:false,error:error.message});console.log('FAIL '+name+': '+error.message.split('\n')[0]);}}
try{
 await page.goto(base,{waitUntil:'networkidle'});
 await check('Homepage inventory loads when approached',async()=>{await page.locator('.equipment-showcase').scrollIntoViewIfNeeded();await page.locator('.equipment-tile').first().waitFor();assert.ok(await page.locator('.equipment-tile').count()>0);});
 await check('Equipment menu opens and closes with Escape',async()=>{
  const trigger=page.getByRole('button',{name:'Buy equipment',exact:true});await trigger.click();
  assert.equal(await trigger.getAttribute('aria-expanded'),'true');
  await page.locator('.equipment-panel a').first().waitFor({state:'visible'});
  assert.ok(await page.locator('.equipment-panel a:visible').count()>=7);
  await page.keyboard.press('Escape');assert.equal(await trigger.getAttribute('aria-expanded'),'false');
 });
 await check('Homepage search and clear',async()=>{
  const input=page.getByRole('textbox',{name:'Search machines'});await input.fill('AW3');
  assert.ok(await page.locator('.equipment-tile').count()>0);
  for(const text of await page.locator('.equipment-tile h4').allTextContents())assert.match(text,/AW3/i);
  await input.fill('not-a-real-machine-audit');assert.equal(await page.locator('.equipment-tile').count(),0);await input.fill('');
 });
 await check('Inspection tabs support arrow keys',async()=>{
  await page.getByRole('tab',{name:'Overview',exact:true}).click();await page.keyboard.press('ArrowRight');
  assert.equal(await page.getByRole('tab',{name:'Condition',exact:true}).getAttribute('aria-selected'),'true');
  assert.match(await page.getByRole('tabpanel').innerText(),/details that count/i);
 });
 await page.goto(base+'/shop',{waitUntil:'networkidle'});
 await check('Catalogue search, empty state and reset',async()=>{
  const count=await page.locator('.equipment-result-card').count();assert.ok(count>0);
  await page.getByRole('textbox',{name:'Search equipment'}).fill('no-match-audit');assert.equal(await page.locator('.equipment-result-card').count(),0);
  await page.getByRole('button',{name:'Reset filters',exact:true}).first().click();assert.equal(await page.locator('.equipment-result-card').count(),count);
 });
 await check('Catalogue progressively reveals all results and resets its batch',async()=>{
  const total=Number(await page.locator('.catalogue-v2-toolbar [role=status] strong').innerText());
  assert.equal(await page.locator('.equipment-result-card').count(),Math.min(12,total));
  while(await page.getByRole('button',{name:'Show more machines'}).count())await page.getByRole('button',{name:'Show more machines'}).click();
  assert.equal(await page.locator('.equipment-result-card').count(),total);
  await page.getByRole('textbox',{name:'Search equipment'}).fill('Lynton');
  await page.getByRole('textbox',{name:'Search equipment'}).fill('');
  assert.equal(await page.locator('.equipment-result-card').count(),Math.min(12,total));
  await page.getByRole('button',{name:'Reset filters',exact:true}).first().click();
  assert.equal(await page.locator('.equipment-result-card').count(),Math.min(12,total));
 });
 await check('Manufacturer and price filters work',async()=>{
  await page.getByLabel('Manufacturer',{exact:true}).selectOption('Lynton');
  assert.ok(await page.locator('.equipment-result-card').count()>0);
  for(const text of await page.locator('.equipment-result-card h3').allTextContents())assert.match(text,/Lynton/i);
  await page.getByRole('button',{name:'Reset filters',exact:true}).first().click();await page.getByLabel('Maximum price',{exact:true}).selectOption('10000');
  for(const price of await page.locator('.equipment-result-bottom>strong').allTextContents())assert.ok(Number(price.replace(/[^\d.]/g,''))<=10000&&!price.includes('enquiry'));
 });
 await check('Price sort is ascending',async()=>{
  await page.getByLabel('Sort by',{exact:true}).selectOption('low');const prices=(await page.locator('.equipment-result-bottom>strong').allTextContents()).map(t=>Number(t.replace(/[^\d.]/g,'')));
  assert.deepEqual(prices,[...prices].sort((a,b)=>a-b));
 });
 await page.goto(base+'/laser-hair-removal-machines/aw3-schnelle-ultra-2024',{waitUntil:'networkidle'});
 await check('Save listing persists across reload and can be cleared',async()=>{
  await page.getByRole('button',{name:'Save listing',exact:true}).click();await page.reload({waitUntil:'networkidle'});
  assert.equal(await page.getByRole('button',{name:'Saved on this device'}).getAttribute('aria-pressed'),'true');
  await page.getByRole('button',{name:'Saved on this device'}).click();assert.equal(await page.getByRole('button',{name:'Save listing',exact:true}).getAttribute('aria-pressed'),'false');
 });
 await check('Gallery changes image and closes with Escape',async()=>{
  await page.getByRole('button',{name:'Enlarge equipment photograph'}).click();const image=page.locator('dialog img');const initial=await image.getAttribute('src');
  await page.getByRole('button',{name:'Next photograph',exact:true}).click();assert.notEqual(await image.getAttribute('src'),initial);await page.keyboard.press('Escape');assert.equal(await page.locator('dialog').isVisible(),false);
 });
 await check('Enquiry validation rejects missing or invalid fields',async()=>{
  await page.getByRole('link',{name:'Message seller'}).click();const form=page.locator('#product-enquiry-form form');
  assert.equal(await form.evaluate(f=>f.checkValidity()),false);
  await form.getByLabel('Name',{exact:true}).fill('Audit test - not sent');await form.getByLabel('Email',{exact:true}).fill('invalid-email');await form.getByLabel('Message',{exact:true}).fill('Audit only. This will not be sent.');
  assert.equal(await form.evaluate(f=>f.checkValidity()),false);await form.getByLabel('Email',{exact:true}).fill('audit@example.invalid');
  assert.equal(await form.evaluate(f=>f.checkValidity()),true);
  await form.getByLabel('Suggest a price in GBP (optional)').fill('-1');assert.equal(await form.evaluate(f=>f.checkValidity()),false);
 });
 await page.goto(base+'/contact',{waitUntil:'networkidle'});
 await check('Contact email composer validates and explains draft behavior',async()=>{
  assert.match(await page.locator('.form-note').innerText(),/Nothing is sent/);
  assert.equal(await page.locator('form').evaluate(f=>f.checkValidity()),false);
  assert.equal(await page.locator('a[href="mailto:contact@buyandselllasers.com"]').count(),1);
 });
 await page.goto(base+'/sell-your-laser',{waitUntil:'networkidle'});await page.getByRole('link',{name:'Choose basic',exact:true}).click();
 await page.waitForURL('**/sell-my-laser/basic');await page.waitForLoadState('networkidle');
 await check('Seller draft required fields and three-step review',async()=>{
  assert.equal(await page.locator('.draft-form form').evaluate(f=>f.checkValidity()),false);
  for(const [label,value]of Object.entries({'Manufacturer':'Audit test','Model':'Not for publication','Year':'2024','Asking price (£)':'1000','Town / country':'Test location'}))await page.getByLabel(label,{exact:true}).fill(value);
  await page.getByRole('button',{name:'Add condition details'}).click();await page.getByLabel('Condition and known faults',{exact:true}).fill('Audit only; no actual machine or transaction.');
  await page.getByRole('button',{name:'Review draft'}).click();assert.match(await page.locator('.draft-checkpoint').innerText(),/has not been submitted/);
 });
 await check('Seller draft download contains entered details',async()=>{
  const [download]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:'Download draft',exact:true}).click()]);await download.saveAs(output+'/test-draft.txt');
  const content=readFileSync(output+'/test-draft.txt','utf8');assert.match(content,/NOT SUBMITTED/);assert.match(content,/Audit test/);
 });
 await check('Draft transfers to account without submission',async()=>{
  await page.getByRole('button',{name:'View seller account'}).click();await page.waitForURL('**/account');
  assert.match(await page.evaluate(()=>sessionStorage.getItem('laser-listing-draft')),/Not for publication/);
  assert.match(await page.locator('body').innerText(),/sign in|log in|account/i);
  await page.locator('input[type=email]').waitFor({state:'visible'});
 });
 for(const width of [320,390,768])await check(`Homepage reflows at ${width}px`,async()=>{
  await page.setViewportSize({width,height:900});await page.goto(base,{waitUntil:'networkidle'});assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
 });
 await check('Mobile menu closes and restores focus',async()=>{
  await page.setViewportSize({width:390,height:844});await page.getByRole('button',{name:'Open menu',exact:true}).click();await page.keyboard.press('Escape');
  assert.equal(await page.getByRole('button',{name:'Open menu',exact:true}).evaluate(el=>el===document.activeElement),true);
 });
 await check('Reduced-motion preference is respected',async()=>{
  await page.emulateMedia({reducedMotion:'reduce'});await page.reload({waitUntil:'networkidle'});assert.ok(await page.locator('.reduced-experience').count());
 });
}finally{
 const result={base,engine,checkedAt:new Date().toISOString(),checks,errors,attemptedServerMutations:mutations};
 writeFileSync(output+'/functional-audit.json',JSON.stringify(result,null,2));console.log(JSON.stringify(result,null,2));await browser.close();
 if(checks.some(c=>!c.passed)||errors.length||mutations.length)process.exitCode=1;
}
