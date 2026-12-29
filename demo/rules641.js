// B1-05 to B1-11. Fictional records, amounts in fils. No storage, network or UI here.
// Callers review a snapshot and submit against freshly read state, then save once.
(function(root){
'use strict'
const school='School Manager', canteen='Canteen Manager', kitchen='Kitchen Staff'
const stamp=s=>s.day+' '+s.time
function requireThat(ok,message){if(!ok)throw Error(message)}
/** Legacy records without tenant fields belong to the single school in their state. */
function inScope(s,r){
 if(!r||!s.school)return false
 for(const key of ['school','canteen','schoolId','canteenId']){
  if(r[key]!=null&&r[key]!==s[key])return false
 }
 if(r.child!=null&&(!Number.isInteger(r.child)||!inScope(s,s.students[r.child])))return false
 return true
}
function staff(s,a){
 if(!a?.code||a.school!==s.school||!inScope(s,a))return
 const users=s.staff.filter(x=>x.code===a.code)
 const x=users[0]
 if(users.length!==1||!inScope(s,x)||x.disabled||x.invitationPending||x.role!==a.role)return
 if(![school,canteen,kitchen].includes(x.role))return
 return {code:x.code,name:x.name,role:x.role,school:s.school}
}
/** Rights are read again on submit. In particular, kitchen mode grants no elevation. */
function can(s,a,action){
 const employee=staff(s,a),p=s.permissions||{}
 if(!employee)return false
 if(action==='add')return p.manualOrders!==false&&p.manualOrders?.[employee.role]!==false
 if(!['cancel','bulk'].includes(action))return false
 if(employee.role===school)return true
 return employee.role===canteen&&p.canteenCancel!==false&&(action==='cancel'||p.canteenBulkCancel===true)
}
function finance(o){
 if(o.refund)return o.refund<o.total?'Partially refunded':'Refunded'
 if(o.financialStatus)return o.financialStatus
 if(o.status==='Refunded')return 'Refunded'
 if(o.status==='Cancelled')return 'Released'
 if(o.status==='Reserved')return 'Reserved'
 if(['Refund review','Cancelled after charge'].includes(o.status))return 'Refund Pending'
 return o.method==='cash'?'Cash recorded':'Paid'
}
function notify(s,o,target,text){
 ;(s.notices641??=[]).push({school:s.school,at:stamp(s),id:o.id,child:o.child,target,text})
}
/** Return only the active family's own messages or a verified employee's role inbox. */
function alerts(s,a){
 if(!a||!inScope(s,a)||a.school!==s.school)return []
 const family=['Parent','Student'].includes(a.role)
 if(family){
  if(a.child!==s.active||!familyAccount(s,a.role==='Student'))return []
 }else if(a.role!=='TDC'&&!staff(s,a))return []
 return (s.notices641||[]).filter(n=>inScope(s,n)&&
  (family?n.child===a.child&&n.target==='Family':n.target===a.role)).slice().reverse()
}
function audit(s,o,actor,action,before,reason=''){
 const after={status:o.status,financial:finance(o),total:o.total}
 const entry={at:stamp(s),school:s.school,id:o.id,actor,action,before,after,reason}
 ;(s.history641??=[]).push(entry)
 ;(s.audit??=[]).push([entry.at,actor.code,action,o.id,actor.role,after.financial].join(' · '))
}
function familyAccount(s,student){
 const x=s.students[s.active],p=s.parents[s.account??0]
 if(!inScope(s,x)||x.disabled||x.parent!==(s.account??0))return
 if(!student&&(!inScope(s,p)||p.disabled))return
 const who=student?x:p
 return {role:student?'Student':'Parent',code:who.code,name:who.name,school:s.school}
}
function familyEligible(s,o){
 return !!(inScope(s,o)&&o.child===s.active&&o.status==='Reserved'&&!o.refund&&!o.collected&&
  !o.dispatchedAt&&!o.fulfilment&&finance(o)==='Reserved'&&s.breaks[o.b]&&Ops.open(s,o.day,o.b))
}
/** Internal hook of Ops.apply, called only on its private draft before persistence. */
function familyEvent(s,o,a){
 const actor=familyAccount(s,a.student)
 requireThat(actor,'Review the selected family account.')
 if(a.type==='cancel'){
  o.kitchenChange ||= 'Cancelled before cutoff';o.acknowledged=false
  audit(s,o,actor,'Reservation cancelled',a.before)
  notify(s,o,kitchen,'Order #'+o.id+' cancelled. Stop preparation.')
 }else{
  o.origin=actor.role
  audit(s,o,actor,a.type==='replace'?'Reservation updated':'Order reserved',a.before||null)
 }
}
/**
 * @typedef {{code:string,role:string,school:string}} Actor
 * @typedef {{child:number,b:number,day:string,lines:Array<{i:number,q:number}>,
 * method:string,token:string,verified:boolean,authorization:string,reason?:string}} Draft
 * @param {object} s @param {Actor} a @param {Draft} draft
 * @returns {{total:number,signature:string,lines:Array,fee:number}}
 */
function quote(s,a,draft){
 requireThat(can(s,a,'add'),'This account cannot create orders.')
 const {child,b,day,lines,method}=draft
 requireThat(inScope(s,draft)&&Number.isInteger(child),'Select a student at this school.')
 Ops.checkStudent(s,child)
 requireThat(s.classes.includes(s.students[child].room),'Review the student’s class before ordering.')
 const x=s.students[child]
 requireThat(day===s.day&&Number.isInteger(b)&&s.breaks[b]&&Ops.open(s,day,b),'Choose an open break for today.')
 requireThat(['cash','wallet'].includes(method)&&s.permissions?.[method]!==false&&
  x[method+'Disabled']!==true,'Choose a permitted payment method.')
 requireThat(Array.isArray(lines)&&lines.length,'Add at least one meal.')
 const items=new Map()
 for(const line of lines){
  const {i,q}=line
  requireThat(Number.isInteger(i)&&Number.isSafeInteger(q)&&q>0,'Check meal and quantity.')
  items.set(i,(items.get(i)||0)+q)
 }
 const fee=s.breaks[b].fee,priced=[]
 let total=fee
 requireThat(Number.isSafeInteger(fee)&&fee>=0,'Check the break fee.')
 for(const [i,q] of items){
  const m=s.menu[i]
  requireThat(inScope(s,m)&&Number.isSafeInteger(m.price)&&m.price>=0,'Choose an available meal.')
  Ops.checkItem(s,child,i)
  requireThat(Ops.left(s,day,b,i)>=q,m.name+' is unavailable or has insufficient stock.')
  priced.push({i,q,name:m.name,price:m.price})
  total+=m.price*q
 }
 requireThat(Number.isSafeInteger(total)&&total>0,'Check the order amount.')
 Ops.limit(s,child,day,total)
 requireThat(method!=='wallet'||TDC.available(s,child)>=total,'Insufficient available balance.')
 const signature=JSON.stringify([staff(s,a),day,b,child,x.code,x.name,x.room,method,priced,fee,total])
 return {total,signature,lines:priced,fee}
}
/** Return a new state. ID verification and payment authorization are separate demo checks. */
function create(state,a,draft,signature){
 const s=structuredClone(state),review=quote(s,a,draft)
 const {child,method,b,day,token,verified,authorization}=draft
 requireThat(signature===review.signature,'The order changed. Review the amount and confirm again.')
 requireThat(typeof token==='string'&&token.trim()&&token.length<=160,'Start the order again.')
 requireThat(!s.orders.some(o=>o.token641===token),'This order has already been submitted.')
 const x=s.students[child],actor=staff(s,a)
 requireThat(x.code&&String(authorization??'').trim()===String(x.code),'Verify the student ID.')
 requireThat(verified===true,'Confirm payment authorization.')
 const cash=method==='cash',reason=String(draft.reason||'').trim()
 requireThat(reason.length<=360,'Shorten the order reason.')
 requireThat(Number.isSafeInteger(s.serial+1)&&!s.orders.some(o=>o.id==='T'+(s.serial+1)),'Check the order reference.')
 const o={id:'T'+(++s.serial),school:s.school,canteen:s.canteen,day,b,child,room:x.room,
  lines:review.lines,item:review.lines[0].i,fee:review.fee,total:review.total,method,
  status:'Queued',financialStatus:cash?'Cash recorded':'Paid',origin:'Staff',actor641:actor,
  createdAt:stamp(s),paymentCheck641:cash?'Cash receipt confirmed':'Wallet authorization confirmed',
  token641:token,newOrder:true}
 if(!cash)x.balance-=o.total
 s.orders.push(o)
 s.log.push({at:stamp(s),id:o.id,child,kind:cash?'Cash recorded':'Charged',amount:o.total})
 audit(s,o,actor,'Staff order created',null,reason)
 notify(s,o,'Family','Staff order #'+o.id+' · '+o.financialStatus+' · AED '+(o.total/100).toFixed(2)+(cash?' in cash':' from wallet'))
 return s
}
function exclusion(s,o){
 if(!inScope(s,o))return 'Unavailable at this school'
 if(o.day<s.day||o.collected||o.dispatchedAt||o.dispatchBatch||o.fulfilment)return 'Past service or already handed over'
 if(!['Reserved','Paid','Queued','Preparing','Ready'].includes(o.status))return 'No longer open'
 if(o.refund||o.closed||o.issue||!['Paid','Reserved','Cash recorded'].includes(finance(o)))return 'Requires individual review'
 if(!Number.isSafeInteger(o.total)||o.total<=0||!s.breaks[o.b])return 'Check order details'
 return ''
}
/** Read-only preview. Never return private details for foreign IDs or execute skipped orders. */
function preview(s,a,ids){
 requireThat(Array.isArray(ids)&&ids.length&&ids.every(i=>typeof i==='string'&&i)&&
  new Set(ids).size===ids.length,'Select distinct orders.')
 requireThat(can(s,a,ids.length>1?'bulk':'cancel'),'Cancellation is not permitted for this selection.')
 const eligible=[],skipped=[],snapshot=[]
 let total=0
 for(const id of ids){
  const rows=s.orders.filter(o=>o.id===id)
  const o=rows.length===1?rows[0]:undefined
  const reason=exclusion(s,o)
  if(reason){skipped.push({id,reason});snapshot.push([id,reason]);continue}
  eligible.push(o)
  total+=o.total
  snapshot.push([o.id,o.child,s.students[o.child].code,o.day,o.b,o.status,o.prep,o.total,o.method,finance(o),o.lines])
 }
 requireThat(Number.isSafeInteger(total),'Check the selected total.')
 return {eligible,skipped,total,signature:JSON.stringify([staff(s,a),snapshot])}
}
/** Revalidate selected records and permissions before a single all-or-nothing write. */
function cancel(state,a,ids,reason,signature){
 const s=structuredClone(state),review=preview(s,a,ids)
 requireThat(review.signature===signature,'Orders changed. Review the selection and confirm again.')
 requireThat(review.eligible.length,'No eligible orders remain.')
 requireThat(typeof reason==='string'&&reason.trim()&&reason.trim().length<=360,'Enter a short reason for cancellation.')
 const actor=staff(s,a)
 for(const o of review.eligible){
  const held=o.status==='Reserved',cash=o.method==='cash'
  const before={status:o.status,prep:o.prep,financial:finance(o),total:o.total}
  o.financialStatus=held?'Released':cash?'Cash review':'Refund Pending'
  o.cancelReason=reason.trim()
  o.cancelledBy641=actor
  o.cancelledAt=stamp(s)
  o.kitchenChange='Cancelled · '+Ops.stage(s,o)
  o.acknowledged=false
  delete o.prep
  o.status='Cancelled'
  s.log.push({at:stamp(s),id:o.id,child:o.child,kind:held?'Released':'Cancelled',amount:held?o.total:0})
  audit(s,o,actor,'Order cancelled',before,o.cancelReason)
  const text='Order #'+o.id+' cancelled · '+o.financialStatus
  notify(s,o,'Family',text)
  notify(s,o,kitchen,'Order #'+o.id+' cancelled. Stop preparation.')
  if(actor.role===canteen)notify(s,o,school,actor.name+' ('+actor.code+') · '+text)
  if(!held||ids.length>1||actor.role===canteen)notify(s,o,'TDC',text+' · '+actor.name+' · AED '+(o.total/100).toFixed(2))
 }
 return s
}
root.Rules641=Object.freeze({can,finance,inScope,alerts,quote,create,preview,cancel,familyEligible,familyAccount,familyEvent})
})(globalThis)
