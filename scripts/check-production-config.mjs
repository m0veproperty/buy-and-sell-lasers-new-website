import {siteUrl} from '../lib/site.ts';
if(process.env.VERCEL_ENV==='production'){
 if(process.env.APP_ORIGIN!==siteUrl)throw new Error(`Production APP_ORIGIN must equal the canonical origin ${siteUrl}; otherwise public form submissions and payment returns break.`);
 if(!['live','sandbox'].includes(process.env.PAYPAL_MODE??''))throw new Error('Production PAYPAL_MODE must explicitly select live or sandbox.');
 console.log('Production form and payment origin matches the canonical website.');
}else console.log('Production-only configuration check skipped outside Vercel production.');
