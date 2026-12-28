"""Find DOI candidates. Only an editor can promote them to the website."""
import hashlib, json, os, re, sys, time, unicodedata
import urllib.parse as url
import urllib.request as web
from pathlib import Path
import xml.etree.ElementTree as ET

ROOT = Path(__file__).resolve().parent
def read(name):
    return json.loads((ROOT / 'content' / (name+'.json')).read_text(encoding='utf8'))

def request(endpoint, fmt='application/json'):
    headers={'Accept':fmt,'User-Agent':'MARS-publications/1.0 (https://www.mars-group.org/)'}
    for attempt in range(3):
        try:
            with web.urlopen(web.Request(endpoint,headers=headers),timeout=22) as r:
                return json.load(r) if fmt=='application/json' else r.read()
        except (OSError,ValueError):
            if attempt==2:
                raise
            time.sleep(2**attempt)

def doi(s):
    s=re.sub(r'^(?:https?://(?:dx\.)?doi\.org/|doi:\s*)','',(s or '').strip(),flags=re.I).lower()
    return s if re.fullmatch(r'10\.\d{4,9}/[^\s<>"]+',s) else ''

def titlekey(s):
    return ''.join(x for x in unicodedata.normalize('NFKD',s.casefold()) if x.isalnum())

def orcid(profile):
    result=request('https://pub.orcid.org/v3.0/'+profile['orcid']+'/works')
    for group in result['group']:
        for ext in (group.get('external-ids') or {}).get('external-id',[]):
            if ext.get('external-id-type')=='doi' and ext.get('external-id-relationship') in ('self','version-of'):
                yield ext.get('external-id-value')

def dblp(profile):
    raw=request('https://api.dblp.org/v1/pid/'+profile['dblp']+'.xml','application/xml')
    for item in ET.fromstring(raw).iter('ee'):
        if 'doi.org/' in (item.text or ''):
            yield item.text

def openalex(profile):
    key=os.environ['OPENALEX_API_KEY']
    base='https://api.openalex.org/'
    author=request(base+'authors/https://orcid.org/'+profile['orcid']+'?'+url.urlencode({'api_key':key}))
    aid=author['id'].split('/')[-1]
    cursor='*'
    while cursor:
        params={'api_key':key,'filter':'author.id:'+aid,'select':'doi','per_page':100,'cursor':cursor}
        result=request(base+'works?'+url.urlencode(params))
        for work in result['results']:
            yield work.get('doi')
        cursor=result['meta'].get('next_cursor')
        if not result['results']:
            break

def crossref(identifier):
    m=request('https://api.crossref.org/works/'+url.quote(identifier,safe='/'))['message']
    if doi(m['DOI'])!=identifier:
        raise ValueError('DOI mismatch')
    date=m.get('published-print') or m.get('published') or m['issued']
    names=[' '.join(filter(None,[a.get('given'),a.get('family') or a.get('name')])) for a in m.get('author',[])]
    types={'journal-article':'Journal article','proceedings-article':'Conference paper','book-chapter':'Book chapter'}
    row={'id':'doi-'+hashlib.sha256(identifier.encode()).hexdigest()[:14],
         'year':date['date-parts'][0][0], 'type':types.get(m['type'],''),
         'title':re.sub('<[^>]+>','',m['title'][0]),'authors':names,
         'venue':(m.get('container-title') or [''])[0],'doi':identifier,'areas':[]}
    for key,src in [('volume','volume'),('number','issue'),('pages','page')]:
        if m.get(src):
            row[key]=str(m[src])
    return row

def collect(profiles):
    sources={}
    successful=0
    for name,p in profiles.items():
        if not p.get('discover'):
            continue
        for service,field in [(orcid,'orcid'),(dblp,'dblp'),(openalex,'orcid')]:
            if not p.get(field) or (service==openalex and not os.getenv('OPENALEX_API_KEY')):
                continue
            try:
                ids={doi(s) for s in service(p)}-{''}
                if not ids:
                    raise ValueError('No DOIs')
                successful+=1
                for identifier in ids:
                    sources.setdefault(identifier,[]).append(service.__name__+' · '+name)
            except Exception as err:
                print('::warning::'+service.__name__+' unavailable for '+name+' ('+type(err).__name__+')')
    if not successful:
        raise RuntimeError('No working profile source')
    return sources

def discover(existing, inbox, found, fetch=crossref):
    known={doi(r.get('doi')) for r in existing}
    titles={titlekey(r['title']) for r in existing}
    for row in inbox:
        known.add(doi(row.get('doi')))
        if row.get('title'):
            titles.add(titlekey(row['title']))
    result=list(inbox)
    failures=0
    for identifier in sorted(found):
        if not identifier or identifier in known:
            continue
        try:
            new=fetch(identifier)
        except Exception as err:
            failures+=1
            print('::warning::Metadata unavailable for '+identifier+' ('+type(err).__name__+')')
            continue
        title=titlekey(new['title'])
        if title and title not in titles:
            titles.add(title)
            result.append(dict(new, sources=found[identifier], decision='pending'))
        if fetch is crossref:
            time.sleep(0.3)
    if failures and len(result)==len(inbox):
        raise RuntimeError('Some metadata could not be collected. Retry later.')
    return result

def main():
    file=ROOT/'review.json'
    inbox=json.loads(file.read_text(encoding='utf8'))
    if len(sys.argv)>1:
        manual=doi(sys.argv[1])
        if not manual:
            raise ValueError('Expected DOI')
        sources={manual:['manual']}
    else:
        sources=collect(read('researchers'))
    new=discover(read('publications'),inbox,sources)
    print(len(new)-len(inbox),'new candidates')
    if new!=inbox:
        file.write_text(json.dumps(new,ensure_ascii=False,indent=2)+'\n',encoding='utf8')

if __name__=='__main__':
    main()
