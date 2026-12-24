// Records, moving scenery and water sounds.
const test=require('node:test'),assert=require('node:assert'),load=require('./load'),{F}=require('./helpers');
const start=o=>{const g=load(F,o);Object.assign(g.S,{pads:'0',treats:'off',visitors:'off'});g.setPads();g.begin();return g};
/* sends the ball out past one end, so the other koi scores: 0 is you, 1 is the opponent */
const point=(g,to)=>{g.ball.wait=0;g.ball.x=to?-29:g.W+29;g.ball.vx=to?-300:300;g.ball.vy=0;g.step(1/240)};
/* plays n hits with both koi always in the right place */
const hits=(g,n)=>{const end=g.ball.hits+n;for(let i=0;g.ball.hits<end&&i<1e6;i++){for(const f of g.fish)f.y=Math.max(91,Math.min(529,g.ball.y));g.step(1/240)}assert.equal(g.ball.hits,end)};
const match=(g,to)=>{const n=+g.S.goal;for(let i=0;i<n;i++)point(g,to);assert.equal(g.mode,'over')};
const pick=(g,name,value)=>g.el('tray').fire('input',{target:{type:'radio',name,value}});
const kept=g=>JSON.parse(g.store['koi-rally-records']);
const none={rally:0,wins:{easy:0,medium:0,hard:0},streak:0,best:0,gate:0,at:0};

test('records start empty, and are kept apart from the settings',()=>{
  const g=load(F);assert.deepEqual(g.REC,none);
  g.begin();match(g,0);assert.equal(kept(g).wins.medium,1);assert.ok(!('wins' in JSON.parse(g.store['koi-rally']||'{}')));
});
test('wins count for the difficulty played, and a loss ends the streak',()=>{
  const g=start();match(g,0);g.begin();match(g,0);pick(g,'level','hard');g.begin();match(g,0);
  assert.deepEqual(g.REC.wins,{easy:0,medium:2,hard:1});assert.equal(g.REC.streak,3);assert.equal(g.REC.best,3);
  g.begin();match(g,1);assert.equal(g.REC.streak,0);assert.equal(g.REC.best,3);
  assert.deepEqual(kept(g),g.REC);
});
test('the longest rally is kept, and a shorter one does not replace it',()=>{
  const g=start();hits(g,9);point(g,1);assert.equal(g.REC.rally,9);assert.equal(kept(g).rally,9);
  hits(g,4);point(g,1);assert.equal(g.REC.rally,9);
});
test('a rally cut short by leaving the game is still saved',()=>{
  const g=start();hits(g,6);g.pause();assert.equal(kept(g).rally,6);
});
test('the menu, where the computer plays itself, sets no records',()=>{
  const g=load(F);hits(g,5);assert.deepEqual(g.REC,none);
});
test('two player matches set no records, even if a match only partly had two players',()=>{
  const g=load(F);g.S.players='2';g.begin();hits(g,5);match(g,0);assert.deepEqual(g.REC,none);
  pick(g,'players','1');g.begin();g.pause();pick(g,'players','2');g.resume();point(g,0);g.pause();pick(g,'players','1');g.resume();hits(g,3);
  for(let i=0;i<6;i++)point(g,0);
  assert.equal(g.mode,'over');assert.deepEqual(g.REC,none);
});
test('switching difficulty during a match counts as the easiest one played',()=>{
  const g=start();pick(g,'level','easy');g.begin();for(let i=0;i<6;i++)point(g,0);
  g.pause();pick(g,'level','hard');g.resume();point(g,0);
  assert.deepEqual(g.REC.wins,{easy:1,medium:0,hard:0});
});
test('looking at another difficulty while paused changes nothing',()=>{
  const g=start();g.S.level='hard';g.begin();g.pause();pick(g,'level','easy');pick(g,'level','hard');g.resume();match(g,0);
  assert.equal(g.REC.wins.hard,1);
});
test('restarting neither wins nor loses',()=>{
  const g=start();match(g,0);g.begin();point(g,1);g.pause();g.el('again').onclick();
  assert.equal(g.REC.streak,1);assert.equal(g.REC.wins.medium,1);
});
test('the end of a match shows its longest rally and says when it is a new best',()=>{
  const g=start({records:{...none,rally:6}});
  hits(g,4);match(g,0);assert.equal(g.el('recap').hidden,false);assert.equal(g.el('recap').textContent,'Longest rally: 4 hits');
  g.begin();assert.equal(g.el('recap').hidden,true);hits(g,8);match(g,1);assert.equal(g.el('recap').textContent,'Longest rally: 8 hits. New best!');
  g.begin();g.pause();assert.equal(g.el('recap').hidden,true);
  g.S.players='2';g.begin();match(g,0);assert.equal(g.el('recap').hidden,true);
});
test('one hit is not "1 hits"',()=>{const g=start();hits(g,1);match(g,1);assert.match(g.el('recap').textContent,/: 1 hit\./)});
test('the settings list shows the records',()=>{
  const g=start({records:{rally:31,wins:{easy:4,medium:12,hard:2},streak:3,best:5}});
  const shows=()=>['rally','easy','medium','hard','streak','best'].map(k=>g.el('r-'+k).textContent);
  assert.deepEqual(shows(),['31','4','12','2','3','5']);
  match(g,0);assert.deepEqual(shows(),['31','4','13','2','4','5']);
});
test('Reset puts the settings back but leaves the records',()=>{
  const g=start();match(g,0);const was=structuredClone(g.REC);g.el('reset').onclick();assert.deepEqual(g.REC,was);assert.deepEqual(kept(g),was);
});
test('damaged records are repaired instead of breaking the game',()=>{
  for(const bad of['{oops','null','[]','7','{"wins":null}','{"rally":-3,"wins":{"easy":"x","hard":1e999},"streak":2.5,"best":{}}'])
    assert.deepEqual(load(F,{records:bad}).REC,none,bad);
  assert.deepEqual(load(F,{records:{rally:12,wins:{hard:2},streak:4,best:1}}).REC,{...none,rally:12,wins:{easy:0,medium:0,hard:2},streak:4,best:4});
});

