const {test}=require('node:test'),assert=require('node:assert/strict'),c=require('../web/core.js')
test('accepted numeric formats and malformed answers',()=>{
 for(const v of ['−.5','-0,50','-1 / 2','-2/4'])assert.equal(c.parse(v),-.5)
 for(const v of ['','+','4/0','x','1,2,3','0x10','Infinity','NaN','1 4','1e2','1.5/2','1/2/3'])assert.equal(c.parse(v),null)
 assert.equal(c.correct({choices:[],accepted_answers:['1/2']},'0.50001'),false)
 assert.equal(c.correct({choices:[],accepted_answers:['1/2']},'.5'),true)
})
test('v1 aliases merge without losing counts, newest outcome wins',()=>{
 const old={qb:{a:{n:2,c:1,t:11,ok:true},b:{n:1,c:0,t:12,ok:false}},bm:{a:true}}
 const d=c.migrate(old,{a:'b'});assert.equal(d.records.b.n,3);assert.equal(d.records.b.c,1);assert.equal(d.records.b.ok,false);assert.ok(d.stars.b)
})
test('misses trigger 1, 3, 7 days, early work does not skip a checkpoint',()=>{
 const d=c.fresh(),day=c.DAY
 c.record(d,'x',false,100,0)
 for(const [t,due] of [[.5,1],[1,3],[3,7],[7,null]]){
  c.record(d,'x',true,100,t*day);assert.equal(d.records.x.due,due?due*day:null)
 }
 c.record(d,'x',false,300,9*day);assert.equal(d.records.x.due,10*day)
 assert.equal(d.records.x.ms,800);assert.equal(d.records.x.n,6);assert.equal(d.records.x.c,4)
})
test('selection diversifies families and excludes seen items when possible',()=>{
 const pool=['m-a-1','m-a-2','m-b-1','m-c-1'].map(id=>({id,skill:id[2]}))
 for(let i=0;i<50;i++){
  const set=c.select(pool,{'m-c-1':{}},2)
  assert.equal(new Set(set.map(id=>id[2])).size,2)
  assert.ok(!set.includes('m-c-1'))
 }
})
