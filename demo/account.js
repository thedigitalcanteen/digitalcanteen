;(function(init){
 if(window.tdcWorkspace)window.tdcWorkspace.register('account',document.currentScript,init)
 else init({on:(el,...args)=>el.addEventListener(...args),observer:fn=>new MutationObserver(fn),active:true},document.currentScript,location)
})(function(life652,source652,nav652){
// UI-ACCOUNT-001. One profile presenter for Settings and header shortcuts.
// Local display preferences never change login credentials, staff rights or directory identities.
;(() => {
 'use strict'
 if (window.TDCAccount || !window.TDC) return
 const path=location.pathname.split('/').pop()
 const params=new URLSearchParams(location.search)
 const family=/^(parent|student)/.test(path)
 const admin=path.startsWith('adminpanel')
 const kitchen=path.startsWith('kitchen')
 const school=path.startsWith('school')
 const manager=path.startsWith('canteen') || (kitchen && params.get('manager')==='1')
 const role=school?'School Manager':manager?'Canteen Manager':kitchen?'Kitchen Staff':
   admin?'TDC Super Admin':family?(path.startsWith('student')?'Student':'Parent'):null
 if (!role) return
 const stylesheet=new URL('account.css',source652.src)
 stylesheet.search=new URL(source652.src).search
 const esc=v=>String(v??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';')
 const initials=name=>name.trim().split(/\s+/).slice(0,2).map(p=>p.charAt(0)).join('').toUpperCase()
 const staffKey='ops6:'+role
 const prefix='tdc:account:1:'
 const student=role==='Student'
 const changed='This account has changed. Close and reopen My Account.'
 const languages=['English','العربية']

 // Re-resolve the active person on every protected operation, including in manager kitchen mode.
 function read(){
  const state=JSON.parse(localStorage.getItem(TDC.key)||'null')
  if (!state) return null
  let user
  if (admin) {
   user={code:'TDC',name:'TDC Super Admin'}
  } else if (family) {
   if (!window.Rules641?.familyAccount(state,student)) return null
   user=student?state.students[state.active]:state.parents[state.account??0]
  } else {
   const code=sessionStorage[staffKey]
   const matches=state.staff.filter(person=>person.code===code)
   user=matches[0]
   if (!code || matches.length!==1 || user.role!==role || !window.Rules641?.inScope(state,user)) return null
  }
  if (!user?.code || !user.name || user.archived || user.disabled || user.invitationPending) return null
  const key=prefix+JSON.stringify([state.schoolId??state.school,state.canteenId??state.canteen,role,user.code])
  const raw=localStorage.getItem(key)
  const pref=JSON.parse(raw||'{}')
  const profile={name:user.name,email:user.email||'',phone:user.phone||''}
  // Fictional contact values for the approved School Manager example only.
  if (school && user.code==='E201' && state.school==='Lincoln Primary') {
   profile.email||='khalid@lincoln.example'
   profile.phone||='+971 50 000 0000'
  }
  const source=JSON.stringify(profile)
  if (!student && pref.source===source) {
   for (const field of ['name','email','phone']) {
    if (typeof pref[field]==='string') profile[field]=pref[field]
   }
  }
  profile.language=languages.includes(pref.language)?pref.language:languages[0]
  const photo=/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(user.photo||'')?user.photo:''
  return {key,raw,source,profile,photo,school:state.school,code:user.code}
 }
 const avatar=p=>p.photo?'<img alt="" src="'+p.photo+'">':esc(initials(p.profile.name))
 const icon=[
  'M3 5h18v14H3zM3 6l9 7 9-7',
  'M5 3h4l2 5-3 2q2 4 6 6l2-3 5 2v4q-1 4-8 1Q4 16 3 7q0-4 2-4Z',
  'M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0M3 12h18M12 3q-8 9 0 18 8-9 0-18',
  'M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3M12 14v3'
 ]
 const button=(action,text,cls='')=>'<button type="button" class="'+cls+'" data-account="'+action+'">'+text+'</button>'
 function item(i,label,value,action=''){
  return '<div class="entry"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+icon[i]+'"/></svg>'+
   '<div><small>'+label+'</small><span>'+esc(value||'Not provided')+'</span></div>'+action+'</div>'
 }
 function details(account,reset){
  const p=account.profile
  return '<div class="person"><div aria-hidden="true" class="avatar">'+avatar(account)+'</div><div><h3>'+esc(p.name)+
   '</h3><small>'+role+(!admin?' · '+esc(account.school):'')+'</small></div></div>'+
   item(0,'Email',p.email)+item(1,'Phone',p.phone)+item(2,'Preferred language',p.language)+
   item(3,'Password',reset?'Reset simulated · No email sent':'••••••••',button('reset','Reset','link'))
 }
 function editor(account){
  const p=account.profile
  const field=(label,key,type,max)=>'<label>'+label+'<input type="'+type+'" name="'+key+'" value="'+esc(p[key])+
    '" maxlength="'+max+'" '+(key==='name'?'required':'')+'></label>'
  const language='<label>Preferred language<select name="language">'+languages.map(l=>'<option '+(l===p.language?'selected':'')+'>'+l+'</option>').join('')+'</select></label>'
  return (student?'<p>The school manages your student identity and contact details.</p>'+language:
    field('Full name','name','text',60)+field('Email','email','email',100)+
    '<div class="editgrid">'+field('Phone','phone','tel',24)+language+'</div>')+
    '<small>Demo preferences only. Use fictional details. School records and sign-in details stay unchanged.</small>'
 }
 function validate(values,account){
  const p={language:values.language}
  if (!languages.includes(p.language)) throw Error('Select a language.')
  if (!student){
   Object.assign(p,{name:values.name.trim(),email:values.email.trim(),phone:values.phone.trim()})
   if (!p.name || p.name.length>60) throw Error('Enter a full name.')
   if (p.email.length>100 || (p.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(p.email))) throw Error('Enter a valid email address.')
   if (p.phone && (!/^\+?[\d ()-]+$/.test(p.phone)||p.phone.length>24||p.phone.replace(/\D/g,'').length<7)) throw Error('Enter a valid phone number.')
  }
  return {source:account.source,...p}
 }
 function animate(el){
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches)
   el.animate([{opacity:0,transform:'translateY(5px) scale(.985)'},{opacity:1,transform:'none'}],{duration:190,easing:'ease-out'})
 }
 let trigger,dialog,panelRoot,resetKey
 const shortcuts='.tdcAccountShortcut'
 function current(snapshot){
  const p=read()
  if (!p || p.key!==snapshot?.key || p.source!==snapshot.source || p.raw!==snapshot.raw) throw Error(changed)
  return p
 }
 // Keep legacy page styles, forms and document-level keyboard handlers outside the profile.
 function surface(){
  const el=document.createElement('tdc-account')
  const root=el.attachShadow({mode:'open'})
  const controls=document.querySelector('link[rel="stylesheet"][href*="controls633.css"]')
  if (controls) root.append(controls.cloneNode())
  const link=document.createElement('link')
  link.rel='stylesheet'
  link.href=stylesheet.href
  root.append(link)
  return root
 }
 function panel(holder){
  panelRoot=surface()
  holder.replaceChildren(panelRoot.host)
  renderPanel()
 }
 function renderPanel(message=''){
  if (!panelRoot) return
  const p=read()
  const body=document.createElement('div')
  body.className='panel'
  body.innerHTML=p?'<div class="body">'+details(p,resetKey===p.key)+'</div><div class="actions">'+
    button('logout','Sign out','sign link')+button('edit','Edit profile','gold')+'</div><div class="message" role="status">'+esc(message)+'</div>':
    '<div role="alert">Account unavailable.</div>'
  body.onclick=e=>{
   const action=e.target.closest('[data-account]')
   if (action) open(action,action.dataset.account,p)
  }
  panelRoot.querySelector('.panel')?.remove()
  panelRoot.append(body)
 }
 function open(sender=document.activeElement,mode='view',snapshot){
  if (dialog?.open) return
  const p=read()
  if (!p || snapshot && (snapshot.key!==p.key || snapshot.source!==p.source || snapshot.raw!==p.raw)){
   renderPanel(changed)
   return
  }
  trigger=sender
  const focusedAction=trigger?.dataset?.account
  const fromPanel=!!snapshot
  function close(saved=false){
   d.close()
   root.host.remove()
   if (saved || resetKey===p.key) renderPanel(saved?'Changes saved.':'')
   const target=trigger?.isConnected?trigger:fromPanel?panelRoot?.querySelector('[data-account="'+focusedAction+'"]'):document.querySelector(shortcuts)
   target?.focus?.({preventScroll:true})
  }
  const root=surface()
  document.body.append(root.host)
  const d=dialog=document.createElement('dialog')
  d.setAttribute('aria-labelledby','profile-title')
  d.innerHTML='<form autocomplete="off"><div class="title"><h2 id="profile-title"></h2><button type="button" data-account="close" class="x" aria-label="Close">×</button></div>'+
   '<div class="body"></div><div class="error" role="alert"></div><div class="actions"></div></form>'
  root.append(d)
  const q=sel=>d.querySelector(sel)
  function show(action){
   if (action==='close') return close()
   if (action==='sent'){
    current(p)
    resetKey=p.key
    action='view'
   }
   if (action==='exit'){
    current(p)
    close()
    if (!family && !admin) sessionStorage.removeItem(staffKey)
    if (kitchen || manager) sessionStorage.removeItem('cm630return')
    nav652.replace('demo.html')
    return
   }
   mode=action
   q('h2').textContent=({view:'My Account',edit:'Edit profile',reset:'Reset password',logout:'Sign out?'})[mode]
   const body=q('.body'),actions=q('.actions')
   q('.error').textContent=''
   const cancel=button(fromPanel?'close':'view','Cancel')
   if (mode==='view'){
    body.innerHTML=details(p,resetKey===p.key)
    actions.innerHTML=button('logout','Sign out','link sign')+button('edit','Edit profile','gold')
   } else if (mode==='edit'){
    body.innerHTML=editor(p)
    actions.innerHTML=cancel+'<button type="submit" class="gold">Save changes</button>'
   } else if (mode==='reset'){
    const canReset=!!p.profile.email && !student
    body.innerHTML=canReset?'Send a reset link to <b>'+esc(p.profile.email)+'</b>?<small>Demo only. No email will be sent.</small>':
      '<p>Ask the school administrator for help with this account.</p>'
    actions.innerHTML=cancel+(canReset?button('sent','Simulate reset','gold'):'')
   } else if (mode==='logout'){
    body.textContent='End this demo session and return to the dashboard selector?'
    actions.innerHTML=cancel+button('exit','Sign out','gold')
   }
   const opening=!d.open
   if (opening) d.showModal()
   animate(opening?d:body)
   ;(mode==='edit'?q('input,select'):q('.x')).focus({preventScroll:true})
  }
  const report=e=>{q('.error').textContent=e.name==='QuotaExceededError'?'Storage is full. Changes were not saved.':e.message}
  d.oncancel=e=>{e.preventDefault();close()}
  d.onkeydown=e=>e.stopPropagation()
  d.onclick=e=>{
   e.stopPropagation()
   const action=e.target.closest('[data-account]')?.dataset.account
   if (action) {
    try {show(action)} catch(error){report(error)}
   } else if (e.target===d) {
    const box=d.getBoundingClientRect()
    if (e.clientX<box.left || e.clientX>box.right || e.clientY<box.top || e.clientY>box.bottom) close()
   }
  }
  q('form').onsubmit=e=>{
   e.preventDefault()
   if (mode!=='edit') return
   try {
    const next=validate(Object.fromEntries(new FormData(e.target)),current(p))
    localStorage.setItem(p.key,JSON.stringify(next))
    resetKey=null
    refresh()
    close(true)
   } catch(error){report(error)}
  }
  show(mode)
 }
 function paint(el,p){
  el.innerHTML='<span aria-hidden="true" class="tdcAccountInitials">'+avatar(p)+'</span><span class="tdcAccountText">My Account</span>'
  el.title='My Account · '+p.profile.name
  el.setAttribute('aria-label','My Account')
 }
 function refresh(){
  const p=read()
  document.querySelectorAll(shortcuts).forEach(el=>p?paint(el,p):el.remove())
  if (!p) return
  document.querySelectorAll('.smBar>b, .name631 small, .who631 strong, .kProfile h2, .identity636 strong, #profileContent>.person h1')
   .forEach(el=>el.textContent=p.profile.name)
  document.querySelectorAll('.kProfile .kInitial, .identity636>span, #profileContent>.person .initials')
   .forEach(el=>el.textContent=initials(p.profile.name))
 }
 function mount(){
  const adminBars='main > header, main > .tdTop, main > .header-section, main > .content-wrapper > .header-row'
  const bars=school&&document.querySelector('.smBar')?'.smBar':family?'main > header, .familyBrand':admin||school?adminBars:'header:has(.brand,#kOperator)'
  const slots=[...document.querySelectorAll(bars)].filter(el=>!el.querySelector(shortcuts))
  if (!slots.length) return
  const p=read()
  if (!p) return
  for(const bar of slots){
   const old=bar.querySelector('a[aria-label^="Settings for "],button.profile[data-act=profile]')
   const clock=bar.querySelector('#kOperator')
   if (clock && !manager) clock.onclick=e=>{e.preventDefault();e.stopPropagation();open(clock)}
   const el=document.createElement('button')
   el.type='button'
   el.className='tdcAccountShortcut'
   el.setAttribute('aria-haspopup','dialog')
   el.onclick=e=>{e.stopPropagation();open(el)}
   if (old) old.replaceWith(el)
   else (bar.querySelector('.header-right')||bar).append(el)
  }
  refresh()
 }
 function init(){
  mount()
  // The operations shell replaces its header on tab changes.
  const main=document.querySelector('main')
  if (main && (manager||kitchen)) life652.observer(mount).observe(main,{childList:true})
  const kitchenBar=kitchen&&document.querySelector('header')
  if (kitchenBar) life652.observer(mount).observe(kitchenBar,{childList:true})
  life652.on(window,'storage',e=>{
   if(e.key===TDC.key || e.key?.startsWith(prefix) || !e.key){
    refresh()
    renderPanel()
   }
  })
  life652.on(window,'pageshow',e=>{if(e.persisted){refresh();renderPanel()}})
 }
 window.TDCAccount={panel,mount,open:()=>open()}
 if(document.readyState==='loading')life652.on(document,'DOMContentLoaded',init,{once:true})
 else init()
})()

})
