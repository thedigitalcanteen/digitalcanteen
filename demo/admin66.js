/* TDC 6.6 | Fictional tenants share one versioned snapshot. Lincoln remains the
   existing demo school. Other schools never enter family or staff queries. */
'use strict'
const admin66 = (() => {
const routes=['dashboard','schoolmanagement','studentmanagement','orderhistory'].map(x=>'adminpanel'+x+'.html')
const labels=['Overview','Schools','User Management','Orders','Finance','Reports','Support Centre','Settings']
const roles=['Student','Parent','School Manager','Canteen Manager','Kitchen Staff']
const $=id=>document.getElementById(id), esc=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const q=$('scope66'), region=$('workspace66')
let base,primary,a,tenants,scope=0,page,view={},transaction,dispose
function start(){
 const records=['Lincoln Primary','Horizon Academy','Crescent School','Palm International','Marina Heights School','Cedar Grove Academy','Harbour School'].map((name,i)=>({name,id:['LP-001','HA-002','CS-003','PI-004','MH-005','CG-006','HS-007'][i],city:['Dubai','Abu Dhabi','Sharjah','Dubai','Dubai','Sharjah','Ajman'][i],manager:['Khalid Malik','Sara Ahmed','Omar Ali','Reem Hassan'][i]||'',n:[1240,980,856,1124][i]||0,state:['Active','Active','Active','Suspended','Onboarding','Onboarding','Inactive'][i],canteen:['Courtyard Canteen','Oak Hall','Garden Canteen','Palm Terrace'][i]||'Main Canteen',method:i===1?'Classroom Delivery':'Canteen Pickup',pay:i===4||i===5?0:2,log:['School setup started']}))
 records.slice(4,6).forEach((r,i)=>Object.assign(r,{step:3-i,manager:i?'Ali Omar':'Hana Ali',choice:'Choose existing',email:'office@'+r.id.slice(0,2).toLowerCase()+'.example'}))
 const others=records.map((r,i)=>{
  if(!i)return null
  const t=TDC.seed()
  t.school=r.name;t.canteen=r.canteen
  t.students=t.students.slice(0,r.n?20+i*5:0)
  t.parents=t.parents.slice(0,Math.ceil(t.students.length/2))
  t.students.forEach((c,j)=>{c.name='Student '+(j+1)+' · '+r.id.slice(0,2);c.parent=Math.floor(j/2)})
  t.parents.forEach((c,j)=>c.name='Parent '+(j+1)+' · '+r.id.slice(0,2))
  t.orders=t.orders.filter(o=>t.students[o.child])
  t.log=t.log.filter(o=>t.students[o.child])
  t.staff=r.n?t.staff.slice(1):[]
  if(t.staff.length)t.staff[0].name=r.manager
  for(const o of t.orders){
    const id=o.id;o.id='T'+(i*10000+Number(id.slice(1)))
    t.log.filter(l=>l.id===id).forEach(l=>l.id=o.id)
    if(o.day===t.day&&o.b===0&&o.child===2)o.prep='Preparing'
    if(o.day===t.day&&o.b===1&&o.child===3)o.prep='Ready'
    if(r.method==='Classroom Delivery')t.delivery[o.day+'-'+o.b]=true
  }
  t.schoolDelivery=i===1;t.serial+=i*10000
  t.plans={}
  return t
 })
 records[0].manager=primary.staff.find(x=>x.role===roles[2]&&!x.disabled)?.name||''
 records[0].name=primary.school;records[0].canteen=primary.canteen
 return {records,others,config:{},serial:0,activity:[]}
}
function read(){
 base=localStorage.getItem(TDC.key)
 primary=base?JSON.parse(base):TDC.seed()
 if(!base){base=JSON.stringify(primary);localStorage.setItem(TDC.key,base)}
 a=primary.admin66||start()
 tenants=[primary,...a.others.slice(1)]
 tenants.forEach((t,i)=>{
  const r=a.records[i]
  r.n=t.students.filter(x=>!x.disabled&&Rules641.inScope(t,x)).length
  if(!i){r.name=t.school;r.canteen=t.canteen;if(t.smSettings?.email)r.email=t.smSettings.email;if(t.schoolDelivery!=null)r.method=t.schoolDelivery?'Classroom Delivery':'Canteen Pickup'}
  for(const [j,key] of TDC.policyFields.entries()){
    const [role,index]=j<5?[3,j]:[4,j-5]
    a.config['s'+i+'-'+role+'-'+index]=j<5?(t.permissions[key]??(j!==4)):t.smSettings?.[key]!==false
  }
 })
}
function check(){
 if(localStorage.getItem(TDC.key)!==base)throw Error('This school changed in another tab. Refresh and review the latest records.')
}
function persist(event){
 check()
 if(event)a.activity.unshift({at:new Date().toISOString(),event,actor:'TDC'})
 primary.admin66=a
 const next=JSON.stringify(primary)
 localStorage.setItem(TDC.key,next);base=next
}
function save(event){
 try{persist(event);options()}catch(e){alert(e.message);mount(page,scope,view)}
}
function options(){
 q.replaceChildren(new Option('All Schools','0'),...a.records.map((r,i)=>new Option(r.name,String(i+1))))
 q.selectedIndex=scope
}
function counts(r){
 const t=tenants[a.records.indexOf(r)]
 return [0,...roles.slice(2).map(role=>t.staff.filter(x=>x.role===role&&!x.disabled).length),r.n,t.parents.filter(x=>!x.disabled).length]
}
function updateSchool(r){
 let i=a.records.indexOf(r),t=tenants[i]
 if(!t){
  t=tenants[i]=a.others[i]=TDC.seed()
  for(const k of ['staff','log','orders','parents','students'])t[k]=[]
  t.plans={};t.delivery={};t.serial+=i*10000
 }
 for(const x of [...t.staff,...t.parents,...t.students,...t.menu,...t.orders,...(t.managerRequests||[])]){
  if(x.school===t.school)x.school=r.name
  if(x.canteen===t.canteen)x.canteen=r.canteen
 }
 t.school=r.name;t.canteen=r.canteen
 if(r.email)(t.smSettings??={}).email=r.email
 if(r.state==='Active'&&r.manager&&!t.staff.some(x=>x.name===r.manager&&x.role===roles[2])){
  t.staff.push({role:roles[2],name:r.manager,email:r.contact,code:'E'+(Math.max(200,...t.staff.map(x=>Number(x.code.slice(1))||0))+1)})
 }
 if(r.method&&!!t.schoolDelivery!==(r.method==='Classroom Delivery')){
  const changes=Ops.apply(t,{type:'configureDelivery',on:r.method==='Classroom Delivery'})
  t.delivery=changes.delivery;t.schoolDelivery=changes.schoolDelivery;t.audit=changes.audit
 }
 save(r.id+' · '+r.log[0])
}
function users(){
 const rows=[]
 tenants.forEach((t,i)=>{
  const list=[]
  for(const r of t.managerRequests||[])if(!r.decision&&Rules641.inScope(t,r))rows.push({id:r.id,name:r.name,city:t.school,school:i,role:3,state:'Pending',request:r,extra:'Canteen Manager',email:r.email,phone:r.phone,log:['Request submitted'],sessions:0})
  for(const x of [...t.students,...t.parents,...t.staff]){
   if(!Rules641.inScope(t,x))continue
   const role=x.role?roles.indexOf(x.role):t.students.includes(x)?0:1
   if(role<0)continue
   const u={id:(i?i+'-':'')+x.code,school:i,city:a.records[i].name,name:x.name,role,raw:x,
     state:x.archived?'Archived':x.state66==='Suspended'?'Suspended':x.disabled?'Inactive':'Active',sessions:x.sessions66??(x.disabled?0:1),
     phone:x.phone||'—',email:x.email||x.code+'@tdc.example',extra:x.extra66||x.room||'Unassigned',date:x.date66,log:x.log66||['Account created']}
   list.push(u);rows.push(u)
  }
  for(const u of list.filter(x=>x.role===0)){
   const p=list.find(x=>x.raw===t.parents[u.raw.parent])
   if(p){u.link=p;p.link??=u;p.extra=p.link.name}
  }
 })
 return rows
}
function create(name,school,role,state='Active',extra='Unassigned'){
 const t=tenants[school],pool=role===0?t.students:role===1?t.parents:t.staff
 const code=['','P','E','E','E'][role]+String(Math.max(role===0?10400:role===1?100:200,...pool.map(x=>Number(x.code.replace(/\D/g,''))||0))+1)
 const raw={name,code,disabled:state!=='Active',state66:state,extra66:extra,log66:['Account created · Super Admin']}
 if(role===0){Object.assign(raw,{room:extra,parent:-1,balance:0});t.students.push(raw)}
 else if(role===1)t.parents.push(raw)
 else {raw.role=roles[role];t.staff.push(raw)}
 return users().find(x=>x.raw===raw)
}
function commitUser(u){
 Object.assign(u.raw,{name:u.name,email:u.email,state66:u.state,disabled:u.state!=='Active',extra66:u.extra,
   date66:u.date,sessions66:u.sessions,log66:u.log})
 save(u.id+' · '+u.log[0])
}
function policy(role,school,message,changes){
 if(school!=null){
  const t=tenants[school]
  TDC.policyFields.forEach((key,j)=>{
   const k='s'+school+'-'+role+'-'+(role===3?j:j-5)
   if(!(k in changes))return
   if(role===3){t.permissions[key]=changes[k];if(j<3&&t.smSettings)delete t.smSettings[['create','edit','activate'][j]]}
   else (t.smSettings??={})[key]=changes[k]
  })
 }
 save(message)
}
const states=['All orders','In queue','Preparing','Ready for pickup','Unfulfilled','Fulfilled']
function stage(t,o){
 const h=Ops.historyGroup(o)
 if(h==='Cancelled')return -1
 if(h==='Completed')return 5
 if(h==='Uncollected'||o.day<t.day)return 4
 return ({Preparing:2,Ready:3})[Ops.stage(t,o)]||1
}
function pick(i){
 transaction=i
 sessionStorage['ops6:TDC Super Admin']='TDC'
}
window.TDCAdmin={
 read(){check();return tenants[transaction]},
 write(next){
  check()
  if(transaction===0){primary=next;a=primary.admin66||a}
  else a.others[transaction]=next
  persist('Orders · '+a.records[transaction].id)
 }
}
window.addEventListener('T641saved',()=>mount(page,scope,{tab:view.tab||0}))
function watch(fn){
 const ob=new ResizeObserver(fn)
 ob.observe(region);dispose=()=>ob.disconnect()
}
function go(p,s=scope,v={}){
 if(p===4){p=0;v={popup:'financial'}}
 if(p===5){p=0;v={popup:'large'}}
 if(p===6){if(s===1){location.href='adminpaneldashboard.html?help=1';return}p=3;v={tab:3}}
 if(p===7){p=2;v={policy:true}}
 history.pushState({p,s,v},'',routes[p])
 mount(p,s,v)
}
function mount(p,s,v={}){
 dispose?.()
 region.querySelector('dialog[open]')?.close()
 read()
 scope=a.records[s-1]?s:0;page=p;view=v
 options()
 document.title=labels[p]+' · TDC Super Admin'
 document.querySelectorAll('[data-route]').forEach(el=>{if(+el.dataset.route===p)el.setAttribute('aria-current','page');else el.removeAttribute('aria-current')})
 $('nav66').classList.remove('open')
 $('menu66').setAttribute('aria-expanded','false')
 const root=document.createElement('section')
 root.id=['tdcHQ','tdcDir','tdcUsers','tdcOrders'][p]
 root.innerHTML=(p===0?`<div class="work"><div class="heading hqrow"><div><h1>Overview</h1><small></small></div><label class="picker"><i data-lucide="calendar-days"></i><select aria-label="Reporting day"><option>Today</option><option>Fri 8 Jan</option><option>Thu 7 Jan</option><option>Wed 6 Jan</option><option>Tue 5 Jan</option></select><i data-lucide="chevron-down"></i></label></div><div class="results" aria-live="polite"></div></div>`:'<article></article>')+'<dialog aria-label="'+labels[p]+'"></dialog>'
 region.replaceChildren(root)
 const ctx={a,tenants,scope,view,esc,counts,users,create,commitUser,policy,save,updateSchool,primary,watch,go,stage,states,pick,
 setScope(s){scope=s;options();history.replaceState({p,s,v},'')}}
 ;[adminOverview,adminSchools,adminUsers,adminOrders][p](ctx)
 root.classList.add('page66')
 window.scrollTo(0,0)
}
function init(){
 const nav=$('nav66')
 nav.innerHTML=labels.map((l,i)=>'<a href="'+(routes[i]||[routes[0],routes[0],routes[3],routes[2]][i-4])+'" data-route="'+i+'">'+glyph66(['layout-dashboard','school','users','clipboard-list','wallet','chart','headset','settings'][i])+l+'</a>').join('')
 nav.onclick=e=>{const el=e.target.closest('a');if(!el||e.ctrlKey||e.metaKey)return;e.preventDefault();if(!el.hasAttribute('aria-current'))go(+el.dataset.route);else {nav.classList.remove('open');$('menu66').setAttribute('aria-expanded','false')}}
 $('menu66').onclick=()=> $('menu66').setAttribute('aria-expanded',nav.classList.toggle('open'))
 $('alerts66').onclick=()=>go(0,scope,{popup:'detail6'})
 document.addEventListener('keydown',e=>{if(e.key==='Escape'){nav.classList.remove('open');$('menu66').setAttribute('aria-expanded','false')}})
 q.onchange=()=>go(page,q.selectedIndex)
 const restore=()=>{const {p,s,v}=history.state||{};mount(p??Math.max(0,routes.indexOf(location.pathname.split('/').pop())),s||0,v)}
 window.onpopstate=restore
 restore()
}
return {init}
})()

