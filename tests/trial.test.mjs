import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const context={window:{},TextDecoder,readinessProjects:[{id:'R1',model:'SWBT-1790',color:'IW3943-700',postId:'P1'}],uiLang:'zh'};
vm.createContext(context);
vm.runInContext(fs.readFileSync('classic/paleo-trial.js','utf8').split('(() => {')[0],context);
const mail={subject:'SWBT-1790 SU27 IW3943-700 thử làm toàn size nội bộ/ 內部全套試做 12/1 13:30 D3F',body:'以下為12/1試作通知. Below is trial schedule for 12/1.'};
const info=context.trialMailInfo(mail);
assert.equal(info.model,'SWBT-1790');assert.equal(info.color,'IW3943-700');assert.equal(info.time,'12/1 13:30');assert.equal(info.venue,'D3F');
assert.equal(context.trialMailInfo({subject:'General update',body:'Please review quality'}),null);
for (const phrase of ['internal fsr trial','試做','內部全套試做會議','大試做會議','中試做會議','小試做會議']) {
  assert.ok(context.trialMailInfo({subject:'SWBT-1790 IW3943-700 '+phrase}),phrase);
}
const ambiguous=context.trialMailInfo({subject:'SU27_SOB-1743GS/SOBT-1255_IU6284/IU6313-003_INTERNAL FSR TRIAL'});
assert.equal(ambiguous.model,'');
assert.equal(ambiguous.color,'IU6313-003');
const candidates=[{id:'A',model:'SOB-1743GS',color:'IU6313-003',season:'SU27',trialChecks:[]},{id:'B',model:'SOBT-1255',color:'IU6313-003',season:'FA27'}];
assert.equal(context.trialProjectMatches(ambiguous,candidates).length,1);
assert.equal(context.trialProjectMatches(ambiguous,candidates)[0].id,'A');
assert.equal(context.trialProjectMatches(ambiguous,[]).length,0);
assert.equal(context.trialProjectMatches(ambiguous,[candidates[0],{...candidates[0],id:'C'}]).length,2);

assert.equal(context.trialMatches('SWBT-1790','IW3943-700',[{id:'A',model:'SWBT-1790',color:'IW3943-700'},{id:'B',model:'SWBT-1790',color:'IW3943-700'}]).length,2);

const simplified=context.trialMailInfo({subject:'SWBT-1790 SU27 IW3943-700 内部全套试做 12/1 13:30 D3F',body:'试做通知'});
assert.equal(simplified.model,'SWBT-1790');assert.equal(simplified.color,'IW3943-700');assert.equal(simplified.stage,'內部全套試做');
const suffixed=context.trialMailInfo({subject:'SWB-1790WS (IW3953-700-002) 試做通知'});
assert.equal(suffixed.model,'SWB-1790WS');assert.equal(suffixed.color,'IW3953-700-002');
const mappingSource=fs.readFileSync('classic/paleo-decision.js','utf8').split('const css=')[0]+'window.mrcFoldText=foldMrcText;window.mrcCode=mrcCode;})();';
const mappingContext={window:{},readinessProjects:[]};vm.createContext(mappingContext);vm.runInContext(mappingSource,mappingContext);
assert.equal(mappingContext.window.mrcCode('ＳＷＢＴ－１７９０'),'SWBT1790');
assert.equal(mappingContext.window.mrcFoldText('型号：颜色：IW3943-700'),'型體配色IW3943700');
assert.equal(mappingContext.window.mrcFoldText('试作阶段：生产编号'), '試做階段配色');
assert.equal(context.trialMatches('swbt-1790','IW3943-700').length,1);
assert.equal(context.trialMatches('SWBT-1790','IW3943-701').length,0);
const post={id:'MAIL-1'};context.prepareTrialPost(post,mail);
assert.equal(post.model,'SWBT-1790');assert.equal(post.color,'IW3943-700');
assert.equal('readinessId' in post,false);assert.equal('trialReadiness' in post,false);
assert.equal(context.isMrcPost(post),false);assert.equal(context.isMrcPost({id:'P1'}),true);assert.equal(context.isMrcPost({id:'MRC-123',source:'工作台貼文'}),false);
for(const file of fs.readdirSync('classic').filter(f=>f.endsWith('.js')))new vm.Script(fs.readFileSync('classic/'+file,'utf8'));
for(const match of fs.readFileSync('classic/index.html','utf8').matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi))if(match[1].trim())new vm.Script(match[1]);
console.log('Trial mail model/color mapping, MRC-only checklist ownership and browser script syntax passed');

