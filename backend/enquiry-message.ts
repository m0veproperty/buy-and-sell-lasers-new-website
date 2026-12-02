export function enquiryMessage(input:Record<string,unknown>):string {
  if(typeof input.message!=='string'||!input.message.trim()||input.message.trim().length>5000)throw new Error('Enter a message of up to 5,000 characters.');
  const details:string[]=[];
  for(const [key,label,max] of [['phone','Phone',40],['clinic','Clinic or business',120]] as const){
    const value=input[key];if(value===undefined||value==='')continue;
    if(typeof value!=='string'||value.length>max||/[\r\n]/.test(value))throw new Error(label+' is invalid.');
    if(value.trim())details.push(label+': '+value.trim());
  }
  if(input.offerPrice!==undefined&&input.offerPrice!==''){
    if(typeof input.offerPrice!=='string'||!/^\d{1,7}(\.\d{1,2})?$/.test(input.offerPrice)||Number(input.offerPrice)<=0)throw new Error('Enter a positive offer price in GBP, with up to two decimal places.');
    details.push('Suggested price (GBP): '+Number(input.offerPrice).toFixed(2)+' (subject to agreement)');
  }
  return input.message.trim()+(details.length?'\n\nBuyer details\n'+details.join('\n'):'');
}
