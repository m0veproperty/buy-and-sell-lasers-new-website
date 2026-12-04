import {enquiryMessage} from './enquiry-message.ts';
import {randomUUID} from 'node:crypto';
import {ApiError,Marketplace,text} from './service.ts';
import {importedMachines} from './imported-inventory.ts';
import {wordpressInventory} from './operator-inventory.ts';
import {listings} from '../lib/listings.ts';

const recipient='info@buyandselllasers.com';
export async function enquiryListing(service:Marketplace,id:string){
  if(id.startsWith('import-')){
    const item=(await importedMachines(service)).find(r=>r.id===id.slice(7)&&r.state==='published');
    if(item)return {title:item.title,path:'/machines/'+item.id};
  }else{
    const inventory=await wordpressInventory(service,{includeContacts:false});
    const example=id.startsWith('catalog-')?listings.find(r=>r.id===id.slice(8)):undefined;
    const item=inventory?.machines.find(r=>example?r.slug===example.path.split('/').at(-2):'wp-'+r.id===id);
    if(item?.status==='publish'&&item.classification!=='unclassified')return {title:item.title,path:example?.path??'/inventory/'+item.id};
  }
  throw new ApiError(404,'This listing is not accepting enquiries.');
}
type Enquiry={id:string;listing_id:string;title:string;url:string;name:string;email:string;message:string;created_at:number;sent_at:number|null};
export async function sendManagedEnquiry(service:Marketplace,id:string){
  const row=await service.db.get<Enquiry>('SELECT * FROM managed_enquiries WHERE id=? AND sent_at IS NULL',id);
  if(!row)return;
  const {RESEND_API_KEY:key,MARKETPLACE_EMAIL_FROM:from}=process.env;
  if(!key||!from)throw new ApiError(503,'Enquiry email is awaiting sender configuration.');
  const response=await fetch('https://api.resend.com/emails',{method:'POST',headers:{Authorization:'Bearer '+key,'Content-Type':'application/json','Idempotency-Key':'enquiry/'+row.id},body:JSON.stringify({from,to:[recipient],reply_to:row.email,subject:'Machine enquiry: '+row.title.replace(/[\r\n]/g,' ').slice(0,160)+' ['+row.listing_id+']',text:`New machine enquiry\n\nMachine: ${row.title}\nReference: ${row.listing_id}\nListing: ${row.url}\n\nFrom: ${row.name}\nEmail: ${row.email}\nReceived: ${new Date(row.created_at).toISOString()}\n\nMessage:\n${row.message}\n\nReply to this email to contact the enquirer.`}),signal:AbortSignal.timeout(8000),cache:'no-store'});
  if(!response.ok)throw new ApiError(503,'Enquiry email remains queued.');
  const result=await response.json() as {id?:string};if(!result.id)throw new ApiError(503,'Enquiry email remains queued.');
  await service.db.run('UPDATE managed_enquiries SET sent_at=?,provider_id=? WHERE id=? AND sent_at IS NULL',Date.now(),result.id,id);
  console.info('Machine enquiry notification accepted.',{enquiryId:id});
}
export async function submitManagedEnquiry(service:Marketplace,listingId:string,input:Record<string,unknown>){
  const item=await enquiryListing(service,listingId);
  const name=text(input.name,'Name',120,1),email=text(input.email,'Email',254,3).trim(),message=validatedEnquiryMessage(input);
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))throw new ApiError(400,'Enter a valid email address.');
  const id=randomUUID(),created=Date.now(),url=new URL(item.path,process.env.APP_ORIGIN||'https://buy-and-sell-lasers-new-website.vercel.app').href;
  await service.db.write(async db=>{
    await db.run('INSERT INTO managed_enquiries(id,listing_id,title,url,name,email,message,created_at) VALUES(?,?,?,?,?,?,?,?)',id,listingId,item.title,url,name,email,message,created);
    if(listingId.startsWith('import-'))await db.run('INSERT INTO imported_enquiries(listing_id,name,email,message,created_at) VALUES(?,?,?,?,?)',listingId.slice(7),name,email,message,created);
  });
  try{await sendManagedEnquiry(service,id);}catch{console.error('Machine enquiry notification remains queued.');}
  return {ok:true,id};
}
export async function retryManagedEnquiries(service:Marketplace){
  const rows=await service.db.all<{id:string}>('SELECT id FROM managed_enquiries WHERE sent_at IS NULL ORDER BY created_at LIMIT 20');
  let sent=0;for(const row of rows){try{await sendManagedEnquiry(service,row.id);sent++;}catch{}}
  return {sent,pending:rows.length-sent};
}

function validatedEnquiryMessage(input:Record<string,unknown>){try{return enquiryMessage(input);}catch(error){throw new ApiError(400,error instanceof Error?error.message:'Invalid enquiry.');}}
