// App only: connects the game to Android. The website never loads this file.
// Runs before the game, so window.koi is looked up only when it is needed.
(()=>{
  const plugin=name=>window.Capacitor.registerPlugin(name);
  const App=plugin('App'),Haptics=plugin('Haptics'),KeepAwake=plugin('KeepAwake'),SystemBars=plugin('SystemBars');
  const quietly=call=>{call.catch(()=>{})}; /* none of these are worth stopping a match for */
  const hideBars=()=>quietly(SystemBars.hide());
  window.koiApp={
    buzz(kind){quietly(Haptics.impact({style:kind==='hit'?'LIGHT':'HEAVY'}))},
    playing(on){quietly(on?KeepAwake.keepAwake():KeepAwake.allowSleep())}
  };
  /* minimise rather than exit, so a paused match is still there on return */
  quietly(App.addListener('backButton',()=>{if(!window.koi.back())quietly(App.minimizeApp())}));
  quietly(App.addListener('pause',()=>{window.koi.pause()}));
  quietly(App.addListener('resume',hideBars)); /* Android can bring its bars back while the app is away */
  hideBars();
})();
