const test=require('node:test'),assert=require('node:assert'),load=require('./load'),{F,speed,rally,touch,settle}=require('./helpers');
const near=(a,b,e=.5)=>assert.ok(Math.abs(a-b)<e,`got ${a}, wanted ${b}`);
test('a phone pond stays upright when it is wider than tall',()=>{
  const g=load(F,{phone:true,width:412,height:380});
  assert.equal(g.tall,true);near(g.W,380/412*620);
});
test('koi keep clear of cut-outs',()=>{
  const g=load(F,{phone:true,width:412,height:915,insets:{top:40,bottom:24}}),u=620/412;
  near(g.ends[0],50+24*u);near(g.ends[1],50+40*u);
});
test('koi keep 12px clear of rounded corners without cut-outs',()=>{
  const g=load(F,{phone:true,width:412,height:915});near(g.ends[0],50+12*620/412);
});
test('computer layout keeps koi where they were',()=>{
  assert.deepEqual(load(F).ends,[50,50]);
});
test('ball place and speed survive a shrunk pond and a speed change',()=>{
  const g=rally(8,{phone:true,width:412,height:915}),{sp,vx,x}=g.ball,W=g.W;
  g.pause();g.resize({width:412,height:380,phone:true});speed(g,120);
  g.resize({width:412,height:915,phone:true});
  near(g.ball.x/g.W,x/W,.001);near(g.ball.sp,Math.min(sp*1.2,1250));near(g.ball.vx,vx*g.ball.sp/sp);
});
test('rotating a scrolled phone to portrait brings the pond back into view',()=>{
  const g=load(F,{width:812,height:375,scrollY:500});assert.equal(g.page.scrollY,500);
  g.resize({width:375,height:812,phone:true});assert.equal(g.page.scrollY,0);
});
test('a phone page restored part-way down starts at the pond',()=>{
  const{page}=load(F,{phone:true,width:375,height:812,scrollY:500});
  assert.equal(page.scrollY,0);assert.equal(page.history.scrollRestoration,'manual');
});
test('resizing the computer layout leaves the scroll position alone',()=>{
  const g=load(F,{width:812,height:375,scrollY:500});g.resize({width:900});
  assert.equal(g.page.scrollY,500);assert.equal(g.page.history.scrollRestoration,'auto');
});
test('a ball turns at a koi that has moved clear of a cut-out',()=>{
  const g=load(F,{phone:true,width:412,height:915,insets:{top:40,bottom:24}});
  g.S.pads='0';g.S.players='2';g.setPads();g.begin();
  for(const i of[0,1]){
    const s=i?-1:1,fromEnd=()=>i?g.W-g.ball.x:g.ball.x;
    Object.assign(g.ball,{wait:0,x:i?g.W-300:300,y:g.fish[i].y,vx:-s*400,vy:0});
    while(g.ball.vx*s<0&&fromEnd()>0)g.step(1/240);
    near(fromEnd(),g.ends[i]+30); /* half a koi and half a ball in front of the koi's own line */
  }
});
test('lily pads move with the pond when it changes size while paused',()=>{
  const g=load(F,{phone:true,width:412,height:915});g.begin();g.pause();
  g.resize({height:439});assert.equal(g.pads.length,2);
  g.pads.forEach((p,i)=>near(p.x,g.W*(p.fx+Math.cos(g.time*.5+i*2)*.02)));
});

