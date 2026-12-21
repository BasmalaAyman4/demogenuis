import {useEffect, useState} from 'react';

export function inventory(details) {
  const rows=details?.reacentlyAddedDetails;
  if (!Array.isArray(rows) || !rows.length || rows.some(r=>!Number.isFinite(r?.quantity))) return null;
  const colors=new Map();
  let quantity=0;
  for(const row of rows){
    const {itemColor,itemSize,colorName,colorHex,sizeName,productPic}=row;
    if(!colors.has(itemColor)) colors.set(itemColor,{
      itemColor,colorName,colorHex,images:productPic,quantity:0,sizesCode:[],
    });
    const color=colors.get(itemColor);
    const count=Math.max(0,row.quantity);
    color.sizesCode.push({id:itemSize,name:sizeName,quantity:count});
    color.quantity+=count;
    quantity+=count;
  }
  return {quantity,colors:Array.from(colors.values())};
}

export const productDetailsUrl = (base,code) => base+'/HomeV2/getItemById?ItemId='+encodeURIComponent(code);

// Only request details for cards near the viewport. Never send dashboard credentials.
export default function useCardInventory(ref,apiBase,code){
  const [result,setResult]=useState(null);
  const url=apiBase && code ? productDetailsUrl(apiBase,code) : null;
  useEffect(()=>{
    if(!url)return;
    const controller=new AbortController();
    const observer=new IntersectionObserver(entries=>{
      if(!entries.some(e=>e.isIntersecting))return;
      observer.disconnect();
      fetch(url,{signal:controller.signal,credentials:'omit',cache:'no-store'})
        .then(r=>r.ok?r.json():null)
        .then(body=>{
          const data=body?.data ?? body;
          const value=String(data?.itemCode)===String(code)?inventory(data):null;
          if(!controller.signal.aborted)setResult({url,value});
        }).catch(()=>{if(!controller.signal.aborted)setResult({url,value:null})});
    },{rootMargin:'300px'});
    observer.observe(ref.current);
    return ()=>{observer.disconnect();controller.abort()};
  },[url,code,ref]);
  return {details:url && result?.url===url?result.value:null,loading:!!url && result?.url!==url};
}
