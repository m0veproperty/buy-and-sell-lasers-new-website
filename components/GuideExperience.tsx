import {Fragment} from 'react';
import {guideEnhancements} from '@/lib/guide-enhancements';
import {ArticleFigure,ArticleComparison,ArticleTakeaway,ArticleChecklist} from './ArticleEnhancements';
import Image from 'next/image';
import {ArrowUpRight,BookOpen,Headphones} from 'lucide-react';
import {guides,readingMinutes,articleSchema} from '@/lib/guides';
import {editorialSources} from '@/lib/editorial-articles';
import {karolina} from '@/lib/authors';
import {formatDate} from '@/lib/site';
import StructuredData,{BreadcrumbSchema} from './StructuredData';
import {AuthorBiography} from './AuthorProfile';

export default function GuideExperience({slug}:{slug:string}){
 const guide=guides.find(item=>item.slug===slug)!;
 const enrichment=guideEnhancements[slug];
 const middle=Math.floor(guide.sections.length/2);
 const related=[...guides.filter(item=>item.slug!==slug&&item.tag===guide.tag),...guides.filter(item=>item.slug!==slug&&item.tag!==guide.tag)].slice(0,3);
 return <div className="guide-v2 guide-editorial">
  <StructuredData data={articleSchema(guide)}/>
  <BreadcrumbSchema items={[{name:'Home',path:'/'},{name:'Buying guides',path:'/blog'},{name:guide.title,path:`/${guide.slug}`}]}/>
  <header className="guide-editorial-header page-width">
   <nav className="breadcrumbs" aria-label="Breadcrumb"><a href="/">Home</a><span aria-hidden="true">/</span><a href="/blog">Buying guides</a><span aria-hidden="true">/</span><span aria-current="page">{guide.tag.toLowerCase()}</span></nav>
   <p className="eyebrow">{guide.tag}</p><h1>{guide.title}</h1><p className="guide-standfirst">{guide.subtitle}</p>
   <div className="article-byline"><a href={karolina.path.replace(/\/$/,'')||'/'} className="byline-person"><Image src={karolina.image} alt="" width={52} height={52}/><span>By <strong>{karolina.name}</strong><small>{karolina.role}</small></span></a><div className="article-dates"><span>Last updated <time dateTime={guide.modifiedAt}>{formatDate(guide.modifiedAt)}</time></span>{guide.publishedAt&&<span>Published <time dateTime={guide.publishedAt}>{formatDate(guide.publishedAt)}</time></span>}<span>{readingMinutes(guide)} min read</span></div></div>
   <figure className="article-feature"><Image src={`/images/${guide.image}.webp`} alt={guide.imageAlt} width={guide.imageWidth} height={guide.imageHeight} sizes="(max-width: 760px) 100vw, 1100px" priority/><figcaption>{guide.imageCaption}</figcaption></figure>
  </header>
  <div className="page-width guide-v2-layout">
   <aside><details className="article-contents" open><summary>On this page</summary><nav aria-label="Article contents">{guide.sections.map(([heading],index)=><a href={`#section-${index}`} key={heading}><span>{String(index+1).padStart(2,'0')}</span>{heading}</a>)}</nav></details><div className="guide-v2-help"><Headphones size={23}/><h2>Looking for equipment?</h2><p>Compare the specification, condition and records of real listings.</p><a href="/shop">Browse equipment <ArrowUpRight size={15}/></a></div></aside>
   <article className="guide-v2-article" aria-label={guide.title}>
    <div className="article-body">{guide.sections.map(([heading,body],index)=><Fragment key={heading}><section id={`section-${index}`}><span className="guide-v2-number" aria-hidden="true">{String(index+1).padStart(2,'0')}</span><h2>{heading}</h2>{body.split(/\n\n+/).map((paragraph,i)=><p key={i}>{paragraph}</p>)}</section>{index===1&&<><ArticleTakeaway data={enrichment}/><ArticleFigure figure={enrichment.figures[0]}/><ArticleComparison data={enrichment}/></>}{index===middle&&<ArticleFigure figure={enrichment.figures[1]}/>}</Fragment>)}</div><ArticleChecklist data={enrichment}/>
    <section className="guide-v2-source" aria-labelledby="article-sources"><BookOpen size={20}/><div><h2 id="article-sources">Sources and further reading</h2><p>Manufacturer material describes product families and may contain marketing claims. Confirm the exact machine and current UK documentation. Equipment purchasing guidance does not replace clinical assessment, operator training or professional advice.</p>{guide.sources.length>0?<ul>{guide.sources.map(id=>editorialSources[id]).filter(Boolean).map(source=><li key={source.url}><a href={source.url}>{source.label}</a></li>)}</ul>:<p>Use the manufacturer’s instructions and service records for the specific machine. <a href="/editorial-policy">Read our editorial approach</a>.</p>}</div></section>
    <AuthorBiography/>
    <section className="guide-v2-related"><h2>Continue reading</h2>{related.map(item=><a href={`/${item.slug}`} key={item.slug}>{item.title}<ArrowUpRight size={15}/></a>)}</section>
   </article>
  </div>
 </div>;
}
