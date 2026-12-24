// Scripted player: predicts the intercept, aims off-centre with a little noise.
module.exports=function bot(g,aim=.85,noise=.1){let off=0,pv=0;return dt=>{
  const b=g.ball,H=620,lo=41,hi=579,s2=hi-lo;
  if(pv<0&&b.vx>0)off=(aim*(Math.random()<.5?-1:1)+(Math.random()*2-1)*noise)*g.S.len/2;pv=b.vx;
  if(b.vx<0){let y=b.y+b.vy*(b.x-g.ends[0])/Math.max(60,-b.vx);y=((y-lo)%(2*s2)+2*s2)%(2*s2);g.fish[0].to=lo+(y>s2?2*s2-y:y)+off}else g.fish[0].to=H/2;
  g.drift();g.step(dt)}};
