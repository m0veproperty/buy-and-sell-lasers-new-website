'use client';

import {useEffect,useId,useRef,useState,type FormEvent} from 'react';

export default function EquipmentEnquiry({listingId,privateSeller=false,managed=false,expanded,onExpandedChange,formId}:{listingId:string;privateSeller?:boolean;managed?:boolean;expanded?:boolean;onExpandedChange?:(open:boolean)=>void;formId?:string}){
  const generatedId=useId(),id=formId??generatedId;
  const [localOpen,setLocalOpen]=useState(false);
  const open=expanded??localOpen;
  const nameInput=useRef<HTMLInputElement>(null);
  const trigger=useRef<HTMLButtonElement>(null);
  function toggle(){const next=!open;setLocalOpen(next);onExpandedChange?.(next);if(!next)trigger.current?.focus();}
  useEffect(()=>{if(open)nameInput.current?.focus({preventScroll:true});},[open]);
  const [message,setMessage]=useState('');
  const [sent,setSent]=useState(false);
  const [busy,setBusy]=useState(false);

  async function send(event:FormEvent<HTMLFormElement>){
    event.preventDefault();
    if(busy)return;
    setBusy(true);
    setMessage('');
    try{
      const response=await fetch('/api/marketplace/enquiries/'+listingId,{
        method:'POST',headers:{'Content-Type':'application/json'},
        body:JSON.stringify(Object.fromEntries(new FormData(event.currentTarget)))
      });
      const result=await response.json();
      if(!response.ok)throw new Error(result.error);
      setSent(true);
    }catch(error){
      setMessage(error instanceof Error?error.message:'The enquiry could not be saved.');
    }finally{
      setBusy(false);
    }
  }

  if(sent)return <p role="status">{managed?"Your enquiry has been received. Our team will help you get in touch with the seller.":"Your enquiry was added to the seller’s inbox."}</p>;
  return <div className="enquiry-disclosure"><button ref={trigger} type="button" className="action" aria-expanded={open} aria-controls={id} onClick={toggle}>{open?'Close enquiry form':'Message seller'}</button><div id={id} hidden={!open}><form className="contact-form enquiry-reveal" onSubmit={event=>void send(event)}>
    <h2>Message seller</h2>{privateSeller&&<p>This seller does not wish to disclose their private contact details. Use the form below to get in touch, and our team will pass on your enquiry.</p>}
    <label className="field-label">Name<input ref={nameInput} name="name" autoComplete="name" required maxLength={120}/></label>
    <label className="field-label">Email<input name="email" autoComplete="email" type="email" required maxLength={254}/></label>
    <label className="field-label">Phone (optional)<input name="phone" type="tel" autoComplete="tel" maxLength={40}/></label>
    <label className="field-label">Clinic or business (optional)<input name="clinic" autoComplete="organization" maxLength={120}/></label>
    <label className="field-label">Suggest a price in GBP (optional)<input name="offerPrice" type="number" inputMode="decimal" min="0.01" max="9999999.99" step="0.01"/><small>This is an enquiry, not a purchase or a binding offer.</small></label>
    <label className="field-label">Message<textarea name="message" required maxLength={5000}/></label>
    <p className="enquiry-privacy">We use these details to respond to your enquiry. <a href="/privacy-policy/">Privacy policy</a></p>
    {message&&<p role="alert">{message}</p>}
    <button className="action" disabled={busy}>{busy?'Sending...':'Send enquiry'}</button>
  </form></div></div>;
}
