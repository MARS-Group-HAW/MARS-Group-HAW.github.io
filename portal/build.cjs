// Build the public research pages alongside the documentation. Node built-ins only.
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const out = path.resolve(process.argv[2] || 'build');
const read = file => fs.readFileSync(path.join(__dirname, file), 'utf8');
const data = name => JSON.parse(read('content/' + name + '.json'));
const {email, pages, mission} = data('site');
const escape = value => String(value).replaceAll('&', '&amp;').replaceAll('<','&lt;')
  .replaceAll('>','&gt;').replaceAll('"','&quot;');
const href = slug => slug === 'smartopenhamburg' ? '/projects/smartopenhamburg/' : slug === 'home' ? '/' : '/' + slug + '/';

function archiveItems(file) {
  // Read the same StudentWork entries used by the existing Docusaurus pages.
  const source = read('../src/pages/student-work/' + file + '.md')
    .replace(/<!--[\s\S]*?-->/g, '');
  return source.split(/<StudentWork\b/).slice(1).map(block => {
    const attrs = block.split('/>')[0];
    const get = key => {
      const match = [...attrs.matchAll(/(\w+)\s*=\s*(["'])(.*?)\2/gs)].find(m => m[1] === key);
      assert(match, 'Missing ' + key + ' in ' + file);
      return match[3].trim();
    };
    const kind = file === 'posters' ? 'poster' : get('type');
    const term = get('semesterYear');
    const labels = {ba:'Bachelor’s thesis', ma:'Master’s thesis', poster:'Master poster'};
    assert(labels[kind] && /^(ss|ws)\d{4}$/.test(term), 'Invalid type or semester in ' + file);
    const asset = key => {
      const url = get(key);
      assert(url.startsWith('/img/student-work/'), 'Expected student-work asset');
      return 'https://www.mars-group.org' + escape(url);
    };
    const img = kind === 'poster' ? '<img loading="lazy" alt="" src="' + asset('pathImage') + '">' : '';
    const period = (term.startsWith('ss') ? 'Summer ' : 'Winter ') + term.slice(2);
    return {
      pdf: get('pathPdf').split('/').pop(),
      date: term.slice(2) + term.slice(0,2),
      html: '<a class="work" data-kind="' + kind + '" href="' + asset('pathPdf') + '" target="_blank" rel="noopener">' +
        img + '<span><small>' + labels[kind] + ' · ' + period + '</small><strong>' +
        escape(get('title')) + '</strong>' + escape(get('author')) + '</span><b>PDF →</b></a>'
    };
  });
}
const ids = new Set();
function topic(item) {
  const {id,title,question,task,skills,result} = item;
  assert(/^[BM]\d+$/.test(id) && !ids.has(id), 'Invalid or duplicate ID ' + id);
  ids.add(id);
  assert([title,question,task,skills,result].every(Boolean), 'Incomplete topic ' + id);
  const subject = id + ' · ' + title;
  const draft = [
    'Dear Prof. Clemen,', '', 'I am interested in ' + subject + '.', '',
    'Degree programme and preferred start:',
    'Relevant skills or previous work:',
    'My proposed approach in 3–5 sentences:',
    'Data I can use and how I would evaluate the result:',
    'One question I still have:', '', 'Best regards,'
  ].join('\n');
  const mail = 'mailto:' + email + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(draft);
  return `<details id="${id}" data-degree="${id[0]}">
    <summary><span class="num">${id}</span><span>${escape(title)}</span></summary>
    <div class="brief"><h4>${escape(question)}</h4><p>${escape(task)}</p>
    <h5>Useful background</h5><p>${escape(skills)}</p>
    <h5>Expected outcome</h5><p>${escape(result)}</p>
    <a class="link" href="${escape(mail)}">Draft an enquiry about ${id} →</a></div>
  </details>`;
}

const works = ['theses','posters'].flatMap(archiveItems).sort((a,b) => b.date.localeCompare(a.date));
const pubs = require('./library.cjs')({data,read,escape});
function directory() {
  const source = read('../src/pages/team.md').replace(/<!--[\s\S]*?-->/g, '');
  return source.split(/^## /m).slice(1).map(section => {
    const group = section.split('\n')[0].trim();
    const names = section.split(/<TeamProfileCard\b/).slice(1).map(card => {
      const match = card.match(/\bname\s*=\s*["']([^"']+)["']/);
      assert(match, 'Missing team member name');
      return match[1].trim();
    }).filter(name => name !== 'Thomas Clemen');
    if (!names.length) return '';
    const list = names.map(name => '<li>' + escape(name) + pubs.profile(name) + '</li>').join('');
    return `<details open><summary>${escape(group)} <small> ${names.length}</small></summary><ul>${list}</ul></details>`;
  }).join('\n');
}

function selectedWork(project) {
  const files = data('project-work')[project];
  const selected = works.filter(w=>files.includes(w.pdf));
  assert(files.length === new Set(files).size && files.every(f=>selected.filter(w=>w.pdf===f).length===1),
    'Check student PDF filenames for ' + project);
  return selected.map(w=>w.html).join('\n');
}
const fields = {
  sohPapers: pubs.projectPapers('smartopenhamburg','project'),
  sohRelated: pubs.projectPapers('smartopenhamburg','related'),
  sohStudents: selectedWork('smartopenhamburg'),
  groupName: escape(mission.name),
  headline: escape(mission.headline).replace('Predictive Digital Twins', '<em>Predictive Digital Twins</em>'),
  statement: escape(mission.statement),
  question: escape(mission.question),
  people: directory(),
  leadLinks: pubs.profile('Thomas Clemen'),
  library: pubs.library,
  picks: pubs.picks,
  email: escape(email),
  topics: data('topics').map(topic).join('\n'),
  archive: works.map(w => w.html).join('\n'),
  resources: data('resources').map(r => {
    assert(r.url.startsWith('https://') || r.url.startsWith('/'));
    return `<a href="${escape(r.url)}">${escape(r.title)}</a>`;
  }).join('\n'),
  research: data('research').map((r,i) =>
    `<div class="topic"><span class="num">${String(i+1).padStart(2,'0')} / ${escape(r.label)}</span>
    <h3>${escape(r.title)}</h3><p>${escape(r.text)}</p>
    ${r.topic && ids.has(r.topic) ? '<a class="link" href="/thesis-topics/#' + r.topic + '">Related thesis · ' + r.topic + ' →</a>' : ''}<span class="link">${pubs.areaLink(r)}</span></div>`).join('\n')
};

function render(slug, label) {
  const home = slug === 'home';
  const content = read('content/' + slug + '.html').replace(/{{(\w+)}}/g, (_, key) => {
    assert(Object.hasOwn(fields,key), 'Unknown placeholder ' + key);
    return fields[key];
  });
  const nav = Object.entries(pages).filter(([id]) => id !== 'home').map(([id,name]) =>
    `<a href="${href(id)}"${id===slug?' aria-current="page"':''}${id==='contact'?' class="btn"':''}>${escape(name)}</a>`).join('\n');
  const studentLinks = ['thesis-topics','student-work'].map(id =>
    `<a href="${href(id)}"${id===slug?' aria-current="page"':''}>${escape(pages[id])}</a>`).join('');
  const menu = nav.replace(/<a href="\/thesis-topics\/".*?<\/a>\s*<a href="\/student-work\/".*?<\/a>/,
    `<details class="students-menu"><summary>Students</summary><div>${studentLinks}</div></details>`);
  const title = home ? fields.groupName : escape(label) + ' · MARS';
  const body = home ? content : `<div class="page wrap">
    <div class="crumb"><a href="/">Home</a> / ${escape(label)}</div>
    <div class="${slug}-body">${content}</div></div>`;
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
${home ? '<meta name="description" content="' + fields.statement + '">' : ''}
${slug === 'smartopenhamburg' ? '<meta name="description" content="Explore how AI agents and geospatial foundation models could help transfer Hamburg’s simulation components to new regions and applications.">' : ''}
<title>${title} · HAW Hamburg</title>
<link rel="icon" href="/portal-assets/mars-logo.png">
<link rel="stylesheet" href="/portal-assets/site.css">
<link rel="stylesheet" href="/portal-assets/students.css">
</head><body>
<header class="wrap"><a class="brand" href="/" aria-label="MARS home">
<img class="full" src="/portal-assets/mars-full.webp" alt="MARS · Multi-Agent Research &amp; Simulation">
<span class="compact"><img src="/portal-assets/mars-logo.png" alt="" width="44" height="44">MARS</span></a>
<button id="menu" aria-expanded="false" aria-controls="navigation">Menu</button>
<nav id="navigation">${menu}</nav></header>
<main class="${home?'home':'inner '+slug}">${body}</main>
<footer class="wrap"><div class="row"><strong>MARS · HAW Hamburg</strong>
${home?'<span class="small">Illustrative network · Map data from <a href="https://www.naturalearthdata.com/">Natural Earth</a></span>':''}
<a href="https://github.com/MARS-Group-HAW/">GitHub</a>
<a href="https://www.mars-group.org/imprint/">Imprint</a></div></footer>
<script src="/portal-assets/menu.js"></script>
${home ? '<script src="/portal-assets/earth.js"></script>' : ''}
${['thesis-topics','student-work'].includes(slug)?'<script src="/portal-assets/students.js"></script>':''}
${slug === 'publications' ? '<script src="/portal-assets/publications.js"></script>' : ''}
${slug === 'smartopenhamburg' ? '<script src="/portal-assets/transfer.js"></script>' : ''}
</body></html>`;
}

fs.cpSync(path.join(__dirname,'assets'),path.join(out,'portal-assets'),{recursive:true});
// Keep the published project URL. As with home, replace the Docusaurus output after build.
const routes = {...pages, smartopenhamburg: 'SmartOpenHamburg'};
for (const [slug,label] of Object.entries(routes)) {
  assert(/^[a-z-]+$/.test(slug));
  const folder = path.join(out,href(slug));
  fs.mkdirSync(folder,{recursive:true});
  fs.writeFileSync(path.join(folder,'index.html'),render(slug,label));
}
console.log('MARS pages:',Object.keys(routes).length,'Topics:',ids.size,'Student work:',works.length);
