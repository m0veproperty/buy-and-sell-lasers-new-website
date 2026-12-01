import {getStore} from '@/backend/store';
import {Marketplace} from '@/backend/service';
import {importedMachines} from '@/backend/imported-inventory';
export const dynamic='force-dynamic';
import type {MetadataRoute} from 'next';
import {guides} from '@/lib/guides';
import {categories,listings} from '@/lib/listings';

const base=process.env.SITE_URL||'https://buy-and-sell-lasers-new-website.vercel.app';
const url=(path:string)=>new URL(path,base).toString();

export default async function sitemap():Promise<MetadataRoute.Sitemap>{
  const imported=(await importedMachines(new Marketplace(await getStore()))).filter(r=>r.state==='published');
  const pages=['/','/shop/','/sell-your-laser/','/about/','/choose-us/','/contact/','/blog/'];
  return [
    ...imported.map(r=>({url:url('/machines/'+r.id),lastModified:new Date(r.plannedPublication)})),
    ...pages.map(path=>({url:url(path)})),
    ...categories.map(category=>({url:url(category.path)})),
    ...listings.filter(listing=>listing.id!=='vcombo').map(listing=>({url:url(listing.path)})),
    ...guides.map(guide=>({url:url(`/${guide.slug}/`),lastModified:guide.publishedAt?new Date(`${guide.publishedAt}T00:00:00Z`):undefined}))
  ];
}
