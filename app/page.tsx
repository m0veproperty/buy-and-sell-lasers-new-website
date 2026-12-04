import Home from '@/components/Home';
import './homepage-split-preview/split.css';
import {pageMetadata,publicPages} from '@/lib/seo';
export const metadata=pageMetadata(publicPages[0]);
export default function Page(){return <Home variant="split"/>;}
