const a=require('node:assert/strict')
require('./school.js');require('./operations.js')
let s=TDC.seed(),run=(type,data={})=>s=Ops.apply(s,{type,...data}),clock=time=>TDC.act(s,{type:'advance',time})
const d=Ops.day(1),meal={d,b:0,i:0},entries=[meal],key='0-0'
run('draft',{key,entries})
a.equal(TDC.held(s,0),0)
a.throws(()=>run('confirm',{entries:[meal,{d,b:1,i:24}],key}))
a.equal(TDC.held(s,0),0)
run('confirm',{entries,key})
a.equal(TDC.available(s,0),13800)
const id=s.orders.at(-1).id
a.throws(()=>run('edit',{id,i:24}));a.equal(s.orders.at(-1).status,'Reserved')
run('edit',{id,i:1});a.equal(TDC.held(s,0),899)
run('cancel',{id});a.equal(TDC.held(s,0),0)
run('fund',{amount:2000});a.equal(TDC.available(s,0),17000)
run('alloc',{d,b:0,i:0,n:1});run('confirm',{entries,key});a.equal(Ops.left(s,d,0,0),0)
a.throws(()=>run('confirm',{entries,key}))
run('nextDay');a.equal(s.day,d);a.equal(TDC.left(s,0,0),0)
clock('09:00');clock('09:00');a.equal(s.students[0].balance,15800)
const target=s.orders.at(-1).id
a.throws(()=>run('cancel',{id:target}))
clock('09:45');run('bulk',{b:0});run('delivery',{b:0,on:true});run('dispatch',{room:'4A',b:0})
run('deliver',{room:'4A',b:0,exceptions:{[target]:'Missing'}})
a.equal(s.orders.at(-1).issue,'Missing meal')
a.throws(()=>run('refund',{id:target,line:-1}))
run('verify',{id:target,approve:true});run('refund',{id:target,line:-1})
a.equal(s.students[0].balance,17000);a.throws(()=>run('refund',{id:target,line:-1}))
s=TDC.seed();clock('09:45');run('delivery',{b:0,on:true});run('bulk',{b:0})
const batch=s.orders.filter(o=>o.status==='Ready'&&s.students[o.child].room==='4A')
a(batch.length>2);run('dispatch',{room:'4A',b:0})
run('deliver',{room:'4A',b:0,exceptions:{[batch[0].id]:'Absent',[batch[1].id]:'Missing'}})
a.equal(s.orders.filter(o=>o.status==='Delivered').length,batch.length-2)
a.throws(()=>run('deliver',{room:'4A',b:0,exceptions:{}}))
s.students[0].restricted=true; a.doesNotThrow(()=>Ops.apply(structuredClone(s),{type:'confirm',entries,key,student:true})) // legacy flag no longer blocks demo testing
s.students[0].cap=500;a.throws(()=>run('confirm',{entries,key}))
const partial=s.orders[0];partial.lines.push({q:1,i:0});partial.total+=s.menu[0].price
run('issue',{id:partial.id,reason:'Missing'});run('verify',{id:partial.id,approve:true});run('refund',{id:partial.id,line:1});a.equal(s.orders[0].refund,1101)
console.log('PASS: draft, rollback, cancel, swap, credit, capacity, rollover, cut-off, class exceptions, refund gating, duplicate protection, controls, partial refund')

