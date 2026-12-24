import React,{useEffect} from 'react';
import {resolveSeo} from '../lib/seo.js';

function meta(key,value,attribute='name'){
 let node=document.head.querySelector(`meta[${attribute}="${key}"]`);
 if(!node){node=document.createElement('meta');node.setAttribute(attribute,key);document.head.appendChild(node);}
 node.setAttribute('content',value);
}
export function applySeo(seo){
 document.title=seo.title;
 meta('description',seo.description);
 meta('robots',seo.robots);
 meta('og:site_name','Agar Events','property');
 meta('og:type','website','property');
 meta('og:locale',seo.locale,'property');
 meta('og:title',seo.title,'property');
 meta('og:description',seo.description,'property');
 meta('og:url',seo.canonical,'property');
 meta('og:image',seo.image,'property');
 meta('og:image:alt',seo.imageAlt,'property');
 meta('twitter:card','summary_large_image');
 meta('twitter:title',seo.title);
 meta('twitter:description',seo.description);
 meta('twitter:image',seo.image);
 meta('twitter:image:alt',seo.imageAlt);
 let canonical=document.head.querySelector('link[rel="canonical"]');
 if(!canonical){canonical=document.createElement('link');canonical.rel='canonical';document.head.appendChild(canonical);}
 canonical.href=seo.canonical;
 let script=document.head.querySelector('script[data-agar-seo]');
 if(!seo.jsonLd){script?.remove();return;}
 if(!script){script=document.createElement('script');script.type='application/ld+json';script.dataset.agarSeo='';document.head.appendChild(script);}
 script.textContent=JSON.stringify(seo.jsonLd).replace(/</g,'\\u003c');
}
export default function SEO({pathname,data,event,confirmedMissing=false}){
 useEffect(()=>{applySeo(resolveSeo(pathname,data,{event,confirmedMissing}));},[pathname,data,event,confirmedMissing]);
 return null;
}
