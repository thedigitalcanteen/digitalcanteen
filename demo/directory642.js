// School-scoped fictional directory. Preserve array indices used by order and family records.
window.directory642=function(host){
'use strict'
const E=v=>String(v??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';')
const read=()=>localStorage.getItem(TDC.key)
let snapshot=read(),s=JSON.parse(snapshot)
const actor=sessionStorage['ops6:School Manager'],school=s.school,inside=x=>Rules641.inScope(s,x)
const manager=()=>s.staff.find(x=>inside(x)&&x.code===actor&&x.role==='School Manager'&&!x.disabled&&!x.archived&&!x.invitationPending)
if(!manager())return
if(!document.getElementById('familyStyles')){
 const css=document.createElement('link')
 css.id='familyStyles'
 css.rel='stylesheet'
 css.href='directory-family.css'
 document.head.append(css)
}
// Add fictional unlinked students once for the existing demo, preserving all previous links.
if(!s.familyExamples643&&s.students[0]?.code==='10401'&&s.classes.length>=3){
 for(const [n,name] of ['Daniel Wilson','Sarah Ahmed','Adam Hassan'].entries()){
  const code='D1048'+n
  if(![...s.students,...s.parents,...s.staff].some(x=>x.code===code||x.name===name))
   s.students.push({name,code,school,parent:null,room:s.classes[n],balance:0})
 }
 s.familyExamples643=true
 snapshot=JSON.stringify(s)
 localStorage.setItem(TDC.key,snapshot)
}
const tabs={students:'Students',parents:'Parents',staff:'Staff',managerRequests:'Approvals'},student='students',parent='parents',staff='staff',req='managerRequests'
let tab=location.hash==='#Approvals'?req:location.hash==='#Staff'?staff:location.hash==='#Parents'?parent:student,page=0,picking=false,selected=new Set(),result=[],dlg,focus
const status=x=>x.archived?'Archived':x.invitationPending?'Pending Activation':x.disabled?'Inactive':'Active'
const label=x=>x.name+' · '+(x.code||x.id||'Request')
const btn=(a,t,c='')=>'<button type="button" class="'+c+'" data-dir="'+a+'">'+t+'</button>'
const printer='<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M6 9V3H18V9M6 17H3V9H21V17H18M6 14H18V21H6Z"/></svg>'
const select=(name,vals,val='',prompt='')=>'<select name="'+name+'" aria-label="'+E(prompt||name)+'">'+(prompt?'<option value="">'+E(prompt)+'</option>':'')+vals.map(v=>{let [k,t]=Array.isArray(v)?v:[v,v];return '<option value="'+E(k)+'" '+(String(k)===String(val)?'selected':'')+'>'+E(t)+'</option>'}).join('')+'</select>'
const field=(name,v='',required=true,type='text')=>'<label>'+E(name)+'<input type="'+type+'" name="'+E(name)+'" maxlength="90" '+(required?'required':'')+' value="'+E(v)+'"></label>'
const check=t=>'<label class="dCheck"><input type="checkbox" required name="confirmed"> '+E(t)+'</label>'
const linkNote='<label>Reason (optional)<input type="text" name="Reason" maxlength="90"></label>'
const verifiedLink='Initial link verified against school records'
const block=(title,text,c='')=>'<section class="dBlock '+c+'"><b>'+E(title)+'</b><div>'+text+'</div></section>'
const row=(title,value)=>'<p class="dRow"><span>'+E(title)+'</span><strong>'+E(value||'—')+'</strong></p>'
const valid=(v,msg)=>{if(!v)throw Error(msg)}
const style=document.getElementById('directoryStyles')||document.createElement('style')
style.id='directoryStyles'
style.textContent=`
.d642 .dFlex,.d642 .dRow,.d642 .dTools,.d642 .dCheck{display:flex;align-items:center;gap:10px;flex-wrap:wrap}
.d642 .dRow,.d642 .dTools{justify-content:space-between}.d642 .dTools{margin:12px 0}.d642 .dSearch{flex:1;min-width:155px}
.d642 .dTabs{overflow:auto}.d642 .dTabs button{white-space:nowrap}.d642 :is(input:not([type=checkbox]),select){font:inherit;background:#fff;color:#35342e;border:1px solid #dddcd5;padding:10px 12px;border-radius:10px;min-height:43px;max-width:100%}
.d642 .dList{border:1px solid #ecebe7;border-radius:13px;overflow:hidden}
.d642 .dLine{display:grid;grid-template-columns:2fr 1.4fr 1fr 64px;gap:12px;align-items:center;padding:13px 16px;border-bottom:1px solid #efeee9;overflow-wrap:anywhere;cursor:pointer;transition:background .24s}
.d642 .dLine:last-child{border:0}.d642 .dLine:hover,.d642 .dLine:focus-within,.d642 .dPicked{background:#fffaeb}
.d642 .dLine.dHeader{background:#f7f7f5;color:#716d61;font-size:13px;cursor:default}
.d642 .dAvatar{display:inline-grid;place-items:center;border-radius:50%;background:#faf1d7;color:#755b1d;width:38px;height:38px;flex:none;font-weight:600}
.d642 .dIdentity{display:flex;align-items:center;gap:10px;min-width:0}.d642 .dIdentity>span:last-child{min-width:0}
.d642 .dTag{font-size:13px;display:inline-block;padding:4px 9px;border-radius:10px;color:#716b5c;background:#f3f3ee}.d642 .dActive{color:#236a50;background:#e8f6ee}
.d642 .dView{border:0;background:transparent;color:#7b5d17;padding:5px}.d642 .dPrint,.d642 button.dPrint{background:#fff8e2;color:#6a4d0c;border:1px solid #dec278}
.d642 input[type=checkbox]{accent-color:#946d15;width:18px;height:18px;flex:none}.d642 .dGrid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px}.d642 label{display:grid;gap:5px;font-size:14px;font-weight:500;min-width:0}.d642 label input,.d642 label select{font-weight:400}
.d642 .dBlock{padding:15px;background:#f7f8f8;border-radius:12px;margin:12px 0;overflow-wrap:anywhere}.d642 .dBlock>div{margin-top:6px}.d642 .dBlock.med{background:#fdf1ed;color:#813b2a}.d642 .dBlock.honey{background:#fcf6df}
.d642 .dRow{font-size:14px;margin:8px 0}.d642 .dRow span{color:#64635b}.d642 .smTitle{margin:0;flex-wrap:nowrap}.d642 .smBody{overflow-wrap:anywhere}.d642 .smFoot{padding:13px}.d642 .smFoot:empty{display:none}
dialog.d642{width:min(620px,95vw)}.d642 .dId{box-sizing:border-box;margin:10px auto;width:min(100%,380px);aspect-ratio:1.59;background:linear-gradient(130deg,#fffaf1,#f9ebbf);border:1px solid #d9bc69;border-radius:14px;display:flex;flex-direction:column;justify-content:space-between;padding:5%;print-color-adjust:exact}.d642 .dId h3{margin:6px 0;font-size:19px}.d642 .dId .dTools img{width:40px!important;height:42px!important;object-fit:contain;flex:none!important}.dId .dTools{flex-wrap:nowrap}.dId .dRow{padding:3px 0}.dId h3{overflow-wrap:anywhere}.d642 .dId.back{background:#302f2d;color:white}.d642 .dId .dRow span{color:inherit}
@media(max-width:700px){.d642>.smTitle>.dFlex{width:100%;display:grid;grid-template-columns:1fr 1fr}.d642>.smTitle>.dFlex .smGold{grid-column:1/-1}.d642 .dLine{grid-template-columns:1fr auto;padding:12px;gap:5px}.d642 .dLine.dHeader{display:none}.d642 .dLine>span:nth-child(2){grid-row:2;font-size:13px;color:#67645d}.d642 .dLine>span:nth-child(3){text-align:right}.d642 .dAvatar{display:none}.d642 .dGrid{grid-template-columns:1fr}.d642 .dTools>*{flex:1 1 auto}.d642 .dTabs{display:grid;grid-template-columns:1fr 1fr}.d642 .dTabs button{padding:8px 4px}}
.d642 .dPhoto{width:54px!important;height:54px!important;border-radius:50%;object-fit:cover;vertical-align:middle;margin-right:12px}
.d642 .dId .dPhoto{width:32px!important;height:32px!important}
.d642 .dLine{padding-block:8px}.d642 .dIdentity small{margin-top:0}.d642 .dView{min-height:38px}
.d642 .dTools>select{width:auto;max-width:100%}
@media(min-width:701px){.d642 .dStudents .dLine{grid-template-columns:2fr 1fr 1.65fr 1fr 60px}}
@media(max-width:700px){.d642 .dStudents .dParent{grid-column:1;grid-row:3;text-align:left!important;font-size:13px}.d642 .dParent:before{content:'Parent · ';color:#766f60}.d642 .dStudents .dView{grid-column:2;grid-row:2/4}.d642 .dTools select{min-width:0;flex:1 1 126px}.d642 .dTools .dSearch{width:100%}}
.d642 .dCheck{flex-wrap:nowrap;display:flex;cursor:pointer;padding:6px 2px;line-height:1.45}
.d642 .dBand{display:flex;align-items:center;gap:12px;margin-bottom:12px}
.d642 .dBadge{border-radius:50%;width:48px;height:48px;background:#fcf4db;color:#87631c;display:grid;place-items:center}
.d642 .dSection{display:grid;gap:14px;padding:12px 0}
.d642 [hidden]{display:none!important}.d642 .dWarn{background:#fff7db;padding:12px 20px;font-size:14px}.d642 .dWarn div{margin-top:6px}
.d642 .dSwitch{display:flex;gap:10px;border-bottom:1px solid #ecece8}
.d642 .dSwitch button{border:0;border-radius:0;padding:8px 5px;font-size:14px;color:#756f60;border-bottom:3px solid transparent;flex:1}
.d642 .dSwitch button[aria-pressed=true]{border-color:#cb9e39;color:#795b16}
.d642 .dPickList{max-height:198px;overflow:auto;border:1px solid #e6e6df;border-radius:10px;margin:8px 0}
.d642 .dPickList label{display:flex;gap:10px;align-items:center;padding:10px;border-bottom:1px solid #eee;cursor:pointer}
.d642 .dPickList label:has(:checked){background:#fcf6df}.d642 .dPickList label:hover{background:#fffbef}
.d642 .dPickList input[type=radio]{min-height:16px!important;width:17px!important;height:17px;flex:none;accent-color:#937123}
.d642 .dPickList small{margin:0}.d642 .dPickList .dEnd{margin-left:auto}.d642 .dPickList label>span{min-width:0}.d642 .dPickList p{padding:0 14px}.d642 .dEnd{margin-left:auto;color:#337958}
.d642 .dSection input:not([type=checkbox],[type=radio]),.d642 [type=search]{width:100%;min-width:0}
.d642 .dChoose{display:flex;gap:8px;align-items:center;justify-content:space-between}
.d642 .dChoose button{flex:none}.d642 .dSection .dBlock{margin:0}
.d642 .dPickList:empty{display:none}.d642 .dWarn~.smFoot{flex-shrink:0}
.d642 .dFormWide input:not([type=radio],[type=checkbox]){width:100%}
.d642 .dBand .dBadge{flex:none}.d642 .dPickList input[type=radio]{padding:0}.d642 .dSection input{box-sizing:border-box}
@media(max-width:440px){.d642 .dSwitch{gap:2px}.d642 .dSwitch button{font-size:13px;padding:8px 2px}.d642 .dChoose{flex-wrap:wrap}.d642 .smFoot button{padding:9px}}

`
document.head.append(style)
host.classList.add('d642')
const gradeOf=x=>String(x).replace(/[^0-9]/g,'')||String(x)
const grades=[...new Set(s.classes.map(gradeOf))].sort((a,b)=>a.localeCompare(b,'en',{numeric:true})).map(g=>[g,'Grade '+g])
const reporters=Rules641.reporters
const reportedBy=d=>d?.source==='Other'&&d.specify?'Other · '+d.specify:d?.source
const records=key=>(s[key]||[]).map((x,i)=>({x,i})).filter(({x})=>inside(x))
const linked=i=>records(student).filter(r=>r.x.parent===i)
const roleName={students:'Student',parents:'Parent',staff:'Staff Member',managerRequests:'Request'}
const details=(x,i)=>tab===student?'Grade '+x.room:tab===parent?linked(i).length+' linked students':x.role||'Canteen Manager'
const directoryViews=new Map()
function draw(message=''){
 const type=roleName[tab]
 const tpl=document.createElement('template')
 tpl.innerHTML='<div class="smTitle"><h1>User Management</h1><div class="dFlex">'+btn('export','Export')+(tab===student?btn('print',printer+' Print IDs','dPrint'):'')+(tab!==req?btn('add','＋ Add '+type,'smGold'):'')+'</div></div><section class="smPanel"><div class="smTabs dTabs">'+Object.keys(tabs).map(t=>'<button data-dir="tab:'+t+'" aria-pressed="'+(t===tab)+'">'+tabs[t]+(t===req?' ('+records(req).filter(r=>!r.x.decision).length+')':'')+'</button>').join('')+'</div><div class="dTools"><input class="dSearch" type="search" placeholder="Search by name or ID" aria-label="Search '+tabs[tab]+'">'+(tab===student?select('grade',grades,'','All grades')+select('room',s.classes,'','All classes'):tab===staff?select('role',['Kitchen Staff','Canteen Manager','School Manager'],'','All roles'):'')+select('status',tab===req?['Pending','Approve','Decline']:['Active','Inactive','Archived','Pending Activation'],'','All statuses')+'</div><div role="status">'+E(message)+'</div><div id="directoryRows"></div></section>'
 const before=host.querySelector('.dTabs [aria-pressed=true]')
 if(!before)host.replaceChildren(tpl.content)
 else{
  for(const selector of ['.smTitle .dFlex','.smPanel>.dTools','[role=status]'])host.querySelector(selector).replaceChildren(...tpl.content.querySelector(selector).childNodes)
  const buttons=[...host.querySelectorAll('.dTabs button')]
  buttons.forEach((b,i)=>{
   const next=tpl.content.querySelectorAll('.dTabs button')[i]
   b.setAttribute('aria-pressed',next.getAttribute('aria-pressed'))
   if(b.textContent!==next.textContent)b.textContent=next.textContent
  })
  const after=host.querySelector('.dTabs [aria-pressed=true]')
  if(before!==after){
   window.tdcMotion?.slide(before,after)
   window.tdcMotion?.enter(host.querySelector('#directoryRows'),buttons.indexOf(after)-buttons.indexOf(before))
  }
 }
 const saved=directoryViews.get(tab)
 if(saved)for(const el of host.querySelectorAll('.smPanel>.dTools :is(input,select)'))el.value=saved[el.name]||''
 host.oninput=e=>{if(e?.target.type==='checkbox')return;page=0;selected.clear();rows()}
 host.onchange=e=>{if(e.target.matches('select'))host.oninput()}
 rows()
}
const state=x=>tab===req?x.decision||'Pending':status(x)
function rows(){
 let q=host.querySelector('input[type=search]').value.trim().toLowerCase(),f=host.querySelector('[name=status]').value,group=host.querySelector('[name=room],[name=role]')?.value
 const grade=host.querySelector('[name=grade]')?.value
 result=records(tab).filter(({x})=>(!grade||gradeOf(x.room)===grade)&&(!f||state(x)===f)&&(!group||group===(x.room||x.role))&&label(x).toLowerCase().includes(q))
 page=Math.min(page,Math.max(0,Math.ceil(result.length/10)-1))
 const subset=result.slice(page*10,page*10+10)
 host.querySelector('#directoryRows').innerHTML='<div class="dTools"><small>'+result.length+' '+tabs[tab].toLowerCase()+'</small>'+(picking?'<div class="dFlex">'+btn('all','Select all eligible')+btn('stop','Exit selection')+'<button data-dir="preview" class="smGold" '+(!selected.size?'disabled':'')+'>Preview IDs ('+selected.size+')</button></div>':tab===student?btn('print','Select Students','dPrint'):'')+'</div><div class="dList '+(tab===student?'dStudents':'')+'"><div class="dLine dHeader"><span>Name & ID</span><span>'+({students:'Class',parents:'Children',staff:'Role',managerRequests:'Requested role'})[tab]+'</span>'+(tab===student?'<span>Associated parent</span>':'')+'<span>Status</span><span>Action</span></div>'+
 (subset.map(({x,i})=>'<div class="dLine '+(selected.has(i)?'dPicked':'')+'" data-dir="'+(picking&&!x.disabled?'pick':'view')+':'+i+'"><span class="dIdentity">'+(picking&&!x.disabled?'<input type="checkbox" aria-label="Select '+E(label(x))+'" '+(selected.has(i)?'checked':'')+'>':'<span class="dAvatar">'+E(x.name.split(/\s+/).slice(0,2).map(v=>v[0]).join(''))+'</span>')+'<span><b>'+E(x.name)+'</b><small>'+E(x.code||x.id)+'</small></span></span><span>'+E(details(x,i))+'</span>'+(tab===student?'<span class="dParent">'+E(inside(s.parents[x.parent])?s.parents[x.parent].name:'Not linked')+'</span>':'')+'<span><span class="dTag '+(state(x)==='Active'?'dActive':'')+'">'+E(state(x))+'</span></span>'+btn('view:'+i,tab===req?'Review':'View','dView')+'</div>').join('')||block('No matching records','Try changing your search or filters.'))+'</div><div class="dTools"><small>Page '+(page+1)+' of '+Math.max(1,Math.ceil(result.length/10))+'</small><div class="dFlex">'+(page?btn('prev','Previous'):'')+((page+1)*10<result.length?btn('next','Next'):'')+'</div></div>'
}
let dirty=false
function discard(){
 if(!dirty)return true
 const warning=dlg.querySelector('.dWarn')
 warning.hidden=false; warning.querySelector('button').focus()
 return false
}
function close(){dirty=false;if(dlg){dlg.close();dlg.remove();dlg=null;focus?.focus()}}
function show(title,body,foot='',commit){
 if(!dlg){focus=document.activeElement;dlg=document.createElement('dialog');dlg.className='smDialog d642';dlg.setAttribute('aria-labelledby','dirTitle');document.body.append(dlg);dlg.oncancel=e=>{e.preventDefault();if(discard())close()};dlg.onclick=click}
 dirty=false;dlg.oninput=null;dlg.onchange=null;dlg.classList.remove('dFamily','dReview','dCards')
 dlg.innerHTML='<div class="smTitle"><h2 id="dirTitle">'+E(title)+'</h2><button type="button" aria-label="Close" data-dir="close">✕</button></div><div class="smBody"><form id="dForm">'+body+'<div role="alert"></div></form></div><div class="dWarn" hidden>Discard unsaved changes?<div class="dFlex">'+btn('keep','Keep editing')+btn('discard','Discard changes','smDanger')+'</div></div><div class="smFoot">'+foot+'</div>'
 dlg.querySelector('form').onsubmit=e=>{
 e.preventDefault()
 if(!commit)return
 try{valid(snapshot===read()&&manager()&&sessionStorage['ops6:School Manager']===actor,'Records or access changed. Refresh before continuing.')
 commit(Object.fromEntries(new FormData(e.target)),e.submitter?.value)}
 catch(err){if(read()===snapshot&&JSON.stringify(s)!==snapshot)s=JSON.parse(snapshot);const box=dlg.querySelector('[role=alert]');box.textContent=err.message;box.scrollIntoView({block:'nearest'})}
 }
 if(!dlg.open)dlg.showModal()
 dlg.querySelector('.smBody').scrollTop=0
 dlg.querySelector('[aria-label=Close]').focus()
}
const submit=(text,c='smGold')=>'<button type="submit" form="dForm" class="'+c+'" value="'+E(text)+'">'+E(text)+'</button>'
const back=i=>btn(i==null?'close':'view:'+i,'Go back')
function save(x,action,reason='',other,changes){
 valid(!['Suspended','Offboarding'].includes(s.admin66?.records[0].state),'Registration and directory changes are suspended.')
 const entry={changes,actor,role:'School Manager',at:s.day+' '+s.time,school,code:x.code||x.id,other:other?.code,action,reason}
 ;(s.directoryEvents??=[]).push(entry)
 ;(s.audit??=[]).push([entry.at,actor,action,entry.code].join(' · '))
 if(x.role)(s.staffActivity??=[]).push({at:entry.at,school,by:actor,actor:manager().name,code:entry.code,name:x.name,event:action,role:x.role})
 const data=JSON.stringify(s);localStorage.setItem(TDC.key,data);snapshot=data;close();selected.clear();picking=false
 // Refresh only the directory results, retaining the current filters and page.
 host.querySelector('[role=status]').textContent=action+' · '+label(x)
 host.querySelector('[data-dir="tab:managerRequests"]').textContent='Approvals ('+records(req).filter(r=>!r.x.decision).length+')'
 rows()
}
function view(i,x){
 if(tab===req)return approval(i,x)
 const isStudent=tab===student,isFamily=tab===parent||isStudent,protectedRole=x.role==='School Manager'
 const history=(s.directoryEvents||[]).filter(e=>inside(e)&&(e.code===x.code||e.other===x.code)).reverse().slice(0,10)
 const relatives=isStudent?records(parent).filter(r=>r.i===x.parent):linked(i)
 show(roleName[tab]+' details',(isStudent&&photoUrl(x)?'<img class="dPhoto" alt="Student profile" src="'+E(photoUrl(x))+'">':'')+block(x.name,row('Account ID',x.code)+row('Status',state(x))+row(isStudent?'Class':tab===parent?'School':'Role',tab===parent?school:details(x,i))+(x.email?row('Email',x.email):'')+(x.phone?row('Phone',x.phone):''),'honey')+
 (isFamily?block(isStudent?'Linked parent':'Linked children',(relatives.map(r=>'<div class="dTools">'+E(label(r.x))+(!x.archived?btn('unlink:'+r.i+':'+i,'Unlink','smDanger'):'')+'</div>').join('')||'<p>No linked account</p>')+(!x.disabled&&(!isStudent||!relatives.length)?btn('link:'+i,isStudent?'Link parent':'Link child'):''))
 :block('Access',E(x.role)+' · '+E(school)+'<small>Permissions follow the assigned role.</small>'))+
 (isStudent?block('Medical information',studentRecord(x)+
 '<div class="dTools"><small>'+visibleMeals(x.medicalItems).length+' medical blocks · '+visibleMeals(x.blockedItems).length+' parental blocks</small>'+
 (state(x)==='Active'?btn('review:'+i,'Review Food Restrictions','dPrint'):'')+'</div>'):'')+
 block('Activity',history.map(e=>row(e.action,e.actor+' · '+e.at)).join('')||'No recent directory changes')+
 (!protectedRole&&!x.invitationPending?'<div class="dFlex">'+(x.archived?btn('restore:'+i,'Restore account'):btn((x.disabled?'activate:':'deactivate:')+i,x.disabled?'Reactivate':'Deactivate','smDanger')+btn('archive:'+i,'Archive'))+'</div>':''),
 btn('close','Close')+(tab===staff&&!protectedRole&&!x.archived&&(!x.disabled||x.invitationPending)?btn('access:'+i,'Activation &amp; access','dPrint'):'')+(isStudent&&!x.disabled?btn('one:'+i,printer+' Print ID','dPrint'):'')+(!protectedRole&&!x.archived?btn('edit:'+i,'Edit '+roleName[tab],'smGold'):''))
}
function flag(i,reason){
 for(const o of s.orders)if(inside(o)&&o.child===i&&o.day>=s.day&&!['Collected','Completed','Delivered','Cancelled','Refunded'].includes(o.status)){
 o.directoryReview=reason
 if((o.lines||[{i:o.item}]).some(l=>s.students[i].medicalItems?.includes(l.i))){o.blocked=true;o.dietaryReview=true}
 }
}
const duplicate=(v,x)=>[...s.staff,...s.parents,...s.students].some(u=>u!==x&&(String(u.code).toUpperCase()===v.code||v.email&&u.email?.toLowerCase()===v.email))
const photoUrl=x=>/^data:image\/(jpeg|png|webp);base64,/.test(x?.photo)?x.photo:''
function familyOptions(type,idx,onlyFree=false){
 return records(type).filter(({x})=>status(x)==='Active'&&(type===parent||x.parent==null||(!onlyFree&&idx!=null&&x.parent===idx)))
}
function chooser(type,options,current=[],multiple=false,allowNone=false){
 const noun=roleName[type].toLowerCase()
 return '<div class="dPicker"><label>Search '+noun+'s<input type="search" placeholder="Search by name or ID"></label><div class="dPickList">'+
 (allowNone?'<label><input type="radio" name="linked" value="" '+(!current.length?'checked':'')+'>No parent assigned</label>':'')+
 options.map(({x,i})=>'<label><input type="'+(multiple?'checkbox':'radio')+'" name="linked" value="'+i+'" '+(current.includes(i)?'checked':'')+'><span>'+E(x.name)+'</span><small>'+E(x.code)+(type===student?' · '+E(x.room):'')+'</small></label>').join('')+
 '<p '+(options.length?'hidden':'')+'>'+(options.length?'No matching '+noun+'s.':'No eligible '+noun+'s available. Review existing relationships in User Management.')+'</p></div><small data-count aria-live="polite"></small></div>'
}
function pickerSetup(){
 const box=dlg.querySelector('.dPicker')
 if(!box)return
 const search=box.querySelector('[type=search]'),list=box.querySelector('.dPickList')
 search.oninput=()=>{
  let n=0
  for(const lab of list.querySelectorAll('label')){
   lab.hidden=!!lab.querySelector('input').value&&!lab.textContent.toLowerCase().includes(search.value.trim().toLowerCase())
   if(!lab.hidden&&lab.querySelector('input').value)n++
  }
  list.querySelector('p').hidden=n>0
 }
}
const picked=()=>[...dlg.querySelectorAll('[name=linked]:checked')].filter(el=>el.value!=='').map(el=>+el.value)
function relation(child,p,reason){
 const c=s.students[child],old=c?.parent??null
 valid(inside(c)&&(status(c)==='Active'||p===null)&&(old===null||inside(s.parents[old]))&&(p===null||inside(s.parents[p])&&status(s.parents[p])==='Active'),'Review these accounts.')
 if(old===p)return
 c.parent=p
 flag(child,'Review family link')
 for(const [id,action] of [[old,'Relationship removed'],[p,'Relationship linked']])if(id!=null){
  ;(s.directoryEvents??=[]).push({school,actor,role:'School Manager',at:s.day+' '+s.time,code:c.code,other:s.parents[id].code,action,reason,before:s.parents[old]?.code||null,after:s.parents[p]?.code||null})
 }
}
function edit(i,x){
 const fresh=!x,isStudent=tab===student,d=x?.diet||{},kind=isStudent?parent:student
 const tabs=isStudent?['Student Details','Parent Association','Food Safety']:['Parent Details','Children']
 const opts=familyOptions(kind,i)
 const current=fresh?[]:isStudent?(x.parent==null?[]:[x.parent]):linked(i).map(r=>r.i)
 const editable=current.filter(n=>opts.some(r=>r.i===n))
 const locked=current.filter(n=>!editable.includes(n))
 const badge=isStudent||fresh?'<svg viewBox="0 0 24 24"><circle cx="12" cy="7" r="4"/><path d="M4 21v-2a8 6 0 0 1 16 0v2"/></svg>':E(x.name.split(/\s+/).slice(0,2).map(part=>part[0]).join(''))
 const profile=isStudent?
  '<img id="portrait" class="dPhoto" alt="Student" hidden><div><b>Student profile photo</b><input hidden type="file" accept="image/jpeg,image/webp,image/png"><div class="dFlex"><button type="button" id="upload">Choose photo</button><small>Optional</small><button type="button" id="remove">Remove</button></div></div>':
  '<div><b>'+E(fresh?'Parent account':x.name)+'</b><small>'+(fresh?'Link children in the Children tab.':current.length+' linked children')+'</small></div>'
 const header='<div class="dBand"><span class="dBadge">'+badge+'</span>'+profile+'<div class="dSchool"><small>School</small><b>'+E(school)+'</b></div></div>'
 const identity='<label>'+roleName[tab]+' ID'+(fresh?'<input name="Account ID" required maxlength="32" placeholder="Enter ID">':'<input readonly value="'+E(x.code)+'">')+'</label>'
 const roomFields='<label>Grade'+select('grade',grades,x?gradeOf(x.room):'','Choose grade')+'</label><label>Class'+select('room',[],'','Select grade first')+'</label>'
 const basic=header+'<div class="dGrid">'+field('Full name',x?.name)+identity+
  (isStudent?roomFields:field('Email',x?.email,fresh||!!x?.email,'email')+field('Phone',x?.phone,false,'tel'))+'</div>'+
  (fresh?(isStudent?'<small>You can link a parent later. Review Food Safety before saving.</small>':''):field('Reason for change'))
 const family='<div><b>'+(isStudent?'Associated parent':'Linked children')+'</b><small>'+(isStudent?'Choose one parent or leave the student unlinked.':'Select one or more children. Unlinking preserves both accounts.')+'</small></div>'+
 (locked.length?'<small>Inactive links are preserved. Review them on the profile.</small>':'')+
 (isStudent&&locked.length?'':chooser(kind,opts,editable,!isStudent,isStudent))+
 '<div data-verify hidden>'+check('I verified the relationship changes against school records.')+(fresh?linkNote:'<small>Record the reason for this change in '+tabs[0]+'.</small>')+'</div>'
 const legacySource=d.source&&(!reporters.includes(d.source)||d.source==='Other'&&!d.specify)
 const safety=isStudent?
  '<div class="dBand"><div><b id="declarationState"></b><small>Reporting a declaration does not verify it.</small></div></div>'+
  '<div class="dGrid"><label>Medical declaration'+select('declaration',[['Unconfirmed','Not yet confirmed'],['None known','No known restrictions'],['Known restrictions','Known restrictions']],d.status)+'</label>'+
  '<label>Reported by'+select('Source',reporters,legacySource||d.status==='Unconfirmed'?'':d.source,'Choose source')+'</label>'+
  field('Please specify',d.specify,false)+'</div>'+
  (legacySource?'<small>Previous source · '+E(d.source)+'. Review before updating this declaration.</small>':'')+
  '<div id="dietDetails"><label>Allergies<textarea name="Allergies" maxlength="320" rows="2">'+E(d.allergies)+'</textarea></label>'+
  '<label>Other dietary needs (optional)<textarea name="Other dietary needs" maxlength="320" rows="2">'+E(d.needs)+'</textarea></label></div>'+
  '<small>Manage individual meal blocks in View Student → Review Food Restrictions.</small>':''
 let photo=photoUrl(x),uploading=false
 const changed=()=>!(isStudent&&locked.length)&&JSON.stringify(picked())!==JSON.stringify(editable)
 const go=n=>{
  dlg.querySelectorAll('.dSwitch button').forEach((b,j)=>b.setAttribute('aria-pressed',j===n))
  dlg.querySelectorAll('.dSection').forEach((el,j)=>el.hidden=j!==n)
  dlg.querySelector('.smBody').scrollTop=0
 }
 show((fresh?'Add ':'Edit ')+roleName[tab],'<div class="dSwitch">'+tabs.map(t=>'<button type="button">'+t+'</button>').join('')+'</div>'+tabs.map((t,j)=>'<section class="dSection">'+[basic,family,safety][j]+'</section>').join(''),btn('close','Cancel')+submit(fresh?'Create account':'Save changes'),v=>{
 const info={name:v['Full name'].trim(),code:fresh?v['Account ID'].trim().toUpperCase():x.code,school}
 const reason=(v['Reason for change']||v.Reason||'').trim()||(fresh&&v.confirmed?verifiedLink:'')
 go(0)
 valid(!uploading,'Wait for the photo to finish.')
 valid(info.name.length>1&&/^[A-Z0-9_-]{2,32}$/i.test(info.code),'Enter a full name and valid unique account ID.')
 if(!isStudent)Object.assign(info,{email:v.Email.trim().toLowerCase(),phone:v.Phone.trim()})
 valid(!duplicate(info,x),'This ID or email is already registered.')
 valid(fresh||reason,'Enter a reason for the change.')
 if(isStudent){
  valid(s.classes.includes(v.room)&&gradeOf(v.room)===v.grade,'Select a grade and matching class.')
  Object.assign(info,{room:v.room,photo})
  go(2)
  const declared=v.declaration!=='Unconfirmed'
  const diet={status:v.declaration,source:declared?v.Source:'',allergies:(v.Allergies||'').trim(),needs:(v['Other dietary needs']||'').trim()}
  valid(['Unconfirmed','None known','Known restrictions'].includes(diet.status),'Review the medical declaration.')
  valid(!declared||reporters.includes(diet.source),'Choose who reported this declaration.')
  if(diet.source==='Other'){
   diet.specify=v['Please specify'].trim()
   valid(diet.specify,'Please specify who reported this declaration.')
  }
  valid(diet.status!=='Known restrictions'||diet.allergies||diet.needs,'Record the reported requirements.')
  const modified=Object.keys(diet).some(k=>(d[k]||'')!==diet[k])
  valid(!modified||!(diet.status==='None known'&&(diet.allergies||diet.needs||x?.medicalItems?.length)),'Review the conflicting declaration. Existing medical blocks must remain in place.')
  info.diet=modified?{...diet,verified:false}:d
  if(modified&&(d.verified||d.pending)){info.previousVerifiedDiet=d.verified?d:x.previousVerifiedDiet;info.diet.pending=true}
 }
 const links=picked(),linkChange=changed()
 if(linkChange){
  go(1)
  valid(v.confirmed&&reason,'Verify the relationship against school records.')
  valid(!x?.disabled&&links.length===new Set(links).size&&links.every(n=>opts.some(r=>r.i===n))&&(!isStudent||!locked.length&&links.length<=1),'Review the selected accounts.')
 }
 const before=x?{...x}:null
 if(fresh){x=info;if(isStudent)Object.assign(x,{balance:0,parent:null});i=s[tab].push(x)-1}
 else {Object.assign(x,info);if(isStudent)flag(i,'Review student details')}
 if(linkChange){
  if(isStudent)relation(i,links[0]??null,reason)
  else for(const n of new Set([...editable,...links]))relation(n,links.includes(n)?i:null,reason)
 }
 const updates={}
 if(isStudent&&before&&photo!==photoUrl(before))updates.photo=[!!before.photo,photo?'New photo':'Removed']
 for(const k of Object.keys(info))if(k!=='photo'&&JSON.stringify(before?.[k])!==JSON.stringify(x[k]))updates[k]=[before?.[k]??null,x[k]]
 save(x,fresh?'Account created':'Account updated',reason,null,updates)
 })
 const form=dlg.querySelector('form')
 dlg.classList.add('dFamily')
 dlg.querySelector('.smBody').before(form.querySelector('.dSwitch'))
 form.classList.add('dFormWide')
 form.querySelector('[name="Full name"]').placeholder='Enter full name'
 if(isStudent){
  const grade=form.elements.grade,room=form.elements.room
  for(const el of form.querySelectorAll('select'))el.removeAttribute('aria-label')
  grade.required=true
  room.required=true
  function updateRooms(value){
   room.disabled=!grade.value
   const available=s.classes.filter(c=>gradeOf(c)===grade.value)
   room.replaceChildren(new Option(grade.value?'Choose class':'Select grade first',''),...available.map(c=>new Option(c,c)))
   if(available.includes(value))room.value=value
  }
  grade.onchange=()=>updateRooms(room.value)
  updateRooms(x?.room)
 }
 for(const input of form.querySelectorAll('input[required]:not([type=checkbox]),select[required]'))input.parentElement.firstChild.textContent+=' *'
 form.addEventListener('invalid',e=>{
  const section=e.target.closest('.dSection')
  if(!section)return
  go([...form.querySelectorAll('.dSection')].indexOf(section))
 },true)
 dlg.querySelectorAll('.dSwitch button').forEach((b,j)=>b.onclick=()=>go(j))
 go(0);pickerSetup()
 function refresh(){
  const section=form.querySelector('[data-verify]'),need=changed()
  section.hidden=!need
  section.querySelectorAll('input').forEach(el=>el.disabled=!need)
  const count=form.querySelector('[data-count]')
  if(count){
   const names=picked().map(n=>label(s[kind][n]))
   count.textContent=isStudent?(names[0]?'Selected · '+names[0]:''):names.length+' selected'
  }
  if(!isStudent)return
  const {declaration,Source}=form.elements
  const confirmed=declaration.value!=='Unconfirmed'
  const specify=form.elements['Please specify']
  Source.parentElement.hidden=Source.disabled=!confirmed
  Source.required=confirmed
  specify.required=confirmed&&Source.value==='Other'
  specify.parentElement.hidden=specify.disabled=!specify.required
  if(!specify.required)specify.value=''
  form.querySelector('#declarationState').textContent=!confirmed?'Unconfirmed':d.verified?'Verified record · Changes require review':'Awaiting verification'
  const details=form.querySelector('#dietDetails')
  details.hidden=declaration.value!=='Known restrictions'
  details.querySelectorAll('textarea').forEach(input=>input.disabled=details.hidden)
  const image=form.querySelector('#portrait')
  image.hidden=!photo
  if(photo)image.src=photo
  form.querySelector('.dBadge').hidden=!!photo
  form.querySelector('#remove').hidden=!photo
 }
 refresh()
 dlg.oninput=e=>{
  if(e.target.type==='search')return
  dirty=true
  form.querySelector('[role=alert]').textContent=''
 }
 dlg.onchange=e=>{
  if(e.target.name==='linked')form.querySelector('[name=confirmed]').checked=false
  if(e.target.name==='declaration'&&e.target.value==='Unconfirmed')form.elements.Source.value=''
  refresh()
 }
 if(!isStudent)return
 const file=form.querySelector('[type=file]')
 form.querySelector('#upload').onclick=()=>file.click()
 form.querySelector('#remove').onclick=()=>{photo='';dirty=true;file.value='';refresh()}
 file.onchange=async()=>{
  const f=file.files[0]
  if(!f)return
  uploading=true
  try{
   valid(['image/jpeg','image/png','image/webp'].includes(f.type)&&f.size<5000000,'Choose a JPEG, WEBP or PNG under 5 MB.')
   const bitmap=await createImageBitmap(f),canvas=document.createElement('canvas')
   const scale=Math.min(1,200/Math.max(bitmap.width,bitmap.height))
   canvas.width=bitmap.width*scale;canvas.height=bitmap.height*scale
   canvas.getContext('2d').drawImage(bitmap,0,0,canvas.width,canvas.height)
   bitmap.close();photo=canvas.toDataURL('image/jpeg',0.82);refresh();form.querySelector('[role=alert]').textContent=''
  }catch(err){form.querySelector('[role=alert]').textContent=err.message}
  finally{uploading=false}
 }
}
function association(i,x,other){
 const remove=Number.isInteger(other),key=tab===student?parent:student
 const list=familyOptions(key,i,true)
 show(remove?'Unlink accounts':'Link accounts',block(label(x),remove?E(label(s[key][other])):E(roleName[tab]+' account'),'honey')+
 (remove?'<p>The parent will lose access to this student. Order history will be retained.</p>':chooser(key,list))+
 (remove||list.length?check('I verified this relationship and the school records')+(remove?field('Reason'):linkNote):''),back(i)+(remove||list.length?submit(remove?'Unlink':'Link accounts',remove?'smDanger':'smGold'):''),v=>{
 const j=remove?other:+v.linked,child=tab===student?i:j,p=tab===parent?i:j
 const reason=v.Reason.trim()||(remove?'':verifiedLink)
 valid(v.confirmed&&reason&&inside(s.students[child])&&inside(s.parents[p])&&(remove?s.students[child].parent===p:!x.disabled&&s.students[child].parent==null&&v.linked!==''&&list.some(r=>r.i===j)),'Review both accounts.')
 relation(child,remove?null:p,reason)
 save(x,remove?'Accounts unlinked':'Accounts linked',reason,s[key][j])
 })
 pickerSetup()
 const form=dlg.querySelector('form'),button=dlg.querySelector('button[type=submit]')
 if(!button)return
 function update(){button.disabled=!(remove||picked().length)||!form.elements.confirmed.checked||remove&&!form.elements.Reason.value.trim()}
 form.oninput=e=>{if(e.target.name==='linked')form.elements.confirmed.checked=false;update()}
 update()
}
function approval(i,r){
 show('Review request',block(r.name,row('Role',r.role||'Canteen Manager')+row('Reference',r.id)+row('Email',r.email)+row('Phone',r.phone)+row('Submitted',r.at)+row('Details',r.reason||r.note)+row('Status',state(r)),'honey')+(r.decision?row('Reason',r.reason642):field('Reason')),btn('close','Close')+(r.decision?'':submit('Decline','smDanger')+submit('Approve')),(v,action)=>{
  valid(TDC.policy(s,2,actor,1),'Registration review is restricted by TDC.')
 window.decideRegistration(s,r,action,v.Reason)
 save(r,action==='Approve'?'Request approved':'Request declined',v.Reason)
 })
}
const visibleMeals=ids=>(ids||[]).filter(n=>Number.isInteger(n)&&inside(s.menu[n]))
function studentRecord(x){
 const d=x.diet
 return row('Declaration',d?.status||'Unconfirmed')+
 (d?.source?row('Reported by',reportedBy(d)):'')+(d?.allergies?row('Allergies',d.allergies):'')+
 (d?.needs?row('Other needs',d.needs):'')+
 '<small>'+(!d?.verified||d.pending?'Awaiting verification':'Verified record')+'</small>'
}
const reviewHeader=x=>block(label(x)+' · '+x.room,studentRecord(x),'honey')
function review(i,x,message=''){
 const medical=visibleMeals(x.medicalItems),parental=visibleMeals(x.blockedItems)
 const mealRow=(j,note,action)=>'<div class="dReviewRow"><div><b>'+E(s.menu[j].name)+'</b><small>'+E(note)+'</small></div>'+action+'</div>'
 const protectedMeals=medical.map(j=>{
  const event=(s.interventions642||[]).findLast(r=>inside(r)&&r.child===i&&r.action==='block'&&r.meals?.includes(j))
  return mealRow(j,event?event.reason+' · '+event.role+' · '+event.at:'Existing medical block','<small class="dTag">Medical</small>')
 }).join('')
 const guardian=s.parents[x.parent]
 const familyMeals=parental.map(j=>mealRow(j,'Parent preference'+(inside(guardian)?' · '+guardian.name:''),btn('meal:'+i+':'+j,'Review'))).join('')
 show('Review Food Restrictions',(message?'<div class="dSuccess" role="status">'+E(message)+'</div>':'')+reviewHeader(x)+
 '<div class="dTools"><b>Medical blocks ('+medical.length+')</b>'+btn('block:'+i,'＋ Block a meal','dPrint')+'</div>'+
 protectedMeals+'<small>Medical blocks require separate verification to change.</small>'+
 '<h3>Parental blocks ('+parental.length+')</h3>'+(familyMeals||'<small>No parental blocks.</small>'),btn('view:'+i,'Back to student')+btn('close','Done','smGold'))
 dlg.classList.add('dReview')
}
function changeMeals(i,x,ids,request){
 const event=Rules641.changeRestrictions(s,{...manager(),school},i,ids,request)
 const action=request.action==='block'?ids.length+' meal'+(ids.length===1?'':'s')+' blocked':'Parental restriction removed'
 save(x,action,event.reason,null,{meals:[event.before,event.after],orders:event.orders})
 const count=event.orders.length
 review(i,x,action+(count?' · '+count+(count===1?' order':' orders')+' flagged for review':''))
}
function addBlock(i,x){
 const eligible=records('menu').filter(({i:n})=>!x.medicalItems?.includes(n))
 const cancel=btn('review:'+i,'Cancel')
 if(!eligible.length)return show('Block a meal',reviewHeader(x)+'All available meals are blocked.',cancel)
 const list=eligible.map(({i:n,x:m})=>'<label><input type="checkbox" name="meal" value="'+n+'">'+E(m.name)+'</label>').join('')
 show('Block a meal',block(label(x),E(x.diet?.status||'Unconfirmed')+' · '+E(x.diet?.allergies||x.diet?.needs||'No details recorded'),'honey')+
 '<label>Search meals<input type="search" placeholder="Search by meal name"></label><div class="dPickList">'+list+'<p hidden>No matching meals.</p></div>'+
 '<small data-impact aria-live="polite"></small><label>Medical reason *'+select('reason',Rules641.medicalReasons,'','Select a reason')+'</label>'+
 '<label hidden>Please specify<input name="detail" maxlength="160" placeholder="Enter the medical reason" disabled></label>',cancel+submit('Confirm block'),v=>{
  changeMeals(i,x,selectedMeals(),{action:'block',reason:v.reason,detail:v.detail})
 })
 dlg.classList.add('dReview')
 const form=dlg.querySelector('form'),{reason,detail}=form.elements
 const selectedMeals=()=>[...form.querySelectorAll('[name=meal]:checked')].map(el=>+el.value)
 reason.required=true
 reason.setAttribute('aria-label','Medical reason')
 form.querySelector('input[type=search]').oninput=e=>{
  const term=e.target.value.trim().toLowerCase()
  const labels=[...form.querySelectorAll('.dPickList label')]
  for(const el of labels)el.hidden=!el.textContent.toLowerCase().includes(term)
  form.querySelector('.dPickList p').hidden=labels.some(el=>!el.hidden)
 }
 function refreshImpact(){
  const ids=selectedMeals(),count=Rules641.affectedMeals(s,i,ids).length
  const impact=count?count+' active or upcoming '+(count===1?'order':'orders')+' to review. Payments stay unchanged.':'No current or upcoming orders affected.'
  form.querySelector('[data-impact]').textContent=ids.length?ids.map(j=>s.menu[j].name).join(', ')+' · '+impact:'Select one or more meals.'
  dlg.querySelector('[type=submit]').disabled=!ids.length
 }
 refreshImpact()
 form.onchange=e=>{
  form.querySelector('[role=alert]').textContent=''
  if(e.target.name==='meal')refreshImpact()
  if(e.target===reason){
   detail.parentElement.hidden=detail.disabled=reason.value!=='Other'
   detail.required=!detail.disabled
   if(detail.disabled)detail.value=''
   else detail.focus()
  }
 }
}
function parentalReview(i,x,j){
 if(!visibleMeals(x.blockedItems).includes(j))return
 const m=s.menu[j],allowed=Rules641.reviewableMeal(s,i,j)
 show('Review parental block',reviewHeader(x)+row('Meal',m.name)+row('Ingredients',m.ingredients)+
 row('Allergens',m.allergens||m.declaration)+row('Cross-contact',m.contact632)+
 (allowed?check('I assessed the medical record, ingredients, allergens and cross-contact and found no conflict.')+field('Justification')+
 '<small>The family and TDC will be notified. Medical blocks stay in place.</small>':block('Removal unavailable','Unverified, incomplete or conflicting information requires further review. Medical blocks remain in place.','med')),
 btn('review:'+i,'Back to restrictions')+(allowed?submit('Confirm removal','smDanger'):''),v=>{
  changeMeals(i,x,[j],{action:'removeParent',confirmed:!!v.confirmed,reason:v.Justification})
 })
 dlg.classList.add('dReview')
}
function preview(ids){
 const list=ids.map(i=>s.students[i]).filter(x=>inside(x)&&state(x)==='Active')
 if(!list.length)return
 let prefs
 try{prefs=JSON.parse(localStorage.getItem('tdc.print.'+school))}catch{}
 const card=prefs?.printer==='ID card',both=prefs?.side!=='Front only'
 const cards=list.map(x=>{
  const photo=photoUrl(x)?'<img class="dPhoto" alt="" src="'+E(photoUrl(x))+'">':''
  const front='<div class="dId"><div class="dTools"><b>'+E(school)+'</b><img src="images/canteen_logo.png" alt="TDC"></div><h3 class="'+(x.name.length>32?'dLong':'')+'">'+photo+E(x.name)+'</h3>'+row('Student ID',x.code)+row('Class',x.room)+'</div>'
  const back='<div class="dId back"><b>The Digital Canteen</b><div>Student identification<br>'+E(x.code)+'</div><div>If found, please return to '+E(school)+'.</div></div>'
  return front+(both?back:'')
 }).join('')
 // Keep page sizing local to this preview so reports and receipts are unaffected.
 const format='<style media="print">@page{size:'+(card?'85.6mm 54mm;margin:0':'A4 portrait;margin:12mm')+'}</style>'
 const note='<small class="dPrintNote">'+(card?'ID card':'A4 sheet')+' · '+(both?'Front &amp; back':'Front only')+' · 85.6 × 54 mm<br>Print at actual size. Replacement cards keep the same student ID.</small>'
 show('Print IDs · '+list.length,format+note+'<div class="dFaces '+(card?'dCardFeed':'dSheet')+'">'+cards+'</div>',btn('close','Close')+btn('native',printer+' '+(list.length===1?'Print ID':'Print IDs'),'smGold'))
 dlg.classList.add('dCards')
}
function click(e){
 const b=e.target.closest('[data-dir]');if(!b)return
 const [a,k,z]=b.dataset.dir.split(':'),i=+k,x=s[tab]?.[i]
 if(a==='keep'){dlg.querySelector('.dWarn').hidden=true;return}
 if(a==='discard')return close()
 if(a==='close'||a==='view'){if(!discard())return;if(a==='close')return close()}
 if(tab===staff&&['add','edit','access'].includes(a)){
  if(a!=='add'&&(!inside(x)||x.role==='School Manager'||x.archived))return
  close()
  history.replaceState(null,'','#Staff')
  host.routeHash=location.hash
  return TDCStaff.schoolPopup(a==='add'?'create':a,x?.code,msg=>{snapshot=read();s=JSON.parse(snapshot);rows();host.querySelector('[role=status]').textContent=msg||''})
 }
 if(a==='tab'){
  if(k===tab)return
  const filters={page}
  for(const el of host.querySelectorAll('.smPanel>.dTools :is(input,select)'))filters[el.name]=el.value
  directoryViews.set(tab,filters)
  history.replaceState(null,'','#'+tabs[k]);host.routeHash=location.hash;tab=k;page=directoryViews.get(k)?.page||0;picking=false;selected.clear();return draw()}
 if(a==='next'||a==='prev'){page+=a==='next'?1:-1;return rows()}
 if(a==='export'&&(read()!==snapshot||sessionStorage['ops6:School Manager']!==actor))return window.schoolNav.refresh()
 if(a==='export')return TDCReports636.xlsx(tabs[tab]+'.xlsx',[['Name','Reference',tab===student?'Grade':tab===parent?'Children':'Role','Status'],...result.map(({x,i})=>[x.name,x.code||x.id,details(x,i),state(x)])])
 if(a==='add'&&tab!==req)return edit(null,null)
 if(a==='print'){picking=true;return rows()}
 if(a==='stop'){picking=false;selected.clear();return rows()}
 if(a==='all'){selected=new Set(result.filter(r=>state(r.x)==='Active').map(r=>r.i));return rows()}
 if(a==='preview')return preview([...selected])
 if(a==='native'){if(snapshot!==read()||sessionStorage['ops6:School Manager']!==actor)return close();return window.print()}
 if(a==='unlink')return association(+z,s[tab][+z],i)
 if(!inside(x))return
 if(a==='pick'){selected.has(i)?selected.delete(i):selected.add(i);return rows()}
 if(a==='view')return view(i,x)
 if(x.role==='School Manager'||tab===req)return
 if(a==='one')return preview([i])
 if(a==='edit')return edit(i,x)
 if(a==='link')return association(i,x)
 if(['review','meal','block'].includes(a)){
  if(tab!==student||state(x)!=='Active')return
  if(a==='block')return addBlock(i,x)
  if(a==='meal')return parentalReview(i,x,+z)
  return review(i,x)
 }
 const title={restore:'Restore account',activate:'Reactivate',deactivate:'Deactivate',archive:'Archive'}[a]
 if(title)show(title,block(label(x),a==='restore'?'Restore to inactive status. Review relationships and permissions before reactivating.':a==='activate'?'This restores account access.':'Access will stop. Linked accounts and historical records will be preserved.','honey')+check('I reviewed this account, permissions and relationships')+field('Reason'),back(i)+submit(title,'smDanger'),v=>{
 valid(v.Reason.trim()&&v.confirmed&&!x.invitationPending,'Review this account and enter a reason.')
 valid(!x.state66||x.state66==='Active','TDC must review this restriction before reactivation.')
 x.archived=a==='archive';x.disabled=a!=='activate'
 save(x,title,v.Reason)
 })
}
host.onclick=click
draw()
}

