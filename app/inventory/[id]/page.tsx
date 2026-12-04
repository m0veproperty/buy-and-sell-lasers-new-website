import {notFound,permanentRedirect} from 'next/navigation';
import {Marketplace} from '@/backend/service';
import {getStore} from '@/backend/store';
import {wordpressInventory} from '@/backend/operator-inventory';
import SiteShell from '@/components/SiteShell';
import ListingDetail from '@/components/ListingDetail';
import {publicProductCopy} from '@/lib/public-product-copy';
import {publicListingText} from '@/lib/public-listing-text';
import {pageMetadata} from '@/lib/seo';
import {listings} from '@/lib/listings';
import {canonicalPath} from '@/lib/site';
import ProductStructuredData from '@/components/ProductStructuredData';
export const dynamic='force-dynamic';
async function getMachine(id:string){return (await wordpressInventory(new Marketplace(await getStore()),{includeContacts:false}))?.machines.find(r=>String(r.id)===id&&r.status==='publish'&&r.classification!=='unclassified');}
export async function generateMetadata({params}:{params:Promise<{id:string}>}){const item=await getMachine((await params).id);return item?pageMetadata({path:listings.find(listing=>listing.path.split('/').at(-2)===item.slug)?.path??'/inventory/'+item.id,title:item.title,description:publicListingText(publicProductCopy[item.id]??item.description??'').trim().slice(0,155)||`Review photographs and available details for ${item.title}. Confirm the configuration, condition and service records with the marketplace team.`,image:item.images?.[0]??'/og-image.png',imageAlt:item.title,noindex:item.classification==='demo'}):{robots:{index:false}};}
export default async function Page({params}:{params:Promise<{id:string}>}){
 const item=await getMachine((await params).id);if(!item)notFound();
 const featured=listings.find(listing=>listing.id!=='vcombo'&&listing.path.split('/').at(-2)===item.slug);
 if(featured)permanentRedirect(canonicalPath(featured.path));
 const facts=JSON.parse(process.env.MARKETPLACE_HOME_PRODUCT_FACTS??'{}')[item.id];
 const brand=item.manufacturer==='Not stated'?'':item.manufacturer;
 const model=brand&&item.title.toLowerCase().startsWith(brand.toLowerCase()+' ')?item.title.slice(brand.length+1):item.title;
 return <SiteShell><ProductStructuredData path={'/inventory/'+item.id} name={item.title} description={publicListingText(publicProductCopy[item.id]??item.description??'')} brand={item.manufacturer} images={item.images??[]}/><ListingDetail item={{id:'wp-'+item.id,brand,model,year:facts?.year||'To confirm',category:item.categories[0]||'Other equipment',price:facts?.price??null,photos:item.images?.length?item.images:item.image?[item.image]:[],description:publicListingText(publicProductCopy[item.id]||item.description||'Contact us for more information about this machine.'),conditionGrade:item.conditionGrade,conditionNotes:'Ask about current condition and any known faults.',history:'Request service records and usage information.',accessories:'Confirm the handpieces and accessories included.',nativeId:'wp-'+item.id,managed:true,privateSeller:item.classification==='demo'}}/></SiteShell>;
}
