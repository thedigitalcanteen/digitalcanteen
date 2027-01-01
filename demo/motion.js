// Shared content motion. Tab borders fade in place via CSS.
;(()=>{
 const root=document.documentElement
 const reduced=()=>matchMedia('(prefers-reduced-motion:reduce)').matches
 const enter=(node,dir=1)=>{
  if(!node||reduced())return
  node.animate([{opacity:.35,transform:'translateY(6px)'},{opacity:1,transform:'none'}],{duration:200,easing:'ease-out'})
 }
 function slide(previous,current){
  if(!previous||!current||previous===current||reduced())return
  // The two borders stay anchored. Never move an underline between tabs.
  for(const tab of [previous,current])tab.style.transition='border-color .26s ease, color .18s ease, background-color .18s ease'
 }
 function awaitStyles(shadow){
  const pending=Array.from(shadow.querySelectorAll('link[rel=stylesheet]')).filter(l=>!l.sheet)
  if(!pending.length)return
  const el=shadow.host
  el.style.visibility='hidden'
  const ready=Promise.all(pending.map(link=>new Promise((resolve,reject)=>{
   link.addEventListener('load',resolve,{once:true})
   link.addEventListener('error',reject,{once:true})
  })))
  ready.then(()=>{el.style.visibility='';animateIn()},()=>{
   const retry=document.createElement('a')
   retry.href=location.href;retry.textContent='Unable to load this view. Try again.'
   shadow.replaceChildren(retry);el.style.visibility=''
  })
  function animateIn(){if(el.isConnected)enter(shadow.querySelector('main,#schoolWorkspace'))}
 }
 window.tdcMotion={enter,slide,awaitStyles}
 // The browser may skip a transition on a redirect or a rapid second navigation.
 for(const event of ['pageswap','pagereveal'])addEventListener(event,e=>{
  const t=e.viewTransition
  if(!t)return
  t.ready.catch(()=>{})
  if(reduced())t.skipTransition()
 })
 function reveal(){
  root.removeAttribute('data-tdc-wait')
  const ready=document.createElement('span')
  ready.id='tdcPaintReady';ready.hidden=true;document.body.append(ready)
 }
 document.addEventListener('DOMContentLoaded',()=>{
  if(!root.hasAttribute('data-tdc-wait'))return
  const started=performance.now()
  const check=()=>{
   if(window.tdcBootFailed||performance.now()-started>10000){
    const p=document.createElement('main')
    p.style.cssText='background:white;color:#302f2b;padding:36px;font:16px Arial'
    p.innerHTML='<p>This page could not finish loading.</p><button type="button">Try again</button> · <a href="demo.html">Select dashboard</a>'
    p.querySelector('button').onclick=()=>location.reload()
    document.body.replaceChildren(p)
    delete root.dataset.tdcStart;delete root.dataset.supportStart
    return reveal()
   }
   if('tdcStart' in root.dataset||'supportStart' in root.dataset||document.querySelector('script[src*="linked.js"]')&&!window.tdcPainted)return setTimeout(check,24)
   reveal()
  }
  setTimeout(check,0)
 },{once:true})
})()
