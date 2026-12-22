from pathlib import Path
from playwright.sync_api import sync_playwright
import threading,os,shutil,functools,sys,json,time
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
class Quiet(SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
server=ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory='dist'))
threading.Thread(target=server.serve_forever,daemon=True).start()
url=f'http://127.0.0.1:{server.server_port}/'
out=Path(os.environ.get('SHOTS','../work/shots'));out.mkdir(exist_ok=True,parents=True)
errors=[]
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=shutil.which('chromium') or None,args=['--no-sandbox'])
 def newpage(width=1280):
  global page
  page=b.new_page(viewport={'width':width,'height':850},is_mobile=width<450,has_touch=width<450)
  page.set_default_timeout(5500)
  page.on('pageerror',lambda e:(print(e.stack),errors.append(e.stack)))
  page.on('dialog',lambda d:d.accept())
  return page
 def loc(selector):return page.locator(selector).first
 def click(action):loc('[data-act="'+action+'"]').click()
 def wait(selector):loc(selector).wait_for()
 def go(path):
  page.goto(url+'#'+path,wait_until='domcontentloaded')
  page.wait_for_function("document.querySelector('main').innerText.length>15 && document.querySelector('main').innerText.indexOf('Ачаалж байна')<0")
  page.wait_for_timeout(105)
 def shot(name):
  page.evaluate("document.fonts.ready")
  page.screenshot(path=out/(name+'.png'))
 def text(selector):return loc(selector).inner_text()
 def value(selector):return loc(selector).input_value()
 def expr(n=0):return '[data-line="'+str(n)+'"]'
 def state():return page.evaluate("JSON.parse(localStorage.getItem('nomadsat.v2'))")
 def widthcheck():
  dims=page.evaluate('[innerWidth,document.documentElement.scrollWidth]')
  assert dims[0]>=dims[1],(page.url,dims)
 page=newpage(1280)
 go('home');wait('.hero')
 click('collapse');assert not loc('#nav').is_visible();click('collapse')
 click('theme');page.reload();wait('.hero');assert state()['dark'];shot('dark')
 click('theme')
 click('goal');loc('#setting input').fill('51');loc('#setting .primary').click()
 assert '51' in text('.weekly')
 click('date');loc('#setting input').fill('2099-01-15');loc('#setting .primary').click()
 assert 'үлдлээ' in text('.dateBtn')
 click('tab:1');assert page.locator('.domain').count()==4
 loc('.domain').click();wait('.bankrow')
 assert page.evaluate('pool.length===D.rwCount[0] && pool.length>0')
 page.keyboard.press('Control+k');wait('#lookup');loc('#lookup').fill('tm-12')
 loc('.hits a').click();wait('[data-act="open:tm-12"]')
 go('formula');wait('#formulaSearch');loc('#formulaSearch').fill('тойрог');assert page.locator('.formulaItem:visible').count()>=1
 go('cards');wait('.flip');click('deck:reading');click('flip');wait('.flip strong')
 click('word:review');click('deck:marked');assert '1 / 1' in text('.flash')
 click('deck:math');click('match');wait('.pair')
 for i in range(5):click('pair:0:'+str(i));click('pair:1:'+str(i))
 assert 'Бүх' in text('#pairMsg');click('dismiss')
 print('PASS theme, goal, date, subject filtering, global search, formula search, flashcards and word matching')
 go('test');wait('.mock');assert page.locator('.mock').count()==11
 click('paperTab:2');assert page.locator('.mock:visible').count()==4
 click('paperTab:1');assert page.locator('.mock:visible').count()==7
 click('paper:0');click('sit:0:1');wait('#time')
 assert not loc('#nav').is_visible() and not loc('main [data-act=calc]').count()
 assert [m['duration']//60000 for m in state()['run']['modules']]==[32,32,35,35]
 page.keyboard.press('Control+k');assert not loc('#modal').is_visible()
 loc('.option').click();click('strike:0');assert not state()['run']['modules'][0]['ans']
 click('strike:0');click('flag')
 page.evaluate("""()=>{let r=document.createRange();r.selectNodeContents(document.querySelector('.passage'));let s=window.getSelection();s.removeAllRanges();s.addRange(r)}""")
 click('highlight');wait('mark');shot('highlight')
 page.reload();wait('mark');click('clearLights');assert not loc('mark').count()
 # Answer via the rendered controls, including typed answers, then finish all modules.
 for j,n in enumerate([27,27,22,22]):
  if j:
   wait('.break')
   if j==2:
    wait('#pauseTime');assert text('#pauseTime').startswith(('10:','9:'))
    page.reload();wait('#pauseTime')
    page.evaluate("S.run.breakEnd=Date.now()+100;save()")
   else:click('continue')
   wait('#time')
  now=state()['run'];assert now['m']==j and not now.get('break')
  if j>=2:assert loc('main [data-act=calc]').is_visible()
  for i in range(n):
   page.evaluate("""()=>{let q=question();if(q.choices.length)document.querySelectorAll('#answer input')[q.choices.indexOf(q.correct_answer)].click();else{let el=document.querySelector('#answer input');el.value=q.correct_answer;el.dispatchEvent(new Event('input',{bubbles:true}))}}""")
   if i<n-1:page.evaluate("""document.querySelector('[data-act=next]').click()""")
  assert len(state()['run']['modules'][j]['ans'])==n
  click('finish')
 wait('.result');t=state()['history'][0];assert len(t['items'])==98 and sum(it['ok'] for it in t['items'])==98
 assert [m['c'] for m in t['modules']]==[27,27,22,22] and len(state()['records'])==98
 shot('report')
 click('flagOnly');assert page.locator('.result:visible').count()==1
 go('test');wait('.mock');assert '98 / 98' in text('.mock')
 loc('#mult').select_option('1.5');assert '201' in text('.mock small');click('paper:7');click('sit:7:1.5');wait('#time')
 assert [m['duration']/60000 for m in state()['run']['modules']]==[52.5,52.5]
 page.evaluate("""()=>{let a=document.querySelector('.option');if(a)a.click();else{let el=document.querySelector('#answer input');el.value='0';el.dispatchEvent(new Event('input',{bubbles:true}))}}""")
 click('finish');wait('.break');click('continue');click('abandon');wait('.mock')
 assert len(state()['records'])==98 and len(state()['history'])==1
 print('PASS full 98/98 via rendered controls, exam isolation, elimination, passage highlights, timer break, report, 1.5x and abandoning after module 1')
 page.close()
 page=newpage(390);go('home');wait('.hero')
 loc(".menu").click();wait('#nav');loc('#nav a[href="#journal"]').click();wait('main .panel')
 page.close();page=newpage(390);go('bank/4');wait('.bankrow');click('open:tr-1');wait('.translation')
 assert 'дүрэм' in text('.translation')
 loc('main details summary').click();assert 'Subject' in text('main details[open]')
 loc('label.option').click();loc('#answer .primary').click();wait('.feedback')
 assert 'Тооны машинаар' not in text('.feedback')
 click('finish');wait('.result')
 page.close();page=newpage(390);go('home');wait('.hero');click('quick');wait('#answer')
 loc('label.option').click();loc('#answer .primary').click();wait('.feedback')
 loc('[data-note]').fill('Тестийн тэмдэглэл')
 click('finish');wait('.result')
 go('journal');wait('details.card');loc('main summary').click()
 assert value('textarea')=='Тестийн тэмдэглэл'
 go('practice');wait('#mode')
 for key,n in [('diag',12),('rush',10)]:
  click('drill:'+key);wait('#time')
  ids=state()['run']['modules'][0]['ids']
  assert len(set(ids))==n,(key,ids)
  click('abandon');wait('.mock');go('practice');wait('#mode')
 click('drill:hard');wait('#answer');assert page.evaluate("moduleNow().ids.every(id=>byId[id].difficulty===3)")
 click('finish');wait('.result')
 print('PASS mobile sidebar, saved mistake notes, diagnostic, speed and hard practice sets')
 for w in [320,375,768,1024,1440]:
  page.set_viewport_size({'width':w,'height':850})
  for route in ['home','test','cards','formula','journal','dashboard','results/0','bank/4/group2']:
   go(route);widthcheck()
  print('PASS study layouts',w)
 assert not errors,errors
 b.close()
server.shutdown()
