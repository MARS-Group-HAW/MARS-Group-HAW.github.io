import os
from unittest.mock import patch
import discover as app

pid='10.1000/test'
profile={'orcid':'0000-0002-8200-5141','dblp':'183/8239','discover':True}

def fixture(url,*args):
    if 'pub.orcid' in url:
        return {'group':[{'external-ids':{'external-id':[{'external-id-type':'doi','external-id-relationship':'self','external-id-value':pid.upper()}]}}]}
    if 'api.dblp' in url:
        return b'<dblpperson><r><article><ee>https://doi.org/10.1000/test</ee></article></r></dblpperson>'
    if 'authors/' in url:
        return {'id':'https://openalex.org/A123'}
    if 'api.openalex' in url:
        return {'results':[{'doi':'https://doi.org/'+pid}],'meta':{'next_cursor':None}}
    assert 'api.crossref.org' in url
    return {'message':{'DOI':pid,'issued':{'date-parts':[[2026]]},'title':['Example work'],
        'type':'journal-article','container-title':['Demo'], 'author':[{'given':'A','family':'B'}]}}

with patch.dict(os.environ,OPENALEX_API_KEY='test'),patch.object(app,'request',fixture):
    found=app.collect({'Example':profile,'Skip':{'orcid':'x'}})
    assert list(found)==[pid] and len(found[pid])==3
    pending=app.discover([],[],found)
    assert pending[0]['decision']=='pending' and pending[0]['authors']==['A B']
    assert app.discover([],pending,found)==pending
    assert app.discover([{'title':'Example Work!'}],[],found)==[]
    assert app.discover([{'title':'Different','doi':'https://doi.org/'+pid.upper()}],[],found)==[]
print('Offline discovery tests passed')

# Exercise editorial decisions in the actual static builder, without editing the checkout.
import tempfile, shutil, subprocess, json
from pathlib import Path
with tempfile.TemporaryDirectory() as tmp:
    root=Path(tmp)
    shutil.copytree(app.ROOT,root/'portal')
    shutil.copytree(app.ROOT.parent/'src/pages/student-work',root/'src/pages/student-work')
    shutil.copy2(app.ROOT.parent/'src/pages/team.md',root/'src/pages/team.md')
    for decision in ['pending','rejected','approved']:
        entry=dict(pending[0],decision=decision,areas=['agents'])
        (root/'portal/review.json').write_text(json.dumps([entry]))
        subprocess.run(['node','portal/build.cjs','test-build'],check=True,cwd=root,stdout=subprocess.DEVNULL)
        catalogue=(root/'test-build/publications/index.html').read_text()
        assert ('Example work' in catalogue)==(decision=='approved')
print('Publication review gate passed')
