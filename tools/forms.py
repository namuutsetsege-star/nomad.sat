"""One-time assembly and build checks for the numbered practice forms."""
import collections,json,random,re
from pathlib import Path

def numeric(q):
    return (q['domain']!=4 and re.fullmatch(r'[-−]?\d{1,4}(?:\.\d)?',q['correct_answer'])
            and q['skill']!='Linear inequalities' and not any(w in q['question_en'].lower() for w in ['which ','of the following','could be']))

def verify(forms,questions):
    lookup={q['id']:q for q in questions}; all_ids=set()
    assert len(forms)==11
    for i,form in enumerate(forms):
        assert len(form)==(4 if i<7 else 2)
        passages=set()
        for j,module in enumerate(form):
            ids=module['ids'];rw=j<len(form)-2
            assert len(set(ids))==len(ids)==(27 if rw else 22)
            assert not set(ids)&all_ids
            all_ids.update(ids)
            items=[lookup[k] for k in ids]
            assert all((q['domain']==4)==rw for q in items)
            if rw:
                for q in items:
                    if q.get('passage'):
                        assert q['passage'] not in passages,(i,q['id'])
                        passages.add(q['passage'])
            else:
                assert [sum(q['domain']==k for q in items) for k in range(4)]==[7,7,4,4]
                assert set(module['spr'])<=set(ids) and len(set(module['spr']))==5
                assert all(not lookup[k]['choices'] or numeric(lookup[k]) for k in module['spr'])
                assert all(q['id'] in module['spr'] for q in items if not q['choices'])
    assert len(all_ids)==862
    print('Forms checked · 7 × 98 + 4 × 44, 862 unique IDs')
    return forms

def generate(qs,seed):
    rng=random.Random(seed)
    rng.shuffle(qs)
    forms=[[] for _ in range(11)]
    # Spread families evenly and keep the two prompts on a single set of notes apart.
    readings=[q for q in qs if q['domain']==4 and not q['id'].startswith('rw-pos-')]
    groups=collections.defaultdict(list)
    for q in readings:groups[q['skill']].append(q)
    bins=[[] for _ in range(14)];seen=[set() for _ in range(7)]
    for skill,items in sorted(groups.items(),key=lambda it:it[0]!='Rhetorical synthesis'):
        rng.shuffle(items)
        for q in items:
            valid=[j for j in range(14) if q.get('passage') not in seen[j//2]]
            j=min(valid,key=lambda j:(len(bins[j]),sum(x['skill']==skill for x in bins[j]),rng.random()))
            bins[j].append(q)
            if q.get('passage'):seen[j//2].add(q['passage'])
    for i,b in enumerate(bins):
        # Use SAT-style contiguous groups for vocabulary, evidence, conventions and synthesis.
        def ordering(q):
            skill=q['skill']
            g=0 if skill=='Words in context' else 1 if skill in ['Central ideas & inferences','Command of evidence'] else 3 if skill in ['Rhetorical synthesis','Transitions','Concision'] else 2
            return (g,q['difficulty'])
        forms[i//2].append(dict(ids=[q['id'] for q in sorted(b[:27],key=ordering)]))
    # Each subject has its own inventory. No replacements between forms.
    bins=[[] for _ in range(22)]
    for d,count in enumerate([7,7,4,4]):
        items=[q for q in qs if q['domain']==d]
        def family(q):return q['id'].rsplit('-',1)[0] if q['id'].startswith('m-') else q['id']
        binsIndex=list(range(22))
        for _ in range(count):
            rng.shuffle(binsIndex)
            for j in binsIndex:
                b=bins[j]
                def weight(q):
                    return (sum(family(x)==family(q) for x in b),sum(x['skill']==q['skill'] for x in b),
                        sum(x['difficulty']==q['difficulty'] for x in b)/[1,7,12,3][q['difficulty']],rng.random())
                q=min(items,key=weight);items.remove(q);b.append(q)
    for i,b in enumerate(bins):
        rng.shuffle(b);b.sort(key=lambda q:q['difficulty'])
        spr=[q['id'] for q in b if not q['choices']]
        eligible=[q['id'] for q in b if q['choices'] and numeric(q)]
        if len(spr)>5:return None
        spr+=rng.sample(eligible,5-len(spr))
        forms[i//2].append(dict(ids=[q['id'] for q in b],spr=spr))
    return forms
if __name__=='__main__':
    from validate import validate
    qs=validate()
    for seed in range(100):
        forms=generate(qs[:],seed)
        if forms:
            verify(forms,qs)
            Path('content/forms.json').write_text(json.dumps(forms,indent=2)+'\n')
            break
