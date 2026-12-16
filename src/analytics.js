// Set to the owner's GA4 web-stream measurement ID to activate collection.
export const measurementId = 'G-8KTDXF8PT3';

export function initializeAnalytics(id = measurementId) {
 if (!/^G-[A-Z0-9]+$/.test(id) || !['dawnsound.kr','www.dawnsound.kr'].includes(location.hostname)) return;
 window.dataLayer = window.dataLayer || [];
 function gtag(){window.dataLayer.push(arguments);}
 window.gtag = gtag;
 gtag('js', new Date());
 let currentPage='',previousPage='',configured=false;
 const pageContext=()=>({page_location:currentPage,page_referrer:previousPage,page_title:document.title});
 const event=(name,parameters={})=>gtag('event',name,{...pageContext(),...parameters});
 const script=document.createElement('script');
 script.async=true;
 script.src=`https://www.googletagmanager.com/gtag/js?id=${id}`;
 document.head.append(script);
 const context=element=>{
  const row=element.closest('.work-row');
  return row?{work_id:row.dataset.workId,work_title:row.querySelector('h3')?.textContent.trim()}:{};
 };
 let openWork={};
 document.addEventListener('click',event=>{
  const element=event.target.closest('a,button');
  if(!element)return;
  if(event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
  const work=context(element);
  const scene=element.closest('.scene-slide');
  if(scene){
   const [section,,workId]=scene.getAttribute('href').slice(1).split('/');
   if(section==='works'&&workId){
    openWork={work_id:workId,work_title:scene.querySelector('h2')?.textContent.trim(),source_page:'scenes'};
    gtag('event','scene_work_open',{...pageContext(),...openWork});
    return;
   }
  }
  if(element.matches('.workshop-form-jump,.workshop-form a[href*="docs.google.com/forms/"]')){
   gtag('event','workshop_apply_click',{...pageContext(),application_method:element.matches('.workshop-form-jump')?'embedded_form':'new_window'});
  }
  if(element.matches('.work-title-link'))gtag('event','work_click',{...pageContext(),...work});
  if(element.dataset.exhibition){openWork={work_id:element.dataset.exhibition,...work};gtag('event','work_intro_open',{...pageContext(),...openWork});}
  if(element.dataset.workPhotoSet){openWork={work_id:element.dataset.workPhotoSet,...work};gtag('event','work_photo_open',{...pageContext(),...openWork,photo_index:Number(element.dataset.workPhotoIndex||0)});}
  if(element.matches('a[href^="https://"]')){
   const target=new URL(element.href);
   gtag('event', /youtu\.?be/.test(target.hostname)?'video_link_click':'outbound_click',{...pageContext(),...work,...(!work.work_id&&element.closest(".exhibition-dialog,.lightbox")?openWork:{}),link_domain:target.hostname,link_url:target.origin+target.pathname});
  }
 },true);
 const played=new WeakSet();
 document.addEventListener('play',event=>{
  const media=event.target;
  if(!media.matches('audio,video')||played.has(media))return;
  played.add(media);
  gtag('event',media.tagName==='AUDIO'?'sound_play':'video_play',{...pageContext(),...openWork,media_name:(media.currentSrc||media.src||media.querySelector('source')?.src||'').split('/').pop().split('#')[0]});
 },true);
 function pageview(){
  const requested=location.hash.slice(1);
  const section=requested.split('/')[0];
  const path=['home','scenes','works','photography','biography','temporary'].includes(section)?'/'+requested:'/home';
  const nextPage=location.origin+path;
  if(nextPage===currentPage)return;
  previousPage=currentPage||(document.referrer?new URL(document.referrer).origin:'');
  currentPage=nextPage;
  openWork={};
  // Keep automatic engagement events on the same virtual page as manual views.
  gtag('set',pageContext());
  gtag('config',id,{...pageContext(),send_page_view:false,allow_google_signals:false,allow_ad_personalization_signals:false,...(configured?{update:true}:{})});
  configured=true;
  event('page_view');
 }
 window.addEventListener('hashchange',pageview);
 pageview();
}
