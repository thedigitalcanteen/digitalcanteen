// School oversight. The shared demo owns orders, permissions and support records.
(() => {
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
if (!user) {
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
  const logo='<a class="smLogo" href="'+home+'" aria-label="School Manager home"><img alt="The Digital Canteen" src="images/canteen_logo.png"></a>'
  const nav=Object.keys(destinations).map(k=>'<a href="'+esc(destinations[k])+'" '+(k===current?'aria-current="page"':'')+'>'+icon(k)+k+'</a>')
  const initials=user.name.split(/\s+/).slice(0,2).map(p=>p[0]).join('')
  document.body.classList.add('smShell')
  document.body.insertAdjacentHTML('afterbegin','<div class="smRail">'+logo+'<nav aria-label="School Manager">'+nav.join('')+'</nav><a href="demo.html">Switch dashboard</a></div>'+
   '<div class="smBar" role="banner">'+logo+'<div><strong>School Manager</strong><small>'+esc(s.school)+'</small></div><span>'+day(s.day)+' · '+esc(s.time)+'</span><b>'+esc(user.name)+'</b><a href="'+destinations.Settings+'" aria-label="Settings for '+esc(user.name)+'">'+esc(initials)+'</a></div>'+
   '<nav class="smMobile" aria-label="School Manager">'+nav.slice(0,3).join('')+'<button data-sm="more" aria-haspopup="dialog" class="'+(nav.slice(3).some(x=>x.includes('aria-current'))?'smActive':'')+'">'+icon('More')+'More</button></nav>')
  $('[data-sm=more]').onclick=()=>modal('School Manager','<nav class="smMenu">'+nav.slice(3).join('')+'<a href="demo.html">Switch dashboard</a></nav>')
  document.addEventListener('click',e=>e.target.closest('[data-sm=close]')?.closest('dialog')?.close())
  document.title=current+' · School Manager · The Digital Canteen'
}
shell()
if(!document.body.classList.contains('smPage'))return
if(current==='TDC Support'){
  const focusIssue=()=>{
    const root=$('#supportSurface')?.shadowRoot
    if(!root)return
    root.querySelector('h1').textContent='TDC Support'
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
const all=s.orders.filter(o=>scoped(o)&&scoped(s.students[o.child])).reverse()
const today=all.filter(o=>o.day===s.day)
const cases=()=> (JSON.parse(localStorage.getItem('tdc:support:1')||'{}').list||[]).filter(t=>scoped(t)&&(!t.order||all.some(o=>o.id===t.order))&&(t.child==null||scoped(s.students[t.child])))
const student=o=>s.students[o.child], room=o=>o.room||student(o).room
const method=o=>({cash:'Cash',card:'Card',wallet:'Wallet'})[o.method||'wallet']||'Other'
const source=o=>o.origin||'Family'
const items=o=>o.lines.map(l=>l.q+' × '+(l.name||s.menu[l.i]?.name||'Meal')).join(', ')
const status=o=>Ops.stage(s,o)
const fulfilled=o=>['Collected','Delivered'].includes(o.fulfilment||o.status)
const finance=o=>Rules641.finance(o)
const allowed=action=>Rules641.can(s,actor,action)
const eligible=rows=>Rules641.preview(s,actor,rows.map(o=>o.id)).eligible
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
  const alerts=window.Rules641?.alerts(s,actor)||[]
  const active=today.filter(o=>Ops.historyGroup(o)!=='Cancelled'||fulfilled(o))
  const count=active.filter(fulfilled).length
  const kpi=(name,value,txt,key,symbol)=>'<button class="smPanel smKpi" data-sm="'+key+'"><span>'+icon(symbol)+name+'</span><b>'+value+'</b><small>'+txt+icon('Next')+'</small></button>'
  const service=s.breaks.map((br,b)=>{
    const group=active.filter(o=>o.b===b),n=group.filter(fulfilled).length
    return '<button data-sm="break:'+b+'" class="smBreak"><span><strong>'+esc(br.name)+' · '+esc(br.service)+'</strong><small>'+distribution(b)+'</small></span><span>'+n+' / '+group.length+' fulfilled</span>'+icon('Next')+'<progress max="'+(group.length||1)+'" value="'+n+'"></progress></button>'
  }).join('')
  const days=[]
  for(let d=new Date(s.day);days.length<5;d.setUTCDate(d.getUTCDate()-1)){
    if([0,6].includes(d.getUTCDay()))continue
    const date=d.toISOString().slice(0,10)
    days.unshift([date,revenue(all.filter(o=>o.day===date))])
  }
  const max=Math.max(1,...days.map(d=>d[1]))
  const bars=days.map(([d,v])=>'<button data-sm="sales:'+d+'" title="'+money(v)+'"><span>'+money(v).slice(4)+'</span><i style="height:'+v*100/max+'%"></i>'+day(d,{weekday:'short',day:'numeric'})+'</button>').join('')
  const next=Ops.schoolDays.filter(d=>d>s.day).slice(0,2)
  const serviceLabel=!Ops.schoolDays.includes(s.day)?'No service today':s.breaks.some((_,b)=>Ops.open(s,s.day,b))?'Ordering open':'Ordering closed'
  main.innerHTML=head('Overview',link('Reports','View reports'))+
   '<div class="smKpis">'+kpi('Meal sales today',money(revenue(today)),'Excludes service fees','sales:'+s.day,'Reports')+
   kpi('Today’s orders',today.length,'All order stages','today','Orders')+
   kpi('Fulfilled orders',count,'Of '+active.length+' active orders','fulfilled','Fulfilled')+
   kpi('Open issues',open.length,'Across all days','issues','TDC Support')+'</div>'+
   '<div class="smGrid">'+card('Canteen service',service,'<span class="smBadge">'+serviceLabel+'</span>')+
   card('Needs attention',(open.length?tile('Open issues','issues',open.length):'')+(requests.length?tile('Manager requests','requests',requests.length):'')+(alerts.length?tile('Order notifications','alerts',alerts.length):'')||'<p>No pending actions.</p>')+
   card('Meal sales','<small>Last 5 school days · AED</small><div class="smBars">'+bars+'</div>',link('Reports','Reports'))+
   card('Service schedule',tile('Today','schedule',s.breaks.length+' breaks')+next.map(d=>tile(day(d),'future:'+d,all.filter(o=>o.day===d&&o.status==='Reserved').length+' scheduled')).join(''),link('Settings','Settings'))+'</div>'
  main.onclick=e=>{
    const [key,arg]=(e.target.closest('[data-sm]')?.dataset.sm||'').split(':')
    if(!key)return
    if(key==='issues')return modal('Open issues',open.map(supportLink).join('')||'No open issues.',link('TDC Support'))
    if(key==='requests')return modal('Manager requests',requests.map(r=>tileText(r.name,'Awaiting approval')).join(''),link('User Management'))
    if(key==='alerts')return modal('Order notifications',alerts.slice().reverse().map(a=>tileText(a.text,a.at)).join(''),link('Orders'))
    if(key==='schedule')return modal('Today’s schedule',schedule(),link('Settings'))
    if(key==='sales'){
      const rows=all.filter(o=>o.day===arg)
      return modal('Meal sales · '+day(arg),s.breaks.map((br,b)=>tileText(br.name,money(revenue(rows.filter(o=>o.b===b))))).join('')+tileText('Meal sales',money(revenue(rows)))+'<p>Paid meals less recorded refunds. Excludes service fees and wallet top-ups.</p>',link('Reports'))
    }
    const b=key==='break'?Number(arg):null,d=key==='future'?arg:s.day
    const rows=all.filter(o=>o.day===d&&(b==null||o.b===b)&&(key!=='fulfilled'||fulfilled(o)))
    modal((key==='fulfilled'?'Fulfilled orders':b==null?'Orders':esc(s.breaks[b].name))+' · '+day(d),stats(rows),'<a href="'+orders+'?day='+d+(b==null?'':'&amp;slot='+b)+(key==='fulfilled'?'&amp;status=Fulfilled':'')+'">View orders '+icon('Next')+'</a>')
  }
}
function orderPage(){
  const initialDay=query.get('day')||s.day
  let tab=initialDay>s.day?'Upcoming':initialDay<s.day?'History':'Current'
  let filters={day:query.get('day')||'',b:query.get('slot')||'',status:query.get('status')||''}
  let page=0, rows=[], visible=[], selected=new Set()
  const pick=(id,name,values)=>'<label>'+name+'<select name="'+id+'"><option value="">All</option>'+
    values.map(v=>'<option '+(String(v)===filters[id]?'selected':'')+'>'+esc(v)+'</option>').join('')+'</select></label>'
  if(filters.b!=='')filters.b='Break '+(Number(filters.b)+1)
  const field=(o,k)=>({day:o.day,b:'Break '+(o.b+1),room:room(o),status:status(o),source:source(o),method:method(o)})[k]
  const filterNames={day:'Date',b:'Break',room:'Class',status:'Status',source:'Order source',method:'Payment'}
  const fields=()=>Object.keys(filters).filter(k=>filters[k])
  const summaries=()=>fields().map(k=>filterNames[k]+' · '+(k==='day'?day(filters[k]):filters[k])).join('   /   ')
  function pool(){return all.filter(o=>tab==='Current'?o.day===s.day:tab==='Upcoming'?o.day>s.day:o.day<s.day||Ops.historyGroup(o))}
  function filterDialog(){
    const base=pool()
    const options=k=>[...new Set(base.map(o=>field(o,k)))].sort()
    const dlg=modal('Filter orders','<div class="smFilters">'+Object.entries(filterNames).map(([k,label])=>
      pick(k,label,k==='status'?[...new Set(['In Queue','Preparing','Ready','Fulfilled','Cancelled',...options(k)])]:options(k))).join('')+'</div>',
      '<button data-clear>Reset filters</button><button class="smGold" data-apply>Apply filters</button>')
    $('[data-clear]',dlg).onclick=()=>{filters={};dlg.close();update()}
    $('[data-apply]',dlg).onclick=()=>{
      filters=Object.fromEntries([...dlg.querySelectorAll('select')].map(el=>[el.name,el.value]))
      dlg.close();update()
    }
  }
  function detail(o){
    const by=o.actor641
    const history=(s.history641||[]).filter(h=>scoped(h)&&h.id===o.id)
    const entries=history.map(h=>tileText(h.action+' · '+h.actor.name,h.at+(h.reason?' · '+h.reason:''))).join('')
    const cancel=allowed('cancel')&&eligible([o]).length
    const issue=cases().find(t=>t.order===o.id)
    const support=issue?'<a href="'+destinations['TDC Support']+'&amp;case='+encodeURIComponent(issue.ref)+'">Review issue</a>':
      Ops.paid(o)&&!o.refund&&!o.issue?'<button data-report>Report issue</button>':''
    const dlg=modal('Order #'+esc(o.id),'<div class="smCream"><strong>'+esc(student(o).name)+'</strong><small>'+esc(student(o).code)+' · '+esc(room(o))+' · '+day(o.day)+' · Break '+(o.b+1)+'</small></div>'+
      o.lines.map(l=>tileText(l.name||s.menu[l.i]?.name,'× '+l.q)).join('')+
      tileText('Order total',money(o.total))+tileText('Order status',status(o))+tileText(method(o),finance(o))+
      tileText('Source',by?by.name+' · '+by.role:source(o))+
      (o.issue?tileText('Issue',o.verdict||o.caseStatus||'Open'):'')+
      (entries?'<h3>Activity</h3>'+entries:''),
      (cancel?'<button class="smDanger" data-cancel>Cancel order</button>':'')+
      '<button data-print>'+icon('Print')+'Print</button>'+support)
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
          location.reload()
        }catch(e){$('[role=alert]',form).textContent=e.message}
      }
    }
    $('[data-print]',dlg).onclick=()=>window.print()
    if(cancel)$('[data-cancel]',dlg).onclick=()=>{dlg.close();T641UI.cancel([o.id])}
  }
  main.innerHTML=head('Orders',allowed('add')?'<button id="smAdd">'+icon('Add')+'Add order</button>':'')+
    '<section class="smPanel smOrders"><div class="smTabs">'+['Current','Upcoming','History'].map(t=>'<button data-tab="'+t+'">'+t+'</button>').join('')+
    '</div><div class="smTools"><label>'+icon('Search')+'<input type="search" placeholder="Order ID, student, meal or class" aria-label="Search orders"></label><button id="smFilter">'+icon('Settings')+'Filters</button></div><div id="smSummary"></div><div id="smRows"></div></section>'
  if($('#smAdd'))$('#smAdd').onclick=()=>T641UI.add()
  const input=$('.smTools input')
  input.oninput=()=>update()
  $('#smFilter').onclick=filterDialog
  function update(reset=true){
    if(reset){page=0;selected.clear()}
    for(const el of main.querySelectorAll('[data-tab]'))el.setAttribute('aria-pressed',String(el.dataset.tab===tab))
    const q=input.value.trim().replace(/^#/,'').toLowerCase()
    rows=pool().filter(o=>fields().every(k=>k==='status'&&filters[k]==='Fulfilled'?fulfilled(o):field(o,k)===filters[k])&&
      [o.id,student(o).name,student(o).code,items(o),room(o)].join(' ').toLowerCase().includes(q))
    visible=rows.slice(page*15,page*15+15)
    $('#smSummary').innerHTML=fields().length?'<span>'+esc(summaries())+'</span><button data-reset>Clear filters</button>':''
    const bulk=allowed('bulk')
    $('#smRows').innerHTML='<div class="smSelection">'+(bulk&&visible.length?'<label><input type="checkbox" aria-label="Select page" data-page '+(visible.every(o=>selected.has(o.id))?'checked':'')+'> Select page</label>':'')+
     '<small>'+rows.length+' orders</small><div id="smBatch"></div></div>'+
     visible.map(o=>'<div class="smOrder">'+(bulk?'<input type="checkbox" aria-label="Select '+esc(o.id)+'" data-select="'+esc(o.id)+'" '+(selected.has(o.id)?'checked':'')+'>':'')+
      '<button data-order="'+esc(o.id)+'"><span><strong>'+esc(student(o).name)+'</strong><small>#'+esc(o.id)+' · '+esc(room(o))+'</small></span>'+
      '<span>'+esc(items(o))+'<small>'+day(o.day)+' · Break '+(o.b+1)+' · '+esc(source(o))+'</small></span><span><b class="smBadge" data-state="'+esc(status(o))+'">'+esc(status(o))+'</b></span><span>'+money(o.total)+'<small>'+method(o)+' · '+esc(finance(o))+'</small></span>'+icon('Next')+'</button></div>').join('')+
     (!rows.length?'<p>No orders match this view. Try a different date or filter.</p>':'')+
     (rows.length>15?'<div class="smPages"><button data-step="-1" '+(!page?'disabled':'')+'>Previous</button> '+(page+1)+' / '+Math.ceil(rows.length/15)+' <button data-step="1" '+(15*(page+1)>=rows.length?'disabled':'')+'>Next</button></div>':'')
    batch()
  }
  function batch(){
    $('#smBatch').innerHTML=selected.size?'<button class="smDanger" data-bulk>Review cancellation ('+selected.size+')</button>':''
    const check=$('[data-page]')
    if(check){check.checked=visible.every(o=>selected.has(o.id));check.indeterminate=!check.checked&&visible.some(o=>selected.has(o.id))}
  }
  main.addEventListener('change',e=>{
    const t=e.target
    if(t.hasAttribute('data-page')){for(const o of visible)t.checked?selected.add(o.id):selected.delete(o.id);update(false)}
    if(t.dataset.select){t.checked?selected.add(t.dataset.select):selected.delete(t.dataset.select);batch()}
  })
  main.addEventListener('click',e=>{
    const d=e.target.closest('button')?.dataset
    if(!d)return
    if(d.tab){tab=d.tab;filters={};input.value='';update()}
    if(d.order)detail(visible.find(o=>o.id===d.order))
    if(d.step){page+=Number(d.step);update(false);$('.smTabs').scrollIntoView({block:'center'})}
    if('reset' in d){filters={};update()}
    if('bulk' in d)T641UI.cancel([...selected])
  })
  update()
}
function settings(){
  main.innerHTML=head('Settings')+card('Service schedule',schedule())+card('Meal distribution',
   '<p>Changes apply to current and future breaks. A break keeps its original method once handover starts.</p>'+
   '<div class="smTools"><select aria-label="Meal distribution"><option>Fast Lane pickup</option><option>Classroom delivery</option></select><button class="smGold">Save setting</button></div>')
  $('main select').selectedIndex=Number(!!s.schoolDelivery)
  $('main button').onclick=()=>{
    if(snapshot!==localStorage.getItem(TDC.key))return modal('Refresh required','The school data changed. Refresh before trying again.')
    const next=Ops.apply(s,{type:'configureDelivery',on:!!$('main select').selectedIndex})
    next.audit.push(s.day+' '+s.time+' · '+actor.code+' · Service method changed')
    localStorage.setItem(TDC.key,JSON.stringify(next));location.reload()
  }
}
if(current==='Orders')orderPage()
else if(current==='Settings')settings()
else{
 overview()
 window.addEventListener('load',()=>{if(!$('.smDialog'))overview()},{once:true})
}
window.addEventListener('pageshow',e=>{if(e.persisted&&snapshot!==localStorage.getItem(TDC.key))location.reload()})
})()
