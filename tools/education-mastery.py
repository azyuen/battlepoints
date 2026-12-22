"""Synthetic learner and parent, no production account or network writes."""
from playwright.sync_api import sync_playwright

root = 'http://localhost:3000/'
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path='/usr/bin/chromium', args=['--no-sandbox'])
    p = browser.new_page(service_workers='block', reduced_motion='reduce', viewport={'width':390,'height':844})
    p.route('https://www.gstatic.com/firebasejs/**', lambda route:route.abort())
    p.set_default_timeout(8000)
    errors = []
    p.on('pageerror', lambda error:errors.append(error.stack))
    p.on('dialog',lambda dialog:dialog.accept('123456'))

    def save():
        return p.evaluate("JSON.parse(localStorage.getItem('dragonbound.atlas.v3'))")

    def fits():
        assert p.evaluate('document.documentElement.scrollWidth<=innerWidth+1'), p.url

    def parent():
        p.goto(root+'dragonbound/#parent')
        p.reload()
        p.fill('#parent-door input','123456')
        p.click('#parent-door button')
        p.wait_for_selector('#insights')

    p.goto(root)
    p.evaluate("""async()=>{
     const {fresh,KEY}=await import('/dragonbound/state.mjs')
     const s=fresh()
     s.rpg.dragons.Ember=0
     localStorage.setItem(KEY,JSON.stringify(s))
     localStorage.setItem('dragonbound.download',JSON.stringify({mode:'quick',automatic:false}))
    }""")
    p.goto(root+'dragonbound/')
    p.click('[data-realm="2"]')
    p.click('[data-enter-realm]')
    p.locator('[data-act^=dungeon-]').first.click()
    p.click('[data-start]')
    p.click('[data-act=village-intro]')
    p.click('[data-act=hint]')
    original=save()['run']['set']
    p.click('[data-act=demo]')
    p.wait_for_selector('[aria-label="Worked example"]')
    fresh=save()['run']['set']
    assert original['ticket']['key']!=fresh['ticket']['key'] and fresh['reassessment']
    assert [r['kind'] for r in save()['learning']['support']]==['hint','example']
    p.click('#close')
    p.reload()
    p.click('[data-act=continue]')
    p.wait_for_selector('[data-field]')
    assert save()['run']['set']['ticket']==fresh['ticket']
    answer=p.evaluate("""async()=>{
     const {question}=await import('/dragonbound/mastery.mjs')
     const {expedition}=await import('/dragonbound/dungeons.mjs')
     const {time}=await import('/dragonbound/math.mjs')
     const r=JSON.parse(localStorage.getItem('dragonbound.atlas.v3')).run
     return time(question(r,expedition(r)[r.step]).fields[0].value)
    }""")
    p.fill('[data-field]',answer)
    p.click('[data-act=answer]')
    row=save()['learning']['events'][-1]
    assert row['independent'] and row['reassessment']
    print('Verified fresh independent reassessment after a saved demo.',flush=True)

    p.goto(root+'dragonbound/#parent')
    p.reload()
    p.click('[data-act=school-pin]')
    p.wait_for_function("!!JSON.parse(localStorage.getItem('dragonbound.atlas.v3')).schoolCombatPin")
    p.reload()
    p.fill('#parent-door input','000000')
    p.click('#parent-door button')
    p.wait_for_selector('#parent-door [role=alert]:not(:empty)')
    assert not p.locator('#insights').count()
    parent()
    p.click('#parent-plan summary')
    p.select_option('#plan-form [name=mode]',value='focused')
    p.select_option('#plan-form [name=skills]',value='18')
    p.fill('#plan-form [name=target]','2')
    p.fill('#plan-form [name=min]','2')
    p.click('#plan-form button.primary')
    p.wait_for_function("document.querySelector('#plan-status').textContent.includes('Saved')")
    fits()
    p.goto(root+'maths/')
    p.click('[data-guide=quest]')
    q=save()['learning']['guided']['Daily']['q']
    assert q['k']==18 and q['level']==2
    p.fill('#entry',q['answer'])
    p.click('#response button')
    p.click('[data-guide=next]')
    p.click('[data-guide=home]')
    p.goto(root+'dragonbound/')
    p.click('[data-guide=quest]')
    q=save()['learning']['guided']['Daily']['q']
    assert q['k']==18
    p.fill('#entry',q['answer'])
    p.click('#response button')
    p.click('[data-guide=next]')
    assert 'Session complete' in p.inner_text('#guided')
    assert [e['mode'] for e in save()['learning']['events'][-2:]]==['Hub','Dragonbound']
    fits()
    print('Verified PIN lock and shared focused assignment across Hub and Atlas.',flush=True)

    parent()
    for trend in ['week','month','day']:
        p.select_option('#trend',trend)
        assert 'Hub Maths' in p.inner_text('#insights')
    for kind in ['csv','json']:
        with p.expect_download() as download:
            p.click('#'+kind+'-report')
        assert 'Duration' in download.value.path().read_text() or 'Seconds' in download.value.path().read_text()
    fits()
    assert not errors, errors
    print('Verified responsive trends and both parent downloads.')

    p.goto(root+'english/#parent')
    p.wait_for_selector('#review-door')
    assert not p.get_by_text('Answer history').count()
    p.fill('#review-door input','123456')
    p.click('#review-door button')
    p.get_by_text('Answer history').wait_for()
    print('Verified PIN lock on the English review shortcut.')

    # A second synthetic learner starts a timed piece and revises it.
    p.evaluate("localStorage.removeItem('dragonbound.atlas.v3')")
    p.goto(root+'english/#assess')
    p.reload()
    p.get_by_role('button',name='Start writing').click()
    p.fill('textarea','A nice bird found a key. It was very strange.')
    p.get_by_role('button',name='Submit',exact=True).click()
    assert 'Ideas and originality' in p.inner_text('main')
    p.get_by_role('button',name='Revise your writing').click()
    p.fill('#revision textarea','A magpie found a key. It glinted like ice.')
    p.get_by_role('button',name='Submit revision').click()
    data=save()['learning']
    assert len(data['portfolio'][0]['versions'])==2
    assert data['events'][-1]['revised'] and not data['events'][-1].get('independent')
    fits()
    print('Verified editing feedback, revision and saved writing without automatic mastery.')

    p.clock.install()
    p.goto(root+'maths/#assess')
    p.select_option('#minutes',value='10')
    p.click('[data-do="exam:0"]')
    p.click('[data-do=skip]')
    p.clock.fast_forward(601000)
    p.wait_for_selector('[data-do="go:0"].primary')
    assert 'Answer ·' not in p.inner_text('#work')
    assert 'Unanswered' in p.inner_text('#work')
    assert not save()['learning']['events'][-1].get('revealed')
    assert not errors, errors
    print('Verified no skipped or timed-out answers are disclosed.')
