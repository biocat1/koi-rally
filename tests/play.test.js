// Treats, visitors, Dragon Gate and things to unlock.
const test=require('node:test'),assert=require('node:assert'),load=require('./load'),{F}=require('./helpers');
const near=(a,b,by=.5)=>assert.ok(Math.abs(a-b)<=by,`got ${a}, wanted ${b}`);
const dt=1/240;
const start=(S={},o={})=>{const g=load(F,o);Object.assign(g.S,{pads:'0',treats:'off',visitors:'off',...S});g.setPond();g.begin();return g};
const run=(g,s,each=()=>{})=>{for(let i=0;i<s*240;i++){g.drift();g.step(dt);each()}};
/* both koi always in the right place, so nobody scores */
const perfect=(g,s,each)=>run(g,s,()=>{const b=[g.ball,...g.extras];g.fish.forEach((f,i)=>{const mine=b.filter(x=>i?x.vx>0:x.vx<0).sort((p,q)=>i?q.x-p.x:p.x-q.x)[0];if(mine)f.y=Math.max(91,Math.min(529,mine.y))});each?.()});
const place=(g,b,o)=>Object.assign(b,{wait:0,vy:0,sp:430,up:1,by:0,...o});
const point=(g,to)=>{g.ball.wait=0;g.ball.x=to?-29:g.W+29;g.ball.vx=to?-300:300;g.ball.vy=0;g.step(dt)};
const match=(g,to)=>{for(let i=0;i<+g.G.goal;i++)point(g,to);assert.equal(g.mode,'over')};
const pick=(g,name,value)=>g.el('tray').fire('input',{target:{type:'radio',name,value}});
const tap=(g,id)=>g.el(id).onclick({detail:1});