function glyph66(name){
 const paths={
 'layout-dashboard':'M3 3h7v8H3zM14 3h7v5h-7zM3 15h7v6H3zM14 12h7v9h-7z',
 school:'M3 21h18M5 21V8l7-5 7 5v13M10 21v-6h4v6M10 10h4m-2-2v4',
 users:'M3 20v-2a6 6 0 0 1 12 0v2M13 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0M16 4a4 4 0 0 1 0 7m1 3q4 1 4 6',
 'clipboard-list':'M9 5H5v16h14V5h-4M9 3h6v4H9zM9 12h6m-6 4h5',
 wallet:'M20 9H5a2 2 0 1 1 0-4h13v4M3 7v12h17V9m0 4h-5v3h5',
 chart:'M3 3v18h18M7 15l4-6 5 3 5-8',headset:'M3 15v-4a9 9 0 0 1 18 0v6q0 4-8 4M3 11h4v7H3zM21 11h-4v7h4',
 settings:'M3 6h5m4 0h9M3 17h9m4 0h5M12 6a2 2 0 1 1-4 0 2 2 0 1 1 4 0M16 17a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
 'triangle-alert':'M12 3L2 21h20zM12 10v4m0 3v.1','chevron-down':'M6 9l6 6 6-6','chevron-right':'M9 6l6 6-6 6','chevron-left':'M15 6l-6 6 6 6','arrow-right':'M4 12h16m-6-6 6 6-6 6',
 maximize:'M3 9V3h6m6 0h6v6M3 15v6h6m6 0h6v-6',minimize:'M9 3v6H3m18 0h-6V3M9 21v-6H3m18 0h-6v6',
 'calendar-days':'M3 5h18v16H3zM3 10h18M8 3v4m8-4v4M7 14h2m4 0h2',
 'graduation-cap':'M2 9l10-5 10 5-10 5zM6 12v5q6 5 12 0v-5M22 9v7',plus:'M12 4v16M4 12h16',
 'shield-check':'M12 2l8 4v6q0 6-8 10-8-4-8-10V6zM8 12l3 3 5-6',
 lock:'M5 10h14v11H5zM8 10V7a4 4 0 1 1 8 0v3','lock-open':'M5 10h14v11H5zM8 10V7a4 4 0 1 1 8 0',
 'list-checks':'M3 6l2 2 4-5M3 16l2 2 4-5M12 7h9M12 17h9','rotate-ccw':'M4 5v6h6M4 11a8 8 0 1 1 1 6',
 bell:'M4 17h16l-2-4V9A6 6 0 0 0 6 9v4zM10 21h4',menu:'M3 5h18M3 12h18M3 19h18'
 }
 return '<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+(paths[name]||paths[{'sliders-horizontal':'settings',expand:'maximize','user-round-plus':'users'}[name]]||paths['clipboard-list'])+'"/></svg>'
}
function icons66(root){root.querySelectorAll('[data-lucide]').forEach(el=>el.outerHTML=glyph66(el.dataset.lucide))}

function adminOverview(ctx){
const root=document.getElementById('tdcHQ'),q=s=>root.querySelector(s),scope=document.getElementById('scope66'),date=q('.heading select'),modal=q('dialog'),body=q('.results')
const pages=['Overview','Schools','User Management','Orders','Finance','Reports','Support Centre','Settings'],icons=['layout-dashboard','school','users','clipboard-list','wallet','chart-no-axes-combined','headset','settings-2']
const records=ctx.a.records,names=records.map(x=>ctx.esc(x.name)),students=records.map(x=>x.n)
 const dates=[...new Set([ctx.primary.day,...ctx.primary.orders.map(o=>o.day)])].filter(day=>day<=ctx.primary.day).sort().reverse().slice(0,5)
 const fmtDay=day=>new Date(day+'T12:00Z').toLocaleDateString('en-GB',{timeZone:'UTC',weekday:'short',day:'numeric',month:'short'})
 const days=dates.map(fmtDay)
 date.replaceChildren(...days.map((x,i)=>new Option(i?x:'Today',i)))
 const setup=r=>['Draft','Onboarding'].includes(r.state),onboarding=records.filter(setup)
 const ordersOn=(i,day)=>ctx.tenants[i].orders.filter(o=>o.day===day&&Rules641.inScope(ctx.tenants[i],o)&&ctx.stage(ctx.tenants[i],o)!==-1)
const issues=['Pending approvals','Payment reviews','Open issues','Unfulfilled orders'],dest=[2,3,3,3]
 function cases(i,k){
  const t=ctx.tenants[i]
  if(k===0)return ctx.users().filter(x=>x.school===i&&x.state==='Pending').map(x=>({id:x.id,label:x.name}))
  return t.orders.filter(o=>Rules641.inScope(t,o)).filter(o=>k===1?['Refund Pending','Cash review'].includes(Rules641.finance(o)):k===2?o.issue&&!o.closed:o.day===dates[d]&&ctx.stage(t,o)===4).map(o=>({id:o.id,label:k===1?Rules641.finance(o):k===2?o.issue:'Unfulfilled'}))
 }
const ico=n=>'<i aria-hidden="true" data-lucide="'+n+'"></i>',btn=(a,t,c='')=>'<button class="cursor-interaction '+c+'" data-a="'+a+'">'+t+'</button>',chev=ico('chevron-right'),fmt=n=>n.toLocaleString('en-US'),money=n=>'AED '+(n/100).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2}),sum=(ids,f)=>ids.reduce((a,i)=>a+f(i),0),svg=()=>icons66(root)
const row=(a,label,value,extra='',icon='')=>btn(a,(icon?'<span class="symbol">'+ico(icon)+'</span>':'')+'<span><b>'+label+'</b><small>'+extra+'</small></span><b class="push">'+value+'</b>'+chev,'hqline')
const fact=(l,v)=>'<div class="hqrow hqline"><span>'+l+'</span><b class="push">'+v+'</b></div>',link=(a,l)=>btn(a,l+chev,'link push'),box=(t,c,a='')=>'<section class="box"><div class="hqrow" style="margin-bottom:7px"><h2>'+t+'</h2>'+a+'</div>'+c+'</section>'
let page=0,s=ctx.scope,d=0
const ids=()=>s?[s-1]:records.map((_,i)=>i).filter(i=>!setup(records[i])&&records[i].state!=='Inactive'),
 ordersAt=i=>ordersOn(i,dates[d]).length,fees=i=>amount(i,calendar.findIndex(x=>x.toISOString().startsWith(dates[d])),1),
 filled=i=>parts(i)[5],pct=i=>Math.round(100*filled(i)/(ordersAt(i)||1)),alertCount=(i,k)=>cases(i,k).length,total=k=>sum(ids(),i=>alertCount(i,k))
