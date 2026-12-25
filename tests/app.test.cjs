const {test}=require('node:test');const assert=require('node:assert/strict');const fs=require('node:fs');const {JSDOM}=require('jsdom');
const data=require('../data/quest-audit.json');
function boot(saved){let html=fs.readFileSync('index.html','utf8').replace(/<script src="[^"]+"><\/script>/g,'');let inline=html.match(/<script>([\s\S]*?)<\/script>/)[1];html=html.replace(/<script>[\s\S]*?<\/script>/,'');const dom=new JSDOM(html,{url:'https://test.example/xeno-tracker/',runScripts:'outside-only',pretendToBeVisual:true});const w=dom.window;w.HTMLElement.prototype.scrollIntoView=function(){};w.scrollTo=()=>{};w.alert=m=>{throw Error(m)};if(saved)w.localStorage.setItem('xeno-tracker-v1',JSON.stringify(saved));w.eval(fs.readFileSync('theme.js','utf8'));w.QUEST_AUDIT=data;w.eval(fs.readFileSync('heart-to-hearts.js','utf8'));w.eval(fs.readFileSync('availability.js','utf8'));w.eval(inline);return dom;}
const saved=()=>({items:data.quests.slice(0,12).map((q,i)=>({id:q.id,area:q.area,name:q.name,done:i<3,details:[['Requirements',q.original.Requirements||'None']],custom:{keep:true}})),selected:'All objectives',category:'Quests',availability:'all',history:[{id:data.quests[0].id,previous:false}],customTop:{keep:true},scroll:20});
test('v1 load/save preserves IDs, progress, unknown fields, history and key',()=>{let original=saved(),dom=boot(original),w=dom.window;w.document.getElementById('chapter').value='9';w.document.getElementById('chapter').dispatchEvent(new w.Event('change'));let after=JSON.parse(w.localStorage.getItem('xeno-tracker-v1'));assert.deepEqual(after.items,original.items);assert.deepEqual(after.customTop,original.customTop);assert.deepEqual(after.history,original.history);assert.equal(after.scroll,20);assert.equal(w.localStorage.length,1);dom.window.close()});
test('title expansion does not complete; checkbox completion and persistent undo work',()=>{let dom=boot(saved()),w=dom.window,d=w.document;const before=JSON.parse(w.localStorage.getItem('xeno-tracker-v1')).items.filter(x=>x.done).length;d.querySelector('article summary').click();assert.equal(JSON.parse(w.localStorage.getItem('xeno-tracker-v1')).items.filter(x=>x.done).length,before);let c=d.querySelector('article .checkzone input');c.checked=true;c.dispatchEvent(new w.Event('change'));assert.equal(JSON.parse(w.localStorage.getItem('xeno-tracker-v1')).items.filter(x=>x.done).length,before+1);d.getElementById('historyUndo').click();assert.equal(JSON.parse(w.localStorage.getItem('xeno-tracker-v1')).items.filter(x=>x.done).length,before);dom.window.close()});
test('milestones populate, changes persist, new view crosses areas, review clears candidates',()=>{let source=saved();source.items=data.quests.filter(q=>q.unlock.milestone&&!q.unlock.completedQuests.length&&!q.unlock.acceptedQuests.length).map(q=>({...q,done:false,details:[]}));let dom=boot(source),w=dom.window,d=w.document;assert.ok(d.querySelectorAll('#milestoneList input').length>20);for(const c of d.querySelectorAll('#milestoneList input')){c.checked=true;c.dispatchEvent(new w.Event('change'))}let tab=[...d.querySelectorAll('#category button')].find(x=>x.textContent==='Newly available');tab.click();assert.ok(d.querySelectorAll('article').length>0);assert.ok(new Set([...d.querySelectorAll('article .meta')].map(x=>x.textContent.split(' · ')[0])).size>1);d.getElementById('reviewUnlocks').click();assert.equal(d.querySelectorAll('article').length,0);dom.window.close()});
test('one event editor preserves progress and allows confirmations to be corrected',()=>{
 const original=saved(),dom=boot(original),w=dom.window,d=w.document;
 assert.equal(d.getElementById('quickQuestions'),null);assert.equal(d.getElementById('applyQuick'),null);
 const checkbox=d.querySelector('#milestoneList input'),panel=checkbox.closest('details');assert.equal(panel.open,false);panel.querySelector('summary').click();assert.equal(panel.open,true);
 checkbox.checked=true;checkbox.dispatchEvent(new w.Event('change'));
 let after=JSON.parse(w.localStorage.getItem('xeno-tracker-v1'));assert.deepEqual(after.items,original.items);assert.deepEqual(after.customTop,original.customTop);
 const confirmed=Object.keys(after.auditState.reached);assert.equal(confirmed.length,1);assert.equal(after.auditState.reached[confirmed[0]],true);
 checkbox.checked=false;checkbox.dispatchEvent(new w.Event('change'));after=JSON.parse(w.localStorage.getItem('xeno-tracker-v1'));assert.equal(after.auditState.reached[confirmed[0]],false);assert.deepEqual(after.items,original.items);dom.window.close();
});
test('quest giver is visible in the summary and practical fields precede tracking tools',()=>{
 const source=saved(),x=source.items[4];x.details=[['Objectives','Collect the items.'],['Requirements','Meet the requirements.'],['Quest Giver','Kantz'],['Time and Location','Military District, daytime'],['Custom note','Keep this field']];
 const dom=boot(source),w=dom.window,d=w.document,card=[...d.querySelectorAll('article')].find(el=>el.dataset.item===x.id);
 assert.equal(card.querySelector('details').open,false);assert.equal(card.querySelector('summary .quest-giver').textContent,'From Kantz');assert.ok(!card.querySelector('summary').textContent.includes('Story checkpoint not confirmed'));
 card.querySelector('summary').click();const body=card.querySelector('.detailbody'),headings=[...body.children].filter(el=>el.classList.contains('field')).map(el=>el.querySelector('h4').textContent);
 assert.deepEqual(headings,['Quest Giver','Time and Location','Requirements','Objectives','Custom note']);assert.ok(body.firstElementChild.classList.contains('field'));assert.equal(body.querySelector('.more-actions').open,false);
 assert.deepEqual(JSON.parse(w.localStorage.getItem('xeno-tracker-v1')).items,source.items);dom.window.close();
});
test('before moving on bypasses stage filters and keeps uncertain deadlines visible',()=>{
 const source=saved();source.items=data.quests.filter(q=>q.expiry.milestone).slice(0,5).map(q=>({...q,done:false,details:[],timed:true}));source.items.push({id:'unknown',area:'Custom',name:'Unknown timed quest',done:false,timed:true,details:[]});source.availability='known';
 const dom=boot(source),w=dom.window,d=w.document;
 [...d.querySelectorAll('#category button')].find(b=>b.textContent==='Before moving on').click();
 assert.equal(d.getElementById('cutoffPanel').hidden,false);assert.equal(d.querySelectorAll('article').length,6);
 d.getElementById('cutoff').value='unknown';d.getElementById('cutoff').dispatchEvent(new w.Event('change'));
 assert.equal(d.querySelectorAll('article').length,1);assert.match(d.querySelector('article').textContent,/Deadline unverified/);assert.equal(d.getElementById('cutoffDescription').closest('details').open,false);dom.window.close();
});
test('prerequisite jump opens exact quest and back restores filters without changing progress',()=>{
 const q=data.quests.find(q=>q.unlock.completedQuests.length),target=data.quests.find(z=>z.id===q.unlock.completedQuests[0]),source=saved();
 source.items=[q,target].map(q=>({id:'custom-'+q.id,area:q.area,name:q.name,done:false,details:[]}));source.selected=q.area;source.search=q.name;
 const dom=boot(source),w=dom.window,d=w.document;const original=JSON.stringify(source.items);
 let card=[...d.querySelectorAll('article')].find(el=>el.dataset.item==='custom-'+q.id);card.querySelector('summary').click();const chain=[...card.querySelectorAll('.audit-evidence')].find(el=>el.querySelector('summary').textContent.startsWith('Prerequisite chain'));chain.querySelector('summary').click();chain.querySelector('button').click();
 assert.equal(d.getElementById('backToQuest').hidden,false);assert.ok([...d.querySelectorAll('article')].find(el=>el.dataset.item==='custom-'+target.id).querySelector('details').open);
 d.getElementById('backToQuest').click();assert.equal(d.getElementById('search').value,q.name);assert.equal(d.getElementById('area').value,q.area);assert.equal(d.getElementById('unfinished').checked,true);assert.equal(d.getElementById('backToQuest').hidden,true);
 assert.equal(JSON.stringify(JSON.parse(w.localStorage.getItem('xeno-tracker-v1')).items),original);dom.window.close();
});
test('new engine URL bypasses an older worker cache and is included offline',()=>{
 const html=fs.readFileSync('index.html','utf8'),worker=fs.readFileSync('sw.js','utf8');
 const url=html.match(/src="(availability\.js\?[^"]+)"/)[1];assert.ok(worker.includes("'./"+url+"'"));assert.ok(worker.includes('xeno-v5.10'));
});
test('all 63 missing Heart-to-Heart affinity requirements display without rewriting imported progress',()=>{
 const hearts=require('../data/heart-to-hearts.json');assert.equal(hearts.entries.length,63);assert.equal(new Set(hearts.entries.map(x=>x.name)).size,63);
 const source=saved();source.category='Heart-to-Hearts';source.items=hearts.entries.map((e,i)=>({id:'Heart-to-Hearts:'+i,area:'Heart-to-Hearts',name:e.name,done:i===0,details:[['Characters',e.characters],['Location','Original location'],['Prerequisites','Original prerequisite']],custom:{keep:true}}));source.unfinished=false;
 const dom=boot(source),w=dom.window,d=w.document;const cards=[...d.querySelectorAll('article')];assert.equal(cards.length,63);
 for(const [i,card] of cards.entries()){assert.equal(card.querySelector('details').open,false);assert.equal(card.querySelector('.heart-requirement').textContent,'Required affinity: '+hearts.entries[i].requiredAffinity);assert.equal(card.querySelector('.heart-affinity-field p').textContent,hearts.entries[i].requiredAffinity)}
 d.getElementById('chapter').dispatchEvent(new w.Event('change'));assert.deepEqual(JSON.parse(w.localStorage.getItem('xeno-tracker-v1')).items,source.items);dom.window.close();
});
test('explicit imported affinity wins and unmatched heart-to-hearts stay unknown',()=>{
 const hearts=require('../data/heart-to-hearts.json').entries,source=saved();source.category='Heart-to-Hearts';source.items=[{id:'explicit',area:'Heart-to-Hearts',name:hearts[0].name,done:false,details:[['Affinity','Custom requirement'],['Characters',hearts[0].characters]]},{id:'unknown',area:'Heart-to-Hearts',name:'Unmapped conversation',done:false,details:[]},{id:'wrong-pair',area:'Heart-to-Hearts',name:hearts[1].name,done:false,details:[['Characters','Unrelated, Characters']]}];
 const dom=boot(source),d=dom.window.document,cards=[...d.querySelectorAll('article')];assert.equal(cards[0].querySelector('.heart-requirement').textContent,'Required affinity: Custom requirement');assert.match(cards[1].querySelector('.heart-requirement').textContent,/Unknown/);assert.match(cards[2].querySelector('.heart-requirement').textContent,/Unknown/);dom.window.close();
});
test('Heart-to-Heart supplemental data is included in the offline cache',()=>{
 const html=fs.readFileSync('index.html','utf8'),worker=fs.readFileSync('sw.js','utf8');const url=html.match(/src="(heart-to-hearts\.js\?[^"]+)"/)[1];assert.ok(worker.includes("'./"+url+"'"));
});
test('all Heart-to-Hearts provide verified location and answer help, closed until requested',()=>{
 const hearts=require('../data/heart-to-hearts.json').entries,source=saved();source.category='Heart-to-Hearts';source.items=hearts.map((e,i)=>({id:'hearts-'+i,area:'Heart-to-Hearts',name:e.name,done:false,details:[['Characters',e.characters],['Location','Original location'],['Prerequisites','Original prerequisite']]}));
 const dom=boot(source),w=dom.window,d=w.document,cards=[...d.querySelectorAll('article')];let nightCount=0;
 for(const [i,card] of cards.entries()){
  const e=hearts[i];assert.ok(e.locationHint);assert.equal(e.answerStatus,'verified');assert.equal(e.answerOptions.length,2);assert.ok(e.answerOptions.every(x=>x===1||x===2));
  assert.equal(card.querySelector('.heart-location-field p').textContent,e.locationHint);const help=card.querySelector('.heart-answers');assert.equal(help.open,false);assert.equal(card.querySelector('summary .heart-answers'),null);assert.equal(help.querySelectorAll('ol li').length,2);
  if(e.timeOfDay==='Night'){nightCount++;assert.equal(card.querySelector('.heart-time').textContent,'Night only')}else assert.equal(card.querySelector('.heart-time'),null);
 }
 assert.equal(nightCount,6);assert.deepEqual(hearts[0].answerOptions,[2,1]);
 cards[0].querySelector('details').open=true;cards[0].querySelector('.heart-answers summary').click();assert.equal(cards[0].querySelector('.heart-answers').open,true);assert.match(cards[0].querySelector('.heart-answers li').textContent,/Bottom option \(2\)/);
 d.getElementById('chapter').dispatchEvent(new w.Event('change'));assert.deepEqual(JSON.parse(w.localStorage.getItem('xeno-tracker-v1')).items,source.items);dom.window.close();
});
test('theme switches instantly and survives other saves and reopening without changing progress',()=>{
 const source=saved(),dom=boot(source),w=dom.window,d=w.document;assert.equal(d.documentElement.dataset.theme,'system');
 const select=d.getElementById('theme');select.value='dark';select.dispatchEvent(new w.Event('change'));assert.equal(d.documentElement.dataset.theme,'dark');assert.equal(d.querySelector('meta[name="theme-color"]').content,'#15161a');
 d.getElementById('chapter').dispatchEvent(new w.Event('change'));const after=JSON.parse(w.localStorage.getItem('xeno-tracker-v1'));assert.equal(after.theme,'dark');assert.deepEqual(after.items,source.items);assert.deepEqual(after.customTop,source.customTop);dom.window.close();
 const reopened=boot(after);assert.equal(reopened.window.document.getElementById('theme').value,'dark');const light=reopened.window.document.getElementById('theme');light.value='light';light.dispatchEvent(new reopened.window.Event('change'));assert.equal(reopened.window.document.documentElement.dataset.theme,'light');assert.equal(reopened.window.document.querySelector('meta[name="theme-color"]').content,'#f5f5f7');reopened.window.close();
});
test('theme works before import without inventing checklist progress and is cached offline',()=>{
 const dom=boot(),w=dom.window,d=w.document;d.getElementById('theme').value='dark';d.getElementById('theme').dispatchEvent(new w.Event('change'));assert.deepEqual(JSON.parse(w.localStorage.getItem('xeno-tracker-v1')),{theme:'dark'});assert.equal(d.getElementById('setup').hidden,false);dom.window.close();
 assert.ok(fs.readFileSync('sw.js','utf8').includes('./theme.js?v=5.7'));
});

