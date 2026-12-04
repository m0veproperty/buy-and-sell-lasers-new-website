import {absoluteUrl, jsonLd} from '@/lib/site';

export default function StructuredData({data}:{data:unknown}) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{__html:jsonLd(data)}}/>;
}

export function BreadcrumbSchema({items}:{items:{name:string;path:string}[]}) {
  return <StructuredData data={{'@context':'https://schema.org','@type':'BreadcrumbList',itemListElement:items.map((item,index)=>({'@type':'ListItem',position:index+1,name:item.name,item:absoluteUrl(item.path)}))}}/>;
}
