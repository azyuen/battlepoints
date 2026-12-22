from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 c=b.new_context()
 p=c.new_page()
 p.on('pageerror',lambda e:print('ERROR',e.stack))
 p.goto('http://localhost:3000/')
 p.evaluate('navigator.serviceWorker.ready.then(()=>true)')
 p.wait_for_function('!!navigator.serviceWorker.controller')
 print('active',flush=True)
 c.set_offline(True)
 for name in ['english','maths','dragonbound','hub']:
  p.goto('http://localhost:3000/'+name+'/')
  p.wait_for_selector({'hub':'#balance','dragonbound':'#quick-start'}.get(name,'.guide'))
  if name in ['english','maths']:
   p.click('[data-guide=begin]')
   p.reload()
   p.click('[data-guide=resume]')
   p.wait_for_selector('#entry')
  if name=='dragonbound':
   p.click('#quick-start')
   p.wait_for_selector('#opening-profile')
  print(name,'offline',flush=True)
