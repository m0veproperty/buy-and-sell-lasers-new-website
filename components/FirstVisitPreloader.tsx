// This small, decorative indicator never hides content or intercepts interaction.
const bootstrap=`(()=>{const el=document.getElementById('first-visit-preloader');if(!el)return;try{if(matchMedia('(prefers-reduced-motion: reduce)').matches||sessionStorage.getItem('bsl:first-visit'))return;sessionStorage.setItem('bsl:first-visit','1');}catch{return;}el.hidden=false;const hide=()=>{el.hidden=true;};setTimeout(hide,800);if(document.readyState==='complete')hide();else addEventListener('load',hide,{once:true});for(const event of ['pointerdown','keydown','scroll'])addEventListener(event,hide,{once:true,passive:true});})();`;

export default function FirstVisitPreloader(){
 return <><div id="first-visit-preloader" className="first-visit-preloader" hidden suppressHydrationWarning aria-hidden="true">
  <svg viewBox="0 0 36 36" focusable="false"><path fill="currentColor" d="M5 5h10v10H5zM21 5h10v10H21zM5 21h10v10H5zM21 21h10v10H21z"/><path fill="#1464ef" d="M16 0h4v36h-4z"/></svg>
  <span>buy &amp; sell<strong>lasers</strong></span><i/>
 </div><script dangerouslySetInnerHTML={{__html:bootstrap}}/></>;
}
