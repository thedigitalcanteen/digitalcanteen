/* Staff records live in the existing school snapshot. Invitations are simulated. */
(()=>{
 'use strict'
 const kitchen='Kitchen Staff',manager='Canteen Manager',school='School Manager'
 const active='Active',pending='Invitation Pending',inactive='Inactive',review='Pending school approval'
 const roles=[kitchen,manager]
 const clean=v=>String(v??'').normalize('NFKC').trim().replace(/\s+/gu,' ')
 const key=v=>clean(v).toLowerCase()
 const status=u=>u.legacy?review:u.invitationPending?pending:u.disabled?inactive:active
 const legacy=s=>(s.managerRequests||[]).filter(x=>!x.decision).map(x=>({...x,role:manager,legacy:true}))
 const require=(ok,msg)=>{if(!ok)throw new Error(msg)}
 const schoolActor=s=>s.staff.find(x=>x.role===school&&x.code===sessionStorage['ops6:'+school]&&status(x)===active)||s.staff.find(x=>x.role===school&&status(x)===active)
 // Defaults only. This is the single policy boundary for the demo.
 function permits(actor,action,target){
  if(!actor||status(actor)!==active||!target)return false
  if(action==='create')return actor.role===school||actor.role===manager&&roles.includes(target.role)
  if(target.legacy)return actor.role===school&&action==='decide'
  if(actor.code===target.code&&['disable','assign'].includes(action))return false
  if(actor.role===school)return true
  if(actor.role!==manager||!roles.includes(target.role))return false
  return target.role===kitchen||['activate','resend'].includes(action)&&target.invitedBy===actor.code
 }
 function validate(s,info,except,request){
  require(/^[\p{L}\p{M} .'’\-]{2,70}$/u.test(info.name)&&/\p{L}/u.test(info.name),'Enter a full name using letters, spaces, hyphens or apostrophes.')
  const staff=[...s.staff,...legacy(s).filter(x=>!request||x.id!==request.id)].filter(x=>x!==except)
  require(!staff.some(x=>key(x.name)===key(info.name)),'This name is already registered. Include a middle name or initial to distinguish this person.')
  if(info.email){
   require(/^[^\s@]+@[^\s@]+\.[^\s@]+$/u.test(info.email)&&info.email.length<=254,'Enter a valid email address.')
   require(![...staff,...s.parents,...s.students].some(x=>key(x.email)===info.email),'This email is already registered. Check existing and inactive accounts.')
  }
  require(!info.phone||/^[+()\d .-]{6,25}$/.test(info.phone)&&info.phone.replace(/\D/g,'').length>=6,'Enter a valid phone number or leave it blank.')
 }
 function allocate(s){
  return 'E'+(s.staff.reduce((n,u)=>Math.max(n,Number(/^E(\d+)$/i.exec(u.code)?.[1])||0),200)+1)
 }
 function record(s,actor,u,event){
  ;(s.staffActivity??=[]).push({at:s.day+' '+s.time,by:actor.code,actor:actor.name,code:u.code,name:u.name,event,role:u.role})
 }
 function change(s,by,action,data){
  const actor=s.staff.find(x=>x.code===by)
  const u=action==='create'?{role:data.role}:s.staff.find(x=>x.code===data.code)
  require(permits(actor,action,u),'This action requires an authorized account.')
  const from=status(u)
  let event
  if(action==='create'||action==='edit'){
   const info={name:clean(data.name),email:key(data.email??u.email),phone:clean(data.phone??u.phone)}
   if(actor.role!==school)require(info.email,'Enter the staff email address.')
   validate(s,info,u)
   if(action==='create'){
    const invite=actor.role!==school
    Object.assign(u,{code:allocate(s),school:s.school,canteen:s.canteen,disabled:invite,invitationPending:invite,invitedBy:invite?by:null})
    s.staff.push(u)
    event=invite?'Invitation created':'Account created'
   }else event='Profile updated'
   Object.assign(u,info)
   if(data.photo!==undefined)u.photo=data.photo
  }else if(action==='disable'){
   require(from===active,'Only active accounts can be deactivated.')
   u.disabled=true;event='Account deactivated'
  }else if(action==='enable'){
   require(from===inactive,'A pending invitation must be activated separately.')
   u.disabled=false;event='Account reactivated'
  }else if(action==='assign'){
   require(from!==pending&&[school,...roles].includes(data.role),'Activate the invitation before changing roles.')
   event='Role changed to '+data.role;u.role=data.role
  }else if(action==='activate'||action==='resend'){
   require(from===pending,'No invitation is pending.')
   if(action==='activate'){u.invitationPending=false;u.disabled=false;event='Invitation activated'}
   else event='Invitation resent'
  }else throw new Error('Unknown staff action.')
  record(s,actor,u,event)
  return u
 }
 function schoolChange(s,action,data){
  const actor=schoolActor(s)
  if(action!=='decide')return change(s,actor?.code,action,data)
  const request=s.managerRequests.find(r=>r.id===data.id&&!r.decision)
  require(request&&permits(actor,'decide',{legacy:true}),'This request is no longer available.')
  let u={name:clean(request.name),role:manager,code:''}
  if(data.option==='Approve'){
   validate(s,{...u,email:key(request.email)},null,request)
   Object.assign(u,{code:allocate(s),school:s.school,canteen:s.canteen,email:key(request.email)})
   s.staff.push(u)
  }
  request.decision=data.option
  record(s,actor,u,data.option==='Approve'?'Manager request approved':'Manager request declined')
 }
 const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c])
 const glyph={
  add:'M12 5v14M5 12h14',close:'M6 6l12 12M6 18L18 6',search:'M16 16l5 5M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0',
  history:'M3 5v5h5M3 10a9 9 0 1 1 1 7M12 7v5l3 2',
  kitchen:'M6 15c-6-1-5-10 1-9 2-5 8-5 10 0 6-1 7 8 1 9v6H6zM6 17h12',
  manager:'M3 21v-2a5 5 0 0 1 5-5h4a5 5 0 0 1 5 5v2M14 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0M16 10l2 2 4-5',
  person:'M4 21v-1a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v1M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
  photo:'M3 7h4l2-3h6l2 3h4v13H3zM16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
  next:'M9 5l7 7-7 7',building:'M2 21h20M5 21V7l7-4 7 4v14M10 21v-5h4v5M9 10h1M14 10h1',
 }
 const icon=k=>'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+glyph[k]+'"/></svg>'
 const button=(act,text,style='',extra='')=>'<button type="button" class="'+style+'" data-team="'+act+'" '+extra+'>'+text+'</button>'
 const imageSource=uri=>/^data:image\/(png|jpeg|webp);base64,[a-zA-Z0-9+/=]+$/.test(uri||'')
 const avatar=u=>'<span class="st-avatar">'+(imageSource(u.photo)?'<img alt="" src="'+u.photo+'">':!clean(u.name)?icon('person'):esc(clean(u.name).split(' ').map(x=>x[0]).slice(0,2).join('').toUpperCase()))+'</span>'
 const badge=u=>'<span class="st-state" data-state="'+status(u)+'">'+status(u)+'</span>'
 const pair=(a,b)=>'<div><small>'+a+'</small><strong>'+esc(b||'—')+'</strong></div>'
 async function thumbnail(file){
  require(['image/jpeg','image/png','image/webp'].includes(file.type)&&file.size<=5242880,'Choose a JPG, PNG or WebP image up to 5 MB.')
  const bitmap=await createImageBitmap(file)
  const canvas=document.createElement('canvas');canvas.width=canvas.height=160
  const side=Math.min(bitmap.width,bitmap.height)
  canvas.getContext('2d').drawImage(bitmap,(bitmap.width-side)/2,(bitmap.height-side)/2,side,side,0,0,160,160)
  bitmap.close()
  return canvas.toDataURL('image/webp',.8)
 }
 function mount({root,s,actor,commit,modal}){
  const list=[...s.staff.filter(u=>roles.includes(u.role)),...legacy(s)]
  const select=(label,all,items)=>'<select aria-label="'+label+'"><option value="">'+all+'</option>'+items.map(v=>'<option>'+v+'</option>').join('')+'</select>'
  const tools=document.createElement('div')
  tools.className='st-team st-tools'
  tools.innerHTML=button('history',icon('history')+'Staff Activity')+button('add',icon('add')+'Add Staff','st-primary')
  document.querySelector('.intro').append(tools)
  root.className='st-team'
  root.innerHTML='<div class="st-panel"><div class="st-filters"><label>'+icon('search')+'<input type="search" aria-label="Search staff" placeholder="Search by name, ID or email"></label>'+select('Filter by role','All roles',roles)+select('Filter by status','All statuses',[active,pending,inactive,...(list.some(x=>x.legacy)?[review]:[])])+'</div><div class="st-directory"></div></div>'
  const search=root.querySelector('input')
  const [roleFilter,statusFilter]=root.querySelectorAll('select')
  function draw(){
   const rows=list.map((u,i)=>{
    if(roleFilter.value&&u.role!==roleFilter.value||statusFilter.value&&status(u)!==statusFilter.value||!key([u.name,u.code,u.email].join(' ')).includes(key(search.value)))return ''
    const identity=avatar(u)+'<span class="st-name"><b>'+esc(u.name)+'</b>'+(u.code===actor.code?' <em>You</em>':'')+'<small>'+esc([u.code,u.email].filter(Boolean).join(' · ')||(u.legacy?'Existing request':'No email'))+'</small></span>'
    return '<div class="st-line" role="row"><div role="cell">'+identity+'</div><div role="cell">'+esc(u.role)+'</div><div role="cell">'+badge(u)+'</div><div role="cell">'+button('profile','View'+icon('next'),'st-view','data-index="'+i+'" aria-label="View '+esc(u.name)+'"')+'</div></div>'
   }).filter(Boolean)
   root.querySelector('.st-directory').innerHTML='<div class="st-count" role="status">Canteen team <span>'+rows.length+'</span></div>'+(rows.length?'<div role="table" aria-label="Staff directory"><div role="row" class="st-line st-labels"><div role="columnheader">Staff member</div><div role="columnheader">Role</div><div role="columnheader">Status</div><div role="columnheader">Profile</div></div>'+rows.join('')+'</div>':'<p class="st-empty">No team members match these filters.</p>')
  }
  search.oninput=roleFilter.onchange=statusFilter.onchange=draw;draw()
  let selected=null
  function popup(title,body,actions,kind){
   modal.classList.remove('alerts632')
   modal.innerHTML='<div class="st-team st-modal"><div class="st-heading"><h2 id="st-heading">'+title+'</h2>'+button('close',icon('close'),'st-close','aria-label="Close"')+'</div><div class="st-body">'+body+'</div><div class="st-error" role="alert"></div>'+(actions?'<div class="st-controls">'+actions+'</div>':'')+'</div>'
   modal.setAttribute('aria-labelledby','st-heading')
   modal.querySelector('.st-modal').onclick=handle
   if(!modal.open){
    modal.showModal()
    modal.addEventListener('close',()=>{if(modal.getAttribute('aria-labelledby')==='st-heading')modal.removeAttribute('aria-labelledby')},{once:true})
   }
   modal.querySelector(kind==='form'?'input[name=name]':'.st-close').focus({preventScroll:true})
  }
  function showError(err){
   modal.querySelector('.st-error').textContent=err.name==='QuotaExceededError'?'Demo storage is full. Try removing the photo.':err.message
  }
  function save(action,data,message){
   try{commit(d=>change(d,actor.code,action,data),message)}catch(err){showError(err)}
  }
  const assignment='<div class="st-assignment">'+icon('building')+'<div><b>'+esc(s.school)+'</b><small>'+esc(s.canteen||'School canteen')+'</small></div></div>'
  function profile(u){
   selected=u
   const identity='<div class="st-identity">'+avatar(u)+'<div><h3>'+esc(u.name)+'</h3><small>'+esc(u.role)+'</small></div>'+badge(u)+'</div>'
   const details='<div class="st-details">'+pair('Employee ID',u.code)+pair('Phone',u.phone)+pair('Email',u.email)+'</div>'
   let actions='',note=''
   if(u.legacy)note='The school will review this earlier request. No account has been created yet.'
   else{
    if(u.role===manager)note='The school manages this account’s profile and access.'
    if(permits(actor,'edit',u))actions+=button('edit','Edit profile')
    if(status(u)===pending&&permits(actor,'activate',u)){
     note+=' This invitation is simulated. No email was sent.'
     actions+=button('resend','Resend invitation')+button('activate','Simulate activation','st-primary')
    }else if(status(u)===active&&permits(actor,'disable',u))actions=button('confirm','Deactivate','st-danger')+actions
    else if(status(u)===inactive&&permits(actor,'enable',u))actions+=button('enable','Reactivate','st-primary')
   }
   popup('Staff profile',identity+assignment+(u.legacy?'':details)+(note?'<p class="st-note">'+note+'</p>':''),actions||button('close','Close'))
  }
  function edit(u){
   selected=u
   let photo=u?.photo||''
   const field=(label,name,type='text',limit=70,required=true)=>'<label>'+label+(required?'':' <small>(optional)</small>')+'<input name="'+name+'" type="'+type+'" maxlength="'+limit+'" value="'+esc(u?.[name])+'" '+(required?'required':'')+'></label>'
   const cards='<fieldset><legend>Role</legend>'+roles.map((r,i)=>'<label><input type="radio" name="role" value="'+r+'" '+(!i?'checked':'')+'>'+icon(i?'manager':'kitchen')+'<span>'+r+'</span></label>').join('')+'</fieldset>'
   const upload='<div class="st-photo"><span></span><input type="file" accept="image/jpeg,image/png,image/webp" hidden aria-label="Profile photo">'+button('upload',icon('photo')+'Choose photo')+button('remove','Remove','st-danger')+'</div>'
   const form='<form id="st-form">'+assignment+upload+field('Full name','name')+field('Email','email','email',254)+field('Phone','phone','tel',25,false)+(u?pair('Role',u.role):cards)+'<p class="st-note">'+(u?'Employee ID '+esc(u.code):'Employee ID '+allocate(s)+' · Demo invitation only. No email will be sent.')+'</p></form>'
   popup(u?'Edit profile':'Add Staff',form,button(u?'back':'close','Cancel')+'<button class="st-primary" form="st-form" type="submit">'+(u?'Save changes':'Create invitation')+'</button>','form')
   const el=modal.querySelector('form'),file=el.querySelector('[type=file]'),submit=modal.querySelector('[type=submit]')
   function preview(){
    el.querySelector('.st-photo > span').innerHTML=avatar({name:el.elements.name.value,photo})
    el.querySelector('[data-team=remove]').hidden=!photo
   }
   preview()
   el.elements.name.oninput=preview
   el.querySelector('[data-team=upload]').onclick=()=>file.click()
   el.querySelector('[data-team=remove]').onclick=()=>{file.value='';photo='';preview()}
   file.onchange=async()=>{
    if(!file.files[0])return
    modal.querySelector('.st-error').textContent=''
    submit.disabled=true
    try{photo=await thumbnail(file.files[0]);preview()}catch(e){if(el.isConnected)showError(new Error('Choose a valid JPG, PNG or WebP up to 5 MB.'))}
    finally{submit.disabled=false;file.value=''}
   }
   el.onsubmit=e=>{
    e.preventDefault()
    if(submit.disabled)return
    save(u?'edit':'create',{...Object.fromEntries(new FormData(el)),photo,code:u?.code},u?'Staff profile saved':'Invitation created · Open the profile to simulate activation')
   }
  }
  function activity(){
   const rows=(s.staffActivity||[]).slice().reverse().filter(x=>roles.includes(x.role)||list.some(v=>v.code&&v.code===x.code))
   popup('Staff Activity',rows.length?rows.map(x=>'<div class="st-event"><b>'+esc(x.name)+'</b> '+esc(x.code)+'<p>'+esc(x.event)+'</p><small>'+esc(x.actor)+' · '+esc(x.by)+' · '+esc(x.at)+'</small></div>').join(''):'<p class="st-empty">New staff changes will appear here.</p>','')
  }
  function handle(e){
   const target=e.target.closest('[data-team]')
   if(!target)return
   switch(target.dataset.team){
    case 'close':modal.close();break
    case 'history':activity();break
    case 'profile':profile(list[+target.dataset.index]);break
    case 'back':profile(selected);break
    case 'add':edit(null);break
    case 'edit':edit(selected);break
    case 'confirm':popup('Deactivate account?','<p><b>'+esc(selected.name)+'</b> will lose access to the kitchen. Their account and activity history will be kept.</p>',button('back','Cancel')+button('disable','Deactivate account','st-destructive'));break
    case 'enable':save('enable',selected,'Account reactivated');break
    case 'disable':save('disable',selected,'Account deactivated');break
    case 'activate':save('activate',selected,'Demo account activated');break
    case 'resend':save('resend',selected,'Simulated resend · No email sent');break
   }
  }
  tools.onclick=root.onclick=handle
 }
 window.TDCStaff=Object.freeze({mount,schoolChange,status})
})()
