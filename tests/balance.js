const{execFile}=require('child_process'),os=require('os'),path=require('path'),file=process.argv[2]||path.join(__dirname,'../index.html'),jobs=[];
for(const level of['easy','medium','hard']){
  for(const pads of['0','2','4'])jobs.push({n:`${level} pads=${pads}`,level,S:{level,pads}});
  for(const len of[80,210])jobs.push({n:`${level} len=${len}`,level,S:{level,len}});
  for(const speed of[60,170])jobs.push({n:`${level} speed=${speed}`,level,S:{level,speed}});
  for(const W of[700,1600])jobs.push({n:`${level} W=${W} pads=2`,level,W,S:{level,pads:'2'}});
  jobs.push({n:`${level} len=210 speed=60 W=1600`,level,W:1600,S:{level,len:210,speed:60}});
  jobs.push({n:`${level} centre-hitter pads=2`,level,aim:.2,noise:.2,S:{level,pads:'2'}});
}
const players=['easy','medium','hard','1','2','3','4','5'].map(who=>({n:'points won, '+(who>0?'rival '+who:who+' with everything on'),who}));jobs.push(...players);
let i=0;const res=[];const next=()=>{const k=i++;if(k>=jobs.length)return Promise.resolve();return new Promise(r=>execFile(process.execPath,jobs[k].who?[path.join(__dirname,'balance2.js'),file,jobs[k].who]:[path.join(__dirname,'balance1.js'),file,JSON.stringify(jobs[k])],(e,o,se)=>{res[k]=e?{err:se.slice(0,300)}:JSON.parse(o);r(next())}))};
Promise.all(Array.from({length:Math.max(1,Math.min(6,os.cpus().length>>1))},next)).then(()=>{let bad=0;
  jobs.forEach((j,k)=>{const r=res[k],ok=!r.err&&(j.who?r.wins>=20:r.ai>=20&&r.rally<=80);if(!ok)bad++;console.log(ok?'ok  ':'FAIL',j.n.padEnd(36),JSON.stringify(r))});
  const at=n=>res[jobs.findIndex(j=>j.n===n)].miss;
  for(const c of['pads=0','pads=2','pads=4','len=80','len=210','speed=60','speed=170','W=700 pads=2','W=1600 pads=2']){const[e,m,h]=['easy','medium','hard'].map(l=>at(l+' '+c)),ok=e>m&&m>h;if(!ok)bad++;console.log(ok?'ok  ':'FAIL','order easy>medium>hard,',c,e,m,h)}
  for(const[name,list]of[['easy>medium>hard with everything on',players.slice(0,3)],['each rival harder than the last',players.slice(3)]]){
    const w=list.map(j=>res[jobs.indexOf(j)].wins),ok=w.every((x,k)=>!k||x<w[k-1]-3);if(!ok)bad++;console.log(ok?'ok  ':'FAIL','order,',name,...w)}
  console.log(bad?bad+' FAILED':'ALL PASS');process.exit(bad?1:0)});
