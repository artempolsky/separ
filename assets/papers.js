(()=>{

for(const area of document.querySelectorAll('.dossier')){

 const wrap=area.querySelector('.folio'),rail=area.querySelector('.proof-list'),thumbs=[...rail.querySelectorAll('.proof-thumb')];

 let index=0,request=0

 const sheet=wrap.querySelector('img')

 function display(j,focus){

   index=(j+thumbs.length)%thumbs.length

   const selected=thumbs[index],pending=++request
   document.dispatchEvent(new CustomEvent('separ:slide',{detail:{id:area.id,index}}))

   const page=selected.querySelector('img')

   if(focus)selected.focus({preventScroll:true})

   if(rail.scrollWidth>rail.clientWidth){

    const a=selected.getBoundingClientRect(),b=rail.getBoundingClientRect()

    if(a.right>b.right-3)rail.scrollLeft+=a.right-b.right+4

    if(a.left<b.left+3)rail.scrollLeft+=a.left-b.left-4

   }

   function commit(){

    if(pending!==request||!page.naturalWidth)return

    if(sheet.src!==page.src)sheet.src=page.src

    sheet.alt=selected.getAttribute('aria-label')

    thumbs.forEach(el=>el.setAttribute('aria-pressed',String(selected===el)))

   }

   page.decode().then(commit,()=>{if(page.complete)commit();else page.addEventListener('load',commit,{once:true})})

 }

 const saved=history.state?.separGallery?.[area.id]
 const params=new URLSearchParams(location.search)
 const mapLink=area.id==='service-visual-1'&&params.get('view')==='project'&&params.get('sheet')==='5'
 const initial=Number.isInteger(saved)?saved:mapLink?thumbs.findIndex(t=>t.querySelector('img[src*="study-1-map."]')):0
 if(initial>0&&initial<thumbs.length)display(initial,false)
 new MutationObserver(()=>{
   if(!area.hidden&&index>0){
     const el=thumbs[index], a=el.getBoundingClientRect(), b=rail.getBoundingClientRect()
     if(a.right>b.right)rail.scrollLeft+=a.right-b.right+4
     if(a.left<b.left)rail.scrollLeft+=a.left-b.left-4
   }
 }).observe(area,{attributes:true,attributeFilter:['hidden']})
 thumbs.forEach((b,i)=>b.addEventListener('click',()=>display(i,false)))

 area.querySelector('.step-prev').addEventListener('click',()=>display(index-1,false))

 area.querySelector('.step-next').addEventListener('click',()=>display(index+1,false))

 area.addEventListener('keydown',e=>{

   if(['ArrowLeft','ArrowRight','Home','End'].includes(e.key)){

    e.preventDefault()

    display(e.key==='Home'?0:e.key==='End'?thumbs.length-1:index+(e.key==='ArrowRight'?1:-1),e.target.classList.contains('proof-thumb'))

   }

 })

 new MutationObserver(()=>{sheet.alt=thumbs[index].getAttribute('aria-label')}).observe(rail,{subtree:true,attributes:true,attributeFilter:['aria-label']})

}

const privacyAreas={"study-2-1": {"areas": [[87.39, 252.47, 600.95, 513.64, "photo"]], "islands": []}, "study-2-2": {"areas": [[87.39, 251.49, 600.95, 512.89, "photo"]], "islands": []}, "study-2-3": {"areas": [[87.39, 252.66, 600.95, 513.83, "photo"]], "islands": []}, "study-1-0": {"areas": [[71.62, 260.28, 1060.96, 1657.99, "drawing"], [1095.96, 967.15, 1762.01, 1326.39, "drawing"], [1797.01, 869.36, 2444.19, 1413.7, "drawing"]], "islands": [[360.61, 1201.28, 398.35, 1239.01], [706.53, 1310.29, 744.27, 1348.03], [526.24, 1067.1, 563.97, 1104.84]]}, "study-1-4": {"areas": [[69.2, 490.57, 517.85, 735.86, "drawing"], [146.77, 840.68, 440.28, 1090.16, "drawing"], [186.61, 1203.37, 400.45, 1454.95, "drawing"]], "islands": []}},still=matchMedia('(prefers-reduced-motion: reduce)');



const sources=[...document.querySelectorAll('.folio > img')];

const active=new Map();

let frame=0,last=0;

function tick(stamp){

 frame=0;

 if(document.hidden||still.matches)return;

 if(stamp-last>=30){

  last=stamp;

  for(const [el,s] of active)

    if(s.visible)paint(s,stamp*.001);

 }

 if([...active].some(([el,s])=>s.visible))

   frame=requestAnimationFrame(tick)

}

function play(){if(!frame&&!document.hidden&&!still.matches)frame=requestAnimationFrame(tick)}

function paint(s,time){

 const t=still.matches?0:time;

 for(const patch of s.patches){

  const {c,w,h,dots,holes}=patch;

  c.clearRect(0,0,w,h);

  c.fillStyle='rgba(241,244,250,.025)';c.fillRect(0,0,w,h);

  for(let j=0;j<dots.length;j++){

   const d=dots[j],q=t*d.speed+d.phase;

   let x=d.x+Math.sin(q)*d.dx,y=d.y+Math.cos(q*.87)*d.dy;

   c.globalAlpha=d.level

   c.fillStyle=d.shade;

   c.beginPath();c.arc(x,y,d.r,0,6.28319);c.fill()

  }

  c.globalAlpha=1;

  for(const box of holes)c.clearRect(...box)

 }

}

const seen=new IntersectionObserver(entries=>{

 for(const it of entries){const s=active.get(it.target);if(s)s.visible=it.isIntersecting}

 play()

},{threshold:0})

function add(el){

 const old=active.get(el);if(old){old.layer.remove();seen.unobserve(el);active.delete(el)}

 const key=el.getAttribute('src').split('/').pop().split('.')[0], spec=privacyAreas[key]

 if(!spec)return

 const layer=document.createElement('span')

 layer.className='paper-vapour';layer.setAttribute('aria-hidden','true')

 const s={layer,patches:[],visible:false}

 for(const [x,y,r,b,type] of spec.areas){

  const dx=r-x,dy=b-y,scale=Math.min(.95,820/Math.max(dx,dy)),w=Math.max(12,Math.round(dx*scale)),h=Math.max(10,Math.round(dy*scale));

  const cv=document.createElement('canvas');cv.width=w;cv.height=h

  cv.style.cssText='left:'+100*x/2520+'%;top:'+100*y/1782+'%;width:'+100*dx/2520+'%;height:'+100*dy/1782+'%'

  layer.append(cv);

  const c=cv.getContext('2d'),dots=[],holes=[];

  const cnt=Math.min(type==='text'?500:4300,Math.max(26,Math.floor(w*h/(type==='text'?31:48))));

  const size=.84

  for(let j=0;j<cnt;j++){

   const light=Math.random()

   dots.push({x:Math.random()*w,y:Math.random()*h,phase:Math.random()*6.28,speed:Math.random()*.64+.42,dx:2+Math.random()*5,dy:2+Math.random()*4,r:size*(.74+Math.random()*1.25),level:.42+Math.random()*.35,shade:light<.29?'#9094a7':light<.39?'#b5b8ca':'#fff'})

  }

  for(const [l0,t0,l1,t1] of spec.islands){

   if(l1>x&&l0<r&&t1>y&&t0<b)holes.push([(l0-x)*w/dx-1,(t0-y)*h/dy-1,(l1-l0)*w/dx+2,(t1-t0)*h/dy+2])

  }

  s.patches.push({c,w,h,x,y,dx,dy,dots,holes,seed:Math.random()*6.28})

 }

 el.parentElement.append(layer)

 active.set(el,s);paint(s,0);seen.observe(el)

}

const updated=new MutationObserver(changes=>{

 for(const el of new Set(changes.map(m=>m.target)))if(el.getAttribute('src'))add(el);

 play()

})

for(const el of sources){

 if(el.getAttribute('src'))add(el)

 updated.observe(el,{attributes:true,attributeFilter:['src']})

}

document.addEventListener('visibilitychange',play)

still.addEventListener('change',()=>{for(const s of active.values())paint(s,0);play()})
})();
