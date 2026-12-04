'use client';
import {useEffect,useRef,type Dispatch,type SetStateAction} from 'react';

export function useMobileMenuFocus(open:boolean,setOpen:Dispatch<SetStateAction<boolean>>){
 const trigger=useRef<HTMLButtonElement>(null);
 useEffect(()=>{
  if(!open)return;
  const frame=requestAnimationFrame(()=>document.getElementById('main-navigation')?.querySelector<HTMLElement>('button,a')?.focus());
  const close=(event:KeyboardEvent)=>{if(event.key==='Escape'){event.preventDefault();setOpen(false);trigger.current?.focus();}};
  document.addEventListener('keydown',close);
  return()=>{cancelAnimationFrame(frame);document.removeEventListener('keydown',close);};
 },[open,setOpen]);
 return trigger;
}