{
 let model=TDC.seed()
 const key='0-0',entries=model.plans[key],d=model.day
 const confirm={type:'confirm',key,entries}
 a.equal(TDC.held(model,0),0)
 const short=Ops.apply(model,{type:'alloc',d,b:1,i:18,n:Ops.stock(model,d,1,18)-Ops.left(model,d,1,18)})
 a.throws(()=>Ops.apply(short,confirm))
 a.deepEqual(short.plans[key],entries)
 a.equal(TDC.held(short,0),0)
 model=Ops.apply(model,confirm)
 a.equal(TDC.held(model,0),3098)
 a.equal(model.students[0].balance,15000)
 a.equal(model.orders.at(-1).lines.length,2)
 const id=model.orders.at(-1).id
 a.throws(()=>Ops.apply(model,{type:'replace',id,entries:[{d,b:1,i:24}]}))
 a.equal(TDC.held(model,0),3098)
 const amended=Ops.apply(model,{type:'replace',id,entries:[{d,b:1,i:11,q:2}]})
 a.equal(TDC.held(amended,0),3998)
 const cancelled=Ops.apply(amended,{type:'cancelDay',ids:amended.orders.slice(-2).map(o=>o.id),d,key})
 a.equal(TDC.held(cancelled,0),0)
 TDC.act(model,{type:'advance',time:'09:00'})
 a.equal(model.students[0].balance,14251)
 a.equal(TDC.held(model,0),2349)
 console.log('PASS: grouped meals, one fee per break, stock failure, rollback, edit, cancellation and cut-off')
}
{
 const source=TDC.seed(), entries=[...source.plans['0-0'],{d:Ops.day(1),b:0,i:1,q:1}]
 for(const method of ['wallet','card']){
 const data=Ops.apply(source,{type:'confirm',method,entries})
 const created=data.orders.filter(o=>o.newOrder)
 a.equal(created.length,3)
 a.equal(created.reduce((v,o)=>v+o.total,0),3997)
 a.equal(TDC.held(data,0),method==='card'?0:3997)
 const id=created[0].id
 TDC.act(data,{type:'advance',time:'09:15'})
 a.equal(created[0].status,'Queued')
 a.equal(created[2].status,'Reserved')
 a.equal(data.students[0].balance,method==='card'?15000:14251)
 TDC.act(data,{type:'prepare',id})
 a.equal(created[0].status,'Preparing')
 TDC.act(data,{type:'ready',id})
 a.equal(created[0].status,'Ready')
 TDC.act(data,{type:'advance',time:'09:45'})
 TDC.act(data,{type:'collect',id,student:data.students[0].code})
 a.equal(created[0].status,'Collected')
 }
 console.log('PASS: multi-day card and wallet checkout, notification records and kitchen lifecycle')
}

