(() => {
  const tabs=[...document.querySelectorAll('.service-tab')];
  if(!tabs.length)return;
  const panelsById=new Map([...document.querySelectorAll('.service-panel')].map(p=>[p.id,p]));
  // Store only the service and slide numbers on this history entry.
  const entry={...history.state?.separGallery};
  function remember(){
    try {history.replaceState({...history.state,separGallery:entry},'');} catch {}
  }
  document.addEventListener('separ:slide',event=>{
    entry[event.detail.id]=event.detail.index;
    remember();
  });
  function select(tab,focus=false,requested=tab.getAttribute('aria-controls')){
    for(const item of tabs){
      const active=item===tab;
      item.setAttribute('aria-selected',String(active));item.tabIndex=active?0:-1;
    }
    for(const [id,panel] of panelsById){
      const hidden=id!==requested;
      const visual=document.getElementById(id.replace('service-panel-','service-visual-'));
      panel.inert=panel.hidden=hidden;
      if(visual)visual.inert=visual.hidden=hidden;
      const example=document.getElementById(id.replace('service-panel-','service-example-'));
      if(example)example.inert=example.hidden=hidden;
    }
    entry.panel=requested;remember();
    if(focus)tab.focus();
  }
  tabs.forEach((tab,i)=>{
    tab.addEventListener('click',()=>select(tab));
    tab.addEventListener('keydown',e=>{
      let n=i;if(['ArrowDown','ArrowRight'].includes(e.key))n=(i+1)%tabs.length;else if(['ArrowUp','ArrowLeft'].includes(e.key))n=(i+tabs.length-1)%tabs.length;else if(e.key==='Home')n=0;else if(e.key==='End')n=tabs.length-1;else return;
      e.preventDefault();select(tabs[n],true);
    });
  });
  // Keep incoming links to the two specialist cases working within their parent scope.
  function linkedPanel(){
    const panel=panelsById.get(location.hash.slice(1));
    if(!panel)return false;
    const tab=document.getElementById('service-tab-'+panel.dataset.scope);
    select(tab,false,panel.id);
    return true;
  }
  const previous=panelsById.get(entry.panel);
  const view=new URLSearchParams(location.search).get('view');
  const byView=tabs.find(t=>({'service-tab-1':'project','service-tab-2':'portfolio','service-tab-4':'regions'})[t.id]===view);
  // Normal opens and reloads start on Project. History traversal may restore a previous tab.
  if(previous&&performance.getEntriesByType?.('navigation')[0]?.type==='back_forward')select(document.getElementById('service-tab-'+previous.dataset.scope),false,previous.id);
  else if(byView)select(byView);
  else if(!linkedPanel())select(document.getElementById('service-tab-1')||tabs[0]);
  window.addEventListener('hashchange',()=>{if(!linkedPanel())remember();});
  const orientation=matchMedia('(max-width:1100px)');
  const updateOrientation=()=>tabs[0].closest('[role="tablist"]').setAttribute('aria-orientation',orientation.matches?'horizontal':'vertical');
  orientation.addEventListener('change',updateOrientation);updateOrientation();
  const panels=document.querySelector('.service-panels');
  let measuring=false;
  function alignRows(){
    if(measuring)return;measuring=true;
    panels.style.removeProperty('--service-copy-height');
    if(panels.closest('.audit-service-depth')){
      // Measure all left-hand cases at the current width so a tab switch keeps
      // the report frame stable. Hidden panels are restored synchronously.
      const panelStyle=getComputedStyle(panels);
      const width=panels.getBoundingClientRect().width-parseFloat(panelStyle.paddingLeft)-parseFloat(panelStyle.paddingRight);
      const heights=[...panels.querySelectorAll('#service-panel-1,#service-panel-2,#service-panel-4')].map(panel=>{
        const hidden=panel.hidden,style=panel.getAttribute('style');
        panel.hidden=false;
        panel.style.cssText=`position:absolute;visibility:hidden;width:${width}px;pointer-events:none`;
        const height=panel.getBoundingClientRect().height;
        panel.hidden=hidden;
        if(style===null)panel.removeAttribute('style');else panel.setAttribute('style',style);
        return height;
      });
      const target=Math.ceil(Math.max(...heights))+'px';
      if(panels.style.getPropertyValue('--service-panel-height')!==target)panels.style.setProperty('--service-panel-height',target);
    }else{
      const height=Math.max(...[...panels.querySelectorAll('.service-copy')].map(e=>e.getBoundingClientRect().height));
      panels.style.setProperty('--service-copy-height',Math.ceil(height)+'px');
    }
    measuring=false;
  }
  new ResizeObserver(alignRows).observe(panels);
  new MutationObserver(alignRows).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
  document.fonts.ready.then(alignRows);
  // Contextual requests live in contact-forms.js.
})();
