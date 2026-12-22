'use strict'
const key='nomadsat.v2',msg=D.ui.alerts
let savedValue
let S,bank,byId={},pool=[],filter,limit,routeId=0,view='',timer,entered=0,calcPromise
const main=$('main')
const warn=()=>{ $('#warning').hidden=false;$('#warning').textContent=msg.storage }
try{
 const v=savedValue=localStorage.getItem(key)
 S=v?JSON.parse(v):Core.migrate(JSON.parse(localStorage.getItem('nomadsat.v1')),D.alias)
 if(!S?.records||!S.history)throw Error()
}catch{S=Core.fresh();warn()}
function save(){
 try{
   const next=JSON.stringify(S)
   if(next===savedValue)return
   if(localStorage.getItem(key)!==savedValue){$('#warning').hidden=false;$('#warning').textContent=msg.otherTab;return}
   localStorage.setItem(key,next);savedValue=next
 }catch{warn()}
}
window.addEventListener('storage',e=>{
 if(e.key===key&&e.newValue!==savedValue){$('#warning').hidden=false;$('#warning').textContent=msg.otherTab}
})
function notify(s){clearTimeout(timer);$('#status').textContent=s;timer=setTimeout(()=>$('#status').textContent='',3900)}
const localDay=(d=new Date())=>new Date(+d-d.getTimezoneOffset()*60000).toISOString().slice(0,10)
function load(src){
 return new Promise((resolve,reject)=>{
  const tag=document.createElement('script');tag.src=src;tag.onload=resolve;tag.onerror=reject
  document.head.append(tag)
 })
}
let bankPromise,coursePromise
function course(){return coursePromise??=load("course.js").catch(err=>{coursePromise=null;throw err})}
async function questionData(){
 if(bank)return
 bankPromise??=Promise.all([load('bank.js'),course()]).catch(e=>{bankPromise=null;throw e})
 await bankPromise
 bank=window.questions.map(q=>({...D.skills[q.skill],...q}))
 byId=Object.fromEntries(bank.map(q=>[q.id,q]))
 for(const [id,record] of Object.entries(S.records))if(byId[id])Object.assign(record,{domain:byId[id].domain,skill:byId[id].skill})
}
const moduleNow=()=>S.run?.modules[S.run.m]
const question=()=>byType(moduleNow(),moduleNow().ids[S.run.i])
function track(){
 const m=moduleNow()
 if(entered&&m&&view==='run'&&!S.run.break){
   const id=m.ids[S.run.i]
   if(!m.checked[id])m.ms[id]=(m.ms[id]||0)+Math.max(0,Math.min(Date.now(),m.end||Infinity)-entered)
 }
 entered=0
}
function nav(to){
 if(location.hash==='#'+to)render()
 else location.hash=to
}
function start(ids,mode='guided',papers,meta={}){
 if(S.run&&S.run.mode==='exam')return nav('run')
 if(S.run&&!confirm(msg.replace))return
 if(!ids.length)return notify(msg.none)
 track()
 const modules=(papers||[{ids}]).map(m=>({...m,ans:{},flags:{},checked:{},ms:{}}))
 if(window.Calculator)window.Calculator.newSession()
 else try{const c=JSON.parse(localStorage.getItem('nomadsat.calc')||'{}');delete c.practice;localStorage.setItem('nomadsat.calc',JSON.stringify(c))}catch{warn()}
 if(meta.daily)S.daily={day:localDay(),ids}
 S.run={modules,m:0,i:0,mode,...meta}
 if(mode==='exam')modules[0].end=Date.now()+modules[0].duration
 save();nav('run')
}
const domainOK=q=>filter.domain==='all'||(filter.domain==='math'?q.domain!==4:q.domain===+filter.domain)
function refresh(){
 pool=bank.filter(q=>{
  const r=S.records[q.id],f=filter
  if(!domainOK(q)||!answerFilter(q,f)||+f.diff&&q.difficulty!==+f.diff)return false
  if(!({all:true,new:!r,missed:r?.n>r?.c,wrong:r&&!r.ok,star:S.stars[q.id],due:r?.due&&r.due<=Date.now()})[f.src])return false
  return !f.find||[q.id,q.passage,q.question_en,q.question_mn,q.skill,skillName(q.skill)].join(' ').toLowerCase().includes(f.find.toLowerCase().trim())
 })
 $('#available').textContent=pool.length?pool.length.toLocaleString('en-US')+' асуулт олдлоо · Дасгалд орох тоо '+Math.min(pool.length,filter.count):msg.none
 $('[data-act="begin"]').disabled=!pool.length
 if(view==='bank')$('#items').innerHTML=rows(pool.slice(0,limit))
 else $('#modes').textContent={guided:'Асуултын монгол орчуулгыг уншаарай. Гацвал үгийн тайлбар, санамжийг нээгээрэй.',solo:'Асуултаа англиар уншина. Мэдэхгүй үгээ толиос харж болно. Хариулсны дараа тайлбарыг үзээрэй.',exam:'Хугацаатай. Тайлбар, санамжийг дууссаны дараа үзнэ.'}[filter.mode]
}
function drawRun(scroll=true){
 track();main.innerHTML=current();highlightText()
 if(!document.hidden)entered=Date.now()
 if(scroll){window.scrollTo(0,0);main.focus({preventScroll:true})}
 tick()
}
const fmt=secs=>Math.floor(secs/60)+':'+String(secs%60).padStart(2,'0')
function tick(){
 const r=S.run,m=moduleNow()
 if(!r||!bank)return
 if(r.break){
   if(r.breakEnd){
     const sec=Math.ceil((r.breakEnd-Date.now())/1000)
     if(sec<=0)return resumeModule(true)
     if($('#pauseTime'))$('#pauseTime').textContent=fmt(sec)
   }
   return
 }
 if(!m.end)return
 const left=Math.ceil((m.end-Date.now())/1000)
 if(left<=0){finish(true);return}
 if($('#time'))$('#time').textContent=r.hide?'Цаг харах':fmt(left)
}
function validateValue(q,v){
 if(!q.choices.length&&Core.parse(v)===null)return msg.invalid
 return v==null?'Хариултаа сонгоорой.':''
}
function mark(q,m){
 const v=m.ans[q.id]??null,ok=Core.correct(q,v)
 const ms=m.ms[q.id]||0
 if(v!=null&&S.run.mode!=='exam'){Core.record(S,q.id,ok,ms);answerActivity(q,ok,ms)}
 m.checked[q.id]={id:q.id,v,ok,ms,flag:!!m.flags[q.id]}
}
function checkAnswer(){
 const m=moduleNow(),q=question()
 if(m.checked[q.id]||S.run.mode==='exam')return
 const err=validateValue(q,m.ans[q.id])
 if(err){$('#error').textContent=err;return}
 track();mark(q,m);save();drawRun(false)
 $('.feedback').focus()
}
function finish(auto=false){
 const r=S.run,m=moduleNow(),exam=r.mode==='exam'
 if(!auto&&exam){
  const invalid=m.ids.findIndex(id=>m.ans[id]!=null&&validateValue(byType(m,id),m.ans[id]))
  if(invalid!==-1){track();r.i=invalid;drawRun();$('#error').textContent=msg.invalid;return}
 }
 if(!auto&&!confirm(exam?msg.exit:msg.early))return
 track();closeCalc()
 if(auto)notify(msg.finished)
 m.used=m.end?Math.min(m.duration,Math.max(0,Date.now()-m.end+m.duration)):0
 for(const id of m.ids){
  if(!m.checked[id]){
   if(exam)mark(byType(m,id),m)
   else m.checked[id]={id,v:null,ok:false}
  }
 }
 if(r.m+1<r.modules.length){
  r.m++;r.i=0;r.break=true
  if(r.m===2&&r.modules.length===4)r.breakEnd=Date.now()+600000
  save();drawRun();return
 }
 const items=r.modules.flatMap(m=>m.ids.map(id=>m.checked[id]))
 if(exam)for(const it of items){
   if(it.v==null||!byId[it.id])continue
   Core.record(S,it.id,it.ok,it.ms)
   answerActivity(byId[it.id],it.ok,it.ms)
 }
 if(r.daily&&S.daily){S.daily.done=items.every(x=>x.v!=null);S.daily.correct=items.filter(x=>x.ok).length}
 const modules=r.modules.filter(m=>m.label).map(m=>({label:m.label,c:Object.values(m.checked).filter(x=>x.ok).length,n:m.ids.length,ms:m.used}))
 S.history.unshift({items,d:Date.now(),mode:r.mode,title:r.title,paper:r.paper,modules});S.history=S.history.slice(0,30)
 S.run=null;save();nav('results/0')
}
function exam(){
 const kind=$('#paper').value,mult=+$('#mult').value,sets=[]
 if(['rw','both'].includes(kind))sets.push({ids:bank.filter(q=>q.id.startsWith('tr-')).map(q=>q.id),duration:28*60000*mult})
 if(kind!=='rw'){
  const exclude=new Set()
  for(let i=0;i<(kind==='double'?2:1);i++){
   const ids=[]
   for(const [d,n] of [7,7,4,4].entries()){
    const src=bank.filter(q=>q.domain===d&&!exclude.has(q.id))
    const num=Core.select(src.filter(q=>!q.choices.length),{},[1,2,1,1][d])
    ids.push(...num,...Core.select(src.filter(q=>q.choices.length),{},n-num.length))
   }
   ids.sort((a,b)=>byId[a].difficulty-byId[b].difficulty)
   ids.forEach(k=>exclude.add(k));sets.push({ids,duration:35*60000*mult})
  }
 }
 start(sets[0].ids,'exam',sets)
}
async function render(){
 const seq=++routeId
 track();save();closeCalc()
 let [page,p,sk,src,find]=location.hash.slice(1).split('/')
 if(S.run?.mode==='exam'&&page!=='run'){
  page='run';history.replaceState(null,'','#run');notify(msg.inExam)
 }
 modal.close()
 if(page==='run'&&!S.run)page='practice'
 if(!Object.hasOwn(D.ui.nav,page)&&!['results','run'].includes(page))page='home'
 view=page;shell(page)
 document.title=(D.ui.nav[view]||'SAT Math')+' · Nomad SAT'
 document.body.classList.toggle('exam',S.run?.mode==='exam')
 window.scrollTo(0,0);if(seq>1)main.focus({preventScroll:true})
 if(page!=='home'&&!D.lessons){
   try{await course()}catch{main.innerHTML='<div class="wrap content">'+msg.network+B('retry','Дахин ачаалах')+'</div>';return}
   if(seq!==routeId)return
 }
 if(['bank','practice','dashboard','results','run','journal'].includes(page)){
   if(!bank)main.innerHTML='<p class="wrap">'+msg.loading+'</p>'
   try{await questionData()}catch{main.innerHTML='<div class="wrap content">'+msg.network+B('retry','Дахин ачаалах')+'</div>';return}
   if(seq!==routeId)return
 }
 if(view==='run'){
  main.className='wrap content'
  if(!moduleNow()?.ids.every(id=>byId[id])){S.run=null;save();notify(msg.network);nav('practice');return}
  drawRun();return
 }
 main.className=view==='home'?'':'wrap content'
 filter={find:find||'',domain:p??(page==='bank'?'all':'math'),skill:'all',diff:0,src:src||'all',mode:'guided',count:5}
 if(sk)try{filter.skill=decodeURIComponent(sk)}catch{filter.skill='all'}
 limit=15
 const views={home,math:()=>lessons(false,p),reading:()=>lessons(true,p),bank:()=>filters(false),practice:()=>filters(true),dashboard,academy:()=>academy(Number(p)),planner,resources,dictionary,test:mockLibrary,cards,journal,formula:formulaSheet,results:()=>result(S.history[Number(p)])}
 main.innerHTML=(S.run&&view!=='home'?'<div class="wrap resume">'+A('run','Дасгалаа үргэлжлүүлэх '+I('arrow'),'small')+'</div>':'')+(Object.hasOwn(views,page)?views[page]():home())
 if(['bank','practice'].includes(view))refresh()
 if(view==='dictionary'&&p){
  try{$('#searchWord').value=decodeURIComponent(p);$('#searchWord').dispatchEvent(new Event('input',{bubbles:true}))}catch{}
 }
}
function download(name,content,type){
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([content],{type}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)
}
function closeCalc(){
 if(!$('#calc').hidden){window.Calculator?.close();$('#calc').hidden=true;document.body.classList.remove('calculating')}
}
let calcFocus
async function calculator(demo){
 const panel=$('#calc'),ctx=demo?'demo':view==='run'?'practice':'learn'
 if(demo&&view!=='academy')return
 calcFocus=document.activeElement
 panel.hidden=false;document.body.classList.add('calculating')
 if(!window.Calculator)panel.innerHTML=B('closeCalc',I('close')+' Хаах')+'<p>'+msg.loading+'</p>'
 try{
   if(!window.Calculator){
    calcPromise??=Promise.all([load('math.js'),load('calculator.js')])
    await calcPromise
   }else if(calcPromise)await calcPromise
   if(panel.hidden)return
   window.Calculator.open(ctx,demo?D.academy[demo-1][3].split(';'):null)
 }catch{
   calcPromise=null;panel.innerHTML=B('closeCalc',I('close')+' Хаах')+'<p>'+msg.calcFail+'</p>'
 }
}
function go(i){
 const m=moduleNow(),q=question(),v=m.ans[q.id]
 if(i<0||i>=m.ids.length)return
 if(S.run.mode==='exam'&&v!=null&&validateValue(q,v)){$('#error').textContent=msg.invalid;return}
 track();S.run.i=i;save();drawRun()
}
async function actions(btn){
 const [a,k,j]=btn.dataset.act.split(':')
 if(a==='menu'){$('.menu').setAttribute('aria-expanded',$('#nav').classList.toggle('open'));return}
 if(a==='retry')return render()
 if(a==='resume')return nav('run')
 if(a==='calc'||a==='sideCalc'||a==='demo')return calculator(k)
 if(a==='closeCalc'){closeCalc();calcFocus?.focus();return}
 if(a==='done'){S.done[k]=!S.done[k];save();btn.outerHTML=doneBtn(k);return}
 if(a==='mini'){
  const q=D.lessons.find(l=>l.id===k).q,box=btn.closest('.quiz')
  box.querySelectorAll('button').forEach(b=>b.classList.remove('yes','no'))
  btn.classList.add(+j===q.a?'yes':'no');box.querySelector('[role=status]').textContent=(+j===q.a?'Зөв. ':'Дахин бодоорой. ')+q.e;return
 }
 if(a==='quick'){
  try{await questionData()}catch{return notify(msg.network)}
  const ids=dailySet()
  return start(ids,'guided',null,{daily:true,title:'Өнөөдрийн дасгал'})
 }
 if(a==='star'){S.stars[k]=!S.stars[k];save();btn.outerHTML=star(byId[k]);if(view==='bank'&&filter.src==='star')refresh();return}
 if(a==='begin'){
  const ids=Core.select(pool,S.records,+filter.count)
  if(filter.mode==='exam')return start(ids,'exam',[{ids,duration:Math.round(ids.reduce((t,id)=>t+(byId[id].domain===4?32/27:35/22),0)*60000)}])
  return start(ids,filter.mode)
 }
 if(a==='open')return start([k])
 if(a==='more'){limit+=20;refresh();return}
 if(a==='exam'||a==='quiz'){
   try{await questionData()}catch{return notify(msg.network)}
   if(a==='exam')return exam()
   const section=d=>bank.filter(q=>(q.domain===4)===d)
   return start(k==='mix'?[...Core.select(section(false),S.records,5),...Core.select(section(true),S.records,5)]:Core.select(section(k==='rw'),S.records,8),'solo')
 }
 if(a==='timer'){S.run.hide=!S.run.hide;tick();save();return}
 if(a==='flag'){const f=moduleNow().flags,id=question().id;f[id]=!f[id];save();return drawRun(false)}
 if(a==='continue')return resumeModule()
 if(a==='finish')return finish()
 if(a==='prev'||a==='next'||a==='go')return go(a==='go'?+k:S.run.i+(a==='next'?1:-1))
 if(['wrongOnly','flagOnly'].includes(a)){
   const on=!btn.classList.contains('active')
   document.querySelectorAll('[data-act$=Only]').forEach(b=>b.classList.remove('active'))
   btn.classList.toggle('active',on)
   document.querySelectorAll('.result').forEach(el=>el.hidden=on&&(a==='wrongOnly'?el.dataset.ok==='true':el.dataset.flag==='false'))
   if(!$('.result:not([hidden])'))notify(msg.none)
   return
 }
 if(a==='recommend'){
   const due=bank.filter(q=>S.records[q.id]?.due&&S.records[q.id].due<=Date.now())
   const stats={}
   for(const q of bank){const r=S.records[q.id];if(r){const v=stats[q.skill]??={n:0,c:0};v.n+=r.n;v.c+=r.c}}
   const weak=Object.entries(stats).filter(([,v])=>v.c<v.n).sort((a,b)=>a[1].c/a[1].n-b[1].c/b[1].n)[0]?.[0]
   return start(Core.select(due.length?due:bank.filter(q=>weak?q.skill===weak:q.domain!==4),S.records,5))
 }
 if(a==='reset'&&confirm(msg.erase)){
  S=Core.fresh();window.Calculator?.reset()
  try{for(const k of ['nomadsat.v1','nomadsat.desmos','nomadsat.calc'])localStorage.removeItem(k)}catch{warn()}
  save();return render()
 }
 if(a==='export')return download('nomad-progress.json',JSON.stringify(S,null,2),'application/json')
 if(a==='download'){
  const g=D.resources.guides[k];return download('Nomad-'+g.id+'.html','<!doctype html><html lang="mn"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>body{margin:8%;font:18px/1.65 system-ui;color:#081b32}li{margin:1em 0}</style><h1>Nomad SAT · '+esc(g.title)+'</h1>'+clean(g.body)+'</html>','text/html')
 }
 if(a==='offline'){
  const el=$('#offlineMsg');el.textContent=msg.loading;btn.disabled=true
  try{
    if(!('serviceWorker' in navigator))throw Error()
    const reg=await Promise.race([navigator.serviceWorker.ready,new Promise((_,reject)=>setTimeout(reject,9000))])
    const channel=new MessageChannel()
    const reply=new Promise((resolve,reject)=>{channel.port1.onmessage=e=>e.data?resolve():reject();setTimeout(reject,60000)})
    reg.active.postMessage('download',[channel.port2]);await reply;el.textContent=msg.offline
  }catch{el.textContent=msg.network}finally{btn.disabled=false}
  return
 }
 return studyAction(a,k,j,btn)
}
document.addEventListener('click',ev=>{
 const b=ev.target.closest('[data-act]')
 if(b)actions(b)
 if(ev.target.closest('.skip')){ev.preventDefault();main.focus()}
 if(!ev.target.closest('.menu')&&$('#nav')?.classList.contains('open')){$('#nav').classList.remove('open');$('.menu').setAttribute('aria-expanded','false')}
})
main.addEventListener('input',ev=>{
 const t=ev.target
 if(t.dataset.note){S.notes??={};S.notes[t.dataset.note]=t.value;save()}
 if(t.id==='mult'){
  const n=+t.value
  document.querySelectorAll('.mock small').forEach((el,i)=>el.textContent=i<7?'98 асуулт · '+134*n+' мин':'44 бодлого · '+70*n+' мин')
  document.querySelector('.examIntro .badge:last-child').textContent=(n===1?'2 цаг 14 минут':'3 цаг 21 минут')+' + завсарлага'
 }
 if(t.id==='formulaSearch'){
   document.querySelectorAll('.formulaItem').forEach(el=>el.hidden=!(el.textContent+' '+el.dataset.search).toLowerCase().includes(t.value.trim().toLowerCase()))
   $('#emptyFormula').hidden=!!$('.formulaItem:not([hidden])')
 }
 if(t.id==='find'){filter.find=t.value;limit=15;refresh()}
 if(t.id==='searchWord')$('#words').innerHTML=voc([...D.terms,...D.english].filter(row=>row.join(' ').toLowerCase().includes(t.value.toLowerCase().trim())))||'<p>Тохирох үг олдсонгүй.</p>'
 if(t.name==='spr'||t.name==='choice'){
  if(moduleNow().end&&moduleNow().end<=Date.now()){tick();return}
  const q=question(),m=moduleNow()
  m.ans[q.id]=t.name==='spr'?t.value.trim()||null:q.choices[t.value]
  $('#error').textContent='';save()
  if(S.run.mode==='exam'){
    const cells=main.querySelectorAll('.numbers button')
    cells[S.run.i]?.classList.toggle('filled',!!m.ans[q.id])
    $('.numbers').previousElementSibling.textContent='Асуулт сонгох · '+Object.values(m.ans).filter(Boolean).length+' / '+m.ids.length
  }
 }
 if(t.dataset.task){S.plan.tasks[t.dataset.task]=t.value;save()}
})
main.addEventListener('change',ev=>{
 const t=ev.target
 if(t.closest('#filters')&&t.tagName==='SELECT'){
  filter[t.id]=t.value;limit=15
  if(t.id==='domain'){filter.skill='all';$('#skill').innerHTML=opt(skillOptions(),'all')}
  refresh()
 }
 if(t.dataset.day){S.plan.checked[t.dataset.day]=t.checked;save();$('#planCount').textContent=Object.values(S.plan.checked).filter(Boolean).length+' / 30 өдөр'}
 if(t.id.startsWith('cause-')){S.reasons[t.id.slice(6)]=t.value;save();notify(msg.saved)}
})
main.addEventListener('submit',ev=>{
 ev.preventDefault();const f=ev.target
 if(f.id==='answer'){
  if(S.run.mode!=='exam')checkAnswer()
  else if(S.run.i+1<moduleNow().ids.length)go(S.run.i+1)
 }
 if(f.dataset.try){
  const [n,i]=f.dataset.try.split(':').map(Number),a=D.academy[n-1],v=Core.parse(f.elements.v.value)
  f.querySelector('p').textContent=v===null?msg.invalid:v===+a[i+1]?'Зөв. '+a[i+2]:'Дахин бодоорой. '+a[i+2]
 }
 if(f.id==='plan'&&(!S.plan||confirm(msg.edit))){
  const min=+$('#minutes').value,focus=$('#focusPlan').value,math=Math.round(min*(focus==='both'?.5:focus==='math'?.7:.3))
  S.plan={min,focus,start:$('#start').value,checked:{},tasks:D.resources.plan.map(([a,b])=>a===b?a+' · '+min+' мин':a+' ('+math+' мин) · '+b+' ('+(min-math)+' мин)')}
  save();render()
 }
})
document.addEventListener('keydown',e=>{
 if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'&&S.run?.mode!=='exam'&&$('#calc').hidden){e.preventDefault();searchUI();return}
 if(modal.open)return
 if(e.key==='Escape'&&$('#calc').hidden&&$('#nav').classList.contains('open')){$('.menu').click();$('.menu').focus();return}
 if(e.key==='Escape'){
   if(!$('#calc').hidden){closeCalc();calcFocus?.focus()}
   if($('#nav').classList.contains('open'))$('.menu').click()
 }
})
window.addEventListener('hashchange',render)
window.addEventListener('pagehide',()=>{track();save()})
document.addEventListener('visibilitychange',()=>{track();save();if(!document.hidden&&view==='run'){entered=Date.now();tick()}})
setInterval(tick,500)
if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{})
render()
