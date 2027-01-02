/* B1-05/06/08/09. Staff ordering uses shared demo state and Rules641 for every decision. */
(() => {
'use strict'
const css = new URL('stafforders641.css?v=652', document.currentScript.src).href
const money = n => 'AED ' + (n / 100).toFixed(2)
const esc = value => String(value ?? '').replace(/[&<>"']/g, c =>
  ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c])
const day = iso => new Date(iso + 'T12:00:00Z').toLocaleDateString('en-GB',
  {weekday:'short',day:'numeric',month:'short',timeZone:'UTC'})
const read = () => window.TDCAdmin ? TDCAdmin.read() : JSON.parse(localStorage.getItem(TDC.key))
const params = new URLSearchParams(location.search)
const page = location.pathname.split('/').pop()
const role = page.startsWith('adminpanel') ? 'TDC Super Admin' : page.startsWith('school') ? 'School Manager'
  : page.startsWith('canteenmanager') || params.get('manager') === '1' ? 'Canteen Manager'
  : page.startsWith('kitchen') ? 'Kitchen Staff' : null
const session = 'ops6:' + role
const notice = 'T641:success:' + role
const icons = {
  add:'M4 5h16v16H4zM9 5V3h6v2M8 13h8m-4-4v8',
  cancel:'M4 5h16v16H4zM9 5V3h6v2M9 10l6 6m0-6-6 6',
  close:'M6 6l12 12M6 18L18 6', find:'M21 21l-5-5M18 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0',
  next:'M9 6l6 6-6 6', done:'M4 12l5 5L20 6'
}
const icon = name => '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+icons[name]+'"/></svg>'
let busy = false

function surface(ready) {
  const host = document.createElement('div')
  const root = host.attachShadow({mode:'open'})
  const link = document.createElement('link')
  link.rel='stylesheet'
  link.href=css
  link.onload=()=>ready(root,host)
  link.onerror=()=>{
    busy=false
    host.remove()
    window.tdcNotice635?.('Staff order controls did not load. Please try again.')
  }
  root.append(link)
  document.body.append(host)
}

function openOrders(orderIds) {
  if (busy || !role) return
  busy=true
  const focus = document.activeElement
  const ids = orderIds ? [...new Set(orderIds)] : null
  const code = sessionStorage[session]
  surface((root,host)=>{
    const dialog = document.createElement('dialog')
    dialog.setAttribute('aria-labelledby','title')
    root.append(dialog)
    const $ = sel => dialog.querySelector(sel)
    const prevOverflow = document.documentElement.style.overflow
    document.documentElement.style.overflow='hidden'
    dialog.onclose=()=>{
      document.documentElement.style.overflow=prevOverflow
      busy=false
      host.remove()
      if(focus?.isConnected) focus.focus({preventScroll:true})
    }
    let s, actor, saving=false
    function frame(title,subtitle,content,action,back=false) {
      dialog.classList.toggle('review',title==='Review order')
      dialog.innerHTML=`
        <header><span class="badge">${icon(ids?'cancel':'add')}</span>
        <div><h2 id="title" tabindex="-1">${esc(title)}</h2><small>${esc(subtitle)}</small></div>
        <button class="close" aria-label="Close">${icon('close')}</button></header>
        <section>${content}</section><div role="alert" hidden></div>
        <footer><button id="back">${back?'Back':ids?'Keep orders':'Cancel'}</button>
        ${action?`<button id="go" class="${ids?'danger':'gold'}">${esc(action)}</button>`:''}</footer>`
      $('.close').onclick=()=>dialog.close()
      $('#back').onclick=back||(()=>dialog.close())
      if(!dialog.open)dialog.showModal()
      $('#title').focus()
    }
    function fail(e) {
      const box=$('[role=alert]')
      box.textContent=e.message
      box.hidden=false
    }
    function fresh() {
      const latest=read()
      if(!latest || latest.school!==actor.school || sessionStorage[session]!==code)
        throw Error('Your account or school changed. Close this window and refresh the page.')
      return latest
    }
    async function commit(change,success,recover) {
      if(saving)return
      saving=true
      $('#go').disabled=true
      dialog.oncancel=e=>e.preventDefault()
      $('#back').disabled=$('.close').disabled=true
      const submit=()=>{
        const next=change(fresh())
        const message=success(next)
        if(window.TDCAdmin)TDCAdmin.write(next)
        else localStorage.setItem(TDC.key,JSON.stringify(next))
        return message
      }
      let message
      try {
        message=navigator.locks ? await navigator.locks.request(TDC.key,submit) : submit()
      } catch(e) {
        saving=false
        dialog.oncancel=null
        $('#back').disabled=$('.close').disabled=$('#go').disabled=false
        recover(e)
        return
      }
      try { sessionStorage[notice]=message } catch {}
      window.dispatchEvent(new Event('T641saved'))
      if(window.TDCAdmin||window.schoolNav||window.tdcWorkspace){
        delete sessionStorage[notice]
        dialog.close()
        window.schoolNav?.refresh()
        toast(message)
      }else (window.tdcWorkspace?.nav||location).reload()
    }

    /** @param {string} reason Retain staff input if the preview has changed. */
    function cancellation(reason='',changed=false) {
      const preview=Rules641.preview(s,actor,ids)
      const {eligible,skipped,total,signature}=preview
      const count=eligible.length
      const rows=eligible.map(o=>{
        const c=s.students[o.child]
        const info=o.method==='cash'?'Cash review':o.status==='Reserved'?'Release hold':'TDC refund review'
        return `<div class="line"><div><strong>#${esc(o.id)} · ${esc(c.name)}</strong>
          <small>${day(o.day)} · Break ${o.b+1} · ${esc(Ops.stage(s,o))}</small></div>
          <div class="right"><strong>${money(o.total)}</strong><small>${info}</small></div></div>`
      }).join('')
      const excluded=skipped.map(x=>`<div class="line"><strong>#${esc(x.id)}</strong><small class="right">${esc(x.reason)}</small></div>`).join('')
      frame(ids.length===1?'Cancel order':'Cancel selected orders',
        actor.school+' · '+ids.length+' selected',`
        <div class="summary"><div><strong>${count} eligible · ${skipped.length} skipped</strong>
          <small>Value of eligible orders</small></div><b>${money(total)}</b></div>
        ${count?`<h3>Orders to cancel</h3><div class="list">${rows}</div>`:''}
        ${skipped.length?`<h3>Skipped · no changes</h3><div class="list">${excluded}</div>`:''}
        ${count?`<label for="reasonType">Reason for cancellation</label>
          <select id="reasonType" aria-label="Cancellation reason"><option value="">Choose reason</option><option>Supplier shortage</option><option>Meal unavailable</option><option>School closure</option><option>Duplicate order</option><option>Other</option></select><textarea id="reason" rows="2" maxlength="300" placeholder="Explain why these meals cannot be served"></textarea>
          <p>These orders will leave the kitchen queue. Holds are released. Paid orders go to TDC for review. Cash requires manual review. No refund is issued here.</p>`:''}`,
        count?'Confirm cancellation':'')
      if(!count)return
      $('#reason').value=reason
      const noteLabel=document.createElement('label')
      noteLabel.htmlFor='reason';$('#reason').before(noteLabel)
      const updateNote=()=>{const required=$('#reasonType').value==='Other';noteLabel.textContent=required?'Specify reason *':'Additional notes (optional)';$('#reason').required=required}
      $('#reasonType').onchange=updateNote;updateNote()
      $('#go').onclick=()=>{
        const kind=$('#reasonType').value,note=$('#reason').value.trim()
        if(kind==='Other'&&!note){fail(Error('Explain the reason for cancellation.'));return}
        const text=[kind,note].filter(Boolean).join(' · ')
        if(!text){fail(Error('Enter a reason before confirming.'));$('#reason').focus();return}
        commit(latest=>Rules641.cancel(latest,actor,ids,text,signature),
          ()=>count===1?'Order cancelled':count+' orders cancelled',
          e=>{
            try {
              s=fresh()
              if(Rules641.preview(s,actor,ids).signature!==signature)return cancellation(text,true)
            } catch { $('#go').disabled=true }
            fail(e)
          })
      }
      if(changed) fail(Error('The selected orders changed. Review the updated list before confirming.'))
    }

    const draft={child:null,b:0,lines:[],method:'wallet',authorization:'',reason:'',
      token:crypto.randomUUID?.() || Date.now()+'-'+Math.random()}
    function identity(c) {
      return `<div><strong>${esc(c.name)}</strong><small>Class ${esc(c.room)} · ID ${esc(c.code)}</small></div>`
    }
    function compose() {
      const current=s.students[draft.child]
      frame('Add order',day(draft.day)+' · '+actor.school,`
        ${current?`<div class="summary">${identity(current)}<button id="change">Change student</button></div>`
        :`<label for="student">Find student</label>
        <div class="search">${icon('find')}<input id="student" type="search" placeholder="Name, student ID or class" autocomplete="off"></div>
        <div id="students" class="list"></div>`}
        ${current?`<h3>Service break</h3><div class="choices">
          ${s.breaks.map((b,i)=>`<button data-break="${i}" ${Ops.open(s,s.day,i)?'':'disabled'} aria-pressed="${draft.b===i}">Break ${i+1} · ${esc(b.service)}</button>`).join('')}
        </div><label for="meal">Meals</label>
        <div class="search">${icon('find')}<input id="meal" type="search" placeholder="Search meals"></div>
        <div class="list" id="meals"></div><h3>Payment method</h3>${choices()}`:''}`,current?'Review order':'')
      if(!current) {
        const input=$('#student')
        const find=()=>{
          const q=input.value.trim().toLowerCase()
          const matches=s.students.map((c,i)=>({c,i})).filter(({c})=>!c.disabled&&Rules641.inScope(s,c)&&
            [c.name,c.code,c.room].some(x=>String(x).toLowerCase().includes(q)))
          $('#students').innerHTML=matches.slice(0,12).map(({c,i})=>
            `<button class="line" data-child="${i}">${identity(c)}${icon('next')}</button>`).join('')+
            (matches.length>12?'<p>Showing 12 students. Type to narrow the list.</p>':matches.length?'':'<p>No matching students.</p>')
        }
        input.oninput=find
        find()
        $('#students').onclick=e=>{
          const row=e.target.closest('[data-child]')
          if(!row)return
          draft.child=Number(row.dataset.child)
          compose()
        }
        input.focus()
        return
      }
      $('#change').onclick=()=>{
        Object.assign(draft,{child:null,lines:[],authorization:'',verified:false,reason:''})
        compose()
      }
      const left=i=>Ops.left(s,draft.day,draft.b,i)
      const meals=()=>{
        const q=$('#meal').value.trim().toLowerCase()
        $('#meals').innerHTML=s.menu.map((meal,i)=>{
          if(!Rules641.inScope(s,meal)||!meal.name.toLowerCase().includes(q))return ''
          const qty=draft.lines.find(l=>l.i===i&&l.b===draft.b)?.q||0
          const available=left(i)
          const blocked=Ops.blocked(s,draft.child,i)
          const status=blocked?'Blocked':available>0?available+' left':'Unavailable'
          return `<div class="line"><div><strong>${esc(meal.name)}</strong><small>${money(meal.price)} · ${status}</small></div>
            <div class="stepper">${qty?`<button data-minus="${i}" aria-label="Remove one ${esc(meal.name)}">−</button><b>${qty}</b>`:''}
            <button data-plus="${i}" ${blocked||qty>=available?'disabled':''} aria-label="Add one ${esc(meal.name)}">+</button></div></div>`
        }).join('')||'<p>No matching meals.</p>'
        const count=draft.lines.reduce((n,l)=>n+l.q,0)
        for(const button of dialog.querySelectorAll('[data-break]')){
          const b=Number(button.dataset.break)
          const portions=draft.lines.filter(l=>l.b===b).reduce((sum,l)=>sum+l.q,0)
          button.textContent='Break '+(b+1)+' · '+s.breaks[b].service+(portions?' ('+portions+')':'')
        }
        $('#go').disabled=!count
        $('#go').textContent=count?'Review order ('+count+')':'Review order'
      }
      $('[data-method]').parentElement.onclick=e=>{
        if(!e.target.dataset.method)return
        draft.method=e.target.dataset.method
        for(const el of e.currentTarget.children)el.setAttribute('aria-pressed',String(el===e.target))
        $('[role=alert]').hidden=true
      }
      $('.choices').onclick=e=>{
        const btn=e.target.closest('[data-break]')
        if(!btn)return
        draft.b=Number(btn.dataset.break)
        for(const el of $('.choices').children)el.setAttribute('aria-pressed',String(el===btn))
        meals()
        $('[role=alert]').hidden=true
      }
      $('#meals').onclick=e=>{
        const btn=e.target.closest('button')
        if(!btn)return
        const i=Number(btn.dataset.plus??btn.dataset.minus)
        let line=draft.lines.find(l=>l.i===i&&l.b===draft.b)
        if(!line){line={i,q:0,b:draft.b};draft.lines.push(line)}
        line.q+=btn.hasAttribute('data-plus')?1:-1
        draft.lines=draft.lines.filter(l=>l.q>0)
        meals()
        const target=$('[data-'+(btn.hasAttribute('data-minus')&&line.q?'minus':'plus')+'="'+i+'"]')
        if(target&&!target.disabled)target.focus({preventScroll:true})
        $('[role=alert]').hidden=true
      }
      $('#meal').oninput=meals
      meals()
      $('#go').onclick=()=>{
        try { s=fresh(); review() } catch(e){fail(e)}
      }
    }
    function breakSummary(group){
      const portions=group.lines.reduce((sum,line)=>sum+line.q,0)
      const rows=group.lines.map(line=>
        '<div class="line"><span>'+line.q+' × '+esc(line.name)+'</span><b>'+money(line.q*line.price)+'</b></div>'
      ).join('')
      return '<div class="breakSummary" data-group="'+group.b+'">'+
        '<div class="line breakTitle"><strong>Break '+(group.b+1)+'</strong><small>'+portions+(portions===1?' meal':' meals')+'</small></div>'+
        rows+'<div class="line fee"><span>Service fee</span><span>'+money(group.fee)+'</span></div></div>'
    }
    function review(){
      const quote=Rules641.quote(s,actor,draft)
      const cash=draft.method==='cash'
      const c=s.students[draft.child]
      const breaks=quote.groups.length===1?'Break '+(quote.groups[0].b+1):quote.groups.length+' breaks'
      frame('Review order',day(draft.day)+' · '+breaks,
        '<div class="summary">'+identity(c)+'<strong>'+money(quote.total)+'</strong></div>'+
        quote.groups.map(breakSummary).join('')+
        '<div class="line orderTotal"><strong>Order total</strong><b>'+money(quote.total)+'</b></div>'+
        '<h3>Payment method</h3>'+choices()+
        '<p>'+(cash?'Record the cash received. The wallet balance stays the same.':'Available balance '+money(TDC.available(s,draft.child))+' · The parent will be notified.')+'</p>'+
        '<label for="verify">Confirm student ID</label><input id="verify" autocomplete="off" value="'+esc(draft.authorization)+'">'+
        '<label class="confirm"><input type="checkbox" id="authorized">'+(cash?'I received '+money(quote.total)+' in cash.':'I verified authorization to debit '+money(quote.total)+' from this wallet.')+'</label>'+
        '<small>Demo only · Recorded by '+esc(actor.name)+' · '+esc(actor.code)+'</small>',
        cash?'Record cash order':'Confirm wallet order',compose)
      $('#verify').oninput=e=>draft.authorization=e.target.value
      $('.choices').onclick=e=>{
        const method=e.target.closest('button')?.dataset.method
        if(!method||method===draft.method)return
        const last=draft.method
        draft.method=method
        try{review()}catch(error){draft.method=last;fail(error)}
      }
      $('#go').onclick=()=>{
        draft.verified=$('#authorized').checked
        commit(latest=>Rules641.create(latest,actor,draft,quote.signature),
          next=>'Order '+next.orders.slice(-quote.groups.length).map(o=>'#'+o.id).join(', ')+' added · '+money(quote.total),fail)
      }
    }
    function choices(){
      return '<div class="choices">'+['wallet','cash'].filter(m=>Rules641.paymentAllowed(s,actor,m)).map(m=>'<button data-method="'+m+'" aria-pressed="'+(m===draft.method)+'">'+(m==='cash'?'Cash':'Wallet')+'</button>').join('')+'</div>'
    }
    try {
      s=read()
      actor={role,code,school:s.school,name:window.TDCAdmin?'TDC Super Admin':s.staff.find(x=>x.code===code)?.name}
      if(ids)return cancellation()
      if(!Rules641.can(s,actor,'add'))throw Error('Order creation is unavailable for this account.')
      draft.method=['wallet','cash'].find(m=>Rules641.paymentAllowed(s,actor,m))||'wallet'
      draft.day=s.day
      draft.b=s.breaks.findIndex((_,b)=>Ops.open(s,s.day,b))
      if(draft.b<0)throw Error('Ordering has closed for today.')
      compose()
    }catch(e){frame('Order unavailable',role,'<p>'+esc(e.message)+'</p>','')}
  })
}
window.T641UI=Object.freeze({add:()=>openOrders(),cancel:ids=>openOrders(ids)})
if(role&&sessionStorage[notice]){
 const msg=sessionStorage[notice];delete sessionStorage[notice]
 toast(msg)
}
function toast(msg){
 surface((root,host)=>{
   root.innerHTML+='<div class="toast" role="status">'+esc(msg)+'</div>'
   setTimeout(()=>host.remove(),4500)
 })
}
})()