/* ---------- settings panel ---------- */
const phone=()=>load(F,{phone:true,width:412,height:915,calm:false});
const open=g=>g.body.classList.contains('panel');
const key=(g,code,on=null)=>{let stopped=false;g.win.fire('keydown',{code,target:{closest:()=>on},preventDefault(){stopped=true}});return stopped};
test('Customise opens on Look, and closing returns to the same screen',()=>{
  const g=phone();g.begin();g.score=[3,2];g.pause();g.el('custom').onclick();
  assert.ok(open(g));assert.equal(g.el('tray').dataset.tab,'look');
  assert.equal(g.el('tray').inert,false);assert.equal(g.el('over').inert,true);settle(g);assert.equal(g.el('over').hidden,true);
  g.window.koi.back();
  assert.ok(!open(g));assert.equal(g.mode,'pause');assert.equal(g.el('over').hidden,false);assert.equal(g.el('over').inert,false);
  assert.equal(g.el('tray').inert,true);
});
test('Back twice in a match pauses, then leaves with the score intact',()=>{
  const g=phone();g.begin();g.score=[3,2];
  assert.equal(g.window.koi.back(),true);assert.equal(g.mode,'pause');
  assert.equal(g.window.koi.back(),false);assert.equal(g.mode,'pause');assert.deepEqual(g.score,[3,2]);
});
test('Back leaves from the start and match-over screens',()=>{
  const g=phone();assert.equal(g.window.koi.back(),false);assert.equal(g.mode,'menu');
  g.begin();g.score=[7,2];g.pause();g.resume();assert.equal(g.mode,'over');
  assert.equal(g.window.koi.back(),false);assert.equal(g.mode,'over');
});
test('tapping the pond only closes the panel',()=>{
  const g=phone();g.begin();g.pause();g.fish[0].to=null;g.el('custom').onclick();
  touch(g,'pointerdown',1,.5,.5);assert.ok(open(g));
  g.el('stage').fire('click',{target:{closest:()=>null}});
  assert.ok(!open(g));assert.equal(g.mode,'pause');assert.equal(g.fish[0].to,null);
});
test('pressing a button on the pond leaves the panel open',()=>{
  const g=phone();g.el('custom').onclick();
  g.el('stage').fire('click',{target:{closest:()=>g.el('custom')}});assert.ok(open(g));
});
test('changing to a wide screen closes the panel and frees the settings',()=>{
  const g=phone();g.el('custom').onclick();g.resize({width:900,height:800,phone:false});
  assert.ok(!open(g));assert.equal(g.el('tray').inert,false);assert.equal(g.el('over').hidden,false);assert.equal(g.el('tray').style.transform,'');assert.equal(g.W,900/800*620);
});
test('settings are out of reach only while a phone has the panel closed',()=>{
  assert.equal(phone().el('tray').inert,true);
  const g=load(F);assert.equal(g.el('tray').inert,false);
  g.resize({width:412,height:915,phone:true});assert.equal(g.el('tray').inert,true);
});
test('the panel stays shut on a wide screen',()=>{
  const g=load(F);g.el('custom').onclick();assert.ok(!open(g));assert.equal(g.el('over').hidden,false);
});
test('focus goes to the handle on opening and to Customise on closing',()=>{
  const g=phone();g.el('custom').onclick();assert.equal(g.document.activeElement.id,'grip');
  g.el('grip').onclick();assert.ok(!open(g));assert.equal(g.document.activeElement.id,'custom');
  g.el('mix').focus();g.el('grip').onclick();assert.equal(g.document.activeElement.id,'mix');
});
/* where the pond ends and where the panel begins, in pixels from the top of a 412 by 915 phone */
const pondEnd=g=>g.W*412/620,panelTop=g=>915*.48+parseFloat(/translateY\((.*)px\)/.exec(g.el('tray').style.transform)?.[1]??915*.52);
const grip=(g,type,y,timeStamp=0)=>g.el('grip').fire(type,{type,pointerId:1,clientY:y,timeStamp});
test('the pond and the panel stay edge to edge all the way',()=>{
  const g=phone();near(pondEnd(g),915);
  g.el('custom').onclick();near(pondEnd(g),915);
  let last=915;for(let i=0;i<60;i++){g.glide(1/60);near(pondEnd(g),panelTop(g));assert.ok(pondEnd(g)<=last+.01,'moved back');last=pondEnd(g)}
  near(pondEnd(g),915*.48);
  g.el('grip').onclick();for(let i=0;i<60;i++){g.glide(1/60);near(pondEnd(g),panelTop(g))}
  near(pondEnd(g),915);
});
test('the slide is smooth and quick, whatever the frame rate',()=>{
  for(const fps of[30,60,120]){
    const g=phone();g.el('custom').onclick();let most=0,was=0,t=0;
    while(g.slide<.99&&t<1){g.glide(1/fps);t+=1/fps;most=Math.max(most,g.slide-was);was=g.slide}
    assert.ok(t>.2&&t<.5,`${fps} fps took ${t}`);assert.ok(most<8/fps,`${fps} fps jumped ${most}`);
  }
});
test('a slow frame cannot make the panel overshoot',()=>{
  const g=phone();g.el('custom').onclick();for(let i=0;i<40;i++){g.glide(.05);assert.ok(g.slide<=1)}assert.equal(g.slide,1);
});
test('with reduced motion the panel opens and closes at once',()=>{
  const g=load(F,{phone:true,width:412,height:915,calm:true});
  g.el('custom').onclick();near(pondEnd(g),915*.48);g.el('grip').onclick();near(pondEnd(g),915);
});
test('the match is unchanged by opening, half dragging and closing the panel',()=>{
  const g=rally(8,{phone:true,width:412,height:915,calm:false}),{sp,vx,vy,x,y}=g.ball,W=g.W;
  g.pause();g.el('custom').onclick();settle(g);
  grip(g,'pointerdown',500);grip(g,'pointermove',590,300);grip(g,'pointerup',590,900);settle(g);
  assert.ok(open(g));near(g.ball.x/g.W,x/W,.001);
  g.el('grip').onclick();settle(g);
  near(g.ball.x,x,.01);near(g.ball.y,y,.01);near(g.ball.sp,sp,.01);near(g.ball.vx,vx,.01);near(g.ball.vy,vy,.01);
});
test('the panel follows the finger, and no further up than open',()=>{
  const g=phone();g.el('custom').onclick();settle(g);
  grip(g,'pointermove',900);near(panelTop(g),915*.48); /* moving without pressing */
  grip(g,'pointerdown',500);grip(g,'pointermove',560,50);near(panelTop(g),915*.48+60);near(pondEnd(g),panelTop(g));
  g.glide(1/60);near(panelTop(g),915*.48+60); /* it stays under a finger that is holding still */
  grip(g,'pointermove',300,100);near(panelTop(g),915*.48);
});
test('letting go past a third of the way closes, and before that springs back',()=>{
  for(const[far,stays]of[[140,true],[180,false]]){
    const g=phone();g.el('custom').onclick();settle(g);
    grip(g,'pointerdown',500);grip(g,'pointermove',500+far,400);grip(g,'pointermove',500+far,800);grip(g,'pointerup',500+far,810);
    settle(g);assert.equal(open(g),stays,far+'px');near(pondEnd(g),stays?915*.48:915);
  }
});
test('a quick flick down closes from a short distance',()=>{
  const g=phone();g.el('custom').onclick();settle(g);
  grip(g,'pointerdown',500);grip(g,'pointermove',520,16);grip(g,'pointermove',545,32);grip(g,'pointerup',545,34);
  assert.ok(!open(g));
});
test('a drag that Android cancels springs back',()=>{
  const g=phone();g.el('custom').onclick();settle(g);
  grip(g,'pointerdown',500);grip(g,'pointermove',800,300);grip(g,'pointercancel',800,310);
  settle(g);assert.ok(open(g));near(pondEnd(g),915*.48);
});
test('the click that ends a drag does not close the panel, but later taps and keys do',()=>{
  const g=phone();g.el('custom').onclick();settle(g);
  grip(g,'pointerdown',500);grip(g,'pointermove',540,300);grip(g,'pointerup',540,900);g.el('grip').onclick({detail:1});assert.ok(open(g));
  grip(g,'pointerdown',500);grip(g,'pointermove',540,300);grip(g,'pointerup',540,900);g.el('grip').onclick({detail:0});assert.ok(!open(g),'key');
  g.el('custom').onclick();settle(g);grip(g,'pointerdown',500);grip(g,'pointerup',501,50);g.el('grip').onclick({detail:1});assert.ok(!open(g),'tap');
});
for(const code of['Escape','KeyP','Space'])test(code+' with the panel open only closes it',()=>{
  const g=phone();g.el('custom').onclick();key(g,code);assert.ok(!open(g));assert.equal(g.mode,'menu');
  g.begin();g.pause();g.el('custom').onclick();key(g,code);assert.ok(!open(g));assert.equal(g.mode,'pause');
});
test('Space still works the buttons and choices inside the panel',()=>{
  const g=phone();g.el('custom').onclick();
  assert.equal(key(g,'Space',g.el('mix')),false);assert.ok(open(g));assert.equal(g.mode,'menu');
});
test('starting or resuming a match closes the panel',()=>{
  const g=phone();
  for(const go of['begin','resume']){
    g.el('custom').onclick();g[go]();
    assert.ok(!open(g),go);assert.equal(g.mode,'play');assert.equal(g.el('over').hidden,true);assert.equal(g.el('tray').inert,true);
    g.pause();
  }
});
test('a double tap that closes the panel does not press the button underneath',t=>{
  let now=1000;t.mock.method(performance,'now',()=>now);
  const g=phone(),blocked=detail=>{let stopped=false;g.el('over').fire('click',{detail,stopPropagation(){stopped=true}});return stopped};
  assert.equal(blocked(1),false,'before any panel');
  g.el('custom').onclick();g.el('grip').onclick();
  now+=250;assert.equal(blocked(2),true,'second tap');assert.equal(blocked(0),false,'keyboard');
  now+=150;assert.equal(blocked(1),false,'a new tap');
});
test('only the open tab is marked as chosen, and each visit starts on Look',()=>{
  const g=phone(),chosen=()=>['look','match','pond'].filter(t=>g.el('t-'+t).attrs['aria-pressed']==='true');
  g.el('custom').onclick();assert.deepEqual(chosen(),['look']);
  g.el('t-pond').onclick();assert.equal(g.el('tray').dataset.tab,'pond');assert.deepEqual(chosen(),['pond']);
  g.el('grip').onclick();g.el('custom').onclick();assert.deepEqual(chosen(),['look']);
});
test('a cut-out at the bottom does not move the koi while the panel covers it',()=>{
  const g=load(F,{phone:true,width:412,height:915,insets:{top:40,bottom:48}}),u=620/412;
  g.el('custom').onclick();settle(g);near(g.ends[0],50+12*u);near(g.ends[1],50+40*u);
  g.el('grip').onclick();settle(g);near(g.ends[0],50+48*u);
});

