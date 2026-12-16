(() => {
  'use strict';
  const dialog=document.querySelector('#contact-dialog'),form=document.querySelector('#enquiry-form');
  if(!form||!dialog)return;
  const endpoint='/api/enquiry';
  const types=['circular','portfolio','territory','advisory','research'];
  const {email,detail,message}=form.elements;
  const detailWrap=detail.closest('.enquiry-field');
  const submit=form.querySelector('[type="submit"]'),status=document.querySelector('#enquiry-status');
  const success=document.querySelector('#enquiry-success');
  const drafts=new Map();
  let activeRequest=null, current='circular',source='header',pending=false,sent=false;
  const language=()=>document.documentElement.lang;
  const copy=()=>window.SEPAR_CONTACT_COPY[language()]||window.SEPAR_CONTACT_COPY.en;
  const spec=()=>copy().briefs[current];
  function render(){
    const c=copy(),[title,field,hint,question,example]=spec();
    document.querySelector('#dialog-title').textContent=sent?c.enquirySent:title;
    form.dataset.context=current;
    document.querySelector('#enquiry-detail-label').textContent=field?field+' ('+c.optional+')':'';
    detailWrap.hidden=!field;
    detail.disabled=!field;
    detail.placeholder=hint;
    detail.inputMode=current==='portfolio'?'numeric':'text';
    detail.autocomplete=current==='circular'?'street-address':'off';
    document.querySelector('#enquiry-message-label').textContent=question;
    message.placeholder=example;
    submit.textContent=pending?c.enquirySending:c.enquirySend;
    if(status.textContent)status.textContent=c.enquiryError;
  }
  function open(button){
    if(!pending){
      if(sent){form.reset();drafts.delete(current);sent=false;}
      else drafts.set(current,{detail:detail.value,message:message.value});
      const key=button.dataset.contact;
      const selected=document.querySelector('.service-tab[aria-selected="true"]')?.dataset.service;
      current=types.includes(key)?key:({lending:'portfolio',custom:'circular'}[key]||selected||(document.querySelector('[data-enquiry-source="article"]')?'advisory':'circular'));
      source=button.dataset.enquirySource||key||'header';
      const draft=drafts.get(current);
      detail.value=draft?.detail||'';
      message.value=draft?.message||'';
      status.textContent='';
      activeRequest=null;
      form.hidden=false;success.hidden=true;
    }
    render();
    document.dispatchEvent(new Event('separ:contact-open'));
    dialog.scrollTop=0;
  }
  document.querySelectorAll('[data-contact]').forEach(button=>button.addEventListener('click',event=>{
    event.preventDefault();open(button);
  }));
  new MutationObserver(render).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
  form.addEventListener('input',event=>{activeRequest=null;event.target.setCustomValidity?.('');});
  form.addEventListener('submit',async event=>{
    event.preventDefault();
    if(pending||sent)return;
    for(const field of [email,detail,message])field.value=field.value.trim();
    if(!form.reportValidity()||form.elements._honey.value)return;
    const loc=['circular','territory'].includes(current);
    const extra=!loc&&current!=='research'&&detail.value?spec()[1]+': '+detail.value+'\n':'';
    pending=true;status.textContent='';submit.disabled=true;
    form.setAttribute('aria-busy','true');
    form.querySelector('fieldset').disabled=true;
    render();
    const requestId=activeRequest ||= crypto.randomUUID();
    const data={name:'',email:email.value,phone:'',organisation:'',topic:current,
      address:loc?detail.value:'',message:extra+message.value,language:language(),source,
      page:location.pathname,request_id:requestId,_honey:form.elements._honey.value};

    try {
      const response=await fetch(endpoint,{
        method:'POST',headers:{'Content-Type':'application/json','Accept':'application/json'},
        body:JSON.stringify(data),signal:AbortSignal.timeout(25000),credentials:'same-origin',referrerPolicy:'origin'
      });
      const result=await response.json();
      if(!response.ok||!(result.success===true||result.success==='true'))throw new Error('Unconfirmed submission');
      sent=true;drafts.delete(current);form.reset();form.hidden=true;success.hidden=false;
      document.querySelector('#enquiry-success-text').textContent=copy().enquirySuccess;
      document.querySelector('#enquiry-success-text').focus();
    } catch {
      status.textContent=copy().enquiryError;
      status.focus();
    } finally {
      pending=false;submit.disabled=false;form.querySelector('fieldset').disabled=false;
      form.removeAttribute('aria-busy');render();
    }
  });
  document.querySelector('#enquiry-done').addEventListener('click',()=>dialog.close());
  render();
})();
