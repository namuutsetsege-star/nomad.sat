"""Build the original challenge collection from editable UTF-8 rows."""
import random
from pathlib import Path

def rows(name):
    return Path('content/'+name+'.txt').read_text(encoding='utf8').splitlines()

def problem(prefix, number, skill, stem, translation, options, solution):
    answer = options[0]
    assert len(options)==len(set(options))==4 and all(options)
    random.Random(prefix+str(number)).shuffle(options)
    return dict(id=f'{prefix}-{number}', challenge=True, review_status='pending',
                validation_status='structure', difficulty=3, question_en=stem,
                question_mn=translation, skill=skill, choices=options,
                correct_answer=answer, accepted_answers=[answer], algebraic_solution_mn=solution)

directions={
    'I':('Central ideas & inferences','Which inference is best supported by the text?', 'Эхээс аль дүгнэлтийг хийхэд хамгийн баттай үндэслэл байна вэ?'),
    'P':('Central ideas & inferences','How would the author of Text 2 most likely respond to Text 1?', 'Хоёрдугаар эхийн зохиогч эхний санаанд ямар хариу өгөх байсан бол?'),
    'D':('Command of evidence','Which choice most directly addresses the claim using the data?', 'Аль сонголт хүснэгтийн мэдээлэлд тулгуурлан дэвшүүлсэн санааг хамгийн оновчтой тайлбарлаж байна вэ?'),
    'W':('Words in context','Which word most precisely completes the text?', 'Утгаараа хамгийн оновчтой үгийг сонгоорой.'),
    'G':('Subject–verb agreement','Which choice completes the text according to the conventions of Standard English?', 'Англи хэлний бичгийн дүрэмд нийцэх хувилбарыг сонгоорой.')
}
grammar=['Subject–verb agreement','Sentence boundaries','Subject–verb agreement','Modifiers','Punctuation','Subject–verb agreement','Punctuation','Parallel structure','Verb tense','Sentence boundaries']

def challenges(skills):
    result=[]
    names=list(skills)
    for i,line in enumerate(rows('advanced-math'),1):
        idx,stem,translation,options,solution=line.split('|')
        skill=names[int(idx)]
        q=problem('deep-m',i,skill,stem,translation,options.split(','),solution)
        q.update(skills[skill])
        q['hint_mn']=rows('math-tips')[i-1]
        q['common_mistakes_mn']=q['hint_mn']
        result.append(q)
    for i,line in enumerate(rows('advanced-reading'),1):
        body,*fields=line.rsplit('|',5)
        kind,passage=body.split('|',1)
        skill,stem,translation=directions[kind]
        if kind=='G':skill=grammar[i-51]
        q=problem('deep-r',i,skill,stem,translation,fields[:-1],fields[-1])
        if kind=='P':passage='Text 1\n'+passage.replace('~','\n\nText 2\n')
        if kind=='D':
            passage,*table=passage.split('#')
            q['table']=[row.split('|') for row in table]
            assert len(set(map(len,q['table'])))==1
        q.update(domain=4,passage=passage)
        reasons=rows('reading-errors')[i-1].split('|')
        assert len(reasons)==3
        q['why']=dict(zip(fields[1:4],reasons))
        result.append(q)
    assert len(result)==121 and len({q.get('passage',q['question_en']) for q in result})==121
    return result

