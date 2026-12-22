from pathlib import Path
from playwright.sync_api import sync_playwright
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
import shutil,threading,json
class Quiet(SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
server=ThreadingHTTPServer(('127.0.0.1',0),Quiet)
threading.Thread(target=server.serve_forever,daemon=True).start()
url=f'http://127.0.0.1:{server.server_port}/'
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=shutil.which('chromium') or None,args=['--no-sandbox'])
 page=b.new_page();page.set_default_timeout(4500)
 errors=[];requests=[]
 page.on('pageerror',lambda e:(print(e.stack),errors.append(e.stack)))
 page.on('request',lambda r:requests.append(r.url.split('/')[-1][:60]))
 page.goto(url+'Nomad-SAT.html')
 page.context.set_offline(True)
 page.click('[data-act=quick]')
 page.wait_for_selector('.translation')
 page.click('[data-act=calc]')
 page.fill('[data-line="0"]','sqrt(25)')
 page.wait_for_selector('#val0:not(:empty)')
 assert '5' in page.inner_text('#val0')
 assert len(requests)==1,requests
 print('PASS single HTML, one request including scripts/fonts/bank/graph, offline calculator')
 page.context.set_offline(False)
 for filename in ['new.json','lessons.json','extra-lessons.json','math.json','reading.json','vocabulary.txt','english.txt','formulas.txt','academy.txt']:
  page.goto(url+'editor.html')
  page.set_input_files('#file','content/'+filename)
  page.wait_for_selector('#form label')
  if filename=='new.json':
   page.fill('[name=hint_mn]','Өнцгөө олоорой.')
   page.click('#apply')
  with page.expect_download() as d:page.click('#save')
  new=d.value.path().read_text()
  old=Path('content/'+filename).read_text()
  if filename.endswith('.json'):
   arr=json.loads(old)
   if filename=='new.json':arr[0]['hint_mn']='Өнцгөө олоорой.'
   assert json.loads(new)==arr,filename
  else:assert new==old,filename
  print('PASS editor roundtrip',filename)
 b.close()
 assert not errors
server.shutdown()
