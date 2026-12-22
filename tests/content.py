import sys,copy
sys.path.insert(0,'tools')
from validate import validate,check
qs=validate()
def reject(q):
 try:check(q)
 except (AssertionError,ValueError,ZeroDivisionError,KeyError):return
 raise AssertionError(q['id'])
q=next(q for q in qs if q['id']=='m-lin1-1')
reject({**q,'correct_answer':'1','accepted_answers':['1']})
reject({**q,'choices':['1','2','−1','-2/2']})
reject({**q,'choices':['1','2','−1','1/0']})
reject({**q,'domain':5})
reject({**q,'question_en':'x + ('})
q=next(q for q in qs if q['id']=='ns-2')
reject({**q,'accepted_answers':['9','9.001']})
assert len(set(q['id'] for q in qs))==len(qs)
print('Content mutation checks passed')