/* ---------- treats ---------- */
test('a treat comes after about eight seconds, and goes after ten more if nobody gets it',()=>{
  const g=start({treats:'on'});let came=0,went=0,t=0;
  perfect(g,60,()=>{t+=dt;if(g.treat&&!came)came=t;g.ball.by=-1;if(came&&!g.treat&&!went)went=t});
  near(came,8,1);near(went-came,10,.1);
});
test('no treats or visitors come when they are off, or in the menu',()=>{
  const g=start();perfect(g,60,()=>{assert.equal(g.treat,null);assert.equal(g.visitor,null)});
  const m=load(F);run(m,60,()=>{assert.equal(m.treat,null);assert.equal(m.visitor,null)});
});
test('turning treats off half-way takes a waiting one away',()=>{
  const g=start({treats:'on'});g.offer('long');g.pause();pick(g,'treats','off');g.resume();g.step(dt);assert.equal(g.treat,null);
});
const eat=(g,kind,by)=>{g.offer(kind);g.treat.x=.5;g.treat.y=310;place(g,g.ball,{x:g.W/2-60,y:310,vx:430,by});for(let i=0;i<240&&g.treat;i++)g.step(dt);assert.equal(g.treat,null)};
test('the koi that last hit the ball gets the treat; a fresh serve gets nothing',()=>{
  for(const by of[0,1]){const g=start({treats:'on'});eat(g,'long',by);run(g,.8);assert.ok(g.lenOf(by)>170);assert.equal(g.lenOf(1-by),130)}
  const g=start({treats:'on'});g.offer('long');g.treat.x=.5;g.treat.y=310;place(g,g.ball,{x:g.W/2,y:310,vx:430,by:-1});g.step(dt);assert.ok(g.treat);
});
test('a long koi is 35% longer for eight seconds, then its old length exactly',()=>{
  const g=start({treats:'on'});eat(g,'long',0);g.S.treats='off';
  perfect(g,2);near(g.lenOf(0),130*1.35,1);perfect(g,5);near(g.lenOf(0),130*1.35,1);perfect(g,4);assert.equal(g.lenOf(0),130);
});
test('a long koi stays inside the pond, even the longest one',()=>{
  const g=start({treats:'on',len:210});eat(g,'long',0);g.fish[0].to=0;run(g,1.5);assert.ok(g.fish[0].y-g.lenOf(0)/2>=25.9);
});
test('calm water takes away the speed the ball built up, but the rally goes on',()=>{
  const g=start({treats:'on'});const slow=g.ball.sp;g.offer('calm');g.treat.x=.5;g.treat.y=310;
  place(g,g.ball,{x:g.W/2-50,y:310,vx:slow*2,sp:slow*2,up:2,hits:16});for(let i=0;i<60&&g.treat;i++)g.step(dt);
  near(g.ball.sp,slow,.01);near(Math.hypot(g.ball.vx,g.ball.vy),slow,.01);assert.equal(g.ball.hits,16);
});
const twin=()=>{const g=start({treats:'on',goal:'11'});eat(g,'twin',0);g.S.treats='off';return g};
test('the second yuzu is a ball of its own, at the same speed on another path',()=>{
  const g=twin();assert.equal(g.extras.length,1);const[e]=g.extras;near(Math.hypot(e.vx,e.vy),g.ball.sp,.01);assert.ok(Math.abs(e.vy-g.ball.vy)>40);assert.equal(Math.sign(e.vx),Math.sign(g.ball.vx));
});
test('each ball scores, and the next serve waits until both are gone',()=>{
  for(const mainFirst of[true,false]){
    const g=twin(),[e]=g.extras;place(g,g.ball,{x:mainFirst?-29:g.W/2,y:200,vx:mainFirst?-300:200});place(g,e,{x:mainFirst?g.W/2:-29,y:400,vx:mainFirst?200:-300});
    g.step(dt);assert.deepEqual(g.score,[0,1]);assert.equal(g.extras.length,0);assert.equal(g.ball.wait,0);near(g.ball.x,g.W/2,5);assert.equal(Math.round(g.ball.y),mainFirst?400:200);
    g.ball.x=g.W+29;g.ball.vx=300;g.step(dt);assert.deepEqual(g.score,[1,1]);assert.ok(g.ball.wait>0);
  }
});
test('both balls can go out in the same instant',()=>{
  const g=twin(),[e]=g.extras;place(g,g.ball,{x:-29,y:200,vx:-300});place(g,e,{x:g.W+29,y:400,vx:300});g.step(dt);
  assert.deepEqual(g.score,[1,1]);assert.ok(g.ball.wait>0);assert.equal(g.extras.length,0);
});
test('a match that ends with a ball still in play ends once',()=>{
  const g=twin(),[e]=g.extras;g.score=[10,10];place(g,g.ball,{x:-29,y:200,vx:-300});place(g,e,{x:g.W+29,y:400,vx:300});g.step(dt);
  assert.equal(g.mode,'over');assert.deepEqual(g.score,[10,11]);assert.equal(g.extras.length,0);
});
test('the computer goes for the ball that reaches it first',()=>{
  const g=twin(),[e]=g.extras;place(g,g.ball,{x:g.W*.2,y:120,vx:250,sp:250});place(g,e,{x:g.W*.7,y:500,vx:250,sp:250});g.fish[1].err=0;
  for(let i=0;i<120;i++)g.step(dt);assert.ok(g.fish[1].y>380,'went to '+g.fish[1].y);
});
test('a second ball moves with the pond when the panel opens',()=>{
  const g=load(F,{phone:true,width:412,height:915});Object.assign(g.S,{pads:'0',treats:'on',visitors:'off'});g.setPond();g.begin();eat(g,'twin',0);
  const at=g.extras[0].x/g.W;g.pause();g.el('custom').onclick();near(g.extras[0].x/g.W,at,.001);near(Math.hypot(g.extras[0].vx,g.extras[0].vy),g.extras[0].sp,.01);
});
test('a new match starts clean',()=>{
  const g=start({treats:'on',visitors:'on'});eat(g,'twin',0);g.offer('long');g.arrive('duck');g.fish[0].long=5;g.pause();g.el('again').onclick();
  assert.equal(g.extras.length,0);assert.equal(g.treat,null);assert.equal(g.visitor,null);run(g,.5);assert.equal(g.lenOf(0),130);
});

