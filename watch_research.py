"""Read only supported publisher fields and publish proposals. Never edit the research catalogue."""
import json
import re
from datetime import datetime,timezone
from html.parser import HTMLParser
from pathlib import Path
from urllib.request import Request,urlopen

ROOT=Path(__file__).resolve().parent
class VisibleText(HTMLParser):
    def __init__(self):
        super().__init__();self.parts=[];self.hidden=0
    def handle_starttag(self,tag,attrs):
        if tag in ('script','style'):self.hidden+=1
    def handle_endtag(self,tag):
        if tag in ('script','style') and self.hidden:self.hidden-=1
    def handle_data(self,text):
        if not self.hidden:self.parts.append(text)
def extract_helsinki(html):
    p=VisibleText();p.feed(html);text=' '.join(' '.join(p.parts).split());out={}
    fee=re.search(r'Tuition fee per year.{0,100}?non[- ]EU/EEA.{0,40}?(\d[\d ,]*?)\s*EUR',text,re.I)
    if fee:out['tuition_amount']=int(re.sub(r'\D','',fee[1]))
    end=re.search(r'Application period.{0,150}?Ends:\s*(\d{1,2} [A-Za-z]+ 20\d\d)',text,re.I)
    if end:
        for fmt in ('%d %b %Y','%d %B %Y'):
            try:out['deadline']=datetime.strptime(end[1],fmt).date().isoformat();break
            except ValueError:pass
    return out
def refresh():
    table=json.loads((ROOT/'NEXUS_27_RESEARCH.json').read_text())['data']['programmes']
    ids=['pg-helsinki-fi-f25168f39ae852','pg-helsinki-fi-445ddaa59df684']
    path=ROOT/'research-proposals.json';old=json.loads(path.read_text())
    proposals=[];checks=[]
    for pid in ids:
        row=next(x for x in table if x['id']==pid);url=row['official_url']
        now=datetime.now(timezone.utc).isoformat(timespec='seconds')
        try:
            with urlopen(Request(url,headers={'User-Agent':'NEXUS27-public-source-review/2.1'}),timeout=20) as res:
                if res.url.split('/')[2]!=url.split('/')[2]:raise ValueError('Unrecognised publisher redirect')
                values=extract_helsinki(res.read(2000000).decode())
        except (ValueError,OSError):values={}
        checks.append(dict(programme=pid,source_url=url,checked_on=now,fields=list(values)))
        for key in ('tuition_amount','deadline'):
            if key not in values:
                proposals.extend(x for x in old['records'] if x['programme']==pid and x['field']==key);continue
            if values[key]!=row.get(key):
                proposals.append(dict(programme=pid,field=key,previous=row.get(key),proposed=values[key],source_url=url,retrieved_on=now[:10],context='Annual EUR for fee-liable non-EU/EEA students' if key=='tuition_amount' else 'Published closing date; inspect the cycle and local time'))
    tmp=path.with_suffix('.tmp');tmp.write_text(json.dumps(dict(version=1,checks=checks,records=proposals),indent=2)+'\n');tmp.replace(path)
if __name__=='__main__':refresh()
