// One snapshot drives screen, print and CSV. No personal details enter the report.
window.TDCReports636=(()=>{
 const esc=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
 const fmt=d=>new Date(d+'T12:00Z').toLocaleDateString('en-GB',{dateStyle:'medium',timeZone:'UTC'})
 const iso=d=>d.toISOString().slice(0,10)
 const tabs=['Overview','Meal Demand','Operational Issues']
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
  const parts=[]
  const add=(title,head,rows,bar=-1,link=-1)=>parts.push({title,head,rows,bar,link})
  if(tab===0){
   const counts=list=>[list.length,list.filter(fulfilled).length,list.filter(pending).length]
   add('Orders by break',['Break','Orders','Fulfilled','Outstanding'],s.breaks.flatMap((_,i)=>br<0||br===i?[['Break '+(i+1),...counts(orders.filter(o=>o.b===i))]]:[]),1)
   const classes=Array.from(new Set(orders.map(roomOf))).sort((a,b)=>a.localeCompare(b,'en',{numeric:true}))
   add('Orders by class',['Class','Break 1','Break 2','Total'],classes.map(c=>{
    const list=orders.filter(o=>roomOf(o)===c)
    return [c,list.filter(o=>o.b===0).length,list.filter(o=>o.b===1).length,list.length]
   }),3)
  }
  if(tab!==2){
   const demand=new Map()
   for(const o of orders.filter(active))for(const l of lines(o)){
    const meal=name(l),v=demand.get(meal)||[meal,0,0,0]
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
  return {stats,parts,period:fmt(start)+(start!==end?' – '+fmt(end):''),scope:(room?'Class '+room:'All classes')+' · '+(br<0?'All breaks':'Break '+(br+1)),heading:tabs[tab],tab}
 }
 function table(part,rows,screen){
  const {head,bar}=part
  const max=bar<0?0:Math.max(1,...rows.map(r=>r[bar]))
  return '<table><thead><tr>'+head.map(c=>'<th>'+esc(c)+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map((v,i)=>'<td>'+esc(v)+(screen&&!i&&max?'<div class="rpBar"><div style="width:'+r[bar]*100/max+'%"></div></div>':'')+'</td>').join('')+'</tr>').join('')+'</tbody></table>'
 }
 function output(data,screen=true){
  const {stats,parts,tab}=data
  const brief=screen&&tab===0
  return '<div class="rpStats">'+stats.map(([key,n])=>'<div><span>'+key+'</span><strong>'+n+'</strong></div>').join('')+'</div>'+
  '<p class="rpNote">Outstanding includes orders still within their service window. Refunds can overlap other totals.</p>'+
  '<div class="rpParts '+(tab===0?'rpPair':'')+'">'+parts.map(part=>{
   const {title,rows,link}=part
   const limit=brief?4:Infinity
   const control=brief&&link>=0?'<button data-rt="'+link+'">View report →</button>':rows.length>limit?'<button data-rmore>View all ('+rows.length+')</button>':''
   return '<section><div class="rpHead"><h3>'+title+'</h3>'+control+'</div>'+
    (rows.length?table(part,rows.slice(0,limit),screen)+(rows.length>limit?'<div class="rpFull" hidden>'+table(part,rows,true)+'</div>':''):'<p>No '+(link===2?'issues':'orders')+' for these filters.</p>')+'</section>'
  }).join('')+'</div>'+(tab===2?'<p class="rpNote">Linked issues use the meal date. Other requests use their submission date and appear under All breaks.</p>':'')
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
  let data
  const dateInput=(key,label)=>'<label>'+label+'<input type="date" id="rp'+key+'" value="'+esc(f[key])+'"></label>'
  function render(){
   const custom=f.period==='Custom'
   root.innerHTML='<div class="rpFilters">'+select('Period','period',['Daily','Weekly','Monthly','Custom'].map(n=>[n,n]),f.period)+dateInput('date',custom?'From':f.period==='Daily'?'Date':'Date in '+(f.period==='Weekly'?'week':'month'))+(custom?dateInput('end','To'):'')+select('Class','room',[['','All classes'],...s.classes.map(n=>[n,n])],f.room)+select('Break','br',[[-1,'All breaks'],[0,'Break 1'],[1,'Break 2']],f.br)+'</div>'+
    '<div class="rpHead"><div class="rpTabs">'+tabs.map((t,i)=>'<button data-rt="'+i+'" aria-pressed="'+(i===f.tab)+'">'+t+'</button>').join('')+'</div><div class="rpActions"><button data-rdownload>Export CSV</button><button data-rprint class="gold">Print report</button></div></div><div id="rpDetail"></div>'
   update()
  }
  function update(){
   const dates=interval(f)
   data=dates?generate(ctx,f,dates):null
   root.querySelectorAll('.rpActions button').forEach(b=>b.disabled=!data)
   root.querySelector('#rpDetail').innerHTML=data?'<p class="rpRange">'+data.period+' · '+esc(data.scope)+'</p>'+output(data):'<p role="alert">Choose valid dates with the end on or after the start.</p>'
  }
  root.onchange=e=>{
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
   else if(b.hasAttribute('data-rmore')){
    const panel=b.closest('section'),full=panel.querySelector('.rpFull')
    full.hidden=!full.hidden;panel.querySelector('table').hidden=!full.hidden
    b.textContent=full.hidden?'View all':'Show less'
   }
  }
  render()
 }
 return {mount}
})()

