import shutil,hashlib,json,os,gzip
from pathlib import Path as P
from validate import validate,get,skills,read,extract,shape
from forms import verify
def compact(o):return json.dumps(o,ensure_ascii=False,separators=(',',':'))
qs=validate()
forms=verify(get('forms'),qs)
out=P('dist');out.mkdir(exist_ok=True)
for old in (out/'files').glob('*.pdf'):
    if not (P('web/files')/old.name).exists():old.unlink()
shutil.copytree('web',out,dirs_exist_ok=True)
if P('node_modules/@fontsource-variable/manrope').exists():
    font=P('node_modules/@fontsource-variable/manrope')
    css=(font/'index.css').read_text()
    css=''.join('/* '+part for part in css.split('/* ') if any(part.startswith('manrope-'+v+'-wght-normal */') for v in ['latin','cyrillic','cyrillic-ext']))
    for old in out.glob('manrope-*-normal.woff2'):
        if old.name not in css:old.unlink()
    for f in (font/'files').glob('*.woff2'):
        if f.name in css:shutil.copy(f,out/f.name)
    (out/'fonts.css').write_text(css.replace('./files/',''))
    shutil.copy(font/'LICENSE',out/'Manrope-LICENSE.txt')
    math=P('node_modules/mathjs')
    for f in ['LICENSE','NOTICE','lib/browser/math.js','lib/browser/math.js.LICENSE.txt']:
        shutil.copy(math/f,out/('math-'+f+'.txt' if '/' not in f else P(f).name))
elif not all((out/f).is_file() for f in ['math.js','fonts.css','math-LICENSE.txt','Manrope-LICENSE.txt']):
    raise SystemExit('Please run npm ci first. The distributed dist/ folder also includes these assets.')
(out/'landscape.svg').unlink(missing_ok=True)
changes=get('wording')
for filename in ['views.mn.js','app.js','index.html','calculator.js','study.js']:
    f=out/filename
    text=f.read_text()
    for old,new in changes.items():
        if not old.strip() or any(c in old+new for c in ('<','>','{','}','"',"'",chr(92),'$','`',chr(10))):raise ValueError(old)
        text=text.replace(old,new)
    f.write_text(text)
topics=json.loads(P('original/data.json').read_text())['TOPICS']['rw']
groups=[[topics[i] for i in row] for row in [[9,11],[7],[5,6,10],[0,1,2,3,4,8,12]]]
assert sorted(sum(groups,[]))==sorted(topics)
reserved={k for m in forms[6] for k in m["ids"]}
for q in qs:q["reserved"]=q["id"] in reserved
practice=[q for q in qs if not q["reserved"]]
data=dict(rwGroups=groups,rwNames=['Гол санаа ба нотолгоо','Үгийн утга ба эхийн бүтэц','Санаагаа илэрхийлэх','Англи хэлний дүрэм'],rwCount=[sum(q['skill'] in g for q in practice) for g in groups],words=len(read('vocabulary'))+len(read('english')),ui=get('ui'),skills=skills(),rw=json.loads(P('original/data.json').read_text())['TOPICS']['rw'],count=[sum(q['domain']==i for q in practice) for i in range(5)],alias=get('aliases'),pdfs=sorted(p.name for p in P('web/files').glob('*.pdf')))
(out/'data.js').write_text('const D='+compact(data))
(out/'course.js').write_text('Object.assign(D,'+compact(dict(forms=forms,formulas=read('formulas'),english=read('english'),feedback=get('feedback'),resources=get('resources'),terms=read('vocabulary'),lessons=get('lessons')+get('extra-lessons'),academy=read('academy')))+')')
reading_help={k:(words.split(','),h) for k,words,h in read('reading-help')}
assert set(reading_help)==set(topics)
english_terms={r[0] for r in read('english')}
lookups=skills()
for q in qs:
    if q['domain']==4:
        words,hint=reading_help[q['skill']]
        assert set(words)<=english_terms and q['question_mn'].strip() and hint
        q.update(vocabulary=words,hint_mn=hint)
    q['pattern']=hashlib.sha256(shape(q).encode()).hexdigest()[:10]
    for k,v in lookups[q['skill']].items() if q['domain']!=4 else []:
        if k!='domain' and q[k]==v:del q[k]
(out/'bank.js').write_text('window.questions='+compact(qs))
public=[x for x in out.rglob('*') if x.is_file() and x.name!='sw.js' and not x.suffix in ['.txt','.zip','.md','.csv']]
ver=hashlib.sha256(b''.join(p.read_bytes() for p in sorted(public))+P('tools/sw.js').read_bytes()).hexdigest()[:14]
(out/'sw.js').write_text("const VERSION='nomad-"+ver+"', FILES="+compact([str(f.relative_to(out)) for f in public])+';\n'+P('tools/sw.js').read_text())
print('build',ver,'total KiB (gzip estimate)',sum(len(gzip.compress(f.read_bytes())) for f in public)//1024)
from portable import make
make('Nomad-SAT.html')
