import fs from 'node:fs';import path from 'node:path';
const root=process.cwd(), out=path.join(root,'dist/server');fs.rmSync(path.join(root,'dist'),{recursive:true,force:true});fs.mkdirSync(out,{recursive:true});
const readJsonAssignment=(source,name)=>{const match=source.match(new RegExp('(?:const|let|var)\\s+'+name+'\\s*=\\s*([\\s\\S]*?);'));if(!match)throw new Error(`Build input is missing JSON assignment: ${name}`);try{return JSON.parse(match[1])}catch(error){throw new Error(`Build input ${name} must be strict JSON: ${error.message}`)}};
const source=fs.readFileSync(path.join(root,'classic/readiness-templates.js'),'utf8');const readinessData=readJsonAssignment(source,'readinessTemplates');fs.writeFileSync(path.join(out,'templates.js'),'export const readinessTemplates = '+JSON.stringify(readinessData)+';\n');
// The legacy client seed is intentionally empty; the live client data remains in the HTML asset.
fs.writeFileSync(path.join(out,'legacy-seed.js'),'export const legacySeed = [];\n');
const files=new Map();function add(dir,prefix){for(const entry of fs.readdirSync(path.join(root,dir),{withFileTypes:true})){const relative=path.join(dir,entry.name);if(entry.isDirectory())add(relative,prefix+'/'+entry.name);else files.set(prefix+'/'+entry.name,path.join(root,relative))}}
add('ui','');add('classic','/classic');files.set('/logo.png',path.join(root,'classic/paleo-logo.png'));files.set('/paleo-msg.js',path.join(root,'classic/paleo-msg.js'));
const type={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.png':'image/png','.webmanifest':'application/manifest+json'};const assets={};for(const [url,file] of files)assets[url]={type:type[path.extname(file)]||'application/octet-stream',data:fs.readFileSync(file).toString('base64')};fs.writeFileSync(path.join(out,'assets.js'),'export const assets = '+JSON.stringify(assets)+';\n');fs.copyFileSync(path.join(root,'worker/index.js'),path.join(out,'index.js'));fs.mkdirSync(path.join(root,'dist/.openai'),{recursive:true});fs.copyFileSync(path.join(root,'.openai/hosting.json'),path.join(root,'dist/.openai/hosting.json'));console.log('Worker built with',files.size,'assets');

fs.copyFileSync(path.join(root,'worker/storage.js'),path.join(out,'storage.js'));

fs.copyFileSync(path.join(root,'worker/migration.js'),path.join(out,'migration.js'));