/* ---------- visitors ---------- */
test('a visitor comes every 20 to 30 seconds, and always leaves again',()=>{
  const g=start({visitors:'on',pads:'2'}),came=[],kinds=new Set;let t=0,was=null,left=0;
  perfect(g,400,()=>{t+=dt;if(g.visitor&&!was){came.push(t-left);kinds.add(g.visitor.kind)}if(!g.visitor&&was)left=t;was=g.visitor});
  assert.ok(came.length>=9,'only '+came.length);for(const c of came)assert.ok(c>19.9&&c<30.1,'gap '+c);assert.deepEqual([...kinds].sort(),['current','duck','frog']);
});
test('the frog stays away without two lily pads',()=>{
  const g=start({visitors:'on'});for(let i=0;i<60;i++){g.arrive();assert.notEqual(g.visitor.kind,'frog')}
});
test('the ball bounces off the duck',()=>{
  const g=start({visitors:'on'});g.arrive('duck');Object.assign(g.visitor,{x:.5,y:310});place(g,g.ball,{x:g.W/2-80,y:312,vx:430});run(g,.4);assert.ok(g.ball.vx<0);near(Math.hypot(g.ball.vx,g.ball.vy),430,.01);
});
test('the frog kicks the ball off its pad, at normal speed, and jumps to another',()=>{
  const g=start({visitors:'on',pads:'2'});g.arrive('frog');run(g,1.2,()=>{g.ball.wait=1});const from=g.visitor.pad,p=g.pads[from];
  place(g,g.ball,{x:p.x-90,y:p.y,vx:430});run(g,.25);assert.notEqual(g.visitor.pad,from);near(Math.hypot(g.ball.vx,g.ball.vy),430,.01);
});
test('taking the lily pads away sends the frog home',()=>{
  const g=start({visitors:'on',pads:'2'});g.arrive('frog');run(g,1);g.pause();pick(g,'pads','0');g.resume();run(g,.1);assert.equal(g.visitor,null);
});
test('the current bends the ball without changing its speed, for about five seconds',()=>{
  const g=start({visitors:'on'});g.arrive('current');const way=g.visitor.dir;place(g,g.ball,{x:200,y:310,vx:300,sp:300});
  run(g,1.6);assert.ok(g.ball.vy*way>20,'vy '+g.ball.vy);near(Math.hypot(g.ball.vx,g.ball.vy),300,.01);
  let left=0;perfect(g,6,()=>{if(g.visitor)left+=dt});near(left,4.2,.4);
});
test('no ball ever gets stuck or leaves through a bank, whatever turns up',()=>{
  const g=start({treats:'on',visitors:'on',pads:'4',goal:'11'});let still=0;
  perfect(g,600,()=>{for(const b of[g.ball,...g.extras]){assert.ok(b.y>5&&b.y<615,'y '+b.y);if(!b.wait||b.wait<=0)assert.ok(Math.abs(b.vx)>=b.sp*.2,'vx '+b.vx)}if(g.mode==='over')g.begin()});
});

