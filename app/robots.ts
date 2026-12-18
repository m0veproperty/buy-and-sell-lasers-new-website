import type {MetadataRoute} from 'next';
import {absoluteUrl} from '@/lib/site';

export default function robots():MetadataRoute.Robots{
  return {
    rules:process.env.VERCEL_ENV==='preview'?{userAgent:'*',disallow:'/'}:{userAgent:'*',allow:['/','/api/marketplace/photos/'],disallow:['/account','/portal','/operator','/api/','/homepage-split-preview','/sell-my-laser/']},
    sitemap:absoluteUrl('/sitemap.xml')
  };
}
