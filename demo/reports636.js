// One snapshot drives screen, print and CSV. No personal details enter the report.
window.TDCReports636=(()=>{
 const esc=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
 const fmt=d=>new Date(d+'T12:00Z').toLocaleDateString('en-GB',{dateStyle:'medium',timeZone:'UTC'})
 const iso=d=>d.toISOString().slice(0,10)
 const tabs=['Overview','Meal Demand']
 const select=(label,key,options,value)=>'<label>'+label+'<select id="rp'+key+'">'+options.map(([id,text])=>'<option value="'+esc(id)+'" '+(id===value?'selected':'')+'>'+esc(text)+'</option>').join('')+'</select></label>'
 function interval({period,date,end}){
  if(!date||!/^\d{4}-/.test(date))return
  const a=new Date(date+'T00:00Z'),b=new Date(a)
  if(period==='Weekly'){
   a.setUTCDate(a.getUTCDate()-(a.getUTCDay()+6)%7)
   b.setTime(+a+6*86400000)
  }else if(period==='Monthly'){
   a.setUTCDate(1);b.setUTCMonth(b.getUTCMonth()+1,0)
  }else if(period==='Custom')return end>=date&&/^\d{4}-/.test(end)?[date,end]:null
  return [iso(a),iso(b)]
 }
 function generate({s,roomOf,active,lines,name},filter,[start,end]){
  const {room,br,tab}=filter
  const days=d=>d>=start&&d<=end
  const orders=s.orders.filter(o=>days(o.day)&&(!room||room===roomOf(o))&&(br<0||br===o.b))
  const fulfilled=o=>['Collected','Delivered'].includes(o.fulfilment||o.status)
  const cancelled=o=>!!o.cancelReason||['Cancelled','Cancelled after charge'].includes(o.status)
  const refunded=o=>!!o.refund||o.status==='Refunded'
  const pending=o=>!fulfilled(o)&&!cancelled(o)&&active(o)
  const stats=[['Orders',orders.length],['Fulfilled',orders.filter(fulfilled).length],['Outstanding',orders.filter(pending).length],['Cancelled',orders.filter(cancelled).length],['Refunded',orders.filter(refunded).length]]
  const parts=[],byClass=new Map()
  const add=(title,head,rows,bar=-1,link=-1)=>parts.push({title,head,rows,bar,link})
  if(tab===0){
   const counts=list=>[list.length,list.filter(fulfilled).length,list.filter(pending).length]
   add('Orders by break',['Break','Orders','Fulfilled','Outstanding','Service time'],s.breaks.flatMap((b,i)=>br<0||br===i?[[b.name,...counts(orders.filter(o=>o.b===i)),b.service]]:[]))
   const classes=Array.from(new Set(orders.map(roomOf))).sort((a,b)=>a.localeCompare(b,'en',{numeric:true}))
   add('Orders by class',['Class','Orders','Fulfilled','Outstanding'],classes.map(c=>[c,...counts(orders.filter(o=>roomOf(o)===c))]))
  }
  if(tab===1){
   const demand=new Map()
   for(const o of orders.filter(active))for(const l of lines(o)){
    const meal=name(l),v=demand.get(meal)||[meal,0,0,0]
    if(!byClass.has(meal))byClass.set(meal,new Map())
    const groups=byClass.get(meal),c=roomOf(o)
    groups.set(c,(groups.get(c)||0)+l.q)
    v[o.b+1]+=l.q;v[3]+=l.q;demand.set(meal,v)
   }
   add('Meal demand',['Item','Break 1','Break 2','Units'],[...demand.values()].sort((a,b)=>b[3]-a[3]),3,1)
  }
  if(tab!==1){
   const states=['Needs Review','Under Review','Escalated','Resolved']
   const issues=new Map()
   function note(category,state){
    const row=issues.get(category)||[category,0,0,0,0]
    row[Math.max(0,states.indexOf(state))+1]++
    issues.set(category,row)
   }
   const tickets=JSON.parse(localStorage.getItem('tdc:support:1')||'null')?.list||[]
   const linked=new Set()
   for(const t of tickets){
    if(!window.tdcCanteenVisible636(t))continue
    if(t.order){
     if(!orders.some(o=>o.id===t.order))continue
     linked.add(t.order)
    }else{
     const stamp=t.history?.[0]?.at||t.updated
     if(!stamp||br>=0||!days(iso(new Date(Number(stamp)+14400000)))||(room&&s.students[t.child]?.room!==room))continue
    }
    note(t.category,window.tdcIssueState636(t))
   }
   for(const o of orders)if(!linked.has(o.id)&&(o.issue||['Missing','Review','Absent','Returned','Incorrect','Damaged'].includes(o.status))){
    const types=window.tdcCategories636
    const issue=o.issue||o.status
    const type=/missing/i.test(issue)?types[0]:/incorrect/i.test(issue)?types[1]:/damaged/i.test(issue)?types[2]:/cancel/i.test(issue)?types[4]:/food quality/i.test(issue)?types[8]:types[3]
    note(type,o.closed||o.refund?'Resolved':o.caseStatus?'Under Review':'Needs Review')
   }
   add('Operational issues',['Type',...states],[...issues.values()],-1,2)
  }
  return {stats,parts,byClass,period:fmt(start)+(start!==end?' – '+fmt(end):''),scope:(room?'Class '+room:'All classes')+' · '+(br<0?'All breaks':'Break '+(br+1)),heading:tabs[tab],tab}
 }
 function table({head,rows},clickable=false){
  return '<table><thead><tr>'+head.map(c=>'<th>'+esc(c)+'</th>').join('')+'</tr></thead><tbody>'+rows.map((r,j)=>'<tr>'+r.map((v,i)=>'<td>'+(clickable&&!i?'<button data-meal="'+j+'">'+esc(v)+' ›</button>':esc(v))+'</td>').join('')+'</tr>').join('')+'</tbody></table>'
 }
 function ranks(rows,key,clickable=false){
  const max=Math.max(1,...rows.map(r=>r[key]))
  return rows.map((r,i)=>{
   const name=clickable?'<button data-top="'+i+'">'+(i+1)+'. '+esc(r[0])+' ›</button>':'<span>'+esc(r[0])+'</span>'
   return '<div class="rpRank">'+name+'<div class="rpBar"><div style="width:'+100*r[key]/max+'%"></div></div><strong>'+r[key]+'</strong></div>'
  }).join('')
 }
 const percent=(value,total)=>total?(100*value/total).toLocaleString('en-GB',{maximumFractionDigits:1})+'%':'—'
 function performance(stats){
  const [total,done,open,cancelled,refunded]=stats.map(r=>r[1])
  // An order can have both a handover and a refund. Only service outcomes divide the bar.
  const rest=total-done-open
  const segments=[['done','Fulfilled',done],['open','Outstanding',open],['other',rest===cancelled?'Cancelled':'Other',rest]]
  const bar=segments.map(([key,,n])=>'<span class="rp-'+key+'" style="flex:'+n+'"></span>').join('')
  const legend=segments.map(([key,label,n])=>'<span><i class="rp-'+key+'"></i>'+label+' <b>'+percent(n,total)+'</b></span>').join('')
  return '<section class="rpPerformance"><h3>Order performance</h3>'+
   '<div class="rpStats">'+stats.slice(0,3).map(([label,n],i)=>'<div><span>'+(i?label:'Total orders')+'</span><strong>'+n+'</strong></div>').join('')+'</div>'+
   '<div class="rpTrack" aria-hidden="true">'+bar+'</div><div class="rpLegend">'+legend+'</div>'+
   '<div class="rpSecondary"><span>Cancelled <b>'+cancelled+'</b></span><span>Refunded <b>'+refunded+'</b></span><small>Refunds can overlap other totals.</small></div>'+
   (rest!==cancelled?'<small>Other includes cancellations and inactive orders without a recorded handover.</small>':'')+'</section>'
 }
 function breakCards(rows,total){
  return '<div class="rpBreaks">'+rows.map(([label,n,done,open,time])=>
   '<article><div class="rpHead"><b>'+esc(label)+'</b><time>'+esc(time)+'</time></div>'+
   '<strong>'+n+'</strong> '+(n===1?'order':'orders')+
   '<div class="rpBar" aria-hidden="true"><div style="width:'+(total?100*n/total:0)+'%"></div></div>'+
   '<div class="rpSplit"><span>Fulfilled <b>'+done+'</b></span><span>Outstanding <b>'+open+'</b></span></div></article>'
  ).join('')+'</div>'
 }
 function classTable(part,expand=false){
  return part.rows.length?table({...part,rows:expand?part.rows:part.rows.slice(0,4)}):'<p>No orders in this period.</p>'
 }
 function output(data,screen=true){
  const {stats,parts,tab}=data
  if(!screen){
   const summary='<div class="rpStats">'+stats.map(([key,n])=>'<div><span>'+key+'</span><strong>'+n+'</strong></div>').join('')+'</div>'+
  '<p class="rpNote">Outstanding includes active orders awaiting handover. Refunds can overlap other totals.</p>'
   return summary+parts.map(p=>'<h3>'+p.title+'</h3>'+(p.rows.length?table(p):'<p>No records in this period.</p>')).join('')
  }
  if(tab===1){
   const rows=parts[0].rows
   return rows.length?'<div class="rpParts rpDemand"><section><div class="rpHead"><h3>Top 5 meals</h3><small>Units ordered</small></div>'+ranks(rows.slice(0,5),3,true)+'</section>'+
    '<section><div class="rpHead"><h3>All meals</h3><small>'+rows.reduce((n,r)=>n+r[3],0)+' units ordered</small></div><div class="rpTools"><input type="search" id="rpSearch" aria-label="Search meals" placeholder="Search meals">'+select('Sort by ','Sort',[['most','Most ordered'],['least','Least ordered'],['name','Meal name'],['one','Break 1'],['two','Break 2']],'most')+'</div><div id="rpMeals"></div></section></div>':'<p>No meals ordered in this period.</p>'
  }
  const [breaks,classes]=parts
  return '<div class="rpParts">'+performance(stats)+'<div class="rpParts rpPair">'+
   '<section><div class="rpHead"><h3>Break performance</h3></div>'+breakCards(breaks.rows,stats[0][1])+'</section>'+
   '<section><div class="rpHead"><h3>Classroom performance</h3>'+(classes.rows.length>4?'<button data-rmore aria-controls="rpClasses" aria-expanded="false">View All ('+classes.rows.length+')</button>':'')+'</div><div id="rpClasses">'+classTable(classes)+'</div></section></div></div>'
 }
 function detail(data,row){
  const d=document.createElement('dialog')
  d.className='rpPrint';d.setAttribute('aria-label','Meal demand details')
  const classes=[...data.byClass.get(row[0])].sort((a,b)=>b[1]-a[1])
  d.innerHTML='<h2>'+esc(row[0])+'</h2><small>'+data.period+' · '+esc(data.scope)+'</small><p><strong>'+row[3]+' units ordered</strong><br>Break 1 · '+row[1]+' &nbsp; Break 2 · '+row[2]+'</p><h3>Units by class</h3>'+ranks(classes,1)+'<div class="rpActions"><button class="gold">Close</button></div>'
  document.body.append(d)
  d.onclose=()=>d.remove()
  d.querySelector('button').onclick=()=>d.close()
  d.showModal()
 }
 function download(s,data){
  const rows=[[s.school,s.canteen],[data.heading,data.period,data.scope],...data.stats]
  for(const p of data.parts)rows.push([],[p.title],p.head,...p.rows)
  const cell=x=>'"'+(/^\s*[=+@-]/.test(x)?"'":"")+String(x).replaceAll('"','""')+'"'
  const url=URL.createObjectURL(new Blob(['\ufeff',rows.map(row=>row.map(cell).join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'}))
  const a=document.createElement('a');a.href=url;a.download='TDC '+data.heading+' '+data.period+'.csv';a.click()
  setTimeout(()=>URL.revokeObjectURL(url),5000)
 }
 function printDialog({s,actor,preview,toast},data){
  const d=document.createElement('dialog')
  const key='cm636paper:'+actor.code,sizes=['A4','A5','Letter']
  const pref=sizes.includes(localStorage[key])?localStorage[key]:'A4'
  d.className='rpPrint';d.setAttribute('aria-label','Print report')
  d.innerHTML='<h2>Print report</h2><p><strong>'+data.heading+'</strong><br>'+data.period+'<br>'+esc(data.scope)+'</p>'+
   select('Paper size','paper',sizes.map(n=>[n,n]),pref)+'<label><input type="checkbox"> Save as my default report size</label><div class="rpActions"><button>Cancel</button><button class="gold">Print report</button></div>'
  document.body.append(d)
  d.onclose=()=>d.remove()
  d.querySelector('button').onclick=()=>d.close()
  d.querySelector('.gold').onclick=()=>{
   const size=d.querySelector('select').value
   if(!sizes.includes(size))return
   if(d.querySelector('input').checked)localStorage[key]=size
   d.close()
   const heading='<img src="images/canteen_logo.png" style="float:right;width:16mm" alt="TDC"><b>'+esc(s.school)+' · '+esc(s.canteen)+'</b><h2>'+data.heading+'</h2><p>'+data.period+' · '+esc(data.scope)+'<br>Generated '+fmt(s.day)+' · '+esc(s.time)+'</p>'
   try{preview(heading+output(data,false),'@page{size:'+size+';margin:10mm}body{font-size:9pt}.rpStats{display:flex;justify-content:space-between;border-block:1px solid #aaa;padding:6pt 0}.rpStats strong{display:block;font-size:12pt}h3{margin-bottom:2pt}th:first-child{width:30%}')}
   catch(e){toast('Unable to open the print dialog.')}
  }
  d.showModal()
 }
 function mount(ctx){
  const {s,root,slot}=ctx
  const f={tab:0,period:'Daily',date:s.day,end:s.day,room:'',br:slot}
  let data,shown=[]
  function meals(){
   const target=root.querySelector('#rpMeals')
   if(!target)return
   const q=root.querySelector('#rpSearch').value.trim().toLowerCase(),sort=root.querySelector('#rpSort').value
   const part=data.parts[0],k=sort==='one'?1:sort==='two'?2:3
   shown=part.rows.filter(r=>r[0].toLowerCase().includes(q)).sort((a,b)=>sort==='name'?a[0].localeCompare(b[0]):(sort==='least'?1:-1)*(a[k]-b[k]))
   target.innerHTML=shown.length?table({...part,rows:shown},true):'<p>No matching meals.</p>'
  }
  root.oninput=e=>{if(e.target.id==='rpSearch')meals()}
  const dateInput=(key,label)=>'<label>'+label+'<input type="date" id="rp'+key+'" value="'+esc(f[key])+'"></label>'
  function render(){
   const custom=f.period==='Custom'
   root.innerHTML='<div class="rpHead"><div class="rpTabs" role="group" aria-label="Report type">'+tabs.map((t,i)=>'<button data-rt="'+i+'" aria-pressed="'+(i===f.tab)+'">'+t+'</button>').join('')+'</div><div class="rpActions"><button data-rdownload>Export CSV</button><button data-rprint class="gold">Print report</button></div></div>'+
    '<div class="rpFilters">'+select('Period','period',['Daily','Weekly','Monthly','Custom'].map(n=>[n,n]),f.period)+dateInput('date',custom?'From':f.period==='Daily'?'Date':'Date in '+(f.period==='Weekly'?'week':'month'))+(custom?dateInput('end','To'):'')+select('Class','room',[['','All classes'],...s.classes.map(n=>[n,n])],f.room)+select('Break','br',[[-1,'All breaks'],[0,'Break 1'],[1,'Break 2']],f.br)+'</div><div id="rpDetail"></div>'
   update()
  }
  function update(){
   const dates=interval(f)
   data=dates?generate(ctx,f,dates):null
   root.querySelectorAll('.rpActions button').forEach(b=>b.disabled=!data)
   root.querySelector('#rpDetail').innerHTML=data?'<p class="rpRange">'+data.period+' · '+esc(data.scope)+'</p>'+output(data):'<p role="alert">Choose valid dates with the end on or after the start.</p>'
   meals()
  }
  root.onchange=e=>{
   if(e.target.id==='rpSort')return meals()
   const key=e.target.id.slice(2)
   if(!Object.hasOwn(f,key))return
   f[key]=key==='br'?Number(e.target.value):e.target.value
   if(key==='period')render()
   else update()
  }
  root.onclick=e=>{
   const b=e.target.closest('button')
   if(!b)return
   if(b.hasAttribute('data-rt')){
    f.tab=Number(b.dataset.rt)
    root.querySelectorAll('.rpTabs button').forEach((el,i)=>el.setAttribute('aria-pressed',String(f.tab===i)))
    update()
   }else if(data&&b.hasAttribute('data-rdownload'))download(s,data)
   else if(data&&b.hasAttribute('data-rprint'))printDialog(ctx,data)
   else if(b.hasAttribute('data-meal'))detail(data,shown[+b.dataset.meal])
   else if(b.hasAttribute('data-top'))detail(data,data.parts[0].rows[+b.dataset.top])
   else if(b.hasAttribute('data-rmore')){
    const expand=b.getAttribute('aria-expanded')!=='true',part=data.parts[1]
    root.querySelector('#rpClasses').innerHTML=classTable(part,expand)
    b.setAttribute('aria-expanded',String(expand))
    b.textContent=expand?'Show less':'View All ('+part.rows.length+')'
   }
  }
  render()
 }
 return {mount}
})()
