const test=require('node:test'),assert=require('node:assert'),load=require('./load'),{F,speed,rally,touch}=require('./helpers');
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
const phone=()=>load(F,{phone:true,width:412,height:915});
const open=g=>g.body.classList.contains('panel');
const key=(g,code,on=null)=>{let stopped=false;g.win.fire('keydown',{code,target:{closest:()=>on},preventDefault(){stopped=true}});return stopped};
test('Customise opens on Look, and closing returns to the same screen',()=>{
  const g=phone();g.begin();g.score=[3,2];g.pause();g.el('custom').onclick();
  assert.ok(open(g));assert.equal(g.el('tray').dataset.tab,'look');
  assert.equal(g.el('tray').inert,false);assert.equal(g.el('over').hidden,true);
  g.window.koi.back();
  assert.ok(!open(g));assert.equal(g.mode,'pause');assert.equal(g.el('over').hidden,false);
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
  assert.ok(!open(g));assert.equal(g.el('tray').inert,false);assert.equal(g.el('over').hidden,false);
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
test('dragging the handle down more than 60px closes the panel',()=>{
  const g=phone(),grip=(t,y)=>g.el('grip').fire(t,{type:t,pointerId:1,clientY:y});
  g.el('custom').onclick();
  grip('pointermove',900);assert.ok(open(g),'moving without pressing');
  grip('pointerdown',500);grip('pointermove',560);assert.ok(open(g),'60px');
  grip('pointerup',560);grip('pointermove',900);assert.ok(open(g),'after letting go');
  grip('pointerdown',500);grip('pointermove',561);assert.ok(!open(g),'61px');
  g.el('custom').onclick();grip('pointermove',900);assert.ok(open(g),'a finished drag is forgotten');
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
test('only the open tab is marked as chosen, and each visit starts on Look',()=>{
  const g=phone(),chosen=()=>['look','match','pond'].filter(t=>g.el('t-'+t).attrs['aria-pressed']==='true');
  g.el('custom').onclick();assert.deepEqual(chosen(),['look']);
  g.el('t-pond').onclick();assert.equal(g.el('tray').dataset.tab,'pond');assert.deepEqual(chosen(),['pond']);
  g.el('grip').onclick();g.el('custom').onclick();assert.deepEqual(chosen(),['look']);
});
test('a cut-out at the bottom does not move the koi while the panel covers it',()=>{
  const g=load(F,{phone:true,width:412,height:915,insets:{top:40,bottom:48}}),u=620/412;
  g.el('custom').onclick();g.resize({height:439});near(g.ends[0],50+12*u);near(g.ends[1],50+40*u);
  g.el('grip').onclick();g.resize({height:915});near(g.ends[0],50+48*u);
});
