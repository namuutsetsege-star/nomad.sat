import json,hashlib,subprocess,tempfile,zipfile,re
from pathlib import Path
from derive import solve,match
from language import worked,revised_passage,reading_direction,lesson_copy,study_tips
def write(file,data):Path(file).write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n')
def read(file):return [line.split('|') for line in Path('content/'+file+'.txt').read_text().splitlines() if line.strip()]
def skills():return {s:dict(domain=int(d),name=name,hint_mn=h,concept_explanation_mn=c,calculator_solution_mn=calc,common_mistakes_mn=m,vocabulary=v.split(',')) for s,d,name,v,h,c,calc,m in read('skills')}
def extract():
    archive=Path('original/Nomad SAT.zip')
    assert hashlib.sha256(archive.read_bytes()).hexdigest()=='8b22295ac15de77d3cb47af21c99d771891c0240ac3cfa9ea8e8a94b6225df3f'
    with tempfile.TemporaryDirectory(dir='.') as d,zipfile.ZipFile(archive) as z:
        src=[z.extract(f,d) for f in ['questions.js','app.js']]
        return json.loads(subprocess.check_output(['node','tools/extract.cjs',*src]))
def explanation(q):
    exp=q['e'].replace('Зөвхөн эхний сонголт','Зөв хариулт').replace('Эзэлхүүн','Эзлэхүүн').replace('хэвээр:','хэвээр.').replace('дундахыг авбал алдаа гарна','шууд голын тоог сонгож болохгүй')
    if q['sec']=='math':
        for en,local in zip('red blue green yellow white'.split(),'улаан цэнхэр ногоон шар цагаан'.split()):exp=exp.replace(en,local)
    if q['id']=='m-comp-19':
        exp=exp.split(' (g(f')[0]+' Энэ удаа дарааллыг солиход ижил тоо гарна. Ерөнхийдөө хоёр функцийн дараалал чухал.'
    return worked(q,exp)
def migrate():
    base=extract(); meta=skills()
    write('original/data.json',base)
    seen={};alias={};bank=[];rw=[]
    for q in sorted(base['BANK'],key=lambda q:not q['id'].startswith('t')):
        ident=q['id'];s=q['q'].replace('<br>','\n').replace('a 8%','an 8%')
        ans=q['acc'][0] if q.get('spr') else q['o'][q['a']]
        mn=None
        if q['sec']=='math':
            mn,key=solve(ident,s)
            assert [x for x in q.get('o',q.get('acc')) if match(key,x)]==[ans],ident
        signature=(q.get('p',''),s)
        if signature in seen:
            alias[ident]=seen[signature]; continue
        seen[signature]=ident
        exp=explanation(q)
        data=dict(id=ident,skill=q['topic'],difficulty=q['diff'],question_en=s,choices=q.get('o',[]),correct_answer=ans,accepted_answers=q.get('acc',[ans]),algebraic_solution_mn=exp,review_status='pending')
        if mn:
            data.update(question_mn=mn,domain=meta[q['topic']]['domain'],validation_status='computed',algebraic_solution_mn=exp)
            if q['topic']=='Linear functions' and 'charges' in s:
                data.update(hint_mn='Аль төлбөрийг ганц удаа төлөх вэ?',concept_explanation_mn='Суурь төлбөрийг нэг удаа, нэгжийн төлбөрийг ашигласан тоогоороо төлнө.',calculator_solution_mn='Нийт төлбөрийг y = нэгжийн үнэ × x + суурь төлбөр гэж зураад x = 0, 1 үед шалга.',common_mistakes_mn='Суурь төлбөрийг нэгжийн тоогоор үржүүлж болохгүй.',vocabulary=['Per','Rate'])
            bank.append(data)
        else:
            data.update(question_mn=reading_direction(q),passage=revised_passage(ident,q.get('p','')),domain=4,validation_status='structure')
            if ident.startswith('rw-data-'):
                for key in ('choices','accepted_answers'):
                    data[key]=[x.replace('average daily visitors','average number of daily visitors') for x in data[key]]
                data['correct_answer']=data['accepted_answers'][0]
            rw.append(data)
    lessons=base['MATH']+base['RW']
    lessons[0]['body']=lessons[0]['body'].replace('шулуун y тэнхлэгийг огтлох цэг','шулуун y тэнхлэгийг огтлох цэгийн y координат').replace('Хоёр цэгээр','x₁ ≠ x₂ үед хоёр цэгээр')
    lessons[3]['body']='<p>Хувийг бутархай болгохын тулд 100-д хуваана. 20% = 20/100 = 0.2.</p><p>Анхны хэмжээг p%-иар өсгөхдөө <b>1 + p/100</b>, бууруулахдаа <b>1 − p/100</b> тоогоор үржүүлнэ. Дараагийн хувь бүрийг хамгийн сүүлд гарсан дүнгээс бодно.</p><p>Анхны хэмжээ эерэг бол өөрчлөлтийн хувь = (шинэ − хуучин) / хуучин × 100%.</p>'
    lessons[4]['body']=lessons[4]['body'].replace('r — хувь','r — хувийг 100-д хуваасан утга')
    lessons[7]['q']['q']=lessons[7]['q']['q'].replace('___ winter','___')
    for l,k in zip(lessons,['Linear functions','Systems of equations','Quadratics','Percentages','Exponentials','Circles',*['rw']*6]):l['skill']=k
    for l in lessons:
        for key in ('title','body','ex','tag'):
            l[key]=l[key].replace('өгүүлэгч','өгүүлэгдэхүүн').replace('Өгүүлэгч','Өгүүлэгдэхүүн').replace('томъёо','томьёо').replace('Нэхэмжлэл','Дэвшүүлсэн санаа')
    guides=base['GUIDES']
    guides[0]['body']=guides[0]['body'].replace(' / 2a',' / (2a)').replace('x₁)</li>','x₁), x₁ ≠ x₂</li>').replace('± r','± p/100').replace('хуучин</li>','хуучин × 100%</li>')
    write('content/lessons.json',lesson_copy(lessons))
    write('content/resources.json',dict(plan=base['PLAN'],guides=guides,links=base['LINKS'],tips=study_tips(),quizzes=base['QUIZ']))
    resources=Path('content/resources.json')
    resources.write_text(resources.read_text().replace('Өгүүлэгч','Өгүүлэгдэхүүн').replace('өгүүлэгч','өгүүлэгдэхүүн').replace('Томъёо','Томьёо').replace('томъёо','томьёо'))
    write('content/math.json',bank);write('content/reading.json',rw);write('content/aliases.json',alias)
    print(len(bank),len(rw),len(alias))
if __name__=='__main__':migrate()
