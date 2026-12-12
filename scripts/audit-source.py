"""Recheck public sources without touching private project inputs."""
import concurrent.futures
from datetime import datetime, timezone
import json
import re
from pathlib import Path
from time import sleep
from urllib.error import HTTPError, URLError
from urllib.request import Request, urlopen

ROOT = Path(__file__).resolve().parents[1]
DOIS = {
    'superscc':'10.1038/s41467-026-73054-8',
    'captain':'10.1038/s41467-026-72882-y',
    'mdcla':'10.1038/s41556-026-01971-3',
    'sctfbridge':'10.1038/s41467-025-64227-y',
    'sccafd':'10.1038/s41467-024-55213-x',
    'polyomino':'10.1101/gr.280532.125',
    'spagda':'10.1093/bib/bbae576',
    'scphase':'10.1186/s13073-026-01598-x',
}

def fetch(url):
    try:
        with urlopen(Request(url, headers={'User-Agent':'CellFate-Nexus-source-audit/1.0'}), timeout=12) as response:
            return response.status, response.headers, response.read(750000)
    except HTTPError as error:
        return error.code, error.headers, b''
    except (URLError, TimeoutError):
        return None, {}, b''

def lookup(key, doi):
    url='https://api.crossref.org/works/'+doi
    code, _, body=fetch(url)
    if code in (429, 502, 503):
        sleep(2)
        code, _, body=fetch(url)
    msg=json.loads(body)['message'] if code==200 else {}
    dates=msg.get('published',{}).get('date-parts',[[None]])
    return key, {
        'doi':doi, 'status':code, 'method':'Crossref REST GET', 'verifiedAt':datetime.now(timezone.utc).isoformat(timespec='seconds'),
        'title':(msg.get('title') or [None])[0], 'journal':(msg.get('container-title') or [None])[0],
        'year':dates[0][0], 'funders':[f.get('name') for f in msg.get('funder',[]) if f.get('name')],
    }

def main():
    with concurrent.futures.ThreadPoolExecutor(max_workers=12) as pool:
        sources = {key:pool.submit(fetch,url) for key,url in {
            'platform':'https://visual-simulation-platform.app.bio-it.tech/',
            'spagda':'https://api.github.com/repos/shenrb/SpaGDA',
            'readme':'https://raw.githubusercontent.com/shenrb/SpaGDA/HEAD/README.md',
            'release':'https://api.github.com/repos/shenrb/SpaGDA/releases/latest',
            'commit':'https://api.github.com/repos/shenrb/SpaGDA/commits/HEAD',
            'captainRepo':'https://api.github.com/repos/iamjiboya/CAPTAIN',
            'captainReadme':'https://api.github.com/repos/iamjiboya/CAPTAIN/readme',
            'captainRelease':'https://api.github.com/repos/iamjiboya/CAPTAIN/releases/latest',
            'captainCommit':'https://api.github.com/repos/iamjiboya/CAPTAIN/commits/HEAD',
        }.items()}
        pubs={key:pool.submit(lookup,key,doi) for key,doi in DOIS.items()}
        pc,headers,_=sources['platform'].result()
        gc,_,raw=sources['spagda'].result()
        repo=json.loads(raw) if gc==200 else {}
        rel,_,rel_data=sources['release'].result()
        cc,_,commit_data=sources['commit'].result()
        rc,_,readme=sources['readme'].result()
        now=datetime.now(timezone.utc).isoformat(timespec='seconds')
        captain_status,_,captain_body=sources['captainRepo'].result()
        captain_readme_status,_,captain_readme=sources['captainReadme'].result()
        captain_release_status,_,captain_release=sources['captainRelease'].result()
        captain_commit_status,_,captain_commit=sources['captainCommit'].result()
        captain=json.loads(captain_body) if captain_status==200 else {}
        result={
            'verifiedAt':now,
            'publications':dict(task.result() for task in pubs.values()),
            'platform':{'status':pc,'method':'HTTPS GET','verifiedAt':now,'headers':{
                k:headers.get(k) for k in ('Content-Security-Policy','X-Frame-Options','Access-Control-Allow-Origin')
            }},
            'captainRepository':{
                'status':captain_status,'method':'GitHub REST GET (repository identified in publisher code availability)',
                'verifiedAt':now,'url':captain.get('html_url'),'branch':captain.get('default_branch'),
                'license':(captain.get('license') or {}).get('spdx_id'),
                'releaseStatus':captain_release_status,
                'release':json.loads(captain_release).get('tag_name') if captain_release_status==200 else None,
                'commit':json.loads(captain_commit).get('sha') if captain_commit_status==200 else None,
                'readmeStatus':captain_readme_status,
                'readme':json.loads(captain_readme).get('html_url') if captain_readme_status==200 else None,
            },
            'repository':{'status':gc,'method':'GitHub REST GET','verifiedAt':now,'url':repo.get('html_url'),
                'branch':repo.get('default_branch'),'license':(repo.get('license') or {}).get('spdx_id'),
                'releaseStatus':rel, 'release':json.loads(rel_data).get('tag_name') if rel==200 else None,
                'commit':json.loads(commit_data).get('sha') if cc==200 else None,'readmeStatus':rc,
                'readme':repo.get('html_url')+'#readme' if rc==200 and repo.get('html_url') else None,
                'hasInstallCommands':bool(re.search(rb'pip install|conda create',readme)),
            },
        }
    if not all(entry['status']==200 for entry in result['publications'].values()) or any(
        result[key]['status']!=200 for key in ('repository','captainRepository')
    ):
        raise SystemExit('Incomplete source refresh. Review response codes before replacing the verified snapshot.')
    (ROOT/'content/source-audit.json').write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n',encoding='utf8')
    print(json.dumps(result,ensure_ascii=False,indent=2))

if __name__=='__main__':
    main()
