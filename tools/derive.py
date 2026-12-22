"""Independent checks using only the rendered English prompt, not generator state."""
import re, math, statistics
from fractions import Fraction as F

def poly(expr,x=0,y=0):
    s=expr.replace(' ','').replace('−','-')
    terms=re.findall(r'[+-]?[^+-]+',s)
    assert ''.join(terms)==s
    v=0
    for t in terms:
        m=re.fullmatch(r'([+-]?)(\d*)(x²|x|y)?',t)
        assert m,t
        sign,n,k=m.groups()
        v+=(-1 if sign=='-' else 1)*int(n or 1)*{None:1,'x²':x*x,'x':x,'y':y}[k]
    return v

def norm(s):
    s=str(s).replace('−','-').replace(' ','').strip('$%°')
    if re.fullmatch(r'-?\d+(?:/\d+|\.\d+)?',s):return F(s)
    if '√' in s:
        a,b=s.split('√')
        return int(a or 1)*math.sqrt(int(b))
    if s.endswith('π'):return int(s[:-1])*math.pi
    return s

FIXED=[
 ('5x − 3 = 2x + 12 бол x хэд вэ?',(12+3)/(5-2)),
 ('Фитнес клубт нэг удаа 40 доллар төлөөд сар бүр 25 доллар нэмж төлнө. m сарын нийт төлбөр C-г доллараар илэрхийлсэн тэгшитгэлийг ол.','C=25m+40'),
 ('Шулуун (1, 2), (4, 11) цэгийг дайрна. y тэнхлэгийг хэд дээр огтлох вэ?',2-(11-2)/(4-1)),
 ('2x + 3y = 12, 4x − 3y = 6 бол y хэд вэ?',(12-2*(12+6)/6)/3),
 ('3(x − 2) > 9 тэнцэтгэл бишийг x-ийн аль утга хангах вэ?',6),
 ('3 аяга гурил тутамд 2 аяга сүү ордог бол 12 аяга гурилд хэдэн аяга сүү хэрэгтэй вэ?',12*2/3),
 ('Ямар тооны 20% нь 14 вэ?',14*100/20),
 ('Таван тооны дундаж 12. Дөрөв нь 10, 14, 9, 15 бол тав дахь тоог ол.',5*12-sum([10,14,9,15])),
 ('3, 8, 1, 9, 4, 6 тоонуудын медианыг ол.',statistics.median([3,8,1,9,4,6])),
 ('Уутанд 4 улаан, 6 цэнхэр бөмбөлөг бий. Санамсаргүй авсан нэг бөмбөлөг цэнхэр байх магадлал хэд вэ?',F(6,10)),
 ('x² − 5x + 6 = 0 тэгшитгэлийн шийдүүдийн нийлбэр хэд вэ?',2+3),
 ('f(x) = 2x² − 3 бол f(−2) хэд вэ?',2*(-2)**2-3),
 ('g(x) = 3x + 1 ба g(a) = 16 бол a хэд вэ?',(16-1)/3),
 ('3 · 2ˣ = 48 бол x хэд вэ?',math.log2(48/3)),
 ('Бүх x-ийн хувьд (x + 3)² = x² + kx + 9 бол k хэд вэ?',(1+3)**2-1-9),
 ('Тэгш өнцөгт гурвалжны катетуудын урт 6 ба 8 бол гипотенузын уртыг ол.',math.hypot(6,8)),
 ('30°, 60°, 90° өнцөгтэй гурвалжны богино катет 5 бол гипотенузын уртыг ол.',5*2),
 ('Дугуйн талбай 49π бол тойргийн уртыг ол.',2*math.sqrt(49)*math.pi),
 ('Кубын эзлэхүүн 64 куб нэгж бол бүтэн гадаргуугийн талбай хэдэн квадрат нэгж вэ?',6*round(64**(1/3))**2),
 ('Тэгш өнцөгтийн урт нь өргөнөөсөө 3 дахин их, периметр нь 48 бол талбай хэд вэ?',3*(48/8)**2),
 ('y = x² ба y = 4 тэгшитгэлийн систем хэдэн бодит шийдтэй вэ?',len([i for i in range(-4,5) if i*i==4])),
 ('Барааны үнэ 250 доллараас 200 доллар болж буурчээ. Хэдэн хувиар буурсан бэ?',(250-200)/250*100)]
