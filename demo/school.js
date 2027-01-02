// Fictional data only. Money is stored in fils. The demo clock uses school-local time.
(function(root){
'use strict'
const key='tdc:original:v052', date='2027-01-11'
const meals=['Chicken wrap','Cheese sandwich','Chicken pasta','Garden salad','Water','Orange juice','Croissant','Hummus wrap','Apple slices','Yoghurt','Egg sandwich','Chicken rice','Pesto pasta','Falafel wrap','Milk','Banana','Oatmeal','Cheese pizza','Lentil soup','Chicken burger','Grilled corn','Fruit cup','Mango juice','Mini pancakes','Tuna sandwich']
const prices=[1101,800,1500,550,1000,500,600,850,350,450,700,1600,1200,950,350,200,650,900,700,1400,500,600,550,750,950]
function check(ok,message){if(!ok)throw Error(message)}
function day(offset){return new Date(Date.parse(date)+offset*86400000).toISOString().slice(0,10)}
const timestamp=s=>s.day+' '+s.time
function record(s,o,kind,amount=0){
 s.log.push({id:o.id,child:o.child,at:timestamp(s),kind,amount})
}
function slot(s,b){return s.breaks[b]}
const held=(s,id)=>s.orders.reduce((sum,o)=>sum+(o.child===id&&o.method!=='card'&&o.status==='Reserved'?o.total:0),0)
const available=(s,id)=>s.students[id].balance-held(s,id)
const used=(s,b,m)=>s.orders.filter(o=>o.day===s.day&&o.b===b&&!['Cancelled','Refunded'].includes(o.status)).reduce((n,o)=>n+(o.lines||[{i:o.item,q:1}]).filter(l=>l.i===m).reduce((v,l)=>v+l.q,0),0)
const stopped=(s,d,b,i)=>!!s.stops637?.[d+'-'+b+'-'+i]
const offered=(s,d,b,i)=>!stopped(s,d,b,i)&&scheduled(s,d,b,i)
const scheduled=(s,d,b,i)=>{
 const m=s.menu[i]
 return !!m&&!m.paused&&(!m.from||m.from<=d)&&(!m.until||m.until>=d)&&(!m.days||m.days.includes(new Date(d).getUTCDay()))&&(!m.slots||m.slots.includes(b))
}
const left=(s,b,m)=>!offered(s,s.day,b,m)?0:s.stock[b][m]-used(s,b,m)
function validate(s,b,m){check(Number.isInteger(b)&&slot(s,b)&&Number.isInteger(m)&&s.menu[m],'Choose a valid break and meal.')}
// Temporary private-demo tariff. Each service date and break is priced in fils.
function serviceFee(subtotal){
 check(Number.isSafeInteger(subtotal)&&subtotal>=0,'Check the meal subtotal.')
 return subtotal>1000?99:49
}
// Pause is measured on the fictional service clock. Existing holds are unchanged.
function breaksFor(s,d){
 const cfg=s.smSettings
 return cfg?.datedBreaks?.[d]||cfg?.regularBreaks||s.breaks
}
function serviceClosed(s,d){
 const cfg=s.smSettings
 return !!(cfg?.closedDates?.includes(d)||cfg?.holidays?.includes(d)||(cfg?.closedFrom<=d&&d<=cfg?.closedTo))
}
function paused(s){
 if(['Paused','Suspended','Locked','Offboarding','Inactive','Draft','Onboarding'].includes(s.admin66?.records?.[0]?.state))return true
 const p=s.smSettings?.pause
 return !!p && s.day+' '+s.time<p.until
}
function reserve(s,child,b,item,fixture=false){
 validate(s,b,item)
 check(Number.isInteger(child)&&s.students[child],'Choose a student.')
 check(s.time<slot(s,b).cut,'Ordering has closed for this break.')
 check(!serviceClosed(s,s.day)&&!paused(s),'New orders are unavailable.')
 check(!s.students[child].medicalItems?.includes(item)&&!s.students[child].blockedItems?.includes(item),'This item is blocked for this student.')
 check(left(s,b,item)>0,'Sold out. Choose another item.')
 const fee=fixture?slot(s,b).fee:serviceFee(s.menu[item].price)
 const total=s.menu[item].price+fee
 check(available(s,child)>=total,'Insufficient available balance. Choose another meal or simulate a top-up.')
 let o={id:'T'+(++s.serial),child,b,item,total,fee,lines:[{i:item,q:1,price:s.menu[item].price,name:s.menu[item].name}],day:s.day,status:'Reserved'}
 s.orders.push(o);record(s,o,'Reserved',total);return o
}
function advance(s,time){
 check(/^([01]\d|2[0-3]):[0-5]\d$/.test(time)&&time>=s.time,'Advance the clock or reset to return to an earlier time.')
 s.time=time
 for(const o of s.orders){
  if(o.day!==s.day)continue
  const br=slot(s,o.b)
  if(o.status==='Reserved'&&time>=br.cut&&!serviceClosed(s,s.day)&&!o.dietaryReview){
   settleReservation(s,o)
  }

 }
}
// Demo handover can precede cutoff. Settle only the selected reservation.
function settleReservation(s,o){
 if(o.status!=='Reserved')return
 check(!o.dietaryReview&&!serviceClosed(s,o.day),'Resolve the review or closure before handover.')
 if(o.method!=='card')s.students[o.child].balance-=o.total;o.status=o.prep||'Queued';delete o.prep;record(s,o,o.method==='card'?'Card charged':'Charged',o.total)
}
function act(s,a){
 const o=s.orders.find(x=>x.id===a.id)
 if(a.type==='stock')check(!['Suspended','Offboarding'].includes(s.admin66?.records[0].state),'School service restricted.')
 if(a.type==='topup')check(!['Suspended','Offboarding'].includes(s.admin66?.records[0].state)&&policy(s,1,s.parents[s.account]?.code,1),'Top-ups are restricted.')
 if(a.type==='order')check(policy(s,0,s.students[a.child]?.code,0),'Ordering is restricted.')
 if(['prepare','ready','collect'].includes(a.type))check(!holdService(s),'Orders are held for review.')
 switch(a.type){
 case 'order':return reserve(s,a.child,a.b,a.item)
 case 'advance':return advance(s,a.time)
 case 'stock':
  validate(s,a.b,a.item)
  check(Number.isInteger(a.n)&&a.n>=used(s,a.b,a.item)&&a.n<=999,'Allocation must cover existing orders and be at most 999.')
  s.stock[a.b][a.item]=a.n;return
 case 'topup':
  check(s.students[a.child],'Unknown child.')
  s.students[a.child].balance+=2000;record(s,{id:'Wallet',child:a.child},'Top-up',2000);return
 case 'next':
  check(s.day<day(4),'Friday is the last demo day. Reset to replay.')
  advance(s,'18:00')
  for(let x of s.orders)if(x.day===s.day&&['Ready','Queued','Preparing'].includes(x.status)){x.status='Review';record(s,x,'Review')}
  s.day=day(++s.offset);s.time='07:30';s.stock=standardStock();return
 }
 check(o&&o.day===s.day,'Select a current order.')
 if(a.type==='cancel'){
  check(!root.Rules641,'Use the cancellation review.')
  check(o.status==='Reserved','Only reservations before cut-off can be cancelled.')
  o.status='Cancelled';record(s,o,'Released',o.total);return
 }
 if(a.type==='refund'){
  check(!root.Rules641,'Use payment review.')
  check(['Paid','Queued','Preparing','Ready'].includes(o.status),'Only an unfulfilled paid order can be refunded in this simulation.')
  if(o.method!=='card')s.students[o.child].balance+=o.total;o.status='Refunded';record(s,o,'Refunded',o.total);return
 }
 // Preparation is independent of the financial reservation until cut-off.
 if(["prepare","ready","collect"].includes(a.type))check(!o.dietaryReview&&!(o.lines||[]).some(l=>s.students[o.child]?.medicalItems?.includes(l.i)),"Review dietary restrictions before proceeding.")
 if(o.status==='Reserved'&&['prepare','ready'].includes(a.type)){
 check(a.type==='prepare'?!o.prep:o.prep==='Preparing','Order already updated or unavailable.')
 o.prep=a.type==='prepare'?'Preparing':'Ready';record(s,o,o.prep);return
 }
 if(a.type==='collect'){
  check(a.student===s.students[o.child].code||(a.demoPickup===true&&!!String(a.manual||a.student||'').trim()),'Verify the student ID.')
  check(s.permissions?.collect!==false&&!s.delivery?.[o.day+'-'+o.b],'Pickup unavailable.')
  if(o.status==='Reserved'&&o.prep==='Ready')settleReservation(s,o)
 }
 const rules={prepare:[['Queued'],'Preparing'],ready:[['Queued','Preparing'],'Ready'],collect:[['Ready'],'Collected']}
 const rule=rules[a.type];check(rule&&rule[0].includes(o.status),'Order already updated or unavailable.')
 if(a.type==='collect'){o.collected=timestamp(s)}
 o.status=rule[1];record(s,o,o.status)
}
function standardStock(){return [0,1].map(()=>meals.map((_,i)=>i===24?0:i===0?1:20))}
function seed(){
 const s={day:day(-5),time:'07:30',offset:0,serial:1000,school:'Palm Grove Academy',canteen:'Courtyard Canteen',
 breaks:[{name:'Break 1',cut:'09:00',queue:'09:15',service:'09:45',fee:99},{name:'Break 2',cut:'11:30',queue:'11:45',service:'12:15',fee:49}],
 classes:['4A','4B','5A','5B','6A','6B','7A','7B'],staff:[],parents:[],students:[],orders:[],log:[],stock:standardStock(),menu:meals.map((name,i)=>({name,price:prices[i]}))}
 const first='Mariam Omar Sara Zayed Fatima Khalid Alya Saeed Hessa Rashid Noor Adam Hana Hamad Reem Ali Dana Yusuf Layla Tariq'.split(' ')
 const family='Mansoori Falasi Ali Nasser Salem Hassan Ibrahim Khan Faris Malik Ahmed Saleh Karim Saad Abbas'.split(' ')
 for(let i=0;i<60;i++)s.parents.push({code:'P'+(101+i),name:first[(i*7+13)%20]+' '+family[i%15]})
 for(let i=0;i<100;i++){
  const parent=i<80?Math.floor(i/2):i-40
  s.students.push({code:String(10401+i),parent,name:first[i%20]+' '+family[parent%15],room:s.classes[(i*3)%8],balance:0})
 }
 for(let [role,n] of [['School Manager',2],['Canteen Manager',2],['Kitchen Staff',4]])for(let i=0;i<n;i++)s.staff.push({role,code:'E'+(201+s.staff.length),name:first[5+s.staff.length]+' '+family[9-i]})
 // Opening funds cover historical purchases plus the desired starting balances.
 for(let i=0;i<100;i++){
  let c=s.students[i];c.balance=i===0?5000:i===1?350:i%9===0?300:6000+500*(i%12)
  for(let j=0;j<3;j++)c.balance+=prices[1+(i+j)%23]+s.breaks[(i+j)%2].fee
  record(s,{id:'Wallet',child:i},'Opening',c.balance)
 }
 for(let j=0;j<3;j++){
  s.day=day(j-5);s.time='07:30'
  for(let i=0;i<100;i++)reserve(s,i,(i+j)%2,1+(i+j)%23,true)
  advance(s,'13:00')
  for(let o of s.orders.filter(o=>o.day===s.day)){act(s,{type:'ready',id:o.id});act(s,{type:'collect',id:o.id,student:s.students[o.child].code})}
 }
 s.day=date;s.time='07:30'
 const ids=s.students.map((_,i)=>i).filter(i=>i>1&&i%9!==0)
 for(let i=0;i<100;i++)reserve(s,ids[i%ids.length],i<ids.length?i%2:1-(i%ids.length)%2,1+(i*7)%23,true)
 s.students[0].name='Sophie Thompson';s.students[1].name='Marcus Thompson';s.parents[0].name='Alex Thompson'
 s.school='Lincoln Primary';s.classes[3]='2B';s.students.forEach(c=>{if(c.room==='5B')c.room='2B'});s.students[0].room='4A';s.students[1].room='2B';s.students[0].balance=15000;s.students[1].balance=6500
 s.menu[0].name='Grilled Chicken Wrap';s.menu[1].name='Bakery Chicken Wrap';s.menu[2].name='Beef Burger';s.menu[3].name='Fresh Juice';s.menu[4].name='Cheese Pizza';s.menu[4].price=1000
 s.stock=s.stock.map(x=>x.map((_,i)=>i===24?0:30))
 s.menu[16].name='Oatmeal with Blueberries';s.menu[11].name='Chicken Biryani with Raita';s.menu[18].name='Garden Salad'
 s.plans={'0-0':[{d:date,b:0,i:16,q:1},{d:date,b:1,i:11,q:1},{d:date,b:1,i:18,q:1}]};s.alloc={};s.delivery={};s.permissions={prepare:true,stock:true,collect:true};s.audit=[];s.account=0
 s.log.filter(x=>x.kind==='Opening'&&x.child<2).forEach(x=>x.amount+=x.child===0?10000:6150)
 s.orders.forEach(o=>o.lines[0].name=s.menu[o.item].name);s.baskets={};s.active=0;s.period=0
 // Only fresh fictional schools receive example reservations and a reported issue.
 const example=s.orders.find(o=>o.day===day(-3)&&o.child===5)
 if(example){example.issue='Missing meal · Student reports a missing package';example.reportedAt=date+' 07:30';example.caseStatus='Manager review'}
 s.stock[0][1]=used(s,0,1)+2
 s.sampleDay631=s.day=day(1)
 for(let j=0;j<12;j++){
  reserve(s,ids[20+j],j<8?0:1,[1,2,3,4,5,6,7,8,1,1,3,4][j],true)

 }
 s.day=date
 return s
}
// Deny-only TDC policy. School grants remain independent of role ceilings.
const policyFields=['canteenCreateKitchen','canteenEditKitchen','canteenDeactivateKitchen','canteenCancel','canteenBulkCancel','manualOrders','cash','wallet']
function policy(s,role,code,index){
 const cfg=s.admin66?.config
 if(!cfg)return true
 if(cfg['r'+role+'-'+index]===false||cfg['p'+code+'-'+index]===true)return false
 return role!==3||index!==4||policy(s,3,code,3)
}
function locked(s,key){
 const i=policyFields.indexOf(key),suffix=(i<5?'3-'+i:'4-'+(i-5)),cfg=s.admin66?.config
 return cfg?.['lock0-'+suffix]===false||cfg?.['r'+suffix]===false
}
function holdService(s){
 const r=s.admin66?.records[0]
 return r?.state==='Suspended'&&r.handling?.startsWith('Hold')
}
root.TDC={holdService,policy,policyFields,locked,breaksFor,serviceClosed,paused,serviceFee,settleReservation,offered,stopped,scheduled,key,seed,held,available,left,used,act}
})(globalThis)
// Block the school workspace on entry and if the simulated school is locked
// in another tab. The dashboard chooser and TDC recovery remain reachable.
if(typeof document!=='undefined'&&/^(?:parent|student|school|canteen|kitchen)/.test(location.pathname.split('/').pop())){
 const enforce=()=>{
  const s=JSON.parse(localStorage.getItem(TDC.key)||'null')
  if(!['Locked','Inactive','Draft','Onboarding'].includes(s?.admin66?.records?.[0]?.state))return
  for(const role of ['School Manager','Canteen Manager','Kitchen Staff'])sessionStorage.removeItem('ops6:'+role)
  document.documentElement.style.visibility='hidden'
  location.replace('demo.html?schoolAccess=closed')
 }
 enforce()
 window.addEventListener('storage',e=>{if(e.key===TDC.key)enforce()})
 window.addEventListener('pageshow',enforce)
}
if(typeof document!=='undefined'&&location.pathname.endsWith('/demo.html')&&new URLSearchParams(location.search).has('schoolAccess')){
 const msg=document.createElement('p')
 msg.setAttribute('role','alert')
 msg.textContent='School access is currently closed. Contact TDC Support.'
 msg.style.cssText='background:#fcf6df;color:#654c14;border-radius:12px;padding:14px;text-align:center'
 document.body.prepend(msg)
}

