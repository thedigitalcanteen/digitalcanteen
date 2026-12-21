(()=>{
'use strict'
const file=location.pathname.split('/').pop(),K='tdc:support:1',read=()=>JSON.parse(localStorage.getItem(TDC.key)||'null')
if(file==='demo.html')return
const role=file.startsWith('student')?'Student':file.startsWith('parent')?'Parent':file.startsWith('adminpanel')?'TDC':file.startsWith('school')?'School':file.startsWith('kitchen')&&!location.search.includes('manager=1')?'Kitchen':'Canteen'
const family=['Parent','Student'].includes(role),admin=['TDC','School'].includes(role),kitchen=role==='Kitchen'
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const roles=['Canteen','School','TDC'],cats=['Missing meal','Incorrect meal','Damaged meal','Pickup or delivery','Refund request','Wallet or card','Account access','Technical issue','Other']
const meal=c=>cats.indexOf(c)>=0&&cats.indexOf(c)<4
const now=()=>Date.now(),time=n=>new Date(n).toLocaleString('en-GB',{dateStyle:'medium',timeStyle:'short',timeZone:'Asia/Dubai'})
const btn=(t,a,primary=false)=>'<button type="button" data-do="'+esc(a)+'" class="'+(primary?'gold':'')+'">'+esc(t)+'</button>'
const options=(a,v)=>a.map(x=>{const [k,t]=Array.isArray(x)?x:[x,x];return '<option value="'+esc(k)+'" '+(String(k)===String(v)?'selected':'')+'>'+esc(t)+'</option>'}).join('')
const field=(label,html)=>'<label>'+label+html+'</label>',sel=(label,id,a,v)=>field(label,'<select id="'+id+'">'+options(a,v)+'</select>')
const faq=[['How do I report a missing meal?','Select New request, choose Missing meal and select the order. For an urgent meal problem, also tell school staff immediately.'],['How do I track a complaint?','Open My requests and choose the reference number. Reply there to keep updates together.'],['How do refunds work?','Select Refund request and the affected order. A report does not issue a refund. The school checks the case before TDC processes an eligible refund.'],['Which details should I include?','Describe what happened and when. Never include passwords, payment card numbers or private medical information.']]
let s,raw,db,dialog,root,host,launch,panel,selected='',view='',filter='Open',keyword='',identity
const order=t=>s.orders.find(o=>o.id===t.order)
const owns=i=>role==='Student'?i===identity:s.students[i]?.parent===0
const allowed=()=>role!=='Student'||db.policy.students&&!s.students[identity].disabled
const visible=t=>family?owns(t.child):kitchen?meal(t.category)&&!!t.order:role==='Canteen'?t.owner==='Canteen'||meal(t.category):true
const responsible=t=>t.owner===role||role==='TDC'
const open=t=>!['Resolved','Closed'].includes(t.status)
const late=t=>open(t)&&now()>t.due
const route=c=>db.policy.mode==='School-led'?'School':db.policy.mode==='TDC-managed'?'TDC':meal(c)?'Canteen':['Account access','Refund request'].includes(c)?'School':'TDC'
function log(t,text,internal=false,by=role){
 t.history.push({text,internal,by,at:now()});t.updated=now()
 if(!internal)t.unread=by!=='Student'&&by!=='Parent'
}
function ticket(child,id,category,by){
 const priority=meal(category)&&s.orders.find(o=>o.id===id)?.day===s.day?'Urgent':'Normal'
 const t={ref:'TDC-'+(++db.seq),child,order:id,category,by,priority,owner:route(category),status:'Submitted',history:[],due:now()+(priority==='Urgent'?30:db.policy.hours*60)*60000}
 db.list.unshift(t);return t
}
function refresh(){
 s=read();if(!s)return false
 raw=localStorage.getItem(K)
 db=JSON.parse(raw||'null')||{policy:{mode:'Joint',students:true,hours:24,email:true},list:[],seq:1000}
 let changed=false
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
    if(!o.verdict)t.status='In progress'
    log(t,o.caseStatus,true,'Operations')
   }
   if(o.verdict&&t.verdict!==o.verdict){
    t.verdict=o.verdict
    if(o.verdict==='Verified'){t.owner='TDC';t.status='In progress'}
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
function badge(){
 const count=db.list.filter(t=>visible(t)&&(family?t.unread:open(t))).length
 launch.textContent=(family?'Help & Support':kitchen?'Meal issues':'Support centre')+(count?'  •  '+count:'')
 launch.classList.toggle('active',!!count)
}
function show(html){
 panel.innerHTML=html;panel.scrollTop=0
 root.querySelector('#error').textContent='';badge()
 if(!dialog.open)dialog.showModal()
}
function list(){
 view='list';selected=''
 show('<div class="row">'+(family?btn('New request','new',true)+btn('Search FAQ','faq'):admin?btn('Support settings','policy'):'')+'</div>'+
 '<h2>'+(family?'My requests':kitchen?'Kitchen follow-up':'Enquiries')+'</h2><div class="grid"><input id="search" type="search" aria-label="Search requests" placeholder="Search reference or order" value="'+esc(keyword)+'">'+sel('','filter',['Open','Resolved','All',...family?[]:['Overdue','Assigned here']],filter)+'</div><div id="results"></div>')
 results()
}
function results(){
 const rows=db.list.filter(t=>visible(t)&&[t.ref,t.order,t.category,s.students[t.child]?.name].join(' ').toLowerCase().includes(keyword.toLowerCase())&&
 (filter==='All'||(filter==='Open'?open(t):filter==='Overdue'?late(t):filter==='Assigned here'?t.owner===role&&open(t):!open(t)))).sort((a,b)=>Number(late(b))-Number(late(a))||b.updated-a.updated)
 root.querySelector('#results').innerHTML=rows.map(t=>'<button class="ticket" data-do="case:'+t.ref+'"><small>'+t.ref+' · '+esc(t.owner)+' · '+esc(t.status)+'</small><strong>'+esc(t.category)+(t.order?' · #'+esc(t.order):'')+'</strong>'+esc(s.students[t.child].name)+' · '+time(t.updated)+(family?t.unread?' <b>New reply</b>':'':late(t)?' <b>Overdue</b>':t.priority==='Urgent'?' <b>Urgent</b>':'')+'</button>').join('')||'<p>No matching requests.</p>'
}
function newCase(id=''){
 if(!allowed())return show('<h2>Parent submission required</h2><p>Your school asks a parent to submit requests. For a missing meal, tell a member of staff now.</p>'+btn('My requests','list'))
 const o=s.orders.find(x=>x.id===id)
 if(o&&!owns(o.child))throw Error('Select your own order.')
 const existing=id&&db.list.find(t=>t.order===id&&open(t))
 if(existing)return detail(existing)
 view='new'
 const i=o?.child??identity
 show('<h2>New request</h2><form id="create">'+sel('Student','child',s.students.flatMap((x,j)=>owns(j)?[[j,x.name+' · '+x.code]]:[]),i)+sel('Category','category',cats,id?cats[0]:'Other')+sel('Related order','order',[],'')+field('What happened?','<textarea id="message" required maxlength="1500" placeholder="Include the meal and what went wrong."></textarea>')+
 field('Optional photo · JPEG or PNG, up to 1 MB','<input id="photo" type="file" accept="image/jpeg,image/png">')+
 '<p>Demo only. Use fictional details and sample photos without faces. Your profile and order will be linked automatically. Never include payment or medical details.</p><div class="row">'+btn('Cancel','list')+'<button class="gold">Submit request</button></div></form>')
 orders(id)
}
function orders(id){
 root.querySelector('#order').innerHTML=options([['','No order'],...s.orders.filter(o=>o.child===+val('child')).reverse().map(o=>[o.id,'#'+o.id+' · '+o.day+' · Break '+(o.b+1)+' · '+o.status])],id)
}
function val(id){return root.querySelector('#'+id).value.trim()}
function detail(t){
 if(!t||!visible(t))throw Error('Request unavailable.')
 selected=t.ref;view='detail'
 if(family&&t.unread){t.unread=false;save()}
 const c=s.students[t.child],o=order(t),p=s.parents[c.parent],contact=!family&&!kitchen&&(t.owner===role||role==='TDC')
 const phone=s.alertPrefs?.['student'+t.child]?.phone||c.phone
 const info='<div class="sheet"><strong>'+esc(c.name)+' · '+esc(c.room)+'</strong><br>Student ID '+esc(c.code)+' · '+esc(s.school)+(o?'<p>#'+esc(o.id)+' · '+esc(o.day)+' · Break '+(o.b+1)+' · '+esc(o.status)+'<br>'+esc(o.lines.map(l=>l.q+' × '+(l.name||s.menu[l.i].name)).join(', '))+'</p>':'')+
 (contact?'<hr><strong>Contact details</strong><p>Student · '+esc(c.email||c.code+'@student.example.invalid (sample)')+'<br>Mobile · '+esc(phone?phone+' (unverified)':'Not provided')+'</p><p>Guardian · '+esc(p.name)+'<br>'+esc(p.email||p.code+'@guardian.example.invalid (sample)')+'<br>'+esc((c.parent===0&&s.alertPrefs?.parent?.phone)||p.phone||'No phone provided')+'</p>':'')+'</div>'
 const timeline=t.history.filter(h=>!h.internal||!family&&!kitchen||kitchen&&h.by==='Kitchen').map(h=>'<div class="entry"><small>'+esc(h.by)+' · '+time(h.at)+(h.internal?' · Internal':'')+'</small><div>'+esc(h.text)+'</div></div>').join('')
 const review=t.linked&&o?.issue&&!o.verdict&&role==='School'
 const refund=t.linked&&o?.verdict==='Verified'&&role==='TDC'&&!o.refund
 const can=responsible(t)&&!family&&!kitchen
 show(btn('‹ Requests','list')+'<h2>'+t.ref+' · '+esc(t.category)+'</h2><p>'+esc(t.status)+' · '+esc(t.owner)+' · '+esc(t.priority)+(family?'':' · Follow up by '+time(t.due))+'</p>'+info+
 (t.photo&&!kitchen?'<img alt="Attached photo" src="'+esc(t.photo)+'">':'')+timeline+
 (!family&&!kitchen&&t.linked?(o?.notes||[]).map(n=>'<p>Internal · '+esc(n)+'</p>').join(''):'')+
 (family&&t.receipt?'<p>Confirmation email simulated · '+t.ref+'</p>':'')+
 (review?'<div class="row">'+btn('Verify for TDC review','verify')+btn('Decline claim','decline')+'</div>':'')+
 (refund?sel('Refund amount','line',[[-1,'Full · AED '+(o.total/100).toFixed(2)],...o.status!=='Refund review'&&o.lines.length>1?o.lines.map((l,i)=>[i,'Line '+(i+1)+' · '+s.menu[l.i].name]):[]],-1)+btn('Record demo refund','refund'):'')+
 (allowed()&&open(t)?field(kitchen?'Kitchen note':'Message','<textarea maxlength="1500" id="reply"></textarea>')+'<div class="row">'+(family?btn('Send reply','reply',true):kitchen?btn('Acknowledge','ack')+btn('Send note to manager','note',true):btn('Internal note','note')+(can?btn('Reply','reply',true)+btn('Resolve with reply','resolve'):'') )+'</div>':'')+
 (can&&open(t)?'<hr>'+sel('Responsible team','owner',roles,t.owner)+sel('Priority','priority',['Normal','Urgent'],t.priority)+field('Follow up in hours','<input id="hours" type="number" min="0.5" max="168" step="0.5" value="'+Math.max(.5,Math.min(168,Math.ceil((t.due-now())/1800000)/2))+'">')+btn('Update assignment','assign')+btn('Escalate to TDC','escalate'):'')+
 (family&&!open(t)&&allowed()?btn('Reopen request','reopen')+(t.status!=='Closed'?btn('Confirm resolved','closeCase'):''):''))
}
function policy(){
 show('<h2>School support settings</h2>'+sel('Student requests','students',[['yes','Allow students to submit'],['no','Parent submission required']],db.policy.students?'yes':'no')+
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
 if(a==='exit')return dialog.close()
 check()
 if(a==='list')return list()
 if(a==='new'&&family)return newCase()
 if(a==='faq'){show('<h2>Frequently asked questions</h2><input aria-label="Search FAQ" id="question" placeholder="Search FAQ">'+faq.map(([q,r])=>'<details><summary>'+q+'</summary><p>'+r+'</p></details>').join('')+btn('My requests','list'));return}
 if(a==='policy'&&admin)return policy()
 if(a==='savePolicy'&&admin){
  const hours=+val('hours');requireOk(hours>=1&&hours<=168,'Choose 1–168 hours.')
  db.policy={students:val('students')==='yes',email:val('emails')==='Simulate',mode:val('mode'),hours};save();return list()
 }
 if(a.startsWith('case:'))return detail(db.list.find(t=>t.ref===a.slice(5)))
 const t=db.list.find(x=>x.ref===selected)
 requireOk(t&&visible(t)&&allowed())
 const o=order(t),text=root.querySelector('#reply')?.value.trim()
 if(['verify','decline','refund'].includes(a)){
  requireOk(t.linked&&o&&(a==='refund'?role==='TDC':role==='School'))
  if(!confirm('Confirm '+a+' for #'+o.id+' in the demo?'))return
  const next=Ops.apply(s,{type:a==='refund'?'refund':'verify',approve:a==='verify',line:a==='refund'?+val('line'):-1,id:o.id})
  localStorage.setItem(TDC.key,JSON.stringify(next));location.reload();return
 }
 if(a==='ack'&&kitchen){log(t,'Kitchen acknowledged the report.');t.status='In progress'}
 else if(['note','reply','resolve'].includes(a)){
  requireOk(text,'Enter a message.')
  requireOk(a==='note'?!family:family&&a==='reply'||responsible(t))
  if(a==='resolve'){
   if(t.linked&&o?.issue&&!o.verdict&&meal(t.category)&&o.status!=='Refund review'){
    const next=structuredClone(s),r=next.orders.find(r=>r.id===o.id)
    r.verdict='Resolved';r.caseStatus='Resolved';r.closed=true
    next.audit.push(next.day+' '+next.time+' · '+role+' resolved '+t.ref+' without a refund')
    localStorage.setItem(TDC.key,JSON.stringify(next));s=next;t.verdict='Resolved'
    dialog.addEventListener('close',()=>location.reload(),{once:true})
   }else requireOk(!t.linked||!o?.issue||['Resolved','Declined'].includes(o.verdict),'This claim requires school verification or TDC refund review.')
   t.status='Resolved'
  }else if(open(t))t.status='In progress'
  log(t,text,a==='note')
 }else if(a==='assign'||a==='escalate'){
  requireOk(responsible(t))
  const h=+val('hours');requireOk(h>=.5&&h<=168,'Choose 0.5–168 hours.')
  t.owner=a==='escalate'?'TDC':val('owner');t.priority=val('priority');t.due=now()+h*3600000;t.status=a==='escalate'?'Escalated':'In progress';log(t,'Assigned to '+t.owner)
 }else if(family&&a==='reopen'){t.status='In progress';t.due=now()+db.policy.hours*3600000;log(t,'Request reopened.')}
 else if(family&&a==='closeCase'){t.status='Closed';log(t,'Resolution confirmed.')}
 else throw Error('Action unavailable.')
 save();detail(t)
}
async function submit(){
 const id=val('order'),i=+val('child'),category=val('category'),msg=val('message'),f=root.querySelector('#photo').files[0]
 requireOk(family&&allowed()&&owns(i)&&!s.students[i].disabled&&msg,'Check student and description.')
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
 if(next){localStorage.setItem(TDC.key,JSON.stringify(next));s=next;dialog.addEventListener('close',()=>location.reload(),{once:true})}
 detail(t)
}
function error(e){root.querySelector('#error').textContent=e.message}
function start(id){
 try{
 if(!refresh())return
 identity=s.active
 if(family&&(role==='Student'?s.students[identity].disabled:s.parents[0].disabled))return
 filter=family&&db.list.some(t=>visible(t)&&t.unread)?'All':'Open';keyword=''
 if(id&&family)newCase(id);else list()
 }catch(e){error(e)}
}
function place(){
 const anchor=[...document.querySelectorAll('.familyBrand, .tdTop, main>header, .main-wrapper>header, header')].find(e=>e.clientWidth)||document.querySelector('header,main>div')
 if(!anchor||!anchor.parentElement||anchor===host||anchor.nextElementSibling===host)return
 anchor.after(host)
}
function init(){
 if(!refresh())return
 if(!family&&role!=='TDC'&&!s.staff.some(x=>!x.disabled&&x.role===({School:'School Manager',Canteen:'Canteen Manager',Kitchen:'Kitchen Staff'})[role]))return
 host=document.createElement('div');host.style.cssText='display:block;width:100%;position:relative;clear:both;box-sizing:border-box;grid-column:1/-1'
 root=host.attachShadow({mode:'open'})
 root.innerHTML=`<link rel="stylesheet" href="support.css?v=604"><div class="launcher"><button id="launch"></button></div><dialog aria-label="Support"><header><strong>THE DIGITAL CANTEEN · SUPPORT</strong><button data-do="exit" aria-label="Close support">✕</button></header><div id="error" role="alert"></div><section></section><footer>Demo · Fictional data only · No emails sent</footer></dialog>`
 launch=root.querySelector('#launch');dialog=root.querySelector('dialog');panel=root.querySelector('section')
 launch.onclick=()=>start()
 root.addEventListener('click',e=>{const a=e.target.closest('[data-do]')?.dataset.do;if(a)try{action(a)}catch(err){error(err)}})
 root.addEventListener('submit',e=>{e.preventDefault();submit().catch(error)})
 root.addEventListener('input',e=>{
 if(e.target.id==='search'){keyword=e.target.value;results()}
 if(e.target.id==='question')root.querySelectorAll('details').forEach(d=>d.hidden=!d.textContent.toLowerCase().includes(e.target.value.toLowerCase()))
 })
 root.addEventListener('change',e=>{
 if(e.target.id==='child')orders('')
 if(e.target.id==='filter'){filter=e.target.value;results()}
 })
 place();identity=s.active;badge()
 new MutationObserver(()=>{if(!host.isConnected)place()}).observe(document.body,{childList:true,subtree:true})
 window.addEventListener('storage',e=>{if(!dialog.open&&(e.key===K||e.key===TDC.key)&&refresh()){identity=s.active;badge()}})
 window.addEventListener('kitchenChange',()=>{if(!dialog.open&&refresh())badge()})
 document.addEventListener('click',e=>{
 const op=e.target.closest('[data-op^="issue:"]')
 if(op&&family){e.preventDefault();e.stopImmediatePropagation();start(op.dataset.op.split(':')[1])}
 },true)
 window.tdcSupport=start
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init()
})()
