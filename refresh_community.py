"""Collect minimal public post metadata using Reddit OAuth. Never persist account names or post text."""
import base64
import json
import os
import re
import time
from datetime import datetime, timezone
from pathlib import Path
from urllib.error import HTTPError
from urllib.parse import urlencode
from urllib.request import Request, urlopen

REGIONS={'UniUK':'GB','StudyInGermany':'DE','Finland':'FI','japanlife':'JP','studyInIreland':'IE'}
FORUMS=['gradadmissions','studyabroad','f1visa','gradschool','GRE','IELTS',*REGIONS]
TOPICS={'Visa timelines':r'\bvisa|permit','Living costs':r'\bbudget|expenses','Housing':r'\brent|housing','Funding':r'funding|scholarship','Interview experience':r'interview','Language tests':r'\bIELTS|TOEFL|language test','Admissions':r'admit|admission|offer|rejection'}
def fetch(req):
    for attempt in range(3):
        try:
            with urlopen(req,timeout=25) as res:
                result=json.load(res)
                if float(res.headers.get('X-Ratelimit-Remaining',100))<3:
                    time.sleep(min(float(res.headers.get('X-Ratelimit-Reset',60))+1,610))
                return result
        except HTTPError as err:
            if err.code!=429 or attempt==2:raise
            delay=float(err.headers.get('Retry-After',60))
            if delay>610:raise
            time.sleep(max(1,delay))
def collect():
    ident=os.environ.get('REDDIT_CLIENT_ID');secret=os.environ.get('REDDIT_CLIENT_SECRET')
    if not ident or not secret:
        print('Reddit collector inactive: approved app credentials have not been configured.');return
    ua=os.environ.get('REDDIT_USER_AGENT') or 'web:nexus27.research:2.1 (public postgraduate research; srijita-singh/nexus-27)'
    auth=base64.b64encode((ident+':'+secret).encode()).decode()
    data=fetch(Request('https://www.reddit.com/api/v1/access_token',data=urlencode({'grant_type':'client_credentials'}).encode(),headers={'User-Agent':ua,'Authorization':'Basic '+auth}))
    headers={'User-Agent':ua,'Authorization':'Bearer '+data['access_token']}
    today=datetime.now(timezone.utc).date().isoformat();rows={}
    for forum in FORUMS:
        result=fetch(Request(f'https://oauth.reddit.com/r/{forum}/new?limit=15&raw_json=1',headers=headers))
        for item in result['data']['children']:
            p=item['data'];pid=p.get('id','')
            if not re.fullmatch('[a-z0-9]+',pid) or p.get('crosspost_parent') or p.get('over_18') or p.get('removed_by_category') or p.get('author') in ('[deleted]',None) or p.get('stickied'):continue
            topic=next((k for k,v in TOPICS.items() if re.search(v,p.get('title',''),re.I)),None)
            if not topic:continue
            rows[pid]=dict(url=f'https://www.reddit.com/comments/{pid}/',posted=datetime.fromtimestamp(p['created_utc'],timezone.utc).date().isoformat(),retrieved=today,subreddit=forum,topic=topic,sentiment='Unclassified',summary=f'This post discusses {topic.lower()}. Read the original for the author’s experience.',country=REGIONS.get(forum,''),programme='',claim='',independent='no',ai='metadata')
        time.sleep(1)
    path=Path(__file__).with_name('community-feed.json');tmp=path.with_suffix('.tmp')
    tmp.write_text(json.dumps(dict(version=1,retrieved_on=today,records=list(rows.values())),indent=2)+'\n');tmp.replace(path)
if __name__=='__main__':collect()
