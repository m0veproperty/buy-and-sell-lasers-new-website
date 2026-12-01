import test from 'node:test';
import assert from 'node:assert/strict';
import {publicationState} from '../lib/publication-state.ts';
test('scheduled equipment remains private until its exact publication time',()=>{
 const date='2026-12-05T09:00:00Z',time=Date.parse(date);
 assert.equal(publicationState(true,date,time-1),'scheduled');
 assert.equal(publicationState(true,date,time),'published');
 assert.equal(publicationState(true,date,time+100000),'published');
 assert.equal(publicationState(false,date,time+100000),'paused');
 assert.equal(publicationState(true,'invalid',time),'scheduled');
});
