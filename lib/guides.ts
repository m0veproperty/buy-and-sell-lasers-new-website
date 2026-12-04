import metadata from './guide-metadata.json' with {type:'json'};
import content from './guide-content.json' with {type:'json'};
import media from './guide-media.json' with {type:'json'};
import {karolina,authorSchema} from './authors.ts';
import {absoluteUrl,assetUrl} from './site.ts';

export type Guide={slug:string;tag:string;title:string;seoTitle:string;description:string;subtitle:string;keyword:string;sources:string[];original?:boolean;publishedAt?:string;modifiedAt:string;authorId:string;sections:[string,string][];image:string;imageAlt:string;imageCaption:string;imageWidth:number;imageHeight:number};
export const guides:Guide[]=metadata.map(article=>({
 ...article,
 // Preserve known original dates. Legacy dates are unknown, not invented.
 publishedAt:article.publishedAt?`${article.publishedAt}T00:00:00+00:00`:undefined,
 modifiedAt:article.modifiedAt,authorId:karolina.id,
 sections:(content as Record<string,string[][]>)[article.slug].map(([heading,body])=>[heading,body] as [string,string]),
 ...(media as Record<string,{image:string;imageAlt:string;imageCaption:string;imageWidth:number;imageHeight:number}>)[article.slug],
}));
export function articleWordCount(guide:Guide){return guide.sections.map(([,body])=>body).join(' ').trim().split(/\s+/u).filter(Boolean).length;}
export function readingMinutes(guide:Guide){return Math.max(1,Math.ceil(articleWordCount(guide)/200));}
export function articleSchema(guide:Guide){
 const url=absoluteUrl(`/${guide.slug}`);
 return {'@context':'https://schema.org','@type':'BlogPosting','@id':url+'#article',headline:guide.title,description:guide.description,
  url,mainEntityOfPage:{'@type':'WebPage','@id':url},inLanguage:'en-GB',articleSection:guide.tag,keywords:guide.keyword,
  ...(guide.publishedAt?{datePublished:guide.publishedAt}:{}),dateModified:guide.modifiedAt,
  author:authorSchema(),publisher:{'@id':absoluteUrl('/')+'#organization'},wordCount:articleWordCount(guide),
  image:{'@type':'ImageObject',url:assetUrl(`/images/${guide.image}.webp`),width:guide.imageWidth,height:guide.imageHeight,caption:guide.imageCaption},
 };
}
