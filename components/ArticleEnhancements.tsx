import Image from 'next/image';
import {Info,ArrowUpRight} from 'lucide-react';
import type {GuideEnhancement,GuideFigure} from '@/lib/guide-enhancements';
export function ArticleFigure({figure}:{figure:GuideFigure}){
 return <figure className="article-diagram"><Image src={figure.src} alt={figure.alt} width={800} height={600} sizes="(max-width: 760px) calc(100vw - 40px), 740px" unoptimized loading="lazy"/><figcaption>{figure.caption} <a href={figure.src} target="_blank" rel="noopener noreferrer">View full-size diagram <ArrowUpRight size={13}/><span className="sr-only"> (opens in a new tab)</span></a></figcaption></figure>;
}
export function ArticleComparison({data}:{data:GuideEnhancement}){
 return <section className="article-comparison" aria-labelledby="comparison-heading"><h2 id="comparison-heading">{data.table.title}</h2><div className="article-table-scroll" role="region" aria-label={data.table.title} tabIndex={0}><table><caption>{data.table.title}</caption><thead><tr>{data.table.columns.map(c=><th scope="col" key={c}>{c}</th>)}</tr></thead><tbody>{data.table.rows.map(([first,...cells])=><tr key={first}><th scope="row">{first}</th>{cells.map((cell,i)=><td key={i}>{cell}</td>)}</tr>)}</tbody></table></div></section>;
}
export function ArticleTakeaway({data}:{data:GuideEnhancement}){return <aside className="article-takeaway" aria-label="Key buying consideration"><Info size={24} aria-hidden="true"/><div><h3>Keep this in mind</h3><p>{data.callout}</p></div></aside>;}
export function ArticleChecklist({data}:{data:GuideEnhancement}){return <section className="article-checklist" aria-labelledby="buying-checklist"><p className="eyebrow">PUT IT INTO PRACTICE</p><h2 id="buying-checklist">Your next four checks</h2><ol>{data.steps.map(step=><li key={step}>{step}</li>)}</ol></section>;}
