'use strict'
const form = document.getElementById('filters')
const articles = [...document.querySelectorAll('.paper')]
const statusText = document.getElementById('results')
const download = document.getElementById('exportBib')
const normal = value => value.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()
const citation = a => a.querySelector('pre').textContent
function filter(update=false) {
  const params = new URLSearchParams()
  for (const [key,value] of new FormData(form)) if(value.trim()) params.set(key,value.trim())
  let count=0
  for (const a of articles) {
    const hit = [...params].every(([k,v])=>{
      if(k==='q') return normal(v).split(/\s+/).every(word=>normal(a.textContent+' '+a.dataset.author).includes(word))
      if(k==='author') return a.dataset.author.split('|').includes(v)
      if(k==='year'||k==='kind') return a.dataset[k]===v
      return a.dataset[k].split(' ').includes(v)
    })
    a.hidden=!hit
    if(hit) count++
  }
  statusText.textContent = count ? count+' of '+articles.length+' publications' : 'No matches. Try clearing filters.'
  download.hidden=!count
  if(update) history.replaceState(null,'',location.pathname+(params.size?'?'+params:''))
}
form.hidden=false
for(const [key,value] of new URLSearchParams(location.search)) {
  const control = form.elements.namedItem(key)
  if(control && (key==='q'||[...control.options].some(o=>o.value===value))) control.value=value
}
form.oninput=()=>filter(true)
form.onsubmit=event=>event.preventDefault()
form.onreset=()=>setTimeout(()=>filter(true),0)
download.onclick=()=>{
  const text=articles.filter(a=>!a.hidden).map(citation).join('\n\n')
  const url=URL.createObjectURL(new Blob([text+'\n'],{type:'application/x-bibtex'}))
  const a=document.createElement('a')
  a.href=url
  a.download='MARS-publications.bib'
  a.click()
  setTimeout(()=>URL.revokeObjectURL(url),2000)
}
for(const article of articles) {
  const button=article.querySelector('.copybib')
  button.hidden=false
  button.onclick=async()=>{
    try {
      await navigator.clipboard.writeText(citation(article))
      button.textContent='Copied'
    } catch {
      article.querySelector('details').open=true
      const range=document.createRange()
      range.selectNodeContents(article.querySelector('pre'))
      window.getSelection().removeAllRanges()
      window.getSelection().addRange(range)
      button.textContent='Selected for copying'
    }
    setTimeout(()=>button.textContent='Copy BibTeX',2500)
  }
}
filter()
