/* Appearance preference shares the existing save without changing checklist items. */
(function(root){
 const key='xeno-tracker-v1',valid=value=>['system','light','dark'].includes(value);
 let preference='system';try{const saved=JSON.parse(root.localStorage.getItem(key));if(valid(saved?.theme))preference=saved.theme}catch(e){}
 const media=root.matchMedia?.('(prefers-color-scheme: dark)');
 function apply(){
  root.document.documentElement.dataset.theme=preference;
  const dark=preference==='dark'||preference==='system'&&media?.matches;
  root.document.querySelector('meta[name="theme-color"]')?.setAttribute('content',dark?'#15161a':'#f5f5f7');
  const select=root.document.getElementById('theme');if(select)select.value=preference;
 }
 function choose(value){
  preference=valid(value)?value:'system';apply();
  try{const saved=JSON.parse(root.localStorage.getItem(key))||{};root.localStorage.setItem(key,JSON.stringify({...saved,theme:preference}))}catch(e){root.alert('Theme changed, but could not be saved on this device.')}
 }
 function bind(){apply();root.document.getElementById('theme').onchange=event=>choose(event.target.value)}
 media?.addEventListener?.('change',apply);
 root.TrackerTheme={get:()=>preference,choose,bind};apply();
})(globalThis);
