// Desktop Order Here. A cart belongs to one child, date and break.
// Weekly plans remain independent until the user explicitly saves a cart.
window.quickMeals=function({model,write,student,prefix,esc,cash,checkout,modal,picture,dayName,scheduled}){
 const thumbnail=(el,i)=>{if(i>4||i===3)return picture(el,i);el.alt=model().menu[i].name;el.src='images/menu/'+[3,2,1,3,4][i]+'.jpg'}
 const root=document.querySelector('.dashboard-container')
 document.body.classList.add('quickDesktop')
 root.id='quickMeals'
 const q=x=>root.querySelector(x)
 let s=model(),b=0,d,category='All items'
 const key=()=>[s.active,d,b].join(':')
 const basket=()=>s.quickCarts?.[key()]||[]
 const total=a=>a.reduce((n,l)=>n+l.q*s.menu[l.i].price,0)
 const name=i=>esc(s.menu[i].name)
 const child=()=>s.students[s.active]
 const money=()=>cash(TDC.available(s,s.active))
 function commit(edit){
  const next=structuredClone(s)
  edit(next)
  try{write(next,false);s=model();return true}catch(e){alert(e.message);return false}
 }
 function store(rows){
  if(commit(next=>{next.quickCarts??={};next.quickCarts[key()]=rows}))render()
 }
 root.innerHTML=`
 <div class="qmHeading"><h1><a class="tabletBrand" aria-label="Switch dashboards" href="demo.html"><img src="images/canteen_logo.png" alt="TDC"></a>Order meals</h1><div class="qmWallet"><a href="${prefix}paythecard.html" class="balance-pill"></a><a class="qmTop" href="${prefix}addfund.html">Top-Up</a></div></div>
 <div class="qmContext"><label>Ordering for<span id="qmChild"></span></label><div class="qmDate" role="status"></div></div>
 <div class="qmLayout"><div class="qmMenu">
 <a class="qmUpcoming"></a><div class="qmBreaks"><button>Break 1 · Morning</button><button>Break 2 · Afternoon</button><small></small></div>
 <div class="foodHost"></div></div>
 <div class="qmSide"><section class="qmCart" aria-live="polite"></section><section class="qmRecent"></section>
 <details class="qmStats"><summary>Account overview</summary><div></div></details></div></div>`
 root.insertAdjacentHTML('beforeend','<button id="viewCart"></button>')
 q('.qmSide').insertAdjacentHTML('afterbegin','<button id="closeCart">← Continue shopping</button>')
 q('#viewCart').onclick=()=>{root.classList.add('inCart');window.scrollTo(0,0);q('.qmSide').scrollTop=0;q('#closeCart').focus()}
 q('#closeCart').onclick=()=>{root.classList.remove('inCart');q('#viewCart').focus({preventScroll:true})}
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!document.querySelector('dialog[open]'))root.classList.remove('inCart')})

 const buttons=[...root.querySelectorAll('.qmBreaks button')]
 const childBox=q('#qmChild')
 childBox.innerHTML=student?esc(child().name):'<select aria-label="Choose child">'+s.students.slice(0,2).map((x,i)=>'<option value="'+i+'">'+esc(x.name+' · '+x.room)+'</option>').join('')+'</select>'
 if(!student)childBox.firstChild.onchange=e=>{
  if(!commit(next=>next.active=+e.target.value))e.target.value=s.active
  reset()
 }
 const food=familyMenu(q('.foodHost'),()=>({s,d,b,blacklist:student?null:confirmRestriction,open:!!d,stock:i=>Ops.left(s,d,b,i),rows:basket(),add:i=>adjust(i,1),thumbnail,cash}))
 q('#recentLink').onclick=()=>q('.qmRecent').scrollIntoView({block:'start'})
 function confirmRestriction(i,blocked,focus){
  const selected=s.active
  const popup=document.createElement('dialog')
  popup.className='mealConfirm'
  popup.setAttribute('aria-labelledby','mealConfirmTitle')
  popup.innerHTML='<form method="dialog"><button class="dismissMeal" aria-label="Close" value="cancel">×</button><h3 id="mealConfirmTitle">Blacklist</h3><p>Are you sure you want to '+(blocked?'allow':'blacklist')+' this meal?</p><button class="acceptMeal" value="yes">'+(blocked?'Yes, Allow':'Yes, Blacklist')+'</button></form>'
  document.body.append(popup)
  popup.onclick=e=>{if(e.target===popup)popup.close()}
  popup.onclose=()=>{
   popup.remove()
   if(popup.returnValue!=='yes'||selected!==s.active){focus.focus();return}
   if(commit(next=>{
    const c=next.students[selected],items=new Set(c.blockedItems||[])
    if(blocked)items.delete(i);else items.add(i)
    c.blockedItems=[...items]
   })){render();q('[data-restrict="'+i+'"]')?.focus({preventScroll:true})}
  }
  popup.showModal()
 }
 function reset(){food.reset();render()}
 buttons.forEach((el,i)=>el.onclick=()=>{b=i;reset()})
 function list(){food.draw()}
 function merge(additions){
  const rows=structuredClone(basket())
  for(const {i,q} of additions){
   const line=rows.find(l=>l.i===i)
   if(line)line.q+=q
   else rows.push({i,q})
  }
  return rows.filter(l=>l.q>0)
 }
 function problem(rows){
  const blocked=rows.find(l=>Ops.blocked(s,s.active,l.i))
  if(blocked)return s.menu[blocked.i].name+' is blocked for '+child().name+'. Remove it to continue.'
  if(!Ops.open(s,d,b))return 'Ordering is closed.'
  const issue=rows.find(l=>l.q>Ops.left(s,d,b,l.i))
  return issue?'Insufficient stock for '+s.menu[issue.i].name:''
 }
 function adjust(i,n){
  const a=merge([{i,q:n}])
  if(n>0&&problem(a))return alert(problem(a))
  store(a)
 }
 function cart(){
  const a=basket(),sub=total(a),fee=a.length?s.breaks[b].fee:0
  const dest=d?esc(child().name)+' · '+dayName(d)+' · Break '+(b+1):'Ordering closed'
  q('#viewCart').innerHTML='<span>'+a.reduce((n,l)=>n+l.q,0)+'</span> View cart <span>'+cash(sub+fee)+' ›</span>'
  q('#viewCart').hidden=!a.length
  const disabled=!a.length||problem(a)?'disabled':''
  const payment=method=>'<button data-pay="'+method+'" '+disabled+'>Pay by '+(method==='wallet'?'Wallet':'Card')+'</button>'
  q('.qmCart').innerHTML=`<h2>Order summary <small>${a.reduce((n,l)=>n+l.q,0)} item${a.reduce((n,l)=>n+l.q,0)===1?'':'s'}</small></h2>
  <div class="qmBody"><b>${dest}</b>
  ${a.map(l=>'<div class="qmLine"><span>'+name(l.i)+'</span><div><button aria-label="Remove one '+name(l.i)+'">−</button>'+l.q+'<button aria-label="Add one '+name(l.i)+'">+</button></div><strong>'+cash(l.q*s.menu[l.i].price)+'</strong></div>').join('')||'<p>Your cart is empty.</p>'}
  <hr><p>Subtotal <span>${cash(sub)}</span></p><p>Service fee <span>${cash(fee)}</span></p><p><strong>Total</strong><strong>${cash(sub+fee)}</strong></p>
  ${a.length&&problem(a)?'<small class="qmWarn">'+esc(problem(a))+'</small>':''}
  <div class="qmPay">${payment('wallet')}${payment('card')}</div>
  <button id="qmSave" ${!a.length?'disabled':''}>Save for later</button>
  <small>Saved meals do not reserve stock.</small></div>`
  root.querySelectorAll('.qmLine button').forEach((el,j)=>el.onclick=()=>adjust(a[Math.floor(j/2)].i,j%2?1:-1))
  const entries=a.map(l=>({...l,d,b}))
  q('.qmPay').querySelectorAll('button').forEach(button=>button.onclick=()=>checkout(entries,action=>{
   try{
    const result=Ops.apply(s,action)
    if(action.note)result.orders.at(-1).note=action.note
    delete result.quickCarts[key()]
    write(result,false);s=model()
    document.querySelector('.tdmodal[open]')?.close()
    render()
    modal('Order confirmed','<section>'+dest+'<br>'+cash(sub+fee)+' reserved · #'+esc(s.orders.at(-1).id)+'</section><a href="'+prefix+'orderhistory.html">View order history</a>')
   }catch(e){alert(e.message)}
  },button.dataset.pay))
  q('#qmSave').onclick=()=>{
   const week=Math.floor(Ops.schoolDays.indexOf(d)/5),id=s.active+'-'+week
   if(commit(next=>{
    const plan=next.plans[id]??=[]
    for(const l of entries){
     const old=plan.find(x=>x.d===d&&x.b===b&&x.i===l.i)
     if(old)old.q+=l.q
     else plan.push(l)
    }
    delete next.quickCarts[key()]
   }))location.href=scheduled+'?week='+week+'&day='+d
  }
 }
 function recent(){
  const box=q('.qmRecent')
  box.innerHTML='<h2>Recent orders <a href="'+prefix+'orderhistory.html">View all →</a></h2>'
  const history=s.orders.filter(o=>o.child===s.active&&['Collected','Delivered'].includes(o.status)).reverse().sort((a,b)=>b.day.localeCompare(a.day)||b.b-a.b).slice(0,2)
  if(!history.length)box.insertAdjacentHTML('beforeend','<p>No completed orders yet.</p>')
  for(const o of history){
   const item=document.createElement('div')
   const title=o.lines.map(l=>(l.q>1?l.q+' × ':'')+name(l.i)).join(' + ')
   item.className='qmPast'
   item.innerHTML='<img><div><strong>'+title+'</strong><small>'+dayName(o.day)+' · Break '+(o.b+1)+'</small><p>'+cash(o.total)+'<button>Order again</button></p></div>'
   thumbnail(item.firstChild,o.lines[0].i)
   const button=item.querySelector('button');button.disabled=!d
   button.onclick=()=>{
    const next=merge(o.lines),error=problem(next)
    const dialog=modal('Order again','<section><b>'+dayName(d)+' · Break '+(b+1)+'</b><br>'+o.lines.map(l=>l.q+' × '+name(l.i)+' · '+cash(l.q*s.menu[l.i].price)).join('<br>')+'</section><p>Cart total with service fee: '+cash(total(next)+s.breaks[b].fee)+'</p>'+(error?'<p class="tdissue">'+esc(error)+'</p>':'<button class="tdbtn">Add to cart</button>'))
    if(!error)dialog.querySelector('.tdbtn').onclick=()=>{dialog.close();store(next);if(innerWidth<760)q("#viewCart").click();q(".qmSide").scrollTop=0}
   }
   box.append(item)
  }
 }
 function render(){
  s=model()
  const next=Ops.schoolDays.find(day=>s.breaks.some((_,i)=>Ops.open(s,day,i)))
  if(next!==d||!Ops.open(s,next,b))b=familySlot(s).b
  sessionStorage.setItem('tdc:quick:'+s.active+':'+next,String(b))
  window.refreshBadge?.(s)
  d=next
  const tomorrow=new Date(s.day+'T00:00Z');tomorrow.setUTCDate(tomorrow.getUTCDate()+1)
  const when=d===s.day?'Today':d===tomorrow.toISOString().slice(0,10)?'Tomorrow':'Next school day'
  const date=d?new Date(d+'T12:00Z').toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long',timeZone:'UTC'}):''
  q('.qmDate').innerHTML='<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M3 5h18v16H3zM7 2v6m10-6v6M3 10h18m-13 5 3 3 5-5"/></svg><div>'+(d?when+', '+date:'No open school days')+'<small>'+(!d?'End of the demo calendar.':d!==s.day?'Ordering for today has closed.':!Ops.open(s,d,0)?'Morning ordering has closed.':'')+'</small></div>'
  if(!student)childBox.firstChild.value=s.active
  q('.qmWallet a').textContent='Wallet   '+money()
  buttons.forEach((el,i)=>{
   el.disabled=!Ops.open(s,d,i);el.setAttribute('aria-pressed',!!d&&i===b)
   const n=s.quickCarts?.[[s.active,d,i].join(':')]?.reduce((v,l)=>v+l.q,0)
   el.textContent='Break '+(i+1)+' · '+(i?'Afternoon':'Morning')+(el.disabled?' (closed)':n?' ('+n+')':'')
  })
  q('.qmBreaks small').textContent=d?'Order by '+s.breaks[b].cut:'Closed'
  q('.qmStats div').innerHTML='Upcoming orders · '+s.orders.filter(o=>o.child===s.active&&o.day>=s.day&&['Reserved','Queued','Preparing','Ready','Dispatched'].includes(o.status)).length+'<br>Reserved · '+cash(TDC.held(s,s.active))+'<br><a href="'+scheduled+'">Saved meals · '+Object.entries(s.plans).filter(([k])=>k.startsWith(s.active+'-')).flatMap(([,v])=>v).reduce((n,l)=>n+l.q,0)+'</a>'
  const upcoming=s.orders.filter(o=>o.child===s.active&&o.day>=s.day&&['Reserved','Queued','Preparing','Ready','Dispatched'].includes(o.status)).sort((x,y)=>x.day.localeCompare(y.day)||x.b-y.b)
  const first=upcoming[0],count=upcoming.flatMap(o=>o.lines).reduce((n,l)=>n+l.q,0)
  const link=q('.qmUpcoming')
  link.href=scheduled+'?week='+Math.max(0,Math.floor(Ops.schoolDays.indexOf(first?.day||d||s.day)/5))+'&day='+(first?.day||d||s.day)
  link.innerHTML='<strong>'+count+' upcoming meal'+(count===1?'':'s')+'</strong><span>'+(first?dayName(first.day)+' · '+s.breaks[first.b].service:'Schedule your order')+' ›</span>'
  list();cart();recent()
 }
 window.addEventListener('balancechange',render)
 window.addEventListener('refreshmenu',()=>{document.querySelector('.tdmodal[open]')?.close();render()})
 render()
}
