import {Suspense} from 'react'
import {getBuilderPage} from '@/lib/get-listing'
import PublishedDesignSync from '@/components/PublishedDesignSync'
import {SearchResults} from '@/components/shared/builders/StoreSearch'
import LegacySearch from './LegacySearch'

export default async function SearchPage({params}:{params:Promise<{locale:string}>}){
 const [{locale},listing]=await Promise.all([params,getBuilderPage('productListing')])
 return <Suspense>
 <PublishedDesignSync page="productListing" version={listing?.version}/>
 <SearchResults listing={listing?.content} locale={locale}><LegacySearch/></SearchResults>
 </Suspense>
}