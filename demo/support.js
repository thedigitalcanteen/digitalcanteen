;(function(init){
 if(window.tdcWorkspace)window.tdcWorkspace.register('support',document.currentScript,init)
 else init({on:(el,...args)=>el.addEventListener(...args),observer:fn=>new MutationObserver(fn),active:true},document.currentScript,location)
})(function(life652,source652,nav652){
(()=>{
'use strict'
const file=location.pathname.split('/').pop(),K='tdc:support:1',read=()=>JSON.parse(localStorage.getItem(TDC.key)||'null')
if(file==='demo.html')return
const params=new URLSearchParams(location.search);let dedicated=params.get('help')==='1'
const homes={Parent:'parentsdashboard',Student:'studentdashboard',Kitchen:'kitchendashboard',Canteen:'canteenmanagerdashboard',School:'schoolmanagerdashboard',TDC:'adminpaneldashboard'}
const role=file.startsWith('student')?'Student':file.startsWith('parent')?'Parent':file.startsWith('adminpanel')?'TDC':file.startsWith('school')?'School':file.startsWith('kitchen')&&params.get('manager')!=='1'?'Kitchen':'Canteen'
const family=['Parent','Student'].includes(role),admin=['TDC','School'].includes(role),kitchen=file.startsWith('kitchen'),managerKitchen=kitchen&&role==='Canteen'
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const roles=['Kitchen','Canteen','School','TDC'],cats=window.tdcCategories636
const meal=window.tdcMeal636
const now=()=>Date.parse(s.day+'T'+s.time.slice(0,5)+':00+04:00'),time=n=>new Date(n).toLocaleString('en-GB',{dateStyle:'medium',timeStyle:'short',timeZone:'Asia/Dubai'})
const btn=(t,a,primary=false)=>'<button type="button" data-do="'+esc(a)+'" class="'+(primary?'gold':'')+'">'+esc(t)+'</button>'
const options=(a,v)=>a.map(x=>{const [k,t]=Array.isArray(x)?x:[x,x];return '<option value="'+esc(k)+'" '+(String(k)===String(v)?'selected':'')+'>'+esc(t)+'</option>'}).join('')
const field=(label,html)=>'<label>'+label+html+'</label>',sel=(label,id,a,v)=>field(label,'<select id="'+id+'">'+options(a,v)+'</select>')
const faq=[['How do I report a missing meal?','Select New request, choose Missing meal and select the order. For an urgent meal problem, also tell school staff immediately.'],['How do I track a complaint?','Open My requests and choose the reference number. You can follow status changes and see the outcome there.'],['How do refunds work?','Select Refund request and the affected order. A report does not issue a refund. The school checks the case before TDC processes an eligible refund.'],['Which details should I include?','Describe what happened and when. Never include passwords, payment card numbers or private medical information.']]
let s,raw,db,root=document,panel,selected='',view='',filter='Open',keyword='',identity
let childFilter=role==='Parent'&&params.has('child')?params.get('child'):''
const order=t=>s.orders.find(o=>o.id===t.order)
const owns=i=>role==='Student'?i===identity:s.students[i]?.parent===0
const allowed=()=>role!=='Student'||db.policy.students&&!s.students[identity].disabled
const visible=t=>(!t.schoolRequest||(['School','TDC'].includes(role)&&t.school===s.school))&&(!t.child&&t.child!==0||!s.students[t.child]?.school||s.students[t.child].school===s.school)&&(!window.Rules641||Rules641.inScope(s,t)&&(!t.order||Rules641.inScope(s,order(t))))&&(family?owns(t.child):kitchen?window.tdcKitchenVisible636(t):role==='Canteen'?window.tdcCanteenVisible636(t):true)
const isDelivery=o=>!!(o.dispatchedAt||o.status==='Delivered'||o.status!=='Collected'&&(s.delivery[o.day+'-'+o.b]||/classroom/i.test(o.issue)||o.demoExample&&o.fulfilment==='Missing'))
const syncKey=o=>JSON.stringify([o.verdict,o.caseStatus,o.refund,o.notes?.length])
const open=t=>!['Resolved','Closed'].includes(t.status)

const route=c=>window.tdcRoute636(c,db.policy.mode)
function staffCode(by){
 if(!['Kitchen','Canteen','School'].includes(by)||by!==role)return
 const name=by==='Kitchen'?'Kitchen Staff':by==='School'?'School Manager':'Canteen Manager'
 const people=s.staff.filter(x=>x.role===name&&!x.disabled&&!x.invitationPending&&!x.archived&&(!window.Rules641||Rules641.inScope(s,x)))
 const code=sessionStorage['ops6:'+name]
 return (code?people.find(x=>x.code===code):people[0])?.code
}
function log(t,text,internal=false,by=role){
 t.history.push({text,internal,by,at:now(),actorCode:staffCode(by),...(kitchen&&role===by?{workspace:'Kitchen'}:{})});t.updated=now()
 if(!internal){
  t.unread=by!=='Student'&&by!=='Parent'
  t.unreadFor=t.unread?['Parent','Student']:[]
 }
}
const unread=t=>t.unreadFor?t.unreadFor.includes(role):t.unread
function ticket(child,id,category,by){
 const priority=meal(category)&&s.orders.find(o=>o.id===id)?.day===s.day?'Urgent':'Normal'
 const t={ref:'TDC-'+(++db.seq),child,order:id,category,by,priority,routing636:true,owner:route(category),status:'New',history:[]}
 db.list.unshift(t);return t
}
function refresh(){
 s=read();if(!s)return false
 raw=localStorage.getItem(K)
 db=JSON.parse(raw||'null')||{policy:{mode:'Joint',students:true,email:true},list:[],seq:1000}
 let changed=false
 for(const t of db.list){
  if(!t.routing636){
   const untouched=['Submitted','New'].includes(t.status)&&!t.referredBy&&!t.verdict&&!t.lastCase
   const previous=meal(t.category)?'Canteen':['Account access','Refund request'].includes(t.category)?'School':'TDC'
   if(untouched&&t.owner===previous&&db.policy.mode==='Joint'&&s.orders.find(o=>o.id===t.order)?.status!=='Refund review')t.owner=route(t.category)
   t.routing636=true;changed=true
  }
  if(t.status==='Submitted'){t.status='New';changed=true}
  if(t.status==='Manager Review'){t.status='Escalated';t.referredBy='Kitchen';changed=true}
  if(t.status==='In progress'){t.status='Under Review';changed=true}
 }
 for(const o of s.orders){
  if(!o.issue||window.Rules641&&!Rules641.inScope(s,o))continue
  let t=db.list.find(x=>x.order===o.id&&x.linked)
  if(!t){
   t=db.list.find(x=>x.order===o.id&&open(x)&&(meal(x.category)||x.category==='Refund request'))
   if(!t)t=ticket(o.child,o.id,/missing/i.test(o.issue)?cats[0]:/incorrect/i.test(o.issue)?cats[1]:/damaged/i.test(o.issue)?cats[2]:/cancel/i.test(o.issue)?cats[4]:/food quality/i.test(o.issue)?'Food quality':cats[3],o.issueBy||(/student reports/i.test(o.issue)?'Student':'Operations'))
   t.linked=true;t.description??=t.history[0]?.text||o.issue
   if(o.status==='Refund review')t.owner='School'
   log(t,'Order issue recorded.',false,'Operations');changed=true
  }
  if(o.distributionReview&&!t.bagReview643){
   const r=o.distributionReview
   log(t,r.employee+' · '+r.summary+(r.note?' · '+r.note:''),true,'Operations')
   t.bagReview643=true;changed=true
  }
  if(t.sync!==JSON.stringify([o.verdict,o.caseStatus,o.refund,o.notes?.length])){
   if(o.caseStatus&&t.lastCase!==o.caseStatus){
    t.lastCase=o.caseStatus
    if(['Escalate to school','Request refund review'].includes(o.caseStatus))t.owner='School'
    if(!o.verdict)t.status=['Manager review','Escalate to school','Request refund review'].includes(o.caseStatus)?'Escalated':'Under Review'
    if(o.caseStatus==='Manager review'){t.owner='Canteen';t.referredBy='Kitchen'}
    log(t,o.caseStatus,true,'Operations')
   }
   if(o.verdict&&t.verdict!==o.verdict){
    t.verdict=o.verdict
    if(['Verified','Declined'].includes(o.verdict)){t.owner='TDC';t.status='Escalated';t.refundReview=true}
    else t.status='Resolved'
    log(t,o.refund?'Refund recorded · AED '+(o.refund/100).toFixed(2):o.verdict==='Verified'?'School verified the issue. TDC review pending.':o.verdict==='Declined'?'School declined the claim. TDC confirmation pending.':o.caseStatus==='Replaced'?'Meal replaced.':'Issue resolved.',false,'Operations')
   }
   t.sync=JSON.stringify([o.verdict,o.caseStatus,o.refund,o.notes?.length]);changed=true
  }
 }
 if(changed)save()
 return true
}
function save(){
 if(raw!==localStorage.getItem(K))throw Error('Another tab updated this case. Reopen Support.')
 const next=JSON.stringify(db);localStorage.setItem(K,next);raw=next
}
function show(html){
 panel.innerHTML=html
 root.getElementById('actions').hidden=view==='new'||view==='policy'
 root.getElementById('error').textContent=''
 panel.focus({preventScroll:true})
 scrollTo(0,0)
}
let schoolTab='All Issues',requestPage=0
const requestCategories=['Technical Support','Account & Access','Payment & Settlement','School Configuration','Other']
const supportView=()=>role==='School'&&schoolTab==='TDC Support'
const requestStatus=t=>state(t)==='Resolved'?'Resolved':state(t)==='Needs Review'?'Submitted':'In Progress'
const requestSubject=t=>t.subject||t.category+(t.order?' · #'+t.order:'')
function requestList(){
 const items=db.list.filter(t=>visible(t)&&(t.schoolRequest||t.owner==='TDC'))
 const categories=[...new Set([...requestCategories,...items.map(t=>t.category)])]
 show(schoolTabs()+'<h2>Support Requests</h2><div class="grid">'+field('Search','<input type="search" id="search" placeholder="Subject or reference" value="'+esc(keyword)+'">')+sel('Status','filter',[['All','All statuses'],'Submitted','In Progress','Resolved'],filter)+sel('Category','types',[['','All categories'],...categories],issueType)+'</div><div id="results" aria-live="polite"></div>')
 results()
}
function assistance(){
 const area=root.querySelector('main.wide')
 if(!area||area.querySelector('.help643'))return
 area.classList.add('school643')
 const layout=root.getElementById('layout')
 const workspace=document.createElement('div')
 workspace.className='schoolSupport'
 layout.before(workspace)
 workspace.append(layout)
 workspace.insertAdjacentHTML('beforeend',`
  <section class="help643">
   ${symbol}
   <div><strong>Need assistance?</strong><small>Contact our support team for help.</small></div>
   ${btn('Contact TDC','schoolnew',true)}
  </section>`)
}
const schoolTabs=()=>'<div class="s642tabs">'+['All Issues','Requires Attention','TDC Support'].map(x=>btn(x,'schooltab:'+x,x===schoolTab)).join('')+'</div>'
function schoolNew(){
 const d=root.getElementById('caseDialog')
 d.innerHTML='<div class="cap"><h2 id="caseTitle">Contact TDC</h2>'+btn('×','close')+'</div><div class="inside"><p>'+esc(s.school)+' · Visible to authorised school managers and TDC</p>'+sel('Category','reqType',requestCategories,requestCategories[0])+field('Subject','<input id="reqSubject" maxlength="100" placeholder="Brief summary of your request">')+field('Description','<textarea id="reqText" maxlength="1200" rows="5" placeholder="Describe what happened"></textarea>')+'<label class="file642">＋ Attach image (optional)<input id="reqImage" type="file" accept="image/png,image/jpeg"></label></div>'+issueBar(btn('Cancel','close')+btn('Submit request','schoolsubmit',true))
 d.showModal()
}
async function schoolSubmit(){
 const d=root.getElementById('caseDialog'),button=d.querySelector('[data-do=schoolsubmit]')
 if(!button||button.disabled)return
 button.disabled=true
 try{
  const msg=val('reqText'),category=val('reqType'),file=root.getElementById('reqImage').files[0]
  const subject=val('reqSubject').trim()
  requireOk(subject,'Enter a subject.')
  requireOk(msg.trim(),'Enter a description.')
  let photo=''
  if(file){
   requireOk(file.size<=1048576&&['image/png','image/jpeg'].includes(file.type),'Choose JPEG or PNG up to 1 MB.')
   const pic=await createImageBitmap(file),canvas=document.createElement('canvas'),scale=Math.min(1,800/Math.max(pic.width,pic.height))
   canvas.width=pic.width*scale;canvas.height=pic.height*scale;canvas.getContext('2d').drawImage(pic,0,0,canvas.width,canvas.height);pic.close();photo=canvas.toDataURL('image/jpeg',.7)
  }
  if(!d.open||!button.isConnected)return
  check();requireOk(role==='School'&&staffCode(role))
  const t=ticket(null,'',category,role)
  Object.assign(t,{schoolRequest:true,subject,school:s.school,owner:'TDC',description:msg,photo})
  log(t,msg);commit(s);d.close();schoolTab='TDC Support';requestPage=0;issueType=keyword=room='';filter='All';list();detail(t)
 }catch(e){error(e)}finally{button.disabled=false}
}
let activity=false,room='',issueType='',activeSlot=-1,onlyToday=false,inline=false
const roomName=o=>o?.room||s.students[o?.child]?.room
const foods=o=>o?.lines.map(l=>l.q+' × '+(l.name||s.menu[l.i]?.name)).join(', ')||''
const src=t=>t.by==='Operations'?'Kitchen':t.by
const original=t=>t.description??(t.by==='Operations'?order(t)?.issue:undefined)??t.history.find(h=>h.by===t.by&&!h.internal)?.text??''
const state=window.tdcIssueState636
const labelOwner=t=>({Kitchen:'Kitchen Staff',Canteen:'Canteen Manager',School:'School Manager',TDC:'TDC'}[t.owner]||t.owner)
const isManager=t=>role==='Canteen'&&t.owner==='Canteen'
const canWork=t=>open(t)&&!family&&t.owner===role
const takeover=t=>open(t)&&role==='Canteen'&&t.owner==='Kitchen'
const assist=t=>open(t)&&!!t.order&&['Food quality','Refund request','Other','Technical issue'].includes(t.category)&&!t.kitchenAware&&role!=='Kitchen'
const badge=t=>'<span class="tag '+state(t).split(' ')[0]+'">'+state(t)+'</span>'
const when=o=>o?new Date(o.day+'T12:00:00Z').toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'})+' · Break '+(o.b+1):''
const matches=(...parts)=>parts.join(' ').toLowerCase().includes(keyword.toLowerCase().trim().replace(/^#/,''))
function list(){
 view='list';selected=''
 if(role==='School'){assistance();if(supportView())return requestList()}
 const children=role==='Parent'?sel('Student','children',[['','All children'],...s.students.flatMap((x,j)=>owns(j)?[[j,x.name]]:[])],childFilter):''
 const tabs=role==='School'?schoolTabs():inline?'<div class="switch">'+btn('Issues','issues',!activity)+btn('Operational Activity','events',activity)+'</div>':''
 const filters=activity?'':sel('Status','filter',[['Open','All open'],'Needs Review','Under Review','Escalated','Resolved','All'],filter)
 const extra=family?'':sel('Class','rooms',[['','All classes'],...s.classes],room)+(activity?'':sel('Issue type','types',[['','All types'],...cats.filter(c=>family||admin||meal(c)||(!kitchen&&c==='Refund request')||db.list.some(t=>visible(t)&&t.category===c))],issueType))
 show((family?'<h2>My requests</h2>':'')+tabs+(onlyToday?btn('Today only ×','dates'):'')+'<div class="grid">'+field('Search','<input id="search" type="search" placeholder="'+(family?'Reference or order':'Order, name, meal or ref')+'" value="'+esc(keyword)+'">')+children+filters+extra+'</div><div id="results" aria-live="polite" aria-label="Requests"></div>'+(family?'<div class="newRequest">'+btn('+  Make New Request','new',true)+'</div>':''))
 results()
}
function results(){
 const fits=o=>(activeSlot<0||o?.b===activeSlot)&&(!onlyToday||o?.day===s.day)
 const target=root.getElementById('results')
 if(supportView()){
  const items=db.list.filter(t=>visible(t)&&(t.schoolRequest||t.owner==='TDC'))
  const rows=items.filter(t=>(!issueType||issueType===t.category)&&(filter==='All'||requestStatus(t)===filter)&&matches(t.ref,requestSubject(t),t.category))
  const pages=Math.ceil(rows.length/6)
  requestPage=Math.max(0,Math.min(requestPage,pages-1))
  target.innerHTML=rows.slice(requestPage*6,requestPage*6+6).map(t=>'<button class="caseCard" data-do="case:'+esc(t.ref)+'"><span><small>'+esc(t.ref)+' · '+time(t.updated)+'</small><strong>'+esc(requestSubject(t))+'</strong><small>'+esc(t.category)+'</small></span><span class="end"><span class="tag '+state(t).split(' ')[0]+'">'+requestStatus(t)+'</span><span class="go">View request ›</span></span></button>').join('')||'<div class="blank"><strong>'+(items.length?'No matching requests':'No support requests yet')+'</strong><p>'+(items.length?'Change your search or filters.':'Use Contact TDC below to submit your first request.')+'</p></div>'
  if(pages>1)target.insertAdjacentHTML('beforeend','<div class="pager643">'+(requestPage?btn('Previous','reqprev'):'')+'<span>Page '+(requestPage+1)+' of '+pages+'</span>'+(requestPage<pages-1?btn('Next','reqnext'):'')+'</div>')
  return
 }
 if(activity){
  const rows=s.orders.filter(o=>fits(o)&&(!room||roomName(o)===room)&&(o.newOrder||o.kitchenChange||o.cancelReason||o.status==='Cancelled'||o.acknowledged)&&matches(o.id,s.students[o.child].name,foods(o),o.kitchenChange)).reverse()
  target.innerHTML=rows.map(o=>'<article class="event"><strong>'+esc(s.students[o.child].name)+' · #'+esc(o.id)+'</strong><small>'+when(o)+' · '+esc(roomName(o))+'</small><p>'+esc(o.cancelReason||o.kitchenChange||(o.status==='Cancelled'?'Order cancelled':'New order'))+' · '+esc(foods(o))+'</p><small>'+(o.acknowledged||o.cancelSeen?'Acknowledged by kitchen':o.seen?'Seen':'Sent to kitchen')+'</small></article>').join('')||'<p>No matching activity.</p>'
  return
 }
 const rows=db.list.filter(t=>{
  const c=s.students[t.child]||(t.schoolRequest?{name:t.school,room:"School request",code:t.ref}:{}),o=order(t)
  return (role!=='School'||(schoolTab==='TDC Support'?t.owner==='TDC'||t.schoolRequest:schoolTab==='Requires Attention'?canWork(t):!t.schoolRequest))&&visible(t)&&fits(o)&&(!issueType||t.category===issueType)&&(!room||room===(o?.room||c?.room))&&(!childFilter||String(t.child)===childFilter)&&matches(t.ref,t.order,t.category,c?.name,c?.code,foods(o))&&(filter==='All'||(filter==='Open'?open(t):filter===state(t)))
 }).sort((a,b)=>Number(open(b))-Number(open(a))||b.updated-a.updated)
 target.innerHTML=rows.map(t=>{
  const c=s.students[t.child]||(t.schoolRequest?{name:t.school,room:"School request",code:t.ref}:{}),o=order(t)
  const action=family?'View request':canWork(t)?state(t)==='Needs Review'?'Review issue':'Continue review':'View details'
  return '<button class="caseCard" data-do="case:'+esc(t.ref)+'"><span><small>'+esc(t.ref)+(o?' · #'+esc(o.id)+' · '+when(o):'')+'</small><strong>'+esc(t.category)+' · '+esc(c?.name)+'</strong><span class="muted">'+esc(o?.room||c?.room)+' · '+esc(foods(o)||s.school)+'</span><small>'+esc(src(t))+' · '+(family?'':esc(labelOwner(t))+' · ')+time(t.updated)+(family&&unread(t)?' · New update':'')+'</small></span><span class="end">'+badge(t)+'<span class="go">'+action+'  ›</span></span></button>'
 }).join('')||'<div class="blank"><strong>'+(keyword||issueType||room||filter!=='Open'?'No matching records':family?'No open requests':'No open issues')+'</strong><p>'+(family?'You can submit a request below.':'Change the filters to see other records.')+'</p></div>'
}
const localTeam=['Kitchen','Canteen'].includes(role)
const financialCase=(t,o)=>!!(t.refundReview||['Refund request','Wallet or card'].includes(t.category)||o?.caseStatus==='Request refund review'||o?.status==='Refund review'||o?.verdict==='Verified')
const unsafeText=text=>/\b(allerg\w*|anaphyla\w*|poison\w*|contaminat\w*|mou?ld\w*|vomit\w*|chok\w*|sick|illness|spoilt|spoiled|unsafe|raw|undercooked|foreign (body|object)|glass|food safety|serious|foodborne|rotten|rancid|infested|expired|hospital\w*)\b/i.test(text)
const safetyRisk=t=>t.safetyRisk||unsafeText(original(t))
function outcomesFor(t,o){
 if(!localTeam||!canWork(t)||!meal(t.category)||!o||financialCase(t,o)||safetyRisk(t)||o.verdict||o.refund||t.category==='Food quality'&&!isManager(t))return []
 const outcomes=[]
 if(canHand(t,o)){
  if(['Missing meal','Pickup or delivery'].includes(t.category)&&!['Collected','Delivered'].includes(o.status))outcomes.push(['found',isDelivery(o)?'Original meal delivered':'Original meal handed over'])
  outcomes.push(['replace','Replacement meal provided'])
 }
 const reviewed={'Missing meal':'Existing handover verified','Incorrect meal':'Correct items verified','Damaged meal':'Packaging issue corrected','Pickup or delivery':'Pickup or delivery confirmed','Food quality':'Quality concern addressed'}
 if(['Collected','Delivered'].includes(o.status)||t.category==='Food quality')outcomes.push(['checked',reviewed[t.category]])
 return outcomes
}
function issueCard(t,o,contact=''){
 const c=s.students[t.child]
 return '<section class="studentCard"><div><strong>'+esc(c.name)+'</strong> · '+esc(o?.room||c.room)+' · '+esc(c.code)+'</div>'+
 (o?'<div class="orderFacts"><strong>#'+esc(o.id)+'</strong> · '+when(o)+' · '+(isDelivery(o)?'Classroom delivery':'Canteen pickup')+'</div><div>'+esc(foods(o))+'</div>':'')+contact+'</section>'
}
function issueBar(actions){
 return '<div class="issueBar"><div id="issueError" role="alert"></div><div class="issueButtons">'+actions+'</div></div>'
}
function showHistory(d,i){
 const tabs=d.querySelectorAll('[role=tab]')
 tabs.forEach((tab,j)=>{
  tab.setAttribute('aria-selected',i===j)
  tab.tabIndex=i===j?0:-1
  d.querySelector('#'+tab.getAttribute('aria-controls')).hidden=i!==j
 })
 tabs[i].focus({preventScroll:true})
}
function staffDetail(t,o,{contact,limited,events,notes,trail,photo}){
 const d=root.getElementById('caseDialog')
 const active=canWork(t),start=active&&['Needs Review','Escalated'].includes(state(t))
 const working=active&&!start,update=role==='Kitchen'&&t.kitchenAware&&open(t)&&!active
 const resolve=working&&outcomesFor(t,o).length>0
 const hint=!working?'':safetyRisk(t)?'Possible food safety concern. Escalate immediately for investigation.':financialCase(t,o)?'Financial review stays open until TDC confirms the outcome.':resolve?'':'Escalate this issue for further review.'
 const actions=start?btn('Start review','startReview',true):takeover(t)?btn('Take over review','take',true):working?
  btn('Escalate','route637',!resolve)+(resolve?btn('Resolve Issue','resolve637',true):''):btn('Close','close')
 const composer=working||update?
  field((update?'Kitchen update':'Internal note')+' · Staff only','<textarea id="note" rows="2" maxlength="1200" placeholder="Record what you checked or did."></textarea>')+
  '<div class="noteButtons">'+(working&&assist(t)?btn('Request kitchen assistance','assist'):'')+
  btn(update?'Save kitchen update':'Save Note',update?'update':'note')+'</div><output role="status" id="saved637"></output>':''
 const history=(arr,i,label,help)=>'<section id="timeline'+i+'" tabindex="0" role="tabpanel" aria-labelledby="tab'+i+'" '+(i?'hidden':'')+'><p>'+help+'</p>'+
  (arr.length?trail(arr):'<small>No '+label+' yet.</small>')+'</section>'
 const tab=(i,label,count)=>'<button type="button" id="tab'+i+'" role="tab" aria-selected="'+!i+'" tabindex="'+(-i)+'" aria-controls="timeline'+i+'">'+label+' <span>'+count+'</span></button>'
 d.className='staffIssue'
 d.oncancel=null
 d.innerHTML='<div class="cap"><div><small>'+esc(t.ref)+' · Source: '+esc(src(t))+'</small><h2 id="caseTitle">'+esc(t.category)+'</h2><div class="owner">'+badge(t)+'<span>Owner: '+esc(labelOwner(t))+'</span></div></div>'+btn('×','close')+'</div>'+
  '<div class="inside" tabindex="0">'+issueCard(t,o,contact)+
  '<div class="report"><div><h3>Original report</h3><small>'+time(t.history[0]?.at||t.updated)+'</small><div class="exact">'+esc(limited?'Only the kitchen instructions are shared.':original(t))+'</div></div>'+photo+'</div>'+
  (t.kitchenAware?'<div class="sheet"><strong>Kitchen assistance requested</strong><div class="exact">'+esc(t.kitchenAware)+'</div></div>':'')+
  (hint?'<p class="hint637">'+hint+'</p>':'')+
  '<div role="tablist" aria-label="Issue history">'+tab(0,'Status updates',events.length)+tab(1,'Internal notes',notes.length)+'</div>'+
  history(events,0,'updates','The family can see these updates.')+history(notes,1,'notes','Only authorised staff can see these notes.')+
  composer+'</div>'+issueBar(actions)
 const tabs=d.querySelectorAll('[role=tab]')
 tabs.forEach((tab,i)=>{
  tab.onclick=()=>showHistory(d,i)
  tab.onkeydown=e=>{
   if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return
   e.preventDefault()
   showHistory(d,e.key==='Home'?0:e.key==='End'?1:1-i)
  }
 })
 d.querySelector('.cap button').setAttribute('aria-label','Close')
 if(!d.open)d.showModal()
 d.querySelector('.cap button').focus({preventScroll:true})
}
function routesFor(t,o){
 const routes=role==='Kitchen'?[['manager','Canteen Manager']]:[['school','School Manager']]
 if(role==='Canteen'&&meal(t.category)&&!safetyRisk(t)&&t.linked&&Ops.paid(o)&&!o.refund&&!financialCase(t,o))routes.push(['claim','School Manager · refund review'])
 if(role==='Canteen'&&!meal(t.category)&&t.category!=='Refund request')routes.unshift(['escalate','TDC'])
 return routes
}
const selectedOption=name=>root.querySelector('input[name="'+name+'"]:checked')?.value
function decision(t,resolving){
 requireOk(localTeam&&canWork(t)&&visible(t)&&staffCode(role))
 const o=order(t),choices=resolving?outcomesFor(t,o):routesFor(t,o)
 requireOk(choices.length)
 const d=root.getElementById('caseDialog'),body=d.querySelector('.inside')
 const scroll=body.scrollTop,previous=[...d.childNodes],draft=d.querySelector('#note').value
 const restore=e=>{
  e?.preventDefault()
  d.oncancel=null
  d.replaceChildren(...previous)
  body.scrollTop=scroll
  d.querySelector(resolving?'[data-do=resolve637]':'[data-do=route637]').focus({preventScroll:true})
 }
 const name=resolving?'resolution637':'route637'
 const cards=choices.map(([key,label],i)=>'<label><input type="radio" required name="'+name+'" value="'+key+'" '+(!resolving&&!i?'checked':'')+'>'+esc(label)+'</label>').join('')
 const heading=resolving?'Resolve Issue':'Escalate Issue'
 const glyph=icon(resolving?'M5 12l5 5L20 7':'M5 19L19 5M6 5h13v13')
 const content=resolving?
  field('Resolution details · Required · Visible to the family','<textarea id="summary" required maxlength="360" placeholder="Describe how the issue was resolved."></textarea>')+
  field('','<input id="handed" required type="checkbox"> I confirm this outcome and any handover. There is no food safety concern or pending refund.')+
  '<p>This closes the issue and notifies the family.</p>':
  field('Reason · Required · Staff only','<textarea id="reason637" required maxlength="1200" placeholder="Explain what needs further review."></textarea>')+
  '<p>The recipient takes over the open issue. The family sees the referral, but the reason stays private.</p>'
 d.innerHTML='<div class="cap"><span class="decisionIcon">'+glyph+'</span><div><small>'+esc(t.ref)+' · '+esc(t.category)+'</small><h2 id="caseTitle">'+heading+'</h2></div>'+btn('×','cancel637')+'</div>'+
  '<div class="inside" tabindex="0">'+issueCard(t,o)+'<fieldset><legend>'+(resolving?'Outcome':'Send to')+'</legend>'+cards+'</fieldset>'+content+'</div>'+
  issueBar(btn('Cancel','cancel637')+btn(resolving?'Confirm Resolution':'Confirm Escalation',resolving?'confirm637':'send637',true))
 d.querySelector('.cap button').setAttribute('aria-label','Cancel')
 if(!resolving)d.querySelector('#reason637').value=draft
 d.oncancel=restore
 d.querySelectorAll('[data-do=cancel637]').forEach(button=>button.onclick=e=>{e.stopPropagation();restore()})
 d.querySelector('.issueBar button').focus({preventScroll:true})
}
function detail(t){
 requireOk(t&&visible(t),'This request is unavailable.')
 if(family&&unread(t)){t.unreadFor=(t.unreadFor||['Parent','Student']).filter(r=>r!==role);t.unread=!!t.unreadFor.length;save();window.dispatchEvent(new Event('issueSaved635'))}
 if(view!=='list')list()
 selected=t.ref
 const c=s.students[t.child]||(t.schoolRequest?{name:t.school,room:"School request",code:t.ref}:{}),o=order(t),can=canWork(t)
 const delivery=o&&isDelivery(o)
 const facts=[c.name+' · '+(o?.room||c.room),c.code,o?'#'+o.id:'',when(o),foods(o),o?(delivery?'Classroom delivery':'Canteen pickup'):''].filter(Boolean)
 const limited=!t.schoolRequest&&!family&&!admin&&!meal(t.category)&&t.owner!==role&&!(role==='Canteen'&&t.category==='Refund request')
 const events=limited?[]:t.history.filter(h=>!h.internal&&h.by!=='Parent'&&h.by!=='Student')
 const parent=s.parents[c.parent],phone=s.alertPrefs?.['student'+t.child]?.phone||c.phone
 const contact=!t.schoolRequest&&!family&&!kitchen&&(role===t.owner||role==='TDC')?'<details><summary>Contact details</summary><p>Student · '+esc(c.email||c.code+'@student.example.invalid (sample)')+'<br>'+esc(phone||'No phone provided')+'</p>'+(parent?'<p>Guardian · '+esc(parent.name)+'<br>'+esc(parent.email||parent.code+'@guardian.example.invalid (sample)')+'<br>'+esc((c.parent===0&&s.alertPrefs?.parent?.phone)||parent.phone||'No phone provided')+'</p>':'')+'</details>':''
 const notes=t.history.filter(h=>h.internal&&((!kitchen||managerKitchen)&&!limited||['Kitchen','Operations'].includes(h.by)||h.workspace==='Kitchen'||h.assistance))
 if(!family&&!kitchen&&!limited)for(const n of o?.notes||[])if(!notes.some(h=>n.includes(h.text)))notes.push({text:n,by:'Operations',at:null})
 const trail=arr=>arr.slice().reverse().map(h=>'<div class="step"><small>'+esc(!family&&h.actorCode?h.employee?[h.employee.name,h.employee.role,h.employee.code].join(' · '):s.staff.find(x=>x.code===h.actorCode)?.name||h.actorCode:h.by)+(h.at?' · '+time(h.at):'')+'</small><div class="exact">'+esc(h.text)+'</div></div>').join('')
 const photo=!limited&&t.photo&&/^data:image\/(jpeg|png);base64,/.test(t.photo)?'<a href="'+esc(t.photo)+'" download="issue-photo.jpg"><img alt="Submitted photo" src="'+esc(t.photo)+'"></a>':''
 if(role==='School'&&t.schoolRequest){
  const d=root.getElementById('caseDialog')
  d.innerHTML='<div class="cap"><div><small>'+esc(t.ref)+' · '+esc(t.category)+'</small><h2 id="caseTitle">'+esc(requestSubject(t))+'</h2></div>'+btn('×','close')+'</div><div class="inside"><b>'+requestStatus(t)+'</b><p class="exact">'+esc(original(t))+'</p>'+photo+'<h3>Activity</h3>'+trail(events.map((h,i)=>i===0?{...h,text:'Request submitted'}:h))+'</div>'+issueBar(btn('Close','close'))
  if(!d.open)d.showModal()
  return
 }
 if(localTeam)return staffDetail(t,o,{contact,limited,events,notes,trail,photo})
 let actions=''
 if(can){
  const financial=financialCase(t,o)
  const handover=canHand(t,o)
  if(state(t)==='Needs Review'||state(t)==='Escalated')actions+=btn('Start review','startReview',true)
  else {
   const outcomes=[['note','Save internal note']]
   if(assist(t))outcomes.push(['assist','Request kitchen assistance'])
   if(handover&&!financial&&!safetyRisk(t))outcomes.push(...(['Collected','Delivered'].includes(o.status)?[]:[['found','Original meal handed over']]),['replace','Replacement provided'])
   if(!financial&&(!safetyRisk(t)||role==='TDC')||role==='TDC'&&t.category==='Wallet or card')outcomes.push(['resolve','Resolve issue'])
   if(role==='School'&&(!financial||!t.linked))outcomes.push(['escalate','Escalate to TDC'])
   if(admin&&!o?.verdict&&!financial)outcomes.push(['assign','Reassign issue'])
   if(role==='School'&&t.linked&&o?.issue&&!o.verdict&&Ops.paid(o))outcomes.push(['verify','Verify for refund review'],['decline','Decline claim'])
   if(role==='TDC'&&t.linked&&o?.verdict==='Declined')outcomes.push(['confirmDecline','Confirm declined claim'])
   if(role==='TDC'&&t.linked&&o?.verdict==='Verified'&&!o.refund)outcomes.push(['refund','Record demo refund'])
   if(role==='TDC'&&financial&&t.linked&&!o?.verdict)outcomes.push(['school','Send to school for verification'])
   actions=(role==='School'?'<div class="s642tabs">'+outcomes.filter(x=>['resolve','escalate','verify'].includes(x[0])).map(x=>btn(x[1],'choose642:'+x[0])).join('')+'</div>':'')+field('Internal note · staff only','<textarea id="note" placeholder="Record what you checked or did." maxlength="1200"></textarea>')+sel('Next action','outcome',outcomes,'note')+'<div id="extra"></div><div class="row send">'+btn('Save internal note','apply',true)+'</div>'
  }
 }else if(!family&&open(t))actions='<div class="sheet">Awaiting review by '+esc(labelOwner(t))+'.</div>'
 if(takeover(t))actions=btn('Take over review','take',true)
 if(!family&&t.kitchenAware){
  actions='<div class="sheet"><strong>Kitchen assistance requested</strong><div class="exact">'+esc(t.kitchenAware)+'</div></div>'+actions
  if(role==='Kitchen'&&open(t)&&!can)actions+=field('Kitchen update · staff only','<textarea id="note" maxlength="1200"></textarea>')+btn('Save kitchen update','update',true)
 }
 const d=root.getElementById('caseDialog')
 d.innerHTML='<div class="cap"><div><small>'+esc(t.ref)+' · '+esc(src(t))+'</small><h2 id="caseTitle">'+esc(t.category)+'</h2></div>'+btn('×','close')+'</div><div class="inside"><div class="row">'+badge(t)+'<small>'+esc(labelOwner(t))+' · '+time(t.history[0]?.at||t.updated)+'</small></div><div class="sheet"><strong>'+esc(facts.slice(0,2).join(' · '))+'</strong><div>'+esc(facts.slice(2).join(' · '))+'</div></div>'+contact+'<h3>Original report</h3><div class="exact">'+esc(limited?'Only the kitchen instructions are shared.':original(t))+'</div>'+photo+(family&&t.receipt?'<small>Confirmation email simulated · '+esc(t.ref)+'</small>':'')+(events.length?'<h3>Status updates</h3>'+trail(events):'')+(!family&&notes.length?'<details><summary>Internal history · '+notes.length+'</summary>'+trail(notes)+'</details>':'')+'<div id="issueError" role="alert"></div>'+actions+'</div>'
 d.querySelector('[data-do=close]').setAttribute('aria-label','Close')
 if(!d.open)d.showModal()
 d.scrollTop=0
}
function extra(){
 const select=root.getElementById('outcome'),a=select.value,o=order(db.list.find(t=>t.ref===selected))
 root.querySelector('[data-do=apply]').textContent=select.selectedOptions[0].text
 root.getElementById('extra').innerHTML=a==='assist'?'<p>Kitchen staff will see the order and this note. Include only the instructions they need.</p>':(['replace','found'].includes(a)?field('','<input id="handed" type="checkbox"> I confirm the '+(a==='replace'?'replacement':'original meal')+' was handed over.'):a==='resolve'?field('Resolution shown to the family','<textarea id="summary" maxlength="360"></textarea>'):a==='assign'?sel('Assign to','owner',roles.filter(r=>r!==role&&(r!=='Kitchen'||meal(db.list.find(t=>t.ref===selected).category)&&o)),'Canteen'):a==='refund'?sel('Refund amount','line',[[-1,'Full · AED '+(o.total/100).toFixed(2)],...o.status!=='Refund review'&&o.lines.length>1?o.lines.map((l,i)=>[i,'Line '+(i+1)+' · '+s.menu[l.i].name]):[]],-1):'')+(['verify','decline','refund','confirmDecline'].includes(a)?field('','<input id="confirm" type="checkbox"> Confirm this decision for #'+esc(o.id)):'')
}

function newCase(id=''){
 view='new'
 if(!allowed())return show('<h2>Parent submission required</h2><p>Your school asks a parent to submit requests. For a missing meal, tell a member of staff now.</p>'+btn('My requests','list'))
 const o=s.orders.find(x=>x.id===id)
 if(o&&!owns(o.child))throw Error('Select your own order.')
 const existing=id&&db.list.find(t=>t.order===id&&open(t))
 if(existing)return detail(existing)
 const i=o?.child??(childFilter!==''?+childFilter:role==='Student'?identity:'')
 const choices=s.students.flatMap((x,j)=>owns(j)?[[j,x.name+' · '+x.code]]:[])
 if(role==='Parent')choices.unshift(['','Choose a child'])
 show('<h2>New request</h2><form id="create">'+sel(role==='Parent'?'Which child is this for?':'Student','child',choices,i)+sel('Category','category',cats,id?cats[0]:'Other')+sel('Related order','order',[],'')+field('What happened?','<textarea id="message" required maxlength="1500" placeholder="Include the meal and what went wrong."></textarea>')+
 field('Optional photo · JPEG or PNG, up to 1 MB','<span class="attach633"><input id="photo" type="file" accept="image/jpeg,image/png"><span id="fileLabel633">＋ Browse files</span></span>')+
 '<button type="button" id="clear633" hidden>Remove image</button><p class="privacy">Use fictional details and photos without faces. Leave out payment and medical information.</p><div class="row send">'+btn('Cancel','list')+'<button class="gold" type="submit">Submit Request</button></div></form>')
 root.querySelector('#child').required=true
 orders(id)
}
function orders(id){
 root.querySelector('#order').disabled=!val('child')
 root.querySelector('#order').innerHTML=options([['','No order'],...s.orders.filter(o=>o.child===+val('child')).reverse().map(o=>[o.id,'#'+o.id+' · '+o.day+' · Break '+(o.b+1)+' · '+o.status])],id)
}
function val(id){return root.querySelector('#'+id).value.trim()}
function canHand(t,o){
 return !!(o&&t.linked&&meal(t.category)&&o.day<=s.day&&s.permissions.collect&&!o.verdict&&!o.refund&&!o.issueHandover&&['Ready','Missing','Review','Returned','Incorrect','Damaged','Absent','Collected','Delivered'].includes(o.status))
}
function commit(next){
 check()
 const before=raw
 try{save()}catch(err){refresh();throw err}
 try{localStorage.setItem(TDC.key,JSON.stringify(next))}
 catch(err){if(before===null)localStorage.removeItem(K);else localStorage.setItem(K,before);refresh();throw err}
 s=next;window.dispatchEvent(new Event('issueSaved635'))
}
function processIssue(t,a){
 requireOk(t&&visible(t))
 const take=a==='take',update=a==='update'
 requireOk(take?takeover(t):update?role==='Kitchen'&&t.kitchenAware&&open(t)&&!canWork(t):canWork(t))
 if(!family&&role!=='TDC')requireOk(staffCode(role))
 const start=a==='startReview'||take
 if(!localTeam&&!start&&!update)requireOk([...root.getElementById('outcome').options].some(x=>x.value===a))
 const resolving=localTeam&&a==='confirm637',escalating=localTeam&&a==='send637'
 let resolution
 if(resolving){
  const choice=outcomesFor(t,order(t)).find(([key])=>key===selectedOption('resolution637'))
  requireOk(choice,'Select a resolution.')
  requireOk(val('summary'),'Add resolution details for the family.')
  requireOk(!unsafeText(val('summary')),'Escalate food safety concerns for investigation.')
  requireOk(root.getElementById('handed').checked,'Confirm the outcome before closing this issue.')
  const employee=s.staff.find(x=>x.code===staffCode(role))
  resolution={outcome:choice[1],details:val('summary'),at:now(),employee:{name:employee.name,code:employee.code,role:employee.role}}
  a=choice[0]
 }else if(escalating){
  a=selectedOption('route637')
  requireOk(routesFor(t,order(t)).some(([key])=>key===a),'Choose a recipient.')
  requireOk(val('reason637'),'Add a reason for escalation.')
 }else if(localTeam)requireOk(start||update||a==='note'||a==='assist')
 if(role==='School'&&a==='escalate')requireOk(val('note'),'Add a reason for escalation in the internal note.')
 const note=start||resolving?'':val(escalating?'reason637':'note')
 const next=structuredClone(s),o=t.linked?next.orders.find(x=>x.id===t.order):null
 const fiscal=['verify','decline','refund'].includes(a)
 if(fiscal){
  requireOk(root.getElementById('confirm').checked&&o&&(a==='refund'?role==='TDC':role==='School'),'Check the order and confirm this decision.')
  const line=a==='refund'?+val('line'):-1
  requireOk(line===-1||Number.isInteger(line)&&line>=0&&line<o.lines.length)
  Object.assign(next,Ops.apply(s,{type:a==='refund'?'refund':'verify',approve:a==='verify',line,id:o.id}))
 }else if(!start&&!resolving)requireOk(note,'Record what you checked in the internal note.')
 let outcome='',notice=''
 if(a==='assist'){
  requireOk(assist(t));t.kitchenAware=note
 }else if(update){
  requireOk(note.trim())
 }else if(start){
  if(take){t.owner='Canteen';t.referredBy='Kitchen'}
  if(t.status==='Manager Review'||o?.caseStatus==='Manager review')t.referredBy='Kitchen'
  t.status='Under Review';notice='Review started by '+(role==='Kitchen'?'the kitchen':labelOwner(t))+'.'
 }else if(a==='confirmDecline'){
  requireOk(role==='TDC'&&o?.verdict==='Declined'&&root.getElementById('confirm').checked,'Confirm the decision before closing this issue.')
  t.status='Resolved';o.closed=true;o.caseStatus='Decline confirmed'
  notice='TDC confirmed the decision. No refund was issued.'
 }else if(resolving&&a==='checked'){
  outcome='Resolved'
 }else if(a==='resolve'){
  requireOk(val('summary')&&role!=='Kitchen'&&!o?.verdict&&(!financialCase(t,o)||role==='TDC'&&t.category==='Wallet or card'),'Add a resolution for the family.')
  outcome='Resolved';notice=val('summary')
 }else if(['replace','found'].includes(a)){
  requireOk(canHand(t,o)&&root.getElementById('handed').checked,'Confirm handover before closing this issue.')
  const done=['Collected','Delivered'].includes(o.status)
  requireOk(!done||a==='replace','The original meal was already handed over.')
  const delivery=isDelivery(o)
  outcome=a==='replace'?'Replaced':'Handed over'
  notice=a==='replace'?'A replacement meal was provided.':'The original meal was located and handed over.'
  o.issueHandover={at:next.day+' '+next.time,by:staffCode(role),previous:o.status,outcome}
  if(!done){o.fulfilment=o.status=delivery?'Delivered':'Collected';o.collected=next.day+' '+next.time}
 }else if(['manager','school','claim','escalate','assign'].includes(a)){
  const dest=({manager:'Canteen',school:'School',claim:'School',escalate:'TDC'})[a]||val('owner')
  requireOk(roles.includes(dest)&&dest!==role&&(dest!=='Kitchen'||meal(t.category)&&t.order))
  if(a==='claim')t.refundReview=true
  if(safetyRisk(t))t.safetyRisk=true
  t.owner=dest;t.status='Escalated';t.referredBy=role
  notice=(a==='claim'?'Refund review requested from ':'Sent for review to ')+labelOwner(t)+'.'
  if(o)o.caseStatus=({manager:'Manager review',school:'Escalate to school',claim:'Request refund review'})[a]||'Assigned to '+dest
 }else requireOk(fiscal||a==='note')
 if(resolution){
  notice=resolution.outcome+' · '+resolution.details
  t.resolution=resolution
  if(o)o.resolution=resolution
 }
 if(outcome){
  t.status='Resolved'
  if(o){o.caseStatus=outcome;o.closed=true;o.verdict=t.verdict='Resolved'}
 }
 if(note){if(localTeam&&unsafeText(note))t.safetyRisk=true;log(t,note,true);if(a==='assist'||update)t.history.at(-1).assistance=true}
 if(notice){
  log(t,notice)
  if(resolution)t.history.at(-1).employee=resolution.employee
 }
 if(o&&!fiscal){
  if(start&&!o.verdict)o.caseStatus='Under Review'
  t.lastCase=o.caseStatus;t.sync=syncKey(o)
 }
 next.audit.push(next.day+' '+next.time+' · '+(staffCode(role)||role)+' · '+t.ref+' · '+(notice&&a!=='resolve'?notice:outcome||a))
 commit(next);refresh()
 detail(db.list.find(x=>x.ref===t.ref))
 if(localTeam&&['note','assist','update'].includes(a)){
  showHistory(root.getElementById('caseDialog'),1)
  const feedback=root.getElementById('saved637')
  feedback.textContent=a==='assist'?'Kitchen assistance requested.':'Internal note saved.'
  feedback.scrollIntoView({block:'nearest'})
 }
}

function policy(){
 show(btn('‹ Enquiries','list')+'<h2>School support settings</h2>'+sel('Student requests','students',[['yes','Allow students to submit'],['no','Parent submission required']],db.policy.students?'yes':'no')+
 sel('Routing for new requests','mode',['Joint','School-led','TDC-managed'],db.policy.mode)+
 '<p>Joint routing sends routine meal issues to Kitchen Staff, food quality and refund requests to the Canteen Manager, and other enquiries to TDC. Kitchen staff can see meal alerts across all modes.</p>'+
 sel('Confirmation emails','emails',['Simulate','Off'],db.policy.email?'Simulate':'Off')+
 btn('Save settings','savePolicy',true))
}
const requireOk=(ok,msg='Action unavailable.')=>{if(!ok)throw Error(msg)}
function check(){
 requireOk(raw===localStorage.getItem(K)&&JSON.stringify(s)===localStorage.getItem(TDC.key),'Data changed. Close and reopen Support.')
}
function action(a){
 if(supportView()&&['reqnext','reqprev'].includes(a)){requestPage+=a==='reqnext'?1:-1;results();root.getElementById('layout').scrollTop=0;return}
 if(role==='School'&&a.startsWith('schooltab:')){schoolTab=a.slice(10);requestPage=0;room=keyword=issueType='';filter='All';return list()}
 if(role==='School'&&a==='schoolnew')return schoolNew()
 if(role==='School'&&a==='schoolsubmit')return schoolSubmit()
 if(a==='close')return root.getElementById('caseDialog').close()
 if(a==='reload'){nav652.reload();return}
 check()
 if(a.startsWith('choose642:')&&role==='School'){
 const el=root.getElementById('outcome');el.value=a.slice(10);el.dispatchEvent(new Event('change',{bubbles:true}));root.getElementById(el.value==='resolve'?'summary':'note').focus();return
 }
 if(a==='list')return list()
 if(a==='new'&&family)return newCase()
 if(a==='policy'&&role==='TDC'){view='policy';return policy()}
 if(a==='savePolicy'&&role==='TDC'){
  db.policy={students:val('students')==='yes',email:val('emails')==='Simulate',mode:val('mode')};save();nav652.reload();return
 }
 if(a==='events'||a==='issues'){activity=a==='events';issueType='';return list()}
 if(a==='dates'){onlyToday=false;return list()}
 if(a.startsWith('case:'))return detail(db.list.find(t=>t.ref===a.slice(5)))
 if(localTeam&&['resolve637','route637'].includes(a))return decision(db.list.find(x=>x.ref===selected),a==='resolve637')
 if(['startReview','apply','take','update','note','assist','confirm637','send637'].includes(a))return processIssue(db.list.find(x=>x.ref===selected),a==='apply'?val('outcome'):a)
}
async function submit(){
 const id=val('order'),i=+val('child'),category=val('category'),msg=root.getElementById('message').value,f=root.querySelector('#photo').files[0]
 requireOk(family&&allowed()&&val('child')!==''&&owns(i)&&!s.students[i].disabled&&msg.trim()&&cats.includes(category),'Check student and description.')
 const o=s.orders.find(x=>x.id===id)
 requireOk(!id||o?.child===i,'Select a matching order.')
 requireOk(o||!meal(category)&&category!=='Refund request','Choose the affected order.')
 let photo=''
 if(f){
  requireOk(f.size<=1048576&&['image/png','image/jpeg'].includes(f.type),'Choose a JPEG or PNG up to 1 MB.')
  const pic=await createImageBitmap(f),canvas=document.createElement('canvas'),scale=Math.min(1,800/Math.max(pic.width,pic.height))
  canvas.width=pic.width*scale;canvas.height=pic.height*scale;canvas.getContext('2d').drawImage(pic,0,0,canvas.width,canvas.height);pic.close();photo=canvas.toDataURL('image/jpeg',.7)
 }
 check()
 const previous=db.list.find(t=>open(t)&&t.child===i&&(id?t.order===id:!t.order&&t.category===category))
 if(previous)throw Error('An open request already exists · '+previous.ref+'. You can track it in My requests.')
 if(o&&meal(category))requireOk(!o.issue&&!o.refund,'This order already has an issue or refund. Review the existing request.')
 if(category==='Refund request')requireOk(Ops.paid(o)&&!o.refund&&!o.verdict&&!o.issue,'This order is unpaid or already reviewed. Choose Other for questions about it.')
 const t=ticket(i,id,category,role)
 t.description=msg;t.receipt=db.policy.email;t.photo=photo;log(t,msg)
 let next
 if(o&&(meal(category)||category==='Refund request')&&Ops.paid(o)&&!o.refund&&!o.issue){
  next=Ops.apply(s,{type:'issue',id,reason:category+' · '+t.ref});t.linked=true
 }
 commit(next||s)
 detail(t)
}
function error(e){
 const el=root.getElementById(root.getElementById('caseDialog')?.open?'issueError':'error')
 el.textContent=e.message
 el.scrollIntoView({block:'nearest'})
}
const icon=d=>'<svg class="navGlyph" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+d+'"/></svg>'
const symbol=icon('M3 13v-2a9 9 0 0 1 18 0v4a5 5 0 0 1-5 5h-3M3 11h4v7H5a2 2 0 0 1-2-2zM21 11h-4v6h3M10 19h3v2h-3z')
function page(review=''){
 const dialog=root.getElementById('caseDialog')
 dialog.onclose=()=>{dialog.oncancel=null;selected='';results()}
 // Handle Escape before the browser can dismiss the entire review.
 if(localTeam)dialog.onkeydown=e=>{
  if(e.key==='Escape'&&dialog.oncancel){e.stopPropagation();dialog.oncancel(e)}
 }
 root.querySelector('main').classList.toggle('team',!family)

 const byId=id=>root.getElementById(id)
 const from=params.get('from')||''
 const fromPath=from.split(/[?#]/)[0]
 const back=/^(?:parent|student|school|kitchen|adminpanel|canteen)[a-z0-9_-]*\.html$/.test(fromPath)?from:homes[role]+'.html'
 byId('back').href=kitchen&&(!fromPath.startsWith('kitchen')||managerKitchen!== (new URLSearchParams(from.split('?')[1]||'').get('manager')==='1'))?'kitchendashboard.html'+(managerKitchen?'?manager=1':''):back

 panel=byId('panel')
 if(!s||family&&(role==='Student'?s.students[identity]?.disabled:s.parents[0]?.disabled))return show('<p>Return to your dashboard to start an active demo session.</p>')
 if(childFilter!==''&&!owns(+childFilter))childFilter=''
 filter=role==='School'||family&&db.list.some(t=>visible(t)&&unread(t))?'All':'Open'
 byId('school').textContent=s.school
 root.querySelector('h1').textContent=family?'Help & Support':kitchen?'Meal issues':role==='School'?'Support Centre':'Support centre'
 byId('actions').innerHTML=role==='TDC'?btn('Support settings','policy'):''
 byId('guide').innerHTML=family?'<h2>Frequently asked questions</h2><input aria-label="Search FAQ" id="question" type="search" placeholder="Search FAQ">'+faq.map(([q,r])=>'<details><summary>'+q+'</summary><p>'+r+'</p></details>').join('')+'<p hidden id="none">Try a different search.</p>':
 ''
 byId('guide').hidden=!family
 root.addEventListener('click',e=>{const a=e.target.closest('[data-do]')?.dataset.do;if(a)try{action(a)}catch(err){error(err)}})
 root.addEventListener('submit',async e=>{
 e.preventDefault()
 if(e.target.ariaBusy==='true')return
 const form=e.target,button=e.submitter
 e.target.ariaBusy='true';if(button)button.disabled=true
 try{await submit()}catch(err){error(err)}finally{form.ariaBusy='false';if(button)button.disabled=false}
})
 root.addEventListener('input',e=>{
  if(e.target.id==='search'){keyword=e.target.value;requestPage=0;results()}
  if(e.target.id==='question'){
   root.querySelectorAll('details').forEach(d=>d.hidden=!d.textContent.toLowerCase().includes(e.target.value.toLowerCase()))
   byId('none').hidden=!!root.querySelector('details:not([hidden])')
  }
 })
 root.addEventListener('click',e=>{if(e.target.id==='clear633'){byId('photo').value='';byId('photo').dispatchEvent(new Event('change',{bubbles:true}))}})
 root.addEventListener('change',e=>{
  if(e.target.id==='photo'){
   let f=e.target.files[0]
   if(f&&(f.size>1048576||!['image/jpeg','image/png'].includes(f.type))){error(new Error('Select JPEG or PNG up to 1 MB.'));e.target.value='';f=null}
   byId('fileLabel633').textContent=f?f.name+' · Replace':'＋ Browse files';byId('clear633').hidden=!f;return
  }
  if(e.target.id==='child')orders('')
  if(e.target.id==='children'){childFilter=e.target.value;results()}
  if(e.target.id==='rooms'){room=e.target.value;results()}
  if(e.target.id==='types'){issueType=e.target.value;requestPage=0;results()}
  if(e.target.id==='outcome'){root.getElementById('issueError').textContent='';extra()}
  if(e.target.id==='filter'){filter=e.target.value;requestPage=0;results()}
 })
 if(!inline)life652.on(window,'storage',e=>{
  if(e.key!==K&&e.key!==TDC.key)return
  if(!byId('caseDialog').open&&view==='list'&&refresh()){identity=s.active;list()}
  else byId('error').innerHTML='This record has changed. '+btn('Refresh','reload')
 })
 try{
  const id=review||params.get('order')
  const linked=id&&(kitchen||role==='Canteen'||role==='School')&&db.list.find(t=>t.order===id&&visible(t)&&open(t))
  if(linked){list();detail(linked);}else if(id&&family)newCase(id);else list()
 }catch(e){list();error(e)}
}
function url(id='',childIndex){
 const url=new URL((family?(role==='Parent'?'parentsaccount':'studentaccount'):kitchen?homes.Kitchen:homes[role])+'.html',location.href)
 url.searchParams.set('help','1')
 if(managerKitchen)url.searchParams.set('manager','1')
 if(kitchen&&params.has('slot'))url.searchParams.set('slot',params.get('slot'))
 url.searchParams.set('role',role)
 url.searchParams.set('from',dedicated?params.get('from')||homes[role]+'.html':file+location.search+location.hash)
 if(id)url.searchParams.set('order',id)
 if(role==='Parent'&&childIndex!==undefined)url.searchParams.set('child',childIndex)
 return url.href
}
function openSupport(id='',childIndex){nav652.href=url(id,childIndex)}
function shortcuts(){
 if(role==='School'&&document.querySelector('script[src*="sm641.js"]'))return
 const name=family?'Help & Support':kitchen?'Meal issues':role==='Canteen'?'Operational Issues':'Support centre'
 const link=document.createElement('link')
 if(family)link.onload=()=>{if(document.body.dataset.layout==='bottom')window.dispatchEvent(new Event('resize'))}
 link.rel='stylesheet';link.href='support-nav.css?v=641';document.head.append(link)
 const manager=file.startsWith('canteen')
 const desk=document.createElement(manager?'button':'a'),mobile=document.createElement('a')
 desk.id='tdSupportNav';mobile.id='tdSupportTop'
 desk.innerHTML=symbol+name
 mobile.innerHTML=symbol+'<span>'+name+'</span>'
 if(manager){desk.onclick=()=>openSupport();mobile.onclick=e=>{if(dedicated)return;e.preventDefault();window.tdcOpenIssues635()}}
 const li=document.createElement('li');li.className='tdSupportRow'+(file.startsWith('kitchen')?' nav-item':'')
 if(!manager)li.append(desk)
 function place(){
  if(dedicated&&surface&&!surface.isConnected)mount()
  if(dedicated){
   document.querySelectorAll('aside li.active,aside li a.active,aside li a[aria-current]:not(#tdSupportNav),nav[aria-label=Operations] button.active').forEach(e=>{e.classList.remove('active');e.removeAttribute('aria-current')})
   desk.setAttribute('aria-current','page')
   mobile.setAttribute('aria-current','page')
  }
  const side=document.querySelector(manager?'nav[aria-label="Operations"]':'aside ul')
  if(side&&(!manager||dedicated)&&!desk.isConnected){
   side.append(manager?desk:li)
   if(dedicated)requestAnimationFrame(()=>{
    const scroller=manager?side:side.closest('aside')
    if(scroller&&desk.getBoundingClientRect().bottom>scroller.getBoundingClientRect().bottom)scroller.scrollTop=scroller.scrollHeight
   })
  }
  const top=document.querySelector('.familyBrand,.tdTop')||document.querySelector('header .header-right,header')
  if(top&&!mobile.isConnected){
   const slot=top.querySelector(':scope > .header-right')||top
   slot.append(mobile)
  }
  if(manager&&!dedicated){if(mobile.getAttribute('href')!=='#Requests')mobile.href='#Requests';return}
  if(mobile.href!==url()){
   mobile.href=url()
   if(!manager)desk.href=mobile.href
  }
 }
 function badge(){
  const count=db.list.filter(t=>visible(t)&&(family?unread(t):open(t))).length
  if(manager&&!dedicated){
   const slot=Number(document.querySelector('header #slot')?.value??sessionStorage['ops6:slot']??-1)
   const n=db.list.filter(t=>visible(t)&&open(t)&&(slot<0||order(t)?.b===slot)).length
   for(const el of document.querySelectorAll('nav [data-act="go:Requests"],nav [data-act="go:More"]')){
    let bubble=el.querySelector('sup')
    if(!n)bubble?.remove()
    else{if(!bubble)bubble=el.appendChild(document.createElement('sup'));if(bubble.textContent!==String(n))bubble.textContent=n}
   }
  }
  for(const el of [desk,mobile]){
   el.setAttribute('aria-label',name+(count?' · '+count:''))
   el.title=name
   el.classList.toggle('tdAttention',!!count)
  }
 }
 place();badge()
 life652.observer(place).observe(document.body,{childList:true,subtree:true})
 life652.on(window,'pageshow',e=>{if(e.persisted&&dedicated){nav652.reload();return}if(refresh()){identity=s.active;badge()}})
 life652.on(window,'storage',e=>{
  if(e.key!==K&&e.key!==TDC.key||dedicated)return
  if(inline&&root.host.isConnected&&root.getElementById('caseDialog').open){error(new Error('The record changed. Reload before continuing.'));return}
  if(refresh()){identity=s.active;badge();if(inline&&root.host.isConnected)results()}
 })
 if(inline)badge()
 life652.on(window,'issueBadge635',badge)
 life652.on(window,'issueSaved635',badge)
 life652.on(window,'kitchenChange',()=>{if(refresh())badge()})
 if(dedicated){
  // The profile/operations shells render independently of Support.
  // Show the page only once both the native layout rules and the shadow styles are present.
  const reveal=()=>{
   if(link.sheet&&root.querySelector('link').sheet&&surface.isConnected){
    delete document.documentElement.dataset.supportStart
   }
  }
  for(const style of [link,root.querySelector('link')])style.addEventListener('load',reveal,{once:true})
  reveal()
 }
 life652.on(document,'click',e=>{
  const op=e.target.closest('[data-op^="issue:"]')
  if(op&&family){e.preventDefault();e.stopImmediatePropagation();openSupport(op.dataset.op.split(':')[1])}
 },true)
}
const dialog635='<dialog id="caseDialog" aria-labelledby="caseTitle"></dialog>'
function mountManager(host){
 if(!host||dedicated||!refresh())return
 inline=true;identity=s.active;activity=false;keyword=issueType=room='';activeSlot=+host.dataset.slot;onlyToday=host.dataset.review==='today'
 root=host.shadowRoot||host.attachShadow({mode:'open'});host.textContent=''
 root.innerHTML='<link rel="stylesheet" href="support.css?v=652"><link rel="stylesheet" href="controls633.css?v=641"><main class="inline"><a id="back" hidden></a><div hidden><h1></h1><div id="school"></div><div id="actions"></div></div><section class="workspace"><div id="error" role="alert"></div><div id="panel" tabindex="-1"></div></section><aside id="guide"></aside></main>'+dialog635
 window.tdcMotion?.awaitStyles(root)
 window.tdcControls633?.(root)
 page(host.dataset.review);window.dispatchEvent(new Event('issueBadge635'))
}
let surface
function mount(){
 const main=document.querySelector(kitchen?'.main-wrapper':'main')
 if(!main)return
 if(!surface){
  surface=document.createElement('div');surface.id='supportSurface'
  root=surface.attachShadow({mode:'open'});window.tdcControls633?.(root)
  root.innerHTML=`<link rel="stylesheet" href="support.css?v=652"><link rel="stylesheet" href="controls633.css?v=641"><main class="wide">
   <a id="back" href="demo.html">‹ Back</a>
   <div class="title"><div><div id="school"></div><h1>Help &amp; Support</h1></div><div class="row" id="actions"></div></div>
   <div id="layout"><section class="workspace"><div id="error" role="alert"></div><div id="panel" tabindex="-1"></div></section><aside id="guide"></aside></div>
   <footer>Demo · Use fictional information only · Emails are simulated</footer></main>`+dialog635
  window.tdcMotion?.awaitStyles(root)
  document.title=(kitchen?'Meal Issues':'Help & Support')+' · The Digital Canteen'
  const adminTitle=document.querySelector('.header-title h1')
  if(adminTitle){adminTitle.textContent='TDC Super Admin';const subtitle=adminTitle.parentElement.querySelector('p');if(subtitle)subtitle.textContent='Support and escalation'}
  const label=document.querySelector('.portalTitle');if(label)label.textContent='Help & Support'
  const brand=document.querySelector('.familyBrand')
  if(brand)for(const node of brand.childNodes)if(node.nodeType===3&&node.textContent.trim())node.textContent='Help & Support'
  if(role==='Canteen'&&!kitchen){
   life652.on(window,'click',e=>{
    const cmd=e.target.closest('[data-act^="go:"]')?.dataset.act.slice(3)
    if(!cmd||cmd==='More'||cmd==='Kitchen')return
    e.stopImmediatePropagation();e.preventDefault()
    nav652.assign('canteenmanagerdashboard.html#'+encodeURIComponent(cmd))
   },true)
  }
 }
 main.classList.add('tdSupportArea')
 main.append(surface)
}
function init(){
 const active=refresh()
 if(!active)return
 identity=s?.active
 if(role==='School'){
  const name=document.querySelector('header .user-name,.header-right .user-name')
  const current=s.staff.find(x=>x.code===staffCode(role))
  if(name&&current)name.textContent=current.name
 }
 if(s&&!family&&role!=='TDC'&&!staffCode(role)){
  if(dedicated){
   document.querySelector('main').textContent='This staff account is unavailable. Return to the demo to sign in again.'
   delete document.documentElement.dataset.supportStart
  }
  return
 }
 if(dedicated&&!document.querySelector('#supportSurface')){mount();page()}
 else if(file.startsWith('canteen')){window.tdcIssues635=mountManager;mountManager(document.getElementById('issues635'))}
 shortcuts()
}
if(role==='School'){
 window.syncSchoolIssues=refresh
 window.schoolArtworkRequest=message=>{
  requireOk(refresh()&&staffCode(role)&&message.trim(),'Review your school account and request.')
  check()
  const t=ticket(null,'','School Configuration','School')
  Object.assign(t,{schoolRequest:true,subject:'Student ID artwork',school:s.school,owner:'TDC',description:message,photo:''})
  log(t,message);commit(s);return t.ref
 }
 window.requestSchoolHandover=(ref,expected)=>{
  requireOk(refresh()&&staffCode(role)&&role==='School')
  check()
  const t=db.list.find(x=>x.ref===ref)
  requireOk(t&&visible(t)&&canWork(t)&&JSON.stringify(t)===expected,'Reopen this issue to review the latest update.')
  const o=order(t)
  requireOk(o&&!financialCase(t,o)&&!safetyRisk(t)&&!o.verdict,'Continue the review in Support Centre.')
  log(t,'Please check the handover record and report the outcome.',true)
  t.owner='Canteen';t.status='Escalated';t.referredBy=role
  log(t,'Sent to the canteen manager for a handover check.')
  const next=structuredClone(s)
  const record=next.orders.find(x=>x.id===o.id)
  if(t.linked){record.caseStatus='Manager review';t.lastCase=record.caseStatus;t.sync=syncKey(record)}
  next.audit.push(s.day+' '+s.time+' · '+staffCode(role)+' · '+ref+' · Handover check requested')
  commit(next)
 }
 window.openSchoolSupport=()=>{
  dedicated=true
  surface=null
  root=document
  selected=view=keyword=''
  requestPage=0
  if(refresh()&&staffCode(role)){mount();page()}
 }
}
window.tdcSupport=openSupport
if(document.readyState==='loading')life652.on(document,'DOMContentLoaded',init);else init()
})()


})
