// A route is a local template plus a fixed set of named presenters. Never run scripts from fetched HTML.
;(()=>{
'use strict'
const routes=new Set([
 "adminpaneladdeditcanteenmanagement",
 "adminpaneladdeditstudentmanagement",
 "adminpanelcanteenmanagement",
 "adminpaneldashboard",
 "adminpaneleditpermission",
 "adminpanelkitchenmanagement",
 "adminpanelorderhistory",
 "adminpanelparentsmanagement",
 "adminpanelregistrations",
 "adminpanelreports",
 "adminpanelschoolmanagement",
 "adminpanelschoolregistrations",
 "adminpanelstudentmanagement - Copy",
 "adminpanelstudentmanagement",
 "adminpaneluserrolepermission",
 "canteenaddmanager",
 "canteenmanagerdashboard",
 "canteenmanagerdirector",
 "canteenmanagermenu",
 "canteen_managementregistration",
 "kitchendashboard",
 "kitchenhistory",
 "kitchenorderqueue",
 "kitchenpackages",
 "kitchenpending",
 "kitchenreadyforpick",
 "kitchensettingalert",
 "kitchenunderprocess",
 "parentmenuorder",
 "parentpre-order",
 "parentsaccount",
 "parentsaddfund",
 "parentsbilling",
 "parentscart",
 "parentschildren - Copy",
 "parentschildren",
 "parentsdashboard",
 "parentseditchildren",
 "parentshomepage",
 "parentsorderhistory",
 "parentspackages",
 "parentspaythecard",
 "parentspreorder-meal-edit",
 "parentsschoolmenu",
 "parentssettingalert",
 "parentsthankyou",
 "studentaccount",
 "studentaddfund",
 "studentcart",
 "studentdashboard",
 "studentmenuorder",
 "studentorderhistory",
 "studentpackages",
 "studentpaythecard",
 "studentpre-order",
 "studentpre-order2",
 "studentpreorder-meal-edit",
 "studentsettingalert",
 "studentthankyou"
])
const base=new URL('./',location.href)
const filename=u=>decodeURIComponent(u.pathname.split('/').pop()).replace(/\.html$/,'')
function role(u){
 const file=filename(u)
 if(u.origin!==base.origin || u.pathname!==new URL(file+'.html',base).pathname || !routes.has(file))return ''
 if(file.startsWith('kitchen'))return u.searchParams.get('manager')==='1'?'manager':'kitchen'
 return file.startsWith('canteen')?'manager':file.startsWith('admin')?'admin':file.startsWith('student')?'student':'parent'
}
function resolve(href){
 const u=new URL(href,location.href)
 if(u.origin===base.origin && new URL('.',u).pathname===base.pathname){
  if(filename(u)==='support'){
   const target={Parent:'parentsaccount',Student:'studentaccount',Kitchen:'kitchendashboard',Canteen:'canteenmanagerdashboard',School:'schoolmanagerdashboard',TDC:'adminpaneldashboard'}[u.searchParams.get('role')]
   if(target){const dest=new URL(target+'.html'+u.search,base);dest.searchParams.set('help','1');return dest}
  }
  const m=filename(u).match(/^(student|parents)pay(wallet|processcard)$/)
  if(m)return new URL(m[1]+'paythecard.html?'+(m[2]==='wallet'?'Topup':'Card'),base)
 }
 return u
}
let address=new URL(location.href),generation=0,job
const owner=role(address)
const registry=new Map(),loading=new Map(),cache=new Map()
const globals=['tdcLinked','tdcPainted','tdcBootFailed','TDCAccount','kTools','reviewReady71','refreshBadge','tdcIssues635','tdcOpenIssues635','tdcSupport','familyScroll','familyMenu','familySlot']
const snapshot=()=>JSON.stringify([localStorage.getItem(TDC.key),localStorage.getItem('tdc:support:1'),...['Kitchen Staff','Canteen Manager','Parent','Student','TDC Super Admin'].map(k=>sessionStorage['ops6:'+k])])
function lifetime(){
 const events=[],observers=[]
 let live=true
 return {
  on(node,event,fn,options){
   const entry=[node,event,fn,options]
   events.push(entry)
   if(live)node.addEventListener(event,fn,options)
  },
  observer(fn,Observer=MutationObserver){
   const instance=new Observer((...args)=>{if(live)fn(...args)})
   return {observe(target,opts){observers.push([instance,target,opts]);instance.observe(target,opts)},
    disconnect(){instance.disconnect();const i=observers.findIndex(([x])=>x===instance);if(i>=0)observers.splice(i,1)}}
  },
  pause(){
   live=false
   for(const [target,...args] of events)target.removeEventListener(...args)
   for(const [obs] of observers)obs.disconnect()
  },
  resume(){
   live=true
   for(const [target,...args] of events)target.addEventListener(...args)
   for(const [obs,...args] of observers)obs.observe(...args)
  },
  get active(){return live}
 }
}
let life=lifetime(),revision
const nav={set href(value){go(value)},assign:(v,entry=false)=>go(v,'push',entry),replace:v=>go(v,'replace'),reload:()=>go(location.href,'refresh')}
window.tdcWorkspace={nav,get life(){return life},register(name,script,init){
 registry.set(name,init)
 if(!script.hasAttribute('data-register'))init(life,script,nav)
}}
const moduleNames=['interface','family','service','profile','linked','account','support','familyOverview','familySchoolMenu','studentWeeklyPlan']
function load(name){
 if(registry.has(name)||({quick:window.quickMeals,staff635:window.TDCStaff,reports636:window.TDCReports636,adminViews:window.adminViews})[name])return
 if(!loading.has(name))loading.set(name,new Promise((resolve,reject)=>{
  const script=document.createElement('script')
  script.src=name+'.js?v=653s';script.dataset.register=''
  script.onload=()=>{if(moduleNames.includes(name)&&!registry.has(name))reject(new Error(name));else resolve()}
  script.onerror=()=>{loading.delete(name);script.remove();reject(new Error(name))}
  document.head.append(script)
 }))
 return loading.get(name)
}
const styles='style,link[rel="stylesheet"]'
// Account and Children can be the first page in a family session. They omit
// the two shared renderers used by the other family pages. Load each at most
// once, using the same fixed sources as direct entry, never template scripts.
const familyRenderers=['https://cdn.jsdelivr.net/npm/@fortawesome/fontawesome-free@6.7.2/js/all.min.js','https://cdn.tailwindcss.com']
function familyRenderer(src){
 if(!loading.has(src)){
  const url=new URL(src).href
  if([...document.scripts].some(s=>s.src===url))return
  loading.set(src,new Promise(done=>{
   const script=document.createElement('script')
   script.src=src
   script.onload=script.onerror=done
   document.head.append(script)
  }))
 }
 return loading.get(src)
}
async function template(url,signal){
 const res=await fetch(url,{signal,redirect:'error'})
 if(!res.ok)throw new Error(res.status)
 const doc=new DOMParser().parseFromString(await res.text(),'text/html')
 const modules=new Map()
 for(const script of doc.querySelectorAll('script[src]')){
  const name=script.getAttribute('src').split('.')[0]
  if([...moduleNames,'quick','staff635','reports636','adminViews'].includes(name))modules.set(name,script)
 }
 if(!modules.has('account')||!modules.has('linked')&&!modules.has('service'))throw new Error('Invalid view')
 modules.set('support',document.createElement('script'))
 const sheets=[],pending=[...modules.keys()].map(load)
 let headCount=0
 if(modules.has('family')&&!modules.has('profile'))pending.push(...familyRenderers.map(familyRenderer))
 if(modules.has('studentWeeklyPlan')&&!window.jQuery)pending.push(load('jquery.min'))
 if(url.searchParams.get('help')==='1'){
  for(const href of ['support-nav.css?v=641','support.css?v=652']){
   pending.push(fetch(new URL(href,base),{signal}).then(res=>{if(!res.ok)throw new Error(href);return res.text()}))
  }
 }
 for(const el of doc.querySelectorAll(styles)){
  if(el.tagName==='STYLE')sheets.push(el)
  else {
   const path=el.getAttribute('href')
   const font=modules.has('family')&&/^https:\/\/fonts\.googleapis\.com\/css2\?family=(Inter|Montserrat|Poppins):wght@[0-9;]+&display=swap$/.test(path)
   if(!path||!font&&new URL(path,base).origin!==base.origin)continue
   const link=document.createElement('link')
   link.rel='stylesheet';link.href=path
   if(!font){
    link.media='not all'
    pending.push(new Promise((ok,fail)=>{link.onload=ok;link.onerror=()=>link.sheet?ok():fail(new Error(path))}))
    document.head.append(link)
   }
   sheets.push(link)
  }
  if(doc.head.contains(el))headCount++
 }
 const discard=()=>sheets.forEach(el=>el.remove())
 signal.addEventListener('abort',discard,{once:true})
 try{await Promise.all(pending)}catch(e){discard();throw e}
 if(signal.aborted){discard();throw new DOMException('Superseded','AbortError')}
 signal.removeEventListener('abort',discard)
 for(const el of sheets)el.remove()
 for(const n of doc.body.querySelectorAll('script,link,style,base,meta'))n.remove()
 return {sheets,headCount,modules,body:doc.body,title:doc.title}
}
// The family templates load Tailwind between head styles and body overrides.
// Its observer belongs to the document and would reinsert a removed sheet last.
function familyBase(){
 if((owner==='parent'||owner==='student')&&window.tailwind)
  return [...document.head.querySelectorAll('style')].find(el=>el.textContent.includes('--tw-border-spacing-x:'))
}
let pendingBase
function placeFamilyBase(view){
 pendingBase?.disconnect()
 pendingBase=null
 const place=()=>{
  const sheet=familyBase()
  if(!sheet)return false
  sheet.media=document.head.querySelector('link[href^="profile.css"]')?'not all':'all'
  document.head.insertBefore(sheet,view.sheets[view.headCount]||null)
  return true
 }
 if(!window.tailwind||place())return
 // When starting from Account the first sheet can arrive after mounting.
 pendingBase=new MutationObserver(()=>{
  if(place()){pendingBase.disconnect();pendingBase=null}
 })
 pendingBase.observe(document.head,{childList:true,subtree:true})
}
function attrs(target,source){
 for(const a of [...target.attributes])if(!source.hasAttribute(a.name))target.removeAttribute(a.name)
 for(const a of source.attributes)if(target.getAttribute(a.name)!==a.value)target.setAttribute(a.name,a.value)
}
function move(parent,node,before=null){
 if(parent.moveBefore&&node.isConnected)parent.moveBefore(node,before)
 else parent.insertBefore(node,before)
}
const selectors=['aside','.mobile-menu-btn','.main-wrapper > header,main > header:not(.tdAdmin header),.wrapper > header','.familyNav','.familyBrand','.tdTop']
function park(){
 const top=scrollY
 life.pause()
 const body=document.body.cloneNode(false)
 const pins=new Map()
 const nestedRail=document.querySelector('.main-wrapper > aside')
 if(owner==='admin'&&nestedRail)document.body.prepend(nestedRail)
 const focus=document.activeElement
 for(const selector of selectors){
  const el=document.querySelector(selector)
  if(!el)continue
  const standin=el.cloneNode(false)
  el.before(standin)
  standin.append(...el.childNodes)
  move(document.body,el)
  pins.set(selector,el)
 }
 // Font Awesome keeps converting icons in the document after a route change.
 // Keep its matching global stylesheet mounted with the renderer.
 const icons=window.FontAwesome?.dom?.css?.()
 const shared=familyBase()
 const sheets=[...document.querySelectorAll(styles)].filter(el=>el!==shared&&(!icons||el.tagName!=='STYLE'||el.textContent!==icons))
 const headCount=shared?sheets.filter(el=>el.compareDocumentPosition(shared)&Node.DOCUMENT_POSITION_FOLLOWING).length:0
 for(const el of sheets)el.remove()
 const kept=new Set(pins.values())
 for(const node of [...document.body.childNodes])if(!kept.has(node))body.append(node)
 const state={}
 for(const k of globals){state[k]=window[k];delete window[k]}
 return {body,sheets,headCount,state,revision,life,title:document.title,top,focus,pins}
}
function display(view,pins,restoring){
 const body=document.body
 document.title=view.title
 attrs(body,view.body)
 for(const el of view.sheets){if(el.media==='not all')el.media='all';document.head.append(el)}
 if(owner==='parent'||owner==='student')placeFamilyBase(view)
 // Some original admin templates wrapped the rail with the report.
 const rail=view.body.querySelector('.main-wrapper > aside')
 if(owner==='admin'&&rail)view.body.prepend(rail)
 const content=[...view.body.childNodes]
 body.append(...content)
 function pin(){
  for(const [selector,original] of pins){
   const el=[...body.querySelectorAll(selector)].find(x=>x!==original)
   if(!el)continue
   attrs(original,el)
   original.replaceChildren(...el.childNodes)
   move(el.parentNode,original,el);el.remove()
   pins.delete(selector)
  }
 }
 // Keep real shell nodes connected even when the new presenter builds its toolbar.
 for(const el of pins.values())el.hidden=true
 pin()
 if(view.state){
  life=view.life;Object.assign(window,view.state);life.resume()
  dispatchEvent(new Event('resize'))
 }else{
  life=lifetime()
  for(const name of moduleNames){
   if(view.modules.has(name)){
    registry.get(name)(life,view.modules.get(name),nav)
    // Presenters must bind to the persistent, visible toolbar, including on phones.
    if(['interface','family','service'].includes(name))pin()
   }
  }
  if(view.modules.has('adminViews'))window.adminViews()
 }
 pin()
 for(const el of pins.values())el.remove()
 revision=snapshot()
 const main=document.querySelector('.main-wrapper main,main')
 if(main){
  if(!main.hasAttribute('tabindex'))main.tabIndex=-1
  const target=restoring&&view.focus?.isConnected?view.focus:main
  target.focus({preventScroll:true})
  if(main.closest('.main-wrapper'))window.tdcMotion.enter(main)
  else for(const el of main.children)if(!el.matches('header,.familyBrand,.tdTop,style,script,link,dialog'))window.tdcMotion.enter(el)
 }
 if(restoring||!location.hash){
  const top=restoring?view.top||0:0
  scrollTo({top,behavior:'instant'})
  // Restored styles may still be loading, temporarily shortening the page.
  if(top>scrollY){
   const current=generation
   let clamped=scrollY
   const sizing=new ResizeObserver(()=>{
    if(current!==generation||scrollY!==clamped)return sizing.disconnect()
    scrollTo({top,behavior:'instant'})
    clamped=scrollY
    if(clamped>=top)sizing.disconnect()
   })
   sizing.observe(document.body)
   setTimeout(()=>sizing.disconnect(),1000)
  }
 }
}

function failure(retry){
 const bar=document.createElement('div')
 bar.id='routeFailure';bar.role='alert'
 bar.style.cssText='position:fixed;inset:auto 12px 16px;z-index:10000;background:white;color:#302f2b;padding:16px;border-radius:14px;border:1px solid #c4a044;text-align:center'
 bar.innerHTML='Unable to open this view. <button type="button">Try again</button> <button type="button">Dismiss</button>'
 bar.firstElementChild.onclick=retry;bar.lastElementChild.onclick=()=>bar.remove()
 document.body.append(bar)
}
function hasDraft(){
 const check=new Event('beforeunload',{cancelable:true})
 return !dispatchEvent(check)||!!document.querySelector('#preferences .prefSave button:enabled')
}
async function go(href,mode='push',entry=false){
 const dest=resolve(href)
 if(!owner||role(dest)!==owner){
  if(mode==='replace')location.replace(dest);else location.assign(dest)
  return
 }
 const id=++generation
 job?.abort()
 const controller=job=new AbortController()
 const pop=mode==='pop',refresh=mode==='refresh'
 if(!pop)address=new URL(location.href)
 document.querySelector('#routeFailure')?.remove()
 if(!refresh&&dest.href===address.href){
  if(revision!==snapshot())return go(dest,'refresh',entry)
  if(entry&&window.tdcSections?.mobile)window.tdcSections?.mount(true)
  return
 }
 const discard=!refresh&&hasDraft()
 if(discard&&!confirm('Leave this page and discard unsaved changes?')){
  if(pop)history.pushState(null,'',address)
  return
 }
 let last
 try{
  let view=!refresh&&cache.get(dest.href)
  if(!view||view.revision!==snapshot())view=await template(dest,controller.signal)
  if(id!==generation)return
  if(!pop&&!refresh)history[mode==='replace'?'replaceState':'pushState'](null,'',dest)
  cache.delete(dest.href)
  last=park()
  const pins=new Map(last.pins)
  if(refresh)view.top=last.top
  display(view,pins,pop||refresh||!!view.state)
  window.tdcSections?.mount(entry)
  if(!discard&&!refresh&&mode!=='replace'&&last.revision===revision&&!last.body.querySelector('dialog[open]')&&owner!=='manager'){
   cache.set(address.href,last)
   if(cache.size>10)cache.delete(cache.keys().next().value)
  }
  for(const [key,v] of cache)if(v.revision!==revision)cache.delete(key)
  address=new URL(location.href)
 }catch(e){
  if(id!==generation)return
  console.warn('Workspace navigation failed',e)
  if(pop||last)history.replaceState(null,'',address)
  if(last){park();display(last,new Map(last.pins),true)}
  failure(()=>go(dest,refresh?'refresh':'push',entry))
 }
}
history.scrollRestoration='manual'
document.addEventListener('click',e=>{
 const a=e.composedPath().find(el=>el.matches?.('a[href]'))
 if(!a||a.target&&a.target!=='_self'||a.hasAttribute('download')||e.defaultPrevented||e.button||e.metaKey||e.altKey||e.ctrlKey||e.shiftKey)return
 const href=a.getAttribute('href')
 if(!href||href.startsWith('#'))return
 const url=resolve(href)
 if(!owner||role(url)!==owner)return
 e.preventDefault()
 go(url,'push',window.tdcSections?.isEntry(a))
})
window.addEventListener('popstate',()=>{
 const url=new URL(location.href)
 if(url.pathname===address.pathname&&url.search===address.search&&owner!=='parent'&&owner!=='student'){
  generation++;job?.abort();address=url;return
 }
 go(url,'pop')
})
window.addEventListener('hashchange',()=>{if(location.pathname===address.pathname)address=new URL(location.href)})
window.addEventListener('load',()=>{if(window.TDC)revision=snapshot()},{once:true})
window.addEventListener('storage',()=>cache.clear())
window.addEventListener('pagehide',()=>cache.clear())
})()
