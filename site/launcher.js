const icons={
  chat:'<svg viewBox="0 0 64 64"><path fill="white" d="M32 8C-1 8 1 42 14 49L11 58L25 53C65 60 68 8 32 8"/><g fill="#0bb69b"><circle cx="21" cy="31" r="3.4"/><circle cx="32" cy="31" r="3.4"/><circle cx="43" cy="31" r="3.4"/></g></svg>',
  notes:'<svg viewBox="0 0 64 64"><path fill="#fff" d="M8 42L17 16L38 3L55 27L49 54L29 61Z"/><path fill="#dccaff" d="M38 3L27 30L29 61L8 42L17 16L22 36Z"/><path fill="#ae88ff" d="M27 30L43 21L49 54L29 61Z"/><path fill="#eee3ff" d="M38 3L43 21L27 30Z"/></svg>'
}
const $=s=>document.querySelector(s)
const dialog=$('dialog'), form=$('form'), list=$('#list'), fields=$('#fields')
const nameInput=form.elements.appName, address=form.elements.address
let custom=[],editing=-1
try{custom=JSON.parse(localStorage.shortcuts || '[]')}catch{}
function clock(){
  $('time').textContent=new Date().toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit'})
}
clock()
setInterval(clock,10000)
function button(label,action){
  const b=document.createElement('button')
  b.type='button'
  b.textContent=label
  b.onclick=action
  return b
}
function render(){
  const nav=$('nav')
  nav.replaceChildren()
  for(const app of [...defaults,...custom]){
    if(!/^https?:\/\//i.test(app.url))continue
    const link=document.createElement('a')
    link.className='tile'
    link.href=app.url
    link.target='_blank'
    link.rel='noopener noreferrer'
    link.title=new URL(app.url).hostname+' · Opens in new tab'
    const icon=document.createElement('i')
    icon.setAttribute('aria-hidden','true')
    if(icons[app.icon]){
      icon.className=app.icon
      icon.innerHTML=icons[app.icon]
    }else icon.textContent=Array.from(app.name)[0].toUpperCase()
    link.append(icon,app.name)
    nav.append(link)
  }
  const add=button('Add app',()=>edit())
  add.className='tile'
  const plus=document.createElement('i')
  plus.className='add'
  plus.setAttribute('aria-hidden','true')
  plus.textContent='+'
  add.prepend(plus)
  nav.append(add)
}
function edit(index=-1){
  editing=index
  $('h2').textContent=index<0?'Add app':'Edit app'
  list.hidden=true
  fields.hidden=false
  $('#remove').hidden=index<0
  nameInput.value=custom[index]?.name || ''
  address.value=custom[index]?.url || ''
  address.setCustomValidity('')
  nameInput.setCustomValidity('')
  dialog.showModal()
  nameInput.focus()
}
$('#manage').onclick=()=>{
  $('h2').textContent='Manage apps'
  fields.hidden=true
  list.hidden=false
  const info=document.createElement('p')
  info.textContent='Shared apps are managed in GitHub. Add or edit personal shortcuts here.'
  list.replaceChildren(info,...custom.map((a,i)=>button(a.name+'  ·  Edit',()=>edit(i))),button('+ Add app',()=>edit()))
  const repo=document.createElement('a')
  repo.href='https://github.com/khuongduy354/duystation/blob/main/site/apps.js'
  repo.textContent='View shared apps ↗'
  repo.target='_blank'
  repo.rel='noopener noreferrer'
  list.append(repo)
  dialog.showModal()
}
$('#close').onclick=()=>dialog.close()
function save(next){
  try{localStorage.shortcuts=JSON.stringify(next)}
  catch{return alert('Cannot save shortcuts. Allow browser storage and try again.')}
  custom=next
  render()
  dialog.close()
}
$('#remove').onclick=()=>save(custom.filter((_,i)=>i!==editing))
address.oninput=()=>address.setCustomValidity('')
nameInput.oninput=()=>nameInput.setCustomValidity('')
form.onsubmit=e=>{
  e.preventDefault()
  const name=nameInput.value.trim()
  if(!name)nameInput.setCustomValidity('Enter an app name.')
  const url=new URL(address.value)
  if(!['http:','https:'].includes(url.protocol))address.setCustomValidity('Use an HTTP or HTTPS URL.')
  if(!form.reportValidity())return
  const next=custom.slice()
  next[editing<0?next.length:editing]={name,url:url.href}
  save(next)
}
render()
