import type { NextConfig } from 'next';
if(process.env.VERCEL && process.env.NEXT_PUBLIC_DEMO_MODE==='true') throw new Error('Disable demo mode before deploying to Vercel.');
const config: NextConfig = { async rewrites() { return [{source:'/api/:path*',destination:`${process.env.API_INTERNAL_URL || 'http://127.0.0.1:4000'}/api/:path*`}]; } };
export default config;
