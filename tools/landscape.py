"""Generate the hand-drawn hero and small repeatable details as one scalable SVG."""
from random import Random
r=Random(92)
def paint():
    shapes=[]
    def add(s):shapes.append(s)
    add('''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1040 620" fill="none">
<defs>
<radialGradient id="sky" cx=".63" cy=".62" r=".66"><stop stop-color="#19989e"/><stop offset=".52" stop-color="#114362"/><stop offset="1" stop-color="#081b32"/></radialGradient>
<radialGradient id="halo"><stop stop-color="#7cfff4" stop-opacity=".35"/><stop offset="1" stop-color="#36cbdc" stop-opacity="0"/></radialGradient>
<linearGradient id="ice" x2=".32" y2="1"><stop stop-color="#ebfffd"/><stop offset=".4" stop-color="#7ee4e5"/><stop offset="1" stop-color="#16809b"/></linearGradient>
<linearGradient id="lit" x2=".25" y2="1"><stop stop-color="#40bed0"/><stop offset=".75" stop-color="#136386"/><stop offset="1" stop-color="#124664"/></linearGradient>
<linearGradient id="shade" x2=".4" y2="1"><stop stop-color="#12436a"/><stop offset="1" stop-color="#09213e"/></linearGradient>
<linearGradient id="land" x2="0" y2="1"><stop stop-color="#11506a"/><stop offset="1" stop-color="#081b32"/></linearGradient>
<linearGradient id="tent" x2="1" y2=".2"><stop stop-color="#e9fff9"/><stop offset=".65" stop-color="#b0d8e5"/><stop offset="1" stop-color="#4885a1"/></linearGradient>
<radialGradient id="light"><stop stop-color="#ffb65b" stop-opacity=".45"/><stop offset="1" stop-color="#ffb65b" stop-opacity="0"/></radialGradient>
<path id="tree" d="M0 0l-4-2 1-1-15 2 6-7-12 2 13-13-10 3 10-14-5 3 8-14-5 3 9-18-4 3 8-27 8 27-4-3 9 18-5-3 8 14-5-3 10 14-10-3 13 13-12-2 6 7-15-2 1 1Z"/>
<path id="star" d="M0-6Q0 0 5 0Q0 0 0 6Q0 0-5 0Q0 0 0-6" fill="#d9ffff"/>
</defs>
<path fill="url(#sky)" d="M0 0H1040V620H0z"/>
<circle cx="760" cy="156" r="170" fill="url(#halo)"/>
<circle cx="760" cy="156" r="65" fill="#affff3" opacity=".04"/><circle cx="760" cy="156" r="53" fill="#affff3" opacity=".08"/><circle cx="760" cy="156" r="43" fill="#a3f5ed"/>''')
    for i in range(130):
        x,y=r.randrange(90,1040),r.randrange(20,380)
        if (x-760)**2+(y-156)**2<44**2:continue
        add(f'<circle cx="{x}" cy="{y}" r="{r.choice([.6,.8,1,1.5])}" fill="#d9ffff" opacity=".{r.randint(2,8)}"/>')
    for x,y in [(312,101),(469,163),(662,69),(944,169),(203,244),(357,245),(857,111),(843,269),(534,61)]:add(f'<use href="#star" x="{x}" y="{y}"/>')
    add('''<g stroke="#8dd3e6" opacity=".2"><path d="M240 70h210m-196 46h187m-168 46h162m-135 46h128M270 52v140m46-143v175m46-160v118m46-113v107" opacity=".33"/><path d="M806 80v175m-74-41h265m-105-121v163m-43-130v172m86-208v125m-164-44h255m-209-43h179" opacity=".35"/></g>
<g fill="#73cfdb" opacity=".21"><path d="M56 294h340l-66-5-34-4-18-5-41-1-76 6zM559 196h362l-54-4-42-1-67-4-42 2-35-6-42 5zM872 232h259l-80-12-54 7-37-3zM254 216h142l-24-2-26-5-25 3z"/></g>
<path fill="#1b6481" d="M0 419l160-68 45-30 25 5 65-46 26 18 35 13 58 60 326-68 20-27 18 6 18-27 13 3 35-33 71 72 50-33 75 21v214H0z"/>
<path fill="#358ea2" d="M144 387l151-107-15 24-22 14 3 5-51 25zM760 276l18 6 18-27 13 3 35-33-21 39-12 4-7 21-11-14-38 34z"/>
<path fill="#123c60" d="M0 385l126-14 53-17 28 10 54-22 17 6 97-80 23 27 35 12 16 35 280 50 155-85 36-24 13 3 55-68 52 52v249H0z"/>
<path fill="url(#lit)" d="M113 455l151-94 18-3 45-37 15-2 32-51 15 14 25 28 30 14 86-92 19-19 13-24 30-22 16-27 17 18 15 7 48 69 22 12 25 31 28 7 75 72 84 30 28 76z"/>
<path fill="url(#ice)" d="M156 458l93-80 33-20 45-37 15-2 32-51-5 27-14 20-3 16-10-6-21 16-12 22-28 6-74 72z"/>
<path fill="#1b5271" d="M374 268l15 14 25 28 30 14-41 57-64 39 30-73 12-8-14-9 8-9-9-13z"/>
<path fill="url(#lit)" d="M174 492l138-93 24-7 40-37 20-6 51-56 29-12 33-45 23-6 20-17 11-23 27-22 18-28 30 42 24 85-93 154-68 58z"/>
<path fill="url(#shade)" d="M608 140l17 18 15 7 48 69 22 12 25 31 28 7 75 72 84 30 85 87H581l23-72-52-21 37-53-9-47 22-39-12-20 18-46z"/>
<path fill="url(#ice)" d="M608 140l-18 28-27 22-11 23-20 17-23 6-33 45-29 12-51 56-20 6-40 37 55-29 39-12 30-33 16-7 16-19 14 6 17-16 5 3 16-27 17-2 20-21 9-1 5-19 10-16-4-13 10-16z"/>
<path fill="#f0fffc" d="M608 140l-18 28-27 22-11 23-20 17 26-11 10-18 17-9-5-2 17-16z"/>
<path fill="#a5ebe7" d="M608 140l17 18 15 7 48 69 22 12 25 31-31-20-16-6-21-27-7-3-23-37-13-14-9 2z"/>
<path fill="#338eac" d="M608 140l7 32 12 17 12 35 28 42-17-39-11-40-17-22zM635 236l19 42 66 68-34-56-17-11zM687 241l33 42 20 8 49 42-33-40-19-9-21-23z"/>
<path fill="#0a3055" d="M587 228l-18 55-22 36 21-14 7-14-11 46-22 42 54-55-10-20 21-62-6-15 1-22zM530 299l-33 48-37 19-66 58 91-51 13-5zM483 315l-23 28-25 10-67 56 21-26 37-29z"/>
<path fill="#5ab8c9" d="M587 230l-31 38-25 17-17 31 23-19 9-20 9-1zM529 242l-21 9-27 37 31-32zM379 360l-47 51 32-24z"/>
<path fill="#12618a" d="M765 388l82-44 23-26 23-9 28-36 10-1 50-62 59 35v239z"/>
<path fill="#599cba" d="M810 372l37-28 23-26 23-9 28-36 10-1 50-62-23 53-19 7-14 32-4-11-33 39-9-2z"/>
<path fill="#0c3355" d="M981 210l59 35v180l-136-56 71-77-8-10 16-35z"/>
<path fill="#0c4967" d="M0 423l140-57 91 16 96 45 56 6 58-8 56-18 80-36 64-4 39-16 35-1 56 23 64-4 85-23 120-36v245H0z"/>
<path fill="#103657" d="M0 434l190-34 36-6 85 19 85 37 65 11 151-13 141-32 95-26 90-50 102-25v240H0z"/>
<path d="M608 142V81" stroke="#d1fbf3" stroke-width="3"/><circle cx="608" cy="80" r="3" fill="#ffe69f"/><path fill="#ffbb51" d="M610 82c20-8 32 12 60 3-17 24-39 7-60 21z"/><path fill="#f58b40" d="M610 105q14-9 34-7l-34 11z"/>
<path d="M227 488C289 401 445 463 483 392S352 407 444 339S624 319 571 274S589 206 608 141" stroke="#affeeb" stroke-width="2.7" stroke-linecap="round" stroke-dasharray="5 8"/>
''')
    for x,y in [(484,390),(444,339),(571,274)]:
        add(f'<circle cx="{x}" cy="{y}" r="16" fill="#55f5de" opacity=".19"/><circle cx="{x}" cy="{y}" r="7" fill="#0bc7b2" stroke="#d5fffa" stroke-width="3"/>')
    for i,(color,ys) in enumerate([('#0c2e4a',[410,385,402,431,455,458,440,432,400,371,340]),('#0a243d',[423,432,441,472,490,500,491,458,449,415,375])]):
        points=[]
        for j in range(118):
            x=j*9;a=min(x//105,9);y=ys[a]+int((x%105)*(ys[a+1]-ys[a])/105)
            points.append(f'{x},{y}')
            if x<390 or x>710:add(f'<use href="#tree" fill="{color}" transform="translate({x},{y+6})scale({r.randint(9,29+i*25)/100})"/>')
        add(f'<polygon fill="{color}" points="0,620 {" ".join(points)} 1060,620"/>')
    add('''<path fill="url(#land)" d="M0 519Q214 448 425 492T809 472Q895 438 1040 431V620H0z"/>
<path fill="#0b2844" d="M520 508q143-27 271-27t249-35v163H0v-58z"/>
<path d="M730 489q47 8 2 19t37 17q124 12 76 42l-53 42H570l173-45q105-34-34-42-39-6 11-15t5-18" fill="#17435a"/>
<g transform="translate(724 463)">
<ellipse cy="28" rx="84" ry="6" fill="#0b2037"/>
<path d="M-63 0q18-22 52-28v-3h23v3q37 8 51 28v26Q0 37-63 26Z" fill="url(#tent)"/>
<path d="M-65 0Q0 8 65 0M-63 16Q0 26 63 16M-63 25Q0 35 63 25" stroke="#285678" stroke-width="3"/>
<path d="M-9-30l-36 32m53-32L46 2M-10-25l-5 30m18-33L13 3" stroke="#37708e" opacity=".6"/>
<path fill="#122e4a" d="M-24 3h23v28h-23z"/><path fill="#ffc46b" d="M-21 6h17v24h-17z"/><circle cx="-13" cy="21" r="42" fill="url(#light)"/>
<path stroke="#356677" stroke-width="5" d="M8-31v-12"/><path stroke="#a4d7e6" opacity=".37" stroke-width="3" stroke-linecap="round" d="M8-50c-10-17 25-13 15-31"/>
</g>
<path fill="#081b32" d="M0 465q139-34 228 5c200 88 308 13 491 80q132 31 321-91v161H0z"/>''')
    for x,y,z in [(170,470,1),(254,492,.71),(277,500,1.4),(322,510,.94),(368,508,.47),(415,523,.56),(837,540,.62),(860,542,.87),(928,528,1.65),(969,514,1.1),(1012,495,2.1),(884,534,.53)]:
        add(f'<use href="#tree" fill="#081b32" transform="translate({x},{y})scale({z})"/>')
    return ''.join(shapes)+'</svg>'
