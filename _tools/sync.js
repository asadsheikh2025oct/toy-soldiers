// Map sync: build-level.js -> game.js, in the tree given (REVIEW-EX-R5 N3).
// usage: node _tools/sync.js <root>   (no default: a copy never writes into
// the project by accident)
const fs=require('fs'),cp=require('child_process'),path=require('path');
if(!process.argv[2]){console.error('usage: node sync.js <root folder>');process.exit(1);}
const root=path.resolve(process.argv[2])+path.sep;
if(!fs.existsSync(root+'build-level.js')||!fs.existsSync(root+'game.js')){console.error('no build-level.js/game.js in '+root);process.exit(1);}
const run=a=>cp.execSync('node build-level.js'+a,{cwd:root,stdio:['ignore','pipe','pipe']}).toString().replace(/\r\n/g,'\n').trimEnd();
const map=run(''), upper=run(' --upper');
let s=fs.readFileSync(root+'game.js','utf8');const crlf=s.includes('\r\n');s=s.replace(/\r\n/g,'\n');
s=s.replace(/map: \[\n[\s\S]*?\n  \],/, ()=>'map: [\n'+map+'\n  ],');
s=s.replace(/upper: \[\n[\s\S]*?\n  \],/, ()=>'upper: [\n'+upper+'\n  ],');
fs.writeFileSync(root+'game.js',crlf?s.replace(/\n/g,'\r\n'):s);
console.log('synced '+root);
