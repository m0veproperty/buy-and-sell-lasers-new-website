import {chromium} from 'playwright';
import {writeFileSync,mkdirSync} from 'node:fs';
import {guides} from '../lib/guides.ts';
import {publicPages} from '../lib/seo.ts';
import {categories,listings} from '../lib/listings.ts';
import {absoluteUrl} from '../lib/site.ts';

const base=process.env.AUDIT_BASE||'http://127.0.0.1:3100';
const output=process.env.AUDIT_OUTPUT||'../audit';
mkdirSync(output,{recursive:true});
const browser=await chromium.launch({headless:true,channel:'msedge'});
const context=await browser.newContext({viewport:{width:1440,height:1000}});
const page=await context.newPage();
const sitemapPaths=[];
const sitemap=await (await fetch(base+'/sitemap.xml')).text();
for(const section of [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map(m=>new URL(m[1]).pathname)){
 const xml=await (await fetch(base+section)).text();
 sitemapPaths.push(...[...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map(m=>new URL(m[1]).pathname));
}
const paths=[...new Set([...sitemapPaths,...publicPages.map(x=>x.path),...categories.map(x=>x.path.replace(/\/$/,'')),...listings.filter(x=>x.id!=='vcombo').map(x=>x.path.replace(/\/$/,'')),...guides.map(x=>'/'+x.slug),'/authors/karolina-nowak'])];
const results=[],links=new Set(),assets=new Set(),errors=[];
page.on('pageerror',e=>errors.push(e.message));
for(const path of paths){
 const response=await page.goto(base+path,{waitUntil:'domcontentloaded'});
 const data=await page.evaluate(()=>{
  const schemas=[...document.querySelectorAll('script[type="application/ld+json"]')].map(s=>JSON.parse(s.textContent));
  return {title:document.title,description:document.querySelector('meta[name="description"]')?.content,canonical:document.querySelector('link[rel="canonical"]')?.href,h1:document.querySelectorAll('h1').length,robots:document.querySelector('meta[name="robots"]')?.content,ogUrl:document.querySelector('meta[property="og:url"]')?.content,ogImage:document.querySelector('meta[property="og:image"]')?.content,schemas,links:[...document.querySelectorAll('a[href]')].map(a=>a.getAttribute('href')),assets:[...document.querySelectorAll('img')].map(i=>i.getAttribute('src')),bodyWords:[...document.querySelectorAll('.article-body p')].map(p=>p.textContent).join(' ').trim().split(/\s+/).filter(Boolean).length,authorLinks:document.querySelectorAll('a[href="/authors/karolina-nowak"]').length,dates:[...document.querySelectorAll('.article-dates time')].map(t=>({value:t.dateTime,text:t.textContent})),overflow:document.documentElement.scrollWidth>innerWidth};
 });
 for(const link of data.links)if(link?.startsWith('/')&&!link.startsWith('//'))links.add(link.split('#')[0]);
 for(const asset of data.assets)if(asset?.startsWith('/'))assets.add(asset);
 const issues=[];
 if(response.status()!==200)issues.push('status '+response.status());
 if(data.h1!==1)issues.push('H1 count '+data.h1);
 if(data.canonical!==absoluteUrl(path))issues.push('canonical '+data.canonical);
 if(!data.description)issues.push('missing description');
 if(!data.ogUrl||new URL(data.ogUrl).href!==absoluteUrl(path))issues.push('OG URL '+data.ogUrl);
 if(data.overflow)issues.push('horizontal overflow');
 if(guides.some(g=>'/'+g.slug===path)){
  if(data.bodyWords<1100||data.bodyWords>1500)issues.push('body words '+data.bodyWords);
  if(data.authorLinks<3)issues.push('missing author links');
  if(!data.schemas.some(s=>s['@type']==='BlogPosting'))issues.push('missing article schema');
 }
 const {links:_,assets:__,...saved}=data;results.push({path,status:response.status(),...saved,issues});
}
for(const key of ['title','description']){
 const groups=new Map();
 for(const result of results){const group=groups.get(result[key])||[];group.push(result);groups.set(result[key],group);}
 for(const group of groups.values())if(group.length>1)for(const result of group)result.issues.push('duplicate '+key);
}
const linkResults=[];
for(const path of links){if(!path||path.startsWith('/api/'))continue;const r=await context.request.get(base+path,{maxRedirects:0});linkResults.push({path,status:r.status(),location:r.headers().location});}
const assetResults=[];
for(const path of assets){const r=await context.request.get(base+path);assetResults.push({path,status:r.status()});}
const mobile=[];
for(const width of [320,390,768])for(const path of ['/authors/karolina-nowak','/blog','/laser-hair-removal-machine-cost-uk','/laser-hair-removal-machines/aw3-schnelle-ultra-2024','/contact']){
 await page.setViewportSize({width,height:900});await page.goto(base+path,{waitUntil:'networkidle'});
 mobile.push({path,width,...await page.evaluate(()=>({overflow:document.documentElement.scrollWidth>innerWidth,brokenImages:[...document.images].filter(i=>i.complete&&!i.naturalWidth).map(i=>i.src)}))});
}
await page.setViewportSize({width:1440,height:1000});await page.goto(base+'/authors/karolina-nowak',{waitUntil:'networkidle'});await page.screenshot({path:output+'/author-desktop.png',fullPage:false});
await page.goto(base+'/laser-hair-removal-machine-cost-uk',{waitUntil:'networkidle'});await page.screenshot({path:output+'/article-desktop.png',fullPage:false});
await page.setViewportSize({width:390,height:844});await page.goto(base+'/laser-hair-removal-machine-cost-uk',{waitUntil:'networkidle'});await page.screenshot({path:output+'/article-mobile.png',fullPage:false});
const notFound=await context.request.get(base+'/this-page-does-not-exist-seo-check');
const report={base,checkedAt:new Date().toISOString(),pages:results,links:linkResults,assets:assetResults,mobile,errors,notFoundStatus:notFound.status()};
writeFileSync(output+'/site-audit.json',JSON.stringify(report,null,2));
console.log(JSON.stringify({pages:results.length,pageIssues:results.filter(x=>x.issues.length),brokenLinks:linkResults.filter(x=>x.status>=400),redirectedLinks:linkResults.filter(x=>x.status>=300&&x.status<400),brokenAssets:assetResults.filter(x=>x.status>=400),mobileIssues:mobile.filter(x=>x.overflow||x.brokenImages.length),errors,notFoundStatus:notFound.status()},null,2));
await browser.close();
if(results.some(x=>x.issues.length)||linkResults.some(x=>x.status>=300)||assetResults.some(x=>x.status>=400)||mobile.some(x=>x.overflow||x.brokenImages.length)||errors.length||notFound.status()!==404)process.exitCode=1;
