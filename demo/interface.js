;(function(init){
 if(window.tdcWorkspace)window.tdcWorkspace.register('interface',document.currentScript,init)
 else init({on:(el,...args)=>el.addEventListener(...args),observer:fn=>new MutationObserver(fn),active:true},document.currentScript,location)
})(function(life652,source652,nav652){
// Shared navigation. Local paths keep the icons available without a CDN.
(()=>{
 const shapes={
 home:'M3 11 12 3l9 8v10h-6v-7H9v7H3z',
 calendar:'M4 5h16v16H4z M8 3v5m8-5v5M4 11h16M8 15h1m4 0h2',
 receipt:'M5 3h14v18l-3-2-4 2-4-2-3 2zM9 8h6m-6 5h5',
 wallet:'M20 8H5a2 2 0 0 1 0-4h12v4M3 6v13a1 1 0 0 0 1 1h16V8m0 4h-6v4h6',
 people:'M15 21v-2a6 5 0 0 0-12 0v2M13 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0M17 4a4 4 0 0 1 0 7m0 4q5 0 5 6',
 settings:'M3 6h5m4 0h9M3 17h10m4 0h4M8 3h4v6H8zM13 14h4v6h-4z',
 meal:'M3 3v7l3 2 3-2V3M6 3v18M19 21V3q-6 4-5 11h5',
 bag:'M4 8h16l1 13H3zM8 10V7a4 4 0 0 1 8 0v3',
 report:'M3 3v18h18M8 16v-4m5 4V6m5 10V9',
 list:'M8 5H4v16h16V5h-4M8 3h8v4H8zM8 12l1 1 2-2m2 1h3m-8 5h8',
 school:'M2 9 12 3l10 6H2zm3 3v6m5-6v6m4-6v6m5-6v6M2 21h20',
 add:'M15 20H3v-2a6 5 0 0 1 12 0zM13 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0M19 6v6m-3-3h6',
 shield:'M12 3 4 6v6q0 6 8 10 8-4 8-10V6zM9 12l2 2 4-5'
 }
 const rules=[[/upcoming|schedule/i,'calendar'],[/history|billing/i,'receipt'],[/top.?up|wallet/i,'wallet'],[/settings/i,'settings'],[/reports?|sales/i,'report'],[/role|permission|super admin/i,'shield'],[/registration|sign up/i,'add'],[/approv|preparation/i,'list'],[/current orders/i,'bag'],[/order here|menu|kitchen/i,'meal'],[/dashboard|overview/i,'home'],[/school/i,'school'],[/canteen management/i,'meal']]
 function icon(el,type){
 if(!el||el.querySelector('.navGlyph'))return
 const name=type||rules.find(([re])=>re.test(el.textContent))?.[1]||'people'
 el.insertAdjacentHTML('afterbegin','<svg class="navGlyph" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="'+shapes[name]+'"/></svg>')
 }
 document.querySelectorAll('aside li a').forEach(el=>icon(el))
 const side=document.querySelector('aside')
 if(!side)return
 const logo=side.querySelector('a[href="demo.html"]')
 if(logo){logo.ariaLabel='Switch dashboards';logo.title='Switch dashboards';logo.querySelector('img').alt='The Digital Canteen'}
 if(location.pathname.split("/").pop().startsWith("kitchen"))return
 const media=matchMedia('(max-width:1024px)')
 let toggle=document.querySelector('.mobile-menu-btn')
 if(!toggle){toggle=document.createElement('button');toggle.className='mobile-menu-btn';side.before(toggle)}
 toggle.innerHTML='<span aria-hidden="true"></span>'
 toggle.ariaLabel='Open navigation'
 side.id=side.id||'tdNavigation';toggle.setAttribute('aria-controls',side.id)
 function open(on){
 side.classList.toggle('active',on);side.inert=media.matches&&!on
 toggle.classList.toggle('active',on);toggle.setAttribute('aria-expanded',on)
 toggle.ariaLabel=on?'Close navigation':'Open navigation'
 document.body.classList.toggle('mobile-menu-open',on)
 }
 life652.on(toggle,'click',e=>{e.preventDefault();e.stopImmediatePropagation();open(!side.classList.contains('active'))},true)
 life652.on(document,'keydown',e=>{if(e.key==='Escape'&&side.classList.contains('active')){open(false);toggle.focus()}})
 life652.on(document,'click',e=>{if(!side.contains(e.target)&&!toggle.contains(e.target)&&side.classList.contains('active'))open(false)},true)
 life652.on(media,'change',()=>open(false));open(false)
 if(location.pathname.includes('kitchen')){
 const prep=()=>{const el=document.querySelector('[data-op="prep"]');if(el)icon(el,'list');return el}
 if(!prep()){const observer=life652.observer(()=>{if(prep())observer.disconnect()});observer.observe(document.body,{childList:true,subtree:true})}
 }
})()

;(()=>{
 const file=location.pathname.split('/').pop(),admin=file.startsWith('adminpanel')
 if(!admin&&!file.startsWith('school'))return
 const side=document.querySelector('aside'),main=document.querySelector('main')
 if(!side||!main)return
 document.body.classList.add('tdAdmin')
 const home=admin?'adminpaneldashboard.html':'schoolmanagerdashboard.html'
 const brand=side.querySelector('a:has(img)')
 if(brand){brand.href='demo.html';brand.title='Switch dashboards';brand.setAttribute('aria-label','Switch dashboards')}
 for(const link of side.querySelectorAll('li a')){
  if(link.textContent.includes('Kichen'))link.innerHTML=link.innerHTML.replace('Kichen','Kitchen')
  if(link.getAttribute('href')===file)link.setAttribute('aria-current','page')
 }
 const top=document.createElement('div');top.className='tdTop'
 top.innerHTML='<a href="'+home+'">'+(admin?'TDC Super Admin':'School Manager')+'</a><a href="demo.html" title="Switch dashboards"><img alt="Switch dashboards" src="images/canteen_logo.png"></a>'
 main.prepend(top)
 const bar=main.querySelector(':scope > header:has(.topbarset)')
 if(bar){
 const homeLink=bar.querySelector('.topbarset')
 homeLink.innerHTML='<a class="tdHome" href="'+home+'">School Manager</a>'
 const bell=bar.querySelector('.header-right button.icon-btn')
 if(bell){bell.textContent='Order history';bell.className='tdHome';bell.onclick=()=>nav652.href='schoolmanagerorderhistory.html'}
 }
 for(const b of main.querySelectorAll('.action-btn[title]'))if(!b.textContent.trim())b.setAttribute('aria-label',b.title)
 for(const table of main.querySelectorAll('table')){
 if(table.parentElement.tagName==='MAIN')continue
 table.parentElement.classList.add('tdTable')
 }
})()

})