const alerts=()=>issues.map((label,k)=>row('issue'+k,label,'<span class="badge '+(k>=2&&total(k)?'red':'')+'">'+total(k)+'</span>','',['user-round-plus','rotate-ccw','headset','triangle-alert'][k])).join('')
let metric=1,period=5,focusDay=0,sort=1,dir=-1,status=0,chosen=-1,offset=0,from='',to=''
const metrics=['Meal sales','TDC revenue','After charges','Gateway charges'],states=['All orders','In queue','Preparing','Ready for pickup','Unfulfilled','Fulfilled']
function parts(i){
 const list=ordersOn(i,dates[d]);return [list.length,...[1,2,3,4,5].map(k=>list.filter(o=>ctx.stage(ctx.tenants[i],o)===k).length)]
}
const count=(k,list=ids())=>sum(list,i=>parts(i)[k])
const calendar=Array.from({length:85},(_,i)=>new Date(Date.parse(ctx.primary.day)-i*86400000)).filter(x=>x.getUTCDay()>0&&x.getUTCDay()<6)
const stamp=k=>calendar[k].toISOString().slice(0,10),label=k=>calendar[k].toLocaleDateString('en-GB',{day:'numeric',month:'short',timeZone:'UTC'})
function range(){
 const selected=calendar.findIndex(x=>x.toISOString().startsWith(dates[d])),list=calendar.map((_,i)=>i).filter(i=>i>=selected&&(period?i<selected+period:stamp(i)>=from&&stamp(i)<=to))
 return list.reverse()
}
function amount(i,k,m=metric){
 const paid=ordersOn(i,stamp(k)).filter(o=>['Paid','Cash recorded'].includes(Rules641.finance(o)))
 const fee=sum(paid,o=>o.fee||0),meals=sum(paid,o=>o.total)-fee
 const gateway=Math.round(sum(paid.filter(o=>o.method!=='cash'),o=>o.total)*.022)
 return [meals,fee,fee-gateway,gateway][m]
}
const totalAt=(k,m)=>sum(ids(),i=>amount(i,k,m))
function financial(){
 const ks=range(),vals=ks.map(k=>totalAt(k,metric)),hi=Math.max(...vals),lo=Math.min(...vals),step=Math.max(100,Math.ceil((hi-lo)/2500)*1000),base=lo>=0?Math.max(0,Math.floor(lo/step)*step-step):Math.floor(lo/step)*step-step,top=Math.ceil(hi/step)*step+step
 const x=j=>ks.length===1?50:100*j/(ks.length-1),y=v=>100*(top-v)/(top-base)
 const points=vals.map((v,j)=>x(j)+','+y(v)).join(' ')
 if(!ks.includes(focusDay))focusDay=ks.at(-1)
 const ticks=[0,25,50,75,100]
 const select='<label class="picker"><select aria-label="Financial period" id="hqperiod">'+[5,10,20,0].map(k=>'<option value="'+k+'" '+(k===period?'selected':'')+'>'+(k?'Last '+k+' school days':'Custom range')+'</option>').join('')+'</select>'+ico('chevron-down')+'</label>'
 return '<div class="tools"><h2>Financial Overview</h2>'+select+link('financial','View details')+'</div>'+(period?'':'<div class="tools"><label>From <input type="date" id="hqfrom" min="'+stamp(40)+'" max="'+to+'" value="'+from+'"></label><label>To <input type="date" id="hqto" min="'+from+'" max="'+stamp(d)+'" value="'+to+'"></label></div>')+'<div class="metrics">'+[1,3,2].map(m=>'<button class="cursor-interaction" data-a="metric'+m+'" aria-pressed="'+(metric===m)+'"><small>'+metrics[m]+'</small><b>'+'<em>AED </em>'+money(sum(ks,k=>totalAt(k,m))).slice(4)+'</b></button>').join('')+'</div><small>'+metrics[metric]+' · AED · '+label(ks[0])+' – '+label(ks.at(-1))+'</small><div class="graph"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="hqfill" x2="0" y2="1"><stop stop-color="#d1ad45" stop-opacity=".34"/><stop offset="1" stop-color="#d1ad45" stop-opacity=".02"/></linearGradient></defs>'+ticks.map(t=>'<path d="M0 '+t+' H100" stroke="#e8e6df" stroke-width="1" vector-effect="non-scaling-stroke"/>').join('')+'<polygon points="0,100 '+points+' 100,100" fill="url(#hqfill)"/><polyline points="'+points+'" fill="none" stroke="#ae8424" stroke-width="2.6" vector-effect="non-scaling-stroke"/></svg>'+ticks.map(t=>'<small class="tick" style="top:'+t+'%">'+fmt(Math.round((top-t*(top-base)/100)/100))+'</small>').join('')+ks.map((k,j)=>'<button class="pt cursor-interaction" aria-label="'+label(k)+' '+money(vals[j])+'" data-k="'+k+'" aria-pressed="'+(k===focusDay)+'" style="left:'+x(j)+'%;width:'+Math.min(14,100/ks.length)+'%"><b style="top:'+y(vals[j])+'%"></b>'+(ks.length<=5||[0,1,2,3,4].map(t=>Math.round(t*(ks.length-1)/4)).includes(j)?'<span>'+label(k)+'</span>':'')+'</button>').join('')+'</div><div class="read" aria-live="polite">'+reading(focusDay)+'</div>'
}
function reading(k){
 const v=totalAt(k,metric),delta=100*(v/totalAt(k+1,metric)-1)
 return '<b>'+label(k)+' · '+money(v)+'</b><span>'+(Number.isFinite(delta)?(delta>=0?'+':'')+delta.toFixed(1)+'% vs '+label(k+1):'No prior revenue')+'</span>'
}
function graph(){q('.fin').innerHTML=financial();svg()}
root.addEventListener('change',e=>{
 const el=e.target
 if(el.id==='hqperiod'){period=+el.value;from=stamp(d+4);to=stamp(d)}
 else if(['hqfrom','hqto'].includes(el.id)){
 if(!el.value||!el.validity.valid){graph();return}
 if(el.id==='hqfrom')from=el.value;else to=el.value
 }else return
 graph()
})
root.addEventListener('pointerover',e=>{const t=e.target.closest('[data-k]');if(t)q('.read').innerHTML=reading(+t.dataset.k)})
root.addEventListener('pointerout',e=>{if(e.target.closest('[data-k]'))q('.read').innerHTML=reading(focusDay)})
function ranking(full=false){
 const value=i=>[names[i],ordersAt(i),pct(i),fees(i)][sort]
 const list=ids().sort((a,b)=>dir*(sort?value(a)-value(b):value(a).localeCompare(value(b))))
 return '<div class="rank hd">'+['School','Orders','Fulfilled','TDC revenue'].map((v,j)=>btn('sort'+j,v+(j===sort?(dir<0?' ↓':' ↑'):''))).join('')+'</div>'+list.slice(0,full?list.length:3).map(i=>btn('record'+i,'<b>'+names[i]+'<small class="onlysmall">'+ordersAt(i)+' orders</small></b><span>'+ordersAt(i)+'</span><span>'+pct(i)+'%</span><b>'+money(fees(i))+'</b>'+chev,'rank')).join('')
}
function large(){show('School Performance','<div class="wideHQ"><div class="tools"><small>'+(s?names[s-1]:'All Schools')+' · '+days[d]+'</small>'+btn('close',ico('minimize')+'Collapse','link push')+'</div>'+summary('TDC revenue',money(sum(ids(),i=>fees(i))),fmt(count(0))+' orders')+'<div class="ranking">'+ranking(true)+'</div></div>')}
function operations(){
 const set=chosen<0?ids():[chosen],n=count(status,set)
 const tabs='<div class="switches">'+states.map((l,j)=>'<button data-a="stage'+j+'" class="cursor-interaction" aria-pressed="'+(j===status)+'">'+l+'</button>').join('')+'</div>'
 const list=set.flatMap(i=>ordersOn(i,dates[d]).map(o=>({id:o.id,k:o.b,l:states[ctx.stage(ctx.tenants[i],o)]}))).filter(o=>!status||o.l===states[status])
 const rows=chosen<0?set.filter(i=>parts(i)[status]).map(i=>row('pick'+i,names[i],parts(i)[status],'Orders')).join(''):list.slice(offset,offset+5).map(o=>fact('#'+o.id+' · Break '+(o.k%2+1),o.l)).join('')+'<div class="tools">'+(offset?btn('prev','‹ Previous','link'):'')+'<small>'+(n?offset+1:0)+'–'+Math.min(n,offset+5)+' of '+n+'</small>'+(offset+5<n?btn('next','Next ›','link'):'')+'</div>'
 show(s?'School operations':'Platform operations','<small>'+(chosen<0?(s?names[s-1]:'All Schools'):names[chosen])+' · '+days[d]+'</small>'+tabs+summary(states[status],fmt(n),'Orders')+(n?rows:fact('No matching orders','✓'))+'<div class="foot">'+(chosen>=0?btn('schoolsBack','‹ Schools','link'):btn('close','Close','link'))+btn('ordersPage','View Orders →','outline')+'</div>')
}
let orderTab=0
const canteens=records.map(x=>ctx.esc(x.canteen))
function render(){
date.selectedIndex=d
q('.heading small').textContent=days[d]+' · '+(d?'End of day':ctx.primary.time)
const a=ids(),n=sum(a,i=>ordersAt(i)),f=sum(a,filled),r=sum(a,i=>fees(i)),pc=Math.round(100*f/(n||1)),pending=n-f
const stats=[['Schools',a.length,'school',1,s?records[s-1].state:onboarding.length+' onboarding'],['Students',fmt(sum(a,i=>students[i])),'graduation-cap',2,'Active accounts'],[d?'Orders':'Today’s Orders',fmt(n),'clipboard-list',3,pc+'% fulfilled']]
const strip='<div class="stats">'+stats.map(([l,v,ic,k,note])=>btn('detail'+k,'<small>'+l+'<span class="symbol">'+ico(ic)+'</span></small><b>'+v+'</b><span class="subHQ">'+note+chev+'</span>','box')).join('')+'</div>'
const op='<div style="margin-top:14px" class="hqrow"><b style="font-size:24px">'+pc+'%</b><small>fulfilled</small><b class="push">'+fmt(f)+' / '+fmt(n)+'</b></div><div class="track"><span style="width:'+pc+'%"></span></div>'
const flow='<div class="flow">'+[1,2,3,5,4].map(j=>{
 const v=count(j),text='<span class="dot"></span>'+states[j]+'<b class="push">'+fmt(v)+'</b>'
 return v?btn('stage'+j,text+chev,j===4?'flag':''):'<div>'+text+'</div>'
}).join('')+'</div>'
body.innerHTML=strip+'<section class="box fin">'+financial()+'</section><div class="panes">'+box(s?'School operations':'Platform operations',op.split('</span></div>')[0]+'</span></div>'+flow,link('stage0','View details'))+box('Requires attention',alerts(),link('detail6','View all'))+'</div><section class="box perf"><div class="tools"><h2>School Performance</h2>'+btn('large',ico('maximize')+'Expand','link')+'</div>'+(s?'':'<small>Showing '+Math.min(3,a.length)+' of '+a.length+' schools</small>')+'<div class="ranking">'+ranking()+'</div></section>'
svg()
}
let trail=[]
const summary=(label,value,note)=>'<div class="summary"><div><b>'+label+'</b><small>'+note+'</small></div><strong>'+value+'</strong></div>'
function inspect(a){
 const i=Number(a.match(/[0-9]+$/)?.[0]),set=ids(),n=sum(set,j=>ordersAt(j)),f=sum(set,filled),v=sum(set,j=>fees(j)),pending=n-f
 const item=(j,value,note)=>row('record'+j,names[j],value,note)
 const list=fn=>set.map(fn).join('')
 const details=(title,content,target,label)=>{
  const back=trail.length>1?btn('previous',ico('chevron-left')+'Back','link'):btn('close','Close','link')
  show(title,'<small>'+(s?names[s-1]:'All Schools')+' · '+days[d]+' 2027</small>'+content+'<div class="foot">'+back+btn(target,label+ico('arrow-right'),'outline')+'</div>')
  modal.scrollTop=0
 }
 if(a.startsWith('record'))return details(names[i],summary('Orders fulfilled',pct(i)+'%',fmt(filled(i))+' of '+fmt(ordersAt(i)))+fact('Canteen',canteens[i])+fact('Students',fmt(students[i]))+fact('Outstanding orders',ordersAt(i)-filled(i))+fact('TDC revenue',money(fees(i)))+fact('Requires attention',issues.reduce((x,_,k)=>x+alertCount(i,k),0)),'scope'+i,'School overview')
 if(a.startsWith('case')){
 const items=set.flatMap(j=>cases(j,i).map(x=>row('item'+j+'_'+x.id,names[j],ctx.esc(x.id),ctx.esc(x.label))))
  return details(issues[i],summary('Awaiting review',total(i),'Selected scope')+(items.join('')||fact('No open items','✓')),'attention'+i,'View '+pages[dest[i]])
 }
 if(i===1)return details('Schools',summary('Schools',set.length,'In scope')+list(j=>item(j,records[j].state,canteens[j]+' · '+fmt(students[j])+' students'))+(s?'':row('pendingHQ','Onboarding',onboarding.length,'Setup in progress')),'go1','View schools')
 if(a==='pendingHQ')return details('Onboarding',summary('In progress',onboarding.length,'School setup')+onboarding.map(x=>fact(ctx.esc(x.name),ctx.esc(x.city))).join(''),'onboard','View onboarding')
 if(i===2)return details('Students',summary('Active students',fmt(sum(set,j=>students[j])),'Selected schools')+list(j=>item(j,fmt(students[j]),'Students')),'go2','View users')
 if(i===3)return details(d?'Orders':'Today’s Orders',summary('Total orders',fmt(n),fmt(f)+' fulfilled · '+Math.round(100*f/(n||1))+'%')+'<div class="switches">'+['By school','By status'].map((name,j)=>'<button class="cursor-interaction" aria-pressed="'+(orderTab===j)+'" data-a="breakdown'+j+'">'+name+'</button>').join('')+'</div>'+(orderTab?states.slice(1).map((l,j)=>count(j+1)?row('stage'+(j+1),l,fmt(count(j+1))):fact(l,0)).join(''):list(j=>row('pick'+j,names[j],fmt(ordersAt(j)),pct(j)+'% fulfilled'))),'go3','View orders')
 if(i===6)return details('Requires attention',summary('Open items',issues.reduce((x,_,k)=>x+total(k),0),'Across four categories')+alerts(),'go6','Support Centre')
}
function show(t,html){
modal.innerHTML='<div class="hqrow" style="margin-bottom:12px"><h2 id="hqtitle">'+t+'</h2>'+btn('close',ico('x'),'push bell').replace('data-a','aria-label="Close" data-a')+'</div>'+html
if(!modal.open)modal.showModal();svg()
if(!matchMedia('(prefers-reduced-motion:reduce)').matches)modal.animate([{opacity:.5,transform:'translateY(6px)'},{opacity:1,transform:'none'}],{duration:180,easing:'ease-out'})
}

function change(){modal.close();render()}
date.onchange=()=>{d=date.selectedIndex;focusDay=d;if(!period){from=stamp(d+4);to=stamp(d)}change()}
root.addEventListener('click',e=>{
const point=e.target.closest('[data-k]')
if(point){focusDay=+point.dataset.k;root.querySelectorAll('[data-k]').forEach(el=>el.setAttribute('aria-pressed',el===point));q('.read').innerHTML=reading(focusDay);return}
const b=e.target.closest('[data-a]');if(!b)return
const a=b.dataset.a,i=Number(a.match(/[0-9]+$/)?.[0])
if(a==='onboard')return ctx.go(1,0,{tab:1})
 if(a.startsWith('item')){const [school,id]=a.slice(4).split('_'),t=ctx.tenants[+school],o=t.orders.find(x=>x.id===id);return ctx.go(o?3:2,+school+1,{tab:o&&ctx.stage(t,o)===4&&!o.issue?(d?2:0):3,search:id})}
 if(a.startsWith('attention'))return ctx.go(dest[i],s,{tab:i===3&&d?2:i===3?0:3,filters:i===3?{Status:'Unfulfilled',Date:days[d]}:{},category:i})
 if(a.startsWith('go'))return ctx.go(i,s,i===3?{tab:d?2:0,filters:{Date:days[d]}}:{})
 if(a.startsWith('scope'))return ctx.go(1,i+1,{open:i})
 if(a==='detail3'){orderTab=0;status=0;chosen=-1}
if(a.startsWith('breakdown')){orderTab=i;return inspect('detail3')}
if(a==='pendingHQ'){trail.push(a);return inspect(a)}
if(a.startsWith('metric')){metric=i;graph();return}
if(a==='financial'){
 const ks=range()
 const value=m=>money(sum(ks,k=>totalAt(k,m)))
 return show('Financial Overview','<small>'+(s?names[s-1]:'All Schools')+' · '+label(ks[0])+' – '+label(ks.at(-1))+'</small>'+summary('After charges',value(2),'TDC revenue less gateway charges')+fact('Meal sales',value(0))+fact('TDC revenue',value(1))+fact('Gateway charges',value(3))+'<p class="scopeNote">Illustrative processing charges. Other deductions are excluded.</p><h3>'+metrics[metric]+' by school</h3>'+ids().map(j=>fact(names[j],money(sum(ks,k=>amount(j,k))))).join('')+btn('close','Close','outline'))
}
if(a.startsWith('stage')){if(!modal.open)chosen=-1;status=i;offset=0;operations();return}
if(a.startsWith('pick')||a==='schoolsBack'){chosen=a==='schoolsBack'?-1:i;offset=0;operations();return}
if(a==='prev'||a==='next'){offset+=a==='prev'?-5:5;operations();return}
if(a==='ordersPage')return ctx.go(3,chosen>=0?chosen+1:s,{tab:d?2:0,filters:{Date:days[d],...(status?{Status:status===5?'Completed':states[status]}:{})}})
if(a==='large'){large();return}
if(a.startsWith('sort')){dir=sort===i?-dir:i===0?1:-1;sort=i;root.querySelectorAll('.ranking').forEach(t=>t.innerHTML=ranking(!!t.closest('dialog')));svg();return}
if(a.startsWith('record')&&q('.wideHQ')&&modal.open){trail=['large',a];return inspect(a)}
if(a==='previous'&&trail.at(-2)==='large'){large();return}
if(a==='previous'){trail.pop();return inspect(trail.at(-1))}
if(a.startsWith('detail')||a.startsWith('issue')||a.startsWith('school')||a.startsWith('record')||a.startsWith('case')||a==='alerts'){
 if(!modal.open)trail=[]
 const key=a==='alerts'?'detail6':a.replace('issue','case').replace('school','record')
 trail.push(key);return inspect(key)
}
if(a==='close')return modal.close()
})
render();if(ctx.view.popup==='financial')q('[data-a=financial]').click();else if(ctx.view.popup==='large')large();else if(ctx.view.popup)inspect(ctx.view.popup)
}

