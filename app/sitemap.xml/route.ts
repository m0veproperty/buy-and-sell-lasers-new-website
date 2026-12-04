import {sitemapIndex,xmlHeaders} from '@/lib/sitemaps';
export function GET(){return new Response(sitemapIndex(),{headers:xmlHeaders});}
