"""Step 1 data and offline browser checks. Uses the same Playwright setup as nexus_features.py."""
import csv
import json
import os
import re
import subprocess
from pathlib import Path
from tempfile import TemporaryDirectory

ROOT = Path(__file__).resolve().parent
from nexus_evidence import check_observations


def main():
    from playwright.sync_api import sync_playwright
    book = json.loads((ROOT/'field-evidence.json').read_text())
    html = (ROOT/'index.html').read_text()
    old = subprocess.check_output(['git','-C',str(ROOT),'show','v2.0.0:index.html'])
    data = json.loads((ROOT/'NEXUS_27_RESEARCH.json').read_text())['data']
    check_observations(book, data)
    assert json.loads(re.search(r'id="field-evidence">(.*?)</script>', html,re.S)[1]) == book
    with TemporaryDirectory() as temp, sync_playwright() as pw:
        fixture = Path(temp)/'baseline.html'
        fixture.write_bytes(old)
        browser = pw.chromium.launch(executable_path=os.environ.get('CHROME_BIN'),args=['--no-sandbox'])
        ctx = browser.new_context(offline=True, accept_downloads=True)
        p = ctx.new_page()
        errors = []
        p.on('pageerror',lambda err: errors.append(str(err)))
        p.on('dialog',lambda dialog: dialog.accept())
        p.goto(fixture.as_uri())
        backup = p.evaluate("""() => {
          W.notes='Step 1 migration check'; W.saved=['tuda']; W.drafts.DE={...newBudget('DE'),tuition:2400};
          return JSON.parse(JSON.stringify(W));
        }""")
        p.goto((ROOT/'index.html').as_uri())
        p.locator('#file').set_input_files({'name':'v2.json','mimeType':'application/json','buffer':json.dumps(backup).encode()})
        p.wait_for_function("W.notes==='Step 1 migration check'")
        assert p.evaluate('W') == backup
        p.reload()
        assert p.evaluate('W') == backup
        print('PASS v2.0.0 workspace file import and reload with exact equality')
        assert p.evaluate("""() => {
          for (const [k,rows] of Object.entries(D)) for(const r of rows) for(const key of Object.keys(r)){
            const f=fieldEvidence(k,r,key);
            if(!['value','status','source_url','retrieved_on','last_reviewed_on'].every(x=>x in f))return false;
          }
          return true;
        }""")
        assert p.evaluate("""() => {
          const p=get('programmes','pg-helsinki-fi-445ddaa59df684');
          const fee=fieldEvidence('programmes',p,'tuition');
          return fieldEvidence('programmes',p,'title','2026-12-06').status==='VERIFIED' &&
            fee.value===null && fee.source_url===null && fee.status==='UNVERIFIED';
        }""")
        checks = p.evaluate("""() => {
          const study=get('student_visa_rules','visa-DE');
          const pg=get('programmes','pg-helsinki-fi-f25168f39ae852');
          const as=(k,r,f,date)=>fieldEvidence(k,r,f,date).status;
          return [
            as('student_visa_rules',study,'proof_amount','2027-06-06'),
            as('student_visa_rules',study,'proof_amount','2027-06-07'),
            as('programmes',pg,'tuition_amount','2027-06-07'),
            as('programmes',pg,'deadline','2027-12-06'),
            as('programmes',pg,'deadline','2027-12-07'),
            as('programmes',pg,'verification_scope','2026-12-06'),
            fieldEvidence('programmes',pg,'campus').value,
            fieldEvidence('reddit_insights',D.reddit_insights[0],'takeaway').status,
            fieldEvidence('programmes',pg,'tuition').ai_summarised,
            evidenceExpiry('2024-08-31',6)
          ]
        }""")
        assert checks==['VERIFIED','STALE','STALE','VERIFIED','STALE','CONFLICT',None,'UNVERIFIED',True,'2025-02-28']
        pg='pg-helsinki-fi-f25168f39ae852'
        p.evaluate("id=>openRecord('programmes',id)",pg)
        # Both conflicting observations must be accessible without opening the raw JSON.
        text=p.locator('#mb').inner_text()
        assert 'CONFLICT' in text and '15:00' in text and '23:59' in text
        assert p.locator('#mb a[href*="blob/v2.0.0"]').count()>0
        p.locator('details[data-evidence] summary').click()
        p.locator('details[data-evidence] table').wait_for()
        assert 'AI-summarised' in p.locator('details[data-evidence]').inner_text()
        p.evaluate('close()')
        print('PASS field coverage, missing provenance, freshness boundaries, conflict and AI labels')
        p.evaluate("navigate('finance')")
        mode=p.locator('[name=evidencePolicy]')
        mode.select_option('reviewed')
        assert p.evaluate("budget().tuition===2400 && calc(budget()).tu===0 && calc(budget()).missing.includes('tuition')")
        assert 'full cost is unknown' in p.locator('#boutput').inner_text()
        p.reload()
        assert p.evaluate("budget().evidencePolicy==='reviewed'")
        with p.expect_download() as dl:
            p.locator('[data-a=fincsv]').click()
        with open(dl.value.path(),encoding='utf-8-sig') as f:
            row=next(csv.DictReader(f))
        assert 'tuition' in row['Excluded cost inputs'].split('|') and row['tuition']==''
        mode.select_option('planning')
        assert p.evaluate('calc(budget()).tu===4800')
        p.evaluate("id=>A.pbudget(id)",pg)
        mode.select_option('reviewed')
        expected = p.evaluate("""() => fieldEvidence('programmes',get('programmes',budget().programme),'tuition_amount').status==='VERIFIED'""")
        assert p.evaluate('calc(budget()).tu')==(30000 if expected else 0)
        p.locator('[name=tuition]').fill('17000')
        p.locator('[name=tuition]').press('Tab')
        assert p.evaluate("!budget().feeEvidenceId && calc(budget()).missing.includes('tuition')")
        p.locator('[data-a=saveplan]').click()
        p.locator('dialog [name=title]').fill('Evidence scenario')
        p.locator('dialog form button:not([type=button])').click()
        assert p.evaluate("validateState(JSON.parse(JSON.stringify(W))).plans.at(-1).b.evidencePolicy==='reviewed'")
        print('PASS budget exclusions, CSV, reversible policy, fee transfer, manual edits and saved scenario')
        assert p.evaluate("""() => {
          const b=budget();
          return !budgetValid({...b,evidencePolicy:'invented'}) &&
            !budgetValid({...b,feeEvidenceId:'not-a-programme'});
        }""")
        assert not errors,errors
        browser.close()


if __name__=='__main__':
    main()
