const {test}=require('node:test');const assert=require('node:assert/strict');const {JSDOM}=require('jsdom');const fs=require('node:fs');
test('system mode follows device appearance while explicit modes remain fixed',()=>{
 const dom=new JSDOM('<meta name="theme-color"><select id="theme"><option value="system">System</option><option value="light">Light</option><option value="dark">Dark</option></select>',{url:'https://test.example/',runScripts:'outside-only'}),w=dom.window;
 let listener;const media={matches:true,addEventListener:(event,callback)=>{assert.equal(event,'change');listener=callback}};w.matchMedia=()=>media;w.eval(fs.readFileSync('theme.js','utf8'));w.TrackerTheme.bind();
 const color=()=>w.document.querySelector('meta').content;assert.equal(color(),'#15161a');media.matches=false;listener();assert.equal(color(),'#f5f5f7');
 w.TrackerTheme.choose('light');media.matches=true;listener();assert.equal(color(),'#f5f5f7');w.TrackerTheme.choose('dark');media.matches=false;listener();assert.equal(color(),'#15161a');
 w.TrackerTheme.choose('system');assert.equal(color(),'#f5f5f7');media.matches=true;listener();assert.equal(color(),'#15161a');assert.equal(JSON.parse(w.localStorage.getItem('xeno-tracker-v1')).theme,'system');dom.window.close();
});
