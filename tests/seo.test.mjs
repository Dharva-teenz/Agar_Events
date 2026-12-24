import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {resolveSeo} from '../client/src/lib/seo.js';
import {sitemapXml,llmsText} from '../shared/seo-discovery.js';

const sid='abcdef0123456789abcdef01',eid='abcdef0123456789abcdef02',demoId='abcdef0123456789abcdef03';
const service={_id:sid,title:'Wedding Decoration',slug:'wedding-decoration',description:'Ceremony decoration in Trichy.',features:['Stage styling'],active:true,updatedAt:'2026-01-01T00:00:00.000Z'};
const event={_id:eid,service:sid,title:'A family celebration',description:'Published album.',published:true,isDemo:false,updatedAt:'2026-01-02T00:00:00.000Z'};
const data={services:[service],events:[event,{...event,_id:demoId,isDemo:true}],settings:{}};
test('static public metadata is unique and query-free',()=>{
 const paths=['/','/about','/services','/gallery','/reviews','/contact','/privacy'];
 const pages=paths.map(p=>resolveSeo(p,data));
 assert.equal(new Set(pages.map(p=>p.title)).size,paths.length);
 assert.equal(new Set(pages.map(p=>p.description)).size,paths.length);
 assert.equal(resolveSeo('/contact',data).canonical,'https://www.agareventstrichy.in/contact');
 assert.equal(pages.every(p=>p.jsonLd['@graph'].length>=3),true);
 assert.equal(pages.every(p=>p.locale==='en_IN'&&p.imageAlt.length>0),true);
});
test('service metadata uses live record and covers added services',()=>{
 const seo=resolveSeo('/services/wedding-decoration',data);
 assert.match(seo.title,/Wedding Decoration/);
 assert.match(seo.description,/Ceremony decoration/);
 assert.equal(seo.canonical,'https://www.agareventstrichy.in/services/wedding-decoration');
 assert.equal(seo.jsonLd['@graph'].some(x=>x['@type']==='Service'),true);
 assert.equal(seo.jsonLd['@graph'].some(x=>x['@type']==='BreadcrumbList'),true);
 assert.match(seo.description,/Wedding Decoration in Trichy/);
 const catalog=resolveSeo('/services',data).jsonLd['@graph'][0].hasOfferCatalog;
 assert.equal(catalog['@type'],'OfferCatalog');
 assert.equal(catalog.itemListElement.length,1);
 const added={...service,slug:'new-service',title:'New Service'};
 assert.match(resolveSeo('/services/new-service',{...data,services:[added]}).title,/New Service/);
 assert.match(resolveSeo('/services/wedding-decoration',{...data,services:[{...service,active:false}]}).robots,/noindex/);
});
test('event metadata respects reference concepts and missing-result uncertainty',()=>{
 assert.match(resolveSeo('/events/'+eid,data).robots,/^index/);
 assert.match(resolveSeo('/events/'+demoId,data).robots,/noindex/);
 assert.match(resolveSeo('/events/abcdef0123456789abcdef04',data).robots,/^index/);
 assert.match(resolveSeo('/events/abcdef0123456789abcdef04',data,{confirmedMissing:true}).robots,/noindex/);
 assert.match(resolveSeo('/admin',data).robots,/noindex/);
 assert.match(resolveSeo('/unknown',data).robots,/noindex/);
});
test('discovery outputs filter unpublished and inactive records and escape XML',()=>{
 const xml=sitemapXml([service,{...service,_id:'abcdef0123456789abcdef05',slug:'inactive',active:false}], [event,{...event,_id:demoId,isDemo:true},{...event,_id:'abcdef0123456789abcdef06',published:false}]);
 assert.match(xml,/wedding-decoration/);assert.match(xml,new RegExp(eid));
 assert.doesNotMatch(xml,/inactive|abcdef0123456789abcdef03|abcdef0123456789abcdef06/);
 assert.match(xml,/2026-01-02T00:00:00.000Z/);
 assert.equal(xml.includes('<urlset'),true);
 const encoded=sitemapXml([{...service,slug:'a&b'}],[]);
 assert.doesNotMatch(encoded,/a&amp;b/);
});
test('llms lists actual active services and FAQs without sample contacts',()=>{
 const txt=llmsText([service,{...service,slug:'inactive',active:false}],[event],[{question:'How do I enquire?',answer:'Use the contact form.',active:true}]);
 assert.match(txt,/wedding-decoration/);assert.match(txt,/Stage styling/);assert.match(txt,/How do I enquire/);
 assert.doesNotMatch(txt,/inactive|1234567890|917449189676/);
});
test('robots and both Vercel configurations preserve API and asset routes',()=>{
 const robots=readFileSync(new URL('../client/public/robots.txt',import.meta.url),'utf8');
 assert.match(robots,/Sitemap: https:\/\/www\.agareventstrichy\.in\/sitemap\.xml/);
 for(const file of ['../vercel.json','../client/vercel.json']){
  const config=JSON.parse(readFileSync(new URL(file,import.meta.url),'utf8'));
  for(const path of ['/sitemap.xml','/llms.txt','/api/:path*','/uploads/:path*','/(.*)'])assert.ok(config.rewrites.some(r=>r.source===path));
  assert.equal(config.rewrites.at(-1).destination,'/index.html');
  assert.ok(config.headers.some(h=>h.source==='/admin'));
 }
});
test('raw HTML has one site-wide schema script and no child-route canonical',()=>{
 const html=readFileSync(new URL('../client/index.html',import.meta.url),'utf8');
 assert.match(html,/<html lang="en-IN">/);
 assert.equal((html.match(/data-agar-seo/g)||[]).length,1);
 const script=html.match(/<script type="application\/ld\+json" data-agar-seo>(.*?)<\/script>/s)?.[1];
 assert.ok(script);
 const graph=JSON.parse(script)['@graph'];
 assert.deepEqual(graph.map(x=>x['@type']),['Organization','WebSite']);
 assert.doesNotMatch(html,/rel="canonical"/);
 assert.match(html,/og:image:alt/);
});
test('discovery endpoints return temporary failure rather than fabricated content when MongoDB is unavailable',async()=>{
 const {app}=await import('../server/src/app.js');
 const server=app.listen(0,'127.0.0.1');
 try{
  await new Promise((resolve,reject)=>{server.once('listening',resolve);server.once('error',reject);});
  const address=server.address();
  for(const path of ['/seo/sitemap.xml','/seo/llms.txt']){
   const response=await fetch(`http://127.0.0.1:${address.port}${path}`);
   assert.equal(response.status,503);
   assert.match(response.headers.get('content-type'),/text\/plain/);
   assert.equal(response.headers.get('retry-after'),'60');
   assert.doesNotMatch(await response.text(),/<html|<urlset|# Agar Events/i);
  }
 }finally{await new Promise(resolve=>server.close(resolve));}
});
