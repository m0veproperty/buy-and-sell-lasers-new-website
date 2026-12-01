export function publicationState(enabled:boolean,date:string,now=Date.now()){
 const time=Date.parse(date);
 return !enabled?'paused':Number.isFinite(time)&&time<=now?'published':'scheduled';
}
