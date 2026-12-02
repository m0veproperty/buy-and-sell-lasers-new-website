import {publicListingText} from '@/lib/public-listing-text';
import {notFound} from 'next/navigation';
import {Marketplace} from '@/backend/service';
import {getStore} from '@/backend/store';
import {importedMachines} from '@/backend/imported-inventory';
import SiteShell from '@/components/SiteShell';
import EquipmentEnquiry from '@/components/EquipmentEnquiry';
export const dynamic='force-dynamic';
async function machine(id:string){return (await importedMachines(new Marketplace(await getStore()))).find(r=>r.id===id&&r.state==='published');}
export async function generateMetadata({params}:{params:Promise<{id:string}>}){const r=await machine((await params).id);return r?{title:r.title+' | Buy & Sell Lasers',description:r.description.slice(0,155),openGraph:{images:[r.images[0]]}}:{robots:{index:false}};}
export default async function Page({params}:{params:Promise<{id:string}>}){const item=await machine((await params).id);if(!item)notFound();return <SiteShell><article className="page-width imported-product"><p className="eyebrow">{item.category}</p><h1>{item.title}</h1><h2>£{Number(item.price).toLocaleString('en-GB')}</h2><div className="portal-media-gallery">{item.images.map((src,i)=><a key={src} href={src} target="_blank" rel="noreferrer"><img src={src} alt={item.title+' — photograph '+(i+1)} loading={i?'lazy':'eager'}/></a>)}</div>{item.videos.map(src=><video key={src} src={src} controls preload="metadata"/>)}<h2>Full description</h2><p style={{whiteSpace:'pre-wrap'}}>{publicListingText(item.description)}</p><h2>Specifications</h2><p style={{whiteSpace:'pre-wrap'}}>{publicListingText(item.specifications)}</p><EquipmentEnquiry listingId={'import-'+item.id} privateSeller managed/></article></SiteShell>}
