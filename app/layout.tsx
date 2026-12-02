import type { Metadata } from 'next';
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
export const metadata: Metadata = {
 metadataBase: new URL(process.env.SITE_URL||'https://buy-and-sell-lasers-new-website.vercel.app'),
 title: 'Buy & Sell Lasers | Your next laser. A clearer choice.',
 description: 'Explore pre-owned laser and aesthetic equipment. Inspect real listings, compare the details and connect directly with sellers.',
 openGraph: {type: 'website', siteName: 'Buy & Sell Lasers', title: 'Buy & Sell Lasers | Your next laser. A clearer choice.', description: 'Discover pre-owned laser and aesthetic equipment for your clinic.', images: [{url:'/og-image.png',width:1200,height:630,alt:'Buy & Sell Lasers — Real equipment. New possibilities.'}]},
 twitter: {card: 'summary_large_image', images: ['/og-image.png']},
 icons: {icon: [{url:'/icon.svg',type:'image/svg+xml'},{url:'/favicon.png',type:'image/png',sizes:'32x32'}],apple:'/apple-touch-icon.png'},
 robots: { index: true, follow: true },
};
export default function RootLayout({children}:{children:React.ReactNode}) {
 return <html lang="en-GB"><body>{children}</body></html>;
}
