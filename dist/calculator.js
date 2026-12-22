'use strict'
// Independent calculator. Only a small real-valued expression grammar is supported.
window.Calculator=(()=>{
 const panel=$('#calc'),colors=['#00796c','#974591','#1764be','#c75112','#6d7200','#92202b']
 const blank=()=>({expr:['',''],x:0,y:0,range:10,a:1,deg:true,table:0})
 let states={},s,context,chosen=0,canvas,observer,drag,frame
 try{states=JSON.parse(localStorage.getItem('nomadsat.calc')||'{}')}catch{ /* storage optional */ }
 function persist(){try{localStorage.setItem('nomadsat.calc',JSON.stringify(states))}catch{warn()}}
 const num=x=>Math.abs(x)<1e-10?'0':String(+x.toPrecision(7))
 const safe=f=>x=>{try{const v=f(x);return Number.isFinite(v)?v:NaN}catch{return NaN}}
 function parse(input){
   let str=input.trim().toLowerCase().replaceAll('−','-').replaceAll('π','pi').replaceAll('×','*').replaceAll('÷','/').replaceAll('²','^2').replaceAll('≤','<=').replaceAll('≥','>=')
   if(!str)return null
   const pt=str.match(/^\(\s*(-?[\d.]+)\s*,\s*(-?[\d.]+)\s*\)$/)
   if(pt&&pt.slice(1).every(v=>Number.isFinite(+v)))return {point:pt.slice(1).map(Number)}
   const rel=str.match(/^y\s*(<=|>=|=|<|>)\s*/)
   if(rel)str=str.slice(rel[0].length)
   if(!/^[a-z\d+*/^().\s-]{1,120}$/.test(str)||str.includes('**'))throw Error()
   const trig=['sin','cos','tan'],func=[...trig,'sqrt','abs','log','log10','exp']
   const tree=window.math.parse(str)
   let count=0,variable=false
   tree.traverse((node,path,parent)=>{
     if(++count>65)throw Error()
     if(node.isConstantNode){if(!Number.isFinite(node.value))throw Error()}
     else if(node.isSymbolNode){
       if(node.name==='x')variable=true
       if(!['x','a','pi','e'].includes(node.name)&&!(parent?.isFunctionNode&&path==='fn'&&func.includes(node.name)))throw Error()
     }else if(node.isFunctionNode){if(!func.includes(node.name)||node.args.length!==1)throw Error()}
     else if(node.isOperatorNode){if(!['+','-','*','/','^'].includes(node.op))throw Error()}
     else if(!node.isParenthesisNode)throw Error()
   })
   function compile(n){
     if(n.isParenthesisNode)return compile(n.content)
     if(n.isConstantNode)return ()=>n.value
     if(n.isSymbolNode)return x=>({x,a:s.a,pi:Math.PI,e:Math.E})[n.name]
     const [a,b]=n.args.map(compile)
     if(n.isFunctionNode)return x=>{
       const v=a(x)
       if(trig.includes(n.name)){
        const r=s.deg?v*Math.PI/180:v
        if(n.name==='tan'&&Math.abs(Math.cos(r))<1e-12)return NaN
        return Math[n.name](r)
       }
       return Math[n.name](v)
     }
     if(!b)return x=>n.op==='-'?-a(x):a(x)
     return x=>{
       const u=a(x),v=b(x)
       if(!Number.isFinite(u)||!Number.isFinite(v))return NaN
       switch(n.op){case '+':return u+v;case '-':return u-v;case '*':return u*v;case '/':return u/v;case '^':return u**v}
     }
   }
   return {f:safe(compile(tree)),rel:rel?.[1]||'=',graph:variable||!!rel}
 }
 function graphs(){
  const lines=[]
  s.expr.forEach((input,i)=>{
    const out=$('#val'+i);out.textContent=''
    try{
     const item=parse(input)
     if(!item)return
     if(item.graph||item.point)lines.push({...item,i,color:colors[i]})
     else {const v=item.f(0);out.textContent=Number.isFinite(v)?'≈ '+num(v):'Бодит тоон утга тодорхойгүй.'}
    }catch{out.textContent='Илэрхийллээ шалгаарай. Жишээ нь y=2*x+1.'}
  })
  return lines
 }
 // Fit y on x with a centered, scaled basis to keep the small systems well conditioned.
 function fit(degree){
  const points=graphs().filter(g=>g.point).map(g=>g.point)
  const xs=points.map(p=>p[0]),n=degree+1
  const bad=()=>{$('#fitMsg').textContent='Мөрүүдэд (x,y) хэлбэрээр дор хаяж '+n+' ялгаатай x утгатай цэг оруулж нэг мөр сул үлдээгээрэй.'}
  if(new Set(xs).size<n||points.length>=6)return bad()
  const center=xs.reduce((a,b)=>a+b,0)/xs.length,scale=Math.max(...xs.map(v=>Math.abs(v-center)))
  const rows=points.map(([x,y])=>[(x-center)/scale,y])
  const m=Array.from({length:n},(_,i)=>Array.from({length:n+1},(_,j)=>
    rows.reduce((a,[x,y])=>a+x**i*(j===n?y:x**j),0)))
  for(let j=0;j<n;j++){
    const divisor=m[j][j]
    if(!Number.isFinite(divisor)||Math.abs(divisor)<1e-10)return bad()
    m[j]=m[j].map(v=>v/divisor)
    for(let i=0;i<n;i++)if(i!==j)m[i]=m[i].map((v,k)=>v-m[i][j]*m[j][k])
  }
  const [c,b,a=0]=m.map(r=>r[n])
  const u=a/scale**2,v=b/scale-2*center*u,w=c-center*(u*center+v)
  if(![u,v,w].every(Number.isFinite))return bad()
  const equation=('y='+(degree===2?num(u)+'*x^2+':'')+num(v)+'*x+'+num(w)).replaceAll('+-','-')
  s.expr=[equation,...points.map(p=>'('+p.join(',')+')')]
  inputs();persist();$('#fitMsg').textContent='Ойролцоо загвар · '+equation
 }
 function draw(){
  if(panel.hidden||!canvas)return
  const lines=graphs(),ctx=canvas.getContext('2d')
  const w=canvas.clientWidth,h=canvas.clientHeight,dpr=Math.min(2,devicePixelRatio||1)
  if(!w||!h)return
  canvas.width=w*dpr;canvas.height=h*dpr;ctx.scale(dpr,dpr)
  const scale=Math.min(w,h)/(2*s.range),X=x=>w/2+(x-s.x)*scale,Y=y=>h/2-(y-s.y)*scale,xAt=p=>s.x+(p-w/2)/scale
  const left=xAt(0),right=xAt(w),low=s.y-h/(2*scale),high=s.y+h/(2*scale)
  const step=2**Math.ceil(Math.log2(25/scale))
  function segment(x,y,u,v,c,l=1){
    ctx.beginPath();ctx.strokeStyle=c;ctx.lineWidth=l;ctx.moveTo(x,y);ctx.lineTo(u,v);ctx.stroke()
  }
  ctx.font='11px system-ui';ctx.fillStyle='#405e79'
  for(let i=Math.ceil(left/step);i<=right/step;i++){
   const p=X(i*step);segment(p,0,p,h,i?'#d7e5ed':'#567590',i?1:1.5)
   if(i%2===0)ctx.fillText(num(i*step),p+3,Math.max(13,Math.min(h-2,Y(0)+14)))
  }
  for(let i=Math.ceil(low/step);i<=high/step;i++){
   const p=Y(i*step);segment(0,p,w,p,i?'#d7e5ed':'#567590',i?1:1.5)
   if(i&&i%2===0)ctx.fillText(num(i*step),Math.max(4,Math.min(w-24,X(0)+5)),p-3)
  }
  const dot=(x,y,c)=>{ctx.beginPath();ctx.fillStyle=c;ctx.arc(X(x),Y(y),4,0,Math.PI*2);ctx.fill()}
  const funcs=lines.filter(l=>l.f)
  for(const {f,color,rel} of funcs){
   let prev
   if(rel!=='='){
    for(let p=0;p<=w;p+=2){
      const y=Y(f(xAt(p)));if(Number.isFinite(y))segment(p,y,p,rel.includes('>')?0:h,color+'30',2)
    }
   }
   ctx.setLineDash(['>','<'].includes(rel)?[5,4]:[]);ctx.beginPath();ctx.strokeStyle=color;ctx.lineWidth=2.4
   for(let p=0;p<=w;p++){
    const py=Y(f(xAt(p)))
    if(Number.isFinite(py)&&Math.abs(py)<h*5){
      if(Number.isFinite(prev)&&Math.abs(py-prev)<h)ctx.lineTo(p,py)
      else ctx.moveTo(p,py)
    }
    prev=py
   }
   ctx.stroke();ctx.setLineDash([])
  }
  const info=[]
  const roots=(fn,g,title)=>{
    const diff=x=>fn(x)-g(x)
    let prev=diff(left)
    for(let p=1;p<=w&&info.length<10;p++){
      let a=xAt(p-1),b=xAt(p),v=diff(b)
      if((v===0&&prev!==0)||v*prev<0){
       for(let j=0;j<36;j++){const c=(a+b)/2;if(diff(a)*diff(c)<=0)b=c;else a=c}
       const y=fn(b)
       if(Math.abs(diff(b))<1e-6&&y>=low&&y<=high){
         const text=title+' ('+num(b)+', '+num(y)+')'
         if(!info.includes(text)){dot(b,y,'#124462');info.push(text)}
       }
      }
      prev=v
    }
  }
  const curves=funcs.filter(l=>l.rel==='=')
  if(curves.length===1)roots(curves[0].f,()=>0,'Тэг ≈')
  for(let i=0;i<curves.length;i++)for(let j=0;j<i;j++)roots(curves[i].f,curves[j].f,'Огтлолцол ≈')
  for(const l of lines)if(l.point)dot(...l.point,l.color)
  $('#coords').textContent=info.join(' · ')
  const rows=Array.from({length:7},(_,i)=>s.table+i)
  $('#tabValues').innerHTML='<table><thead><tr><th>x</th>'+funcs.map(l=>'<th>y'+(l.i+1)+'</th>').join('')+'</tr></thead><tbody>'+rows.map(x=>'<tr><td>'+x+'</td>'+funcs.map(l=>'<td>'+(Number.isFinite(l.f(x))?num(l.f(x)):'—')+'</td>').join('')+'</tr>').join('')+'</tbody></table>'
 }
 function schedule(){cancelAnimationFrame(frame);frame=requestAnimationFrame(draw)}
 function inputs(){
  $('.expressions').innerHTML=s.expr.map((expr,i)=>`<div><input aria-label="Илэрхийлэл ${i+1}" data-line="${i}" style="--color:${colors[i]}" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="120" placeholder="${i?'y = …':'y=x^2 эсвэл 2+3'}" value="${esc(expr)}"><output id="val${i}" aria-live="polite"></output></div>`).join('')
  $('#addLine').disabled=s.expr.length>=6;chosen=Math.min(chosen,s.expr.length-1)
  schedule()
 }
 function close(){
  observer?.disconnect();cancelAnimationFrame(frame);panel.onclick=panel.oninput=panel.onfocusin=panel.onkeydown=null
  main.inert=false;$('header').inert=false;$('footer').inert=false
 }
 function open(ctx,demo){
  close();drag=null;context=ctx;chosen=0;panel.scrollTop=0
  if(demo)states[ctx]={...blank(),expr:demo.slice()}
  s=states[ctx]??=blank()
  panel.innerHTML=`<div class="calcHead"><b>Nomad тооны машин</b><input class="resize" type="range" min="350" max="590" value="${panel.offsetWidth}" aria-label="Самбарын өргөн">
    <button class="btn square" data-act="closeCalc" aria-label="Хаах">${I('close')}</button></div>
    <small>Бие даасан тооны машин · <a class="textlink" target="_blank" rel="noreferrer" href="https://www.desmos.com/calculator">Desmos нээх ${I('up')}</a></small>
    <div class="graph"><canvas tabindex="0" aria-label="График. Сумтай товчоор зөөж, нэмэх ба хасах товчоор хэмжээг өөрчилнө. Доор утгын хүснэгт бий."></canvas>
    <div class="row">${['+','−','⌂'].map((k,i)=>`<button data-zoom="${i}" aria-label="${['Томруулах','Жижигрүүлэх','Эхний хүрээ'][i]}">${k}</button>`).join('')}</div></div>
    <small id="coords"></small><div class="expressions"></div>
    <div class="row"><button class="btn small" id="addLine">+ Мөр</button><button class="btn small" id="unit">${s.deg?'Градус':'Радиан'}</button><button class="btn small" id="clearCalc">Цэвэрлэх</button></div>
    <label id="parameter">a = <span>${s.a}</span><input type="range" min="-20" max="20" step=".1" value="${s.a}" aria-label="Параметр a"></label>
    <details ${demo?'open':''}><summary>Утгын хүснэгт</summary><label>Эхний x<input id="startX" type="number" step="1" value="${s.table}"></label><div id="tabValues"></div></details>
    <details ${demo?.some(v=>v.startsWith('(')&&v.includes(','))?'open':''}><summary>Регресс</summary><small>2–5 цэгийг (x,y) гэж тус тусад нь оруулна. Загвар сонгоход цэгүүдийг хадгалж, бусад мөрийг шинэчилнэ.</small><div class="row"><button data-fit="1" class="btn small">Шугаман</button><button data-fit="2" class="btn small">Квадрат</button></div><output id="fitMsg"></output></details>
    <details open><summary>Шинжлэх ухааны тооцоолол</summary><div class="keys">${['x','^','sqrt(','(',')','sin(','cos(','tan(','pi','abs(','7','8','9','/','⌫','4','5','6','*','^2','1','2','3','-','a','0','.','+','log(','='].map(k=>`<button data-insert="${k}">${k}</button>`).join('')}</div></details>
    <small>Мөр бүрд y=f(x), (x,y) цэг, y&gt;… эсвэл тоон илэрхийлэл бич. log нь натурал логарифм. Графикийн цэгүүд ойролцоо. Шүргэлцэх болон дэлгэцээс гаднах шийд харагдахгүй байж болно. Хүснэгтэд хилийн утга гарна.</small>`
  canvas=$('#calc canvas')
  function modal(){
   const isSmall=innerWidth<900
   main.inert=isSmall;$('header').inert=isSmall;$('footer').inert=isSmall
   panel.setAttribute('role',isSmall?'dialog':'complementary')
   panel.setAttribute('aria-modal',String(isSmall))
   schedule()
  }
  observer=new ResizeObserver(modal);observer.observe(canvas)
  inputs();modal();persist()
  panel.querySelector('[data-act=closeCalc]').focus()
  function zoom(i){
   if(i===2){s.x=0;s.y=0;s.range=10}else s.range=Math.min(100000,Math.max(.02,s.range*(i?2:.5)))
   schedule();persist()
  }
  canvas.onpointerdown=e=>{drag=[e.clientX,e.clientY,s.x,s.y];canvas.setPointerCapture(e.pointerId)}
  canvas.onpointermove=e=>{
   if(!drag)return
   const scale=2*s.range/Math.min(canvas.clientWidth,canvas.clientHeight)
   s.x=drag[2]-(e.clientX-drag[0])*scale;s.y=drag[3]+(e.clientY-drag[1])*scale;schedule()
  }
  canvas.onlostpointercapture=()=>{drag=null;persist()}
  panel.onkeydown=e=>{
   if(e.key==='Tab'&&innerWidth<900){
    const items=[...panel.querySelectorAll('input,button,canvas,summary')].filter(x=>x.offsetWidth&&!x.disabled)
    if(!e.shiftKey&&e.target===items.at(-1)){e.preventDefault();items[0].focus()}
    if(e.shiftKey&&e.target===items[0]){e.preventDefault();items.at(-1).focus()}
   }
   if(e.target!==canvas)return
   const action=['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','+','-','Home'].indexOf(e.key)
   if(action<0)return
   e.preventDefault()
   if(action>=4)return zoom(action-4)
   s[action<2?'y':'x']+=s.range/4*[1,-1,-1,1][action];schedule();persist()
  }
  panel.onfocusin=e=>{if(e.target.dataset.line)chosen=+e.target.dataset.line}
  panel.oninput=e=>{
   const t=e.target
   if(t.dataset.line)s.expr[t.dataset.line]=t.value
   if(t.id==='startX')s.table=Math.min(1e8,Math.max(-1e8,Math.round(+t.value||0)))
   if(t.matches('.resize'))document.documentElement.style.setProperty('--cw',t.value+'px')
   if(t.matches('#parameter input')){$('#parameter span').textContent=t.value;s.a=+t.value}
   schedule();persist()
  }
  panel.onclick=e=>{
   const b=e.target.closest('button');if(!b)return
   const k=b.dataset.insert
   if(b.dataset.fit)return fit(+b.dataset.fit)
   if(b.dataset.zoom!=null)zoom(+b.dataset.zoom)
   if(b.id==='unit'){s.deg=!s.deg;b.textContent=s.deg?'Градус':'Радиан';schedule()}
   if(b.id==='clearCalc'){states[context]=blank();open(context);return}
   if(b.id==='addLine'&&s.expr.length<6){s.expr.push('');inputs();panel.querySelectorAll('[data-line]')[s.expr.length-1].focus()}
   if(k){
    const el=panel.querySelectorAll('[data-line]')[chosen];el.focus()
    const a=el.selectionStart,b=el.selectionEnd
    if(k==='⌫')el.setRangeText('',a===b?Math.max(0,a-1):a,b,'end')
    else if(el.value.length+k.length<=120)el.setRangeText(k,a,b,'end')
    s.expr[chosen]=el.value;schedule()
   }
   persist()
  }
 }
 return {open,close,reset(){states={}},newSession(){delete states.practice;persist()}}
})()
