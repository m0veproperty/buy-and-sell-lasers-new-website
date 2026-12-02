import legacyDetails from '../lib/legacy-machine-details.json' with {type:'json'};
import {ApiError,Marketplace,text,type User} from './service.ts';
import {categoriesForWordPress,conditionForWordPress,manufacturerForWordPress,type EquipmentCategory} from '../lib/equipment-taxonomy.ts';

export type Classification = 'genuine'|'demo'|'unclassified';
export type ListingContact = {name:string;email:string;phone:string;package:string;durationDays:number|null;expires:string|null};
export type WordPressMachine = {
  id:number;
  title:string;
  slug:string;
  status:'publish'|'draft';
  source:string|null;
  pluginStatus:string|null;
  paymentStatus:string|null;
  classification:Classification;
  note:string;
  image?:string;
  images?:string[];
  description?:string;
  sourceUrl?:string;
  contact?:ListingContact;
  categories:EquipmentCategory[];
  manufacturer:string;
  conditionGrade:string;
};

type Snapshot = {capturedAt:string;machines:Omit<WordPressMachine,'classification'|'note'|'contact'|'categories'|'manufacturer'|'conditionGrade'>[]};

function snapshot(){
  const raw=process.env.MARKETPLACE_WORDPRESS_INVENTORY;
  if(!raw)return null;
  const inventory=JSON.parse(raw) as Snapshot;
  // Removed by the site owner; exclude it even from older imported snapshots.
  return {...inventory,machines:inventory.machines.filter(machine=>machine.id!==10149)};
}

export async function wordpressInventory(service:Marketplace,{includeContacts=true}={}){
  const inventory=snapshot();
  if(!inventory)return null;
  const labels=await service.db.all<{product_id:number;label:Classification;note:string}>(
    'SELECT product_id,label,note FROM wordpress_inventory_labels');
  const byId=new Map(labels.map(label=>[label.product_id,label]));
  const rawContacts=includeContacts?process.env.MARKETPLACE_WORDPRESS_CONTACTS:undefined;
  const contacts=rawContacts?JSON.parse(rawContacts) as Record<string,ListingContact>:{};
  return {...inventory,machines:inventory.machines.map(machine=>{
    const details=(legacyDetails as Record<string,{description:string;images:string[];sourceUrl:string}>)[String(machine.id)];
    // Only local copies may be rendered. Source URLs are provenance, never a media fallback.
    const local=(src:string)=>/^\/(?:images|videos|api\/marketplace\/photos)\//.test(src)&&!src.includes('\\');
    const images=(details?.images??machine.images??[]).filter(local);
    const image=images[0]??(machine.image&&local(machine.image)?machine.image:undefined);
    const classification=byId.get(machine.id)?.label??(machine.source==='laser_market_form'?'genuine':'demo');
    return {
      ...machine,...details,images,image,classification,
      categories:categoriesForWordPress(machine.id,machine.title),
      manufacturer:manufacturerForWordPress(machine.title),
      conditionGrade:conditionForWordPress(machine.title),
      note:byId.get(machine.id)?.note??(machine.source==='laser_market_form'
        ?'Submitted through the Laser Market form.'
        :'No Laser Market form submission. Classified as a placeholder by the site owner’s rule.'),
      contact:classification==='genuine'?contacts[machine.id]:undefined
    };
  })};
}

export async function labelWordPressMachine(service:Marketplace,user:User,id:string,input:Record<string,unknown>){
  await service.requireOperator(user);
  const productId=Number(id);
  if(!Number.isSafeInteger(productId)||!snapshot()?.machines.some(machine=>machine.id===productId)){
    throw new ApiError(404,'WordPress machine not found.');
  }
  const label=input.classification;
  if(label!=='genuine'&&label!=='demo'&&label!=='unclassified')throw new ApiError(400,'Choose a classification.');
  const note=text(input.note??'','Classification note',500,label==='unclassified'?0:1);
  await service.db.run(`INSERT INTO wordpress_inventory_labels VALUES(?,?,?,?,?)
    ON CONFLICT(product_id) DO UPDATE SET label=excluded.label,note=excluded.note,
    operator_id=excluded.operator_id,updated_at=excluded.updated_at`,productId,label,note,user.id,Date.now());
  return {classification:label,note};
}
