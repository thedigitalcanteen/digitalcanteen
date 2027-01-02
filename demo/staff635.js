/* Staff records live in the existing school snapshot. Invitations are simulated. */
(()=>{
 'use strict'
 const kitchen='Kitchen Staff',manager='Canteen Manager',school='School Manager'
 const active='Active',pending='Pending Activation',inactive='Inactive',review='Pending school approval'
 const roles=[kitchen,manager]
 const clean=v=>String(v??'').normalize('NFKC').trim().replace(/\s+/gu,' ')
 const key=v=>clean(v).toLowerCase()
 const status=u=>u.legacy?review:u.invitationPending?pending:u.disabled?inactive:active
 const legacy=s=>(s.managerRequests||[]).filter(x=>!x.decision).map(x=>({...x,role:manager,legacy:true}))
 const require=(ok,msg)=>{if(!ok)throw new Error(msg)}
 const schoolActor=s=>s.staff.find(x=>x.role===school&&(!sessionStorage['ops6:'+school]||x.code===sessionStorage['ops6:'+school])&&status(x)===active&&!x.archived&&scoped(s,x))
 // Staff activation is a local rehearsal. No real credential is accepted or saved.
 const scoped=(s,u)=>window.Rules641?Rules641.inScope(s,u):(!u.school||u.school===s.school)&&(!u.canteen||u.canteen===s.canteen)
 function permits(actor,action,target,s){
  if(!actor||status(actor)!==active||!target||actor.archived||!scoped(s,actor)||!scoped(s,target)||target.archived)return false
  if(target.state66&&target.state66!=='Active'&&['enable','activate'].includes(action))return false
  if(['create','decide','request','activate'].includes(action)&&['Suspended','Offboarding'].includes(s.admin66?.records[0].state))return false
  if(actor.role===school&&!TDC.policy(s,2,actor.code,action==='decide'?1:0))return false
  if(actor.role===manager&&!TDC.policy(s,3,actor.code,action==='edit'?1:['disable','enable'].includes(action)?2:0))return false
  if(target.legacy)return actor.role===school&&action==='decide'
  if(actor.code===target.code&&action!=='create')return false
  if(actor.role===school)return true
  if(actor.role!==manager||!roles.includes(target.role))return false
  const p=s.permissions||{},delegation=s.smSettings||{}
  if(action==='request')return target.role===manager&&!p.canteenCreateManager
  if(target.role===manager)return p.canteenCreateManager===true&&(action==='create'||action==='activate'&&target.invitedBy===actor.code)
  if(['disable','enable'].includes(action))return delegation.activate!==false&&p.canteenDeactivateKitchen!==false
  if(action==='edit')return delegation.edit!==false&&p.canteenEditKitchen!==false
  if(action==='reset'||action==='resend')return delegation.create!==false&&p.canteenResetKitchen!==false&&p.canteenCreateKitchen!==false
  return ['create','activate'].includes(action)&&delegation.create!==false&&p.canteenCreateKitchen!==false
 }
 const loginId=u=>u.username||'LIN-'+u.code
 const limited=(s,u)=>u.role===kitchen?[
  ['Meal preparation',s.permissions?.prepare!==false],['Meal distribution',s.permissions?.collect!==false]
 ]:[['Kitchen operations',true],['Individual cancellation',s.permissions?.canteenCancel!==false],['Bulk cancellation',s.permissions?.canteenCancel!==false&&s.permissions?.canteenBulkCancel===true],['Create kitchen staff',s.smSettings?.create!==false&&s.permissions?.canteenCreateKitchen!==false],['Edit kitchen staff',s.smSettings?.edit!==false&&s.permissions?.canteenEditKitchen!==false],['Manage kitchen staff access',s.smSettings?.activate!==false&&s.permissions?.canteenDeactivateKitchen!==false]]
 function displayAccess(s,u){
  const p=s.permissions||{},rows=limited(s,u)
  const manual=p.manualOrders!==false&&p.manualOrders?.[u.role]!==false&&(u.role!==kitchen||s.smSettings?.manualOrders!==false)
  rows.push(['Create manual orders',manual])
  if(u.role===kitchen)rows.push(['Cash payments',manual&&p.cash!==false&&s.smSettings?.cash!==false],['Wallet payments',manual&&p.wallet!==false&&s.smSettings?.wallet!==false])
  return '<div class="st-assignment">'+icon(u.role===manager?'manager':'kitchen')+'<div><b>'+esc(u.role)+'</b><small>Inherited school permissions</small></div></div><div class="st-facts">'+pair('Assigned school',s.school)+pair('Assigned canteen',s.canteen||'Main Canteen')+'</div><b>Operational access</b>'+rows.map(([a,on])=>'<div class="st-right"><span>'+a+'</span><b class="'+(on?'st-yes':'')+'">'+(on?'Allowed':'Restricted')+'</b></div>').join('')
 }
 function issue(u,method){
  require(['email','temporary'].includes(method)&&!(method==='email'&&!u.email),'Provide a staff email or use a temporary password.')
  Object.assign(u,{activationMethod:method,username:loginId(u),invitationPending:true,disabled:true,issuedAt:Date.now(),expiresAt:Date.now()+86400000,issueNumber:(u.issueNumber||0)+1})
 }
 // Synthetic fixtures only. These are publicly derivable and have no authentication value.
 const demoPass=u=>'Demo-'+u.code+'-'+u.issueNumber+'!'
 function staffFlow(kind,code,role,refresh){
  let snapshot=localStorage.getItem(TDC.key),s=JSON.parse(snapshot),saved=false
  const by=sessionStorage['ops6:'+role],actor=s.staff.find(a=>a.code===by&&a.role===role)
  let u=code?s.staff.find(a=>a.code===code):null
  const can=(action,v=u)=>permits(actor,action,v,s)
  if(!actor||status(actor)!==active||!scoped(s,actor)||code&&(!u||!scoped(s,u)||!roles.includes(u.role)||u.archived))return
  const modal=document.createElement('dialog')
  modal.className='st-dialog'
  document.body.append(modal)
  const $=q=>modal.querySelector(q)
  modal.onclose=()=>{
   modal.remove()
   if(saved){
    if(refresh)return refresh(s.staffActivity.at(-1)?.event)
    if(window.schoolNav)window.schoolNav.refresh()
    else (window.tdcWorkspace?.nav||location).reload()
   }
  }
  function show(title,body,footer){
   modal.innerHTML='<div class="st-team st-modal"><div class="st-heading"><h2 id="st-title">'+title+'</h2>'+button('close',icon('close'),'st-close','aria-label="Close"')+'</div><div class="st-body">'+body+'</div><div class="st-error" role="alert"></div><div class="st-controls">'+footer+'</div></div>'
   modal.setAttribute('aria-labelledby','st-title')
   if(!modal.open)modal.showModal()
   $('.st-close').focus({preventScroll:true})
  }
  function error(e){$('.st-error').textContent=e.name==='QuotaExceededError'?'No storage space. Remove the photo or reload.':e.message}
  function commit(action,data){
   require(snapshot===localStorage.getItem(TDC.key)&&sessionStorage['ops6:'+role]===by,'Staff information or access changed. Reload to continue.')
   const draft=structuredClone(s)
   const result=change(draft,by,action,{...data,code:u?.code})
   const last=draft.staffActivity.at(-1)
   ;(draft.audit??=[]).push([last.at,last.by,last.event,last.code].join(' · '))
   const encoded=JSON.stringify(draft)
   localStorage.setItem(TDC.key,encoded)
   saved=true;s=draft;snapshot=encoded;u=result
  }
  const primary=(k,l)=>button(k,l,'st-primary')
  const check=t=>'<label class="st-check"><input name="authorized" type="checkbox">'+t+'</label>'
  const who=()=>'<div class="st-identity">'+avatar(u)+'<div><h3>'+esc(u.name)+'</h3><small>'+esc(u.role)+' · '+esc(u.code)+'</small></div>'+badge(u)+'</div>'
  const help=t=>'<p class="st-note">'+t+'</p>'
  const handoff=()=>u.activationMethod==='email'
  const openLabel=()=>handoff()?'View simulated activation email':'Simulate first login'
  function access(issued=false){
   const waiting=status(u)===pending, expired=!(u.expiresAt>Date.now())
   let form='',controls=button('close','Done')
   if(waiting&&!expired){
    if(handoff())form=pair('Activation email',u.email)+help('This email is simulated. No message has been sent.')
    else form=pair('Username',loginId(u))+'<div class="st-right"><b id="temp">••••••••••</b>'+button('reveal','Show sample')+'</div>'+button('copy','Copy credentials')
    form='<div class="st-ticket">'+form+'<small>Single use · Expires '+esc(new Date(u.expiresAt).toLocaleString('en-GB'))+'</small></div>'+help(handoff()?'Use the email preview to complete setup.':'Share login details privately. This demo uses fictional credentials only.')
    if(can('activate'))controls+=primary('login',openLabel())
   }else if(waiting)form=help('Activation expired or pending delivery. Reissue credentials to continue.')
   if(can(waiting?'resend':'reset'))form+='<div class="st-secondary">'+button('reset',waiting?(handoff()?'Resend activation link':'Reissue credentials'):'Reset password')+'</div>'
   else if(!waiting||expired)form+=help('Contact your School Manager to manage access.')
   show(issued?'Account ready for activation':'Activation & access',who()+form,controls)
  }
  function credentials(){
   const wording=u.invitationPending?'Reissue credentials':'Reset password'
   show(wording,who()+help('Previous credentials will stop working. The employee must complete setup before accessing the dashboard.')+methods(u.activationMethod||(u.email?'email':'temporary'),!!u.email)+'<label>Reason<input name="reason" maxlength="160"></label>'+check('I have verified this employee’s identity.'),button('access','Cancel')+primary('issue',wording))
  }
  function methods(method,emailAllowed=true){
   const choices=[
    ['temporary','Temporary password','No email required'],
    ['email','Email activation',emailAllowed?'Send a password setup link':'Add an email to the employee profile first']
   ]
   const options=choices.map(([value,label,hint])=>`
    <label>
     <input type="radio" name="method" value="${value}" ${value===method?'checked':''} ${value==='email'&&!emailAllowed?'disabled':''}>
     ${icon(value)}<span>${label}<small>${hint}</small></span>
    </label>`).join('')
   return '<fieldset class="st-methods"><legend>Account activation</legend>'+options+'</fieldset>'
  }
  function current(){
   require(can('activate')&&u.invitationPending&&u.expiresAt>Date.now()&&localStorage.getItem(TDC.key)===snapshot,'Activation expired or replaced. Close and reopen this profile.')
  }
  function login(){
   current()
   if(handoff())show('Email preview',pair('To',u.email)+'<div class="st-ticket"><b>Activate your TDC account</b><p>Hello '+esc(u.name)+',</p><p>Your '+esc(u.role)+' account at '+esc(s.school)+' is ready. Create your password to continue.</p>'+primary('setup','Activate My Account')+'</div>'+help('Simulated email · No message was sent.'),button('access','Back'))
   else show('Welcome to TDC',help('Staff sign-in preview · Use fictional credentials only.')+'<div class="st-ticket"><label>Username<input name="username" autocomplete="off"></label><label>Temporary password<input type="password" name="temporary" autocomplete="new-password"></label>'+button('fill','Fill sample credentials')+'</div>',button('access','Back')+primary('setup','Sign In'))
  }
  function setup(){
   current()
   if(!handoff())require($('[name=username]').value===loginId(u)&&$('[name=temporary]').value===demoPass(u),'Check your sample username and temporary password.')
   show('Set your password',who()+help('Use fictional data only. No passwords are saved.')+'<div class="st-ticket"><label>New password<input autocomplete="new-password" type="password" name="new"></label><label>Confirm new password<input autocomplete="new-password" type="password" name="repeat"></label><small>At least 15 characters · Must differ from the temporary password</small>'+button('sample','Use a sample password')+'</div>',button('access','Cancel')+primary('finish','Activate Account'))
  }
  function finish(){
   current()
   const candidate=$('[name=new]').value
   require(candidate.trim().length>=15&&candidate!==demoPass(u),'Use a different sample password of at least 15 characters.')
   require(candidate===$('[name=repeat]').value,'Passwords must match.')
   commit('activate',{firstLogin:true})
   show('Account activated',who()+pair('Username',loginId(u))+help('First login complete. The activation credential has expired. Opening the dashboard switches the demo to this staff member.'),button('close','Done')+primary('open','Open '+(u.role===manager?'Canteen Manager':'Kitchen Dashboard')))
  }
  function editor(){
   const edit=!!u
   if(edit&&!can('edit'))return access()
   const roleDefault=u?.role||(can('create',{role:kitchen})?kitchen:manager)
   let photo=u?.photo||'',busy=false
   const input=(text,n,type='text')=>'<label><span data-label="'+n+'">'+text+'</span><input type="'+type+'" name="'+n+'" maxlength="'+(n==='email'?254:70)+'" value="'+esc(u?.[n])+'"></label>'
   const availableRoles=roles.filter(r=>edit
    ? r===u.role||role===school&&!u.invitationPending
    : can('create',{role:r})||can('request',{role:r}))
   const cards=availableRoles.map(r=>{
    const hint=r===kitchen?'Preparation and distribution':
     !edit&&!can('create',{role:r})?'Request school approval':'Canteen management and supervision'
    return `<label>
     <input type="radio" name="role" value="${r}" ${roleDefault===r?'checked':''}>
     ${icon(r===manager?'manager':'kitchen')}<span>${r}<small>${hint}</small></span>
    </label>`
   }).join('')
   const details=`
    <div class="st-tabs">${button('details','Staff Details')}${button('rights','Role & Access')}</div>
    <form id="st-form" novalidate>
     <section id="st-info">
      <div class="st-photo">
       <span></span>
       <div class="st-upload">
        <strong>Profile photo</strong><small>Optional</small>
        <input type="file" accept="image/jpeg,image/png,image/webp" hidden aria-label="Profile photo">
        ${button('upload',icon('photo')+'Choose photo')} ${button('remove','Remove','st-danger')}
       </div>
       <div class="st-code"><small>Employee ID</small><strong></strong><small></small></div>
      </div>
      ${input('Full name *','name')}
      <div class="st-facts">${input('Email','email','email')}${input('Phone (optional)','phone','tel')}</div>
      <fieldset><legend>Assign role *</legend>${cards}</fieldset>
      ${edit?'':methods(roleDefault===manager?'email':'temporary')}
      ${edit?input('Reason for change *','reason'):''}
     </section>
     <section id="st-access" hidden>
      <div id="st-summary"></div>
      ${check('I confirm this staff assignment against school records.')}
     </section>
    </form>`
   show(edit?'Edit Staff Member':'Add Staff Member',details,button('prev','Cancel')+primary('proceed','Continue'))
   $('.st-heading').after($('.st-tabs'))
   const f=$('#st-form'),file=f.querySelector('[type=file]'),proceed=$('[data-team=proceed]')
   f.elements.name.required=true
   if(edit)f.elements.reason.required=true
   const info=()=>Object.fromEntries(new FormData(f))
   const request=()=>!edit&&!can('create',{role:info().role})
   function tab(right){
    $('#st-info').hidden=right;$('#st-access').hidden=!right
    $('[data-team=prev]').textContent=right?'Back':'Cancel'
    $('[data-team=details]').setAttribute('aria-pressed',!right)
    $('[data-team=rights]').setAttribute('aria-pressed',right)
    const v=info()
    if(right){
     const activation=edit?'Current account':v.method==='email'?'Email activation':'Temporary password'
     $('#st-summary').innerHTML='<div class="st-preview"><div><strong>'+esc(clean(v.name)||'Staff member')+'</strong><small>Employee ID · '+esc($('.st-code strong').textContent)+'</small></div><div><b>'+activation+'</b><small>'+esc(clean(v.email)||clean(v.phone))+'</small></div></div>'+
      displayAccess(s,v)+(request()?help('The school must approve this request before any account can be created.'):'')+(edit&&v.role!==u.role?help('Changing roles replaces the employee’s access upon saving.'):'')
    }
    proceed.textContent=!right?'Continue':edit?'Save changes':request()?'Request Manager':'Create Account'
    $('.st-body').scrollTop=0
    proceed.disabled=busy||right&&!f.elements.authorized.checked
   }
   function labels(){
    const required=info().method==='email'||edit&&u.invitationPending&&handoff()
    $('[data-label=email]').textContent=required?'Email *':'Email (optional)'
    f.elements.email.required=required
    $('.st-code strong').textContent=request()?'Pending approval':u?.code||allocate(s)
    $('.st-code small:last-child').textContent=edit||request()?'':'Auto-generated'
    $('.st-photo>span').innerHTML=avatar({name:f.elements.name.value,photo})
    $('[data-team=remove]').hidden=!photo
   }
   let changed=false
   const cancelEdit=()=>{
    if(!changed||!$('#st-form'))return modal.close()
    const warning=$('.st-discard')
    warning.hidden=false
    warning.querySelector('button').focus()
   }
   $('.st-controls').insertAdjacentHTML('beforebegin','<div class="st-discard" hidden>Discard unsaved changes? '+button('keep','Keep editing')+button('discard','Discard','st-danger')+'</div>')
   modal.oncancel=e=>{if($('#st-form')){e.preventDefault();cancelEdit()}}
   $('.st-close').onclick=e=>{e.stopPropagation();cancelEdit()}
   $('[data-team=keep]').onclick=()=>{$('.st-discard').hidden=true;$('.st-close').focus()}
   $('[data-team=discard]').onclick=()=>modal.close()
   f.oninput=e=>{changed=true;if(e.target.name!=='authorized')f.elements.authorized.checked=false}
   f.onchange=e=>{
    if(e.target.name==='role'&&!edit)f.elements.method.value=info().role===manager?'email':'temporary'
    if(e.target.name==='authorized')proceed.disabled=busy||!e.target.checked
    labels()
   }
   $('[data-team=upload]').onclick=()=>file.click()
   $('[data-team=remove]').onclick=()=>{changed=true;photo='';f.elements.authorized.checked=false;labels()}
   file.onchange=async()=>{
    if(!file.files[0])return
    busy=true;proceed.disabled=true
    try{photo=await thumbnail(file.files[0]);labels()}catch(e){error(e)}
    finally{busy=false;file.value='';proceed.disabled=$('#st-info').hidden&&!f.elements.authorized.checked}
   }
   $('[data-team=details]').onclick=()=>tab(false)
   $('[data-team=rights]').onclick=()=>tab(true)
   $('[data-team=prev]').onclick=()=>$('#st-info').hidden?tab(false):cancelEdit()
   f.onsubmit=e=>{e.preventDefault();proceed.click()}
   proceed.onclick=()=>{
    try{
     const v=info()
     validate(s,{...v,name:clean(v.name),phone:clean(v.phone),email:key(v.email)},u)
     require(v.method!=='email'||v.email.trim(),'Enter the employee email address.')
     require(!edit||clean(v.reason),'Enter a reason for the staff change.')
     if(!$('#st-info').hidden)return tab(true)
     require(v.authorized,'Confirm authorization before proceeding.')
     const req=request()
     commit(edit?'edit':req?'request':'create',{...v,photo})
     if(req||edit)show(req?'Request submitted':'Staff profile saved',req?help('Pending school approval. No staff account has been created yet.'):who(),primary('close','Done'))
     else access(true)
    }catch(e){tab(false);error(e)}
   }
   labels();tab(false)
  }
  modal.onclick=e=>{
   const cmd=e.target.closest('[data-team]')?.dataset.team
   if(!cmd)return
   try{
    if(cmd==='close')modal.close()
    if(cmd==='access')access()
    if(cmd==='reset')credentials()
    if(cmd==='issue'){
     require($('[name=authorized]').checked&&$('[name=reason]').value.trim(),'Verify the employee and enter the reason.')
     commit(u.invitationPending?'resend':'reset',{method:$('[name=method]:checked').value,reason:$('[name=reason]').value.trim()})
     access(true)
    }
    if(cmd==='reveal'){$('#temp').textContent=$('#temp').textContent===demoPass(u)?'••••••••••':demoPass(u);e.target.textContent=$('#temp').textContent===demoPass(u)?'Hide sample':'Show sample'}
    if(cmd==='copy')navigator.clipboard?.writeText(loginId(u)+' / '+demoPass(u)).then(()=>e.target.textContent='Copied').catch(()=>error(Error('Clipboard unavailable. Use Show sample.')))
    if(cmd==='login')login()
    if(cmd==='fill'){$('[name=username]').value=loginId(u);$('[name=temporary]').value=demoPass(u)}
    if(cmd==='setup')setup()
    if(cmd==='sample'){$('[name=new]').value=$('[name=repeat]').value='Demo only example password'}
    if(cmd==='finish')finish()
    if(cmd==='open'){
      require(localStorage.getItem(TDC.key)===snapshot,'Records changed. Reload to continue.')
      sessionStorage['ops6:'+u.role]=u.code
      location.assign(u.role===manager?'canteenmanagerdashboard.html#Dashboard':'kitchendashboard.html')
    }
   }catch(e){error(e)}
  }
  if(kind==='access')access()
  else editor()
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
  ;(s.directoryEvents??=[]).push({actor:actor.code,role:actor.role,at:s.day+' '+s.time,school:s.school,code:u.code,action:event})
  ;(s.staffActivity??=[]).push({at:s.day+' '+s.time,school:s.school,by:actor.code,actor:actor.name,code:u.code,name:u.name,event,role:u.role})
 }
 function change(s,by,action,data){
  const actor=s.staff.find(x=>x.code===by)
  const u=['create','request'].includes(action)?{role:data.role}:s.staff.find(x=>x.code===data.code)
  require(permits(actor,action,u,s),'This action requires an authorized account.')
  const from=status(u)
  let event
  if(['create','request','edit'].includes(action)){
   const info={name:clean(data.name),email:key(data.email??u.email),phone:clean(data.phone??u.phone)}
   validate(s,info,u)
   require(data.method!=='email'||info.email,'Enter an email for activation.')
   if(action==='request'){
    const r={...info,role:manager,id:'M'+Date.now(),at:s.day+' '+s.time,school:s.school,canteen:s.canteen,activationMethod:data.method,photo:data.photo,requestedBy:by,reason:'Manager access requested by '+actor.name}
    ;(s.managerRequests??=[]).push(r)
    record(s,actor,{...r,code:r.id},'Sent for school approval')
    return r
   }
   if(action==='create'){
    require(roles.includes(u.role),'Choose a valid role.')
    Object.assign(u,{code:allocate(s),school:s.school,canteen:s.canteen,invitedBy:by,...info})
    issue(u,data.method||'temporary')
    s.staff.push(u)
    event='Account created · '+u.activationMethod
   }else{
    require(roles.includes(u.role)&&clean(data.reason),'Enter a reason for the staff change.')
    if(u.invitationPending&&u.activationMethod==='email')require(info.email===u.email,'Reissue temporary credentials before changing a pending activation email.')
    if(data.role&&data.role!==u.role){
     require(actor.role===school&&roles.includes(data.role)&&!u.invitationPending,'Only the school can change an activated staff role.')
     event=u.role+' changed to '+data.role
     u.role=data.role
    }else event='Profile updated'
    event+=' · '+clean(data.reason)
    Object.assign(u,info)
   }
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
  }else if(action==='activate'){
   require(from===pending&&data.firstLogin&&u.expiresAt>Date.now(),'Complete activation through the staff profile.')
   u.invitationPending=false;u.disabled=false;u.expiresAt=null
   event='First login completed by '+u.name+' · activation used'
  }else if(action==='reset'||action==='resend'){
   require((action==='reset'?from===active:from===pending)&&clean(data.reason),'Check staff status and reason.')
   issue(u,data.method)
   event=(action==='reset'?'Access reset':'Activation reissued')+' · '+data.method+' · '+clean(data.reason)
  }else throw new Error('Unknown staff action.')
  record(s,actor,u,event)
  return u
 }
 function schoolChange(s,action,data){
  const actor=schoolActor(s)
  if(action!=='decide')return change(s,actor?.code,action,data)
  const request=s.managerRequests.find(r=>r.id===data.id&&!r.decision)
  require(request&&scoped(s,request)&&['Approve','Decline'].includes(data.option)&&permits(actor,'decide',{legacy:true},s),'This request is no longer available.')
  let u={name:clean(request.name),role:manager,code:''}
  if(data.option==='Approve'){
   validate(s,{...u,email:key(request.email)},null,request)
   Object.assign(u,{code:allocate(s),school:s.school,canteen:s.canteen,email:key(request.email)})
   issue(u,request.activationMethod||(u.email?'email':'temporary'))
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
  temporary:'M13 7a5 5 0 1 1 4 5l-2 2h-3v3H9v3H3v-4l10-9ZM18 7h.01',
  email:'M3 5h18v14H3zM3 6l9 7 9-7',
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
 function mount({root,s,actor,commit,modal,refresh}){
  const list=[...s.staff.filter(u=>roles.includes(u.role)&&scoped(s,u)&&!u.archived),...legacy(s).filter(v=>scoped(s,v))]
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
  const can=(a,u)=>permits(actor,a,u,s)
  const assignment='<div class="st-assignment">'+icon('building')+'<div><b>'+esc(s.school)+'</b><small>'+esc(s.canteen||'School canteen')+'</small></div></div>'
  function profile(u){
   selected=u
   const identity='<div class="st-identity">'+avatar(u)+'<div><h3>'+esc(u.name)+'</h3><small>'+esc(u.role)+'</small></div>'+badge(u)+'</div>'
   const details='<div class="st-details">'+pair('Employee ID',u.code)+pair('Phone',u.phone)+pair('Email',u.email)+'</div>'
   let actions='',note=''
   if(u.legacy)note='The school will review this earlier request. No account has been created yet.'
   else{
    if(u.role===manager)note='The school manages this account’s profile and access.'
    if(can('edit',u))actions+=button('edit','Edit profile')
    if(status(u)===pending&&can('activate',u)||status(u)===active&&can('reset',u))actions+=button('access','Activation & access','st-primary')
    if(status(u)===active&&can('disable',u))actions=button('confirm','Deactivate','st-danger')+actions
    if(status(u)===inactive&&can('enable',u))actions+=button('enable','Reactivate','st-primary')
   }
   popup('Staff profile',identity+assignment+(u.legacy?'':details)+(note?'<p class="st-note">'+note+'</p>':''),actions||button('close','Close'))
  }
  function staffDialog(kind,u){
   modal.close()
   staffFlow(kind,u?.code,manager,refresh)
  }
  function activity(){
   const rows=(s.staffActivity||[]).slice().reverse().filter(x=>scoped(s,x)&&list.some(v=>v.code&&v.code===x.code||v.legacy&&v.id===x.code))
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
    case 'add':staffDialog('create');break
    case 'edit':staffDialog('edit',selected);break
    case 'access':staffDialog('access',selected);break
    case 'confirm':popup('Deactivate account?','<p><b>'+esc(selected.name)+'</b> will lose access to the kitchen. Their account and activity history will be kept.</p>',button('back','Cancel')+button('disable','Deactivate account','st-destructive'));break
    case 'enable':save('enable',selected,'Account reactivated');break
    case 'disable':save('disable',selected,'Account deactivated');break
   }
  }
  tools.onclick=root.onclick=handle
 }
 window.TDCStaff=Object.freeze({mount,schoolChange,status,issueApproved:issue,schoolPopup:(kind,code,refresh)=>staffFlow(kind,code,school,refresh)})
})()
