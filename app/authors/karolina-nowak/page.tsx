import SiteShell from '@/components/SiteShell';
import AuthorProfile from '@/components/AuthorProfile';
import {karolina} from '@/lib/authors';
import {pageMetadata} from '@/lib/seo';
export const metadata=pageMetadata({path:karolina.path,title:'Karolina Nowak | Author & Marketing Manager',description:'Meet Karolina Nowak, Marketing and Brand Manager at Buy and Sell Lasers, and explore her guides to laser and IPL equipment.',image:karolina.image,imageAlt:'Karolina Nowak'});
export default function Page(){return <SiteShell><AuthorProfile/></SiteShell>;}