// Both school review surfaces apply the same identity and activation checks.
window.decideRegistration=function(s,r,action,reason){
 const school=s.school
 const valid=(ok,message)=>{if(!ok)throw Error(message)}
 const duplicate=v=>[...s.staff,...s.parents,...s.students].some(u=>String(u.code).toUpperCase()===v.code||v.email&&u.email?.toLowerCase()===v.email)
 valid(s.managerRequests.includes(r)&&Rules641.inScope(s,r),'Request unavailable.')
 valid(!r.decision&&['Approve','Decline'].includes(action)&&reason.trim(),'Review the request and enter a reason.')
 if(action==='Approve'){
 const x={name:r.name,role:'Canteen Manager',school,code:'E'+(Math.max(200,...s.staff.map(u=>+String(u.code).slice(1)||0))+1),email:r.email?.toLowerCase(),phone:r.phone}
 valid((!r.role||r.role===x.role)&&!duplicate(x)&&!s.staff.some(u=>u.name.toLowerCase()===x.name.toLowerCase()),'Review this identity or role before proceeding.')
 Object.assign(x,{canteen:s.canteen,photo:r.photo}); TDCStaff.issueApproved(x,r.activationMethod||(r.email?'email':'temporary'))
 s.staff.push(x);r.code=x.code
 }
 r.decision=action;r.reason642=reason
}