const lively=o=>load(F,{calm:false,...o});
test('each pond has its own scenery, never more than 24 pieces, all of it on the water',()=>{
  const g=lively({records:{gate:5}}),kinds=new Set;
  for(const pond of['noon','dusk','moon','frost','lantern']){
    pick(g,'pond',pond);
    for(let i=0;i<60*40;i++){g.flutter(1/60);
      assert.ok(g.motes.length>0&&g.motes.length<=24,pond+' has '+g.motes.length);
      for(const m of g.motes)assert.ok(m.x>=-.1&&m.x<=1.1&&m.y>=0&&m.y<=620&&m.t>=0&&m.t<=1,pond+' '+JSON.stringify(m))}
    kinds.add(g.motes[0].kind);
  }
  assert.equal(kinds.size,5);
});
test('scenery does not disturb play: it leaves the game\'s dice alone',()=>{
  const g=lively();g.begin();const dice=Math.random;let rolls=0;Math.random=()=>{rolls++;return dice()};
  for(let i=0;i<60*30;i++)g.flutter(1/60);Math.random=dice;assert.equal(rolls,0);
});
test('scenery holds still while paused, but follows a change of pond',()=>{
  const g=lively();g.begin();g.flutter(1/60);const kind=g.motes[0].kind,was=JSON.stringify(g.motes);
  g.pause();g.flutter(1/60);assert.equal(JSON.stringify(g.motes),was);
  pick(g,'pond','frost');g.flutter(1/60);assert.notEqual(g.motes[0].kind,kind);
});
test('with reduced motion there is no scenery',()=>{const g=load(F,{calm:true});g.flutter(1/60);assert.equal(g.motes.length,0)});

