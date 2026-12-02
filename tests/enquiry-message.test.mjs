import {test} from 'node:test';
import assert from 'node:assert/strict';
import {enquiryMessage} from '../backend/enquiry-message.ts';
test('optional buyer details survive in the stored and emailed message',()=>{assert.equal(enquiryMessage({message:'Please arrange a viewing.'}),'Please arrange a viewing.');const body=enquiryMessage({message:'Can we discuss this?',phone:'+44 7700 900000',clinic:'Clinic',offerPrice:'1250.50'});assert.match(body,/1250.50/);assert.match(body,/subject to agreement/);assert.match(body,/Phone: \+44/);});
test('offer prices and contact fields reject invalid input',()=>{for(const offerPrice of ['-1','0','NaN','Infinity','1e5','20.999',{},'10000000'])assert.throws(()=>enquiryMessage({message:'Hello',offerPrice}));assert.throws(()=>enquiryMessage({message:'Hello',phone:'a\nb'}));assert.throws(()=>enquiryMessage({message:''}));});
