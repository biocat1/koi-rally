// Runs app/native.js against a stand-in for Capacitor that records every call.
const test=require('node:test'),assert=require('node:assert'),fs=require('fs'),path=require('path');
const load=require('./load'),{F}=require('./helpers');
const start=({busy=true,fail=false}={})=>{
  const calls=[],on={},koi=name=>()=>{calls.push('koi.'+name);return busy};
  const registerPlugin=plugin=>new Proxy({},{get:(_,method)=>(...args)=>{
    if(method==='addListener')on[args[0]]=args[1];else calls.push([plugin+'.'+method,...args]);
    return fail?Promise.reject(new Error('unavailable')):Promise.resolve();
  }});
  const window={Capacitor:{registerPlugin}};
  new Function('window',fs.readFileSync(path.join(__dirname,'../app/native.js'),'utf8'))(window);
  window.koi={back:koi('back'),pause:koi('pause')}; /* the game sets this later, as in the app */
  return{window,on,took(){return calls.splice(0)}};
};
test('the bars are hidden from the start',()=>assert.deepEqual(start().took(),[['SystemBars.hide']]));
test('a hit is a light buzz and a point a heavy one',()=>{
  const{window,took}=start();took();
  window.koiApp.buzz('hit');assert.deepEqual(took(),[['Haptics.impact',{style:'LIGHT'}]]);
  window.koiApp.buzz('point');assert.deepEqual(took(),[['Haptics.impact',{style:'HEAVY'}]]);
});
test('the screen stays on only during a match',()=>{
  const{window,took}=start();took();
  window.koiApp.playing(true);assert.deepEqual(took(),[['KeepAwake.keepAwake']]);
  window.koiApp.playing(false);assert.deepEqual(took(),[['KeepAwake.allowSleep']]);
});
test('Back goes to the game first and leaves the app only when the game has nothing to do',()=>{
  let a=start({busy:true});a.took();a.on.backButton({});assert.deepEqual(a.took(),['koi.back']);
  a=start({busy:false});a.took();a.on.backButton({});assert.deepEqual(a.took(),['koi.back',['App.minimizeApp']]);
});
test('leaving the app pauses, and returning hides the bars without resuming',()=>{
  const{on,took}=start();took();
  on.pause();assert.deepEqual(took(),['koi.pause']);
  on.resume();assert.deepEqual(took(),[['SystemBars.hide']]);
});
test('a plugin that fails is ignored',async()=>{
  const failures=[],note=e=>failures.push(e);process.on('unhandledRejection',note);
  const{window,on}=start({busy:false,fail:true});
  window.koiApp.buzz('hit');window.koiApp.playing(true);window.koiApp.playing(false);on.backButton({});on.resume();
  await new Promise(done=>setTimeout(done,20));
  process.off('unhandledRejection',note);assert.deepEqual(failures,[]);
});
test('the game tells the app when a match is running',()=>{
  const told=[],g=load(F,{phone:true,koiApp:{playing:on=>told.push(on)}}),took=()=>told.splice(0);
  assert.deepEqual(took(),[false]);
  g.begin();assert.deepEqual(took(),[true]);g.pause();assert.deepEqual(took(),[false]);g.resume();assert.deepEqual(took(),[true]);
});
