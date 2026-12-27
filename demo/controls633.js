/* The browser owns selection, accessibility, autofill and validation. */
(()=>{
 // A notice never supplies a decision. Keep confirm and prompt flows separate.
 window.tdcNotice635=function(message){
  const dialog=document.createElement('dialog')
  if(!dialog.showModal)return window.alert(message)
  dialog.className='tdcNotice635'
  dialog.setAttribute('role','alertdialog')
  dialog.setAttribute('aria-label','Please note')
  dialog.setAttribute('aria-description',String(message))
  dialog.innerHTML='<h2><svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-9v.3"/></svg>Please note</h2><p></p><button type="button" autofocus>OK</button>'
  dialog.querySelector('p').textContent=String(message)
  dialog.querySelector('button').onclick=()=>dialog.close()
  dialog.onclose=()=>dialog.remove()
  document.body.append(dialog)
  dialog.showModal()
  return dialog
 }
 function enhance(el){
  if(el.matches('input[type=search],input[placeholder*="search" i],input[placeholder*="scan" i],input#term')&&!el.hasAttribute('autocomplete'))el.autocomplete='off'
  if(!el.matches('input[type=date]')||el.closest('.dateBox633')||el.hidden)return
  const wrap=document.createElement('span'),btn=document.createElement('button')
  wrap.className='dateBox633';btn.type='button';btn.className='pick633';btn.ariaLabel='Choose date'
  btn.innerHTML='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 2v6m10-6v6M3 11h18"/></svg>'
  el.before(wrap);wrap.append(el,btn);el.classList.add('date633')
  btn.onclick=()=>{if(!el.readOnly&&!el.disabled)calendar(el,btn)}
 }
 function calendar(input,trigger){
  const dialog=document.createElement('dialog'),fmt=d=>d.toISOString().slice(0,10)
  const initial=input.value||input.min||new Date().toLocaleDateString('sv-SE')
  let month=new Date(initial.slice(0,7)+'-01T00:00:00Z')
  dialog.className='calendar633';dialog.ariaLabel='Choose a date'
  document.body.append(dialog)
  dialog.onclose=()=>{dialog.remove();trigger.focus({preventScroll:true})}
  function choose(v){
   dialog.close();input.value=v
   for(const name of ['input','change'])input.dispatchEvent(new Event(name,{bubbles:true}))
  }
  function paint(){
   dialog.innerHTML='<div><button type="button" aria-label="Previous month">‹</button><strong aria-live="polite"></strong><button type="button" aria-label="Next month">›</button></div><div class="dates633"></div><div><button class="text633">Clear</button><button class="text633">Cancel</button></div>'
   dialog.querySelector('strong').textContent=month.toLocaleDateString('en-GB',{month:'long',year:'numeric',timeZone:'UTC'})
   const [prev,next,clear,cancel]=dialog.querySelectorAll('button')
   for(const [btn,n] of [[prev,-1],[next,1]])btn.onclick=()=>{month.setUTCMonth(month.getUTCMonth()+n);paint();dialog.querySelectorAll('button')[n<0?0:1].focus()}
   clear.disabled=input.required;clear.onclick=()=>choose('');cancel.onclick=()=>dialog.close()
   const grid=dialog.querySelector('.dates633')
   for(const label of ['Mo','Tu','We','Th','Fr','Sa','Su'])grid.append(Object.assign(document.createElement('small'),{textContent:label}))
   for(let d=new Date(month);d.getUTCMonth()===month.getUTCMonth();d.setUTCDate(d.getUTCDate()+1)){
    const b=document.createElement('button'),v=fmt(d)
    if(d.getUTCDate()===1)b.style.gridColumn=(d.getUTCDay()+6)%7+1
    b.textContent=d.getUTCDate();b.ariaLabel=v;b.setAttribute('aria-pressed',v===input.value)
    b.disabled=!!(input.min&&v<input.min||input.max&&v>input.max);b.onclick=()=>choose(v);grid.append(b)
   }
  }
  paint();dialog.showModal()
  dialog.querySelector('[aria-pressed=true],.dates633 button:not(:disabled)')?.focus()
 }
 function observe(root){
  root.querySelectorAll('input').forEach(enhance)
  new MutationObserver(ms=>ms.forEach(m=>m.addedNodes.forEach(n=>{
   if(n.nodeType!==1||!n.isConnected)return
   if(n.matches('input'))enhance(n);else n.querySelectorAll('input').forEach(enhance)
  }))).observe(root,{childList:true,subtree:true})
 }
 window.tdcControls633=observe;observe(document)
})()