function adminSchools(ctx){
const root=document.getElementById('tdcDir'),q=s=>root.querySelector(s),main=q('article'),dlg=q('dialog')
const records=ctx.a.records,counts=ctx.counts
 function save(){ctx.updateSchool(records[school])}
let mode=''
function payment(r,edit){
const ready=r.pay===2
return '<div class="up"><div class="flex" style="background:#faf6e9;border-radius:12px;padding:15px;margin:16px 0"><div class="identity">'+icon('shield-check')+'<div><b>'+esc(r.name)+'</b><small>Provider-managed payouts · Simulation</small></div></div><span class="badge '+(ready?'':'other')+'">'+['Setup needed','In review','Connected'][r.pay]+'</span></div>'+line('Payment provider',r.pay?'Connected':'Not connected')+line('School verification',['Not started','Pending','Verified'][r.pay])+line('Transfers to school',ready?'Enabled':'Disabled')+line('TDC service fee','Standard plan')+
'<details style="padding:14px 0"><summary class="cursor-interaction" style="font-weight:600;color:#765b17">View service fees</summary>'+line('Meal subtotal up to AED 10','AED 0.49')+line('Above AED 10','AED 0.99')+'<small>Provisional · Calculated separately for each break.</small></details>'+
(edit?'<div style="padding:12px 0">'+(ready?'<b>Payment connection ready</b>':button('connect',r.pay?'Simulate verification':'Connect demo provider',''))+'<small>Meal revenue goes to the school. TDC receives its service fees separately. The provider handles banking details.</small></div>':button('edit','Manage payment connection ›'))+'</div>'}
function form(){
const field=(k,l,arr)=>'<label>'+l+(arr?select(k,arr,draft[k]):'<input required maxlength="50" name="'+k+'" value="'+esc(draft[k]||'')+'" '+(k==='email'||k==='contact'?'type="email"':'')+'>')+'</label>'
const parts=[()=>field('name','School name')+field('city','Location',cities)+field('email','School office email'),()=>field('choice','School Manager',['Assign later','Choose existing','Create new'])+'<div class="manager">'+(draft.choice==='Choose existing'?field('manager','Existing account',managers):draft.choice==='Create new'?field('manager','Full name')+field('contact','Account email'):'')+'</div>',()=>field('canteen','Canteen')+field('method','Distribution',['Canteen Pickup','Classroom Delivery'])+'<small>Changes apply to current and future breaks. Handovers already in progress stay unchanged.</small>',()=>payment(draft,true),()=>line('School',draft.name)+line('Location',draft.city)+line('Office',draft.email)+line('School Manager',draft.manager||'Assign later')+line('Canteen',draft.canteen)+line('Distribution',draft.method)+line('Payment connection',draft.pay===2?'Verified · Payouts enabled':'Incomplete')+line('Service fee','TDC Standard')]
let add=mode==='add'
modal('<h2>'+(add?(records.some(x=>x.id===draft.id)?'Continue setup · ':'Add school · ')+(step+1)+' of 5':['Edit profile','Assign school manager','Edit operations','Payment connection'][step])+'</h2>','<form class="up">'+(add?'<progress max="5" value="'+(step+1)+'"></progress><h3 style="margin-top:16px">'+['School details','School Manager','Operations','Payment connection','Review'][step]+'</h3>':'')+parts[step]()+'<div class="flex" style="margin-top:20px">'+button('prev',add&&!step?'Cancel':'Back','')+(add?button('draft','Save draft',''):'')+'<button class="gold cursor-interaction" '+(add&&step===3&&draft.pay!==2?'disabled style="opacity:.45"':'')+'>'+(add?step===4?'Activate school':'Continue':'Save changes')+'</button></div></form>')}
function collect(){dlg.querySelectorAll('input,select').forEach(el=>draft[el.name||el.dataset.key]=el.value.trim())}
dlg.onsubmit=e=>{e.preventDefault();collect();if([...dlg.querySelectorAll('input')].some(el=>!el.value.trim()))return
if(step===0&&records.some(r=>r.id!==draft.id&&r.name.toLowerCase()===draft.name.toLowerCase())){let el=q('dialog input');el.setCustomValidity('School already exists');el.reportValidity();el.oninput=()=>el.setCustomValidity('');return}
if(step===1&&draft.manager&&!managers.includes(draft.manager))managers.push(draft.manager)
if(mode==='add'){if(step>=3&&draft.pay!==2)return;if(step<4){step++;return form()}return finish(true)}
if(scope===records[school].name)scope=draft.name
draft.log.unshift(['Profile updated','Manager assignment updated','Operations updated','Payment connection saved'][step]);records[school]=draft;save();draw();if(users)dlg.close();else profile()}
function finish(active){
draft.state=active?'Active':step?'Onboarding':'Draft';draft.step=step;draft.log=[active?'School activated':'Saved at '+steps[step],...draft.log]
let j=records.findIndex(x=>x.id===draft.id);if(j<0)records.push(draft);else records[j]=draft;school=records.indexOf(draft)
ctx.setScope(0);scope=search=city=service='';tab=active?0:1;dlg.close();draw();save()}
const steps=['School details','School Manager','Operations','Payment connection','Review & activate'],setup=r=>['Draft','Onboarding'].includes(r.state)
function showSchool(i){school=i;section=0;dlg.style.width='';if(setup(records[i])){draft={...records[i]};step=draft.step;mode='add';return form()}profile()}
root.oninput=e=>{if(e.target.type==='search'){search=e.target.value;rows()}}
root.onchange=e=>{let el=e.target,k=el.dataset.key,v=el.value
if(k==='reason')q('.otherReason').style.display=v==='Other'?'grid':'none'
if(k==='timing')q('.when').style.display=v==='Scheduled'?'grid':'none'
if(k==='Location'){city=el.selectedIndex?v:'';rows()}
if(k==='Service'){service=el.selectedIndex?v:'';rows()}
if(k==='choice'){collect();draft.manager=v==='Choose existing'?managers[0]:'';draft.contact='';form()}
}
root.onclick=e=>{let b=e.target.closest('[data-act]');if(!b)return
const a=b.dataset.act,n=Number(a.match(/[0-9]+$/)?.[0]),r=records[school]
if(a==='draft'){collect();if(!draft.name||records.some(x=>x.name.toLowerCase()===draft.name.toLowerCase()&&x.id!==draft.id)){step=0;form();let el=q('dialog input');el.setCustomValidity('Enter a unique school name');el.reportValidity();el.oninput=()=>el.setCustomValidity('');return}finish(false);return}
if(a==='connect'){draft.pay=Math.min(2,draft.pay+1);form();return}
if(a.startsWith('tab')){tab=n;service='';filters()}
if(a==='reset'){search=city=service=scope='';ctx.setScope(0);draw()}
if(a.startsWith('view'))showSchool(n)
if(a.startsWith('sec')){section=n;detail()}
if(a==='expand'){dlg.style.width=dlg.style.width?'':'96%';detail()}
if(a==='close')dlg.close()
if(a.startsWith('role'))return ctx.go(2,school+1,{tab:[2,2,2,2,0,1][n],filter:n>0&&n<4?roles[n]:''})
if(a.startsWith('access-')){accessAction(a.slice(7),r);return}
if(a==='add'||a==='edit'||a==='assign'){mode=a;step=a==='add'?0:a==='assign'?1:section===0?0:section+1;draft=a==='add'?{id:'SC-00'+(records.length+1),name:'',manager:'',state:'Onboarding',n:0,log:['School setup started'],canteen:'Main Canteen',pay:0}:{...r,email:r.email||'office@'+r.id.slice(0,2).toLowerCase()+'.example'};draft.choice=draft.manager?'Choose existing':'Assign later';form()}
if(a==='prev'){if(mode==='add'&&step){collect();step--;form()}else if(users||mode==='add')dlg.close();else profile()}
}
let flow={}
const act=(a,t,c='')=>button('access-'+a,t,c)
function accessPanel(r){
const row=(title,desc,a,t,c='')=>'<div class="line"><div><b>'+title+'</b><small>'+desc+'</small></div>'+act(a,t,c)+'</div>'
const s=r.state
let h='<div class="access"><div class="flex"><h3>'+icon('shield-check')+' School access</h3>'+badge(r)+'</div>'
if(r.notice)h+='<div class="note">'+esc(r.notice)+'</div>'
if(s==='Inactive')return h+row('Archived school','Access revoked. Renew setup before reactivation.','renew','Review setup')+'</div>'
if(s==='Locked')return h+row('Emergency lockdown','School access blocked. Other schools remain available.','unlock','Review lockdown')+'</div>'
if(s==='Offboarding')h+=row('Offboarding in progress','Purchases paused. Finish outstanding checks before closure.','exit','Continue')
else{
if(s==='Active')h+=row('Pause ordering','Stop new orders while keeping school operations available.','pause','Pause')
if(s==='Scheduled')h+=act('clock','Simulate scheduled time','link')
if(s!=='Active')h+=row(s==='Scheduled'?'Suspension scheduled':'Restore services',s==='Scheduled'?'Current access remains until the scheduled time.':'Check readiness before restoring access.','restore',s==='Scheduled'?'Cancel schedule':'Review')
if(['Active','Paused'].includes(s))h+=row('Suspend school','Restrict purchases and operations. Keep essential access.','suspend','Suspend','danger')
}
return h+'<details><summary class="cursor-interaction">Advanced actions</summary>'+row('Emergency lockdown','Block access immediately for this school.','lock','Lock school','danger')+(s==='Offboarding'?'':row('End school agreement','Resolve balances and orders before revoking access.','exit','Begin offboarding'))+'</details></div>'}
function accessAction(a,r){
const titles={pause:'Pause ordering',suspend:'Suspend school',lock:'Emergency lockdown',exit:'End school agreement',restore:r.state==='Scheduled'?'Cancel scheduled suspension':'Restore services',unlock:'Review lockdown',renew:'Renew school setup'}
if(a==='clock'){r.state='Suspended';r.notice='Scheduled suspension applied. Essential access retained.';r.log.unshift('Scheduled suspension applied');save();draw();profile();return}
if(a==='cancel'){profile();return}
if(titles[a])flow={kind:a,page:0,reason:'',timing:'Immediate',when:'',handling:'',checks:[],...((a==='exit'&&r.exit)||{})}
const f=flow,k=f.kind,exit=k==='exit',lock=k==='lock',susp=k==='suspend',review=['restore','unlock','renew'].includes(k),scheduled=f.timing==='Scheduled'
const t=ctx.tenants[school],orders=t.orders.filter(o=>Rules641.inScope(t,o)),open=orders.filter(o=>!Ops.historyGroup(o)),today=open.filter(o=>o.day===t.day)
 const total=today.length,prep=today.filter(o=>Ops.stage(t,o)==='Preparing').length,future=open.filter(o=>o.day>t.day).length
 const payments=orders.filter(o=>['Reserved','Cash review','Refund Pending'].includes(Rules641.finance(o))).reduce((n,o)=>n+o.total,0)
 const wallets=t.students.filter(x=>Rules641.inScope(t,x)).reduce((n,x)=>n+(x.balance||0),0)
 const cases=orders.filter(o=>o.issue&&!o.closed).length+(school?0:(JSON.parse(localStorage.getItem('tdc:support:1')||'null')?.list||[]).filter(x=>!['Resolved','Closed'].includes(x.status)&&!x.linked&&(!x.school||x.school===t.school)).length)
const staff=counts(r).slice(1,4).reduce((a,b)=>a+b,0),num=x=>x.toLocaleString('en-US')
const warning={
pause:['New orders will stop','Students and parents cannot place new orders. Recurring orders pause.','Confirmed orders, wallet access and kitchen work continue. Resume ordering after a readiness check.'],
suspend:['School services will be restricted','Ordering, top-ups, registration and menu changes stop at the effective time. Existing orders need a decision.','Login, balances, history, reports and support stay available. Restore services after a readiness check.'],
lock:['Critical · Everyone will be signed out','This immediately blocks school access, freezes transactions and stops integrations. Kitchen staff lose access to active orders.','Records and balances are preserved. Other schools stay online. A security review and fresh sign-in are required to return.'],
exit:['The school agreement will end',f.page===2?'Closure revokes school access, disconnects integrations and archives records.':'Saving offboarding pauses purchases and top-ups. Final closure revokes access and disconnects integrations.','Clear outstanding orders and balances first. Keep an external support channel open. Returning requires renewed onboarding.'],
restore:r.state==='Scheduled'?['Cancel the planned suspension','The scheduled restrictions will no longer apply.','The previous access level will remain in place.']:['Purchases will resume','Families can place new orders again.','Review outstanding orders before reopening. No missed purchases are recreated.'],
unlock:['School sign-in will be restored','The previous access level will apply. Users must sign in again.','Revoked sessions remain invalid. Confirm the incident is contained.'],
renew:['Reopen school setup','The archived school will move back to onboarding.','Purchases and school access stay blocked until activation.']
}[k]
const notice='<div class="warnBox '+(lock||exit?'severe':susp?'medium':'')+'"><b>'+icon(lock?'shield-alert':'triangle-alert')+warning[0]+'</b><p>'+warning[1]+'</p><p>'+warning[2]+'</p></div>'
const impact='<div class="numbers">'+[['Students',r.n],['Parents',counts(r)[5]],['Staff',staff],['Orders today',total],['In preparation',prep],['Future orders',future]].map(([l,v])=>'<div><small>'+l+'</small><strong>'+num(v)+'</strong></div>').join('')+'</div><div class="impact"><h3>Balances, payments & support</h3>'+line('Outstanding payments','AED '+num(payments/100))+line('Wallet balances','AED '+num(wallets/100))+line('Open support cases',cases)+'<small>Amounts are for review. No funds move automatically.</small></div>'
const note=(s,risk=false)=>'<div class="note '+(risk?'risk':'')+'">'+s+'</div>',check=(id,t,v=false)=>'<label class="check"><input class="cursor-interaction" type="checkbox" name="'+id+'" '+(v?'checked':'')+'>'+t+'</label>',pick=(key,label,arr)=>'<label>'+label+select(key,['Choose an option',...arr],f[key])+'</label>'
const checklist=exit?['Orders fulfilled or cancelled and refunds reviewed','Wallet balances reconciled with the provider','Final reports and authorised exports provided','Families given an alternative support channel','Provider and integrations cleared for disconnection']:k==='unlock'?['Security review completed and incident contained','Credentials and school integrations reviewed','Fresh sign-in required for every user']:['Payment connection and payouts verified','Schedule and menu availability checked','Outstanding orders and support cases reviewed']
const change=(state,event,notice='')=>{r.state=state;r.notice=notice;r.log.unshift(event+' · '+(f.reason==='Other'?f.other:f.reason||'Review completed')+' · '+new Date().toLocaleString('en-GB'));tab=state==='Inactive'?2:0;service=city=search='';draw();section=0;profile();save()}
const err=t=>{q('.flow [role=alert]').textContent=t}
if(a==='next'||a==='save'||a==='back'){
dlg.querySelectorAll('select,input:not([type=checkbox])').forEach(el=>f[el.name||el.dataset.key]=el.selectedIndex===0&&el.dataset.key!=='timing'?'':el.value.trim())
if(q('[name=task0]'))f.checks=checklist.map((_,i)=>!!q('[name=task'+i+']')?.checked)
if(a==='back'){f.page--;return accessAction('draw',r)}
if(!review&&!f.page){
if(!f.reason||(f.reason==='Other'&&!f.other))return err('Choose a reason and complete any required details.')
if((exit||f.timing==='Scheduled')&&(!f.when||new Date(f.when)<=new Date()))return err('Select a future date and time.')
}
if(susp&&f.page===1&&!f.handling)return err('Choose how to handle existing orders.')
if(a==='save'){if(!q('[name=startExit]').checked)return err('Acknowledge the purchase pause before saving.');r.exit={...f};return change('Offboarding','Offboarding started','Target closure · '+f.when.replace('T',' ')+'. New purchases paused.')}
if((exit&&f.page===1||review&&r.state!=='Scheduled')&&!f.checks.every(Boolean))return err('Complete each review item first.')
if(f.page===(exit||susp?2:0)){
if(!q('[name=ack]').checked||!q('[name=mfa]').checked)return err('Confirm the impact and simulate reauthentication.')
if(lock){r.prior={state:r.state,notice:r.notice};return change('Locked','Emergency lockdown','School access blocked. Sessions revoked in this simulation.')}
if(k==='unlock')return change(r.prior?.state||'Suspended','Lockdown lifted',r.prior?.notice||'Fresh sign-in required.')
if(k==='renew'){r.step=0;r.pay=0;r.choice=r.manager?'Choose existing':'Assign later';change('Onboarding','Renewal started');return showSchool(school)}
if(exit){r.pay=0;r.exit=null;return change('Inactive','Simulated closure at '+f.when,'Access revoked and records archived.')}
if(susp){r.handling=f.handling;r.before=r.state;return change(scheduled?'Scheduled':'Suspended','Suspension '+(scheduled?f.when:'immediate')+' · '+f.handling,(scheduled?'Starts '+f.when.replace('T',' ')+' · ':'')+f.handling+'. Essential access retained.')}
if(k==='pause')return change('Paused','Ordering paused','New and recurring orders paused. Existing orders remain available.')
return change(r.state==='Scheduled'?r.before:'Active',titles[k])
}
f.page++;return accessAction('draw',r)
}
const final=f.page===(susp||exit?2:0)
let body=''
if(!review&&!f.page){
body=''
body+=pick('reason','Reason',lock?['Suspected breach','Unauthorised access','Serious contractual violation','Other']:exit?['Contract ended','School request','Non-renewal','Other']:['School request','Operational issue','Contractual issue','Payment issue','Security concern','Other'])+'<label class="otherReason" '+(f.reason==='Other'?'':'style="display:none"')+'>Details<input maxlength="120" name="other" value="'+esc(f.other||'')+'"></label>'
if(susp)body+='<label>Timing'+select('timing',['Immediate','Scheduled'],f.timing)+'</label>'
if(susp||exit)body+='<label class="when" '+(exit||scheduled?'':'style="display:none"')+'>'+(exit?'Target closure':'Effective from')+' · Local time<input name="when" type="datetime-local" value="'+esc(f.when)+'"></label>'
}
if(susp&&f.page===1)body=pick('handling','Confirmed orders',['Complete eligible orders and review future refunds','Hold all affected orders for refund review'])+note('Wallet balances are preserved. Refunds require separate authorisation.')
if(exit&&f.page===1||review&&r.state!=='Scheduled')body=(exit?check('startExit','I understand that saving pauses purchases and top-ups immediately.'):note(k==='unlock'?'Return to '+esc(r.prior?.state||'Suspended')+' access after security clearance.':k==='renew'?'Reopen onboarding. User access remains blocked until activation.':'Verify readiness before resuming purchases.'))+checklist.map((t,i)=>check('task'+i,t,f.checks[i])).join('')
if(review&&r.state==='Scheduled')body=note('Cancel the planned interruption and retain the previous access level.')
if(final){
if(susp||exit)body=line('Reason',f.reason==='Other'?f.other:f.reason)+line('Effective',f.when&&(exit||scheduled)?f.when.replace('T',' '):'Immediately')+(exit?note('Preview the end date. Revoke access, disconnect integrations and archive records. No balances or records will be erased.',true):line('Orders',f.handling))+'<h3>Notification preview</h3>'+note(exit?'School service has ended. Contact TDC Support for unresolved balances or refunds.':'School services '+(scheduled?'will be restricted from '+esc(f.when.replace('T',' ')):'are temporarily restricted')+'. Your balance, history and support remain available.')+'<small>School and canteen managers, kitchen staff, parents and students · Internal reasons stay private.</small>'
body+=check('ack',(lock?'I understand all school sessions will end at ':exit?'I confirm final closure of ':susp?'I accept the service restrictions for ':'I have reviewed the impact on ')+esc(r.name))+check('mfa','Simulate successful MFA verification')
}
let label=final?(lock?'Lock school now':exit?'Simulate closure':susp?scheduled?'Schedule suspension':'Suspend now':k==='unlock'?'Lift lockdown':titles[k]):f.page?'Review & confirm':exit?'Review offboarding':'Review impact'
modal('<h2>'+titles[k]+'</h2>','<div class="flow up">'+identity(r)+'<small>Illustrative impact · Simulation only'+(exit||susp?' · Step '+(f.page+1)+' of 3':'')+'</small>'+notice+impact+body+'<div role="alert"></div><div class="flex actions">'+act(f.page?'back':'cancel',f.page?'Back':'Cancel')+(exit&&f.page===1?act('save','Save & pause purchases','link'):'')+act('next',label,final&&(lock||exit||susp)?'critical':'gold')+'</div></div>')
}
let tab=0,school=0,section=0,role=0,users=false,scope='',search='',city='',service='',draft,step=0
const roles=['All roles','School Manager','Canteen Manager','Kitchen Staff','Students','Parents'],sections=['School Profile','Operations','Financial','Activity'],cities=['Dubai','Abu Dhabi','Sharjah','Ajman'],managers=records.map(r=>r.manager).filter(Boolean)
const esc=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;'),icon=n=>'<i data-lucide="'+n+'" aria-hidden="true"></i>',button=(a,t,c='link')=>'<button type="button" class="cursor-interaction '+c+'" data-act="'+a+'">'+t+'</button>',opts=(arr,v)=>arr.map(x=>'<option '+(x===v?'selected':'')+'>'+esc(x)+'</option>').join(''),select=(k,arr,v)=>'<select aria-label="'+k+'" class="cursor-interaction" data-key="'+k+'">'+opts(arr,v)+'</select>',line=(l,v)=>'<div class="line"><span>'+l+'</span><b>'+esc(v)+'</b></div>',badge=r=>'<span class="badge '+(r.state==='Active'?'':'other')+'">'+r.state+'</span>',identity=r=>'<span class="identity"><span class="logo">'+esc(r.id.split('-')[0])+'</span><span><b>'+esc(r.name)+'</b><small>'+esc(r.id+' · '+r.city)+'</small></span></span>',tabs=(arr,k)=>'<div class="tabs">'+arr.map((t,i)=>button(k+i,t,'')).join('')+'<i></i></div>'
function slide(el,n){el?.querySelectorAll('button').forEach((x,i)=>x.setAttribute('aria-pressed',i===n))}
function paint(){icons66(root);slide(q('article .tabs'),tab);slide(q('dialog .tabs'),section)}
function draw(){
main.innerHTML='<div class="flex"><h1>Schools</h1>'+button('add','＋ Add school','gold')+'</div><div class="panel">'+tabs(['All Schools','Onboarding ('+records.filter(r=>setup(r)&&(!scope||scope===r.name)).length+')','Inactive schools'],'tab')+'<div class="body"></div></div>'
filters()}
function filters(){q('.body').innerHTML='<div class="filters"><input type="search" aria-label="Search schools" placeholder="Search by school or ID" value="'+esc(search)+'">'+select('Location',['All locations',...cities],city)+(tab?'':select('Service',['All services','Active','Paused','Scheduled','Suspended','Locked','Offboarding','Onboarding','Draft','Inactive'],service))+button('reset','Reset')+'</div><div class="rows up" aria-live="polite"></div>';rows();paint()}
function rows(){let a=records.filter(r=>(!scope||r.name===scope)&&(tab===0||(tab===1?setup(r):r.state==='Inactive'))&&(!city||city===r.city)&&(!service||service===r.state)&&(r.name+' '+r.id).toLowerCase().includes(search.toLowerCase()))
if(tab===1){q('.rows').innerHTML=a.map(r=>button('view'+records.indexOf(r),identity(r)+'<span class="track"><small>'+r.state+' · '+r.step*20+'%</small><progress max="5" value="'+r.step+'"></progress></span><span><small>Next step</small>'+steps[r.step]+'</span><span class="go">Continue ›</span>','line setup')).join('')||'<div class="pad">No schools in setup</div>';return}
q('.rows').innerHTML='<div class="grid labels"><span>School</span><span>School Manager</span><span>Students</span><span>Status</span></div>'+a.map(r=>button('view'+records.indexOf(r),identity(r)+'<span>'+esc(r.manager||'Unassigned')+'</span><span class="count">'+r.n.toLocaleString('en-US')+'</span>'+badge(r)+'<span class="go">'+(setup(r)?'Setup':'View')+' ›</span>','grid')).join('')+'<small style="padding:12px 8px 0">'+(a.length?a.length+' school'+(a.length===1?'':'s'):'No matching schools')+'</small>'}
function modal(title,body){dlg.innerHTML='<div class="pad"><div class="flex">'+title+button('close','Close','')+'</div>'+body+'</div>';if(!dlg.open)dlg.showModal();dlg.scrollTop=0;paint()}
function profile(){let r=records[school];modal(identity(r),tabs(sections,'sec')+'<div class="detail"></div>');detail()}
function detail(){let r=records[school],c=counts(r)
q('.detail').innerHTML='<div class="up" style="padding-top:18px">'+[
'<div class="pair"><div><div class="flex"><h3>School details</h3>'+badge(r)+'</div>'+line('School office',r.email||'office@'+r.id.slice(0,2).toLowerCase()+'.example')+line('School Manager',r.manager||'Unassigned')+button('assign',r.manager?'Change manager':'Assign manager')+button('edit','Edit profile','')+'</div><div><h3>Associated users</h3>'+roles.slice(1).map((t,i)=>button('role'+(i+1),t+'<span class="go">'+c[i+1].toLocaleString('en-US')+' ›</span>','line')).join('')+button('role0','Manage users →')+'</div></div>',
line('Canteen',r.canteen)+line('Distribution',r.method)+line('Service days','Monday – Friday')+ctx.tenants[school].breaks.map(b=>line(b.name,'Order by '+b.cut+' · Serve '+b.service)).join('')+button('edit','Edit operations'),
payment(r,false),
r.log.map((l,i)=>line(esc(l),i===r.log.length-1?'Setup':'Super Admin · Just now')).join('')][section]+'</div><div class="flex" style="margin-top:16px">'+button('expand',dlg.style.width?'Collapse':'Expand','')+'</div>';if(section===0)q('.detail').insertAdjacentHTML('beforeend',accessPanel(r));if(['Locked','Inactive','Offboarding'].includes(r.state))dlg.querySelectorAll('[data-act=edit],[data-act=assign]').forEach(x=>x.remove());paint()}
scope=records[ctx.scope-1]?.name||'';tab=ctx.view.tab||0;draw();if(ctx.view.open!=null)showSchool(ctx.view.open)
ctx.watch(paint)
}

