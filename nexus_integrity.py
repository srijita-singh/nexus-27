"""Validate the standalone data and the append-only public v1 baseline."""
from pathlib import Path
import json, re, subprocess
from collections import Counter
from urllib.parse import urlsplit
root=Path(__file__).resolve().parent
def load(name): return json.loads((root/name).read_text())
r=load('NEXUS_27_RESEARCH.json'); d=r['data']
baseline=json.loads(subprocess.check_output(['git','-C',str(root),'show','v1.0.0:NEXUS_27_RESEARCH.json']))
assert all(r[k]==baseline[k] for k in ['fx','date','pages'])
lookup={k:{x['id']:x for x in rows} for k,rows in d.items()}
for k,rows in baseline['data'].items():
 for x in rows: assert lookup[k][x['id']]==x,(k,x['id'])
assert d['sources']==load('NEXUS_27_SOURCES.json')['sources']
backs={x['id']:[] for x in d['sources']}
for k,rows in d.items():
 assert len(lookup[k])==len(rows),k
 for x in rows:
  for s in x['source_ids']: backs[s].append(k+'|'+x['id'])
  for target in x.get('linked_records',[]):
   table,i=target.split('|');assert i in lookup[table],target
for p in d['programmes']:
 assert p['university'] in lookup['universities'] and p['country'] in lookup['countries']
 assert 'entry-'+p['id'] in lookup['admission_requirements']
 for s in p['associated_funding']:assert s in lookup['scholarships']
assert backs==r['metadata']['source_backlinks']
assert set(lookup['countries'])=={p['country'] for p in d['programmes']}
for x in d['sources']:assert urlsplit(x['url']).scheme in ('http','https')
embedded=re.search('<script type="application/json" id="research">(.*?)</script>',(root/'index.html').read_text(),re.S)
assert json.loads(embedded[1])==r
print('PASS ·',len(d),'datasets ·',sum(map(len,d.values())),'records ·',len(backs),'sources ·',sum(map(len,baseline['data'].values())),'v1 records exactly preserved')
for k in ['country_cost_breakdowns','city_profiles','graduate_routes','employment_evidence','housing_evidence']:
 assert {x['country'] for x in d[k]}==set(lookup['countries']),k
for x in d['admission_requirements']: assert x['programme'] in lookup['programmes']
for x in d['technical_skills']: assert x['project'] in lookup['portfolio_projects']
for x in d['skill_priority_matrix']: assert x['skill'] in lookup['technical_skills'] and x['project'] in lookup['portfolio_projects']
for k in ['research_skills','data_engineering_skills','ai_ml_skills','programming_languages']:
 for x in d[k]: assert x['skill'] in lookup['technical_skills']
for x in d['country_language_matrix']: assert x['country'] in lookup['countries'] and x['language'] in lookup['language_requirements']
for x in d['language_requirements']: assert all(cc in lookup['countries'] for cc in x['countries'])
for x in d['application_deadlines']: assert x['linked_record'] in lookup['programmes' if x['category']=='University' else 'scholarships']
for x in d['country_cost_breakdowns']:
 for a,k in [('monthly_living_scenario','living_costs'),('local_housing_evidence','housing_evidence'),('city_reference','city_profiles'),('term_work_evidence','employment_evidence')]:
  assert x.get(a) is None or x[a] in lookup[k]
assert r['metadata']['record_counts']=={k:len(v) for k,v in d.items()}
for file in root.glob('NEXUS_27_*.json'):
 if file.name in ('NEXUS_27_RESEARCH.json','NEXUS_27_SOURCES.json'):continue
 subject=json.loads(file.read_text());assert all(rows==d[k] for k,rows in subject['data'].items()),file
 ids={sid for rows in subject['data'].values() for x in rows for sid in x['source_ids']};assert subject['sources']==[s for s in d['sources'] if s['id'] in ids],file
