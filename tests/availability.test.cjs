const {test}=require('node:test');const assert=require('node:assert/strict');
const data=require('../data/quest-audit.json');const {create}=require('../availability.js');const a=create(data);
const item=q=>({id:q.id,area:q.area,name:q.name,done:false,details:[]});const items=data.quests.map(item);
const get=name=>items.find(x=>x.name===name);const state=()=>({reached:{},confirmed:{},accepted:{},reviewed:{}});
test('480 immutable source rows, unique identity and 25 symmetric pairs',()=>{
 assert.equal(data.quests.length,480);assert.equal(new Set(data.quests.map(q=>q.id)).size,480);
 let edges=0;for(const q of data.quests){for(const id of q.exclusiveWith){edges++;assert.ok(data.quests.find(z=>z.id===id).exclusiveWith.includes(q.id))}assert.deepEqual(q.original,require('../data/original-quests.json').find(z=>z.id===q.id).original)}assert.equal(edges,50);
});
test('early-area late quest waits for its own sourced milestone',()=>{const x=get('Birthday Shoes'),s=state();assert.equal(a.assess(x,items,s).code,'pending');assert.equal(a.assess({...x,area:'Other area'},items,s).code,'unknown');s.reached[a.match(x).unlock.milestone]=true;assert.equal(a.assess(x,items,s).code,'prerequisite')});
test('unknown is explicit and cannot become available merely from chapter or region',()=>{const x=items.find(x=>!a.match(x).unlock.milestone);assert.equal(a.assess(x,items,{chapter:17,reached:{}}).code,'unknown')});
test('guide checkpoint creates candidate, never asserts availability',()=>{const x=items.find(x=>a.match(x).unlock.basis==='supplementary-guide-checkpoint'&&!a.match(x).unlock.completedQuests.length&&!a.match(x).unlock.acceptedQuests.length);let s=state();s.reached[a.match(x).unlock.milestone]=true;assert.equal(a.assess(x,items,s).code,'check');assert.ok(a.fresh(x,items,s));s.reviewed[x.id]='check';assert.ok(!a.fresh(x,items,s));s.confirmed[x.id]=true;assert.equal(a.assess(x,items,s).code,'available');assert.ok(a.fresh(x,items,s));});
test('alternatives derive reversibly without modifying progress',()=>{let copy=structuredClone(items);let x=copy.find(x=>x.name==='Romantic Notions of a Boy'),y=copy.find(x=>x.name==='Romantic Notions of a Girl');y.done=true;const before=JSON.stringify(copy);assert.equal(a.assess(x,copy).code,'alternative');assert.equal(JSON.stringify(copy),before);y.done=false;assert.notEqual(a.assess(x,copy).code,'alternative');x.done=y.done=true;assert.equal(a.assess(x,copy).code,'conflict')});
test('expiry warning preserves completion and never marks missed',()=>{let x=get('The History of Mechonis'),s=state();s.reached[a.match(x).expiry.milestone]=true;assert.equal(a.assess(x,items,s).code,'expiry');assert.equal(x.status,undefined);assert.equal(a.assess({...x,done:true},items,s).code,'done')});
test('quest-based expiry and accepted prerequisites remain separate',()=>{let copy=structuredClone(items);let x=copy.find(x=>x.name==='Protect the Capital!'),b=copy.find(x=>x.name==='Brave Actions');b.done=true;assert.equal(a.assess(x,copy).code,'expiry');});
test('row IDs can change; metadata joins by exact area/name, generic names cannot cross areas',()=>{const x=get('Birthday Shoes');assert.equal(a.match({...x,id:'custom:1'}).name,'Birthday Shoes');assert.notEqual(a.match({area:'Colony 9',name:'Collection Quest 1'}).id,a.match({area:'Tephra Cave',name:'Collection Quest 1'}).id)});
test('deadline review keeps unknown and disputed timing explicit and respects completed alternatives',()=>{
 const copy=structuredClone(items),x=copy.find(x=>x.name==='The History of Mechonis');
 assert.equal(a.deadline({...x,done:true},copy),null);assert.ok(a.deadline(x,copy).key);
 assert.equal(a.deadline({id:'custom',area:'custom',name:'custom',done:false,timed:true},copy).key,'unknown');
 assert.equal(a.deadline(get('Vidian Rescue Mission'),items),null);
 const disputed=items.find(x=>a.match(x).expiry.status==='source-discrepancy');assert.ok(a.deadline(disputed,items).uncertain);
 const boy=copy.find(x=>x.name==='Romantic Notions of a Boy'),girl=copy.find(x=>x.name==='Romantic Notions of a Girl');girl.done=true;assert.equal(a.deadline(boy,copy),null);
});
test('quick setup asks at most three relevant questions and never assumes other events',()=>{
 const s=state(),questions=a.questions(items,s);assert.equal(questions.length,3);s.reached[questions[0].id]=true;
 assert.ok(!a.questions(items,s).some(q=>q.id===questions[0].id));assert.equal(Object.keys(s.reached).length,1);
 for(const q of a.questions(items,s,'cutoffs'))assert.ok(data.quests.some(x=>x.expiry.milestone===q.id));
 assert.equal(a.questions(items,s,'story','a term absent from all source labels').length,0);
});
test('prerequisite trees distinguish completion from acceptance, missing imports and cycles',()=>{
 const first=structuredClone(data.quests[0]),second=structuredClone(data.quests[1]);first.unlock.completedQuests=[second.id];first.unlock.acceptedQuests=[];second.unlock.completedQuests=[first.id];second.unlock.acceptedQuests=[];
 const engine=create({quests:[first,second],milestones:[]}),copy=[item(first),item(second)];
 let edges=engine.prerequisites(copy[0],copy);assert.equal(edges[0].satisfied,false);assert.ok(edges[0].children[0].cycle);
 assert.equal(engine.prerequisites(copy[0],[copy[0]])[0].target,undefined);
 copy[1].done=true;assert.ok(engine.prerequisites(copy[0],copy)[0].satisfied);
 first.unlock.completedQuests=[];first.unlock.acceptedQuests=[second.id];copy[1].done=false;
 assert.ok(engine.prerequisites(copy[0],copy,{accepted:{[copy[1].id]:true}})[0].satisfied);
});
