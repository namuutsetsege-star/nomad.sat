'use strict'
const modal=$('#modal')
function pop(title,body){
 modal.innerHTML=`<div class="between"><h2 id="modalTitle">${esc(title)}</h2>${B('dismiss',I('close'),'square','aria-label="Хаах"')}</div>${body}`
 if(!modal.open)modal.showModal()
}
function settings(k){
 const date=k==='date'
 pop(date?'Шалгалтын өдөр':'Долоо хоногийн зорилго',`<form id="setting" data-key="${date?'target':'goal'}"><p>${date?'Шалгалт хүртэл хэд хоног үлдсэнийг эндээс харна.':'Долоо хоногт хэдэн асуулт дээр ажиллах вэ? Давтсан оролдлого бүрийг тооцно.'}</p><input aria-label="${date?'Огноо':'Асуултын тоо'}" ${date?'type="date" min="'+localDay()+'" value="'+esc(S.target)+'"':'type="number" min="1" max="1000" required value="'+(S.goal||35)+'"'}><div class="row"><button class="btn primary">Хадгалах</button>${date?B('removeDate','Огноог арилгах'):''}</div></form>`)
}
modal.addEventListener('submit',e=>{
 e.preventDefault()
 if(e.target.id==='setting'){
  const k=e.target.dataset.key,t=e.target.querySelector('input')
  S[k]=k==='goal'?+t.value:t.value
  save();modal.close();shell(view);if(view==='home')main.innerHTML=home();if(view==='dashboard')main.innerHTML=dashboard()
 }
})
modal.addEventListener('click',e=>{if(e.target.closest('a')||e.target===modal)modal.close()})
function searchUI(){
 pop('Хайх',`<input type="search" id="lookup" placeholder="Бодлого, хичээл, үг хайх…" aria-label="Хайх"><div class="hits"></div>`)
 const t=$('#lookup');t.focus()
 async function find(){
  const s=t.value.toLowerCase().trim()
  const hit=(t,l,sub='')=>`<a href="#${esc(l)}"><b>${esc(t)}</b><small>${esc(sub)}</small></a>`
  let found=Object.entries(D.ui.nav).filter(([k,v])=>!['run','results'].includes(k)&&v.toLowerCase().includes(s)).map(([k,v])=>hit(v,k)).slice(0,s?4:8)
  if(s){
   try{await questionData()}catch{return notify(msg.network)}
   if(s!==t.value.toLowerCase().trim()||!modal.open||!$('.hits'))return
   const match=t=>String(t).toLowerCase().includes(s)
   found.push(...D.lessons.filter(v=>match(v.title)).slice(0,3).map(v=>hit(v.title,(v.skill==='rw'?'reading/':'math/')+v.id,'Хичээл')))
   found.push(...D.academy.map((v,i)=>match(v[0])?hit(v[0],'academy/'+(i+1),'Desmos'):null).filter(Boolean).slice(0,2))
   found.push(...[...D.terms,...D.english].filter(v=>match(v.slice(0,2))).slice(0,3).map(v=>hit(v[0],'dictionary/'+encodeURIComponent(v[0]),v[1])))
   found.push(...bank.filter(q=>match([q.id,q.question_en,q.passage,q.question_mn,skillName(q.skill)])).slice(0,5).map(q=>hit((q.passage||q.question_en).slice(0,85),'bank/all/all/all/'+q.id,q.id+' · '+skillName(q.skill))))
  }
  $('.hits').innerHTML=found.join('')||'<p>Ийм үг олдсонгүй. Өөр үгээр хайгаарай.</p>'
 }
 t.oninput=find;t.onkeydown=e=>{if(e.key==='Enter')$('.hits a')?.click()};find()
}
function drillButtons(){
 return `<div class="drillList">${[['diag','target','Түвшнээ шалгах','12 бодлого · 18 минут'],['rush','bolt','Хурдны сорил','10 бодлого · 5 минут'],['hard','academy','Хүнд бодлогууд','5 бодлого · Цаггүй']].map(([a,ic,t,p])=>`<button data-act="drill:${a}">${I(ic)}<span>${t}<small>${p}</small></span></button>`).join('')}</div>`
}
function mockLibrary(){
 return heading('Жишиг шалгалт','Долоон бүтэн шалгалт, математикийн дөрвөн шалгалтаас сонгоорой. Хувилбар хооронд асуулт давтагдахгүй.')+`
 <div class="panel examIntro"><h2>Бүтэн шалгалт</h2><p>Унших, бичих хэсэгт 54 асуулт, математикийн хэсэгт 44 бодлого байна. Хоёр хэсгийн хооронд 10 минутын завсарлагатай.</p>
 <div class="row">${badge('98 асуулт')}${badge('2 цаг 14 минут + завсарлага')}</div>
 <p>Хувилбар бүр тогтсон асуулттай. Өмнө нь сангаас бодсон асуулт тань таарч болно. Дүнгээс хэдэн асуултад зөв хариулснаа харна.</p>
 ${select('mult','Хугацаа',{1:'Ердийн','1.5':'Нэмэлт 50%'},1)}</div>
 <div class="tabs mockTabs" role="group" aria-label="Шалгалтын төрөл">${['Бүгд · 11','Бүтэн · 7','Математик · 4'].map((t,i)=>`<button data-act="paperTab:${i}" aria-pressed="${i===0}">${t}</button>`).join('')}</div>
 <div class="mockGrid">${D.forms.map((form,i)=>{
 const full=i<7,idx=S.history.findIndex(x=>x.paper===i),t=S.history[idx]
 const prior=form.flatMap(m=>m.ids).filter(id=>S.records[id]).length
 return `<section class="panel mock"><div class="between">${badge(full?'Бүтэн шалгалт':'Математик')}${I(full?'paper':'formula')}</div><h3>Хувилбар ${String(full?i+1:i-6).padStart(2,'0')}</h3><small>${full?'98 асуулт · 134 мин':'44 бодлого · 70 мин'}</small><p>${t?'Сүүлийн дүн · '+t.items.filter(it=>it.ok).length+' / '+t.items.length:prior?'Өмнө нь бодсон · '+prior:'Эхлээгүй'}</p><div class="row">${B('paper:'+i,(t?'Дахин өгөх':'Эхлэх')+I('arrow'),'small primary')}${t?A('results/'+idx,'Дүн','small'):''}</div></section>`
 }).join('')}</div><h2>Өөрөө сорил бэлдэх</h2><div class="panel"><p>Бодлогын сангаас сонгосон тул дээрх шалгалтуудтай асуулт давхцаж болно.</p>
 ${select('paper','Хэсэг',{math:'Математик · 22 бодлого · 35 минут',double:'Математик · 2 × 22 бодлого · 70 минут',rw:'Унших, бичих · 24 асуулт · 28 минут',both:'Унших, бичих + Математик · 46 асуулт'},'math')}
 ${B('exam','Сорил эхлэх '+I('arrow'),'primary')}</div>`
}
function startPaper(i,mult){
 const modules=D.forms[i].map((m,j)=>({...m,label:(i<7&&j<2?'Унших, бичих':'Математик')+' · '+(j%2+1)+'-р модуль',duration:mult*(m.ids.length===27?32:35)*60000}))
 start(modules[0].ids,'exam',modules,{paper:i,title:(i<7?'Бүтэн шалгалт ':'Математик ')+(i<7?i+1:i-6)})
}
function moduleBreak(){
 const r=S.run
 return `<article class="panel break"><h1>${r.breakEnd?'Завсарлага':'Модуль дууслаа'}</h1>${r.breakEnd?'<p>Дараагийн хэсэг эхлэхэд</p><h2 id="pauseTime"></h2>':'<p>Өмнөх модульд буцаж орох боломжгүй. Бэлэн болмогцоо үргэлжлүүлээрэй.</p>'}<h3>${esc(moduleNow().label||'Дараагийн хэсэг')}</h3><p>${moduleNow().ids.length} асуулт · ${moduleNow().duration/60000} минут</p>${B('continue',r.breakEnd?'Завсарлагаа дуусгах':'Үргэлжлүүлэх','primary')}</article>`
}
function resumeModule(auto=false){
 const r=S.run
 if(!r?.break)return
 const begin=auto?r.breakEnd:Date.now()
 delete r.breakEnd;r.break=false;moduleNow().end=begin+moduleNow().duration;save();drawRun()
}
function byType(m,id){
 const q=byId[id]
 return m.spr?.includes(id)?{...q,choices:[]}:q
}
function studyReport(t){
 if(!t)return ''
 const stats={}
 for(const x of t.items){
  const q=byId[x.id];if(!q)continue
  const k=q.domain===4?skillName(q.skill):D.ui.domains[q.domain]
  const s=stats[k]??={n:0,c:0,unanswered:0,ms:0,skill:q.skill,d:q.domain}
  s.n++;s.c+=+x.ok;s.ms+=x.ms||0;s.unanswered+=+(x.v==null)
  if(!x.ok)s.skill=q.skill
 }
 const list=Object.entries(stats).sort((a,b)=>a[1].c/a[1].n-b[1].c/b[1].n)
 if(!list.length)return ''
 const weak=list[0][1]
 return `<section class="panel breakdown"><h2>${esc(t.title||'Сэдвээр нь харъя')}</h2>
 ${t.modules?.map(m=>`<p>${esc(m.label)} · ${m.c}/${m.n} · ${fmt(Math.round(m.ms/1000))}</p>`).join('')||''}
 ${list.map(([k,v])=>`<div class="breakdownRow"><div>${esc(k)}<small>${v.unanswered?'Хариулаагүй · '+v.unanswered:''}</small></div><progress aria-label="${esc(k)}" value="${v.c}" max="${v.n}"></progress><b>${v.c} / ${v.n}</b></div>`).join('')}
 ${weak.c<weak.n?`<p>Дараа нь «${esc(skillName(weak.skill))}» сэдвээр давтаарай.</p>${A('practice/'+weak.d+'/'+encodeURIComponent(weak.skill),'Ижил сэдвээр дасгал хийх','small')+B('repeatMissed','Алдсан асуултаа давтах','small')}`:''}</section>`
}
function noteBox(q){
 return `<label class="notes">Миний тэмдэглэл<textarea data-note="${q.id}" maxlength="750" placeholder="Дараа нь юуг анхаарах вэ?">${esc(S.notes?.[q.id]||'')}</textarea></label>`
}
function journal(){
 const missed=bank.filter(q=>S.records[q.id]?.n>S.records[q.id]?.c||S.notes?.[q.id]).sort((a,b)=>S.records[b.id]?.t-S.records[a.id]?.t)
 const due=missed.filter(q=>S.records[q.id]?.due&&S.records[q.id]?.due<=Date.now())
 return heading('Алдааны дэвтэр','Алдаагаа засаад 1, 3, 7 хоногийн дараа дахин бодоорой.',A('bank/all/all/star',I('bookmark')+' Хадгалсан асуулт','small'))+
 (missed.length?`<div class="row">${B('recommend',due.length?'Өнөөдөр давтах · '+due.length:'Давтах дасгал','primary')}${A('bank/all/all/wrong','Сүүлд алдсан')}</div>`+missed.map(q=>{
 const r=S.records[q.id]
 return `<details class="card"><summary>${esc(skillName(q.skill))} · ${q.id} ${r?.due?' · '+new Date(r.due).toLocaleDateString('mn-MN'):''}</summary>
 ${promptHtml(q)}<p>${esc(D.ui.reasons[S.reasons[q.id]])}</p>${noteBox(q)}${B('open:'+q.id,'Дахин бодох','primary small')}${A('practice/'+q.domain+'/'+encodeURIComponent(q.skill),'Ижил сэдвээр давтах','small')}</details>`
 }).join(''):'<section class="panel"><h2>Одоогоор давтах асуулт алга</h2><p>Алдсан асуулт, бичсэн тэмдэглэлээ эндээс олно.</p>'+A('practice','Дасгал хийх','primary')+'</section>')
}
const deckRows=k=>k==='reading'?D.english:k==='marked'?[...D.terms,...D.english].filter(v=>S.words?.[v[0]]==='review'):D.terms
let deck='math',flash=0,flipped=false,matchSet
function cards(){
 const rows=deckRows(deck)
 flash=Math.min(flash,Math.max(0,rows.length-1))
 const term=rows[flash],known=rows.filter(t=>S.words?.[t[0]]==='known').length
 return heading('Үгийн карт','Утгыг нь санаад картаа эргүүлж шалгаарай.',A('dictionary',I('book')+' Толь бичиг','small'))+
 `<div class="tabs">${[['math','Математик'],['reading','Англи хэл'],['marked','Давтах']].map(([k,v])=>`<button data-act="deck:${k}" aria-pressed="${k===deck}">${v} · ${deckRows(k).length}</button>`).join('')}</div>`+
 (!term?'<p>«Давтъя» гэж тэмдэглэсэн үгс энд гарна.</p>':`<article class="flash"><div class="between"><b>${flash+1} / ${rows.length}</b><small>Мэддэг үг · ${known}</small></div>
 <button class="panel flip" data-act="flip"><span lang="en">${esc(term[0])}</span>
 ${flipped?`<strong>${esc(term[1])}</strong><p>${esc(term[2])}</p><code>${esc(term[3])}</code>`:''}
 <small>${I('reset')} Картаа эргүүлэх</small></button>
 <div class="between">${B('move:-1',I('back'),'square','aria-label="Өмнөх"')}${B('word:review','Давтъя','')}${B('word:known','Мэднэ '+I('check'),'primary')}${B('move:1',I('arrow'),'square','aria-label="Дараах"')}</div>
 ${rows.length>1?B('match','Үг, утгыг тааруулах','matchBtn'):''}</article>`)
}
function matchGame(){
 const rows=deckRows(deck).slice().sort(()=>Math.random()-.5).slice(0,5)
 matchSet={first:null,done:0,total:rows.length}
 const col=i=>rows.map((v,k)=>B('pair:'+i+':'+k,esc(v[i]))).sort(()=>Math.random()-.5).join('')
 pop('Үг, утгыг тааруулах',`<p id="pairMsg" role="status">Англи үгээ сонгоод монгол утгыг нь олоорой.</p><div class="pair"><div>${col(0)}</div><div>${col(1)}</div></div>`)
}
function choosePair(btn,i,j){
 if(i==='0'){
  matchSet.first?.classList.remove('active');matchSet.first=btn;btn.classList.add('active')
 }else if(matchSet.first){
  if(matchSet.first.dataset.act.endsWith(':'+j)){
   matchSet.first.disabled=btn.disabled=true;matchSet.first.classList.remove('active')
   matchSet.first=null;matchSet.done++
   $('#pairMsg').textContent=matchSet.done===matchSet.total?'Бүх үгээ зөв таарууллаа!':'Зөв! '+matchSet.done+' / '+matchSet.total
  }else $('#pairMsg').textContent='Өөр утга сонгоод үзээрэй.'
 }
}
function formulaSheet(){
 return heading('Томьёоны сан','Хэрэгтэй томьёогоо хайж, жишээн дээр шалгаарай.',calcBtn())+`<label>Хайх<input id="formulaSearch" type="search" placeholder="Налалт, тойрог, sine…"></label><div class="formulaGrid">${D.formulas.map(([t,f,v,search])=>`<section class="panel formulaItem" data-search="${esc(search)}"><h3>${esc(t)}</h3><code>${esc(f)}</code><p>${esc(v)}</p></section>`).join('')}</div><p id="emptyFormula" hidden>Ийм томьёо олдсонгүй.</p>`
}
async function studyAction(a,k,j,btn){
 if(a==='collapse')document.body.classList.toggle('collapsed')
 else if(a==='theme'){S.dark=!S.dark;save();shell(view)}
 else if(a==='dismiss')modal.close()
 else if(a==='removeDate'){S.target=null;save();modal.close();shell(view)}
 else if(a==='search')searchUI()
 else if(a==='date'||a==='goal')settings(a)
 else if(a==='tab'){topicTab=+k;$('#subjectList').innerHTML=topics()}
 else if(a==='deck'){deck=k;flash=0;flipped=false;main.innerHTML=cards()}
 else if(a==='flip'){flipped=!flipped;main.innerHTML=cards();$('.flip').focus({preventScroll:true})}
 else if(a==='move'||a==='word'){
  const rows=deckRows(deck)
  if(!rows.length)return
  if(a==='word'){S.words??={};S.words[rows[flash][0]]=k;save()}
  const n=deckRows(deck).length||1
  flash=(flash+n+(a==='move'?+k:n===rows.length?1:0))%n
  flipped=false;main.innerHTML=cards()
 }
 else if(a==='match')matchGame()
 else if(a==='pair')choosePair(btn,k,j)
 else if(a==='repeatMissed'){
   const items=S.history[+location.hash.split('/')[1]]?.items||[]
   start(items.filter(x=>!x.ok&&byId[x.id]).map(x=>x.id))
 }
 else if(a==='paperTab'){
   document.querySelectorAll('.mockTabs button').forEach(b=>b.setAttribute('aria-pressed',String(b===btn)))
   document.querySelectorAll('.mock').forEach((el,i)=>el.hidden=k==='1'?i>=7:k==='2'?i<7:false)
 }
 else if(a==='paper'){
  const t=+k<7?'Бүтэн шалгалт':'Математик',mult=+$('#mult').value
  pop(t+' · Хувилбар '+(+k<7?+k+1:+k-6),`<p>${+k<7?'Унших, бичих хоёр модуль тус бүр '+32*mult+' минут үргэлжилнэ. Дараа нь 10 минут амарна. ':''}Математикийн хоёр модуль тус бүр ${35*mult} минут үргэлжилнэ.</p><p>Модуль дууссаны дараа хариултаа өөрчлөх боломжгүй. Хуудсаа хаасан ч цаг зогсохгүй. Шалгалтаа дуусгаад бодолт, тайлбараа үзээрэй. Дүн нь албан ёсны SAT оноо биш.</p>${B('sit:'+k+':'+mult,'Шалгалт эхлэх','primary')}`)
 }
 else if(a==='sit'){
  modal.close()
  try{await questionData()}catch{return notify(msg.network)}
  startPaper(+k,+j)
 }
 else if(a==='drill'){
  try{await questionData()}catch{return notify(msg.network)}
  const math=bank.filter(q=>q.domain<4)
  if(k==='hard')return start(Core.select(math.filter(q=>q.difficulty===3),S.records,5),'solo',null,{title:'Хүнд бодлогууд'})
  const ids=k==='diag'?[0,1,2,3].flatMap(d=>{
   const group=math.filter(q=>q.domain===d)
   const picked=[1,2,3].flatMap(n=>Core.select(group.filter(q=>q.difficulty===n),S.records,1))
   return [...picked,...Core.select(group.filter(q=>!picked.includes(q.id)),S.records,3-picked.length)]
  }):Core.select(math.filter(q=>q.difficulty===1),S.records,10)
  const title=k==='diag'?'Түвшин тогтоох сорил':'Хурдны сорил'
  start(ids,'exam',[{ids,duration:(k==='diag'?18:5)*60000,label:title}],{title,drill:k})
 }
 else if(a==='abandon'){
   if(confirm('Шалгалтаа зогсоох уу? Дуусаагүй шалгалтын хариултыг ахицад тооцохгүй.')){
    track();closeCalc();S.run=null;save();nav('test')
   }
 }
 else if(a==='strike'){
   const m=moduleNow(),q=question()
   if(m.checked[q.id])return
   m.eliminated??={};const gone=m.eliminated[q.id]??={}
   gone[k]=!gone[k]
   if(gone[k]&&m.ans[q.id]===q.choices[k])delete m.ans[q.id]
   save();drawRun(false)
   document.querySelector('[data-act="strike:'+k+'"]')?.focus({preventScroll:true})
 }
 else if(a==='highlight'){
  const sr=window.getSelection(),el=$('.question')
  if(sr.rangeCount&&el.contains(sr.anchorNode)&&el.contains(sr.focusNode)&&sr.toString().trim()){
    const r=sr.getRangeAt(0)
    const before=document.createRange()
    before.selectNodeContents(el);before.setEnd(r.startContainer,r.startOffset)
    const from=before.toString().length,to=from+r.toString().length
    const m=moduleNow();m.lights??={};(m.lights[question().id]??=[]).push([from,to])
    sr.removeAllRanges();save();drawRun(false)
  }else notify('Асуултын онцлох хэсгийг эхлээд сонгоорой.')
 }
 else if(a==='clearLights'){
  const m=moduleNow();if(m.lights)delete m.lights[question().id]
  save();drawRun(false)
 }
}
function highlightText(){
 const root=$('.question')
 if(!root)return
 const highlights=moduleNow().lights?.[question().id]||[]
 if(!highlights.length)return
 const tw=document.createTreeWalker(root,NodeFilter.SHOW_TEXT),nodes=[]
 while(tw.nextNode())nodes.push(tw.currentNode)
 let start=0
 for(const t of nodes){
  const fragment=document.createDocumentFragment()
  let mark=false,txt=''
  const add=()=>{
   if(!txt)return
   if(mark){const span=document.createElement('mark');span.textContent=txt;fragment.append(span)}
   else fragment.append(txt)
   txt=''
  }
  for(let i=0;i<t.length;i++){
    const next=highlights.some(([a,b])=>start+i>=a&&start+i<b)
    if(next!==mark){add();mark=next}
    txt+=t.data[i]
  }
  add();start+=t.length;t.replaceWith(fragment)
 }
}
function choices(q,m,v,graded){
 return q.choices.map((o,i)=>{
  const crossed=!graded&&m.eliminated?.[q.id]?.[i]
  return `<div class="choiceLine"><label class="option ${crossed?'crossed':''} ${graded?(o===q.correct_answer?'yes':o===v?'no':''):''}"><input type="radio" name="choice" value="${i}" ${o===v?'checked':''} ${graded||crossed?'disabled':''}><span>${'ABCD'[i]}</span><span lang="en" class="en">${esc(o)}</span></label>${graded?'':B('strike:'+i,I(crossed?'reset':'cross'),'square',`title="${crossed?'Сэргээх':'Хасах'}" aria-label="${'ABCD'[i]} сонголтыг ${crossed?'сэргээх':'хасах'}" aria-pressed="${!!crossed}"`)}</div>`
 }).join('')
}
function recentPanel(){
 const level=[1,2,3].map(d=>{
  const records=Object.entries(S.records).filter(([id])=>byId[id]?.difficulty===d).map(([,r])=>r)
  const count=records.reduce((a,r)=>a+(r.timed||0),0),ms=records.reduce((a,r)=>a+(r.ms||0),0)
  return `<div class="between"><span>${D.ui.levels[d]}</span><b>${count?fmt(Math.round(ms/count/1000)):'—'}</b></div>`
 }).join('')
 return `<div class="homeGrid">${weekly()}<section class="panel speed"><h2>Нэг асуултад зарцуулсан хугацаа</h2>${level}</section></div>`
}
function answerActivity(q,ok,ms){
 const d=localDay()
 S.activity??={}
 const day=S.activity[d]??={n:0,c:0,ms:0}
 day.n++;day.c+=Number(ok);day.ms+=ms
 Object.assign(S.records[q.id],{skill:q.skill,domain:q.domain})
}
function dailySet(){
 if(S.daily?.day===localDay()&&S.daily.ids?.every(k=>byId[k]))return S.daily.ids
 if(!S.daily&&!S.history.length&&!S.records['tm-1'])return ['tm-1','m-slope-1','ns-4','tm-12','ns-1']
 const math=bank.filter(q=>q.domain!==4)
 const due=math.filter(q=>S.records[q.id]?.due&&S.records[q.id].due<=Date.now())
 const set=Core.select(due,S.records,2)
 for(const d of [0,1,2,3,0]){
  if(set.length===5)break
  set.push(...Core.select(math.filter(q=>!set.includes(q.id)&&q.domain===d&&q.difficulty<3),S.records,1))
 }
 return set
}
function answerFilter(q,f){
 if(f.skill.startsWith('group'))return D.rwGroups[Number(f.skill.at(-1))]?.includes(q.skill)
 return f.skill==='all'||q.skill===f.skill
}
function skillOptions(){
 const options=Object.fromEntries([...new Set(bank.filter(q=>domainOK(q)).map(q=>q.skill))].map(k=>[k,skillName(k)]))
 if(+filter.domain===4)D.rwNames.forEach((n,i)=>options['group'+i]=n)
 return {all:'Бүх сэдэв',...options}
}

