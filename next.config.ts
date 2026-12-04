import legacyRedirects from './lib/legacy-redirects.json';
import type { NextConfig } from 'next';
const config: NextConfig = { poweredByHeader:false, images: { formats:['image/avif','image/webp'], qualities:[75,82], minimumCacheTTL:3600 }, devIndicators: false, experimental: { useTypeScriptCli: false, workerThreads: true, webpackBuildWorker: false, cpus: 2 },
  async redirects(){return legacyRedirects;},
  async headers(){return [{source:'/:path*',headers:[
    {key:'Content-Security-Policy',value:"object-src 'none'; base-uri 'self'; frame-ancestors 'none'"},
    {key:'Content-Security-Policy-Report-Only',value:"default-src 'self'; script-src 'self' 'unsafe-inline' https://www.paypal.com https://www.paypalobjects.com; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob: https:; media-src 'self' blob: https:; connect-src 'self' https://*.paypal.com https://*.paypalobjects.com; frame-src https://*.paypal.com; object-src 'none'; base-uri 'self'; frame-ancestors 'none'"},
    {key:'X-Content-Type-Options',value:'nosniff'},
    {key:'Referrer-Policy',value:'strict-origin-when-cross-origin'},
    {key:'X-Frame-Options',value:'DENY'},
    {key:'Permissions-Policy',value:'camera=(), microphone=(), geolocation=()'}
  ]},{source:'/images/:path*',headers:[{key:'Cache-Control',value:'public, max-age=3600, must-revalidate'}]}];},
  webpack(config,{dev}) {
    if(dev) config.watchOptions={...config.watchOptions,ignored:['**/node_modules/**','**/.git/**','**/work/**','**/outputs/**','**/*.sqlite*']};
    return config;
  }
};
export default config;
