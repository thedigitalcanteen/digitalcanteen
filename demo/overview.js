'use strict'
// Dashboard cards retain independent selections. Only explicit actions open a dialog.
window.installOverview=function({main,s,actor,snapshot,modal,esc,icon,link,day,money,tileText:row,items,active,all,requests,needs,alerts,manager,distribution,fulfilled,supportLink,status,student,scoped}){
 const q=(selector,root=main)=>root.querySelector(selector)
 const shift=(d,n)=>new Date(Date.parse(d)+n*86400000).toISOString().slice(0,10)
 const dates=(d,n)=>Array.from({length:n},(_,i)=>shift(d,i))
 const weekday=d=>new Date(d).getUTCDay()
 const weekend=d=>[6,0].includes(weekday(d))
 const short=d=>day(d,{day:'numeric',month:'short'})
 const btn=(key,label,css='')=>'<button type="button" class="'+css+'" data-ov="'+key+'">'+label+'</button>'
 const pair=(a,b)=>'<div class="ovRow">'+a+b+'</div>'
 const record=body=>'<div class="ovRecord">'+body+'</div>'
 const badge=(name,css='')=>'<span class="ovBadge '+css+'">'+esc(name)+'</span>'
 const note=text=>'<div class="ovNote">'+esc(text)+'</div>'
 const group=(keys,labels,selected)=>'<div class="ovGroup">'+keys.map((k,i)=>btn(k,labels[i]).replace('<button','<button aria-pressed="'+(k===selected)+'"')).join('')+'</div>'
 const select=(key,title,options,value)=>'<label>'+title+'<select name="'+key+'">'+options.map(v=>'<option '+(v===value?'selected':'')+'>'+esc(v)+'</option>').join('')+'</select></label>'
 const animate=(el,dir=1)=>window.tdcMotion?.enter(el,dir)
 const back=btn('back','Back'),cancel=btn('back','Cancel')
 const gold=(key,label)=>btn(key,label,'smGold')
 const ordersLink=(d,b=-1)=>'<a href="schoolmanagerorderhistory.html?day='+d+(b<0?'':'&amp;slot='+b)+'">View orders '+icon('Next')+'</a>'
 let dlg,stack=[],step
 function frame(title,sub,html,foot){
  if(!dlg?.open){
   dlg=modal(title,'',' ')
   dlg.classList.add('ovDialog')
   dlg.querySelector('h2').insertAdjacentHTML('afterend',btn('expand','Expand','ovExpand'))
   dlg.addEventListener('click',handle)
   dlg.onchange=e=>{
    const el=e.target
    if(el.name==='period'){period=+el.value;focusDay='';sales();q('[name=period]',dlg).focus()}
    if(el.name==='state')q('.ovFields',dlg).hidden=el.value!=='Operating'
    if(el.name==='ordering')q('.ovPause',dlg).hidden=el.value!=='Pause ordering'
   }
  }
  q('h2',dlg).textContent=title
  const body=q('.smBody',dlg)
  body.innerHTML='<small class="ovSub">'+esc(sub)+'</small>'+html+'<div role="alert"></div>'
  q('.smFoot',dlg).innerHTML=foot
  body.scrollTop=0
  animate(body)
 }
 function show(fn,remember=true){
  if(dlg?.open&&remember)stack.push(step)
  else if(!dlg?.open)stack=[]
  step=fn;fn()
 }
 function valid(ok,msg){if(!ok)throw Error(msg)}
 function fresh(){
  valid(main.isConnected&&localStorage.getItem(TDC.key)===snapshot&&sessionStorage['ops6:School Manager']===actor.code,'Data changed. Reopen the overview to review the latest records.')
 }
 function done(message){
  dlg.close()
  window.schoolNav.refresh()
  const info=document.createElement('div')
  info.className='ovSaved';info.role='status';info.textContent=message
  document.body.append(info);setTimeout(()=>info.remove(),3500)
 }
 function commit(label,modify,affected=[],reason='',settings=true){
  fresh()
  const next=structuredClone(s),at=s.day+' '+s.time
  const notice=(target,o,text=label)=>{(next.notices641??=[]).push({target,school:s.school,at,text,id:o?.id,child:o?.child})}
  modify(next,next.smSettings??={},notice)
  if(settings){
   const config=x=>({settings:x.smSettings,breaks:x.breaks,delivery:x.delivery})
   ;(next.settingsHistory??=[]).push({actor,at,action:label,reason,before:config(s),after:config(next)})
   for(const role of ['Kitchen Staff','Canteen Manager','TDC'])notice(role)
   for(const o of affected)notice('Family',o)
  }
  next.audit.push([at,actor.role,actor.code,label,reason].filter(Boolean).join(' · '))
  localStorage.setItem(TDC.key,JSON.stringify(next))
  done(label)
 }
 // Project the same fee-exclusive, refund-adjusted rows as Reports.
 const {project,total,parts}=window.schoolSales,ledger=project(s)
 const days=[]
 for(let d=s.day;days.length<10;d=shift(d,-1))if(!weekend(d)&&(!TDC.serviceClosed(s,d)||d===s.day))days.unshift(d)
 let bar='',focusDay='',period=5,selected=s.day,cardDay=s.day,month=false
 const figures=ds=>total(ledger.filter(x=>ds.includes(x.day)))
 function chart(ds,key){
  const values=ds.map(d=>figures([d]).sales),max=Math.max(10000,Math.ceil(Math.max(...values)/10000)*10000)
  return '<div class="smBars ovPlot"><div class="smAxis">'+[4,3,2,1,0].map(n=>'<span>'+n*max/400+'</span>').join('')+'</div>'+ds.map((d,i)=>
   '<button class="smCol" data-ov="'+key+':'+d+'" aria-label="'+day(d)+' · '+money(values[i])+'"><i style="height:'+values[i]*100/max+'%"><span>'+Number((values[i]/100).toFixed(2))+'</span></i><small>'+day(d,{weekday:'short',day:'numeric'})+'</small></button>').join('')+'</div>'
 }
 const range=ds=>ds.length===1?day(ds[0]):short(ds[0])+' – '+short(ds.at(-1))+' '+ds.at(-1).slice(0,4)
 const metrics=x=>'<div class="ovMetrics">'+[['Meal revenue',money(x.sales)],['Paid orders',x.paid],['Average order',x.paid?money(Math.round(x.sales/x.paid)):'—']].map(([t,v])=>'<div><small>'+t+'</small><b>'+v+'</b></div>').join('')+'</div>'
 const current=()=>focusDay?[focusDay]:days.slice(-period)
 const meals=xs=>parts(xs.filter(x=>x.paid&&x.sales>0),'meal').sort((a,b)=>b.ordered-a.ordered).slice(0,5)
 function updateSales(popup){
  const root=popup?dlg:q('#ovSales'),d=popup?focusDay:bar,ds=popup?current():bar?[bar]:days.slice(-5)
  for(const b of root.querySelectorAll('.smCol'))b.setAttribute('aria-pressed',b.dataset.ov.endsWith(':'+(d||(popup&&period===1?s.day:''))))
  const out=q('.ovInfo',root),x=figures(ds)
  out.innerHTML=pair('<b>'+range(ds)+'</b>',d&&(!popup||period>1)?btn(popup?'detailBar':'bar',popup?'Show all days':'All days','ovLink'):badge(ds.length+(ds.length===1?' day':' days')))+metrics(x)
  if(popup){
   const i=days.indexOf(ds[0]),previous=figures(days.slice(i-ds.length,i)).sales
   const xs=ledger.filter(x=>ds.includes(x.day))
   out.innerHTML+='<small>'+(previous?((x.sales-previous)*100/previous).toFixed(1)+'% vs previous '+(ds.length===1?'school day':ds.length+' school days'):'No previous sales for comparison')+(ds.includes(s.day)?' · Today is in progress':'')+'</small>'+
    (x.paid?'<div class="ovPair">'+record('<b>Revenue by break</b>'+parts(xs,'br').map(v=>row(v.name,money(v.sales))).join(''))+record('<b>Top meals · portions</b>'+meals(xs).map(v=>row(v.name,v.ordered)).join(''))+'</div>':note('No paid orders for this period.'))
   q('.smFoot a',dlg).href='schoolmanagersalesreport.html?from='+ds[0]+'&to='+ds.at(-1)
  }
  animate(out)
 }
 function sales(){
  frame('Sales Overview',s.school+' · Meal sales in AED',pair('<b>Daily sales</b>','<select name="period" aria-label="Sales period">'+[5,3,1].map(k=>'<option value="'+k+'" '+(period===k?'selected':'')+'>'+(k===1?'Today':'Last '+k+' school days')+'</option>').join('')+'</select>')+chart(days.slice(-period),'detailBar')+'<div class="ovInfo" aria-live="polite"></div>',btn('export','Export summary')+'<a class="smGold" href="schoolmanagersalesreport.html">Open full reports '+icon('Next')+'</a>')
  updateSales(true)
 }
 function exportSales(){
  fresh()
  const ds=current(),xs=ledger.filter(x=>ds.includes(x.day))
  const values=a=>{const x=total(a);return [x.sales/100,x.paid,x.paid?Math.round(x.sales/x.paid)/100:'—']}
  TDCReports636.xlsx('Sales-'+ds[0]+'-'+ds.at(-1),[[s.school,'Meal sales · AED',range(ds)],['Date','Meal revenue','Paid orders','Average order'],...ds.map(d=>[d,...values(xs.filter(x=>x.day===d))]),['Total',...values(xs)],['Break','Meal revenue'],...parts(xs,'br').map(v=>[v.name,v.sales/100]),['Top meals','Portions'],...meals(xs).map(v=>[v.name,v.ordered])],[0,1,ds.length+3,ds.length+4+parts(xs,'br').length])
 }

 const scheduled=d=>all.filter(o=>o.day===d&&Ops.historyGroup(o)!=='Cancelled'&&!fulfilled(o))
 const kind=d=>weekend(d)?'Weekend':!Ops.schoolDays.includes(d)?'Outside demo':s.smSettings?.holidays?.includes(d)?'Holiday':TDC.serviceClosed(s,d)?'Closed':s.smSettings?.datedBreaks?.[d]?'Modified':'Operating'
 const operating=d=>['Operating','Modified'].includes(kind(d))
 const method=d=>[...new Set(s.breaks.map((_,i)=>distribution(i,d)))].join(' / ')
 const start=d=>shift(d,-((weekday(d)+6)%7))
 const first=d=>d.slice(0,8)+'01'
 function calendar(ds,key,d){
  return '<div class="ovCalendar">'+ds.map(x=>'<button data-ov="'+key+':'+x+'" aria-pressed="'+(x===d)+'" aria-label="'+day(x)+' · '+kind(x)+'" class="'+(x===s.day?'ovToday ':'')+kind(x).toLowerCase()+'"><small>'+day(x,{weekday:'short'})+'</small><b>'+Number(x.slice(-2))+'</b><i></i></button>').join('')+'</div>'
 }
 function dayInfo(d,details){
  const rows=scheduled(d),br=TDC.breaksFor(s,d)
  let text=pair('<b>'+day(d)+'</b>',badge(kind(d),operating(d)?'ok':''))
  if(!operating(d))text+=note(kind(d)==='Outside demo'?'Outside the simulated school calendar.':'No canteen service · '+kind(d))+'<small>'+rows.length+' scheduled orders'+(rows.length?' need review':'')+'</small>'
  else{
   const slots=br.map((x,i)=>{
    const n=rows.filter(o=>o.b===i).length+' orders'
    return details?record(pair('<b>Break '+(i+1)+'</b>',badge(n))+row('Order by',x.cut)+row('Serve at',x.service)+'<small>'+distribution(i,d)+'</small>'):row('Break '+(i+1)+' · '+x.service,n)
   }).join('')
   text+=details?'<div class="ovPair">'+slots+'</div>':slots+pair('<small>'+method(d)+'</small>','<b>'+rows.length+' scheduled</b>')
  }
  const next=dates(shift(d,1),14).find(x=>kind(x)!=='Operating'&&kind(x)!=='Outside demo')
  if(details&&next)text+=pair('<small>Next exception</small>',btn('date:'+next,day(next)+' · '+kind(next)+icon('Next'),'ovLink'))
  return text
 }
 function updateDay(d){
  const root=q('#ovSchedule')
  const before=q('[aria-pressed=true]',root),next=q('[data-ov="day:'+d+'"]',root)
  before.setAttribute('aria-pressed','false');next.setAttribute('aria-pressed','true')
  const out=q('.ovInfo',root)
  out.innerHTML=dayInfo(d,false)
  animate(out,d<cardDay?-1:1)
  cardDay=d
 }
 function schedule(){
  const firstDay=month?start(first(selected)):start(selected)
  const last=shift(first(shift(first(selected),32)),-1)
  const ds=dates(firstDay,month?Math.ceil(((Date.parse(last)-Date.parse(firstDay))/86400000+1)/7)*7:7)
  const title=month?day(selected,{month:'long',year:'numeric'}):range(ds)
  const canEdit=selected>=s.day&&Ops.schoolDays.includes(selected)
  frame('School schedule',s.school+' · '+(selected===s.day?'Today':day(selected)),pair('<div class="ovDates">'+btn('prev','‹').replace('<button','<button aria-label="Previous period"')+'<b>'+title+'</b>'+btn('next','›').replace('<button','<button aria-label="Next period"')+'</div>',group(['week','month'],['Week','Month'],month?'month':'week'))+calendar(ds,'date',selected)+'<small class="ovLegend"><i class="ovDot"></i>Operating &nbsp; <i class="ovDot" style="background:#c19b37"></i>Modified &nbsp; <i class="ovDot" style="background:#cbc9c3"></i>Weekend &nbsp; <i class="ovDot" style="background:#bd6555"></i>Closed</small><div class="ovInfo" aria-live="polite">'+dayInfo(selected,true)+'</div>',btn('today','Today')+(canEdit?gold('edit','Edit schedule'):'<small>Read only</small>'))
 }
 const methods=['Fast Lane pickup','Classroom delivery']
 let pending
 function edit(){
  const d=selected,br=TDC.breaksFor(s,d)
  const locked=s.smSettings?.closedFrom<=d&&d<=s.smSettings?.closedTo
  valid(!locked,'This date is covered by a school closure. Review it in Settings.')
  frame('Edit schedule',day(d)+' · This day only',select('state','Service status',['Operating','Holiday','Closed'],kind(d))+
   '<div class="ovFields" '+(operating(d)?'':'hidden')+'>'+br.map((x,i)=>record('<b>Break '+(i+1)+'</b><div class="ovPair"><label>Order by<input required type="time" name="cut'+i+'" value="'+esc(x.cut)+'"></label><label>Serve at<input required type="time" name="service'+i+'" value="'+esc(x.service)+'"></label></div>')).join('')+select('method','Distribution',methods.includes(method(d))?methods:['Keep current methods',...methods],method(d))+'</div>'+note(scheduled(d).length+' scheduled orders · Existing orders and payments stay in place.'),cancel+gold('review','Review changes'))
 }
 const field=k=>q('[name="'+k+'"]',dlg).value
 function review(){
  const d=selected,state=field('state'),on=state==='Operating',delivery=field('method')
  valid(Ops.schoolDays.includes(d)&&d>=s.day,'Choose a current or future school day.')
  let last=''
  const br=TDC.breaksFor(s,d).map((x,i)=>{
   if(!on)return x
   const cut=field('cut'+i),service=field('service'+i)
   valid(last<cut&&cut<service&&service<"18:00",'Each cutoff must precede service. Break 2 must follow Break 1 and finish before 18:00.')
   last=service
   if(cut!==x.cut||service!==x.service)valid(d>s.day||s.time<x.cut&&s.time<cut&&!Ops.handoverStarted(s,d,i),'This break has already started or passed its cutoff.')
   if(methods.includes(delivery)&&delivery!==distribution(i,d))valid(!Ops.handoverStarted(s,d,i),'Distribution has already started for this break.')
   return {...x,cut,service,queue:cut>x.queue||x.queue>=service?cut:x.queue}
  })
  pending=()=>commit('Schedule · '+day(d)+' · '+state,(x,cfg)=>{
   for(const [key,label] of [['holidays','Holiday'],['closedDates','Closed']]){
    cfg[key]=(cfg[key]||[]).filter(v=>v!==d)
    if(state===label)cfg[key].push(d)
    cfg[key].sort()
   }
   if(on){
    cfg.regularBreaks??=x.breaks
    ;(cfg.datedBreaks??={})[d]=br
    if(d===x.day)x.breaks=br
    if(methods.includes(delivery))br.forEach((_,i)=>x.delivery[d+'-'+i]=delivery===methods[1])
   }
  },scheduled(d))
  show(()=>frame('Review changes',day(d),row('Service',state)+(on?br.map((x,i)=>row('Break '+(i+1),x.cut+' → '+x.service)).join('')+row('Distribution',delivery):'')+row('Scheduled orders',scheduled(d).length)+note('Existing orders and payments stay unchanged. Cancellations require separate review.'),back+gold('apply','Apply changes')))
 }
 let slot=-1
 function service(){
  const colors=['#d3ae46','#ca7931','#70a17c','#3f766b','#9f6056']
  const breaks=s.breaks.map((br,b)=>{
   if(slot!==-1&&slot!==b)return ''
   const orders=active.filter(o=>o.b===b),counts=[0,0,0,0,0]
   for(const o of orders){
    const i=fulfilled(o)?3:['In Queue','Preparing','Ready'].indexOf(status(o))
    counts[i<0?4:i]++
   }
   const track=counts.map((n,i)=>'<i style="width:'+n*100/(orders.length||1)+'%;background:'+colors[i]+'"></i>').join('')
   return record(pair('<b>Break '+(b+1)+' · '+br.service+'</b>',badge(orders.length+' orders'))+'<small>'+distribution(b)+' · Order by '+br.cut+'</small><div class="ovTrack">'+track+'</div><div class="ovRow">'+['In queue','Preparing','Ready','Fulfilled','Other'].map((t,i)=>i===4&&!counts[4]?'':'<div><small><i class="ovDot" style="background:'+colors[i]+'"></i>'+t+'</small><b>'+counts[i]+'</b></div>').join('')+'</div>')
  }).join('')
  const issues=entries.filter(x=>x.o?.day===s.day&&(slot<0||x.o.b===slot))
  frame('Canteen Service',(s.canteen||'Main Canteen')+' · '+(manager?.name||'Unassigned'),group(['slot:-1','slot:0','slot:1'],['Both breaks','Break 1','Break 2'],'slot:'+slot)+breaks+(issues.map(x=>btn('item:'+x.index,'Break '+(x.o.b+1)+' · '+esc(x.title)+icon('Next'),'ovLink')).join('')||'<small>No outstanding service alerts</small>'),btn('manage',icon('Settings')+' Manage service')+ordersLink(s.day,slot).replace('<a ','<a class="smGold" '))
 }
 function manage(){
  const paused=TDC.paused(s),d=s.day
  frame('Manage service','Both breaks · '+day(d),select('method','Meal distribution',['Keep current methods',...methods],method(d))+
   select('ordering','New orders',['Ordering open','Pause ordering'],paused?'Pause ordering':'Ordering open')+
   '<div class="ovPause ovPair" '+(paused?'':'hidden')+'>'+select('reason','Reason',['Kitchen delay','Supply issue','Other'],s.smSettings?.pause?.reason)+select('minutes','Duration',['15 minutes','30 minutes','60 minutes'])+'</div>'+
   note(active.length+' active orders · Existing orders and payments stay in place. Cutoffs and closures still apply.'),cancel+gold('serviceReview','Review changes'))
 }
 function serviceReview(){
  const d=s.day,delivery=field('method'),pause=field('ordering')==='Pause ordering',reason=field('reason'),minutes=parseInt(field('minutes'))
  const until=new Date(Date.parse(d+'T'+s.time+':00Z')+minutes*60000).toISOString().slice(0,16).replace('T',' ')
  const change=methods.includes(delivery)&&delivery!==method(d)
  if(change)valid(s.breaks.every((_,i)=>delivery===distribution(i)||!Ops.handoverStarted(s,d,i)),'Distribution has started. Review locked breaks in Settings.')
  const label=(change?'Distribution · '+delivery+' · ':'')+(pause?'Ordering paused until '+until:'Ordering enabled')
  pending=()=>commit(label,(x,cfg)=>{
   if(change)x.breaks.forEach((_,i)=>x.delivery[d+'-'+i]=delivery===methods[1])
   if(pause)cfg.pause={until,reason}
   else delete cfg.pause
  },change?scheduled(d):[],pause?reason:'')
  show(()=>frame('Review changes',day(d),row('Distribution',delivery)+row('Ordering',pause?'Pause until '+until:'Allow new orders')+note('Existing orders and payments stay unchanged.'),back+gold('apply','Apply changes')))
 }

 const categories={attention:'Requires Attention',requests:'Pending registrations',issues:'School intervention',alerts:'Operational exceptions'}
 const entries=[...needs.map(t=>({type:'issues',t,title:t.category,o:all.find(o=>o.id===t.order),ref:t.ref,state:t.status})),
  ...alerts.slice().reverse().map(a=>({type:'alerts',a,title:a.text,ref:a.at,state:'Notice',o:all.find(o=>o.id===a.id)})),
  ...requests.map(r=>({type:'requests',r,title:r.name,ref:r.id,state:'Pending'}))]
 entries.forEach((x,i)=>x.index=i)
 function queue(key){
  const list=entries.filter(x=>key==='attention'||key===x.type)
  const cards=list.map(x=>{
   const {o,t,r}=x
   const context=o?student(o).name+' · '+(o.room||student(o).room)+' · '+items(o):r?r.role||'Canteen Manager':x.a?.text||t?.description
   return record(pair('<b>'+esc(x.title)+'</b>',badge(x.state,x.state==='Escalated'?'warn':''))+
    '<small>'+esc(x.ref)+(o?' · #'+esc(o.id)+' · '+day(o.day)+' · Break '+(o.b+1):'')+'</small>'+(context&&context!==x.title?note(context):'')+
    pair('<small>'+esc(t?.by||r?.at||t?.updated||'')+'</small>',btn('item:'+x.index,(r?'Review request':t?'Review issue':o?'Review order':'Review alert')+icon('Next'),'ovLink')))
  }).join('')
  frame(categories[key],list.length+' open · '+s.school,cards||note('All caught up. Nothing needs your attention here.'),(key==='attention'?btn('close','Done'):btn('attention','View all attention items','ovLink'))+({requests:'<a href="schoolmanageruser.html#Approvals">Review approvals</a>',issues:link('TDC Support','Support Centre'),alerts:link('Orders')}[key]||''))
 }
 function detail(x){
  const {o,t,r,a}=x
  const info=o?row('Student',student(o).name+' · '+(o.room||student(o).room))+row('Order',items(o))+row('Service',day(o.day)+' · Break '+(o.b+1)+' · '+distribution(o.b,o.day))+row('Status',status(o)):''
  const extra=r?row('Requested role',r.role||'Canteen Manager')+row('Email',r.email)+row('Submitted',r.at)+note(r.reason||r.note||'Check the requested access before approving.')+'<label>Reason<textarea maxlength="360" required></textarea></label>':t?note(t.description||t.history?.[0]?.text||t.category)+row('Reported by',t.by)+row('Assigned to',t.owner)+supportLink(t):note(a.text)+(o?ordersLink(o.day,o.b):'')
  const action=r?'Approve request':t&&o&&!t.refundReview&&!t.safetyRisk&&!o.verdict&&o.status!=='Refund review'?'Request handover check':a&&o&&manager?'Notify manager':''
  frame(esc(x.title),x.ref+(o?' · #'+o.id:''),info+extra,back+(action?gold('confirm:'+x.index,action):''))
 }
 function confirmItem(x){
  const {o,r,t}=x
  const reason=r?q('textarea',dlg).value.trim():''
  if(r)valid(reason,'Record a reason for approval.')
  pending=()=>{
   fresh()
   if(t){window.requestSchoolHandover(t.ref,JSON.stringify(t));return done('Handover check requested')}
   if(r)return commit('Request approved · '+r.id,(next)=>{
    const match=next.managerRequests.find(v=>v.id===r.id)
    window.decideRegistration(next,match,'Approve',reason)
    const at=s.day+' '+s.time
    ;(next.directoryEvents??=[]).push({at,actor:actor.code,role:actor.role,school:s.school,code:match.code,action:'Request approved',reason})
    ;(next.staffActivity??=[]).push({at,school:s.school,by:actor.code,actor:s.staff.find(u=>u.code===actor.code).name,code:match.code,name:r.name,event:'Request approved',role:match.role})
   },[],reason,false)
   commit('Manager notified · #'+o.id,(_x,_cfg,notice)=>notice('Canteen Manager',o,'Review #'+o.id+' · '+x.title),[],x.title,false)
  }
  show(()=>frame('Confirm action',x.ref,note(r?'Approve '+r.name+' as Canteen Manager? '+reason:t?'Send this case to the canteen manager for a handover check? The case will stay open.':'Ask '+manager.name+' to review #'+o.id+'? The order and payment stay unchanged.'),cancel+gold('apply','Confirm')))
 }
 function handle(e){
  const b=e.target.closest('[data-ov],[data-sm],[data-service]')
  if(!b)return
  const [key,arg='']=(b.dataset.ov||b.dataset.sm||'service').split(':')
  try{
   if(Object.hasOwn(categories,key))return show(()=>queue(key))
   switch(key){
    case 'close':return dlg.close()
    case 'back':return show(stack.pop(),false)
    case 'expand':b.textContent=dlg.classList.toggle('ovWide')?'Collapse':'Expand';return
    case 'service':slot=Number(b.dataset.service??-1);return show(service)
    case 'slot':slot=+arg;service();break
    case 'manage':return show(manage)
    case 'serviceReview':return serviceReview()
    case 'item':return show(()=>detail(entries[+arg]))
    case 'confirm':return confirmItem(entries[+arg])
    case 'apply':return pending()
    case 'bar':bar=arg===bar?'':arg;return updateSales(false)
    case 'detailBar':focusDay=arg===focusDay?'':arg;return updateSales(true)
    case 'sales':focusDay=bar;period=5;return show(sales)
    case 'export':return exportSales()
    case 'day':return updateDay(arg)
    case 'schedule':selected=cardDay;month=false;return show(schedule)
    case 'date':selected=arg;schedule();break
    case 'today':selected=s.day;schedule();break
    case 'week':case 'month':month=key==='month';schedule();break
    case 'prev':case 'next':{
     const n=key==='prev'?-1:1
     selected=month?first(shift(first(selected),n<0?-1:32)):shift(selected,n*7)
     schedule();break
    }
    case 'edit':return show(edit)
    case 'review':return review()
   }
   if(!b.isConnected)q('[data-ov="'+b.dataset.ov+'"]',dlg)?.focus({preventScroll:true})
  }catch(err){
   if(!dlg?.open)throw err
   const alert=q('[role=alert]',dlg)
   alert.textContent=err.message;alert.scrollIntoView({block:'nearest'})
  }
 }
 q('#ovSales').innerHTML='<small>Last 5 school days · AED</small>'+chart(days.slice(-5),'bar')+'<div class="ovInfo" aria-live="polite"></div>'
 q('#ovSchedule').innerHTML=calendar(dates(s.day,7),'day',cardDay)+'<div class="ovInfo" aria-live="polite"></div>'
 updateSales(false);updateDay(cardDay)
 main.onclick=handle
 main.onkeydown=e=>{
  if(e.target.matches('[data-service]')&&['Enter',' '].includes(e.key)){e.preventDefault();e.target.click()}
 }
}
