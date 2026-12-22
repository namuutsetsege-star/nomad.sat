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
 page=newpage(360)
 page.add_init_script("if(!localStorage.getItem('nomadsat.v1')) localStorage.setItem('nomadsat.v1',JSON.stringify({qb:{'m-pct-11':{n:2,c:1,ok:false,t:200}},bm:{'m-pct-11':true},done:{m1:true}}))")
 page.goto(url);wait('.hero');shot('home360');widthcheck()
 assert state()['records']['m-pct-9']['n']==2
 click('quick');wait('#answer');assert '5x' in text('.translation');assert not loc('.feedback').count()
 shot('guided');loc('main details summary').click();assert 'утга' in text('main details[open]')
 click('star:tm-1');loc('label.option').click();loc('#answer .primary').click();wait('.feedback')
 assert 'Дахин' in text('.feedback');loc('#cause-tm-1').select_option('3')
 click('next');page.reload();wait('#answer');assert state()['run']['i']==1
 click('prev');wait('.feedback');assert value('#cause-tm-1')=='3'
 click('finish');wait('.result')
 assert state()['records']['tm-1']['n']==1
 go('dashboard');wait('.stats');shot('dashboard');widthcheck()
 go('bank');wait('#find');loc('#find').fill('ns-2');click('open:ns-2')
 wait('input[name=spr]');loc('input[name=spr]').fill('1/0');loc('#answer .primary').click()
 assert 'бутархай' in text('#error');loc('input[name=spr]').fill('18/2');loc('#answer .primary').click();wait('.good')
 click('finish');wait('.result')
 go('practice');wait('#mode');loc('#mode').select_option('solo');loc('#count').select_option('1');click('begin');wait('#answer')
 assert not loc('.translation').count() and not loc('.feedback').count()
 assert 'Санамж авах' not in text('main')
 if loc('[name=spr]').count():loc('[name=spr]').fill('7')
 else:loc('.option').click()
 loc('#answer .primary').click();wait('.feedback');click('finish');wait('.result')
 print('PASS migration, guided/independent modes, bookmark, self-report, history, SPR and reload')
 go('academy/2');wait('pre');click('demo:2');wait('#coords:not(:empty)');assert '(3, 7)' in text('#coords'),text('#coords')
 shot('calc360');widthcheck()
 click('closeCalc')
 loc('.exercise input').fill('4');loc('.exercise button').click();assert 'Зөв' in text('.exercise p')
 click('calc');wait(expr());assert value(expr())==''
 loc(expr()).fill('sqrt(81)+sin(30)');wait('#val0:not(:empty)');assert '9.5' in text('#val0')
 loc(expr(1)).fill('y=x^2');page.keyboard.press('Escape');click('calc');wait(expr(1));assert value(expr(1))=='y=x^2'
 loc('#clearCalc').click();assert value(expr())==''
 loc(expr()).fill('sqrt(-1)');page.wait_for_timeout(130);assert 'тодорхойгүй' in text('#val0')
 click('closeCalc')
 go('test');wait('#paper');click('exam');wait('#answer');wait('#time')
 assert not loc('main .translation').count() and not loc('main .feedback').count()
 assert 'Үгийн тайлбар' not in text('main')
 click('calc');wait(expr());assert value(expr())==''
 click('closeCalc');click('flag');click('next');wait('#time')
 page.reload();wait('#time');assert state()['run']['i']==1
 page.evaluate("location.hash='academy'");page.wait_for_timeout(140);assert page.url.endswith('#run')
 shot('exam');widthcheck()
 page.evaluate("S.run.modules[0].end=Date.now()+130;save()")
 wait('.result');assert loc('.result[data-flag=true]').count()==1
 go('test');wait('#paper');loc('#paper').select_option('double');click('exam');wait('#time')
 mods=state()['run']['modules']
 assert [len(m['ids']) for m in mods]==[22,22] and len(set(mods[0]['ids']+mods[1]['ids']))==44
 click('finish');click('continue');wait('#time');click('finish');wait('.result');assert page.locator('details.result').count()==44
 print('PASS calculator math, mode isolation, flags, reload, exam expiry, two modules')
 go('resources')
 click('offline');page.wait_for_function("document.querySelector('#offlineMsg').innerText.includes('бэлэн')",timeout=22000)
 page.context.set_offline(True);page.reload();wait('[data-act=offline]')
 go('math/m1');wait('.quiz');click('calc');wait(expr());loc(expr()).fill('3^2');wait('#val0:not(:empty)');assert '9' in text('#val0');click('closeCalc')
 go('bank');wait('.bankrow');go('dictionary');wait('#searchWord');loc('#searchWord').fill('налалт');assert 'Slope' in text('#words')
 print('PASS offline download, disconnected reload, calculator, lessons, bank, dictionary')
 page.context.set_offline(False)
 go('planner');wait('#plan');loc('#plan button').click();wait('[data-day]');loc('[data-day]').check();loc('[data-task]').fill('Миний хуваарь');page.reload();wait('[data-task]');assert value('[data-task]')=='Миний хуваарь'
 go('reading/r2');wait('.quiz');assert '___ winter' not in text('.quiz')
 go('bank/4');wait('.bankrow');assert '417' in text('#available')
 go('resources');wait('details');loc('details summary').click()
 with page.expect_download() as download:click('download:0')
 assert '100%' in download.value.path().read_text()
 print('PASS planner, R&W, downloadable Mongolian sheet')
 page.close();page=newpage()
 page.goto(url);wait('.hero');shot('desktop')
 page.keyboard.press('Tab');assert page.evaluate("document.activeElement.className")=='skip'
 page.keyboard.press('Enter');assert page.evaluate("document.activeElement.id")=='main'
 for i in range(1,16):
  go('academy/'+str(i));wait('pre');click('demo:'+str(i));wait(expr());page.wait_for_timeout(180)
  assert 'шалгаарай' not in text('.expressions'),(i,text('.expressions'))
  if i in [8,9]:
   if i==8:loc(expr(4)).fill('(3,8)')
   loc('[data-fit="'+str(i-7)+'"]').click()
   assert ('2.3*x' if i==8 else '1*x^2') in text('#fitMsg'),text('#fitMsg')
  if i==13:
   loc('#parameter input').focus();page.keyboard.press('ArrowRight');assert '1.1' in text('#parameter')
   loc('.resize').fill('534');page.wait_for_timeout(120);assert loc('canvas').bounding_box()['width']>480
   shot('lessonGraph')
  if i==1:assert '16' in text('#val0')
  if i==15:assert '−9' in text('#val1') or '-9' in text('#val1')
  click('closeCalc')
 print('PASS all 15 demos, slider, keyboard, panel resizing')
 for w in [360,390,768,1366]:
  page.set_viewport_size({'width':w,'height':840})
  for route in ['home','bank','test','practice','math','math/m4','reading','dictionary','resources','planner','dashboard','academy','academy/8']:
   go(route);widthcheck()
   if route in ['home','practice','academy/8']:shot(route.replace('/','-')+str(w))
  print('PASS layout',w)
 page.close();page=newpage(390)
 session=page.context.new_cdp_session(page);session.send('Network.enable')
 session.send('Network.emulateNetworkConditions',dict(offline=False,latency=220,downloadThroughput=110000,uploadThroughput=40000))
 start=time.time();page.goto(url,wait_until='domcontentloaded');wait('.hero');t=time.time()-start
 assert not page.evaluate("performance.getEntriesByType('resource').some(e=>/bank.js|calculator.js|math.js/.test(e.name))")
 print('PASS cold load, no bank or calculator on home. 220ms/110kBps',round(t,2),'s')
 page.close();b.close()
 assert not errors,errors
server.shutdown()
