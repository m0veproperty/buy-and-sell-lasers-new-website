import type { Metadata, Viewport } from 'next';
import {absoluteUrl,assetUrl,siteUrl,siteName,contactEmail} from '@/lib/site';
import StructuredData from '@/components/StructuredData';
import FirstVisitPreloader from '@/components/FirstVisitPreloader';
import './globals.css';
import './journey.css';
import './refinements.css';
import './direction-v2.css';
import './direction-v3.css';
import './direction-v4.css';
import './interior.css';
import './account.css';
import './category.css';
import './aura.css';
import './seller.css';
import './editorial-refresh.css';
import './product-refresh.css';
import './editorial-responsive.css';
import './category-refresh.css';
import './polish.css';
import './marketplace-design.css';
import './editorial-author.css';
import './first-visit.css';
export const metadata: Metadata = {
 metadataBase: new URL(siteUrl),
 title: 'Buy & Sell Lasers | Your next laser. A clearer choice.',
 description: 'Explore pre-owned laser and aesthetic equipment. Inspect real listings, compare the details and connect directly with sellers.',
 openGraph: {type: 'website', siteName: 'Buy & Sell Lasers', title: 'Buy & Sell Lasers | Your next laser. A clearer choice.', description: 'Discover pre-owned laser and aesthetic equipment for your clinic.', images: [{url:'/og-image.png',width:1200,height:630,alt:'Buy & Sell Lasers — Real equipment. New possibilities.'}]},
 twitter: {card: 'summary_large_image', images: ['/og-image.png']},
 icons: {icon: [{url:'/icon.svg',type:'image/svg+xml'},{url:'/favicon.png',type:'image/png',sizes:'32x32'}],apple:'/apple-touch-icon.png'},
 robots: { index: process.env.VERCEL_ENV!=='preview', follow: true },
};
export const viewport:Viewport={themeColor:'#17365f',width:'device-width',initialScale:1};
export default function RootLayout({children}:{children:React.ReactNode}) {
 return <html lang="en-GB"><body><StructuredData data={{'@context':'https://schema.org','@graph':[
  {'@type':'Organization','@id':absoluteUrl('/')+'#organization',name:siteName,url:siteUrl,logo:{'@type':'ImageObject',url:assetUrl('/apple-touch-icon.png')},email:contactEmail},
  {'@type':'WebSite','@id':absoluteUrl('/')+'#website',url:siteUrl,name:siteName,inLanguage:'en-GB',publisher:{'@id':absoluteUrl('/')+'#organization'}},
 ]}}/>{children}<FirstVisitPreloader/></body></html>;
}
