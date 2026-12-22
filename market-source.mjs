import {sanitySettings, API_VERSION} from './content-source.mjs';
import site from './site-config.json' with {type:'json'};
import {publishedShops} from './server/market-catalogue.mjs';

export async function loadMarket(starters, env=process.env) {
 if ((env.CONTENT_SOURCE||site.contentSource)!=='sanity' || env.SANITY_TEST_RESPONSE) return starters;
 const {projectId,dataset}=sanitySettings(env);
 const url=new URL(`https://${projectId}.api.sanity.io/v${API_VERSION}/data/query/${dataset}`);
 url.searchParams.set('query','*[_type=="marketListing"]|order(order asc,name asc){_id,name,category,description,whatsapp,instagram,email,hidden,gallery[]{alt,profileScreenshot,"url":asset->url}}');
 url.searchParams.set('perspective','published');
 const response=await fetch(url,{signal:AbortSignal.timeout(15000),cache:'no-store'});
 if(!response.ok) throw Error('Market listings could not be loaded');
 const {result}=await response.json();
 if(!Array.isArray(result)) throw Error('Invalid market listings');
 const listings=result.filter(item=>!item.hidden);
 if(env.MARKET_SUPABASE_URL && env.MARKET_SUPABASE_SECRET) {
   const shops=await publishedShops();
   return listings.map(item=>({...item,...shops.find(shop=>shop.source_id===item._id)}));
 }
 return listings;
}

/** Only use the public snapshot for a temporary market service outage. */
export function isMarketUnavailable(error, env=process.env) {
 if ([502,503,504,520,521,522,523,524].includes(error?.status)) return true;
 let host;
 try { host=new URL(env.MARKET_SUPABASE_URL).hostname; } catch { return false; }
 const cause=error?.cause;
 return cause?.hostname===host && ['ENOTFOUND','EAI_AGAIN','ECONNRESET','ETIMEDOUT','UND_ERR_CONNECT_TIMEOUT'].includes(cause.code);
}