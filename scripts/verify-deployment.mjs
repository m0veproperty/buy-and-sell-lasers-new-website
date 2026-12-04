import {mkdirSync,writeFileSync} from 'node:fs';
import {siteUrl} from '../lib/site.ts';
import redirects from '../lib/legacy-redirects.json' with {type:'json'};

const base=process.env.AUDIT_BASE||siteUrl;
const output=process.env.AUDIT_OUTPUT||'../audit';
mkdirSync(output,{recursive:true});
const get=path=>fetch(new URL(path,base),{redirect:'manual',signal:AbortSignal.timeout(25000)});
const index=await get('/sitemap.xml');
const indexXml=await index.text();
const sections=[...indexXml.matchAll(/<loc>(.*?)<\/loc>/g)].map(m=>m[1]);
const sectionsResult=[],entries=[];
for(const section of sections){
 const r=await get(new URL(section).pathname);const xml=await r.text();
 const urls=[...xml.matchAll(/<url>([\s\S]*?)<\/url>/g)].map(m=>({url:m[1].match(/<loc>(.*?)<\/loc>/)?.[1],modified:m[1].match(/<lastmod>(.*?)<\/lastmod>/)?.[1]}));
 entries.push(...urls);sectionsResult.push({section,status:r.status,contentType:r.headers.get('content-type'),count:urls.length});
}
const pages=[];
for(let i=0;i<entries.length;i+=6)await Promise.all(entries.slice(i,i+6).map(async entry=>{
 const path=new URL(entry.url).pathname;const r=await get(path);const html=await r.text();
 pages.push({...entry,status:r.status,canonical:html.match(/rel="canonical" href="([^"]+)"/)?.[1],robots:html.match(/name="robots" content="([^"]+)"/)?.[1],h1:(html.match(/<h1(?:\s|>)/g)||[]).length});
}));
const redirectResults=[];
for(let i=0;i<redirects.length;i+=6)await Promise.all(redirects.slice(i,i+6).map(async rule=>{
 const r=await get(rule.source);await r.body?.cancel();const location=r.headers.get('location');
 const destination=await get(rule.destination);await destination.body?.cancel();
 redirectResults.push({...rule,status:r.status,location,destinationStatus:destination.status});
}));
const home=await get('/');await home.body?.cancel();
const missing=await get('/this-page-does-not-exist-seo-check');await missing.body?.cancel();
const robots=await get('/robots.txt');const robotsText=await robots.text();
const api=await get('/api/marketplace/home-machines');await api.body?.cancel();
// Empty input must fail validation without creating a contact; a foreign Origin must fail earlier.
const formOrigin=[];
for(const origin of [new URL(base).origin,'https://origin-check.invalid']){
 const r=await fetch(new URL('/api/marketplace/contact',base),{method:'POST',headers:{'Content-Type':'application/json',Origin:origin},body:'{}'});
 formOrigin.push({origin,status:r.status});await r.body?.cancel();
}
const report={base,checkedAt:new Date().toISOString(),indexStatus:index.status,sections:sectionsResult,pages,redirects:redirectResults,notFoundStatus:missing.status,robots:robotsText,headers:{nosniff:home.headers.get('x-content-type-options'),csp:home.headers.get('content-security-policy'),frameOptions:home.headers.get('x-frame-options'),poweredBy:home.headers.get('x-powered-by'),hsts:home.headers.get('strict-transport-security'),apiCacheControl:api.headers.get('cache-control')}};
report.issues=[
 ...(formOrigin[0].status!==400||formOrigin[1].status!==403?[{type:'form origin or validation',formOrigin}]:[]),
 ...pages.filter(p=>p.status!==200||!p.canonical||new URL(p.canonical).href!==new URL(p.url).href||p.h1!==1||/noindex/.test(p.robots??'')).map(p=>({type:'page',...p})),
 ...redirectResults.filter(r=>![301,308].includes(r.status)||r.destinationStatus!==200||new URL(r.location||'/',base).pathname!==r.destination).map(r=>({type:'redirect',...r})),
 ...(new Set(entries.map(e=>e.url)).size!==entries.length?[{type:'duplicate sitemap URL'}]:[]),
 ...(missing.status!==404?[{type:'invalid 404'}]:[]),
];
report.formOrigin=formOrigin;
writeFileSync(output+'/deployment-check.json',JSON.stringify(report,null,2));
console.log(JSON.stringify({base,indexStatus:report.indexStatus,sections:sectionsResult,pages:pages.length,redirects:redirectResults.length,notFoundStatus:missing.status,headers:report.headers,issues:report.issues},null,2));
if(report.issues.length)process.exitCode=1;