/* ---------- Dragon Gate ---------- */
const kept=g=>JSON.parse(g.store['koi-rally-records']);
const gate=o=>{const g=load(F,o);tap(g,'gate');return g};
test('Dragon Gate starts with Mochi, under fixed rules, and leaves your settings alone',()=>{
  const mine={pond:'moon',koi0:'asagi',koi1:'bekko',players:'2',level:'hard',goal:'11',pads:'4',speed:170,len:80,treats:'on',visitors:'on'};
  const g=load(F,{saved:mine}),was={...g.S};tap(g,'gate');
  assert.equal(g.el('title').textContent,'Mochi');assert.match(g.el('recap').textContent,/Rival 1 of 5/);assert.equal(g.el('recap').hidden,false);
  tap(g,'play');assert.equal(g.mode,'play');
  const{pond,koi0,koi1,players,goal,treats,visitors,len}=g.G;
  assert.deepEqual({pond,koi0,koi1,players,goal,treats,visitors,len},{pond:'noon',koi0:'asagi',koi1:'tancho',players:'1',goal:'5',treats:'off',visitors:'off',len:130});
  g.pause();tap(g,'gate');assert.deepEqual(g.S,was);assert.equal(g.G.pond,'moon');assert.equal(g.climb,null);assert.equal(g.mode,'menu');assert.equal(g.el('title').textContent,'Koi Rally');
});
test('winning leads to the next rival, losing lets you try the same one again',()=>{
  const g=gate();tap(g,'play');match(g,1);assert.equal(g.el('title').textContent,'Mochi wins');assert.equal(g.el('play').textContent,'Try again');
  tap(g,'play');assert.equal(g.mode,'play');assert.equal(g.G.koi1,'tancho');match(g,0);assert.equal(g.el('play').textContent,'Next rival');
  tap(g,'play');assert.equal(g.mode,'menu');assert.equal(g.el('title').textContent,'Goma');assert.equal(g.G.pond,'dusk');assert.equal(kept(g).gate,1);
});
test('Space does what the main button says',()=>{
  const g=gate(),space=()=>g.win.fire('keydown',{code:'Space',target:{},preventDefault(){}});
  space();assert.equal(g.mode,'play');match(g,0);space();assert.equal(g.el('title').textContent,'Goma');
});
test('progress is saved, and beating all five passes the gate',()=>{
  const g=gate({records:{gate:3}});assert.equal(g.el('title').textContent,'Kage');
  for(const n of[4,5]){tap(g,'play');match(g,0);assert.equal(kept(g).gate,n);if(n<5)tap(g,'play')}
  assert.equal(g.el('title').textContent,'You are a dragon');assert.match(g.el('recap').textContent,/Unlocked: Dragon koi/);
  tap(g,'play');assert.equal(g.climb,null);assert.equal(g.mode,'menu');
  tap(g,'gate');assert.equal(g.el('title').textContent,'Mochi');tap(g,'play');match(g,0);assert.equal(kept(g).gate,5);
});
test('Dragon Gate wins do not count as wins at a difficulty, and a loss keeps your streak',()=>{
  const g=gate({records:{streak:3,best:3,wins:{medium:3}}});tap(g,'play');match(g,0);assert.deepEqual(g.REC.wins,{easy:0,medium:3,hard:0});
  tap(g,'play');tap(g,'play');match(g,1);assert.equal(g.REC.streak,3);
});
test('the rules cannot be changed during a climb, but your koi and ball can',()=>{
  const g=gate(),off=id=>!!g.el(id).disabled;
  for(const id of['f-pond','f-koi1','f-players','f-level','f-pads','f-goal','f-treats','f-visitors','speed','len','mix','reset'])assert.ok(off(id),id);
  for(const id of['f-ball','f-koi0','f-buzz'])assert.ok(!off(id),id);assert.equal(g.el('ruled').hidden,false);
  pick(g,'koi0','ogon');assert.equal(g.G.koi0,'ogon');assert.equal(g.G.pond,'noon');
  tap(g,'gate');for(const id of['f-pond','f-pads','speed','mix'])assert.ok(!off(id),id);assert.equal(g.el('ruled').hidden,true);
});
test('Back leaves the gate before it leaves the app',()=>{
  const g=gate();tap(g,'play');assert.equal(g.window.koi.back(),true);assert.equal(g.mode,'pause');
  assert.equal(g.window.koi.back(),true);assert.equal(g.climb,null);assert.equal(g.window.koi.back(),false);
});
test('an ordinary match can be left for the main screen, paused or finished, and Dragon Gate is there',()=>{
  for(const players of['1','2'])for(const how of['paused','finished']){
    const g=start({players,treats:'on',visitors:'on'}),shows=()=>[g.el('gate').hidden,g.el('gate').textContent];
    how==='paused'?(point(g,0),g.pause()):match(g,0);
    assert.deepEqual(shows(),[false,'Leave'],how);tap(g,'gate');
    assert.equal(g.mode,'menu');assert.equal(g.climb,null);assert.equal(g.el('title').textContent,'Koi Rally');assert.equal(g.el('play').textContent,'Play');
    assert.equal(g.el('again').hidden,true);assert.equal(g.el('recap').hidden,true);assert.deepEqual(g.score,[0,0]);assert.deepEqual(shows(),[false,'Dragon Gate']);
    tap(g,'gate');assert.equal(g.el('title').textContent,'Mochi');
  }
});
test('leaving a match keeps your streak and your longest rally',()=>{
  const g=start({}, {records:{streak:3,best:3}});place(g,g.ball,{x:100,y:310,vx:-300,hits:11});g.fish[0].y=310;run(g,.3);point(g,1);g.pause();tap(g,'gate');
  assert.equal(kept(g).streak,3);assert.equal(kept(g).rally,12);
});
test('a phone turned on its side keeps the climb going',()=>{
  const g=gate({phone:true,width:412,height:915});tap(g,'play');g.resize({width:915,height:412,phone:false});assert.equal(g.G.koi1,'tancho');assert.ok(g.climb);
});