test('water flows during a match only',()=>{
  const g=load(F);assert.equal(g.flowing,0);
  g.begin();assert.ok(g.flowing>0);g.pause();assert.equal(g.flowing,0);g.resume();assert.ok(g.flowing>0);
  match(g,0);assert.equal(g.flowing,0);g.begin();assert.ok(g.flowing>0);
});
test('the sound button stops and starts the water',()=>{
  const g=load(F),tap=()=>g.el('snd').onclick({detail:0});
  g.begin();tap();assert.equal(g.flowing,0);tap();assert.ok(g.flowing>0);
  g.pause();tap();tap();assert.equal(g.flowing,0);
  tap();g.resume();assert.equal(g.flowing,0);tap();assert.ok(g.flowing>0);
});
test('a game that starts muted makes no water until it is unmuted',()=>{
  const g=load(F,{saved:{sound:false}});g.begin();assert.equal(g.flowing,0);g.el('snd').onclick({detail:0});assert.ok(g.flowing>0);
});
test('only one stream of water is ever started',()=>{
  const g=load(F);for(let i=0;i<5;i++){g.begin();g.pause();g.resume()}
  const loops=g.audio.started.filter(x=>x==='loop').length;g.begin();assert.ok(loops>0);assert.equal(g.audio.started.filter(x=>x==='loop').length,loops);
});
test('leaving the game switches the sound system off at once, and coming back to play switches it on',()=>{
  const g=load(F,{saved:{music:'off'}});g.begin();assert.equal(g.audio.state,'running');
  g.document.hidden=true;g.docs.fire('visibilitychange',{});assert.equal(g.mode,'pause');assert.equal(g.audio.state,'suspended');
  g.document.hidden=false;g.docs.fire('visibilitychange',{});assert.equal(g.audio.state,'suspended');
  g.resume();assert.equal(g.audio.state,'running');
});
test('hits and banks splash, except in the menu or with the sound off',()=>{
  const splashes=g=>g.audio.started.filter(x=>x==='noise').length;
  const g=start();hits(g,3);const n=splashes(g);assert.ok(n>=3);
  g.el('snd').onclick({detail:0});hits(g,3);assert.equal(splashes(g),n);
  const menu=load(F);menu.el('snd').onclick({detail:0});menu.el('snd').onclick({detail:0});hits(menu,3);assert.equal(splashes(menu),0);
});
test('a browser without a sound system can still play',()=>{
  const g=load(F,{noSound:true});g.begin();g.pause();g.resume();g.el('snd').onclick({detail:0});match(g,0);
});

test('records made in another tab are picked up, not overwritten',()=>{
  const g=start({records:{...none,rally:3}}),other={rally:40,wins:{easy:0,medium:0,hard:5},streak:5,best:5,gate:2,at:2};
  const news=v=>{g.store['koi-rally-records']=v;g.win.fire('storage',{key:'koi-rally-records',newValue:v})};
  news(JSON.stringify(other));assert.equal(g.el('r-rally').textContent,40);g.pause();assert.deepEqual(kept(g),other);
  news('{oops');news(null);assert.deepEqual(g.REC,none);
});
test('a win reached by lowering "First to" is not recorded',()=>{
  const g=start();pick(g,'goal','11');g.begin();for(let i=0;i<5;i++)point(g,1);for(let i=0;i<6;i++)point(g,0);
  g.pause();pick(g,'goal','5');g.resume();assert.equal(g.el('title').textContent,'You win');assert.deepEqual(g.REC.wins,none.wins);assert.equal(g.REC.streak,0);
  g.begin();match(g,0);assert.equal(g.REC.streak,1);
});
test('water left at full volume when the game was hidden does not come back with the sound button',()=>{
  const g=load(F);g.begin();const quiet=[];g.docs.addEventListener('visibilitychange',()=>quiet.push(g.flowing,g.flowSetNow()));
  g.document.hidden=true;g.docs.fire('visibilitychange',{});assert.deepEqual(quiet,[0,true]);
});

