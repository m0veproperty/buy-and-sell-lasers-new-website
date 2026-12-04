import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync,readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {join} from 'node:path';
import {guides,articleWordCount,articleSchema} from '../lib/guides.ts';
import {karolina} from '../lib/authors.ts';
import {absoluteUrl} from '../lib/site.ts';
import {editorialArticles,editorialSources} from '../lib/editorial-articles.ts';

test('the article batch has unique routes, keywords, sources and image assets',()=>{
  assert.equal(editorialArticles.length,20);
  assert.equal(guides.length,24);
  assert.equal(new Set(guides.map(article=>article.slug)).size,guides.length);
  for(const article of guides){
    assert.match(article.slug,/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
    assert.ok(article.title.trim().length>15);
    assert.ok(article.keyword.trim().length>5);
    assert.ok(article.sections.length>=4);
    assert.ok(article.sections.every(([heading,body])=>heading.trim()&&body.trim().length>40));
    assert.ok(existsSync(join(process.cwd(),'public','images',`${article.image}.webp`)),`Missing image: ${article.image}`);
    for(const id of article.sources)assert.ok(editorialSources[id],`Unknown source ${id} on ${article.slug}`);
  }
});

test('every guide meets the editorial length, imagery, author and date contract',()=>{
 const hashes=new Set();
 for(const article of guides){
  const count=articleWordCount(article);
  assert.ok(count>=1100&&count<=1500,`${article.slug}: ${count} body words`);
  assert.equal(article.authorId,karolina.id);
  assert.ok(article.imageAlt.length>15&&article.imageCaption.length>20);
  assert.ok(article.imageWidth>600&&article.imageHeight>400);
  const hash=createHash('sha256').update(readFileSync(join(process.cwd(),'public','images',`${article.image}.webp`))).digest('hex');
  assert.ok(!hashes.has(hash),`Reused article image: ${article.slug}`);hashes.add(hash);
  assert.match(article.modifiedAt,/T\d\d:\d\d:\d\d[+-]\d\d:\d\d$/);
  assert.ok(Date.parse(article.modifiedAt)<=Date.now());
  if(article.publishedAt)assert.ok(Date.parse(article.publishedAt)<=Date.parse(article.modifiedAt));
  const schema=articleSchema(article);
  assert.equal(schema.author['@type'],'Person');
  assert.equal(schema.author.url,absoluteUrl(karolina.path));
  assert.equal(schema.wordCount,count);
  assert.equal(schema.dateModified,article.modifiedAt);
  assert.equal(schema.datePublished,article.publishedAt);
  assert.equal(new Set(article.sections.map(([heading])=>heading)).size,article.sections.length);
 }
 assert.ok(guides.filter(article=>articleWordCount(article)>=1400).length>=2,'Include longer, detailed guides.');
});
