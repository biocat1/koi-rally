// Shared by the test files: which game file to load, and ways to drive it.
const load=require('./load'),bot=require('./bot'),path=require('path');
const F=process.env.GAME||path.join(__dirname,'../index.html');
const speed=(g,v)=>g.el('tray').fire('input',{target:{type:'range',id:'speed',value:String(v)}});
const rally=(n,options)=>{const g=load(F,options);g.S.pads='0';g.setPads();g.begin();const p=bot(g);let h=0,pv=0;while(h<n){p(1/240);if(g.ball.wait>0)h=pv=0;else{if(pv*g.ball.vx<0)h++;pv=g.ball.vx}}return g};
module.exports={F,speed,rally};