function adminUsers(ctx){
const root=document.getElementById('tdcUsers'),q=s=>root.querySelector(s),main=q('article'),dlg=q('dialog')
const esc=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;'),icon=n=>'<i data-lucide="'+n+'" aria-hidden="true"></i>',button=(a,t,c='link')=>'<button type="button" class="cursor-interaction '+c+'" data-act="'+a+'">'+t+'</button>',opts=(arr,v)=>arr.map(x=>'<option '+(x===v?'selected':'')+'>'+esc(x)+'</option>').join(''),select=(k,arr,v)=>'<select aria-label="'+k+'" class="cursor-interaction" data-key="'+k+'">'+opts(arr,v)+'</select>',line=(l,v)=>'<div class="line"><span>'+l+'</span><b>'+esc(v)+'</b></div>',badge=r=>'<span class="badge '+(r.state==='Active'?'':'other')+'">'+r.state+'</span>',identity=r=>'<span class="identity"><span class="logo">'+esc(r.name.split(' ').map(s=>s[0]).join('').slice(0,2))+'</span><span><b>'+esc(r.name)+'</b><small>'+esc(r.id+' · '+r.city)+'</small></span></span>',tabs=(arr,k)=>'<div class="tabs">'+arr.map((t,i)=>button(k+i,t,'')).join('')+'<i></i></div>'
function slide(el,n){el?.querySelectorAll('button').forEach((x,i)=>x.setAttribute('aria-pressed',i===n))}
function modal(title,body){dlg.innerHTML='<div class="pad"><div class="flex">'+title+button('close','Close','')+'</div>'+body+'</div>';if(!dlg.open)dlg.showModal();dlg.scrollTop=0;paint()}
const schools=ctx.a.records.map(r=>r.name),roles=['Student','Parent','School Manager','Canteen Manager','Kitchen Staff'],names=['Students','Parents','Staff','Approvals','Inactive']
const data=ctx.users(),add=(...args)=>{const x=ctx.create(...args);data.push(x);return x}
let tab=2,scope=0,filter='',term='',u,sub=0,expanded=false,action='',previous=[]
const group=x=>['Inactive','Archived'].includes(x.state)?4:x.state==='Pending'?3:Math.min(2,x.role),within=x=>!scope||x.school===scope-1
const meta=x=>group(x)===4?x.state==='Archived'?'Archived':'Review eligible':group(x)===3?x.extra:x.role===0?'Class '+x.extra:x.role===1?x.link?.name||'Unlinked':roles[x.role]
function paint(){icons66(root);slide(q('article .tabs'),tab);slide(q('dialog .tabs'),sub)}
const rights=[['Order meals','Schedule orders'],['Place orders','Top up wallet','Manage weekly plans'],['Manage canteen and kitchen staff','Review registration requests','Edit service schedule','Export reports'],['Create kitchen staff','Edit kitchen staff','Manage kitchen staff status','Cancel individual orders','Cancel orders in bulk'],['Create student orders','Accept cash','Accept wallet payments']]
let mode='system',role=3,temp={}
const config=ctx.a.config
const read=(key,preview=true)=>preview&&key in temp?temp[key]:config[key]??!key.startsWith('p')
const keyFor=i=>(mode==='system'?'r'+role:mode==='school'?'s'+u.school+'-'+role:'p'+u.id)+'-'+i
let fromUser=false
const title=()=>mode==='system'?'Roles & Permissions':mode==='school'?'School permissions':'Individual restrictions'
const lk=i=>'lock'+u.school+'-'+role+'-'+i
const desc=()=>rights[role].flatMap((l,i)=>[keyFor(i) in temp?l+' · '+(mode==='person'?'Restriction ':'Access ')+(read(keyFor(i))?'off → on':'on → off'):'',mode==='school'&&lk(i) in temp?l+' · '+(read(lk(i))?'Locked → School Manager can edit':'Editable → Locked by TDC'):''].filter(Boolean))
const changes=()=>Object.keys(temp)
const affected=()=>data.filter(x=>x.role===role&&(mode==='system'||(mode==='school'?x.school===u.school:x===u)))
function access(x,i,preview=true){
if(x.role===4&&i===0&&[1,2].every(j=>base(x,j,preview)!=='Allowed')&&base(x,i,preview)==='Allowed')return 'No payment method'
if(x.role===4&&i>0&&base(x,0,preview)!=='Allowed')return 'Ordering disabled'
if(x.role===3&&i===4&&base(x,3,preview)!=='Allowed')return 'Cancellation disabled'
return base(x,i,preview)}
function base(x,i,preview=true){
if(x.state!=='Active')return x.state
if(!read('r'+x.role+'-'+i,preview))return 'System policy'
if(x.role>=3&&!read('s'+x.school+'-'+x.role+'-'+i,preview))return 'School policy'
if(read('p'+x.id+'-'+i,preview))return 'TDC restriction'
return 'Allowed'}
function editor(){
let sys=mode==='system',person=mode==='person',school=mode==='school',dirty=changes().length
let header=sys?'<div class="flex permTop">'+select('Role policy',roles,roles[role]).replace('<select',dirty?'<select disabled':'<select')+'<b>'+affected().length+' accounts · All schools</b></div>':person?'<div class="flex permTop"><h3>'+roles[role]+'</h3><b>'+rights[role].filter((_,i)=>read(keyFor(i))).length+' restricted</b></div>':'<div class="scopeTitle"><h3>'+esc(u.city)+'</h3><small>'+roles[role]+' · '+affected().length+' accounts</small></div>'
let text=sys?'Applies to this role across all schools, regardless of the directory filter. Switching off blocks access everywhere.':person?'Restrict blocks only this account. Edit opens the setting that controls access for the whole role or school.':'Access controls what the role can do here. Lock a setting to prevent School Manager changes. TDC can still edit it.'
let html=header+'<div class="note">'+text+'</div><div class="perm head '+(school?'schoolRow':'')+'"><span>Permission</span><span>'+(sys?'Role policy':person?'Effective access':'Access')+'</span><span>'+(school?'School Manager':person?'Restrict':'Enable')+'</span></div>'
rights[role].forEach((l,i)=>{
let key=keyFor(i),on=read(key),global=read('r'+role+'-'+i),local=sys||role<3||read('s'+u.school+'-'+role+'-'+i),locked=!sys&&(!global||person&&(!local||u.state!=='Active')),source=sys?'':access(u,i),yes=sys?on:source==='Allowed'
let state=sys?(on?'Enabled':'Disabled'):yes?'Allowed':'Blocked'
let gate=school&&read(lk(i)),mark=key in temp||school&&lk(i) in temp,blocked=!global||!local,go=!global?'sysEdit':'schoolEdit'
let toggle='<button type="button" role="switch" aria-label="'+(person?'Restrict ':'Enable ')+l+'" aria-checked="'+on+'" data-act="perm'+i+'" class="sw cursor-interaction" '+(locked?'disabled':'')+'><span></span></button>'
let jump=button(go+i,'Edit ›','jump').replace('<button','<button aria-label="Edit '+(!global?'system':'school')+' setting for '+l+'" '+(dirty?'disabled':''))
let gateBtn=button('gate'+i,icon(gate?'lock-open':'lock')+(gate?'Can edit':'Locked'),'gate').replace('<button','<button aria-pressed="'+!gate+'" aria-label="'+(gate?'Lock':'Unlock')+' '+l+' for School Manager"')
let context=!sys&&role>=3&&!read(lk(i))?' · TDC locked':''
html+='<div class="perm '+(school?'schoolRow ':'')+(mark||person&&on?'mark':'')+'"><strong>'+l+(mark?'<small>Unsaved</small>':'')+(person&&blocked&&on?'<small>Individual restriction retained</small>':'')+(school&&!global?'<small>System disabled</small>':'')+'</strong>'+(school?(!global?jump:toggle)+(!global?'<small>System locked</small>':gateBtn):'<span><span class="'+(yes?'yes':'no')+'">'+state+'</span><small>'+(sys?'':(yes?'Default':source)+context)+'</small></span>'+(person&&blocked&&u.state==='Active'?jump:toggle))+'</div>'})
let side=person?button('sysEdit','System settings')+(role>=3?button('schoolEdit','School settings'):''):school||fromUser?button('personDemo','← Back to '+esc(u.name))+(school?button('sysEdit','System settings'):''):data.some(x=>x.role===role&&x.state==='Active')?button('inspect','View '+esc(data.find(x=>x.role===role&&x.state==='Active').name)+' ›'):'No active users'
return html+'<small class="saved" aria-live="polite"></small><div class="flex permFoot">'+(dirty?button('revert','Discard changes')+button('reviewPolicy','Review changes ('+dirty+')','gold'):side+(person&&u.state==='Active'&&rights[role].some((_,i)=>read(keyFor(i)))?button('defaults','Reset to defaults',''):' '))+'</div>'}
function display(i){
if(mode==='system')modal('<h2>'+title()+'</h2>',editor())
else if(mode==='school')modal('<h2>'+title()+'</h2>',editor())
else if(q('.info')){q('.info .pad').innerHTML=editor();paint()}
else {let pending=temp;profile();temp=pending;q('.info .pad').innerHTML=editor();paint()}
if(i!==undefined){const el=q('[data-act=perm'+i+']')||q('[data-act=gate'+i+']');el?.scrollIntoView({block:'nearest'});el?.focus({preventScroll:true})}}
function reviewPolicy(){
let pool=affected(),diff=pool.filter(x=>rights[role].map((_,i)=>i).some(i=>access(x,i)==='Allowed'!== (access(x,i,false)==='Allowed')))
let context=mode==='system'?roles[role]+' · All '+schools.length+' schools':mode==='school'?esc(u.city)+' · '+roles[role]:esc(u.name)+' · '+esc(u.city)
const impact=mode==='school'?'This changes settings for every '+roles[role]+' account at '+esc(u.city)+'. Locked settings can only be changed by TDC.':mode==='system'?'This applies to current and future accounts in this role across all schools. School settings and individual restrictions are preserved.':'Only this account is affected. Removing a restriction still respects school and system rules.'
modal('<h2>Review changes</h2>','<div class="warnBox medium"><b>'+icon('triangle-alert')+context+'</b><p>'+impact+'</p><p><strong>'+pool.length+' accounts in scope · '+diff.length+' with access changes</strong></p></div>'+desc().map(t=>line(esc(t.split(' · ')[0]),t.split(' · ')[1])).join('')+'<h3 style="margin-top:14px">Effective access</h3>'+(diff.map(x=>line(esc(x.name)+'<small>'+esc(x.city)+'</small>',rights[role].map((_,i)=>i).filter(i=>(access(x,i)==='Allowed')!==(access(x,i,false)==='Allowed')).map(i=>rights[role][i]+' · '+(access(x,i)==='Allowed'?'Granted':'Blocked')).join(', '))).join('')||'<div class="note">No user gains or loses access immediately.</div>')+'<label>Reason<select class="policyReason"><option value="">Choose a reason</option><option>Policy update</option><option>School request</option><option>Security review</option><option>Correction</option></select></label><label class="check"><input class="ack" type="checkbox">I reviewed the scope and access changes.</label><small class="policyError" role="alert"></small><div class="flex actions">'+button('backPolicy','Back')+button('commitPolicy','Save changes','gold')+'</div>')}
function draw(){
main.innerHTML='<div class="flex"><h1>User Management</h1><div class="flex">'+button('policy',icon('shield-check')+'Roles & Permissions','')+button('add',icon('user-plus')+'Add user','gold')+'</div></div><div class="panel">'+tabs(names.map((t,i)=>i===3?t+' ('+data.filter(x=>within(x)&&group(x)===3).length+')':t),'tab')+'<div class="body"></div></div>'
filters()}
function filters(){
let options=tab===2?['All staff',...roles.slice(2)]:tab>2?['All roles',...roles]:['All statuses','Active','Suspended']
q('.body').innerHTML='<div class="filters"><input type="search" aria-label="Search users" placeholder="Name, ID, email or phone" value="'+esc(term)+'">'+select('Filter',options,filter)+button('reset','Reset')+'</div><div class="rows up" aria-live="polite"></div><div class="flex foot"></div>'
rows();paint()}
function rows(){
let list=data.filter(x=>within(x)&&group(x)===tab&&(!filter||[x.state,roles[x.role]].includes(filter))&&[x.name,x.id,x.email,x.phone].join(' ').toLowerCase().includes(term.toLowerCase().trim()))
q('.rows').innerHTML='<div class="grid labels"><span>User</span><span>School</span><span>'+['Class','Linked student','Role','Request','Recovery'][tab]+'</span><span>Status</span></div>'+list.map(x=>button('view'+data.indexOf(x),identity({...x,city:roles[x.role]})+'<span>'+esc(x.city)+'</span><span>'+esc(meta(x))+'</span>'+badge(x)+'<span class="go">'+(tab>2?'Review':'View')+' ›</span>','grid')).join('')+(list.length?'':'<div class="note">No matches in this view.</div>')
q('.foot').innerHTML='<small>'+list.length+' records</small><div>'+button('import','Import')+button('export','Export')+'</div>'}
function profile(){
modal(identity(u),tabs(['Profile','Relationships','Role & Access','Security','Activity'],'sub')+'<div class="info"></div>');detail()}
const op=t=>button('do'+t,t,t.includes('Deactivate')||t==='Suspend'?'danger':t==='Approve'||t==='Restore'?'gold':'')
function detail(){
let g=group(u),active=g<3
let body=[()=>'<div class="flex"><h3>'+roles[u.role]+'</h3>'+badge(u)+'</div>'+line('School',u.city)+line('Email',u.email)+line('Phone',u.phone)+(g===3?line('Request',u.extra)+line('Submitted','11 Jan 2027')+line('Review owner','School Manager'):g===4?line('Reason',u.extra)+line('Deactivated',u.date||'8 Jan 2027')+line('Recovery',u.state==='Archived'?'Standard recovery unavailable':'Period awaiting policy review'):u.role===0?line('Class',u.extra)+line('Food restrictions','School-managed')+line('Orders',ctx.tenants[u.school].orders.filter(o=>ctx.tenants[u.school].students[o.child]===u.raw).length):u.role===1?line('Linked wallets','AED '+(ctx.tenants[u.school].students.filter(x=>ctx.tenants[u.school].parents[x.parent]===u.raw).reduce((n,x)=>n+x.balance,0)/100).toFixed(2)):''),
()=>line('School',u.city)+(u.link?button('linked','<b>'+esc(u.link.name)+'</b><span class="go">'+roles[u.link.role]+' · '+u.link.id+' ›</span>','line'):line(u.role<2?'Family link':'Assignment',u.role<2?'No verified link':u.role===2?'School administration':'Canteen operations')),
()=>{mode='person';role=u.role;temp={};return editor()},
()=>line('Account',u.state)+line('Active sessions',u.sessions)+line('Last sign-in',g===3?'Never':'10 Jan 2027')+(active?'<div class="flex actions">'+op('Reset password')+(u.sessions?op('Sign out all devices'):'')+op(u.state==='Active'?'Suspend':'Resume')+op('Deactivate')+'</div>':''),
()=>u.log.map(t=>line(esc(t),'Demo')).join('')][sub]()
q('.info').innerHTML='<div class="up pad">'+body+'</div><div class="flex actions">'+button('expand',expanded?'Collapse':'Expand')+(previous.length?button('back','Back to user'):'')+(sub===0?(g===3?op('Decline')+op('Approve'):g===4?u.state==='Archived'?'':op('Restore'):button('edit','Edit profile','')):'')+'</div>'
paint()}
function confirmAction(t){
action=t
const effects={'Suspend':'Block sign-in and new purchases. Preserve records and linked accounts. Resume after review.','Resume':'Restore access under the existing school permissions. A fresh sign-in is required.','Deactivate':'Revoke access and move this account to Inactive. Recovery remains subject to policy.','Restore':'Re-enable this account after verifying identity, school and permissions.','Reset password':'Simulate a reset request and end existing sessions. No email will be sent.','Sign out all devices':'End every current session. The user can sign in again.','Approve':'Simulate approval of this request. Family links still need separate verification.','Decline':'Close this request without granting access. The applicant can reapply.'}
modal('<h2>'+t+'</h2>',identity(u)+'<div class="warnBox"><b>'+icon('triangle-alert')+'Review impact</b>'+effects[t]+'</div>'+line('School',u.city)+line('Sessions',u.sessions)+line('Linked account',u.link?.name||'None')+(u.role<2?line('Wallet funds','Preserved')+line('Existing orders','No automatic cancellation'):'')+line('Support cases','Retained')+'<label>Reason'+select('Reason',['Select reason','School request','Verified records','Security review','Other'],'')+'</label><input placeholder="Additional details" aria-label="Additional details" class="reason"><label class="check"><input type="checkbox">I reviewed the impact and verified this request.</label><div role="alert"></div><div class="actions flex">'+button('cancel','Cancel')+button('confirm',t,'gold')+'</div>')}
function edit(newUser){
action=newUser?'add':'edit'
modal('<h2>'+(newUser?'Add user':'Edit profile')+'</h2>','<form><label>Full name<input required maxlength="45" name="name" value="'+(newUser?'':esc(u.name))+'"></label><label>Email<input type="email" required name="email" value="'+(newUser?'':esc(u.email))+'"></label>'+(newUser?'<label>School'+select('School',schools,schools[scope-1])+'</label><label>Role'+select('Role',roles,roles[Math.min(2,tab)])+'</label>':line('School',u.city))+'<small>Fictional details only. No invitation will be sent.</small><div class="flex actions"><button class="gold cursor-interaction">Save</button></div></form>')}
dlg.onsubmit=e=>{e.preventDefault();let f=e.target,name=f.elements.namedItem('name').value.trim();if(!name)return
if(action==='add'){u=add(name,f.querySelector('[data-key=School]').selectedIndex,f.querySelector('[data-key=Role]').selectedIndex,'Active','Unassigned');scope=u.school+1;sub=0;previous=[]}
u.name=name;u.email=f.elements.namedItem('email').value;u.log.unshift('Profile saved · Super Admin');refresh()}
function refresh(){ctx.setScope(scope);ctx.commitUser(u);tab=group(u);term=filter='';draw();profile()}
root.oninput=e=>{if(e.target.type==='search'){term=e.target.value;rows()}}
root.onchange=e=>{if(e.target.dataset.key==='Role policy'){role=e.target.selectedIndex;if(fromUser&&role!==u.role)fromUser=false;temp={};display();return}if(e.target===q('.scope')){scope=e.target.selectedIndex;filters()}if(e.target.dataset.key==='Filter'){filter=e.target.selectedIndex?e.target.value:'';rows()}}
root.onclick=e=>{let b=e.target.closest('[data-act]');if(!b)return;let a=b.dataset.act,n=Number(a.match(/[0-9]+$/)?.[0])
if(a==='policy'){fromUser=false;mode='system';role=3;temp={};display();return}
if(a.startsWith('perm')){let key=keyFor(n);if(key in temp)delete temp[key];else temp[key]=!read(key);display(n);return}
if(a==='revert'){temp={};display();return}
if(a==='defaults'){temp={};rights[role].forEach((_,i)=>{if(read(keyFor(i)))temp[keyFor(i)]=false});display();return}
if(a.startsWith('gate')){let key=lk(n);if(key in temp)delete temp[key];else temp[key]=!read(key);display();q('[data-act=gate'+n+']').focus();return}
if(a.startsWith('sysEdit')||a.startsWith('schoolEdit')){fromUser=true;role=u.role;mode=a.startsWith('sys')?'system':'school';temp={};display(Number.isInteger(n)?n:undefined);return}
if(a==='personDemo'){temp={};sub=2;profile();return}
if(a==='inspect'){u=data.find(x=>x.role===role&&x.state==='Active');previous=[];sub=2;profile();return}
if(a==='reviewPolicy'){reviewPolicy();return}
if(a==='backPolicy'){display();return}
if(a==='commitPolicy'){
let reason=q('.policyReason').value;if(!reason||!q(".ack").checked){q('.policyError').textContent='Choose a reason and confirm the impact.';return}
let message=title()+' · '+desc().join(', ')+' · '+reason+' · Super Admin'
affected().forEach(x=>{x.log.unshift(message);x.raw.log66=x.log});Object.assign(config,temp);ctx.policy(role,mode==='school'?u.school:null,message,temp);temp={};display();q('.saved').textContent='Changes saved in this demo.';return}
if(a.startsWith('tab')){tab=n;term=filter='';filters()}
if(a==='reset'){term=filter='';ctx.setScope(0);scope=0;draw()}
if(a.startsWith('view')){u=data[n];sub=0;previous=[];expanded=false;dlg.style.width='';profile()}
if(a.startsWith('sub')){sub=n;detail()}
if(a==='linked'){previous.push(u);u=u.link;sub=0;profile()}
if(a==='back'){u=previous.pop();sub=1;profile()}
if(a==='expand'){expanded=!expanded;dlg.style.width=expanded?'96%':'';detail()}
if(a==='close')dlg.close()
if(a==='add'||a==='edit')edit(a==='add')
if(a.startsWith('do'))confirmAction(a.slice(2))
if(a==='cancel')profile()
if(a==='confirm'){let reason=dlg.querySelector('select'),why=reason.value==='Other'?q('.reason').value.trim():reason.value
if(!reason.selectedIndex||!why||!dlg.querySelector('input[type=checkbox]').checked){q('[role=alert]').textContent='Complete the reason and acknowledgement.';return}
let state={Suspend:'Suspended',Resume:'Active',Deactivate:'Inactive',Restore:'Active',Approve:'Active',Decline:'Archived'}[action]
if(u.request){
  try{window.decideRegistration(ctx.tenants[u.school],u.request,action,why)}catch(e){q('[role=alert]').textContent=e.message;return}
  ctx.save(action+' · '+u.id+' · '+why);return ctx.go(2,u.school+1,{tab:action==='Approve'?2:3})
 }
 if(state)u.state=state
if(['Suspend','Deactivate','Reset password','Sign out all devices'].includes(action))u.sessions=0
if(action==='Deactivate'||action==='Decline'){u.saved=u.extra;u.extra=why;u.date='11 Jan 2027'}
if(action==='Restore'||action==='Approve')u.extra=u.saved||'Unassigned'
u.log.unshift(action+' · '+why+' · Super Admin');sub=0;refresh()}
if(a==='import')modal('<h2>Import preview</h2>',line('School',schools[scope-1]||schools[0])+line('Sample student','Amina Tariq · 4A')+line('Duplicate ID','S101 · Skip')+button('sample','Import 1 sample user','gold'))
if(a==='sample'){if(data.some(x=>x.school===Math.max(0,scope-1)&&x.name==='Amina Tariq'))return modal('<h2>Import preview</h2>','This sample user already exists.');u=add('Amina Tariq',Math.max(0,scope-1),0,'Active','4A');sub=0;previous=[];refresh()}
if(a==='export')modal('<h2>Export preview</h2>',line('Scope',schools[scope-1]||'All schools')+line('Records',q('.foot small').textContent)+Array.from(root.querySelectorAll('button.grid')).map(x=>line(esc(x.querySelector('b').textContent),x.querySelector('.badge').textContent)).join('')+'<small>Preview only. No file is sent.</small>')
}
tab=ctx.view.tab??0;scope=ctx.scope;filter=ctx.view.filter||'';term=ctx.view.search||'';draw();ctx.watch(paint);if(ctx.view.policy)q('[data-act=policy]').click()
}

