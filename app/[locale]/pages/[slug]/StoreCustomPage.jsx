'use client';
import CustomPageSurface from '@/components/shared/builders/CustomPageSurface';
import {ProductCard} from '@/components/ui/product-card';

export default function StoreCustomPage({locale,...props}){
  return <CustomPageSurface {...props} locale={locale} productBase={process.env.NEXT_PUBLIC_API_URL+'/api'}
    renderCard={(product,section)=><ProductCard product={product} locale={locale} cardTemplateId={section.cardTemplateId}/>}/>;
}
