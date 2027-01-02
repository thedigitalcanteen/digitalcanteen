// School Manager settings · local fictional records, device-specific print options.
window.schoolSettings=function(main,actor){
'use strict'
main.innerHTML=`<div id="tdc-set"><div class="wrap"><div class="bar"><h1><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M3 7h5m5 0h8M3 17h9m5 0h4"/><circle cx="10" cy="7" r="2.5"/><circle cx="15" cy="17" r="2.5"/></svg>Settings</h1></div>
<div class="grid"><nav aria-label="Settings categories"></nav><section><button class="back" data-action="back">‹ All settings</button><div class="content"></div><div role="status"></div></section></div></div>
<dialog aria-labelledby="tdc-title"><form></form></dialog></div>`
const root=document.getElementById('tdc-set'),q=s=>root.querySelector(s),dialog=q('dialog'),form=q('form'),content=q('.content')
const names=['School Information','Service Schedule','Operational Access','Printing & Documents','Notifications','My Account']
const paths=['M3 21h18M5 21V9l7-6 7 6v12M10 21v-6h4v6M12 8v3M10.5 9.5h3','M3 6h18v15H3zM7 3v6m10-6v6M3 11h18M7 15h2m4 0h3','M12 2l9 4v6q0 6-9 10-9-4-9-10V6zM8 12l3 3 5-6','M6 9V3h12v6M6 17H2V9h20v8h-4M6 14h12v7H6zM18 12h1','M5 10a7 7 0 0114 0v5l2 3H3l2-3zM10 21h4','M16 7a4 4 0 11-8 0 4 4 0 018 0M4 21a8 7 0 0116 0']
const icon=i=>'<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[i]+'"/></svg>'
const btn=(label,key,cls='')=>'<button type="button" class="cursor-interaction '+cls+'" data-action="'+key+'">'+label+'</button>'
const short=['School','Schedule','Access','Printing','Notifications','My Account']
q('nav').innerHTML=[5,0,1,2,3,4].map(i=>btn(icon(i)+'<span>'+short[i]+'</span><strong>'+names[i]+'</strong>','tab'+i)).join('')
const esc=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const small=x=>'<small>'+x+'</small>',row=(t,h='',v='')=>'<div class="row"><div><b>'+t+'</b>'+small(h)+'</div>'+v+'</div>',tag=x=>'<span class="tag">'+x+'</span>',panel=(title,body,action='')=>'<article><div class="bar"><h3>'+title+'</h3>'+action+'</div>'+body+'</article>',hero=(initials,n,t)=>'<div class="hero"><div class="logo">'+initials+'</div><div><h3>'+n+'</h3>'+small(t)+'</div></div>',toggle=(k,t,h)=>row(t,h,'<button class="toggle cursor-interaction" role="switch" aria-label="'+t+'" aria-checked="'+s[k]+'" data-action="'+k+'"></button>')
function motion(el){if(!matchMedia('(prefers-reduced-motion: reduce)').matches)el.animate([{opacity:.2,transform:'translateY(6px)'},{opacity:1,transform:'none'}],{duration:190,easing:'ease-out'})}
const field=(label,key,type='text',v=s[key]??'')=>'<label>'+label+'<input required maxlength="60" name="'+key+'" type="'+type+'" value="'+esc(v)+'"></label>'
function open(t,b,fn,label='Save changes'){save=fn;form.innerHTML='<h2 id="tdc-title">'+t+'</h2>'+b+'<div class="danger" role="alert"></div><footer>'+btn(fn?'Cancel':'Close','close')+(fn?'<button class="primary cursor-interaction">'+label+'</button>':'')+'</footer>';if(!dialog.open)dialog.showModal();motion(form)}
const sections=['school','schedule','access','printing','notifications','account']
let page=sections.indexOf(new URLSearchParams(location.search).get('section')),detail=true,kitchen=false,save
if(page<0)page=5
let raw=localStorage.getItem(TDC.key),state=JSON.parse(raw),s
const printKey='tdc.print.'+state.school
const scoped=x=>Rules641.inScope(state,x)
const staff=()=>state.staff.filter(x=>scoped(x)&&!x.disabled&&!x.archived&&!x.invitationPending)
const managers=()=>staff().filter(x=>x.role==='School Manager')
const day=d=>new Date(d+'T12:00:00Z').toLocaleDateString('en-GB',{day:'numeric',month:'short',weekday:'short',timeZone:'UTC'})
const date=(d,n)=>new Date(Date.parse(d)+86400000*n).toISOString().slice(0,10)
const money=v=>'AED '+(v/100).toFixed(2)
const method=on=>on?'Classroom delivery':'Fast Lane pickup'
const dropdown=(label,key,items,current)=>'<label>'+label+'<select name="'+key+'" required>'+items.map(x=>{
 const [v,t]=Array.isArray(x)?x:[x,x]
 return '<option value="'+esc(v)+'" '+(current===v?'selected':'')+'>'+esc(t)+'</option>'
}).join('')+'</select></label>'
const ensure=(value,msg)=>{if(!value)throw Error(msg)}
const actions={create:'canteenCreateKitchen',edit:'canteenEditKitchen',activate:'canteenDeactivateKitchen',single:'canteenCancel',bulk:'canteenBulkCancel'}
const kitchenRights=['manualOrders','cash','wallet']
const defaults={email:'office@lincoln.example',phone:'+971 4 000 0000',holidays:[],alerts:true,requests:true,issues:true,digest:false}
const labels={create:'Create kitchen staff',edit:'Edit kitchen staff',activate:'Deactivate and reactivate staff',single:'Cancel individual orders',bulk:'Cancel orders in bulk',manualOrders:'Create manual orders',cash:'Accept cash',wallet:'Accept wallet payments',alerts:'Service changes',requests:'Registrations',issues:'Support escalations',digest:'Daily summary'}
const preferences=['alerts','issues','requests','digest']
function sync(){
 const p=state.permissions||{}
 s={...defaults,recipient:managers()[0]?.code,...state.smSettings}
 for(const [key,perm] of Object.entries(actions))s[key]=key==='bulk'?p[perm]===true:p[perm]!==false
 for(const k of kitchenRights)s[k]=s[k]!==false&&p[k]!==false&&p[k]?.['Kitchen Staff']!==false
}
function authorize(){
 ensure(raw===localStorage.getItem(TDC.key),'Records changed. Reopen Settings to review the latest data.')
 ensure(actor.school===state.school&&sessionStorage['ops6:School Manager']===actor.code&&managers().filter(x=>x.code===actor.code).length===1,'School Manager access required.')
}
function snapshot(x){return {settings:x.smSettings,breaks:x.breaks,permissions:x.permissions,delivery:x.schoolDelivery}}
function write(label,change,reason='',affected=[],mandatory=false){
 authorize()
 if(page===1)ensure(TDC.policy(state,2,actor.code,2),'Schedule changes are restricted by TDC.')
 let next=structuredClone(state)
 next.smSettings??={}
 next=change(next,next.smSettings)||next
 const stamp=state.day+' '+state.time
 ;(next.settingsHistory??=[]).push({at:stamp,actor,action:label,reason,before:snapshot(state),after:snapshot(next)})
 next.audit.push([stamp,actor.role,actor.code,label,reason].filter(Boolean).join(' · '))
 if(mandatory||affected.length){
  const notice=(target,o)=>{(next.notices641??=[]).push({target,school:state.school,at:stamp,text:label,id:o?.id,child:o?.child})}
  notice('TDC');notice('Kitchen Staff');notice('Canteen Manager')
  for(const o of affected)notice('Family',o)
 }
 const json=JSON.stringify(next)
 localStorage.setItem(TDC.key,json)
 raw=json;state=next;sync();render(false)
 q('[role=status]').textContent='Saved · '+label
}
function update(label,values){write(label,(_,cfg)=>{Object.assign(cfg,values)})}
function activeOrders(from,to=from){
 return state.orders.filter(o=>scoped(o)&&o.day>=from&&o.day<=to&&!['Cancelled','Refunded','Collected','Delivered'].includes(o.status)&&!o.fulfilment)
}
function impact(orders){
 const total=orders.reduce((v,o)=>v+o.total,0)
 return row('Affected orders',new Set(orders.map(o=>o.child)).size+' students · '+orders.length+' orders',tag(money(total)))+
 row('Kitchen',orders.filter(o=>['Preparing','Ready'].includes(Ops.stage(state,o))).length+' preparing or ready · '+orders.filter(o=>o.status==='Reserved').length+' uncharged')
}
function flag(key,desc){
 const held=TDC.locked(state,actions[key]||key)||kitchenRights.includes(key)&&(state.permissions?.[key]===false||state.permissions?.[key]?.['Kitchen Staff']===false)
 return row(labels[key],desc,held?tag('Policy restricted'):'<div class="control"><span>'+(s[key]?'On':'Off')+'</span><button class="toggle" role="switch" aria-label="'+labels[key]+'" aria-checked="'+s[key]+'" data-action="'+key+'"></button></div>')
}
function access(){
 const roles='<div class="chooser">'+['Canteen Manager','Kitchen Staff'].map((t,i)=>'<button aria-pressed="'+(kitchen===!!i)+'" data-action="role'+i+'">'+t+'</button>').join('')+'</div>'
 const manager=panel(icon(5)+'Staff management',flag('create','Add new kitchen staff accounts.')+flag('edit','Update permitted staff details.')+flag('activate','Suspend or restore access with a reason.'))+
 panel(icon(1)+'Order management',flag('single','Record a reason and notify the school.')+flag('bulk','Review affected orders and value before confirmation.'))+
 '<details><summary>School agreement</summary>'+row('Kitchen operations','Managers use their own identity.')+row('Student orders','Eligible grades and recurring orders follow school policy.')+row('Service fees','Per break · AED 0.49 up to AED 10, AED 0.99 above AED 10. Managed by TDC.')+'</details>'
 const staffPanel=panel(icon(1)+'Orders & payments',flag('manualOrders','Check student eligibility, restrictions and limits.')+flag('cash','Record the payment and staff member.')+flag('wallet','Verify payment authorization. Notify the parent.'))+
 panel(icon(2)+'Service duties',row('Prepare and mark ready','Process selected orders or the queue.',tag('Enabled'))+row('Hand over meals',state.breaks.map((b,i)=>'Break '+(i+1)+' · '+method(state.delivery[state.day+'-'+i])).join('<br>'),tag('Enabled'))+row('Report issues','Record missing or returned items.',tag('Enabled'))+row('Order cancellation and stock changes','Refer to an authorized manager.',tag('Restricted')))
 return '<div class="access"><div class="bar"><div><h2>Operational Access</h2>'+small(kitchen?'School-wide · Both breaks':'Choose what canteen managers can do.')+'</div>'+roles+'</div>'+(kitchen?staffPanel:manager)+'</div>'
}
function printDefaults(){return {printer:'A4 sheet',side:'Front & back',...JSON.parse(localStorage.getItem(printKey)||'{}')}}
function schedule(){
 const d=state.day,closed=s.closedTo>=d,paused=TDC.paused(state)
 const week='<div class="week">'+Array.from({length:7},(_,i)=>{
  const v=date(d,i),[name,num]=day(v).split(' ')
  return '<span class="'+(TDC.serviceClosed(state,v)?'closed':Ops.schoolDays.includes(v)?'':'off')+'">'+name+'<br><b>'+num+'</b></span>'
 }).join('')+'</div>'
 const service=closed?'Closed through '+day(s.closedTo):paused?'Paused until '+esc(s.pause.until.slice(11)):s.closedDates?.includes(d)?'Closed':TDC.serviceClosed(state,d)?'Holiday':state.breaks.some((_,i)=>Ops.open(state,d,i))?'Open':'Past cutoff'
 return panel('Break times',state.breaks.map((b,i)=>row('Break '+(i+1),'Order by '+esc(b.cut)+' · '+method(state.delivery[d+'-'+i]),'<b>'+esc(b.service)+'</b>')).join('')+row('Meal distribution',method(state.schoolDelivery),btn('Change','distribution')),btn('Edit times','times'))+
 panel('School calendar',week+row(day(d)+' – '+day(date(d,6)),[...s.holidays.map(day),...(s.closedDates||[]).map(v=>day(v)+' · Closed')].join(' · ')||'No holidays scheduled',btn('Manage','holiday')))+
 panel('Service controls',(!closed?row('New orders','Pausing preserves existing orders.',btn(paused?'Reopen':'Pause',paused?'reopen':'pause')):row('Resume service','Existing cancellations remain in place.',btn('Reopen','reopen')))+row('Emergency closure','Review orders before closing.',btn(closed?'Extend':'Review','closure','danger'))+
 (affectedClosed().length?row('Existing orders on closed dates','Review separately. Payments require TDC review.',btn('Review orders','cancelOrders')):''),tag(service))
}
function affectedClosed(){return activeOrders(state.day,Ops.schoolDays.at(-1)).filter(o=>TDC.serviceClosed(state,o.day))}
function body(){
 const p=printDefaults(),cfg=state.smSettings||{}
 const name=key=>esc(managers().find(x=>x.code===key)?.name||(key?'Review recipient':managers()[0]?.name))
 if(page===5)return '<div class="accountPanel"></div>'
 if(page===0)return '<article>'+hero('LP',esc(state.school),'School ID · '+esc(state.schoolId||'LP-001')+' · Dubai, UAE')+row('School office',esc(s.email)+'<br>'+esc(s.phone),btn('Edit','office'))+row('Support contact',name(cfg.rep),btn('Change','rep'))+'</article>'+panel('Canteen',row(esc(state.canteen),esc(staff().find(x=>x.role==='Canteen Manager')?.name||'Unassigned'),tag(method(state.schoolDelivery)))+row('Service hours',state.breaks.map(x=>esc(x.service)).join(' · '),btn('View schedule','tab1')))
 if(page===1)return schedule()
 if(page===2)return access()
 if(page===3)return panel('Student ID cards',row(esc(state.school)+' × TDC','Landscape · Front and back',btn('Preview','card'))+row('Custom artwork','Send a request through TDC Support.',btn('Request','request')))+panel('This device',row('Print layout',esc(p.printer)+' · '+esc(p.side),btn('Edit','printer'))+row('Print student cards','Choose individual or multiple students.','<a href="schoolmanageruser.html#Students">Print IDs</a>'))
 return panel('Recipients',row('School alerts',s.recipient==='all'?'All School Managers':name(s.recipient),btn('Change','recipient'))+small('Recipients keep their current access.'))+panel('School alerts',toggle('alerts','Service changes','Break times, pauses and closures')+toggle('issues','Support escalations','Issues that need school attention')+toggle('requests','Registrations','New requests for approval')+toggle('digest','Daily summary','Service and sales totals')+small('Required cancellation and safety notices stay on.'))
}
q('.wrap').insertAdjacentHTML('beforeend','<details class="history"><summary>Settings activity</summary><div></div></details>')
function render(animate=true){
 q('.grid').classList.toggle('detail',detail)
 for(const el of q('nav').children){
  if(el.dataset.action==='tab'+page)el.setAttribute('aria-current','page')
  else el.removeAttribute('aria-current')
 }
 content.innerHTML=(page===2?'':'<h2>'+names[page]+'</h2>')+body()
 if(page===5)window.TDCAccount.panel(q('.accountPanel'))
 q('[role=status]').textContent=''
 q('.history div').innerHTML=(state.settingsHistory||[]).filter(t=>scoped(t.actor)).slice(-20).reverse().map(t=>row(esc(t.action),esc(t.at+' · '+t.actor.code+' · '+t.reason))).join('')||small('No settings changes yet.')
 if(animate)motion(content)
}
function setPermission(k){
 if(TDC.locked(state,actions[k]||k))return
 if(k==='single'&&s.single&&s.bulk&&TDC.locked(state,actions.bulk))return open('Policy restricted','Bulk cancellation is locked by TDC.')
 if(k==='wallet'||k==='cash'){
  if(s[k]&&!s[k==='wallet'?'cash':'wallet']&&s.manualOrders&&TDC.locked(state,'manualOrders'))return open('Policy restricted','Manual orders are locked by TDC.')
 }
 const next=!s[k]
 const apply=()=>write(labels[k]+' · '+(next?'On':'Off'),(x,cfg)=>{
  if(actions[k]){
   x.permissions[actions[k]]=next
   if(k==='single'&&!next)x.permissions.canteenBulkCancel=false
  }else cfg[k]=next
 })
 if(k==='bulk'&&next&&!s.single)return open('Individual cancellation required','Allow individual cancellation before enabling bulk cancellation.')
 if(k==='manualOrders'&&next&&!s.cash&&!s.wallet)return open('Choose a payment method','Enable cash or wallet before allowing manual orders.')
 if((k==='wallet'||k==='cash')&&!next&&!s[k==='wallet'?'cash':'wallet']&&s.manualOrders)return open('Disable manual checkout?',row('Last payment method','Turning this off also disables manual orders for kitchen staff.'),()=>write('Kitchen manual orders disabled',(_,cfg)=>{cfg[k]=false;cfg.manualOrders=false}),'Disable both')
 if(k==='bulk'||k==='single'&&!next&&s.bulk)return open(labels[k],row('Canteen Manager',k==='single'?'Disabling individual cancellation also disables bulk cancellation.':'Each batch requires a reason, impact review and notifications.'),apply,next?'Enable':'Disable')
 apply()
 q('[data-action="'+k+'"]')?.focus({preventScroll:true})
}
const today=()=>state.day
function times(){
 const fields=state.breaks.map((b,i)=>field('Break '+(i+1)+' · Order by','cut'+i,'time',b.cut)+field('Serve at','service'+i,'time',b.service)).join('')
 open('Edit break times',fields,v=>{
  let last=''
  const breaks=state.breaks.map((b,i)=>{
   const cut=v['cut'+i],service=v['service'+i]
   ensure(cut&&cut<service&&cut>last&&service<'18:00','Check the break sequence and cutoffs. Service must finish before the demo day ends at 18:00.')
   if(cut!==b.cut||service!==b.service)ensure(state.time<b.cut&&state.time<cut&&!Ops.handoverStarted(state,today(),i),'This break has already started or passed its cutoff.')
   last=service
   return {...b,cut,service,queue:cut>b.queue||b.queue>=service?cut:b.queue}
  })
  const orders=activeOrders(today(),Ops.schoolDays.at(-1)).filter(o=>breaks[o.b]?.cut!==state.breaks[o.b]?.cut||breaks[o.b]?.service!==state.breaks[o.b]?.service)
  open('Review break times',breaks.map((b,i)=>row('Break '+(i+1),'Order by '+b.cut+' · Serve at '+b.service)).join('')+impact(orders),()=>write('Break times changed',(x,cfg)=>{
   x.breaks=breaks
   if(cfg.regularBreaks){cfg.regularBreaks=breaks;delete cfg.datedBreaks[x.day]}
  },'',orders,true),'Confirm times')
  return false
 },'Review impact')
}
function distribution(){
 const days=Ops.schoolDays.filter(d=>d>=today())
 const locked=(d,b)=>Ops.handoverStarted(state,d,b)
 open('Meal distribution',dropdown('Default method','method',[method(false),method(true)],method(state.schoolDelivery))+small('Changes apply to current and future breaks. Handover protects the entire break.'),v=>{
  const on=v.method===method(true)
  const orders=activeOrders(today(),days.at(-1)).filter(o=>!locked(o.day,o.b)&&!!state.delivery[o.day+'-'+o.b]!==on)
  const review=state.breaks.map((b,i)=>row('Break '+(i+1),locked(today(),i)?method(state.delivery[today()+'-'+i]):method(on),locked(today(),i)?tag('Handover started'):'')).join('')
  open('Confirm distribution',review+row('Future breaks',method(on))+impact(orders)+small('Reservations and payments remain unchanged.'),()=>write('Distribution · '+method(on),x=>Ops.apply(x,{type:'configureDelivery',on}),'',orders,true),'Confirm change')
  return false
 },'Review change')
}
function closure(holiday){
 const dates=Ops.schoolDays.filter(d=>d>=today()&&(holiday?!s.holidays.includes(d):!s.closedTo||d>s.closedTo))
 const remove=holiday&&s.holidays.filter(d=>d>=today()).map(d=>row(day(d),'Holiday',btn('Remove','remove'+d))).join('')
 if(!dates.length)return open('School calendar',remove||'No more service days in this demo period.')
 open(holiday?'School calendar':'Emergency closure',(remove||'')+dropdown(holiday?'Add a holiday':'Closed through','date',dates.map(d=>[d,day(d)]))+field('Reason','reason','text',holiday?'School holiday':''),v=>{
  ensure(v.reason.trim()&&dates.includes(v.date),'Review the date and reason.')
  const from=holiday?v.date:today(),orders=activeOrders(from,v.date).filter(o=>!TDC.serviceClosed(state,o.day))
  const heading=holiday?'Holiday · '+day(v.date):'Closed through '+day(v.date)
  open('Review closure',row(heading,esc(v.reason))+impact(orders)+small('New orders stop on these dates. Existing orders remain for separate review. Families and TDC receive demo notices.'),()=>write(heading,(_,cfg)=>{
   if(holiday)cfg.holidays=[...s.holidays,v.date].sort()
   else{cfg.closedFrom=from;cfg.closedTo=v.date;delete cfg.pause}
  },v.reason.trim(),orders,true),'Confirm closure')
  return false
 },'Review impact')
}
function cancelOrders(){
 const ids=affectedClosed().map(o=>o.id)
 const review=Rules641.preview(state,actor,ids)
 const list=review.eligible.map(o=>row('#'+esc(o.id),day(o.day)+' · Break '+(o.b+1)+' · '+esc(Rules641.finance(o)),money(o.total))).join('')
 const skips=review.skipped.map(o=>row('#'+esc(o.id),esc(o.reason))).join('')
 open('Review cancellations',impact(review.eligible)+'<details><summary>Eligible · '+review.eligible.length+'</summary>'+list+'</details>'+skips+small('Release uncharged holds. Send payments for review. Reopening will not restore cancelled orders.')+field('Reason','reason','text',''),review.eligible.length?v=>{
  ensure(v.reason.trim(),'Enter a cancellation reason.')
  open('Confirm cancellation',row(review.eligible.length+' orders · '+money(review.total),esc(v.reason)),()=>write('Cancelled '+review.eligible.length+' orders',x=>Rules641.cancel(x,actor,ids,v.reason,review.signature),v.reason.trim()),'Confirm cancellation')
  return false
 }:null,'Continue')
}
function act(k){
 if(k.startsWith('tab')||k==='back'){
  const prior=q('nav [aria-current]')
  detail=k!=='back'
  if(detail)page=Number(k.slice(3))
  const u=new URL(location.href);u.searchParams.set('section',sections[page]);if(!window.tdcSections?.selecting&&!window.tdcSections?.follow(q('nav [data-action="'+k+'"]'))){history.replaceState(null,'',u);window.schoolNav?.updateAddress()}
  render();if(detail)window.tdcMotion?.slide(prior,q('nav [aria-current]'));return
 }
 if(k==='close')return dialog.close()
 if(k==='role0'||k==='role1'){kitchen=k==='role1';render();return}
 authorize()
 if(Object.hasOwn(actions,k)||kitchenRights.includes(k)||preferences.includes(k))return setPermission(k)
 if(k==='distribution')return distribution()
 if(k==='times')return times()
 if(k==='holiday'||k==='closure')return closure(k==='holiday')
 if(k==='cancelOrders')return cancelOrders()
 if(k.startsWith('remove')){
  const d=k.slice(6)
  if(s.holidays.includes(d))open('Remove holiday?',row(day(d),'Any overlapping closure stays in place.'),()=>write('Holiday removed · '+day(d),(_,cfg)=>{cfg.holidays=s.holidays.filter(x=>x!==d)},'',activeOrders(d),true),'Remove holiday')
 }
 if(k==='pause')open('Pause new orders',dropdown('Reason','reason',['Kitchen delay','Supply issue','Other'])+dropdown('Duration','duration',['15 minutes','30 minutes','60 minutes'])+small('Existing orders remain unchanged. Uses the simulated school clock.'),v=>{
  const end=new Date(state.day+'T'+state.time+':00Z')
  end.setUTCMinutes(end.getUTCMinutes()+parseInt(v.duration))
  const until=end.toISOString().slice(0,16).replace('T',' ')
  write('Ordering paused until '+until,(_,cfg)=>{cfg.pause={until,reason:v.reason}},v.reason,[],true)
 },'Pause orders')
 if(k==='reopen')open('Reopen ordering',row('Confirm kitchen readiness','Holidays and elapsed cutoffs stay in force. Cancelled orders will not be restored.'),()=>write('Ordering resumed',(_,cfg)=>{delete cfg.pause;delete cfg.closedFrom;delete cfg.closedTo},'',[],true),'Confirm & reopen')
 if(k==='office')open('School office',field('Email','email','email')+field('Phone','phone','tel'),v=>{
  ensure(/^[+0-9 ()-]+$/.test(v.phone)&&v.phone.replace(/\D/g,'').length>=7,'Check the phone number.')
  update('School office updated',v)
 })
 if(k==='rep'||k==='recipient'){
  const people=managers().map(x=>[x.code,x.name+' · '+x.code])
  if(k==='recipient')people.push(['all','All School Managers'])
  open('School contacts',dropdown('Authorized representative',k,people,s[k]||actor.code),v=>{
   ensure(people.some(([code])=>code===v[k]),'Choose a current representative.')
   update(k==='rep'?'Support contact changed':'Notification recipient changed',v)
  })
 }
 if(k==='printer'){
  const prefs=printDefaults()
  open('Print defaults',dropdown('Paper','printer',['A4 sheet','ID card'],prefs.printer)+dropdown('Sides','side',['Front & back','Front only'],prefs.side),v=>{localStorage.setItem(printKey,JSON.stringify(v));render(false);q('[role=status]').textContent='Saved on this device'})
 }
 if(['card','flip'].includes(k)){
  const x=state.students.find(r=>scoped(r)&&!r.archived)
  ensure(x,'No student available.')
  const face=k==='card'
  open('ID card preview','<div class="idcard"><b>'+esc(state.school)+' · TDC</b>'+(face?'<strong>'+esc(x.name)+'</strong><span>'+esc(x.room)+' · '+esc(x.code)+'</span>':'<strong>Return to the school office</strong><span>'+esc(s.email)+'</span>')+'</div>'+btn(face?'Show back':'Show front',face?'flip':'card'))
 }
 if(k==='request')open('Custom artwork',field('Requested changes','request','text','')+small('This creates a school request in TDC Support.'),v=>{
  ensure(v.request.trim()&&window.schoolArtworkRequest,'Enter a request or wait for Support to load.')
  const ref=window.schoolArtworkRequest(v.request.trim())
  raw=localStorage.getItem(TDC.key);state=JSON.parse(raw);sync();render(false)
  q('[role=status]').textContent='Submitted · '+ref
 },'Submit request')
}
function failure(e){
 if(dialog.open)q('[role=alert]').textContent=e.message
 else q('[role=status]').textContent=e.message
}
root.addEventListener('click',e=>{
 const b=e.target.closest('[data-action]')
 if(b)try{act(b.dataset.action)}catch(err){failure(err)}
})
form.onsubmit=e=>{
 e.preventDefault()
 if(!save)return
 try{authorize();if(save(Object.fromEntries(new FormData(form)))!==false)dialog.close()}catch(err){failure(err)}
}
sync();render(false)
}
