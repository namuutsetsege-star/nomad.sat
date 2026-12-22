'use strict'
const Core=(()=>{
 const DAY=86400000
 const parse=v=>{
   const s=String(v??'').trim().replace(/−/g,'-').replace(',','.').replace(/\s*\/\s*/,'/')
   if(s.length>24 || !/^[-+]?(?:\d+(?:\.\d*)?|\.\d+|\d+\/\d+)$/.test(s))return null
   const [a,b='1']=s.split('/')
   if(+b===0||!Number.isFinite(+a/+b))return null
   return +a/+b
 }
 function correct(q,value){
   if(q.choices.length)return value===q.correct_answer
   const n=parse(value)
   return n!==null && q.accepted_answers.some(a=>parse(a)!==null&&Math.abs(parse(a)-n)<=Number.EPSILON*Math.abs(n)*2)
 }
 const fresh=()=>({records:{},stars:{},done:{},history:[],plan:null,run:null,quiz:[],reasons:{}})
 function migrate(old,aliases){
   const data=fresh()
   if(!old)return data
   for(const [id,item] of Object.entries(old.qb||{})){
     const k=aliases[id]||id,prev=data.records[k]||{n:0,c:0,t:0}
     data.records[k]={...(item.t>prev.t?item:prev),n:prev.n+item.n,c:prev.c+item.c}
   }
   for(const [id,v] of Object.entries(old.bm||{}))if(v)data.stars[aliases[id]||id]=true
   data.done=old.done||{};data.plan=old.plan||null
   data.quiz=old.scores||[]
   data.legacy=(old.tests||[]).map(t=>({d:t.d,summary:t.mods?.map(m=>m.c+'/'+m.t).join(' · ')}))
   data.wasActive=!!old.active
   return data
 }
 function record(data,id,ok,ms,time=Date.now()){
   const r=data.records[id]||{n:0,c:0}
   r.n++;r.c+=Number(ok);r.t=time;r.ok=ok
   r.ms=(r.ms||0)+Math.max(0,ms);r.timed=(r.timed||0)+1
   if(!ok){r.start=time;r.step=0;r.due=time+DAY}
   else if(r.due&&time>=r.due){
     r.step++
     r.due=r.step>=3?null:Math.max(time+DAY,r.start+DAY*[1,3,7][r.step])
   }
   data.records[id]=r
 }
 function select(pool,records,n){
   const shuffled=pool.slice()
   for(let i=shuffled.length-1;i>0;i--){
     const j=Math.floor(Math.random()*(i+1));[shuffled[i],shuffled[j]]=[shuffled[j],shuffled[i]]
   }
   const used={},topics={}
   return shuffled.sort((a,b)=>!!records[a.id]-!!records[b.id]).map(q=>{
     const fam=q.id.startsWith('m-')?q.id.split('-')[1]:q.pattern
     used[fam]=(used[fam]||0)+1;topics[q.skill]=(topics[q.skill]||0)+1
     return {q,w:(records[q.id]?100000:0)+used[fam]*100+topics[q.skill]}
   }).sort((a,b)=>a.w-b.w).slice(0,n).map(x=>x.q.id)
 }
 return {parse,correct,record,migrate,select,fresh,DAY}
})()
if(typeof module!=='undefined')module.exports=Core
