const assert = require('node:assert/strict');

module.exports = ({data, read, escape:e}) => {
  const approved = JSON.parse(read('review.json')).filter(p=>p.decision==='approved');
  const papers = data('publications').concat(approved).sort((a,b) => b.year-a.year);
  const areas = data('research');
  const researchers = data('researchers');
  const authors = new Set(papers.flatMap(p=>p.authors));
  const canonical = name => Object.keys(researchers).find(n=>researchers[n].aliases?.includes(name)) || name;
  const page = '/publications/';
  const link = (url, label) => {
    assert(/^https:\/\//.test(url) || url.startsWith(page));
    return `<a href="${e(url)}">${e(label)}</a>`;
  };
  const names = new Set([...authors].map(canonical));
  const query = (field,value) => page+'?'+field+'='+encodeURIComponent(value);
  const team = read('../src/pages/team.md').split(/<TeamProfileCard\b/).slice(1);
  function profile(name) {
    const card = team.find(s=>s.includes('name="'+name+'"'))?.split('/>')[0] || '';
    const p = researchers[name] || {};
    const links = [];
    if(p.orcid) links.push(link('https://orcid.org/'+p.orcid,'ORCID'));
    if(p.dblp) links.push(link('https://dblp.org/pid/'+p.dblp+'.html','DBLP'));
    for (const [field,label] of Object.entries({googleScholar:'Google Scholar',researchGate:'ResearchGate',linkedIn:'LinkedIn'})) {
      const url = card.match(new RegExp(field+'="([^"]+)"'))?.[1];
      if(url?.startsWith('https://')) links.push(link(url,label));
    }
    if(names.has(name)) links.push(link(query('author',name),'Publications'));
    return links.length ? '<div class="profiles">'+links.join(' ')+'</div>' : '';
  }
  const keys = new Set(), dois = new Set();
  const types = {'Journal article':'article','Conference paper':'inproceedings','Book chapter':'incollection'};
  function bib(p) {
    const fields = {title:'{'+p.title+'}',author:p.authors.join(' and '),year:p.year,
      [types[p.type]==='article'?'journal':'booktitle']:p.venue,
      volume:p.volume,number:p.number,pages:p.pages?.replaceAll('–','--'),publisher:p.publisher,
      isbn:p.isbn,doi:p.doi,url:p.record||p.pdf};
    const lines = Object.entries(fields).filter(([,v])=>v).map(([k,v])=>'  '+k+' = {'+
      String(v).replace(/([&%#])/g,'\\$1')+'}');
    return '@'+types[p.type]+'{mars-'+p.id+',\n'+lines.join(',\n')+'\n}';
  }
  const yearVenue = p=>[p.venue,p.volume && p.volume+(p.number?'('+p.number+')':''),p.pages].filter(Boolean).join(' · ');
  function entry(p) {
    assert(/^[a-z0-9-]+$/.test(p.id) && !keys.has(p.id) && types[p.type] && p.title && p.year && p.venue && p.authors.length);
    assert(p.areas.length && p.areas.every(a=>areas.some(r=>r.id===a)));
    keys.add(p.id);
    const links = [];
    if(p.doi) {
      assert(/^10\.\d{4,9}\/\S+$/.test(p.doi) && !dois.has(p.doi.toLowerCase()));
      dois.add(p.doi.toLowerCase());
      links.push(link('https://doi.org/'+p.doi,'DOI'));
    }
    for(const [k,l] of Object.entries({pdf:'PDF',code:'Code',dataset:'Dataset',project:'Project',record:'Record'}))
      if(p[k]) links.push(link(p[k],l));
    assert(links.length);
    const flags=[p.open?'open':'',p.code?'code':'',p.dataset?'dataset':'',p.pdf?'pdf':'',p.featured?'featured':''];
    return `<article id="paper-${p.id}" class="paper" data-year="${p.year}" data-area="${p.areas.join(' ')}" data-kind="${e(p.type)}" data-author="${e(p.authors.map(canonical).join('|'))}" data-flags="${flags.join(' ')}" data-doi="${e(p.doi||'')}">
      <div class="year">${p.year}</div><div class="citation">
      <div class="num">${e(p.type)}${p.open?' · Open access':''}</div>
      <h2>${e(p.title)}</h2>
      <p>${p.authors.map(a=>link(query('author',canonical(a)),a)).join(', ')}</p>
      <p class="venue">${e(yearVenue(p))}${p.note?' · '+e(p.note):''}</p>
      <div class="profiles">${links.join(' ')} <button type="button" class="copybib" hidden>Copy BibTeX</button></div>
      <details><summary>BibTeX</summary><pre>${e(bib(p))}</pre></details>
      </div></article>`;
  }
  const options = pairs => pairs.map(([key,label])=>`<option value="${e(key)}">${e(label)}</option>`).join('');
  const select = (key,label,pairs)=>`<label>${label}<select name="${key}"><option value="">All</option>${options(pairs)}</select></label>`;
  const same = arr => [...new Set(arr)].map(x=>[x,x]);
  const featured = papers.filter(p=>p.featured);
  const picks = `<section class="wrap picks"><div class="tag">Selected publications</div>
    <div class="pickgrid">${featured.map(p=>`<a href="/publications/#paper-${p.id}"><small>${p.year} · ${e(p.venue)}</small><strong>${e(p.featured)} →</strong><span>${e(p.title)}</span></a>`).join('')}</div>
    <a class="link" href="/publications/">Browse publications →</a></section>`;
  const library = `<form id="filters" hidden>
    <label class="paper-search">Search<input type="search" name="q" placeholder="Title, author, venue or DOI"></label>
    ${select('year','Year',same(papers.map(p=>p.year)))}
    ${select('area','Research area',areas.map(a=>[a.id,a.label]))}
    ${select('author','Author',same([...names].sort((a,b)=>a.localeCompare(b))))}
    ${select('kind','Type',same(papers.map(p=>p.type)))}
    ${select('flags','Availability',[['open','Open access'],['pdf','PDF'],['code','Code'],['dataset','Dataset'],['featured','Selected on homepage']])}
    <button class="btn" type="reset">Clear filters</button>
    </form>
    <div class="bibbar"><span id="results" role="status">${papers.length} publications</span><button hidden class="link" id="exportBib">Download BibTeX ↓</button></div>
    <div id="papers">${papers.map(entry).join('\n')}</div>
    <small>Open access and resource filters only include verified links or access information. Publication years follow the issue or proceedings where available.</small>`;
  function projectPapers(slug, group) {
    return papers.filter(p => p.projects?.[slug]?.group === group).map(p => {
      const note = p.projects[slug].contribution;
      assert(note, 'Missing contribution for ' + p.id);
      const urls = {DOI:p.doi && 'https://doi.org/'+p.doi, PDF:p.pdf, Dataset:p.dataset, Code:p.code, Record:p.record};
      const links = Object.entries(urls).filter(([,url])=>url).map(([label,url])=>link(url,label));
      return `<article class="soh-paper" id="study-${p.id}">
        <div class="num">${p.year} · ${e(p.venue)}</div>
        <h3><a href="/publications/#paper-${p.id}">${e(p.title)}</a></h3>
        <p class="small">${e(p.authors.join(', '))}</p>
        <p>${e(note)}</p>
        <div class="profiles">${links.join(' ')} ${link(page+'#paper-'+p.id,'Full citation')}</div>
        <details><summary>BibTeX</summary><pre>${e(bib(p))}</pre></details>
      </article>`;
    }).join('\n');
  }
  return {library,picks,profile,projectPapers,areaLink:r=>link(query('area',r.id),'Related publications →')};
};
