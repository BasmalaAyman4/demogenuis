import {useEffect,useState} from 'react';
import {collectionFeeds} from './customPageModel.mjs';
import {productDetailsUrl} from './useCardInventory';
import css from './CustomPageSurface.module.css';
import StorefrontState from './StorefrontState';

async function fetchData(url,locale,signal){
  const response=await fetch(url,{signal,headers:{langCode:locale==='ar'?'1':'2',webOrMob:'2'}});
  if(!response.ok)throw Error('Products unavailable');
  const payload=await response.json();
  if(payload?.success===false)throw Error('Products unavailable');
  return payload?.data ?? payload;
}
export default function CustomPageCollection({section,locale,base,renderCard}){
  const manual=section.collectionSource==='manual';
  const codes=JSON.stringify([...new Set((section.collectionProducts||[]).map(item=>String(item.itemCode)).filter(Boolean))].slice(0,24));
  const endpoint=(collectionFeeds[section.collectionFeed]||collectionFeeds.arrivals).endpoint;
  const key=JSON.stringify([base,locale,manual,manual?codes:endpoint]);
  const [result,setResult]=useState(null);
  useEffect(()=>{
    if(!base)return;
    const controller=new AbortController();
    const fetchProduct=url=>fetchData(url,locale,controller.signal);
    const load=async()=>{
      if(manual){
        const selected=JSON.parse(codes);
        const products=[];
        for(let i=0;i<selected.length&&!controller.signal.aborted;i+=6){
          const batch=await Promise.allSettled(selected.slice(i,i+6).map(code=>fetchProduct(productDetailsUrl(base,code))));
          products.push(...batch.filter(row=>row.status==='fulfilled').map(row=>row.value));
        }
        return products;
      }
      const body=await fetchProduct(base+'/HomeProductWithColor/'+endpoint);
      return Array.isArray(body)?body:body?.item||body?.items||[];
    };
    load().then(items=>{
      if(!controller.signal.aborted)setResult({key,items:items.filter(p=>p?.itemCode).slice(0,24)});
    }).catch(()=>{if(!controller.signal.aborted)setResult({key,error:true})});
    return ()=>controller.abort();
  },[base,locale,manual,codes,endpoint,key]);
  const ar=locale==='ar';
  if(!base||result?.key!==key)return <StorefrontState type="loading" locale={locale} />;
  if(result.error)return <StorefrontState type="error" locale={locale} title={ar?'تعذر تحميل المنتجات':'Unable to load products'} />;
  if(!result.items.length)return <StorefrontState type="empty" locale={locale} title={ar?'لا توجد منتجات في المجموعة':'No products in this collection'} />;
  return <div className={css.productGrid} data-layout={section.layout}>{result.items.map(product=><div key={product.itemCode}>{renderCard(product,section)}</div>)}</div>;
}