// Shared demo support follows dashboard navigation and the current demo school.
if(typeof document!=='undefined'&&!document.currentScript?.hasAttribute('data-school-shell')&&/^(parent|student|kitchen|canteen|school|adminpanel|demo\.)/.test(location.pathname.split('/').pop())){
 const script=document.createElement('script')
 script.src='support.js?v=653';document.head.append(script)
}

/* One shared classification for intake, staff queues and reporting. */
if(typeof window!=='undefined'){
 const types=window.tdcCategories636=Object.freeze(['Missing meal','Incorrect meal','Damaged meal','Pickup or delivery','Refund request','Wallet or card','Account access','Technical issue','Food quality','Other'])
 const routine=c=>types.slice(0,4).includes(c)
 const meal=window.tdcMeal636=c=>routine(c)||c==='Food quality'
 window.tdcRoute636=(c,mode)=>mode==='School-led'?'School':mode==='TDC-managed'?'TDC':routine(c)?'Kitchen':meal(c)||c==='Refund request'?'Canteen':'TDC'
 window.tdcCanteenVisible636=t=>!t.schoolRequest&&(t.owner==='Canteen'||t.owner==='Kitchen'||meal(t.category)||t.category==='Refund request'||!!t.kitchenAware)
 window.tdcKitchenVisible636=t=>!t.schoolRequest&&!!t.order&&(meal(t.category)||!!t.kitchenAware)
 window.tdcKitchenAlert636=o=>{
  if(!o.issue)return false
  const item=JSON.parse(localStorage.getItem('tdc:support:1')||'null')?.list?.find(t=>t.linked&&t.order===o.id)
  return item?window.tdcKitchenVisible636(item):!/^Refund request/i.test(o.issue)
 }
 window.tdcIssueState636=t=>['Resolved','Closed'].includes(t.status)?'Resolved':['New','Submitted'].includes(t.status)?'Needs Review':['Escalated','Manager Review'].includes(t.status)?'Escalated':'Under Review'
}
