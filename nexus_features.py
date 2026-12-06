"""Integration tests. Use CHROME_BIN for a locally installed Chromium executable."""
from pathlib import Path
from tempfile import TemporaryDirectory
from functools import partial
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from threading import Thread
import json,os,shutil,subprocess
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parent
class Quiet(SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
with TemporaryDirectory() as td,sync_playwright() as pw:
 folder=Path(td)/'nexus-27';folder.mkdir()
 for f in ['index.html','sw.js','manifest.webmanifest','icon-192.png','icon-512.png']:shutil.copy(root/f,folder/f)
 shutil.copytree(root/'assets',folder/'assets')
 (folder/'legacy.html').write_bytes(subprocess.check_output(['git','-C',str(root),'show','v1.0.0:index.html']))
 server=ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=td));Thread(target=server.serve_forever,daemon=True).start()
 address=f'http://127.0.0.1:{server.server_port}/nexus-27/'
 b=pw.chromium.launch(executable_path=os.environ.get('CHROME_BIN'),args=['--no-sandbox'])
 c=b.new_context(accept_downloads=True);p=c.new_page();p.set_default_timeout(7000);p.on('dialog',lambda d:d.accept());errors=[];p.on('pageerror',lambda e:errors.append(str(e)))
 p.goto(address+'legacy.html');old=p.evaluate("""()=>{W.notes='Legacy note';W.saved=['tuda'];W.skills.python='Completed';W.theme='light';save();return JSON.parse(JSON.stringify(W))}""")
 p.goto(address);assert p.evaluate('W.version')==2
 new=p.evaluate('W');assert all(new[k]==v for k,v in old.items() if k!='version')
 assert json.loads(p.evaluate("localStorage.getItem('nexus27.workspace.v1')"))==old
 p.evaluate('navigator.serviceWorker.ready');p.wait_for_function('!!navigator.serviceWorker.controller')
 def act(a,id=None):p.locator('[data-a="'+a+'"]'+('[data-id="'+id+'"]' if id is not None else '')).first.click()
 def nav(id):p.locator('nav [data-id="'+id+'"]').click()
 def form(data):
  for k,v in data.items():
   el=p.locator('dialog [name="'+k+'"]')
   if el.evaluate('n=>n.tagName')=='SELECT':el.select_option(v)
   else:el.fill(str(v))
  p.locator('dialog form button:not([type=button])').last.click()
 nav('academy');act('schedule');form({'hours':4});course=p.evaluate("D.learning_resources.find(x=>x.minutes).id");act('course',course);form({'state':'Learning','week':'2027-01-04','minutes':300,'evidence':'Learning evidence'})
 assert 'Over capacity' in p.locator('main').inner_text()
 nav('languages');act('practice','german');form({'reading':'Independent','writing':'Guided practice'});assert p.evaluate("W.extension.practice.german.reading")=='Independent'
 nav('decisions');act('pathEdit','1');form({'cost':100000,'delay':12,'saving':2000,'funds':10000,'credit':10000,'award':0,'duration':12,'foregone':12000,'experience':12})
 assert '56,000' in p.locator('main').inner_text()
 act('extraApplicant');form({'scale':10,'coursework':'Algorithms'});p.evaluate("W.profile.cgpa='8.2'");act('matchReview','tuda');act('cohort','tuda');form({'scale':10,'year':2026,'lower':7,'upper':9,'source':'https://example.org/cohort','evidence':'Comparable QA fixture','prereqs':'Confirmed against programme source'});assert p.evaluate("cohortAssessment('tuda')").startswith('Target')
 nav('applications');act('application','');form({'title':'QA offer','country':'DE','stage':'Accepted'});aid=p.evaluate('Object.keys(W.apps)[0]');act('appPack',aid);form({'currency':'EUR','offerTuition':18000,'guaranteed':3000,'sop':'Local draft','acceptBy':'2028-02-29'});assert '15,000' in p.locator('main').inner_text()
 nav('calendar')
 with p.expect_download() as res:act('ics','')
 ics=Path(res.value.path()).read_bytes();assert b'DTSTART;VALUE=DATE:20280229\r\nDTEND;VALUE=DATE:20280301' in ics and max(map(len,ics.split(b'\r\n')))<=75
 nav('housing');act('room','IT');form({'name':'QA room','rent':400,'utilities':50,'deposit':800,'setup':60,'type':'Shared apartment'});rid=p.evaluate('Object.keys(W.extension.rooms)[0]');act('useRoom',rid);assert p.evaluate("budget().rent==400&&budget().utilities==50&&budget().deposit==800&&budget().mode==='itemised'")
 act('loanEdit','IT');form({'principal':12000,'rate':0,'grace':12,'term':24,'treatment':'Simple interest capitalised','net':3000,'living':1200,'inflation':5,'alternative':500,'idle':2});assert p.evaluate("repayment(extValues('loan','IT')).payment")==500
 metrics=p.evaluate("""()=>['Paid monthly','Simple interest capitalised','Compounded monthly'].map(treatment=>repayment({principal:'10000',rate:'12',term:'12',grace:'12',treatment}))""");assert abs(metrics[0]['payment']-888.4879)<.01 and abs(metrics[1]['opening']-11200)<.001 and abs(metrics[2]['opening']-11268.2503)<.01
 act('moreCosts','IT');form({'application':10,'permit':20,'books':30,'mobile':0,'transfer':1000,'transferPercent':1,'transferFlat':5,'delay':2,'opp':1000});assert 'EUR 75' in p.locator('main').inner_text()
 nav('projects');pid=p.evaluate("D.portfolio_projects.at(-1).id");act('proj',pid);act('projectTask',pid);form({'title':'Audit results','state':'In progress'});assert p.evaluate('Object.values(W.extension.projectTasks)[0].title')=='Audit results'
 nav('maintenance');act('tab','auditTab|Changes')
 with p.expect_download() as res:act('updateTemplate','')
 pkg=Path(res.value.path()).read_bytes()
 def researchImport(data):
  with p.expect_file_chooser() as f:act('importEvidence')
  f.value.set_files({'name':'research.json','mimeType':'application/json','buffer':data})
 researchImport(pkg);p.wait_for_function("!!W.extension.updates");assert p.evaluate('W.notes')=='Legacy note';bad=json.loads(pkg);bad['records'][0]['target']='missing-target';researchImport(json.dumps(bad).encode());p.wait_for_selector('dialog[open]');assert 'declined' in p.locator('#mt').inner_text();act('close')
 p.evaluate("openRecord('student_visa_rules','visa-DE',false)");assert 'Local citation' in p.locator('#mb').inner_text();act('close')
 nav('assistant')
 for question,expected in [('Compare Germany and Italy','Post-study route'),('Which deadlines are approaching?','calendar'),('Which funded programmes can I investigate?','KAUST'),('What should I learn over the next six months?','Schedule weekly study')]:
  p.locator('[name=q]').fill(question);p.locator('form[data-f=ask] button').click();assert expected.lower() in p.locator('#answer').inner_text().lower()
 assert p.evaluate('JSON.stringify(validateState(JSON.parse(JSON.stringify(W))))===JSON.stringify(W)')
 c.set_offline(True);p.reload();assert p.locator('h1').is_visible();nav('maintenance');assert p.locator('h1').inner_text()=='Research maintenance';assert p.evaluate('W.notes')=='Legacy note'
 c.set_offline(False);swfile=folder/'sw.js';swfile.write_text(swfile.read_text().replace("prefix+'","prefix+'test-"));p.evaluate('navigator.serviceWorker.ready.then(reg=>reg.update())');p.wait_for_selector('[data-a=applyUpdate]');act('applyUpdate');p.wait_for_load_state();p.wait_for_function("typeof W!=='undefined' && W.notes==='Legacy note'")
 assert not errors,errors
 print('PASS v1 migration, rollback copy, courses, languages, seven pathways, matching evidence, offers, iCalendar leap day, housing, loan modes, extra costs, tasks, research import, assistant, v2 backup, offline reload and service-worker update')
 print('Chromium',b.version);b.close();server.shutdown()