def solve(ident,s):
    k=ident.split('-')[1]
    if ident.startswith('tm-'):return FIXED[int(k)-1]
    n=list(map(int,re.findall('[+-]?\\d+',s.replace('− ','-').replace('−','-').replace('°-','° '))))
    if k in ('lin1','lin2'):
        eq=s[3:s.index(',')]
        l,r=eq.split(' = ')
        f=lambda x:poly(l,x)-poly(r,x)
        return eq+' тэгшитгэлийн шийдийг ол.',F(-f(0),f(1)-f(0))
    if k=='slope':
        a,b,c,d=n
        return f'({a}, {b}) ба ({c}, {d}) цэгүүдийг дайрсан шулууны налалтыг ол.',F(d-b,c-a)
    if k=='model':
        a,b=n[:2]
        v=s.split(' for ')[-1].split()[0]
        cases={
         'plumber':(f'Сантехникч дуудлагын хөлсөнд {a} доллар, ажилласан цаг тутамдаа {b} доллар авдаг.',f'{v} цаг ажиллавал'),
         'taxi':(f'Таксинд суухад {a} доллар, явсан километр тутамд {b} доллар төлнө.',f'{v} км явбал'),
         'gym':(f'Фитнес клубийн бүртгэлийн хураамж {a} доллар, сарын төлбөр {b} доллар.',f'{v} сар хичээллэвэл'),
         'bike':(f'Дугуй түрээслэхэд эхлээд {a} доллар төлж, цаг тутамд {b} доллар нэмж төлнө.',f'{v} цаг түрээслэвэл'),
         'printing':(f'Хэвлэх газар захиалга бүрд {a} долларын суурь хураамж авдаг. Нэг зурагт хуудас хэвлэх үнэ {b} доллар.',f'{v} ширхэг зурагт хуудас хэвлүүлбэл'),
         'tutoring':(f'Сургалтын төвд бүртгүүлэхэд {a} доллар төлнө. Нэг удаагийн хичээл {b} долларын үнэтэй.',f'{v} удаа хичээлд суувал')}
        start,condition=next(val for key,val in cases.items() if key in s)
        if len(n)==3:return f'{start} {condition} нийт хэдэн доллар төлөх вэ?',a+b*n[2]
        return f'{start} {condition} нийт хэдэн доллар төлөхийг C гэе. Аль тэгшитгэл C-г зөв илэрхийлэх вэ?',f'C={b}{v}+{a}'
    if k=='sys':
        a,b,_=s.splitlines()
        def row(line):
            p,d=line.split(' = ')
            return poly(p,1,0),poly(p,0,1),int(d.replace('−','-'))
        u,v,w=row(a);h,j,g=row(b)
        x,y=F(w*j-v*g,u*j-v*h),F(u*g-h*w,u*j-v*h)
        ask=s.split('value of ')[1][:-1]
        return f'{a}\n{b}\nЭнэ системийг хангах (x, y) хосын хувьд {ask} илэрхийллийн утгыг ол.',poly(ask,x,y)
    if k=='ineq':
        eq=s.split('inequality ')[1][:-1]
        p,r=eq.split(' > ')
        return f'Дараах тоонуудаас аль нь {eq} тэнцэтгэл бишийн шийд вэ?',lambda x:poly(p,x)>int(r.replace('−','-'))
    if k=='intercept':
        m,x,y=n
        return f'Шулуун ({x}, {y}) цэгийг дайрдаг бөгөөд налалт нь {m}. Энэ шулуун y тэнхлэгийг огтлох цэгийн y координатыг ол.',y-m*x
    if k=='perp':
        eq=s.split('by ')[1].split('.')[0]
        m=F(eq.split(' = ')[1].split('x')[0].strip('()').replace('−','-'))
        t='perpendicular' in s
        return f'ℓ шулууны тэгшитгэл {eq}. Түүнтэй {"перпендикуляр" if t else "параллель"} k шулууны налалтыг ол.',-1/m if t else m
    if k=='feval':
        eq=s.split(' = ')[1].split('.')[0]
        return f'f(x) = {eq} бол f({n[-1]}) хэд вэ?',poly(eq,n[-1])
    if k=='vertex':
        a,b=n
        x=F(-a-b,2)
        eq=s.split('by ')[1].split('.')[0]
        if 'For what' in s:return f'{eq} функц x-ийн ямар утгад хамгийн бага утгаа авах вэ?',x
        return f'{eq} функцийн хамгийн бага утгыг ол.',(x+a)*(x+b)
    if k=='roots':
        eq=s.split('equation ')[1][:-1]
        roots=[x for x in range(-10,11) if poly(eq.split(' =')[0],x)==0]
        assert len(roots)==2
        word,val=('нийлбэрийг',sum(roots)) if 'sum' in s else ('үржвэрийг',math.prod(roots)) if 'product' in s else ('ихийг',max(roots))
        return f'{eq} тэгшитгэлийн хоёр шийдийн {word} ол.',val
    if k=='expeq':
        a,b,c=n
        return s[3:s.index(',')]+' бол x хэд вэ?',math.log(c/a,b)
    if k=='growth':
        a,b=n[:2];down='car' in s;hour='bacteria' in s
        u='цагийн' if hour else 'жилийн'
        if down:start=f'Машины анхны үнэ {a} доллар байв. Үнэ нь жил бүр {b}%-иар буурдаг.';name='машины үнийг';ask='машин хэдэн долларын үнэтэй болох'
        elif hour:start=f'Эхэндээ {a} нян байв. Нянгийн тоо цаг тутам {b}%-иар нэмэгддэг.';name='нянгийн тоог';ask='хэдэн нян байх'
        else:start=f'{a} хүн амтай хотын хүн ам жил бүр {b}%-иар өсдөг.';name='хотын хүн амыг';ask='тус хот хэдэн хүнтэй болох'
        v=F(100-b if down else 100+b,100)
        if len(n)==2:return f'{start} t {u} дараах {name} аль тэгшитгэлээр олох вэ?',f'y={a}({float(v)})ᵗ'
        return f'{start} {n[-1]} {u} дараа {ask} вэ?',a*v**n[-1]
    if k=='expand':
        eq=s.split('equation ')[1].split(' is true')[0]
        z=s[-2];a,b=n[:2]
        if ')²' in eq:b=a
        return f'x ямар ч утга авсан {eq} тэнцэтгэл биелдэг бол {z} хэд вэ?',a*b if z=='c' else a+b
    if k=='comp':
        f,g=s.split('by ')[1].split('.')[0].split(' and ')
        def sub(p,x):return poly(p.split(' = ')[1],x)
        return f'{f} ба {g} бол f(g({n[-1]})) хэд вэ?',sub(f,sub(g,n[-1]))
    if k=='pct':
        a,b=n
        if 'what number' in s:return f'Ямар тооны {b}% нь {a} вэ?',F(a*100,b)
        return f'{b} тооны {a}% нь хэд вэ?',F(a*b,100)
    if k=='pctchg':
        a,b=n
        return f'Барааны үнэ {a} доллараас {b} доллар болжээ. Үнэ хэдэн хувиар {"өссөн" if b>a else "буурсан"} бэ?',F(abs(a-b)*100,a)
    if k=='disc':
        a,b,c=n
        return f'{a} долларын үнэтэй барааг {b}%-иар хямдруулжээ. Хямдарсан үнэд {c}%-ийн татвар нэмнэ. Нийт хэдэн доллар төлөх вэ?',F(a*(100-b)*(100+c),10000)
    if k=='mean':
        a,b,c,*vals=n
        assert len(vals)==a-1==c
        return f'{a} тооны арифметик дундаж {b}. Тэдгээрийн {c} нь {", ".join(map(str,vals))} бол үлдсэн тоог ол.',a*b-sum(vals)
    if k=='median':return f'Дараах тоонуудын медианыг ол.\n{", ".join(map(str,n))}',statistics.median(n)
    if k=='prob':
        colors=dict(zip('red blue green yellow white'.split(),'улаан цэнхэр ногоон шар цагаан'.split()))
        names=re.findall('|'.join(colors),s);neg='not' in s
        num=n[names.index(names[-1])]
        items=', '.join(f'{v} {colors[t]}' for v,t in zip(n,names))
        return f'Уутанд {items} бөмбөлөг байна. Нэгийг нь таамгаар авахад {colors[names[-1]]} {"биш " if neg else ""}байх магадлалыг ол.',F(sum(n)-num if neg else num,sum(n))
    if k=='ratio':
        a,b,c=n
        if 'milk' in s:return f'{b} аяга гурилд {a} аяга сүү орно. {c} аяга гурилд хэдэн аяга сүү орох вэ?',F(a*c,b)
        if 'map' in s:return f'Газрын зураг дээр {a} см-ээр {b} км замыг дүрсэлжээ. Зураг дээрх {c} см зай бодит байдалд хэдэн километр вэ?',F(b*c,a)
        return f'{a} литр цэнхэр будгийг {b} литр цагаан будагтай холино. Ижил өнгө гаргахын тулд {c} литр цэнхэр будагт хэдэн литр цагаан будаг нэмэх вэ?',F(b*c,a)
    if k=='rate':
        if len(n)==2:return f'Галт тэрэг цагт {n[0]} км зам туулдаг. {n[1]} км замыг хэдэн цагт туулах вэ?',F(n[1],n[0])
        a,b,c=n
        return f'Машин {b} цагт {a} км зам туулжээ. Энэ хурдаараа {c} цаг явбал хэдэн километр зам туулах вэ?',F(a*c,b)
    if k=='pyth':
        a,b=n
        if 'legs' in s:return f'Тэгш өнцөгт гурвалжны катетуудын урт {a} ба {b}. Гипотенузын уртыг ол.',math.hypot(a,b)
        return f'Тэгш өнцөгт гурвалжны гипотенуз {a}, нэг катет {b} бол нөгөө катетын уртыг ол.',math.sqrt(a*a-b*b)
    if k=='special':
        if '30°' in s:
            a=n[4];h='hypotenuse' in s
            return f'30°, 60°, 90° өнцөгтэй гурвалжны 30° өнцгийн эсрэг тал {a}. {"Гипотенузын" if h else "60° өнцгийн эсрэг талын"} уртыг ол.',a*(2 if h else math.sqrt(3))
        a=n[0];h='legs' in s
        return 'Адил хажуут тэгш өнцөгт гурвалжны '+(f'катет {a} бол гипотенуз хэд вэ?' if h else f'гипотенуз {a}√2 бол катет тус бүр хэд вэ?'),a*math.sqrt(2) if h else a
    if k=='circle':
        if 'area' in s:return f'Дугуйн талбай {n[0]}π бол тойргийн уртыг ол.',2*math.pi*math.sqrt(n[0])
        eq=s.split('circle is ')[1].split('.')[0] if 'circle is ' in s else s.split('equation ')[-1].rstrip('.?')
        if 'center' in s:return f'{eq} тойргийн төвийн координатыг ол.',f'({-n[0]},{-n[1]})'
        return f'{eq} тойргийн радиусыг ол.',math.sqrt(n[2]) if '(' in eq else math.hypot(*n[:2])/2
    if k=='rect':
        a,b=n
        return f'Тэгш өнцөгтийн урт нь өргөнөөсөө {a} дахин их. Периметр нь {b} бол талбайг ол.',a*F(b,2*(a+1))**2
    if k=='angle':
        a=n[0]
        if len(n)==2:return f'Гурвалжны хоёр өнцөг {a}°, {n[1]}° бол гурав дахь өнцөг хэдэн градус вэ?',180-sum(n)
        if 'isosceles' in s:return f'Адил хажуут гурвалжны оройн өнцөг {a}° бол суурийн өнцөг тус бүр хэдэн градус вэ?',F(180-a,2)
        return f'Параллель хоёр шулууныг гурав дахь шулуун огтлоход үүссэн нэг өнцөг {a}°. Түүнтэй нийлээд 180° болох өнцгийг ол.',180-a
    if k=='volume':
        if 'box' in s:return f'Тэгш өнцөгт параллелепипед хэлбэртэй хайрцгийн урт {n[0]} см, өргөн {n[1]} см, өндөр {n[2]} см. Эзлэхүүн нь хэдэн см³ вэ?',math.prod(n)
        if 'cube' in s:return f'Кубын эзлэхүүн {n[0]} куб нэгж бол бүтэн гадаргуугийн талбай хэдэн квадрат нэгж вэ?',6*round(n[0]**(1/3))**2
        return f'Суурийн радиус {n[0]}, өндөр {n[1]} байх шулуун дугуй цилиндрийн эзлэхүүнийг ол.',math.pi*n[0]**2*n[1]
    raise ValueError(ident)

def match(expected,val):
    x=norm(val)
    if callable(expected):return expected(x)
    if isinstance(x,str) or isinstance(expected,str):return x==expected
    return math.isclose(x,expected,rel_tol=1e-11,abs_tol=1e-11)
