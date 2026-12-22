"""Generate a downloadable site that works as a single file with no network."""
from pathlib import Path
from base64 import b64encode
import json,re,html
def make(file):
    dist=Path('dist')
    def read(name):return (dist/name).read_text(encoding='utf-8')
    def uri(name,mime):return 'data:'+mime+';base64,'+b64encode((dist/name).read_bytes()).decode()
    def script(source):return '<script>'+source.replace('</script','<\\/script')+'\n</script>'
    page=read('index.html')
    page=re.sub('<script defer .*?</script>','',page)
    style=read('style.css').replace("@import url('fonts.css');",read('fonts.css'))
    for f in dist.glob('*.woff2'):style=style.replace(f.name,uri(f.name,'font/woff2'))
    style=style.replace('altai.webp',uri('altai.webp','image/webp'))
    page=page.replace('<link rel="stylesheet" href="style.css">','<style>'+style+'</style>')
    logo=uri('logo.svg','image/svg+xml')
    page=page.replace('logo.svg',logo)
    data={k:read(k) for k in ['math.js','calculator.js','course.js','bank.js','qr.vendor.js']}
    init=script("const embedded="+json.dumps(data,ensure_ascii=False))
    init+=script(read('core.js'))+script(read('data.js'))
    views=read('views.mn.js').replace('logo.svg',logo)
    views=views.replace("${B('offline',I('save')+' Офлайн ашиглахаар татах','primary')}","<b>Офлайн хувилбар</b>")
    files={p.name:uri('files/'+p.name,'application/pdf') for p in (dist/'files').glob('*.pdf')}
    init+=script('const handouts='+json.dumps(files)+'''\n'''+views.replace('files/${encodeURIComponent(p)}','${handouts[p]}'))
    init+=script(read('study.js'))
    logic=read('app.js')
    logic=logic[:logic.index('function load(src)')]+'''function load(src){
 const tag=document.createElement('script')
 tag.textContent=embedded[src]
 document.body.append(tag)
 return Promise.resolve()
}
'''+logic[logic.index('let bankPromise'):]
    logic=re.sub(r"if\('serviceWorker' in navigator\)navigator.serviceWorker.register.*","",logic)
    init+=script(logic)
    notices='\n'.join(read(p.name) for p in dist.glob('*.txt'))
    page=page.replace('</body>',init+'<template id="notices">'+html.escape(notices)+'</template></body>')
    Path(file).write_text(page,encoding='utf-8')
if __name__=='__main__':make('Nomad-SAT.html')
