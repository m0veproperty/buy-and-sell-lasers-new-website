import test from 'node:test';
import assert from 'node:assert/strict';
import {absoluteUrl,canonicalPath,jsonLd,siteUrl} from '../lib/site.ts';
import {sitemapIndex,sitemapXml,sitemapKinds,indexableEquipmentEntries} from '../lib/sitemaps.ts';
import {listings} from '../lib/listings.ts';
import {publicPages,pageMetadata} from '../lib/seo.ts';
import redirects from '../lib/legacy-redirects.json' with {type:'json'};

test('public canonical URLs stay on the verified domain and exclude queries and trailing slashes',()=>{
 assert.equal(siteUrl,'https://www.buyandselllasers.com');
 assert.equal(absoluteUrl('/blog/?ref=test#top'),siteUrl+'/blog');
 assert.equal(absoluteUrl('/'),siteUrl+'/');
 for(const page of publicPages){const metadata=pageMetadata(page);assert.equal(metadata.alternates.canonical,absoluteUrl(page.path));assert.equal(metadata.openGraph.url,absoluteUrl(page.path));}
 assert.equal(new Set(publicPages.map(p=>p.description)).size,publicPages.length);
});
test('sitemaps escape values, deduplicate canonical entries and use truthful optional timestamps',()=>{
 const xml=sitemapXml([{path:'/guide/',images:['/images/a.webp?x=1&y=2']},{path:'/guide',modified:'2026-12-04T00:00:00+00:00',images:['/images/a.webp?x=1&y=2']}]);
 assert.equal((xml.match(/<url>/g)||[]).length,1);
 assert.ok(xml.includes('&amp;y=2'));
 assert.ok(xml.includes('<lastmod>2026-12-04T00:00:00+00:00</lastmod>'));
 assert.equal((sitemapIndex().match(/<sitemap>/g)||[]).length,sitemapKinds.length);
 assert.ok(!sitemapXml([{path:'/about'}]).includes('<lastmod>'));
});
test('redirects are permanent, unique and do not loop or point to another configured redirect',()=>{
 const sources=new Set(redirects.map(r=>canonicalPath(r.source)));
 assert.equal(sources.size,redirects.length);
 for(const redirect of redirects){assert.equal(redirect.permanent,true);assert.notEqual(canonicalPath(redirect.source),canonicalPath(redirect.destination));assert.ok(!sources.has(canonicalPath(redirect.destination)),`Redirect chain: ${redirect.source}`);}
});

test('the live equipment feed cannot reintroduce a noindex demonstration page into the sitemap',()=>{
 const demo=listings.find(item=>item.id==='vcombo');
 const entries=indexableEquipmentEntries([{href:demo.path},{href:demo.path.replace(/\/$/,'')},{href:'/inventory/placeholder',featured:false},{href:'/equipment/published-item',image:'/images/example.webp',featured:true},{image:'/images/missing-link.webp'}]);
 assert.deepEqual(entries,[{path:'/equipment/published-item',images:['/images/example.webp']}]);
});
test('JSON-LD safely serializes content containing HTML delimiters',()=>{
 const serialized=jsonLd({name:'</script><script>alert(1)</script>'});
 assert.ok(!serialized.includes('<'));
 assert.equal(JSON.parse(serialized).name,'</script><script>alert(1)</script>');
});
