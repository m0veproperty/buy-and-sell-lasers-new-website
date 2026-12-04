import {Fragment} from 'react';
import {PageIntro} from './SiteShell';
import policies from '@/lib/policies.json';

type Block={tag:string;text:string};
function PolicyText({blocks}:{blocks:Block[]}){
 const content=[];
 for(let i=0;i<blocks.length;i++){
  const block=blocks[i];
  if(block.tag==='li'){
   const items=[];const key=i;
   while(i<blocks.length&&blocks[i].tag==='li'){items.push(<li key={i}>{blocks[i].text}</li>);i++;}
   i--;content.push(<ul key={key}>{items}</ul>);continue;
  }
  const text=block.text==='contact@buyandselllasers.com'?<a href="mailto:contact@buyandselllasers.com">{block.text}</a>:block.text;
  content.push(<Fragment key={i}>{block.tag==='h2'?<h2>{text}</h2>:block.tag==='h3'?<h3>{text}</h3>:<p>{text}</p>}</Fragment>);
 }
 return content;
}
export default function PolicyPage({terms=false}:{terms?:boolean}){
 const title=terms?'Terms & conditions':'Privacy policy';
 return <><PageIntro label={title} title={terms?'Marketplace terms and conditions':'How your information is handled'} description={terms?'The terms for advertising equipment and using our marketplace.':'How Buy & Sell Lasers collects, uses and handles your information.'}/><article className="policy-page page-width"><PolicyText blocks={policies[terms?'terms-and-conditions':'privacy-policy']}/>{terms?<p>Read our <a href="/privacy-policy">Privacy Policy</a> for information about personal data.</p>:<section><h2>Enquiries on this website</h2><p>When you contact a seller, we store your name, email and message, along with any phone number, clinic name or suggested price you choose to provide. The marketplace team can access these details to handle your enquiry. Enquiries remain on record until an administrator manually deletes them, including after they are marked as replied to. Deleting a portal enquiry does not remove copies already delivered to email inboxes. Contact us to request deletion or ask about your information.</p><h2>Storage in your browser</h2><p>Saving a machine stores its identifier on your device until you remove it or clear your browser storage. Moving a listing draft to your seller account temporarily stores the draft in the current browser tab; it is removed when imported or when that tab is closed. A small first-visit indicator uses session storage to avoid repeating within the same tab. These features do not send browser-storage information to advertising services. You can clear this information using your browser settings.</p></section>}</article></>;
}
