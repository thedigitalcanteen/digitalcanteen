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

// Mobile section navigation. Use only the controls mounted by the current role.
// Ordinary URLs, targeted links and single-purpose screens retain their native entry.
;(()=>{
 const phone=matchMedia('(max-width:760px), (max-width:950px) and (max-height:500px)')
 const key='tdcSections653'
 const state=()=>history.state?.[key]
 let active,selecting=false
 const style=`
 [data-sections-list]>:not(.tdcSections):not(.familyBrand):not(header):not(.notification-popup):not(dialog){display:none!important}
 [data-sections-list]>.tdcSections{min-width:0}
 .tdcSections{display:block;grid-column:1/-1;flex:0 0 100%;width:100%;box-sizing:border-box;text-align:left;color:#302f2b;font:15px/1.4 Arial,sans-serif}
 main>.tdcSections{padding:0 0 14px}
 .familyBrand~.tdcSections{padding:14px 16px 8px}
 .tdcSections~#preferences{margin-block:0!important}
 .tdcSections h1{font:bold 25px/1.3 Arial,sans-serif;letter-spacing:-.5px;color:#302f2b;margin:0 0 16px}
 .tdcSections>div{background:#fff;border:1px solid #e6e2d9;border-radius:16px;padding:0 16px}
 .tdcSections button{box-sizing:border-box;display:flex;align-items:center;justify-content:space-between;gap:12px;background:none;border:0;border-radius:0;box-shadow:none;min-height:56px;width:100%;padding:10px 2px;margin:0;text-align:left;font:600 15px/1.4 Arial,sans-serif;color:#302f2b;cursor:pointer}
 .tdcSections button+button{border-top:1px solid #ece9e2}
 .tdcSections button:focus-visible{outline:2px solid #927321;outline-offset:-2px;border-radius:8px}
 .tdcSections button:active{background:#fcf8ea}
 .tdcSections button:after,.tdcSections .return653:before{content:'';display:block;width:8px;height:8px;border:solid #977834;border-width:2px 2px 0 0;transform:rotate(45deg);margin:0 5px}
 .tdcSections .return653{justify-content:flex-start;width:auto;color:#755b20;min-height:44px}
 .tdcSections .return653:before{transform:rotate(-135deg)}
 .tdcSections .return653:after{display:none}
 .tdcSections svg{width:20px;height:20px;flex:none;color:#91712b}
 .tdcSections span{flex:1}
 `
 function screen(){
  const main=document.querySelector('main')
  if(!main)return
  function group(title,selector,strip,host=main,root=host){
   const items=Array.from(root.querySelectorAll(selector)).filter(el=>!el.disabled&&!el.hidden)
   if(items.length<2)return
   const names=items.map(el=>el.querySelector('strong,h2')?.textContent.trim()||el.textContent.trim())
   if(items[0].matches('.kProfile'))names[0]='My account'
   return {title,host,root,items,names,strip}
  }
  if(main.querySelector('#tdc-set'))return group('Settings','#tdc-set nav button','#tdc-set nav,#tdc-set .back')
  if(main.querySelector('.dTabs'))return group('User Management','.dTabs [data-dir^="tab:"]','.dTabs')
  if(main.querySelector('.smOrders'))return group('Orders','.smOrders .smTabs [data-tab]', '.smOrders .smTabs')
  if(main.querySelector('.srTabs'))return group('Reports','.srTabs button','.srTabs')
  const menu=main.querySelector('#schoolMenu')?.shadowRoot
  if(menu)return group('Canteen Menu','.tabsStock633 button','.tabsStock633',main,menu)
  const wrap=main.querySelector(':scope>.wrap')
  if(wrap&&document.body.classList.contains('manager630')){
   if(wrap.querySelector('.prefs636'))return group('Settings','.prefs636>section',null,wrap)
   if(wrap.querySelector('.rpTabs'))return group('Reports','.rpTabs [data-rt]','.rpTabs',wrap)
   return group('Orders','.controls633 .tabs [data-act^="scope:"]','.controls633 .tabs',wrap)
  }
  if(main.querySelector('.kSettings'))return group(main.querySelector('.welcome-title').textContent,'.kSettings>section',null)
  if(!document.querySelector('.familyNav'))return
  if(main.querySelector('#preferences'))return group('Settings','#preferences .prefGrid>section,#preferences .foodRules',null)
  if(main.querySelector('.maintabs'))return group('Schedule Your Order','.maintabs [data-tab]','.maintabs')
  if(main.querySelector('.walletContent'))return group('Top Up & Cards','.ActionBtnTabs .tab-btn','.ActionBtnTabs')
  return group('Order & Billing History','.tabs-filters [data-tab]','.tabs-filters')
 }
 function clear(view){
  if(!view)return
  view.host.removeAttribute('data-sections-list')
  for(const node of view.root.querySelectorAll('[data-section-hidden]')){
   node.style.removeProperty('display')
   if(node.dataset.sectionHidden)node.style.display=node.dataset.sectionHidden
   node.removeAttribute('data-section-hidden')
  }
  const heading=view.root.querySelector('[data-original-heading]')
  if(heading){heading.textContent=heading.dataset.originalHeading;heading.removeAttribute('data-original-heading')}
  view.host.querySelector(':scope>.tdcSections')?.remove()
 }
 function draw(view,index,focus=true){
  clear(view)
  active=view
  const {host,items,root,title,names,strip}=view
  const panel=document.createElement('div')
  panel.className='tdcSections'
  const css=document.createElement('style')
  css.textContent=style
  panel.append(css)
  const family=host.querySelector(':scope>.familyBrand')
  if(family)family.after(panel)
  else host.prepend(panel)
  const hide=el=>{
   el.dataset.sectionHidden=el.style.display
   el.style.setProperty('display','none','important')
  }
  if(index==null){
   host.setAttribute('data-sections-list','')
   if(!family){
    const h=document.createElement('h1')
    h.textContent=title;panel.append(h)
   }
   const list=document.createElement('div')
   list.setAttribute('role','group');list.ariaLabel=title
   panel.append(list)
   names.forEach((name,i)=>{
    const b=document.createElement('button')
    b.type='button'
    const icon=items[i].querySelector('svg')
    if(icon&&strip)b.append(icon.cloneNode(true))
    const label=document.createElement('span')
    label.textContent=name;b.append(label)
    b.onclick=()=>choose(i)
    list.append(b)
   })
  }else{
   const back=document.createElement('button')
   back.type='button';back.className='return653';back.textContent=title
   back.ariaLabel='Back to '+title;back.onclick=()=>history.back()
   panel.append(back)
   // Keep the original actions alongside a meaningful section heading.
   const heading=root.querySelector('.smTitle h1,.srHead h1,.intro h1')
   if(strip&&heading&&!host.querySelector('.controls633')){
    heading.dataset.originalHeading=heading.textContent
    heading.textContent=names[index]
   }
   root.querySelectorAll('#tdc-set .bar,.welcome-title,#preferences>h1,#preferences>small,.intro:has(+ #view .prefs636)').forEach(hide)
   if(strip)root.querySelectorAll(strip).forEach(hide)
   else{
    items.forEach((el,i)=>{if(i!==index)hide(el)})
    if(items[index].matches('.foodRules'))hide(host.querySelector('#preferences form'))
   }
  }
  if(focus){
   scrollTo(0,0);host.scrollTop=0
   panel.querySelector('button').focus({preventScroll:true})
   window.tdcMotion.enter(index==null?panel:items[index].closest('section.kProfile,.prefs636>section,.kSettings>section,#preferences section')||host.querySelector('#tdc-set,.smSplit,.smPanel,.srStage,#schoolMenu,#view,.content-wrapper,.content-body,.walletContent'))
  }
 }
 function choose(index,restore=false){
  const view=screen()
  if(!Number.isInteger(index)||!view?.items[index])return
  if(!restore)history.pushState({...history.state,[key]:{...state(),index}},'')
  selecting=true
  try{if(view.strip)view.items[index].click()}finally{selecting=false}
  const next=screen()
  if(next)draw(next,index)
 }
 function mount(entry=false){
  if(entry&&phone.matches&&active?.host.isConnected&&state()?.index!=null&&state().path===location.href){history.back();return}
  const view=screen()
  if(active)clear(active)
  active=null
  if(!view)return
  clear(view)
  if(!phone.matches)return
  const {title}=view
  if(entry)history.replaceState({...history.state,[key]:{title,path:location.href}},'')
  const saved=state()
  if(saved?.title!==title||saved.path!==location.href)return
  if(saved.index==null)draw(view,null)
  else choose(saved.index,true)
 }
 function refresh(){
  if(selecting||!phone.matches||!state())return
  const view=screen()
  if(view&&state().title===view.title)draw(view,state().index,false)
 }
 window.tdcSections={mount,refresh,
  // A shortcut inside a detail (e.g. School → View schedule) keeps the same parent.
  follow(item){
   if(!phone.matches||state()?.index==null||!active?.host.isConnected)return false
   const index=active.items.indexOf(item)
   if(index<0)return false
   history.replaceState({...history.state,[key]:{...state(),index}},'')
   return true
  },
  get selecting(){return selecting},get mobile(){return phone.matches},
  isEntry:a=>!!a.closest('.smMobile,.smRail nav,.smMenu,.familyNav,aside,.header-right,#profileContent')&&!a.hash&&!/[?&](help|section|view|day|week|Card|Topup)(=|&|$)/i.test(a.search)}
 window.addEventListener('popstate',event=>{
  const saved=state()
  if(!active?.host.isConnected||saved?.title!==active.title||saved.path!==location.href||!phone.matches)return
  event.stopImmediatePropagation()
  const previous=active
  if(saved.index==null&&previous.host.querySelector('#schoolMenu')?.leaveMenu?.()===false){
   history.forward();return
  }
  if(saved.index==null){const current=screen();if(current)draw(current,null)}
  else choose(saved.index,true)
 },true)
 phone.addEventListener('change',()=>mount())
 window.addEventListener('load',()=>{if(state())mount()},{once:true})
})()
