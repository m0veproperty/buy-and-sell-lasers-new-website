'use client';
import {useId} from 'react';

/** Decorative rings use SVG so the opening headline does not need a WebGL context. */
export default function MagicRings({progress}:{progress:number}){
 const gradient=useId();
 return <div className="magic-rings" aria-hidden="true">
  <svg className="magic-rings-art" viewBox="-500 -500 1000 1000" style={{opacity:1-progress*.7,transform:`scale(${1+progress*.15}) rotate(${progress*18}deg)`}}>
   <defs><linearGradient id={gradient} x1="0" y1="0" x2="1" y2="1"><stop stopColor="#629ee4" stopOpacity=".1"/><stop offset=".45" stopColor="#407bc9" stopOpacity=".38"/><stop offset="1" stopColor="#8bb6e8" stopOpacity=".14"/></linearGradient></defs>
   {[210,296,382].map(radius=><g key={radius} fill="none" stroke={`url(#${gradient})`}><circle r={radius} strokeWidth="1.3"/><circle r={radius} strokeWidth="12" opacity=".055"/></g>)}
  </svg>
 </div>;
}
