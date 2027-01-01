// School Manager uses one persistent shell. Cache only unchanged, authorized views.
;(()=>{
'use strict'
const pages=['schoolmanagerdashboard','schoolmanagerorderhistory','schoolmanageruser','schoolcanteenmenudashboard','schoolmanagersalesreport']
const names=['Overview','Orders','User Management','Canteen Menu','Reports','TDC Support','Settings']
const current=()=>location.pathname+location.search
let address=current(),view,rev,person
const cache=new Map()
const read=()=>localStorage.getItem(TDC.key)+'|'+localStorage.getItem('tdc:support:1')
const identity=()=>sessionStorage['ops6:School Manager']
function mark(name){
 view=name
 const idx=names.indexOf(name)
 for(const nav of document.querySelectorAll('.smRail nav,.smMobile,.smMenu')){
  nav.querySelectorAll('a').forEach((a,i)=>{
   if(i+(nav.matches('.smMenu')?3:0)===idx)a.setAttribute('aria-current','page')
   else a.removeAttribute('aria-current')
  })
 }
 document.querySelector('.smMobile button')?.classList.toggle('smActive',idx>=3)
 document.title=(idx===5?'Support Centre':name)+' · School Manager · The Digital Canteen'
}
function swap(force=false,back=false,entry=false){
 const old=document.querySelector('body>main')
 const dirty=read()!==rev||identity()!==person
 const top=scrollY,focus=document.activeElement
 const orderView=force&&identity()===person?old.orderView?.():null
 if(!force&&!dirty&&view!=='TDC Support'&&view!=='Canteen Menu'&&view!=='Settings'){
  cache.set(address,{old,view,top,focus,hash:old.routeHash})
 }else old.lifetime?.abort()
 if(dirty||force){for(const entry of cache.values())entry.old.lifetime?.abort();cache.clear()}
 address=current()
 const saved=cache.get(address)
 cache.delete(address)
 const reuse=saved&&(!location.hash||location.hash===saved.hash)
 if(saved&&!reuse)saved.old.lifetime?.abort()
 const main=reuse?saved.old:document.createElement('main')
 old.replaceWith(main)
 document.body.classList.add('smPage')
 if(reuse)mark(saved.view)
 else{
  main.lifetime=new AbortController()
  main.routeHash=location.hash
  main.restoreOrders=orderView
  window.mountSchoolPage()
 }
 rev=read();person=identity()
 if(!force){main.tabIndex=-1;(reuse&&saved.focus?.isConnected?saved.focus:main).focus({preventScroll:true})}
 if(!matchMedia('(prefers-reduced-motion:reduce)').matches)main.animate([{opacity:.25,transform:'translateY(6px)'},{opacity:1,transform:'none'}],{duration:200,easing:'ease-out'})
 scrollTo(0,force?top:back&&reuse?saved.top:0)
 window.TDCAccount?.mount?.()
 window.tdcSections?.mount(entry)
}
window.schoolNav={mark,refresh:()=>swap(true),updateAddress:()=>{address=current()}}
const initial=document.querySelector('body>main')
initial.lifetime=new AbortController()
initial.routeHash=location.hash
window.mountSchoolPage()
rev=read();person=identity()
history.scrollRestoration='manual'
document.addEventListener('click',e=>{
 const a=e.composedPath().find(el=>el.matches?.('a[href]'))
 if(!a||a.target||a.hasAttribute('download')||e.defaultPrevented||e.button||e.metaKey||e.shiftKey||e.ctrlKey||e.altKey)return
 const url=new URL(a.href)
 if(url.origin!==location.origin||!pages.some(p=>url.pathname.endsWith('/'+p+'.html')))return
 e.preventDefault()
 if(document.querySelector('#schoolMenu')?.leaveMenu?.()===false)return
 a.closest('dialog')?.close()
 const entry=window.tdcSections?.isEntry(a)
 if(url.href===location.href&&rev===read()){
  if(entry&&window.tdcSections?.mobile)window.tdcSections?.mount(true)
  return
 }
 history.pushState(null,'',url)
 swap(false,false,entry)
})
window.addEventListener('popstate',()=>{
 if(address===current())return
 if(document.querySelector('#schoolMenu')?.leaveMenu?.()===false){history.pushState(null,'',address);return}
 for(const d of document.querySelectorAll('dialog[open]'))d.close()
 swap(false,true)
})
window.addEventListener('hashchange',()=>document.querySelector('#schoolMenu')?.routeMenu?.())
window.addEventListener('pageshow',e=>{if(e.persisted&&rev!==read())swap(true)})
})()
