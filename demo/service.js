(()=>{
'use strict'
const icons=['M4 5h16v16H4zM8 3v4m8-4v4M4 10h16M8 15h3','M7 4H4v17h16V4h-3M8 2h8v5H8zM8 12h8M8 16h6','M4 7a9 9 0 1 1-1 9M3 3v5h5M12 7v6l4 2','M4 6h16M4 12h16M4 18h16','M9 5l7 7-7 7','M18 18l4 4M19 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0','M5 12l5 5L20 6','M5 20v-9a5 5 0 1 1 5-7l2 1a5 5 0 0 1 7 7v8zM5 16h14']
icons.push('M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z','M3 5h18v14H3zM3 10h18M9 10v9','M4 21v-4c0-6 13-6 13 0v4M14 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0M20 15v6','M3 5h18v13H9l-6 4zM7 10h10M7 14h6','M4 20V9M11 20V3M18 20v-7','M4 6h16M4 12h16M4 18h16M9 3v6M15 9v6M8 15v6','M4 3v6l3 3 3-3V3M7 3v18M19 21V3q-7 4-5 11h5')
const embedded=document.currentScript.hasAttribute('data-tools')
const scopeRoot=embedded?document.body.appendChild(document.createElement('div')).attachShadow({mode:'open'}):document
if(embedded)scopeRoot.innerHTML='<link rel="stylesheet" href="service.css?v=632"><style>dialog{font:15px/1.45 Arial;color:#303030;max-width:96vw}dialog:has(.sheet){width:min(760px,96vw)}dialog .ticket{display:block}</style><dialog></dialog><div id="toast" role="status"></div>'
const $=q=>scopeRoot.querySelector(q),$$=q=>Array.from(scopeRoot.querySelectorAll(q))
const escape=x=>String(x??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt()+';')
const icon=i=>'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+icons[i]+'"/></svg>'
const btn=(t,a,c='outline')=>'<button type="button" class="'+c+'" data-act="'+escape(a)+'">'+t+'</button>'
const opt=(v,t,z)=>'<option value="'+escape(v)+'" '+(String(v)===String(z)?'selected':'')+'>'+escape(t)+'</option>'
const select=(id,options,val)=>'<select aria-label="'+id+'" id="'+id+'">'+options.map((x,i)=>Array.isArray(x)?opt(x[0],x[1],val):opt(x,x,val)).join('')+'</select>'
const field=(k,markup)=>'<label class="field">'+k+markup+'</label>'
const input=(id,v='',type='text',extra='')=>'<input id="'+id+'" type="'+type+'" value="'+escape(v)+'" '+extra+'>'
const box=(title,html)=>'<section class="sheet"><h2>'+title+'</h2>'+html+'</section>'
const bar=html=>'<div class="actions">'+html+'</div>'
const warn=t=>'<div class="banner">'+t+'</div>'
const empty=t=>'<div class="blank">'+t+'</div>'
const table=(titles,rows)=>'<div class="scroll"><table><thead><tr>'+titles.map(t=>'<th>'+t+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map((v,i)=>'<td data-title="'+escape(titles[i])+'">'+v+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>'
const date=d=>new Date(d+'T12:00:00Z').toLocaleDateString('en-GB',{weekday:'short',day:'numeric',month:'short',timeZone:'UTC'})
const money=n=>'AED '+(n/100).toFixed(2)
const $v=id=>$('#'+id).value.trim()
const assert=(ok,t)=>{if(!ok)throw Error(t)}
const file=location.pathname.split('/').pop().split('.')[0],manager=file.startsWith('canteen'),params=new URLSearchParams(location.search)
const first={kitchendashboard:'Overview',canteenmanagerdashboard:'Dashboard',canteenmanagerdirector:'Staff',canteenmanagermenu:'Menu',canteenaddmanager:'Staff',canteen_managementregistration:'Staff',kitchenpending:'Upcoming',kitchenhistory:'History',kitchensettingalert:'Settings',kitchenpackages:'Settings'}[file]||'Orders'
const pages=manager?['Dashboard','Orders','Menu','Stock','Staff','Requests','Reports','Settings']:['Overview','Upcoming','Orders','History','Settings','Alerts','Prep list']
const glyph={Overview:8,'Dashboard':8,Orders:1,Upcoming:0,'Prep list':7,History:2,Menu:14,Stock:9,Staff:10,Requests:11,Alerts:11,Reports:12,Settings:13,More:3,Kitchen:7}
const ss=sessionStorage,ns='ops6:',role=(manager||params.get('manager')==='1')?'Canteen Manager':'Kitchen Staff'
let raw=localStorage.getItem(TDC.key)
if(!raw){raw=JSON.stringify(TDC.seed());localStorage.setItem(TDC.key,raw)}
let s=JSON.parse(raw),page,slot=Number(params.get('slot')??ss[ns+'slot']??-1),room=ss[ns+'room']||'',term='',day=s.day,stage=file==='kitchenunderprocess'?'Preparing':file==='kitchenreadyforpick'?'Ready':'In Queue',selected='',detail=false,priorY=0
if(manager||file.startsWith('kitchen')){
 // Only seed unoccupied student/break combinations, once per demo reset.
 if(!s.futureExamples625&&!location.search.includes('help=1')){
  const active=s.active
  Ops.schoolDays.filter(day=>day>s.day).slice(0,4).forEach((d,j)=>{
   if(s.sampleDay631===d)return
   for(let k=0;k<[12,9,6,4][j];k++){
    const child=4+j*15+k,b=k%2,i=(k*3+j)%16,q=k%5?1:2
    if(!s.students[child]||s.students[child].disabled||Ops.blocked(s,child,i)||Ops.left(s,d,b,i)<q||s.orders.some(o=>o.day===d&&o.child===child&&o.b===b))continue
    s.active=child
    try{
     s=Ops.apply(s,{type:'confirm',method:'card',key:'sample625',entries:[{d,b,i,q}]})
     Object.assign(s.orders.at(-1),{demoExample:true,newOrder:false,seen:true})
    }catch(err){console.warn('Scheduled example skipped',err.message)}
   }
  })
  s.active=active;s.futureExamples625=true;raw=JSON.stringify(s);localStorage.setItem(TDC.key,raw)
 }

 // One-time scenarios use dedicated orders, leaving existing orders and wallet balances intact.
 if((manager||file==='kitchendashboard')&&!s.alertExamples623&&!location.search.includes('help=1')){
  const examples=s.orders.filter(o=>o.day===s.day&&o.child>2&&o.status==='Reserved'&&/^T1[34]\d\d$/.test(o.id))
  if(examples.length>=3){
   const add=(source,attrs,kind)=>{
    const o={id:'T'+(++s.serial),child:source.child,day:s.day,b:source.b,lines:structuredClone(source.lines),item:source.item,total:source.total,method:'card',demoExample:true,...attrs}
    s.orders.push(o);s.log.push({id:o.id,at:s.day+' '+s.time,kind})
   }
   add(examples[0],{status:'Missing',issue:'Missing meal',fulfilment:'Missing'},'Missing meal reported during classroom delivery')
   add(examples[1],{status:'Cancelled',kitchenChange:'Cancelled during preparation',cancelReason:'Parent cancelled during preparation'},'Parent cancelled during preparation')
   add(examples[2],{status:'Preparing',kitchenChange:'Meal modified',note:'Pack separately'},'Meal modified · Pack separately')
   s.alertExamples623=true;raw=JSON.stringify(s);localStorage.setItem(TDC.key,raw)
  }
 }

}
if(![-1,0,1].includes(slot))slot=-1
if(!s.classes.includes(room))room=''
const nextDay=()=>Ops.schoolDays.find(x=>x>s.day)
const actor=()=>s.staff.find(x=>x.role===role&&!x.disabled&&x.code===ss[ns+role])||s.staff.find(x=>x.role===role&&!x.disabled)
const active=o=>!['Cancelled','Refunded','Refund review','Cancelled after charge'].includes(o.status)
const person=o=>s.students[o.child],roomOf=o=>o.room||person(o).room
const lines=o=>o.lines.filter((l,j)=>j!==o.refundLine)
const name=l=>l.name||s.menu[l.i].name
const describe=o=>lines(o).map(l=>l.q+' × '+name(l)).join(', ')
const status=o=>o.status==='Dispatched'?'Pending confirmation':Ops.stage(s,o)
const cls=o=>o.status==='Dispatched'||s.delivery[o.day+'-'+o.b]
const current=id=>s.orders.find(x=>x.id===id)
const title=()=>({Orders:manager&&scope==='Upcoming'?'Upcoming orders':manager&&scope==='History'?'Order history':'Current orders',Upcoming:'Upcoming orders',History:'Order history','Prep list':'Preparation list',Dashboard:'Canteen overview',Stock:'Stock & availability',Staff:'Staff management',Menu:'Menu management',Requests:'Operational requests'}[page]||page)
const stamp=()=>s.day+' '+s.time
const stages=['In Queue','Preparing','Ready']
const modal=$('dialog')
function pop(title,html){modal.classList.toggle('alerts632',title==='Alerts');modal.innerHTML='<div class="line"><h2>'+title+'</h2>'+btn('Close','close')+'</div>'+html;if(!modal.open){modal.showModal();modal.scrollTop=0}}
let timer
function toast(t){$('#toast').textContent=t;clearTimeout(timer);timer=setTimeout(()=>$('#toast').textContent='',3400)}
function commit(change,msg){
 assert(actor(),'Choose an active staff account.')
 assert(raw===localStorage.getItem(TDC.key),'The demo changed in another tab. Reload before continuing.')
 const draft=structuredClone(s)
 change(draft)
 draft.audit.push(stamp()+' · '+actor().code+' · '+msg)
 const next=JSON.stringify(draft)
 localStorage.setItem(TDC.key,next);s=draft;raw=next
 if(editing632!==null){dirty632=false;editing632=null;term=cat632='';state632='All meals'}
 if(msg.endsWith('allocations saved'))drafts632.clear()
 modal.close();detail=false;render();toast(msg)
}
function log(d,o,text){d.log.push({id:o.id,child:o.child,kind:text+' · '+actor().code,at:stamp(),amount:0})}
function requireRole(){assert(manager,'Canteen Manager access required.')}
const photo=(m,i)=>m.photo||(!m.noImage&&i<5&&i!==3?'images/menu/'+[3,2,1,3,4][i]+'.jpg':'')
const photoTag=(m,i)=>photo(m,i)?'<img class="thumb" alt="" src="'+escape(photo(m,i))+'">':''
const allDays=()=>Ops.schoolDays.filter(x=>x>=s.day)
const days=(id,val,arr=allDays())=>select(id,arr.map(x=>[x,date(x)]),val)
const slots=(id,val,both=true)=>select(id,[...(both?[[-1,'All Breaks']]:[]),...s.breaks.map((b,i)=>[i,b.name])],val)
const rooms=()=>select('room',[['','All classes'],...s.classes],room)
const search=placeholder=>'<label class="search">'+icon(5)+input('term',term,'search','placeholder="'+placeholder+'" aria-label="'+placeholder+'"')+'</label>'
const filters=(...xs)=>'<div class="tools">'+xs.join('')+'</div>'
const match=(...args)=>args.join(' ').toLowerCase().includes(term.toLowerCase().replace(/^#/,'').trim())
const matches=o=>(slot<0||o.b===slot)&&(!room||roomOf(o)===room)&&match(o.id,person(o).name,person(o).code,roomOf(o),describe(o))
const tabs=(list,chosen,cmd)=>'<div class="tabs">'+list.map(([k,t,n])=>btn(t+(n===undefined?'':' <b>'+n+'</b>'),cmd+':'+k,k===chosen?'active':'')).join('')+'</div>'
const metric=(n,label,to,c='')=>btn('<span>'+icon(({Orders:1,'In Queue':2,Preparing:7,Ready:1,Completed:8,Upcoming:0,low:9})[to.split(':').pop()]??11)+'</span><strong>'+n+'</strong>'+label,to,'metric '+c)
function go(dest,reset=true){
 if(!pages.includes(dest))dest=first
 if(page!==dest&&dest==='Stock'&&slot>=0)stockSlot=slot
 if(page==='Dashboard'&&dest!==page){cmSlot??=slot;cmY=scrollY;room=''}
 if(dest!=='Requests')cmReview=''
 if(dest==='Dashboard'&&cmSlot!==undefined){slot=cmSlot;params.set('slot',slot);history.replaceState(null,'','?'+params+location.hash);ss[ns+'slot']=slot;cmSlot=undefined}
 if(reset){day=dest==='Upcoming'?nextDay()||s.day:s.day;term='';detail=false;selected=''}
 if(page&&dest!==page&&decodeURIComponent(location.hash.slice(1))!==dest&&!(dest===first&&!location.hash))history.pushState(null,'','#'+encodeURIComponent(dest))
 page=dest;modal.close();render();scrollTo(0,dest==='Dashboard'?cmY:0)
}
function navigate(dest){
 if(dest==='Kitchen'){ss.cm631state=JSON.stringify({path:location.pathname+location.search+location.hash,day,room,scope,stage,term,selected,detail,historyType,stockSlot,stockFilter,y:scrollY});ss.cm630return=location.href;ss.cm630y=scrollY;ss[ns+'slot']=slot;location.href='kitchendashboard.html?slot='+slot+'&manager=1';return}
 if(dest==='More'){pop('More','<div class="links">'+[...pages.slice(4)].map(navBtn).join('')+(kitchenMode?'<a href="canteenmanagerdashboard.html">Return to manager</a> · ':'')+'<a href="demo.html">Switch dashboards</a></div>');return}
 if(location.hash==='#'+encodeURIComponent(dest))route()
 else location.hash=encodeURIComponent(dest)
}
function navBtn(p){return btn(icon(glyph[p])+(!manager?({Upcoming:innerWidth>=1200?'Upcoming Orders':'Upcoming',Orders:innerWidth>=1200?'Current Orders':'Current',History:innerWidth>=1200?'Order History':'History'}[p]||p):p==='Dashboard'?'Overview':p)+((['Alerts','Requests'].includes(p)||p==='More')&&alerts().length?'<sup>'+alerts().length+'</sup>':''),'go:'+p,p===page||p==='More'&&pages.indexOf(page)>=4?'active':'')}
function nav(){
 const small=!manager||innerWidth<1000
 $('nav').innerHTML='<a class="brand" href="demo.html" aria-label="Switch dashboards"><img alt="TDC" src="images/canteen_logo.png"></a>'+(!manager?pages.slice(0,5):small?[...pages.slice(0,4),'More']:[...pages]).map(navBtn).join('')
}
const kitchenMode=!manager&&params.get('manager')==='1'
function render(){
 if(embedded){window.dispatchEvent(new Event('kitchenChange'));return}
 if(!actor()){ $('main').innerHTML=empty('No active '+role+'. <a href="demo.html">Switch dashboard</a>');$('nav').innerHTML='';return}
 document.body.classList.toggle('manager630',manager&&!embedded);nav()
 document.title='TDC · '+title()
 if(!manager&&page==='Overview'){
 $('main').innerHTML=board()
 return
 }
 const intro=page==='Orders'?s.orders.filter(o=>o.day===day&&active(o)&&matches(o)):null
 const sub=intro&&scope==='Current'?(slot<0?'All Breaks':s.breaks[slot].name+' · '+s.breaks[slot].service)+' · '+intro.length+' orders · '+intro.filter(o=>['Collected','Delivered'].includes(o.status)).length+' completed':escape(s.school)+' · '+date(s.day)
 $('main').innerHTML='<header><a class="brand" href="demo.html" aria-label="Switch dashboards"><img src="images/canteen_logo.png" alt=""></a><strong>'+(manager?'<span class="name631">Canteen Manager<small>'+escape(actor().name)+'</small></span>':'Kitchen')+'</strong><small>'+date(s.day)+(manager?' · '+s.time:'')+'</small><i></i>'+(manager&&['Dashboard','Stock','Menu'].includes(page)?'':slots('slot',slot))+(!manager?bell():btn(icon(7)+'<span>Kitchen<span class="wide631"> Operations</span></span><span aria-hidden="true">→</span>','go:Kitchen','switch631'))+btn(manager||kitchenMode?'CM':'KS','profile','profile')+'</header><div class="wrap '+(detail?'opened':'')+'"><div class="line intro"><div><h1>'+title()+'</h1><p>'+sub+'</p></div><i></i>'+(!manager&&(page==='Orders'||page==='Upcoming')?btn(icon(7)+'Prep list','go:Prep list','gold'):'')+'</div><div id="view"></div></div>'
 $('#view').innerHTML=({Dashboard:dashboard,Orders:orders,Upcoming:orders,History:orders,'Prep list':prep,Staff:staff,Menu:menu,Stock:stock,Reports:reports,Requests:requests,Alerts:requests,Settings:settings})[page]()
 if(page==='Menu')$('.intro').insertAdjacentHTML('beforeend',btn('＋ Add New Meal','editMeal:new','gold add632'))
 if(page==='Stock')totals632()
}

function bell(){
 return '<button class="notice" data-act="go:Alerts" aria-label="Notifications"><svg viewBox="0 0 24 24"><path d="M5 16V9a7 7 0 0 1 14 0v7l2 2H3zM10 21h4"/></svg>'+(alerts().length?'<sup>'+alerts().length+'</sup>':'')+'</button>'
}
function inspect(o){
 if(historic(o))return info(o)
 pop('Order details',ticket(o))
}
function boardCard(o,k){
 const who=person(o),at=s.breaks[o.b].service.replace(/^(\d+):(\d+)$/,(_,h,m)=>(+h%12||12)+':'+m+(+h>=12?' PM':' AM'))
 const count=lines(o).reduce((n,l)=>n+l.q,0)
 const name=escape(who.name),meta=escape(roomOf(o))+' · Break '+(o.b+1)
 const id=o.id,action='advance:'+id
 if(k===0)return '<article class="queueCard"><div class="line"><b>#'+id+'</b><i></i><strong>'+at+'</strong></div><h3>'+name+'</h3><small>Grade '+meta+'</small><div class="line">'+count+' item'+(count===1?'':'s')+'<i></i>'+btn('Print','labels:'+id)+btn('View details','inspect:'+id,'gold')+btn('Start','advance:'+id,'outline startOne')+'</div></article>'
 const label=k===1?'Ready':k===3?'Review':cls(o)?'Dispatch':'Verify'
 return '<article class="shortCard"><button data-act="inspect:'+id+'"><strong>'+name+'</strong><small>#'+id+' · '+meta+'</small></button>'+btn(label,action)+'</article>'
}
function board(){
 const rows=orderList(),states=['In Queue','Preparing','Ready','Pending confirmation']
 const groups=states.map(st=>rows.filter(o=>status(o)===st))
 const delivery=!!s.delivery[s.day+'-'+(slot<0?0:slot)]
 const names=['Orders in Queue','Preparing',delivery?'Ready for Delivery':'Ready for Pickup','Pending confirmation']
 const all=s.orders.filter(o=>o.day===s.day&&matches(o))
 const done=all.filter(o=>Ops.historyGroup(o)==='Completed').length
 const notice=alerts().filter(o=>o.day===s.day&&matches(o))
 const n=notice[0]
 const section=k=>{
 const items=groups[k]
 return '<section class="lane lane'+k+(stage===states[k]?' chosen':'')+'"><div class="line"><h2>'+names[k]+' <em>'+items.length+'</em></h2><i></i>'+(k<2&&items.length?btn(k?'Mark all ready':'Start all','batch:'+states[k],'bulkTask'):'')+'</div>'+(items.map(o=>boardCard(o,k)).join('')||'<p>No orders in this stage</p>')+'</section>'
 }
 if(!states.includes(stage)||stage===states[3]&&!groups[3].length)stage=states[0]
 if(term&&!groups[states.indexOf(stage)].length&&groups.some(a=>a.length))stage=states[groups.findIndex(a=>a.length)]
 const tile=(label,value,caption,to)=>btn('<span>'+label+'</span><strong>'+value+'</strong><small>'+caption+'</small>',to,'stat602')
 return '<header class="bar602"><a class="brand" href="demo.html"><img src="images/canteen_logo.png" alt="Switch dashboards"></a><strong>Kitchen</strong><i></i>'+btn(s.time+' · '+date(s.day),'profile','clock602')+bell()+btn(icon(13)+'<span>Settings</span>','go:Settings','gear')+'</header><div class="wrap board602"><h1>Welcome Back, '+escape(actor().name.split(' ')[0])+'</h1><div class="summary602">'+tile("Today’s orders",all.length,done+' completed ↗','completed')+tile('Pending',groups[0].length,'Awaiting preparation','showStage:In Queue')+tile('Ready',groups[2].length,delivery?'Class delivery':'Canteen pickup','showStage:Ready')+'</div>'+
 '<div class="filter602">'+search('Search by order ID or student name')+btn('Scan ID','scan')+btn(icon(7)+'Preparation list','go:Prep list')+btn('Print labels','labels')+'<div class="break602">'+['All Breaks','Break 1','Break 2'].map((v,i)=>btn(v,'filterSlot:'+(i-1),slot===i-1?'gold':'outline')).join('')+rooms()+'</div></div>'+
 (n?'<div class="alert602"><strong>'+notice.length+' updates</strong> #'+n.id+' · '+escape(person(n).name)+' · '+escape(n.issue||status(n))+btn('View order','inspect:'+n.id,'gold')+btn(n.issue?'Alerts':'Dismiss',n.issue?'go:Alerts':'ack:'+n.id)+'</div>':'')+
 '<div id="work"><div class="stage602">'+['Queue','Preparing','Ready','Sent'].map((v,i)=>i===3&&!groups[i].length?'':btn(v+' '+groups[i].length,'showStage:'+states[i],states[i]===stage?'on':'')).join('')+'</div><div class="boardGrid">'+section(0)+'<div>'+section(1)+section(2)+(groups[3].length?section(3):'')+'</div></div></div></div>'
}
function profile(){pop('Demo operator',field('Acting as',select('operator',s.staff.filter(x=>x.role===role&&!x.disabled).map(x=>[x.code,x.name+' · '+x.code]),actor().code))+bar(btn('Use account','operator','gold'))+(kitchenMode?'<a href="canteenmanagerdashboard.html">Return to manager</a> · ':'')+'<a href="demo.html">Switch dashboards</a>')}
function low(d=s.day){
 return s.breaks.flatMap((br,b)=>s.menu.flatMap((m,i)=>{
 const left=Ops.left(s,d,b,i)
 return TDC.offered(s,d,b,i)&&left<=(m.threshold??3)?[{m,b,i,left}]:[]
 }))
}
function alerts(){return s.orders.filter(o=>o.kitchenChange&&!o.acknowledged||o.newOrder&&!o.seen&&o.day>=s.day||o.issue&&!o.verdict&&!o.closed||o.status==='Cancelled'&&!o.cancelSeen&&o.day>=s.day)}
const fulfilled630=o=>['Collected','Delivered'].includes(o.status)
const inBreak630=o=>slot<0||o.b===slot
const problem630=o=>!o.closed&&!o.verdict&&(o.issue||['Missing','Returned','Incorrect','Damaged','Refund review','Review'].includes(o.status)||o.caseStatus==='Manager review'||(o.status==='Dispatched'&&o.day<s.day))
const issues630=()=>s.orders.filter(o=>inBreak630(o)&&problem630(o))
function stocks630(){
 return s.breaks.flatMap((_,b)=>s.menu.map((m,i)=>{
 const n=Ops.stock(s,s.day,b,i),used=Ops.committed(s,s.day,b,i),left=n-used
 return {m,i,b,n,used,left,off:!TDC.offered(s,s.day,b,i)}
 })).filter(x=>inBreak630(x)&&(!x.off||x.used)&&(x.off||x.left<=(x.m.threshold??3))).sort((a,b)=>a.left-b.left)
}
const stockText=x=>x.left<0?(-x.left)+' short':x.off?'Unavailable':x.left?x.left+' left':'Sold out'
const item630=(t,d,a,r='Review')=>btn('<span><strong>'+escape(t)+'</strong><small>'+escape(d)+'</small></span><b>'+escape(r)+icon(4)+'</b>',a,'item630')
const issueTitle=o=>o.issue||(o.status==='Dispatched'?'Overdue classroom confirmation':o.status==='Returned'?'Returned classroom package':o.status)
function dashboard(){
 const today=s.orders.filter(o=>o.day===s.day&&active(o)),now=today.filter(inBreak630)
 const subset=k=>now.filter(o=>status(o)===k).length
 const next=s.orders.filter(o=>o.day===nextDay()&&active(o)&&inBreak630(o))
 const stock=stocks630(),short=stock.filter(x=>x.left<0||x.off),issues=issues630()
 const lowCount=stock.filter(x=>x.left>0&&!x.off).length,sold=stock.filter(x=>x.left<=0&&!x.off).length
 const modes=s.breaks.map((_,b)=>!!s.delivery[s.day+'-'+b])
 const delivery=slot<0?modes.some(Boolean):modes[slot],mixed=slot<0&&new Set(modes).size>1
 const pending=subset('Pending confirmation'),waiting=delivery||pending
 const row=s.breaks.map((br,b)=>{
 const list=today.filter(o=>o.b===b),done=list.filter(fulfilled630).length
 return '<div><strong>Break '+(b+1)+' · '+escape(br.service)+'</strong><small>'+done+' of '+list.length+' fulfilled</small><progress aria-label="Break '+(b+1)+'" max="'+(list.length||1)+'" value="'+done+'"></progress></div>'
 }).join('')
 const panel=(t,html)=>'<article><h2>'+t+'</h2>'+html+'</article>'
 const count=(n,t,a)=>btn('<strong>'+n+'</strong>'+t,a,'num630')
 const summary=issues.map(o=>item630(issueTitle(o),'#'+o.id+' · '+person(o).name+' · '+roomOf(o),'issue630:'+o.id))
 const preview=x=>item630(x.m.name,'Break '+(x.b+1),'meal630:'+x.i+':'+x.b,stockText(x)+' · View')
 const emptyNote=t=>'<p>'+t+'</p>'
 return '<section class="cm630"><section class="today630"><div><small>Service today</small><h2>'+today.filter(fulfilled630).length+' / '+today.length+'</h2>Orders fulfilled</div>'+row+
 '<footer><strong>'+icon(delivery?1:8)+(mixed?'Distribution varies by break':delivery?'Classroom Delivery':'Canteen Pickup')+'</strong>'+btn('View Orders'+icon(4),'overview:All','link630')+'</footer></section>'+
 '<div class="line"><h2>Today’s operations</h2><i></i>'+slots('slot',slot)+'</div>'+
 '<div class="stats630">'+metric(now.length,'Today’s orders','overview:All')+metric(subset('In Queue'),'In Queue','overview:In Queue')+metric(subset('Preparing'),'Preparing','overview:Preparing')+metric(subset('Ready'),mixed?'Ready':delivery?'Ready for Dispatch':'Ready for Pickup','overview:Ready')+
 (waiting?metric(pending,'Awaiting Confirmation','overview:Pending confirmation'):metric(issues.filter(o=>o.day===s.day).length,'Orders needing review','review630:today'))+
 metric(now.filter(fulfilled630).length,'Completed','overview:Completed')+'</div><small>Today’s orders exclude cancellations, refunds and refund reviews.</small>'+
 panel('Needs Attention · '+(issues.length+short.length),[...short.map(preview),...summary].slice(0,3).join('')||emptyNote('No outstanding issues for this selection.')).replace('</article>',btn('View all'+icon(4),'review630:all','link630')+'</article>')+
 '<div class="pair630">'+panel('Stock & Availability','<div class="pair630">'+count(lowCount,'Running low','availability630:Running low')+count(sold,'Sold out','availability630:Sold out')+'</div>'+(stock.slice(0,3).map(preview).join('')||emptyNote('No low or sold-out meals.'))+btn('Manage Availability','availability630:All items','outline'))+
 panel('Next School Day',nextDay()?'<p>'+date(nextDay())+'</p>'+count(next.length,'Orders','up630:'+slot)+s.breaks.map((_,b)=>slot<0||slot===b?item630('Break '+(b+1),'','up630:'+b,String(next.filter(o=>o.b===b).length)):'').join('')+(next.length?table(['Top meals','Units'],totals(next).slice(0,4)):'')+btn('Review Preparation','nextPrep','outline'):'No later school day in this demo.')+'</div></section>'
}
let cmReview='',cmSlot,cmY=Number(ss.cm630y)||0
if(manager)delete ss.cm630y
const fact631=(title,value)=>'<div><small>'+escape(title)+'</small><strong>'+escape(value)+'</strong></div>'
function review631(title,caption,body,action='',label=''){
 const close=btn('×','close','x631').replace('<button','<button aria-label="Close"')
 modal.innerHTML='<section class="review631"><div class="head631"><span>'+icon(action.startsWith('availability')?9:1)+'</span><div><h2 id="title631">'+escape(title)+'</h2><small>'+escape(caption)+'</small></div>'+close+'</div><div class="body631">'+body+'</div><div class="end631">'+(action?btn(label+icon(4),action,'gold'):'')+btn('Close','close','outline')+'</div></section>'
 modal.setAttribute('aria-labelledby','title631')
 if(!modal.open){modal.addEventListener('close',()=>modal.removeAttribute('aria-labelledby'),{once:true});modal.showModal()}
}
function issue631(o){
 const sent=o.status==='Dispatched'
 const dist=o.fulfilment==='Delivered'||sent||o.status==='Delivered'||o.status==='Returned'||(!fulfilled630(o)&&cls(o))
 const t=o.issue||o.cancelReason||issueTitle(o)
 const student=person(o)
 review631('Operational issue','Order #'+o.id+' · '+date(o.day),
 '<div class="head631"><h3>'+escape(String(issueTitle(o)).split(' · ')[0])+'</h3><b>Needs review</b></div>'+
 '<div class="cream631"><strong>'+escape(student.name)+'</strong><small>Student ID '+escape(student.code)+'</small><div class="facts631">'+fact631('Classroom',roomOf(o))+fact631('Service','Break '+(o.b+1))+fact631('Meal',describe(o))+fact631('Distribution',dist?'Classroom delivery':'Pickup')+'</div></div>'+
 '<strong>Reported issue</strong><div class="info631">'+escape(t)+(o.notes?.length?'<p>'+escape(o.notes.at(-1))+'</p>':'')+'</div><small>'+escape(o.caseStatus||o.status)+(o.reportedAt?' · '+escape(o.reportedAt):'')+'</small>',sent?'info:'+o.id:'review630:'+o.id,sent?'Review distribution':'Open Issue Record')
}
function meal631(x){
 const pct=x.n?Math.round(x.used*100/x.n):0
 const explanation=x.off?'Ordering is disabled. Review any outstanding commitments.':x.left<0?'Confirmed demand exceeds allocation by '+(-x.left)+' units. Review affected orders.':!x.left?(x.used?'Fully allocated. Existing commitments are covered.':'No units allocated for this break.'):'Only '+x.left+' remaining for this break.'
 review631('Meal availability','Stock & Availability',
 '<div class="head631">'+(photoTag(x.m,x.i)||'<span>'+icon(14)+'</span>')+'<div><h3>'+escape(x.m.name)+'</h3><small>Break '+(x.b+1)+' · '+date(s.day)+'</small><b>'+stockText(x)+'</b></div></div>'+
 '<div class="info631"><div class="trio631">'+fact631('Allocated',x.n)+fact631('Ordered',x.used)+fact631('Remaining',x.off?0:Math.max(0,x.left))+'</div><progress aria-label="Allocation used" max="100" value="'+Math.min(100,pct)+'"></progress><small>Allocation used · '+(x.n?pct+'%':'No allocation')+'</small></div><p>'+explanation+'</p>','availability630:'+x.i+':'+x.b,'Manage This Item')
}
function prep631(b){
 const next=nextDay(),orders=s.orders.filter(o=>o.day===next&&active(o)&&!['Draft','Saved'].includes(o.status))
 const meals=totals(orders.filter(o=>b<0||o.b===b))
 review631('Preparation overview',date(next),
 '<div class="cream631 trio631">'+fact631('Total orders',orders.length)+s.breaks.map((_,i)=>fact631('Break '+(i+1),orders.filter(o=>o.b===i).length)).join('')+'</div>'+
 '<div class="break631">'+[-1,0,1].map(i=>btn(i<0?'All breaks':'Break '+(i+1),'filter631:'+i,b===i?'gold':'outline').replace('<button','<button aria-pressed="'+(b===i)+'"')).join('')+'</div>'+
 '<strong>Meal requirements</strong><div class="list631" tabindex="0">'+(meals.map(([n,q])=>'<div>'+icon(14)+'<span>'+escape(n)+'</span><strong>'+q+'</strong></div>').join('')||'<p>No confirmed orders for this selection.</p>')+'</div><small>Quantities may change before the ordering cutoff.</small>')
}
let scope='Current',historyType='All'
const historic=o=>Ops.historyGroup(o)||(['Incorrect','Damaged','Refund review'].includes(o.status)?'Uncollected':'')
function orderList(){
 const past=page==='History'||manager&&scope==='History'
 return s.orders.filter(o=>matches(o)&&(past?historic(o)&&(!day||o.day===day)&&(historyType==='All'||historic(o)===historyType):o.day===day&&active(o))).reverse()
}
let orderPane631='Details'
function watchOrder631(o){
 const state=status(o),issue=problem630(o),who=person(o)
 const entries=s.log.filter(e=>e.id===o.id).map(e=>({at:e.at,text:e.kind}))
 for(const event of s.audit||[]){
  if(typeof event!=='string'||!event.split(/[^A-Za-z0-9]+/).includes(o.id))continue
  const [at,by,action]=event.split(' · ')
  if(by&&action)entries.push({at,text:by+' · '+action})
 }
 entries.sort((a,b)=>String(a.at).localeCompare(String(b.at)))
 const activity='<ol class="orderEvents631">'+entries.map(e=>'<li><strong>'+escape(e.text)+'</strong><small>'+escape(e.at)+'</small></li>').join('')+'</ol>'+(entries.length?'':empty('No activity recorded.'))
 const amount=o.status==='Reserved'?'Reserved':o.status==='Cancelled'?'Released':o.status==='Refunded'?'Refunded':o.status==='Refund review'?'Refund review':o.status==='Cancelled after charge'?'Cancelled after charge':'Charged'
 const info='<div class="caption">ORDER ITEMS</div>'+lines(o).map(l=>'<div class="meal">'+photoTag(s.menu[l.i],l.i)+escape(name(l))+'<b>× '+l.q+'</b></div>').join('')+restriction(o)+(o.note?warn(escape(o.note)):'')+'<p>'+amount+' · '+money(o.total)+'</p>'+
 (o.issue||o.cancelReason?warn(escape(o.issue||o.cancelReason)+' · '+escape(o.verdict||o.caseStatus||(o.closed?'Closed':'Open'))):'')+
 (issue?btn(o.status==='Refund review'?'Review refund request':'Review issue','review630:'+o.id,'gold'):'')+
 btn('View full order','info:'+o.id,issue?'outline':'gold')+
 (!issue&&!o.issue&&!o.refund&&active(o)?btn('Report an issue','report:'+o.id):'')
 return '<section class="ticket watch631"><div class="line"><h2>#'+escape(o.id)+'</h2><i></i><span class="status s'+stages.indexOf(state)+'">'+escape(state)+'</span></div><div class="who"><strong>'+escape(who.name)+'</strong><p>'+escape(who.code)+' · '+escape(roomOf(o))+' · '+(cls(o)?'Classroom delivery':'Canteen pickup')+'</p><p>'+date(o.day)+' · Break '+(o.b+1)+' · '+escape(s.breaks[o.b].service)+'</p></div><div class="line switch631">'+['Details','Activity'].map(x=>btn(x,'watch631:'+x,x===orderPane631?'gold':'outline')).join('')+'</div>'+(orderPane631==='Details'?info:activity)+'</section>'
}
function orders(){
 const past=page==='History'||manager&&scope==='History',future=page==='Upcoming'||manager&&scope==='Upcoming'
 let html=manager?tabs(['Current','Upcoming','History'].map(x=>[x,x]),scope,'scope'):''
 if(future&&!nextDay())return html+empty('No more school days in this demo.')
 if(past)html+=tabs(['All','Completed','Cancelled','Uncollected'].map(x=>[x,x]),historyType,'hist')
 const list=orderList()
 const groups=future?['Scheduled']:[...(manager?['All']:[]),'In Queue','Preparing','Ready',...(stage==='Pending confirmation'||list.some(o=>o.status==='Dispatched')?['Pending confirmation']:[])]
 if(!past&&!groups.includes(stage))stage=groups[0]
 if(!manager&&term&&!past&&list.some(o=>groups.includes(status(o)))&&!list.some(o=>status(o)===stage))stage=status(list.find(o=>groups.includes(status(o))))
 const visible=past||stage==='All'||future?list:list.filter(o=>status(o)===stage)
 if(!past&&!future)html+=tabs(groups.map(k=>[k,k,k==='All'?list.length:list.filter(o=>status(o)===k).length]),stage,'stage')
 const dates=past?select('day',[['','All dates'],...[...new Set(s.orders.map(o=>o.day))].sort().reverse().map(x=>[x,date(x)])],day):future?days('day',day,allDays().slice(1)):''
 html+=filters(search(manager?'Search order, student or meal':'Search order or student'),rooms(),dates)
 if(room||term)html+=bar(btn('Clear filters','clear'))
 if(!manager&&!past&&!future){
 const notices=alerts().filter(o=>o.day===day&&(slot<0||slot===o.b))
 if(notices.length)html+=warn(btn(notices.length+' updates to review','go:'+(manager?'Requests':'Alerts')))
 html+='<div class="bulk">'+btn('Scan / ID','scan','minor')+btn('Print labels','labels','minor')+'<i></i>'+(visible.length&&stages.slice(0,2).includes(stage)?btn((stage==='In Queue'?'Start all':'Mark all ready')+' ('+visible.length+')','batch','minor'):'')+'</div>'
 }
 if(!visible.length)return html+empty('No matching orders. Try another stage, break or class.')
 const focus=visible.find(o=>o.id===selected)||visible[0];selected=focus.id
 return btn('← Back to orders','back','back')+html+'<div class="split"><div class="panel">'+visible.map(o=>btn('<span class="number">#'+o.id+'</span><span><strong>'+escape(person(o).name)+'</strong><small>'+escape(describe(o))+'</small><small>'+(past?date(o.day)+' · '+escape(o.status)+' · ':'')+(manager&&!past?escape(status(o)):past?'Break '+(o.b+1):'')+(manager&&problem630(o)?' · Needs review':o.issue?' · Issue reported':'')+'</small></span><i></i><span class="tag">'+escape(roomOf(o))+'</span><span class="slotTag">B'+(o.b+1)+'</span>'+icon(4),'pick:'+o.id,'row '+(o===focus?'selected':''))).join('')+'</div>'+(manager?watchOrder631(focus):ticket(focus))+'</div>'
}
function restriction(o){
 const items=lines(o).filter(l=>Ops.blocked?.(s,o.child,l.i)).map(name)
 return items.length?warn('<strong>Restricted item · Check before serving</strong> · '+escape(items.join(', '))):''
}
function ticket(o){
 const state=status(o),br=s.breaks[o.b],delivery=cls(o),can=o.day===s.day&&active(o)
 const action={'In Queue':'Start preparing',Preparing:'Mark ready',Ready:delivery?'Dispatch class':'Verify pickup','Pending confirmation':'Review class'}[state]
 return '<section class="ticket"><div class="line"><h2>#'+o.id+'</h2><i></i><span class="status s'+stages.indexOf(state)+'">'+escape(state)+'</span></div><div class="who"><strong>'+escape(person(o).name)+'</strong><p>'+escape(roomOf(o))+' · '+(delivery?'Class delivery':'Canteen pickup')+'</p><p>'+date(o.day)+' · '+br.name+' · '+br.service+'</p></div><div class="caption">ORDER ITEMS</div>'+lines(o).map(l=>'<div class="meal">'+photoTag(s.menu[l.i],l.i)+escape(name(l))+'<b>× '+l.q+'</b></div>').join('')+restriction(o)+(o.note?warn(escape(o.note)):'')+(o.issue?warn(escape(o.issue)+' · '+escape(o.verdict||o.caseStatus||'Open')):'')+(can&&action?btn(action,'advance:'+o.id,'gold'):'')+btn('Order details','info:'+o.id)+(printable(o)?'<label class="paperLine">Paper '+select('paperLabel',sizes,labelFormat)+'</label>'+btn('Print label','labels:'+o.id):'')+'</section>'
}
function info(o){
 pop('#'+o.id+' · '+escape(person(o).name),'<p>'+date(o.day)+' · '+escape(person(o).code)+' · '+escape(roomOf(o))+'</p><p>'+escape(describe(o))+'</p><p>'+escape(o.status)+' · '+money(o.total)+'</p>'+bar((['Reserved','Paid','Queued','Preparing','Ready'].includes(o.status)&&!o.refund&&(!manager||s.permissions.prepare&&!o.issue&&!o.closed)?btn('Cancel order','cancel:'+o.id,'outline danger'):'')+(!o.issue&&!o.refund&&o.status!=='Cancelled'&&(!manager||active(o)&&!problem630(o))?btn('Report issue','report:'+o.id):''))+box('Activity',s.log.filter(e=>e.id===o.id).reverse().map(e=>'<p>'+escape(e.at+' · '+e.kind)+'</p>').join('')||'No events yet'))
}
function transition(ids,target){
 assert(s.permissions.prepare,'Preparation is disabled.')
 commit(d=>{for(const id of ids){
 const o=d.orders.find(o=>o.id===id)
 assert(o.day===d.day&&status(o)===target,'Order status changed.')
 TDC.act(d,{type:target==='In Queue'?'prepare':'ready',id})
 log(d,o,target==='In Queue'?'Preparation started':'Ready for service')
 }},ids.length+' order(s) updated')
}
function classOrders(o,state){return s.orders.filter(r=>r.day===s.day&&r.b===o.b&&roomOf(o)===roomOf(r)&&status(r)===state)}
const outcome627={Returned:'Meal returned',Absent:'Student absent',Missing:'Missing meal',Incorrect:'Incorrect meal',Damaged:'Damaged meal'}
function bagRow627(o){
 return '<div class="package627"><b>'+escape(person(o).name)+' · #'+escape(o.id)+'</b><small>'+escape(describe(o))+'</small></div>'
}
function bagModal627(title,html){
 pop(title,'<div class="distribution627">'+html+'</div>')
 const close=$('[data-act="close"]')
 close.textContent='×';close.setAttribute('aria-label','Close')
 modal.scrollTop=0
}
function dispatch(o){
 const sent=o.status==='Dispatched',rows=classOrders(o,status(o))
 assert(cls(o)&&o.day===s.day&&rows.length&&(sent||status(o)==='Ready'),'This classroom is unavailable.')
 if(!sent&&s.orders.some(r=>r.day===s.day&&r.b===o.b&&roomOf(o)===roomOf(r)&&['In Queue','Preparing'].includes(status(r))))return pop('Classroom not ready','Finish preparing all orders for this class and break before dispatch.')
 const title='Grade '+escape(roomOf(o))+' · '+escape(s.breaks[o.b].name)
 const print=btn('Print Bag Label','bag624:'+o.id,'bagLink627')
 const orders=rows.map(r=>'<div class="order627">'+bagRow627(r)+restriction(r)+'</div>').join('')
 if(!sent)return bagModal627(title,'<div class="bagInfo627"><strong>'+rows.length+' ready for dispatch</strong><small>Includes the entire classroom for this break, regardless of filters.</small></div><div class="scroll627">'+orders+'</div>'+btn('Dispatch Classroom','dispatch:'+o.id,'gold')+print)
 const start=rows.map(r=>r.dispatchedAt).filter(Boolean).sort()[0]
 const marked=rows.filter(r=>r.exception&&r.exception!=='Delivered')
 bagModal627(title,'<div class="bagInfo627"><strong>'+rows.length+' dispatched'+(start?' at '+escape(start.slice(-5)):'')+'</strong><small>Confirm when the bag returns. Record only returned packages and known issues.</small></div>'+
 '<div><strong>Recorded exceptions · '+marked.length+'</strong>'+marked.map(r=>'<div class="order627"><div>'+bagRow627(r)+'<small class="reason627">'+escape(outcome627[r.exception]||r.exception)+'</small></div>'+btn('Remove','unmark627:'+r.id,'bagLink627')+'</div>').join('')+(marked.length?'<small role="status">Saved automatically</small>':'')+'</div>'+
 (marked.length<rows.length?btn('+ Record Returned Meal','return627:'+o.id):'')+
 '<details><summary>View Orders ('+rows.length+')</summary><div class="scroll627">'+orders+'</div></details>'+
 '<div class="bagCounts627"><span>Presumed distributed</span><b>'+(rows.length-marked.length)+' of '+rows.length+'</b></div>'+
 btn('Confirm Distribution','deliver:'+o.id,'gold')+print)
}
function findReturn627(o){
 const rows=classOrders(o,'Pending confirmation').filter(r=>!r.exception||r.exception==='Delivered')
 bagModal627('Record Returned Meal','<strong>Grade '+escape(roomOf(o))+' · '+escape(s.breaks[o.b].name)+'</strong>'+
 field('Package label or student',input('bagSearch627','','search','placeholder="Scan or enter order ID or student name" autocomplete="off"'))+
 '<div class="scroll627" id="bagMatches627" aria-live="polite"></div>'+
 field('Reason',select('bagReason627',Object.entries(outcome627),'Returned'))+
 '<button class="gold" id="bagRecord627" disabled>Record Exception</button>'+btn('Back','advance:'+o.id,'bagLink627'))
 const search=$('#bagSearch627'),matches=$('#bagMatches627'),save=$('#bagRecord627')
 let selected
 function show(){
   const value=search.value.trim().toLowerCase().replace(/^#/,'')
   const exact=rows.find(r=>r.id.toLowerCase()===value||r.id.toLowerCase().replace(/^t/,'')===value)
   const found=exact?[exact]:rows.filter(r=>[person(r).name,r.id].some(x=>x.toLowerCase().includes(value)))
   selected=exact
   save.disabled=!selected
   matches.innerHTML=found.map(r=>'<button type="button" aria-pressed="'+(r===selected)+'">'+bagRow627(r)+'</button>').join('')||'<small>No unreported order found in this bag.</small>'
   matches.querySelectorAll('button').forEach((node,i)=>node.onclick=()=>{
     matches.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',String(x===node)))
     selected=found[i];save.disabled=false
   })
 }
 search.oninput=show;search.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();show()}}
 save.onclick=()=>{try{if(selected)mark627(selected,$v('bagReason627'))}catch(e){fail(e)}}
 show();search.focus()
}
function mark627(o,reason){
 assert(s.permissions.collect&&cls(o)&&o.day===s.day&&o.status==='Dispatched','This bag is unavailable.')
 assert(!reason||Object.hasOwn(outcome627,reason),'Invalid exception.')
 commit(d=>{
   const r=d.orders.find(r=>r.id===o.id)
   if(reason)r.exception=reason
   else delete r.exception
   log(d,r,reason?'Pending · '+reason:'Exception removed')
 },'Classroom review saved')
 dispatch(current(o.id))
}
function distribute(o,cmd){
 assert(s.permissions.collect&&cls(o)&&o.day===s.day,'Check distribution permissions.')
 assert(cmd==='dispatch'?status(o)==='Ready':o.status==='Dispatched','This bag was already updated.')
 const rows=classOrders(o,status(o)),exceptions={}
 if(cmd==='deliver')for(const r of rows)exceptions[r.id]=r.exception||'Delivered'
 commit(d=>{
 Object.assign(d,Ops.apply(d,{type:cmd,room:roomOf(o),b:o.b,exceptions}))
 for(const item of rows){
 const r=d.orders.find(x=>x.id===item.id)
 r.room=roomOf(item)
 if(cmd==='deliver'){r.fulfilment=r.status;delete r.exception}
 log(d,r,r.status==='Delivered'?'Bulk confirmation · presumed distributed':r.status)
 }
 },cmd==='deliver'?'Distribution confirmed':'Class dispatched')
 if(!embedded&&cmd==='dispatch'){stage='Pending confirmation';render()}
}
function scan(){
 const id=$v('scan').toLowerCase().replace(/^#/,'')
 assert(id,'Enter a code.')
 const list=s.orders.filter(o=>o.day===s.day&&(slot<0||slot===o.b)&&[o.id,person(o).code].some(x=>x.toLowerCase()===id))
 $('#found').innerHTML=list.map(o=>bar(btn('#'+o.id+' · '+escape(person(o).name)+' · Break '+(o.b+1)+' · '+status(o),'locate:'+o.id))).join('')||warn('No order in this break.')
}
function verify(o){
 assert(s.permissions.collect&&!cls(o)&&status(o)==='Ready'&&o.day===s.day,'Pickup is unavailable.')
 pop('Verify pickup · #'+o.id,'<h3>'+escape(person(o).name)+' · '+escape(roomOf(o))+'</h3><p>'+escape(describe(o))+'</p>'+restriction(o)+field('Scan or enter student ID',input('code'))+btn('Confirm physical handover','collect:'+o.id,'gold'))
 $('#code').focus()
}
function makeCase(o,cancel){
 pop((cancel?'Cancel':'Report')+' · #'+o.id,(cancel?warn(o.status==='Reserved'?'Release the unpaid reservation.':'Stop fulfilment and send for refund review. No funds will move yet.'):'')+field('Reason',select('reason',cancel?['Out of stock','Kitchen closed','School instruction','Other']:['Missing','Incorrect','Damaged','Uncollected','Other']))+field('Details','<textarea id="note"></textarea>')+btn('Confirm','case:'+o.id+':'+(cancel?'cancel':'issue'),'gold'))
}
function requests(){
 const cases=cmReview?issues630().filter(o=>matches(o)&&(cmReview!=='today'||o.day===s.day)):s.orders.filter(o=>o.issue||o.kitchenChange||o.newOrder||o.cancelReason||o.status==='Cancelled').filter(o=>matches(o)).reverse()
 const visible=cases.filter(o=>cmReview||showAll||alerts().includes(o))
 return filters(search('Order, student or meal'),rooms(),cmReview?btn('All requests','reset630'):btn(showAll?'Open only':'Include history','allCases'))+visible.map(o=>box('#'+o.id+' · '+escape(person(o).name),'<p>'+date(o.day)+' · '+escape(roomOf(o))+' · '+escape(describe(o))+'</p>'+warn(escape([o.issue,o.cancelReason,o.kitchenChange&&!o.acknowledged?o.kitchenChange:'',o.newOrder&&!o.seen?'New order':''].filter(Boolean).join(' · ')||status(o)))+'<p>'+escape(o.verdict||o.caseStatus||'Open')+'</p>'+(o.notes||[]).map(n=>'<p>'+escape(n)+'</p>').join('')+bar(btn('View','info:'+o.id)+btn('Acknowledge','ack:'+o.id)+(o.issue&&!o.closed&&!o.verdict?btn('Record outcome','outcome:'+o.id,'gold'):'')))).join('')+(visible.length?'':empty('No matching requests.'))+(cmReview?(cmReview==='all'?box('Stock shortages',stocks630().filter(x=>x.left<0||x.off).map(x=>item630(x.m.name,'Break '+(x.b+1),'meal630:'+x.i+':'+x.b,stockText(x))).join('')||'No shortages'):''):box('Stock alerts',low().filter(x=>slot<0||slot===x.b).map(({m,b,left})=>'<p>'+escape(m.name)+' · Break '+(b+1)+' · '+left+' left</p>').join('')||'Stock levels are above thresholds.'))
}
let showAll=false
function outcome(o){
 const options=manager?['Investigating','Escalate to school','Request refund review','Replaced','Resolved']:['Kitchen checked','Replacement prepared','Manager review']
 pop('Record outcome · #'+o.id,field('Action',select('result',options))+field('Internal note','<textarea id="note"></textarea>')+btn('Save outcome','saveOutcome:'+o.id,'gold'))
}
let range='Day',group='Food item',format=localStorage.paper6||'A4',printRows=[],reportHtml='',reportRows=[],caption='',labels=[],labelFormat=localStorage.label6||'60 × 40 mm',printPlan=[]
const papers=['A4','A5','Letter','58 mm','80 mm'],sizes=['50 × 30 mm','60 × 40 mm','80 × 50 mm','58 mm','80 mm','Custom']
const totals=rows=>{
 const by=new Map()
 for(const o of rows)for(const l of lines(o))by.set(name(l),(by.get(name(l))||0)+l.q)
 return [...by].sort((a,b)=>b[1]-a[1])
}
const week=d=>Ops.schoolDays.filter(x=>Math.floor(Ops.schoolDays.indexOf(x)/5)===Math.floor(Ops.schoolDays.indexOf(d)/5))
function prep(){
 const dates=range==='Week'?week(day):[day]
 const rows=s.orders.filter(o=>dates.includes(o.day)&&active(o)&&matches(o))
 printRows=rows
 const count=totals(rows).reduce((a,x)=>a+x[1],0)
 const preliminary=dates.some(d=>s.breaks.some((_,b)=>(slot<0||b===slot)&&Ops.open(s,d,b)))
 caption=(preliminary?'Preliminary':'Final')+' · '+date(dates[0])+(dates.length>1?' – '+date(dates.at(-1)):'')+' · '+(slot<0?'All Breaks':s.breaks[slot].name)+' · '+(room||'All classes')+' · '+rows.length+' orders · '+count+' items'+(term?' · Filtered':'')
 let t=''
 if(group==='Individual order'){
 reportRows=[['Date','Order','Student / ID','Class','Break','Meals','Status'],...rows.map(o=>[date(o.day),o.id,person(o).name+' · '+person(o).code,roomOf(o),o.b+1,describe(o)+(o.note?' · '+o.note:''),status(o)])]
 t=table(reportRows[0],reportRows.slice(1).map(r=>r.map(escape)))
 }else{
 const cols=['Date','Class','Meal','B1','B2','Total']
 reportRows=[cols]
 for(const d of dates)for(const c of group==='Classroom'?s.classes:[room||'All']){
 const a=rows.filter(o=>o.day===d&&(group!=='Classroom'||roomOf(o)===c))
 if(!a.length)continue
 const parts=s.breaks.map((_,b)=>new Map(totals(a.filter(o=>o.b===b))))
 const groupRows=totals(a).map(([n,q])=>[n,...parts.map(m=>m.get(n)||0),q])
 reportRows.push(...groupRows.map(r=>[date(d),c,...r]))
 t+='<h3>'+date(d)+' · '+escape(c)+'</h3>'+table(cols.slice(2),groupRows.map(r=>r.map(escape)))
 }
 }
 reportHtml=t
 return filters(days('day',day),select('range',['Day','Week'],range),rooms(),search('Meal, class or order'))+tabs(['Food item','Classroom','Individual order'].map(v=>[v,v]),group,'group')+warn(caption)+bar(select('paper',papers,format)+btn('Print','print','gold')+btn('CSV','csv')+btn('Meal labels','labels')+btn(document.body.classList.contains('full')?'Exit full screen':'Full screen','full'))+box('Preparation quantities',t||'No orders for these filters.')
}
function csv(){
 const cell=v=>{const t=String(v??'');return '"'+(/^[=+@-]/.test(t)?"'":'')+t.replaceAll('"','""')+'"'}
 const a=document.createElement('a');a.download='TDC-'+page+'-'+day+'.csv';a.href=URL.createObjectURL(new Blob(['\ufeff'+reportRows.map(r=>r.map(cell).join(',')).join('\r\n')],{type:'text/csv'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)
}
function preview(html,css,after,rollWidth){
 const frame=document.createElement('iframe')
 frame.setAttribute('aria-hidden','true');frame.tabIndex=-1
 frame.style.cssText='position:fixed;left:-200vw;top:0;width:900px;height:1000px;border:0;pointer-events:none'
 document.body.append(frame)
 const win=frame.contentWindow
 win.document.title='TDC · Print preview'
 win.document.head.innerHTML='<meta name="viewport" content="width=device-width,initial-scale=1"><style>*{box-sizing:border-box}body{margin:0;font:11pt/1.3 Arial;color:#181818}table{border-collapse:collapse;width:100%;table-layout:fixed}th,td{border-bottom:1px solid #aaa;text-align:left;overflow-wrap:anywhere;padding:5px}article,tr{break-inside:avoid}h3{break-after:avoid}summary{font-weight:bold}aside{padding:12px;background:#fff3cb}button{padding:11px;margin:6px;font-weight:bold}@media print{aside{display:none}}'+css+'</style>'
 win.document.body.innerHTML=html
 const labels=Array.from(win.document.querySelectorAll('article'))
 if(rollWidth){
  const height=Math.ceil(Math.max(...labels.map(el=>el.scrollHeight))*25.4/96)+3
  const style=win.document.createElement('style')
  style.textContent='@page{size:'+rollWidth+'mm '+height+'mm;margin:0}article{margin:0 auto}'
  win.document.head.append(style)
 }
 for(const label of rollWidth?[]:labels){
  let size=parseFloat(win.getComputedStyle(label).fontSize)
  const tooTall=()=>Array.from(label.children).reduce((n,x)=>n+x.getBoundingClientRect().height,0)>label.clientHeight-12
  while(tooTall()&&size>8){size=Math.max(8,size-.5);label.style.fontSize=size+'px'}
  if(tooTall()){
   frame.remove();throw Error('A label is too long. Choose a larger size to print.')
  }
 }
 const origin=document.activeElement
 win.onafterprint=()=>setTimeout(()=>{
  frame.remove();origin?.focus({preventScroll:true})
  if(after&&confirm('Did the labels print successfully? Select Cancel to leave print history unchanged.')){try{after()}catch(e){fail(e)}}
 },0)
 try{win.print()}catch(e){frame.remove();throw e}
}
function reportPrint(){
 assert(reportRows.length>1,'No rows to print.')
 const roll=format.endsWith('mm')
 preview('<h2>'+escape(s.school)+'</h2><h3>'+escape(caption)+'</h3>'+reportHtml,'@page{size:'+(roll?'auto':format)+';margin:'+(roll?'2mm':'10mm')+'}'+(roll?'body{width:'+(format==='58 mm'?49:71)+'mm;font-size:10pt}table,tbody,tr,td{display:block;width:100%}thead{display:none}td{border:0;padding:1px}td:before{content:attr(data-title) " · ";font-weight:bold}tr{padding:6px 0;border-bottom:1px dashed}':''))
}
const printable=o=>active(o)&&!historic(o)
const hasLabel=o=>!!o.printed?.some(v=>v.key===labelKey(o))
const labelKey=o=>JSON.stringify([o.day,o.b,o.child,roomOf(o),describe(o),o.note,cls(o)])
function labelDialog(o){
 labels=(o?[o]:page==='Prep list'?printRows:page==='Overview'?orderList():page==='Dashboard'?s.orders.filter(o=>o.day===s.day&&(slot<0||slot===o.b)):orderList().filter(x=>status(x)===stage)).filter(printable).sort((a,b)=>a.day.localeCompare(b.day)||a.b-b.b||roomOf(a).localeCompare(roomOf(b))||a.id.localeCompare(b.id))
 assert(labels.length,'No active orders to label.')
 const grade=[...new Set(labels.map(o=>roomOf(o).replace(/\D/g,'')))]
 pop('Print Order Labels',field('Format',select('labelFormat',sizes,labelFormat))+'<div id="dimensions" class="grid">'+field('Width in mm',input('width',localStorage.kWidth||60,'number'))+field('Height in mm',input('height',localStorage.kHeight||40,'number'))+'</div>'+field('Grade',select('grade',[['','All grades'],...grade],''))+field('Classroom',select('labelRoom',[['','All Classrooms'],...new Set(labels.map(roomOf))],''))+field('Break',slots('labelSlot',o?o.b:slot))+field('Selection',select('which',['All matching','Unprinted only','Reprints only'],o?'All matching':'Unprinted only'))+'<div id="labelCount"></div>'+bar(btn('Print Labels','preview','gold')+btn('Print history','printLog')))
 modal.onchange=labelCount;labelCount()
}
function labelCount(){
 if(!$('#labelCount'))return
 $('#dimensions').style.display=$v('labelFormat')==='Custom'?'grid':'none'
 const grade=$v('grade'),room=$v('labelRoom'),b=+$v('labelSlot'),which=$v('which')
 printPlan=labels.filter(o=>(!grade||roomOf(o).replace(/\D/g,'')===grade)&&(!room||roomOf(o)===room)&&(b<0||b===o.b)&&(which==='All matching'||hasLabel(o)===(which==='Reprints only')))
 $('#labelCount').textContent=printPlan.length+' orders · '+printPlan.filter(hasLabel).length+' already printed'
}
// Code 39. Ten narrow modules of quiet space on both sides.
function barcode(value){
 const alphabet='0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ-. $/+%*'
 const masks=[0x034,0x121,0x061,0x160,0x031,0x130,0x070,0x025,0x124,0x064,0x109,0x049,0x148,0x019,0x118,0x058,0x00d,0x10c,0x04c,0x01c,0x103,0x043,0x142,0x013,0x112,0x052,0x007,0x106,0x046,0x016,0x181,0x0c1,0x1c0,0x091,0x190,0x0d0,0x085,0x184,0x0c4,0x0a8,0x0a2,0x08a,0x02a,0x094]
 let x=10,path=''
 for(const ch of '*'+value+'*'){
  const mask=masks[alphabet.indexOf(ch)]
  if(!mask)return ''
  for(let i=0;i<9;i++){
   const w=mask&(256>>i)?3:1
   if(i%2===0)path+='M'+x+' 0h'+w+'v10h-'+w+'z'
   x+=w
  }
  x++
 }
 return '<svg viewBox="0 0 '+(x+9)+' 10" preserveAspectRatio="none"><path d="'+path+'"/></svg>'
}
function printLabels(bag){
 if(!bag)labelCount();const rows=bag||printPlan.slice(),copies=1
 assert(rows.length,'Select at least one order.')
 labelFormat=$v('labelFormat');if(!embedded)localStorage.label6=labelFormat
 const roll=['58 mm','80 mm'].includes(labelFormat)
 const [w,h]=labelFormat==='Custom'?[+$v('width'),+$v('height')]:labelFormat.match(/\d+/g).map(Number)
 assert(w>=40&&w<=210&&(roll||h>=28&&h<=297),'Choose 40–210 mm wide and 28–297 mm high.')
 const first=rows[0]
 const html=bag?'<article><b>TDC · Classroom Delivery</b><strong>Grade '+escape(roomOf(first))+'</strong><div>'+date(first.day)+' · '+escape(s.breaks[first.b].name)+'</div><strong>'+bag.length+' orders</strong></article>':rows.map(o=>'<article><b>TDC · #'+o.id+' · Break '+(o.b+1)+'</b><strong>'+escape(person(o).name)+' · '+escape(roomOf(o))+'</strong><div>'+escape(person(o).code)+' · '+date(o.day)+'</div><div>'+escape(describe(o))+'</div><b>'+(cls(o)?'Class delivery':'Pickup')+'</b>'+barcode(o.id)+'</article>').join('')
 const version=raw
 preview(html,'@page{size:'+(roll?'auto':w+'mm '+h+'mm')+';margin:0}article{width:'+(roll?w-8:w)+'mm;'+(roll?'':'height:'+h+'mm;')+'padding:1.6mm;display:flex;flex-direction:column;justify-content:center;font-size:'+(roll?10:h<=32?7.4:h<=45?9:11)+'pt;line-height:1.16;overflow-wrap:anywhere}article>*{flex-shrink:0}article svg{height:5mm;width:100%;max-width:65mm;margin:0 auto}strong{font-size:1.12em}article+article{break-before:page}@media screen{article{outline:1px dashed #999;margin:8px}}',()=>{
 assert(version===raw,'Orders changed. Check history before reprinting.')
 if(bag)return commit(d=>log(d,first,'Classroom bag label · '+roomOf(first)+' · '+bag.length+' orders'),'Bag label printed')
 commit(d=>{for(const item of rows){const o=d.orders.find(r=>r.id===item.id);o.printed??=[];o.printed.push({key:labelKey(item),at:stamp(),by:actor().code,copies,format:labelFormat});log(d,o,'Printed '+copies+' · '+labelFormat)}},'Print history saved')
 },roll?w:0)
}
function printLog(){pop('Print history',!labels.some(o=>o.printed?.length)?empty('No labels have been printed yet.'):table(['Order','When','Staff','Labels'],labels.flatMap(o=>(o.printed||[]).map(r=>[o.id,r.at,escape(r.by),r.copies+' × '+escape(r.format)])))+(embedded?'' : bar(btn('Back','labels'))))}

let stockFilter='All items',stockSlot=slot>=0?slot:0
const categories=['Bakery','Burgers','Beverages','Chicken','Pizza','Other']
const category=m=>m.category||categories[/burger/i.test(m.name)?1:/juice|milk|water/i.test(m.name)?2:/pizza/i.test(m.name)?4:/chicken/i.test(m.name)?3:/croissant|sandwich|wrap|bread|pancake/i.test(m.name)?0:5]
let layout632=localStorage.menuLayout632||'Grid',state632='All meals',cat632='',editing632=null,dirty632=false,removed632=false
const drafts632=new Map()
const cats632=()=>s.categories632||[...new Set(categories.concat(s.menu.map(category)))]
const controls632=(names,value,key)=>names.map((v,i)=>btn(escape(v),key+':'+i,v===value?'gold':'outline')).join('')
const count632=(label,n,key)=>btn('<small>'+label+'</small><strong>'+n+'</strong>',key,'metric632')
const affected632=i=>s.orders.filter(o=>o.day>=s.day&&active(o)&&!historic(o)&&lines(o).some(l=>l.i===+i)).length
const states632=['All meals','Active','Suspended']
function availability632(i,d){
 return [0,1].map(b=>'<p>Break '+(b+1)+' · '+(TDC.offered(s,d,b,+i)?Math.max(0,Ops.left(s,d,b,+i))+' left':'Unavailable')+'</p>').join('')
}
function menu(){
 const paused=s.menu.filter(m=>m.paused).length
 const cards=s.menu.map((m,i)=>{
 if(!match(m.name,category(m))||cat632&&category(m)!==cat632||state632==='Active'&&m.paused||state632==='Suspended'&&!m.paused)return ''
 return '<article><div class="product632">'+(photoTag(m,i)||'<span class="fallback632">'+icon(7)+'</span>')+'<div><small>'+escape(category(m))+'</small><h3>'+escape(m.name)+'</h3><b>'+money(m.price)+'</b></div></div><div class="meta632"><span class="tag632 '+(m.paused?'off':'')+'">'+(m.paused?'Suspended':'Active')+'</span> '+(m.slots||[0,1]).map(x=>'Break '+(x+1)).join(' · ')+'<p>'+(m.days||[1,2,3,4,5]).map(x=>['','Mon','Tue','Wed','Thu','Fri'][x]).join(' · ')+'</p></div><div class="actions632">'+btn('Edit meal','editMeal:'+i)+btn('View','view632:'+i)+btn('Price','price632:'+i)+btn(m.paused?'Reactivate':'Suspend','pause:'+i)+'</div></article>'
 }).join('')
 return '<div class="work632"><div class="metrics632">'+states632.map((n,i)=>count632(n,[s.menu.length,s.menu.length-paused,paused][i],'state632:'+i)).join('')+'</div>'+filters(search('Search meals or categories'),select('cat632',[['','All categories'],...cats632()],cat632),select('state632',states632,state632),btn('Categories','cats632'),controls632(['Grid','List'],layout632,'layout632'))+'<div class="products632 '+layout632+'">'+(cards||empty('No matching meals.'))+'</div></div>'
}
function manage632(){
 pop('Manage categories',cats632().map((c,i)=>{
 const n=s.menu.filter(m=>category(m)===c).length
 return '<div class="actions632">'+input('rename632'+i,c,'text','aria-label="Category '+(i+1)+'" maxlength="36"')+btn('Rename','rename632:'+i)+(n?'<small>'+n+' meals</small>':btn('Delete','delete632:'+i))+'</div>'
 }).join('')+field('New category',input('add632','','text','maxlength="36"'))+btn('Add category','rename632:new','gold'))
}
const nutrients632=['Energy (kcal)','Protein (g)','Carbohydrates (g)','Fat (g)']
const declarations632=['Not yet verified','Declared allergens','No listed allergens declared by provider']
const price632=()=>{const v=$v('price'),n=Math.round(Number(v)*100);assert(/^\d+(\.\d{1,2})?$/.test(v)&&Number.isSafeInteger(n)&&n>0,'Enter a positive AED price with up to two decimal places.');return n}
function mealForm(i){
 const m=s.menu[i]||{},n=affected632(i)
 $('.add632')?.remove();editing632=i;dirty632=removed632=false
 $('.intro h1').textContent=m.name?'Edit Meal':'Add New Meal'
 $('#view').innerHTML='<div class="work632">'+bar(btn('← Menu Management','exit632'))+(n?warn(n+' active orders retain their original name and price. Review availability and food information before saving.'):'')+
 '<div class="editor632"><div class="sheet">'+bar(['Meal details','Food information','Availability'].map((t,k)=>btn(t,'tab632:'+k,k?'outline':'gold')).join(''))+
 '<section>'+field('Meal name',input('product',m.name,'text','maxlength="65"'))+'<div class="pair632">'+field('Price (AED)',input('price',m.price?m.price/100:'','number','step=".01" min=".01"'))+field('Category',select('category',cats632(),m.name?category(m):cats632()[0]))+'</div>'+field('Description',input('description',m.description,'text','maxlength="240"'))+field('Upload or replace image · JPEG or PNG',input('photo','','file','accept="image/jpeg,image/png"'))+btn('Remove image','remove632')+bar(btn('Continue →','tab632:1'))+'</section>'+
 '<section hidden>'+field('Ingredients',input('ingredients',m.ingredients))+field('Allergen declaration',select('declaration',declarations632,m.declaration))+
 '<div id="known632">'+checks('allergy',['Wheat','Milk','Eggs','Peanuts','Tree nuts','Soy','Sesame','Fish','Crustaceans','Mustard'].map((x,j)=>[j,x]),m.allergy||[])+field('Additional or previous declaration',input('other632',m.other632??m.allergens))+'</div>'+field('Cross-contact information',input('contact632',m.contact632))+
 '<h3>Nutrition</h3>'+field('Values supplied by provider',select('basis',['Per portion','Per 100 g'],m.basis))+'<div class="pair632">'+nutrients632.map((v,j)=>field(v,input('nut'+j,m.values632?.[j],'number','min="0" step="any" placeholder="Not provided"'))).join('')+'</div>'+field('Additional nutrition information',input('notes632',m.notes632??m.nutrition))+bar(btn('Continue →','tab632:2'))+'</section>'+
 '<section hidden><h3>School days</h3>'+checks('days',[[1,'Mon'],[2,'Tue'],[3,'Wed'],[4,'Thu'],[5,'Fri']],m.days)+'<h3>Breaks</h3>'+checks('slots',[[0,'Break 1'],[1,'Break 2']],m.slots)+'<div class="pair632">'+field('From',input('from',m.from,'date'))+field('Until',input('until',m.until,'date'))+'</div><p>Set daily quantities in Stock & Availability.</p></section>'+
 '<div class="actions632">'+btn('Cancel','exit632')+btn(m.name?'Save changes':'Create meal','saveMeal:'+i,'gold')+'</div></div><div class="sheet preview632"><h3>Family menu preview</h3><div class="product632"><img class="thumb" id="image632" alt=""><div id="summary632"></div></div><p id="desc632"></p><small id="schedule632"></small></div></div></div>'
 const src=photo(m,i);if(src)$('#image632').src=src
 $('#image632').hidden=!src
 $('#view').oninput=e=>{
 dirty632=true
 if(e.target.id==='photo'&&e.target.files.length){if($('#image632').src.startsWith('blob:'))URL.revokeObjectURL($('#image632').src);$('#image632').src=URL.createObjectURL(e.target.files[0]);$('#image632').hidden=false;removed632=false}
 preview632()
 }
 preview632();scrollTo(0,0)
}
function preview632(){
 $('#known632').hidden=$('#declaration').selectedIndex!==1&&!$v('other632')&&!$('#known632 input:checked')
 $('#summary632').innerHTML='<b>'+escape($v('product')||'Meal name')+'</b><p>'+escape($v('category'))+'</p>'+money(Math.round(100*+$v('price')))
 $('#desc632').textContent=$v('description')
 $('#schedule632').textContent=$$('#view input:checked').filter(el=>el.name!=='allergy').map(el=>el.parentNode.textContent.trim()).join(' · ')
}
function leave632(){
 if((dirty632||drafts632.size)&&!confirm('Discard unsaved changes?'))return false
 editing632=null;dirty632=false;drafts632.clear();return true
}
window.addEventListener('beforeunload',e=>{if(dirty632||drafts632.size){e.preventDefault();e.returnValue=''}})
function checks(key,labels,values){
 return bar(labels.map(([n,label])=>'<label><input type="checkbox" name="'+key+'" value="'+n+'" '+(!values||values.includes(n)?'checked':'')+'>'+label+'</label>').join(''))
}
async function saveMeal(i){
 requireRole();assert(s.permissions.stock,'Menu changes disabled.')
 const m={...s.menu[i],price:price632(),name:$v('product')}
 assert(m.name&&!/[<>]/.test(m.name),'Enter a valid meal name.')
 for(const k of ['category','description','ingredients','from','until','other632','contact632','notes632','basis','declaration'])m[k]=$v(k)
 m.allergy=$$('input[name=allergy]:checked').map(x=>+x.value)
 const names=$$('input[name=allergy]:checked').map(x=>x.parentNode.textContent.trim()).concat(m.other632).filter(Boolean)
 assert(m.declaration!==declarations632[1]||names.length,'Declare at least one allergen.')
 assert(m.declaration!==declarations632[2]||!names.length,'Clear previous declarations or choose declared allergens.')
 m.allergens=[m.declaration===declarations632[1]?'Contains':m.declaration,...names,m.contact632&&'Cross-contact: '+m.contact632].filter(Boolean).join(' · ')
 m.values632=nutrients632.map((_,j)=>{const v=$v('nut'+j);assert(+v>=0&&Number.isFinite(+v),'Check nutritional values.');return v})
 m.nutrition=[m.values632.some(Boolean)?m.basis:'',...m.values632.map((v,j)=>v&&nutrients632[j]+': '+v),m.notes632].filter(Boolean).join(' · ')
 if(removed632){m.photo='';m.noImage=true}
 assert(!m.from||!m.until||m.from<=m.until,'End date precedes start.')
 for(const k of ['days','slots']){m[k]=$$('input[name='+k+']:checked').map(x=>+x.value);assert(m[k].length,'Choose days and breaks.')}
 const file=$('#photo').files[0]
 if(file){
 assert(["image/png","image/jpeg"].includes(file.type),"Use JPEG or PNG.");m.noImage=false
 const version=raw,image=await createImageBitmap(file),c=document.createElement('canvas')
 assert(editing632===i&&version===raw,'The editor changed. Please retry.');c.width=320;c.height=Math.min(400,Math.round(image.height*320/image.width));c.getContext('2d').drawImage(image,0,0,c.width,c.height)
 m.photo=c.toDataURL('image/jpeg',.76)
 }
 commit(d=>{
 if(i==='new'){m.baseline632=0;d.menu.push(m);d.stock.forEach(row=>row.push(0))}
 else{
 priceChange632(d,i,m.price)
 d.menu[i]=m
 }
 },i==='new'?'Added · allocate stock to enable ordering':'Menu saved')
}
function stockData632(){
 return s.menu.map((m,i)=>{
 const n=drafts632.get(i)??Ops.stock(s,day,stockSlot,i),used=Ops.committed(s,day,stockSlot,i),left=n-used,off=!TDC.offered(s,day,stockSlot,i)
 const status=n===''||!Number.isInteger(+n)||+n<0||+n>999?'Invalid':left<0?'Shortage':off?'Suspended':!left?'Sold out':left<=(m.threshold??3)?'Running low':'Available'
 return {m,i,n,used,left,status,off}
 })
}
function stock(){
 const data=stockData632()
 const rows=data.filter(x=>match(x.m.name)&&(!stockFilter||stockFilter==='All items'||stockFilter===x.status||stockFilter==='Low / sold out'&&!x.off&&x.left<=(x.m.threshold??3))).map(({m,i,n,used})=>[
 '<b>'+escape(m.name)+'</b>',input('qty'+i,n,'number','min="0" max="999" aria-label="Allocation '+i+'" data-stock="'+i+'"'),used,'<b id="left632'+i+'"></b>','<span id="status632'+i+'"></span>',btn('Configure','config632:'+i)])
 return '<div class="work632"><div class="metrics632" id="totals632"></div>'+filters(days('day',day),select('stockSlot',[[0,'Break 1'],[1,'Break 2']],stockSlot),search('Search stock'),select('stockFilter',['All items','Available','Running low','Sold out','Shortage','Low / sold out','Suspended'],stockFilter))+
 '<div class="actions632 save632"><strong id="pending632"></strong>'+btn('Reset','reset632')+btn('Copy day / week','copyStock')+btn('Save allocations','saveStock','gold')+'</div>'+box('Meal allocations',rows.length?table(['Meal','Allocated','Committed','Left','Status','Settings'],rows):empty('No matching meals.'))+'</div>'
}
function totals632(){
 const data=stockData632(),count=t=>data.filter(x=>x.status===t).length
 $('#totals632').innerHTML=['Allocated portions','Committed portions','Running low','Sold out'].map((label,i)=>count632(label,[data.reduce((a,x)=>a+(x.status==='Invalid'?0:+x.n),0),data.reduce((a,x)=>a+x.used,0),count(label),count(label)][i],'total632:'+i)).join('')
 $('#pending632').textContent=drafts632.size+' modified'+(count('Shortage')?' · '+count('Shortage')+' shortage(s)':'')+(count('Invalid')?' · Check quantities':'')
 for(const {i,left,status,off} of data){
 const tag=$('#status632'+i);if(!tag)continue
 $('#left632'+i).textContent=off||status==='Invalid'?0:Math.max(0,left)
 tag.textContent=status+(status==='Shortage'?' · '+(-left)+' short':'')
 tag.className='tag632 '+(status==='Available'?'':status==='Running low'?'low':'off')
 }
}
function priceChange632(d,i,price){
 for(const o of d.orders)for(const l of o.lines)if(l.i===+i){l.price??=d.menu[i].price;l.name??=d.menu[i].name}
 d.menu[i].price=price
}
function allocate(changes){
 requireRole();assert(s.permissions.stock,'Stock changes disabled.')
 commit(d=>{for(const [date,b,i,n] of changes){
 assert(date>=s.day&&Number.isInteger(n)&&n>=0&&n<=999&&n>=Ops.committed(s,date,b,i),'Check '+s.menu[i].name+' on '+date+'. Allocation must be 0–999 and cover all commitments.')
 if(date===d.day)d.stock[b][i]=n;else d.alloc[date+'-'+b+'-'+i]=n
 }},changes.length+' allocations saved')
}
function staff(){
 return bar(btn('Add kitchen staff','staff:new','gold')+btn('Request manager','requestManager'))+box('Canteen team',table(['Staff','Role','Status','Actions'],s.staff.flatMap((v,i)=>v.role==='Kitchen Staff'||v.role==='Canteen Manager'?[[escape(v.name)+' · '+escape(v.code),v.role,v.disabled?'Inactive':'Active',v.role==='Kitchen Staff'?bar(btn('Edit','staff:'+i)+btn(v.disabled?'Activate':'Deactivate','toggle:'+i)):'School managed']]:[])))+box('Manager requests',(s.managerRequests||[]).map(r=>'<p>'+escape(r.name)+' · '+(r.decision||'Pending school approval')+'</p>').join('')||'No pending requests')+box('Recent activity',s.audit.slice(-25).reverse().map(x=>'<p>'+escape(x)+'</p>').join('')||'No activity yet')
}
function reports(){
 const dates=range==='Week'?week(day):[day]
 const rows=s.orders.filter(o=>dates.includes(o.day)&&matches(o))
 const done=rows.filter(o=>['Delivered','Collected'].includes(o.fulfilment||o.status))
 const exceptions=rows.filter(o=>o.issue||['Absent','Missing','Review'].includes(o.status))
 caption='Operations · '+date(dates[0])+(dates.length>1?' – '+date(dates.at(-1)):'')+' · '+rows.length+' orders · '+done.length+' fulfilled'
 reportRows=[['Date','Break','Class','Order','Meals','Status','Issue'],...rows.map(o=>[date(o.day),o.b+1,roomOf(o),o.id,describe(o),status(o),o.issue||''])]
 const report=box('Orders by class',table(['Class','B1','B2','Completed'],s.classes.map(r=>{const a=rows.filter(o=>roomOf(o)===r);return [escape(r),a.filter(o=>o.b===0).length,a.filter(o=>o.b===1).length,a.filter(o=>done.includes(o)).length]})))+box('Meal demand',table(['Meal','Units'],totals(rows.filter(active)).map(([n,v])=>[escape(n),v])))+box('Exceptions',table(['Order','Outcome'],exceptions.map(o=>[o.id,escape(o.issue||o.status)])))
 reportHtml=report
 return filters(days('day',day,Ops.schoolDays),select('range',['Day','Week'],range),rooms(),select('paper',papers,format),btn('Print','print'),btn('CSV','csv'))+warn(caption+' · '+rows.filter(o=>o.cancelReason||['Cancelled','Refunded'].includes(o.status)).length+' cancellations / refunds · '+rows.filter(o=>historic(o)==='Uncollected').length+' uncollected · '+exceptions.length+' issues')+'<div class="grid">'+report+'</div>'
}
function settings(){
 return box('Preferences',(manager?'<label><input type="checkbox" id="badge630" '+(localStorage['cm630badge:'+actor().code]==='off'?'':'checked')+'> Kitchen notification badge</label>':'')+field('Default print size',select('paper',papers,format))+field('Operator',select('operator',s.staff.filter(v=>v.role===role&&!v.disabled).map(v=>[v.code,v.name]),actor().code))+btn('Apply operator','operator'))+box('School service',s.breaks.map((br,b)=>'<p>'+br.name+' · Order by '+br.cut+' · Serve '+br.service+' · '+(s.delivery[s.day+'-'+b]?'Classroom delivery':'Fast Lane pickup')+'</p>').join('')+'<p>Distribution is managed by the school.</p>')+bar(btn('Print history','printLog')+'<a href="demo.html">Switch dashboard</a>')
}
async function act(action){
 const [cmd,id,extra]=action.split(':'),o=current(id)
 if(['editMeal','saveMeal','pause','staff','toggle','requestManager','addManager','saveStaff','copyStock','copy','saveStock'].includes(cmd))requireRole()
 if(page==='Dashboard'&&cmd==='up630')cmSlot=slot
 if(cmd==='go'&&id!=='More'&&manager&&!leave632())return
 if(['rename632','delete632','applyPrice632','toggle632','defaults632','confirm632'].includes(cmd)||['pause','copyStock','copy','saveStock','editMeal'].includes(cmd)){requireRole();assert(s.permissions.stock,'Menu and stock changes disabled.')}
 switch(cmd){
 case 'stock630':stockSlot=+id;break
 case 'reset630':cmReview='';term='';showAll=true;break
 case 'issue630':return issue631(o)
 case 'meal630':return meal631(stocks630().find(x=>x.i===+id&&x.b===+extra))
 case 'filter631':prep631(+id);modal.querySelector('[aria-pressed=true]').focus();return
 case 'availability630':
  stockFilter=extra?'All items':id
  stockSlot=extra?+extra:slot>=0?slot:stocks630().find(x=>!x.off&&(id==='Running low'?x.left>0:x.left<=0))?.b??0
  go('Stock');if(extra){term=s.menu[+id].name;render()}return
 case 'review630':
  cmReview=id;showAll=false;room='';go('Requests')
  if(id!=='all'&&id!=='today'){term=id;render()}return
 case 'up630':slot=+id;return act('overview:Upcoming')
 case 'go':if(manager&&id==='Orders'){room='';ss[ns+'room']='';stage='All';orderPane631='Details'}return navigate(id)
 case 'close':return modal.close()
 case 'profile':return profile()
 case 'operator':ss[ns+role]=$v('operator');modal.close();if(embedded)return location.reload();break
 case 'overview':orderPane631='Details';stage=id==='Upcoming'?'Scheduled':id;scope=id==='Upcoming'?'Upcoming':id==='Completed'?'History':'Current';historyType=id==='Completed'?'Completed':'All';room='';go('Orders');if(scope==='Upcoming')day=nextDay()||day;break
 case 'break':slot=+id;ss[ns+'slot']=slot;scope='Current';room='';stage='In Queue';return go('Orders')
 case 'low':stockFilter='Low / sold out';stockSlot=slot>=0?slot:low()[0]?.b??0;return go('Stock')
 case 'nextPrep':return prep631(slot)
 case 'clear':room='';term='';ss[ns+'room']='';break
 case 'scope':scope=id;detail=false;orderPane631='Details';historyType='All';stage=manager?'All':'In Queue';day=id==='Upcoming'?nextDay()||s.day:id==='History'?'':s.day;break
 case 'hist':historyType=id;break
 case 'stage':orderPane631='Details';stage=id;selected='';break
 case 'watch631':orderPane631=id;break
 case 'pick':orderPane631='Details';selected=id;detail=true;priorY=scrollY;render();if(innerWidth<1000)scrollTo(0,0);return
 case 'back':detail=false;render();scrollTo(0,priorY);return
 case 'info':return info(o)
 case 'advance':if(status(o)==='Ready'&&!cls(o))return verify(o)
 if(['Ready','Pending confirmation'].includes(status(o)))return dispatch(o)
 return transition([id],status(o))
 case 'collect':{
 assert(s.permissions.collect&&o.day===s.day&&!cls(o)&&status(o)==='Ready','Handover is unavailable.')
 const code=$v('code').trim().toUpperCase()
 assert(code,'Enter a demo ID.')
 return commit(d=>{TDC.act(d,{type:'collect',id,student:code,demoPickup:true});const r=d.orders.find(x=>x.id===id);r.fulfilment='Collected';r.room=roomOf(o);log(d,r,'Handed over')},'Collected · #'+id)
 }
 case 'bag624':{
  const bags=classOrders(o,status(o))
  assert(cls(o)&&bags.length,'No matching classroom bag.')
  const options=field('Format',select('labelFormat',sizes,labelFormat))+'<div id="dimensions" class="grid">'+field('Width in mm',input('width',localStorage.kWidth||60,'number'))+field('Height in mm',input('height',localStorage.kHeight||40,'number'))+'</div>'
  pop('Classroom Bag Label',options+bar(btn('Back','advance:'+o.id)+btn('Print Bag Label','bagPreview:'+o.id,'gold')))
  modal.onchange=()=>{if($('#dimensions'))$('#dimensions').style.display=$v('labelFormat')==='Custom'?'grid':'none'}
  modal.onchange();return
 }
 case 'printClass':return printLabels(s.orders.filter(r=>r.day===o.day&&r.b===o.b&&roomOf(r)===roomOf(o)&&['In Queue','Preparing','Ready'].includes(status(r))))
 case 'bagPreview':return printLabels(classOrders(o,status(o)))
 case 'return627':return findReturn627(o)
 case 'unmark627':return mark627(o,null)
 case 'dispatch':case 'deliver':return distribute(o,cmd)
 case 'inspect':return inspect(o)
 case 'filterSlot':slot=+id;ss[ns+'slot']=slot;params.set('slot',id);history.replaceState(null,'','?'+params+location.hash);break
 case 'showStage':stage=id;render();$('.lane.chosen').scrollIntoView({block:'nearest'});return
 case 'completed':return location.assign('kitchenhistory.html?day='+s.day+'&view=Completed&slot='+slot+(kitchenMode?'&manager=1':''))
 case 'batch':{
 if(page==='Overview')stage=id
 const ids=orderList().filter(o=>status(o)===stage).map(o=>o.id)
 if(confirm((stage==='Preparing'?'Mark ready':'Start preparing')+' · '+ids.length+' matching orders? Handover remains separate.')){const from=stage;transition(ids,stage);if(page==='Overview'){stage=from==='Preparing'?'Ready':'Preparing';render()}return}
 return}
 case 'scan':pop('Find an order',field('Order number or student ID',input('scan','', 'search','placeholder="Scan code or enter ID"'))+btn('Find','find','gold')+'<div id="found"></div>');$('#scan').focus();return
 case 'find':return scan()
 case 'locate':if(embedded)return inspect(o);if(page==='Overview')return inspect(o);if(historic(o))return info(o)
 room='';term='';selected=id;modal.close();stage=status(o);detail=true;render();scrollTo(0,0);return
 case 'cancel':case 'report':return makeCase(o,cmd==='cancel')
 case 'case':{
 const reason=[$v('reason'),$v('note')].filter(Boolean).join(' · ')
 return commit(d=>{
 if(extra==='cancel')Object.assign(d,Ops.apply(d,{type:'requestCancel',id,reason}))
 else{const r=d.orders.find(o=>o.id===id);r.issue=reason;log(d,r,'Issue reported')}
 },'Order updated · #'+id)}
 case 'allCases':showAll=!showAll;if(embedded)return pop('Alerts',requests());break
 case 'ack':return commit(d=>{const r=d.orders.find(x=>x.id===id);Object.assign(r,{seen:true,cancelSeen:true,acknowledged:true});log(d,r,'Acknowledged')},'Acknowledged')
 case 'outcome':return outcome(o)
 case 'saveOutcome':{
 const result=$v('result'),note=$v('note')
 assert(note,'Add an internal note.')
 assert(!['Replaced','Resolved'].includes(result)||o.status!=='Refund review','Escalate a paid cancellation for financial review.')
 return commit(d=>{const r=d.orders.find(o=>o.id===id)
 r.caseStatus=result;r.closed=['Replaced','Resolved'].includes(result)
 r.notes??=[];r.notes.push(stamp()+' · '+actor().code+' · '+result+' · '+note)
 if(r.closed){r.verdict='Resolved';if(result==='Replaced'&&['Incorrect','Damaged','Missing'].includes(r.status)){r.fulfilment='Delivered';r.status='Delivered';r.collected=stamp()}}
 log(d,r,result)},result)}
 case 'group':group=id;break

 case 'print':return reportPrint()
 case 'csv':return csv()
 case 'full':document.body.classList.toggle('full');break
 case 'labels':return labelDialog(o)
 case 'preview':return printLabels()
 case 'printLog':if(!embedded&&page==='Settings')labels=s.orders;return printLog()
 case 'editMeal':modal.close();return mealForm(id)
 case 'saveMeal':return saveMeal(id)
 case 'view632':{
 const m=s.menu[id]
 return pop('Meal details','<h3>'+escape(m.name)+'</h3>'+photoTag(m,id)+'<p>'+money(m.price)+' · '+escape(category(m))+'</p>'+[m.description,m.ingredients,m.allergens,m.nutrition].filter(Boolean).map(x=>'<p>'+escape(x)+'</p>').join('')+field('Availability',days('reviewDate632',s.day))+ '<div data-review632="'+id+'">'+availability632(id,s.day)+'</div>'+btn('Edit meal','editMeal:'+id,'gold'))
 }
 case 'layout632':localStorage.menuLayout632=layout632=+id?'List':'Grid';break
 case 'state632':state632=states632[id];break
 case 'total632':stockFilter=['All items','All items','Running low','Sold out'][id];break
 case 'reset632':drafts632.clear();break
 case 'cats632':return manage632()
 case 'rename632':case 'delete632':{
 const cats=cats632().slice(),old=cats[id],name=cmd==='delete632'?'':$v(id==='new'?'add632':'rename632'+id)
 if(cmd==='delete632'){assert(cats.length>1&&!s.menu.some(m=>category(m)===old),'Reassign meals first.');cats.splice(+id,1)}
 else{
 assert(name&&!/[<>]/.test(name)&&!['all items','all categories',...cats.filter((_,k)=>k!==+id).map(x=>x.toLowerCase())].includes(name.toLowerCase()),'Choose a unique category name.')
 if(id==='new')cats.push(name);else cats[id]=name
 }
 cat632=''
 commit(d=>{d.categories632=cats;for(const m of d.menu)m.category=category(m)===old?name:category(m)},'Categories updated')
 return manage632()
 }
 case 'exit632':if(!leave632())return;break
 case 'tab632':
 $$('.editor632 section').forEach((el,j)=>el.hidden=j!==+id)
 $$('.editor632 .actions:first-child button').forEach((el,j)=>el.className=j===+id?'gold':'outline')
 scrollTo(0,0);return
 case 'remove632':removed632=dirty632=true;$('#photo').value='';$('#image632').hidden=true;return
 case 'price632':return pop('Update price',field(escape(s.menu[id].name)+' · AED',input('price',s.menu[id].price/100,'number','step=".01"'))+warn(affected632(id)+' active orders retain their original price.')+btn('Update price','applyPrice632:'+id,'gold'))
 case 'applyPrice632':return commit(d=>priceChange632(d,id,price632()),'Price updated')
 case 'pause':{
 const verb=s.menu[id].paused?'Reactivate':'Suspend'
 return pop(verb+' meal',warn(escape(s.menu[id].name)+' · '+affected632(id)+' active orders remain unchanged. '+(s.menu[id].paused?'Resume sales on eligible dates.':'Stop new sales.'))+btn(verb,'toggle632:'+id,'gold'))
 }
 case 'toggle632':return commit(d=>d.menu[id].paused=!d.menu[id].paused,'Availability updated')
 case 'config632':{
 const m=s.menu[id]
 return pop('Stock configuration','<h3>'+escape(m.name)+'</h3>'+warn('Defaults apply to future school days without saved allocations. Leave blank to retain the original baseline.')+[0,1].map(b=>field('Break '+(b+1)+' default',input('default632'+b,m.defaults632?.[b],'number','min="0" max="999"'))).join('')+field('Low-stock warning at',input('threshold',m.threshold??3,'number'))+btn('Save configuration','defaults632:'+id,'gold'))
 }
 case 'defaults632':return commit(d=>{
 const m=d.menu[id],num=k=>{const v=$v(k);assert(v!==''&&Number.isInteger(+v)&&+v>=0&&+v<=999,'Use whole portions from 0 to 999.');return +v}
 m.threshold=num('threshold')
 m.defaults632=[0,1].map(b=>$v('default632'+b)===''?null:num('default632'+b))
 for(const date of allDays().slice(1))for(const b of [0,1])assert(Ops.stock(d,date,b,+id)>=Ops.committed(d,date,b,+id),'Default would cause a shortage on '+date)
 },'Stock configuration saved')
 case 'saveStock':assert(drafts632.size,'No changed quantities.');return allocate([...drafts632].map(([i,v])=>[day,stockSlot,i,v===''?-1:+v]))
 case 'copyStock':assert(!drafts632.size,'Save or reset changes before copying.');return pop('Copy saved allocations',warn('Copy both breaks from '+date(day)+'. Orders are never copied.')+field('Period',select('copyRange',['Day','Week'],'Day'))+field('Destination',days('target',nextDay()))+btn('Review copy','copy','gold'))
 case 'copy':case 'confirm632':{
 const d=id||$v('target'),weekly=id?extra==='week':$v('copyRange')==='Week',source=weekly?week(day):[day],target=weekly?week(d):[d]
 assert(target.length===source.length&&target[0]>=s.day&&target[0]!==source[0],'Choose a different day or full week from today onwards.')
 if(!id)return pop('Confirm copy',warn('Replace saved quantities for both breaks on '+target.map(date).join(', ')+'? Confirmed commitments are protected.')+btn('Replace allocations','confirm632:'+d+':'+(weekly?'week':'day'),'gold'))
 return allocate(source.flatMap((v,j)=>[0,1].flatMap(b=>s.menu.map((_,i)=>[target[j],b,i,Ops.stock(s,v,b,i)]))))}
 case 'staff':return pop('Kitchen staff',field('Name',input('staffName',s.staff[id]?.name||''))+btn('Save','saveStaff:'+id,'gold'))
 case 'saveStaff':case 'addManager':{
 const name=$v('staffName')
 assert(name&&!/[<>]/.test(name),'Enter a name.')
 return commit(d=>{
 if(cmd==='addManager'){d.managerRequests??=[];d.managerRequests.push({name,id:Date.now(),by:actor().code});return}
 if(id==='new')d.staff.push({name,code:'E'+(201+d.staff.length),role:'Kitchen Staff'})
 else{assert(d.staff[id].role==='Kitchen Staff','School-managed role.');d.staff[id].name=name}
 },cmd==='addManager'?'Sent for school approval':'Staff saved')}
 case 'toggle':return commit(d=>{assert(d.staff[id].role==='Kitchen Staff','School-managed role.');d.staff[id].disabled=!d.staff[id].disabled},'Staff access updated')
 case 'requestManager':return pop('Request school approval',field('Manager name',input('staffName'))+btn('Submit request','addManager','gold'))
 }
 render()
}
function fail(err){
 if(!manager||!['Menu','Stock'].includes(page))return alert(err.message)
 const root=modal.open?modal:$('#view')
 root.querySelector('.err632')?.remove()
 root.insertAdjacentHTML('afterbegin','<p role="alert" class="err632">'+escape(err.message)+'</p>')
 root.firstChild.scrollIntoView({block:'center'})
}
scopeRoot.addEventListener('click',e=>{const btn=e.target.closest('[data-act]');if(btn)act(btn.dataset.act).catch(fail)})
scopeRoot.addEventListener('input',e=>{
 if(e.target.hasAttribute('data-stock')){
 const i=+e.target.dataset.stock,v=e.target.value
 if(v===String(Ops.stock(s,day,stockSlot,i)))drafts632.delete(i);else drafts632.set(i,v)
 totals632();return
 }
 if(embedded&&e.target.id==='term'){term=e.target.value;pop('Alerts',requests());$('#term').focus();return}
 if(e.target.id==='term'){term=e.target.value;const n=e.target.selectionStart;render();$('#term').focus({preventScroll:true});$('#term').setSelectionRange(n,n)}
})
scopeRoot.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.id==='scan'){e.preventDefault();act('find').catch(fail)}})
scopeRoot.addEventListener('change',e=>{
 const v=e.target.value
 switch(e.target.id){
 case 'reviewDate632':{const el=$('[data-review632]');el.innerHTML=availability632(el.dataset.review632,v);return}
 case 'state632':state632=v;break
 case 'cat632':cat632=v;break
 case 'badge630':localStorage['cm630badge:'+actor().code]=e.target.checked?'on':'off';return
 case 'slot':slot=+v;ss[ns+'slot']=slot;params.set('slot',v);history.replaceState(null,'','?'+params+location.hash);if(slot>=0)stockSlot=slot;break
 case 'day':if(drafts632.size&&!leave632()){e.target.value=day;return}day=v;break
 case 'range':range=v;break
 case 'room':if(embedded){room=v;return pop('Alerts',requests())}ss[ns+'room']=room=v;break
 case 'stockSlot':if(drafts632.size&&!leave632()){e.target.value=stockSlot;return}stockSlot=slot=+v;ss[ns+'slot']=slot;break
 case 'stockFilter':stockFilter=v;break
 case 'paperLabel':labelFormat=localStorage.label6=v;return
 case 'paper':format=localStorage.paper6=v;if(embedded)return;break
 default:return
 }
 detail=false;render()
})
function route(){
 if(!leave632()){history.replaceState(null,'','#'+page);return}
 if(!location.hash&&file==='kitchenreadyforpick')stage='Ready'
 if(!location.hash&&file==='kitchenunderprocess')stage='Preparing'
 const hash=decodeURIComponent(location.hash.slice(1))
 document.body.classList.remove('full');scope='Current'
 go(pages.includes(hash)?hash:first)
 if(page==='History'){day=params.get('day')||'';historyType=['Completed','Cancelled','Uncollected'].includes(params.get('view'))?params.get('view'):'All';render()}
}
if(embedded){
 window.kTools=(command,opts={})=>{
 try{
 raw=localStorage.getItem(TDC.key);s=JSON.parse(raw);day=opts.day||s.day;slot=opts.slot??-1;room=opts.room||'';term=''
 const o=current(opts.id)
 if(command==='settingsData')return {papers,sizes,openAlerts:alerts().length}
 if(command==='printLog'){labels=s.orders;page='Settings';return printLog()}
 if(command==='alerts'){term=room='';showAll=false;return pop('Alerts',requests())}
 if(command==='classBag'){
  const rows=s.orders.filter(r=>r.day===o.day&&r.b===o.b&&roomOf(r)===roomOf(o)&&['In Queue','Preparing','Ready'].includes(status(r)))
  assert(rows.length&&cls(o),'No active classroom orders.')
  return pop('Classroom Bag Label',field('Format',select('labelFormat',sizes.filter(x=>x!=='Custom'),labelFormat))+'<p>'+escape(roomOf(o))+' · '+rows.length+' orders</p>'+btn('Print Bag Label','printClass:'+o.id,'gold'))
 }
 if(command==='dispatch')return dispatch(o)
 if(command==='labels'){page='Prep list';printRows=s.orders.filter(o=>opts.ids.includes(o.id));return labelDialog()}
 if(command==='export'||command==='report'){
 reportHtml=opts.html;caption=opts.caption;format=opts.format;page='Preparation list'
 reportRows=opts.rows
 return command==='export'?csv():reportPrint()
 }
 if(command==='settings'){page='Settings';return pop('Kitchen preferences',settings())}
 act(command).catch(fail)
 }catch(err){fail(err)}
 }
 return
}
window.addEventListener('pageshow',e=>{if(e.persisted&&raw!==localStorage.getItem(TDC.key))location.reload()})
window.addEventListener('hashchange',route)
window.addEventListener('resize',()=>{if(actor())nav()})
window.addEventListener('storage',e=>{if(e.key===TDC.key){if(modal.open||page==='Stock'||dirty632){toast('Data changed. Reload before saving.');return}location.reload()}})
document.body.className=manager?'manager':'kitchen'
route()
if(manager&&ss.cm631state){
 const st=JSON.parse(ss.cm631state);delete ss.cm631state
 if(st.path===location.pathname+location.search+location.hash){
 ;({day,room,scope,stage,term,selected,detail,historyType,stockSlot,stockFilter}=st)
 render();scrollTo(0,st.y)
 }
}
if(params.get('order')){term=params.get('order');render()}
if(file==='canteenaddmanager'||file==='canteen_managementregistration')act('requestManager')
})()
