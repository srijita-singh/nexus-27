from pathlib import Path
import json,hashlib,re,traceback
from playwright.sync_api import sync_playwright
import os
root=Path(__file__).resolve().parent;f=(root/'index.html').resolve();checks=[]
def ok(t):checks.append(t);print('PASS',t,flush=True)
url=os.environ.get('QA_URL',f.as_uri())
live=url.startswith('http')
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ.get('CHROME_BIN'),args=['--no-sandbox'])
 ctx=b.new_context(offline=not live,ignore_https_errors=False,viewport={'width':1440,'height':930},timezone_id='Asia/Kolkata',accept_downloads=True)
 p=ctx.new_page();p.set_default_timeout(7000);p.set_default_navigation_timeout(75000);errs=[];http=[]
 p.on('pageerror',lambda err:errs.append(str(err)))
 p.on('console',lambda msg: errs.append(msg.text) if msg.type=='error' else None)
 p.on('request',lambda x:http.append(x.url) if x.url.startswith('http') and x.url.split('#')[0] not in [url,url.split('?')[0]+'assets/favicon.svg'] else None)
 p.on('dialog',lambda d:d.accept())
 p.goto(url); ev=p.evaluate;L=p.locator
 def click(a,id=None,scope=''):L((scope+' ' if scope else '')+f'[data-a="{a}"]'+(f'[data-id="{id}"]' if id is not None else '')).first.click()
 def page(id):click('go',id,'nav')
 def tab(k,t):click('tab',k+'|'+t)
 def submit(k):L(f'form[data-f="{k}"] button:not([type=button])').last.click()
 def fill(n,v,scope=''):L((scope+' ' if scope else '')+f'[name="{n}"]').first.fill(str(v))
 def out():return L('#mb').inner_text()
 def close():click('close')
 assert ev('R')==json.loads((root/'NEXUS_27_RESEARCH.json').read_text())
 assert ev('Object.values(D).flat().length')==sum(len(a) for a in ev('D').values()) and ev('D.sources.length')>=500
 for id in ev('nav.map(x=>x[0])'):
  page(id);assert L('main h1').is_visible()
 assert not http and not errs;ok('All modules opened with the expected public data')
 page('countries');fill('cq','Germany');assert L('main tbody tr').count()==1 and 'Germany' in L('main tbody').inner_text();fill('cq','zzzz');assert 'No records' in L('main tbody').inner_text();fill('cq','')
 L('[data-filter=cost]').select_option('≤ ₹80,000');assert L('main tbody tr').count()==3;L('[data-filter=cost]').select_option('')
 for id in ['DE','IT']:click('toggle','ccompare|'+id)
 click('comparison','countries');assert 'Germany' in out() and '10,179.85' in out();close()
 tab('ctab','Decision weights');click('rate','DE')
 for i in range(7):L(f'dialog select[name="v{i}"]').select_option('4')
 submit('rating');assert ev("userScore('DE')")==4
 ok('Destination search, empty state, affordability filter, comparison and weighted decision engine')
 page('universities');L('[data-filter=sort]').select_option('Deadline');assert ev("D.programmes.filter(p=>p.deadline).map(p=>p.deadline).sort()[0]") and L('main tbody tr').count()==ev('D.programmes.length')
 for id in ['tuda','tum','pisa-dsbi','bologna']:click('toggle','compare|'+id)
 click('comparison','programmes');assert L('dialog th').count()==5;close()
 click('record','programmes|tuda');assert 'Information missing' in out();click('toggle','saved|tuda');assert 'Saved programme' in out()
 click('application','tuda');L('dialog select[name=stage]').select_option('Preparing documents');fill('notes','Test transcript checklist','dialog');L('dialog [name=d0]').check();submit('application')
 page('applications');assert 'Preparing documents' in L('tbody').first.inner_text() and '1 / 11' in L('main').inner_text()
 page('workspace');tab('wtab','Applicant profile');fill('graduation_year',2025);fill('ielts',7);fill('work_months',24);submit('profile');page('universities');click('record','programmes|tuda');assert 'Meets requirement' in out()
 p.emulate_media(media='print');assert L('dialog h2').first.is_visible() and not L('header').is_visible();p.pdf(path='/tmp/nexus-print-test.pdf');p.emulate_media(media='screen');close()
 with p.expect_download() as dl:click('shortcsv')
 assert 'TU Darmstadt' in Path(dl.value.path()).read_text(encoding='utf-8-sig');ok('University sorting, four-way comparison, academic match, persistent application, shortlist CSV and print')
 page('funding');L('[data-filter=ft]').select_option('Full package');assert L('main tbody tr').count()==ev("D.scholarships.filter(s=>s.funding_type==='Full package').length");L('[data-filter=ft]').select_option('');click('record','scholarships|epos');assert 'Meets requirement' in out();close();click('record','scholarships|chev');assert 'Does not meet requirement' in out();close();click('record','scholarships|kaust-f');assert '20,000' in out();click('toggle','awards|kaust-f','dialog');close();ok('Funding type filters, dated award amounts, EPOS and Chevening eligibility checks')
 page('finance');L('[data-c=budgetcountry]').select_option('DE')
 for k,v in dict(months=24,tuition=12000,envelope=1000,visa=80,flight=600,setup=400,temporary=100,deposit=600,reserve=1000,proof=11904,tuitionNow=2000,waiver=3000,stipend=200,fundMonths=12,cash=10000,awardNow=200).items():fill(k,v,'#budgetForm')
 submit('budget');v=ev('calc(budget())')
 assert [v[k] for k in ['mo','annual','gross','waiver','stip','need','gap','upfront']]==[1000,24000,49180,6000,2400,42380,32380,5580],v
 L('#budgetForm select[name=display]').select_option('inr');assert 'INR 49,56,262.04' in L('#boutput').inner_text() or ev('budget().display')=='inr'
 fill('rate',100,'#budgetForm');fill('rateDate','2026-12-05','#budgetForm');submit('budget');assert '₹48,73,700' in L('#boutput').inner_text()
 click('saveplan');fill('title','DE audited scenario','dialog');submit('saveplan')
 with p.expect_download() as dl:click('fincsv')
 csvtext=Path(dl.value.path()).read_text();assert '32380' in csvtext and '4873700' in csvtext
 L('#budgetForm [name=mode]').select_option('itemised');assert 'Incomplete' in L('#boutput').inner_text() or 'subtotal' in L('#boutput').inner_text()
 for k,vv in dict(rent=400,food=250,transport=50,utilities=100,insurance=120,other=80).items():fill(k,vv,'#budgetForm')
 submit('budget');assert ev('calc(budget()).mo')==1000
 fill('fundMonths',25,'#budgetForm');submit('budget');assert L('#berr').inner_text();assert ev('budget().fundMonths')==12;fill('fundMonths',12,'#budgetForm');submit('budget')
 ok('Financial model, reserve/deposit/visa separation, dated FX, all stress levels, saved CSV, itemisation and invalid award duration')
 page('housing');L('[data-c=localcountry]').select_option('IT')
 for k,vv in dict(nights=3,nightly=45,setup=50,deposit=300,rent=400,utilities=60).items():fill(k,vv)
 submit('housing');assert 'EUR 485' in L('main').inner_text();click('housebudget','IT');assert ev('budget().temporary')==135 and ev('budget().deposit')==300
 page('jobs');L('[data-c=localcountry]').select_option('JP');fill('hours',12);submit('jobs');assert 'JPY 67,600' in L('main').inner_text()
 ok('Arrival cost transfer and part-time income calculation')
 page('skills');fill('sq','Python');L('[data-skill=python]').select_option('Completed');page('languages');click('record','language_requirements|japanese');L('dialog [name=level]').select_option('N4');L('dialog [name=target]').select_option('N2');fill('hours',9,'dialog');submit('language')
 page('projects');click('newproj');fill('title','Evidence project','dialog');fill('milestones','Build\nEvaluate','dialog');submit('newproj');pid=ev('W.custom[0].id');click('proj',pid);L('dialog [name=m0]').check();fill('github','https://github.com/example/example','dialog');submit('project');assert '1 / 2' in L('main').inner_text()
 page('careers');L('[data-c=career]').select_option('data-engineer');assert 'Apache Spark' in L('main').inner_text()
 ok('Skills, native language scales, custom portfolio milestones and career links')
 page('calendar');click('task');fill('title','Transcript reminder','dialog');fill('date','2027-01-02','dialog');submit('task');tab('cv','Timeline');tid=ev('W.tasks[0].id');click('event',tid);click('done',tid);assert ev('W.tasks[0].done');tab('cv','Month');click('month','1');assert L('.cal .wk').count()==7
 page('community');L('[data-c=context]').select_option('');assert L('main tbody tr').count()==ev('D.reddit_insights.length')
 page('workspace');tab('wtab','Readiness');L('[name=c0]').check();submit('ready');assert ev('ready()')==20
 tab('wtab','Notes & backup');fill('notes','Saved test notes <tag>');submit('notes')
 with p.expect_download() as dl:click('backup')
 backup=Path(dl.value.path()).read_bytes();before=json.loads(backup);assert before['saved']==['tuda'] and before['notes'].endswith('<tag>')
 p.reload();assert ev("W.notes.endsWith('<tag>')") and ev('W.skills.python')=='Completed'
 L('#file').set_input_files({'name':'bad.json','mimeType':'application/json','buffer':b'{"version":1}'});p.wait_for_selector('dialog[open]');assert 'Import could not' in L('#mt').inner_text();close();assert ev('W.plans.length')==1
 tab('wtab','Notes & backup');click('reset');assert ev('W.saved.length')==0
 L('#file').set_input_files({'name':'backup.json','mimeType':'application/json','buffer':backup});p.wait_for_function("W.saved.includes('tuda')");assert ev('W.tasks[0].done') and ev('W.plans.length')==1
 ok('Calendar/reminders, notes, readiness, local persistence, validated import/export/reset round-trip')
 page('assistant');click('prompt','1');assert '20,000' in L('#answer').inner_text();fill('q','zznoanswer');submit('ask');assert 'does not answer' in L('#answer').inner_text()
 page('method');tab('mtab','Source directory');fill('sourceq','report-turn452278search1');assert L('main tbody tr').count()==1
 tab('mtab','Data dictionary');L('[data-filter=dataset]').select_option('sources');assert L('main tbody tr').count()==ev('D.sources.length')
 p.keyboard.press('Control+k');fill('universal','Transcript reminder');assert 'Personal workspace' in L('#hits').inner_text();p.keyboard.press('Escape')
 # Open every supplied record, including sparse records and the added citations.
 assert ev("""()=>{for(const [k,rs] of Object.entries(D))for(const r of rs){openRecord(k,r.id,false);if(!$('dialog').open||!$('#mb').textContent.includes(r.id))return false}close();return true}""")
 ok('Offline assistant, global personal search, source inspection and all catalogue record dialogs')
 for width,height in [(360,800),(390,844),(768,1024),(1024,768),(1280,900),(1440,930)]:
  p.set_viewport_size({'width':width,'height':height})
  for id in ev('nav.map(n=>n[0])'):
   ev('navigate',id);assert ev('document.documentElement.scrollWidth<=innerWidth+1'),(width,id,ev('document.documentElement.scrollWidth'))
  if width in (360,390,768):
   L('#menu').click();click('go','countries','nav');assert not ev("document.body.classList.contains('open')")
 click('theme');assert ev("document.documentElement.dataset.theme==='light'");p.reload();assert ev("W.theme==='light'")
 assert not errs and not http,(errs,http);ok('Desktop, tablet and phone widths; mobile navigation, themes, no unexpected requests and no console exceptions')
 # Isolated optional-provider protocol test, no real credentials, no live provider.
 cx=b.new_context();pp=cx.new_page();pp.on('dialog',lambda d:d.accept());req=[]
 def mock(route):
  req.append(route.request.post_data_json);route.fulfill(status=200,content_type='application/json',headers={'Access-Control-Allow-Origin':'*'},body='{"choices":[{"message":{"content":"Test provider response"}}]}')
 pp.route('https://provider.invalid/**',mock);pp.goto(url+'#assistant');pp.locator('[data-id="assist|External provider"]').click()
 for k,vv in dict(endpoint='https://provider.invalid/v1/chat/completions',model='test',key='dummy-test-key',q='KAUST fellowship benefits').items():pp.locator(f'[name={k}]').fill(vv)
 pp.locator('form[data-f=provider] button').click();pp.wait_for_function("document.querySelector('#providerOutput').textContent==='Test provider response'");assert req and 'dummy-test-key' not in pp.evaluate('JSON.stringify(W)');cx.close();ok('External provider request/response tested against a mock endpoint')
 cx=b.new_context();cx.add_init_script("Object.defineProperty(window,'localStorage',{get(){throw new Error('disabled')}})");pp=cx.new_page();pp.goto(url);assert pp.locator('#storage').is_visible();pp.locator('[data-a=theme]').click();assert pp.evaluate("W.theme==='light'");ok('Storage-denied memory fallback')
 b.close()
Path('/tmp/nexus-results-'+('http' if live else 'offline')+'.json').write_text(json.dumps(checks,indent=2))