/* ---------- vibration ---------- */
/* a match without lily pads, on a phone whose app records each buzz */
const buzzing=(options={})=>{
  const buzzes=[],g=load(F,{coarse:true,koiApp:{buzz:kind=>buzzes.push(kind)},...options});
  g.S.pads='0';g.setPads();return Object.assign(g,{buzzes});
};
/* puts the ball just in front of koi i and runs until the koi has sent it back */
const hit=(g,i)=>{
  const s=i?-1:1;
  Object.assign(g.ball,{wait:0,x:i?g.W-g.ends[1]-60:g.ends[0]+60,y:g.fish[i].y,vx:-s*400,vy:0});
  for(let n=0;n<240&&g.ball.vx*s<0;n++)g.step(1/240);
  assert.ok(g.ball.vx*s>0,'koi '+i+' did not hit');
};
/* sends the ball out past the left (0) or right (1) end */
const out=(g,end)=>{Object.assign(g.ball,{wait:0,x:end?g.W+31:-31,y:310,vx:end?400:-400,vy:0});g.step(1/240)};
test("your koi's hits buzz but the computer's do not",()=>{
  const g=buzzing();g.begin();hit(g,0);hit(g,1);assert.deepEqual(g.buzzes,['hit']);
});
test('both koi buzz with two players',()=>{
  const g=buzzing();g.S.players='2';g.begin();hit(g,0);hit(g,1);assert.deepEqual(g.buzzes,['hit','hit']);
});
test('a point buzzes for either side',()=>{
  const g=buzzing();g.begin();out(g,0);out(g,1);
  assert.deepEqual(g.score,[1,1]);assert.deepEqual(g.buzzes,['point','point']);
});
test('the winning point buzzes too',()=>{
  const g=buzzing();g.begin();g.score=[6,0];out(g,1);
  assert.equal(g.mode,'over');assert.deepEqual(g.buzzes,['point']);
});
test('Off means no vibration',()=>{
  const g=buzzing();g.S.buzz='off';g.begin();hit(g,0);out(g,0);assert.deepEqual(g.buzzes,[]);
});
test('banks and lily pads do not buzz',()=>{
  const g=buzzing();g.begin();
  Object.assign(g.ball,{wait:0,x:g.W/2,y:60,vx:0,vy:-400});for(let n=0;n<240&&g.ball.vy<0;n++)g.step(1/240);
  assert.ok(g.ball.vy>0,'no bank bounce');
  g.S.pads='1';g.setPads();g.drift();const p=g.pads[0];
  Object.assign(g.ball,{x:p.x-100,y:p.y,vx:400,vy:0});for(let n=0;n<240&&g.ball.vx>0;n++)g.step(1/240);
  assert.ok(g.ball.vx<0,'no pad bounce');assert.deepEqual(g.buzzes,[]);
});
test('nothing buzzes on the start screen',()=>{
  const g=buzzing();hit(g,0);out(g,0);assert.equal(g.mode,'menu');assert.deepEqual(g.buzzes,[]);
});
test('a browser phone uses its own vibration',()=>{
  const buzzes=[];
  /* browsers refuse vibrate() unless it is called on navigator */
  function vibrate(ms){buzzes.push(this?.vibrate===vibrate?ms:'detached')}
  const g=buzzing({koiApp:undefined,vibrate});g.begin();
  hit(g,0);assert.deepEqual(buzzes,[12]);
  out(g,0);assert.deepEqual(buzzes,[12,45]);
});
test('a vibration that fails or is missing does not stop the game',()=>{
  for(const koiApp of[{},{buzz(){throw new Error('no motor')}}]){
    const g=buzzing({koiApp});g.begin();hit(g,0);out(g,0);assert.deepEqual(g.score,[0,1]);
  }
});
test('the choice is offered where vibration works',()=>{
  assert.equal(buzzing().el('f-buzz').hidden,false);
  assert.equal(load(F,{coarse:true,vibrate(){}}).el('f-buzz').hidden,false);
});
test('the choice is hidden where vibration is impossible',()=>{
  const g=load(F,{coarse:true});assert.equal(g.el('f-buzz').hidden,true);
});
test('the choice is hidden on a computer',()=>{
  const g=load(F,{coarse:false,vibrate(){}});assert.equal(g.el('f-buzz').hidden,true);
});
test('a computer does not vibrate even if its browser could',()=>{
  const buzzes=[],g=buzzing({coarse:false,koiApp:undefined,vibrate:ms=>buzzes.push(ms)});
  g.begin();hit(g,0);out(g,0);assert.deepEqual(buzzes,[]);
});
test('older saved settings load with vibration on',()=>{
  const{S}=load(F,{saved:{pond:'moon',goal:'11'}});
  assert.equal(S.pond,'moon');assert.equal(S.goal,'11');assert.equal(S.buzz,'on');
});
test('Reset turns vibration back on',()=>{
  const g=load(F,{saved:{buzz:'off'}});assert.equal(g.S.buzz,'off');
  g.el('reset').onclick();assert.equal(g.S.buzz,'on');
});
test('a second finger on the handle is ignored',()=>{
  const g=phone(),by=(pointerId,type,clientY,timeStamp)=>g.el('grip').fire(type,{type,pointerId,clientY,timeStamp});
  g.el('custom').onclick();settle(g);
  by(1,'pointerdown',500,0);by(1,'pointermove',540,200);by(2,'pointerdown',470,210);by(2,'pointermove',600,220);near(panelTop(g),915*.48+40);
  by(2,'pointerup',600,230);by(1,'pointermove',560,400);near(panelTop(g),915*.48+60);
  by(1,'pointerup',560,900);settle(g);assert.ok(open(g));
});
