import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {guideEnhancements} from '../lib/guide-enhancements.ts';
import {guides} from '../lib/guides.ts';
test('every article has two distinct local supporting illustrations and complete decision aids',()=>{
 const hashes=new Set();assert.equal(Object.keys(guideEnhancements).length,guides.length);
 for(const guide of guides){const extra=guideEnhancements[guide.slug];assert(extra,guide.slug);assert.equal(extra.figures.length,2);assert.equal(extra.steps.length,4);assert(extra.callout.length>50);assert(extra.table.rows.length>=3);for(const row of extra.table.rows)assert.equal(row.length,extra.table.columns.length);
  for(const figure of extra.figures){assert.match(figure.src,/^\/images\/guides\/diagrams\/[a-z0-9-]+\.svg$/);const path=new URL('../public'+figure.src,import.meta.url);assert(existsSync(path));const svg=readFileSync(path,'utf8');assert(!/(?:<script|<foreignObject|href=|onload=)/i.test(svg));assert(svg.includes('<title')&&svg.includes('<desc'));assert(figure.alt.length>35&&figure.caption.length>30);const hash=createHash('sha256').update(svg).digest('hex');assert(!hashes.has(hash));hashes.add(hash);}
 }
 assert.equal(hashes.size,48);
});