/* ---------- things to unlock ---------- */
const HOW={dragon:{gate:5},platinum:{rally:30},goshiki:{wins:{hard:1}},kumonryu:{best:5},sakura:{wins:{easy:4,medium:6}},lantern:{gate:3}};
const LESS={dragon:{gate:4},platinum:{rally:29},goshiki:{wins:{medium:9}},kumonryu:{best:4},sakura:{wins:{easy:3,medium:6}},lantern:{gate:2}};
test('each extra is unlocked by its own feat, and not a moment sooner',()=>{
  for(const id in HOW){assert.equal(load(F,{records:HOW[id]}).unlocked(id),true,id);assert.equal(load(F,{records:LESS[id]}).unlocked(id),false,id)}
  for(const id of['noon','dusk','moon','frost','kohaku','tancho','ogon','showa','asagi','bekko'])assert.equal(load(F).unlocked(id),true,id);
});
test('choosing something locked says how to earn it and changes nothing',()=>{
  const g=load(F,{records:{wins:{easy:4}}});pick(g,'pond','sakura');assert.equal(g.S.pond,'noon');assert.equal(g.el('how-pond').textContent,'Sakura: win 10 matches. You have 4.');
  pick(g,'koi0','dragon');assert.equal(g.S.koi0,'kohaku');assert.equal(g.el('how-koi0').textContent,'Dragon: pass the Dragon Gate.');
  pick(g,'koi0','ogon');assert.equal(g.S.koi0,'ogon');assert.equal(g.el('how-koi0').textContent,'');
});
test('a saved choice that is locked goes back to the usual one, an earned one stays',()=>{
  const saved={pond:'sakura',koi0:'dragon',koi1:'platinum'};
  const a=load(F,{saved});assert.deepEqual([a.S.pond,a.S.koi0,a.S.koi1],['noon','kohaku','showa']);
  const b=load(F,{saved,records:{gate:5,rally:30,wins:{easy:10}}});assert.deepEqual([b.S.pond,b.S.koi0,b.S.koi1],['sakura','dragon','platinum']);
});
test('"Surprise me" never picks something locked, and does pick what is earned',()=>{
  const g=load(F),seen=new Set;for(let i=0;i<300;i++){g.el('mix').onclick();for(const k of['pond','koi0','koi1'])seen.add(g.S[k])}
  for(const id in HOW)assert.ok(!seen.has(id),id);
  const h=load(F,{records:{gate:5}});let got=false;for(let i=0;i<300;i++){h.el('mix').onclick();got||=h.S.koi0==='dragon'}assert.ok(got);
});
test('the end of a match announces what it unlocked, once',()=>{
  const g=start({level:'hard'});match(g,0);assert.match(g.el('recap').textContent,/\nUnlocked: Goshiki koi$/);
  g.begin();match(g,0);assert.doesNotMatch(g.el('recap').textContent,/Unlocked/);
  const h=start({level:'hard'},{records:{wins:{hard:3}}});match(h,0);assert.doesNotMatch(h.el('recap').textContent,/Unlocked/);
});