test('Next Up combines cross-area reviews with local hearts and updates on completion',()=>{
 const state=saved();
 const quest=data.quests.find(q=>q.id==='Colony 9:6');
 const prior=data.quests.find(q=>q.id===quest.unlock.completedQuests[0]);
 const item=(q,extra={})=>({id:q.id,name:q.name,area:q.area,details:[],done:false,...extra});
 state.items=[
  item(prior,{done:true}),item(quest),
  item({id:'heart',area:'Heart-to-Hearts',name:'Sunrise in the Park'}),
  item({id:'pin',area:'Elsewhere',name:'Pinned task'},{pinned:true}),
  item({id:'deadline',area:'Elsewhere',name:'Timed task'},{timed:true}),
  item({id:'skip',area:'Elsewhere',name:'Excluded'},{status:'missed',pinned:true})
 ];
 state.history=[{id:prior.id,previous:false}];
 state.auditState={reached:{[quest.unlock.milestone]:true}};
 state.selected='Colony 9';
 const dom=boot(state),doc=dom.window.document;
 [...doc.querySelectorAll('#category button')].find(b=>b.textContent==='Next Up').click();
 const list=doc.getElementById('list');
 assert.match(list.textContent,/Prerequisite recently completed/);
 assert.match(list.textContent,/Deadline unverified/);
 assert.match(list.textContent,/Sunrise in the Park/);
 assert.equal(list.querySelectorAll('article').length,4);
 list.querySelector('[data-item="pin"] input').click();
 assert.doesNotMatch(list.textContent,/Pinned task/);
 doc.getElementById('undo').click();
 assert.match(list.textContent,/Pinned task/);
 dom.window.close();
});