function adminOrders(ctx){
const root=document.getElementById('tdcOrders'),q=s=>root.querySelector(s),main=q('article'),dlg=q('dialog')
const esc=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;'),icon=n=>'<i data-lucide="'+n+'" aria-hidden="true"></i>',button=(a,t,c='link')=>'<button type="button" class="cursor-interaction '+c+'" data-act="'+a+'">'+t+'</button>',opts=(arr,v)=>arr.map(x=>'<option '+(x===v?'selected':'')+'>'+esc(x)+'</option>').join(''),select=(k,arr,v)=>'<select aria-label="'+k+'" class="cursor-interaction" data-key="'+k+'">'+opts(arr,v)+'</select>',line=(l,v)=>'<div class="line"><span>'+l+'</span><b>'+esc(v)+'</b></div>',badge=r=>'<span class="badge '+(r.state==='Active'?'':'other')+'">'+r.state+'</span>',identity=r=>'<span class="identity"><span class="logo">'+esc(r.name.split(' ').map(s=>s[0]).join('').slice(0,2))+'</span><span><b>'+esc(r.name)+'</b><small>'+esc(r.id+' · '+r.city)+'</small></span></span>',tabs=(arr,k)=>'<div class="tabs">'+arr.map((t,i)=>button(k+i,t,'')).join('')+'<i></i></div>'
function slide(el,n){el?.querySelectorAll('button').forEach((x,i)=>x.setAttribute('aria-pressed',i===n))}
function modal(title,body){dlg.innerHTML='<div class="pad"><div class="flex">'+title+button('close','Close','')+'</div>'+body+'</div>';if(!dlg.open)dlg.showModal();dlg.scrollTop=0;paint()}
const schools=ctx.a.records.map(r=>esc(r.name)),names=[],rooms=[],codes=[],meals=[],days=[],
 titles=['Today’s Orders','Scheduled Orders','Order History','Exceptions'],panes=['Details','Payment','Activity','Issues'],
 money=n=>'AED '+n.toFixed(2),total=o=>o.raw.total/100,uid=i=>codes[i],room=i=>rooms[i]
let db=[],tab=0,scope=0,sub=0,search='',filters={},more=false,page=0,cur,visible=[],bulk=false,chosen=[],review=[],toast='',draft={},expanded=false
ctx.tenants.forEach((t,school)=>{
 for(const r of t.orders){
  if(!Rules641.inScope(t,r))continue
  const child=t.students[r.child],i=db.length,g=ctx.stage(t,r)
  const iso=r.day,date=new Date(iso+'T12:00Z').toLocaleDateString('en-GB',{day:'numeric',month:'short',weekday:'short',timeZone:'UTC'})
  if(!days.includes(date))days.push(date)
  names.push(esc(child.name));rooms.push(esc(child.room));codes.push(esc(child.code))
  meals.push(r.lines.map(l=>esc(l.name||t.menu[l.i]?.name)).join(', '))
  const state=g===-1?'Cancelled':g===5?'Completed':g===4?'Unfulfilled':iso>t.day?'Scheduled':ctx.states[g]
  const events=t.log.filter(l=>l.id===r.id).map(l=>l.kind+' · '+l.at)
  if(r.cancelReason)events.push('Cancellation reason · '+r.cancelReason)
  db.push({raw:r,i,school,state,iso,day:days.indexOf(date),today:iso===t.day,history:g===-1||g>=4||iso<t.day,
   id:r.id,slot:r.b+1,time:t.breaks[r.b].service,src:r.actor641?.role||r.source||r.origin||'Family',meal:i,qty:r.lines.reduce((n,l)=>n+l.q,0),
   pay:Rules641.finance(r),method:r.method||'wallet',cost:(r.total-(r.fee||0))/100,events:[...events,...(r.events66||[])],
   delivery:t.delivery?.[iso+'-'+r.b]??t.schoolDelivery,issue:r.closed?'':r.issue,owner:r.owner66})
 }
})
db.sort((a,b)=>b.iso.localeCompare(a.iso)||a.school-b.school||b.id.localeCompare(a.id))
const exception=o=>!!o.issue||['Refund Pending','Cash review'].includes(o.pay),reason=o=>o.history||['Completed','Cancelled','Unfulfilled'].includes(o.state)?'Closed or past service':exception(o)?'Open issue':'',status=o=>'<span class="badge '+(exception(o)?'alert':o.state==='Completed'?'':'other')+'">'+o.state+'</span>'
const intro=o=>'<div class="flex"><h2>#'+o.id+'</h2>'+status(o)+'</div><div class="mini"><b>'+names[o.i]+' · '+room(o.i)+'</b><small>'+schools[o.school]+' · '+uid(o.i)+'</small><small>'+days[o.day]+' · Break '+o.slot+' · '+esc(o.time)+'</small></div>'
const info=(o)=>[()=>o.raw.lines.map(l=>line(esc(l.name||ctx.tenants[o.school].menu[l.i]?.name),'× '+l.q)).join('')+line('Order total',money(total(o)))+line('Distribution',o.delivery?'Classroom delivery':'Canteen pickup')+line('Ordered by',o.src)+line('Payment',o.pay),
()=>line('Method',o.method)+line('Payment status',o.pay)+line('Meal subtotal',money(o.cost))+line('Service fee',money((o.raw.fee||0)/100))+line('Original total',money(total(o)))+'<small>Service fee calculated per break.</small>',
()=>o.events.map((s,i)=>line('Event '+(i+1),s)).join(''),
()=>o.issue?line('Case','TDC-'+o.id.slice(1))+line('Issue',o.issue)+line('Owner',o.owner||'School Manager')+button('case','Review case ›'):line('Support','No open case')][sub]()
function ticket(o){return '<div class="sheet">'+intro(o)+tabs(panes,'sub')+'<div class="facts">'+info(o)+'</div>'+(o.issue&&sub!==3?button('case',icon('triangle-alert')+esc(o.issue)+' ›','link'):'')+'<div class="flex actions">'+(!expanded?button('expand',icon('expand')+'Expand',''):'')+(!o.issue&&!o.raw.closed&&o.state!=='Cancelled'?button('report','Report issue'):'')+(!reason(o)?button('cancel','Cancel order','danger'):'')+(['Refund Pending','Cash review'].includes(o.pay)?button('refund','Review payment','gold'):'')+'</div></div>'}
function paint(){icons66(root);slide(q('article>.tabs'),tab);root.querySelectorAll('.sheet .tabs').forEach(el=>slide(el,sub))}
const fields={Date:o=>days[o.day],Break:o=>'Break '+o.slot,Class:o=>room(o.i),Source:o=>o.src,Method:o=>o.method,Payment:o=>o.pay,Distribution:o=>o.delivery?'Delivery':'Pickup',Status:o=>o.state}
function draw(){main.innerHTML='<div class="flex"><h1>Orders</h1>'+button('new',icon('plus')+'Add order','')+'</div>'+tabs(titles,'tab')+'<div class="contents"></div>';controls()}
function controls(){
let field=k=>select(k,['All '+k.toLowerCase()+(k==='Class'?'es':k==='Status'?'es':k==='Payment'?' states':'s'),...new Set(db.filter(o=>!scope||scope===o.school+1).map(fields[k]))],filters[k])
q('.contents').innerHTML='<div class="filters"><input type="search" aria-label="Search orders" placeholder="Order, student or meal" value="'+esc(search)+'">'+(tab?field('Date'):'')+field('Break')+field('Class')+button('more',icon('sliders-horizontal')+(more?'Less':'Filters'),'')+button('reset','Reset')+'</div>'+(more?'<div class="filters">'+['Source','Method','Payment','Distribution','Status'].map(field).join('')+'</div>':'')+'<div class="results" aria-live="polite"></div>';results()}
function results(){
let pool=db.filter(o=>(ctx.view.category===1?['Refund Pending','Cash review'].includes(o.pay):ctx.view.category===2?o.issue:true)&&(!scope||scope===o.school+1)&&(tab===3?exception(o):tab===2?o.history:tab===1?o.state==='Scheduled':o.today)&&[o.id,names[o.i],uid(o.i),meals[o.meal]].join(' ').toLowerCase().includes(search.toLowerCase().replace('#',''))&&Object.keys(filters).every(k=>k==='Status'||fields[k](o)===filters[k]))
visible=pool.filter(o=>!filters.Status||fields.Status(o)===filters.Status)
page=Math.min(page,Math.max(0,Math.ceil(visible.length/5)-1));let batch=visible.slice(page*5,page*5+5)
if(!batch.includes(cur)){cur=batch[0];sub=0}
let chips=['All',...new Set(pool.map(o=>o.state))].map(l=>button('stage'+l,l+' '+pool.filter(o=>l==='All'||o.state===l).length,'').replace('<button','<button aria-pressed="'+((filters.Status||'All')===l)+'"')).join('')
q('.results').innerHTML=(toast?'<div class="note">'+esc(toast)+'</div>':'')+'<div class="chips">'+chips+'</div><div class="flex bar"><small>'+visible.length+' orders</small>'+(tab<2?button('bulk',icon('list-checks')+'Select orders to cancel',''):'')+'</div>'+(cur?'<div class="split"><div class="sheet list">'+batch.map(o=>button('row'+o.id,'<span class="flex"><b>'+names[o.i]+'</b>'+status(o)+'</span><small>#'+o.id+' · '+schools[o.school]+'</small><small>'+days[o.day]+' · Break '+o.slot+' · '+room(o.i)+'</small><small>'+o.qty+' × '+meals[o.meal]+' · '+money(total(o))+'</small>','ticket').replace('<button','<button aria-pressed="'+(cur===o)+'"')).join('')+'<div class="flex">'+(page?button('prev','Previous'):'')+'<small>'+(page*5+1)+'–'+(page*5+batch.length)+' of '+visible.length+'</small>'+(visible.length>page*5+5?button('next','Next'):'')+'</div></div><div class="focus">'+ticket(cur)+'</div></div>':'<div class="note">No matching orders. Try another filter.</div>');paint()}
function pop(label,body,action,cta){modal('<h2>'+label+'</h2>',body+'<div role="alert"></div><div class="flex actions">'+button('back','Back','')+button(action,cta,'gold')+'</div>')}
const check='<label class="check"><input type="checkbox">I reviewed the impact and affected records.</label>'
 function cancelReview(list){ctx.pick(list[0].school);ctx.view.tab=tab;dlg.close();bulk=expanded=false;T641UI.cancel(list.map(x=>x.id))}
function reset(){delete ctx.view.category;page=sub=0;chosen=[];bulk=false;termReset();filters={};toast='';cur=null;controls()}
function termReset(){search=''}
function finish(t){
 const r=cur.raw
 if(r.issue&&!cur.issue)r.closed=true
 r.issue=cur.issue;r.owner66=cur.owner
 r.financialStatus=cur.pay
 ;(r.events66??=[]).push(cur.events.at(-1))
 ctx.save(cur.id+' · '+cur.events.at(-1))
 dlg.close();expanded=false;reset();toast=t;results()
}
function fail(t){q('dialog [role=alert]').textContent=t}
function valid(){return q('dialog input[type=checkbox]').checked}
root.oninput=e=>{if(e.target.type==='search'){search=e.target.value;page=0;chosen=[];results()}}
root.onchange=e=>{let el=e.target,k=el.dataset.key
if(fields[k]){if(el.selectedIndex)filters[k]=el.value;else delete filters[k];page=0;chosen=[];results()}
}
root.onclick=e=>{let b=e.target.closest('[data-act]');if(!b)return
let a=b.dataset.act,n=Number(a.slice(-1)),o=cur
if(a.startsWith('tab')&&tab!==n){tab=n;reset();const content=q('.contents');content.classList.remove('up');void content.offsetWidth;content.classList.add('up')}
if(a.startsWith('sub')){sub=n;root.querySelectorAll('.facts').forEach(x=>x.innerHTML=info(cur));paint()}
if(a==='reset')reset()
if(a==='more'){more=!more;controls()}
if(a.startsWith('stage')){if(a==='stageAll')delete filters.Status;else filters.Status=a.slice(5);page=0;chosen=[];controls()}
if(a==='next'||a==='prev'){page+=a==='next'?1:-1;results()}
if(a==='bulk'||(a==='back'&&bulk)){
if(a==='bulk')chosen=[]
bulk=true
modal('<h2>Select orders on this page</h2>',visible.slice(page*5,page*5+5).map(x=>'<label class="check line"><input type="checkbox" name="batch641" value="'+x.id+'" '+(chosen.includes(x)?'checked':'')+'><span style="flex:1">#'+x.id+' · '+names[x.i]+'<small>'+schools[x.school]+'</small></span><b>'+money(total(x))+'</b></label>').join('')+'<div role="alert"></div><div class="flex actions">'+button('review','Review cancellation','gold')+'</div>');return}
if(a.startsWith('row')){cur=db.find(x=>x.id===a.slice(3));sub=0;q('.focus').innerHTML=ticket(cur);root.querySelectorAll('.ticket').forEach(x=>x.setAttribute('aria-pressed',x===b));paint();if(!bulk&&root.clientWidth<=695)a='expand'}
if(a==='expand'){expanded=true;modal('<h2>Order details</h2>',ticket(cur))}
if(a==='close'||a==='back'){dlg.close();expanded=false;bulk=false}
if(a==='cancel')cancelReview([o])
if(a==='review'){chosen=Array.from(dlg.querySelectorAll('[name=batch641]:checked'),x=>db.find(o=>o.id===x.value));if(!chosen.length)return fail('Select one or more orders.');if(new Set(chosen.map(x=>x.school)).size>1)return fail('Select orders from one school per review.');cancelReview(chosen)}
if(a==='new'&&!scope)return pop('Add order','<label>School'+select('tenant',ctx.a.records.map(r=>r.name),'')+'</label>','begin','Continue')
 if(a==='begin'||a==='new'){
 const i=scope?scope-1:q('[data-key=tenant]').selectedIndex
 if(!['Active','Scheduled'].includes(ctx.a.records[i].state))return modal('<h2>Orders unavailable</h2>','<p>Review school access before accepting new orders.</p>')
 ctx.pick(i);ctx.view.tab=0;dlg.close();T641UI.add()
 }
if(a==='report')pop('Report issue',intro(o)+'<label>Issue type'+select('issue',['Missing meal','Incorrect meal','Payment discrepancy','Late service'],'')+'</label>','file','Open case')
if(a==='file'){o.issue=q('[data-key=issue]').value;o.events.push('Issue reported · '+o.issue);tab=3;finish('Case opened for #'+o.id)}
if(a==='case')pop('Review issue',intro(o)+line('Issue',o.issue)+line('Owner',o.owner||'School Manager')+button('escalate','Escalate to TDC')+'<label>Review notes<input class="notes"></label>','resolve','Resolve issue')
if(a==='escalate'){o.owner='TDC Support';o.events.push('Escalated to TDC');finish('Case escalated.')}
if(a==='resolve'){let v=q('.notes').value.trim();if(!v)return fail('Enter review notes.');o.events.push('Resolved · '+o.issue+' · '+v);o.issue='';finish('Case resolved. Payment status unchanged.')}
if(a==='refund')pop('Payment review',intro(o)+line('Status',o.pay)+line('Original value',money(total(o)))+'<div class="warnBox">This simulates a Finance decision. No funds move. The order remains cancelled.</div><label>Review reference<input class="notes"></label>'+check,'settle',o.pay==='Cash review'?'Record cash review':'Simulate refund')
if(a==='settle'){let v=q('.notes').value.trim();if(!valid()||!v)return fail('Provide a reference and confirm.');o.pay=o.pay==='Cash review'?'Cash reviewed':'Refunded';o.events.push(o.pay+' · '+v);finish('Payment review recorded in History.')}
}
dlg.oncancel=()=>{expanded=false;bulk=false}

 scope=ctx.scope;tab=ctx.view.tab||0;filters=ctx.view.filters||{};search=ctx.view.search||'';draw();ctx.watch(paint)
}

document.getElementById('alerts66').innerHTML=glyph66('bell')
admin66.init()
