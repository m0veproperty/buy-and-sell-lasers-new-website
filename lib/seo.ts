import type {Metadata} from 'next';
import {absoluteUrl,assetUrl,siteName} from './site.ts';

export const publicPages = [
  {path:'/', title:'Buy & Sell Lasers | Pre-Owned Aesthetic Equipment',description:'Buy and sell pre-owned laser, IPL and aesthetic equipment. Compare real listings, explore practical buying guides and connect directly with sellers.'},
  {path:'/shop',title:'Pre-Owned Laser & Aesthetic Equipment for Sale',description:'Browse pre-owned laser, IPL, skin treatment and body-contouring equipment. Compare models, asking prices, photographs and seller information.'},
  {path:'/sell-your-laser',title:'Sell Your Laser or Aesthetic Machine',description:'Prepare your laser or aesthetic equipment listing, compare seller packages and share the photographs, condition and service details buyers need.'},
  {path:'/about',title:'About Buy & Sell Lasers',description:'Learn about the specialist marketplace connecting clinics, salons and professionals buying and selling pre-owned laser and aesthetic equipment.'},
  {path:'/choose-us',title:'How Buying & Selling Equipment Works',description:'Understand how to browse equipment, compare listings, contact sellers and prepare your own aesthetic machine for sale on Buy & Sell Lasers.'},
  {path:'/contact',title:'Contact Buy & Sell Lasers',description:'Contact the Buy & Sell Lasers team with marketplace, buying or listing questions. Include the machine reference so we can help with your enquiry.'},
  {path:'/blog',title:'Laser & IPL Buying Guides by Karolina Nowak',description:'Read practical guides to laser and IPL costs, machine comparisons, maintenance, finance and selling equipment, written by Karolina Nowak.'},
  {path:'/privacy-policy',title:'Privacy Policy',description:'Read how Buy & Sell Lasers handles personal information, marketplace enquiries, account data and privacy requests, including contact details.'},
  {path:'/terms-and-conditions',title:'Terms & Conditions',description:'Read the terms for using Buy & Sell Lasers, listing aesthetic equipment, contacting sellers and using the marketplace services.'},
  {path:'/editorial-policy',title:'Editorial Approach & Corrections',description:'How Buy & Sell Lasers presents equipment guides, sources, author information, illustrative images, article updates and corrections.'},
];

export function pageMetadata({path,title,description,image='/og-image.png',imageAlt=siteName,noindex=false}:{path:string;title:string;description:string;image?:string;imageAlt?:string;noindex?:boolean}):Metadata {
  const fullTitle=title.includes('| Buy & Sell Lasers')||path==='/'?title:`${title} | ${siteName}`;
  return {title:fullTitle,description,alternates:{canonical:absoluteUrl(path)},
    openGraph:{type:'website',siteName,title:fullTitle,description,url:absoluteUrl(path),locale:'en_GB',images:[{url:assetUrl(image),alt:imageAlt}]},
    twitter:{card:'summary_large_image',title:fullTitle,description,images:[{url:assetUrl(image),alt:imageAlt}]},
    ...(noindex?{robots:{index:false,follow:true}}:{})};
}
