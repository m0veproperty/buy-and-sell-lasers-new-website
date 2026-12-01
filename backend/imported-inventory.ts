import {publicationState} from '../lib/publication-state.ts';
import records from '../lib/imported-machines.json';
import {ApiError,Marketplace,text,type User} from './service.ts';
export type ImportedMachine=typeof records[number]&{enabled:boolean;state:string};
export async function importedMachines(service:Marketplace,now=Date.now()):Promise<ImportedMachine[]>{
 const rows=await service.db.all<{id:string;planned_publication:string;enabled:number}>('SELECT * FROM imported_schedules');
 return records.map(r=>{const override=rows.find(x=>x.id===r.id);const plannedPublication=override?.planned_publication??r.plannedPublication;const enabled=override?Boolean(override.enabled):true;return {...r,plannedPublication,enabled,state:publicationState(enabled,plannedPublication,now)};});
}
export async function updateImportedSchedule(service:Marketplace,user:User,id:string,input:Record<string,unknown>){
 await service.requireOperator(user);
 if(!records.some(r=>r.id===id))throw new ApiError(404,'Machine not found.');
 const date=String(input.plannedPublication);if(!Number.isFinite(Date.parse(date))||typeof input.enabled!=='boolean')throw new ApiError(400,'Choose a valid publication date and publishing status.');
 await service.db.run('INSERT INTO imported_schedules(id,planned_publication,enabled,updated_at) VALUES(?,?,?,?) ON CONFLICT(id) DO UPDATE SET planned_publication=excluded.planned_publication,enabled=excluded.enabled,updated_at=excluded.updated_at',id,new Date(date).toISOString(),input.enabled?1:0,Date.now());
 return {ok:true};
}
export async function importedEnquiry(service:Marketplace,id:string,input:Record<string,unknown>){
 const item=(await importedMachines(service)).find(r=>r.id===id&&r.state==='published');if(!item)throw new ApiError(404,'Listing not available.');
 const name=text(input.name,'Name',120,1),email=text(input.email,'Email',254,3),message=text(input.message,'Message',5000,1);
 if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))throw new ApiError(400,'Enter a valid email address.');
 await service.db.run('INSERT INTO imported_enquiries(listing_id,name,email,message,created_at) VALUES(?,?,?,?,?)',id,name,email,message,Date.now());return {ok:true};
}
