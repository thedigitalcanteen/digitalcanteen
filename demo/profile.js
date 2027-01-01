;(function(init){
 if(window.tdcWorkspace)window.tdcWorkspace.register('profile',document.currentScript,init)
 else init({on:(el,...args)=>el.addEventListener(...args),observer:fn=>new MutationObserver(fn),active:true},document.currentScript,location)
})(function(life652,source652,nav652){
(()=>{
 const here=location.pathname.split('/').pop()
 const student=here.startsWith('student'),base=student?'student':'parents'
 const container=document.getElementById('profileContent')
 const money=value=>'AED '+(value/100).toFixed(2)
 const date=d=>new Date(d+'T12:00:00Z').toLocaleDateString('en-GB',{weekday:'short',day:'numeric',month:'short',timeZone:'UTC'})
 const safe=x=>String(x??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]))
 const initials=x=>safe(x.split(' ').map(v=>v.charAt(0)).slice(0,2).join(''))
 const icons={
  children:'M15 21v-2a6 6 0 0 0-12 0v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8M16 4a4 4 0 0 1 0 7M21 21v-2a6 6 0 0 0-4-5',
  settings:'M3 7h9m4 0h5M3 17h5m4 0h9M16 7a2 2 0 1 1-4 0 2 2 0 1 1 4 0M12 17a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
  help:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M9 9a3 3 0 1 1 4.9 2.3Q12 12.6 12 14M12 17v.1',
  wallet:'M21 8H5a2 2 0 0 1 0-4h13v4M3 6v13a1 1 0 0 0 1 1h17V8M21 12h-5v4h5',
  exit:'M10 4H4v16h6m-1-8h12m-5-5 5 5-5 5',plan:'M3 5h18v16H3zM3 10h18M8 3v4M16 3v4M8 15h5'
 }
 function row(icon,name,url,caption=''){
  return '<a href="'+url+'"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="1.8"><path d="'+icons[icon]+'"/></svg><span>'+name+(caption?'<small>'+caption+'</small>':'')+'</span></a>'
 }
 function account(s){
  const x=student?s.students[s.active]:s.parents[0],settings=base+'settingalert.html'
  const phone=s.alertPrefs?.[student?'student'+s.active:'parent']?.phone||'+971 (55) 012-3456'
  return '<div class="person"><span class="initials">'+initials(x.name)+'</span><div><h1>'+safe(x.name)+'</h1><small>'+(student?'Student ID '+safe(x.code)+' · Class '+safe(x.room):'Parent · '+safe(x.code))+' · '+safe(s.school)+'</small></div></div>'+
   '<section class="accountLinks">'+(!student?row('children','Children','parentschildren.html','Meals, spending and food restrictions'):'')+
   (!student?row('settings','Food blacklist',settings+'#food-'+s.active,'Manage blocked items per child'):'')+
   row('settings','Settings & notifications',settings,'Mobile · '+safe(phone))+
   row('wallet','Top Up & Cards',base+'paythecard.html')+row('plan','Subscription',base+'packages.html')+'</section>'+
   '<section class="accountLinks">'+row('help','Help & Support','support.html?role='+(student?'Student':'Parent')+'&amp;from='+here,'FAQs, new requests and updates')+row('exit','Switch dashboard','demo.html')+'</section>'
 }
 function card(s,c,i){
  const orders=s.orders.filter(o=>o.child===i)
  const week=Ops.schoolDays.slice(Math.floor(Ops.schoolDays.indexOf(s.day)/5)*5).slice(0,5)
  const spent=orders.filter(o=>week.includes(o.day)&&Ops.paid(o)).reduce((sum,o)=>sum+o.total-(o.refund||0),0)
  const upcoming=orders.filter(o=>o.day>=s.day&&!Ops.historyGroup(o)).sort((a,b)=>a.day.localeCompare(b.day)||a.b-b.b)
  const past=orders.filter(o=>Ops.historyGroup(o)).sort((a,b)=>b.day.localeCompare(a.day)||b.b-a.b)
  const meal=(o,empty)=>o?'<strong>'+safe(o.lines.map(l=>l.q+' × '+(l.name||s.menu[l.i].name)).join(', '))+'</strong><small>'+date(o.day)+' · Break '+(o.b+1)+' · '+safe(o.status==='Reserved'?'Reserved':Ops.stage(s,o))+'</small>':'<span>'+empty+'</span>'
  const link=(dest,text,cls='')=>'<a class="'+cls+'" href="'+dest+'" data-child="'+i+'">'+text+'</a>'
  const grade=c.grade||c.room.match(/^\d+/)?.[0]
  const blocked=(c.blockedItems||[]).filter(j=>s.menu[j])
  const restriction=blocked.length?'<details><summary>'+blocked.length+' blocked '+(blocked.length===1?'item':'items')+'</summary>'+blocked.map(j=>safe(s.menu[j].name)).join(', ')+'</details>':'No blocked items'
  return '<article><div class="person"><span class="initials">'+initials(c.name)+'</span><div><h2>'+safe(c.name)+'</h2><small>ID '+safe(c.code)+(grade?' · Grade '+safe(grade):'')+' · Class '+safe(c.room)+'</small></div>'+
  '<span class="state '+(c.disabled?'off':'')+'">'+(c.disabled?'Inactive':'Active')+'</span></div>'+
  '<div class="amounts"><div>Available balance<strong>'+money(TDC.available(s,i))+'</strong></div><div>Spent this week<strong>'+money(spent)+'</strong></div></div>'+
  '<div class="activity"><div class="childLine"><h3>Next meal</h3>'+link('parentpre-order.html','View Schedule')+'</div>'+meal(upcoming[0],'No upcoming meals')+'</div>'+
  '<div class="activity"><div class="childLine"><h3>Latest activity</h3>'+link('parentsorderhistory.html','View Orders')+'</div>'+meal(past[0],'No past orders')+'</div>'+
  '<div class="bounds"><div class="childLine">Daily limit <strong>'+(c.cap?money(c.cap):'No limit')+'</strong></div>'+
  '<div class="childLine"><span>Food blacklist</span><a href="parentssettingalert.html#food-'+i+'">Manage</a></div>'+restriction+'</div>'+
  (c.disabled?'':'<div class="profileActions">'+link('parentsdashboard.html','Order Meal','primary')+'</div>')+'</article>'
 }
 function draw(){
  const s=JSON.parse(localStorage.getItem(TDC.key))||TDC.seed()
  if(!container.isConnected)return
  container.innerHTML=here==='parentschildren.html'?'<h1>Children</h1><p>'+safe(s.school)+' · Week of '+date(Ops.schoolDays[Math.floor(Ops.schoolDays.indexOf(s.day)/5)*5]||s.day)+'</p><div class="profiles">'+s.students.map((c,i)=>c.parent===(s.account??0)&&!c.disabled&&Rules641.inScope(s,c)?card(s,c,i):'').join('')+'</div>':account(s)
 }
 container.onclick=e=>{
  const a=e.target.closest('[data-child]')
  if(!a)return
  const current=JSON.parse(localStorage.getItem(TDC.key))||TDC.seed()
  current.active=Number(a.dataset.child)
  localStorage.setItem(TDC.key,JSON.stringify(current))
 }
 draw()
 life652.on(window,'pageshow',e=>{if(e.persisted)nav652.reload()})
})()

})
