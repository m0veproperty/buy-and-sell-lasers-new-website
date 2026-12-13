'use client';

import {useEffect,useState,type FormEvent} from 'react';
import {Boxes, ExternalLink, FileText, LayoutGrid, Mail, Newspaper, ShieldCheck} from 'lucide-react';
import PortalEnquiries from './PortalEnquiries';
import ImportedInventory from './ImportedInventory';
import WordPressInventory from './WordPressInventory';
import PortalThumbnail from './PortalThumbnail';
import SiteContent from './SiteContent';
import {listingPackages} from '@/lib/listing-packages';
import type {WordPressMachine} from '@/backend/operator-inventory';
import type {Machine} from '@/backend/service';
import type {SiteContent as Content} from '@/backend/site-content';

type OperatorListing = {
  id:string;
  data:Machine;
  state:string;
  paymentIncidents:string[];
  sellerEmail:string;
  sellerName:string;
  packageId:string|null;
  expiresAt:number|null;
  photos:string[];
  flags:string[];
};
type Inventory = {capturedAt:string;machines:WordPressMachine[]};
type Notification = {listing_id:string;kind:'approval_request'|'listing_live';recipient:string;subject:string;body:string;sent_at:number|null};
type ManagedEnquiry={id:string;title:string;url:string;name:string;email:string;message:string;sent_at:number|null};
type View='enquiries'|'inventory'|'new-site'|'emails'|'pages'|'posts';
const views:View[]=['enquiries','inventory','new-site','emails','pages','posts'];
const headings:Record<View,{title:string;description:string}>={
  enquiries:{title:'Enquiries',description:'Review buyer messages, open the related machine and track which enquiries have been replied to.'},
  inventory:{title:'Machine inventory',description:'Review imported equipment, publication schedules and existing listings.'},
  'new-site':{title:'New-site listings',description:'Review paid listings awaiting approval and listings already live.'},
  emails:{title:'Automated emails',description:'View messages prepared and sent for paid listings.'},
  pages:{title:'Website pages',description:'Browse the pages and live listings published on this website.'},
  posts:{title:'Posts',description:'Browse the published guides and articles.'},
};

