'use strict'
const $=q=>document.querySelector(q)
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const clean=s=>esc(s).replace(/&lt;(\/?(?:p|b|i|s|li|ul))&gt;/g,'<$1>').replaceAll('&amp;gt;','&gt;').replaceAll('&amp;lt;','&lt;')
const paths={
 arrow:'M4 12h16m-7-7 7 7-7 7',up:'M5 19 19 5M6 5h13v13',down:'M6 9l6 6 6-6',menu:'M3 6h18M3 12h18M3 18h18',
 book:'M12 6Q8 3 2 5v14q6-2 10 1 4-3 10-1V5q-6-2-10 1v14',chart:'M4 20V11m7 9V4m7 16v-6',star:'m12 2 3 6.5 7 .9-5 5 1.2 7-6.2-3.3-6.2 3.3L7 14.4l-5-5 7-.9z',check:'m4 12 5 5 11-11',close:'M6 6l12 12M6 18 18 6',flag:'M5 22V3q4-2 8 0t7 0v11q-3 2-7 0t-8 0',time:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 6v6l4 2',calc:'M6 2h12q2 0 2 2v16q0 2-2 2H6q-2 0-2-2V4q0-2 2-2ZM8 6h8v3H8zM8 13h.1m3.9 0h.1m3.9 0h.1M8 17h.1m3.9 0h.1m3.9 0h.1',save:'M12 3v12m-5-5 5 5 5-5M3 15v5h18v-5',globe:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M2 12h20M12 2q-8 10 0 20 8-10 0-20',
 zoom:'M10 3a7 7 0 1 0 0 14 7 7 0 1 0 0-14m5 12 6 6',back:'M20 12H4m7-7-7 7 7 7',target:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 12h.1'
}
const I=k=>`<svg class="icon" aria-hidden="true" viewBox="0 0 24 24"><path d="${paths[k]}"/></svg>`
const B=(act,label,cl='',etc='')=>`<button type="button" class="btn ${cl}" data-act="${act}" ${etc}>${label}</button>`
const A=(h,label,cl='')=>`<a class="btn ${cl}" href="#${h}">${label}</a>`
const opt=(o,v)=>Object.entries(o).map(([k,l])=>`<option value="${esc(k)}" ${String(v)===k?'selected':''}>${esc(l)}</option>`).join('')
const select=(id,label,o,v)=>`<label>${label}<select id="${id}">${opt(o,v)}</select></label>`
const skillName=s=>D.skills[s]?.name||D.ui.rw[D.rw.indexOf(s)]||s
const calcBtn=()=>B('calc',I('calc')+' Тооны машин','small')
const badge=t=>`<span class="badge">${esc(t)}</span>`
const heading=(title,desc='',action='')=>`<div class="heading"><div><h1>${title}</h1>${desc?`<p>${desc}</p>`:''}</div>${action}</div>`
Object.assign(paths,{
home:'M3 10 12 3l9 7v10q0 1-1 1h-5v-7H9v7H4q-1 0-1-1Z',
bank:'m2 7 10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5',
pen:'M13 5l6 6M4 16 17 3q1-1 2 0l2 2q1 1 0 2L8 20l-6 2zM4 16l4 4',
paper:'M9 5H6q-2 0-2 2v13q0 2 2 2h12q2 0 2-2V7q0-2-2-2h-3M9 2h6v5H9zM8 12h8m-8 5h5',
chart:'M3 3v17h18M7 16v-4m5 4V6m5 10V9',
cards:'M7 7h14v13H7zM3 16 2 5l14-2m-6 9h7m-7 4h4',
bookmark:'M6 3h12a1 1 0 0 1 1 1v18l-7-5-7 5V4a1 1 0 0 1 1-1Z',
journal:'M4 6q0-3 3-3h12v18H7a3 3 0 0 1-3-3ZM4 18q0-3 3-3h12M9 8h5',
calendar:'M5 5h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V7q0-2 2-2ZM7 3v4m10-4v4M3 10h18m-13 5h.1m4 0h.1M16 15h.1',
academy:'M2 12h20M12 2v20M4 4q8 29 16 0',
folder:'M3 5q0-1 1-1h6l2 3h8q1 0 1 1v11q0 1-1 1H4q-1 0-1-1Z',
panel:'M4 4h16q1 0 1 1v14q0 1-1 1H4q-1 0-1-1V5q0-1 1-1M9 4v16',
sun:'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 1v2m0 18v2M1 12h2m18 0h2M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2',
moon:'M20.9 13.4A9 9 0 0 1 10.6 3a9.1 9.1 0 1 0 10.3 10.4Z',
next:'M9 6l6 6-6 6',bolt:'m14 2-10 12h7l-1 8 10-12h-7Z',
stopwatch:'M20 14a8 8 0 1 1-16 0 8 8 0 1 1 16 0M10 2h4m-2 0v4m6 2 2-2m-8 8 3-4',
formula:'M3 6l3 12 5-15h11M13 10l7 8m-7 0 7-8',
fire:'M12 22a8 8 0 0 1-8-8c0-3 2-5 3-6q0 4 2 4c2-2 4-6 2-10q8 4 9 12a8 8 0 0 1-8 8Z',
sunrise:'M2 18h20M5 21h14M6 17a6 6 0 1 1 12 0M12 2v4M4 7l2 2m14-2-2 2M1 13h2m18 0h2',
eraser:'M9 19H5l-3-3q-1-1 0-2L13 3q1-1 2 0l5 5q1 1 0 2Zm-3-9 7 7m-4 2h13',
list:'M3 5h.1M3 12h.1M3 19h.1M8 5h13M8 12h13M8 19h13',
reset:'M3 4v6h6M4 9a9 9 0 1 1 0 7',
cross:'M3 12h18m-15-3 2-5h8l2 5M8 16l-2 4m10-4 2 4'
})
const brand=`<a class="logo" href="#home" aria-label="Nomad SAT нүүр"><img src="logo.svg" width="41" height="36" alt=""><span>Nomad <b>SAT</b></span></a>`
const mainLinks=[['home','home'],['bank','bank'],['practice','pen'],['test','paper'],['math','book'],['dashboard','chart']]
const studyLinks=[['journal','journal'],['cards','cards'],['academy','academy'],['formula','formula'],['planner','calendar'],['resources','folder']]
function shell(view){
 const {nav}=D.ui
 const item=([k,ic])=>`<a href="#${k}" ${(k===view||view==='reading'&&k==='math')?'aria-current="page"':''}>${I(ic)}${nav[k]}${k==='journal'&&Object.values(S.records).some(v=>!v.ok)?'<span class="badge">'+Object.values(S.records).filter(v=>!v.ok).length+'</span>':''}</a>`
 const button=(a,i,title,cl='')=>`<button data-act="${a}" class="bare ${cl}" aria-label="${title}" title="${title}">${I(i)}</button>`
 const day=S.target?Math.round((Date.parse(S.target)-Date.parse(localDay()))/86400000):null
 document.documentElement.dataset.theme=S.dark?'dark':'light'
 $('header').innerHTML=`<nav id="nav" aria-label="Үндсэн цэс"><div class="brandline">${brand}${button('menu','close','Цэс хаах','mobile')}</div>
 <div class="navBody"><div class="navGroup">${mainLinks.map(item).join('')}</div><div class="navGroup"><small>Хэрэгслүүд</small>${studyLinks.map(item).join('')}</div></div>
 <div class="navEnd"><button class="sideTool" data-act="sideCalc">${I('calc')}Тооны машин${I('up')}</button></div></nav>
 <button class="shade" data-act="menu" aria-label="Цэс хаах"></button>
 <div class="bar"><div class="barInner"><button class="menu bare" aria-label="Цэс" aria-expanded="false" aria-controls="nav" data-act="menu">${I('menu')}</button>
 ${button('collapse','panel','Цэс хураах, дэлгэх','collapse')}<span class="crumb">${nav[view]||'Дүн ба тайлбар'}</span><div class="mobile">${brand}</div>
 <div class="spacer"></div>
 <button data-act="search" class="search" aria-label="Хайх">${I('zoom')}<span>Хайх</span><kbd>Ctrl K</kbd></button>
 <button data-act="date" class="dateBtn" aria-label="Шалгалтын өдрөө сонгох">${I('calendar')}<span>${day===null||day<0?'Шалгалтын өдөр':day===0?'Өнөөдөр шалгалттай':day+' хоног үлдлээ'}</span></button>
 ${button('theme',S.dark?'sun':'moon',S.dark?'Цайвар горим':'Бараан горим')}</div></div>`
 $('footer').innerHTML=`<div class="wrap"><div class="row">${['dictionary','reading','resources'].map(k=>`<a href="#${k}">${nav[k]}</a>`).join('')}</div><p>Nomad SAT · Бүх хичээл, дасгал үнэ төлбөргүй. SAT нь College Board-ын бүртгэлтэй барааны тэмдэг. Nomad SAT бол бие даасан сургалтын төсөл.</p></div>`
}
function illustration(i){
 const scenes=[
 '<g transform="translate(1 1)"><path d="m9 47 24-9 26 10v9L34 67 8 56z" fill="#8bd9c0"/><path d="m8 47 26 10 25-9-27-10Z" fill="#43ab96"/><path d="m34 58 24-9v6l-24 9" fill="#fff9e5"/><path d="m14 34 25-8 23 8v9L37 54 14 44Z" fill="#168d84"/><path d="m14 34 25-8 23 8-25 10Z" fill="#84d6ae"/><path d="M37 45 61 35v6L37 51" fill="#fff9e9"/><path d="m9 20 22-9 28 10v10L36 42 9 31Z" fill="#4c8eae"/><path d="m9 20 22-9 28 10L36 32z" fill="#9bd7db"/><path d="m36 33 22-11v7L36 40z" fill="#fff8df"/><path d="m46 32 5-2v10l-3-1-2 3Z" fill="#f7b65d"/><path d="m19 20 12-5 16 6-11 5z" fill="#d7f3e4"/><path d="m15 26 12 5m-8 10 11 4m-16 9 11 4" stroke="#ebfcf1"/></g>',
 '<g transform="rotate(11 35 36)"><rect x="13" y="10" width="40" height="54" rx="5" fill="#efa65e"/><rect x="17" y="15" width="32" height="45" rx="2" fill="#fff9e9"/><path d="M25 17V9h5q2-6 6 0h5v8z" fill="#fcd48d"/><path d="m22 26 2 2 4-5m-6 13 2 2 4-5m-6 13 2 2 4-5" stroke="#008779" stroke-width="2.4"/><path d="M32 26h11M32 36h10M32 46h6"/></g><circle cx="51" cy="48" r="16" fill="#ffc35f"/><circle cx="51" cy="48" r="12.5" fill="#fffdf6"/><path d="M51 39v10l6 3" stroke-width="2.4"/>',
 '<g transform="rotate(-18 35 40)"><rect x="10" y="10" width="34" height="47" rx="5" fill="#b8a8ec"/><path d="M16 18h16M16 24h14m-14 6h12"/></g><g transform="rotate(10 40 40)"><rect x="25" y="12" width="36" height="48" rx="5" fill="#8f86d5"/><rect x="22" y="15" width="36" height="48" rx="5" fill="#e3ddfa"/><path d="m27 43 6-16 6 16m-10-5h8m15 5V33m0 5a4.5 5 0 1 1-9 0 4.5 5 0 1 1 9 0" stroke-width="2.5" stroke="#4b4582"/><path d="M30 50h18m-18 5h11" stroke="#8677c6"/></g><path d="M57 8v8m-4-4h8" stroke="#e9a331" stroke-width="2.5"/>'
 ]
 return `<svg aria-hidden="true" class="ill ill${i}" viewBox="0 0 74 74" fill="none" stroke="#29495a" stroke-width="1.65" stroke-linejoin="round" stroke-linecap="round"><ellipse cx="37" cy="63" rx="31" ry="5" fill="currentColor" opacity=".1" stroke="none"/>${scenes[i]}</svg>`
}
const weekdays=['Ням','Даваа','Мягмар','Лхагва','Пүрэв','Баасан','Бямба']
function weekly(){
 const today=new Date(),monday=(today.getDay()+6)%7
 const days=Array.from({length:7},(_,i)=>{
  const d=new Date(today);d.setDate(d.getDate()-monday+i)
  const key=localDay(d)
  return {key,n:S.activity?.[key]?.n||0,day:d.getDate(),done:!!S.activity?.[key]?.n}
 })
 const n=days.reduce((s,v)=>s+v.n,0),goal=S.goal||35
 return `<section class="panel weekly"><div class="panelHead"><h2>Энэ долоо хоног</h2><button data-act="goal" class="bare" aria-label="Зорилгоо өөрчлөх" title="Зорилгоо өөрчлөх">${I('pen')}</button></div>
 <div class="week">${days.map((d,i)=>`<div class="${i===monday?'today ':''}${d.done?'complete':''}" title="${d.key} · ${d.n} асуулт"><small>${['Да','Мя','Лх','Пү','Ба','Бя','Ня'][i]}</small><span>${d.done?I('check'):d.day}</span></div>`).join('')}</div>
 <div class="between"><span>Долоо хоногийн зорилго</span><strong>${n} <small>/ ${goal}</small></strong></div><progress value="${Math.min(n,goal)}" max="${goal}" aria-label="Долоо хоногийн зорилго"></progress>
 <a class="moreLink" href="#dashboard">Ахиц харах ${I('arrow')}</a></section>`
}
let topicTab=0
function topics(){
 const rw=topicTab===1
 const names=rw?['Гол санаа ба нотолгоо','Үгийн утга ба эхийн бүтэц','Санаагаа илэрхийлэх','Англи хэлний дүрэм']:D.ui.domains.slice(0,4)
 const labels=['<path d="M3 20h18M5 3v17M8 15l4-5 3 2 5-7"/><circle cx="12" cy="10" r="1"/>','<path d="M2 13h20M12 2v20M4 4q8 31 16 0"/>','<path d="M4 20h17M5 17v-6h3v6m3 0V4h3v13m3 0V8h3v9"/>','<path d="M4 20V4l17 16zM4 15h5v5"/>']
 const sets=rw?D.rwGroups:[0,1,2,3]
 return `<div class="tabs" role="group" aria-label="Хичээл">${['Математик','Унших, бичих'].map((t,i)=>`<button data-act="tab:${i}" aria-pressed="${topicTab===i}">${t}</button>`).join('')}</div>${sets.map((g,i)=>{
 const total=rw?D.rwCount[i]:D.count[i]
 const seen=Object.values(S.records).filter(r=>rw?g.includes(r.skill):r.domain===i).length
 return `<a class="domain" href="#bank/${rw?'4/group'+i:i}"><span class="subject c${i}">${rw?I(['book','cards','pen','journal'][i]):'<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">'+labels[i]+'</svg>'}</span><span>${names[i]}</span><small>${seen?seen+' / ':''}${total} ${rw?'асуулт':'бодлого'}</small>${I('next')}</a>`
 }).join('')}`
}
function home(){
 const d=new Date(),today=localDay(d),played=S.daily?.day===today&&S.daily.done
 const resuming=S.run&&!S.run.break
 const title=resuming?'Дасгалаа үргэлжлүүлье':played?'Дасгалаа дуусгалаа':'Өнөөдрийн дасгал'
 return `<div class="wrap workspace">
 <section class="hero${resuming||played?' extended':''}">
 <div class="eyebrow">${I('sunrise')} ${d.getMonth()+1}-р сарын ${d.getDate()} <i></i> ${weekdays[d.getDay()]} гараг</div>
 <h1>${title}</h1>
 <div class="meta">${resuming?esc(S.run.title||D.ui.modes[S.run.mode])+' · '+(S.run.i+1)+' / '+moduleNow().ids.length:played?'5 бодлогоос '+S.daily.correct+'-ыг зөв бодлоо.':'Математик <i></i> 5 бодлого <i></i> '+I('time')+' 8 минут'}</div>
 ${resuming?A('run','Үргэлжлүүлэх '+I('arrow'),'primary'):played?A('practice','Дахин давтах '+I('arrow'),'primary'):B('quick','Дасгал эхлэх '+I('arrow'),'primary')}</section>
 <div class="quickLinks">${[['bank','Бодлогын сан',D.count.reduce((a,b)=>a+b,0).toLocaleString('en-US')+' асуулт'],['test','Жишиг шалгалт','7 бүтэн шалгалт'],['cards','Үгийн карт',D.words+' үг, хэллэг']].map(([k,t,p],i)=>`<a class="quickLink" href="#${k}">${illustration(i)}<div><h3>${t}</h3><small>${p}</small></div>${I('next')}</a>`).join('')}</div>
 <div class="homeGrid"><div><section class="panel topicsPanel"><div class="panelHead"><h2>Сэдвээр давтах</h2><a class="textlink" href="#bank">Бүгдийг үзэх ${I('arrow')}</a></div><div id="subjectList">${topics()}</div></section>
 <section class="panel playPanel"><div class="panelHead"><h2>Хурд ба түвшин</h2></div>${drillButtons()}</section></div>
 <div>${weekly()}<section class="panel assists"><div class="panelHead"><h2>Туслах хэрэгслүүд</h2></div>
 ${[['formula','formula'],['dictionary','book'],['planner','calendar']].map(([k,ic])=>`<a href="#${k}">${I(ic)} ${D.ui.nav[k]}${I('next')}</a>`).join('')}</section></div></div></div>`
}

