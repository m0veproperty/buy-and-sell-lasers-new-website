import {test} from 'node:test';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {openStore} from '../backend/store.ts';
import {Marketplace} from '../backend/service.ts';
import {wordpressInventory} from '../backend/operator-inventory.ts';
import legacy from '../lib/legacy-machine-details.json' with {type:'json'};
import imports from '../lib/imported-machines.json' with {type:'json'};

test('inventory thumbnails and galleries never fall back to WordPress media',async t=>{
 const old=process.env.MARKETPLACE_WORDPRESS_INVENTORY;
 const db=await openStore(':memory:');
 t.after(()=>{db.close();if(old===undefined)delete process.env.MARKETPLACE_WORDPRESS_INVENTORY;else process.env.MARKETPLACE_WORDPRESS_INVENTORY=old;});
 process.env.MARKETPLACE_WORDPRESS_INVENTORY=JSON.stringify({machines:[
  {id:5390,title:'Lumenis LightSheer EP',status:'publish',image:'https://buyandselllasers.com/wp-content/uploads/old.jpg'},
  {id:999999,title:'Future import',status:'draft',image:'https://buyandselllasers.com/wp-content/uploads/future.jpg',images:['//buyandselllasers.com/wp-content/uploads/future.jpg']}
 ]});
 const {machines}=await wordpressInventory(new Marketplace(db));
 assert.equal(machines[0].image,legacy['5390'].images[0]);
 assert.equal(machines[1].image,undefined);assert.deepEqual(machines[1].images,[]);
});

test('all bundled legacy and scheduled media have local files',()=>{
 const paths=[...Object.values(legacy).flatMap(m=>m.images),...imports.flatMap(m=>[...m.images,...m.videos])];
 assert(paths.length>0);
 for(const path of paths){assert.match(path,/^\/(images|videos)\//);assert(existsSync(new URL('../public'+path,import.meta.url)),path);}
});
