// How many points in a hundred a person-like player wins: limited speed, some error. Prints one number.
// Usage: node balance2.js <game file> <1 to 5 for a Dragon Gate rival, or easy, medium or hard with treats and visitors on>
const load=require('./load'),[,,file,who]=process.argv,[speed,error]=[560,80],POINTS=260,dt=1/240;
let sum=0;
for(const[seed,width]of[[5,1000],[9,1300]]){
  const g=load(file,{seed,width});
  if(who>0){g.REC.gate=who-1;g.el('gate').onclick();g.begin();g.G.goal='999999'}else{Object.assign(g.S,{level:who,goal:'999999'});g.begin()}
  let err=0,was=0,aim=310,y=310;
  for(let t=0;g.score[0]+g.score[1]<POINTS&&t<20000;t+=dt){
    const b=[g.ball,...g.extras].filter(b=>b.vx<0).sort((p,q)=>p.x-q.x)[0]||g.ball,lo=41,span=538;
    if(was<0&&b.vx>0||g.ball.wait>0&&was)err=Math.random()*2-1;was=b.vx;
    let to=310;if(b.vx<0){let q=b.y+b.vy*(b.x-g.ends[0])/Math.max(60,-b.vx);q=((q-lo)%(2*span)+2*span)%(2*span);to=lo+(q>span?2*span-q:q)+err*error}
    aim+=(to-aim)*7*dt;y+=Math.max(-speed*dt,Math.min(speed*dt,aim-y));g.fish[0].to=y;g.drift();g.step(dt);
  }
  sum+=100*g.score[0]/(g.score[0]+g.score[1]);
}
console.log(JSON.stringify({wins:+(sum/2).toFixed(1)}));
