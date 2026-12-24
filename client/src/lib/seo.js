import {SEO_ORIGIN} from '../../../shared/seo-discovery.js';
export const SITE_ORIGIN=SEO_ORIGIN;
export const SITE_NAME='Agar Events';
const HOME_DESCRIPTION='Explore wedding planning, birthday decorations, traditional functions and event arrangements in Trichy. Plan your next celebration with Agar Events.';
const STATIC={
 '/':{title:'Event Planners in Trichy | Agar Events',description:HOME_DESCRIPTION,type:'WebPage'},
 '/about':{title:'About Agar Events | Event Management in Trichy',description:'Learn about Agar Events, its celebration planning approach and event decoration services in Trichy, Tamil Nadu.',type:'AboutPage'},
 '/services':{title:'Event Management & Decoration Services in Trichy | Agar Events',description:'Explore the current event planning and decoration services offered by Agar Events in Trichy.',type:'CollectionPage'},
 '/gallery':{title:'Event Decoration Gallery in Trichy | Agar Events',description:'Explore published event albums and clearly labelled design inspiration from Agar Events in Trichy.',type:'CollectionPage'},
 '/reviews':{title:'Agar Events Trichy | Customer Reviews',description:'Read published customer reviews and share your experience with Agar Events in Trichy.',type:'WebPage'},
 '/contact':{title:'Contact Event Planners in Trichy | Agar Events',description:'Contact Agar Events to discuss your event date, location, decoration requirements and celebration plans in Trichy.',type:'ContactPage'},
 '/privacy':{title:'Privacy Policy | Agar Events',description:'Read how Agar Events handles website enquiries, submitted reviews and privacy.',type:'WebPage'}
};
const clean=value=>String(value||'').replace(/\s+/g,' ').trim();
const excerpt=(value,max=155)=>{const s=clean(value);return s.length>max?s.slice(0,max-1).replace(/\s+\S*$/,'')+'…':s;};
export const canonical=path=>SITE_ORIGIN+(path==='/'?'/':path.replace(/\/$/,''));
export function imageUrl(value){
 if(typeof value!=='string')return canonical('/images/agar-events-header-logo.png');
 if(value.startsWith('/')&&!value.startsWith('//'))return canonical(value);
 try{const u=new URL(value);return u.protocol==='https:'?u.href:canonical('/images/agar-events-header-logo.png');}catch{return canonical('/images/agar-events-header-logo.png');}
}
const business={ '@type':'Organization','@id':canonical('/#organization'),name:SITE_NAME,url:canonical('/'),logo:imageUrl('/images/agar-events-header-logo.png'),description:'Event planning and decoration in Trichy, Tamil Nadu, India.'};
const page=(type,url,title,description)=>({'@type':type,'@id':url+'#webpage',url,name:title,description,isPartOf:{'@id':canonical('/#website')},about:{'@id':business['@id']}});
const crumbs=items=>({'@type':'BreadcrumbList',itemListElement:items.map(([name,path],i)=>({'@type':'ListItem',position:i+1,name,item:canonical(path)}))});
function result(path,entry,{image,imageAlt='Agar Events logo',robots='index, follow',extra=[]}={}){
 const url=canonical(path);
 const title=entry.title,description=excerpt(entry.description,170);
 return {title,description,canonical:url,robots,image:imageUrl(image),imageAlt,locale:'en_IN',jsonLd:{'@context':'https://schema.org','@graph':[business,{'@type':'WebSite','@id':canonical('/#website'),url:canonical('/'),name:SITE_NAME},page(entry.type||'WebPage',url,title,description),...extra]}};
}
export function resolveSeo(pathname,data,{event,confirmedMissing=false}={}){
 const path=pathname.replace(/\/$/,'')||'/';
 if(path==='/admin'||path.startsWith('/admin/'))return {...result('/admin',{title:'Admin | Agar Events',description:'Private Agar Events administration.'},{robots:'noindex, nofollow'}),jsonLd:null};
 if(STATIC[path]){
  const extra=[];
  if(path==='/services'&&data?.services){
   const items=data.services.filter(s=>s.active!==false);
   extra.push({'@type':'ItemList',itemListElement:items.map((s,i)=>({'@type':'ListItem',position:i+1,name:s.title,url:canonical('/services/'+s.slug)}))});
  }
  if(path==='/gallery'&&data?.events)extra.push({'@type':'ItemList',itemListElement:data.events.filter(e=>!e.isDemo).map((e,i)=>({'@type':'ListItem',position:i+1,name:e.title,url:canonical('/events/'+e._id)}))});
  if(path!=='/')extra.push(crumbs([['Home','/'],[path==='/reviews'?'Reviews':path.slice(1).replace(/^./,c=>c.toUpperCase()),path]]));
  const seo=result(path,STATIC[path],{image:data?.settings?.heroImage,imageAlt:data?.settings?.heroImage?'Agar Events event decoration image':'Agar Events logo',extra});
  if(path==='/services'&&data?.services)seo.jsonLd['@graph'][0]={...business,hasOfferCatalog:{'@type':'OfferCatalog',name:'Agar Events services',itemListElement:data.services.filter(s=>s.active!==false).map(s=>({'@type':'Service','@id':canonical('/services/'+s.slug)+'#service',name:s.title,url:canonical('/services/'+s.slug)}))}};
  return seo;
 }
 if(/^\/services\/[^/]+$/.test(path)){
  const slug=decodeURIComponent(path.slice('/services/'.length));
  const s=data?.services?.find(item=>item.active!==false&&item.slug===slug);
  if(s){
   const description=excerpt(`${s.title} in Trichy. ${s.description||s.subtitle||'Explore this service and discuss your event requirements with Agar Events.'}`);
   const title=`${clean(s.title)}${/\b(?:Trichy|Tiruchirappalli)\b/i.test(s.title)?'':' in Trichy'} | Agar Events`;
   return result(path,{title,description,type:'WebPage'},{image:s.coverImage,imageAlt:`Image for ${s.title}`,extra:[{'@type':'Service','@id':canonical(path)+'#service',name:s.title,description:s.description||s.subtitle||description,serviceType:s.title,url:canonical(path),provider:{'@id':business['@id']},areaServed:{'@type':'Place',name:'Trichy, Tamil Nadu'},...(s.coverImage?{image:imageUrl(s.coverImage)}:{})},...(s.coverImage?[{'@type':'ImageObject','@id':canonical(path)+'#image',contentUrl:imageUrl(s.coverImage),name:`Image for ${s.title}`}]:[]),crumbs([['Home','/'],['Services','/services'],[s.title,path]])]});
  }
  if(data)return result(path,{title:'Service Not Found | Agar Events',description:'This service is not currently available.',type:'WebPage'},{robots:'noindex, follow'});
  return result(path,{title:'Event Services | Agar Events',description:STATIC['/services'].description,type:'WebPage'});
 }
 if(/^\/events\/[^/]+$/.test(path)){
  const e=event||data?.events?.find(item=>String(item._id)===path.slice('/events/'.length));
  if(e){
   const description=excerpt(`${e.title} — ${e.isDemo?'reference design inspiration':'published album'} from Agar Events in Trichy. ${e.description||''}`);
   return result(path,{title:`${clean(e.title)} | Agar Events Trichy`,description,type:'WebPage'},{image:e.coverImage,imageAlt:e.isDemo?`Reference concept image for ${e.title}`:`Cover image for ${e.title}`,robots:e.isDemo?'noindex, follow':'index, follow',extra:[{'@type':'CreativeWork','@id':canonical(path)+'#work',name:e.title,description,representativeOfPage:true,...(e.coverImage?{image:imageUrl(e.coverImage)}:{})},...(e.coverImage?[{'@type':'ImageObject','@id':canonical(path)+'#image',contentUrl:imageUrl(e.coverImage),name:e.title}]:[]),crumbs([['Home','/'],['Gallery','/gallery'],[e.title,path]])]});
  }
  return result(path,{title:confirmedMissing?'Album Not Found | Agar Events':'Event Gallery | Agar Events',description:STATIC['/gallery'].description,type:'WebPage'},{robots:confirmedMissing?'noindex, follow':'index, follow'});
 }
 return result(path,{title:'Page Not Found | Agar Events',description:'This Agar Events page is not available.',type:'WebPage'},{robots:'noindex, follow'});
}
