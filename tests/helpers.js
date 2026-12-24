// Shared by the test files: which game file to load, and ways to drive it.
const load=require('./load'),bot=require('./bot'),path=require('path');
const F=process.env.GAME||path.join(__dirname,'../index.html');
const speed=(g,v)=>g.el('tray').fire('input',{target:{type:'range',id:'speed',value:String(v)}});
const rally=(n,options)=>{const g=load(F,options);Object.assign(g.S,{pads:'0',treats:'off',visitors:'off'});g.setPads();g.begin();const p=bot(g);let h=0,pv=0;while(h<n){p(1/240);if(g.ball.wait>0)h=pv=0;else{if(pv*g.ball.vx<0)h++;pv=g.ball.vx}}return g};
const touch=(g,t,id,x,y)=>{const e={type:t,pointerId:id,pointerType:'touch',clientX:x*1000,clientY:y*620,target:{closest:()=>null}};g.el('stage').fire(t,e);g.win.fire(t,e)};
/* lets the settings panel finish sliding */
const settle=g=>{for(let i=0;i<90;i++)g.glide(1/60);return g};
module.exports={F,speed,rally,touch,settle};
