import type { NextConfig } from 'next';
const config: NextConfig = { images: { unoptimized: true }, devIndicators: false, experimental: { useTypeScriptCli: false, workerThreads: true, webpackBuildWorker: false, cpus: 2 },
  async headers(){return [{source:'/:path*',headers:[
    {key:'X-Content-Type-Options',value:'nosniff'},
    {key:'Referrer-Policy',value:'strict-origin-when-cross-origin'},
    {key:'X-Frame-Options',value:'DENY'},
    {key:'Permissions-Policy',value:'camera=(), microphone=(), geolocation=()'}
  ]}];},
  webpack(config,{dev}) {
    if(dev) config.watchOptions={...config.watchOptions,ignored:['**/node_modules/**','**/.git/**','**/work/**','**/outputs/**','**/*.sqlite*']};
    return config;
  }
};
export default config;
