;(function(init){
 if(window.tdcWorkspace)window.tdcWorkspace.register('service',document.currentScript,init)
 else init({on:(el,...args)=>el.addEventListener(...args),observer:fn=>new MutationObserver(fn),active:true},document.currentScript,location)
})(function(life652,source652,nav652){
 ;(function bootstrap(script){
 function service(schoolMenu){
'use strict'
const icons=['M4 5h16v16H4zM8 3v4m8-4v4M4 10h16M8 15h3','M7 4H4v17h16V4h-3M8 2h8v5H8zM8 12h8M8 16h6','M4 7a9 9 0 1 1-1 9M3 3v5h5M12 7v6l4 2','M4 6h16M4 12h16M4 18h16','M9 5l7 7-7 7','M18 18l4 4M19 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0','M5 12l5 5L20 6','M5 20v-9a5 5 0 1 1 5-7l2 1a5 5 0 0 1 7 7v8zM5 16h14']
icons.push('M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z','M3 5h18v14H3zM3 10h18M9 10v9','M4 21v-4c0-6 13-6 13 0v4M14 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0M20 15v6','M3 5h18v13H9l-6 4zM7 10h10M7 14h6','M4 20V9M11 20V3M18 20v-7','M4 6h16M4 12h16M4 18h16M9 3v6M15 9v6M8 15v6','M4 3v6l3 3 3-3V3M7 3v18M19 21V3q-7 4-5 11h5')
const embedded=!schoolMenu&&script.hasAttribute('data-tools')

const schoolHost=document.getElementById('schoolMenu')
// sm641 builds the shell and removes the mount point if the account is inactive.
if(schoolMenu&&(!schoolHost||!document.body.classList.contains('smShell')))return
const host=schoolMenu?schoolHost:embedded?document.body.appendChild(document.createElement('div')):null
const scopeRoot=host?host.attachShadow({mode:'open'}):document
if(schoolMenu){
 scopeRoot.innerHTML=`<link rel="stylesheet" href="service.css?v=653">
 <link rel="stylesheet" href="controls633.css?v=641">
 <link rel="stylesheet" href="reports636.css?v=school-manager">
 <link rel="stylesheet" href="schoolmenu.css">
 <div class="wrap manager630" id="schoolWorkspace"></div>
 <dialog></dialog><div id="toast" role="status"></div>`
 window.tdcMotion?.awaitStyles(scopeRoot)
 window.tdcControls633(scopeRoot)
}
if(embedded)scopeRoot.innerHTML='<link rel="stylesheet" href="service.css?v=653"><link rel="stylesheet" href="controls633.css?v=641"><style>dialog{font:15px/1.45 Arial;color:#303030;max-width:96vw}dialog:has(.sheet){width:min(760px,96vw)}dialog .ticket{display:block}</style><dialog></dialog><div id="toast" role="status"></div>'
if(embedded)window.tdcControls633?.(scopeRoot)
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
const first=schoolMenu?'Menu':{kitchendashboard:'Overview',canteenmanagerdashboard:'Dashboard',canteenmanagerdirector:'Staff',canteenmanagermenu:'Menu',canteenaddmanager:'Staff',canteen_managementregistration:'Staff',kitchenpending:'Upcoming',kitchenhistory:'History',kitchensettingalert:'Settings',kitchenpackages:'Settings'}[file]||'Orders'
const pages=schoolMenu?['Menu','Stock']:manager?['Dashboard','Orders','Menu','Stock','Staff','Requests','Reports','Settings']:['Overview','Upcoming','Orders','History','Settings','Alerts','Prep list']
const glyph={Overview:8,'Dashboard':8,Orders:1,Upcoming:0,'Prep list':7,History:2,Menu:14,Stock:9,Staff:10,Requests:11,Alerts:11,Reports:12,Settings:13,More:3,Kitchen:7}
const ss=sessionStorage,ns='ops6:',role=schoolMenu?'School Manager':(manager||params.get('manager')==='1')?'Canteen Manager':'Kitchen Staff'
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
     s=Ops.apply(s,{type:'confirm',fixture:true,method:'card',key:'sample625',entries:[{d,b,i,q}]})
     Object.assign(s.orders.at(-1),{demoExample:true,newOrder:false,seen:true})
    }catch(err){console.warn('Scheduled example skipped',err.message)}
   }
  })
  s.active=active;s.futureExamples625=true;raw=JSON.stringify(s);localStorage.setItem(TDC.key,raw)
 }

 // One-time scenarios use dedicated orders, leaving existing orders and wallet balances intact.
 if((manager||file==='kitchendashboard')&&!s.alertExamples623&&!location.search.includes('help=1')){
  const examples=s.orders.filter(o=>Rules641.inScope(s,o)&&o.day===s.day&&o.child>2&&o.status==='Reserved'&&/^T1[34]\d\d$/.test(o.id))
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
// Select a demo identity once per tab and role. An inactive account cannot inherit another person's access.
const eligible636=x=>Rules641.inScope(s,x)&&x.role===role&&!x.disabled&&!x.invitationPending
if(!ss[ns+role]&&s.staff.some(eligible636))ss[ns+role]=s.staff.find(eligible636).code
const actor=()=>s.staff.find(x=>eligible636(x)&&x.code===ss[ns+role])
const identity641=()=>({...actor(),school:s.school})
const allowed641=k=>Rules641.can(s,identity641(),k)
const cancellable641=o=>allowed641('cancel')&&Rules641.preview(s,identity641(),[o.id]).eligible.length>0
const active=o=>Rules641.inScope(s,o)&&!['Cancelled','Refunded','Refund review','Cancelled after charge'].includes(o.status)
const person=o=>s.students[o.child],roomOf=o=>o.room||person(o).room
const lines=o=>o.lines.filter((l,j)=>j!==o.refundLine)
const name=l=>l.name||s.menu[l.i].name
const describe=o=>lines(o).map(l=>l.q+' × '+name(l)).join(', ')
const status=o=>o.status==='Dispatched'?'Pending confirmation':Ops.stage(s,o)
const cls=o=>o.status==='Dispatched'||s.delivery[o.day+'-'+o.b]
const current=id=>s.orders.find(x=>x.id===id)
const title=()=>({Orders:manager&&scope==='Upcoming'?'Upcoming orders':manager&&scope==='History'?'Order history':'Current orders',Upcoming:'Upcoming orders',History:'Order history','Prep list':'Preparation list',Dashboard:'Canteen overview',Stock:'Stock & availability',Staff:'Staff management',Menu:'Menu management',Requests:'Operational Issues'}[page]||page)
const stamp=()=>s.day+' '+s.time
const stages=['In Queue','Preparing','Ready']
const modal=$('dialog')
function pop(title,html){modal.classList.toggle('alerts632',title==='Alerts');modal.innerHTML='<div class="line"><h2>'+title+'</h2>'+btn('Close','close')+'</div>'+(title==='Alerts'?'<div class="scroll634">'+html+'</div>':html);if(!modal.open){modal.showModal();modal.scrollTop=0}}
let timer
function toast(t){$('#toast').textContent=t;clearTimeout(timer);timer=setTimeout(()=>$('#toast').textContent='',3400)}
function commit(change,msg){
 assert(actor(),'Choose an active staff account.')
 assert(raw===localStorage.getItem(TDC.key),'The demo changed in another tab. Reload before continuing.')
 if(TDC.holdService(s))assert(false,'School orders are held for review.')
 const draft=structuredClone(s)
 change(draft)
 draft.audit.push(stamp()+' · '+actor().code+' · '+msg)
 const next=JSON.stringify(draft)
 localStorage.setItem(TDC.key,next);s=draft;raw=next
 if(editing632!==null){dirty632=false;editing632=null;term=cat632='';state632='All meals'}
 if(msg.endsWith('daily changes saved')||msg==='Standard quantities saved')drafts632.clear()
 modal.close();detail=false;render();toast(msg)
}
function log(d,o,text){d.log.push({id:o.id,child:o.child,kind:text+' · '+actor().code,at:stamp(),amount:0})}
function requireRole(){assert(manager,'Canteen Manager access required.')}
function requireMenuAccess(){
 assert((manager||schoolMenu)&&actor(),'Menu access unavailable.')
 assert(!['Suspended','Offboarding'].includes(s.admin66?.records[0].state),'School menu changes are suspended.')
 assert(s.permissions.stock,'Menu and stock changes disabled.')
}
const photo=(m,i)=>m.photo||(!m.noImage&&i<5&&i!==3?'images/menu/'+[3,2,1,3,4][i]+'.jpg':'')
const photoTag=(m,i)=>photo(m,i)?'<img class="thumb" alt="" src="'+escape(photo(m,i))+'">':''
const allDays=()=>Ops.schoolDays.filter(x=>x>=s.day)
const days=(id,val,arr=allDays())=>select(id,arr.map(x=>[x,date(x)]),val)
const slots=(id,val,both=true)=>select(id,[...(both?[[-1,'All Breaks']]:[]),...s.breaks.map((b,i)=>[i,b.name])],val)
const rooms=()=>select('room',[['','All classes'],...s.classes],room)
const search=placeholder=>'<label class="search">'+icon(5)+input('term',term,'search','placeholder="'+placeholder+'" aria-label="'+placeholder+'"')+'</label>'
const filters=(...xs)=>'<div class="tools">'+xs.join('')+'</div>'
const match=(...args)=>args.join(' ').toLowerCase().includes(term.toLowerCase().replace(/^#/,'').trim())
const matches=o=>Rules641.inScope(s,o)&&(slot<0||o.b===slot)&&(!room||roomOf(o)===room)&&match(o.id,person(o).name,person(o).code,roomOf(o),describe(o))
const tabs=(list,chosen,cmd)=>'<div class="tabs">'+list.map(([k,t,n])=>btn(t+(n===undefined?'':' <b>'+n+'</b>'),cmd+':'+k,k===chosen?'active':'')).join('')+'</div>'
const metric=(n,label,to,c='')=>btn('<span>'+icon(({Orders:1,'In Queue':2,Preparing:7,Ready:1,Completed:8,Upcoming:0,low:9})[to.split(':').pop()]??11)+'</span><strong>'+n+'</strong>'+label,to,'metric '+c)
const menuViews=new Map()
let renderedPage
let reportState
const managerViews=new Map()
function go(dest,reset=true){
 if(manager&&page&&page!==dest){
  if(page==='Reports')reportState=$('#reports636')?.reportState
  managerViews.set(page,{term,room,day,stage,scope,historyType,orderPage633,selected,detail,stockSlot,stockFilter,top:scrollY})
 }
 if(schoolMenu&&page)menuViews.set(page,{day,term,stockSlot})
 if(!pages.includes(dest))dest=first
 if(page!==dest&&dest==='Stock'){standard633=false;if(slot>=0)stockSlot=slot}
 if(page==='Dashboard'&&dest!==page){cmSlot??=slot;cmY=scrollY;room=''}
 if(dest!=='Requests')cmReview=''
 if(dest==='Dashboard'&&cmSlot!==undefined){slot=cmSlot;params.set('slot',slot);history.replaceState(null,'','?'+params+location.hash);ss[ns+'slot']=slot;cmSlot=undefined}
 if(reset){day=dest==='Upcoming'?nextDay()||s.day:s.day;term='';detail=false;selected=''}
 if(schoolMenu&&menuViews.has(dest))({day,term,stockSlot}=menuViews.get(dest))
 if(page&&dest!==page&&decodeURIComponent(location.hash.slice(1))!==dest&&!(dest===first&&!location.hash))history.pushState(null,'','#'+encodeURIComponent(dest))
 page=dest;modal.close();render();scrollTo(0,dest==='Dashboard'?cmY:0)
}
function navigate(dest){
 if(dest==='Kitchen'){ss.cm631state=JSON.stringify({path:location.pathname+location.search+location.hash,day,room,scope,stage,term,selected,detail,historyType,stockSlot,stockFilter,orderPage633,reportState:$('#reports636')?.reportState||reportState,y:scrollY});ss.cm630return=location.href;ss.cm630y=scrollY;ss[ns+'slot']=slot;nav652.href='kitchendashboard.html?slot='+slot+'&manager=1';return}
 if(dest==='More'){pop('More','<div class="links">'+[...pages.slice(4)].map(navBtn).join('')+(kitchenMode?'<a href="canteenmanagerdashboard.html">Return to manager</a> · ':'')+'<a href="demo.html">Switch dashboards</a></div>');return}
 if(location.hash==='#'+encodeURIComponent(dest))route()
 else location.hash=encodeURIComponent(dest)
}
function navBtn(p){const count=manager?issues630().length:alerts().length;return btn(icon(glyph[p])+(!manager?({Upcoming:innerWidth>=1200?'Upcoming Orders':'Upcoming',Orders:innerWidth>=1200?'Current Orders':'Current',History:innerWidth>=1200?'Order History':'History'}[p]||p):p==='Dashboard'?'Overview':p==='Requests'?'Operational Issues':p)+((['Alerts','Requests'].includes(p)||p==='More')&&count?'<sup>'+count+'</sup>':''),'go:'+p,p===page||p==='More'&&pages.indexOf(page)>=4?'active':'')}
function nav(){
 const small=!manager||innerWidth<1000
 const navHtml='<a class="brand" href="demo.html" aria-label="Switch dashboards"><img alt="TDC" src="images/canteen_logo.png"></a>'+(!manager?pages.slice(0,5):small?[...pages.slice(0,4),'More']:[...pages]).map(navBtn).join('')
 const navRoot=$('nav'),tpl=document.createElement('template')
 tpl.innerHTML=navHtml
 if(navRoot.children.length!==tpl.content.children.length)navRoot.replaceChildren(tpl.content)
 else [...navRoot.children].forEach((el,i)=>{
  const copy=tpl.content.children[i]
  el.className=copy.className
  if(el.innerHTML!==copy.innerHTML)el.innerHTML=copy.innerHTML
 })
}
const kitchenMode=!manager&&params.get('manager')==='1'
function renderSchoolMenu(){
 const workspace=$('#schoolWorkspace')
 if(!actor()){
  workspace.innerHTML=empty('School Manager access unavailable.')
  return
 }
 const tabs=pages.map(p=>'<button type="button" aria-pressed="'+(p===page)+'" data-act="go:'+p+'">'+
  (p==='Menu'?'Menu Management':'Daily Availability')+'</button>').join('')
 const add=page==='Menu'&&s.permissions.stock?btn('＋ Add New Meal','editMeal:new','gold add632'):''
 const tpl=document.createElement('template')
 tpl.innerHTML=`<div class="line intro"><div><h1>Canteen Menu</h1>
  <p>${escape(s.school)} · ${escape(s.canteen||'Main Canteen')}</p></div><i></i>${add}</div>
  <div class="tabsStock633" role="group" aria-label="Canteen Menu">${tabs}</div>
  <div id="view">${page==='Menu'?menu():stock()}</div>`
 const old=workspace.querySelector('.tabsStock633 [aria-pressed=true]')
 if(!old)workspace.replaceChildren(tpl.content)
 else{
  const intro=workspace.querySelector('.intro')
  intro.querySelector('.add632')?.remove()
  if(add)intro.insertAdjacentHTML('beforeend',add)
  const next=workspace.querySelector('[data-act="go:'+page+'"]')
  old.setAttribute('aria-pressed','false');next.setAttribute('aria-pressed','true')
  const view=workspace.querySelector('#view')
  view.replaceChildren(...tpl.content.querySelector('#view').childNodes)
  if(old!==next){
   window.tdcMotion?.slide(old,next)
   window.tdcMotion?.enter(view,page==='Menu'?-1:1)
  }
 }
 if(page==='Stock')totals632()
 if(!s.permissions.stock){
  for(const control of $$('[data-stock], [data-act^="editMeal:"], [data-act^="pause:"], [data-act="cats632"]'))control.disabled=true
 }
}
function render(){
 if(schoolMenu)return renderSchoolMenu()
 if(embedded){window.dispatchEvent(new Event('kitchenChange'));return}
 if(!actor()){ $('main').innerHTML=empty('No active '+role+'. <a href="demo.html">Switch dashboard</a>');$('nav').innerHTML='';return}
 document.body.classList.toggle('manager630',manager&&!embedded);nav()
 document.title='TDC · '+title()
 if(!manager&&page==='Overview'){
 $('main').innerHTML=board()
 return
 }
 const intro=page==='Orders'?s.orders.filter(o=>o.day===day&&active(o)&&matches(o)):null
 const sub=manager&&page==='Orders'?escape(s.school)+' · '+(day?date(day):'All dates'):intro&&scope==='Current'?(slot<0?'All Breaks':s.breaks[slot].name+' · '+s.breaks[slot].service)+' · '+intro.length+' orders · '+intro.filter(o=>['Collected','Delivered'].includes(o.status)).length+' completed':escape(s.school)+' · '+date(s.day)
 const frame=document.createElement('template')
 frame.innerHTML='<header><a class="brand" href="demo.html" aria-label="Switch dashboards"><img src="images/canteen_logo.png" alt=""></a><strong>'+(manager?'<span class="name631">Canteen Manager<small>'+escape(actor().name)+'</small></span>':'Kitchen')+'</strong><small>'+date(s.day)+(manager?' · '+s.time:'')+'</small><i></i>'+(manager&&['Dashboard','Stock','Menu','Orders','Reports','Staff','Settings'].includes(page)?'':slots('slot',slot))+(!manager?bell():btn(icon(7)+'<span>Kitchen<span class="wide631"> Operations</span></span><span aria-hidden="true">→</span>','go:Kitchen','switch631'))+btn(manager||kitchenMode?'CM':'KS','profile','profile')+'</header><div class="wrap '+(detail?'opened':'')+'"><div class="line intro"><div><h1>'+title()+'</h1><p>'+sub+'</p></div><i></i>'+(!manager&&(page==='Orders'||page==='Upcoming')?btn(icon(7)+'Prep list','go:Prep list','gold'):'')+'</div><div id="view"></div></div>'
 const head=$('main>header')
 if(!head||!$('main>.wrap'))$('main').replaceChildren(frame.content)
 else{
  const fresh=frame.content.querySelector('header')
  const unchanged=renderedPage===page
  if(!manager||head.querySelector('select')?.outerHTML!==fresh.querySelector('select')?.outerHTML)head.replaceChildren(...fresh.childNodes)
  const wrap=$('main>.wrap'),target=frame.content.querySelector('.wrap')
  if(!unchanged)wrap.replaceWith(target)
  else{
   wrap.className=target.className
   const intro=wrap.querySelector('.intro')
   if(intro)intro.replaceWith(target.querySelector('.intro'))
  }
 }
 if(renderedPage&&renderedPage!==page)window.tdcMotion?.enter($('main>.wrap'),pages.indexOf(page)-pages.indexOf(renderedPage))
 renderedPage=page
 const view=$('#view')
 const fixed=page==='Orders'?view.querySelector('.controls633 .tabs'):null
 const searchBox=view.querySelector('#term')
 const tracker=page==='Dashboard'?view.querySelector('.process652'):null
 const today=page==='Dashboard'?view.querySelector('.today630'):null
 const slotBar=page==='Dashboard'?view.querySelector('.cm630>.line'):null
 view.innerHTML=({Dashboard:dashboard,Orders:orders,Upcoming:orders,History:orders,'Prep list':prep,Staff:staff,Menu:menu,Stock:stock,Reports:reports,Requests:()=>'<div id="issues635">Loading issues…</div>',Alerts:requests,Settings:settings})[page]()
 if(fixed){
  const tabs=view.querySelector('.controls633 .tabs')
  if(tabs&&tabs.children.length===fixed.children.length){
   for(const [i,button] of [...fixed.children].entries()){
    button.className=tabs.children[i].className
    button.setAttribute('aria-pressed',String(button.dataset.act==='scope:'+scope))
   }
   tabs.replaceWith(fixed)
  }
 }
 const nextSearch=view.querySelector('#term')
 if(searchBox&&nextSearch&&searchBox.placeholder===nextSearch.placeholder){
  searchBox.value=nextSearch.value;nextSearch.replaceWith(searchBox)
 }
 if(tracker&&today&&slotBar){
  const next=view.querySelector('.process652')
  tracker.replaceChildren(...next.childNodes);next.replaceWith(tracker)
  const fresh=view.querySelector('.today630')
  if(fresh.innerHTML!==today.innerHTML)today.replaceChildren(...fresh.childNodes)
  fresh.replaceWith(today)
  view.querySelector('.cm630>.line').replaceWith(slotBar)
  slotBar.querySelector('select').value=slot
  window.tdcMotion?.enter(tracker.querySelector('.flow652'))
 }
 if(page==='Reports')TDCReports636.mount({root:$('#reports636'),state:reportState,s,slot,actor:actor(),preview,toast,active,lines,name,roomOf})
 if(page==='Orders'&&manager&&allowed641('add'))$('.intro').insertAdjacentHTML('beforeend',btn('＋ Add order','add641','gold'))
 if(page==='Menu')$('.intro').insertAdjacentHTML('beforeend',btn('＋ Add New Meal','editMeal:new','gold add632'))
 if(page==='Stock')totals632()
 if(page==='Staff')TDCStaff.mount({root:$('#view'),s,actor:actor(),commit,modal,refresh:()=>{raw=localStorage.getItem(TDC.key);s=JSON.parse(raw);render()}})
 if(page==='Requests'){
 if(cmReview==='all'){
  const alerts=stocks630().filter(x=>x.left<0||x.off)
  if(alerts.length)$('#view').insertAdjacentHTML('afterbegin',box('Stock shortages',alerts.map(x=>item630(x.m.name,'Break '+(x.b+1),'meal630:'+x.i+':'+x.b,stockText(x))).join('')))
 }
 const host=$('#issues635');host.dataset.slot=slot;host.dataset.review=cmReview;cmReview='';window.tdcIssues635?.(host)}
 if(manager)window.tdcSections?.refresh()
}

function bell(){
 return '<button class="notice" data-act="go:Alerts" aria-label="Notifications"><svg viewBox="0 0 24 24"><path d="M5 16V9a7 7 0 0 1 14 0v7l2 2H3zM10 21h4"/></svg>'+(alerts().length?'<sup>'+alerts().length+'</sup>':'')+'</button>'
}
function inspect(o){
 if(historic(o))return info(o)
 pop('Order details',ticket(o))
}
function boardCard(o,k){
 const who=person(o),at=TDC.breaksFor(s,o.day)[o.b].service.replace(/^(\d+):(\d+)$/,(_,h,m)=>(+h%12||12)+':'+m+(+h>=12?' PM':' AM'))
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
function identity636(){
 const person=actor()
 const initial=person.name.trim().split(/\s+/).slice(0,2).map(w=>w[0]).join('')
 return '<div class="identity636"><span aria-hidden="true">'+escape(initial)+'</span><div><strong>'+escape(person.name)+'</strong><p>'+escape(role)+' · '+escape(person.code)+'</p><p>'+escape(s.school)+' · '+escape(s.canteen)+'</p></div>'+btn('Sign out','exit636')+'</div>'
}
function profile(){pop('My account',identity636())}

function low(d=s.day){
 return s.breaks.flatMap((br,b)=>s.menu.flatMap((m,i)=>{
 const left=Ops.left(s,d,b,i)
 return TDC.offered(s,d,b,i)&&left<=(m.threshold??3)?[{m,b,i,left}]:[]
 }))
}
function alerts(){return s.orders.filter(o=>o.kitchenChange&&!o.acknowledged||o.newOrder&&!o.seen&&o.day>=s.day||window.tdcKitchenAlert636(o)&&!o.verdict&&!o.closed||o.status==='Cancelled'&&!o.cancelSeen&&o.day>=s.day)}
const fulfilled630=o=>['Collected','Delivered'].includes(o.status)
const inBreak630=o=>slot<0||o.b===slot
const problem630=o=>!o.closed&&!o.verdict&&(o.issue||['Missing','Returned','Incorrect','Damaged','Refund review','Review'].includes(o.status)||o.caseStatus==='Manager review'||(o.status==='Dispatched'&&o.day<s.day))
const issues630=()=>s.orders.filter(o=>inBreak630(o)&&problem630(o))
function stocks630(){
 return s.breaks.flatMap((_,b)=>s.menu.map((m,i)=>{
 const n=Ops.stock(s,s.day,b,i),used=Ops.committed(s,s.day,b,i),left=n-used
 const stopped=TDC.stopped(s,s.day,b,i)
 return {m,i,b,n,used,stopped,left:stopped?Math.min(0,left):left,off:!TDC.scheduled(s,s.day,b,i)}
 })).filter(x=>inBreak630(x)&&(!x.off||x.used)&&(x.off||x.left<=(x.m.threshold??3))).sort((a,b)=>a.left-b.left)
}
const stockText=x=>x.left<0?(-x.left)+' short':x.off?'Unavailable':x.stopped?'Stopped':x.left?x.left+' left':'Sold out'
const item630=(t,d,a,r='Review')=>btn('<span><strong>'+escape(t)+'</strong><small>'+escape(d)+'</small></span><b>'+escape(r)+icon(4)+'</b>',a,'item630')
const issueTitle=o=>o.issue||(o.status==='Dispatched'?'Classroom confirmation pending':o.status==='Returned'?'Returned classroom package':o.status)
const unfulfilled652=o=>active(o)&&!fulfilled630(o)&&!['In Queue','Preparing','Ready'].includes(status(o))
function dashboard(){
 const today=s.orders.filter(o=>o.day===s.day&&active(o)),now=today.filter(inBreak630)
 const subset=k=>now.filter(o=>status(o)===k).length
 const next=s.orders.filter(o=>o.day===nextDay()&&active(o)&&inBreak630(o))
 const stock=stocks630(),short=stock.filter(x=>x.left<0||x.off),issues=issues630()
 const lowCount=stock.filter(x=>x.left>0&&!x.off).length,sold=stock.filter(x=>x.left<=0&&!x.off).length
 const modes=s.breaks.map((_,b)=>!!s.delivery[s.day+'-'+b])
 const delivery=slot<0?modes.some(Boolean):modes[slot],mixed=slot<0&&new Set(modes).size>1
 const pending=subset('Pending confirmation')
 const unresolved=now.filter(unfulfilled652).length
 const done=now.filter(fulfilled630).length
 const tracker=[['In queue',subset('In Queue')],['Preparing',subset('Preparing')],[mixed?'Ready':delivery?'Ready for dispatch':'Ready for pickup',subset('Ready')],['Completed',done]]
 const exceptionLabel=unresolved===pending&&pending?'Awaiting confirmation':'Unfulfilled order'+(unresolved===1?'':'s')
 const detail=pending&&pending!==unresolved?'<small>'+pending+' awaiting confirmation · '+(unresolved-pending)+' unfulfilled</small>':''
 const exception=unresolved?'<div class="flag652"><b class="exception652">'+unresolved+'</b><div><strong>'+exceptionLabel+'</strong>'+detail+'</div>'+btn('Review orders'+icon(4),'overview:Unfulfilled','link630')+'</div>':
  '<div class="flag652 clear652">'+icon(6)+'<strong>0 unfulfilled orders</strong></div>'
 const row=s.breaks.map((br,b)=>{
 const list=today.filter(o=>o.b===b),done=list.filter(fulfilled630).length
 return '<div><strong>Break '+(b+1)+' · '+escape(br.service)+'</strong><progress aria-label="Break '+(b+1)+'" max="'+(list.length||1)+'" value="'+done+'"></progress><small>'+done+' of '+list.length+' fulfilled</small></div>'
 }).join('')
 const panel=(t,html)=>'<article><h2>'+t+'</h2>'+html+'</article>'
 const count=(n,t,a)=>btn('<strong>'+n+'</strong>'+t,a,'num630')
 const summary=issues.map(o=>item630(issueTitle(o),'#'+o.id+' · '+person(o).name+' · '+roomOf(o),'issue630:'+o.id))
 const preview=x=>item630(x.m.name,'Break '+(x.b+1),'meal630:'+x.i+':'+x.b,stockText(x)+' · View')
 const emptyNote=t=>'<p>'+t+'</p>'
 return '<section class="cm630"><section class="today630"><div><small>Service today</small><h2>'+today.filter(fulfilled630).length+' / '+today.length+'</h2>Orders fulfilled</div>'+row+
 '<footer><strong>'+icon(delivery?1:8)+(mixed?'Distribution varies by break':delivery?'Classroom Delivery':'Canteen Pickup')+'</strong>'+btn('View Orders'+icon(4),'overview:All','link630')+'</footer></section>'+
 '<div class="line"><h2>Today’s operations</h2><i></i>'+slots('slot',slot)+'</div>'+
 '<article class="process652" aria-label="Order progress"><div class="line"><strong>'+now.length+' orders</strong><i></i><small>'+Math.round(100*done/(now.length||1))+'% completed</small></div>'+
 '<div class="flow652">'+tracker.map(([label,n])=>'<div><strong>'+n+'</strong><small>'+label+'</small></div>').join('')+'</div>'+exception+
 '</article><small>Today’s orders exclude cancellations, refunds and refund reviews.</small>'+
 panel('Needs Attention · '+(issues.length+short.length),[...short.map(preview),...summary].slice(0,3).join('')||emptyNote('No outstanding issues for this selection.')).replace('</article>',(issues.length+short.length>3?btn('View all'+icon(4),'review630:all','link630'):'')+'</article>')+
 '<div class="pair630">'+panel('Stock & Availability','<div class="pair630">'+count(lowCount,'Running low','availability630:Running low')+count(sold,'Sold out','availability630:Sold out')+'</div>'+(stock.slice(0,3).map(preview).join('')||emptyNote('No low or sold-out meals.'))+btn('Manage Availability','availability630:All items','outline'))+
 panel('Next School Day',nextDay()?'<p>'+date(nextDay())+'</p>'+count(next.length,'Orders','up630:'+slot)+s.breaks.map((_,b)=>slot<0||slot===b?'<div class="break634"><span>Break '+(b+1)+'</span><strong>'+next.filter(o=>o.b===b).length+'</strong></div>':'').join('')+(next.length?table(['Top meals','Units'],totals(next).slice(0,4)):'')+btn('Review Preparation','nextPrep','outline'):'No later school day in this demo.')+'</div></section>'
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
 if(!manager)return review631('Meal availability',date(s.day),'<h3>'+escape(x.m.name)+'</h3><p>Break '+(x.b+1)+' · '+stockText(x)+'</p><div class="trio631">'+fact631('Allocated',x.n)+fact631('Ordered',x.used)+fact631('Remaining',x.off?0:Math.max(0,x.left))+'</div>')
 availability637('All items',x)
}
function availability637(filter,focus){
 if(schoolMenu)requireMenuAccess()
 else requireRole()
 let br=focus?.b??slot,query='',scroll=0
 const list=()=>s.breaks.flatMap((_,b)=>br>=0&&br!==b?[]:s.menu.map((m,i)=>{
  const n=Ops.stock(s,s.day,b,i),used=Ops.committed(s,s.day,b,i),left=n-used
  const stopped=TDC.stopped(s,s.day,b,i),off=!TDC.scheduled(s,s.day,b,i)
  const status=off?'Unavailable':stopped?'Stopped':left<0?'Shortage':!left?'Sold out':left<=(m.threshold??3)?'Running low':'Available'
  return {b,i,m,n,used,left,off,status,stopped}
 }).filter(x=>Rules641.inScope(s,x.m)))
 const action=(label,key,style='outline')=>'<button type="button" class="'+style+'" data-av="'+key+'">'+label+'</button>'
 const summary=x=>'<div class="trio631">'+fact631('Allocated',x.n)+fact631('Ordered',x.used)+fact631('Remaining',x.off||x.stopped?0:Math.max(0,x.left))+'</div>'
 const label=x=>'<div class="avLabel">'+photoTag(x.m,x.i)+'<div><strong>'+escape(x.m.name)+'</strong><small>Break '+(x.b+1)+' · '+x.status+'</small></div></div>'
 function shell(title,body,x){
  review631(title,date(s.day),'<div class="av637">'+body+'</div>')
  const wrap=modal.querySelector('.review631')
  wrap.querySelector('.head631 span').innerHTML=icon(9)
  if(!schoolMenu)wrap.querySelector('.end631').insertAdjacentHTML('afterbegin',action('Open Stock Management','stock'))
  wrap.querySelectorAll('[data-act="close"]').forEach(b=>{b.removeAttribute('data-act');b.dataset.av='close'})
  wrap.onclick=e=>{
   const key=e.target.closest('[data-av]')?.dataset.av
   if(!key)return
   if(key==='save')return save()
   if(key==='stop'){stop=!stop;update();return}
   if(key==='plus'||key==='minus'){
    const el=$('#avQty')
    el.value=Math.max(x.used,Math.min(999,Math.trunc(+el.value)+(key==='plus'?1:-1)))
    update();return
   }
   if(!leave632())return
   if(key==='close')return modal.close()
   if(key==='stock'){
    stockFilter='All items';go('Stock');stockSlot=x?.b??(br<0?0:br);term=x?.m.name||'';render();return
   }
   if(key==='back')return browse()
   scroll=$('#avRows').scrollTop
   edit(list().find(row=>row.i+'-'+row.b===key))
  }
  modal.scrollTop=0
  wrap.querySelector('button').focus({preventScroll:true})
 }
 function browse(){
  shell('Manage Availability','<div class="avFilters">'+field('Break',slots('avBreak',br))+field('Availability',select('avFilter',['All items','Available','Running low','Sold out','Shortage','Stopped','Unavailable'],filter))+'</div>'+input('avSearch',query,'search','placeholder="Search meals" aria-label="Search meals"')+'<div id="avRows"></div>')
  function refresh(){
   const rows=list().filter(x=>(filter==='All items'||x.status===filter||filter==='Sold out'&&['Shortage','Stopped'].includes(x.status))&&x.m.name.toLowerCase().includes(query.toLowerCase().trim()))
   $('#avRows').innerHTML=rows.map(x=>'<article>'+label(x)+action('View',x.i+'-'+x.b)+summary(x)+'</article>').join('')||empty('No matching meals.')
   $('#avRows').scrollTop=scroll
  }
  $('#avBreak').onchange=e=>{br=+e.target.value;scroll=0;refresh()}
  $('#avFilter').onchange=e=>{filter=e.target.value;scroll=0;refresh()}
  $('#avSearch').oninput=e=>{query=e.target.value;scroll=0;refresh()}
  refresh()
 }
 let stop,update,save
 function edit(x){
  stop=x.stopped
  const can=s.permissions.stock&&!x.off
  shell('Meal availability',action('‹ All meals','back','avBack')+label(x)+'<div class="info631">'+summary(x)+'</div>'+
   (can?'<label for="avQty">Allocated quantity</label><div class="avStep">'+action('−','minus')+input('avQty',x.n,'number','inputmode="numeric" min="'+x.used+'" max="999" step="1"')+action('+','plus')+'</div><small id="avHint" role="status"></small>'+action('Stop New Orders','stop')+'<small>Stopping orders affects only this break today. Existing orders stay confirmed.</small>'+action('Save Changes','save','gold'):'<p>'+(x.off?'Check the meal schedule in Menu to enable ordering.':'Stock changes are disabled.')+'</p>'),x)
  if(!can)return
  const qty=$('#avQty'),button=k=>modal.querySelector('[data-av="'+k+'"]')
  button('minus').setAttribute('aria-label','Decrease quantity')
  button('plus').setAttribute('aria-label','Increase quantity')
  update=()=>{
   const n=+qty.value,valid=valid633(qty.value)&&n>=x.used
   dirty632=!valid||n!==x.n||stop!==x.stopped
   qty.setAttribute('aria-invalid',!valid)
   button('save').disabled=!dirty632||!valid
   button('minus').disabled=n<=x.used
   button('plus').disabled=n>=999
   button('stop').textContent=stop?'Resume New Orders':'Stop New Orders'
   $('#avHint').textContent=!valid?'Enter a whole number from '+x.used+' to 999 to cover existing orders.':(stop?'New orders stopped':(n-x.used)+' remaining')+' after saving.'
  }
  qty.oninput=update;update()
  save=()=>{
   update()
   if(button('save').disabled)return
   try{
    requireMenuAccess()
    const n=+qty.value
    commit(d=>{
     assert(d.permissions.stock&&TDC.scheduled(d,d.day,x.b,x.i),'Stock changes unavailable.')
     assert(valid633(n)&&n>=Ops.committed(d,d.day,x.b,x.i),'Cover all existing orders.')
     d.stock[x.b][x.i]=n
     d.stops637??={}
     const key=d.day+'-'+x.b+'-'+x.i
     if(stop)d.stops637[key]=true
     else delete d.stops637[key]
    },x.m.name+' · Break '+(x.b+1)+' · '+n+' allocated'+(stop?' · New orders stopped':''))
    dirty632=false
   }catch(e){$('#avHint').textContent=e.message}
  }
 }
 if(focus)edit(list().find(x=>x.i===focus.i&&x.b===focus.b))
 else browse()
}
modal.addEventListener('cancel',e=>{if(modal.querySelector('.av637')&&!leave632())e.preventDefault()})
function prep631(b){
 const next=nextDay(),orders=s.orders.filter(o=>o.day===next&&active(o)&&!['Draft','Saved'].includes(o.status))
 const meals=totals(orders.filter(o=>b<0||o.b===b))
 const mounted=modal.open&&modal.querySelector('.prep652')
 if(!mounted){
  const filters=[-1,...s.breaks.map((_,i)=>i)].map(i=>{
   const n=orders.filter(o=>i<0||o.b===i).length
   return btn('<span>'+(i<0?'All breaks':'Break '+(i+1))+'</span><small>'+n+' order'+(n===1?'':'s')+'</small>','filter631:'+i,'outline')
  }).join('')
  review631('Preparation overview',date(next),
   '<div class="break631 prep652" role="group" aria-label="Break">'+filters+'</div>'+
   '<div class="mealHead652"><strong>Meal requirements</strong><small>Qty</small></div><div class="list631" tabindex="0" aria-live="polite"></div><small>Quantities may change before the ordering cutoff.</small>')
 }
 for(const el of modal.querySelectorAll('.prep652 button'))el.setAttribute('aria-pressed',el.dataset.act==='filter631:'+b)
 const list=modal.querySelector('.list631')
 list.innerHTML=meals.map(([n,q])=>'<div>'+icon(14)+'<span>'+escape(n)+'</span><strong>'+q+'</strong></div>').join('')||'<p>No confirmed orders for this selection.</p>'
 list.scrollTop=0
 if(mounted)window.tdcMotion?.enter(list)
}
let scope='Current',historyType='All'
const historic=o=>Ops.historyGroup(o)||(['Incorrect','Damaged','Refund review'].includes(o.status)?'Uncollected':'')
function orderList(){
 const past=page==='History'||manager&&scope==='History'
 return s.orders.filter(o=>matches(o)&&(past?historic(o)&&(!day||o.day===day)&&(historyType==='All'||historic(o)===historyType):o.day===day&&active(o))).reverse()
}
let orderPane631='Details',orderPage633=0
const narrow633=()=>matchMedia('(max-width:999px), (max-width:1180px) and (orientation:portrait)').matches
function badge633(o){
 const state=fulfilled630(o)?'Completed':status(o)
 const tone=fulfilled630(o)?'done':problem630(o)?'flag':state==='Ready'?'ready':['Preparing','Pending confirmation'].includes(state)?'warm':''
 return '<span class="badge633 '+tone+'">'+escape(state)+'</span>'
}
function supervision633(){
 const today=scope==='Current',past=scope==='History'
 let controls=tabs([['Current','Today'],['Upcoming','Upcoming'],['History','History']],scope,'scope')
 if(!today&&!past&&!nextDay())return controls+empty('No more school days in this demo.')
 const pool=s.orders.filter(o=>matches(o)&&(past?historic(o)&&(!day||o.day===day):o.day===day&&(active(o)||problem630(o)))).reverse()
 const filters633=past?['All','Needs attention','Completed','Cancelled','Uncollected']:today?['All','Needs attention','In progress','Pending confirmation','Completed']:['All','Needs attention']
 if(today&&stage==='Unfulfilled')filters633.splice(1,0,'Unfulfilled')
 const key=past?'hist':'stage'
 if(!filters633.includes(past?historyType:stage)&&!(today&&stages.includes(stage))){if(past)historyType='All';else stage='All'}
 const chosen=past?historyType:stage
 const check=(o,k)=>k==='All'||(k==='Unfulfilled'?unfulfilled652(o):k==='Needs attention'?problem630(o):past?historic(o)===k:k==='Completed'?fulfilled630(o):k==='In progress'?stages.includes(status(o)):status(o)===k)
 const visible=pool.filter(o=>check(o,chosen))
 const dates=past?select('day',[['','All dates'],...[...new Set(s.orders.map(o=>o.day))].sort().reverse().map(x=>[x,date(x)])],day):today?'':days('day',day,allDays().slice(1))
 if(allowed641('bulk')&&visible.length)controls+=bar(btn('Select orders to cancel','bulk641'))
 const canReset=room||term||slot!==-1||chosen!=='All'||past&&day||!past&&!today&&day!==nextDay()
 controls+='<div class="filter633">'+filters(search('Search order, student or meal'),slots('slot',slot),rooms(),dates,btn('Reset filters','resetOrders633').replace('<button',canReset?'<button':'<button disabled'))+'</div>'
 const currentGroup=today&&stages.includes(chosen)?'In progress':chosen
 const row=(options,secondary=false)=>'<div class="stages633'+(secondary?' secondary634':'')+'" role="group" aria-label="'+(secondary?'Preparation stage':'Order status')+'">'+options.map(k=>{
  const label=k==='Pending confirmation'?'Awaiting confirmation':k==='Needs attention'?'Needs review':secondary&&k==='In progress'?'All stages':k
  const pressed=k===(secondary?chosen:currentGroup)
  return btn(label+' <b>'+pool.filter(o=>check(o,k)).length+'</b>',key+':'+k,pressed?'gold':'outline').replace('<button','<button aria-pressed="'+pressed+'"')
 }).join('')+'</div>'
 controls='<div class="controls633">'+controls+row(filters633)+(currentGroup==='In progress'?row(['In progress',...stages],true):'')+'</div>'
 if(!visible.length)return controls+empty('No matching orders. Try another status, break or class.')
 const per=15,last=Math.ceil(visible.length/per)-1
 orderPage633=Math.min(last,Math.max(0,orderPage633))
 const start=per*orderPage633,batch=visible.slice(start,start+per)
 const focus=batch.find(o=>o.id===selected)||batch[0]
 if(focus.id!==selected)orderPane631='Details'
 selected=focus.id
 const pages=last===0?'':'<div class="pages633">'+(orderPage633?btn('Previous','page633:'+(orderPage633-1)):'')+'<small aria-live="polite">'+(start+1)+'–'+(start+batch.length)+' of '+visible.length+'</small>'+(last>orderPage633?btn('Next','page633:'+(orderPage633+1)):'')+'</div>'
 const list=batch.map(o=>btn('<span class="rowText633"><strong>'+escape(person(o).name)+'</strong><small>'+escape(describe(o))+'</small><small>'+escape(roomOf(o))+' · Break '+(o.b+1)+(past?' · '+date(o.day):'')+'</small></span><span class="rowMeta633"><b>#'+escape(o.id)+'</b>'+badge633(o)+(problem630(o)?'<small>Needs attention</small>':'')+'</span>'+icon(4),'pick:'+o.id,'row '+(o===focus?'selected':''))).join('')
 return btn('← Back to orders','back','back')+controls+'<div class="split orders633"><div class="panel">'+list+pages+'</div>'+watchOrder631(focus)+'</div>'
}
function watchOrder631(o){
 const state=status(o),issue=problem630(o),who=person(o)
 const delivery=o.fulfilment==='Delivered'||['Dispatched','Delivered','Returned','Missing','Incorrect','Damaged'].includes(o.status)||(!fulfilled630(o)&&cls(o))
 const canCancel=cancellable641(o)
 const entries=s.log.filter(e=>e.id===o.id).map(e=>({at:e.at,text:e.kind}))
 for(const event of s.audit||[]){
  if(typeof event!=='string'||!event.split(/[^A-Za-z0-9]+/).includes(o.id))continue
  const [at,by,action]=event.split(' · ')
  if(by&&action)entries.push({at,text:by+' · '+action})
 }
 entries.sort((a,b)=>String(a.at).localeCompare(String(b.at)))
 const activity='<ol class="orderEvents631">'+entries.map(e=>'<li><strong>'+escape(e.text)+'</strong><small>'+escape(e.at)+'</small></li>').join('')+'</ol>'+(entries.length?'':empty('No activity recorded.'))
 const amount=escape(Rules641.finance(o))+(o.actor641?' · Staff order by '+escape(o.actor641.name)+' · '+escape(o.actor641.role):'')
 const info='<div class="caption">ORDER ITEMS</div>'+lines(o).map(l=>'<div class="meal">'+photoTag(s.menu[l.i],l.i)+escape(name(l))+'<b>× '+l.q+'</b></div>').join('')+restriction(o)+(o.note?warn(escape(o.note)):'')+'<p>'+amount+' · '+money(o.total)+(o.method?' · '+escape(o.method):'')+'</p>'+
 (fulfilled630(o)?'<p class="done633">'+escape(o.status)+(o.collected?' · '+escape(o.collected):'')+'</p>':'')+
 (o.notes||[]).map(n=>'<p>'+escape(n)+'</p>').join('')+
 (o.issue||o.cancelReason?warn(escape(o.issue||o.cancelReason)+' · '+escape(o.verdict||o.caseStatus||(o.closed?'Closed':'Open'))):'')+
 (issue?btn(o.status==='Refund review'?'Review refund request':'Review issue','review630:'+o.id,'gold'):'')+
 (canCancel?btn('Cancel order','cancel:'+o.id,'outline danger'):'')+
 (!issue&&!o.issue&&!o.refund&&active(o)?btn('Report an issue','report:'+o.id):'')
 return '<section class="ticket watch631"><div class="line"><h2>#'+escape(o.id)+'</h2><i></i>'+badge633(o)+'</div><div class="who"><strong>'+escape(who.name)+'</strong><p>'+escape(who.code)+' · '+escape(roomOf(o))+' · '+(delivery?'Classroom delivery':'Canteen pickup')+'</p><p>'+date(o.day)+' · Break '+(o.b+1)+' · '+escape(s.breaks[o.b].service)+'</p></div><div class="line switch631">'+['Details','Activity'].map(x=>btn(x,'watch631:'+x,x===orderPane631?'gold':'outline')).join('')+'</div>'+(orderPane631==='Details'?info:activity)+'</section>'
}
function orders(){
 if(manager)return supervision633()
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
 return items.length?warn('<strong class="warning634">Restricted item · Check before serving</strong> · '+escape(items.join(', '))):''
}
function ticket(o){
 const state=status(o),br=s.breaks[o.b],delivery=cls(o),can=o.day===s.day&&active(o)
 const action={'In Queue':'Start preparing',Preparing:'Mark ready',Ready:delivery?'Dispatch class':'Verify pickup','Pending confirmation':'Review class'}[state]
 return '<section class="ticket"><div class="line"><h2>#'+o.id+'</h2><i></i><span class="status s'+stages.indexOf(state)+'">'+escape(state)+'</span></div><div class="who"><strong>'+escape(person(o).name)+'</strong><p>'+escape(roomOf(o))+' · '+(delivery?'Class delivery':'Canteen pickup')+'</p><p>'+date(o.day)+' · '+br.name+' · '+br.service+'</p></div><div class="caption">ORDER ITEMS</div>'+lines(o).map(l=>'<div class="meal">'+photoTag(s.menu[l.i],l.i)+escape(name(l))+'<b>× '+l.q+'</b></div>').join('')+restriction(o)+(o.note?warn(escape(o.note)):'')+(o.issue?warn(escape(o.issue)+' · '+escape(o.verdict||o.caseStatus||'Open')):'')+(can&&action?btn(action,'advance:'+o.id,'gold'):'')+btn('Order details','info:'+o.id)+(printable(o)?'<label class="paperLine">Paper '+select('paperLabel',sizes,labelFormat)+'</label>'+btn('Print label','labels:'+o.id):'')+'</section>'
}
function info(o){
 pop('#'+o.id+' · '+escape(person(o).name),'<p>'+date(o.day)+' · '+escape(person(o).code)+' · '+escape(roomOf(o))+'</p><p>'+escape(describe(o))+'</p><p>'+escape(o.status)+' · '+money(o.total)+'</p>'+bar((cancellable641(o)?btn('Cancel order','cancel:'+o.id,'outline danger'):'')+(!o.issue&&!o.refund&&o.status!=='Cancelled'&&(!manager||active(o)&&!problem630(o))?btn('Report issue','report:'+o.id):''))+box('Activity',s.log.filter(e=>e.id===o.id).reverse().map(e=>'<p>'+escape(e.at+' · '+e.kind)+'</p>').join('')||'No events yet'))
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
function classOrders(o,state){return s.orders.filter(r=>Rules641.inScope(s,r)&&r.day===s.day&&r.b===o.b&&roomOf(o)===roomOf(r)&&status(r)===state&&
 (state!=='Pending confirmation'||(o.dispatchBatch||1)===(r.dispatchBatch||1))&&
 (state!=='Ready'||Ops.dispatchable(s,r)))}
const outcome627=Ops.outcomes
// Unsaved changes to a bag stay separate from both the persisted flags and saved batch reviews.
let bulk643=null, draft643=null
function savedFlag(o){
 return o.exception&&o.exception!=='Delivered'?(o.pendingReturn||{reason:o.exception,note:'',quantities:lines(o).map(l=>l.q)}):null
}
const draftFlag=o=>draft643?draft643[o.id]:savedFlag(o)
const affected=v=>v.quantities.reduce((n,q)=>n+q,0)
function confirm643(groups){
 commit(d=>Object.assign(d,Ops.apply(d,{type:'confirmBags',groups,employee:actor().code,day:s.day})),'Distribution confirmed')
 bulk643=draft643=null
}
function startBulk643(groups){
 bulk643=groups.map(g=>{
  const records=Object.fromEntries(g.ids.map(id=>[id,savedFlag(current(id))]))
  return {...g,records,flagged:Object.values(records).some(Boolean)}
 })
 showBulk643()
}
function showBulk643(){
 draft643=null
 const missing=bulk643.some(g=>g.flagged&&!g.reviewed)
 let n=0,total=0
 const list=bulk643.map((g,i)=>{
  const count=Object.values(g.records).reduce((m,v)=>m+(v?affected(v):0),0)
  total+=g.ids.reduce((m,id)=>m+lines(current(id)).reduce((k,l)=>k+l.q,0),0)
  n+=count
  return '<div class="bag643"><div><strong>Grade '+escape(g.room)+' · '+escape(s.breaks[g.b].name)+' · Batch '+g.batch+'</strong><small>'+g.ids.length+(g.ids.length===1?' package':' packages')+' · '+(g.flagged&&!g.reviewed?'Review required':g.reviewed?'Reviewed':'No exceptions recorded')+'</small>'+(count?'<small class="reason627">'+count+' affected item'+(count===1?'':'s')+'</small>':'')+'</div>'+btn('Review','review643:'+i)+'</div>'
 }).join('')
 bagModal627('Confirm Distribution','<small>Review bags with missing or returned meals. Changes are saved only when you confirm.</small><div class="batch643">'+list+'</div><div class="bagInfo627"><strong>'+ (total-n)+' of '+total+' items presumed distributed</strong><small>'+n+' affected · '+(missing?'Review flagged bags to continue.':n?'Exceptions go to Meal Issues for follow-up.':'Ready to confirm.')+'</small></div><div class="flow71 actions643">'+btn('Cancel','close')+'<button class="gold" data-act="confirm643" '+(missing?'disabled':'')+'>Confirm '+bulk643.length+(bulk643.length===1?' bag':' bags')+'</button></div>')
}
function review643(index){
 const g=bulk643[index]
 draft643=structuredClone(g.records)
 dispatch(current(g.ids[0]))
}
function save643(id){
 const g=bulk643.find(g=>g.ids.includes(id))
 g.records=draft643;g.reviewed=true
 showBulk643()
}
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
 if(!sent&&embedded&&window.reviewReady71){modal.close();return window.reviewReady71(o.id)}
 if(!sent&&s.orders.some(r=>r.day===s.day&&r.b===o.b&&roomOf(o)===roomOf(r)&&(['In Queue','Preparing'].includes(status(r))||status(r)==='Ready'&&!Ops.dispatchable(s,r))))return pop('Classroom not ready','Finish preparing all orders for this class and break before dispatch.')
 const title='Grade '+escape(roomOf(o))+' · '+escape(s.breaks[o.b].name)+' · Batch '+(sent?o.dispatchBatch||1:Ops.nextBatch(s,o))
 const print=btn('Print Bag Label','bag624:'+o.id,'bagLink627')
 const orders=rows.map(r=>'<div class="order627">'+bagRow627(r)+restriction(r)+'</div>').join('')
 if(!sent)return bagModal627(title,'<div class="bagInfo627"><strong>'+rows.length+' ready for dispatch</strong><small>Includes the entire classroom for this break, regardless of filters.</small></div><div class="scroll627">'+orders+'</div>'+btn('Dispatch Classroom','dispatch:'+o.id,'gold')+print)
 const start=rows.map(r=>r.dispatchedAt).filter(Boolean).sort()[0]
 const marked=rows.filter(draftFlag)
 const total=rows.flatMap(lines).reduce((sum,l)=>sum+l.q,0),missing=marked.reduce((sum,r)=>sum+affected(draftFlag(r)),0)
 bagModal627(title,'<div class="bagInfo627"><strong>'+rows.length+' dispatched'+(start?' at '+escape(start.slice(-5)):'')+(o.dispatchedBy?' · '+escape(o.dispatchedBy):'')+'</strong>'+(o.dispatchReason?'<small>Partial dispatch · '+escape(o.dispatchReason)+' · '+escape(o.dispatchComment)+'</small>':'')+'<small>Confirm when the bag returns. Record only returned packages and known issues.</small></div>'+
 '<div><strong>Recorded exceptions · '+marked.length+'</strong>'+marked.map(r=>'<div class="order627"><div>'+bagRow627(r)+'<small class="reason627">'+escape(outcome627[draftFlag(r).reason]+' · '+lines(r).map((l,i)=>draftFlag(r).quantities[i]?draftFlag(r).quantities[i]+' × '+name(l):'').filter(Boolean).join(', ')+(draftFlag(r).note?' · '+draftFlag(r).note:''))+'</small></div>'+btn('Remove','unmark627:'+r.id,'bagLink627')+'</div>').join('')+(marked.length?'<small role="status">'+(draft643?'Pending confirmation':'Saved automatically')+'</small>':'')+'</div>'+
 (marked.length<rows.length?btn('+ Record Returned Meal','return627:'+o.id):'')+
 '<details><summary>View Orders ('+rows.length+')</summary><div class="scroll627">'+orders+'</div></details>'+
 '<div class="bagCounts627"><span>Presumed distributed</span><b>'+(total-missing)+' of '+total+' items'+'</b></div>'+
 (draft643?'<div class="actions643">'+btn('Back','discard643')+btn('Save Review','save643:'+o.id,'gold')+'</div>':btn('Confirm Distribution','deliver:'+o.id,'gold'))+print)
}
function findReturn627(o){
 const rows=classOrders(o,'Pending confirmation').filter(r=>!draftFlag(r))
 bagModal627('Record Returned Meal','<strong>Grade '+escape(roomOf(o))+' · '+escape(s.breaks[o.b].name)+'</strong>'+
 field('Package label or student',input('bagSearch627','','search','placeholder="Scan or enter order ID or student name" autocomplete="off"'))+
 '<div class="scroll627" id="bagMatches627" aria-live="polite"></div><div id="items643" hidden></div>'+
 field('Reason',select('bagReason627',Object.entries(outcome627),'Returned'))+
 '<label class="field"><span id="label643">Additional notes (optional)</span><textarea rows="2" maxlength="360" id="note643" placeholder="Add details for the operations team"></textarea></label>'+
 '<div class="actions643">'+btn('Back','advance:'+o.id,'bagLink627')+'<button class="gold" id="bagRecord627" disabled>Record Exception</button></div>')
 const search=$('#bagSearch627'),matches=$('#bagMatches627'),save=$('#bagRecord627'),items=$('#items643'),reason=$('#bagReason627'),note=$('#note643')
 let selected
 function validate(){
  const other=reason.value==='Other'
  $('#label643').textContent=other?'Specify reason *':'Additional notes (optional)'
  note.required=other
  save.disabled=!selected||!quantities().some(Boolean)||items.querySelector(':invalid')!==null||other&&!note.value.trim()
 }
 function quantities(){
  if(!selected)return []
  if($('#all643').checked)return lines(selected).map(l=>l.q)
  return $$('#itemList643 input[type=number]').map(x=>x.disabled?0:Number(x.value))
 }
 function choose(r){
  selected=r
  items.hidden=!selected
  if(!r){items.innerHTML='';validate();return}
  const ls=lines(r),total=ls.reduce((n,l)=>n+l.q,0)
  items.innerHTML='<b>Affected meals</b><label><input type="radio" name="coverage" id="all643" checked> Entire package ('+total+')</label>'+(total>1?'<label><input type="radio" name="coverage" id="some643"> Specific meals</label><div id="itemList643" hidden>'+ls.map(l=>'<div><label><input type="checkbox"> '+escape(name(l))+' × '+l.q+'</label><input aria-label="Affected quantity of '+escape(name(l))+'" type="number" min="1" max="'+l.q+'" value="1" disabled '+(l.q===1?'hidden':'')+'></div>').join('')+'</div>':'')
  validate()
 }
 items.oninput=e=>{
  const list=$('#itemList643')
  if(list){
   list.hidden=$('#all643').checked
   for(const x of list.children)x.lastElementChild.disabled=list.hidden||!x.querySelector('input').checked
  }
  validate()
 }
 reason.onchange=note.oninput=validate
 function show(){
   const value=search.value.trim().toLowerCase().replace(/^#/,'')
   const exact=rows.find(r=>r.id.toLowerCase()===value||r.id.toLowerCase().replace(/^t/,'')===value)
   const found=exact?[exact]:rows.filter(r=>[person(r).name,r.id].some(x=>x.toLowerCase().includes(value)))
   choose(exact)
   matches.innerHTML=found.map(r=>'<button type="button" aria-pressed="'+(r===selected)+'">'+bagRow627(r)+'</button>').join('')||'<small>No unreported order found in this bag.</small>'
   matches.querySelectorAll('button').forEach((node,i)=>node.onclick=()=>{
     matches.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',String(x===node)))
     choose(found[i])
   })
 }
 search.oninput=show;search.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();show()}}
 save.onclick=()=>{try{validate();if(!save.disabled)mark627(selected,{reason:reason.value,quantities:quantities(),note:note.value.trim()})}catch(e){fail(e)}}
 show();search.focus()
}
function mark627(o,v){
 assert(s.permissions.collect&&cls(o)&&o.day===s.day&&o.status==='Dispatched','This bag is unavailable.')
 assert(!v||Object.hasOwn(outcome627,v.reason),'Invalid exception.')
 if(draft643){draft643[o.id]=v;return dispatch(o)}
 commit(d=>{
   const r=d.orders.find(r=>r.id===o.id)
   if(v){r.exception=v.reason;r.pendingReturn=v}
   else {delete r.exception;delete r.pendingReturn}
   log(d,r,v?'Pending · '+v.reason:'Exception removed')
 },'Classroom review saved')
 dispatch(current(o.id))
}
function distribute(o,cmd){
 assert(s.permissions.collect&&cls(o)&&o.day===s.day,'Check distribution permissions.')
 assert(cmd==='dispatch'?status(o)==='Ready':o.status==='Dispatched','This bag was already updated.')
 const rows=classOrders(o,status(o)),exceptions={}
 if(cmd==='deliver')return confirm643([{room:roomOf(o),b:o.b,batch:o.dispatchBatch||1,ids:rows.map(x=>x.id),records:Object.fromEntries(rows.map(r=>[r.id,savedFlag(r)])),reviewed:true}])
 commit(d=>{
 Object.assign(d,Ops.apply(d,{type:cmd,room:roomOf(o),b:o.b,exceptions,batch:o.dispatchBatch,employee:actor().code,ids:rows.map(x=>x.id)}))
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
 const cases=cmReview?issues630().filter(o=>matches(o)&&(cmReview!=='today'||o.day===s.day)):s.orders.filter(o=>window.tdcKitchenAlert636(o)||o.kitchenChange||o.newOrder||o.cancelReason||o.status==='Cancelled').filter(o=>matches(o)).reverse()
 const visible=cases.filter(o=>cmReview||showAll||alerts().includes(o))
 return filters(search('Order, student or meal'),rooms(),cmReview?btn('All requests','reset630'):btn(showAll?'Open only':'Include history','allCases'))+visible.map(o=>box('#'+o.id+' · '+escape(person(o).name),'<p>'+date(o.day)+' · '+escape(roomOf(o))+' · '+escape(describe(o))+'</p>'+warn(escape([window.tdcKitchenAlert636(o)?o.issue:null,o.cancelReason,o.kitchenChange&&!o.acknowledged?o.kitchenChange:'',o.newOrder&&!o.seen?'New order':''].filter(Boolean).join(' · ')||status(o)))+'<p>'+escape(o.verdict||o.caseStatus||'Open')+'</p>'+(o.notes||[]).map(n=>'<p>'+escape(n)+'</p>').join('')+bar(btn('View','info:'+o.id)+(o.kitchenChange&&!o.acknowledged||o.newOrder&&!o.seen||o.status==='Cancelled'&&!o.cancelSeen?btn('Acknowledge','ack:'+o.id):'')+(window.tdcKitchenAlert636(o)&&!o.closed&&!o.verdict?btn('Review issue','outcome:'+o.id,'gold'):'')))).join('')+(visible.length?'':empty('No matching requests.'))+(cmReview?(cmReview==='all'?box('Stock shortages',stocks630().filter(x=>x.left<0||x.off).map(x=>item630(x.m.name,'Break '+(x.b+1),'meal630:'+x.i+':'+x.b,stockText(x))).join('')||'No shortages'):''):box('Stock alerts',low().filter(x=>slot<0||slot===x.b).map(({m,b,left})=>'<p>'+escape(m.name)+' · Break '+(b+1)+' · '+left+' left</p>').join('')||'Stock levels are above thresholds.'))
}
let showAll=false
let bagSelection71=null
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
 frame.style.cssText='position:fixed;left:-10000px;top:0;width:900px;height:1000px;border:0;pointer-events:none'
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
 const bagName=bag&&(first.status==='Dispatched'?'Batch '+(first.dispatchBatch||1):rows.every(r=>Ops.dispatchable(s,r))?'Batch '+Ops.nextBatch(s,first):'Packing list')
 const html=bag?'<article><b>TDC · Classroom Delivery</b><strong>Grade '+escape(roomOf(first))+'</strong><div>'+date(first.day)+' · '+escape(s.breaks[first.b].name)+'</div><strong>'+bagName+' · '+bag.length+' orders</strong></article>':rows.map(o=>'<article><b>TDC · #'+o.id+' · Break '+(o.b+1)+'</b><strong>'+escape(person(o).name)+' · '+escape(roomOf(o))+'</strong><div>'+escape(person(o).code)+' · '+date(o.day)+'</div><div>'+escape(describe(o))+'</div><b>'+(cls(o)?'Class delivery':'Pickup')+'</b>'+barcode(o.id)+'</article>').join('')
 const version=raw
 preview(html,'@page{size:'+(roll?'auto':w+'mm '+h+'mm')+';margin:0}article{width:'+(roll?w-8:w)+'mm;'+(roll?'':'height:'+h+'mm;')+'padding:1.6mm;display:flex;flex-direction:column;justify-content:center;font-size:'+(roll?10:h<=32?7.4:h<=45?9:11)+'pt;line-height:1.16;overflow-wrap:anywhere}article>*{flex-shrink:0}article svg{height:5mm;width:100%;max-width:65mm;margin:0 auto}strong{font-size:1.12em}article+article{break-before:page}@media screen{article{outline:1px dashed #999;margin:8px}}',()=>{
 assert(version===raw,'Orders changed. Check history before reprinting.')
 if(bag)return commit(d=>log(d,first,'Classroom bag label · '+roomOf(first)+' · '+bagName+' · '+bag.length+' orders'),'Bag label printed')
 commit(d=>{for(const item of rows){const o=d.orders.find(r=>r.id===item.id);o.printed??=[];o.printed.push({key:labelKey(item),at:stamp(),by:actor().code,copies,format:labelFormat});log(d,o,'Printed '+copies+' · '+labelFormat)}},'Print history saved')
 },roll?w:0)
}
function printLog(){pop('Print history',!labels.some(o=>o.printed?.length)?empty('No labels have been printed yet.'):table(['Order','When','Staff','Labels'],labels.flatMap(o=>(o.printed||[]).map(r=>[o.id,r.at,escape(r.by),r.copies+' × '+escape(r.format)])))+(embedded?'' : bar(btn('Back','labels'))))}

let stockFilter='All items',stockSlot=slot>=0?slot:0
const categories=['Bakery','Burgers','Beverages','Chicken','Pizza','Other']
const category=m=>m.category||categories[/burger/i.test(m.name)?1:/juice|milk|water/i.test(m.name)?2:/pizza/i.test(m.name)?4:/chicken/i.test(m.name)?3:/croissant|sandwich|wrap|bread|pancake/i.test(m.name)?0:5]
let layout632=localStorage.menuLayout632||'List',state632='All meals',cat632='',editing632=null,dirty632=false,removed632=false
const drafts632=new Map()
const scopedMeal=m=>Rules641.inScope(s,m)
const cats632=()=>s.categories632||[...new Set(categories.concat(s.menu.filter(scopedMeal).map(category)))]
const controls632=(names,value,key)=>names.map((v,i)=>btn(escape(v),key+':'+i,v===value?'gold':'outline')).join('')
const count632=(label,n,key)=>btn('<small>'+label+'</small><strong>'+n+'</strong>',key,'metric632')
const affected632=i=>s.orders.filter(o=>o.day>=s.day&&active(o)&&!historic(o)&&lines(o).some(l=>l.i===+i)).length
const states632=['All meals','Active','Suspended']
function availability632(i,d){
 return [0,1].map(b=>'<p>Break '+(b+1)+' · '+(TDC.offered(s,d,b,+i)?Math.max(0,Ops.left(s,d,b,+i))+' left':'Unavailable')+'</p>').join('')
}
function menu(){
 const meals=s.menu.filter(scopedMeal),paused=meals.filter(m=>m.paused).length
 const cards=s.menu.map((m,i)=>{
  if(!scopedMeal(m))return ''
  if(!match(m.name,category(m))||cat632&&category(m)!==cat632||state632==='Active'&&m.paused||state632==='Suspended'&&!m.paused)return ''
  const days=m.days||[1,2,3,4,5],slots=m.slots||[0,1]
  const schedule=days.length===5?'Every school day':days.map(x=>['','Mon','Tue','Wed','Thu','Fri'][x]).join(' · ')
  const periods=slots.length===2?'Both breaks':slots.map(x=>'Break '+(x+1)).join(' · ')
  return '<article><button type="button" class="product632" data-act="view632:'+i+'" aria-label="View '+escape(m.name)+' details">'+(photoTag(m,i)||'<span class="fallback632">'+icon(7)+'</span>')+'<span><small>'+escape(category(m))+'</small><strong>'+escape(m.name)+'</strong><b>'+money(m.price)+'</b></span><span aria-hidden="true">›</span></button><div class="meta632"><span class="signal633 '+(m.paused?'off':'')+'">'+(m.paused?'Suspended':'Active')+'</span><span>'+periods+'</span><small>'+schedule+'</small></div><div class="actions632">'+btn('Edit Meal','editMeal:'+i)+btn(m.paused?'Reactivate':'Suspend','pause:'+i)+'</div></article>'
 }).join('')
 const views=['Grid','List'].map((text,i)=>'<button type="button" data-act="layout632:'+i+'" aria-label="'+text+' view" title="'+text+' view" aria-pressed="'+(layout632===text)+'">'+icon(i?9:8)+'</button>').join('')
 return '<div class="work632 catalog633"><div class="metrics632">'+states632.map((n,i)=>count632(n,[meals.length,meals.length-paused,paused][i],'state632:'+i)).join('')+'</div>'+filters(search('Search meals or categories'),select('cat632',[['','All categories'],...cats632()],cat632),select('state632',states632,state632),btn('Categories','cats632'),'<div class="views633">'+views+'</div>')+'<div class="products632 '+layout632+'">'+(cards||empty('No matching meals.'))+'</div></div>'
}
function manage632(){
 pop('Manage categories',cats632().map((c,i)=>{
 const n=s.menu.filter(m=>scopedMeal(m)&&category(m)===c).length
 return '<div class="actions632">'+input('rename632'+i,c,'text','aria-label="Category '+(i+1)+'" maxlength="36"')+btn('Rename','rename632:'+i)+(n?'<small>'+n+' meals</small>':btn('Delete','delete632:'+i))+'</div>'
 }).join('')+field('New category',input('add632','','text','maxlength="36"'))+btn('Add category','rename632:new','gold'))
}
const nutrients632=['Energy (kcal)','Protein (g)','Carbohydrates (g)','Fat (g)']
const declarations632=['Not yet verified','Declared allergens','No listed allergens declared by provider']
const price632=()=>{const v=$v('price'),n=Math.round(Number(v)*100);assert(/^\d+(\.\d{1,2})?$/.test(v)&&Number.isSafeInteger(n)&&n>0,'Enter a positive AED price with up to two decimal places.');return n}

const weekdays633=['Mon','Tue','Wed','Thu','Fri']
const allergens633=['Wheat','Milk','Eggs','Peanuts','Tree nuts','Soy','Sesame','Fish','Crustaceans','Mustard','Celery','Lupin','Molluscs','Sulphites']
const editorTabs633=['Meal details','Food information','Availability']
const area633=(k,v,hint)=>'<textarea rows="2" id="'+k+'" placeholder="'+escape(hint)+'">'+escape(v)+'</textarea>'
function choices633(name,items,chosen,radio=false){
 return '<div class="choices633 '+name+'633">'+items.map((label,j)=>'<label><input type="'+(radio?'radio':'checkbox')+'" name="'+name+'" value="'+j+'" '+(chosen.includes(j)?'checked':'')+'><span>'+escape(label)+'</span></label>').join('')+'</div>'
}
const checked633=name=>$$('.editor632 input[name="'+name+'"]:checked').map(x=>+x.value)
function mealForm(i){
 if(schoolMenu)$('.tabsStock633').hidden=true
 const m=s.menu[i]||{},n=affected632(i),add=i==='new'
 $('.add632')?.remove();editing632=i;dirty632=removed632=false
 $('.intro h1').textContent=add?'Add New Meal':'Edit Meal'
 const nutrition=!!(m.values632?.some(x=>x!==''&&x!=null)||m.nutrition)
 const oldAllergens=m.other632??m.allergens??''
 const declaration=m.declaration??declarations632[0]
 const de=Math.max(0,declarations632.indexOf(declaration))
 $('#view').innerHTML=`<div class="work632">
 ${bar(btn('← Menu Management','exit632'))}
 ${n?warn(n+' active '+(n===1?'order keeps its':'orders keep their')+' original name and price. Review availability before saving.'):''}
 <div class="editor632"><div class="sheet edit633">
 <div class="steps633" role="group" aria-label="Meal sections">${editorTabs633.map((v,k)=>btn('<span>'+(k+1)+'</span>'+v,'tab632:'+k)).join('')}</div>
 <section>
 <h3>Meal details</h3><small>* Required</small>
 ${field('Meal name *',input('product',m.name,'text','required maxlength="65" placeholder="e.g. Grilled Chicken Wrap"'))}
 <div class="pair632">${field('Price (AED) *',input('price',m.price?m.price/100:'','number','required step=".01" min=".01" placeholder="0.00"'))}
 ${field('Category *',select('category',[['','Choose a category'],...cats632()],add?'':category(m)).replace('<select ','<select required '))}</div>
 ${field('Description',area633('description',m.description,'Describe the meal for students and parents'))}
 <h4>Meal image <small>Optional</small></h4>
 <div class="drop633" id="upload633">
 <img alt="" id="filePreview633" hidden>
 <div><b id="fileName633">Drop an image here</b><small>JPEG or PNG</small></div>
 <input id="photo" type="file" accept="image/png,image/jpeg" hidden data-custom-upload>
 <button type="button" class="outline" id="browse633">Browse files</button>
 ${btn('Remove','remove632','remove633')}
 </div><p id="photoError633" role="alert" hidden></p>
 </section>
 <section hidden>
 <h3>Ingredients</h3>
 ${field('Provider ingredient list',area633('ingredients',m.ingredients,'Enter the ingredients supplied by the food provider'))}
 <h3>Allergen information</h3><small>Use the food provider’s declaration. Missing information does not mean allergen-free.</small>
 ${choices633('declaration',['Not yet verified','Contains declared allergens','No listed allergens declared by the provider'],[de],true)}
 <div id="known632">${choices633('allergy',allergens633,m.allergy||[])}
 ${field('Additional allergens',area633('other632',oldAllergens,'Other allergens listed by the provider'))}</div>
 <p class="prior633" id="prior633" hidden></p>
 ${field('Cross-contact information',area633('contact632',m.contact632,'May contain traces of…'))}
 <h3>Nutrition</h3>
 <label class="enable633"><input id="hasNutrition633" type="checkbox" ${nutrition?'checked':''}> Nutritional information available</label>
 <div id="nutrition633">${choices633('basis',['Per portion','Per 100 g'],[m.basis==='Per 100 g'?1:0],true)}
 <small>Leave unknown values blank. Enter zero only if confirmed.</small>
 <div class="pair632">${nutrients632.map((v,j)=>field(v,input('nut'+j,m.values632?.[j],'number','min="0" step="any" placeholder="Not provided"'))).join('')}</div>
 ${field('Additional nutritional information',area633('notes632',m.notes632??m.nutrition,'Optional provider notes'))}</div>
 </section>
 <section hidden>
 <h3>School days *</h3><small>Select the days this meal is offered.</small>
 ${choices633('days',weekdays633,(m.days||[1,2,3,4,5]).map(d=>d-1))}
 <h3>Available breaks *</h3>
 ${choices633('slots',['Break 1','Break 2'],m.slots||[0,1])}
 <h3>Availability period</h3>
 ${choices633('period',['Ongoing availability','Specific date range'],[m.from||m.until?1:0],true)}
 <div class="pair632" id="range633">${field('From',input('from',m.from,'date'))+field('Until',input('until',m.until,'date'))}</div>
 <div class="recap633"><b>Availability summary</b><p id="recap633"></p><small>Set daily quantities in ${schoolMenu?'Daily Availability':'Stock &amp; Availability'}.</small></div>
 </section>
 <div class="foot633">${btn('Cancel','exit632','outline')}
 <span></span><button class="outline" id="back633" type="button">Back</button>
 ${add?'<button type="button" class="gold" id="next633">Continue →</button>':''}
 ${btn(add?'Create meal':'Save changes','saveMeal:'+i,'gold')}</div>
 </div>
 <aside class="sheet preview632"><small>Family menu preview</small>
 <div class="sample633"><img class="thumb" id="image632" alt="" hidden><span id="emptyPhoto633">${icon(7)}</span>
 <div id="summary632"></div></div><p id="desc632"></p>
 <small id="schedule632"></small>
 </aside></div></div>`
 const form=$('.edit633')
 form.photo633=photo(m,i)||''
 form.querySelector('#browse633').onclick=()=>$('#photo').click()
 $('#photo').onchange=e=>{if(e.target.files.length)readImage633([...e.target.files])}
 const drop=$('#upload633')
 drop.ondragover=e=>{e.preventDefault();drop.classList.add('drag633')}
 drop.ondragleave=()=>drop.classList.remove('drag633')
 drop.ondrop=e=>{e.preventDefault();drop.classList.remove('drag633');readImage633(e.dataTransfer.files)}
 form.oninput=e=>{
  if(e.target.id==='photo')return
  dirty632=true;clearError633();preview632()
 }
 form.onchange=e=>{if(e.target.id!=='photo'){dirty632=true;preview632()}}
 $('#back633').onclick=()=>tab633(form.step633-1)
 if(add)$('#next633').onclick=()=>tab633(form.step633+1)
 displayPhoto633()
 preview632()
 tab633(0,true)
}
function displayPhoto633(){
 const f=$('.edit633'),src=f.photo633
 for(const el of [$('#image632'),$('#filePreview633')]){
  el.hidden=!src
  if(src)el.src=src;else el.removeAttribute('src')
 }
 $('#emptyPhoto633').hidden=!!src
 $('#fileName633').textContent=f.name633||(src?'Current meal image':'Drop an image here')
 $('#browse633').textContent=src?'Replace':'Browse files'
 $('.remove633').hidden=!src
}
function clearPhoto633(){
 const f=$('.edit633')
 f.photo633=f.name633='';dirty632=removed632=true
 $('#photo').value='';$('#photoError633').hidden=true
 displayPhoto633()
}
async function readImage633(files){
 const f=$('.edit633')
 if(f.busy633)return
 f.busy633=true
 const file=files[0],err=$('#photoError633')
 $('#photo').value=''
 err.hidden=true
 const busy=$$('.edit633 button:not(.steps633 button)')
 busy.forEach(b=>b.disabled=true)
 $('#browse633').textContent='Reading…'
 try{
  if(files.length!==1||!['image/png','image/jpeg'].includes(file.type))throw Error()
  const image=await createImageBitmap(file)
  if(!f.isConnected){image.close();return}
  const c=document.createElement('canvas'),scale=Math.min(1,480/Math.max(image.width,image.height))
  c.width=Math.max(1,Math.round(image.width*scale));c.height=Math.max(1,Math.round(image.height*scale))
  const ctx=c.getContext('2d')
  ctx.fillStyle='#fff';ctx.fillRect(0,0,c.width,c.height);ctx.drawImage(image,0,0,c.width,c.height);image.close()
  f.photo633=c.toDataURL('image/jpeg',.82);f.name633=file.name
  dirty632=true;removed632=false
 }catch{
  err.textContent='Choose one readable JPEG or PNG file. The current image is unchanged.'
  err.hidden=false
 }finally{
  f.busy633=false;busy.forEach(b=>b.disabled=false)
  if(f.isConnected)displayPhoto633()
 }
}
function preview632(){
 const declared=checked633('declaration')[0]===1,limited=checked633('period')[0]===1
 $('#known632').hidden=!declared
 const prior=$('#prior633')
 prior.hidden=declared||(!checked633('allergy').length&&!$v('other632'))
 prior.textContent='Previously listed: '+[...checked633('allergy').map(x=>allergens633[x]),$v('other632')].filter(Boolean).join(', ')+'. Review under “Contains declared allergens” before changing the declaration.'
 $('#nutrition633').hidden=!$('#hasNutrition633').checked
 $('#range633').hidden=!limited
 const days=checked633('days'),br=checked633('slots')
 const recap=[days.length===5?'Every school day':days.map(d=>weekdays633[d]).join(', ')||'No days selected',br.length===2?'Both breaks':br.map(b=>'Break '+(b+1)).join('')||'No breaks selected',limited?[$v('from')&&'From '+$v('from'),$v('until')&&'Until '+$v('until')].filter(Boolean).join(' · ')||'Choose dates':'Ongoing'].join(' · ')
 $('#summary632').innerHTML='<b>'+escape($v('product')||'Meal name')+'</b><small>'+escape($v('category')||'Choose a category')+'</small><strong>'+($v('price')?money(Math.round(100*+$v('price'))):'AED —')+'</strong>'
 $('#desc632').textContent=$v('description')
 $('#recap633').textContent=$('#schedule632').textContent=recap
}
function clearError633(){
 $('.edit633 .err632')?.remove()
 for(const el of $$('.edit633 [aria-invalid]')){el.removeAttribute('aria-invalid');el.removeAttribute('aria-describedby')}
}
function error633(selector,message){
 const el=$(selector)
 tab633($$('.edit633 section').indexOf(el.closest('section')),true)
 const host=el.closest('.field,.choices633')||el
 host.insertAdjacentHTML('afterend','<p class="err632" id="fieldError633" role="alert">'+escape(message)+'</p>')
 el.setAttribute('aria-invalid','true');el.setAttribute('aria-describedby','fieldError633')
 el.focus({preventScroll:true});host.scrollIntoView({block:'center'})
 return false
}
function validate633(last){
 clearError633()
 if(!$v('product')||/[<>]/.test($v('product')))return error633('#product','Enter a meal name without < or >.')
 try{price632()}catch(err){return error633('#price',err.message)}
 if(!$v('category'))return error633('#category','Choose a category.')
 if(last<1)return true
 const declared=checked633('declaration')[0],hasNames=checked633('allergy').length||$v('other632')
 if(declared===1&&!hasNames)return error633('#other632','Choose an allergen or enter a provider declaration.')
 if(declared===2&&hasNames)return error633('[name=declaration]:checked','Review and clear prior allergens before selecting this option.')
 if($('#hasNutrition633').checked){
  for(let j=0;j<4;j++)if(!$('#nut'+j).validity.valid)return error633('#nut'+j,'Enter a nonnegative number or leave blank.')
 }
 if(last<2)return true
 for(const k of ['days','slots'])if(!checked633(k).length)return error633('[name='+k+']','Choose at least one '+(k==='days'?'day.':'break.'))
 if(checked633('period')[0]===1){
  const from=$v('from'),until=$v('until')
  if(!from&&!until)return error633('#from','Enter a start or end date.')
  if(from&&until&&from>until)return error633('#until','End date must be on or after the start date.')
 }
 return true
}
function tab633(k,force=false){
 const f=$('.edit633'),add=editing632==='new'
 if(!force&&add&&k>f.step633&&!validate633(k-1))return
 clearError633()
 f.step633=k
 $$('.edit633 section').forEach((el,j)=>el.hidden=j!==k)
 $$('.steps633 button').forEach((el,j)=>el.setAttribute('aria-pressed',String(k===j)))
 $('#back633').hidden=!k
 if(add){$('#next633').hidden=k===2;$('.edit633 [data-act^="saveMeal:"]').hidden=k!==2}
 scrollTo(0,0)
}
function leave632(){
 if((dirty632||drafts632.size)&&!confirm('Discard unsaved changes?'))return false
 editing632=null;dirty632=false;drafts632.clear();return true
}
if(schoolMenu)schoolHost.leaveMenu=leave632
life652.on(window,'beforeunload',e=>{if((!schoolMenu||schoolHost.isConnected)&&(dirty632||drafts632.size)){e.preventDefault();e.returnValue=''}},schoolMenu?{signal:schoolHost.closest('main').lifetime?.signal}:undefined)
function checks(key,labels,values){
 return bar(labels.map(([n,label])=>'<label><input type="checkbox" name="'+key+'" value="'+n+'" '+(!values||values.includes(n)?'checked':'')+'>'+label+'</label>').join(''))
}

async function saveMeal(i){
 requireMenuAccess()
 const f=$('.edit633')
 if(!f||f.busy633||editing632!==i||!validate633(2))return
 const m={...s.menu[i],price:price632(),name:$v('product')}
 for(const k of ['category','description','ingredients','other632','contact632'])m[k]=$v(k)
 m.declaration=declarations632[checked633('declaration')[0]]
 m.allergy=checked633('allergy')
 const names=m.allergy.map(j=>allergens633[j]).concat(m.other632).filter(Boolean)
 m.allergens=[m.declaration===declarations632[1]?'Contains':m.declaration,...names,m.contact632&&'Cross-contact: '+m.contact632].filter(Boolean).join(' · ')
 const nutrition=$('#hasNutrition633').checked
 if(!nutrition&&(m.nutrition||m.values632?.some(Boolean))&&!confirm('Remove nutritional information for this meal?'))return
 m.basis=checked633('basis')[0]?'Per 100 g':'Per portion'
 m.notes632=nutrition?$v('notes632'):''
 m.values632=nutrients632.map((_,j)=>nutrition?$v('nut'+j):'')
 m.nutrition=[m.values632.some(Boolean)?m.basis:'',...m.values632.map((v,j)=>v&&nutrients632[j]+': '+v),m.notes632].filter(Boolean).join(' · ')
 m.days=checked633('days').map(j=>j+1);m.slots=checked633('slots')
 for(const k of ['from','until'])m[k]=checked633('period')[0]?$v(k):''
 if(removed632){m.photo='';m.noImage=true}
 else if(f.name633){m.noImage=false;m.photo=f.photo633}
 const button=$('.edit633 [data-act^="saveMeal:"]'),label=button.textContent
 f.busy633=button.disabled=true;button.textContent='Saving…'
 try{
  commit(d=>{
   if(i==='new'){m.baseline632=0;d.menu.push(m);d.stock.forEach(row=>row.push(0))}
   else{priceChange632(d,i,m.price);d.menu[i]=m}
  },i==='new'?'Meal created · set quantities in '+(schoolMenu?'Daily Availability':'Stock & Availability'):'Meal saved')
 }finally{
  f.busy633=button.disabled=false;button.textContent=label
 }
}
let standard633=false
const hasKey633=(i,b)=>Object.hasOwn(s.alloc,day+'-'+b+'-'+i)
const original633=(m,i,b)=>b===2?m.threshold??3:m.defaults632?.[b]??m.baseline632??(i===24?0:30)
const valid633=n=>n!==''&&Number.isInteger(+n)&&+n>=0&&+n<=999
function stockData632(){
 return s.menu.map((m,i)=>{
  const n=drafts632.get(i)??Ops.stock(s,day,stockSlot,i),used=Ops.committed(s,day,stockSlot,i),left=n-used,off=!TDC.offered(s,day,stockSlot,i)
  const status=!valid633(n)?'Invalid':left<0?'Shortage':TDC.stopped(s,day,stockSlot,i)?'Stopped':off?'Unavailable':!left?'Sold out':left<=(m.threshold??3)?'Running low':'Available'
  return {m,i,n,used,left,status,off}
 }).filter(x=>scopedMeal(x.m))
}
function amount633(k,n,label){
 return input('qty'+k,n,'number','step="1" min="0" max="999" inputmode="numeric" aria-label="'+escape(label)+'" data-stock="'+k+'"')
}
function stock(){
 if(stockFilter==='Suspended')stockFilter='Unavailable'
 const tabs=['Daily Availability','Standard Quantities'].map((label,i)=>'<button type="button" aria-pressed="'+(+standard633===i)+'" data-act="quantities633:'+i+'">'+label+'</button>').join('')
 const info=standard633?'Starting quantities for future school days. Today and saved daily changes stay as they are. Set the warning level to 0 for sold-out alerts only.':'Set the total portions offered through TDC for this date and break. Ordered portions are already included.'
 const schoolDates=allDays(),index=schoolDates.indexOf(day)
 const step=n=>'<button type="button" class="outline" aria-label="'+(n<0?'Previous':'Next')+' school day" data-act="step634:'+n+'" '+(schoolDates[index+n]?'':'disabled')+'>'+icon(4)+'</button>'
 const picker='<div class="date634">'+step(-1)+days('day',day,schoolDates)+step(1)+'</div>'
 const meal634=(m,i)=>'<div class="meal634">'+(photoTag(m,i)||icon(14))+'<b>'+escape(m.name)+'</b></div>'
 const tools=standard633?filters(search('Search meals')):filters(picker,select('stockSlot',[[0,'Break 1'],[1,'Break 2']],stockSlot),search('Search meals'),select('stockFilter',['All items','Available','Running low','Sold out','Shortage','Low / sold out','Stopped','Unavailable'],stockFilter))
 const rows=standard633?s.menu.flatMap((m,i)=>!scopedMeal(m)||!match(m.name)?[]:[[meal634(m,i),...[0,1,2].map(b=>{
   const k=i+'-'+b
   return amount633(k,drafts632.get(k)??original633(m,i,b),m.name+' '+['Break 1','Break 2','Low-stock warning'][b])
 })]]):stockData632().filter(x=>match(x.m.name)&&(!stockFilter||stockFilter==='All items'||stockFilter===x.status||stockFilter==='Low / sold out'&&!x.off&&x.left<=(x.m.threshold??3))).map(({m,i,n,used})=>[
 meal634(m,i)+(day!==s.day?'<small class="source633">'+(hasKey633(i,stockSlot)?'Daily change':'Standard')+'</small>':''),amount633(i,n,m.name+' total quantity'),used,'<b id="left632'+i+'"></b>','<span id="status632'+i+'"></span>'])
 const titles=standard633?['Meal','Break 1','Break 2','Low-stock warning']:['Meal','Quantity','Ordered','Remaining','Status']
 const stockTabs=schoolMenu?'':'<div class="tabsStock633">'+tabs+'</div>'
 return '<div class="work632 stock633">'+stockTabs+'<p class="explain633">'+info+'</p>'+(standard633?'':'<div class="metrics632" id="totals632"></div>')+tools+'<div class="save633"><span id="pending632" role="status"></span>'+btn('Reset changes','reset632')+btn('Save Changes','saveStock','gold')+'</div><div class="sheet">'+(rows.length?table(titles,rows):empty('No matching meals.'))+'</div></div>'
}
function totals632(){
 const data=standard633?[]:stockData632(),count=t=>data.filter(x=>x.status===t).length
 const bad=[...drafts632.values()].some(n=>!valid633(n)),short=data.find(x=>x.left<0&&drafts632.has(x.i))
 const label=bad?'Enter whole portions from 0 to 999.':short?short.m.name+' needs at least '+short.used+' portions.':drafts632.size?drafts632.size+' unsaved '+(drafts632.size===1?'change':'changes'):'No unsaved changes'
 const pending=$('#pending632')
 pending.closest('.save633').classList.toggle('modified633',drafts632.size>0);pending.textContent=label;pending.classList.toggle('red',bad||!!short)
 for(const el of $$('[data-stock]'))el.setAttribute('aria-invalid',!valid633(el.value)||(!standard633&&data.find(x=>x.i===+el.dataset.stock).left<0))
 $('[data-act="saveStock"]').disabled=!drafts632.size||bad||!!short
 $('[data-act="reset632"]').disabled=!drafts632.size
 if(standard633)return
 const stats=['Available','Running low','Sold out'];if(count('Shortage'))stats.push('Shortage')
 $('#totals632').innerHTML=stats.map(t=>'<div class="metric632"><small>'+t+'</small><strong>'+count(t)+'</strong></div>').join('')
 for(const {i,left,status,off} of data){
  const tag=$('#status632'+i);if(!tag)continue
  $('#left632'+i).textContent=status==='Invalid'||off?'—':Math.max(0,left)
  if(day===s.day&&(schoolMenu?s.permissions.stock&&(!off||status==='Stopped'):status==='Stopped')){
   tag.className=''
   tag.innerHTML=btn(status+' · View','resume637:'+i,schoolMenu?'outline tag632 '+(status==='Available'?'':status==='Running low'?'low':'off'):'outline')
   continue
  }
  tag.textContent=status+(status==='Shortage'?' · '+(-left)+' short':'')
  tag.className='tag632 '+(status==='Available'?'':status==='Running low'?'low':'off')
 }
}
function saveStandard633(){
 requireRole();assert(s.permissions.stock,'Stock changes disabled.')
 assert(!['Suspended','Offboarding'].includes(s.admin66?.records[0].state),'School menu changes are suspended.')
 commit(d=>{
  for(const [key,v] of drafts632){
   const [i,b]=key.split('-').map(Number),m=d.menu[i]
   assert(valid633(v),'Enter whole portions from 0 to 999.')
   if(b===2){m.threshold=+v;continue}
   m.defaults632??=[null,null];m.defaults632[b]=+v
   for(const day of allDays().slice(1)){
    const need=Ops.committed(d,day,b,i)
    assert(Ops.stock(d,day,b,i)>=need,m.name+' needs '+need+' portions for '+date(day)+' · Break '+(b+1)+'. Increase the standard quantity or save a daily change first.')
   }
  }
 },'Standard quantities saved')
}
function priceChange632(d,i,price){
 for(const o of d.orders)for(const l of o.lines)if(l.i===+i){l.price??=d.menu[i].price;l.name??=d.menu[i].name}
 d.menu[i].price=price
}
function allocate(changes){
 requireMenuAccess()
 commit(d=>{for(const [date,b,i,n] of changes){
 assert(scopedMeal(d.menu[i]),'Meal unavailable at this school.')
 assert(date>=s.day&&Number.isInteger(n)&&n>=0&&n<=999&&n>=Ops.committed(s,date,b,i),'Check '+s.menu[i].name+' on '+date+'. Allocation must be 0–999 and cover all commitments.')
 if(date===d.day)d.stock[b][i]=n;else d.alloc[date+'-'+b+'-'+i]=n
 }},changes.length+' daily changes saved')
}
function staff(){return ''}
function reports(){return '<div id="reports636"></div>'}
function settings(){
 const person=actor(),defaultPaper=localStorage['cm636paper:'+person.code]||'A4'
 const service=s.breaks.map((br,i)=>'<li><div><strong>'+escape(br.name)+'</strong><p>'+(s.delivery[s.day+'-'+i]?'Classroom delivery':'Fast Lane pickup')+'</p></div><div><p>Order by '+escape(br.cut)+'</p><strong>Serve at '+escape(br.service)+'</strong></div></li>').join('')
 const notifications='<label class="notify636"><span>Kitchen notification badge</span><input type="checkbox" id="badge630" '+(localStorage['cm630badge:'+person.code]==='off'?'':'checked')+'></label><p>Show a dot on the bell in Kitchen Operations. Alerts and meal issues stay available either way.</p><output id="notifySaved636" role="status"></output>'
 const paper='<p>Choose the paper size for reports. Kitchen lists and labels have separate settings in Kitchen Operations.</p>'+field('Report paper size',select('reportPaper636',['A4','A5','Letter'],defaultPaper).replace('aria-label="reportPaper636"','aria-label="Report paper size"'))+'<div class="save636">'+btn('Save preference','savePaper636','gold')+'<output id="paperSaved636" role="status"></output></div>'
 return '<div class="prefs636">'+box('My account',identity636())+box('Notifications',notifications)+box('Printing preferences',paper)+box('School service','<p>Service times and distribution are set by the school.</p><ul>'+service+'</ul>')+'</div>'
}
const schoolMenuActions=new Set(['go','close','editMeal','saveMeal','pause','toggle632','view632','layout632','state632','cats632','rename632','delete632','exit632','tab632','remove632','step634','reset632','saveStock','resume637'])
async function act(action,entry=false){
 const [cmd,id,extra]=action.split(':'),o=current(id)
 if(schoolMenu){
  assert(schoolMenuActions.has(cmd)&&actor(),'School menu action unavailable.')
  if(cmd==='go'){
   if(!pages.includes(id)||id===page||!leave632())return
   return navigate(id)
  }
 }
 if(manager&&['scope','hist','stage','go','overview'].includes(cmd))orderPage633=0
 if(page==='Dashboard'&&cmd==='up630')cmSlot=slot
 if(cmd==='go'&&id!=='More'&&manager&&!leave632())return
 if(cmd==='go'&&id==='Stock'){stockFilter='All items';stockSlot=slot>=0?slot:0}
 if(['rename632','delete632','toggle632','pause','saveStock','editMeal','saveMeal'].includes(cmd))requireMenuAccess()
 if(['view632','editMeal','saveMeal','pause','toggle632','resume637'].includes(cmd)&&!(id==='new'&&['editMeal','saveMeal'].includes(cmd)))assert(scopedMeal(s.menu[id]),'Meal unavailable at this school.')
 switch(cmd){
 case 'stock630':stockSlot=+id;break
 case 'reset630':cmReview='';term='';showAll=true;break
 case 'issue630':return issue631(o)
 case 'meal630':return meal631(stocks630().find(x=>x.i===+id&&x.b===+extra))
 case 'filter631':prep631(+id);modal.querySelector('[aria-pressed=true]').focus();return
 case 'resume637':if(leave632()){render();return availability637('All items',{i:+id,b:stockSlot})}return
 case 'availability630':return availability637(id)
 case 'review630':
  cmReview=id;showAll=false;room='';go('Requests')
  return
 case 'up630':slot=+id;return act('overview:Upcoming')
 case 'page633':
  orderPage633=+id;selected='';detail=false;render();$('.orders633 .row')?.focus({preventScroll:true});$('.orders633')?.scrollIntoView({block:'start'});return
 case 'resetOrders633':
  day=scope==='Current'?s.day:scope==='History'?'':nextDay()||s.day;
  room=term=selected='';slot=-1;stage=historyType='All';orderPage633=0;ss[ns+'room']='';ss[ns+'slot']=slot;params.set('slot',slot);history.replaceState(null,'','?'+params+location.hash);break
 case 'go':
 if(manager&&entry&&window.tdcSections?.mobile&&id==='Settings'){
  if(!leave632())return
  if(location.hash!=='#'+id)history.pushState(null,'','#'+id)
  route();window.tdcSections?.mount(true);return
 }
 if(manager&&id==='Orders'&&!managerViews.has('Orders')){room='';ss[ns+'room']='';stage='All';orderPane631='Details'}return navigate(id)
 case 'close':return modal.close()
 case 'profile':return profile()
 case 'exit636':
  ss.removeItem(ns+role);ss.removeItem('cm630return')
  return nav652.replace('demo.html')
 case 'savePaper636':
  localStorage['cm636paper:'+actor().code]=$v('reportPaper636')
  $('#paperSaved636').textContent='Report preference saved.'
  return

 case 'overview':orderPane631='Details';stage=id==='Upcoming'?'Scheduled':id;scope=id==='Upcoming'?'Upcoming':id==='Completed'?'History':'Current';historyType=id==='Completed'?'Completed':'All';room='';go('Orders');if(scope==='Upcoming')day=nextDay()||day;break
 case 'break':slot=+id;ss[ns+'slot']=slot;scope='Current';room='';stage='In Queue';return go('Orders')
 case 'low':stockFilter='Low / sold out';stockSlot=slot>=0?slot:low()[0]?.b??0;return go('Stock')
 case 'nextPrep':return prep631(slot)
 case 'clear':room='';term='';ss[ns+'room']='';break
 case 'scope':scope=id;detail=false;orderPane631='Details';historyType='All';stage=manager?'All':'In Queue';day=id==='Upcoming'?nextDay()||s.day:id==='History'?'':s.day;break
 case 'hist':historyType=id;break
 case 'stage':orderPane631='Details';stage=id;selected='';break
 case 'watch631':orderPane631=id;break
 case 'pick':orderPane631='Details';selected=id;detail=!manager||narrow633();priorY=scrollY;render();if(manager?detail:innerWidth<1000){scrollTo(0,0);$('.opened .back')?.focus({preventScroll:true})}else if(manager)$('.orders633 .selected')?.focus({preventScroll:true});return
 case 'back':detail=false;render();scrollTo(0,priorY);if(manager)$('.orders633 .selected')?.focus({preventScroll:true});return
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
 case 'printClass':return printLabels(s.orders.filter(r=>r.day===o.day&&r.b===o.b&&roomOf(r)===roomOf(o)&&(!bagSelection71||bagSelection71.includes(r.id))&&['In Queue','Preparing','Ready'].includes(status(r))))
 case 'bagPreview':return printLabels(classOrders(o,status(o)))
 case 'review643':return review643(+id)
 case 'save643':return save643(id)
 case 'discard643':return showBulk643()
 case 'confirm643':return confirm643(bulk643)
 case 'return627':return findReturn627(o)
 case 'unmark627':return mark627(o,null)
 case 'dispatch':case 'deliver':return distribute(o,cmd)
 case 'inspect':return inspect(o)
 case 'filterSlot':slot=+id;ss[ns+'slot']=slot;params.set('slot',id);history.replaceState(null,'','?'+params+location.hash);break
 case 'showStage':stage=id;render();$('.lane.chosen').scrollIntoView({block:'nearest'});return
 case 'completed':return nav652.assign('kitchenhistory.html?day='+s.day+'&view=Completed&slot='+slot+(kitchenMode?'&manager=1':''))
 case 'batch':{
 if(page==='Overview')stage=id
 const ids=orderList().filter(o=>status(o)===stage).map(o=>o.id)
 if(confirm((stage==='Preparing'?'Mark ready':'Start preparing')+' · '+ids.length+' matching orders? Handover remains separate.')){const from=stage;transition(ids,stage);if(page==='Overview'){stage=from==='Preparing'?'Ready':'Preparing';render()}return}
 return}
 case 'scan':pop('Find an order',field('Order number or student ID',input('scan','', 'search','placeholder="Scan code or enter ID"'))+btn('Find','find','gold')+'<div id="found"></div>');$('#scan').focus();return
 case 'find':return scan()
 case 'locate':if(embedded)return inspect(o);if(page==='Overview')return inspect(o);if(historic(o))return info(o)
 room='';term='';selected=id;modal.close();stage=status(o);detail=true;render();scrollTo(0,0);return
 case 'add641':return T641UI.add()
 case 'bulk641':{
  assert(allowed641('bulk'),'Bulk cancellation is disabled.')
  const ids=$$('.orders633 [data-act^="pick:"]').map(el=>el.dataset.act.split(':')[1])
  const records=s.orders.filter(o=>ids.includes(o.id)&&matches(o))
  pop('Select orders on this page',records.map(o=>'<label class="line"><input type="checkbox" name="batch641" value="'+escape(o.id)+'"> #'+escape(o.id)+' · '+escape(person(o).name)+' · '+money(o.total)+'</label>').join('')+bar(btn('Review cancellation','review641','gold')))
  return}
 case 'review641':{
  const ids=$$('[name=batch641]:checked').map(x=>x.value)
  assert(ids.length,'Select one or more orders.');modal.close();return T641UI.cancel(ids)}
 case 'cancel':modal.close();return T641UI.cancel([id])
 case 'report':return makeCase(o,false)
 case 'case':{
 const reason=[$v('reason'),$v('note')].filter(Boolean).join(' · ')
 return commit(d=>{
 if(extra==='cancel')throw Error('Use manager review.')
 else{const r=d.orders.find(o=>o.id===id);assert(!r.issue&&!r.verdict,'An issue already exists.');r.issue=reason;r.issueBy=role==='Canteen Manager'?'Canteen':'Kitchen';log(d,r,'Issue reported')}
 },'Order updated · #'+id)}
 case 'allCases':showAll=!showAll;if(embedded)return pop('Alerts',requests());break
 case 'ack':return commit(d=>{const r=d.orders.find(x=>x.id===id);Object.assign(r,{seen:true,cancelSeen:true,acknowledged:true});log(d,r,'Acknowledged')},'Acknowledged')
 case 'outcome':return window.tdcSupport(o.id)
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
 return pop('Meal details','<h3>'+escape(m.name)+'</h3>'+photoTag(m,id)+'<p>'+money(m.price)+' · '+escape(category(m))+'</p>'+[m.description,m.ingredients,m.allergens,m.nutrition].filter(Boolean).map(x=>'<p>'+escape(x)+'</p>').join('')+field('Availability',days('reviewDate632',s.day))+ '<div data-review632="'+id+'">'+availability632(id,s.day)+'</div>'+(s.permissions.stock?btn('Edit meal','editMeal:'+id,'gold'):''))
 }
 case 'layout632':localStorage.menuLayout632=layout632=+id?'List':'Grid';break
 case 'state632':state632=states632[id];break

 case 'step634':{
   const days=allDays(),target=days[days.indexOf(day)+Number(id)]
   if(!target||!leave632())return
   day=target;break
  }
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
 commit(d=>{d.categories632=cats;for(const m of d.menu.filter(scopedMeal))m.category=category(m)===old?name:category(m)},'Categories updated')
 return manage632()
 }
 case 'exit632':if(!leave632())return;break
 case 'tab632':return tab633(+id)
 case 'remove632':return clearPhoto633()
 case 'pause':{
 const verb=s.menu[id].paused?'Reactivate':'Suspend'
 return pop(verb+' meal',warn(escape(s.menu[id].name)+' · '+affected632(id)+' active orders remain unchanged. '+(s.menu[id].paused?'Resume sales on eligible dates.':'Stop new sales.'))+btn(verb,'toggle632:'+id,'gold'))
 }
 case 'toggle632':return commit(d=>d.menu[id].paused=!d.menu[id].paused,'Availability updated')
 case 'quantities633':
  if(+standard633===+id||!leave632())return
  standard633=!!+id;term='';stockFilter='All items';break
 case 'saveStock':
  assert(drafts632.size,'No changed quantities.')
  if(standard633)return saveStandard633()
  return allocate([...drafts632].map(([i,v])=>[day,stockSlot,i,v===''?-1:+v]))
 }
 render()
}
function fail(err){
 if((!manager&&!schoolMenu)||!['Menu','Stock'].includes(page))return window.tdcNotice635(err.message)
 const root=modal.open?modal:$('.edit633')||$('#view')
 root.querySelector('.err632')?.remove()
 root.insertAdjacentHTML('afterbegin','<p role="alert" class="err632">'+escape(err.name==='QuotaExceededError'?'Demo storage is full. Try a smaller image or remove one before saving.':err.message)+'</p>')
 root.firstChild.scrollIntoView({block:'center'})
}
life652.on(scopeRoot,'click',e=>{const btn=e.target.closest('[data-act]');if(btn)act(btn.dataset.act,!!btn.closest('nav,.links')).catch(fail)})
life652.on(scopeRoot,'input',e=>{
 if(e.target.hasAttribute('data-stock')){
 const k=e.target.dataset.stock,v=e.target.value,[i,b]=k.split('-').map(Number)
 const original=standard633?original633(s.menu[i],i,b):Ops.stock(s,day,stockSlot,i)
 const key=standard633?k:i
 if(valid633(v)&&+v===original)drafts632.delete(key);else drafts632.set(key,v)
 $('#view .err632')?.remove()
 totals632();return
 }
 if(embedded&&e.target.id==='term'){term=e.target.value;pop('Alerts',requests());$('#term').focus();return}
 if(e.target.id==='term'){if(manager&&page==='Orders')orderPage633=0;term=e.target.value;const n=e.target.selectionStart;render();$('#term').focus({preventScroll:true});$('#term').setSelectionRange(n,n)}
})
life652.on(scopeRoot,'keydown',e=>{if(e.key==='Enter'&&e.target.id==='scan'){e.preventDefault();act('find').catch(fail)}})
life652.on(scopeRoot,'change',e=>{
 const v=e.target.value
 if(manager&&page==='Orders'&&['room','day','slot'].includes(e.target.id))orderPage633=0
 switch(e.target.id){
 case 'reviewDate632':{const el=$('[data-review632]');el.innerHTML=availability632(el.dataset.review632,v);return}
 case 'state632':state632=v;break
 case 'cat632':cat632=v;break
 case 'badge630':
  localStorage['cm630badge:'+actor().code]=e.target.checked?'on':'off'
  $('#notifySaved636').textContent='Notification preference saved.'
  return
 case 'reportPaper636':$('#paperSaved636').textContent='';return

 case 'slot':slot=+v;ss[ns+'slot']=slot;params.set('slot',v);history.replaceState(null,'','?'+params+location.hash);if(slot>=0)stockSlot=slot;break
 case 'day':if(drafts632.size&&!leave632()){e.target.value=day;return}day=v;break
 case 'range':range=v;break
 case 'room':if(embedded){room=v;return pop('Alerts',requests())}ss[ns+'room']=room=v;break
 case 'stockSlot':if(drafts632.size&&!leave632()){e.target.value=stockSlot;return}stockSlot=+v;break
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
 document.body.classList.remove('full')
 const pageBeforeRestore=page
 const next=pages.includes(hash)?hash:first
 const previous=managerViews.get(next)
 go(next)
 if(previous&&next!==pageBeforeRestore){
  ;({term,room,day,stage,scope,historyType,orderPage633,selected,detail,stockSlot,stockFilter}=previous)
  render();scrollTo(0,previous.top)
 }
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
  bagSelection71=opts.ids||null
  const rows=s.orders.filter(r=>r.day===o.day&&r.b===o.b&&roomOf(r)===roomOf(o)&&(!bagSelection71||bagSelection71.includes(r.id))&&['In Queue','Preparing','Ready'].includes(status(r)))
  assert(rows.length&&cls(o),'No active classroom orders.')
  return pop('Classroom Bag Label',field('Format',select('labelFormat',sizes.filter(x=>x!=='Custom'),labelFormat))+'<p>'+escape(roomOf(o))+' · '+rows.length+' orders</p>'+btn('Print Bag Label','printClass:'+o.id,'gold'))
 }
 if(command==='confirmBags')return startBulk643(opts.groups)
 if(command==='dispatch'){bulk643=draft643=null;return dispatch(o)}
 if(command==='labels'){page='Prep list';printRows=s.orders.filter(o=>opts.ids.includes(o.id));return labelDialog()}
 if(command==='export'||command==='report'){
 reportHtml=opts.html;caption=opts.caption;format=opts.format;page='Preparation list'
 reportRows=opts.rows
 return command==='export'?csv():reportPrint()
 }
 if(command==='settings')return nav652.assign('kitchensettingalert.html'+(kitchenMode?'?manager=1':''))

 act(command).catch(fail)
 }catch(err){fail(err)}
 }
 return
}
if(schoolMenu){
 schoolHost.routeMenu=route
 return route()
}
life652.on(window,'pageshow',e=>{if(e.persisted){if(!ss[ns+role])return nav652.replace('demo.html');nav652.reload()}})
life652.on(window,'hashchange',()=>{route();if(manager)window.tdcSections?.mount()})
if(!schoolMenu)life652.on(window,'resize',()=>{if(actor())nav()})
if(manager&&!embedded)window.tdcOpenIssues635=()=>act('go:Requests')
life652.on(window,'T641saved',()=>{
 raw=localStorage.getItem(TDC.key);s=JSON.parse(raw)
 if(!actor())return render()
 detail=false
 if(page==='Orders'||page==='Dashboard')render()
})
life652.on(window,'issueSaved635',()=>{
 raw=localStorage.getItem(TDC.key);s=JSON.parse(raw)
 if(manager&&!embedded)nav()
})
life652.on(window,'storage',e=>{if(e.key===TDC.key){if(modal.open||$('#issues635')?.shadowRoot?.querySelector('dialog[open]')||page==='Stock'||dirty632){toast('Data changed. Reload before saving.');return}nav652.reload()}})
if(!schoolMenu)document.body.className=manager?'manager':'kitchen'
route()
if(manager&&ss.cm631state){
 const st=JSON.parse(ss.cm631state);delete ss.cm631state
 if(st.path===location.pathname+location.search+location.hash){
 ;({day,room,scope,stage,term,selected,detail,historyType,stockSlot,stockFilter,orderPage633=0,reportState}=st)
 render();scrollTo(0,st.y)
 }
}
if(params.get('order')){term=params.get('order');render()}
if(file==='canteenaddmanager'||file==='canteen_managementregistration')$('[data-team=add]')?.click()
}
 if(script.hasAttribute('data-school-module'))window.mountSchoolMenu=()=>service(true)
 else service(script.hasAttribute('data-school-menu'))
})(source652)

})