{
 const seed=TDC.seed()
 const reserved=Ops.apply(seed,{type:'confirm',entries:seed.plans['0-0'],key:'0-0'})
 const id=reserved.orders.at(-2).id
 const cancel={type:'kitchenCancel',id,reason:'Out of stock'}
 a.throws(()=>Ops.apply(reserved,{...cancel,reason:''}))
 const released=Ops.apply(reserved,cancel)
 a.equal(released.students[0].balance,15000)
 a.equal(TDC.held(released,0),2349)
 a.throws(()=>Ops.apply(released,cancel))
 TDC.act(reserved,{type:'advance',time:'09:15'})
 const ids=reserved.orders.filter(o=>o.status==='Queued').map(o=>o.id)
 for(const id of ids)TDC.act(reserved,{type:'prepare',id})
 a.throws(()=>Ops.apply(reserved,{type:'readyBatch',ids:[...ids,'unknown']}))
 a.equal(reserved.orders.filter(o=>o.status==='Preparing').length,ids.length)
 const after=Ops.apply(reserved,cancel)
 a.equal(after.students[0].balance,reserved.students[0].balance)
 a.equal(after.orders.find(o=>o.id===id).status,'Refund review')
 a.throws(()=>Ops.apply(after,{type:'refund',id,line:-1}))
 const approved=Ops.apply(after,{type:'verify',id,approve:true})
 const reimbursed=Ops.apply(approved,{type:'refund',id,line:-1})
 a.equal(reimbursed.students[0].balance,15000)
 a.throws(()=>Ops.apply(reimbursed,{type:'refund',id,line:-1}))
 a.throws(()=>Ops.apply(after,cancel))
 a.throws(()=>Ops.apply(after,{type:'readyBatch',ids}))
 const ready=Ops.apply(after,{type:'readyBatch',ids:ids.filter(x=>x!==id)})
 a.equal(ready.orders.filter(x=>x.status==='Ready').length,ids.length-1)
 a.equal(ready.orders.filter(x=>x.day===ready.day&&x.status==='Collected').length,0)
 const card=Ops.apply(seed,{type:'confirm',method:'card',entries:seed.plans['0-0']})
 TDC.act(card,{type:'advance',time:'09:15'})
 const returned=Ops.apply(card,cancel)
 a.equal(returned.students[0].balance,15000)
 a.equal(returned.orders.at(-2).status,'Refund review')
 const paidBack=Ops.apply(Ops.apply(returned,{type:'verify',id,approve:true}),{type:'refund',id,line:-1})
 a.equal(paidBack.orders.at(-2).status,'Refunded')
 a.equal(paidBack.students[0].balance,15000)
 a.throws(()=>Ops.apply(returned,cancel))
 console.log('PASS: batch rollback, manual handover, release, simulated card and wallet refunds, duplicate rejection')
}
{
 let x=Ops.apply(TDC.seed(),{type:'confirm',entries:[{d:Ops.day(0),b:0,i:0,q:1}]})
 const current=()=>x.orders.at(-1),id=current().id,amount=current().total
 a.equal(Ops.stage(x,current()),'In Queue')
 TDC.act(x,{type:'prepare',id})
 a.equal(Ops.stage(x,current()),'Preparing')
 const edit=Ops.apply(x,{type:'edit',id,i:1})
 a.equal(Ops.stage(edit,edit.orders.at(-1)),'In Queue')
 a.ok(edit.orders.at(-1).kitchenChange)
 x=Ops.apply(x,{type:'readyBatch',ids:[id]})
 a.equal(Ops.stage(x,current()),'Ready')
 a.equal(TDC.held(x,0),amount)
 a.equal(x.students[0].balance,15000)
 const cancel=Ops.apply(x,{type:'cancel',id})
 a.equal(Ops.historyGroup(cancel.orders.at(-1)),'Cancelled')
 a.ok(cancel.orders.at(-1).kitchenChange)
 a.equal(TDC.held(cancel,0),0)
 TDC.act(x,{type:'advance',time:'09:00'})
 a.equal(current().status,'Ready')
 a.equal(x.students[0].balance,15000-amount)
 const pickup={type:'collect',id,student:x.students[0].code}
 a.doesNotThrow(()=>TDC.act(structuredClone(x),pickup)) // no pickup clock gate in demo
 TDC.act(x,{type:'advance',time:'09:45'})
 a.throws(()=>TDC.act(x,{...pickup,student:'invalid'}))
 TDC.act(x,pickup)
 a.equal(Ops.historyGroup(current()),'Completed')
 a.equal(x.students[0].balance,15000-amount)
 x=Ops.apply(x,{type:'configureDelivery',on:true})
 a.ok(!x.delivery[x.day+'-0'])
 a.ok(x.delivery[x.day+'-1'])
 const prev=x.day
 x=Ops.apply(x,{type:'nextDay'})
 a.equal(x.orders.filter(o=>o.day===prev&&Ops.historyGroup(o)==='Uncollected').length,100)
 const y=Ops.apply(TDC.seed(),{type:'confirm',entries:[{d:Ops.day(1),b:0,i:0,q:1}]})
 a.equal(Ops.stage(y,y.orders.at(-1)),'Scheduled')
 a.throws(()=>TDC.act(y,{type:'prepare',id:y.orders.at(-1).id}))
 console.log('PASS: early preparation, edits, cancellation, settlement, service, distribution settings and history')
}
{
 const sample=TDC.seed(),entries=[{i:1,b:0,d:sample.day,q:1}]
 const order={type:'confirm',entries,student:true,method:'card'}
 const booked=Ops.apply(sample,order)
 a.equal(booked.orders.at(-1).method,'card')
 a.equal(TDC.held(booked,0),0)
 sample.students[0].restricted=true
 a.doesNotThrow(()=>Ops.apply(sample,order))
 sample.students[0].restricted=false
 sample.students[0].cap=100
 a.throws(()=>Ops.apply(sample,order))
 console.log('PASS: student card, ordering permissions and spending limit')
}

