import {guides} from '@/lib/guides';
import {categories,listings} from '@/lib/listings';
import {karolina} from '@/lib/authors';
import {publicPages} from '@/lib/seo';
import {sitemapXml,xmlHeaders,type SitemapEntry} from '@/lib/sitemaps';
import {getStore} from '@/backend/store';
import {Marketplace} from '@/backend/service';
import {homeMachines} from '@/backend/home-machines';
export const dynamic='force-dynamic';
export async function GET(_request:Request,{params}:{params:Promise<{kind:string}>}){
 const {kind}=await params;
 let entries:SitemapEntry[];
 switch(kind){
  case 'pages.xml':entries=publicPages.map(page=>({path:page.path}));break;
  case 'articles.xml':entries=guides.map(guide=>({path:`/${guide.slug}`,modified:guide.modifiedAt,images:[`/images/${guide.image}.webp`]}));break;
  case 'categories.xml':entries=categories.map(category=>({path:category.path}));break;
  case 'authors.xml':entries=[{path:karolina.path,modified:'2026-12-04T00:00:00+00:00',images:[karolina.image]}];break;
  case 'equipment.xml':{
   // Same publication and expiry rules as the public catalogue. Never expose drafts.
   const machines=await homeMachines(new Marketplace(await getStore()));
   entries=machines.flatMap(machine=>machine.href?[{path:machine.href,images:machine.image?[machine.image]:[]}]:[]);
   entries.push(...listings.filter(item=>item.id!=='vcombo').map(item=>({path:item.path,images:[`/images/${item.image}.webp`]})));
   break;
  }
  default:return new Response('Not found',{status:404,headers:{'Content-Type':'text/plain; charset=utf-8'}});
 }
 return new Response(sitemapXml(entries),{headers:xmlHeaders});
}
