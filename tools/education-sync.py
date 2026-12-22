"""Use two isolated browser stores and a fake Firebase SDK. No credentials or network writes."""
import json
from playwright.sync_api import sync_playwright
root='http://localhost:3000/'
database={}
def sdk(route):
    route.fulfill(content_type='application/javascript',headers={'Access-Control-Allow-Origin':'*'},body="""
    export const initializeApp=()=>({}),getAuth=()=>({}),getFirestore=()=>({}),doc=()=>({}),serverTimestamp=()=>1
    export const onAuthStateChanged=(_,callback)=>callback({uid:'student'})
    export const getDoc=async()=>{const data=await window.readCloud();return {exists:()=>!!data,data:()=>data}}
    export const runTransaction=async(_,run)=>{let staged;await run({get:getDoc,set:(_,data)=>staged=data});await window.writeCloud(staged)}
    """)
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
    def device():
        p=browser.new_page(service_workers='block')
        p.set_default_timeout(8000)
        p.route('https://www.gstatic.com/firebasejs/**',sdk)
        p.expose_function('readCloud',lambda:database.get('save'))
        p.expose_function('writeCloud',lambda payload:database.update(save=payload))
        p.on('dialog',lambda d:d.accept())
        return p
    a=device()
    a.goto(root)
    a.evaluate("""async()=>{
      const {fresh,KEY}=await import('/dragonbound/state.mjs')
      const {createParentPin}=await import('/dragonbound/school-combat.mjs')
      const {log}=await import('/dragonbound/learning.mjs')
      const s=fresh()
      s.schoolCombatPin=await createParentPin('123456')
      log(s).settings.grammar={weight:4}
      localStorage.setItem(KEY,JSON.stringify(s))
    }""")
    a.goto(root+'maths/')
    a.wait_for_function("document.querySelector('#sync').textContent.includes('Cloud saved')")
    b=device()
    b.goto(root+'maths/')
    b.click('[data-cloud=use-cloud]')
    b.wait_for_function("document.querySelector('#sync').textContent.includes('up to date')")
    assert b.evaluate("""async()=>{const p=JSON.parse(localStorage.getItem('dragonbound.atlas.v3'))
    return p.learning.settings.grammar.weight===4&&await (await import('/dragonbound/school-combat.mjs')).verifyParentPin(p.schoolCombatPin,'123456')}""")
    a.click('[data-guide=begin]')
    a.wait_for_timeout(2500)
    assert 'Maths' in json.loads(database['save']['payload'])['learning']['guided']
    rev=database['save']['rev']
    b.click('[data-guide=begin]')
    b.wait_for_selector('[data-cloud=use-cloud]')
    assert rev==database['save']['rev']
    print('Restored PIN and priorities. Stale device could not overwrite the first session.')
