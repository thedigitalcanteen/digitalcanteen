;(function(init){
 if(window.tdcWorkspace)window.tdcWorkspace.register('linked',document.currentScript,init)
 else init({on:(el,...args)=>el.addEventListener(...args),observer:(fn,Observer=MutationObserver)=>new Observer(fn),active:true},document.currentScript,location)
})(function(life652,source652,nav652){
(()=>{
'use strict'
if(window.tdcLinked)return;window.tdcLinked=true;
const page=location.pathname.split('/').pop().replace('.html',''),$=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)]
const key=TDC.key,read=()=>JSON.parse(localStorage.getItem(key))||TDC.seed()
let s=read()
const save=()=>localStorage.setItem(key,JSON.stringify(s))
if(!localStorage.getItem(key))save()
const student=page.startsWith('student'),prefix=student?'student':'parents',cash=n=>'AED '+(n/100).toFixed(2)
const familyIds=(model=s)=>model.students.flatMap((x,i)=>x.parent===(model.account??0)&&!x.disabled&&Rules641.inScope(model,x)?[i]:[])
if(page.startsWith('parent')&&!familyIds().includes(s.active)&&familyIds().length){s.active=familyIds()[0];save()}
const set=(el,t)=>{if(el)el.textContent=t}, child=()=>s.students[s.active],br=()=>s.breaks[s.period],today=()=>s.orders.filter(o=>o.day===s.day).reverse()
const lines=()=>s.baskets[s.active+'-'+s.period]||[], sum=a=>a.reduce((v,l)=>v+l.q*s.menu[l.i].price,0)
const describe=o=>o.lines.map(l=>l.q+' × '+(l.name||s.menu[l.i].name)).join(', ')
const txt=(selector,t)=>set($(selector),t)
const handle=(el,fn)=>{if(el)el.onclick=e=>{e.preventDefault();e.stopImmediatePropagation();fn()}}
const notice635=message=>(window.tdcNotice635||window.alert)(message)
function advance(){
 const t=s.breaks.flatMap(b=>[b.cut,b.service]).sort().find(x=>x>s.time)
 if(!t)return notice635('All breaks complete. Reset on the demo selector to replay.')
 TDC.act(s,{type:'advance',time:t});if(t>=s.breaks[0].service)s.period=1;sessionStorage.removeItem('tdc:break:'+s.day)
 save();nav652.reload()
}
function summary(){
 const a=lines(),sub=sum(a),fee=a.length?TDC.serviceFee(sub):0
 txt('#subtotal',cash(sub));txt('#totalAmount',cash(sub+fee))
 const r=$('#subtotal')?.parentElement
 if(r){set(r.nextElementSibling?.lastElementChild,cash(fee));if(r.nextElementSibling?.nextElementSibling)r.nextElementSibling.nextElementSibling.style.display='none'}
 all('div,span').filter(x=>!x.children.length&&/^Today,/.test(x.textContent.trim())).forEach(x=>set(x,'Today, '+br().service))
 txt('.balance-pill span:last-child',cash(TDC.available(s,s.active)))
 txt('.summaryblock h2','Order Summary · '+child().name.split(' ')[0])
 const items=$('#orderItems')
 if(items){
 items.innerHTML=a.map(l=>'<div class="meal-card highlight"><img class="meal-img" src="'+img(l.i)+'"><div class="meal-info"><span class="meal-day">'+s.menu[l.i].name+'</span><div class="meal-desc">× '+l.q+' · '+cash(l.q*(l.price??s.menu[l.i].price))+'</div></div><button aria-label="Remove item" data-del="'+l.i+'">×</button></div>').join('')
 all('[data-del]').forEach(x=>handle(x,()=>{a.splice(a.findIndex(l=>l.i===+x.dataset.del),1);save();summary()}))
 }
 all('.menu-card').forEach(card=>{
 const i=mid(card),b=+(card.dataset.break==='afternoon'),m=s.menu[i],n=TDC.left(s,b,i),q=b===s.period?(a.find(l=>l.i===i)?.q||0):0
 set(card.querySelector('.price'),cash(m.price));set(card.querySelector('h3'),m.name)
 set(card.querySelector('p'),n+' available · '+s.breaks[b].name)
 const add=card.querySelector('.btn-add-order')
 if(!manager)disabledMeal(card,add,s.time>=s.breaks[b].cut?'Ordering Closed':n<=0?'Sold Out':'')
 if(!manager)set(add,s.time>=s.breaks[b].cut?'Closed':n===0?'Sold out':q?'Add to Cart ('+q+')':'Add to Cart')
 })
}
const mid=card=>({bakery:1,chicken:0,burger:2,beverage:3,pizza:4}[card.dataset.category]??0)
const img=i=>'images/'+([1,2,3,1,4][i]||2)+'.jpg'
const manager=['canteenmanagerdashboard','schoolcanteenmenudashboard'].includes(page)
function updateChild(){
 all('.child-card').forEach((card,i)=>{
 const x=card.querySelector('input'),selected=i===s.active
 if(!x)return
 x.checked=selected
 card.classList.toggle('selected',selected)
 card.setAttribute('aria-pressed',selected)
 set(card.querySelector('h4'),s.students[i].name)
 set(card.querySelector('.child-details p'),'Grade '+s.students[i].room+' · '+s.school)
 })
 $('.savedWeeks')?.remove()
 const count=Object.entries(s.plans).filter(([k,v])=>k.startsWith(s.active+'-')&&v.length).length
 if(count)$('.welcome-text')?.insertAdjacentHTML('beforeend','<a class="savedWeeks" style="color:#885e0d" href="'+scheduled+'">'+count+' week(s) saved for later · Review schedule</a>')

 const mine=today().filter(o=>o.child===s.active)
 all('.stat-label').forEach(x=>{
 const el=x.parentElement.querySelector('.stat-value')
 if(/Upcoming/.test(x.textContent))set(el,s.orders.filter(o=>o.day>=s.day&&o.child===s.active&&['Reserved','Paid','Queued','Preparing','Ready','Dispatched'].includes(o.status)).length)
 if(/Wallet/.test(x.textContent))set(el,cash(child().balance))
 if(/Daily Spend/.test(x.textContent)){set(x,'Reserved');set(el,cash(TDC.held(s,s.active)));set(x.parentElement.querySelector('.stat-subtext'),'Today')}
 })

 all('.summaryblock .upcoming-list > .meal-card').forEach(x=>x.remove())
 if(student){txt('.welcome-text h1','Good Morning, '+child().name.split(' ')[0]);txt('.welcome-text p',child().name+' · Grade '+child().room)}
 all('.order-card').forEach((card,i)=>{
 const o=s.orders.filter(x=>x.child===s.active).reverse()[i];card.hidden=!o;if(!o)return
 set(card.querySelector('h3'),describe(o));set(card.querySelector('.price'),cash(o.total))
 set(card.querySelector('.order-meta span'),o.day);const st=card.querySelector('.order-meta span:last-child');if(st)st.innerHTML=badge(state(o))
 card.querySelector('.clicktopopup')?.classList.remove('clicktopopup')
 handle(card.querySelector('.btn-reorder'),()=>{if(o.lines.some(l=>Ops.blocked(s,s.active,l.i)))return notice635("Order contains a blocked food.")
 if(s.time>=s.breaks[o.b].cut)return notice635('This break has closed. Choose an open break from the menu.');s.period=o.b;s.baskets[s.active+'-'+s.period]=structuredClone(o.lines);save();nav652.href=prefix+'cart.html'})
 })
 summary()
}
function menu(){
 updateChild()
 all('.child-card').forEach((card,i)=>{
 card.tabIndex=0;card.role='button';card.querySelector('input').tabIndex=-1
 const choose=()=>{
 if(s.active===i)return
 const model=structuredClone(s);model.active=i
 try{write(model,false)}catch(error){return notice635(error.message)}
 updateChild()
 for(const el of all('.summaryblock,.recent-order-grid'))fadeContent(el)
 }
 card.onclick=e=>{if(!e.target.matches('input'))e.preventDefault();choose();queueMicrotask(()=>card.querySelector('input').checked=s.active===i)}
 card.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();choose()}}
 })
 life652.on(document,'click',e=>{
 const x=e.target.closest('.btn-add-order,.orderButton,.tab[data-break],.clicktopopup')
 if(!x)return
 if(x.matches('.tab')){s.period=+(x.dataset.break==='afternoon');save();summary();return}
 e.stopImmediatePropagation();e.preventDefault()
 if(x.matches('.orderButton')){if(!lines().length)return notice635('Select an item first.');nav652.href=prefix+'cart.html';return}
 const card=x.closest('.menu-card');if(!card)return
 const i=mid(card),b=+(card.dataset.break==='afternoon')
 if(manager){
 if(!s.permissions.stock||inactive('Canteen Manager'))return notice635('Stock editing is disabled.')
 const val=prompt('Digital allocation for '+s.menu[i].name+' · '+s.breaks[b].name,s.stock[b][i])
 if(val===null)return
 try{if(!/^\d+$/.test(val))throw Error('Enter a whole quantity.');TDC.act(s,{type:'stock',item:i,b,n:+val});save();summary()}catch(err){notice635(err.message)}return
 }
 if(Ops.blocked(s,s.active,i))return notice635("Restricted for this student.")
 if(s.time>=s.breaks[b].cut)return notice635('Ordering has closed for this break.')
 s.period=b;const a=s.baskets[s.active+'-'+b]||=[],l=a.find(v=>v.i===i)
 if((l?.q||0)>=TDC.left(s,b,i))return notice635('No more available for this break.')
 if(l)l.q++;else a.push({i,q:1})
 save();summary()
 },true)
 if(s.period===1)$('.tab[data-break="afternoon"]')?.click()
 summary()
}
function cart(){
 const original=$('.card-cart'),container=original.parentElement,model=original.cloneNode(true)
 const count=container.previousElementSibling?.querySelector('span')
 const a=lines()
 function draw(){
 all('.card-cart').forEach(x=>x.remove())
 set(count,a.reduce((t,l)=>t+l.q,0)+' items')
 set(container.previousElementSibling?.querySelector('h3'),child().name+' · '+br().name)
 for(const l of a.slice().reverse()){
 const row=model.cloneNode(true),m=s.menu[l.i],q=x=>row.querySelector(x)
 set(q('h4'),m.name);set(q('p'),cash(m.price)+' each');q('.flex-1 .flex')?.remove()
 q('img').src=img(l.i);q('img').alt=m.name;set(q('.qty'),l.q);set(q('.item-total'),cash(l.q*m.price))
 for(const [sel,label,n] of [['.plus','+',1],['.minus','−',-1],['.removeitem','×',-l.q]]){
 const x=q(sel);set(x,label);handle(x,()=>{if(l.q+n>TDC.left(s,s.period,l.i)&&n>0)return notice635('No more available.')
 l.q+=n;if(l.q<=0)a.splice(a.indexOf(l),1);save();draw()})
 }
 container.prepend(row)
 }
 if($('.empty-cart-msg'))$('.empty-cart-msg').style.display='block'
 summary()
 }
 draw()
 const wallet=$('a[href="'+prefix+'thankyou.html"]')
 const byCard=all('a').find(x=>x.textContent.trim()==='Pay By Card'),payCard=cardPicker()
 byCard?.before(payCard)
 handle(byCard,()=>finalize('card'));handle(wallet,()=>finalize('wallet'))
 function finalize(method){
 const fresh=read()
 if(!a.length)return notice635('Select an item first.');if(JSON.stringify(fresh)!==JSON.stringify(s)){const dlg=notice635('The school data changed. Please review your basket again.');if(dlg)dlg.addEventListener('close',()=>nav652.reload(),{once:true});else nav652.reload();return}
 if(!a.length||s.time>=br().cut)return notice635('Choose a meal for an open break.')
 if(a.some(l=>l.q>TDC.left(s,s.period,l.i)))return notice635('An item is no longer available. Edit your order.')
 try{
  const next=Ops.apply(s,{type:'confirm',entries:a.map(l=>({...l,d:s.day,b:s.period})),student,method,card:method==='card'?payCard.querySelector('select').value:undefined})
  const o=next.orders.at(-1);o.note=$('textarea')?.value||'';next.last=o.id
  next.baskets[s.active+'-'+s.period]=[]
  write(next,false);nav652.href=wallet.href
 }catch(e){notice635(e.message)}
 }
}
function stageLabel(o){return Ops.stage(s,o)}
function navTabs(labels,selected,paths){
 return '<nav class="knav">'+labels.map((x,i)=>'<a '+(x===selected?'aria-current="page"':'')+' href="'+paths[i]+'.html">'+x+'</a>').join('')+'</nav>'
}
function configureSchool(){
 const grid=$('.stats-grid')
 if(!grid)return
 const el=document.createElement('details')
 el.className='tdnote'
 el.innerHTML='<summary style="cursor:pointer;font-weight:bold">School settings · '+(s.schoolDelivery?'Classroom delivery':'Fast Lane pickup')+'</summary>'+box('<label>Meal distribution '+picker('schoolMethod',opt(0,'Fast Lane pickup',+!!s.schoolDelivery)+opt(1,'Classroom delivery',+!!s.schoolDelivery))+'</label><button class="tdbtn">Save setting</button>')+'Applies to the current and future breaks. A break keeps its original method once handover has started.'
 grid.before(el)
 el.querySelector('button').onclick=()=>mutate({type:'configureDelivery',on:!!+$('#schoolMethod').value})
}
function kitchenHistory(){
 const root=$('main.content')||$('main'),params=new URLSearchParams(location.search)
 const groups=['Completed','Cancelled','Uncollected']
 let group=groups.includes(params.get('view'))?params.get('view'):groups[0]
 const dates=[...new Set([s.day,...s.orders.filter(Ops.historyGroup).map(o=>o.day)])].sort().reverse()
 const date=dates.includes(params.get('day'))?params.get('day'):''
 const slot=Number(params.get('slot')??-1)
 txt('.date-time .time',s.time);txt('.date-time .date',dayName(s.day))
 $('.notification-dot')?.remove()
 root.innerHTML='<h2 class="welcome-title">Order History</h2><div class="knav">'+groups.map(x=>'<button>'+x+'</button>').join('')+'</div>'+box('<input id="lookup" type="search" placeholder="Order, student, class or meal" aria-label="Search history">'+picker('histDay',opt('','All dates',date)+dates.map(d=>opt(d,dayName(d),date)).join(''))+picker('histSlot',opt(-1,'All Breaks',slot)+s.breaks.map((r,i)=>opt(i,r.name,slot)).join('')))+'<div class="histResults"></div>'
 function show(){
 const term=$('#lookup').value.toLowerCase().trim().replace('#',''),d=$('#histDay').value,b=+$('#histSlot').value
 const rows=s.orders.filter(o=>{
 const c=s.students[o.child]
 return Ops.historyGroup(o)===group&&(!d||o.day===d)&&(b===-1||b===o.b)&&[o.id,c.name,c.code,c.room,describe(o)].join(' ').toLowerCase().includes(term)
 }).reverse().sort((a,b)=>(b.collected||b.day).localeCompare(a.collected||a.day))
 all('.knav button').forEach((x,i)=>{x.setAttribute('aria-current',group===groups[i]?'page':'false');x.onclick=()=>{if(group===groups[i])return;group=groups[i];show();window.tdcMotion?.enter($('.histResults'))}})
 const body=$('.histResults')
 body.innerHTML='<p>'+rows.length+' orders'+(group==='Uncollected'?' · Unresolved orders appear after the demo day closes.':'')+'</p>'+(rows.length?'<table><thead><tr><th>Order</th><th>Student</th><th>Class</th><th>Items</th><th>Service date</th><th>Status</th><th></th></tr></thead><tbody>'+rows.map(o=>{
 const c=s.students[o.child]
 return '<tr><td>#'+o.id+'</td><td>'+esc(c.name)+'<br><small>'+esc(c.code)+'</small></td><td>'+esc(c.room)+'</td><td>'+o.lines.reduce((n,l)=>n+l.q,0)+'</td><td>'+dayName(o.day)+' · '+s.breaks[o.b].name+'</td><td>'+badge(o.status==='Review'?'Uncollected':o.status)+(o.collected?'<br>'+o.collected.slice(11):'')+'</td><td><button class="tdbtn">View Details</button></td></tr>'
 }).join('')+'</tbody></table>':'<p>No orders match these filters.</p>')
 body.querySelectorAll('button').forEach((button,i)=>button.onclick=()=>{
 const o=rows[i],c=s.students[o.child],dialog=document.createElement('dialog')
 dialog.className='histPop'
 const logs=s.log.filter(e=>e.id===o.id)
 dialog.innerHTML='<form method="dialog"><button style="float:right" class="tdbtn">Close</button></form><h2>Order #'+o.id+'</h2><p>'+esc(c.name)+' · '+esc(c.code)+' · '+esc(c.room)+'</p><p>'+dayName(o.day)+' · '+s.breaks[o.b].name+' · '+(o.status==='Delivered'||s.delivery[o.day+'-'+o.b]?'Classroom delivery':'Fast Lane pickup')+'</p><strong>'+esc(describe(o))+'</strong><p>'+esc(o.note)+'</p><p>'+esc(o.cancelReason||o.issue)+'</p>'+(o.dispatchReason?'<p><b>Partial dispatch</b> · '+esc(o.dispatchReason)+'<br>'+esc(o.dispatchComment)+'</p>':'')+'<hr>'+logs.map(e=>'<p>'+esc(e.at)+' · '+esc(e.kind)+'</p>').join('')+(o.collected?'<p>Completed at '+esc(o.collected)+'</p>':'')+(group==='Completed'&&!o.issue&&!o.refund?'<button class="tdbtn reportProblem">Report issue</button>':'')
 document.body.append(dialog)
 dialog.onclose=()=>dialog.remove()
 handle(dialog.querySelector('.reportProblem'),()=>{const reason=prompt('Describe the collection or delivery issue');if(reason?.trim()&&mutate({type:'issue',id:o.id,reason:reason.trim()},false)){dialog.close();show()}})
 dialog.showModal()
 })
 }
 $('#lookup').oninput=$('#histDay').onchange=$('#histSlot').onchange=show;show()
}
let kitchenOperator
function kitchen(){
 document.body.classList.add(page)
 const managerView=new URLSearchParams(location.search).get('manager')==='1'
 const managerSuffix=managerView?'&manager=1':''
 const actorRole=managerView?'Canteen Manager':'Kitchen Staff'
 const actor=s.staff.find(r=>Rules641.inScope(s,r)&&r.code===sessionStorage['ops6:'+actorRole]&&!r.disabled&&!r.invitationPending&&r.role===actorRole)
 if(!actor){$('main').innerHTML='<div class="tdnote">This staff account is inactive. <a href="demo.html">Return to demo</a></div>';return}

 const menuButton=$('.mobile-menu-btn'),aside=$('aside')
 function menuOpen(on){
  aside?.classList.toggle('active',on)
  menuButton?.classList.toggle('active',on)
  menuButton?.setAttribute('aria-expanded',String(on))
  document.body.classList.toggle('mobile-menu-open',on)
 }
 if(menuButton){
  menuButton.ariaLabel='Toggle navigation'
  life652.on(menuButton,'click',()=>menuOpen(!aside?.classList.contains('active')))
  life652.on(document,'click',e=>{if(!e.target.closest('aside,.mobile-menu-btn'))menuOpen(false)})
  life652.on(document,'keydown',e=>{if(e.key==='Escape')menuOpen(false)})
 }
 const top=$('header')
 top.innerHTML='<a class="kLogo" href="demo.html"><img src="images/canteen_logo.png" alt="Switch dashboards"></a><div class="header-right"><button class="date-time" id="kOperator"><span class="time">'+s.time+'</span><span class="date">'+dayName(s.day)+'</span></button><button class="icon-btn" id="kNotice" aria-label="Notifications">♢</button><a class="icon-btn" href="kitchensettingalert.html" aria-label="Settings">⚙</a></div>'
 top.querySelector('#kNotice').innerHTML='<svg width="20" height="20" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="2"><path d="M5 16V9a7 7 0 0 1 14 0v7l2 2H3zM10 21h4"/></svg>'
 handle($('#kNotice'),()=>kTools('alerts'));handle($('#kOperator'),()=>kTools('profile'))
 const alerts=s.orders.filter(r=>(r.issue&&!r.verdict)||(r.kitchenChange&&!r.acknowledged)||r.newOrder&&!r.seen&&!sessionStorage['seen'+r.id])
 kitchenOperator=actor.code
 if(alerts.length&&(localStorage['cm630badge:'+actor.code]!=='off'))$('#kNotice').classList.add('hasUpdates')
 if(managerView){
  const portal=new URL('canteenmanagerdashboard.html',location.href)
  const back=new URL(sessionStorage.cm630return||portal.href,location.href)
  top.classList.add('manager630')
  top.insertAdjacentHTML('beforeend','<div class="who631"><strong>'+esc(actor.name)+'</strong><small>Canteen Manager</small></div><a id="back630" aria-label="Return to Manager Portal"><svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M21 12H3m7-7-7 7 7 7"/></svg>Manager<span>Portal</span></a>')
  $('#back630').href=back.origin===portal.origin&&back.pathname===portal.pathname?back.href:portal.href
  all('a[href^="kitchen"]').forEach(a=>{
   const target=new URL(a.href)
   target.searchParams.set('manager','1')
   target.searchParams.set('slot',new URLSearchParams(location.search).get('slot')||'-1')
   a.href=target.href
   if(target.pathname.endsWith('/kitchensettingalert.html')){
    a.ariaLabel='Workspace Settings'
    if(a.closest('aside'))a.replaceChildren(...a.querySelectorAll('.navGlyph'),'Workspace Settings')
   }
  })
  handle($('#kOperator'),()=>nav652.assign('kitchensettingalert.html?manager=1&slot='+(new URLSearchParams(location.search).get('slot')||'-1'),true))
  if(page==='kitchensettingalert')txt('.welcome-title','Workspace Settings')
 }
 document.title=({kitchenpackages:'Plans',kitchendashboard:'Overview',kitchenpending:'Upcoming Orders',kitchenorderqueue:'Current Orders · In Queue',kitchenunderprocess:'Current Orders · Preparing',kitchenreadyforpick:'Current Orders · Ready',kitchenhistory:'Order History',kitchensettingalert:'Settings'})[page]+' · Kitchen | TDC'
 $('#kOperator').ariaLabel=(managerView?'Workspace settings · ':'My account · ')+actor.name+' · '+dayName(s.day)+' '+s.time
 $('.nav-item.active a')?.setAttribute('aria-current','page')
 if(page==='kitchenpackages'){
 $('.page-subtitle').textContent='Subscription preview · Demo only'
 all('.subscribe-btn').forEach(b=>{b.disabled=true;b.textContent='Preview only'})
 return
 }
 if(page==='kitchensettingalert'){
 const {papers,sizes}=kTools('settingsData')
 const initial=actor.name.split(' ').map(n=>n[0]).slice(0,2).join('')
 const service=s.breaks.map((br,i)=>'<li><div><strong>'+esc(br.name)+'</strong><span>'+ (s.delivery[s.day+'-'+i]?'Classroom delivery':'Fast Lane pickup')+'</span></div><div><span>Order by '+esc(br.cut)+'</span><strong>Serve at '+esc(br.service)+'</strong></div></li>').join('')
 const pickerOptions=(a,key,fallback)=>a.map(v=>opt(v,v,localStorage[key]||fallback)).join('')
 $('.kSettings').innerHTML=`
 <section class="kProfile">
   <div class="kInitial" aria-hidden="true">${esc(initial)}</div>
   <div><span>My account</span><h2>${esc(actor.name)}</h2><p>${esc(actorRole)} · ${esc(actor.code)}</p><p>${esc(s.school)} · ${esc(s.canteen)}</p></div>
   <button type="button" data-op="exit636">Sign out</button>
 </section>
 <section class="kPrint">
   <h2>Printing</h2>
   <p>Choose the default paper and label sizes for this device.</p>
   <form id="printDefaults">
    <label>Preparation list<select id="kPaper">${pickerOptions(papers,'paper6','A4')}</select></label>
    <label>Meal labels<select id="kSize">${pickerOptions(sizes,'label6','60 × 40 mm')}</select></label>
    <div id="kDimensions">
      <label>Width in mm<input type="number" id="kWidth" min="40" max="210" required value="${esc(localStorage.kWidth||60)}"></label>
      <label>Height in mm<input type="number" id="kHeight" min="28" max="297" required value="${esc(localStorage.kHeight||40)}"></label>
    </div>
    <div class="kActions"><button class="kPrimary" type="submit">Save defaults</button><button type="button" data-op="printLog">Print history</button></div>
    <output role="status" id="kSaved"></output>
   </form>
 </section>
 <section class="kService">
   <h2>School service</h2>
   <p>${esc(s.school)} · ${esc(s.canteen)}</p>
   <ul>${service}</ul>
   <p>Service times and distribution are set by the school.</p>
 </section>
 <section class="kAlerts">
   <div><h2>Notifications</h2><p>Show a dot on the bell for new activity. Alerts and meal issues stay available either way.</p><output role="status" id="kBadgeSaved"></output></div>
   <label class="notify636">Kitchen notification badge<input type="checkbox" id="kBadge636" ${localStorage['cm630badge:'+actor.code]==='off'?'':'checked'}></label>
 </section>`
 $('#kBadge636').onchange=e=>{
  const enabled=e.target.checked
  localStorage['cm630badge:'+actor.code]=enabled?'on':'off'
  $('#kNotice').classList.toggle('hasUpdates',enabled&&alerts.length>0)
  $('#kBadgeSaved').textContent='Notification preference saved.'
 }
 all('.kSettings [data-op]').forEach(el=>handle(el,()=>kTools(el.dataset.op)))
 const form=$('#printDefaults'),size=$('#kSize'),saved=$('#kSaved')
 const dimensions=()=>{
  const custom=size.value==='Custom'
  $('#kDimensions').hidden=!custom
  all('#kDimensions input').forEach(el=>el.disabled=!custom)
  saved.textContent=''
 }
 form.oninput=dimensions
 size.onchange=dimensions
 dimensions()
 form.onsubmit=e=>{
  e.preventDefault()
  try{
   localStorage.paper6=$('#kPaper').value
   localStorage.label6=size.value
   if(size.value==='Custom'){localStorage.kWidth=$('#kWidth').value;localStorage.kHeight=$('#kHeight').value}
   saved.textContent='Print defaults saved.'
  }catch(err){saved.textContent='Unable to save. Check browser storage.'}
 }
 life652.on(window,'kitchenChange',()=>nav652.reload())
 return
 }
 if(page==='kitchendashboard')txt('.welcome-title','Welcome Back, '+actor.name.split(' ')[0])

 if(page==='kitchenhistory')return kitchenHistory()
 const pages={kitchendashboard:'',kitchenpending:'Scheduled',kitchenorderqueue:'In Queue',kitchenunderprocess:'Preparing',kitchenreadyforpick:'Ready'}
 if(!(page in pages))return
 const main=$('main.content')||$('main'),stats=$('.stats-grid'),title=$('.welcome-title')
 const tools=document.createElement('div'),board=main.querySelector('.orders-container')
 const dashboard=page==='kitchendashboard',upcoming=page==='kitchenpending'
 const stages=document.createElement('div')
 stages.className='kStages'
 if(dashboard)board.before(stages)
 function chooseStage(i){
 board.dataset.stage=i
 Array.from(stages.children).forEach((a,j)=>a.setAttribute('aria-pressed',i===j))
 }
 const original=board.cloneNode(true)
 const params=new URLSearchParams(location.search)
 let roomFilter=''
 let filters=main.querySelector('.filter-bar')
 if(!dashboard){
 const nav=document.createElement('div')
 nav.innerHTML='<h2 class="welcome-title">'+(upcoming?'Upcoming Orders':'Current Orders')+'</h2>'+(upcoming?'':navTabs(['In Queue','Preparing','Ready'],pages[page],['kitchenorderqueue','kitchenunderprocess','kitchenreadyforpick']))
 if(title)title.remove()
 main.prepend(nav)
 filters=document.createElement('div');filters.className='filter-bar'
 filters.innerHTML='<div class="filter-search"><input type="search" placeholder="Search orders or students"></div><div class="filter-buttons"><button class="btn">All Breaks</button><button class="btn">Break 1</button><button class="btn">Break 2</button></div>'
 nav.after(filters)
 }
 filters.after(tools)
 filters.querySelector('.filter-search').insertAdjacentHTML('afterend','<div id="workDate"></div>'+btn('Preparation List','prep')+btn('Print labels','labels603'))
  const search=filters?.querySelector('input')
 filters.querySelector('[data-op=prep]').insertAdjacentHTML('beforebegin',picker('kRoom',opt('','All Classrooms','')+s.classes.map(c=>opt(c,c)).join('')))
 const klass=$('#kRoom')
 klass.ariaLabel='Filter orders by class'
 roomFilter=s.classes.includes(params.get('class'))?params.get('class'):''
 klass.value=roomFilter
 klass.onchange=e=>{roomFilter=e.target.value;number=1;draw()}
 search.placeholder='Search orders, student or ID'
 filters.classList.add('bar624')
 const printer='<svg aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 9V3h12v6M6 18H2V9h20v9h-4M6 14h12v7H6z"/></svg>'
 const printBtn=filters.querySelector('[data-op=labels603]')
 printBtn.innerHTML=printer+' Print Labels'
 filters.querySelector('.filter-buttons button').textContent='All Breaks'
 filters.querySelector('.filter-buttons').setAttribute('aria-label','Meal break')
 search.onkeydown=exact
 if(dashboard&&matchMedia('(pointer:fine)').matches&&!params.has('help'))requestAnimationFrame(()=>search.focus({preventScroll:true}))
 search.ariaLabel=search.title='Search by order, student, class or meal'
 filters.querySelector('.searchicon')?.remove()
 filters.querySelector('.filter-search').insertAdjacentHTML('afterbegin','<svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="10" cy="10" r="7"/><path d="M15 15l6 6"/></svg>')
 filters.querySelector('[data-op=prep]').insertAdjacentHTML('afterbegin','<svg aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M8 5H4v16h16V5h-4M8 3h8v4H8ZM8 11h8M8 15h8"/></svg>')
 let slot=[0,1].includes(Number(params.get('slot')??-1))?Number(params.get('slot')):-1,number=1,batch=[]
 const controls=filters?[...filters.querySelectorAll('.filter-buttons button')]:[]
 controls.forEach((button,i)=>handle(button,()=>{
 slot=i-1;number=1
 if(location.protocol.startsWith('http')){
 const url=new URL(location.href)
 url.searchParams.set('slot',slot)
 window.history.replaceState(null,'',url)
 }
 if(slot>=0)sessionStorage.workbreak=b=slot
 draw()
 }))
 if(search){
 search.type='search'
 search.oninput=()=>{query=search.value.trim();number=1;draw()}
 }
 $('.notification-dot')?.remove()
 css.textContent+='#orderModal .modal{height:auto!important;max-height:85vh;overflow:auto;margin:auto!important}@media(min-width:1050px){main.content .stats-grid{grid-template-columns:repeat(3,minmax(0,1fr))!important}}.orders-container{padding-bottom:70px}.orders-container>*{min-width:0}.prep-items,.prep-student,.ready-info{overflow-wrap:anywhere}.page-btn:disabled{opacity:.5;cursor:default}.ready-card .check-btn{flex-shrink:0;cursor:pointer}.td-empty{color:#848484;font-size:14px;padding:12px 0}.orders-container .action-link[aria-disabled=true]{opacity:.55}.tdrow input[type=search]{flex:1;min-width:160px}'
 const clock=t=>{const [h,m]=t.split(':');return (+h%12||12)+':'+m+(+h>=12?' PM':' AM')}
 const minutes=t=>{const [h,m]=t.split(':');return +h*60 + +m}
 function blockedNotice(o){
 const items=o.lines.filter((l,i)=>i!==o.refundLine&&Ops.blocked?.(s,o.child,l.i)).map(l=>l.name||s.menu[l.i].name)
 return items.length?'Restricted item · Check before serving · '+items.join(', '):''
 }
 function preparation(){
 const el=document.createElement('dialog');el.className='prep5'
 const tabs=['By Food Item','By Classroom','By Individual Order']
 let report=[],csvRows=[],view=0,date=d,period=slot===-1?-1:b,html='',caption=''

 let rooms=roomFilter?[roomFilter]:[],separate=true,paper=localStorage.paper6||'A4',options=[]
 const icon=path=>'<svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+path+'"/></svg>'
 const expand=icon('M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5'),shrink=icon('M9 4v5H4m11-5v5h5m0 6h-5v5M4 15h5v5')
 const close=icon('M6 6l12 12M18 6L6 18')
 const tool=(op,title,symbol,label='')=>'<button type="button" data-op="'+op+'" aria-label="'+title+'" title="'+title+'">'+symbol+label+'</button>'
 el.innerHTML='<div><div class="pLine"><h2>Preparation List</h2>'+tool('expand','Full screen',expand)+tool('exit','Close',close)+'</div>'+
 '<div class="pFilters">'+picker('prepDate',Ops.schoolDays.filter(v=>v>=s.day).map(v=>opt(v,dayName(v),date)).join(''))+picker('prepBreak',opt(-1,'All Breaks',period)+s.breaks.map((v,i)=>opt(i,v.name,period)).join(''))+btn('All Classrooms','rooms')+'<input type="search" aria-label="Search preparation list"></div>'+
 '<div class="pTabs">'+tabs.map((x,i)=>btn(x,'tab'+i)).join('')+'</div>'+
 '<div class="pLine">'+picker('span603',opt('Day','Day','Day')+opt('Week','Week','Day'))+
 tool('paper','Print',icon('M6 9V3h12v6M6 17H3V9h18v8h-3M6 14h12v7H6z'),'Print')+
 tool('labels','Print Order Labels',icon('M3 3h9l10 10-9 9L3 12zM8 8h.1'),'Print Labels')+
 tool('csv','Export CSV',icon('M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5'))+
 '</div><p role="status"></p></div><div class="pane"></div>'
 document.body.append(el);el.onclose=()=>{el.remove();if(/^#prep(?:%20| )list$/i.test(location.hash))window.history.replaceState(null,'',location.pathname+location.search)}
 const q=x=>el.querySelector(x),field=q('input')
 for(const [id,label] of Object.entries({prepDate:'Preparation date',prepBreak:'Preparation break',span603:'Reporting period'}))q('#'+id).ariaLabel=label
 el.ariaLabel='Preparation List'
 const table=(cols,data)=>'<table><thead><tr>'+cols.map(x=>'<th>'+x+'</th>').join('')+'</tr></thead><tbody>'+data.map(r=>'<tr>'+r.map(x=>'<td>'+x+'</td>').join('')+'</tr>').join('')+'</tbody></table>'
 const tally=rows=>{
 const totals=new Map()
 for(const o of rows)for(const l of o.lines)totals.set(l.i,(totals.get(l.i)||0)+l.q)
 return table(['Food item','Quantity'],[...totals].map(([i,n])=>[esc(s.menu[i].name),n]).sort((a,b)=>a[0].localeCompare(b[0])))
 }
 const count=rows=>{const n=rows.reduce((n,o)=>n+o.lines.reduce((v,l)=>v+l.q,0),0);return rows.length+(rows.length===1?' order · ':' orders · ')+n+(n===1?' item':' items')}
 function update(){
 const term=field.value.trim().toLowerCase().replace('#','')
 field.placeholder=['Search food','Search class','Student, ID, order or class'][view]
 tabs.forEach((_,i)=>q('[data-op=tab'+i+']').setAttribute('aria-pressed',i===view))
 const span=q('#span603').value
 const days=span==='Day'?[date]:Ops.schoolDays.filter(x=>Math.floor(Ops.schoolDays.indexOf(x)/5)===Math.floor(Ops.schoolDays.indexOf(date)/5))
 const available=s.orders.filter(o=>active(o)&&days.includes(o.day)&&(period===-1||o.b===period)).map(o=>({...o,lines:o.lines.filter((l,i)=>o.refundLine!==i&&(view!==0||(l.name||s.menu[l.i].name).toLowerCase().includes(term)))})).filter(o=>o.lines.length&&(view===0||(view===1?grades(o).room:[o.id,grades(o).code,grades(o).name,grades(o).room,describe(o)].join(' ')).toLowerCase().includes(term)))
 const data=available.filter(o=>!rooms.length||rooms.includes(grades(o).room))
 options=[...new Set([...rooms,...available.map(o=>grades(o).room)])].sort().map(room=>({room,n:available.filter(o=>grades(o).room===room).length}))
 const title=rooms.length?rooms.join(', '):'All Classrooms'
 const rf=q('[data-op=rooms]')
 rf.textContent=rooms.length>1?rooms.length+' Classrooms':title
 rf.title=title;rf.disabled=!options.length
 caption=period===-1?(Ops.open(s,date,1)?'Preliminary':'Final')+' · All Breaks · '+count(data)+(term?' · Filtered':''):(Ops.open(s,date,period)?'Preliminary · Open until '+TDC.breaksFor(s,date)[period].cut:'Final · Ordering closed')+' · '+count(data)+(term?' · Filtered':'')
 if(span==='Week')caption=(days.some(d=>s.breaks.some((_,i)=>(period<0||period===i)&&Ops.open(s,d,i)))?'Preliminary':'Final')+' · '+dayName(days[0])+' – '+dayName(days.at(-1))+' · '+count(data)
 caption+=' · '+title+(period<0?'':' · '+s.breaks[period].name)
 const flagged=data.filter(o=>blockedNotice(o))
 if(flagged.length)caption+=' · Restricted items in '+flagged.length+' orders. Check individual orders before serving.'
 set(q('[role=status]'),caption)
 if(view===0)html=tally(data)
 if(view===1)html=[...new Set(data.map(o=>grades(o).room))].sort().map((room,i)=>{
 const r=data.filter(o=>grades(o).room===room)
 return '<details '+(!i||term?'open':'')+'><summary>Class '+esc(room)+' · '+count(r)+'</summary>'+tally(r)+'</details>'
 }).join('')
 if(view===2)html=table(['Date','Order','Student · ID','Class','Break','Meals','Status'],data.map(o=>[dayName(o.day),esc(o.id),esc(grades(o).name)+' · '+esc(grades(o).code),esc(grades(o).room),s.breaks[o.b].name,esc(describe(o))+(blockedNotice(o)?'<br><strong class=kWarning>'+esc(blockedNotice(o))+'</strong>':'')+(o.note?'<br>'+esc(o.note):''),stageLabel(o)]))
 if(!data.length)html='<p>No matching orders</p>'
 q('.pane').innerHTML=html;q('.pane').scrollTop=0
 report=data
 csvRows=[['Class','Food item','Quantity']]
 if(view===2)csvRows=[...q('.pane').querySelectorAll('tr')].map(tr=>[...tr.cells].map(c=>c.textContent))
 else for(const table of q('.pane').querySelectorAll('table'))for(const tr of table.querySelectorAll('tbody tr'))csvRows.push([table.closest('details')?.querySelector('summary')?.textContent||title,...Array.from(tr.cells,c=>c.textContent)])
 q('[data-op=csv]').disabled=!data.length;q('[data-op=labels]').disabled=!data.length; q('[data-op=paper]').disabled=!data.length
 }
 q('#span603').onchange=update;field.oninput=update
 q('#prepDate').onchange=e=>{date=e.target.value;update()}
 q('#prepBreak').onchange=e=>{period=+e.target.value;update()}

 function configure(print){
  const panel=document.createElement('dialog')
  panel.className='pSetup'
  const title=print?'Print '+tabs[view]:'Select Classrooms'
  panel.setAttribute('aria-label',title)
  const choose=!print||view===1
  panel.innerHTML='<div class="pLine"><h3>'+title+'</h3>'+tool('close','Close',close)+'</div>'+
   (choose?'<label><input type="checkbox" id="pAll"> Select all classrooms</label><div class="pList">'+options.map(({room,n},i)=>'<label><input type="checkbox" value="'+i+'" '+(!rooms.length||rooms.includes(room)?'checked':'')+'> '+esc(room)+'<small>'+n+(n===1?' order':' orders')+'</small></label>').join('')+'</div>':'')+
   (print?'<label>Paper size '+picker('paper603',['A4','A5','Letter','58 mm','80 mm'].map(x=>opt(x,x,paper)).join(''))+'</label>'+(view===1?'<label><input id="pSeparate" type="checkbox" '+(separate?'checked':'')+'> Start each classroom on a separate page</label>':''):'')+
   '<p role="status"></p>'+btn(print?'Print':'Apply','apply')
  document.body.append(panel)
  const pick=x=>panel.querySelector(x),all=pick('#pAll'),boxes=[...panel.querySelectorAll('.pList input')],chosen=()=>boxes.filter(x=>x.checked).map(x=>options[x.value])
  function sync(){
   const list=chosen(),n=choose?list.reduce((v,r)=>v+r.n,0):report.length
   if(all){all.checked=list.length===boxes.length;all.indeterminate=!!list.length&&!all.checked}
   pick('[role=status]').textContent=(choose?list.length+(list.length===1?' classroom · ':' classrooms · '):'')+n+(n===1?' order selected':' orders selected')
   pick('[data-op=apply]').disabled=print?!n:!list.length
  }
  if(all)all.onchange=()=>boxes.forEach(x=>x.checked=all.checked)
  panel.onchange=sync
  panel.onclose=()=>panel.remove()
  pick('[data-op=close]').onclick=()=>panel.close()
  pick('[data-op=apply]').onclick=()=>{
   if(choose){const selected=chosen();rooms=selected.length===options.length?[]:selected.map(x=>x.room);update()}
   if(print){
    paper=pick('#paper603').value
    if(view===1)separate=pick('#pSeparate').checked
    const clone=q('.pane').cloneNode(true)
    clone.querySelectorAll('details').forEach((node,i)=>{node.open=true;if(i&&separate)node.style.breakBefore='page'})
    for(const t of clone.querySelectorAll('table'))for(const row of t.tBodies[0].rows)for(const cell of row.cells)cell.dataset.title=t.rows[0].cells[cell.cellIndex].textContent
    kTools('report',{day:date,format:paper,caption:tabs[view]+' · '+dayName(date)+' · '+caption,html:clone.innerHTML,rows:csvRows})
   }
   panel.close()
  }
  sync();panel.showModal()
 }
 el.onclick=e=>{
 const button=e.target.closest('button')
 if(!button)return
 const cmd=button.dataset.op||''
 if(cmd==='exit')el.close()
 if(cmd==='expand'){const full=el.classList.toggle('full');button.innerHTML=full?shrink:expand;button.title=button.ariaLabel=full?'Restore size':'Full screen'}
 if(cmd.startsWith('tab')){view=+cmd.slice(-1);field.value='';update()}
 if(cmd==='labels')return kTools('labels',{day:date,slot:period,ids:report.map(r=>r.id)})
 if(cmd==='csv')return kTools('export',{day:date,rows:csvRows})
 if(cmd==='paper'||cmd==='rooms')configure(cmd==='paper')
 }
 update();el.showModal()
 }


 function popup(title,html){
  const el=document.createElement('dialog')
  el.className='op624';el.setAttribute('aria-label',title)
  el.innerHTML='<header><h2>'+esc(title)+'</h2><button aria-label="Close">×</button></header>'+html
  document.body.append(el);el.querySelector('button').onclick=()=>el.close()
  el.onclose=()=>el.remove();el.showModal();return el
 }
 function ask(title,msg,action,yes){
  const el=popup(title,'<p>'+esc(msg)+'</p><footer><button>Cancel</button><button class="gold">'+esc(action)+'</button></footer>')
  el.querySelector('footer button').onclick=()=>el.close()
  el.querySelector('.gold').onclick=()=>{el.close();yes()}
 }
 function details(o,studentCode=false,orderCode=false){
  const c=grades(o),br=s.breaks[o.b],st=stage(o),delivery=s.delivery[o.day+'-'+o.b]
  const pick=st==='Ready'&&!delivery,done=['Collected','Delivered'].includes(st)
  const action=({'In Queue':'Start Preparing',Preparing:'Mark Ready',Ready:delivery?'Review Classroom':'Confirm Pickup',Dispatched:delivery?'Confirm Delivery':null})[st]
  const el=popup('Order #'+o.id,
   '<div class="person624"><div class="who627"><b>'+esc(c.name)+'</b><strong>'+esc(done?'Already '+st.toLowerCase():st)+'</strong></div><p>Grade '+esc(c.room)+' · Student ID '+esc(c.code)+'</p><p>'+dayName(o.day)+' · '+esc(br.name)+' · '+clock(br.service)+'</p></div>'+
   '<h3>Order items</h3>'+o.lines.filter((l,i)=>i!==o.refundLine).map(l=>'<div class="line627"><b>'+esc(l.name||s.menu[l.i].name)+'</b><span>× '+l.q+'</span></div>').join('')+
   [blockedNotice(o),o.note,o.issue,st==='Dispatched'&&!delivery?'Review this bag in Dispatched Classrooms.':''].filter(Boolean).map(t=>'<p class="kWarning">'+esc(t)+'</p>').join('')+
   (pick?(studentCode?'<p class="match627">✓ Student ID matched</p>':orderCode?'<p class="visual627">Check the student’s name and class before handover.</p>':
    '<fieldset><label>Verification method<select id="how624"><option value="">Student ID</option><option>Recognized by staff</option><option>Verified by school staff</option><option>Forgotten ID · identity checked manually</option></select></label><label id="codeRow">Student ID<input id="code" autocomplete="off" placeholder="Scan or enter student ID"><small>Any non-empty ID is accepted for this demo.</small></label></fieldset>'):'')+
   '<p role="alert"></p>'+(action?'<button class="gold primary624">'+action+'</button>':'')+
   (pick?'<small class="hint627">Confirm only after handing over the meal.</small>':'')+
   '<div class="aux624"><button id="print624">'+printer+' Print Label</button>'+(!o.issue&&!o.refund&&active(o)?'<button id="report624">Report Issue</button>':'')+
   (managerView&&Rules641.can(s,{...actor,school:s.school},'cancel')&&Rules641.preview(s,{...actor,school:s.school},[o.id]).eligible.length?'<button id="cancel624">Cancel order</button>':'')+'</div>')
  el.classList.add('order627')
  const q=x=>el.querySelector(x)
  if(done||Ops.historyGroup(o))q('#print624').remove()
  for(const [selector,cmd] of [['#print624','labels'],['#report624','report'],['#cancel624','cancel']])if(q(selector))q(selector).onclick=()=>{el.close();kTools(cmd+':'+o.id)}
  if(q('#how624')){
   const sync=()=>{q('#codeRow').hidden=!!q('#how624').value;q('.primary624').disabled=!q('#how624').value&&!q('#code').value.trim()}
   q('#how624').onchange=q('#code').oninput=sync
   sync()
  }
  if(!action)return
  q('.primary624').onclick=()=>{
   if(!pick){
    el.close()
    if(st==='Preparing'||st==='In Queue')return processOrder(st==='Preparing'?'ready':'prepare',o.id)
    return st==='Ready'?openReady71(o):kTools('dispatch',{id:o.id})
   }
   const reason=orderCode?'Order ID · visual check':q('#how624')?.value,code=q('#code')?.value.trim()
   if(!studentCode&&!reason&&!code)return set(q('[role=alert]'),'Enter an ID or choose manual verification.')

   try{
    const next=structuredClone(s),r=next.orders.find(a=>a.id===o.id)
    TDC.act(next,{type:'collect',id:o.id,student:studentCode?c.code:code,demoPickup:true,manual:reason})
    r.fulfilment='Collected';r.room=c.room;r.verification={by:actor.code,method:reason|| (studentCode?'Matched student ID':'Demo ID'),at:r.collected}
    next.audit.push(r.collected+' · '+actor.code+' · '+o.id+' · '+r.verification.method)
    write(next,false);el.close();query=search.value='';number=1;draw();search.focus()
   }catch(err){set(q('[role=alert]'),err.message)}
  }
 }
 // The parent's ordering period is independent of service at the pickup counter.
 function pickupBreak(){
  if(slot>=0)return slot
  return Math.max(0,s.breaks.findLastIndex(br=>br.service<=s.time))
 }
 function exact(e){
  if(e.key!=='Enter'||e.isComposing||e.repeat)return
  e.preventDefault()
  const code=search.value.trim().replace(/^#/,'').toUpperCase()
  if(!code)return
  const dayOrders=s.orders.filter(o=>Rules641.inScope(s,o)&&o.day===d)
  const order=dayOrders.find(o=>o.id.toUpperCase()===code)
  if(order)return details(order,false,true)
  const person=s.students.find(c=>String(c.code).toUpperCase()===code)
  if(!person){
   if(!/^[0-9]+$|^T[0-9]+$/.test(code))return
   search.setCustomValidity('No exact order or student ID for this day.');search.reportValidity();search.setCustomValidity('');return
  }
  if(upcoming)return
  const current=pickupBreak()
  const matches=dayOrders.filter(o=>o.b===current&&grades(o)===person)
  const ready=matches.filter(o=>stage(o)==='Ready')
  query=search.value='';number=1;draw()
  if(ready.length===1)return details(ready[0],true)
  let msg='No order found for this break'
  if(ready.length>1)msg='Multiple packages for this break. Scan the specific order reference.'
  else if(matches.some(o=>['In Queue','Preparing','Scheduled'].includes(stage(o))))msg='Your order is not ready yet'
  else if(matches.some(o=>stage(o)==='Collected'))msg='Order already collected'
  else if(matches.some(o=>Ops.historyGroup(o)==='Cancelled'))msg='Order has been cancelled'
  else if(matches.length)msg='Order unavailable for pickup'
  const el=popup(msg,'<p>'+esc(person.name)+' · '+esc(s.breaks[current].name)+' · '+dayName(d)+'</p>')
  el.addEventListener('close',()=>search.focus())
 }
 const prepSelection=[new Set(),new Set()],prepMode=[false,false]
 let prepScope=''
 function bulkAsk(list,ready,selected=false){
  if(!list.length||!s.permissions.prepare)return
  const ids=list.map(o=>o.id),snapshot=s,scope=prepScope
  const count=list.length+(list.length===1?' order':' orders')
  const title=ready?(selected?'Mark Selected Ready?':'Mark All Ready?'):(selected?'Start Preparing Selected Orders?':'Start Preparing All?')
  const summary=[dayName(d),roomFilter||'All Classrooms',slot<0?'All Breaks':s.breaks[slot].name,query?'Search “'+query+'”':'',count+(selected?' selected':' matching filters')].filter(Boolean).join(' · ')
  ask(title,summary+(selected?' · #'+ids.join(', #')+'. Other orders will stay '+(ready?'in Preparing.':'in the queue.'):''),'Confirm '+count,()=>{
   if(snapshot!==s||scope!==prepScope)return notice635('Orders changed. Review the selection and try again.')
   if(ready){if(mutate({type:'readyBatch',ids},false))draw()}
   else processOrder(selected?'startselected':'startall',null,ids)
  })
 }
 // Keep selection local to its stage. Only the stage's explicit action commits a change.
 function selectButton642(title,fn){
  const b=document.createElement('button')
  b.type='button';b.className='select642';b.textContent=title;b.onclick=fn
  return b
 }
 function selectCard642(card,box,begin){
  if(box.disabled)return
  card.classList.add('selectable642')
  card.onclick=e=>{
   if(e.target.closest('button,a,input,label,[role="button"],summary,select,textarea'))return
   begin()
   box.click()
  }
 }
 function bagSelection642(host,bar,boxes,master,send){
  const toggle=selectButton642('Select Classrooms',()=>setMode(!open))
  const counter=document.createElement('span')
  counter.className='count642';counter.setAttribute('aria-live','polite')
  const clear=selectButton642('Clear',()=>{master.checked=false;master.onchange()})
  clear.classList.add('clear642')
  let open=false
  bar.prepend(toggle)
  bar.insertBefore(counter,send);bar.insertBefore(clear,send)
  function reflect(){
   const n=boxes.filter(box=>box.checked).length
   counter.textContent=n+' selected'
   clear.disabled=!n
  }
  function setMode(value){
   open=value
   toggle.textContent=open?'Exit Selection':'Select Classrooms'
   toggle.setAttribute('aria-pressed',String(open))
   host.classList.toggle('choosing642',open)
   if(!open){master.checked=false;master.onchange()}
   reflect()
  }
  bar.addEventListener('change',reflect)
  for(const box of boxes){
   box.addEventListener('change',reflect)
   selectCard642(box.closest('.sent626,.bag624'),box,()=>setMode(true))
  }
  toggle.disabled=!boxes.length
  setMode(false)
 }
 function prepControls(host,orders,ready){
  const index=+ready,chosen=prepSelection[index]
  orders=orders.filter(o=>!o.dietaryReview&&!o.lines.some(l=>s.students[o.child]?.medicalItems?.includes(l.i)))
  const eligible=new Set(orders.map(o=>o.id))
  for(const id of chosen)if(!eligible.has(id))chosen.delete(id)
  const action=host.querySelector('.action-link'),originalLabel=action.textContent
  if(!chosen.size)prepMode[index]=false
  const toggle=selectButton642('Select Orders',()=>{
   if(prepMode[index])chosen.clear()
   prepMode[index]=!prepMode[index];update()
  })
  const clear=selectButton642('Clear',()=>{chosen.clear();update();toggle.focus()})
  clear.classList.add('clearPrep637')
  clear.ariaLabel='Clear '+(ready?'preparing':'queue')+' selection'
  const all=selectButton642('Select All ('+eligible.size+')',()=>{eligible.forEach(id=>chosen.add(id));update()})
  const controls=document.createElement('div')
  controls.className='selection642'
  action.before(controls);controls.append(toggle,all,clear,action)
  action.setAttribute('aria-live','polite')
  const checks=[]
  function update(){
   const open=prepMode[index],enabled=s.permissions.prepare&&eligible.size
   host.classList.toggle('choosing642',open)
   toggle.hidden=!enabled;toggle.textContent=open?'Exit Selection':'Select Orders'
   toggle.setAttribute('aria-pressed',String(open))
   clear.hidden=all.hidden=!open;clear.disabled=!chosen.size
   all.disabled=chosen.size===eligible.size
   action.disabled=!enabled||open&&!chosen.size
   action.setAttribute('aria-disabled',String(action.disabled))
   action.textContent=open?(ready?'Mark Selected Ready':'Start Preparing Selected')+' ('+chosen.size+')':originalLabel
   for(const check of checks)check.checked=chosen.has(check.value)
  }
  handle(action,()=>{if(!action.disabled)bulkAsk(prepMode[index]?orders.filter(o=>chosen.has(o.id)):orders,ready,prepMode[index])})
  for(const badge of host.querySelectorAll(ready?'.prep-order-id':'.order-id-badge')){
   const card=badge.closest('[data-order]'),id=card.dataset.order
   const label=document.createElement('label'),check=document.createElement('input')
   label.className='pickPrep637'
   check.type='checkbox';check.value=id;check.disabled=!s.permissions.prepare||!eligible.has(id)
   check.ariaLabel='Select order '+id+' for '+card.querySelector(ready?'.prep-student':'h4').textContent
   label.onclick=e=>e.stopPropagation()
   check.onchange=()=>{prepMode[index]=true;if(check.checked)chosen.add(id);else chosen.delete(id);update()}
   badge.before(label);label.append(check,badge);checks.push(check)
   selectCard642(card,check,()=>{prepMode[index]=true;update()})
  }
  update()
 }
 const modeBar=document.createElement('section')
 modeBar.className='mode624'
 if(dashboard)stats.before(modeBar)
 function modeHeader(){
  if(!dashboard)return
  const methods=s.breaks.map((_,i)=>!!s.delivery[d+'-'+i]),on=methods.every(Boolean),mixed=!on&&methods.some(Boolean)
  const name=on?'Classroom Delivery':mixed?'Different methods by break':'Canteen Pickup'
  const target=on?'Canteen Pickup':'Classroom Delivery'
  modeBar.innerHTML='<svg width="26" height="26" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="1.8">'+(on?'<path d="M2 17V5h12v12H7M14 9h5l3 5v3h-2M14 17h2"/><circle cx="5" cy="18" r="2"/><circle cx="18" cy="18" r="2"/>':'<path d="M4 7h16l1 14H3zM9 10V5a3 3 0 0 1 6 0v5"/>')+'</svg><div><small>Active distribution method</small><b>'+name+'</b>'+(mixed?methods.map((v,i)=>esc(s.breaks[i].name)+' · '+(v?'Delivery':'Pickup')).join(' / '):'')+'</div><button>Switch Mode</button>'
  if(Rules641.can(s,{...actor,school:s.school},'add')){
   const add=document.createElement('button')
   add.textContent='＋ Add order';add.className='addOrder641';add.onclick=()=>T641UI.add()
   modeBar.append(add)
  }
  if(!s.delivery[d+'-'+pickupBreak()])modeBar.querySelector('div').insertAdjacentHTML('beforeend','<small>ID scan · '+esc(s.breaks[pickupBreak()].name)+'</small>')
  modeBar.querySelector('button').onclick=()=>{
   const outstanding=s.orders.filter(o=>Rules641.inScope(s,o)&&o.day===d&&o.status==='Dispatched').length
   ask('Switch to '+target+'?',name+' → '+target+'. Applies to open orders for all breaks today. Completed orders stay unchanged.'+(on&&outstanding?' '+outstanding+' dispatched orders will stay saved. Review them in Dispatched Classrooms.':''),'Confirm Switch',()=>{
    try{
     const next=structuredClone(s)
     next.breaks.forEach((_,i)=>next.delivery[d+'-'+i]=!on)
     next.audit.push(d+' '+s.time+' · '+actor.code+' · Demo mode · '+target)
     write(next,false);draw()
    }catch(err){popup('Unable to switch','<p>'+esc(err.message)+'</p>')}
   })
  }
 }
 function openReady71(o){
  if(!o)return
  const room=grades(o).room
  const rows=s.orders.filter(r=>Rules641.inScope(s,r)&&r.day===d&&r.b===o.b&&grades(r).room===room&&['Ready','Preparing','In Queue'].includes(stage(r)))
  const ids=rows.filter(r=>Ops.dispatchable(s,r)).map(r=>r.id)
  if(!ids.length||!s.permissions.collect)return popup('Dispatch unavailable','<p>No eligible orders.</p>')
  reviewDispatch637([{room,b:o.b,title:'Grade '+room+' · '+s.breaks[o.b].name,ids,number:Ops.nextBatch(s,o),
   blocked:rows.filter(r=>stage(r)==='Ready').length-ids.length,queue:rows.filter(r=>stage(r)==='In Queue').length,
   preparing:rows.filter(r=>stage(r)==='Preparing').length,complete:ids.length===rows.length}])
 }
 window.reviewReady71=id=>openReady71(s.orders.find(o=>o.id===id))
 function reviewDispatch637(groups){
  const full=groups.filter(g=>g.complete)
  const mixed=full.length!==groups.length
  const count=list=>list.reduce((sum,g)=>sum+g.ids.length,0)
  const unfinished=groups.reduce((n,g)=>n+g.queue+g.preparing+g.blocked+(g.held||0),0)
  const single=groups.length===1
  const el=popup(single?'Dispatch Classroom':'Dispatch Classrooms',
   '<div class="body71"><small>'+esc(dayName(d))+' · '+esc(actor.name)+' · '+esc(actor.code)+'</small>'+
   '<div class="rows637" tabindex="0">'+groups.map(g=>{
    const ready=g.ids.length+(g.held||0),total=ready+g.preparing+g.queue+g.blocked
    return '<div><strong>'+esc(g.title)+' · Batch '+g.number+'</strong>'+
     '<span class="bar71"><i style="width:'+100*ready/total+'%"></i><i style="width:'+100*g.preparing/total+'%"></i></span>'+
     '<small>'+ready+' ready · '+g.preparing+' preparing · '+g.queue+' in queue'+(g.blocked?' · '+g.blocked+' blocked':'')+'</small>'+
     (g.held?'<small>'+g.ids.length+' of '+ready+' ready packages selected</small>':'')+
     (single?'<details><summary>Selected packages ('+g.ids.length+')</summary>'+s.orders.filter(o=>g.ids.includes(o.id)).map(o=>'<small>'+esc(grades(o).name)+' · #'+esc(o.id)+' · '+esc(describe(o))+'</small>').join('')+'</details>':'')+'</div>'
   }).join('')+'</div>'+
   (mixed&&!single?'<fieldset><legend>Choose what to dispatch</legend>'+
   '<label><input type="radio" name="send637" value="full" '+(full.length?'checked':'disabled')+'> Fully ready classrooms only ('+count(full)+')</label>'+
   '<label><input type="radio" name="send637" value="partial" '+(!full.length?'checked':'')+'> All ready packages ('+count(groups)+')</label></fieldset>':'')+
   '<section class="partial71"><p class="hold637"><b>Partial dispatch</b><br>'+unfinished+' '+(unfinished===1?'order stays':'orders stay')+' in the kitchen for later dispatch.</p>'+
   '<label for="reason71">Reason for partial dispatch</label><select id="reason71" required><option value="">Choose a reason</option>'+Ops.reasons.map(x=>'<option>'+esc(x)+'</option>').join('')+'</select>'+
   '<label for="comment71">Comment <small>Optional</small></label><textarea maxlength="360" id="comment71" rows="2" placeholder="Add operational details"></textarea>'+
   '<small>Recorded with your name and time for each partial batch.</small></section>'+
   '<p role="alert"></p></div><footer><button class="back637">Cancel</button><button class="gold">Confirm Dispatch</button></footer>')
  el.classList.add('dispatch637','flow71')
  const confirm=el.querySelector('.gold'),reason=el.querySelector('#reason71'),comment=el.querySelector('#comment71')
  const selection=()=>!mixed||single||el.querySelector('[value=partial]:checked')?groups:full
  const isPartial=()=>mixed&&selection()===groups
  const update=()=>{
   const partial=isPartial(),other=reason.value===Ops.reasons.at(-1)
   el.querySelector('.partial71').hidden=!partial
   el.querySelector('label[for=comment71] small').textContent=other?'Required':'Optional'
   comment.required=partial&&other
   reason.disabled=!partial
   const n=count(selection())
   confirm.disabled=!n||partial&&(!reason.value||other&&!comment.value.trim())
   confirm.textContent='Dispatch '+n+(n===1?' Order':' Orders')
  }
  el.onchange=el.oninput=update
  update()
  el.querySelector('.back637').onclick=()=>el.close()
  confirm.onclick=()=>{
   confirm.disabled=true
   try{
    const items=selection().map(({room,b,ids})=>({room,b,ids}))
    const next=Ops.apply(s,{type:'dispatchBulk',day:d,groups:items,partial:isPartial(),employee:actor.code,reason:reason.value,comment:comment.value})
    write(next,false)
    el.close()
    tools.dataset.folded='no'
    draw()
    tools.querySelector('.sent627 summary')?.focus()
   }catch(error){const alert=el.querySelector('[role=alert]');alert.textContent=error.message;alert.scrollIntoView({block:'nearest'})}
  }
 }
 function confirmBags71(section,bags){
  if(!s.permissions.collect||bags.length<2)return
  const bar=document.createElement('div')
  bar.className='bulk637 confirmBags71'
  bar.innerHTML='<label><input type="checkbox"> Select all bags</label><button disabled>Confirm Selected</button>'
  section.querySelector('summary').after(bar)
  const master=bar.firstElementChild.firstElementChild,send=bar.lastElementChild,options=[]
  const selected=()=>options.filter(x=>x.box.checked)
  function sync(){
   const n=selected().length
   master.disabled=!options.length
   master.checked=!!n&&n===options.length
   master.indeterminate=n>0&&n<options.length
   send.disabled=!n
   send.textContent='Confirm Selected'+(n?' ('+n+')':'')
  }
  section.querySelectorAll('.sent626').forEach((row,i)=>{
   const batch=bags[i],box=document.createElement('input')
   box.type='checkbox';box.ariaLabel='Select '+row.querySelector('strong').textContent

   row.querySelector('strong').prepend(box)
   if(!box.disabled)options.push({batch,box})
   box.onchange=sync
  })
  master.onchange=()=>{options.forEach(x=>x.box.checked=master.checked);sync()}
  sync()
  bagSelection642(section,bar,options.map(x=>x.box),master,send)
  send.onclick=()=>{
   const groups=selected().map(({batch})=>({room:batch[0].room||grades(batch[0]).room,b:batch[0].b,batch:batch[0].dispatchBatch||1,ids:batch.map(o=>o.id)}))
   if(localStorage.getItem(TDC.key)!==JSON.stringify(s))return notice635('Orders changed. Reload and select the bags again.')
   kTools('confirmBags',{groups,day:d})
  }
 }
 function classes624(host,visible){
  const delivery=visible.filter(o=>s.delivery[d+'-'+o.b]&&['Ready','Preparing','In Queue'].includes(stage(o)))
  const groups=new Map(delivery.map(o=>[o.b+'-'+grades(o).room,o]))
  if(!groups.size)return
  host.querySelector('.td-empty')?.remove()
  const bar=document.createElement('div')
  bar.className='bulk637'
  bar.innerHTML='<label><input type="checkbox"> Select all eligible</label><button disabled>Dispatch Selected</button>'
  host.append(bar)
  const selectAll=bar.querySelector('input'),send=bar.querySelector('button'),options=[]
  const selected=()=>options.filter(g=>g.check.checked)
  function sync(){
   const n=selected().length
   selectAll.disabled=!options.length
   selectAll.checked=!!n&&n===options.length
   selectAll.indeterminate=!!n&&n<options.length
   send.disabled=!n
   send.textContent='Dispatch Selected'+(n?' ('+n+')':'')
  }
  selectAll.onchange=()=>{options.forEach(g=>g.check.checked=selectAll.checked);sync()}
  send.onclick=()=>reviewDispatch637(selected())
  for(const o of groups.values()){
   const room=grades(o).room
   const rows=s.orders.filter(r=>Rules641.inScope(s,r)&&r.day===d&&r.b===o.b&&grades(r).room===room&&['Ready','Preparing','In Queue'].includes(stage(r)))
   const ready=rows.filter(r=>Ops.dispatchable(s,r))
   const item=document.createElement('article');item.className='bag624'
   const complete=ready.length===rows.length&&s.permissions.collect
   const title='Grade '+room+' · '+s.breaks[o.b].name
   const progress='<div class="bagProgress"><b>'+esc(title)+'</b><span>'+ready.length+' of '+rows.length+' ready</span></div><progress class="'+(complete?'complete626':'')+'" aria-label="Orders ready"  value="'+ready.length+'" max="'+rows.length+'"></progress>'
   const dispatchButton='<button class="send626" '+(ready.length&&s.permissions.collect?'':'disabled')+'>Dispatch Classroom</button>'
   const dispatch=()=>reviewDispatch637([group])
   item.innerHTML=progress+'<div class="bagActions"><button class="view626">View Classroom Orders</button>'+dispatchButton+'</div>'
   const check=document.createElement('input')
   check.type='checkbox';check.className='pick637';check.ariaLabel='Select '+title
   check.disabled=!ready.length||!s.permissions.collect
   const label=document.createElement('label')
   label.className='classPick637'
   const name=item.querySelector('b')
   name.replaceWith(label);label.append(check,name)
   const blocked=rows.filter(r=>stage(r)==='Ready'&&!Ops.dispatchable(s,r)).length
   if(blocked)item.querySelector('progress').insertAdjacentHTML('afterend','<small class="kWarning">'+blocked+' blocked from dispatch</small>')
   label.onclick=e=>{if(check.disabled)e.preventDefault();else if(!host.classList.contains('choosing642')){e.preventDefault();item.click()}}
   const group={room,b:o.b,title,check,ids:ready.map(r=>r.id),number:Ops.nextBatch(s,o),blocked,
     preparing:rows.filter(r=>stage(r)==='Preparing').length,queue:rows.filter(r=>stage(r)==='In Queue').length,complete}
   if(!check.disabled){
    options.push(group)
    check.onchange=sync
   }
   item.querySelector('.send626').onclick=dispatch
   item.querySelector('.view626').onclick=()=>{
    const picks=new Set()
    const selectable=ready.length&&s.permissions.collect
    const el=popup('Classroom Orders',progress+
     (selectable?'<label class="choose71"><input type="checkbox"> Select all ready ('+ready.length+')</label>':'')+
     '<div class="bagList" tabindex="0" aria-label="Classroom orders">'+rows.map(r=>{
      const state=stage(r)
      const note=[blockedNotice(r),r.note,r.issue&&!r.verdict?r.issue:''].filter(Boolean).join(' · ')
      return '<div class="bagLine">'+(selectable&&ready.includes(r)?'<input type="checkbox" aria-label="Select '+esc(grades(r).name)+' '+esc(r.id)+'" value="'+esc(r.id)+'">':'')+'<div><strong>'+esc(grades(r).name)+'</strong><small>#'+esc(r.id)+' · '+esc(describe(r))+'</small>'+(note?'<small class="kWarning">'+esc(note)+'</small>':'')+'</div><b data-state="'+state+'">'+(state==='Ready'&&!ready.includes(r)?'Blocked':state)+'</b></div>'
     }).join('')+'</div>'+
     (!complete?'<small class="remaining626">'+(rows.length-ready.length)+' not ready or blocked</small>':'')+
     '<footer><button class="print626">'+printer+' Print Bag Label</button>'+dispatchButton+'</footer>')
    el.classList.add('class626')
    const allReady=el.querySelector('.choose71 input'),boxes=[...el.querySelectorAll('.bagLine input')]
    const send=el.querySelector('.send626'),print=el.querySelector('.print626')
    const syncPicks=()=>{
     picks.clear()
     boxes.filter(x=>x.checked).forEach(x=>picks.add(x.value))
     allReady.checked=picks.size===boxes.length
     allReady.indeterminate=!!picks.size&&!allReady.checked
     send.disabled=!picks.size
     send.textContent='Dispatch Selected ('+picks.size+')'
     print.disabled=!picks.size
    }
    if(allReady){
     allReady.onchange=()=>{boxes.forEach(x=>x.checked=allReady.checked);syncPicks()}
     boxes.forEach(x=>x.onchange=syncPicks)
     syncPicks()
    }
    print.onclick=()=>kTools('classBag',{id:o.id,ids:selectable?[...picks]:null})
    send.onclick=()=>{el.close();reviewDispatch637([{...group,ids:[...picks],held:ready.length-picks.size,complete:complete&&ready.length===picks.size}])}
   }
   host.append(item)
  }
  sync()
  bagSelection642(host,bar,options.map(g=>g.check),selectAll,send)
 }
 const future=Ops.schoolDays.filter(x=>x>s.day)
 const requested=params.get('day')
 let d=upcoming?(future.includes(requested)?requested:future.find(x=>s.orders.some(o=>o.day===x&&o.status==='Reserved'))||future[0]):s.day,b=slot>=0?slot:s.period,query=params.get("q")||""
 if(!d){filters.remove();board.remove();set(tools,'No future school days remain in this demo.');return}
 const active=o=>Rules641.inScope(s,o)&&!['Cancelled','Refunded','Refund review','Cancelled after charge'].includes(o.status)
 const rows=()=>s.orders.filter(o=>o.day===d&&o.b===b&&active(o)).reverse()
 const grades=o=>s.students[o.child]
 const names=['Scheduled','In Queue','Preparing','Ready']
 const stage=stageLabel
 const focusStage=o=>chooseStage(Math.max(0,['In Queue','Preparing','Ready'].indexOf(stage(o))))
 const compact=matchMedia('(max-width: 767px), (orientation:portrait)')
 const dates=document.createElement('div')
 if(upcoming){
 
 dates.className='kDates';filters.before(dates);const picker625=$('#workDate')
 picker625.innerHTML='<button id="tdDate"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 2v6m10-6v6M3 11h18"/></svg>Select Date</button>'
 main.querySelector('.welcome-title').append(picker625)
 search.placeholder='Search orders, student or ID'
 }else if(!dashboard){
 main.querySelectorAll(':scope > .column-header,.pagination-container').forEach(x=>x.remove())
 main.querySelector('.knav').classList.add('kNowTabs')
 }
 const alertPanel=document.createElement('details')
 alertPanel.className='kUrgent'
 const tightScreen=matchMedia('(max-height: 900px) and (min-width: 1025px)')
 alertPanel.open=!compact.matches&&!tightScreen.matches

 function placeAlerts(){
 alertPanel.remove()
 if(!alertPanel.childElementCount)return
 if(compact.matches)stages.before(alertPanel)
 else board.querySelector('.right-column').prepend(alertPanel)
 }
 if(dashboard)for(const query of [compact,tightScreen])life652.on(query,'change',()=>{alertPanel.open=!compact.matches&&!tightScreen.matches;placeAlerts()})
 function urgent(){
 const needsReview=o=>!o.closed&&!o.verdict&&window.tdcKitchenAlert636(o)
 const priority=o=>needsReview(o)?2:active(o)?0:1
 const rows=s.orders.filter(o=>Rules641.inScope(s,o)&&o.day===d&&(slot<0||slot===o.b)&&(!roomFilter||grades(o).room===roomFilter)&&
 (needsReview(o)||o.kitchenChange&&!o.acknowledged)).reverse().sort((a,b)=>priority(b)-priority(a))
 alertPanel.innerHTML=rows.length?'<summary>Operational alerts <b class="exception652">'+rows.length+'</b></summary><section class="kScroll628 alerts628" aria-label="Operational alerts">'+rows.slice(0,3).map(o=>{
 const issue=needsReview(o)
 return '<div><button data-info="'+o.id+'"><strong>'+esc(issue?String(o.issue).slice(0,65):active(o)?'Meal modified':'Cancelled during preparation')+'</strong><br>#'+o.id+' · '+esc(grades(o).name)+' · '+esc(grades(o).room)+'</button>'+(!issue?btn('Acknowledge','ack:'+o.id):'')+'</div>'
 }).join('')+'</section>'+(rows.length>3?'<button class="kAll" aria-haspopup="dialog">View more · '+(rows.length-3)+' more</button>':''):'' 
 alertPanel.querySelectorAll('[data-info]').forEach(x=>x.onclick=()=>{
  const id=x.dataset.info,o=rows.find(r=>r.id===id)
  if(needsReview(o))window.tdcSupport(id)
  else kTools('info:'+id)
 })
 if(rows.length>3)alertPanel.querySelector('.kAll').onclick=()=>kTools('alerts')
 placeAlerts()
 }
 function current(group){
 board.classList.add('kLive')
 batch=group('In Queue')
 const tabs=main.querySelectorAll('.kNowTabs a')
 board.innerHTML=['In Queue','Preparing','Ready'].map((name,i)=>{
 const orders=group(name)
 tabs[i].textContent=name+' '+orders.length
 return '<section class="kLane" data-chosen="'+(pages[page]===name)+'"><div><strong>'+name+' · '+orders.length+'</strong>'+(orders.length&&i<2?'<button data-batch="'+i+'">'+(i?'Ready all':'Start all')+'</button>':'')+'</div>'+
 (orders.map(o=>{
 const c=grades(o),br=s.breaks[o.b],delivery=s.delivery[d+'-'+o.b]
 const note=[blockedNotice(o),o.note,o.issue&&!o.verdict?'Issue reported':''].filter(Boolean).join(' · ')
 return '<article data-order="'+o.id+'"><small>#'+o.id+' · '+esc(br.name)+' · '+clock(br.service)+'</small><b>'+esc(c.name)+'</b><small>'+esc(c.room)+' · '+(delivery?'Class delivery':'Pickup')+'</small><p>'+esc(describe(o))+'</p>'+(note?'<p class="kWarning">'+esc(note)+'</p>':'')+'<div><button data-details>View details</button><button data-step="'+i+'">'+['Start','Mark ready',delivery?'Dispatch':'Verify pickup'][i]+'</button></div></article>'
 }).join('')||'<p class="td-empty">No '+(query?'matching ':'')+'orders in this stage</p>')+'</section>'
 }).join('')
 board.querySelectorAll('button').forEach(el=>el.onclick=()=>{
 const id=el.closest('article')?.dataset.order
 if(el.hasAttribute('data-details'))return details(s.orders.find(o=>o.id===id))
 if(el.dataset.step==='2')return kTools('advance:'+id)
 if(id)return processOrder(el.dataset.step==='0'?'prepare':'ready',id)
 if(el.dataset.batch==='0')return processOrder('startall')
 const ids=group('Preparing').map(o=>o.id)
 if(confirm('Mark '+ids.length+' matching orders ready? Handover remains separate.')&&mutate({type:'readyBatch',ids},false))draw()
 })
 }
 let openTotals
 if(upcoming)life652.on(compact,'change',()=>{
 const totals=board.querySelector('details')
 if(totals&&openTotals==null)totals.open=!compact.matches
 })
 function scheduled(rows,q){
 board.classList.add('kPlan')
 const counts=new Map(),totals=new Map()
 for(const o of s.orders)if(stage(o)==='Scheduled'&&(slot<0||slot===o.b)&&(!roomFilter||grades(o).room===roomFilter)&&[o.id,grades(o).name,grades(o).code,grades(o).room,describe(o)].join(' ').toLowerCase().includes(q))counts.set(o.day,(counts.get(o.day)||0)+1)
 const count=v=>counts.get(v)||0
 const next=future.find(v=>v>d&&count(v))||future.find(count)
 dates.replaceChildren()
 const selectDay=v=>{d=v;number=1;draw()}
 $('#tdDate').onclick=()=>{
  const el=popup('Select Date','<p>Upcoming school days</p>')
  for(const month of new Set(future.map(v=>v.slice(0,7)))){
   const first=new Date(month+'-01T12:00:00Z'),last=new Date(Date.UTC(first.getUTCFullYear(),first.getUTCMonth()+1,0)).getUTCDate()
   const grid=document.createElement('div');grid.className='cal625'
   grid.innerHTML='Mon Tue Wed Thu Fri Sat Sun'.split(' ').map(t=>'<small>'+t+'</small>').join('')
   for(let i=1;i<=last;i++){
    const v=month+'-'+String(i).padStart(2,'0'),button=document.createElement('button')
    if(i===1)button.style.gridColumnStart=1+(first.getUTCDay()+6)%7
    button.textContent=i;button.disabled=!future.includes(v)
    button.setAttribute('aria-pressed',v===d);button.ariaLabel=dayName(v)+' · '+count(v)+' orders'
    button.onclick=()=>{el.close();selectDay(v)}
    grid.append(button)
   }
   el.insertAdjacentHTML('beforeend','<b>'+first.toLocaleDateString('en-GB',{month:'long',year:'numeric',timeZone:'UTC'})+'</b>');el.append(grid)
  }
 }
 for(const v of future.slice(0,4)){
 const el=document.createElement('button');el.setAttribute('aria-pressed',d===v)
 el.innerHTML='<strong>'+dayName(v)+'</strong><small>'+count(v)+' order'+(count(v)===1?'':'s')+'</small>'
 el.onclick=()=>selectDay(v);dates.append(el)
 }
 for(const o of rows)o.lines.forEach((l,i)=>{if(i!==o.refundLine){const key=l.name||s.menu[l.i].name;totals.set(key,(totals.get(key)||0)+l.q)}})
 board.innerHTML='<section><h3>'+dayName(d)+' · '+rows.length+' scheduled</h3>'+(rows.length?rows.map(o=>'<button data-order="'+o.id+'"><span><b>'+esc(grades(o).name)+'</b><small>#'+o.id+' · '+esc(grades(o).room)+'</small></span><span>'+esc(s.breaks[o.b].name)+'</span><span>'+esc(describe(o))+(blockedNotice(o)?'<strong class="kWarning">'+esc(blockedNotice(o))+'</strong>':'')+'</span><b>›</b></button>').join(''):'<p>No scheduled orders for this selection.</p>'+(next?'<button class="kNext">Go to '+dayName(next)+' · '+count(next)+' scheduled →</button>':'<button class="kNext">Reset filters</button>'))+'</section><details '+((openTotals??!compact.matches)?'open':'')+'><summary>Scheduled quantities · '+[...totals.values()].reduce((a,b)=>a+b,0)+'</summary>'+([...totals].sort((a,b)=>b[1]-a[1]).map(([name,n])=>'<div>'+esc(name)+'<b>× '+n+'</b></div>').join('')||'<p>No items</p>')+'</details>'
 const summary=board.querySelector('summary')
 summary.onclick=()=>openTotals=!summary.parentNode.open
 board.querySelectorAll('[data-order]').forEach(x=>x.onclick=()=>details(rows.find(o=>o.id===x.dataset.order)))
 if(!rows.length)board.querySelector('.kNext').onclick=()=>{if(next)return selectDay(next);query=roomFilter=klass.value='';slot=-1;draw()}
 }
 function show(){
 const a=s.orders.filter(o=>o.day===d&&(slot===-1||slot===o.b)&&active(o)).reverse(),mode=s.delivery[d+'-'+b],q=query.toLowerCase().replace('#','')
 const visible=a.filter(o=>!roomFilter||grades(o).room===roomFilter).filter(o=>[o.id,grades(o).name,grades(o).code,grades(o).room,describe(o)].join(' ').toLowerCase().includes(q))
 const finished=a.filter(o=>['Delivered','Collected'].includes(o.status)).length
 const group=name=>visible.filter(o=>stage(o)===name)
 const pendingStat=main.querySelector('.pendingcolor')
 if(pendingStat){
 pendingStat.style.cursor='pointer';pendingStat.title='View pending orders'
 pendingStat.onclick=()=>{chooseStage(0);board.scrollIntoView()}
 const rr=main.querySelector('.queuecolor')
 if(rr)rr.onclick=()=>{chooseStage(2);board.querySelector('.kReady')?.scrollIntoView()}
 }
 all('.stats-grid .stat-label').forEach((el,i)=>set(el,[dashboard&&slot===-1&&d===s.day?'Today’s orders':'Selected orders',d>s.day?'Scheduled':'Pending',mode?'Ready for Dispatch':'Ready for Pickup'][i]))
 all('.stats-grid .stat-value').forEach((el,i)=>set(el,[a.length,...['In Queue','Ready'].map(n=>a.filter(o=>stage(o)===n).length)][i]))
 all('.stats-grid .stat-info').forEach((el,i)=>{
 if(i===0){el.innerHTML='<a style="text-decoration:underline" href="kitchenhistory.html?day='+d+'&slot='+slot+managerSuffix+'">'+finished+' completed ↗</a>'}
 else set(el,i===1?'Awaiting preparation':slot===-1?'All Breaks':'Service at '+s.breaks[b].service)
 })
  board.replaceChildren(...Array.from(original.cloneNode(true).childNodes))
 if(search)search.value=query
 controls.forEach((button,i)=>{button.classList.toggle('btn-primary',slot===i-1);button.classList.toggle('btn-outline',slot!==i-1);button.setAttribute('aria-pressed',slot===i-1)})
 printBtn.disabled=!visible.some(o=>!Ops.historyGroup(o))
 if(upcoming)return scheduled(group('Scheduled'),q)
 if(!dashboard)return current(group)
 const scope=JSON.stringify([d,slot,roomFilter,q,s.delivery,s.permissions.prepare])
 if(scope!==prepScope){prepSelection.forEach(set=>set.clear());prepMode.fill(false);prepScope=scope}
 board.querySelector('.dot.orange')?.closest('.column-header')?.insertAdjacentHTML('beforeend','<button class="action-link" id="readyBatch">✓ Mark All Ready</button>')
 const bulk=$('#readyBatch')
 if(bulk)bulk.disabled=!group('Preparing').length||!s.permissions.prepare
 const queued=group('In Queue'),pending=group('Scheduled')
 batch=queued
 const waiting=upcoming
 const left=waiting?pending:queued
 const setCount=(color,n)=>{
 const badge=main.querySelector('.column-title .dot.'+color)?.parentElement.querySelector('.count-badge')
 if(badge)set(badge,n)
 }
 setCount('yellow',left.length);setCount('orange',group('Preparing').length);setCount('green',group('Ready').length)
 const link=board.querySelector('a.action-link')
 if(link){
 if(waiting)link.style.display='none'
 else{link.textContent='▶ Start Preparing All';link.setAttribute('aria-disabled',!queued.length||!s.permissions.prepare)}
 }
 if(waiting){
 const label=board.querySelector('.dot.yellow').parentElement
 for(const node of label.childNodes)if(node.nodeType===3&&node.textContent.trim())set(node,'Scheduled Orders ')
 }
 const populate=(selector,records,render)=>{
 const templates=[...board.querySelectorAll(selector)]
 if(!templates.length)return
 const first=templates[0],marker=document.createComment('orders')
 first.before(marker);templates.forEach(t=>t.remove())
 if(!records.length){
 const empty=document.createElement('p');empty.className='td-empty';set(empty,query?'No matching orders':'No orders in this stage');marker.before(empty)
 }
 for(const o of records){
 const card=first.cloneNode(true)
 card.dataset.order=o.id
 render(card,x=>card.querySelector(x),o,grades(o),s.breaks[o.b])
 marker.before(card)
 }
 }
 const pagination=board.querySelector('.pagination-container'),limit=6
 number=Math.min(number,Math.max(1,Math.ceil(left.length/limit)))
 const start=(number-1)*limit
 if(pagination){
 set(pagination.querySelector('.showing-range'),(left.length?start+1:0)+'–'+Math.min(start+limit,left.length))
 set(pagination.querySelector('.count-text'),left.length)
 const current=pagination.querySelector('.page-numbers')
 if(current){set(current,number);current.classList.add('active')}
 const prev=pagination.querySelector('.prev-btn'),next=pagination.querySelector('.next-btn')
 if(prev){prev.disabled=number===1;handle(prev,()=>{number--;show();board.scrollIntoView()})}
 if(next){next.disabled=start+limit>=left.length;handle(next,()=>{number++;show();board.scrollIntoView()})}
 }
 populate('.queue-card',pagination?left.slice(start,start+limit):left,(card,q,o,c,br)=>{
 set(q('.order-id-badge'),'#'+o.id);set(q('b'),clock(br.service))
 if(s.delivery[d+'-'+o.b])set(q('.pickup-time-label span'),'Delivery Time')
 set(q('h4'),c.name);set(q('.student-info p'),'Grade '+c.room+' · '+br.name)
 const n=o.lines.reduce((v,l,i)=>i===o.refundLine?v:v+l.q,0)
 const count=q('.item-count')
 if(count){const icon=count.firstElementChild;set(count,' '+n+(n===1?' Item':' Items'));if(icon)count.prepend(icon)}
 const view=q('.view-details-btn')
 handle(view,()=>details(o))
 if(view)view.ariaLabel='View details for '+c.name+' · '+o.id
 const detailNote=[blockedNotice(o),o.note,o.issue&&!o.verdict?'Issue reported':''].filter(Boolean).join(' · ')
 if(detailNote)q('.student-info').insertAdjacentHTML('beforeend','<p class="kWarning">'+esc(detailNote)+'</p>')
 })
 populate('.preparing-card',group('Preparing'),(card,q,o,c,br)=>{
 
 set(q('.prep-order-id'),'#'+o.id)
 const time=q('.time-left'),icon=time?.firstElementChild
 set(time,' '+br.name+' · '+clock(br.service))
 if(icon)time.prepend(icon)
 set(q('.prep-student'),c.name);set(q('.prep-items'),describe(o))
 handle(q('.btn-ready'),()=>processOrder('ready',o.id))
 const who=q('.prep-student');who.tabIndex=0;who.role='button';who.ariaLabel='View details for '+c.name
 who.onclick=e=>{e.stopPropagation();details(o)};who.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();details(o)}}
 if(blockedNotice(o)||o.note||o.issue&&!o.verdict)q('.prep-items').insertAdjacentHTML('afterend','<p class="kWarning">'+esc(blockedNotice(o)||o.note||'Issue reported')+'</p>')
 card.style.cursor='pointer';card.onclick=()=>details(o)
 })
 populate('.ready-card',group('Ready').filter(o=>!s.delivery[d+'-'+o.b]),(card,q,o,c,br)=>{
 const label=q('h5'),id=document.createElement('span')
 set(label,c.name+' ');set(id,'#'+o.id);label.append(id)
 const at=s.log.findLast(l=>l.id===o.id&&l.kind==='Ready')?.at.slice(-5)
 const delivery=s.delivery[d+'-'+o.b]
 set(q('.ready-info p'),(at?'Ready since '+clock(at):'Ready')+' • '+(delivery?'Class '+c.room:br.name))
 const info=q('.ready-info');info.style.cursor='pointer';info.onclick=()=>details(o)
 info.tabIndex=0;info.role='button';info.ariaLabel='View details for '+c.name
 info.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();details(o)}}
 if(blockedNotice(o))info.insertAdjacentHTML('beforeend','<strong class="kWarning">'+esc(blockedNotice(o))+'</strong>')
 const check=q('.check-btn')
 check.role='button';check.tabIndex=0;check.ariaLabel=(delivery?'Open class dispatch for ':'Confirm pickup for ')+c.name
 check.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();check.click()}}
 check.textContent='Confirm Pickup'
 handle(check,()=>details(o))
 })
 if(page==='kitchenunderprocess'){
 const groups=[...board.querySelectorAll('.orders-innerbox')]
 if(groups.length){
 const cards=[...board.querySelectorAll('.preparing-card')]
 groups.slice(1).forEach(x=>x.remove())
 for(let i=3;i<cards.length;i+=3){
 const line=groups[0].cloneNode(false)
 line.append(...cards.slice(i,i+3));groups[0].parentElement.append(line)
 }
 }
 }
 const readyTitle=main.querySelector('.dot.green')?.parentElement
 if(readyTitle){
 const deliveryOnly=group('Ready').length?group('Ready').every(o=>s.delivery[d+'-'+o.b]):mode
 for(const node of readyTitle.childNodes)if(node.nodeType===3&&node.textContent.trim())set(node,deliveryOnly?'Ready for Dispatch ':'Ready for Pickup ')
 }
 if(dashboard){
 const right=board.querySelector('.right-column')
 const second=right.querySelector('.dot.green').closest('.column-header')
 const prep=document.createElement('section'),ready=document.createElement('section')
 prep.className='kPreparing';ready.className='kReady'
 while(right.firstChild!==second)prep.append(right.firstChild)
 ready.append(...right.childNodes);right.append(prep,ready);classes624(ready,visible);urgent()
 prepControls(board.querySelector('.queue-column'),queued,false)
 prepControls(prep,group('Preparing'),true)
 // Keep the controls and pagination outside each independently scrolling stage.
 for(const [host,selector,key,label] of [
  [board.querySelector('.queue-column'),'.queue-card','queue','Orders in queue'],
  [prep,'.Preparingflex','prep','Preparing'],
  [ready,'.ready-card,.bag624','ready','Ready orders']
 ]){
  host.classList.add('stage630')
  const cards=[...host.children].filter(node=>node.matches(selector))
  if(!cards.length)continue
  const list=document.createElement('div')
  list.className='kScroll628 '+key+'628'
  list.setAttribute('aria-label',label)
  cards[0].before(list);list.append(...cards)
 }
 stages.replaceChildren()
 ;['In Queue','Preparing','Ready'].forEach((name,i)=>{
 const tab=document.createElement('button');tab.textContent=name+' '+group(name).length;tab.onclick=()=>chooseStage(i);stages.append(tab)
 })
 const chosen=Number(board.dataset.stage||params.get('stage')||0)
 if(q&&visible.length&&!group(['In Queue','Preparing','Ready'][chosen]).length)focusStage(visible[0])
 else chooseStage(chosen)
 }
 }
 function showNav(){
 all('.knav a, .nav-item a[href*="kitchenorderqueue.html"], .nav-item a[href*="kitchendashboard.html"], .nav-item a[href*="kitchenpending.html"], .nav-item a[href*="kitchenhistory.html"]').forEach(a=>{if(a.id==='tdSupportNav'||a.href.includes('help=1'))return;a.href=a.href.split('?')[0]+'?slot='+slot+managerSuffix
 if(a.closest('.knav')){
 const url=new URL(a.href)
 if(roomFilter)url.searchParams.set('class',roomFilter)
 if(query)url.searchParams.set('q',query)
 a.href=url.href
 }
 })
 }
 function draw(){
 txt('.date-time .time',s.time);txt('.date-time .date',dayName(s.day))
 $('#kNotice').classList.toggle('hasUpdates',(localStorage['cm630badge:'+actor.code]!=='off')&&s.orders.some(r=>(r.issue&&!r.verdict)||(r.kitchenChange&&!r.acknowledged)||r.newOrder&&!r.seen&&!sessionStorage['seen'+r.id]))
 modeHeader();const orders=rows(),mode=s.delivery[d+'-'+b],br=s.breaks[b]
 if(!upcoming)$('#workDate').innerHTML='<b>'+dayName(d)+'</b>'
 tools.innerHTML=''
 if(d===s.day&&!upcoming){
 const sent=s.orders.filter(o=>Rules641.inScope(s,o)&&o.day===d&&o.status==='Dispatched'&&(slot===-1||slot===o.b)&&(!roomFilter||roomFilter===(o.room||grades(o).room)))
 if(sent.length){
   const bags=new Map()
   for(const o of sent){
     const label=(o.room||grades(o).room)+' · '+s.breaks[o.b].name+' · Batch '+(o.dispatchBatch||1)
     if(!bags.has(label))bags.set(label,[])
     bags.get(label).push(o)
   }
   const section=document.createElement('details')
   section.className='sent627'
   section.open=tools.dataset.folded!=='yes'
   section.ontoggle=()=>{if(section.isConnected)tools.dataset.folded=section.open?'no':'yes'}
   section.innerHTML='<summary>Dispatched Classrooms <b>'+bags.size+'</b></summary><div class="kScroll628 dispatched628" aria-label="Dispatched classrooms">'+[...bags].map(([label,batch])=>{
     const o=batch[0],time=batch.map(r=>r.dispatchedAt).filter(Boolean).sort()[0],issues=batch.filter(r=>r.exception&&r.exception!=='Delivered').length
     return '<article class="sent626"><span><strong>Grade '+esc(label)+'</strong><small>'+batch.length+' order'+(batch.length===1?'':'s')+(time?' · Dispatched at '+esc(time.slice(-5)):'')+(o.dispatchedBy?' · '+esc(o.dispatchedBy):'')+(issues?' · '+issues+' flagged':'')+'</small></span><em>Awaiting confirmation</em>'+btn('Review','review:'+o.id)+'</article>'
   }).join('')+'</div>'
   tools.append(section)
   confirmBags71(section,[...bags.values()])
 }
 }

 showNav()
  show()
 }
 $('.tksbox')?.remove()
 const incoming=!new URLSearchParams(location.search).has('help')&&new URLSearchParams(location.search).get('order')
 if(incoming){query=incoming;const o=s.orders.find(r=>r.id===incoming&&r.day===d);if(o)details(o)}
 draw()
 const openPrep=()=>{if(/^#prep(?:%20| )list$/i.test(location.hash)&&!$('dialog.prep5'))preparation()}
 openPrep();life652.on(window,'hashchange',openPrep)
 life652.on(window,'kitchenChange',()=>{s=read();draw()})
 life652.on(window,'T641saved',()=>{s=read();draw()})
 main.addEventListener('click',e=>{
 const [cmd,id]=(e.target.closest('[data-op]')?.dataset.op||'').split(':')
 if(cmd)processOrder(cmd,id)
 })
 function processOrder(cmd,id,ids){
 const o=s.orders.find(x=>x.id===id)
 if(cmd==='ack')return config(x=>x.orders.find(r=>r.id===id).acknowledged=true,'Kitchen acknowledged '+id)
 if(cmd==='prep')return preparation()
 if(cmd==='labels603')return kTools('labels',{day:d,slot,ids:s.orders.filter(r=>r.day===d&&(slot<0||r.b===slot)&&(!roomFilter||grades(r).room===roomFilter)&&[r.id,grades(r).name,grades(r).room,grades(r).code,describe(r)].join(' ').toLowerCase().includes(query.toLowerCase().replace('#',''))).map(r=>r.id)})
 
 if(cmd==='review')return kTools('dispatch',{id})
 
 if(cmd==='clear'){query='';historyReset();return draw()}
 if(cmd==='dismiss'){sessionStorage['seen'+id]='1';return draw()}
 if(cmd==='find'){
 if(o.day!==d||!dashboard){nav652.href=(o.day>s.day?'kitchenpending':'kitchendashboard')+'.html?order='+o.id+'&day='+o.day+'&slot='+o.b+managerSuffix;return}
 slot=b=o.b;number=1;query=id;roomFilter=klass.value='';draw();details(o);return
 }
  if(cmd==='dispatch')return mutate({type:'dispatch',room:id,b,employee:actor.code})
 if(cmd==='deliver'){
 const exceptions={}
 rows().filter(o=>grades(o).room===id&&o.status==='Dispatched').forEach(o=>exceptions[o.id]=$('#ex'+o.id).value)
 if(confirm('Confirm class distribution for '+id+'?'))mutate({type:'deliver',room:id,exceptions,b})
 return
 }
 try{
 const copy=structuredClone(s)
 {
 if(!s.permissions[cmd==='collect'?'collect':'prepare'])throw Error('Permission disabled.')
 if(cmd==='startall'||cmd==='startselected'){
 ids??=batch.map(r=>r.id)
 for(const ref of ids){
  const order=s.orders.find(r=>r.id===ref)
  if(!order||!Rules641.inScope(s,order)||order.day!==s.day||stage(order)!=='In Queue')throw Error('Review the selected orders.')
  TDC.act(copy,{type:'prepare',id:ref})
 }
 }else{
 let code
 if(cmd==='collect'){
 if(s.time<s.breaks[o.b].service)throw Error('Pickup opens at '+clock(s.breaks[o.b].service)+'. The meal remains ready.')
 code=prompt('Verify student ID for '+grades(o).name)
 if(code===null)return
 if(code!==grades(o).code)throw Error('Student ID does not match.')
 if(!confirm('Hand over '+describe(o)+'?'))return
 }
 TDC.act(copy,{type:cmd,id,student:code})
 }
 }
 copy.audit.push(s.day+' '+s.time+' · '+actor.code+' · '+cmd+' · '+(ids?ids.join(', '):id))
 write(copy,false);draw()
 }catch(err){notice635(err.message)}
 }
 function historyReset(){window.history.replaceState(null,'',location.pathname+'?slot='+slot+managerSuffix)}
}
function school(){
 const a=today(),paid=a.filter(o=>['Paid','Queued','Preparing','Ready','Collected','Delivered','Dispatched','Review','Absent','Missing'].includes(o.status))
 const numbers=[cash(paid.reduce((n,o)=>n+o.total-(o.refund||0)-(o.fee??s.breaks[o.b].fee),0)),a.filter(o=>stageLabel(o)==='In Queue').length,a.filter(o=>stageLabel(o)==='Preparing').length]
 const popular=s.menu.map((m,i)=>({i,...m,n:paid.reduce((v,o)=>v+o.lines.filter((l,j)=>l.i===i&&j!==o.refundLine).reduce((u,l)=>u+l.q,0),0)})).sort((a,b)=>b.n-a.n)
 all('.item-name').forEach((x,i)=>{const m=popular[i];if(!m)return
 set(x,m.n?m.name:'—');set(all('.item-stats')[i],m.n+' sold today');set(all('.item-price')[i],m.n?cash(m.price):'—')
 if(all('.item-img')[i])all('.item-img')[i].src=img(m.i)})
 txt('.panel-subtitle','Food sales over the last 7 days')
 const days=Array.from({length:7},(_,i)=>new Date(Date.parse(s.day)+(i-6)*86400000).toISOString().slice(0,10))
 const sales=days.map(d=>s.orders.filter(o=>o.day===d&&['Paid','Queued','Preparing','Ready','Collected','Delivered','Dispatched','Review','Absent','Missing'].includes(o.status)).reduce((v,o)=>v+o.total-(o.refund||0)-(o.fee??s.breaks[o.b].fee),0))
 function bars(){all('.chart-bar-wrapper').forEach((x,i)=>{
 const bar=x.querySelector('.chart-bar');bar.style.height=100*sales[i]/Math.max(...sales,1)+'%';bar.classList.toggle('active',i===6);bar.title=cash(sales[i])
 set(x.querySelector('.chart-label'),days[i].slice(5));x.querySelector('.tooltip')?.remove()})}
 bars();setTimeout(bars,500)
 const paint=()=>all('.stat-value').forEach((x,i)=>set(x,numbers[i]))
 paint();setTimeout(paint,2000)
 if($('tbody'))$('tbody').innerHTML=a.slice(0,8).map(o=>'<tr><td class="order-id">#'+o.id+'</td><td>'+s.students[o.child].name+' · '+s.students[o.child].room+'</td><td><span class="status-badge">'+o.status+'</span></td><td>'+(o.collected?.slice(11)||s.breaks[o.b].service)+'</td><td>'+cash(o.total)+'</td></tr>').join('')
}
function orderUpdates641(){
 $('#orderUpdates641')?.remove()
 if(/^(parentsdashboard|studentdashboard|parentsorderhistory|studentorderhistory|adminpaneldashboard)$/.test(page)){
  const role=page==='adminpaneldashboard'?'TDC':student?'Student':'Parent'
  const notices=Rules641.alerts(s,{role,school:s.school,...(role==='TDC'?{}:{child:s.active})})
  if(notices.length){
   const box=document.createElement('details');box.className='tdnote';box.id='orderUpdates641'
   box.innerHTML='<summary style="cursor:pointer"><b>Order updates ('+notices.length+')</b> · '+esc(notices[0].text)+'</summary><div style="max-height:230px;overflow:auto">'+notices.map(n=>'<p>'+esc(n.at+' · '+n.text)+'</p>').join('')+'</div>'
   const target=$('.qmLayout')||$('main [data-tab=calendar]')?.parentElement||$('main .stats-grid,main .charts-grid,main .dashboard-content,main h2')
   if(target&&target!==$('main'))target.before(box);else $('main')?.append(box)
  }
 }
}
function run(){
 queueMicrotask(orderUpdates641)
 if(page==='schoolmanageruser'||page==='schoolmanagerdashboard'){
 const holder=document.querySelector('.stats-grid,main .data-table,main table')
 const list=document.createElement('div')
 for(const r of s.managerRequests||[])if(!r.decision){
 const row=document.createElement('div');row.className='tdnote';row.textContent='Canteen Manager request · '+r.name+' '
 for(const option of ['Approve','Decline']){
 const b=document.createElement('button');b.className='tdbtn';b.textContent=option
 b.onclick=()=>{try{const next=structuredClone(s);TDCStaff.schoolChange(next,'decide',{id:r.id,option});write(next)}catch(err){notice635(err.message)}}
 row.append(b)}
 list.append(row)}
 if(holder)holder.before(list)
 }

 if(integrations())return
 if(page==='demo'){
 for(const role of ['Canteen Manager','Kitchen Staff','School Manager']){
  const k='ops6:'+role
  if(sessionStorage[k]&&!s.staff.some(r=>r.code===sessionStorage[k]&&r.role===role&&!r.disabled&&!r.invitationPending))sessionStorage.removeItem(k)
 }
 handle($('#nextday'),()=>mutate({type:'nextDay'}));if(s.time!=='07:30'||s.offset)$('#simclock').parentElement.open=true
 const t=s.breaks.flatMap(b=>[b.cut,b.service]).sort().find(x=>x>s.time)
 txt('#simclock',s.day+' · '+s.time);txt('#simadvance',t?'Advance to '+t:'Day complete')
 handle($('#simadvance'),advance);handle($('#simreset'),()=>{if(confirm('Restore fictional orders and balances?')){localStorage.removeItem("tdc:support:1");Object.keys(localStorage).filter(k=>k.startsWith("tdc:account:1:")||k.startsWith("tdc.print.")).forEach(k=>localStorage.removeItem(k));localStorage.removeItem(key);Object.keys(sessionStorage).filter(k=>k.startsWith("ops6:")||/^(workday|workbreak|seenT[0-9]+)$/.test(k)).forEach(k=>sessionStorage.removeItem(k));sessionStorage.removeItem('tdc:break:2027-01-11');nav652.reload()}})
 }
 if($('.menu-card')&& (manager||$('.orderButton')))menu()
 if(page===prefix+'cart')cart()
 if(page===prefix+'thankyou'){
 const o=s.orders.find(x=>x.id===s.last)
 if(o)txt('.welcome-text p','#'+o.id+' · '+s.students[o.child].name+' · '+cash(o.total)+' · '+o.status+' · Cut-off '+s.breaks[o.b].cut)
 }
 if(page===prefix+'orderhistory'){familyHistory()}
 if(page.startsWith('kitchen')){kitchen()}
 if(page==='schoolmanagerdashboard'){school();configureSchool()
 $('.roleTitle')?.insertAdjacentHTML('afterend','<div class="tdOverview"><div><p>'+esc(s.school)+' · '+dayName(s.day)+'</p><strong>'+today().length+' orders today</strong></div><a href="schoolmanagerorderhistory.html">'+s.orders.filter(o=>o.issue&&!o.verdict).length+' open cases →</a></div>')}
 if(manager)all('.confirm-order').forEach(x=>x.remove())
}
life652.on(window,'pageshow',e=>{if(e.persisted&&JSON.stringify(s)!==localStorage.getItem(key))nav652.reload()})
life652.on(window,'storage',e=>{if(e.key!==key)return;if(!page.endsWith('menuorder')&&!document.body.classList.contains('quickDesktop')||!e.newValue)return nav652.reload();const fresh=read();if(page.startsWith("parent")&&JSON.stringify(familyIds(fresh))!==JSON.stringify(familyIds()))return nav652.reload();if(fresh.active===s.active&&JSON.stringify(fresh.plans)===JSON.stringify(s.plans)&&!new URLSearchParams(location.search).get('edit')){s=fresh;window.dispatchEvent(new Event('refreshmenu'))}else notice635('The selected child or saved orders changed in another tab. Reload before continuing.')})
const esc=v=>String(v??'').replace(/[&<>"']/g,m=>'&#'+m.charCodeAt(0)+';')
const btn=(text,cmd)=>'<button type="button" class="tdbtn" data-op="'+esc(cmd)+'">'+esc(text)+'</button>'
const box=html=>'<div class="tdrow">'+html+'</div>'
const opt=(v,t,sel)=>'<option value="'+esc(v)+'" '+(v===sel?'selected':'')+'>'+esc(t)+'</option>'
const dayName=d=>new Date(d+'T12:00:00Z').toLocaleDateString('en-GB',{weekday:'short',month:'short',day:'numeric',timeZone:'UTC'})
const picker=(id,items)=>'<select class="tdpick" id="'+id+'">'+items+'</select>'
const studentPick=(id='tdchild')=>student?esc(child().name):
 '<select class="tdpick" id="'+id+'" aria-label="Choose child">'+s.students.map((x,i)=>familyIds().includes(i)?opt(i,x.name,s.active):'').join('')+'</select>'
const scheduled=student?'studentpre-order.html':'parentpre-order.html'
const inactive=role=>!s.staff.some(x=>x.role===role&&!x.disabled)
const css=document.createElement('style')
css.textContent='.tdrow{display:flex;gap:10px;align-items:center;flex-wrap:wrap;padding:12px 0;line-height:1.5;font-size:14px}.tdbtn,.tdpick{font:inherit;font-size:14px;border:1px solid #ddceaf;border-radius:8px;padding:9px 13px;background:white;color:#342e20;cursor:pointer;max-width:100%}.tdbtn{background:#d3af58;color:#231f15;font-weight:600}.tdbtn:hover{background:#e7c97b}.tdpick:focus,.tdbtn:focus{outline:2px solid #856321}.tdnote{padding:12px 14px;background:#fff7e5;color:#604b19;border-radius:10px;margin:10px 0}.tdissue{color:#a63224;font-weight:bold}.tdscroll{overflow:auto;max-height:500px}.tdrow label{display:flex;gap:8px;align-items:center;flex-wrap:wrap}#weekly .tdrow{padding:12px 18px}#weekly .tdrow select{flex:1;min-width:130px}#weekly .schedule-card{display:block}.tdrow input{border:1px solid #ccc;padding:8px;border-radius:6px;max-width:100%}@media print{aside,header,.tdbtn,nav{display:none!important}.tdscroll{max-height:none}main{margin:0!important}}'
css.textContent+=`.pill5{display:inline-block;border-radius:7px;font-size:12px;line-height:1.45;padding:3px 7px;font-weight:600;text-transform:none;letter-spacing:normal;background:#eef0f2;color:#485360;white-space:normal}
.pill5.green{color:#166339;background:#e1f6e9}.pill5.red{color:#992627;background:#ffe7e5}.pill5.amber{color:#844803;background:#fff0cd}.pill5.blue{color:#165889;background:#e3f2ff}
.menu-card.unavailable img{opacity:.42;filter:grayscale(.4)}.menu-card.unavailable .btn-add-order{pointer-events:none;background:#eee!important;color:#555!important}
.orderDates{padding:15px 18px;background:#fffaf0;border:1px solid #e6d8b3;border-radius:14px;margin:16px 0;color:#453716}.orderDates>div{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px}.orderDates label{display:block;font-weight:650;font-size:14px}.orderDates select{display:block;margin:6px 0;width:100%!important;min-width:0!important;padding:10px;border-radius:9px;border:1px solid #bc9e47!important;background:white;font-weight:500;color:#222}.orderDates small{display:block;margin-top:6px}
#orderItems details{margin:12px 0;border:1px solid #ddd;border-radius:12px;overflow:hidden}#orderItems details.activeDate{border:2px solid #c5a345}#orderItems details.activeDate summary{background:#fff6dc}#orderItems details summary{padding:13px;cursor:pointer;font-size:15px}#orderItems summary b{float:right}#orderItems summary small{display:block;color:#715d27}#orderItems details .meal-card{margin:5px;border:0;border-radius:8px}#orderItems h4{font-size:13px;margin:10px;color:#795f23;font-weight:bold}
#calendar .calendar-container{overflow:auto}#calendar #calendarGrid{min-width:875px;grid-template-columns:repeat(7,minmax(0,1fr))}#calendar .calendar-day{overflow-wrap:anywhere;min-height:105px;padding:10px}#calendar .calendar-day.inWeek{background:#fffaf0;box-shadow:inset 0 3px #c8ac53}#calendar .calMeal{display:block;margin:4px 0;font-size:12px}#calendar .day-actions{display:block!important}#calendar button:disabled{opacity:.35}
dialog.prep5{margin:auto;padding:0;border:none;border-radius:16px;width:min(1060px,96vw);max-width:100vw;height:86vh;max-height:100dvh;overflow:hidden;color:#282828;background:white}dialog.prep5[open]{display:flex;flex-direction:column}dialog.prep5::backdrop{background:#0006}dialog.prep5.full{width:100vw;height:100dvh;border-radius:0}.prep5>div{padding:12px 22px}.prep5 .pane{overflow:auto;flex:1;padding-top:0}.prep5 table{width:100%;border-collapse:collapse;font-size:15px}.prep5 th,.prep5 td{padding:11px;text-align:left;border-bottom:1px solid #eee}.prep5 th{background:#f6f3e9;position:sticky;top:0}.prep5 summary{cursor:pointer;font-weight:bold;padding:14px 0}.prep5 [aria-pressed=false],.prep5 .quiet{background:white}.prep5 .tdrow{padding:5px 0}.prep5 h2{font-weight:bold;font-size:22px;margin-right:auto}.prep5 button{min-height:40px}.prep5 details{border-bottom:1px solid #ddd}#rejectModel .modal{height:auto!important;max-height:90vh;overflow:auto}#orderModal #openRejectModal{color:#a5322d;cursor:pointer}.tdrow .tdbtn:disabled{opacity:.5}
@media(max-width:600px){.orderDates>div{grid-template-columns:1fr}.prep5>div{padding:7px}.prep5 .tdbtn{padding:6px;font-size:12px}#orderItems summary b{float:none;display:block}}
`
if(page.startsWith('kitchen'))css.textContent+=`.knav{display:flex;gap:22px;border-bottom:1px solid #ddd;margin-bottom:20px;flex-wrap:wrap}.knav a,.knav button{padding:12px 4px;color:#555;font-weight:600;cursor:pointer;background:none;border:0;border-bottom:3px solid transparent;text-decoration:none}.knav [aria-current=page]{color:#222;border-color:#c9ab50}
main.content .filter-bar{display:flex;flex-wrap:wrap;align-items:center;gap:12px}main.content .filter-search{flex:1;min-width:200px}main.content .filter-search input{width:100%}main.content .filter-bar .tdbtn{background:white;color:#745718;border-color:#caaa53}#workDate{font-size:14px;color:#655b43}#readyBatch{cursor:pointer;background:none;border:0;color:#957321;font-size:14px;font-weight:600}#readyBatch:disabled{cursor:default;opacity:.5}.column-header:has(#readyBatch){gap:8px;flex-wrap:wrap}
.histResults{overflow:auto;background:white;border-radius:14px;padding:18px;margin-bottom:80px}.histResults table{width:100%;font-size:14px;border-collapse:collapse}.histResults :is(td,th){text-align:left;padding:14px 8px;border-bottom:1px solid #eee}.histResults th{background:#fff9eb}.histResults p{padding:10px 0}.histPop{width:min(92vw,500px);border:none;border-radius:14px;padding:24px;margin:auto;line-height:1.6}.histPop::backdrop{background:#0006}.histPop p{margin:8px 0}.histPop h2{font-size:22px;font-weight:700}.histPop hr{margin:16px 0}
`
document.head.append(css)
const state=o=>o.status==='Reserved'&&o.prep?o.prep:({Reserved:'Confirmed',Paid:'Confirmed',Queued:'In Queue',Preparing:'Processing',Collected:'Completed',Delivered:'Completed',Refunded:'Refunded'})[o.status]||o.status
function badge(label){
 const tone=/Confirmed|Ready/.test(label)?'green':/Saved/.test(label)?'amber':/Processing|Preparing|Queue|Dispatch/.test(label)?'blue':/Required|Sold|Cancelled|Missing|Insufficient/.test(label)?'red':'grey'
 return '<span class="pill5 '+tone+'">'+esc(label)+'</span>'
}
function disabledMeal(card,a,label){
 card.classList.toggle('unavailable',!!label)
 if(label){card.querySelector('p').innerHTML=badge(label);a.setAttribute('aria-disabled','true');a.tabIndex=-1;a.removeAttribute('href');set(a,label)}
}

const write=(data,reload=true)=>{
 if(localStorage.getItem(key)!==JSON.stringify(s))throw Error('Data changed in another tab. Reload this page.')
 localStorage.setItem(key,JSON.stringify(data));s=data;queueMicrotask(orderUpdates641);window.refreshBadge?.(s);if(reload)nav652.reload()
}
function mutate(action,reload=true){try{
 const next=Ops.apply(s,{...action,student})
 if(kitchenOperator)next.audit.push(s.day+' '+s.time+' · '+kitchenOperator+' · '+action.type+' · '+(action.ids?.join(', ')||action.id||action.room||''))
 write(next,reload);return true}catch(e){notice635(e.message);return false}}
function config(fn,reason){
 const copy=structuredClone(s);fn(copy);copy.audit.push(s.day+' '+s.time+' · '+(kitchenOperator?kitchenOperator+' · ':'')+reason);write(copy)
}
const review=o=>esc(o.verdict||o.issue||'')
const actionFor=o=>o.status==='Reserved'?btn('Cancel','cancel:'+o.id):Ops.paid(o)&&!o.issue?btn('Report issue','issue:'+o.id):review(o)
const fadeContent=el=>{if(el&&!matchMedia('(prefers-reduced-motion: reduce)').matches)el.animate([{opacity:.64},{opacity:1}],{duration:300,easing:'ease-out'})}
function plan(weekly,quick=false){
 const originalStyle=css.textContent
 const fromCalendar=new URLSearchParams(location.search).get('view')==='calendar'
 const view=fromCalendar?'&view=calendar':''

 css.textContent+='@media(min-width:1200px){.category-header:has(#quickWeek){display:flex!important;align-items:center;gap:10px;flex-wrap:nowrap!important}.dropmenubox:has(#quickWeek){display:grid!important;grid-template-columns:1.25fr 1.1fr 1fr 1.1fr;gap:5px!important;flex:1;min-width:0}.dropmenubox:has(#quickWeek) .form-group{width:100%!important;min-width:0;margin:0!important}.dropmenubox:has(#quickWeek) select{width:100%!important;min-width:0!important;font-size:13px!important;padding:12px 20px 12px 9px!important;background-position:right 5px center!important}}.menu-grid .menu-card{display:flex;flex-direction:column}.menu-grid .menu-card .price{margin-top:auto}.menu-grid .menu-card .btn-add-order{text-align:center}.meal-actions button svg{width:16px;height:16px;fill:currentColor}'
 const params=new URLSearchParams(location.search),menuPage=student?'studentmenuorder.html':'parentmenuorder.html'
 const weeks=[0,1,2],days=w=>Ops.schoolDays.slice(w*5,w*5+5),weekOf=d=>Math.floor(Ops.schoolDays.indexOf(d)/5)
 const weekLabel=w=>'Jan '+(11+w*7)+' – Jan '+(17+w*7)
 let w=weeks.includes(parseInt(params.get('week')))?+params.get('week'):location.hash==='#next'?1:weekOf(s.day)
 const id=()=>s.active+'-'+w,linesFor=()=>structuredClone(s.plans[id()]||[]).map(x=>({q:1,...x}))
 const url=(d='',b=0,edit='')=>menuPage+'?week='+w+'&day='+d+'&break='+b+'&edit='+edit
 const back=d=>scheduled+'?week='+w+'&day='+d+(weekly?'':view)
 function fee(entries){
  const subtotals=new Map()
  for(const {d,b,i,q=1} of entries){
   const group=d+'-'+b
   subtotals.set(group,(subtotals.get(group)||0)+q*s.menu[i].price)
  }
  return [...subtotals.values()].reduce((total,subtotal)=>total+TDC.serviceFee(subtotal),0)
 }
 const dates=days(w),focus=dates.includes(params.get('day'))?params.get('day'):dates.find(d=>d>=s.day)||dates[0]
 const labels=['Break 1 - Morning','Break 2 - Afternoon']
 const pics=['🌯','🌯','🍔','🧃','🍕','🍊','🥐','🌯','🍎','🥛','🥪','🍛','🍝','🌯','🥛','🍌','🥣','🍕','🥗','🍔','🌽','🍇','🥭','🥞','🥪']
 const picture=(el,i)=>{
 el.alt=s.menu[i].name
 el.src=s.menu[i].photo|| (!s.menu[i].noImage&&i<5&&i!==3?img(i):'data:image/svg+xml;charset=utf-8,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 90"><rect width="120" height="90" fill="#fcf8ef"/><text x="60" y="64" text-anchor="middle" font-size="55">' + (pics[i]||'🍽') + '</text></svg>'))
 }
 css.textContent+='.planbar{display:flex;gap:12px;align-items:center;flex-wrap:wrap;margin:0 0 22px;font-size:14px}.planbar strong{margin-right:auto}.planbar button,.meal-actions button,#orderItems button{cursor:pointer}.planbar button{padding:9px 14px;border-radius:8px;border:1px solid #dedede}.planbar .primary{background:#c9ae52;color:#191609;border:1px solid #c9ae52}.meal-actions button{background:none;border:none;font-size:19px;padding:6px}.meal-actions button:last-child{color:#b73524}#weekly .meal-icon-wrapper img{object-fit:cover;border-radius:50%;width:100%;height:100%}#weekly .meal-list[hidden]{display:none!important}#weekly .card-header h2{cursor:pointer}.summaryblock .meal-card{margin-bottom:8px}#orderItems button{padding:4px 10px;border:1px solid #ddd;border-radius:6px}.summaryblock .orderButton{cursor:pointer}.summaryblock .card .flex{display:flex;justify-content:space-between}.summaryblock .card .text-right{text-align:right}.summaryblock .card{padding:22px}.summaryblock .card .flex{margin-bottom:12px}.summaryblock #totalAmount{color:#a48526;font-weight:bold;font-size:21px}@media(max-width:700px){#weekly .card-header,#weekly .card-header-actions,#weekly .page-header{flex-wrap:wrap;gap:10px}#weekly .schedule-card{padding:16px}#weekly .meal-item{padding:10px;gap:8px}#weekly .meal-icon-wrapper{flex-shrink:0;width:36px;height:36px}#weekly .meal-actions{display:flex;gap:2px}#weekly .meal-name{font-size:15px}#weekly .tabs{display:flex;overflow:auto;gap:16px}#weekly .tab{white-space:nowrap}}'
 const modal=(title,html)=>{
 const el=document.createElement('dialog')
 el.className='tdmodal'
 el.innerHTML='<button type="button" style="float:right;font-size:22px" aria-label="Close">×</button><h2>'+title+'</h2><p>'+esc(child().name)+'</p>'+html
 document.body.append(el);el.querySelector('button').onclick=()=>el.close()
 el.onclose=()=>el.remove();el.showModal();return el
 }
 css.textContent+='.tdmodal{margin:auto;width:min(540px,94vw);max-height:86vh;overflow:auto;color:#292929;border:0;border-radius:18px;padding:26px;background:white;line-height:1.6;box-shadow:0 14px 60px #0002}.tdmodal::backdrop{background:#17171770}.tdmodal h2{font-size:23px;font-weight:700}.tdmodal section{padding:12px 0;border-bottom:1px solid #eee}.tdmodal label{display:block;padding:5px 0}.tdmodal button,summary{cursor:pointer}.tdmodal input{accent-color:#b58b23}.tdmodal select{padding:9px;border:1px solid #ddd;border-radius:8px}.tdmodal .tdbtn{margin:12px 6px 0 0}.tdmodal button:disabled{opacity:.45}.tdmodal small{display:block;color:#745c23}.tdmodal .tdissue{font-size:14px}.tdmodal footer{position:static!important}.card-header-actions{flex-wrap:wrap}#orderItems summary{padding:9px 0;font-weight:600;font-size:14px}'
 const cost=a=>sum(a)+fee(a)
 const problems=l=>Ops.blocked(s,s.active,l.i)?'Restricted for this student':!Ops.open(s,l.d,l.b)?'Closed':Ops.left(s,l.d,l.b,l.i)<l.q?'Insufficient stock':''
 const byDate=a=>[...new Set(a.map(l=>l.d))].sort()
 const detail=a=>a.map(l=>'<div>'+s.breaks[l.b].name+' · '+l.q+' × '+esc(s.menu[l.i].name)+' <span class="tdissue">'+problems(l)+'</span></div>').join('')
 function checkout(a,finish,method,note=''){
 if(!a.length)return notice635('Add a meal first.')
 const dates=byDate(a)
 const el=modal('Review & Pay',dates.map(d=>{
 const rows=a.filter(l=>l.d===d)
 return '<section><label><input type="checkbox" checked value="'+d+'"> <b>'+dayName(d)+' · '+cash(cost(rows))+'</b></label>'+detail(rows)+'<small>Includes '+cash(fee(rows))+' in service fees</small></section>'
 }).join('')+'<section id="amount"></section><p class="tdissue" role="alert"></p><small>Demo only. Funds are reserved now and charged at each break’s cut-off.</small>'+btn('Pay by Wallet','wallet')+btn('Pay by Card','card'))
 el.classList.add('pay627')
 if(method){
  for(const elButton of el.querySelectorAll('.tdbtn')){
   if(elButton.dataset.op!==method)elButton.remove()
   else elButton.textContent=method==='card'?'Confirm card payment':'Confirm wallet payment'
  }
  const check=el.querySelector('input')
  check.hidden=true
  el.querySelector('h2').textContent=method==='card'?'Review card payment':'Review wallet payment'
  el.querySelector('#amount').insertAdjacentHTML('beforebegin','<label>Order note (optional)<textarea rows="2" maxlength="250" style="display:block;width:100%;border:1px solid #dedede;padding:8px"></textarea></label>')
 }
 if(method)el.querySelector('textarea').value=note
 const picker=cardPicker(method==='card'?'Payment card':method==='wallet'?'Top-up card':'Card for card payments or top-ups')
 const selected=picker.querySelector('select')
 el.querySelector('[role=alert]').before(picker)
 function refresh(){
 const picked=a.filter(l=>el.querySelector('input[value="'+l.d+'"]').checked)
 const balance=TDC.available(s,s.active),short=cost(picked)-balance
 const price=(title,value)=>'<div><span>'+title+'</span><strong>'+cash(value)+'</strong></div>'
 el.querySelector('#amount').innerHTML=price('Subtotal',sum(picked))+price('Service fee',fee(picked))+price('Order total',cost(picked))+(method==='card'?'':price('Wallet available',balance))
 let error=''
 for(const button of el.querySelectorAll('.tdbtn[data-op]')){
 const action={type:'confirm',entries:picked,student,method:button.dataset.op}
 button.disabled=false
 try{Ops.apply(s,action)}catch(e){button.disabled=true;error=e.message}
 button.onclick=()=>finish({...action,card:action.method==='card'?selected.value:undefined,note:el.querySelector('textarea')?.value})
 }
 const warning=el.querySelector('[role=alert]')
 const walletButton=el.querySelector('[data-op=wallet]')
 if(walletButton)walletButton.hidden=error.includes('Insufficient available balance')
 set(warning,error)
 picker.hidden=method==='wallet'
 picker.style.display=picker.hidden?'none':'block'
 if(error.includes('Insufficient available balance')){
 warning.innerHTML='<div>Wallet shortfall <strong>'+cash(short)+'</strong></div>'
 const more=document.createElement('button');more.className='tdbtn';more.textContent='Top Up'
 more.onclick=()=>fundShortfall(cost(picked),selected.value,()=>{
  refresh()
  if(quick)window.dispatchEvent(new Event('balancechange'))
  else txt('.balance-pill span:last-child',cash(TDC.available(s,s.active)))
 })
 if(mayFund())warning.append(' ',more)
 if(method==='wallet'){
 const card=document.createElement('button');card.className='tdbtn';card.textContent='Pay by Card'
 card.classList.add('alt627');card.onclick=()=>{el.close();checkout(a,finish,'card',el.querySelector('textarea').value)};warning.append(card)
 }
 }
 }
 el.onchange=e=>{if(e.target.matches("input[type=checkbox]"))refresh()};refresh()
 }
 if(quick)return quickMeals({model:()=>s,write,student,prefix,esc,cash,checkout,modal,picture,dayName,scheduled})
 function storeDays(model,dates,a){
 for(const j of weeks){
 const key=model.active+'-'+j
 model.plans[key]=[...(model.plans[key]||[]).filter(l=>!dates.includes(l.d)),...a.filter(l=>weekOf(l.d)===j&&dates.includes(l.d))]
 }
 }
 function pay(action,changed=[],allLines=[],done=()=>{}){
 try{
 const result=Ops.apply(s,action),paid=byDate(action.entries)
 storeDays(result,[...new Set([...changed,...paid])],allLines.filter(l=>!paid.includes(l.d)))
 const ids=result.orders.slice(s.orders.length).map(o=>'#'+o.id)
 write(result,false);const destination=done()
 document.querySelector('dialog.pay627[open]')?.close()
 w=weekOf(paid[0])
 paymentReceipt627(cost(action.entries),action.method,ids,()=>{nav652.href=destination||back(paid[0])})
 }catch(e){notice635(e.message)}
 }
 if(weekly){
 const originals=[$('#weekly'),$('#calendar')].map(el=>el.cloneNode(true))
 function switchChild(e){
 const model=structuredClone(s);model.active=+e.target.value
 try{write(model,false)}catch(error){e.target.value=s.active;return notice635(error.message)}
 const cal=calendar.classList.contains('active'),pos=scrollY
 css.textContent=originalStyle
 for(const el of originals)$('#'+el.id).replaceWith(el)
 plan(true)
 if(cal!==fromCalendar)$('.maintabs [data-tab="'+(cal?'calendar':'weekly')+'"]').click()
 scrollTo({top:pos,behavior:'instant'})
 fadeContent(cal?$('#calendar'):$('#weekly'))
 $(cal?'#calChild':'#tdchild')?.focus({preventScroll:true})
 }
 const entries=linesFor(),orders=s.orders.filter(o=>Rules641.inScope(s,o)&&o.child===s.active&&dates.includes(o.day)&&!['Cancelled','Refunded'].includes(o.status))
 const list=[...entries,...orders.flatMap(o=>o.lines.map(l=>({...l,d:o.day,b:o.b,o})))]
 const send=a=>{if(mutate(a,false))nav652.href=back(a.d||focus)}
 const saveEntries=(a,d)=>send({type:'draft',key:id(),entries:a,d})
 const test={type:'confirm',entries,key:id(),student}
 let reason=''
 if(entries.length)try{Ops.apply(s,{...test,method:'card'})}catch(e){reason=e.message}
 txt('#weekly h1',(w===weekOf(s.day)?'This Week’s':w===weekOf(s.day)+1?'Next Week’s':'Weekly')+' Meal Schedule')
 txt('#weekly .page-title p',weekLabel(w)+' · '+child().name)
 const calendar=$('#calendar'),gridCal=$('#calendarGrid')
 let month=0
 const statusOf=l=>l.o?state(l.o):problems(l)?'Action Required':'Saved for Later'
 const qty=rows=>rows.reduce((v,l)=>v+(l.q||1),0)
 const total=rows=>cost(rows.filter(l=>!l.o))+[...new Set(rows.map(l=>l.o).filter(Boolean))].reduce((v,o)=>v+o.total-(o.refund||0),0)
 const tones=rows=>[...new Set(rows.map(statusOf))]
 const mealUrl=(date,b,id='')=>menuPage+'?week='+weekOf(date)+'&day='+date+'&break='+b+'&edit='+id+'&view=calendar'
 function openMeals(date,rows){
 const saved=rows.filter(l=>!l.o),j=weekOf(date)
 const el=modal(new Date(date+'T12:00:00Z').toLocaleDateString('en-GB',{weekday:'long',month:'long',day:'numeric',timeZone:'UTC'}),'')
 el.classList.add('dayMeals')
 const remove=l=>{
 if(l.o && l.o.lines.every(x=>x.i===l.i))return confirm637([l.o],()=>{
  if(mutate({type:'cancel',id:l.o.id},false))nav652.href=scheduled+'?week='+j+'&day='+date+'&view=calendar'
 })
 if(!confirm('Remove '+s.menu[l.i].name+' from '+dayName(date)+'?'))return
 const key=s.active+'-'+j
 let action
 if(l.o){
 const rest=l.o.lines.filter(x=>x.i!==l.i).map(x=>({...x,d:date,b:l.b}))
 action={type:'replace',id:l.o.id,entries:rest,d:date}
 }else action={type:'draft',key,entries:s.plans[key].filter(x=>x!==l)}
 if(mutate(action,false))nav652.href=scheduled+'?week='+j+'&day='+date+'&view=calendar'
 }
 labels.forEach((label,b)=>{
 const group=rows.filter(l=>l.b===b)
 if(!group.length)return
 const part=document.createElement('details');part.open=true
 part.innerHTML='<summary>'+label+'</summary>'
 for(const l of group){
 const name=s.menu[l.i].name,canEdit=Ops.open(s,date,b)&&(!l.o||l.o.status==='Reserved')
 const line=document.createElement('div');line.className='dayMeal'
 line.innerHTML='<div><strong>'+l.q+' × '+esc(name)+'</strong>'+badge(statusOf(l))+'</div><b>'+cash(l.q*(l.price??s.menu[l.i].price))+'</b>'
 const controls=document.createElement('div')
 if(canEdit)controls.innerHTML='<a href="'+mealUrl(date,b,l.o?.id)+'" aria-label="Edit '+esc(name)+'">Edit</a>'
 if(canEdit||!l.o){
 const del=document.createElement('button');del.textContent='Remove';del.ariaLabel='Remove '+name;del.onclick=()=>remove(l);controls.append(del)
 }
 if(controls.childElementCount)line.append(controls)
 part.append(line)
 }
 el.append(part)
 })
 const actions=document.createElement('div');actions.className='dayPay'
 actions.innerHTML='<b>Day total · '+cash(total(rows))+'</b><small>Includes applicable fees</small>'
 if(Ops.open(s,date,1))actions.innerHTML+='<a class="tdbtn" href="'+mealUrl(date,Ops.open(s,date,0)?0:1)+'">+ Add Meal</a>'
 if(saved.length){
 const payBtn=document.createElement('button');payBtn.className='tdbtn';payBtn.textContent='Review & Pay · '+cash(cost(saved))
 payBtn.onclick=()=>checkout(saved,action=>pay(action,[],[],()=>scheduled+'?week='+j+'&day='+date+'&view=calendar'))
 actions.append(payBtn)
 }
 el.append(actions)
 }
 for(const [sel,icon,label] of [['#prevMonth','‹','Previous month'],['#nextMonth','›','Next month']]){
 set($(sel),icon);$(sel).ariaLabel=label
 }
 gridCal.classList.add('scheduleGrid')
 gridCal.querySelectorAll('.calendar-header').forEach((h,i)=>{
 const name=['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'][i]
 h.innerHTML='<span>'+name+'</span>';h.dataset.short=name.slice(0,3);h.dataset.tiny=name[0];h.ariaLabel=name
 })
 function paintMonth(){
 const first=new Date(Date.UTC(2027,month,1)),offset=(first.getUTCDay()+6)%7,last=new Date(Date.UTC(2027,month+1,0)).getUTCDate()
 txt('#calendar .current-month',first.toLocaleDateString('en-GB',{month:'long',year:'numeric',timeZone:'UTC'}))
 txt('#calendar h3',child().name+' · Meal Calendar')
 gridCal.querySelectorAll('.calendar-day').forEach(x=>x.remove())
 const empty=()=>gridCal.insertAdjacentHTML('beforeend','<div class="calendar-day empty-day"></div>')
 for(let n=0;n<offset;n++)empty()
 for(let n=1;n<=last;n++){
 const date=new Date(Date.UTC(2027,month,n)).toISOString().slice(0,10),j=weekOf(date)
 const saved=(s.plans[s.active+'-'+j]||[]).filter(l=>l.d===date)
 const placed=s.orders.filter(o=>o.day===date&&o.child===s.active&&!['Cancelled','Refunded'].includes(o.status)).flatMap(o=>o.lines.map(l=>({...l,o,b:o.b,d:date})))
 const rows=[...saved,...placed].sort((x,y)=>x.b-y.b)
 const enabled=rows.length||Ops.open(s,date,1),label=rows.length?'View Meals':'Add Meals'
 const cell=document.createElement(enabled?'button':'div')
 cell.className='calendar-day'+(dates.includes(date)?' inWeek':'')
 cell.innerHTML='<span class="dateNo '+(date===s.day?'today':'')+'">'+n+'</span>'
 if(enabled){
 cell.ariaLabel=label+' · '+dayName(date)+' · '+qty(rows)+(qty(rows)===1?' meal ':' meals ')+tones(rows).join(', ')
 cell.onclick=()=>{if(rows.length)openMeals(date,rows);else nav652.href=mealUrl(date,Ops.open(s,date,0)?0:1)}
 if(rows.length)cell.innerHTML+='<span class="calDesc">'+rows.slice(0,2).map(l=>'B'+(l.b+1)+' · '+l.q+' × '+esc(s.menu[l.i].name)).join('<br>')+(rows.length>2?'<br>+'+(rows.length-2)+' more':'')+'</span><span class="calDots">'+tones(rows).map(badge).join('')+'</span>'
 cell.innerHTML+='<span class="calAction">'+label+'</span><span class="calShort">'+(rows.length?qty(rows):'+')+'</span>'
 }
 gridCal.append(cell)
 }
 for(let n=(offset+last)%7;n&&n<7;n++)empty()
 }
 function switchSchedule(cal){
 for(const panel of [calendar,$('#weekly')]){
 const active=(panel===calendar)===cal
 panel.style.display=active?'block':'none';panel.classList.toggle('active',active)
 const tab=$('.maintabs [data-tab="'+panel.id+'"]')
 tab.classList.toggle('active',active);tab.setAttribute('aria-selected',active)
 }
 if(cal)paintMonth()
 if(location.protocol.startsWith('http')){
 const route=new URL(location.href)
 if(cal)route.searchParams.set('view','calendar');else route.searchParams.delete('view')
 if(!window.tdcSections?.selecting)window.history.replaceState(null,'',route)
 }
 }
 handle($('.maintabs [data-tab="calendar"]'),()=>switchSchedule(true))
 handle($('.maintabs [data-tab="weekly"]'),()=>switchSchedule(false))
 handle($('#prevMonth'),()=>{month--;paintMonth()});handle($('#nextMonth'),()=>{month++;paintMonth()})
 gridCal.insertAdjacentHTML('beforebegin','<p class="calHelp"><span class="compact">Tap + to add meals. Tap a meal count to view that day.</span><span class="wide">Choose a school day to add or review meals.</span></p><div class="planbar calKey">'+['Saved for Later','Confirmed','Action Required','Processing','Ready','Completed'].map(badge).join('')+'</div>')
 if(!student){
 calendar.querySelector('h3').after(Object.assign(document.createElement('div'),{className:'calChoose',innerHTML:studentPick('calChild')}))
 $('#calChild').ariaLabel='Choose child';$('#calChild').onchange=switchChild
 }
 switchSchedule(fromCalendar)
 $('#weekly .action-buttons a').href=url()
 handle($('#weekly .action-buttons button'),()=>csv([['Student','Day','Break','Item','Quantity','Status'],...list.map(l=>[child().name,l.d,labels[l.b],s.menu[l.i].name,l.q,l.o?.status||'Saved for Later'])]))
 all('#weekly .tabs .tab').forEach((t,j)=>{
 set(t,weekLabel(j));t.classList.toggle('active',w===j);t.tabIndex=0;t.role='button'
 t.onclick=()=>nav652.href=scheduled+'?week='+j
 t.onkeydown=e=>{if(e.key==='Enter')t.click()}
 })
 const bar=document.createElement('div');bar.className='planbar'
 $('#weekly .tabs').after(bar)
 bar.innerHTML=studentPick()+'<strong role="status">'+(entries.length?(reason?'<span class="tdissue">Action Required · '+esc(reason)+'</span>':'Saved for Later · '+cash(sum(entries)+fee(entries))+' · No funds or stock reserved'):orders.length?'Confirmed · '+orders.length+' orders':'No meals planned')+'</strong><button id="copyPlan">Copy This Week</button>'+(entries.length?'<button id="confirmPlan" class="primary">Review & Pay</button>':'')
 if($('#tdchild')){$('#tdchild').ariaLabel='Choose child';$('#tdchild').onchange=switchChild}
 handle($('#confirmPlan'),()=>checkout(entries,a=>pay(a)))
 function duplicate(source){
 const dayOnly=!!source,src=list.filter(l=>(!source||source===l.d)&&(!l.o||l.o.refundLine!==l.o.lines.indexOf(l)))
 if(!src.length)return notice635('There are no meals to copy.')
 const options=dayOnly?Ops.schoolDays.filter(v=>v!==source&&Ops.open(s,v,1)):weeks.filter(j=>j!==w&&days(j).some(v=>Ops.open(s,v,1)))
 if(!options.length)return notice635('No other open dates in the demo.')
 const def=options.find(v=>v>(source||w))??options[0]
 const el=modal(dayOnly?'Copy Day':'Copy This Week','<section>From <b>'+(source?dayName(source):weekLabel(w))+'</b> to '+(dayOnly?'<div style="max-height:130px;overflow:auto">'+options.map(v=>'<label><input type="checkbox" value="'+v+'" '+(v===def?'checked':'')+'> '+dayName(v)+'</label>').join('')+'</div>':'<select>'+options.map(v=>opt(v,weekLabel(v),def)).join('')+'</select>')+'</section><div class="preview"></div><small>Saved for later. No payment or reservation. Existing days are left unchanged.</small>'+btn('Copy & Review','copy'))
 function preview(){
 let html='',copy=[]
 const targets=dayOnly?[...el.querySelectorAll('input:checked')].map(t=>t.value):days(+el.querySelector('select').value)
 for(const target of targets){
 const from=source||dates[days(weekOf(target)).indexOf(target)]
 const rows=src.filter(l=>l.d===from)
 if(!rows.length)continue
 const occupied=s.orders.some(o=>o.day===target&&o.child===s.active&&!['Cancelled','Refunded'].includes(o.status))||(s.plans[s.active+'-'+weekOf(target)]||[]).some(l=>l.d===target)
 const batch=[]
 for(const {i,q,b} of rows){
 const old=batch.find(l=>l.b===b&&l.i===i)
 if(old)old.q+=q;else batch.push({i,q,b,d:target})
 }
 const skip=occupied?'Existing meals · skipped':batch.some(l=>Ops.blocked(s,s.active,l.i))?'Blocked item · day skipped':!Ops.open(s,target,1)?'Closed · skipped':''
 html+='<section><b>'+dayName(from)+' → '+dayName(target)+'</b>'+(skip?'<p>'+skip+'</p>':detail(batch))+'</section>'
 if(!skip)copy.push(...batch)
 }
 el.querySelector('.preview').innerHTML=html+'<section>Estimated total <b>'+cash(cost(copy))+'</b></section>'
 const go=el.querySelector('.tdbtn');go.disabled=!copy.length
 go.onclick=()=>{
 const model=structuredClone(s)
 storeDays(model,byDate(copy),copy)
 try{write(model,false);w=weekOf(copy[0].d);nav652.href=back(copy[0].d)}catch(e){notice635(e.message)}
 }
 }
 el.onchange=preview;preview()
 }
 handle($('#copyPlan'),()=>duplicate())
 const cards=all('#weekly .schedule-card')
 cards.slice(5).forEach(c=>c.remove())
 cards.slice(0,5).forEach((card,j)=>{
 const d=dates[j],name=['Monday','Tuesday','Wednesday','Thursday','Friday'][j],find=q=>card.querySelector(q)
 const rows=list.filter(l=>l.d===d).sort((a,b)=>a.b-b.b),box=find('.meal-list'),row=find('.meal-item'),add=find('.add-meal-btn')
 const toggle=find('.toggle-btn'),h=find('h2')
 set(h,name+' - '+Number(d.slice(-2))+' Jan')
 const issues=rows.filter(l=>Ops.blocked(s,s.active,l.i)||(!l.o&&problems(l))).length
 
 const meta=document.createElement('div');meta.className='daySummary'
 meta.innerHTML=rows.length?qty(rows)+(qty(rows)===1?' meal':' meals')+' · '+cash(total(rows))+' '+tones(rows).map(badge).join(' '):Ops.open(s,d,1)?'No meals scheduled':'Ordering closed'
 const heading=document.createElement('div');h.before(heading);heading.append(h,meta)
 const header=find('.card-header')
 box.id='meals-'+d;toggle.setAttribute('aria-controls',box.id)
 function show(yes){
 box.hidden=!yes
 set(toggle,yes?'⌃ Hide Meals':'⌄ View Meals')
 toggle.setAttribute('aria-expanded',yes)
 toggle.ariaLabel=(yes?'Hide meals for ':'View meals for ')+name
 }
 show(rows.length>0&&(d===focus||issues>0))
 const edit=find('.card-header-actions a')
 edit.href=add.href=url(d,Ops.open(s,d,0)?0:1)
 set(add,'＋ Add another meal')
 if(!rows.length){
 set(edit,'＋ Add meal');toggle.remove()
 header.onclick=e=>{if(!e.target.closest('a,button')&&edit.isConnected)edit.click()}
 }else{
 header.onclick=e=>{if(!e.target.closest('a,button')||e.target.closest('.toggle-btn'))show(box.hidden)}
 }
 if(idsForDay().length&&!rows.some(l=>!l.o)){
 const first=idsForDay()[0]
 edit.href=url(d,first.b,first.id)
 }
 function idsForDay(){return orders.filter(o=>o.day===d&&Rules641.familyEligible(s,o))}
 if(!Ops.open(s,d,1)){edit.remove();add.style.display='none'}
 const cancel=find('.cancel-day'),ids=idsForDay().map(o=>o.id)
 if(rows.length){
 const cp=document.createElement('button');cp.className='btn btn-outline btn-sm';set(cp,'Copy Day');cp.onclick=()=>duplicate(d);cancel.before(cp)
 }
 if(!ids.length&&!rows.some(l=>!l.o))cancel.remove()
 else handle(cancel,()=>{const more=cancel.closest('details');if(more&&matchMedia('(max-width:899px)').matches)more.open=false;confirm637(idsForDay(),()=>send({type:'cancelDay',ids,d,key:id()}),d)})
 if(rows.length){
 const actions=find('.card-header-actions')
 const extra=document.createElement('details')
 extra.className='dayExtra'
 extra.innerHTML='<summary aria-label="More actions for '+name+'">•••</summary><div></div>'
 const group=extra.lastChild
 for(const el of [...actions.children])if(el!==edit&&el!==toggle)group.append(el)
 extra.onclick=e=>{e.stopPropagation();if(e.target.closest('button,a'))extra.open=false}
 actions.append(extra)
 const layout=matchMedia('(max-width:899px)');extra.open=!layout.matches;life652.on(layout,'change',()=>extra.open=!layout.matches)
 }
 box.replaceChildren(add)
 for(const l of rows){
 const item=row.cloneNode(true),q=sel=>item.querySelector(sel),o=l.o
 picture(q('img'),l.i)
 const warning=Ops.blocked(s,s.active,l.i)?'Restricted for this student':o?'':problems(l)
 q('.meal-type').innerHTML=labels[l.b]+' '+badge(warning?'Action Required · '+warning:o?state(o):'Saved for Later')
 set(q('.meal-name'),(l.q>1?l.q+' × ':'')+s.menu[l.i].name)
 const actions=q('.meal-actions')
 actions.innerHTML=''
 if(!o||o.status==='Reserved'&&Ops.open(s,d,l.b)){
 const pencil=document.createElement('a');pencil.className='pencilcolor';pencil.href=url(d,l.b,o?.id);pencil.ariaLabel='Edit '+s.menu[l.i].name;set(pencil,'✎');pencil.style.fontSize='21px'
 if(warning!=='Closed')actions.append(pencil)
 const trash=document.createElement('button');trash.ariaLabel='Remove '+s.menu[l.i].name;trash.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 2h6l1 2h5v2H3V4h5zm-4 6h14l-1 14H6zm4 2v10h1V10zm5 0v10h1V10z" fill-rule="evenodd"/></svg>';actions.append(trash)
 trash.onclick=()=>{
 if(o && o.lines.every(x=>x.i===l.i))return confirm637([o],()=>send({type:'cancel',id:o.id,d}))
 if(!confirm('Remove '+s.menu[l.i].name+' from '+name+'?'))return
 if(!o)return saveEntries(entries.filter(v=>v!==l),d)
 const rest=o.lines.filter(x=>x.i!==l.i).map(x=>({...x,d,b:l.b}))
 send({type:'replace',id:o.id,entries:rest,d})
 }
 }
 box.insertBefore(item,add)
 }
 })
 return
 }
 const editing=params.get('edit'),order=editing&&s.orders.find(o=>o.id===editing&&o.child===s.active&&o.status==='Reserved')
 if(editing&&!order){nav652.replace(back(focus));return}
 let d=order?.day||params.get('day')||dates.find(x=>Ops.open(s,x,1))||'',b=order?order.b:+(params.get('break')==='1'),category='all',search='',dirty=false
 const week=$('#quickWeek'),day=$('#quickDay'),filter=$('#categoryFilter'),select=$('#categorySelect')
 let entries=order?order.lines.map(x=>({...x,d,b})):weeks.flatMap(j=>structuredClone(s.plans[s.active+'-'+j]||[]))
 const basket=()=>entries.filter(l=>l.d===d)
 const summaryCard=$('.summaryblock .upcoming-list > .meal-card')
 const jump=document.createElement('button')
 jump.className='planJump'
 document.body.append(jump)
 const panel=$('.summaryblock')
 txt('.summaryblock .section-header h2','Scheduled order')
 let returnY=null
 const backMenu=document.createElement('button')
 backMenu.className='backMenu';backMenu.textContent='↑ Back to menu';panel.prepend(backMenu)
 jump.onclick=()=>{returnY=scrollY;familyScroll(panel.getBoundingClientRect().top+scrollY-76)}
 backMenu.onclick=()=>familyScroll(returnY??(datesBox.getBoundingClientRect().top+scrollY-76))
 let visible=false
 life652.observer(([entry])=>{visible=entry.isIntersecting;jump.hidden=visible||!cartItems().length},IntersectionObserver).observe(panel)
 summaryCard.remove()
 $('.pagination-container')?.remove()
 const actions=all('.orderButton'),saveBtn=actions[0],reviewBtn=actions[1]
 const note=document.createElement('div');note.className='tdnote';note.role='status';$('#orderItems').before(note)
 set(saveBtn,order?'Update Reservation':'Proceed to Payment')
 saveBtn.href=reviewBtn.href=back(d)
 set(reviewBtn,order?'Cancel Changes':'Save for Later')
 reviewBtn.style.cssText='background:#fff;color:#624d14;border:1px solid #c8ae57'
 const chosen=()=>days(w).includes(d)
 const fillDays=()=>{day.innerHTML=opt('','Select Day',d)+days(w).map(v=>opt(v,dayName(v),d)).join('');day.disabled=!!order||week.value===''}
 week.innerHTML=opt('','Select Week',d||params.has('week')?w:'')+weeks.map(i=>opt(i,weekLabel(i),d||params.has('week')?w:-1)).join('')
 week.disabled=!!order;fillDays()
 if(order){
 const other=s.orders.filter(o=>o.day===d&&o.child===s.active&&o.status==='Reserved'&&Ops.open(s,d,o.b))
 if(other.length>1){
 const links=document.createElement('div');links.className='planbar'
 links.append('Edit reservation')
 other.forEach(o=>{const a=document.createElement('a');a.href=url(d,o.b,o.id);set(a,s.breaks[o.b].name+' · '+o.id);a.style.textDecoration='underline';links.append(a)})
 note.before(links)
 }
 }
 if(!order&&chosen()&&!Ops.open(s,d,b)&&Ops.open(s,d,1))b=1
 const selected=new Set(order?[d]:d?[d]:[])
 const touched=new Set()
 const expanded=new Set([d])
 const datesBox=document.createElement('div')
 datesBox.className='orderDates'
 datesBox.innerHTML='<div><label>Select Week</label><label>Select Day</label></div><small>Choose another day to add meals. Earlier selections stay in your cart.</small>'
 week.setAttribute('aria-label','Select Week');day.setAttribute('aria-label','Select Day')
 const header=week.closest('.category-header')
 header.before(datesBox)
 ;[week,day].forEach((el,i)=>{const old=el.parentElement;datesBox.querySelectorAll('label')[i].append(el);if(old.classList.contains('form-group'))old.remove()})
  function choose(v){
 d=v;expanded.clear();expanded.add(d)
 if(d){selected.add(d);w=weekOf(d);week.value=w}
 fillDays();b=chosen()&&!Ops.open(s,d,0)?1:0
 food.reset()
 render()
 }
 week.onchange=()=>{if(!week.value)return;w=+week.value;choose(days(w).find(x=>Ops.open(s,x,1))||days(w)[0])}
  day.onchange=()=>choose(day.value)
 const cartItems=()=>entries.filter(l=>selected.has(l.d)).sort((x,y)=>x.d.localeCompare(y.d)||x.b-y.b)
 function saveLater(){
 const model=structuredClone(s)
 storeDays(model,[...touched],entries)
 try{write(model,false);dirty=false;nav652.href=back(d||days(w)[0])}catch(e){notice635(e.message)}
 }
 const menu=$('.category-section')
 menu.id='quickMeals';menu.classList.add('planPicker')
 menu.innerHTML='<div class="qmBreaks"><button>Break 1 · Morning</button><button>Break 2 · Afternoon</button><small></small></div><div class="foodHost"></div>'
 menu.prepend(datesBox)
 const tabs=all('.qmBreaks button')
 tabs.forEach((el,j)=>el.onclick=()=>{b=j;food.reset();render()})
 const food=familyMenu($('.foodHost'),()=>({s,d,b,open:chosen()&&Ops.open(s,d,b),stock:i=>available(i,b),rows:entries.filter(l=>l.d===d&&l.b===b),add:i=>adjust(i,b,1),cash,thumbnail:(el,i)=>{
 if([0,1,2,4].includes(i)){el.src='images/menu/'+[3,2,1,0,4][i]+'.jpg';el.alt=s.menu[i].name}
 else picture(el,i)
 }}))
 const available=(i,period)=>Ops.left(s,d,period,i)+(order?.lines?.find(l=>l.i===i)?.q||0)
 function adjust(i,period,n,target=d){
 if(n>0&&Ops.blocked(s,s.active,i))return notice635('This item is blocked for this student.')
 if(!Ops.schoolDays.includes(target))return notice635('Select a day first.')
 const l=entries.find(x=>x.d===target&&x.i===i&&x.b===period)
 const remaining=order?available(i,period):Ops.left(s,target,period,i)
 if(n>0&&(!Ops.open(s,target,period)||remaining<(l?.q||0)+n))return notice635('No more available for this break.')
 if(l)l.q+=n;else entries.push({d:target,b:period,i,q:n})
 expanded.add(target);touched.add(target);entries=entries.filter(v=>v.q>0);dirty=true;render()
 }
 function render(){
 tabs.forEach((el,j)=>{el.setAttribute('aria-pressed',j===b);el.disabled=!!order&&j!==order.b||chosen()&&!Ops.open(s,d,j)})
 txt('.qmBreaks small',chosen()?'Order by '+TDC.breaksFor(s,d)[b].cut:'Choose a day')
 food.draw()
 const items=$('#orderItems'),a=cartItems()
 items.replaceChildren()
 if(!order)set(saveBtn,'Proceed to Payment · '+cash(cost(a)))
 for(const date of byDate(a)){
 const group=document.createElement('details');group.open=expanded.has(date);group.classList.toggle('activeDate',date===d)
 group.ontoggle=()=>{if(group.isConnected){if(group.open)expanded.add(date);else expanded.delete(date)}}
 const rows=a.filter(l=>l.d===date)
 group.innerHTML='<summary><b>'+cash(cost(rows))+'</b>'+dayName(date)+'<small>'+rows.reduce((n,l)=>n+l.q,0)+(rows.reduce((n,l)=>n+l.q,0)===1?' item':' items')+(date===d?' · Selected day':'')+'</small></summary>'
 items.append(group)
 let lastBreak
 for(const l of rows){
 if(lastBreak!==l.b){lastBreak=l.b;group.insertAdjacentHTML('beforeend','<h4>'+labels[l.b]+'</h4>')}
 const row=summaryCard.cloneNode(true),q=t=>row.querySelector(t)
 picture(q('img'),l.i);set(q('.meal-day'),s.menu[l.i].name);set(q('.meal-cal'),cash(l.q*(l.price??s.menu[l.i].price)))
 const desc=q('.meal-desc');set(desc,'')
 if(!order&&!problems(l)&&!touched.has(l.d))desc.insertAdjacentHTML('beforeend',badge('Saved for Later')+' ')
 for(const delta of [-1,1]){
 const button=document.createElement('button');button.ariaLabel=(delta===1?'Add ':'Remove ')+s.menu[l.i].name;set(button,delta===1?'+':'−')
 button.onclick=()=>adjust(l.i,l.b,delta,l.d);desc.append(button)
 if(delta===-1)desc.append(' '+l.q+' ')
 }
 if(!order&&problems(l)){desc.insertAdjacentHTML('beforeend',badge('Action Required · '+problems(l)))}
 group.append(row)
 }
 }
 const sub=sum(a),fees=fee(a)
 jump.innerHTML='<span>View order · '+a.reduce((n,l)=>n+l.q,0)+'</span><span>'+cash(sub+fees)+' ›</span>';jump.hidden=visible||!a.length
 txt('#subtotal',cash(sub));txt('#totalAmount',cash(sub+fees))
 const r=$('#subtotal').parentElement.nextElementSibling;set(r.lastElementChild,cash(fees));if(r.nextElementSibling)r.nextElementSibling.style.display='none'
 const time=$('.summaryblock .text-right')
 if(time)set(time,byDate(a).length>1?byDate(a).length+' days':a.length?dayName(a[0].d):'')
 note.innerHTML=esc(child().name)+'<br><strong style="font-size:17px">'+(chosen()?'Ordering for '+new Date(d+'T12:00:00Z').toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long',timeZone:'UTC'}):'Select a day')+'</strong>'+(order?' · Editing '+order.id:dirty?'<br>Unsaved changes':'')
  txt('.balance-pill span:last-child',cash(TDC.available(s,s.active)))
 }
 handle(saveBtn,()=>{
 if(order){
 if(!entries.length)return confirm637([order],()=>{if(mutate({type:'cancel',id:order.id},false)){dirty=false;nav652.href=back(d)}})
 if(!confirm('Update this reservation to '+cash(sum(entries)+fee(entries))+'?'))return
 if(!mutate({type:'replace',entries,id:order.id},false))return
 }else return checkout(cartItems(),a=>pay(a,[...touched],entries,()=>dirty=false))
 dirty=false;nav652.href=back(d)
 })
 handle(reviewBtn,()=>{
 if(!order)return saveLater()
 if(dirty&&!confirm('Discard changes?'))return
 dirty=false;nav652.href=back(d)
 })
 life652.on(window,'refreshmenu',render)
 life652.on(window,'beforeunload',e=>{if(dirty){e.preventDefault();e.returnValue=''}})
 render()
}

// Both history tabs share one selector and use the same spendable balance.
function historyContext635(tab,list){
 const who=student?'<strong>'+esc(child().name)+'</strong>':studentPick(tab+'Child')
 const upcoming=list.filter(o=>o.day>=s.day&&['Reserved','Paid','Queued','Preparing','Ready','Dispatched'].includes(o.status)).length
 return '<div class="historyContext635"><label><span>'+(student?'Student':'Selected child')+'</span>'+who+'</label>'+
 '<div><span>Available balance</span><strong>'+cash(TDC.available(s,s.active))+'</strong></div>'+
 (tab==='billing'?btn('Wallet activity','ledger'):'<div><span>Upcoming orders</span><b>'+upcoming+'</b></div>')+'</div>'
}

function walletActivity635(){
 if($('.wallet635'))return
 const kinds={
  'Top-up':['Top-up','+','in'],Reserved:['Reservation','','hold'],Released:['Reservation released','','hold'],
  Charged:['Payment','−','out'],Refund:['Refund','+','in'],Refunded:['Refund','+','in']
 }
 const orders=new Map(s.orders.filter(o=>Rules641.inScope(s,o)&&o.child===s.active).map(o=>[o.id,o]))
 const events=[],holds=new Map()
 for(const entry of s.log){
  if(entry.child!==s.active||!Object.hasOwn(kinds,entry.kind)||!(entry.amount>0))continue
  const {id,kind}=entry,order=orders.get(id)
  // Direct card orders also produce reservation/refund records in the demo log.
  if(kind!=='Top-up'&&(!order||['card','cash'].includes(order.method)))continue
  const [label,sign,tone]=kinds[kind]
  const row={...entry,label,sign,tone,note:''}
  if(kind==='Reserved'){
   holds.set(id,row)
   row.note='On hold'
  }else if(kind==='Charged'||kind==='Released'){
   const hold=holds.get(id)
   if(hold)hold.note=kind==='Charged'?'Applied to payment':'Released'
   holds.delete(id)
   if(kind==='Released')row.note='Available again'
  }
  events.push(row)
 }
 events.reverse()
 const dialog=document.createElement('dialog')
 dialog.className='wallet635'
 dialog.setAttribute('aria-labelledby','walletTitle635')
 dialog.innerHTML='<div class="head635"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M20 9V7H5a2 2 0 0 1 0-4h13v4M3 5v14a2 2 0 0 0 2 2h15v-4"/><path d="M21 11h-5a3 3 0 0 0 0 6h5zM16 14h1"/></svg><div><h2 id="walletTitle635">Wallet activity</h2>'+esc(child().name)+'</div><button type="button" aria-label="Close wallet activity" autofocus>×</button></div>'+
  '<div class="scroll635"><div class="balances635"><div>Available<strong>'+cash(TDC.available(s,s.active))+'</strong></div><div>Reserved<strong>'+cash(TDC.held(s,s.active))+'</strong></div></div>'+
  '<p>Reservations set funds aside. Payment uses those funds once. A release makes them available again.</p>'+
  '<div class="filters635"><b>Recent activity</b><select aria-label="Filter wallet activity"><option value="">All activity</option><option value="Payment">Payments</option><option value="Top-up">Top-ups</option><option value="Reservation">Reservations</option><option value="Reservation released">Releases</option><option value="Refund">Refunds</option></select></div>'+
  '<div class="entries635" aria-live="polite"></div></div>'
 document.body.append(dialog)
 const filter=dialog.querySelector('select'),rows=dialog.querySelector('.entries635')
 function show(){
  let day=''
  rows.innerHTML=events.filter(e=>!filter.value||filter.value===e.label).map(e=>{
   const [d,t]=e.at.split(' ')
   const title=d===day?'':'<h3>'+esc(dayName(d))+' '+esc(d.slice(0,4))+'</h3>'
   day=d
   const detail=[t,e.kind==='Top-up'?'':'#'+e.id,e.note].filter(Boolean).join(' · ')
   return title+'<div class="event635"><div><b>'+e.label+'</b><small>'+esc(detail)+'</small></div><strong class="'+e.tone+'">'+e.sign+cash(e.amount)+'</strong></div>'
  }).join('')||'<p>No wallet activity for this selection.</p>'
 }
 filter.onchange=show
 dialog.querySelector('button').onclick=()=>dialog.close()
 dialog.onclose=()=>dialog.remove()
 show()
 dialog.showModal()
}

function canCancel637(o){
 return Rules641.familyEligible(s,o)
}
function deadline637(o){
 const [h,m]=TDC.breaksFor(s,o.day)[o.b].cut.split(':')
 return canCancel637(o)?'Cancel before '+(+h%12||12)+':'+m+(+h<12?' AM':' PM')+' · '+dayName(o.day):'Cancellation closed'
}
function confirm637(rows,commit,day){
 if(rows.some(o=>!canCancel637(o)))return notice635('This order is no longer eligible for cancellation.')
 const dlg=document.createElement('dialog')
 dlg.className='hsDetail confirm637'
 dlg.setAttribute('aria-labelledby','cancelTitle637')
 const total=method=>rows.reduce((sum,o)=>sum+((o.method==='card')===method?o.total:0),0)
 const wallet=total(false),card=total(true)
 dlg.innerHTML='<h2 id="cancelTitle637">'+(day?'Cancel day?':'Cancel order?')+'</h2>'+
 '<b>'+esc(child().name)+' · '+dayName(day||rows[0].day)+'</b>'+
 (day?'<p>Saved drafts for this day will be removed. Only the reservations listed here will be cancelled. Orders past cutoff stay unchanged.</p>':'')+
 rows.map(o=>'<div class="hsCream"><div class="hsPair"><b>#'+esc(o.id)+' · Break '+(o.b+1)+'</b><b>'+cash(o.total)+'</b></div>'+esc(describe(o))+'<small>'+(o.method==='card'?'Card':'Wallet')+' · '+deadline637(o)+'</small></div>').join('')+
 (rows.length?'<div class="hsPair"><b>Total including fees</b><strong>'+cash(wallet+card)+'</strong></div>':'')+
 (wallet?'<p>'+cash(wallet)+' will become available again in the wallet.</p>':'')+
 (card?'<p>The '+cash(card)+' card reservation will be released. No refund is needed.</p>':'')+
 '<div class="decide637"><button type="button" autofocus>'+(day?'Keep Day':'Keep Order')+'</button><button type="button" class="proceed637">Confirm Cancellation</button></div>'
 document.body.append(dlg)
 dlg.onclose=()=>dlg.remove()
 dlg.querySelector('button').onclick=()=>dlg.close()
 dlg.querySelector('.proceed637').onclick=e=>{e.currentTarget.disabled=true;dlg.close();commit()}
 dlg.showModal()
}
function familyHistory(activeTab){
 $('.filters')?.remove()
 const bill=$('#billing'),cal=$('#calendar')
 if(!bill)return
 const list=s.orders.filter(o=>Rules641.inScope(s,o)&&o.child===s.active).reverse().sort((a,b)=>b.day.localeCompare(a.day))
 const initials=child().name.split(' ').map(x=>x[0]).slice(0,2).join('')
 const date=o=>dayName(o.day)+' · Break '+(o.b+1)
 const money=o=>Rules641.finance(o)
 const status=o=>'<span class="hsStatus" data-kind="'+esc(money(o))+'">'+esc(state(o))+'</span>'
 const item=(a,b)=>'<div class="hsPair"><span>'+esc(a)+'</span><b>'+esc(b)+'</b></div>'
 function detail(o){
  const modal=document.createElement('dialog')
  modal.className='hsDetail';modal.setAttribute('aria-label','Order #'+o.id)
  const goods=o.lines.map(l=>[l.q+' × '+(l.name||s.menu[l.i].name),l.q*(l.price??s.menu[l.i].price)])
  const subtotal=goods.reduce((a,l)=>a+l[1],0)
  const fee=o.total-subtotal
  const priced=fee>=0&&(fee===(o.fee??s.breaks[o.b].fee)||o.lines.every(l=>l.price!=null))
  const help=Ops.paid(o)&&!o.issue?btn('Need help with this order?  ›','issue:'+o.id):''
  const receipt=Ops.paid(o)||o.refund||o.status==='Refunded'?'<button class="hsPrint">Print demo receipt</button>':''
  const cancel=canCancel637(o)?'<button class="hsCancel">Cancel Order</button>':''
  modal.innerHTML='<div class="hsPair"><strong>Order #'+esc(o.id)+'</strong><button aria-label="Close" class="hsClose">×</button></div>'+
   '<div class="hsCream"><div class="hsPair"><b>'+esc(child().name)+'</b>'+status(o)+'</div>'+date(o)+'</div>'+
   goods.map(([name,cost])=>item(name,priced?cash(cost):'')).join('')+
   (priced?item('Subtotal',cash(subtotal))+item('Service fee',cash(fee)):'')+
   '<div class="hsTotal">'+item('Order total',cash(o.total))+'</div>'+item(o.method==='card'?'Card payment':o.method==='cash'?'Cash payment':'Wallet payment',money(o))+
   (o.refund?item('Returned',cash(o.refund)):'')+(review(o)?'<p>'+review(o)+'</p>':'')+
   (o.status==='Reserved'?'<small>'+deadline637(o)+'</small>':'')+'<div class="hsActions">'+receipt+help+cancel+'</div>'
  document.body.append(modal)
  modal.onclose=()=>modal.remove()
  modal.querySelector('.hsClose').onclick=()=>modal.close()
  if(receipt)modal.querySelector('.hsPrint').onclick=()=>window.print()
  if(cancel)modal.querySelector('.hsCancel').onclick=()=>confirm637([o],()=>{modal.close();mutate({type:'cancel',id:o.id},false)&&familyHistory(cal?.classList.contains('active')?'calendar':'billing')})
  modal.showModal()
 }
 bill.innerHTML=historyContext635('billing',list)+
 '<section class="hsPanel"><h2>Transaction History</h2><div class="hsFilters"><label>Search<input type="search" placeholder="Order number or meal"></label><select aria-label="Date range"><option>Last 30 days</option><option>Today</option><option>Last 7 days</option><option>This month</option><option>All transactions</option><option>Custom range</option></select></div><div class="range628"></div><div class="hsList"></div><div class="hsPages"></div></section>'
 const term=bill.querySelector('.hsFilters input'),start={},end={}
 let num=0
 function drawRows(){
  const query=term.value.trim().toLowerCase()
  const rows=list.filter(o=>(!start.value||o.day>=start.value)&&(!end.value||o.day<=end.value)&&('#'+o.id+' '+describe(o)+' '+child().name).toLowerCase().includes(query))
  const panel=bill.querySelector('.hsList'),pages=bill.querySelector('.hsPages')
  const slice=rows.slice(num*8,num*8+8)
  panel.innerHTML=slice.map(o=>'<button class="hsRow"><span class="hsAvatar hsA'+s.active+'">'+esc(initials)+'</span><span><b>'+esc(describe(o))+'</b><small>#'+esc(o.id)+' · '+date(o)+'</small><small>'+esc(child().name)+'</small></span><span class="hsAmount"><b>'+cash(o.total)+'</b>'+status(o)+'</span><span aria-hidden="true">›</span></button>').join('')||'<p role="status">'+(start.value&&end.value&&start.value>end.value?'Choose an end date on or after the start date.':'No matching transactions.')+'</p>'
  panel.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>detail(slice[i]))
  pages.innerHTML=rows.length>8?'<button '+(!num?'disabled':'')+'>Previous</button> '+(num+1)+' / '+Math.ceil(rows.length/8)+' <button '+((num+1)*8>=rows.length?'disabled':'')+'>Next</button>':''
  pages.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>{num+=i?1:-1;drawRows()})
 }
 function grid628(el,selected,choose,orders=[]){
  let month=selected.slice(0,7)+'-01'
  function draw(){
   const d=new Date(month)
   el.innerHTML='<div class="nav628"><button aria-label="Previous month">‹</button><b>'+d.toLocaleDateString('en-GB',{month:'long',year:'numeric',timeZone:'UTC'})+'</b><button aria-label="Next month">›</button></div><div class="grid628">'+['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map(x=>'<b>'+x+'</b>').join('')+'<span></span>'.repeat((d.getUTCDay()+6)%7)+'</div>'
   el.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>{month=iso(Date.UTC(d.getUTCFullYear(),d.getUTCMonth()+(i?1:-1),1));draw()})
   const g=el.lastElementChild
   for(let i=0;i<31;i++){
    const date=shift(month,i);if(date.slice(0,7)!==month.slice(0,7))break
    const b=document.createElement('button');b.textContent=i+1;b.dataset.date=date;b.setAttribute('aria-label',pretty(date))
    const rows=orders.filter(o=>o.day===date)
    if(rows.length)b.className='pop628'
    for(const o of rows)b.insertAdjacentHTML('beforeend','<small data-kind="'+esc(money(o))+'">Break '+(o.b+1)+' · '+esc(describe(o))+' · '+esc(state(o))+'</small>')
    b.onclick=()=>{g.querySelector('.on628')?.classList.remove('on628');b.classList.add('on628');selected=date;choose(date,rows)}
    g.append(b)
    if(orders===list&&(date===selected||(!i&&!selected.startsWith(month.slice(0,7)))))b.click()
    else if(date===selected)b.classList.add('on628')
   }
  }
  draw()
 }
 const iso=t=>new Date(t).toISOString().slice(0,10),shift=(d,n)=>iso(Date.parse(d)+86400000*n)
 const pretty=d=>new Date(d).toLocaleDateString('en-GB',{dateStyle:'medium',timeZone:'UTC'})
 const period=bill.querySelector('.hsFilters select'),range=bill.querySelector('.range628')
 function dates(){
  const p=period.selectedIndex
  if(p!==5){start.value=[shift(s.day,-29),s.day,shift(s.day,-6),s.day.slice(0,8)+'01',''][p];end.value=p===4?'':s.day}
  else if(!start.value){start.value=shift(s.day,-29);end.value=s.day}
  range.innerHTML=p===4?'':p===5?'<button>From '+pretty(start.value)+'</button><button>To '+pretty(end.value)+'</button>':pretty(start.value)+' – '+pretty(end.value)
  range.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>{
   const dlg=document.createElement('dialog'),target=i?end:start
   dlg.className='hsDetail dates628';dlg.innerHTML='<div class="nav628"><b>Choose '+(i?'end':'start')+' date</b><button aria-label="Close">×</button></div><section></section>'
   document.body.append(dlg);dlg.onclose=()=>dlg.remove();dlg.querySelector('button').onclick=()=>dlg.close()
   grid628(dlg.lastElementChild,target.value,date=>{target.value=date;dlg.close();dates()});dlg.showModal()
  })
  num=0;drawRows()
 }
 period.onchange=dates;term.oninput=()=>{num=0;drawRows()};dates()
 if(cal){
  cal.classList.add('history628')
  cal.innerHTML='<h2 class="ordersTitle635">My Orders</h2>'+historyContext635('history',list)+'<section class="month628"></section><section class="day628"></section>'
  grid628(cal.querySelector('.month628'),cal.dataset.date||s.day,(date,rows)=>{
   cal.dataset.date=date
   const out=cal.querySelector('.day628')
   out.innerHTML='<b>'+pretty(date)+'</b>'+(rows.length?'':' · No orders on this date')
   for(const o of rows){
    const row=document.createElement('div')
    row.className='order637'
    row.innerHTML='<div><b>'+esc(describe(o))+'</b> · Break '+(o.b+1)+(o.status==='Reserved'?'<small>'+deadline637(o)+'</small>':'')+'</div>'+status(o)+'<div class="buttons637"><button type="button">View Order</button>'+(canCancel637(o)?'<button type="button" class="hsCancel">Cancel Order</button>':'')+'</div>'
    row.querySelector('button').onclick=()=>detail(o)
    if(canCancel637(o))row.querySelector('.hsCancel').onclick=()=>confirm637([o],()=>mutate({type:'cancel',id:o.id},false)&&familyHistory(cal?.classList.contains('active')?'calendar':'billing'))
    out.append(row)

   }
  },list)
 }
  function switchTab(name){all('.tab-content').forEach(x=>{x.style.display=x.id===name?'block':'none';x.classList.toggle('active',x.id===name)});all('[data-tab]').forEach(x=>x.classList.toggle('active',x.dataset.tab===name))}
 all('[data-tab]').forEach(x=>handle(x,()=>{switchTab(x.dataset.tab);window.tdcMotion?.enter(document.getElementById(x.dataset.tab))}))
 for(const [id,tab] of [['historyChild','calendar'],['billingChild','billing']]){
  const select=$('#'+id)
  if(!select)continue
  select.ariaLabel='Choose child'
  select.onchange=()=>{
   const next=structuredClone(s)
   next.active=+select.value
   try{write(next,false)}catch(err){select.value=s.active;return notice635(err.message)}
   familyHistory(tab)
   $('#'+id)?.focus({preventScroll:true})
  }
 }
 switchTab(activeTab||(location.hash==='#calendar'?'calendar':'billing'))
}
function fund(){
 txt('#walletBalance',(child().balance/100).toFixed(2));txt('.wallet-box h2','Top-Up · '+child().name)
 $('#paymentMethod').innerHTML=savedOptions()
 if(!mayFund()){
 $('#addFundBtn').disabled=true;$('#amountInput').disabled=true;$('#paymentMethod').disabled=true
 txt('#successMsg',noFunding);$('#successMsg').style.display='block';$('#successMsg').style.color='#694e16'
 }
 $('.wallet-box').insertAdjacentHTML('afterbegin',box(studentPick()))
 handle($('#addFundBtn'),()=>{
 const v=$('#amountInput').value
 if(!/^\d+(\.\d{1,2})?$/.test(v))return notice635('Enter an amount in AED.')
 if(mutate({type:'fund',card:$('#paymentMethod').value,amount:Math.round(+v*100)},false)){
 txt('#walletBalance',(child().balance/100).toFixed(2));$('#amountInput').value=''
 $('#successMsg').style.display='block';txt('#successMsg','Demo credit added · '+cash(TDC.available(s,s.active))+' available')
 }
 })
}
function paperMenu(){
 return '<select class="tdpick paper73" aria-label="Paper size">'+['A4','A5','Letter','80 mm','58 mm'].map(v=>opt(v,v,localStorage.tdcPaper||'A4')).join('')+'</select>'
}
function paperStyle(win){
 const size=localStorage.tdcPaper||'A4',roll=['80 mm','58 mm'].includes(size)
 const format=['A4','A5','Letter'].includes(size)?size:'auto'
 const style=win.document.createElement('style')
 style.textContent='@page{size:'+format+';margin:'+(roll?'2mm':'9mm')+'}body{margin:0;overflow-wrap:anywhere}table{width:100%;table-layout:fixed}td,th{white-space:normal;overflow-wrap:anywhere}tr,article{break-inside:avoid}'+(roll?'body{width:'+(size==='58 mm'?48:70)+'mm;font:10pt/1.28 Arial}header{margin-bottom:6px}h1,h2,h3{font-size:12pt}div,table,tbody,tr,td{display:block!important;width:auto}thead{display:none}td{padding:2px;border:0}td:before{content:attr(data-title) " · ";font-weight:bold}tr{padding:5px 0;border-bottom:1px dashed}article{min-height:0;padding:5px 0;border:0;border-bottom:1px dashed}article+article{break-before:page}':'')
 win.document.head.append(style)
 for(const table of win.document.querySelectorAll('table')){
 const headings=Array.from(table.querySelectorAll('thead th'))
 for(const row of table.querySelectorAll('tbody tr'))Array.from(row.cells).forEach((cell,i)=>cell.dataset.title=headings[i]?.textContent||'')
 }
}
function printKitchen(rows,d,b,report){
 const win=window.open('','_blank')
 if(!win)return notice635('Allow the print window and try again.')
 const c=o=>s.students[o.child],mode=s.delivery[d+'-'+b]
 const sorted=rows.slice().sort((a,b)=>(mode?c(a).room.localeCompare(c(b).room):0)||a.id.localeCompare(b.id))
 const lines=o=>o.lines.filter((l,j)=>j!==o.refundLine)
 const meals=o=>lines(o).map(l=>l.q+' × '+esc(s.menu[l.i].name)).join('<br>')
 const totals=new Map()
 for(const o of rows)for(const l of lines(o))totals.set(l.i,(totals.get(l.i)||0)+l.q)
 const count=[...totals.values()].reduce((n,v)=>n+v,0)
 const header='<header><small>THE DIGITAL CANTEEN   /   '+esc(s.school)+'</small><h1>'+report+' · '+s.breaks[b].name+'</h1><b>'+dayName(d)+' 2027   /   '+s.breaks[b].service+'   /   '+(mode?'Classroom delivery':'Fast Lane pickup')+'</b><p>'+rows.length+' orders   ·   '+count+' items   ·   Generated '+s.day+' '+s.time+(Ops.open(s,d,b)?'   ·   Preliminary — orders still open':'')+'</p></header>'
 const table=(titles,data)=>'<table><thead><tr>'+titles.map(t=>'<th>'+t+'</th>').join('')+'</tr></thead><tbody>'+data.map(row=>'<tr>'+row.map(v=>'<td>'+v+'</td>').join('')+'</tr>').join('')+'</tbody></table>'
 let body=''
 if(report==='Preparation')body=table(['Menu item','Required','Prepared','Checked'],[...totals].sort(([i],[j])=>s.menu[i].name.localeCompare(s.menu[j].name)).map(([i,n])=>[esc(s.menu[i].name),'<b>'+n+'</b>','________','☐']))
 else if(report==='Distribution')body=table(['Class','Student · ID','Order','Meals','Handover'],sorted.map(o=>[esc(c(o).room),esc(c(o).name)+'<br>'+esc(c(o).code),o.id,meals(o)+(o.note?'<br>'+esc(o.note):''),['Collected','Delivered'].includes(o.status)?o.status:'☐']))
 else body='<div>'+sorted.map(o=>'<article><small>TDC · '+dayName(d)+' · '+s.breaks[b].name+' · #'+o.id+'</small><h3>'+esc(c(o).name)+' · '+esc(c(o).room)+'</h3>ID '+esc(c(o).code)+'<p>'+meals(o)+'</p>'+esc(o.note)+'</article>').join('')+'</div>'
 win.document.title='TDC '+report+' '+d
 win.document.head.insertAdjacentHTML('beforeend','<style>@page{size:A4;margin:14mm;@bottom-right{content:counter(page) " / " counter(pages)}}body{font:11pt/1.35 Arial;color:#252525}header{border-bottom:3px solid #c6a14b;margin-bottom:16px}small{color:#765813;font-weight:bold;letter-spacing:1px}h1,h3,p{margin:6px 0}table{width:100%;border-collapse:collapse;text-align:left}th,td{border-bottom:1px solid #ccc;padding:6px}th{background:#f7efd9;border-top:1px solid #a78530}tr,article{break-inside:avoid}div{display:grid;grid-template-columns:1fr 1fr;gap:8px}article{padding:14px;border:1px dashed #888;min-height:38mm}thead{display:table-header-group}</style>')
 win.document.body.innerHTML=header+body
 paperStyle(win);win.print()
}
function csv(rows){
 const blob=new Blob([rows.map(r=>r.map(x=>'"'+String(x).replaceAll('"','""')+'"').join(',')).join('\r\n')],{type:'text/csv'})
 const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='TDC-'+page+'-'+s.day+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),500)
}
function reports(){
 const admin=page.startsWith('admin'),historyPage=page.endsWith('orderhistory')
 const filters=$('.filters-card')||$('.filters-grid')
 const table=$('main table'),body=table.querySelector('tbody')
 const options=picker('tdDay',opt('','All dates','')+Array.from(new Set(s.orders.map(x=>x.day))).sort().reverse().map(d=>opt(d,dayName(d))).join(''))
 const room=picker('tdRoom',opt('','All classes','')+s.classes.map(r=>opt(r,r)).join(''))
 filters.innerHTML=box(options+room+'<input id="tdSearch" placeholder="Order, student or meal">'+(historyPage?'<label><input type="checkbox" id="cases"> Issues only</label>':'')+btn('Download CSV','csv')+btn('Print','print'))+'<div id="tdTotals" class="tdnote"></div>'
 all('.pagination-container,.pagination-bar,.export-btns,.tabs-container,main .header-actions,main .button-group,main .search-wrapper,.kpi-trend,.pagination-footer').forEach(x=>x.remove())
 const header=historyPage?['Order','Student','Class','Items','Total','Status','Resolution']:admin?['Item','Units','Food sales']:['Order','Day','Student','Items','Grade','Food sales']
 table.querySelector('thead tr').innerHTML=header.map(x=>'<th>'+x+'</th>').join('')
 let data=[]
 function render(){
 const q=$('#tdSearch').value.trim().toLowerCase()
 const rows=s.orders.slice().reverse().filter(o=>{
 const c=s.students[o.child]
 return (!$('#tdDay').value||o.day===$('#tdDay').value)&&(!$('#tdRoom').value||c.room===$('#tdRoom').value)&&(!$('#cases')?.checked||o.issue)&&[o.id,c.code,c.name,describe(o)].join(' ').toLowerCase().includes(q)
 })
 const paid=rows.filter(Ops.paid),sales=paid.reduce((t,o)=>t+o.total-(o.refund||0)-(o.fee??s.breaks[o.b].fee),0),fees=paid.reduce((v,o)=>v+(o.fee??s.breaks[o.b].fee),0)
 const items=s.menu.map((m,i)=>({name:m.name,n:paid.reduce((n,o)=>n+o.lines.reduce((a,l,j)=>a+(l.i===i&&j!==o.refundLine?l.q:0),0),0),price:m.price,value:paid.reduce((v,o)=>v+o.lines.reduce((u,l,j)=>u+(l.i===i&&j!==o.refundLine?l.q*(l.price??m.price):0),0),0)})).filter(m=>m.n).sort((a,b)=>b.n-a.n)
 txt('#tdTotals',paid.length+' paid orders · Food sales '+cash(sales)+' · Refunds '+cash(rows.reduce((v,o)=>v+(o.refund||0),0))+(admin?' · Net TDC fees '+cash(fees):''))
 data=historyPage?rows.map(o=>[o.id+' · '+o.day,s.students[o.child].name,s.students[o.child].room,describe(o),cash(o.total),o.status,[o.issue,o.caseStatus,...(o.notes||[]),o.verdict,o.refund?cash(o.refund):''].filter(Boolean).join(' · ')]):admin?items.map(m=>[m.name,m.n,cash(m.value)]):paid.map(o=>[o.id,o.day,s.students[o.child].name,describe(o),s.students[o.child].room,cash(o.total-(o.refund||0)-(o.fee??s.breaks[o.b].fee))])
 body.innerHTML=data.map((row,i)=>'<tr>'+row.map((v,j)=>'<td>'+esc(v)+(historyPage&&j===6?actions(rows[i]):'')+'</td>').join('')+'</tr>').join('')||'<tr><td colspan="7">No matching records</td></tr>'
 if(!historyPage&&admin){
 all('.kpi-value').forEach((x,i)=>{x.removeAttribute('data-count');set(x,[items.reduce((n,m)=>n+m.n,0),cash(sales),cash(fees)][i])});set(all('.kpi-label')[2],'Net service fees')
 }else if(!historyPage){
 const cards=all('.chart-card')
 if(cards[0])cards[0].innerHTML='<h3>Food sales by day</h3>'+[...new Set(paid.map(o=>o.day))].map(d=>box(dayName(d)+' · '+cash(paid.filter(o=>o.day===d).reduce((n,o)=>n+o.total-(o.refund||0)-(o.fee??s.breaks[o.b].fee),0)))).join('')
 if(cards[1])cards[1].innerHTML='<h3>Most ordered</h3>'+items.slice(0,5).map(m=>box(m.name+' · '+m.n+' units')).join('')
 }
 }
 function actions(o){
 if(!Ops.paid(o)||o.refund)return ''
 if(admin)return o.verdict==='Verified'?btn('Refund','refund:'+o.id):''
 if(!o.issue)return btn('Report','issue:'+o.id)
 return o.verdict?'':btn('Verify','verify:'+o.id)+btn('Decline','decline:'+o.id)
 }
 render();filters.oninput=render;return cmd=>{if(cmd==='csv')csv([header,...data])}
}
function users(){
 const body=$('.data-table tbody'),tabs=$('.card-header .tabs')
 let role='Student'
 const roles=['School Manager','Student','Parent','Canteen Manager','Kitchen Staff']
 $('.page-header .header-actions').innerHTML=box(btn('Add user','adduser')+btn('Export CSV','csv'))
 $('.sort-by').innerHTML='<input class="tdpick" id="userQuery" placeholder="Name or ID">'
 all('.pagination,.pagination-container,.pagination-footer').forEach(x=>x.remove())
 const rows=()=>[...s.students.map((v,i)=>({...v,role:'Student',ref:'students',i})),...s.parents.map((v,i)=>({...v,role:'Parent',ref:'parents',i})),...s.staff.map((v,i)=>({...v,ref:'staff',i}))]
 function staffAction(action,info){
  try{config(y=>TDCStaff.schoolChange(y,action,info),'Staff '+action+' · '+(info.code||info.name))}
  catch(err){notice635(err.message)}
 }
 const status=x=>x.ref==='staff'?TDCStaff.status(x):x.disabled?'Inactive':'Active'
 function access(x){
  if(x.ref!=='staff')return btn(x.disabled?'Activate':'Deactivate','toggle:'+x.ref+':'+x.i)
  if(x.invitationPending)return btn('Simulate activation','invite:staff:'+x.i)
  return btn(x.disabled?'Reactivate':'Deactivate','toggle:staff:'+x.i)+btn('Assign role','assign:'+x.i)
 }
 function draw(){
 tabs.innerHTML=roles.map((r,i)=>'<button class="tab '+(role===r?'active':'')+'" data-op="role:'+i+'">'+r+'</button>').join('')
 body.innerHTML=rows().filter(x=>x.role===role&&(x.name+' '+x.code).toLowerCase().includes($('#userQuery').value.toLowerCase())).map(x=>'<tr><td></td><td>'+esc(x.name)+' · '+x.code+'</td><td>'+x.role+'</td><td>'+status(x)+'</td><td>'+btn('Edit','rename:'+x.ref+':'+x.i)+access(x)+'</td></tr>').join('')
 }
 $('#userQuery').oninput=draw;draw()
 return (cmd,a,i)=>{
 if(cmd==='role'){role=roles[a];draw()}
 if(cmd==='csv')csv([['ID','Name','Role','Status'],...rows().map(x=>[x.code,x.name,x.role,status(x)])])
 if(cmd==='invite')return staffAction('activate',s.staff[i])
 if(cmd==='toggle'&&a==='staff'){
  const u=s.staff[i]
  if(u.disabled||confirm('Deactivate '+u.name+'? Their history will be kept.'))staffAction(u.disabled?'enable':'disable',u)
  return
 }
 if(cmd==='toggle')config(y=>{y[a][i].disabled=!y[a][i].disabled},'Changed access for '+s[a][i].code)
 if(cmd==='assign'){
 const v=prompt('Choose 1 School Manager, 2 Canteen Manager, 3 Kitchen Staff')
 if(['1','2','3'].includes(v))staffAction('assign',{code:s.staff[a].code,role:['School Manager','Canteen Manager','Kitchen Staff'][+v-1]})
 }
 if(['rename','adduser'].includes(cmd)){
 const name=prompt('Fictional full name',cmd==='rename'?s[a][i].name:'')?.trim()
 if(!name)return
 if(cmd==='rename'&&a==='staff')return staffAction('edit',{code:s.staff[i].code,name})
 if(cmd==='adduser'&&role!=='Student'&&role!=='Parent')return staffAction('create',{name,role})
 if(!/^[\p{L} .'-]{2,45}$/u.test(name))return notice635('Use letters and spaces for a fictional name.')
 config(y=>{
 if(cmd==='rename')y[a][i].name=name
 else if(role==='Student')y.students.push({name,code:String(10401+y.students.length),parent:0,room:y.classes[0],balance:0})
 else if(role==='Parent')y.parents.push({name,code:'P'+(101+y.parents.length)})

 },cmd+' '+name)
 }
 }
}
function initCart(){
 const icon=document.createElement('button')
 icon.id='headerCart'
 icon.innerHTML='<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M1 3h3l3 13h12l3-9H5"/><circle cx="9" cy="20" r="1.3"/><circle cx="18" cy="20" r="1.3"/></svg><span></span>'
 const drawer=document.createElement('dialog')
 drawer.id='activeCart'
 document.body.append(drawer)
 icon.querySelector('span').before('Cart')
 const mobile=$('.familyBrand'),desktop=$('main > header :is(.header-right,.header-actions)')||$('main > header')
 function placeCart(){
 const bar=mobile&&getComputedStyle(mobile).display!=='none'?mobile:desktop
 if(!bar||icon.parentElement===bar)return
 if(bar===mobile)bar.insertBefore(icon,bar.querySelector('button,#tdSupportTop'))
 else if(bar.matches('header'))bar.append(icon)
 else bar.insertBefore(icon,bar.querySelector(':scope > .icon-btn,:scope > a'))
 }
 placeCart()
 life652.on(window,'resize',placeCart)
 life652.observer(placeCart).observe(document.body,{attributes:true,attributeFilter:['data-layout']})
 if(mobile)life652.observer(placeCart,ResizeObserver).observe(mobile)
 function refresh(data=s){
 const {items,b,d}=familySlot(data),n=items.reduce((t,l)=>t+l.q,0)
 icon.lastChild.textContent=n;icon.lastChild.hidden=!n
 icon.title=icon.ariaLabel='Quick cart · '+data.students[data.active].name+' · '+(d?dayName(d)+' · Break '+(b+1):'Closed')+' · '+n+' items'
 }
 window.refreshBadge=refresh
 const sync=()=>{refresh();if(page.endsWith('dashboard'))window.dispatchEvent(new Event('balancechange'))}
 function paint(method){
 const {items,b,d,key}=familySlot(s),subtotal=sum(items)
 const fee=items.length?TDC.serviceFee(subtotal):0,amount=subtotal+fee
 const heading=esc(child().name)+(d?' · '+dayName(d)+' · Break '+(b+1):' · Closed')
 drawer.innerHTML='<button class="exit" aria-label="Close cart">×</button><h2>Quick order cart</h2><p>'+heading+'</p>'
 drawer.firstChild.onclick=()=>drawer.close()
 if(!items.length){drawer.insertAdjacentHTML('beforeend','<p>This cart is empty.</p><a href="'+prefix+'dashboard.html">Browse meals →</a>');return}
 for(const l of items){
 const el=document.createElement('div');el.className='cartRow'
 el.innerHTML='<div><b>'+esc(s.menu[l.i].name)+'</b><br>'+cash(s.menu[l.i].price*l.q)+'</div><button aria-label="Remove one">−</button>'+l.q+'<button aria-label="Add one">+</button>'
 el.querySelectorAll('button').forEach((button,i)=>{
 button.disabled=!!method||i===1&&l.q>=Ops.left(s,d,b,l.i)
 button.onclick=()=>{
 const next=structuredClone(s),lines=next.quickCarts[key]
 lines.find(v=>v.i===l.i).q+=i?1:-1
 next.quickCarts[key]=lines.filter(x=>x.q)
 try{write(next,false);sync();paint()}catch(e){notice635(e.message)}
 }
 })
 drawer.append(el)
 }
 drawer.insertAdjacentHTML('beforeend','<p>Service fee · '+cash(fee)+'</p><h3>Total · '+cash(amount)+'</h3><p>Wallet available · '+cash(TDC.available(s,s.active))+'</p>')
 function action(text,fn){
 const button=document.createElement('button');button.className='cartAction';button.textContent=text;button.onclick=fn;drawer.append(button)
 }
 if(!method){
 action('Pay by Wallet',()=>paint('wallet'));action('Pay by Card',()=>paint('card'))
 return
 }
 const request={type:'confirm',entries:items.map(l=>({...l,d,b})),method,student}
 const payCard=cardPicker(method==='card'?'Payment card':'Top-up card')
 if(method==='card')drawer.append(payCard)
 action('Edit cart',()=>paint())
 try{Ops.apply(s,request)}catch(e){
 const error=document.createElement('p');error.textContent=e.message;drawer.append(error)
 if(e.message.includes('Insufficient available')&&mayFund()){
 error.textContent='Wallet shortfall · '+cash(amount-TDC.available(s,s.active))
 action('Top Up',()=>fundShortfall(amount,null,()=>{sync();paint(method)}))
 action('Pay by Card',()=>paint('card'))
 }
 return
 }
 action('Confirm demo '+method+' payment',()=>{
 try{
 if(method==='card')request.card=payCard.querySelector('select').value
 const next=Ops.apply(s,request);delete next.quickCarts[key];write(next,false)
 drawer.close();sync()
 paymentReceipt627(amount,method,['#'+next.orders.at(-1).id],()=>{
 if(!page.endsWith('menuorder')&&!page.endsWith('dashboard'))nav652.reload()
 })
 }catch(e){notice635(e.message)}
 })
 }
 icon.onclick=()=>{paint();drawer.showModal()}
 drawer.addEventListener('click',e=>{if(e.target===drawer&&e.clientX<drawer.getBoundingClientRect().left)drawer.close()})
 refresh()
}

// Demo vault. Only catalogue IDs persist, scoped to the account (not the parent's selected child).
const demoCards=[
 {id:'demo-v1',bank:'ADCB',brand:'Visa',digits:'7890',expiry:'08/30'},
 {id:'demo-m1',bank:'Emirates NBD',brand:'Mastercard',digits:'8888',expiry:'12/31'},
 {id:'demo-v2',bank:'Mashreq',brand:'Visa',digits:'4242',expiry:'05/32'},
 {id:'demo-m2',bank:'Demo Bank',brand:'Mastercard',digits:'6371',expiry:'04/31'}
]
const vaultKey=()=>student?'student-'+s.active:'parent-'+child().parent
const cardInfo=id=>demoCards.find(c=>c.id===id)
const cardIds=()=>s.demoCards?.[vaultKey()]?.filter(cardInfo)??(student?[]:['demo-v1'])
const cardCaption=c=>c.brand+' •••• '+c.digits+' · '+c.expiry
const mayFund=()=>!child().disabled
const noFunding='This student account is inactive.'
function savedOptions(){
 const ids=cardIds()
 return ids.map((id,i)=>'<option value="'+id+'">'+cardCaption(cardInfo(id))+(i?'':' · Default')+'</option>').join('')+'<option value="demo-once">One-time demo card</option>'
}
function cardPicker(label='Payment card'){
 const node=document.createElement('label')
 node.style.cssText='display:block;font-size:14px;font-weight:600;margin:12px 0;min-width:0'
 node.textContent=label
 const select=document.createElement('select')
 select.className='demoPayment';select.innerHTML=savedOptions()
 select.style.cssText='display:block;font:inherit;font-weight:400;margin:6px 0;padding:11px 8px;border:1px solid #dedbd1;border-radius:9px;width:100%;background:white;color:#332e26'
 node.append(select);return node
}
// Keep the checkout, cart, selected dates and notes in place while funding the wallet.
function paymentReceipt627(amount,method,ids,after){
 const receipt=document.createElement('dialog')
 receipt.className='tdShortfall paid627'
 receipt.setAttribute('aria-label','Order confirmed')
 receipt.innerHTML='<h2>Order confirmed</h2><p>'+esc(child().name)+'</p><section class="receipt627"><strong>'+cash(amount)+' reserved</strong> · '+(method==='wallet'?'Wallet':'Card')+'<br>'+esc(ids.join(' · '))+'</section><p>Funds will be charged at each break’s cut-off. Demo only.</p><button type="button" class="tdbtn">Done</button>'
 receipt.querySelector('button').onclick=()=>receipt.close()
 receipt.onclose=()=>{receipt.remove();after()}
 document.body.append(receipt);receipt.showModal()
}
function fundShortfall(total,preferred,resume){
 const available=TDC.available(s,s.active),gap=total-available
 if(!mayFund()||gap<=0||document.querySelector('.tdShortfall[open]'))return
 const dialog=document.createElement('dialog')
 dialog.className='tdShortfall'
 dialog.setAttribute('aria-labelledby','tdShortfallTitle')
 dialog.innerHTML='<form><h2 id="tdShortfallTitle">Top Up Wallet</h2><p>'+esc(child().name)+' · Demo wallet</p>'+
  '<dl><div><dt>Available balance</dt><dd>'+cash(available)+'</dd></div><div><dt>Order total</dt><dd>'+cash(total)+'</dd></div><div><dt>Amount needed</dt><dd>'+cash(gap)+'</dd></div></dl>'+
  '<label>Top-up amount (AED)<input type="number" autofocus inputmode="decimal" required min="0.01" max="300" step="0.01" value="'+(Math.min(gap,30000)/100).toFixed(2)+'"></label>'+
  '<small>Up to AED 300 per top-up. No real charge. Confirm your order separately.</small>'+
  '<p role="alert"></p><div class="fundActions"><button type="button">Cancel</button><button type="submit">Top Up</button></div></form>'
 const picker=cardPicker('Payment method'),select=picker.querySelector('select')
 if(preferred)select.value=preferred
 const error=dialog.querySelector('[role=alert]')
 error.before(picker)
 const amountInput=dialog.querySelector('input')
 amountInput.oninput=()=>{dialog.querySelector('[type=submit]').textContent=amountInput.validity.valid?'Top Up '+cash(Math.round(amountInput.valueAsNumber*100)):'Top Up'}
 amountInput.oninput()
 dialog.querySelector('button').onclick=()=>dialog.close()
 dialog.onclose=()=>dialog.remove()
 dialog.querySelector('form').onsubmit=e=>{
  e.preventDefault()
  if(!dialog.open)return
  const amount=Math.round(dialog.querySelector('input').valueAsNumber*100)
  try{write(Ops.apply(s,{type:'fund',amount,card:select.value,student}),false)}
  catch(err){error.textContent=err.message;return}
  dialog.close()
  resume()
 }
 document.body.append(dialog)
 dialog.showModal()
}
function walletPage(){
 const primary=$('#card'),topup=$('#topup'),message=$('#vaultStatus')
 const input=topup.querySelector('input[type=number]'),summary=topup.querySelectorAll('.stat-value')
 const choose=cardPicker()
 input.parentElement.after(choose)
 const select=choose.querySelector('select')
 function status(msg,error=false){message.textContent=msg;message.classList.toggle('error',error)}
 function change(ids,msg){
  const next=structuredClone(s);next.demoCards??={};next.demoCards[vaultKey()]=ids
  try{write(next,false);draw();status(msg)}catch(err){status(err.message,true)}
 }
 function draw(){
  const ids=cardIds(),available=demoCards.filter(c=>!ids.includes(c.id))
  select.innerHTML=savedOptions()
  $('#vaultList').innerHTML=ids.map((id,i)=>{
   const c=cardInfo(id)
   const holder=student?child().name:s.parents[child().parent].name
   return `<article class="stat-card ATMCard ${i?'':'active-card'}" data-sample="${id}">
    <div class="cardFace">
     <div class="vaultBrand"><strong>${c.bank}</strong>${i?'':'<span>Default</span>'}</div>
     <img src="images/chip.gif" class="card_chip" alt="">
     <div class="card_number">•••• &nbsp; •••• &nbsp; •••• &nbsp; ${c.digits}</div>
     <div class="vaultFoot">
      <div><div class="card_expiry">Expires ${c.expiry}</div><div class="card_name">${esc(holder)}</div></div>
      <span class="vaultNetwork ${c.brand}">${c.brand}</span>
     </div>
    </div>
    <div class="vaultActions">
     ${i?'<button data-default="'+id+'">Set as default</button>':''}
     <button data-remove="${id}" aria-label="Remove ${c.brand} ending ${c.digits}">Remove</button>
    </div>
   </article>`
  }).join('')||'<p>No saved cards yet. You can still use a one-time demo card.</p>'
  $('#demoCardSample').innerHTML=available.map(c=>'<option value="'+c.id+'">'+cardCaption(c)+'</option>').join('')
  $('#saveDemoCard').disabled=$('#demoCardSample').disabled=!available.length
  $('#sampleForm').hidden=!available.length
  $('#samplesUsed').hidden=!!available.length
 }
 primary.onclick=e=>{
  const b=e.target.closest('button');if(!b)return
  const ids=cardIds(),id=b.dataset.remove||b.dataset.default
  if(b.id==='saveDemoCard'){
   const sample=$('#demoCardSample').value
   if(!cardInfo(sample)||ids.includes(sample))return status('Choose an unused demo card.',true)
   change([...ids,sample],cardCaption(cardInfo(sample))+' saved.'+(!ids.length?' This is your default card.':''))
  }else if(ids.includes(id)){
   const rest=ids.filter(x=>x!==id)
   if(b.dataset.remove){
    if(confirm('Remove '+cardCaption(cardInfo(id))+'?'))change(rest,'Card removed.'+(!rest.length?' No saved cards remain.':id===ids[0]?' Your next saved card is now the default.':''))
   }else change([id,...rest],cardCaption(cardInfo(id))+' is now the default.')
  }
 }
 const tabs=all('.ActionBtnTabs .tab-btn')
 function tab(name){
  tabs.forEach(t=>{const on=t.dataset.tab===name;t.classList.toggle('active',on);t.setAttribute('aria-pressed',String(on))})
  primary.classList.toggle('active',name==='card');topup.classList.toggle('active',name==='topup')
 }
 tabs.forEach(t=>t.onclick=()=>{tab(t.dataset.tab);window.tdcMotion?.enter(t.dataset.tab==='card'?primary:topup);status('');if(!window.tdcSections?.selecting&&location.protocol.startsWith('http'))window.history.replaceState(null,'','?'+(t.dataset.tab==='card'?'Card':'Topup'))})
 tab(location.search.toLowerCase().includes('topup')?'topup':'card')
 txt('#topup h2','Top-Up · '+child().name)
 txt('#topup h2 + p','Demo payments only. No real charges.')
 if(!student)topup.querySelector('section').before(Object.assign(document.createElement('div'),{innerHTML:box(studentPick())}))
 const pay=topup.querySelector('.payWalletBtn'),result=$('#walletStatus')
 const update=()=>{set(summary[0],cash(TDC.available(s,s.active)));set(summary[1],cash(input.validity.valid?Math.round(+input.value*100):0))}
 input.oninput=()=>{update();result.textContent=''}
 draw();update()
 if(!mayFund()){pay.disabled=input.disabled=select.disabled=true;result.textContent=noFunding;return}
 pay.onclick=()=>{
  if(!input.value||!input.checkValidity()){result.textContent='Enter AED 0.01 to 300 with up to two decimal places.';return}
  const amount=Math.round(+input.value*100),card=select.value
  if(mutate({type:'fund',amount,card},false)){
   input.value='';update()
   result.textContent=cash(amount)+' added using '+(cardInfo(card)?cardCaption(cardInfo(card)):'a one-time demo card')+'.'
  }
 }
}

function integrations(){
 let action=()=>{}
 const name=page
 const isSchedule=['parentpre-order','studentpre-order'].includes(page)
 if(page.startsWith('kitchen')&&inactive(new URLSearchParams(location.search).get('manager')==='1'?'Canteen Manager':'Kitchen Staff')||page.startsWith('canteenmanager')&&inactive('Canteen Manager')){
 $('main').innerHTML='<div class="tdnote">No active staff for this role. <a href="demo.html">Return to demo</a></div>';return true
 }
 const family=page.startsWith('parent')||student
 if(family&&!Rules641.familyAccount(s,student)){
 $('main').innerHTML='<div class="tdnote">This account is inactive. Contact the School Manager. <a href="demo.html">Return to demo</a></div>';return true
 }
 if(family&&typeof familySlot==='function'&&!/(dashboard|cart|menuorder|preorder-meal-edit|paywallet|payprocesscard)$/.test(page))initCart()
 if(window.quickMeals&&page.endsWith("dashboard")){plan(false,true);return true}
 if(isSchedule||['parentmenuorder','studentmenuorder'].includes(page)){plan(isSchedule);return true}
 if(page===prefix+'addfund'){fund();txt('#addFundBtn','Top-Up')}
 if(page===prefix+'paythecard')walletPage()
 if(page===prefix+'settingalert'){
 const panel=$('#preferences'),id=student?'student'+s.active:'parent',prefs=s.alertPrefs?.[id]||{}
 const alerts=['Meal pickup alerts','Low balance warning','Weekly nutrition report','Email digest']
 panel.innerHTML=`<small>ACCOUNT PREFERENCES</small><h1>Settings</h1>
 <form><div class="prefGrid"><section id="notifications"><h2>Notifications</h2>
 <div class="prefContact" id="contact"><label>Mobile number<input type="tel" required minlength="7" maxlength="24" value="${esc(prefs.phone||'+971 (55) 012-3456')}"></label><span>Verified</span></div>
 ${alerts.map((label,i)=>'<label class="prefLine">'+label+'<input type="checkbox" role="switch" '+((prefs.flags?.[i]??i!==2)?'checked':'')+'></label>').join('')}
 <p>Demo only. No messages are sent.</p></section>
 ${student?'':'<section id="limits"><h2>Daily spending limits</h2><p>Set a daily limit per child. Enter 0 for no limit.</p>'+familyIds().map(i=>s.students[i]).map(c=>'<label class="prefLimit">'+esc(c.name)+' · '+esc(c.room)+'<span>AED<input required type="number" min="0" step="0.01" value="'+((c.cap||0)/100).toFixed(2)+'"></span></label>').join('')+'</section>'}</div>
 <div class="prefSave"><output role="status"></output><button>Save settings</button></div></form>`
 if(!student){
 const children=familyIds().map(i=>s.students[i])
 let managed=familyIds().find(i=>location.hash==='#food-'+i)??familyIds()[0],only=false,showAll=false
 panel.insertAdjacentHTML('beforeend','<section class="foodRules"><h2>Food blacklist</h2><p>Changes save automatically and apply to new orders only.</p><div class="ruleChildren">'+
 children.map((c,i)=>'<button id="food-'+familyIds()[i]+'" type="button">'+esc(c.name)+'<span></span></button>').join('')+
 '</div><div class="ruleTools"><input type="search" aria-label="Search menu items" placeholder="Search menu items"><div><button type="button">All items</button><button type="button">Blocked items</button></div></div><p role="status"></p><div class="ruleRows"></div><button class="ruleMore" type="button">View all</button></section>')
 const rules=panel.querySelector('.foodRules'),list=rules.querySelector('.ruleRows'),search=rules.querySelector('input'),more=rules.querySelector('.ruleMore')
 function refreshRules(){
  rules.querySelectorAll('.ruleChildren button').forEach((el,i)=>{
   el.setAttribute('aria-pressed',familyIds()[i]===managed)
   el.querySelector('span').textContent=s.menu.filter((_,j)=>Ops.blocked(s,familyIds()[i],j)).length+' blocked'
  })
  rules.querySelectorAll('.ruleTools button').forEach((el,i)=>el.setAttribute('aria-pressed',!!i===only))
  const matches=s.menu.map((m,i)=>({m,i})).filter(({m,i})=>(!only||Ops.blocked(s,managed,i))&&m.name.toLowerCase().includes(search.value.toLowerCase().trim()))
  list.innerHTML=matches.slice(0,showAll?matches.length:8).map(({m,i})=>{
   const blocked=Ops.blocked(s,managed,i)
   if(s.students[managed].medicalItems?.includes(i))return '<button type="button" disabled><span>'+esc(m.name)+'<small>Medical restriction · Contact the school</small></span></button>'
   return '<button type="button" role="switch" aria-label="Block '+esc(m.name)+'" aria-checked="'+blocked+'" data-meal="'+i+'"><span>'+esc(m.name)+'<small>'+(blocked?'Blocked':'Allowed')+'</small></span><i aria-hidden="true"></i></button>'
  }).join('')||'<p>'+(search.value?'No matching meals.':'No blocked meals.')+'</p>'
  more.hidden=showAll||matches.length<=8
  more.textContent='View all ('+matches.length+')'
  const conflicts=s.orders.filter(o=>o.child===managed&&o.day>=s.day&&!Ops.historyGroup(o)&&o.lines.some(l=>Ops.blocked(s,managed,l.i)))
  rules.querySelector('p[role=status]').textContent=conflicts.length?'Existing orders with blocked items remain unchanged. '+conflicts.map(o=>'#'+o.id).join(', '):''
 }
 rules.querySelectorAll('.ruleChildren button').forEach((el,i)=>el.onclick=()=>{managed=familyIds()[i];showAll=false;refreshRules()})
 rules.querySelectorAll('.ruleTools button').forEach((el,i)=>el.onclick=()=>{only=!!i;showAll=false;refreshRules()})
 search.oninput=()=>{showAll=false;refreshRules()}
 more.onclick=()=>{showAll=true;refreshRules();list.querySelectorAll('button')[8]?.focus()}
 list.onclick=e=>{
  const button=e.target.closest('[data-meal]')
  if(!button)return
  const next=structuredClone(s),c=next.students[managed],items=new Set(c.blockedItems||[]),i=+button.dataset.meal
  if(items.has(i))items.delete(i);else items.add(i)
  c.blockedItems=[...items]
  try{write(next,false);refreshRules();(list.querySelector('[data-meal="'+i+'"]')||list.querySelector('button')||search).focus({preventScroll:true})}
  catch(error){rules.querySelector('p[role=status]').textContent=error.message}
 }
 refreshRules()
 if(/^#food-[0-9]+$/.test(location.hash))rules.scrollIntoView({block:'center'})
 }
 const phone=panel.querySelector('input[type=tel]')
 const verify=()=>{const ok=phone.value==='+971 (55) 012-3456';const badge=panel.querySelector('.prefContact span');badge.textContent=ok?'✓ Verified':'Unverified';badge.classList.toggle('pending',!ok)}
 verify();phone.oninput=verify
 if(['#notifications','#contact','#limits'].includes(location.hash)){
 const target=$(location.hash)
 if(target){target.style.scrollMarginTop='95px';target.scrollIntoView({block:'start'});target.querySelector('input')?.focus({preventScroll:true})}
 }
 const preferencesForm=panel.querySelector('form')
 const readFields=()=>JSON.stringify([...preferencesForm.querySelectorAll('input')].map(el=>el.type==='checkbox'?el.checked:el.value))
 let savedFields=readFields()
 const updateSave=()=>{
  const changed=readFields()!==savedFields
  preferencesForm.querySelector('.prefSave button').disabled=!changed
  set(preferencesForm.querySelector('output'),changed?'Unsaved changes':'Settings saved')
 }
 preferencesForm.oninput=updateSave
 updateSave()
 panel.querySelector('form').onsubmit=e=>{
 e.preventDefault()
 const next=structuredClone(s)
 if(!/^[+0-9 ()-]{7,24}$/.test(phone.value)){set(panel.querySelector('output'),'Enter a valid phone number');return}
 next.alertPrefs??={}
 next.alertPrefs[id]={phone:phone.value,flags:all('#preferences .prefLine input[type=checkbox]').map(el=>el.checked)}
 if(!student)all('.prefLimit input').forEach((el,i)=>next.students[familyIds()[i]].cap=Math.round(+el.value*100))
 try{write(next,false);savedFields=readFields();updateSave()}catch(error){notice635(error.message)}
 }
 }
 if(page==='schoolmanageruser')action=users()
 if(['schoolmanagerorderhistory','adminpanelorderhistory','adminpanelreports','schoolmanagersalesreport'].includes(page))action=reports()
 if(page==='adminpaneldashboard'){
 const paid=today().filter(Ops.paid)
 const totals=s.menu.map((m,i)=>({i,...m,count:paid.reduce((n,o)=>n+o.lines.reduce((v,l,j)=>v+(l.i===i&&j!==o.refundLine?l.q:0),0),0)})).sort((a,b)=>b.count-a.count)
 all('.selling-item').forEach((el,i)=>{
 const m=totals[i];el.querySelector('img').src=img(m.i);el.querySelector('img').alt=m.name
 set(el.querySelector('.item-name'),m.count?m.name:'—');set(el.querySelector('.item-meta'),m.count+' sold today');set(el.querySelector('.item-price'),cash(m.count*m.price));el.querySelector('.item-change')?.remove()
 })
 $('.view-all').href='adminpanelorderhistory.html'
 $('.bottom-grid tbody').innerHTML=today().slice(0,5).map(o=>'<tr><td>#'+o.id+'</td><td>'+s.school+'</td><td>'+esc(s.students[o.child].name)+'</td><td>'+cash(Ops.paid(o)?o.total-(o.refund||0):0)+'</td><td>'+o.status+'</td></tr>').join('')
 const rows=today(),total=rows.length
 const progress=(title,n,max=total)=>'<div class="tdBreak">'+esc(title)+'<b>'+n+'</b></div><progress value="'+n+'" max="'+(max||1)+'"></progress>'
 const chart=(title,content)=>'<section class="chart-card"><h3>'+title+'</h3>'+content+'</section>'
 const openCases=s.orders.filter(o=>o.issue&&!o.verdict),verified=s.orders.filter(o=>o.verdict==='Verified'&&!o.refund)
 const net=paid.reduce((v,o)=>v+o.total-(o.refund||0),0)
 $('.charts-grid').innerHTML=chart('Sales by break',s.breaks.map((br,b)=>{
 const part=paid.filter(o=>o.b===b),sales=part.reduce((v,o)=>v+o.total-(o.refund||0),0)
 return '<div class="tdBreak">'+esc(br.name)+'<b>'+cash(sales)+'</b></div><progress value="'+sales+'" max="'+(net||1)+'"></progress>'
 }).join(''))+chart('Service progress',['In Queue','Preparing','Ready','Dispatched','Completed'].map(k=>progress(k,rows.filter(o=>k==='Completed'?Ops.historyGroup(o)==='Completed':Ops.stage(s,o)===k).length)).join(''))+chart('Order reviews',progress('Awaiting school',openCases.length,s.orders.length)+progress('Verified',verified.length,s.orders.length)+progress('Refunded',s.orders.filter(o=>o.refund).length,s.orders.length)+'<a href="adminpanelorderhistory.html">Review cases →</a>')
 const header=$('main header')
 header.querySelector('p').textContent='School operations and payments'
 header.querySelector('.header-actions').innerHTML='<a href="adminpanelreports.html" class="tdbtn">Sales report →</a>'
 header.insertAdjacentHTML('afterend','<div class="tdOverview"><div><p>'+esc(s.school)+' · '+dayName(s.day)+'</p><strong>'+rows.filter(o=>Ops.historyGroup(o)==='Completed').length+' of '+total+' orders fulfilled</strong></div><a href="adminpanelorderhistory.html">'+verified.length+' verified for review →</a></div>')
 all('.stat-value').forEach((x,i)=>{const n=[1,s.students.length,total,cash(net)][i];x.dataset.target=i===3?net/100:n;set(x,n)})
 }
 if(page==='adminpaneluserrolepermission'){
 $('main .header-actions')?.remove()
 $('.table-body').innerHTML=[['Kitchen Staff','Prepare and mark orders ready','prepare'],['Kitchen Staff','Confirm pickup and classroom distribution','collect'],['Canteen Manager','Change TDC stock allocations','stock']].map(([role,label,k])=>'<div class="table-row"><b>'+role+'</b><div class="role-description">'+label+'</div><div>'+(s.permissions[k]?'Enabled':'Disabled')+'</div>'+btn('Change','perm:'+k)+'</div>').join('')+'<div class="tdnote">Simulation only · Recent changes<br>'+s.audit.slice(-5).map(esc).join('<br>')+'</div>'
 all('main .pagination-container,main .pagination').forEach(x=>x.remove())
 }
 if(manager){
 const header=$('.menu-grid')
 header?.insertAdjacentHTML('beforebegin','<details><summary>Stock by day and break</summary>'+box(picker('allocDay',Ops.schoolDays.filter(d=>d>=s.day).map(d=>opt(d,dayName(d))).join(''))+picker('allocBreak',s.breaks.map((r,i)=>opt(i,r.name)).join(''))+picker('allocItem',s.menu.map((m,i)=>opt(i,m.name)).join(''))+btn('Edit allocation','alloc'))+'</details>'+box('<a href="kitchendashboard.html">Kitchen operations →</a>'))
 }
 if(page==='schoolmanagerdashboard')handle(all('button').find(x=>x.textContent.trim()==='View All History'),()=>nav652.href='schoolmanagerorderhistory.html')
 life652.on(document,'change',e=>{
 if(e.target.id!=='tdchild')return
 const model=structuredClone(s);model.active=+e.target.value
 try{write(model,false)}catch(error){e.target.value=s.active;return notice635(error.message)}
 const row=e.target.closest('.tdrow');row.remove()
 if(page==='parentspaythecard'){nav652.replace(location.pathname+'?Topup');return}
 if(page==='parentsaddfund'){$('#amountInput').value='';$('#successMsg').style.display='none';fund();fadeContent($('.wallet-box'))}
 $('#tdchild')?.focus({preventScroll:true})
 })
 life652.on(document,'click',e=>{
 const op=e.target.closest('[data-op]')?.dataset.op
 if(!op)return
 e.preventDefault()
 const [cmd,id,i]=op.split(':'),o=s.orders.find(x=>x.id===id)
 try{
 action(cmd,id,i)
 if(cmd==='print')window.print()
 if(cmd==='ledger')walletActivity635()
 if(cmd==='cancel')confirm637([s.orders.find(x=>x.id===id)],()=>mutate({type:'cancel',id}))
 if(cmd==='edit'){
 const n=prompt('Choose a meal number\n'+s.menu.map((x,j)=>(j+1)+' · '+x.name+' · '+cash(x.price+TDC.serviceFee(x.price))).join('\n'))
 if(n&&s.menu[+n-1])mutate({type:'edit',id,i:+n-1})
 }
 if(cmd==='issue'){
 const v=prompt('Issue for #'+id+' · 1 Missing, 2 Incorrect, 3 Damaged, 4 Other')
 if(['1','2','3','4'].includes(v))mutate({type:'issue',id,reason:['Missing','Incorrect','Damaged','Other'][+v-1]})
 }
 if(cmd==='verify'||cmd==='decline')mutate({type:'verify',id,approve:cmd==='verify'})
 if(cmd==='refund'){
 const v=prompt('0 · Full order including fee '+cash(o.total)+(o.status!=='Refund review'&&o.lines.length>1?'\nOr refund one complete item line without fee:\n'+o.lines.map((l,j)=>(j+1)+' · '+s.menu[l.i].name+' '+cash(l.q*(l.price??s.menu[l.i].price))).join('\n'):''),'0')
 if(v!==null&&/^\d+$/.test(v)&&(+v===0||o.lines.length>1&&o.lines[+v-1]))mutate({type:'refund',line:+v-1,id})
 }
 if(cmd==='perm')config(y=>y.permissions[id]=!y.permissions[id],'Changed '+id+' permission')
 if(cmd==='select'){
 const copy=structuredClone(s);copy.active=+id;write(copy,false)
 all('[data-op^="select:"]').forEach(el=>{const on=el.dataset.op==='select:'+s.active;el.setAttribute('aria-pressed',on);set(el,on?'Selected':'Select')})
 }
 if(cmd==='controls'){
 const cap=prompt('Daily cap in AED · 0 for no limit',(s.students[id].cap||0)/100)
 if(cap===null||!/^\d+(\.\d{1,2})?$/.test(cap))return
 config(y=>y.students[id].cap=Math.round(+cap*100),'Updated spending limit')
 }
 if(cmd==='alloc'){
 const d=$('#allocDay').value,b=+$('#allocBreak').value,i=+$('#allocItem').value
 const v=prompt(Ops.left(s,d,b,i)+' available. Set total digital allocation',Ops.stock(s,d,b,i))
 if(v!==null&&/^\d+$/.test(v))mutate({type:'alloc',d,b,i,n:+v})
 }
 }catch(err){notice635(err.message)}
 })
 return isSchedule
}

function start652(){
 try{run();window.tdcPainted=true}catch(e){window.tdcBootFailed=true;throw e}finally{delete document.documentElement.dataset.tdcStart}
}
if(document.readyState==='loading')life652.on(document,'DOMContentLoaded',()=>setTimeout(start652,0),{once:true})
else start652()
})()

})