export default function OperatorListings(){
  const [result,setResult]=useState<{listings:OperatorListing[];wordpress:Inventory|null;notifications:Notification[];enquiries:ManagedEnquiry[];content:Content}|null>(null);
  const [view,setView]=useState<View>('pages');
  const [publicContent,setPublicContent]=useState<Content|null>(null);
  const [contentError,setContentError]=useState('');
  const [error,setError]=useState('');
  const [needsSignIn,setNeedsSignIn]=useState(false);
  const [busy,setBusy]=useState(false);

  async function load(signal?:AbortSignal){
    const response=await fetch('/api/marketplace/operator/listings',{cache:'no-store',signal});
    const data=await response.json();
    if(response.status===401||response.status===403){setResult(null);setNeedsSignIn(true);if(response.status===403)setError('This account does not have operator access.');return;}
    if(!response.ok)throw new Error(data.error);
    setNeedsSignIn(false);
    setResult(data);
  }

  useEffect(()=>{
    const controller=new AbortController();
    void fetch('/api/marketplace/site-content',{cache:'no-store',signal:controller.signal}).then(async response=>{const data=await response.json();if(!response.ok)throw new Error(data.error);setPublicContent(data.content);}).catch(error=>{if(!controller.signal.aborted)setContentError(error.message);});
    void load(controller.signal).catch(error=>{if(!controller.signal.aborted)setError(error.message);});
    return ()=>controller.abort();
  },[]);

  useEffect(()=>{
    const syncView=()=>{
      const hash=window.location.hash.slice(1);
      setView(views.includes(hash as View)?hash as View:'pages');
    };
    syncView();
    window.addEventListener('hashchange',syncView);
    return ()=>window.removeEventListener('hashchange',syncView);
  },[]);

  async function signIn(event:FormEvent<HTMLFormElement>){
    event.preventDefault();
    const form=event.currentTarget;
    const credentials=Object.fromEntries(new FormData(form));
    setError('');
    setBusy(true);
    try{
      const response=await fetch('/api/marketplace/auth/login',{
        method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(credentials)
      });
      const data=await response.json();
      if(!response.ok)throw new Error(data.error);
      form.reset();
      await load();
    }catch(error){
      setError(error instanceof Error?error.message:'Unable to sign in.');
    }finally{
      setBusy(false);
    }
  }

  async function approve(id:string){
    setBusy(true);setError('');
    try{
      const response=await fetch('/api/marketplace/operator/approve/'+encodeURIComponent(id),{method:'POST'});
      const data=await response.json();
      if(!response.ok)throw new Error(data.error);
      await load();
    }catch(error){
      setError(error instanceof Error?error.message:'Could not approve the listing.');
    }finally{setBusy(false);}
  }

  async function signOut(){
    try{
      const response=await fetch('/api/marketplace/auth/logout',{method:'POST'});
      if(!response.ok)throw new Error('Could not sign out.');
      setResult(null);
      setError('');
      setNeedsSignIn(true);
    }catch(error){
      setError(error instanceof Error?error.message:'Could not sign out.');
    }
  }

  const publicView=view==='pages'||view==='posts';
  const content=result?.content??publicContent;
  return <div className="portal">
    <aside className="portal-sidebar">
      <div className="portal-brand"><span><Boxes size={21}/></span><div>Buy &amp; Sell Lasers<small>Administration</small></div></div>
      <nav aria-label="Portal navigation">
        <span className="portal-nav-label">Listings</span>
        <a href="#inventory" aria-current={view==='inventory'?'page':undefined}><LayoutGrid size={17}/> Machine inventory</a>
        <a href="#new-site" aria-current={view==='new-site'?'page':undefined}><ShieldCheck size={17}/> New-site listings</a>
        <a href="#enquiries" aria-current={view==='enquiries'?'page':undefined}><Mail size={17}/> Enquiries</a>
        <a href="#emails" aria-current={view==='emails'?'page':undefined}><Mail size={17}/> Automated emails</a>
        <span className="portal-nav-label">Website</span>
        <a href="#pages" aria-current={view==='pages'?'page':undefined}><FileText size={17}/> Pages</a>
        <a href="#posts" aria-current={view==='posts'?'page':undefined}><Newspaper size={17}/> Posts</a>
      </nav>
      {result&&<button className="portal-lock" onClick={signOut}>Sign out</button>}
      <a className="portal-public" href="/">View public site <ExternalLink size={15}/></a>
    </aside>
    <main id={view} className="portal-main">
      <header className="portal-heading"><h1>{headings[view].title}</h1><p>{headings[view].description}</p></header>
      {!publicView&&error&&<div className="portal-panel" role="alert">{error}</div>}
      {!publicView&&needsSignIn&&<section className="portal-panel portal-pin">
        <h2>Operator sign-in</h2>
        <p>Sign in with your existing operator account to manage private records and listings.</p>
        <form onSubmit={signIn}>
          <label>Email address<input name="email" type="email" autoComplete="username" maxLength={254} required/></label>
          <label>Password<input name="password" type="password" autoComplete="current-password" maxLength={128} required/></label>
          <button disabled={busy}>Sign in</button>
        </form>
      </section>}
      {!publicView&&!result&&!error&&!needsSignIn&&<p role="status">Loading portal…</p>}
      {(view==='pages'||view==='posts')&&(content?<SiteContent content={content} view={view}/>:contentError?<div className="portal-panel" role="alert">{contentError}</div>:<p role="status">Loading website content…</p>)}
      {result&&<>
        {view==='enquiries'&&<PortalEnquiries/>}
        {view==='inventory'&&<><ImportedInventory/><WordPressInventory inventory={result.wordpress}/></>}
        {view==='new-site'&&<section className="portal-panel">
          <h2>New-site listings</h2>
          {result.listings.length===0&&<p>No listings are live or on payment hold.</p>}
          {result.listings.map(listing=>{
            const pack=listingPackages.find(item=>item.id===listing.packageId);
            return <article className="portal-new-row" key={listing.id}>
              <PortalThumbnail src={listing.photos[0]&&'/api/marketplace/photos/'+listing.photos[0]}/>
              <div><h3>{listing.data.make} {listing.data.model}</h3><p>{listing.data.year} · {listing.data.category} · £{listing.data.askingPrice}</p>
              <p>Manufacturer: {listing.data.make} · Condition: {listing.data.conditionGrade||'Not stated'}</p>
              <p>{listing.sellerName} · <a href={'mailto:'+listing.sellerEmail}>{listing.sellerEmail}</a></p>
              <p>{pack?pack.name+' · '+pack.durationDays+' days':'Duration unavailable'}{listing.expiresAt&&' · Ends '+new Date(listing.expiresAt).toLocaleDateString('en-GB',{timeZone:'Europe/London'})}</p>
              {listing.flags.length>0&&<ul>{listing.flags.map(flag=><li key={flag}>{flag}</li>)}</ul>}
              {listing.state==='pending_review'&&<><p className="portal-hold">Paid · awaiting approval</p><p>{listing.data.description||'No seller description provided.'}</p><button disabled={busy||result.notifications.some(n=>n.listing_id===listing.id&&n.kind==='approval_request'&&!n.sent_at)} onClick={()=>approve(listing.id)}>Approve and publish</button></>}
              {listing.paymentIncidents.length>0&&<p className="portal-hold">Payment hold · {listing.paymentIncidents.map(event=>event.split('.').at(-1)?.toLowerCase()).join(', ')}</p>}
              {listing.state==='published'&&<a href={'/equipment/'+listing.id}>View live listing</a>}</div>
            </article>;
          })}
        </section>}
        {view==='emails'&&<section className="portal-panel">
          <h2>Automated emails</h2>
          <p>Read-only record of the messages prepared for paid listings. Administrators receive an approval request first; the seller receives their product link after approval and publication.</p>
          {!result.notifications.length&&<p>No listing emails have been queued yet.</p>}
          {result.notifications.map((mail,index)=><details className="portal-email" key={mail.listing_id+mail.kind+mail.recipient+index}>
            <summary><strong>{mail.kind==='approval_request'?'Administrator approval request':'Seller listing live'}</strong> · {mail.recipient} · {mail.sent_at?'Sent '+new Date(mail.sent_at).toLocaleString('en-GB',{timeZone:'Europe/London'}):'Queued'}</summary>
            <p><strong>Subject:</strong> {mail.subject}</p><pre>{mail.body}</pre>
          </details>)}
        </section>}
      </>}
    </main>
  </div>;
}
