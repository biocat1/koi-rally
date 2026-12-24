const test=require('node:test'),assert=require('node:assert'),load=require('./load'),{F,speed,rally}=require('./helpers');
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
