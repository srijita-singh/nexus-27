"""Offline browser tests for the research upgrades. No private tokens required."""
import json,os
from pathlib import Path
from playwright.sync_api import sync_playwright
from watch_research import extract_helsinki
ROOT=Path(__file__).resolve().parent
assert extract_helsinki('<p>An unrelated fee of 7 EUR</p>')=={}
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ.get('CHROME_BIN'),args=['--no-sandbox'])
 c=b.new_context(accept_downloads=True);p=c.new_page();p.on('dialog',lambda d:d.accept());errs=[]
 p.on('pageerror',lambda e:errs.append(str(e)));p.goto((ROOT/'index.html').as_uri())
 ev=p.evaluate;L=p.locator
 def nav(key):ev('navigate',key)
 def button(action):return L('[data-a="'+action+'"]').last
 def submit(form):L('form[data-f="'+form+'"] button:not([type=button])').click()
 nav('universities');L('#advanced-search summary').click()
 L('[name=query]').fill('cheap masters in Europe with funding for data science under 15k');submit('interpret')
 assert ev("facets.region==='Europe' && facets.degree==='Masters' && facets.field==='Data science' && facets.cap==='15000' && facets.unit==='EUR' && !facets.term")
 assert 'Why this matched' in L('main tbody').inner_text()
 button('savePreset').click();L('dialog [name=name]').fill('European MSc');submit('presetName')
 p.reload();L('#advanced-search summary').click();button('loadPreset').click();assert ev("facets.cap==='15000'")
 L('[data-a=removeFacet][data-id=cap]').click();assert not ev("!!facets.cap");button('clearFacets').click()
 print('PASS parsed example, monetary unit, explained results, removable chips and saved filters')
 nav('calendar');panel=L('summary').filter(has_text='Admission, fee and policy timeline')
 panel.click(); assert 'Estimate based on 2 years' in L('main').inner_text() and 'Results by' in L('main').inner_text()
 assert len(ev("historicRecords('programmes','pg-helsinki-fi-f25168f39ae852').filter(r=>r.applications)"))==5
 print('PASS comparable history windows, outcomes and timeline')
 nav('community');L('summary').filter(has_text='Community signals').click();button('newSignal').click()
 L('dialog [name=url]').fill('https://www.reddit.com/r/gradadmissions/comments/example/example/')
 L('dialog [name=summary]').fill('Private browser test summary')
 L('dialog [name=programme]').select_option('pg-helsinki-fi-f25168f39ae852');L('dialog [name=sentiment]').select_option('Mixed');submit('saveSignal')
 assert ev("Object.values(W.extension.communityPosts)[0].url==='https://www.reddit.com/comments/example/'")
 assert ev("programmeMood(get('programmes','pg-helsinki-fi-f25168f39ae852'))===0.5")
 nav('maintenance');L('[data-id="auditTab|Changes"]').click();L('[data-a=checkChanges][data-id=bundled]').click()
 count=ev("Object.keys(W.extension.changeQueue||{}).length")
 L('[data-a=checkChanges][data-id=bundled]').click();assert ev('Object.keys(W.extension.changeQueue||{}).length')==count
 button('proposeChange').click();L('dialog [name=programme]').select_option('tuda');L('dialog [name=field]').select_option('deadline')
 L('dialog [name=proposed]').fill('2030-12-01');L('dialog [name=context]').fill('Isolated browser test');L('dialog [name=source_url]').fill('https://example.org/test');submit('manualChange')
 orig=ev("get('programmes','tuda').deadline");L('[data-a=decideChange][data-id$="|Approved"]').filter(has_text='Approve').last.click()
 assert ev("Object.values(W.extension.changeQueue).some(x=>x.decision==='Approved')") and ev("get('programmes','tuda').deadline")==orig
 print('PASS manual community summary, no username, sentiment, review queue, deduplication and approval')
 nav('finance');ev("W.country='DE';render()")
 p.route('https://api.frankfurter.dev/**',lambda r:r.fulfill(content_type='application/json',headers={'Access-Control-Allow-Origin':'*'},body=json.dumps([dict(date='2026-12-04',base='EUR',quote='INR',rate=100)])))
 button('fetchFx').click();p.wait_for_function("!!W.extension.fxQuotes?.EUR")
 assert ev('budget().rate')!=100;button('useFx').click();assert ev('budget().rate')==100
 p.unroute('https://api.frankfurter.dev/**');p.route('https://api.frankfurter.dev/**',lambda r:r.abort());button('fetchFx').click();p.wait_for_function("document.querySelector('#toast').textContent.includes('refresh failed')")
 assert ev('budget().rate===100 && validateState(JSON.parse(JSON.stringify(W))).extension.fxQuotes.EUR.rate==="100"')
 assert not errs,errs
 print('PASS FX fetch, explicit adoption, cached failure fallback, backup validation, no uncaught errors')
 b.close()
