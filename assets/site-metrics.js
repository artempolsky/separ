/* First-party aggregate action counts. No visitor/session identifier or browser storage. */
(() => {
 if(location.protocol!=='https:'||!['separ.ch','www.separ.ch'].includes(location.hostname))return;
 if(navigator.doNotTrack==='1'||navigator.globalPrivacyControl)return;
 const page=document.body.dataset.page==='field-article'?'/reuseconrete.html':'/';
 let count=0,last='';
 const send=(event,detail)=>{
  if(count>=40||(event!=='enquiry_open'&&last===event+':'+detail))return;
  last=event+':'+detail;count++;
  fetch('/api/metrics',{method:'POST',headers:{'Content-Type':'application/json'},credentials:'same-origin',keepalive:true,body:JSON.stringify({event,detail,page,locale:document.documentElement.lang||'en'})}).catch(()=>{});
 };
 document.addEventListener('click',event=>{
  if(!event.isTrusted)return;
  const target=event.target.closest('button,a');if(!target)return;
  if(target.matches('[data-contact]')){
   // The button handler has already resolved the actual form, including header and menu.
   const topic=document.querySelector('#contact-dialog[open] #enquiry-form')?.dataset.context;
   if(topic)send('enquiry_open',topic);
  }
  if(target.matches('.service-tab')&&target.dataset.service)send('service_select',target.dataset.service);
  if(target.tagName==='A'){
   let url;try{url=new URL(target.href);}catch{return;}
   if(url.hostname==='demolition.separ.ch')send('outbound','demolition_map');
   else if(url.protocol==='mailto:')send('outbound','email');
   else if(url.hostname.endsWith('linkedin.com'))send('outbound','linkedin');
   else if(url.hostname.endsWith('instagram.com'))send('outbound','instagram');
   else if(url.origin===location.origin&&url.pathname.includes('reuseconrete'))send('article_open','concrete');
   else if(url.origin===location.origin&&['#solutions','#research','#demolition','#about'].includes(url.hash))send('section_open',url.hash.slice(1));
  }
 });
 document.querySelector('#language')?.addEventListener('change',()=>send('language_change',document.querySelector('#language').value));
})();
