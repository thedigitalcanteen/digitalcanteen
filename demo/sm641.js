// School oversight. The shared demo owns orders, permissions and support records.
window.mountSchoolPage = function(){
'use strict'
const $ = (sel, root=document) => root.querySelector(sel)
const esc = value => String(value ?? '').replace(/[&<>"']/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const file = location.pathname.split('/').pop()
const query = new URLSearchParams(location.search)
const main = $('main')
const home = 'schoolmanagerdashboard.html', orders = 'schoolmanagerorderhistory.html'
const destinations = {
  Overview:home, Orders:orders, 'User Management':'schoolmanageruser.html',
  'Canteen Menu':'schoolcanteenmenudashboard.html', Reports:'schoolmanagersalesreport.html',
  'TDC Support':home+'?help=1&role=School', Settings:home+'?page=settings'
}
const current = query.get('help')==='1' ? 'TDC Support' : file===home && query.get('page')==='settings' ? 'Settings' : Object.keys(destinations).find(k=>destinations[k]===file)
const paths={
 Overview:'M3 10 12 3 21 10V21H14V14H10V21H3Z',
 Orders:'M9 5H5V21H19V5H15M9 3H15V7H9ZM9 11H15M9 16H13',
 'User Management':'M5 8a4 4 0 1 0 8 0a4 4 0 1 0-8 0M2 21v-2a5 5 0 0 1 5-5h4a5 5 0 0 1 5 5v2M17 5q6 3 0 6m1 4q4 1 4 6',
 'Canteen Menu':'M3 3V8Q3 12 7 12T11 8V3M7 3V21M20 21V3Q15 5 15 14H20',
 Reports:'M3 3V21H21M8 16V11M13 16V5M18 16V8',
 'TDC Support':'M3 14v-3a9 9 0 1 1 18 0v5q0 5-8 5M3 11H7V17H3ZM21 11H17V17H21Z',
 Settings:'M3 7H8M12 7H21M3 17H13M17 17H21M8 7a2 2 0 1 0 4 0a2 2 0 1 0-4 0M13 17a2 2 0 1 0 4 0a2 2 0 1 0-4 0',
 More:'M4 6H20M4 12H20M4 18H20', Close:'M6 6L18 18M6 18L18 6',
 Next:'M9 5L16 12L9 19', Fulfilled:'M3 12L9 18L21 5',
 Schedule:'M4 5H20V21H4ZM8 3V8M16 3V8M4 11H20',
 Alert:'M12 3L22 21H2ZM12 10V14M12 17V17.1', Print:'M6 9V3H18V9M6 17H3V9H21V17H18M6 14H18V21H6Z',
 Search:'M3 10a7 7 0 1 0 14 0a7 7 0 1 0-14 0M15 15L21 21', Add:'M5 12H19M12 5V19'
}
const icon = name => '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+paths[name]+'"/></svg>'
const day = (d, opts={weekday:'short',day:'numeric',month:'short'}) => new Date(d).toLocaleDateString('en-GB',{...opts,timeZone:'UTC'})
const money = n => 'AED '+(n/100).toLocaleString('en-GB',{minimumFractionDigits:2,maximumFractionDigits:2})
if (!localStorage.getItem(TDC.key)) localStorage.setItem(TDC.key,JSON.stringify(TDC.seed()))
const snapshot = localStorage.getItem(TDC.key), s = JSON.parse(snapshot)
const role = 'School Manager', code = sessionStorage['ops6:'+role]
const scoped = r => !!r && (window.Rules641 ? Rules641.inScope(s,r) : !r.school || r.school===s.school)
const user = s.staff.find(x=>scoped(x)&&x.role===role&&!x.disabled&&!x.invitationPending&&(!code||code===x.code))
if (!user||user.archived) {
  main.innerHTML='<p>School Manager access unavailable. <a href="demo.html">Return to demo</a></p>'
  return
}
sessionStorage["ops6:"+role]=user.code
const actor={role,school:s.school,code:user.code}
const link=(key,title=key)=>'<a href="'+esc(destinations[key])+'">'+title+icon('Next')+'</a>'
const tile=(label,action,body)=>'<button class="smLine" data-sm="'+action+'"><span>'+label+'</span><strong>'+body+'</strong>'+icon('Next')+'</button>'
function modal(title,body,footer=''){
  const dialog=document.createElement('dialog')
  dialog.className='smDialog'
  dialog.setAttribute('aria-labelledby','smTitle')
  dialog.innerHTML='<div class="smTitle"><h2 id="smTitle">'+title+'</h2><button data-sm="close" aria-label="Close" autofocus>'+icon('Close')+'</button></div><div class="smBody">'+body+'</div>'+(footer?'<div class="smFoot">'+footer+'</div>':'')
  dialog.addEventListener('close',()=>dialog.remove(),{once:true})
  document.body.append(dialog)
  dialog.showModal()
  return dialog
}
function shell(){
  const logo='<a class="smLogo" href="demo.html" aria-label="Select dashboard"><img alt="The Digital Canteen" src="images/canteen_logo.png"></a>'
  const nav=Object.keys(destinations).map(k=>'<a href="'+esc(destinations[k])+'" '+(k===current?'aria-current="page"':'')+'>'+icon(k)+(k==='TDC Support'?'Support Centre':k)+'</a>')
  const initials=user.name.split(/\s+/).slice(0,2).map(p=>p[0]).join('')
  document.body.classList.add('smShell')
  document.body.insertAdjacentHTML('afterbegin','<div class="smRail">'+logo+'<nav aria-label="School Manager">'+nav.join('')+'</nav></div>'+
   '<div class="smBar" role="banner">'+logo+'<div><strong>School Manager</strong><small>'+esc(s.school)+'</small></div><span>'+day(s.day)+' · '+esc(s.time)+'</span><b>'+esc(user.name)+'</b><a href="'+destinations.Settings+'" aria-label="Settings for '+esc(user.name)+'">'+esc(initials)+'</a></div>'+
   '<nav class="smMobile" aria-label="School Manager">'+nav.slice(0,3).join('')+'<button data-sm="more" aria-haspopup="dialog" class="'+(nav.slice(3).some(x=>x.includes('aria-current'))?'smActive':'')+'">'+icon('More')+'More</button></nav>')
  $('[data-sm=more]').onclick=()=>modal('School Manager','<nav class="smMenu">'+nav.slice(3).join('')+'</nav>')
  document.addEventListener('click',e=>e.target.closest('[data-sm=close]')?.closest('dialog')?.close())
  document.title=current+' · School Manager · The Digital Canteen'
}
if(!$('.smBar'))shell()
window.schoolNav?.mark(current)
if(current==='Reports')return window.schoolReports(main,s)
if(current==='Canteen Menu'){
 document.body.classList.remove('smPage')
 main.innerHTML='<div id="schoolMenu"></div>'
 return window.mountSchoolMenu()
}
if(current==="User Management")return window.directory642(main)
if(!document.body.classList.contains('smPage'))return
if(current==='TDC Support'){
  window.openSchoolSupport?.()
  const focusIssue=()=>{
    const root=$('#supportSurface')?.shadowRoot
    if(!root)return
    root.querySelector('h1').textContent='Support Centre'
    const ref=query.get('case')
    if(!ref)return
    const filter=root.getElementById('filter')
    if(filter){filter.value='All';filter.dispatchEvent(new Event('change',{bubbles:true}))}
    Array.from(root.querySelectorAll('[data-do]')).find(b=>b.dataset.do==='case:'+ref)?.click()
  }
  if($('#supportSurface'))focusIssue()
  else { const watcher=new MutationObserver(()=>{if($('#supportSurface')){watcher.disconnect();focusIssue()}});watcher.observe(main,{childList:true}) }
  return
}
window.syncSchoolIssues?.()
const all=s.orders.filter(o=>scoped(o)&&scoped(s.students[o.child])).reverse()
const today=all.filter(o=>o.day===s.day)
const cases=()=> (JSON.parse(localStorage.getItem('tdc:support:1')||'{}').list||[]).filter(t=>scoped(t)&&(!t.order||all.some(o=>o.id===t.order))&&(t.child==null||scoped(s.students[t.child])))
const student=o=>s.students[o.child], room=o=>o.room||student(o).room
const method=o=>({cash:'Cash',card:'Card',wallet:'Wallet'})[o.method||'wallet']||'Other'
const source=o=>o.origin||'Family'
const items=o=>(o.lines||[]).map(l=>l.q+' × '+(l.name||s.menu[l.i]?.name||'Meal')).join(', ')
const status=o=>Ops.stage(s,o)
const fulfilled=o=>['Collected','Delivered'].includes(o.fulfilment||o.status)
const finance=o=>Rules641.finance(o)
const allowed=action=>Rules641.can(s,actor,action)
const eligible=rows=>rows.length?Rules641.preview(s,actor,rows.map(o=>o.id)).eligible:[]
const distribution=(b,d=s.day)=>s.delivery[d+'-'+b]?'Classroom delivery':'Fast Lane pickup'
const sale=o=>Ops.paid(o)?Math.max(0,o.total-(o.refund||0)-(o.fee??s.breaks[o.b].fee)):0
const revenue=rows=>rows.reduce((v,o)=>v+sale(o),0)
const stats=rows=>[...new Set(rows.map(status))].map(key=>tileText(key,rows.filter(o=>status(o)===key).length)).join('')||'<p>No orders for this period.</p>'
const tileText=(name,value)=>'<div class="smLine"><span>'+esc(name)+'</span><strong>'+esc(value)+'</strong></div>'
const title=(label,action='')=>'<div class="smTitle"><h2>'+label+'</h2>'+action+'</div>'
const head=(label,action='')=>'<div class="smTitle"><h1>'+label+'</h1>'+action+'</div>'
const card=(heading,body,action='')=>'<section class="smPanel">'+title(heading,action)+body+'</section>'
const supportLink=t=>'<a class="smLine" href="'+esc(destinations['TDC Support'])+'&amp;case='+encodeURIComponent(t.ref)+'"><span>'+esc(t.category)+'<small>'+esc(t.ref)+(t.order?' · #'+esc(t.order):'')+'</small></span><strong>'+esc(t.status)+'</strong>'+icon('Next')+'</a>'
const schedule=()=>s.breaks.map((br,b)=>tileText(br.name+' · '+distribution(b),'Order by '+br.cut+' · Serve at '+br.service)).join('')
function overview(){
  const open=cases().filter(t=>!['Closed','Resolved'].includes(t.status))
  const requests=(s.managerRequests||[]).filter(t=>scoped(t)&&!t.decision)
  const alerts=[...(window.Rules641?.alerts(s,actor)||[]),...all.filter(o=>o.directoryReview&&o.day>=s.day&&!fulfilled(o)&&!['Cancelled','Refunded'].includes(o.status)).map(o=>({text:'#'+o.id+' · Review required',at:o.directoryReview}))]
  const active=today.filter(o=>Ops.historyGroup(o)!=='Cancelled'||fulfilled(o))
  const count=active.filter(fulfilled).length
  const kpi=(name,value,txt,key,symbol)=>'<section class="smPanel smKpi" data-kpi="'+key+'"><span>'+icon(symbol)+name+'</span><b>'+value+'</b><small>'+txt+'</small></section>'
  const manager=s.staff.find(x=>scoped(x)&&x.role==='Canteen Manager'&&!x.disabled&&!x.invitationPending)
  const service='<div class="smManager">'+icon('Canteen Menu')+'<div><strong>Main Canteen</strong><small>'+esc(manager?.name||'Unassigned')+' · Canteen Manager</small></div></div>'+s.breaks.map((br,b)=>{
    const group=active.filter(o=>o.b===b),n=group.filter(fulfilled).length
    return '<div class="smBreak"><span><strong>Break '+(b+1)+' · '+esc(br.service)+'</strong><small>'+distribution(b)+' · Order by '+esc(br.cut)+'</small></span><span>'+n+' / '+group.length+' fulfilled</span><progress max="'+(group.length||1)+'" value="'+n+'"></progress><small>'+group.length+' active orders</small><small>'+(!group.length?'No orders':n===group.length?'Fulfilled':n?'In progress':'Awaiting service')+'</small></div>'
  }).join('')
  const days=[]
  for(let d=new Date(s.day);days.length<5;d.setUTCDate(d.getUTCDate()-1)){
    if([0,6].includes(d.getUTCDay()))continue
    const date=d.toISOString().slice(0,10)
    days.unshift([date,revenue(all.filter(o=>o.day===date))])
  }
  const max=Math.max(400,Math.ceil(Math.max(...days.map(d=>d[1]))/10000)*10000)
  const bars='<div class="smAxis">'+[4,3,2,1,0].map(n=>'<span>'+n*max/400+'</span>').join('')+'</div>'+days.map(([d,v])=>'<div class="smCol" title="'+money(v)+'"><i style="height:'+v*100/max+'%"><span>'+Number((v/100).toFixed(2))+'</span></i><small>'+day(d,{weekday:'short',day:'numeric'})+'</small></div>').join('')
  const week=Array.from({length:7},(_,i)=>new Date(Date.parse(s.day)+i*86400000).toISOString().slice(0,10))
  const closed=d=>!Ops.schoolDays.includes(d)||TDC.serviceClosed(s,d)
  const strip='<div class="smWeek">'+week.map(d=>'<div class="'+(d===s.day?'now':'')+'"><small>'+day(d,{weekday:'short'})+'</small><b>'+Number(d.slice(-2))+'</b><i class="'+(closed(d)?'off':'')+'"></i></div>').join('')+'</div>'
  const serviceLabel=closed(s.day)?'No service today':s.breaks.some((_,b)=>Ops.open(s,s.day,b))?'Ordering open':'Ordering closed'
  const needs=open.filter(t=>t.owner==='School')
  const prefs=s.smSettings
  if(prefs&&(!prefs.recipient||prefs.recipient==='all'||prefs.recipient===actor.code)){
   const at=s.day+' '+s.time
   if(prefs.requests!==false&&requests.length)alerts.push({text:requests.length+' pending registrations',at})
   if(prefs.issues!==false&&needs.length)alerts.push({text:needs.length+' support cases need school attention',at})
   if(prefs.digest)alerts.push({text:count+' of '+active.length+' active orders fulfilled · '+money(revenue(today))+' meal sales',at})
   if(prefs.alerts!==false)for(const h of (s.settingsHistory||[]).filter(h=>scoped(h.actor)&&h.at.startsWith(s.day)&&/^(Distribution|Closed|Holiday|Ordering|Break)/.test(h.action)))alerts.push({text:h.action,at:h.at})
  }
  const attention=(key,name,desc,num,sym)=>tile(icon(sym)+'<span>'+name+'<small>'+desc+'</small></span>',key,num)
  main.innerHTML=head('Overview','<small>'+esc(s.school)+' · '+day(s.day)+'</small>')+
   '<div class="smKpis">'+kpi('Today’s Orders',today.length,active.length+' active · '+(today.length-active.length)+' cancelled','today','Orders')+
   kpi('Today’s Meal Sales',money(revenue(today)),'Paid meals excluding fees','sales','Reports')+
   kpi('Fulfilled Orders',count+' / '+active.length,Math.round(100*count/(active.length||1))+'% fulfilled','fulfilled','Fulfilled')+
   kpi('Open Issues',open.length,needs.length+' require school attention','issues','TDC Support')+'</div>'+
   '<div class="smGrid">'+card('Canteen Service',service,'<span class="smBadge">'+serviceLabel+'</span>')+
   card('Requires Attention',attention('requests','Pending registrations','Accounts awaiting approval',requests.length,'User Management')+attention('issues','School intervention','Issues assigned to your team',needs.length,'TDC Support')+attention('alerts','Operational exceptions','Order notifications',alerts.length,'Alert'))+
   card('Sales Overview','<small>Last 5 school days · AED</small><div class="smBars">'+bars+'</div>',link('Reports','View Reports'))+
   card('Upcoming School Schedule',strip+'<div class="smTitle"><small>'+week.filter(d=>!closed(d)).length+' operating days</small><small>'+s.breaks.length+' breaks per day</small></div><small>'+s.breaks.map((br,b)=>'Break '+(b+1)+' · '+br.service).join(' &nbsp; / &nbsp; ')+'</small><p>Next non-service day · '+day(week.find(closed))+'</p>','<button data-sm="schedule">View Schedule '+icon('Next')+'</button>')+'</div>'
  main.onclick=e=>{
    const key=e.target.closest('[data-sm]')?.dataset.sm
    if(key==='issues')modal('School intervention',needs.map(supportLink).join('')||'No issues require your intervention.',link('TDC Support','Support Centre'))
    if(key==='requests')modal('Pending registrations',requests.map(r=>tileText(r.name,'Awaiting approval')).join('')||'No registrations awaiting approval.','<a href="schoolmanageruser.html#Approvals">Review approvals</a>')
    if(key==='alerts')modal('Operational exceptions',alerts.slice().reverse().map(a=>tileText(a.text,a.at)).join('')||'No order notifications.',link('Orders'))
    if(key==='schedule')modal('School schedule',strip+week.map(d=>tileText(day(d),closed(d)?'No service':s.breaks.map(br=>br.service).join(' · '))).join('')+schedule(),'<a href="schoolmanagerdashboard.html?page=settings&amp;section=schedule">Edit Schedule '+icon('Next')+'</a>')
  }
}
function orderPage(){
  const initialDay=query.get('day')||s.day
  let tab=initialDay>s.day?'Upcoming':initialDay<s.day?'History':'Current'
  let filters={day:query.get('day')||'',b:['0','1'].includes(query.get('slot'))?query.get('slot'):'',status:query.get('status')||''}
  let activeId,selecting=false,page=0, rows=[], visible=[], selected=new Set()
  const pick=(id,name,values)=>'<label>'+name+'<select name="'+id+'"><option value="">All</option>'+
    values.map(v=>'<option '+(String(v)===filters[id]?'selected':'')+'>'+esc(v)+'</option>').join('')+'</select></label>'
  if(filters.b!=='')filters.b='Break '+(Number(filters.b)+1)
  const field=(o,k)=>({day:o.day,grade:String(room(o)).replace(/[^0-9]/g,''),b:'Break '+(o.b+1),room:room(o),status:status(o),source:source(o),method:method(o),financial:finance(o)})[k]
  const filterNames={day:'Date',b:'Break',grade:'Grade',room:'Class',status:'Status',source:'Order source',method:'Payment method',financial:'Payment status'}
  const fields=()=>Object.keys(filters).filter(k=>filters[k])
  const summaries=()=>fields().map(k=>filterNames[k]+' · '+(k==='day'?day(filters[k]):filters[k])).join('   /   ')
  function pool(){return all.filter(o=>tab==='Current'?o.day===s.day:tab==='Upcoming'?o.day>s.day:o.day<s.day||Ops.historyGroup(o))}
  const available=k=>[...new Set(pool().map(o=>field(o,k)).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'en',{numeric:true}))
  function shortcuts(){
    const labels={day:'All dates',b:'All breaks',room:'All classes',status:'All statuses'}
    const keys=tab==='Current'?['room','b','status']:['day','b','room','status']
    $('#smQuick').innerHTML=keys.map(k=>{
      const values=available(k)
      if(filters[k]&&!values.includes(filters[k]))values.push(filters[k])
      return '<select aria-label="Quick '+filterNames[k]+'" data-quick="'+k+'" class="'+(filters[k]?'applied':'')+'"><option value="">'+labels[k]+'</option>'+values.map(v=>'<option value="'+esc(v)+'" '+(v===filters[k]?'selected':'')+'>'+esc(k==='day'?day(v):v)+'</option>').join('')+'</select>'
    }).join('')
    $('#smFilter').innerHTML=icon('Settings')+'Filters'+(fields().length?' ('+fields().length+')':'')
  }
  function filterDialog(){
    const base=pool()
    const options=available
    const dlg=modal('Filter orders','<div class="smFilters">'+Object.entries(filterNames).map(([k,label])=>
      pick(k,label,k==='status'?[...new Set(['In Queue','Preparing','Ready','Fulfilled','Cancelled',...options(k)])]:options(k))).join('')+'</div>',
      '<button data-clear>Reset filters</button><button class="smGold" data-apply>Apply filters</button>')
    $('[data-clear]',dlg).onclick=()=>{filters={};dlg.close();update()}
    $('[data-apply]',dlg).onclick=()=>{
      filters=Object.fromEntries([...dlg.querySelectorAll('select')].map(el=>[el.name,el.value]))
      dlg.close();update()
    }
  }
  function detail(o,opened=false){
    const side=$('#smDetails')
    if(!o){side.innerHTML='<p>Select an order to see its details.</p>';return}
    activeId=o.id
    const wide=matchMedia('(min-width:1100px)').matches
    if(!wide&&!opened)return

    const by=o.actor641
    const history=(s.history641||[]).filter(h=>scoped(h)&&h.id===o.id)
    const entries=history.map(h=>tileText(h.action+' · '+h.actor.name,h.at+(h.reason?' · '+h.reason:''))).join('')
    const cancel=allowed('cancel')&&eligible([o]).length
    const issue=cases().find(t=>t.order===o.id)
    const support=issue?'<a href="'+destinations['TDC Support']+'&amp;case='+encodeURIComponent(issue.ref)+'">Review issue</a>':
      Ops.paid(o)&&!o.refund&&!o.issue?'<button data-report>Report issue</button>':''
    const body='<div class="smCream"><strong>'+esc(student(o).name)+'</strong><small>'+esc(student(o).code)+' · '+esc(room(o))+' · '+day(o.day)+' · Break '+(o.b+1)+'</small></div>'+
      (o.lines||[]).map(l=>tileText(l.q+' × '+(l.name||s.menu[l.i]?.name),Number.isInteger(l.price)?money(l.price*l.q):'')).join('')+
      tileText('Order total',money(o.total))+tileText('Order status',status(o))+tileText(method(o),finance(o))+
      tileText('Distribution',distribution(o.b,o.day))+tileText('Source',by?by.name+' · '+by.role:source(o))+
      (o.directoryReview?tileText('Review required',o.directoryReview):'')+
      (o.issue?tileText('Issue',o.verdict||o.caseStatus||'Open'):'')+
      (entries?'<h3>Activity</h3>'+entries:'')
    const actions=
      (cancel?'<button class="smDanger" data-cancel>Cancel order</button>':'')+
      '<button data-print>'+icon('Print')+'Print Order</button>'+support
    const heading='Order #'+esc(o.id)
    const dlg=wide?side:modal(heading,body,actions)
    if(wide){side.innerHTML=title(heading,'<span class="smBadge" data-state="'+esc(status(o))+'">'+esc(status(o))+'</span>')+body+'<div class="smActions">'+actions+'</div>';side.close=()=>{}}

    if($('[data-report]',dlg))$('[data-report]',dlg).onclick=()=>{
      dlg.close()
      const form=modal('Report issue · #'+esc(o.id),'<label>Meal issue<textarea rows="4" maxlength="400" placeholder="Describe what happened"></textarea></label><p>This report will be visible to the family and the relevant operations team.</p><p role="alert"></p>','<button data-sm="close">Back</button><button class="smGold" data-save>Submit issue</button>')
      $('[data-save]',form).onclick=()=>{
        try{
          const reason=$('textarea',form).value.trim()
          if(!reason)throw Error('Enter the issue before submitting.')
          if(snapshot!==localStorage.getItem(TDC.key)||sessionStorage['ops6:'+role]!==actor.code)throw Error('Order or account changed. Refresh before reporting.')
          const next=Ops.apply(s,{type:'issue',id:o.id,reason})
          next.orders.find(r=>r.id===o.id).issueBy='School'
          next.audit.push(s.day+' '+s.time+' · '+actor.code+' · Issue reported · '+o.id)
          localStorage.setItem(TDC.key,JSON.stringify(next))
          form.close();schoolNav.refresh()
        }catch(e){$('[role=alert]',form).textContent=e.message}
      }
    }
    $('[data-print]',dlg).onclick=()=>TDCOrderPrint643({o,school:s.school,student:student(o),room:room(o),distribution:distribution(o.b,o.day),finance:finance(o),method:method(o),status:status(o),source:source(o),menu:s.menu})
    if(cancel)$('[data-cancel]',dlg).onclick=()=>{dlg.close();T641UI.cancel([o.id])}
  }
  main.innerHTML=head('Orders','<div class="smActions"><button id="smExport">Export</button>'+(allowed('add')?'<button class="smGold" id="smAdd">'+icon('Add')+'Add Order</button>':'')+'</div>')+'<div class="smSplit">'+
    '<section class="smPanel smOrders"><div class="smTabs">'+['Current','Upcoming','History'].map(t=>'<button data-tab="'+t+'">'+t+'</button>').join('')+
    '</div><div class="smTools"><label>'+icon('Search')+'<input type="search" placeholder="Order ID, student, meal or class" aria-label="Search orders"></label><button id="smFilter">'+icon('Settings')+'Filters</button></div><div id="smQuick"></div><div id="smSummary"></div><div id="smRows"></div></section><section class="smPanel" id="smDetails"></section></div>'
  $('#smExport').onclick=()=>TDCReports636.xlsx('Orders.xlsx',[['Order','Date','Break','Student','Class','Meal','Stage','Source','Payment','Financial status','AED'],...rows.map(o=>[o.id,o.day,o.b+1,student(o).name,room(o),items(o),status(o),source(o),method(o),finance(o),o.total/100])])
  matchMedia('(min-width:1100px)').addEventListener('change',()=>{if(main.isConnected)update(false)},{signal:main.lifetime?.signal})

  if($('#smAdd'))$('#smAdd').onclick=()=>T641UI.add()
  const input=$('.smTools input')
  main.orderView=()=>({tab,filters,page,activeId,search:input.value})
  if(main.restoreOrders){
    ;({tab,filters,page,activeId}=main.restoreOrders)
    input.value=main.restoreOrders.search
  }
  input.oninput=()=>update()
  $('#smQuick').onchange=e=>{
    const k=e.target.dataset.quick
    if(k){filters[k]=e.target.value;update();$('#smQuick [data-quick="'+k+'"]')?.focus({preventScroll:true})}
  }
  $('#smFilter').onclick=filterDialog
  function update(reset=true){
    if(reset){selecting=false;page=0;selected.clear()}
    for(const el of main.querySelectorAll('[data-tab]'))el.setAttribute('aria-pressed',String(el.dataset.tab===tab))
    const q=input.value.trim().replace(/^#/,'').toLowerCase()
    rows=pool().filter(o=>fields().every(k=>k==='status'&&filters[k]==='Fulfilled'?fulfilled(o):field(o,k)===filters[k])&&
      [o.id,student(o).name,student(o).code,items(o),room(o)].join(' ').toLowerCase().includes(q))
    page=Math.min(page,Math.max(0,Math.ceil(rows.length/15)-1))
    visible=rows.slice(page*15,page*15+15)
    shortcuts()
    $('#smSummary').innerHTML=fields().length?'<span>'+esc(summaries())+'</span><button data-reset>Clear filters</button>':''
    const bulk=allowed('bulk'),ok=new Set(bulk?eligible(visible).map(o=>o.id):[])
    $('#smRows').innerHTML='<div class="smSelection"><small>'+rows.length+' orders</small><div id="smBatch"></div></div>'+
     (visible.length?'<div class="smLabels"><span>Student</span><span>Meal</span><span>Status</span><span>Payment</span></div>':'')+
     visible.map(o=>'<div class="smOrder">'+(selecting&&ok.has(o.id)?'<input type="checkbox" aria-label="Select '+esc(o.id)+'" data-select="'+esc(o.id)+'" '+(selected.has(o.id)?'checked':'')+'>':'')+
      '<button data-order="'+esc(o.id)+'"><span><strong>'+esc(student(o).name)+'</strong><small>#'+esc(o.id)+' · '+esc(room(o))+'</small></span>'+
      '<span>'+esc(items(o))+'<small>'+day(o.day)+' · Break '+(o.b+1)+' · '+esc(source(o))+'</small></span><span><b class="smBadge" data-state="'+esc(status(o))+'">'+esc(status(o))+'</b></span><span>'+money(o.total)+'<small>'+method(o)+' · '+esc(finance(o))+'</small></span>'+icon('Next')+'</button></div>').join('')+
     (!rows.length?'<p>No orders match this view. Try a different date or filter.</p>':'')+
     (rows.length>15?'<div class="smPages"><button data-step="-1" '+(!page?'disabled':'')+'>Previous</button> '+(page+1)+' / '+Math.ceil(rows.length/15)+' <button data-step="1" '+(15*(page+1)>=rows.length?'disabled':'')+'>Next</button></div>':'')
    detail(visible.find(o=>o.id===activeId)||visible[0])
    batch()
  }
  function batch(){
    const inputs=[...main.querySelectorAll('[data-select]')]
    $('#smBatch').innerHTML=allowed('bulk')&&visible.length?(selecting?'<button data-page>Select eligible</button><button data-bulk class="smDanger" '+(!selected.size?'disabled':'')+'>Cancel selected ('+selected.size+')</button><button data-exit>Exit selection</button>':'<button class="smPick" data-enter>Select Orders</button>'):''
    for(const el of inputs)el.checked=selected.has(el.dataset.select)
    for(const el of main.querySelectorAll('[data-order]'))el.closest('.smOrder').classList.toggle('picked',selecting?selected.has(el.dataset.order):el.dataset.order===activeId)
  }
  main.addEventListener('change',e=>{
    const t=e.target
    if(t.dataset.select){t.checked?selected.add(t.dataset.select):selected.delete(t.dataset.select);batch()}
  })
  main.addEventListener('click',e=>{
    const d=e.target.closest('button')?.dataset
    if(!d)return
    if(d.tab){tab=d.tab;filters={};input.value='';update()}
    if('enter' in d||'exit' in d){selecting='enter' in d;selected.clear();update(false)}
    if('page' in d){selected=new Set(eligible(visible).map(o=>o.id));batch()}
    if(d.order){
      const box=e.target.closest('.smOrder').querySelector('[data-select]')
      if(selecting&&box)box.click()
      else {detail(visible.find(o=>o.id===d.order),true);batch()}
    }
    if(d.step){selected.clear();page+=Number(d.step);update(false);$('.smTabs').scrollIntoView({block:'center'})}
    if('reset' in d){filters={};update()}
    if('bulk' in d)T641UI.cancel([...selected])
  })
  update(!main.restoreOrders)
}
if(current==='Settings')return window.schoolSettings(main,actor)
if(current==='Orders')orderPage()
else overview()
}