const quiz=(q,id)=>`<div class="quiz"><h3>Өөрийгөө сориорой</h3><p class="en" lang="en">${esc(q.q)}</p>${q.o.map((v,i)=>B('mini:'+id+':'+i,esc(v),'option')).join('')}<div role="status"></div></div>`
function lessons(rw,id){
 const list=D.lessons.filter(l=>(l.skill==='rw')===rw),l=list.find(a=>a.id===id),k=rw?'reading':'math'
 if(l)return `<article>${A(k,I('back')+' Бүх хичээл','small')}${heading(esc(l.title),'',rw?'':calcBtn())}<section class="card prose">${clean(l.body)}<div class="note"><h3>Жишээ</h3>${clean(l.ex)}</div>${quiz(l.q,l.id)}</section><div class="row">${doneBtn(id)}${A('bank/'+(rw?4:D.skills[l.skill].domain)+'/'+encodeURIComponent(l.skill),'Бодлого бодох '+I('arrow'),'primary')}</div></article>`
 return heading('Хичээл','Эхлээд жишээг нь уншаад дараа нь өөрөө бодож үзээрэй.',rw?'':calcBtn())+`<div class="row">${A('math','Математик',rw?'':'primary')}${A('reading','Унших ба бичих',rw?'primary':'')}${A('academy','Desmos сургалт')}</div>`+list.map((l,i)=>lessonLink(k+'/'+l.id,i,l.title,l.tag,l.id)).join('')+(rw?D.resources.tips.map(t=>`<p><b>${esc(t[0])}</b> · ${esc(t[1])}</p>`).join(''):'')
}
const doneBtn=id=>B('done:'+id,I('check')+(S.done[id]?'Үзсэн гэж тэмдэглэсэн':'Үзсэн гэж тэмдэглэх'),S.done[id]?'active':'')
const lessonLink=(route,i,title,sub,id)=>`<a class="card listitem" href="#${route}"><span class="num">${S.done[id]?I('check'):String(i+1).padStart(2,'0')}</span><div><small>${esc(sub)}</small><h3>${esc(title)}</h3></div>${I('arrow')}</a>`
function academy(n){
 const a=D.academy[n-1]
 if(!a)return heading('Desmos сургалт','График унших, загвар байгуулах '+D.academy.length+' хичээл. Жишээг Nomad тооны машин дээр туршина.',calcBtn())+D.academy.map((v,i)=>lessonLink('academy/'+(i+1),i,v[0],v[1],'a'+(i+1))).join('')
 return `<article>${A('academy',I('back')+' Бүх хичээл','small')}${heading(n+'. '+esc(a[0]),esc(a[1]),calcBtn())}<div class="card prose"><h2>Хамт туршъя</h2><p>${esc(a[2])}</p><pre>${esc(a[3].replaceAll(';','\n'))}</pre>
 ${B('demo:'+n,I('chart')+' Жишээг график дээр харах','primary')}<p class="muted">Энд Nomad тооны машин ашиглана. <a class="textlink" href="https://www.desmos.com/calculator" target="_blank" rel="noreferrer">Desmos дээр турших ${I('up')}</a></p>
 <h3>Яагаад ийм хариу гарах вэ?</h3><p>${esc(a[4])}</p><div class="note">Анхаарах зүйл · ${esc(a[5])}</div></div>
 ${[6,9].map((j,i)=>`<form class="card exercise" data-try="${n}:${j}"><h3>${i?'Өөр нөхцөлд хэрэглэе':'Өөрөө бодоорой'}</h3><label>${esc(a[j])}<input name="v" required autocomplete="off" placeholder="Хариугаа бичээрэй"></label><button class="btn">Шалгах</button><p role="status"></p></form>`).join('')}
 <div class="row">${doneBtn('a'+n)}${n<D.academy.length?A('academy/'+(+n+1),'Дараагийн хичээл '+I('arrow'),'primary'):A('practice','Дасгал хийх')}</div></article>`
}
const voc=rows=>rows.map(([a,b,c,d])=>`<div class="word"><b lang="en">${esc(a)}</b> · <strong>${esc(b)}</strong><div>${esc(c)}</div><code>${esc(d)}</code></div>`).join('')
function dictionary(){return heading('Англи-монгол толь бичиг','Англи эсвэл монгол үгээр хайгаарай.')+`<label>Хайх<input id="searchWord" type="search" placeholder="Slope, налалт…"></label><div id="words" class="card">${voc([...D.terms,...D.english])}</div>`}
function filters(practice){
 const f=filter
 return heading(practice?'Дасгал':'Бодлогын сан',practice?'Сэдэв, түвшнээ сонгоод өөрт тохирсон дасгал бэлдээрэй.':'Хичээл, сэдэв, түвшнээ сонгоод өөрт хэрэгтэй асуултаа олоорой.',A('dictionary',I('book')+' Үгийн сан','small'))+`
 <div class="card"><div class="formgrid" id="filters">
 ${practice?'':'<label>Хайх<input type="search" id="find" placeholder="Сэдэв, үг, дугаар…" value="'+esc(f.find)+'"></label>'}
 ${select('domain','Чиглэл',{all:'Бүх хэсэг',math:'Бүх математик',...D.ui.domains},f.domain)}
 ${select('skill','Сэдэв',skillOptions(),f.skill)}
 ${select('diff','Түвшин',D.ui.levels,f.diff)}${select('src','Төлөв',D.ui.sources,f.src)}
 ${practice?select('mode','Горим',D.ui.modes,f.mode)+select('count','Асуултын тоо',Object.fromEntries([1,5,10,15,20,30,44].map(n=>[n,n])),f.count):''}
 </div>${practice?`<p id="modes" class="note"></p>`:''}
 <div class="row">${B('begin',practice?'Дасгал эхлэх '+I('arrow'):'Дасгал эхлэх','primary')}<span id="available" role="status"></span></div></div>
 <div id="items"></div>
 ${practice?`<h2>Хурд ба түвшин</h2>${drillButtons()}<h2>Богино сорил</h2><div class="row">${['math','rw','mix'].map((k,i)=>B('quiz:'+k,['Математик · 8','Унших ба бичих · 8','Холимог · 10'][i])).join('')}</div>`:''}`
}
const star=q=>B('star:'+q.id,I('star'),'square '+(S.stars[q.id]?'active':''),`aria-label="Хадгалах" aria-pressed="${!!S.stars[q.id]}"`)
function rows(qs){
 return qs.map(q=>`<div class="card bankrow"><span class="indicator d${q.difficulty}" aria-hidden="true"><i></i><i></i><i></i></span><button class="plain" data-act="open:${q.id}"><small>${esc(skillName(q.skill))} · ${D.ui.levels[q.difficulty]} · ${esc(q.id)} ${S.records[q.id]?(S.records[q.id].ok?'· Зөв':'· Давтах'):''}</small><span class="en" lang="en">${esc(q.passage||q.question_en)}</span></button>${star(q)}</div>`).join('')+(qs.length<pool.length?B('more','Дараагийн асуултууд'):'')
}
function controls(q){
 return `<div class="row tools">${q.domain!==4?calcBtn():''}${star(q)}</div>`
}
const promptHtml=q=>`<div lang="en" class="en question">${q.passage?`<p class="passage">${esc(q.passage)}</p>`:''}${esc(q.question_en)}</div>`
const vocabHtml=q=>`<details><summary>Үгийн тайлбар</summary>${voc((q.domain===4?D.english:D.terms).filter(t=>q.vocabulary.includes(t[0])))}</details>`
function feedback(q,item){
 const cause=S.reasons[q.id],specific=D.feedback[q.id]?.[item.v]
 return `<div class="feedback" tabindex="-1"><h2 class="${item.ok?'good':'bad'}">${item.ok?'Зөв хариуллаа':item.v==null?'Хариулаагүй':'Дахин бодоод үзье'}</h2>
 <p>Таны хариулт <b>${esc(item.v??'—')}</b> · Зөв хариулт <b>${esc(q.correct_answer)}</b></p>
 ${!item.ok&&specific?`<div class="note">${esc(specific)}</div>`:''}
 ${q.question_mn?`<p class="questionTranslation">${esc(q.question_mn)}</p>${q.domain!==4?`<h3>Гол санаа</h3><p>${esc(q.concept_explanation_mn)}</p>`:vocabHtml(q)}`:''}
 <h3>${q.domain===4?'Тайлбар':'Бодолт'}</h3><p>${esc(q.algebraic_solution_mn)}</p>
 ${q.domain!==4?`<details><summary>Тооны машинаар шалгах</summary><p>${esc(q.calculator_solution_mn)}</p></details>${vocabHtml(q)}<div class="note">${esc(q.common_mistakes_mn)}</div>`:''}
 ${noteBox(q)}
 ${!item.ok&&item.v!=null?select('cause-'+q.id,'Юун дээр алдсан гэж бодож байна вэ?',{none:'Шалтгаанаа сонгох (заавал биш)',...D.ui.reasons},cause??'none'):''}</div>`
}
function current(){
 const r=S.run,m=r.modules[r.m],q=byType(m,m.ids[r.i]),exam=r.mode==='exam',v=m.ans[q.id],graded=m.checked[q.id],guided=!graded&&r.mode==='guided'&&q.question_mn
 if(r.break)return moduleBreak()
 return `<article><div class="heading"><div><small>${esc(m.label||r.title||D.ui.modes[r.mode])} ${!m.label&&r.modules.length>1?'· '+(r.m+1)+'-р хэсэг':''}</small><h2>${q.domain===4?'Асуулт':'Бодлого'} ${r.i+1} / ${m.ids.length}</h2></div>${exam?B('timer',I('time')+' <span id="time"></span>','small','aria-label="Цаг харуулах эсвэл нуух"'):controls(q)}</div>
 <progress value="${r.i+1}" max="${m.ids.length}" aria-label="Одоогийн бодлого"></progress>
 <section class="card">
 <div class="row apart">${exam?B('flag',I('flag')+' Эргэж харах','small '+(m.flags[q.id]?'active':''),`aria-pressed="${!!m.flags[q.id]}"`):badge(skillName(q.skill))}${exam&&q.domain!==4?calcBtn():!exam?'<small>'+D.ui.levels[q.difficulty]+'</small>':''}</div>
 ${promptHtml(q)}
 ${q.passage?`<div class="row highlightTools">${B('highlight',I('pen')+' Онцлох','small')}${B('clearLights',I('eraser')+' Арилгах','small')}</div>`:''}
 ${guided?'<div class="translation">'+esc(q.question_mn)+'</div>':''}
 ${!exam&&!graded&&q.question_mn?vocabHtml(q)+(guided?'<details><summary>Санамж авах</summary><p>'+esc(q.hint_mn)+'</p></details>':''):''}
 <form id="answer" autocomplete="off">${q.choices.length?choices(q,m,v,graded):`<label>Хариугаа бичээрэй<input name="spr" maxlength="24" placeholder="Жишээ нь −2, 1/2, 0.5" value="${esc(v)}" ${graded?'disabled':''}></label>`}
 <p id="error" role="alert"></p>
 ${!exam&&!graded?'<button class="btn primary">Хариугаа шалгах</button>':''}</form>
 ${graded?feedback(q,graded):''}</section>
 <div class="row apart">${B('prev',I('back')+' Өмнөх','small',r.i===0?'disabled':'')}${r.i+1<m.ids.length?B('next','Дараагийнх '+I('arrow'),graded?'primary':''):B('finish',exam?'Хэсгийг дуусгах':'Дүнгээ үзэх','primary')}</div>
 <details ${exam?'open':''}><summary>Асуулт сонгох · ${Object.values(exam?m.ans:m.checked).filter(Boolean).length} / ${m.ids.length}</summary><div class="row numbers">${m.ids.map((k,i)=>B('go:'+i,(m.flags[k]?'⚑ ':'')+(i+1),'small '+(i===r.i?'active ':'')+((exam?m.ans[k]:m.checked[k])?'filled':''))).join('')}</div></details>
 ${r.i+1<m.ids.length?B('finish',exam?'Энэ хэсгийг дуусгах':'Дасгалаа дуусгах','small'):''}${exam?B('abandon','Шалгалтаас гарах','small subtle'):''}</article>`
}
function result(t){
 if(!t)return A('dashboard','Миний ахиц')
 const c=t.items.filter(x=>x.ok).length
 return heading('Дүн ба тайлбар',new Date(t.d).toLocaleDateString('mn-MN'),A('dashboard','Миний ахиц'))+`<div class="card"><h2>${c} / ${t.items.length} зөв · ${Math.round(c/t.items.length*100)}%</h2><p>Хариулаагүй · ${t.items.filter(x=>x.v==null).length}. Энэ нь албан ёсны SAT оноо биш.</p><div class="row">${A('practice','Шинэ дасгал','primary')}${B('wrongOnly','Алдсан бодлого')}${B('flagOnly',I('flag')+' Тэмдэглэсэн')}</div></div>`+studyReport(t)+t.items.map((it,i)=>{
 const q=byId[it.id]
 return q?`<details class="card result" data-ok="${it.ok}" data-flag="${!!it.flag}"><summary>${i+1}. ${esc(skillName(q.skill))} · ${it.ok?'Зөв':it.v==null?'Хоосон':'Давтах'} ${it.flag?'⚑':''}</summary>${controls(q)}${promptHtml(q)}${feedback(q,it)}</details>`:''
 }).join('')
}
function dashboard(){
 const all=Object.entries(S.records).filter(([k])=>byId[k]),topics={}
 let total=0,c=0,time=0,timed=0
 for(const [k,v] of all){
   const skill=byId[k].skill,o=topics[skill]??={n:0,c:0}
   o.n+=v.n;o.c+=v.c;total+=v.n;c+=v.c;time+=v.ms||0;timed+=v.timed||0
 }
 const order=Object.entries(topics).sort((a,b)=>a[1].c/a[1].n-b[1].c/b[1].n)
 const due=all.filter(([,v])=>v.due&&v.due<=Date.now()),missed=all.filter(([,v])=>v.n>v.c)
 const weak=order.find(([,v])=>v.c<v.n)
 const pc=(a,b)=>b?Math.round(a/b*100)+'%':'—'
 return heading('Миний ахиц','Таны ахиц энэ хөтөч дээр хадгалагдана.',A('planner',I('time')+' Төлөвлөгөө'))+`
 <div class="grid stats">${[['Бодсон бодлого',all.length],['Зөв хариулт',pc(c,total)],['Дундаж хугацаа',timed?Math.round(time/timed/1000)+' сек':'—'],['Үзсэн хичээл',Object.values(S.done).filter(Boolean).length]].map(([k,v])=>`<div class="card"><h2>${v}</h2>${k}</div>`).join('')}</div>
 ${recentPanel()}<div class="card"><h2>Дараагийн алхам</h2>
 <p>${due.length?due.length+' бодлого давтах цаг болжээ.':weak?esc(skillName(weak[0]))+' сэдвийг давтаарай.':'Өөр өөр сэдвээр бодож үзээрэй.'}</p>
 <div class="row">${B('recommend',due.length?'Одоо давтах':'Дасгал эхлэх','primary')}${A('bank/all/all/star','Хадгалсан бодлого')}</div>
 <p>Алдсан бодлогоо 1, 3, 7 хоногийн дараа давтаарай. Дахин алдвал эхнээс нь тоолно.</p>
 ${missed.length?`<details><summary>Өмнө нь алдсан · ${missed.length}</summary>${missed.map(([k,v])=>`<p>${B('open:'+k,k,'small')} ${esc(skillName(byId[k].skill))} · ${esc(D.ui.reasons[S.reasons[k]])} ${v.due?'· '+new Date(v.due).toLocaleDateString('mn-MN'):''}</p>`).join('')}</details>`:''}</div>
 <h2>Сэдэв бүрийн үр дүн</h2>${order.length?order.map(([k,v])=>`<div class="card"><div class="row apart"><b>${esc(skillName(k))}</b><span>${v.c} / ${v.n} · ${pc(v.c,v.n)}</span></div><progress value="${v.c}" max="${v.n}" aria-label="${esc(skillName(k))}"></progress></div>`).join(''):'<p>Эхний бодлогоо шалгуулмагц энд үр дүн гарна.</p>'}
 <h2>Өмнөх оролдлогууд</h2>${S.history.map((t,i)=>A('results/'+i,new Date(t.d).toLocaleDateString('mn-MN')+' · '+D.ui.modes[t.mode]+' · '+t.items.filter(it=>it.ok).length+'/'+t.items.length,'small')).join(' ')}
 ${[...S.quiz,...(S.legacy||[])].map(t=>`<p>${new Date(t.d).toLocaleDateString('mn-MN')} · ${esc(t.summary||t.s+'/'+t.t)}</p>`).join('')}
 ${S.wasActive?'<p>Өмнөх хувилбарт дуусаагүй шалгалт үлдсэн. Тэр хувилбарт үргэлжлүүлэх боломжтой.</p>':''}
 <p class="muted">Зөв хариултын хувь нь шалгуулсан бүх оролдлогод үндэслэнэ. Дундаж хугацаанд зөвхөн энэ хувилбарт хэмжсэн оролдлого орно.</p><div class="row">${B('export','Ахиц татах')}${B('reset','Ахиц арилгах','small')}</div>`
}
function planner(){
 const p=S.plan
 return heading('30 хоногийн төлөвлөгөө')+`<form id="plan" class="card"><div class="formgrid"><label>Эхлэх өдөр<input type="date" id="start" required value="${esc(p?.start||localDay())}"></label>
 ${select('focusPlan','Гол чиглэл',{both:'Хоёуланг нь',math:'Математик',rw:'Унших ба бичих'},p?.focus||'both')}
 ${select('minutes','Өдөрт зарцуулах минут',{30:30,45:45,60:60,90:90,120:120},p?.min||60)}</div><button class="btn primary">Хуваарь гаргах</button></form>
 ${p?`<h2 id="planCount">${Object.values(p.checked).filter(Boolean).length} / 30 өдөр</h2><p>Даалгавраа дарж засаарай. Өөрчлөлт автоматаар хадгалагдана.</p>`+p.tasks.map((t,i)=>{
 const d=new Date(p.start+'T12:00:00');d.setDate(d.getDate()+i)
 return `<div class="card"><label><input type="checkbox" data-day="${i}" ${p.checked[i]?'checked':''}> ${i+1}-р өдөр · ${localDay(d)}</label><textarea data-task="${i}" aria-label="${i+1}-р өдрийн даалгавар">${esc(t)}</textarea></div>`}).join(''):''}`
}
function resources(){
 const r=D.resources
 return heading('Үнэгүй материал','Хичээл, бодлого, тооны машинаа интернэттэй үедээ нэг удаа татаж хадгалаарай.')+`
 <div class="row">${B('offline',I('save')+' Офлайн ашиглахаар татах','primary')}${A('dictionary','Үгийн сан')}${A('planner','30 хоногийн төлөвлөгөө')}</div><p id="offlineMsg" role="status"></p>
 ${D.pdfs.map(p=>`<a class="btn" download href="files/${encodeURIComponent(p)}">${I('save')}${esc(p)}</a>`).join('')}
 ${r.guides.map((g,i)=>`<details class="card"><summary>${esc(g.title)}</summary>${clean(g.body)}${B('download:'+i,I('save')+' Хураангуй татах','small')}</details>`).join('')}
 <h2>Бусад эх сурвалж</h2><p>Эдгээр холбоосыг нээхэд интернэт хэрэгтэй.</p>${r.links.map(l=>`<a class="card listitem" rel="noreferrer" target="_blank" href="${esc(l[2])}"><div><b>${esc(l[0])}</b><p>${esc(l[1])}</p></div>${I('up')}</a>`).join('')}`
}
