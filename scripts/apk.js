// Builds the signed app file, dist/koi-rally.apk. Needs Android Studio, its SDK and the signing key.
const fs=require('fs'),path=require('path'),{spawnSync}=require('child_process');
const root=path.join(__dirname,'..'),android=path.join(root,'android'),win=process.platform==='win32';
const stop=why=>{console.error('\nNo app file was made: '+why);process.exit(1)};
const run=(command,args,cwd=root)=>{
  /* Windows runs .bat files only through a shell, so paths with spaces need quotes. A quoted "npm" can't find itself. */
  const q=s=>/\s/.test(s)?`"${s}"`:s;
  const r=win?spawnSync([command,...args].map(q).join(' '),{cwd,stdio:'inherit',shell:true}):spawnSync(command,args,{cwd,stdio:'inherit'});
  if(r.status!==0)stop(path.basename(command)+' '+args.join(' ')+' failed.');
};
const first=(what,...places)=>places.find(p=>p&&fs.existsSync(p))||stop(what+' was not found. Install Android Studio and open the android folder in it once.');
const local=path.join(android,'local.properties'); /* Android Studio writes the SDK's place here */
const written=fs.existsSync(local)&&/^sdk\.dir=(.*)$/m.exec(fs.readFileSync(local,'utf8'))?.[1].trim().replace(/\\(.)/g,'$1');
const sdk=process.env.ANDROID_HOME=first('The Android SDK',written,process.env.ANDROID_HOME,win&&path.join(process.env.LOCALAPPDATA,'Android/Sdk'));
process.env.JAVA_HOME=first("Android Studio's Java",win&&path.join(process.env.ProgramFiles,'Android/Android Studio/jbr'),process.env.JAVA_HOME);
const tools=path.join(first('The SDK build tools',path.join(sdk,'build-tools')),
  fs.readdirSync(path.join(sdk,'build-tools')).sort((a,b)=>a.localeCompare(b,'en',{numeric:true})).pop()||'none');

const out=path.join(root,'dist/koi-rally.apk');
const made=path.join(android,'app/build/outputs/apk/release/app-release.apk');
for(const f of[out,made])fs.rmSync(f,{force:true}); /* so a failed build can't leave an old file looking new */
run('npm',['run','sync']);
run(path.join(android,win?'gradlew.bat':'gradlew'),['assembleRelease'],android);
run(path.join(tools,win?'apksigner.bat':'apksigner'),['verify','--verbose',made]);
fs.mkdirSync(path.dirname(out),{recursive:true});fs.copyFileSync(made,out);
console.log('\nMade '+out);
