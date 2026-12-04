import {Listing} from '@/lib/listings';
import ListingDetail from './ListingDetail';
import ProductStructuredData from './ProductStructuredData';

export default function ProductPage({listing}:{listing:Listing}){
  const photos=listing.id==='aw3'?['aw3-main','aw3-detail','aw3-record'].map(name=>`/images/${name}.webp`):[`/images/${listing.image}.webp`];
  return <>{listing.id!=='vcombo'&&<ProductStructuredData path={listing.path} name={listing.brand+' '+listing.name} description={listing.description} brand={listing.brand} images={photos}/>}<ListingDetail item={{
    id:listing.id,brand:listing.brand,model:listing.name,year:listing.year,category:listing.category,
    price:listing.price,location:listing.location,photos,description:listing.description,
    conditionGrade:listing.conditionGrade??(listing.id==='aw3'?'Used':'Not stated'),
    conditionNotes:listing.id==='aw3'?'The seller reports service history and discloses a chip on the screen edge. Ask for close-up photographs and confirm whether it affects operation.':'Ask the seller for current photographs, any known faults and the latest service information.',
    history:listing.id==='aw3'?'The seller reports under 300,000 shots and says service history is available. Request dated records.':'Ask for service and usage records.',
    accessories:listing.id==='aw3'?'A handpiece, stand and accessories are included. Confirm the complete itemised list.':'Ask the seller to confirm every handpiece and accessory included.',
    nativeId:'catalog-'+listing.id,privateSeller:listing.id==='vcombo',managed:true
  }}/></>;
}
