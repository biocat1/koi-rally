// Makes www/, the copy of the game that goes inside the Android app.
const fs=require('fs'),path=require('path');
const SCRIPTS='<script src="capacitor.js"></script><script src="native.js"></script>';
function buildWww(root,out){
  const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
  if(html.split('</head>').length!==2)throw new Error('index.html needs exactly one </head>');
  fs.rmSync(out,{recursive:true,force:true});fs.mkdirSync(out,{recursive:true});
  fs.writeFileSync(path.join(out,'index.html'),html.replace('</head>',SCRIPTS+'</head>'));
  fs.cpSync(path.join(root,'fonts'),path.join(out,'fonts'),{recursive:true});
  fs.copyFileSync(path.join(root,'node_modules/@capacitor/core/dist/capacitor.js'),path.join(out,'capacitor.js'));
  for(const f of['native.js','unsupported.html'])fs.copyFileSync(path.join(root,'app',f),path.join(out,f));
}
module.exports={buildWww};
if(require.main===module){const root=path.join(__dirname,'..');buildWww(root,path.join(root,'www'))}
