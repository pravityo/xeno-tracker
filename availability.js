/* Audit sidecar: never changes imported checklist items or their identifiers. */
(function(root){
 const normalize=s=>String(s).normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]/g,'');
 function create(data){
  const byIdentity=new Map(data.quests.map(q=>[normalize(q.area)+'|'+normalize(q.name),q]));
  const match=item=>byIdentity.get(normalize(item.area)+'|'+normalize(item.name))||null;
  const find=(id,items)=>{const q=data.quests.find(q=>q.id===id);return q?items.find(x=>normalize(x.area)===normalize(q.area)&&normalize(x.name)===normalize(q.name)):null};
  function assess(item,items,state={}){
   const q=match(item); if(!q)return {code:'unknown',label:'Timing not audited',candidate:false};
   const partners=q.exclusiveWith.map(id=>find(id,items)).filter(Boolean);
   if(item.done)return {code:partners.some(x=>x.done)?'conflict':'done',label:partners.some(x=>x.done)?'Completed alternatives conflict':'Completed',candidate:false};
   if(partners.some(x=>x.done))return {code:'alternative',label:'Completed alternative',candidate:false};
   if(['missed','alternative'].includes(item.status))return {code:item.status,label:'Manually '+item.status,candidate:false};
   const expired=state.reached?.[q.expiry.milestone] || q.expiry.completedQuest && find(q.expiry.completedQuest,items)?.done;
   if(expired)return {code:'expiry',label:'Expiry checkpoint reported — verify',candidate:false};
   if(!q.unlock.milestone)return {code:'unknown',label:'Unlock timing unknown',candidate:false};
   if(!state.reached?.[q.unlock.milestone])return {code:'pending',label:'Story checkpoint not confirmed',candidate:false};
   const missing=q.unlock.completedQuests.some(id=>!find(id,items)?.done);
   const missingAccepted=q.unlock.acceptedQuests.some(id=>{const x=find(id,items);return !x||(!x.done&&!state.accepted?.[x.id])});
   if(missing||missingAccepted)return {code:'prerequisite',label:'Prerequisite quest pending',candidate:false};
   // Other requirements include reputation, NPC links, party leader and branching routes.
   // Even a guide checkpoint never asserts earliest acceptance or actual in-game availability.
   const confirmed=state.confirmed?.[item.id];
   return {code:confirmed?'available':'check',label:confirmed?'Available (confirmed by you)':q.unlock.earliestVerified?'Story gate met · check other requirements':'Guide checkpoint reached · check requirements',candidate:true};
  }
  function fresh(item,items,state){const a=assess(item,items,state);return a.candidate&&state.reviewed?.[item.id]!==a.code;}
  return {match,assess,fresh,find,data};
 }
 root.QuestAvailability={create,normalize};
 if(typeof module!=='undefined')module.exports=root.QuestAvailability;
})(globalThis);
