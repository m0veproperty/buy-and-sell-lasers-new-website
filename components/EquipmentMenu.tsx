'use client';
import {useEffect,useId,useRef,useState} from 'react';
import {ArrowUpRight,ChevronDown} from 'lucide-react';
import {categories} from '@/lib/listings';
export default function EquipmentMenu(){
 const menuId=useId();
 const [open,setOpen]=useState(false);const host=useRef<HTMLDivElement>(null);const trigger=useRef<HTMLButtonElement>(null);
 useEffect(()=>{if(!open)return;const close=(e:KeyboardEvent)=>{if(e.key==='Escape'){setOpen(false);trigger.current?.focus();}};const outside=(e:PointerEvent)=>{if(!host.current?.contains(e.target as Node))setOpen(false);};document.addEventListener('keydown',close);document.addEventListener('pointerdown',outside);return()=>{document.removeEventListener('keydown',close);document.removeEventListener('pointerdown',outside);};},[open]);
 const entries=[...categories,{name:'All equipment',path:'/shop/'}];
 return <div ref={host} className={`equipment-menu ${open?'is-open':''}`}><button ref={trigger} className="equipment-trigger" aria-expanded={open} aria-controls={menuId} onClick={()=>setOpen(!open)}>Buy equipment <ChevronDown size={14}/></button><div className="equipment-backdrop" aria-hidden="true" onClick={()=>setOpen(false)}/><div id={menuId} className="equipment-panel" inert={!open} aria-hidden={!open}><p>Find your next machine</p><div className="equipment-menu-grid">{entries.map((c,i)=><a key={c.path} href={c.path.replace(/\/$/,'')||'/'} onClick={()=>setOpen(false)}><img src={`/images/menu-icon-${i}.webp`} alt="" width={52} height={52}/><span>{c.name}</span><ArrowUpRight size={15}/></a>)}</div></div></div>;
}
