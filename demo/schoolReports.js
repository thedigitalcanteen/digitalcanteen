/* UI-SM-006. The school report uses the same ordered lines for the screen,
   workbook, PDF and print. Keep all calculations in integer fils. */
;(()=>{
'use strict'
const esc=value=>String(value??'').replace(/[\x00-\x08\x0b\x0c\x0e-\x1f]/g,'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[c]))
const money=v=>'AED '+(v/100).toLocaleString('en-GB',{minimumFractionDigits:2,maximumFractionDigits:2})
const ratio=(v,total)=>total?v/total:0
const percent=v=>+(v*100).toFixed(1)+'%'
const date=d=>new Date(d+'T00:00:00Z').toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'})
const sum=(rows,k)=>rows.reduce((v,r)=>v+r[k],0)
const valueTitles={meal:'Meal',room:'Class',grade:'Grade',day:'Date',br:'Break',method:'Payment method',stage:'Stage'}
const label=(k,v)=>k==='day'?date(v):k==='grade'?'Grade '+v:v
const compare=(a,b)=>typeof a==='number'&&typeof b==='number'?a-b:String(a).localeCompare(String(b),'en',{numeric:true})
const group=(rows,k)=>{
 const sets=new Map()
 for(const row of rows){
  if(!sets.has(row[k]))sets.set(row[k],[])
  sets.get(row[k]).push(row)
 }
 return [...sets].sort(([a],[b])=>compare(a,b))
}
const count=(rows,k)=>new Set(rows.filter(r=>!k||r[k]).map(r=>r.id)).size
const total=a=>({
 orders:count(a),done:count(a,'done'),held:count(a,'held'),cancelled:count(a,'cancelled'),
 paid:count(a,'paid'),refunded:count(a,'refund'),review:count(a,'review'),
 sales:sum(a,'sales'),fees:sum(a,'fees'),refund:sum(a,'refund'),units:sum(a,'qty'),
 served:sum(a,'served'),reserved:sum(a,'reserved'),paidAmount:sum(a,'paidAmount')
})
// Divide once per order, including the rounding remainder, so item totals
// reconcile to the recorded amount even on historical orders without unit prices.
function allocate(amount,weights){
 let previous=0,running=0
 const den=weights.reduce((v,x)=>v+x,0)
 return weights.map((w,i)=>{
  running+=w
  const next=Math.round(amount*(den?running/den:(i+1)/weights.length)),part=next-previous
  previous=next
  return part
 })
}
function project(s){
 return s.orders.filter(o=>Rules641.inScope(s,o)&&Rules641.inScope(s,s.students[o.child])).flatMap(o=>{
  const room=o.room||s.students[o.child].room||'Unknown'
  const grade=String(room).match(/^\d+/)?.[0]||'Other'
  const paid=Ops.paid(o),held=o.status==='Reserved',stage=o.fulfilment||o.status
  const cancelled=!!o.cancelReason||['Cancelled','Cancelled after charge','Refund review'].includes(stage)
  const done=['Delivered','Collected'].includes(stage)
  const refund=o.refund|| (o.status==='Refunded'?o.total:0)
  const fee=o.fee??s.breaks[o.b]?.fee??0
  const lines=o.lines?.length?o.lines:[{i:o.item,q:1}]
  const weights=lines.map(l=>(l.price??0)*l.q)
  const prices=allocate(Math.max(0,o.total-fee),weights)
  const refunded=Number.isInteger(o.refundLine)&&prices[o.refundLine]===refund?
   lines.map((_,i)=>i===o.refundLine?refund:0):allocate(refund,prices)
  const fees=allocate(paid?Math.min(fee,Math.max(0,o.total-refund)):0,prices)
  const finance=Rules641.finance(o)
  return lines.map((l,i)=>{
   const item=s.menu[l.i],qty=l.q||1
   const sales=paid?Math.max(0,prices[i]-refunded[i]):0
   return {id:o.id,day:o.day,room,grade,br:'Break '+(o.b+1),stage,finance,
    method:({wallet:'Wallet',cash:'Cash',card:'Card'})[o.method]||'Unrecorded',
    meal:l.name||(Rules641.inScope(s,item)&&item.name)||'Unknown meal',item:l.i+1,
    qty,served:done?qty:0,reserved:held?qty:0,done,held,cancelled,paid,
    review:/review|pending/i.test(finance),refund:refunded[i],sales,fees:fees[i],
    paidAmount:sales+fees[i],price:prices[i],hold:held?prices[i]:0}
  })
 })
}
const metrics={name:'Name',ordered:'Ordered',fulfilled:'Fulfilled',rate:'Fulfilment',cancel:'Cancelled',average:'Avg. price',share:'Demand share',sales:'Meal revenue'}
function parts(a,k){
 const byMeal=k==='meal',base=byMeal?sum(a,'qty'):count(a)
 return group(a,k).map(([v,items])=>{
  const stats=total(items),ordered=byMeal?stats.units:stats.orders,fulfilled=byMeal?stats.served:stats.done
  return {items,name:label(k,v),ordered,fulfilled,rate:ratio(fulfilled,ordered),
   cancel:byMeal?sum(items.filter(x=>x.cancelled),'qty'):stats.cancelled,average:ratio(sum(items,'price'),stats.units),
   share:ratio(ordered,base),sales:stats.sales}
 })
}
const metric=(x,k)=>['share','rate'].includes(k)?percent(x[k]):['average','sales'].includes(k)?money(x[k]):esc(x[k])
const icons={
 export:'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5',next:'M9 6l6 6-6 6',
 Revenue:'M4 18l6-7 4 3 6-9M4 4v16h16','Meal Demand':'M5 4v5q3 5 6 0V4M8 4v16M19 20V4q-5 4-4 10h4',
 'Order Performance':'M9 5H5v16h14V5h-4M9 3h6v4H9ZM9 12h6M9 16h6',
 Expand:'M9 3H3v6m12-6h6v6M3 15v6h6m6 0h6v-6',Collapse:'M3 9h6V3m6 0v6h6M3 15h6v6m6 0v-6h6'
}
const icon=k=>'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+icons[k]+'"/></svg>'
const button=(id,t,cls='',extra='')=>'<button type="button" data-report="'+id+'" class="'+cls+'" '+extra+'>'+t+'</button>'
const opts=(pairs,value)=>pairs.map(([v,t])=>'<option value="'+esc(v)+'" '+(v===value?'selected':'')+'>'+esc(t)+'</option>').join('')
const select=(name,title,pairs,value)=>'<select name="'+name+'" aria-label="'+title+'">'+opts(pairs,value)+'</select>'
const pair=(title,v)=>'<div class="srPair"><span>'+esc(title)+'</span><b>'+esc(v)+'</b></div>'
const cards=groups=>'<div class="srStats">'+groups.map(([t,x,n])=>'<div><b>'+esc(t)+'</b><strong>'+esc(x)+'</strong><small>'+esc(n)+'</small></div>').join('')+'</div>'
const section=(t,k,body)=>'<section class="srPanel"><div class="srHead"><h2>'+t+'</h2>'+button('detail:'+k,'View details '+icon('next'),'srLink','aria-label="View '+t+'"')+'</div>'+body+'</section>'
const track=(x,max)=>'<span class="srTrack"><i style="width:'+ratio(x,max)*100+'%"></i></span>'
const tabs=['Revenue','Meal Demand','Order Performance'],dimensions=['meal','room','grade']
const types=['Complete Report','Performance Summary','Sales & Payments','Orders & Meal Demand']
const fTitles={day:'All dates',br:'All breaks',grade:'All grades',room:'All classes',meal:'All meals'}
function chart(rows,kind){
 const days=group(rows,'day'),revenue=kind===0
 const vals=days.map(([,a])=>revenue?sum(a,'sales'):kind===1?sum(a,'qty'):count(a))
 const peak=Math.max(1,...vals)
 const interval=10**Math.floor(Math.log10(peak/4))
 const max=4*Math.ceil(peak/(4*interval))*interval,width=Math.max(405,days.length*64),step=(width-62)/days.length
 const dots=vals.map((v,i)=>[48+step*(i+.5),145-v/max*118])
 let shape=''
 for(let i=0;i<=4;i++){
  const y=145-i*29.5
  shape+='<path d="M48 '+y+'H'+width+'" stroke="#ecebe6"/><text x="41" y="'+(y+4)+'" text-anchor="end">'+ +(max*i/(revenue?400:4)).toFixed(revenue?2:1)+'</text>'
 }
 if(revenue&&dots.length>1){
  const line=dots.map(d=>d.join(',')).join(' ')
  shape+='<polygon points="'+dots[0][0]+',145 '+line+' '+dots.at(-1)[0]+',145" fill="#fcf7e5"/><polyline points="'+line+'" fill="none" stroke="#bd953b" stroke-width="3"/>'
 }
 return '<div class="srChart"><svg role="img" aria-label="Daily '+(revenue?'sales in AED':kind===1?'portions':'orders')+'" viewBox="0 0 '+width+' 180" style="min-width:'+Math.min(width,days.length*58+42)+'px">'+shape+
 days.map(([d,a],i)=>{
  const [x,y]=dots[i],h=145-y,w=Math.min(38,step*.6)
  const part=h*ratio(kind===1?sum(a,'served'):count(a,'done'),vals[i])
  return '<g><title>'+date(d)+' · '+(revenue?money(vals[i]):vals[i])+'</title>'+(revenue?'<circle cx="'+x+'" cy="'+y+'" r="5" fill="#bd953b"/>':
   '<rect x="'+(x-w/2)+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="3" fill="#d3ad56"/><rect x="'+(x-w/2)+'" y="'+(145-part)+'" width="'+w+'" height="'+part+'" fill="#337c6c"/>')+
   '<text x="'+x+'" y="167" text-anchor="middle">'+date(d).slice(0,-5)+'</text></g>'
 }).join('')+'</svg></div>'
}
function panels(rows,tab){
 const t=total(rows),rate=percent(ratio(t.done,t.orders)),br=group(rows,'br')
 const stats=[
  [['School meal revenue',money(t.sales),'After refunds · excludes fees'],['Paid orders',t.paid,'Excludes full refunds'],['Average paid order',t.paid?money(t.sales/t.paid):'—','Meals only'],['Refunds',money(t.refund),'Completed · includes fee refunds']],
  [['Meals ordered',t.units,'Portions across all statuses'],['Distinct meals',group(rows,'meal').length,'With at least one order'],...br.map(([k,a])=>[k,sum(a,'qty'),'Portions ordered'])],
  [['Fulfilment rate',rate,'All matching orders'],['Total orders',t.orders,'Including cancellations'],['Fulfilled',t.done,'Collected or delivered'],['Pending',t.orders-t.done-t.cancelled,'Awaiting handover']]
 ][tab]
 const daily=section(['Meal revenue by day','Daily demand','Orders by day'][tab],'day','<small>'+(tab?'Fulfilled in green · Remaining in gold':'AED · By service date')+'</small>'+chart(rows,tab))
 const breaks=section(['Revenue by break','Demand by break','Break performance'][tab],'br',br.map(([v,a])=>{
  const value=tab===0?sum(a,'sales'):tab===1?sum(a,'qty'):count(a,'done')
  return pair(v,tab===0?money(value):tab===1?value+' portions':value+' / '+count(a)+' fulfilled')+track(value,[t.sales,t.units,count(a)][tab])
 }).join('')+(tab===1?pair('Fulfilled portions',t.served)+pair('Reserved portions',t.reserved):''))
 const grid=(a,b)=>'<div class="srGrid">'+a+b+'</div>'
 if(tab===0)return cards(stats)+grid(daily,section('Sales & payments','method',pair('Meal revenue',money(t.sales))+pair('Service fees',money(t.fees))+pair('Net payments',money(t.paidAmount))+'<small>Excludes top-ups and unpaid reservations.</small>'))+breaks
 if(tab===1)return cards(stats)+grid(daily,breaks)
 const status=section('Order status','stage','<div class="srRing"><div style="--rate:'+rate+'"><b>'+rate+'</b></div><div>'+pair('Fulfilled',t.done)+pair('Pending',t.orders-t.done-t.cancelled)+pair('Cancelled',t.cancelled)+'</div></div>')
 return cards(stats)+grid(status,section('Cancellations & refunds','finance',pair('Cancelled orders',t.cancelled)+pair('Refunded orders',t.refunded)+pair('Under review',t.review)+'<small>Financial and fulfilment states can overlap.</small>'))+grid(daily,breaks)
}

window.schoolSales={project,total,parts}
window.schoolReports=function(main,s){
 const code=sessionStorage['ops6:School Manager'],initial=localStorage.getItem(TDC.key)
 const authorized=state=>state?.school===s.school&&!!code&&state.staff.filter(x=>x.code===code).length===1&&state.staff.some(u=>
  u.code===code&&Rules641.inScope(state,u)&&u.role==='School Manager'&&!u.disabled&&!u.invitationPending&&!u.archived)
 if(!authorized(s)||!authorized(JSON.parse(initial))){main.textContent='School Manager access unavailable.';return}
 const data=project(s),key='reportFilters:'+s.school+':'+code
 const defaults={tab:0,dimension:'meal',sort:'sales',desc:true,size:10,start:0}
 let state={...defaults}
 try{const stored=JSON.parse(sessionStorage[key]||'{}')
  if(tabs[stored.tab]&&dimensions.includes(stored.dimension)&&Object.hasOwn(metrics,stored.sort)&&[10,25,50,100].includes(stored.size))state={...defaults,...stored}
 }catch{}
 const query=new URLSearchParams(location.search),from=query.get('from'),to=query.get('to')
 if([from,to].every(d=>/^\d{4}-\d{2}-\d{2}$/.test(d))&&from<=to)state={...defaults,day:'custom',from,to}
 let rows=[],groups=[],wide=false,scroll=0,selected=[],subset=[],context='',opener
 const $=sel=>main.querySelector(sel)
 main.classList.add('sr')
 main.innerHTML='<div class="srHead"><h1>Reports</h1>'+button('export',icon('export')+'Export report','smGold')+'</div>'+
 '<div class="srTabs" role="group" aria-label="Report type">'+tabs.map((t,i)=>button('tab:'+i,icon(t)+t)).join('')+'</div>'+
 '<div class="srStage"><div class="srNarrow">'+button('collapse',icon('Collapse')+'Collapse')+button('csv','Export CSV','smGold')+'</div>'+
 '<form class="srFilters">'+Object.entries(fTitles).map(([k,t])=>select(k,t,[['',t],...(k==='day'?[['custom','Date range']]:[]),...group(data,k).map(([v])=>[v,label(k,v)])],state[k])).join('')+
 '<input type="search" name="term" placeholder="Order, meal or class" aria-label="Search reports">'+button('reset','Reset','srLink')+
 '<div class="srDates" hidden><label>From<input type="date" name="from"></label><label>To<input type="date" name="to"></label></div></form>'+
 '<div class="srResults"></div><section class="srPanel srBoard"><div class="srHead"><h2>Performance by</h2><div class="srSwitch">'+dimensions.map(d=>button('group:'+d,valueTitles[d]+(d==='room'?'es':'s'))).join('')+'</div><select aria-label="Rank by" name="rank"></select>'+button('expand',icon('Expand')+'Expand')+'</div><div class="srTally"></div><div class="srTable"></div><div class="srFoot"></div></section></div>'
 const filters=$('form.srFilters'),board=$('.srBoard'),stage=$('.srStage'),results=$('.srResults')
 const fld=k=>filters.elements.namedItem(k)
 const periods=group(data,'day')
 fld('term').value=state.term||''
 fld('from').value=state.from||periods[0]?.[0]||s.day
 fld('to').value=state.to||periods.at(-1)?.[0]||s.day
 const dialog=document.createElement('dialog')
 dialog.className='smDialog sr srPop'
 dialog.setAttribute('aria-labelledby','srPopTitle')
 main.append(dialog)
 const scope=()=>[...Object.keys(fTitles).map(k=>k==='day'&&state.day==='custom'?date(state.from)+' – '+date(state.to):fld(k).selectedOptions[0].textContent),state.term?'Search “'+state.term+'”':''].filter(Boolean).join(' · ')
 const persist=()=>{try{sessionStorage[key]=JSON.stringify(state)}catch{}}
 const updateBtns=(root,action,current)=>root.querySelectorAll('[data-report^="'+action+':"]').forEach(el=>el.setAttribute('aria-pressed',el.dataset.report===action+':'+current))
 const hdr=()=>({...metrics,name:valueTitles[state.dimension]})
 const change=()=>{state.start=0;draw()}
 function renderTable(){
  updateBtns(board,'group',state.dimension)
  groups=parts(rows,state.dimension).sort((a,b)=>(state.desc?-1:1)*compare(a[state.sort],b[state.sort])||compare(a.name,b.name))
  const rank=board.querySelector('[name=rank]'),options=[['ordered','Most ordered'],['sales','Highest revenue'],['fulfilled','Most fulfilled']]
  const rankKey=state.desc?state.sort:'asc:'+state.sort
  if(!options.some(([k])=>k===rankKey))options.push([rankKey,hdr()[state.sort]+(state.desc?' ↓':' ↑')])
  rank.innerHTML=opts(options,rankKey)
  const size=wide?state.size:5,n=groups.length
  if(state.start>=n||state.start<0)state.start=0
  const start=Math.floor(state.start/size)*size,end=Math.min(n,start+size)
  const cols=wide?Object.keys(hdr()):['name','ordered','fulfilled','sales']
  const heading=cols.map(k=>'<th scope="col" '+(state.sort===k?'aria-sort="'+(state.desc?'descending':'ascending')+'"':'')+'>'+button('sort:'+k,hdr()[k]+(state.sort===k?(state.desc?' ↓':' ↑'):''))+'</th>').join('')
  const body=groups.slice(start,end).map((v,i)=>'<tr data-report="inspect:'+(start+i)+'">'+cols.map(k=>'<td>'+ (k==='name'?button('inspect:'+(start+i),metric(v,k)):k==='share'?track(v.share,1)+metric(v,k):metric(v,k))+'</td>').join('')+'<td>'+icon('next')+'</td></tr>').join('')
  $('.srTable').innerHTML='<table><thead><tr>'+heading+'<th aria-label="Details"></th></tr></thead><tbody>'+body+'</tbody></table>'
  $('.srTable').scrollTop=0
  const width=state.dimension==='room'?'classes':valueTitles[state.dimension].toLowerCase()+'s'
  $('.srFoot').innerHTML=(wide?'<label>Rows '+select('size','Rows per page',[10,25,50,100].map(x=>[x,x]),size)+'</label>':'')+
   '<small aria-live="polite">'+(n?start+1:0)+'–'+end+' of '+n+' '+width+'</small>'+
   button('prev','Previous','',!start?'disabled':'')+button('next','Next','',end===n?'disabled':'')
  const t=total(rows)
  $('.srTally').innerHTML=wide?pair('Orders',t.orders)+pair('Fulfilled',t.done)+pair('Pending',t.orders-t.done-t.cancelled)+pair('Meal revenue',money(t.sales)):''
  persist()
 }
 function draw(){
  updateBtns(main,'tab',state.tab)
  const values=Object.fromEntries(new FormData(filters))
  Object.assign(state,values)
  const custom=values.day==='custom'
  $('.srDates').hidden=!custom
  const invalid=custom&&(!values.from||!values.to||values.from>values.to)
  const term=values.term.trim().toLowerCase()
  const matchMeal=values.meal?new Set(data.filter(x=>x.meal===values.meal).map(x=>x.id)):null
  const matches=term?new Set(data.filter(x=>(x.id+' #'+x.id+' '+x.meal+' Class '+x.room+' Grade '+x.grade).toLowerCase().includes(term)).map(x=>x.id)):null
  rows=invalid?[]:data.filter(x=>(custom?x.day>=values.from&&x.day<=values.to:!values.day||values.day===x.day)
   &&['br','room','grade'].every(k=>!values[k]||x[k]===values[k])
   &&(!matchMeal||matchMeal.has(x.id))&&(!matches||matches.has(x.id)))
  const empty=rows.length===0
  $('[data-report=export]').disabled=$('[data-report=csv]').disabled=empty
  board.hidden=empty
  results.hidden=wide&&!empty
  results.innerHTML=empty?'<section class="srPanel" role="status">'+(invalid?'Choose a valid start and end date.':'No matching orders. Change a filter or select Reset.')+'</section>':
   wide?'':(matchMeal||term?'<small>Totals include all items in matching orders.</small>':'')+panels(rows,state.tab)
  stage.classList.toggle('srDemand',state.tab===1)
  renderTable()
 }
 function expand(on){
  if(wide===on)return
  if(on)scroll=window.scrollY
  wide=on
  stage.classList.toggle('srWide',on)
  stage.setAttribute('role',on?'dialog':'region')
  stage.setAttribute('aria-label',on?'Expanded report':'School report')
  if(on)stage.setAttribute('aria-modal','true');else stage.removeAttribute('aria-modal')
  window.document.body.classList.toggle('srLock',on)
  for(const el of [...document.querySelectorAll('.smBar,.smRail,.smMobile'),...main.querySelectorAll(':scope>.srHead,:scope>.srTabs')])el.inert=on
  draw()
  if(!main.isConnected)return
  const target=$(on?'[data-report=collapse]':board.hidden?'[data-report=reset]':'[data-report=expand]')
  target.focus({preventScroll:true})
  if(on)$('.srTable tbody').children[state.start%state.size]?.scrollIntoView({block:'nearest'})
  else window.scrollTo(0,scroll)
 }
 function pop(title,body,foot=''){
  if(!dialog.open)opener=document.activeElement
  dialog.innerHTML='<div class="smTitle"><div><h2 id="srPopTitle">'+esc(title)+'</h2><small>'+esc(scope())+'</small></div>'+button('close','×','','aria-label="Close"')+'</div><div class="smBody">'+body+'</div>'+(foot?'<div class="smFoot">'+foot+'</div>':'')
  if(!dialog.open)dialog.showModal()
  dialog.querySelector('[data-report=close]').focus()
 }
 dialog.onclose=()=>opener?.focus({preventScroll:true})
 const detailsExport=button('detailExport',icon('export')+'Export report','smGold')
 function details(k,a,title){
  selected=parts(a,k)
  subset=a;context=title
  const t=total(a)
  pop(title,pair('Orders',t.orders)+pair('Fulfilled',t.done)+pair('Meal revenue',money(t.sales))+
   (k==='method'?pair('Fees',money(t.fees))+pair('Refunds',money(t.refund))+pair('Net payments',money(t.paidAmount)):'')+
   '<input type="search" name="narrow" placeholder="Search breakdown" aria-label="Search breakdown"><div class="srMatches"></div>',detailsExport)
  function update(term=''){
   $('.srMatches').innerHTML=selected.map((x,i)=>x.name.toLowerCase().includes(term.toLowerCase())?
    button('selected:'+i,'<span>'+esc(x.name)+'<small>'+x.ordered+' orders · '+x.fulfilled+' fulfilled</small></span>'+money(x.sales)+icon('next'),'srEntry'):'').join('')||'<p>No matches.</p>'
  }
  $('[name=narrow]').oninput=e=>update(e.target.value)
  update()
 }
 function inspect(x,parent){
  subset=x.items
  context=parent+' · '+x.name
  const t=total(x.items)
  pop(context,pair('Orders',t.orders)+pair('Fulfilled orders',t.done)+pair('Portions',t.units)+pair('Meal revenue',money(t.sales))+
   ['br','day',state.dimension==='meal'?'room':'meal'].map(k=>'<h3>By '+valueTitles[k].toLowerCase()+'</h3>'+group(x.items,k).map(([v,a])=>pair(label(k,v),sum(a,'qty')+' portions · '+money(sum(a,'sales')))).join('')).join('')+
   '<details><summary>Order references ('+t.orders+')</summary>'+group(x.items,'id').map(([v,a])=>pair('#'+v,a[0].stage+' · '+money(sum(a,'sales')))).join('')+'</details>',detailsExport)
 }
 function exportDialog(a,title){
  if(!TDC.policy(s,2,code,3))return pop('Export restricted','Your account cannot export reports.',button('close','Close'))
  const text=scope()+(title?' · '+title:'')
  const book=reportData(s,a,text)
  pop('Export report',(title?'<strong>'+esc(title)+'</strong>':'')+
   '<label>Report type'+select('type','Report type',types.map((v,i)=>[i,v]),0)+'</label><label>Format'+select('format','File format',[['xlsx','Excel workbook (.xlsx)'],['list','Advanced order list (.xlsx)'],['pdf','Management PDF (.pdf)'],['csv','CSV (.csv)'],['print','Print']], 'xlsx')+'</label><div class="srPreview"></div>',
   button('close','Cancel')+button('download','Download','smGold'))
  const type=$('[name=type]'),format=$('[name=format]'),get=$('[data-report=download]')
  function preview(){
   const list=format.value==='list',paper=['pdf','print'].includes(format.value)
   type.disabled=list
   const sections=list?[book.orders]:paper?paperPlan(book,+type.value):book.choose(+type.value)
   $('.srPreview').innerHTML=pair('Matching orders',book.t.orders)+pair('Meal revenue',money(book.t.sales))+
    '<small>'+esc(sections.map(x=>x.title).join(' · '))+'</small><p>'+esc(list?'All matching orders. Filter columns to update totals.':paper?'Management summaries for this selection.':'Includes every matching row in each section.')+'</p>'
   get.textContent=format.value==='print'?'Print':'Download'
  }
  type.onchange=format.onchange=preview
  preview()
  get.onclick=()=>{
   if(!fresh())return
   const which=+type.value,kind=format.value,filename='TDC '+(kind==='list'?'Order list':types[which])+' '+s.day
   get.disabled=true
   try{
    if(kind==='pdf'||kind==='print')paper(book,which,filename,kind==='print')
    else if(kind==='csv')csv(filename,[[book.school,book.scope],...book.choose(which).flatMap(x=>[[x.title],x.head,...x.rows,[]])])
    else workbook(book,kind==='list'?[book.orders]:book.choose(which),filename)
    dialog.close()
   }catch(err){get.disabled=false;$('.srPreview').textContent='Unable to prepare that export. Try another format or check print permissions.'}
  }
 }
 function fresh(){
  const raw=localStorage.getItem(TDC.key)
  if(initial===raw&&sessionStorage['ops6:School Manager']===code&&authorized(JSON.parse(raw)))return true
  dialog.close();if(wide)expand(false)
  main.innerHTML='<p role="alert">The records or school account changed. Reopen Reports to continue.</p>'
  return false
 }
 filters.onsubmit=e=>e.preventDefault()
 filters.oninput=change
 // A history transition must never leave the next page's navigation inert.
 const beforeNavigation=()=>{if(wide)expand(false)}
 window.addEventListener('popstate',beforeNavigation,{capture:true,signal:main.lifetime?.signal})
 main.lifetime?.signal.addEventListener('abort',beforeNavigation)
 board.onchange=e=>{
  if(e.target.name==='rank'){state.sort=e.target.value.split(':').at(-1);state.desc=!e.target.value.startsWith('asc:');state.start=0}
  if(e.target.name==='size')state.size=+e.target.value
  renderTable()
 }
 main.addEventListener('keydown',e=>{if(e.key==='Escape'&&wide&&!dialog.open)expand(false)})
 main.addEventListener('click',e=>{
  const el=e.target.closest('[data-report]')
  if(!el)return
  const [cmd,param]=el.dataset.report.split(':')
  if(cmd==='close')return dialog.close()
  if(cmd==='download'||!fresh())return
  switch(cmd){
   case 'tab':{
    if(state.tab===+param)break
    const dir=+param-state.tab
    window.tdcMotion?.slide($('.srTabs [aria-pressed=true]'),el)
    state.tab=+param;state.sort=['sales','ordered','fulfilled'][state.tab];state.desc=true;state.dimension='meal';change()
    window.tdcMotion?.enter(results,dir)
    window.tdcMotion?.enter($('.srTable'),dir)
    break
   }
   case 'reset':for(const k of [...Object.keys(fTitles),'term'])fld(k).value='';change();break
   case 'group':{
    if(param===state.dimension)break
    const dir=dimensions.indexOf(param)-dimensions.indexOf(state.dimension)
    window.tdcMotion?.slide($('.srSwitch [aria-pressed=true]'),el)
    state.dimension=param;state.start=0;renderTable()
    window.tdcMotion?.enter($('.srTable'),dir)
    break
   }
   case 'sort':state.desc=state.sort===param?!state.desc:param!=='name';state.sort=param;state.start=0;renderTable();break
   case 'next':case 'prev':{const size=wide?state.size:5;state.start=(Math.floor(state.start/size)+(cmd==='next'?1:-1))*size;renderTable();break}
   case 'detail':details(param,rows,el.closest('.srHead').querySelector('h2').textContent);break
   case 'selected':inspect(selected[+param],context);break
   case 'inspect':inspect(groups[+param],valueTitles[state.dimension]);break
   case 'expand':case 'collapse':expand(cmd==='expand');break
   case 'export':exportDialog(rows,'');break
   case 'detailExport':exportDialog(subset,context);break
   case 'csv':csv('TDC '+valueTitles[state.dimension],[[s.school,scope()],Object.values(hdr()),...groups.map(x=>Object.keys(metrics).map(k=>['average','sales'].includes(k)?(x[k]/100).toFixed(2):['rate','share'].includes(k)?percent(x[k]):x[k]))]);break
  }
 })
 draw()
}


// Shared filter scope and ordered data rows for the four report choices.
// Never include student identifiers, family or health records in exports.
function reportData(s,a,scope){
 const t=total(a),school=s.school
 const report=(title,head,rows,cash=[])=>({title,head,rows,cash})
 const performance=(title,k,items=a)=>report(title,[valueTitles[k],'Ordered','Fulfilled','Cancelled','Pickup %','Sales','Fees','Paid'],
  parts(items,k).map(x=>{
   const v=total(x.items)
   return [x.name,x.ordered,x.fulfilled,x.cancel,x.rate,v.sales/100,v.fees/100,v.paidAmount/100]
  }),[5,6,7])
 const overview=performance('Overview','day')
 const revenue=performance('Revenue','method')
 revenue.head.push('Refunds')
 group(a,'method').forEach(([,l],i)=>revenue.rows[i].push(sum(l,'refund')/100))
 revenue.cash.push(8)
 const meals=performance('Meals','meal')
 meals.rows.sort((a,b)=>b[1]-a[1]||compare(a[0],b[0]))
 const stages=performance('Orders','stage'),breaks=performance('Breaks','br')
 const classes=performance('Classes','room'),roomGrades=new Map(a.map(x=>[x.room,x.grade]))
 classes.head.splice(1,0,'Grade')
 classes.rows.forEach(r=>r.splice(1,0,roomGrades.get(r[0])))
 classes.cash=[6,7,8]
 const orders=report('Order List',['Order','Date','Break','Grade','Class','Meal','Qty','Stage','Payment','Method','Sales','Fees','Paid','Refunds','On hold'],
  group(a,'id').map(([id,l])=>{
   const v=total(l),o=l[0]
   return [id,o.day,o.br,o.grade,o.room,l.map(x=>x.qty+' × '+x.meal).join(', '),v.units,
    o.stage,o.finance,o.method,v.sales/100,v.fees/100,v.paidAmount/100,v.refund/100,sum(l,'hold')/100]
  }),[10,11,12,13,14])
 const guide=report('Guide',['Term','Meaning'],[
  ['Source',school+' · TDC fictional school orders'],
  ['Date','Service day. The selected date range includes both endpoints.'],
  ['Ordered','All orders, including reservations and cancellations. The Meals sheet counts portions.'],
  ['Fulfilled','Collected or delivered, including completed orders refunded later.'],
  ['Pickup %','Fulfilled divided by ordered. Future orders are included in the denominator.'],
  ['Sales','Paid meals after refunds. Excludes fees, unpaid reservations and wallet top-ups.'],
  ['Fees','Recorded service fees. Amounts throughout this report are in AED.'],
  ['Paid','Net payment after completed refunds. The refund column is informational.'],
  ['On hold','Reserved meals excluding fees. No payment is recognized for a reservation.'],
  ['Payment method','Unrecorded means the source order does not specify the method.'],
  ['Meal detail','Individual meal views allocate order fees by meal value. Amounts are rounded to fils.'],
  ['Filters','Each sheet shows the selected scope. Column filters affect the totals on that sheet only.']
 ])
 const choose=i=>[[overview,revenue,meals,stages,breaks,classes,orders,guide],[overview,meals,breaks,classes],[overview,revenue,orders],[stages,meals,breaks,classes,orders]][i]
 return {school,scope,t,overview,revenue,meals,stages,breaks,classes,orders,choose}
}
function csv(filename,rows){
 const cell=x=>'"'+(/^[\s\uFEFF]*[=+@-]/.test(x)?"'":'')+String(x??'').replaceAll('"','""')+'"'
 tdcSave642(filename+'.csv',new Blob(['\ufeff',rows.map(r=>r.map(cell).join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'}))
}

// Small OOXML workbook, no remote scripts. All record text uses inlineStr.
// Only application-owned cell references are inserted into formulas.
function workbook(book,sheets,filename){
 const base='http://schemas.openxmlformats.org/',main=base+'spreadsheetml/2006/main',rel=base+'officeDocument/2006/relationships'
 const files={},overrides=[]
 const file=(path,xml,type)=>{
  files['xl/'+path+'.xml']=xml
  overrides.push('<Override PartName="/xl/'+path+'.xml" ContentType="application/vnd.openxmlformats-officedocument.'+type+'+xml"/>')
 }
 const links=targets=>'<Relationships xmlns="'+base+'package/2006/relationships">'+targets.map(([kind,path],i)=>'<Relationship Id="rId'+(i+1)+'" Type="'+rel+'/'+kind+'" Target="'+path+'"/>').join('')+'</Relationships>'
 const styleMap=[
  [0,0],[0,2],[1,3],[2,4],[3,5],[4,6],[3,6],[4,5],[3,5,4],
  [0,0,4],[0,2,4],[0,0,10],[0,2,10],[3,5,10],[3,5,4],[1,4],[4,6,4]
 ]
 const fonts=[['30332F',11],['FFFFFF',11],['F5DE99',15],['21685E',11],['765618',11]]
 const fills=['F3F6F5','303936','30332F','EFF4F2','FFF3DA']
 file('styles','<styleSheet xmlns="'+main+'"><fonts count="'+fonts.length+'">'+fonts.map(([color,size],i)=>'<font>'+(i?'<b/>':'')+'<sz val="'+size+'"/><color rgb="FF'+color+'"/><name val="Calibri"/></font>').join('')+'</fonts>'+
  '<fills count="7"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill>'+fills.map(c=>'<fill><patternFill patternType="solid"><fgColor rgb="FF'+c+'"/><bgColor indexed="64"/></patternFill></fill>').join('')+'</fills><borders count="1"><border/></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>'+
  '<cellXfs count="'+styleMap.length+'">'+styleMap.map(([font,fill,code=0])=>'<xf numFmtId="'+code+'" fontId="'+font+'" fillId="'+fill+'" borderId="0" xfId="0" applyAlignment="1" applyFill="1" applyFont="1" applyNumberFormat="1"><alignment vertical="center" wrapText="1"/></xf>').join('')+'</cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>','spreadsheetml.styles')
 const x=i=>String.fromCharCode(65+i)
 const cell=(address,v,style,formula='')=>'<c r="'+address+'" s="'+style+'" '+(Number.isFinite(v)?'t="n">'+(formula?'<f>'+formula+'</f>':'')+'<v>'+v+'</v>':'t="inlineStr"><is><t xml:space="preserve">'+esc(v)+'</t></is>')+'</c>'
 const row=(n,body,ht=23)=>'<row r="'+n+'" ht="'+ht+'" customHeight="1">'+body+'</row>'
 const widths={Guide:[24,105],'Order List':[15,17,13,11,11,40,10,23,22,17,15,14,15,15,15]}
 sheets.forEach(({title,head,rows,cash},i)=>{
  const order=title==='Order List',guide=title==='Guide',chart=title==='Overview'||title==='Meals'
  const last=rows.length+5,end=x(head.length-1),merges=[],nav=[]
  const band=(n,t,style,ht)=>{
   merges.push('A'+n+':'+end+n)
   return row(n,cell('A'+n,t,style),ht)
  }
  let body=band(1,'   TDC    /    '+book.school+'      ·      '+title,3,34)+band(2,'   '+book.scope+'      ·      AED',0,34)
  if(i)nav.push('<hyperlink ref="A3" location="&apos;'+sheets[0].title+'&apos;!A1"/>')
  body+=band(3,i?'   ‹  Back to '+sheets[0].title:'   '+book.t.orders+' orders   /   '+book.t.done+' fulfilled   /   '+money(book.t.sales)+' sales   /   '+money(book.t.paidAmount)+' paid',4,26)
  if(!guide){
   let totals=head.map((label,j)=>{
    const col=x(j),refs=col+'6:'+col+last
    if(!j)return order?cell('A4',rows.length,4,'SUBTOTAL(103,'+refs+')'):cell('A4','Filtered total',4)
    if(label==='Pickup %'){
     const c=x(head.indexOf('Fulfilled')),d=x(head.indexOf('Ordered'))
     return cell(col+'4',ratio(sum(rows,head.indexOf('Fulfilled')),sum(rows,head.indexOf('Ordered'))),13,'IFERROR('+c+'4/'+d+'4,0)')
    }
    if(cash.includes(j)||['Ordered','Fulfilled','Cancelled','Qty'].includes(label))return cell(col+'4',+sum(rows,j).toFixed(2),cash.includes(j)?14:4,'SUBTOTAL(109,'+refs+')')
    return cell(col+'4',order&&j===1?'orders':'',4)
   }).join('')
   body+=row(4,totals,27)
  }
  body+=row(5,head.map((v,j)=>cell(x(j)+'5',v,2)).join(''),28)
  const widthsForSheet=widths[title]||head.map((v,j)=>j===0?33:17)
  rows.forEach((r,n)=>{
   const height=Math.max(1,...r.map((v,j)=>Math.ceil(String(v).length/(widthsForSheet[j]-2))))
   body+=row(n+6,r.map((v,j)=>{
    let style=(cash.includes(j)?9:head[j]==='Pickup %'?11:0)+n%2
    if(order&&j===7)style=v==='Reserved'?5:4
    if(order&&j===12)return cell(x(j)+(n+6),v,style,'K'+(n+6)+'+L'+(n+6))
    return cell(x(j)+(n+6),v,style)
   }).join(''),Math.min(400,21*height+2))
  })
  if(i===0&&sheets.length>1){
   body+=row(last+2,cell('A'+(last+2),'Open a worksheet',2))
   sheets.slice(1).forEach((s,n)=>{
    const ref='A'+(last+3+n)
    body+=row(last+3+n,cell(ref,s.title+'   ›',4))
    nav.push('<hyperlink ref="'+ref+'" location="&apos;'+s.title+'&apos;!A1"/>')
   })
  }
  const cols=widthsForSheet.map((width,j)=>'<col min="'+(j+1)+'" max="'+(j+1)+'" width="'+width+'" customWidth="1"/>').join('')
  const pane=order?'xSplit="1" topLeftCell="B6" activePane="bottomRight"':'topLeftCell="A6" activePane="bottomLeft"'
  file('worksheets/sheet'+(i+1),'<worksheet xmlns="'+main+'" xmlns:r="'+rel+'"><sheetPr><pageSetUpPr fitToPage="1"/></sheetPr><sheetViews><sheetView workbookViewId="0" showGridLines="0" zoomScale="85"><pane ySplit="5" '+pane+' state="frozen"/></sheetView></sheetViews><cols>'+cols+'</cols><sheetData>'+body+'</sheetData>'+
   (guide?'':'<autoFilter ref="A5:'+end+last+'"/>')+'<mergeCells count="3">'+merges.map(ref=>'<mergeCell ref="'+ref+'"/>').join('')+'</mergeCells>'+(nav.length?'<hyperlinks>'+nav.join('')+'</hyperlinks>':'')+
   '<pageSetup paperSize="9" orientation="landscape" fitToWidth="1" fitToHeight="0"/>'+(chart?'<drawing r:id="rId1"/>':'')+'</worksheet>','spreadsheetml.worksheet')
  if(!chart)return
  const id=i+1,drawing=base+'drawingml/2006/',n=Math.min(rows.length, title==='Meals'?5:14),start=last+1
  files['xl/worksheets/_rels/sheet'+id+'.xml.rels']=links([['drawing','../drawings/drawing'+id+'.xml']])
  files['xl/drawings/_rels/drawing'+id+'.xml.rels']=links([['chart','../charts/chart'+id+'.xml']])
  const anchor=(tag,c,r)=>'<xdr:'+tag+'><xdr:col>'+c+'</xdr:col><xdr:colOff>0</xdr:colOff><xdr:row>'+r+'</xdr:row><xdr:rowOff>0</xdr:rowOff></xdr:'+tag+'>'
  file('drawings/drawing'+id,'<xdr:wsDr xmlns:xdr="'+drawing+'spreadsheetDrawing" xmlns:a="'+drawing+'main"><xdr:twoCellAnchor>'+anchor('from',1,start)+anchor('to',8,start+14)+'<xdr:graphicFrame macro=""><xdr:nvGraphicFramePr><xdr:cNvPr id="2" name="Ordered"/><xdr:cNvGraphicFramePr/></xdr:nvGraphicFramePr><xdr:xfrm><a:off x="0" y="0"/><a:ext cx="0" cy="0"/></xdr:xfrm><a:graphic><a:graphicData uri="'+drawing+'chart"><c:chart xmlns:c="'+drawing+'chart" xmlns:r="'+rel+'" r:id="rId1"/></a:graphicData></a:graphic></xdr:graphicFrame><xdr:clientData/></xdr:twoCellAnchor></xdr:wsDr>','drawing')
  const series=(column,type,index)=>'<'+type+'Ref><f>'+title+'!$'+column+'$6:$'+column+'$'+(5+n)+'</f><'+type+'Cache><ptCount val="'+n+'"/>'+rows.slice(0,n).map((r,j)=>'<pt idx="'+j+'"><v>'+esc(r[index])+'</v></pt>').join('')+'</'+type+'Cache></'+type+'Ref>'
  file('charts/chart'+id,'<chartSpace xmlns="'+drawing+'chart" xmlns:a="'+drawing+'main"><chart><plotArea><layout/><barChart><barDir val="col"/><grouping val="clustered"/><ser><idx val="0"/><order val="0"/><tx><v>Ordered</v></tx><spPr><a:solidFill><a:srgbClr val="'+(title==='Meals'?'21685E':'CB9E39')+'"/></a:solidFill></spPr><cat>'+series('A','str',0)+'</cat><val>'+series('B','num',1)+'</val></ser><axId val="1"/><axId val="2"/></barChart><catAx><axId val="1"/><scaling><orientation val="minMax"/></scaling><axPos val="b"/><crossAx val="2"/></catAx><valAx><axId val="2"/><scaling><orientation val="minMax"/><min val="0"/></scaling><axPos val="l"/><majorGridlines/><crossAx val="1"/></valAx></plotArea><legend><legendPos val="b"/></legend></chart></chartSpace>','drawingml.chart')
 })
 file('workbook','<workbook xmlns="'+main+'" xmlns:r="'+rel+'"><sheets>'+sheets.map((sheet,i)=>'<sheet name="'+sheet.title+'" sheetId="'+(i+1)+'" r:id="rId'+(i+1)+'"/>').join('')+'</sheets><calcPr fullCalcOnLoad="1"/></workbook>','spreadsheetml.sheet.main')
 files['xl/_rels/workbook.xml.rels']=links([...sheets.map((_,i)=>['worksheet','worksheets/sheet'+(i+1)+'.xml']),['styles','styles.xml']])
 files['_rels/.rels']=links([['officeDocument','xl/workbook.xml']])
 files['[Content_Types].xml']='<Types xmlns="'+base+'package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/>'+overrides.join('')+'</Types>'
 tdcXlsxZip(filename,files)
}

function paperPlan(book,which){
 const {overview,revenue,stages,meals,classes,breaks}=book
 const performance=[{title:'Meals',tables:[meals]},{title:'Breaks & classes',tables:[breaks,classes]}]
 if(which===2)return [{title:'Sales & payments',tables:[overview,revenue]}]
 if(which===3)return [{title:'Orders',tables:[stages]},...performance]
 return [{title:'Overview',tables:[overview]},...performance]
}
// The seeded report fits three pages. Continue tables with repeated context
// and headings when the selected period or catalog grows.
function paper(book,which,filename,print){
 const pages=[]
 for(const plan of paperPlan(book,which)){
  const capacity=plan.title==='Overview'?10:24
  let page={title:plan.title,tables:[]},left=capacity
  pages.push(page)
  for(const table of plan.tables){
   let index=0
   if(page.tables.length)left-=3
   while(index<table.rows.length){
    if(left<=0){page={title:plan.title,tables:[]};pages.push(page);left=capacity}
    const rows=table.rows.slice(index,index+left)
    page.tables.push({...table,rows})
    index+=rows.length;left-=rows.length
   }
  }
 }
 const t=book.t,ink='#29322f',muted='#586161',teal='#21685e',gold='#cda44b',white='#ffffff'
 function render(ctx,i){
  const page=pages[i]
  const rect=(x,y,w,h,color)=>{ctx.fillStyle=color;ctx.fillRect(x,y,w,h)}
  const text=(v,x,y,size=21,color=ink,bold=false,width=1060,align='left')=>{
   ctx.font=(bold?'bold ':'')+size+'px Arial, sans-serif';ctx.fillStyle=color;ctx.textAlign=align
   ctx.fillText(String(v),x,y,width)
  }
  rect(0,0,1240,1754,white);rect(0,0,1240,10,gold)
  text('TDC    /    '+book.school,78,88,26,ink,true,770)
  text('SCHOOL REPORT',1160,88,20,teal,true,265,'right')
  text(book.scope,78,129,19,muted)
  rect(78,160,1084,2,'#e2e6e0')
  text(page.title,78,240,54,ink,true)
  const subtitle=page.title==='Meals'?'Portions ordered · Includes reserved and cancelled items':page.title==='Breaks & classes'?'Orders by service break and classroom':'Sales exclude fees · Paid totals reflect completed refunds'
  text(subtitle,78,284,21,muted)
  const stats=page.title==='Meals'?[['Portions',t.units],['Fulfilled',t.served],['Reserved',t.reserved]]:
   page.title==='Breaks & classes'?[['Fulfilled',t.done],['Reserved',t.held],['Cancelled',t.cancelled]]:
   [['Sales',money(t.sales)],['Orders',t.orders],['Fulfilled',t.done+'  /  '+percent(ratio(t.done,t.orders))]]
  stats.forEach(([k,v],j)=>{
   const x=78+j*365
   rect(x,333,350,140,j?'#eff4f2':teal)
   text(k,x+22,380,19,j?muted:white,true)
   text(v,x+22,436,39,j?ink:white,true,308)
  })
  let y=529
  if(page.title==='Overview'){
   const rows=page.tables[0].rows,max=Math.max(...rows.map(r=>r[1]),1),step=1080/rows.length
   text('Orders by date',78,y,28,ink,true)
   text('Fulfilled  /  Other orders',1160,y,20,muted,false,280,'right')
   rows.forEach(([day,n,done],j)=>{
    const x=78+step*(j+.5),h=154*n/max,w=Math.min(step*.65,115)
    rect(x-w/2,y+220-h,w,h,gold)
    rect(x-w/2,y+220-154*done/max,w,154*done/max,teal)
    text(n,x,y+205-h,20,ink,true,step-6,'center')
    text(day.slice(0,-5),x,y+252,19,ink,false,step-6,'center')
   })
   y+=321
  }
  for(const table of page.tables){
   const isMeal=table.title==='Meals',isClass=table.title==='Classes'
   const cols=[0,...['Ordered','Fulfilled','Cancelled','Sales'].map(k=>table.head.indexOf(k))]
   const headers=[table.head[0],'Ordered','Fulfilled','Cancelled','Sales (AED)']
   if(isClass)headers[0]='Class / Grade'
   text(isMeal?'By meal':table.head[0]+' breakdown',78,y,27,ink,true)
   y+=23
   const h=page.title==='Overview'?43:37
   ;[headers,...table.rows].forEach((r,j)=>{
    rect(78,y,1084,h,j?(j%2?'#eff4f2':white):ink)
    cols.forEach((col,k)=>{
     const value=!j?r[k]:isClass&&!k?r[0]+' / '+r[1]:k===4?r[col].toFixed(2):r[col]
     text(value,[91,595,764,944,1147][k],y+h*.68,19,j?ink:white,!j||!k,[340,145,145,162,183][k],k?'right':'left')
    })
    y+=h
   })
   y+=62
  }
  const footer=page.title==='Meals'?'Each portion is counted separately. Meal revenue excludes fees.':'Fulfilment uses all orders in the selected scope, including future reservations.'
  text(footer,78,1552,19,muted)
  text('Fees   '+money(t.fees)+'       •       Net payments   '+money(t.paidAmount)+'       •       Refunded   '+money(t.refund),78,1593,22,teal,true)
  rect(78,1630,1084,2,'#e2e6e0')
  text('THE DIGITAL CANTEEN     /     FICTIONAL DATA',78,1680,17,muted,true)
  text((i+1)+'   /   '+pages.length,1160,1680,18,muted,true,200,'right')
 }
 if(!print)return tdcPdfPages(filename,pages.length,render)
 const win=window.open('','_blank')
 if(!win)throw Error('Printing blocked')
 win.opener=null
 const doc=win.document
 doc.title=filename
 const style=doc.createElement('style')
 style.textContent='@page{size:A4;margin:0}body{margin:0}canvas{display:block;max-width:100%;width:210mm;height:auto;margin:auto;break-inside:avoid;break-after:page}canvas:last-child{break-after:auto}'
 doc.head.append(style)
 pages.forEach((_,i)=>{
  const c=doc.createElement('canvas');c.width=1240;c.height=1754
  render(c.getContext('2d'),i);doc.body.append(c)
 })
 win.focus();win.print()
}

})()
