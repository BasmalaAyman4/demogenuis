import {Suspense} from 'react'
import {getBuilderPage} from '@/lib/get-listing'
import PublishedDesignSync from '@/components/PublishedDesignSync'
import {SearchResults} from '@/components/shared/builders/StoreSearch'
import { getPageBuilderHome } from '@/lib/page-builder'
import LegacySearch from './LegacySearch'

export default async function SearchPage({params}:{params:Promise<{locale:string}>}){
 const [{locale},listing,home]=await Promise.all([params,getBuilderPage('productListing'),getPageBuilderHome()])
 const themeId = home?.content.appearance?.sourceTemplateId
 const themePage = typeof themeId === 'string' && /^GS[234]-\d{3}$/.test(themeId)
 return <Suspense>
 <PublishedDesignSync page="productListing" version={listing?.version}/>
 <SearchResults listing={listing?.content} locale={locale} themePage={themePage}><LegacySearch/></SearchResults>
 </Suspense>
}