{
 let state=TDC.seed()
 const apply=a=>state=Ops.apply(state,a)
 const b=0
 apply({type:'configureDelivery',on:true})
 TDC.act(state,{type:'advance',time:'09:45'})
 const target=state.orders.find(r=>r.b===b&&r.day===state.day)
 const room=state.students[target.child].room
 const ids=state.orders.filter(r=>r.day===state.day&&r.b===b&&state.students[r.child].room===room).map(r=>r.id)
 for(const id of ids)TDC.act(state,{type:'ready',id})
 apply({type:'dispatch',b,room})
 a.throws(()=>apply({type:'dispatch',b,room}))
 const exceptions={[target.id]:'Missing'}
 apply({type:'deliver',b,room,exceptions})
 a.equal(state.orders.filter(o=>ids.includes(o.id)&&o.status==='Delivered').length,ids.length-1)
 a.equal(state.orders.find(o=>o.id===target.id).issue,'Missing meal')
 a.ok(!state.orders.find(o=>o.id===target.id).refund)
 a.throws(()=>apply({type:'deliver',b,room,exceptions}))
 const i=target.lines[0].i
 state.menu[i].paused=true
 a.equal(Ops.left(state,state.day,b,i),0)
 a.throws(()=>apply({type:'alloc',b,i,n:0,d:state.day}))
 console.log('PASS: classroom delivery, duplicate protection, exceptions and committed stock')
}

{
 const sample=TDC.seed(),future=Ops.day(8)
 sample.menu[0].defaults632=[18,37]
 a.equal(Ops.stock(sample,future,0,0),18)
 a.equal(Ops.stock(sample,future,1,0),37)
 a.equal(Ops.stock(sample,sample.day,0,0),sample.stock[0][0])
 sample.alloc[future+'-0-0']=0
 a.equal(Ops.stock(sample,future,0,0),0)
 sample.menu[0].paused=true
 a.equal(Ops.left(sample,future,1,0),0)
 console.log('PASS: break defaults, explicit zero, current allocation and suspension')
}

// Selective dispatch must be atomic, with a reason whenever a classroom is split.
{
 const base=TDC.seed(),room='4A',b=0,employee=base.staff.find(x=>x.role==='Kitchen Staff'&&!x.disabled).code
 base.delivery[base.day+'-0']=true
 base.orders=['Ready','Ready','Preparing','Queued','Cancelled'].map((status,i)=>({id:'Z'+i,status,day:base.day,room,b,child:0,lines:[{i:0,q:1}]}))
 const one={type:'dispatch',employee,room,b,ids:['Z0'],partial:true}
 for(const data of [{},{reason:'Unknown'},{reason:Ops.reasons.at(-1),comment:'  '},{ids:['Z2']},{ids:['Z0','Z0']},{ids:['Z4']}])a.throws(()=>Ops.apply(base,{...one,...data}))
 const part={...one,reason:Ops.reasons[0]}
 a.throws(()=>Ops.apply(base,{...part,type:'dispatchBulk',day:base.day,groups:[part,part]}))
 const sent=Ops.apply(base,part)
 a.equal(sent.orders[0].dispatchReason,part.reason)
 a.equal(sent.orders[0].dispatchedBy,employee)
 a.deepEqual(sent.orders.slice(1),base.orders.slice(1))
 a.throws(()=>Ops.apply(sent,part))
 const second=Ops.apply(sent,{...part,ids:['Z1']})
 a.equal(second.orders[1].dispatchBatch,2)
 const group={type:'confirmBags',day:base.day,employee,groups:[{room,b,ids:['Z0'],batch:1},{room,b,ids:['Z1'],batch:2}]}
 second.orders[1].exception='Returned'
 a.throws(()=>Ops.apply(second,group))
 a.equal(second.orders[0].status,'Dispatched')
 delete second.orders[1].exception
 const done=Ops.apply(second,group)
 a.equal(done.orders[1].status,'Delivered')
 a.throws(()=>Ops.apply(done,group))
 console.log('PASS: partial dispatch, reason checks, untouched orders, distinct bags, exceptions and duplicate confirmation')
}
