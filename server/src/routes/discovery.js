import {Router} from 'express';
import mongoose from 'mongoose';
import {Service,Event,FAQ} from '../models.js';
import {sitemapXml,llmsText} from '../../../shared/seo-discovery.js';

export const discoveryRouter=Router();
async function content(){
 if(mongoose.connection.readyState!==1)throw new Error('Database unavailable');
 const [services,events,faqs]=await Promise.all([
  Service.find({active:true}).select('title slug subtitle description features coverImage active updatedAt').lean(),
  Event.find({published:true,isDemo:{$ne:true}}).select('_id service title description published isDemo updatedAt').lean(),
  FAQ.find({active:true}).select('question answer active').sort({sortOrder:1,_id:1}).lean()
 ]);
 return {services,events,faqs};
}
function endpoint(type,render){return async(req,res)=>{
 try{const data=await content();res.set('Cache-Control','public, max-age=0, s-maxage=300, stale-while-revalidate=300');res.type(type).send(render(data));}
 catch(error){console.error('Discovery endpoint unavailable:',error.name);res.set('Cache-Control','no-store').set('Retry-After','60').status(503).type('text/plain').send('Discovery content is temporarily unavailable.');}
};}
discoveryRouter.get('/sitemap.xml',endpoint('application/xml',({services,events})=>sitemapXml(services,events)));
discoveryRouter.get('/llms.txt',endpoint('text/plain',({services,events,faqs})=>llmsText(services,events,faqs)));
