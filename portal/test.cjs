const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const {execFileSync} = require('node:child_process');
const out = fs.mkdtempSync(path.join(os.tmpdir(), 'mars-'));
try {
  const pages = require('./content/site.json').pages;
  const topics = require('./content/topics.json');
  const read = p => fs.readFileSync(path.join(out,p,'index.html'),'utf8');
  fs.mkdirSync(path.join(out,'docs'));
  fs.writeFileSync(path.join(out,'docs/index.html'),'existing documentation');
  execFileSync(process.execPath,[path.join(__dirname,'build.cjs'),out],{stdio:'inherit'});
  assert.equal(read('docs'),'existing documentation');
  for(const name of Object.keys(pages)) {
    const html = read(name==='home'?'':name);
    assert.equal((html.match(/<h1>/g)||[]).length,1,name);
    assert(!/{{\w+}}/.test(html));
    for(const [,url] of html.matchAll(/(?:href|src)="(\/[^"]*)"/g)) {
      assert(fs.existsSync(path.join(out,url.split(/[?#]/)[0],url.endsWith('/')?'index.html':'')),url);
    }
  }
  const question = require('./content/site.json').mission.question;
  assert(question && question.endsWith('?'));
  const hero = read('').split('<div class="controls">')[0];
  assert(hero.includes('<h1>') && hero.includes('<p>'+question+'</p>'));
  assert(read('research').includes('<p>'+question+'</p>'));
  const project = read('projects/smartopenhamburg');
  for (const page of ['', 'research', 'framework']) assert(read(page).includes('href="/projects/smartopenhamburg/"'));
  assert(project.includes('id="transfer"') && !/{{[a-zA-Z0-9_][a-zA-Z0-9_]*}}/.test(project));
  for (const [,url] of project.matchAll(/(?:href|src)="(\/[^"]*)"/g)) {
    const [route,anchor] = url.split('#');
    assert(fs.existsSync(path.join(out,route)),url);
    if(anchor) assert(read(route).includes('id="'+anchor+'"'),url);
  }
  const review = require('./review.json');
  const pubs = require('./content/publications.json').concat(review.filter(p=>p.decision==='approved'));
  for(const p of review.filter(p=>p.decision!=='approved')) assert(!read('publications').includes('id="paper-'+p.id+'"'));
  const catalogue = read('publications');
  for(const [,anchor] of project.matchAll(/href="#([^"]+)"/g)) assert(project.includes('id="'+anchor+'"'),anchor);
  for(const p of pubs.filter(p=>p.projects?.smartopenhamburg)) {
    assert.equal(project.split('id="study-'+p.id+'"').length,2,p.id);
    assert(project.includes('/publications/#paper-'+p.id));
  }
  for(const file of require('./content/project-work.json').smartopenhamburg) assert(project.includes('/'+file+'"'),file);
  assert.equal((project.match(/<pre>@/g)||[]).length,pubs.filter(p=>p.projects?.smartopenhamburg).length);
  for(const item of pubs) {
    assert(catalogue.includes('id="paper-'+item.id+'"'));
    if(item.featured) assert(read('').includes('/publications/#paper-'+item.id));
    if(item.doi) assert(catalogue.includes('https://doi.org/'+item.doi));
  }
  for(const area of require('./content/research.json')) {
    assert(pubs.some(p=>p.areas.includes(area.id)));
    assert(read('research').includes('/publications/?area='+area.id));
  }
  assert.equal((catalogue.match(/class="paper"/g)||[]).length,pubs.length);
  assert.equal((catalogue.match(/<pre>@/g)||[]).length,pubs.length);
  assert(read('people').includes('author=Daniel%20Glake'));
  const directory = read('people');
  const source = fs.readFileSync(path.join(__dirname,'../src/pages/team.md'),'utf8');
  assert.equal((directory.match(/<li>/g)||[]).length+1,(source.match(/<TeamProfileCard\b/g)||[]).length);
  const offers = read('thesis-topics');
  for(const t of topics) assert(offers.includes('id="' + t.id + '"'));
  assert.equal((offers.match(/mailto:/g)||[]).length, topics.length);
  const work = read('student-work');
  const files = Array.from(work.matchAll(/href="([^"]+\.pdf)"/g),m=>m[1]);
  assert(files.length>0 && files.length===new Set(files).size);
  for(const kind of ['ba','ma','poster']) assert(work.includes('data-kind="'+kind+'"'));
  console.log('Navigation, local assets, topics, archive and documentation checks passed.');
} finally {
  fs.rmSync(out,{recursive:true,force:true});
}
