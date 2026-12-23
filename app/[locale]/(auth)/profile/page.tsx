import {getBuilderPage} from '@/lib/get-listing';
import {publishedAccount} from '@/components/shared/builders/accountModel.mjs';
import PublishedDesignSync from '@/components/PublishedDesignSync';
import ProfileClient from './ProfileClient';
export default async function ProfilePage(){
 const page=await getBuilderPage('account');
 return <><PublishedDesignSync page="account" version={page?.version}/><ProfileClient design={publishedAccount(page)??null}/></>;
}