import re,json,csv,collections,math,hashlib
from pathlib import Path
from derive import solve,match,norm
from migrate import read,write,skills,extract,explanation
from challenges import challenges
def get(name):return json.loads(Path('content/'+name+'.json').read_text())
checks={'ns-1':5/13,'ns-2':15*.6,'ns-3':7/(7+5),'ns-4':(95-17)//6,'ns-5':2*6/3,'ns-6':8**2/4}
def shape(q):
    return re.sub(r'[0-9.]+','@',q.get('passage','')+' '+q['question_en']).lower()
def check(q):
    k=q['id']; opts=q['choices'];a=q['correct_answer']
    assert re.fullmatch('[a-z][a-z0-9-]+',k)
    assert q['review_status'] in ('pending','human') and q['difficulty'] in [1,2,3]
    assert q['algebraic_solution_mn'].strip() and q['question_en'].strip() and a
    assert a in q['accepted_answers']
    if opts:assert len(opts)==len(set(opts))==4 and a in opts and q['accepted_answers']==[a]
    if q['domain']==4:
        assert opts
        return
    assert q['domain'] in range(4)
    for f in ['question_mn','hint_mn','concept_explanation_mn','calculator_solution_mn','common_mistakes_mn']:assert q[f].strip()
    for text in [q['question_en'],q['question_mn'],q['algebraic_solution_mn'],*opts,a]:
        assert not re.search(r'NaN|undefined|Infinity|\ufffd|/0(?![.\d])|\^\s*$|\$\$|[+×]\s*[+×]',text),text
        assert text.count('(')==text.count(')'),text
    if k.startswith(('m-','tm-')):
        mn,want=solve(k,q['question_en'])
        if mn!=q['question_mn']:assert q['review_status']=='human','changed translation needs review'
    elif k in checks:want=checks[k]
    else:
        assert q['review_status']=='human','New manual content requires human review'
        want=norm(a)
    if opts:
        vals=[norm(x) for x in opts]
        assert len(set(vals))==4 and [x for x in opts if match(want,x)]==[a],(opts,want)
    else:
        assert all(not isinstance(norm(x),str) and match(want,x) for x in q['accepted_answers'])
    assert match(want,a),a
    if k in checks:assert a in q['algebraic_solution_mn']
    if k not in checks and not k.startswith(('m-','tm-')):
        assert a in q['algebraic_solution_mn'],'Mention the answer in the worked solution'
def validate():
    skillsByName=skills(); vocab=read('vocabulary'); academy=read('academy')
    assert len(vocab)==len({row[0].lower() for row in vocab}) and all(len(row)==4 and all(row) for row in vocab)
    for deck in [read('english'),read('formulas')]:
        assert len(deck)>0 and len(deck)==len({row[0].lower() for row in deck})
        assert all(len(row)==4 and all(row) for row in deck)
    assert not {v[0].lower() for v in vocab}&{v[0].lower() for v in read('english')}
    assert len(academy)>=15 and all(len(row)==12 and all(row) for row in academy)
    assert [[float(r[7]),float(r[10])] for r in academy[:15]]==[[12,5],[4,-3],[6,2],[3,1],[2,2],[-4,-2],[11,3],[3,12],[5,2],[9,64],[7,4],[4,3],[3,2],[3,20],[-16,2]]
    terms={v[0] for v in vocab}
    qs=[];ids=set();prompts=set();repeated=collections.defaultdict(list)
    legacy={q['id']:q for q in json.loads(Path('original/data.json').read_text())['BANK']}
    for raw in get('math')+get('new')+get('reading'):
        k=raw['id']; skill=raw['skill'];defaults=skillsByName.get(skill,{})
        q=dict(defaults,**raw);q.setdefault('accepted_answers',[q['correct_answer']])
        q.setdefault('validation_status','computed' if k in checks else 'manual')
        try:
            if k in legacy:
                old=legacy[k]
                assert old['q'].replace('<br>','\n').replace('a 8%','an 8%')==q['question_en'] or q['review_status']=='human'
                if q['domain']!=4 and q['algebraic_solution_mn']!=explanation(old):
                    assert q['review_status']=='human','explanation changed'
            assert k not in ids
            ids.add(k)
            if q['domain']!=4:
                assert q['domain']==defaults['domain'] and set(q['vocabulary'])<=terms
            key=' '.join((q.get('passage','')+' '+q['question_en']).casefold().split())
            assert key not in prompts,'repeated stem'
            prompts.add(key)
            repeated[shape(q)].append(k)
            check(q)
        except Exception as e:raise ValueError(f'{k} {e}') from e
        qs.append(q)
    for q in challenges(skillsByName):
        assert q["id"] not in ids and q["question_mn"] and q["algebraic_solution_mn"]
        ids.add(q["id"])
        qs.append(q)
    alias=get('aliases')
    assert set(alias.values())<=ids and set(legacy)<=ids|set(alias)
    lessons=get('lessons')+get('extra-lessons');assert len({l['id'] for l in lessons})==len(lessons)
    for l in lessons:
        assert re.fullmatch('[a-z][a-z0-9-]+',l['id'])
        mini=l['q'];assert len(set(mini['o']))==4 and mini['a'] in range(4)
    with open('reports/review.csv','w',encoding='utf-8-sig') as f:
        w=csv.writer(f);w.writerow(['id','skill','validation','review','similar_stems','answer','translation','solution'])
        for q in qs:
            w.writerow([q['id'],q['skill'],q['validation_status'],q['review_status'],len(repeated[shape(q)]),"'"+q['correct_answer'],q.get('question_mn',''),q['algebraic_solution_mn']])
    write('reports/patterns.json',[rows for rows in repeated.values() if len(rows)>1])
    print('Active',len(qs),collections.Counter(q['domain'] for q in qs),'SPR',sum(not q['choices'] for q in qs),'Repeated patterns',sum(len(v)>1 for v in repeated.values()))
    return qs
if __name__=='__main__':validate()