/* ---------- found in review ---------- */
test('changing the lily pads or pressing Reset while the frog is there does not freeze the game',()=>{
  for(const[from,to]of[['2','0'],['4','0'],['4','2'],['4','reset']])for(let seed=1;seed<=12;seed++){
    const g=start({visitors:'on',pads:from},{seed});g.arrive('frog');run(g,1);g.pause();
    to==='reset'?g.el('reset').onclick():pick(g,'pads',to);assert.doesNotThrow(()=>g.draw(),`${from} to ${to}, seed ${seed}`);
    g.resume();g.step(dt);g.draw();
  }
});
test('one bad frame cannot stop the game for good',()=>{
  const g=start(),was=g.frames.n;g.ball.x=undefined;Object.defineProperty(g.ball,'rot',{get(){throw new Error('bad frame')},set(){}});
  assert.throws(()=>g.frame(16));assert.equal(g.frames.n,was+1);
});
test('treats and visitors vanish as soon as they are switched off, even while paused',()=>{
  const g=start({treats:'on',visitors:'on'});g.offer('calm');g.arrive('duck');g.pause();pick(g,'treats','off');assert.equal(g.treat,null);pick(g,'visitors','off');assert.equal(g.visitor,null);
});
test('after the Dragon Gate button, the main button has the focus, so Space plays',()=>{
  const g=load(F);g.document.activeElement=g.el('gate');tap(g,'gate');assert.equal(g.document.activeElement,g.el('play'));
  g.document.activeElement=g.el('gate');tap(g,'gate');assert.equal(g.document.activeElement,g.el('play'));
});
test('something just unlocked shows as unlocked at once',()=>{
  const g=start({level:'hard'});pick(g,'koi0','goshiki');assert.equal(g.el('lock-koi0-goshiki').textContent,' (locked)');assert.notEqual(g.el('how-koi0').textContent,'');
  g.begin();match(g,0);assert.equal(g.el('lock-koi0-goshiki').textContent,'');assert.equal(g.el('how-koi0').textContent,'');
});
test('a second climb keeps its place too',()=>{
  const g=gate({records:{gate:5}});assert.equal(g.el('title').textContent,'Mochi');
  for(let i=0;i<2;i++){tap(g,'play');match(g,0);tap(g,'play')}
  tap(g,'gate');assert.equal(g.climb,null);tap(g,'gate');assert.equal(g.el('title').textContent,'Sora');assert.equal(kept(g).gate,5);
  const h=gate({records:kept(g)});assert.equal(h.el('title').textContent,'Sora');
});
test('a saved place can never be further than the rivals beaten',()=>{
  assert.equal(load(F,{records:{gate:1,at:4}}).REC.at,1);assert.equal(load(F,{records:{gate:5,at:9}}).REC.at,4);assert.equal(load(F,{records:{gate:3}}).REC.at,3);assert.equal(load(F,{records:{gate:5}}).REC.at,0);
});
test('a new rival is announced to screen readers',()=>{
  const g=gate();assert.match(g.el('live').textContent,/^Mochi. Rival 1 of 5/);tap(g,'play');match(g,0);tap(g,'play');assert.match(g.el('live').textContent,/^Goma/);
});
test('what another tab unlocked is not announced here',()=>{
  const g=start();g.win.fire('storage',{key:'koi-rally-records',newValue:JSON.stringify({gate:5,rally:40})});match(g,1);assert.doesNotMatch(g.el('recap').textContent,/Unlocked/);
});
