const[,,file,cfg]=process.argv,o=JSON.parse(cfg),load=require('./load'),bot=require('./bot');
const g=load(file,{width:o.W||1000,seed:o.seed||7});Object.assign(g.S,{players:'1',treats:'off',visitors:'off',pads:'0',speed:100,len:130,goal:'999999'},o.S);g.setPads();g.drift();g.begin();
const play=bot(g,o.aim??.85,o.noise??.1),dt=1/240,maxT=30000,points=700;let t=0,ai=0,pl=0,ret=0,hits=0,pv=0;
while(ai+pl<points&&t<maxT){const n=g.score[0],m=g.score[1];play(dt);t+=dt;const v=g.ball.vx;
  if(g.score[0]>n){ai++;pv=0}else if(g.score[1]>m){pl++;pv=0}else{if(pv>0&&v<0&&g.ball.x>g.W-90){ret++;hits++}if(pv<0&&v>0&&g.ball.x<90)hits++;pv=v}}
console.log(JSON.stringify({miss:+(100*ai/(ai+ret||1)).toFixed(1),rally:+(hits/(ai+pl||1)).toFixed(1),ai,pl}));
