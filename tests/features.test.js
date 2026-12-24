// Records, moving scenery and water sounds.
const test=require('node:test'),assert=require('node:assert'),load=require('./load'),{F}=require('./helpers');
const start=o=>{const g=load(F,o);g.S.pads='0';g.setPads();g.begin();return g};
/* sends the ball out past one end, so the other koi scores: 0 is you, 1 is the opponent */
const point=(g,to)=>{g.ball.wait=0;g.ball.x=to?-29:g.W+29;g.ball.vx=to?-300:300;g.ball.vy=0;g.step(1/240)};
/* plays n hits with both koi always in the right place */
const hits=(g,n)=>{const end=g.ball.hits+n;for(let i=0;g.ball.hits<end&&i<1e6;i++){for(const f of g.fish)f.y=Math.max(91,Math.min(529,g.ball.y));g.step(1/240)}assert.equal(g.ball.hits,end)};
const match=(g,to)=>{const n=+g.S.goal;for(let i=0;i<n;i++)point(g,to);assert.equal(g.mode,'over')};
const pick=(g,name,value)=>g.el('tray').fire('input',{target:{type:'radio',name,value}});
const kept=g=>JSON.parse(g.store['koi-rally-records']);
const none={rally:0,wins:{easy:0,medium:0,hard:0},streak:0,best:0};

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
  assert.deepEqual(load(F,{records:{rally:12,wins:{hard:2},streak:4,best:1}}).REC,{rally:12,wins:{easy:0,medium:0,hard:2},streak:4,best:4});
});