/* ---------- music and the sound switches ---------- */
const press=g=>g.win.fire('pointerup',{target:{}});
const hide=(g,yes)=>{g.document.hidden=yes;g.docs.fire('visibilitychange',{})};
test('music starts with the first tap, and goes on through the menu, a match and its end',()=>{
  const g=load(F);assert.equal(g.playing,0);press(g);const full=g.playing;assert.ok(full>0);
  g.begin();assert.equal(g.playing,full);match(g,0);assert.equal(g.playing,full);
});
test('music is softer while paused',()=>{const g=load(F);g.begin();const full=g.playing;g.pause();assert.ok(g.playing>0&&g.playing<full*.7);g.resume();assert.equal(g.playing,full)});
test('music and sound effects switch off and on separately, even in the middle of a match',()=>{
  const g=load(F);g.begin();pick(g,'music','off');assert.equal(g.playing,0);assert.ok(g.flowing>0);
  pick(g,'music','on');pick(g,'sfx','off');assert.ok(g.playing>0);assert.equal(g.flowing,0);
  const n=g.audio.started.length;hits(g,3);assert.equal(g.audio.started.length,n,'an effect was heard');
  pick(g,'sfx','on');hits(g,3);assert.ok(g.audio.started.length>n);
  assert.deepEqual([JSON.parse(g.store['koi-rally']).music,JSON.parse(g.store['koi-rally']).sfx],['on','on']);
});
test('the switches are remembered',()=>{
  const g=load(F,{saved:{music:'off',sfx:'off'}});press(g);g.begin();assert.equal(g.playing,0);assert.equal(g.flowing,0);
});
test('the sound button silences everything, and brings back only what is switched on',()=>{
  const g=load(F),tap=()=>g.el('snd').onclick({detail:0});g.begin();pick(g,'sfx','off');
  tap();assert.equal(g.playing,0);tap();assert.ok(g.playing>0);assert.equal(g.flowing,0);
});
test('switching music or effects on also ends a mute, or nothing would be heard',()=>{
  for(const name of['music','sfx']){const g=load(F,{saved:{sound:false,[name]:'off'}});pick(g,name,'on');assert.equal(g.S.sound,true);assert.equal(g.el('snd').attrs['aria-pressed'],'true')}
  const g=load(F,{saved:{sound:false}});pick(g,'music','off');assert.equal(g.S.sound,false);
});
test('Reset leaves the sound switches alone',()=>{
  const g=load(F,{saved:{music:'off',sfx:'off',sound:false,goal:'11'}});g.el('reset').onclick();assert.deepEqual([g.S.music,g.S.sfx,g.S.sound,g.S.goal],['off','off',false,'7']);
});
test('music stops when you leave the game or its window, and returns with you',()=>{
  const g=load(F);g.begin();hide(g,true);assert.equal(g.audio.state,'suspended');assert.equal(g.playing,0);
  hide(g,false);assert.equal(g.audio.state,'running');assert.ok(g.playing>0);assert.equal(g.mode,'pause');
  g.win.fire('blur',{});assert.equal(g.playing,0);g.win.fire('focus',{});assert.ok(g.playing>0);
  g.win.fire('blur',{});press(g);assert.ok(g.playing>0,'a tap means you are back');
});
test('coming back does not start music that was never started or is off',()=>{
  const g=load(F);hide(g,true);hide(g,false);assert.equal(g.audio.state,'suspended');
  const h=load(F,{saved:{sound:false}});h.begin();hide(h,true);hide(h,false);assert.equal(h.playing,0);
});
/* plays n seconds of music the way the game does, one frame after another */
const listen=(g,n)=>{const from=g.audio.notes.length;for(let i=0;i<n*20;i++){g.audio.currentTime+=.05;g.tune()}return g.audio.notes.slice(from)};
test('every pond has its own music, neither empty nor crowded, with every note in time',()=>{
  const heard=new Set;
  for(const pond of['noon','dusk','moon','frost','sakura','lantern']){
    const g=load(F,{records:{gate:5,wins:{easy:9}},saved:{pond}});press(g);let late=0;
    for(let i=0;i<120*20;i++){g.audio.currentTime+=.05;const n=g.audio.notes.length;g.tune();for(const x of g.audio.notes.slice(n))if(x.at<g.audio.currentTime)late++}
    const each=g.audio.notes.length/120;assert.ok(each>.8&&each<5,`${pond}: ${each} notes a second`);assert.equal(late,0);
    for(const x of g.audio.notes)assert.ok(x.rate>.3&&x.rate<6,pond+' rate '+x.rate);
    heard.add(JSON.stringify(g.SONGS[pond]));
  }
  assert.equal(heard.size,6);
});
test('no notes are written while the music is off, and none pile up after a gap',()=>{
  const g=load(F,{saved:{music:'off'}});g.begin();assert.equal(listen(g,20).length,0);
  pick(g,'music','on');assert.ok(listen(g,10).length>5);g.audio.currentTime+=300;const n=g.audio.notes.length;g.tune();assert.ok(g.audio.notes.length-n<12);
});
test('music leaves the game\'s dice alone',()=>{
  const g=load(F);g.begin();const dice=Math.random;let rolls=0;Math.random=()=>{rolls++;return dice()};listen(g,60);Math.random=dice;assert.equal(rolls,0);
});
test('on phones the sound settings have their own tab',()=>{
  const g=load(F,{phone:true,width:412,height:915});g.el('custom').onclick();g.el('t-sound').onclick();assert.equal(g.el('tray').dataset.tab,'sound');assert.equal(g.el('t-sound').attrs['aria-pressed'],'true');assert.equal(g.el('t-look').attrs['aria-pressed'],'false');
});
