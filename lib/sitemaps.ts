import {absoluteUrl,assetUrl} from './site.ts';
export const sitemapKinds=['pages','articles','categories','authors','equipment'] as const;
export type SitemapEntry={path:string;modified?:string;images?:string[]};
const escape=(value:string)=>value.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&apos;');
export function sitemapIndex(){return '<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+sitemapKinds.map(kind=>`<sitemap><loc>${absoluteUrl(`/sitemaps/${kind}.xml`)}</loc></sitemap>`).join('')+'</sitemapindex>';}
export function sitemapXml(entries:SitemapEntry[]){
 const unique=[...new Map(entries.map(entry=>[absoluteUrl(entry.path),entry])).values()];
 return '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">'+unique.map(entry=>`<url><loc>${escape(absoluteUrl(entry.path))}</loc>${entry.modified?`<lastmod>${escape(entry.modified)}</lastmod>`:''}${(entry.images??[]).map(src=>`<image:image><image:loc>${escape(assetUrl(src))}</image:loc></image:image>`).join('')}</url>`).join('')+'</urlset>';
}
export const xmlHeaders={'Content-Type':'application/xml; charset=utf-8','Cache-Control':'public, max-age=0, must-revalidate','X-Content-Type-Options':'nosniff'};
