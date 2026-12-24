export const SEO_ORIGIN='https://www.agareventstrichy.in';
const staticPaths=['/','/about','/services','/gallery','/reviews','/contact','/privacy'];
const url=path=>SEO_ORIGIN+path;
const xml=value=>String(value).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&apos;');
const validSlug=s=>typeof s==='string'&&/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(s);
const validId=s=>/^[a-f\d]{24}$/i.test(String(s));
export function eligibleServices(services){return services.filter(s=>s.active!==false&&validSlug(s.slug));}
export function eligibleEvents(events,services){const ids=new Set(eligibleServices(services).map(s=>String(s._id)));return events.filter(e=>e.published===true&&e.isDemo!==true&&validId(e._id)&&ids.has(String(e.service)));}
export function sitemapXml(services,events){
 const entries=staticPaths.map(path=>({url:url(path)}));
 for(const s of eligibleServices(services))entries.push({url:url('/services/'+s.slug),lastmod:s.updatedAt});
 for(const e of eligibleEvents(events,services))entries.push({url:url('/events/'+e._id),lastmod:e.updatedAt});
 return '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+entries.map(({url,lastmod})=>`  <url><loc>${xml(url)}</loc>${lastmod&&!Number.isNaN(new Date(lastmod).valueOf())?`<lastmod>${new Date(lastmod).toISOString()}</lastmod>`:''}</url>`).join('\n')+'\n</urlset>\n';
}
const oneLine=value=>String(value||'').replace(/\s+/g,' ').trim();
export function llmsText(services,events,faqs){
 const lines=['# Agar Events','', '> Agar Events provides event planning and decoration for celebrations in Trichy, Tamil Nadu, India.','',
  '## Business overview','', 'Explore the current services and contact the team to confirm scope, availability and pricing.','',
  '## Event planning and decoration services',''];
 for(const s of eligibleServices(services)){
  lines.push(`### [${oneLine(s.title)}](${url('/services/'+s.slug)})`,'',oneLine(s.description||s.subtitle||s.title));
  if(s.features?.length)lines.push('',`Arrangements described on the service page: ${s.features.map(oneLine).filter(Boolean).join('; ')}.`);
  lines.push('');
 }
 const traditional=new Set(['engagement-ceremony','baby-shower-valaikappu','puberty-function-decoration','ear-piercing-ceremony','naming-ceremony','housewarming-decoration']);
 const traditionalServices=eligibleServices(services).filter(s=>traditional.has(s.slug));
 if(traditionalServices.length){lines.push('## Traditional family functions','', 'Explore the currently listed ceremony services and discuss the particular traditions and arrangements with the team.','');for(const s of traditionalServices)lines.push(`- [${oneLine(s.title)}](${url('/services/'+s.slug)})`);lines.push('');}
 lines.push('## Gallery and design inspiration','',`[Browse the gallery](${url('/gallery')}). Published albums may include clearly labelled reference concepts; these are not presented as completed client projects.`,'');
 const real=eligibleEvents(events,services);
 if(real.length){lines.push('Published portfolio pages:','');for(const e of real)lines.push(`- [${oneLine(e.title)}](${url('/events/'+e._id)})`);lines.push('');}
 lines.push('## Planning and enquiries','',`[Contact Agar Events](${url('/contact')}) with your occasion, preferred date, event location, approximate guest count and any theme or budget ideas. An enquiry does not confirm a booking. The team confirms availability, scope and pricing directly.`,'');
 if(faqs?.length){lines.push('## Frequently asked questions','');for(const f of faqs.filter(f=>f.active!==false)){lines.push(`### ${oneLine(f.question)}`,'',oneLine(f.answer),'');}}
 lines.push('## Contact information','',`Use the [Contact page](${url('/contact')}) for current public contact options and enquiries.`,'');
 lines.push('## Important links','',...([['Home','/'],['About','/about'],['Services','/services'],['Gallery','/gallery'],['Reviews','/reviews'],['Contact','/contact'],['Privacy','/privacy'],['Sitemap','/sitemap.xml']].map(([label,path])=>`- [${label}](${url(path)})`)),'');
 return lines.join('\n');
}
