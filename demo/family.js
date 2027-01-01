;(function(init){
 if(window.tdcWorkspace)window.tdcWorkspace.register('family',document.currentScript,init)
 else init({on:(el,...args)=>el.addEventListener(...args),observer:fn=>new MutationObserver(fn),active:true},document.currentScript,location)
})(function(life652,source652,nav652){
function familyMenu(host,source){
 const categories=['All items','Bakery','Burgers','Beverages','Chicken','Pizza','Other']
 const base632=categories.slice(),data632=source().s
 if(data632.categories632)categories.splice(1,6,...data632.categories632)
 const group=name=>/burger/i.test(name)?2:/juice|milk|water/i.test(name)?3:/pizza/i.test(name)?5:/chicken/i.test(name)?4:/croissant|sandwich|wrap|bread|pancake/i.test(name)?1:6
 host.innerHTML=`<div class="qmPanel"><div class="qmTools"><input type="search" aria-label="Search the menu" placeholder="Search the menu"><select aria-label="Availability"><option value="">All items</option><option value="yes">Available</option><option value="no">Sold out</option></select></div>
 <div class="qmCategories">${categories.map(c=>'<button>'+c.replaceAll('&','&amp;').replaceAll('<','&lt;')+'</button>').join('')}</div>
 <button id="recentLink">Recent orders ↓</button><h2 id="qmTitle"></h2><div class="qmRows"></div></div>`
 const get=x=>host.querySelector(x),search=get('input'),filter=get('select'),rows=get('.qmRows')
 const cats=[...host.querySelectorAll('.qmCategories button')]
 const more=document.createElement('button')
 more.className='showMore';rows.after(more)
 let category=categories[0],expanded=false
 const phone=matchMedia('(max-width:759px)')
 function reset(){category=categories[0];expanded=false;search.value=filter.value=''}
 function draw(){
  const {s,d,b,open,stock,rows:cart,add,thumbnail,cash}=source()
  const limit=expanded?Infinity:(phone.matches?8:12)
  get('#qmTitle').textContent=category
  cats.forEach(el=>el.setAttribute('aria-pressed',el.textContent===category))
  rows.replaceChildren()
  let count=0
  for(const i of [1,0,2,4,3,...s.menu.slice(5).map((_,j)=>j+5)]){
   const m=s.menu[i],blocked=Ops.blocked(s,s.active,i),n=open&&!blocked?stock(i):0
   if(category!==categories[0]&&category!==(m.category||base632[group(m.name)])||!m.name.toLowerCase().includes(search.value.trim().toLowerCase())||filter.value&&((filter.value==='yes')!==(n>0)))continue
   if(++count>limit)continue
   const row=document.createElement('article'),qty=cart.find(l=>l.i===i)?.q||0
   row.className='menu-card qmItem'
   row.innerHTML='<img><div><h3></h3><small></small></div><strong></strong><button type="button"></button>'
   row.querySelector('h3').textContent=m.name
   const info=row.querySelector('small')
   info.textContent=blocked?'Blocked by parent':!open?(d?'Ordering closed':'Choose a day'):n?n+' available':'Sold out'
   if(!n)info.className='qmWarn'
   row.querySelector('strong').textContent=cash(m.price)
   const button=row.lastChild
   button.disabled=qty>=n
   button.textContent=blocked?'Blocked':!open?(d?'Closed':'Choose day'):!n?'Sold out':qty>=n?'Limit reached':'+ Add to cart'
   if(m.noImage)row.firstChild.hidden=true;else if(m.photo)row.firstChild.src=m.photo;else thumbnail(row.firstChild,i);
 if(m.description||m.allergens||m.ingredients||m.nutrition){
 const info=document.createElement('details'),summary=document.createElement('summary')
 summary.textContent='Meal information';info.append(summary)
 for(const t of [m.description,m.ingredients&&'Ingredients: '+m.ingredients,m.allergens&&'Allergens: '+m.allergens,m.nutrition])if(t){const p=document.createElement('p');p.textContent=t;info.append(p)}
 row.children[1].append(info)}
 button.ariaLabel=(blocked?'Blocked item ':'Add ')+m.name;button.onclick=()=>add(i)
   const restrict=source().blacklist
   if(restrict){
    const label=document.createElement('label')
    label.className='mealSwitch'
    label.innerHTML='<input type="checkbox"><span></span>Blacklisted'
    const toggle=label.firstChild
    if(s.students[s.active]?.medicalItems?.includes(i)){
     label.textContent='Medical restriction'
     row.append(label);rows.append(row);continue
    }
    toggle.checked=blocked;toggle.dataset.restrict=i
    toggle.setAttribute('aria-label','Blacklisted · '+m.name)
    toggle.onchange=()=>{toggle.checked=blocked;restrict(i,blocked,toggle)}
    row.append(label)
   }
   rows.append(row)
  }
  if(!count)rows.textContent='No matching meals. Try another category or search.'
  more.hidden=count<=limit
  more.textContent='View all '+count+' items ↓'
 }
 more.onclick=()=>{expanded=true;draw()}
 cats.forEach(el=>el.onclick=()=>{category=el.textContent;expanded=false;draw()})
 search.oninput=filter.onchange=()=>{expanded=false;draw()}
 phone.addEventListener('change',draw)
 return {reset,draw}
}
function familySlot(s){
 const d=Ops.schoolDays.find(day=>s.breaks.some((_,i)=>Ops.open(s,day,i)))
 const preferred=Number(sessionStorage.getItem('tdc:quick:'+s.active+':'+d))
 const b=Ops.open(s,d,preferred)?preferred:Ops.open(s,d,0)?0:1
 const key=[s.active,d,b].join(':')
 return {d,b,key,items:s.quickCarts?.[key]||[]}
}
(()=>{
 const side=document.querySelector('aside')
 if(!side)return
 const path=location.pathname.split('/').pop(),student=path.startsWith('student'),base=student?'student':'parents'
 const title=Object.entries({'account':'Account','dashboard':'Order Here','pre-order':'Schedule Your Order','menuorder':'Schedule Your Order','orderhistory':'Order & Billing History','billing':'Billing','editchildren':'Edit Child','children':'My Children','settingalert':'Settings','paythecard':'Top Up & Cards','addfund':'Top Up','packages':'Subscription','cart':'Cart','paywallet':'Wallet','payprocesscard':'Payment','thankyou':'Order confirmed'}).find(([key])=>path.endsWith(key+'.html'))?.[1]||(student?'Student':'Parent')+' portal'
 const editHeader=document.querySelector('.wrapper > header')
 if(editHeader)document.querySelector('.wrapper > main')?.prepend(editHeader)
 const header=document.querySelector('main > header')
 if(header){
 const heading=document.createElement('strong')
 heading.className='portalTitle';heading.textContent=title
 header.prepend(heading)
 }
 const nav=document.createElement('div')
 nav.className='familyNav';nav.role='navigation';nav.ariaLabel='Main navigation'
 const links=[...side.querySelectorAll('li a')]
 const add=(name,url,icon,active)=>{
  const el=document.createElement('a')
  el.href=url;el.innerHTML='<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="'+icon+'"/></svg>'+name
  if(active)el.setAttribute('aria-current','page')
  nav.append(el)
  return el
 }
 add('Menu',base+'dashboard.html','M4 3v7l3 2 3-2V3M7 3v18M19 21V3q-6 4-5 11h5',/dashboard|cart/.test(path))
 add('Schedule',(student?'student':'parent')+'pre-order.html','M3 5h18v16H3zM7 2v6m10-6v6M3 10h18M7 15h3m4 0h3',/pre-order|menuorder/.test(path))
 add('Orders',base+'orderhistory.html','M4 7a9 9 0 1 1-1 9M3 3v5h5M12 7v6l4 2',/history|billing/.test(path))
 add('Wallet',base+'paythecard.html','M20 8H5a2 2 0 0 1 0-4h13v4M3 6v13a1 1 0 0 0 1 1h16V8m0 4h-6v4h6',/paythecard|addfund/.test(path))
 add('Account',base+'account.html','M5 21a7 6 0 0 1 14 0M12 11a4 4 0 1 0-.1 0',!nav.querySelector('[aria-current]'))
 document.body.append(nav)
 for(const a of links){a.title=a.ariaLabel=a.textContent.trim();if(/top.?up/i.test(a.title))a.href=base+'paythecard.html'}
 const brand=document.createElement('div')
 brand.className='familyBrand'
 brand.innerHTML='<a href="demo.html"><img src="images/canteen_logo.png" alt="The Digital Canteen"></a>'+title+'<button aria-label="Notifications"><svg width="20" height="20" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="1.7"><path d="M3 17h18l-2-4V9a7 7 0 0 0-14 0v4zM10 20q2 3 4 0"/></svg></button>'
 const bell=document.querySelector('#NotificationBtn')
 if(bell)brand.querySelector('button').onclick=()=>bell.click()
 else brand.querySelector('button').remove()
 document.querySelector('main')?.prepend(brand)
 const compact=matchMedia('(min-width:760px) and (max-width:1199px) and (hover:hover) and (pointer:fine)')
 const wide=matchMedia('(min-width:1200px)')
 function update(){
 const mode=wide.matches?'full':compact.matches?'rail':'bottom'
 document.body.dataset.layout=mode
 side.inert=mode==='bottom'

 }
 for(const mq of [compact,wide,matchMedia('(max-width:1024px)')])life652.on(mq,'change',update)
 update()
})()
let activeScroll
function familyScroll(y){
 cancelAnimationFrame(activeScroll)
 const from=scrollY,to=Math.max(0,Math.min(y,document.documentElement.scrollHeight-innerHeight)),start=performance.now()
 const frame=now=>{
 const t=matchMedia('(prefers-reduced-motion: reduce)').matches?1:Math.min(1,Math.max(0,(now-start)/300))
 scrollTo({top:from+(to-from)*(1-(1-t)**3),behavior:'instant'})
 if(t<1)activeScroll=requestAnimationFrame(frame)
 }
 frame(start)
}
if(/(?:dashboard|menuorder)\.html$/.test(location.pathname)){
 const topButton=document.createElement('button')
 topButton.id='menuTop';topButton.ariaLabel='Back to top';topButton.textContent='↑'
 topButton.hidden=true;document.body.append(topButton)
 topButton.onclick=()=>familyScroll(0)
 life652.on(window,'scroll',()=>topButton.hidden=scrollY<innerHeight*.8||document.querySelector('.summaryblock')?.getBoundingClientRect().top<innerHeight,{passive:true})
}

Object.assign(window,{familyMenu,familySlot,familyScroll})

})