test('NPC Finder shows names and toggles schedules without listing quests',()=>{
 const state=saved();
 state.items=[
  {id:'npc',area:'All Named NPCs',name:'Désirée',done:true,details:[['Location','Town Square']]},
  {id:'job',area:'Colony 9',name:'Synthetic errand',done:true,details:[['Quest Giver','Desiree'],['Time and Location','Market 06:00 to 15:00']]},
  {id:'other',area:'All Named NPCs',name:'Other',done:false,details:[]}
 ];
 const dom=boot(state),doc=dom.window.document;
 const list=doc.getElementById('list'),search=doc.getElementById('search');
 [...doc.querySelectorAll('#category button')].find(b=>b.textContent==='NPC Finder').click();
 assert.equal(list.children.length,2);
 for(const query of ['desiree','town square','colony 06:00','errand']){
  search.value=query;
  search.dispatchEvent(new dom.window.Event('input'));
  assert.equal(list.children.length,1);
  assert.match(list.textContent,/Désirée/);
  assert.match(list.textContent,/Market/);
 }
 const card=list.querySelector('details');
 const name=card.querySelector('summary');
 assert.equal(name.textContent,'Désirée');
 assert.equal(card.open,false);
 name.click();
 assert.equal(card.open,true);
 assert.match(card.textContent,/Market 06:00 to 15:00/);
 assert.doesNotMatch(card.textContent,/Synthetic errand|Quests given|Completed/);
 assert.equal(card.querySelector('button'),null);
 name.click();
 assert.equal(card.open,false);
 assert.deepEqual(JSON.parse(dom.window.localStorage.getItem('xeno-tracker-v1')).items,state.items);
 dom.window.close();
});

test('mobile navigation and filter chips leave progress intact',()=>{
 const original=saved();
 original.items[4].pinned=true;
 const {window:w}=boot(original);
 const d=w.document;
 const click=selector=>d.querySelector(selector).click();
 click('#filterToggle');
 assert.equal(d.querySelector('#moreFilters').hidden,false);
 click('#timed');
 click('#chips [aria-label="Remove Timed only"]');
 assert.equal(d.querySelector('#timed').checked,false);
 click('[data-view="Pinned"]');
 assert.equal(d.querySelector('#viewTitle').textContent,'Pinned');
 assert.equal(d.querySelector('article').dataset.item,original.items[4].id);
 click('[data-view="NPC Finder"]');
 click('[data-view="Quests"]');
 click('#story');
 assert.equal(d.querySelector('#milestonePanel').open,true);
 assert.equal(d.querySelector('#milestonePanel details').open,false);
 const after=JSON.parse(w.localStorage.getItem('xeno-tracker-v1'));
 for(const field of ['items','history','customTop'])assert.deepEqual(after[field],original[field]);
 w.close();
});
