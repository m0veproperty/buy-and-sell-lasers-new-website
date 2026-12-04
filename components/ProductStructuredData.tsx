import StructuredData,{BreadcrumbSchema} from './StructuredData';
import {absoluteUrl,assetUrl} from '@/lib/site';
export default function ProductStructuredData({path,name,description,images,brand}:{path:string;name:string;description:string;images:string[];brand?:string}){
 return <><StructuredData data={{'@context':'https://schema.org','@type':'Product','@id':absoluteUrl(path)+'#product',name,description,url:absoluteUrl(path),image:images.map(assetUrl),...(brand&&brand!=='Not stated'?{brand:{'@type':'Brand',name:brand}}:{})}}/><BreadcrumbSchema items={[{name:'Home',path:'/'},{name:'Equipment',path:'/shop'},{name,path}]}/></>;
}
