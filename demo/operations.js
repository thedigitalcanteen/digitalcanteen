// All changes run against a copy. A failed validation leaves the persisted school intact.
(function(root){
const demand=(ok,message)=>{if(!ok)throw Error(message)}
const day=n=>new Date(Date.UTC(2027,0,11+n)).toISOString().slice(0,10)
const schoolDays=Array.from({length:19},(_,i)=>day(i)).filter((_,i)=>i%7<5)
const blocked=(s,c,i)=>!!s.students[c]?.blockedItems?.includes(i)||!!s.students[c]?.medicalItems?.includes(i)
function checkItem(s,c,i){
 demand(s.menu[i]&&(!root.Rules641||root.Rules641.inScope(s,s.menu[i])),'Meal unavailable.')
 demand(!blocked(s,c,i),s.menu[i].name+' is blocked for '+s.students[c].name+'. Remove it to continue.')
}
const paid=o=>!['Reserved','Cancelled','Refunded'].includes(o.status)
const stock=(s,d,b,i)=>d===s.day?s.stock[b][i]:s.alloc[d+'-'+b+'-'+i]??s.menu[i]?.defaults632?.[b]??s.menu[i]?.baseline632??(i===24?0:30)
const committed=(s,d,b,i)=>s.orders.filter(o=>o.day===d&&o.b===b&&(!root.Rules641||root.Rules641.inScope(s,o))&&!['Cancelled','Refunded'].includes(o.status)).reduce((n,o)=>n+o.lines.filter(l=>l.i===i).reduce((v,l)=>v+l.q,0),0)
const left=(s,d,b,i)=>TDC.offered(s,d,b,i)?stock(s,d,b,i)-committed(s,d,b,i):0
function checkStudent(s,c,student){const x=s.students[c];demand(x&&!x.disabled,'Student inactive. Contact the School Manager.')}
function limit(s,c,d,v){const cap=s.students[c].cap;demand(!cap||v+s.orders.filter(o=>o.day===d&&o.child===c&&(!root.Rules641||root.Rules641.inScope(s,o))&&(!['Refunded','Cancelled'].includes(o.status)||['Refund Pending','Cash review'].includes(o.financialStatus))).reduce((n,o)=>n+o.total-(o.refund||0),0)<=cap,'Daily limit exceeded for '+d)}
function event(s,o,kind,amount=0){s.log.push({id:o.id,child:o.child,at:s.day+' '+s.time,kind,amount})}
function open(s,d,b){return !TDC.paused(s)&&!TDC.serviceClosed(s,d)&&beforeCutoff(s,d,b)}
function beforeCutoff(s,d,b){return schoolDays.includes(d)&&(d>s.day||d===s.day&&s.time<s.breaks[b].cut)}
function stage(s,o){
 if(o.status==='Reserved')return o.day>s.day?'Scheduled':o.prep||'In Queue'
 return ({Queued:'In Queue',Paid:'In Queue'})[o.status]||o.status
}
function historyGroup(o){
 if(['Collected','Delivered'].includes(o.status))return 'Completed'
 if(['Cancelled','Refunded'].includes(o.status))return 'Cancelled'
 if(['Review','Absent','Missing','Incorrect','Damaged','Refund review','Cancelled after charge'].includes(o.status))return 'Uncollected'
 return ''
}
function releasePrep(s,o){
 if(o.prep){
 o.acknowledged=false;o.kitchenChange=s.day+' '+s.time+' · '+o.prep+' · '+o.lines.map(l=>l.q+' × '+s.menu[l.i].name).join(', ')
 delete o.prep
 }
}
const reasons=Object.freeze(['Remaining meals delayed','Break time approaching','Staggered classroom delivery','Requested by school staff','Meal availability issue','Other operational reason'])
function dispatchable(s,o){
 const lines=o.lines.filter((l,i)=>i!==o.refundLine)
 return !o.dietaryReview&&(!root.Rules641||root.Rules641.inScope(s,o))&&stage(s,o)==='Ready'&&!o.dispatchedAt&&!o.dispatchBatch&&!o.blocked&&!s.students[o.child]?.disabled&&
  lines.length>0&&!lines.some(l=>blocked(s,o.child,l.i))
}
function nextBatch(s,o){
 const room=o.room||s.students[o.child].room
 return 1+s.orders.reduce((n,r)=>(!root.Rules641||root.Rules641.inScope(s,r))&&r.day===o.day&&r.b===o.b&&(r.room||s.students[r.child].room)===room?
  Math.max(n,r.dispatchBatch||(r.dispatchedAt||r.status==='Dispatched'?1:0)):n,0)
}
const outcomes={Returned:'Meal returned',Absent:'Student absent',Missing:'Missing meal',Incorrect:'Incorrect meal',Damaged:'Damaged meal',Other:'Other'}
function handoverStarted(s,d,b){
 return s.orders.some(r=>r.day===d&&r.b===b&&(!root.Rules641||root.Rules641.inScope(s,r))&&
  (r.dispatchedAt||r.dispatchBatch||r.collected||r.fulfilment||['Dispatched','Collected','Delivered','Missing','Absent','Incorrect','Damaged'].includes(r.status)))
}
function change(s,a){
 const o=s.orders.find(x=>x.id===a.id),c=s.active,x=s.students[c]
 const rules=root.Rules641
 if(TDC.holdService(s)&&['dispatch','deliver','confirmBags','dispatchBulk','readyBatch','bulk'].includes(a.type))throw Error('School orders are held for review.')
 if(!a.fixture&&s.admin66){
  const student=!!a.student,code=student?x?.code:s.parents[s.account||0]?.code
  const allowed=i=>TDC.policy(s,student?0:1,code,i)
  if(['confirm','replace','edit','draft'].includes(a.type)){
   demand(allowed(0)&&!TDC.paused(s),'Ordering is restricted.')
   if(a.type==='draft'||a.key||a.entries?.some(l=>l.d>s.day))demand(allowed(student?1:2),'Scheduling is restricted.')
  }
  if(a.type==='fund')demand(!student&&allowed(1)&&!['Suspended','Locked','Inactive','Offboarding'].includes(s.admin66.records[0].state),'Top-ups are restricted.')
 }
 if(rules&&['confirm','replace','edit','cancel','cancelDay'].includes(a.type)&&!a.fixture){
  demand(rules.familyAccount(s,a.student),'Review the selected family account.')
  if(['replace','edit','cancel'].includes(a.type))demand(rules.familyEligible(s,o),'This order cannot be changed.')
 }
 const before=o&&{status:o.status,prep:o.prep,financial:rules?.finance(o),total:o.total}
 const id=a.key, dayOrders=s.orders.filter(r=>r.day===s.day&&r.b===a.b)
 switch(a.type){
 case 'nextDay':{
 const d=schoolDays.find(k=>k>s.day);demand(d,'End of the three demo weeks. Reset to replay.')
 TDC.act(s,{type:'advance',time:'18:00'})
 demand(!s.orders.some(r=>r.day===s.day&&r.status==='Reserved'&&(!rules||rules.inScope(s,r))),'Review outstanding reservations before continuing to the next day.')
 s.orders.filter(r=>r.day===s.day&&['Paid','Queued','Ready','Preparing','Dispatched'].includes(r.status)).forEach(r=>{r.status='Review';event(s,r,'Review')})
 s.stock=s.stock.map((row,b)=>row.map((_,i)=>stock(s,d,b,i)));if(s.smSettings?.regularBreaks)s.breaks=structuredClone(root.TDC.breaksFor(s,d));s.day=d;s.offset=schoolDays.indexOf(d);s.period=0;s.time='07:30';s.baskets={};break}
 case 'draft':s.plans[id]=a.entries;break
 case 'cancelDay':{
 for(const oid of a.ids){demand(s.orders.some(r=>r.id===oid&&r.day===a.d),'Review the service day.');change(s,{type:'cancel',id:oid,student:a.student})}
 s.plans[id]=s.plans[id]?.filter(l=>l.d!==a.d)||[];break}
 case 'replace':
 case 'confirm':{
 checkStudent(s,c,a.student)
 demand(a.entries.length,'Select at least one meal.')
 if(rules)demand(s.permissions?.[a.method||o?.method||'wallet']!==false,'This payment method is unavailable.')
 const replacing=a.type==='replace',method=replacing?o?.method:a.method||'wallet'
 demand(['wallet','card'].includes(method),'Select wallet or card.')
 if(replacing){
 demand(o&&o.child===c&&o.status==='Reserved'&&a.entries.every(l=>l.d===o.day&&l.b===o.b),'Reservation changed. Reload the schedule.')
 change(s,{type:'cancel',id:o.id,student:a.student,replacing:true})
 }
 const groups=new Map()
 for(const {d,b,i,q=1} of a.entries){
 demand(s.breaks[b]&&open(s,d,b)&&s.menu[i],'Review closed or unavailable meals.')
 demand(Number.isSafeInteger(q)&&q>0,'Invalid quantity.')
 checkItem(s,c,i)
 const k=d+b
 if(!groups.has(k))groups.set(k,{d,b,lines:[]})
 const lines=groups.get(k).lines,old=lines.find(v=>v.i===i)
 if(old)old.q+=q;else lines.push({i,q})
 }
 for(const {d,b,lines} of groups.values()){
 let subtotal=0
 for(const {i,q} of lines){
 demand(left(s,d,b,i)>=q,d+' · '+s.menu[i].name+' has insufficient stock.')
 subtotal+=s.menu[i].price*q
 }
 const fee=TDC.serviceFee(subtotal)
 const total=subtotal+fee
 demand(Number.isSafeInteger(total),'Check the order amount.')
 demand(method==='card'||TDC.available(s,c)>=total,'Insufficient available balance. Top up or remove a meal.')
 limit(s,c,d,total)
 const r=replacing?o:{id:'T'+(++s.serial),day:d,child:c,b,scheduled:true,newOrder:true}
 lines.forEach(l=>Object.assign(l,{price:s.menu[l.i].price,name:s.menu[l.i].name}))
 Object.assign(r,{method,lines,item:lines[0].i,total,fee,status:'Reserved'})
 if(!replacing&&method==='card')r.card=a.card||'demo-once'
 if(!replacing)s.orders.push(r)
 event(s,r,'Reserved',total)
 if(rules&&!a.fixture)rules.familyEvent(s,r,{...a,before})
 }
 if(!replacing)delete s.plans[id];break}
 case 'edit':{
 demand(o&&o.child===c&&o.status==='Reserved'&&open(s,o.day,o.b)&&o.lines.length===1&&o.lines[0].q===1,'Only single meal reservations can be edited.')
 checkStudent(s,c,a.student)
 checkItem(s,c,a.i)
 releasePrep(s,o);o.status='Cancelled'
 demand(left(s,o.day,o.b,a.i)>0,'Replacement sold out. Original kept.')
 const fee=TDC.serviceFee(s.menu[a.i].price)
 const total=s.menu[a.i].price+fee
 demand(o.method==='card'||TDC.available(s,c)>=total,'Insufficient funds. Original kept.')
 limit(s,c,o.day,total);event(s,o,'Released',o.total)
 Object.assign(o,{item:a.i,lines:[{i:a.i,q:1,price:s.menu[a.i].price,name:s.menu[a.i].name}],total,fee,status:'Reserved'});event(s,o,'Reserved',total);if(rules)rules.familyEvent(s,o,{...a,type:'replace',before});break}
 case 'cancel':
 demand(o&&o.child===c&&o.status==='Reserved'&&beforeCutoff(s,o.day,o.b),'The cancellation deadline has passed.')
 releasePrep(s,o);o.status='Cancelled';event(s,o,'Released',o.total);if(rules&&!a.replacing)rules.familyEvent(s,o,{...a,before});break
 case 'fund':
 demand(!x.disabled,'Student inactive.')
 demand(Number.isSafeInteger(a.amount)&&a.amount>0&&a.amount<=30000,'Enter a demo amount between AED 0.01 and AED 300.')
 x.balance+=a.amount;event(s,{id:'Wallet',child:c},'Top-up',a.amount);s.log.at(-1).card=a.card||'demo-once';break
 case 'configureDelivery':{
 demand(typeof a.on==='boolean','Choose a distribution method.')
 for(const d of schoolDays.filter(d=>d>=s.day)){
 s.breaks.forEach((br,b)=>{
 if(handoverStarted(s,d,b))return
 s.delivery[d+'-'+b]=a.on
 })
 }
 s.schoolDelivery=a.on;s.audit.push(s.day+' '+s.time+' · School distribution '+(a.on?'classroom':'pickup'));break}
 case 'delivery':
 demand(!dayOrders.some(r=>['Dispatched','Collected','Delivered','Missing','Absent','Incorrect','Damaged'].includes(r.status)),'Distribution already started for this break.')
 s.delivery[s.day+'-'+a.b]=a.on;break
 case 'confirmBags':{
 demand(a.day===s.day&&a.groups?.length,'Review the selected bags.')
 const employee=s.staff.find(x=>x.code===a.employee&&!x.disabled&&!x.invitationPending&&['Kitchen Staff','Canteen Manager'].includes(x.role)&&(!rules||rules.inScope(s,x)))
 demand(employee,'Choose an active staff account.')
 for(const g of a.groups){
  demand(g.ids?.length,'No packages selected.')
  const rows=s.orders.filter(o=>(!rules||rules.inScope(s,o))&&g.ids.includes(o.id))
  demand(rows.length===g.ids.length,'The bag contents have changed.')
  const exceptions=Object.create(null)
  for(const o of rows){
   const flagged=o.exception&&o.exception!=='Delivered'
   demand(!flagged||(g.reviewed&&Object.hasOwn(g.records||{},o.id)),'Review flagged bags individually.')
   const v=g.records?.[o.id]
   if(!v)continue
   demand(g.reviewed&&Object.hasOwn(outcomes,v.reason),'Review the reason for this exception.')
   const note=String(v.note||'').trim()
   demand(note.length<=360&&(v.reason!=='Other'||note),'Enter a reason for Other.')
   const items=o.lines.filter((l,j)=>j!==o.refundLine)
   demand(Array.isArray(v.quantities)&&v.quantities.length===items.length&&v.quantities.some(q=>q>0),'Select the affected meals.')
   const quantities=items.map((l,j)=>{
    const q=v.quantities[j]
    demand(Number.isInteger(q)&&q>=0&&q<=l.q,'Check the affected quantities.')
    return {item:l.i,name:l.name||s.menu[l.i]?.name||'Meal',affected:q,delivered:l.q-q}
   })
   const summary=outcomes[v.reason]+' · '+quantities.filter(l=>l.affected).map(l=>l.affected+' × '+l.name).join(', ')
   const partial=quantities.some(l=>l.delivered>0)
   exceptions[o.id]=partial||v.reason==='Other'?'Returned':v.reason
   o.distributionReview={reason:v.reason,note,quantities,summary,partial,employee:employee.code,at:s.day+' '+s.time}
   o.issue=o.issue||summary
  }
  change(s,{type:'deliver',room:g.room,b:g.b,batch:g.batch,ids:g.ids,exceptions})
  rows.forEach(o=>{
   o.fulfilment=o.distributionReview?.partial?'Partially delivered':o.status
   o.confirmedBy=employee.code
   delete o.exception;delete o.pendingReturn
   event(s,o,'Distribution confirmed · '+employee.code+(o.distributionReview?' · '+o.distributionReview.summary:''))
  })
  s.audit.push(s.day+' '+s.time+' · '+employee.code+' · Distribution confirmed · '+g.room+' · Batch '+g.batch+' · '+g.ids.join(', '))
 }
 break}
 case 'dispatchBulk':{
 demand(a.day===s.day&&a.groups?.length,'Review the selected classrooms.')
 const seen=new Set()
 for(const group of a.groups){
  const key=group.b+'-'+group.room
  demand(!seen.has(key),'Duplicate classroom selection.')
  seen.add(key)
  demand(group.ids?.length,'No ready orders.')
  change(s,{type:'dispatch',room:group.room,b:group.b,ids:group.ids,employee:a.employee,partial:a.partial,reason:a.reason,comment:a.comment})
 }
 break}
 case 'dispatch':case 'deliver':{
 const sending=a.type==='dispatch'
 demand(s.permissions.collect&&(!sending||s.delivery[s.day+'-'+a.b]),'Check distribution settings.')
 const roomOrders=dayOrders.filter(r=>(!rules||rules.inScope(s,r))&&(r.room||s.students[r.child].room)===a.room)
 let batch=roomOrders.filter(r=>sending?dispatchable(s,r):r.status==='Dispatched'&&(r.dispatchBatch||1)===(a.batch||1))
 demand(batch.length,'No eligible orders.')
 if(a.ids){
  const selected=new Set(a.ids)
  if(sending)batch=batch.filter(o=>selected.has(o.id))
  demand(selected.size>0&&selected.size===a.ids.length&&batch.length===selected.size&&batch.every(r=>selected.has(r.id)),'Orders changed. Review the classroom again.')
 }
 const number=sending?nextBatch(s,batch[0]):a.batch||1
 // Legacy single-class calls without an order selection use the default demo kitchen operator.
 const employeeCode=a.employee??(!a.ids?s.staff.find(x=>x.role==='Kitchen Staff'&&!x.disabled&&!x.invitationPending)?.code:null)
 if(sending){
  const employee=s.staff.find(x=>x.code===employeeCode&&!x.disabled&&!x.invitationPending&&['Kitchen Staff','Canteen Manager'].includes(x.role))
  demand(employee,'Choose an active staff account.')
  const partial=roomOrders.some(r=>['In Queue','Preparing','Ready'].includes(stage(s,r))&&!batch.includes(r))
  if(partial){
   demand(a.partial&&reasons.includes(a.reason),'Choose a partial dispatch reason.')
   const comment=String(a.comment||'').trim()
   demand(comment.length<=360&&(a.reason!==reasons.at(-1)||comment),'Enter a short operational reason.')
   for(const r of batch){r.dispatchReason=a.reason;r.dispatchComment=comment}
  }
  batch.forEach(r=>TDC.settleReservation(s,r))
  s.audit.push(s.day+' '+s.time+' · '+employee.code+' · Dispatch · '+a.room+' · '+s.breaks[a.b].name+' · Batch '+number+' · '+batch.map(r=>r.id).join(', ')+(partial?' · '+a.reason+' · '+(batch[0].dispatchComment||''):''))
 }
 for(const r of batch){
 r.room=a.room
 if(a.type==='deliver')demand(['Delivered','Missing','Incorrect','Damaged','Absent','Returned'].includes(a.exceptions?.[r.id]||'Delivered'),'Unknown outcome.')
 r.status=a.type==='dispatch'?'Dispatched':a.exceptions?.[r.id]||'Delivered'
 if(r.status==='Returned'){r.status='Review';r.issue=r.issue||'Meal returned · classroom'}
 if(r.status==='Delivered')r.collected=s.day+' '+s.time
 if(['Missing','Incorrect','Damaged','Absent'].includes(r.status))r.issue=r.issue||(r.status==='Missing'?'Missing meal':r.status+' · classroom')
 if(sending){
  r.dispatchedAt=s.day+' '+s.time
  r.dispatchBatch=number
  r.dispatchedBy=employeeCode
  event(s,r,'Batch '+number+' · '+employeeCode)
 }
 event(s,r,r.status)
 }break}
 case 'readyBatch':{
 demand(s.permissions.prepare&&a.ids.length,'No eligible orders or permission disabled.')
 for(const id of a.ids){
 const r=s.orders.find(x=>x.id===id)
 demand(r&&(!rules||rules.inScope(s,r))&&r.day===s.day&&stage(s,r)==='Preparing','Review the selected batch.')
 TDC.act(s,{type:'ready',id})
 }break}
 case 'kitchenCancel':case 'requestCancel':{
 demand(!rules,'Use manager order review.')
 demand(s.permissions.prepare&&o&&['Reserved','Paid','Queued','Preparing','Ready'].includes(o.status)&&!o.refund&&a.reason?.trim(),'Select an active order and enter a reason.')
 if(o.status==='Reserved'){releasePrep(s,o);o.status='Cancelled';event(s,o,'Released',o.total)}
 else{o.fulfilment=o.status;o.status='Refund review';o.issue='Cancellation · '+a.reason;o.verdict=null;event(s,o,'Cancellation requested')}
 o.cancelReason=a.reason;break}
 case 'bulk':
 demand(s.permissions.prepare,'Preparation permission disabled.')
 for(const r of dayOrders)if(['Queued','Preparing'].includes(r.status))TDC.act(s,{type:'ready',id:r.id})
 break
 case 'issue':
 demand(o&&paid(o)&&!o.refund&&!o.issue,'This order already has a case or is not eligible.')
 o.issue=a.reason;event(s,o,'Reported');break
 case 'verify':
 demand(o?.issue&&!o.verdict,'No open case.')
 o.verdict=a.approve?'Verified':'Declined';if(!a.approve&&o.status==='Refund review')o.status='Cancelled after charge';event(s,o,o.verdict);break
 case 'refund':{
 demand(o?.verdict==='Verified'&&paid(o)&&!o.refund,'School verification required. Check for an earlier refund.')
 demand(a.line<0||o.status!=='Refund review','Cancelled orders require a full refund.')
 const amount=a.line<0?o.total:(o.lines[a.line].price??s.menu[o.lines[a.line].i].price)*o.lines[a.line].q
 demand(a.line<0||o.lines.length>1,'Use the full refund including the fee.')
 demand(o.method!=='cash','Cash payments require manual review.');if(o.method!=='card')s.students[o.child].balance+=amount;o.refund=amount;o.verdict='Resolved'
 if(a.line<0){o.fulfilment=o.fulfilment||o.status;o.status='Refunded'}else o.refundLine=a.line
 event(s,o,'Refund',amount);break}
 case 'alloc':{
 demand(s.permissions.stock&&a.d>=s.day&&Number.isInteger(a.n)&&a.n>=0&&a.n<=999,'Check quantity or stock permission.')
 demand(a.n>=committed(s,a.d,a.b,a.i),'Resolve confirmed reservations before reducing stock.')
 if(a.d===s.day)s.stock[a.b][a.i]=a.n;else s.alloc[a.d+'-'+a.b+'-'+a.i]=a.n;break}
 default:throw Error('Unknown demo action')
 }
}
function apply(s,a){const copy=structuredClone(s);change(copy,a);return copy}
root.Ops={handoverStarted,outcomes,reasons,dispatchable,nextBatch,blocked,committed,stage,historyGroup,apply,day,schoolDays,open,beforeCutoff,left,stock,checkItem,checkStudent,limit,paid}
})(globalThis)
