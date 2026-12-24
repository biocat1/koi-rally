// Loads the real game script with a stubbed DOM; returns its internals.
const fs=require('fs');
module.exports=function load(file,{width=1000,height=620,seed=1,phone=false,coarse=false,calm=true,insets={},saved=null,records,noSound=false,vibrate,koiApp,scrollY=0}={}){
  let s=seed;Math.random=()=>{s=(s+0x6D2B79F5)|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
  const any=()=>new Proxy(function(){},{get:(o,k)=>k==='createImageData'?(w,h)=>({data:new Uint8ClampedArray(w*h*4)}):k===Symbol.toPrimitive?()=>0:k in o?o[k]:any(),set:()=>true,apply:()=>any()});
  const ctx=any(),els={};
  const mk=id=>{const L={},cls=new Set(),attrs={};return{id,attrs,style:{setProperty(){}},dataset:{},hidden:false,inert:false,firstChild:{},checked:false,
    classList:{add(...c){c.forEach(x=>cls.add(x))},remove(...c){c.forEach(x=>cls.delete(x))},contains:c=>cls.has(c),
      toggle(c,force=!cls.has(c)){force?cls.add(c):cls.delete(c);return!!force}},setAttribute(k,v){attrs[k]=String(v)},setPointerCapture(){},blur(){},focus(){document.activeElement=this},
    addEventListener(t,f){(L[t]??=[]).push(f)},fire(t,e){for(const f of L[t]||[])f(e)},getContext:()=>ctx,closest:()=>null,
    getBoundingClientRect:()=>({left:0,top:0,width,height})}};
  const el=id=>els[id]??=mk(id);
  Object.defineProperty(el('tray'),'offsetHeight',{get:()=>phone?height*.52:height});
  const win=mk('window'),body=mk('body');
  const docs=mk('document');
  const document={body,getElementById:el,createElement:()=>mk('x'),querySelectorAll:()=>[],documentElement:mk('html'),activeElement:mk('a'),hidden:false,addEventListener:(...a)=>docs.addEventListener(...a),fonts:{load:()=>Promise.resolve()}};
  /* enough of the browser's sound system to see what is switched on: every source started and the state of the whole */
  const param=()=>({value:1,setValueAtTime(v){this.value=v;this.now=true},setTargetAtTime(v){this.value=v;this.now=false},exponentialRampToValueAtTime(){},linearRampToValueAtTime(){},cancelScheduledValues(){}});
  const node=more=>({connect:to=>to,disconnect(){},...more});
  const audio={state:'suspended',currentTime:0,sampleRate:8000,destination:node(),started:[],notes:[],resume(){this.state='running'},suspend(){this.state='suspended'},
    createGain:()=>node({gain:param()}),createDelay:()=>node({delayTime:param()}),createBiquadFilter:()=>node({frequency:param(),Q:param()}),
    createBuffer:(n,length)=>({getChannelData:()=>new Float32Array(length)}),
    createOscillator(){return node({frequency:param(),start(){audio.started.push('tone')},stop(){}})},
    createBufferSource(){return node({playbackRate:param(),start(at=0){audio.started.push(this.loop?'loop':'noise');audio.notes.push({at,rate:this.playbackRate.value})},stop(){}})}};
  const window={claude:null,koiApp,AudioContext:noSound?undefined:function(){return audio}};
  const answers={'(prefers-reduced-motion:reduce)':()=>calm,'(max-width:560px)and(orientation:portrait)':()=>phone,'(pointer:coarse)':()=>coarse};
  const queries=[],observers=[],frames={n:0};
  const matchMedia=media=>{
    const answer=answers[media.replace(/\s/g,'')]||(()=>false),listeners=[];
    const q={media,get matches(){return answer()},addEventListener(t,f){if(t==='change')listeners.push(f)}};
    queries.push({q,listeners});return q};
  const getComputedStyle=()=>({paddingTop:(insets.top||0)+'px',paddingBottom:(insets.bottom||0)+'px'});
  const page={scrollY,history:{scrollRestoration:'auto'}},scrollTo=(x,y)=>{page.scrollY=y};
  const store={};if(saved)store['koi-rally']=JSON.stringify(saved);if(records!==undefined)store['koi-rally-records']=typeof records==='string'?records:JSON.stringify(records);
  const localStorage={getItem:k=>store[k]??null,setItem(k,v){store[k]=String(v)}};
  let src=fs.readFileSync(file,'utf8').match(/<script>([\s\S]*)<\/script>/)[1].trimEnd();
  src=src.slice(0,-1)+`;globalThis.__T={tune,SONGS,get playing(){return band?band.gain.value:0},draw,frame,get G(){return G},get extras(){return extras},get treat(){return treat},set treat(v){treat=v},offer,get visitor(){return visitor},arrive,setPond(){setPads();drift()},get climb(){return climb},clean,unlocked,mote,lenOf,RIVALS,flutter:typeof flutter==='undefined'?undefined:flutter,get motes(){return motes},flowSetNow:()=>stream.gain.now,get flowing(){return stream?stream.gain.value:0},get REC(){return typeof REC==='undefined'?undefined:REC},ball,fish,step,drift,serve,setPads,begin,resume,pause,get S(){return S},get mode(){return mode},get score(){return score},set score(v){score=v},get W(){return W},get tall(){return tall},get pads(){return pads},get time(){return time},glide:typeof glide==='undefined'?undefined:glide,get slide(){return slide},get ends(){return typeof ends==='undefined'?undefined:ends}}}`;
  new Function('document','window','navigator','localStorage','matchMedia','getComputedStyle','devicePixelRatio','ResizeObserver','requestAnimationFrame','addEventListener','DOMMatrix','scrollTo','history',src)
   (document,window,vibrate?{vibrate}:{},localStorage,matchMedia,getComputedStyle,1,class{constructor(f){observers.push(f)}observe(){}},()=>{frames.n++;return 0},win.addEventListener,class{constructor(){return any()}},scrollTo,page.history);
  const g=globalThis.__T;Object.assign(g,{frames,store,audio,docs,el,win,window,body,page,document});
  // Changes the screen the way a browser would: media queries report first, then size observers.
  g.resize=(to={})=>{
    const was=queries.map(({q})=>q.matches);
    ({width=width,height=height,phone=phone}=to);
    queries.forEach(({q,listeners},i)=>{if(q.matches!==was[i])for(const f of listeners)f({matches:q.matches,media:q.media})});
    for(const f of observers)f([]);
  };
  return g;
};
