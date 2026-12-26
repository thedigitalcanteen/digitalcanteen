(()=>{
'use strict'
const file=location.pathname.split('/').pop(),K='tdc:support:1',read=()=>JSON.parse(localStorage.getItem(TDC.key)||'null')
if(file==='demo.html')return
const params=new URLSearchParams(location.search),dedicated=params.get('help')==='1'
const homes={Parent:'parentsdashboard',Student:'studentdashboard',Kitchen:'kitchendashboard',Canteen:'canteenmanagerdashboard',School:'schoolmanagerdashboard',TDC:'adminpaneldashboard'}
const role=file.startsWith('student')?'Student':file.startsWith('parent')?'Parent':file.startsWith('adminpanel')?'TDC':file.startsWith('school')?'School':file.startsWith('kitchen')&&params.get('manager')!=='1'?'Kitchen':'Canteen'
const family=['Parent','Student'].includes(role),admin=['TDC','School'].includes(role),kitchen=file.startsWith('kitchen'),managerKitchen=kitchen&&role==='Canteen'
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const roles=['Canteen','School','TDC'],cats=['Missing meal','Incorrect meal','Damaged meal','Pickup or delivery','Refund request','Wallet or card','Account access','Technical issue','Other']
const meal=c=>cats.indexOf(c)>=0&&cats.indexOf(c)<4
const now=()=>Date.now(),time=n=>new Date(n).toLocaleString('en-GB',{dateStyle:'medium',timeStyle:'short',timeZone:'Asia/Dubai'})
const btn=(t,a,primary=false)=>'<button type="button" data-do="'+esc(a)+'" class="'+(primary?'gold':'')+'">'+esc(t)+'</button>'
const options=(a,v)=>a.map(x=>{const [k,t]=Array.isArray(x)?x:[x,x];return '<option value="'+esc(k)+'" '+(String(k)===String(v)?'selected':'')+'>'+esc(t)+'</option>'}).join('')
const field=(label,html)=>'<label>'+label+html+'</label>',sel=(label,id,a,v)=>field(label,'<select id="'+id+'">'+options(a,v)+'</select>')
const faq=[['How do I report a missing meal?','Select New request, choose Missing meal and select the order. For an urgent meal problem, also tell school staff immediately.'],['How do I track a complaint?','Open My requests and choose the reference number. Reply there to keep updates together.'],['How do refunds work?','Select Refund request and the affected order. A report does not issue a refund. The school checks the case before TDC processes an eligible refund.'],['Which details should I include?','Describe what happened and when. Never include passwords, payment card numbers or private medical information.']]
let s,raw,db,root=document,panel,selected='',view='',filter='Open',keyword='',identity
let childFilter=role==='Parent'&&params.has('child')?params.get('child'):''
const order=t=>s.orders.find(o=>o.id===t.order)
const owns=i=>role==='Student'?i===identity:s.students[i]?.parent===0
const allowed=()=>role!=='Student'||db.policy.students&&!s.students[identity].disabled
const visible=t=>family?owns(t.child):kitchen?meal(t.category)&&!!t.order:role==='Canteen'?t.owner==='Canteen'||meal(t.category):true
const responsible=t=>t.owner===role||role==='TDC'
const open=t=>!['Resolved','Closed'].includes(t.status)
const late=t=>open(t)&&now()>t.due
const route=c=>db.policy.mode==='School-led'?'School':db.policy.mode==='TDC-managed'?'TDC':meal(c)?'Canteen':['Account access','Refund request'].includes(c)?'School':'TDC'
function staffCode(by){
 if(!['Kitchen','Canteen'].includes(by)||by!==role)return
 const name=by==='Kitchen'?'Kitchen Staff':'Canteen Manager'
 const people=s.staff.filter(x=>x.role===name&&!x.disabled)
 return (people.find(x=>x.code===sessionStorage['ops6:'+name])||people[0])?.code
}
function log(t,text,internal=false,by=role){
 t.history.push({text,internal,by,at:now(),actorCode:staffCode(by),...(kitchen&&role===by?{workspace:'Kitchen'}:{})});t.updated=now()
 if(!internal)t.unread=by!=='Student'&&by!=='Parent'
}
function ticket(child,id,category,by){
 const priority=meal(category)&&s.orders.find(o=>o.id===id)?.day===s.day?'Urgent':'Normal'
 const t={ref:'TDC-'+(++db.seq),child,order:id,category,by,priority,owner:route(category),status:'New',history:[],due:now()+(priority==='Urgent'?30:db.policy.hours*60)*60000}
 db.list.unshift(t);return t
}
function refresh(){
 s=read();if(!s)return false
 raw=localStorage.getItem(K)
 db=JSON.parse(raw||'null')||{policy:{mode:'Joint',students:true,hours:24,email:true},list:[],seq:1000}
 let changed=false
 for(const t of db.list){
  if(t.status==='Submitted'){t.status='New';changed=true}
  if(t.status==='In progress'){t.status='Under Review';changed=true}
 }
 for(const o of s.orders){
  if(!o.issue)continue
  let t=db.list.find(x=>x.order===o.id&&x.linked)
  if(!t){
   t=db.list.find(x=>x.order===o.id&&open(x)&&(meal(x.category)||x.category==='Refund request'))
   if(!t)t=ticket(o.child,o.id,/missing/i.test(o.issue)?cats[0]:/incorrect/i.test(o.issue)?cats[1]:/damaged/i.test(o.issue)?cats[2]:/cancel/i.test(o.issue)?cats[4]:cats[3],'Operations')
   t.linked=true;log(t,'Order issue recorded.',false,'Operations');log(t,o.issue,true,'Operations');changed=true
  }
  if(t.sync!==JSON.stringify([o.verdict,o.caseStatus,o.refund,o.notes?.length])){
   if(o.caseStatus&&t.lastCase!==o.caseStatus){
    t.lastCase=o.caseStatus
    if(['Escalate to school','Request refund review'].includes(o.caseStatus))t.owner='School'
    if(!o.verdict)t.status=o.caseStatus==='Manager review'?'Manager Review':'Under Review'
    if(o.caseStatus==='Manager review')t.owner='Canteen'
    log(t,o.caseStatus,true,'Operations')
   }
   if(o.verdict&&t.verdict!==o.verdict){
    t.verdict=o.verdict
    if(o.verdict==='Verified'){t.owner='TDC';t.status='Under Review'}
    else t.status='Resolved'
    log(t,o.refund?'Refund recorded · AED '+(o.refund/100).toFixed(2):o.verdict==='Verified'?'School verified the issue. TDC review pending.':o.verdict==='Declined'?'School declined the claim.':o.caseStatus==='Replaced'?'Meal replaced.':'Issue resolved.',false,'Operations')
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
function list(){
 view='list';selected=''
 const children=role==='Parent'?sel('Student','children',[['','All children'],...s.students.flatMap((x,j)=>owns(j)?[[j,x.name]]:[])],childFilter):''
 show('<h2>'+(family?'My requests':kitchen?'Kitchen follow-up':'Enquiries')+'</h2><div class="grid">'+field('Search','<input id="search" type="search" placeholder="Reference or order" value="'+esc(keyword)+'">')+children+sel('Status','filter',['Open','Resolved','All',...family?[]:['New','Under Review','Manager Review','Overdue','Assigned here']],filter)+'</div><div id="results" aria-live="polite" aria-label="Requests"></div>'+(family?'<div class="newRequest">'+btn('+  Make New Request','new',true)+'</div>':''))
 results()
}
function results(){
 const rows=db.list.filter(t=>visible(t)&&(childFilter===''||String(t.child)===childFilter)&&[t.ref,t.order,t.category,s.students[t.child]?.name].join(' ').toLowerCase().includes(keyword.toLowerCase())&&
 (filter==='All'||(filter==='Open'?open(t):filter==='Overdue'?late(t):filter==='Assigned here'?t.owner===role&&open(t):filter==='Resolved'?!open(t):t.status===filter))).sort((a,b)=>Number(late(b))-Number(late(a))||b.updated-a.updated)
 root.querySelector('#results').innerHTML=rows.map(t=>'<button class="ticket" data-do="case:'+t.ref+'"><small>'+t.ref+' · '+esc(t.owner)+' · '+esc(t.status)+'</small><strong>'+esc(t.category)+(t.order?' · #'+esc(t.order):'')+'</strong>'+esc(s.students[t.child].name)+' · '+time(t.updated)+(family?t.unread?' <b>New reply</b>':'':late(t)?' <b>Overdue</b>':t.priority==='Urgent'?' <b>Urgent</b>':'')+'</button>').join('')||'<div class="blank"><svg aria-hidden="true" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round"><path d="M5 4h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H9l-6 4V6a2 2 0 0 1 2-2zM8 9h8m-8 4h5"/></svg><strong>'+(keyword||childFilter!==''?'No matching requests':filter==='Open'?'No open requests':'Nothing in this view')+'</strong><p>'+(keyword||childFilter!==''?'Try a different search or filter.':family?'Your requests will appear here.':'Assigned enquiries and order issues appear here for review.')+'</p></div>'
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
function managerActions(t,o){
 if(!o||o.verdict||o.status==='Refund review'||t.owner!=='Canteen')return '<p class="sheet">The assigned team is reviewing this case. Financial decisions stay with the authorised team.</p>'
 if(t.status==='New')return btn('Start Review','startReview',true)
 if(!['Under Review','Manager Review'].includes(t.status))return '<p>The assigned team is handling this request.</p>'
 return '<h3>Manager review</h3>'+field('Operational note','<textarea id="reply" maxlength="1500" placeholder="Record the findings or action taken."></textarea>')+
 '<p>Notes are internal. Resolve only after the meal issue has been addressed. This does not issue a refund.</p><div class="row">'+btn('Add note','kitchenNote')+btn('Mark resolved','kitchenResolve',true)+'</div>'
}
function detail(t){
 if(!t||!visible(t))throw Error('Request unavailable.')
 selected=t.ref;view='detail'
 if(family&&t.unread){t.unread=false;save()}
 const c=s.students[t.child],o=order(t),p=s.parents[c.parent],contact=!family&&!kitchen&&(t.owner===role||role==='TDC')
 const phone=s.alertPrefs?.['student'+t.child]?.phone||c.phone
 const info='<div class="sheet"><strong>'+esc(c.name)+' · '+esc(c.room)+'</strong><br>Student ID '+esc(c.code)+' · '+esc(s.school)+(o?'<p>#'+esc(o.id)+' · '+esc(o.day)+' · Break '+(o.b+1)+' · '+esc(o.status)+'<br>'+esc(o.lines.map(l=>l.q+' × '+(l.name||s.menu[l.i].name)).join(', '))+'</p>':'')+
 (contact?'<hr><strong>Contact details</strong><p>Student · '+esc(c.email||c.code+'@student.example.invalid (sample)')+'<br>Mobile · '+esc(phone?phone+' (unverified)':'Not provided')+'</p><p>Guardian · '+esc(p.name)+'<br>'+esc(p.email||p.code+'@guardian.example.invalid (sample)')+'<br>'+esc((c.parent===0&&s.alertPrefs?.parent?.phone)||p.phone||'No phone provided')+'</p>':'')+'</div>'
 const timeline=t.history.filter(h=>!h.internal||!family&&!kitchen||kitchen&&(h.by==='Kitchen'||h.workspace==='Kitchen'||managerKitchen&&h.by==='Canteen')).map(h=>'<div class="entry"><small>'+esc(h.by)+(kitchen&&h.actorCode?' · '+esc(h.actorCode):'')+' · '+time(h.at)+(h.internal?' · Internal':'')+'</small><div>'+esc(h.text)+'</div></div>').join('')
 const review=t.linked&&o?.issue&&!o.verdict&&role==='School'
 const refund=t.linked&&o?.verdict==='Verified'&&role==='TDC'&&!o.refund
 const can=responsible(t)&&!family&&!kitchen
 const kitchenActions=managerKitchen?managerActions(t,o):t.status==='New'?btn('Start Review','startReview',true):t.status==='Manager Review'?'<p class="sheet">Sent to the shared canteen manager queue under '+t.ref+'.</p>':t.status==='Under Review'&&!o?.verdict?
 '<h3>Review outcome</h3>'+field('Note to Manager','<textarea maxlength="1500" id="reply" placeholder="Describe the issue and action taken."></textarea>')+
 '<p>Only staff see this note. Send it to the shared canteen manager queue for follow-up, or record the solution here. The same request number is kept.</p><div class="row">'+btn('Send for Manager Review','managerReview',true)+(o?.status==='Refund review'?'':btn('Mark Resolved','kitchenResolve'))+'</div>':'<p>This request is already with the reviewing team.</p>'
 show(btn('‹ Requests','list')+'<h2>'+t.ref+' · '+esc(t.category)+'</h2><p>'+esc(t.status)+' · '+esc(t.owner)+' · '+esc(t.priority)+(family?'':' · Follow up by '+time(t.due))+'</p>'+info+
 (t.photo&&!kitchen?'<img alt="Attached photo" src="'+esc(t.photo)+'">':'')+timeline+
 (!family&&!kitchen&&t.linked?(o?.notes||[]).filter(n=>!n.startsWith(t.ref+' · Kitchen · ')).map(n=>'<p>Internal · '+esc(n)+'</p>').join(''):'')+
 (family&&t.receipt?'<p>Confirmation email simulated · '+t.ref+'</p>':'')+
 (review?'<div class="row">'+btn('Verify for TDC review','verify')+btn('Decline claim','decline')+'</div>':'')+
 (refund?sel('Refund amount','line',[[-1,'Full · AED '+(o.total/100).toFixed(2)],...o.status!=='Refund review'&&o.lines.length>1?o.lines.map((l,i)=>[i,'Line '+(i+1)+' · '+s.menu[l.i].name]):[]],-1)+btn('Record demo refund','refund'):'')+
 (open(t)&&kitchen?kitchenActions:'')+
 (allowed()&&!kitchen&&open(t)?field('Message','<textarea maxlength="1500" id="reply"></textarea>')+'<div class="row">'+(family?btn('Send reply','reply',true):btn('Internal note','note')+(can?btn('Reply','reply',true)+btn('Resolve with reply','resolve'):'') )+'</div>':'')+
 (can&&open(t)?'<hr>'+sel('Responsible team','owner',roles,t.owner)+sel('Priority','priority',['Normal','Urgent'],t.priority)+field('Follow up in hours','<input id="hours" type="number" min="0.5" max="168" step="0.5" value="'+Math.max(.5,Math.min(168,Math.ceil((t.due-now())/1800000)/2))+'">')+btn('Update assignment','assign')+btn('Escalate to TDC','escalate'):'')+
 (family&&!open(t)&&allowed()?btn('Reopen request','reopen')+(t.status!=='Closed'?btn('Confirm resolved','closeCase'):''):''))
}
function policy(){
 show(btn('‹ Enquiries','list')+'<h2>School support settings</h2>'+sel('Student requests','students',[['yes','Allow students to submit'],['no','Parent submission required']],db.policy.students?'yes':'no')+
 sel('Routing for new requests','mode',['Joint','School-led','TDC-managed'],db.policy.mode)+
 '<p>Joint routing sends meal issues to the canteen, account and refund enquiries to school, and other enquiries to TDC. Kitchen staff see meal alerts under every model.</p>'+
 sel('Confirmation emails','emails',['Simulate','Off'],db.policy.email?'Simulate':'Off')+
 field('Normal follow-up time in hours','<input id="hours" type="number" min="1" max="168" value="'+db.policy.hours+'">')+
 '<p>Same-day meal issues are urgent and due for follow-up in 30 minutes. This is a demo target.</p>'+btn('Save settings','savePolicy',true))
}
const requireOk=(ok,msg='Action unavailable.')=>{if(!ok)throw Error(msg)}
function check(){
 requireOk(raw===localStorage.getItem(K)&&JSON.stringify(s)===localStorage.getItem(TDC.key),'Data changed. Close and reopen Support.')
}
function action(a){
 if(a==='reload'){location.reload();return}
 check()
 if(a==='list')return list()
 if(a==='new'&&family)return newCase()
 if(a==='policy'&&admin){view='policy';return policy()}
 if(a==='savePolicy'&&admin){
  const hours=+val('hours');requireOk(hours>=1&&hours<=168,'Choose 1–168 hours.')
  db.policy={students:val('students')==='yes',email:val('emails')==='Simulate',mode:val('mode'),hours};save();location.reload();return
 }
 if(a.startsWith('case:'))return detail(db.list.find(t=>t.ref===a.slice(5)))
 const t=db.list.find(x=>x.ref===selected)
 requireOk(t&&visible(t)&&allowed())
 const o=order(t),text=root.querySelector('#reply')?.value.trim()
 if(['verify','decline','refund'].includes(a)){
  requireOk(t.linked&&o&&(a==='refund'?role==='TDC':role==='School'))
  if(!confirm('Confirm '+a+' for #'+o.id+' in the demo?'))return
  const next=Ops.apply(s,{type:a==='refund'?'refund':'verify',approve:a==='verify',line:a==='refund'?+val('line'):-1,id:o.id})
  localStorage.setItem(TDC.key,JSON.stringify(next));refresh();return detail(db.list.find(x=>x.ref===t.ref))
 }
 if(kitchen){
  requireOk(open(t)&&staffCode(role))
  if(managerKitchen)requireOk(responsible(t)&&o&&!o.verdict&&o.status!=='Refund review'&&['startReview','kitchenNote','kitchenResolve'].includes(a))
  if(a==='startReview'){
   requireOk(t.status==='New')
   t.status='Under Review';log(t,'Kitchen started reviewing the meal issue.')
  }else if(managerKitchen&&a==='kitchenNote'){
   requireOk(['Under Review','Manager Review'].includes(t.status)&&text,'Add your operational findings first.')
   log(t,text,true)
   if(t.linked){
    const next=structuredClone(s),r=next.orders.find(x=>x.id===o.id)
    r.notes??=[];r.notes.push(t.ref+' · Kitchen · '+staffCode(role)+' · '+text)
    t.sync=JSON.stringify([r.verdict,r.caseStatus,r.refund,r.notes.length])
    next.audit.push(next.day+' '+next.time+' · '+staffCode(role)+' · '+t.ref+' · Operational note')
    localStorage.setItem(TDC.key,JSON.stringify(next));s=next
   }
  }else{
   requireOk((t.status==='Under Review'||managerKitchen&&t.status==='Manager Review')&&['managerReview','kitchenResolve'].includes(a)&&!o?.verdict)
   requireOk(text,'Enter a staff note describing the action taken.')
   const manager=a==='managerReview'
   requireOk(manager||o?.status!=='Refund review','Send this cancellation to the canteen manager.')
   if(manager)t.owner='Canteen'
   t.status=manager?'Manager Review':'Resolved'
   log(t,text,true)
   log(t,manager?'Sent to the canteen manager for review.':'Kitchen resolved the meal issue.')
   if(t.linked&&o){
    const next=structuredClone(s),r=next.orders.find(x=>x.id===o.id)
    r.caseStatus=manager?'Manager review':'Resolved';r.closed=!manager
    if(!manager){r.verdict='Resolved';t.verdict='Resolved'}
    r.notes??=[]
    r.notes.push(t.ref+' · Kitchen · '+staffCode(role)+' · '+r.caseStatus+' · '+text)
    t.sync=JSON.stringify([r.verdict,r.caseStatus,r.refund,r.notes.length]);t.lastCase=r.caseStatus
    next.audit.push(next.day+' '+next.time+' · '+staffCode(role)+' · '+t.ref+' · '+r.caseStatus)
    localStorage.setItem(TDC.key,JSON.stringify(next));s=next
   }
  }
 }
 else if(['note','reply','resolve'].includes(a)){
  requireOk(text,'Enter a message.')
  requireOk(a==='note'?!family:family&&a==='reply'||responsible(t))
  if(a==='resolve'){
   if(t.linked&&o?.issue&&!o.verdict&&meal(t.category)&&o.status!=='Refund review'){
    const next=structuredClone(s),r=next.orders.find(r=>r.id===o.id)
    r.verdict='Resolved';r.caseStatus='Resolved';r.closed=true
    next.audit.push(next.day+' '+next.time+' · '+(staffCode(role)||role)+' resolved '+t.ref+' without a refund')
    localStorage.setItem(TDC.key,JSON.stringify(next));s=next;t.verdict='Resolved'
    
   }else requireOk(!t.linked||!o?.issue||['Resolved','Declined'].includes(o.verdict),'This claim requires school verification or TDC refund review.')
   t.status='Resolved'
  }else if(open(t)&&!family&&t.status!=='Escalated')t.status='Under Review'
  log(t,text,a==='note')
 }else if(a==='assign'||a==='escalate'){
  requireOk(responsible(t))
  const h=+val('hours');requireOk(h>=.5&&h<=168,'Choose 0.5–168 hours.')
  t.owner=a==='escalate'?'TDC':val('owner');t.priority=val('priority');t.due=now()+h*3600000;t.status=a==='escalate'?'Escalated':'Under Review';log(t,'Assigned to '+t.owner)
 }else if(family&&a==='reopen'){t.status='Under Review';t.due=now()+db.policy.hours*3600000;log(t,'Request reopened.')}
 else if(family&&a==='closeCase'){t.status='Closed';log(t,'Resolution confirmed.')}
 else throw Error('Action unavailable.')
 save();detail(t)
}
async function submit(){
 const id=val('order'),i=+val('child'),category=val('category'),msg=val('message'),f=root.querySelector('#photo').files[0]
 requireOk(family&&allowed()&&val('child')!==''&&owns(i)&&!s.students[i].disabled&&msg,'Check student and description.')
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
 if(previous){detail(previous);const reply=root.querySelector('#reply');if(reply)reply.value=msg;throw Error('An open request already exists. Review your reply below. Attachments are not carried over.')}
 if(category==='Refund request')requireOk(Ops.paid(o)&&!o.refund&&!o.verdict,'This order is unpaid or already reviewed. Choose Other for questions about it.')
 const t=ticket(i,id,category,role)
 t.receipt=db.policy.email;t.photo=photo;log(t,msg)
 let next
 if(o&&(meal(category)||category==='Refund request')&&Ops.paid(o)&&!o.refund&&!o.issue){
  next=Ops.apply(s,{type:'issue',id,reason:category+' · '+t.ref});t.linked=true
 }
 save()
 if(next){localStorage.setItem(TDC.key,JSON.stringify(next));s=next;}
 detail(t)
}
function error(e){
 const el=root.getElementById('error')
 el.textContent=e.message
 el.scrollIntoView({block:'nearest'})
}
const icon=d=>'<svg class="navGlyph" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+d+'"/></svg>'
const symbol=icon('M3 13v-2a9 9 0 0 1 18 0v4a5 5 0 0 1-5 5h-3M3 11h4v7H5a2 2 0 0 1-2-2zM21 11h-4v6h3M10 19h3v2h-3z')
function page(){
 const byId=id=>root.getElementById(id)
 const from=params.get('from')||''
 const fromPath=from.split(/[?#]/)[0]
 const back=/^(?:parent|student|school|kitchen|adminpanel|canteen)[a-z0-9_-]*\.html$/.test(fromPath)?from:homes[role]+'.html'
 byId('back').href=kitchen&&(!fromPath.startsWith('kitchen')||managerKitchen!== (new URLSearchParams(from.split('?')[1]||'').get('manager')==='1'))?'kitchendashboard.html'+(managerKitchen?'?manager=1':''):back

 panel=byId('panel')
 if(!s||family&&(role==='Student'?s.students[identity]?.disabled:s.parents[0]?.disabled))return show('<p>Return to your dashboard to start an active demo session.</p>')
 if(childFilter!==''&&!owns(+childFilter))childFilter=''
 filter=family&&db.list.some(t=>visible(t)&&t.unread)?'All':'Open'
 byId('school').textContent=s.school
 root.querySelector('h1').textContent=family?'Help & Support':kitchen?'Meal issues':'Support centre'
 byId('actions').innerHTML=admin?btn('Support settings','policy'):''
 byId('guide').innerHTML=family?'<h2>Frequently asked questions</h2><input aria-label="Search FAQ" id="question" type="search" placeholder="Search FAQ">'+faq.map(([q,r])=>'<details><summary>'+q+'</summary><p>'+r+'</p></details>').join('')+'<p hidden id="none">Try a different search.</p>':
 '<h2>Follow-up</h2><p>'+(managerKitchen?'Review escalated meal issues here. Record operational findings for the team. Use the Manager Portal for administrative enquiries.':kitchen?'Start a review and record your solution. For an unresolved issue, send a private note to the shared canteen manager queue.':'Use internal notes to coordinate with staff. Only public updates appear in the family view.')+'</p><div class="sheet">'+esc(db.policy.mode)+' support<br>Normal follow-up · '+db.policy.hours+' h<br>Same-day meal issues · 30 min</div>'
 root.addEventListener('click',e=>{const a=e.target.closest('[data-do]')?.dataset.do;if(a)try{action(a)}catch(err){error(err)}})
 root.addEventListener('submit',async e=>{
 e.preventDefault()
 if(e.target.ariaBusy==='true')return
 const button=e.submitter
 e.target.ariaBusy='true';if(button)button.disabled=true
 try{await submit()}catch(err){error(err)}finally{e.target.ariaBusy='false';if(button)button.disabled=false}
})
 root.addEventListener('input',e=>{
  if(e.target.id==='search'){keyword=e.target.value;results()}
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
  if(e.target.id==='filter'){filter=e.target.value;results()}
 })
 window.addEventListener('storage',e=>{
  if(e.key!==K&&e.key!==TDC.key)return
  if(view==='list'&&refresh()){identity=s.active;list()}
  else byId('error').innerHTML='This record has changed. '+btn('Refresh','reload')
 })
 try{
  const id=params.get('order')
  const linked=id&&(kitchen||role==='Canteen')&&db.list.find(t=>t.order===id&&visible(t)&&open(t))
  if(linked)detail(linked);else if(id&&family)newCase(id);else list()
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
function openSupport(id='',childIndex){location.href=url(id,childIndex)}
function shortcuts(){
 const name=family?'Help & Support':kitchen?'Meal issues':'Support centre'
 const link=document.createElement('link')
 if(family)link.onload=()=>{if(document.body.dataset.layout==='bottom')window.dispatchEvent(new Event('resize'))}
 link.rel='stylesheet';link.href='support-nav.css?v=622';document.head.append(link)
 const manager=file.startsWith('canteen')
 const desk=document.createElement(manager?'button':'a'),mobile=document.createElement('a')
 desk.id='tdSupportNav';mobile.id='tdSupportTop'
 desk.innerHTML=symbol+name
 mobile.innerHTML=symbol+'<span>'+name+'</span>'
 if(manager)desk.onclick=()=>openSupport()
 const li=document.createElement('li');li.className='tdSupportRow'+(file.startsWith('kitchen')?' nav-item':'')
 if(!manager)li.append(desk)
 function place(){
  if(dedicated&&surface&&!surface.isConnected)mount()
  if(dedicated){
   document.querySelectorAll('aside li.active,aside li a.active,aside li a[aria-current]:not(#tdSupportNav),nav[aria-label=Operations] button.active').forEach(e=>{e.classList.remove('active');e.removeAttribute('aria-current')})
   desk.setAttribute('aria-current','page')
  }
  const side=document.querySelector(manager?'nav[aria-label="Operations"]':'aside ul')
  if(side&&!desk.isConnected){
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
  if(mobile.href!==url()){
   mobile.href=url()
   if(!manager)desk.href=mobile.href
  }
 }
 function badge(){
  const count=db.list.filter(t=>visible(t)&&(family?t.unread:open(t))).length
  for(const el of [desk,mobile]){
   el.setAttribute('aria-label',name+(count?' · '+count:''))
   el.title=name
   el.classList.toggle('tdAttention',!!count)
  }
 }
 place();badge()
 new MutationObserver(place).observe(document.body,{childList:true,subtree:true})
 window.addEventListener('pageshow',()=>{if(refresh()){identity=s.active;badge()}})
 window.addEventListener('storage',e=>{if((e.key===K||e.key===TDC.key)&&refresh()){identity=s.active;badge()}})
 window.addEventListener('kitchenChange',()=>{if(refresh())badge()})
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
 document.addEventListener('click',e=>{
  const op=e.target.closest('[data-op^="issue:"]')
  if(op&&family){e.preventDefault();e.stopImmediatePropagation();openSupport(op.dataset.op.split(':')[1])}
 },true)
}
let surface
function mount(){
 const main=document.querySelector(kitchen?'.main-wrapper':'main')
 if(!main)return
 if(!surface){
  surface=document.createElement('div');surface.id='supportSurface'
  root=surface.attachShadow({mode:'open'});window.tdcControls633?.(root)
  root.innerHTML=`<link rel="stylesheet" href="support.css?v=634"><link rel="stylesheet" href="controls633.css?v=634"><main class="wide">
   <a id="back" href="demo.html">‹ Back</a>
   <div class="title"><div><div id="school"></div><h1>Help &amp; Support</h1></div><div class="row" id="actions"></div></div>
   <div id="layout"><section class="workspace"><div id="error" role="alert"></div><div id="panel" tabindex="-1"></div></section><aside id="guide"></aside></div>
   <footer>Demo · Use fictional information only · Emails are simulated</footer></main>`
  document.title=(kitchen?'Meal Issues':'Help & Support')+' · The Digital Canteen'
  const adminTitle=document.querySelector('.header-title h1')
  if(adminTitle){adminTitle.textContent='TDC Super Admin';const subtitle=adminTitle.parentElement.querySelector('p');if(subtitle)subtitle.textContent='Support and escalation'}
  const label=document.querySelector('.portalTitle');if(label)label.textContent='Help & Support'
  const brand=document.querySelector('.familyBrand')
  if(brand)for(const node of brand.childNodes)if(node.nodeType===3&&node.textContent.trim())node.textContent='Help & Support'
  if(role==='Canteen'&&!kitchen){
   window.addEventListener('click',e=>{
    const cmd=e.target.closest('[data-act^="go:"]')?.dataset.act.slice(3)
    if(!cmd||cmd==='More'||cmd==='Kitchen')return
    e.stopImmediatePropagation();e.preventDefault()
    location.assign('canteenmanagerdashboard.html#'+encodeURIComponent(cmd))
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
 if(s&&!family&&role!=='TDC'&&!s.staff.some(x=>!x.disabled&&x.role===({School:'School Manager',Canteen:'Canteen Manager',Kitchen:'Kitchen Staff'})[role])){
  if(dedicated){
   document.querySelector('main').textContent='There are no active staff for this role.'
   delete document.documentElement.dataset.supportStart
  }
  return
 }
 if(dedicated){mount();page()}
 shortcuts()
}
window.tdcSupport=openSupport
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init()
})()

