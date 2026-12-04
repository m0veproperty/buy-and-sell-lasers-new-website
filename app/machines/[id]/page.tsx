import {publicListingText} from '@/lib/public-listing-text';
import {notFound} from 'next/navigation';
import {Marketplace} from '@/backend/service';
import {getStore} from '@/backend/store';
import {importedMachines} from '@/backend/imported-inventory';
import SiteShell from '@/components/SiteShell';
import ListingDetail from '@/components/ListingDetail';
import {pageMetadata} from '@/lib/seo';
import ProductStructuredData from '@/components/ProductStructuredData';
export const dynamic='force-dynamic';
async function machine(id:string){return (await importedMachines(new Marketplace(await getStore()))).find(r=>r.id===id&&r.state==='published');}
export async function generateMetadata({params}:{params:Promise<{id:string}>}){const r=await machine((await params).id);return r?pageMetadata({path:'/machines/'+r.id,title:r.title,description:publicListingText(r.description).slice(0,155),image:r.images[0],imageAlt:r.title}):{robots:{index:false}};}
export default async function Page({params}:{params:Promise<{id:string}>}){const item=await machine((await params).id);if(!item)notFound();return <SiteShell><ProductStructuredData path={'/machines/'+item.id} name={item.title} description={publicListingText(item.description)} brand={item.brand} images={item.images}/><ListingDetail item={{id:item.id,brand:item.brand??'',model:item.title,year:'Not stated',category:item.category,price:Number(item.price),photos:item.images,videos:item.videos,description:publicListingText(item.description),specifications:publicListingText(item.specifications),conditionGrade:'Not stated',conditionNotes:'Review the seller description and photographs for the reported condition.',history:'Ask for dated service and usage records.',accessories:'Check the full description above and confirm the included handpieces and accessories with the seller.',nativeId:'import-'+item.id,privateSeller:true,managed:true}}/></SiteShell>;}
