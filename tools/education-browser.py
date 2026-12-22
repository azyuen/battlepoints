"""Smoke tests in a temporary Chromium profile against a local checkout."""
import sys
from playwright.sync_api import sync_playwright

root = 'http://localhost:3000/'
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
    p=browser.new_page(service_workers='block',reduced_motion='reduce')
    p.set_default_timeout(6000)
    errors=[]
    p.on('pageerror',lambda e:errors.append(e.stack))
    def save():
        return p.evaluate("JSON.parse(localStorage.getItem('dragonbound.atlas.v3'))")
    def route(name):
        p.goto(root+name+'/')
    def click(action):
        p.click('[data-guide="'+action+'"]')
    def layout():
        assert p.evaluate("document.documentElement.scrollWidth <= innerWidth+1"),p.url
    route('hub')
    p.evaluate("""async()=>{const {fresh,KEY}=await import('/dragonbound/state.mjs');let s=fresh();s.rpg.dragons.Ember=0;s.bp=1234;localStorage.setItem(KEY,JSON.stringify(s));localStorage.setItem('dragonbound.download',JSON.stringify({mode:'quick',automatic:false}))}""")
    for width in [390,820,1366]:
        p.set_viewport_size({'width':width,'height':900})
        for name in ['maths','english']:
            route(name)
            p.wait_for_selector('.guide')
            layout()
            if width!=390:continue
            click('begin')
            q=save()['learning']['guided'][name.title()]['q']
            click('hint')
            if q.get('options'):p.select_option('#entry',label=q['answer'])
            else:p.fill('#entry',q['answer'])
            p.click('#response button.primary')
            assert save()['learning']['events'][-1]['ok']
            click('next')
            click('home')
            click('resume')
            assert p.locator('#entry').count()
            p.once('dialog',lambda d:d.accept())
            click('end')
            print('Guided',name,flush=True)
    route('english')
    click('write')
    for text in ['I need to persuade the school council.','More sleep\nSafer travel','Give examples from dark mornings.','Claim, examples, alternative, conclusion','Children need more rest. We should start later because we need sleep.']:
        p.fill('#draft',text)
        click('stage')
    click('stage')
    p.fill('#draft','Children need more rest. A later start would give early bus travellers another hour to sleep.\nWe should test a later start for a week.')
    click('stage')
    assert len(save()['learning']['portfolio'][0]['versions'])==2
    print('Portfolio',flush=True)
    route('english')
    p.click('button[onclick="setup(3)"]')
    p.click('button[onclick="practice(3,0)"]')
    p.locator('button[onclick^="submitAnswer("]').first.click()
    assert save()['english']['log']
    route('maths')
    p.click('[data-do="area:2"]')
    p.click('[data-do="practise"]')
    p.fill('#answer','1')
    p.click('#response button.primary')
    assert save()['maths']['run']['sets'][0]['qs'][0]['result']
    print('Targeted',flush=True)
    route('dragonbound')
    p.click('[data-realm="2"]')
    p.click('[data-enter-realm]')
    p.locator('[data-act^=dungeon-]').first.click()
    p.click('[data-start]')
    p.wait_for_selector('[data-act=village-intro],[data-field]')
    if p.locator('[data-act=village-intro]').count():p.click('[data-act=village-intro]')
    p.wait_for_selector('[data-field]')
    p.evaluate("""()=>document.querySelectorAll('[data-field]').forEach(e=>{if(e.tagName==='SELECT')e.selectedIndex=1;else e.value='1';e.dispatchEvent(new Event('change'))})""")
    p.click('[data-act=answer]')
    p.wait_for_selector('[data-act=next-question]')
    before=save()
    p.click('[data-act=pause]');p.click('[data-subject=English]')
    p.click('[data-subject=Maths]')
    assert save()['run']['set']==before['run']['set']
    p.click('[data-subject=English]')
    for i in range(7):
        if i:
            p.evaluate("""()=>{const k='dragonbound.atlas.v3',s=JSON.parse(localStorage.getItem(k));s.run=null;localStorage.setItem(k,JSON.stringify(s))}""")
            route('dragonbound')
        p.click(f'[data-realm="{i}"]');p.click('[data-enter-realm]')
        p.locator('[data-act^=dungeon-]').first.click()
        p.click('[data-start]')
        p.wait_for_selector('[data-act=village-intro],[data-field]')
        if p.locator('[data-act=village-intro]').count():p.click('[data-act=village-intro]')
        p.wait_for_selector('[data-field]')
        if p.locator('select[data-field]').count():p.select_option('select[data-field]',index=1)
        else:p.fill('[data-field]','test')
        p.click('[data-act=answer]');p.wait_for_selector('[data-act=next-question]')
        p.click('[data-act=next-question]')
        print('Realm',i,flush=True)
    assert save()['skills']==before['skills']
    assert save()['bp']==1234
    p.goto(root+'dragonbound/#parent')
    p.reload()
    p.wait_for_selector('#insights')
    p.select_option('#sub','English')
    p.select_option('#mode','Dragonbound')
    assert '7 activities' in p.inner_text('#insights')
    p.on('dialog',lambda d:d.accept('123456'))
    p.click('[data-act=school-pin]')
    p.wait_for_timeout(250)
    p.locator('#learning-report summary').filter(has_text='Priorities').first.click()
    p.locator("#learning-report summary").filter(has_text="Assess a writing").click()
    for select in p.locator("#reader-review select").all():select.select_option(label="Independent")
    p.fill("#reader-review textarea","Clear position. Add supporting evidence for the travel claim.")
    p.click("#reader-review button")
    p.wait_for_function("JSON.parse(localStorage.getItem('dragonbound.atlas.v3')).learning.levels?.writing===2")
    p.select_option('#target','English')
    p.select_option('#weight','0')
    p.click('#apply-rule')
    p.wait_for_function("document.querySelector('#confirmation').textContent.includes('Saved')")
    route('english')
    click('begin')
    assert 'No activities' in p.inner_text('#guided')
    print('Parent settings',flush=True)
    assert not errors,errors
