"""Exercise active time, corrective feedback and the actual daily reward in Chromium."""
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
    p=browser.new_page(service_workers='block')
    p.set_default_timeout(5000)
    p.clock.install()
    p.goto('http://localhost:3000/maths/')
    p.select_option('#length','10')
    p.click('[data-guide=begin]')
    def save():
        return p.evaluate("JSON.parse(localStorage.getItem('dragonbound.atlas.v3'))")
    for i in range(20):
        s=save()['learning']['guided'].get('Maths')
        if not s:break
        q=s['q']
        if i==0:
            p.fill('#entry','wrong')
            p.click('#response button')
            assert 'another go' in p.inner_text('#guided')
        if i==1:
            assert q['transfer']
        p.clock.fast_forward(40000)
        p.fill('#entry',q['answer'])
        p.click('#response button')
        p.click('[data-guide=next]')
    result=save()
    assert result['learning']['sessions'][0]['complete']
    assert result['learning']['events'][0]['first'] is False
    assert result['learning']['events'][0]['ok']
    assert result['bp']==30 and result['xp']==60 and result['maths']['rewards'][0]['chest']
    p.reload()
    p.wait_for_selector('[data-guide=begin]')
    assert save()['bp']==30
    print('Guided session complete, correction recorded, one chest awarded.')
