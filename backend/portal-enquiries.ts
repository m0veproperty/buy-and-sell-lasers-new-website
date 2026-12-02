import {ApiError,type Marketplace,type User} from './service.ts';
import imported from '../lib/imported-machines.json' with {type:'json'};
export type PortalEnquiry={id:string;listingId:string;title:string;url:string;name:string;email:string;message:string;createdAt:number;repliedAt:number|null;notification:string};
export async function portalEnquiries(service:Marketplace){
 const [managed,native,legacy,replies]=await Promise.all([
  service.db.all<{id:string;listing_id:string;title:string;url:string;name:string;email:string;message:string;created_at:number;sent_at:number|null}>('SELECT * FROM managed_enquiries'),
  service.db.all<{id:string;listing_id:string;data:string;name:string;email:string;message:string;created_at:number}>('SELECT e.*,l.data FROM enquiries e JOIN listings l ON l.id=e.listing_id'),
  service.db.all<{id:number;listing_id:string;name:string;email:string;message:string;created_at:number}>(`SELECT e.* FROM imported_enquiries e WHERE NOT EXISTS (SELECT 1 FROM managed_enquiries m WHERE m.listing_id='import-'||e.listing_id AND m.created_at=e.created_at AND m.email=e.email AND m.message=e.message)`),
  service.db.all<{enquiry_key:string;replied_at:number}>('SELECT * FROM enquiry_replies')
 ]);
 const statuses=new Map(replies.map(r=>[r.enquiry_key,r.replied_at]));
 const rows=[...managed.map(r=>({id:'managed:'+r.id,listingId:r.listing_id,title:r.title,url:r.url,name:r.name,email:r.email,message:r.message,createdAt:r.created_at,notification:r.sent_at?'Email sent':'Email queued'})),...native.map(r=>{const d=JSON.parse(r.data);return {id:'native:'+r.id,listingId:r.listing_id,title:d.make+' '+d.model,url:'/equipment/'+r.listing_id,name:r.name,email:r.email,message:r.message,createdAt:r.created_at,notification:'Seller inbox'};}),...legacy.map(r=>({id:'imported:'+r.id,listingId:'import-'+r.listing_id,title:imported.find(m=>m.id===r.listing_id)?.title??'Machine '+r.listing_id,url:'/machines/'+r.listing_id,name:r.name,email:r.email,message:r.message,createdAt:r.created_at,notification:'Portal record'}))];
 return rows.map(r=>({...r,repliedAt:statuses.get(r.id)??null})).sort((a,b)=>b.createdAt-a.createdAt||a.id.localeCompare(b.id));
}
export async function markEnquiryReplied(service:Marketplace,user:User,id:string,input:Record<string,unknown>){
 await service.requireOperator(user);
 if(typeof input.replied!=='boolean')throw new ApiError(400,'Choose a valid reply status.');
 const match=/^(managed|native|imported):([a-zA-Z0-9-]+)$/.exec(id);
 if(!match)throw new ApiError(404,'Enquiry not found.');
 const table={managed:'managed_enquiries',native:'enquiries',imported:'imported_enquiries'}[match[1] as 'managed'|'native'|'imported'];
 if(!await service.db.get(`SELECT id FROM ${table} WHERE id=?`,match[2]))throw new ApiError(404,'Enquiry not found.');
 if(input.replied)await service.db.run('INSERT INTO enquiry_replies(enquiry_key,replied_at,operator_id) VALUES(?,?,?) ON CONFLICT(enquiry_key) DO NOTHING',id,Date.now(),user.id);
 else await service.db.run('DELETE FROM enquiry_replies WHERE enquiry_key=?',id);
 return {ok:true};
}

export async function deleteEnquiry(service:Marketplace,user:User,id:string){
 await service.requireOperator(user);
 const match=/^(managed|native|imported):([a-zA-Z0-9-]+)$/.exec(id);
 if(!match)throw new ApiError(404,'Enquiry not found.');
 const table={managed:'managed_enquiries',native:'enquiries',imported:'imported_enquiries'}[match[1] as 'managed'|'native'|'imported'];
 await service.db.write(async db=>{
   const row=await db.get<{listing_id:string;created_at:number;email:string;message:string}>(`SELECT * FROM ${table} WHERE id=?`,match[2]);
   if(!row)throw new ApiError(404,'Enquiry not found.');
   if(match[1]==='managed'&&row.listing_id.startsWith('import-'))await db.run('DELETE FROM imported_enquiries WHERE listing_id=? AND created_at=? AND email=? AND message=?',row.listing_id.slice(7),row.created_at,row.email,row.message);
   await db.run(`DELETE FROM ${table} WHERE id=?`,match[2]);
   await db.run('DELETE FROM enquiry_replies WHERE enquiry_key=?',id);
 });
 return {ok:true};
}
