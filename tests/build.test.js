const test=require('node:test'),assert=require('node:assert'),fs=require('fs');
test('the game loads nothing from the internet',()=>{
  const html=fs.readFileSync('index.html','utf8');
  assert.doesNotMatch(html,/(?:src|href)="https?:|url\(["']?https?:/);
  const files=[...html.matchAll(/url\(["']?(fonts\/[^"')]+)/g)].map(m=>m[1]);
  assert.equal(files.length,3);
  for(const f of files)assert.equal(fs.readFileSync(f).subarray(0,4).toString(),'wOF2');
});
