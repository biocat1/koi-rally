const test=require('node:test'),assert=require('node:assert'),fs=require('fs'),os=require('os'),path=require('path');
const root=path.join(__dirname,'..'),read=(...p)=>fs.readFileSync(path.join(...p));
test('the game loads nothing from the internet',()=>{
  const html=read(root,'index.html').toString();
  assert.doesNotMatch(html,/(?:src|href)=["']?(?:https?:)?\/\/|url\(["']?(?:https?:)?\/\/|@import|\bfetch\(/);
  const files=[...html.matchAll(/url\(["']?(fonts\/[^"')]+)/g)].map(m=>m[1]);
  assert.equal(files.length,3);
  for(const f of files)assert.equal(read(root,f).subarray(0,4).toString(),'wOF2');
});
test('the app copy adds only the app scripts',t=>{
  const out=fs.mkdtempSync(path.join(os.tmpdir(),'koi-www-'));t.after(()=>fs.rmSync(out,{recursive:true}));
  fs.writeFileSync(path.join(out,'old.txt'),'left over');
  require('../scripts/build-www').buildWww(root,out);
  assert.deepEqual(fs.readdirSync(out).sort(),['capacitor.js','fonts','index.html','native.js','unsupported.html']);
  assert.deepEqual(fs.readdirSync(path.join(out,'fonts')),fs.readdirSync(path.join(root,'fonts')));
  const html=read(out,'index.html').toString(),added='<script src="capacitor.js"></script><script src="native.js"></script>';
  assert.ok(html.indexOf(added)>0&&html.indexOf(added)<html.indexOf('</head>'));
  assert.equal(html.replace(added,''),read(root,'index.html').toString());
});
