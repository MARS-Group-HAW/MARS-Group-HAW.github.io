(()=>{
const byId=id=>document.getElementById(id)
function filters(id,fn){
 const buttons=[...byId(id).querySelectorAll('button')]
 buttons.forEach(b=>b.onclick=()=>{
  buttons.forEach(o=>o.setAttribute('aria-pressed',String(o===b)))
  fn(b.dataset.value)
 })
}
if(byId('degrees')) filters('degrees',d=>document.querySelectorAll('#catalog details').forEach(t=>t.hidden=!!d&&d!==t.dataset.degree))
if(!byId('query'))return
let kind='',expanded=false
const input=byId('query'),more=byId('more'),clear=byId('clear'),works=[...document.querySelectorAll('.work')]
const norm=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')
function show(){
 const words=norm(input.value.trim()).split(/\s+/)
 let count=0
 works.forEach(w=>{
 const hit=(!kind||kind===w.dataset.kind)&&words.every(x=>norm(w.innerText||w.textContent).includes(x))
 w.hidden=!hit||(++count>6&&!expanded)
 })
 byId('matches').textContent=count?Math.min(count,expanded?count:6)+' of '+count+' works':'No matches. Try another title, author or year.'
 more.hidden=count<=6
 more.textContent=expanded?'Show fewer ↑':'Show all '+count+' results ↓'
 clear.hidden=!kind&&!input.value
}
filters('kinds',k=>{kind=k;expanded=false;show()})
input.oninput=()=>{expanded=false;show()}
clear.onclick=()=>{input.value='';byId('kinds').querySelector('button').click();input.focus()}
more.onclick=()=>{expanded=!expanded;show();(expanded?works.filter(w=>!w.hidden)[6]:input).focus()}
document.querySelectorAll('.work img').forEach(img=>{img.onerror=()=>img.hidden=true;if(img.complete&&!img.naturalWidth)img.hidden=true})
show()
})()
if (location.hash) {
  const item = document.getElementById(location.hash.slice(1))
  if (item?.matches('details')) item.open = true
}
