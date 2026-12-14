/* Trial mail parsing may fill model identifiers; the six mandatory checks live only on the MRC model. */
const trialRules = [
 ['sample','CM','確認鞋','Sample shoes','Giày xác nhận','MST/EST：RFC 確認鞋；FST/FSR：PROD.CFM。試做前由 CM 實體點收核對。'],
 ['flow','PED','PFC / BPFC 流程圖','PFC / BPFC flow','Lưu trình PFC / BPFC','各階段獨立 ZZ 版、標記變更並完成簽核；試做前 2 個工作天提交。'],
 ['mold','ME','模具與 E-file 驗證','Mold & E-file','Khuôn & E-file','確認大／中／小或全套 E-file；底加當日確認 A mold，海外級放尺寸與比率需對齊。'],
 ['material','資材','材料 MCS# 與數量','MCS# & quantity','MCS# & số lượng','材料及色號須有 MCS# 批准；MST 至少 5 雙，EST/FST 每尺寸至少 2 雙。'],
 ['chemical','CE','CSS 化學流程簽核','CSS approval','Phê duyệt CSS','全套底加前完成 CSS 測試；CE 通過後 1 個工作天內簽核並通知 PMO／CM。'],
 ['machine','IKT','100% 量產標準機台','Production-standard equipment','Thiết bị chuẩn sản xuất','針車、底加、組裝貼合設備、治工具及夾具設定須與日後量產規範一致。']
];
if(typeof window!=='undefined')window.MRC_TRIAL_CHECKS=trialRules;
function trialMailInfo(mail) {
 const raw=String(mail.subject||'')+'\n'+String(mail.body||''),fold=typeof window!=='undefined'&&window.mrcFoldText,text=fold?fold(raw):raw;
 if(!/試[做作]|试[做作]|trial\s+(?:schedule|stage|notification)|internal\s+fsr\s+trial|thử\s+làm/i.test(raw))return null;
 const normalized=raw.normalize('NFKC').toUpperCase().replace(/_/g, ' ');
 const models=[...new Set((normalized.match(/\b(?:SWBT|SWB|SOBT|SOB|JDB|BBB|KDB|PN)[-–]?\d{3,5}(?:[-–]\d|[A-Z]{1,2})?\b/g)||[]).map(x=>x.toUpperCase().replace(/[–‐‑]/g,'-')) )];
 const colors=[...new Set((normalized.match(/\b[A-Z]{1,3}[- ]?\d{4}[- ]?\d{3}(?:[-–]\d{3})?\b/g)||[]).map(x=>x.replace(/[–‐‑]/g,'-').replace(/[^A-Z0-9-]/g,'').replace(/^([A-Z]{1,3})[- ]?(\d{4})[- ]?(\d{3})(?:-(\d{3}))?$/,(_,prefix,n1,n2,n3)=>prefix+n1+'-'+n2+(n3?'-'+n3:''))))];
 const stageMatch=normalized.match(/(?:內部全套試做|内部全套试做|全套試做|全套试做|試做通知|试作通知|試作通知|試做|试做|試作|试作|INTERNAL\s+FSR\s+TRIAL|TRIAL\s+(?:SCHEDULE|STAGE|NOTIFICATION))/i),timeMatch=raw.match(/(?:\b\d{1,2}\/\d{1,2}(?:\s*(?:上午|下午|AM|PM)?\s*\d{1,2}:\d{2})?|\b\d{4}[-/年]\d{1,2}[-/月]\d{1,2}日?)/i),venueMatch=raw.match(/(?:D[1-4][A-Z]?|A[1-4][A-Z]?|[A-Z]\dF)\b/i);return {models,colors,season:(normalized.match(/\b(?:SP|SU|FA|HO)\d{2}\b/)||[])[0]||'',model:models.length===1?models[0]:'',color:colors.length===1?colors[0]:'',stage:stageMatch?/内部全套试做/i.test(stageMatch[0])?'內部全套試做':stageMatch[0]:'',time:timeMatch?.[0]||'',venue:venueMatch?.[0]||''};
}
function trialMatches(model,color,projects=readinessProjects) {
 const norm=v=>typeof window!=='undefined'&&window.mrcCode?window.mrcCode(v):String(v||'').normalize('NFKC').trim().toUpperCase().replace(/[^A-Z0-9]/g,'');
 return projects.filter(p=>norm(model)&&norm(color)&&norm(p.model)===norm(model)&&norm(p.color)===norm(color));
}
function trialProjectMatches(info,projects=readinessProjects) {
 const norm=value=>String(value||'').normalize('NFKC').toUpperCase().replace(/[^A-Z0-9]/g,'');
 const models=new Set(info.models.map(norm)),colors=new Set(info.colors.map(norm)),season=norm(info.season);
 if(!models.size||!colors.size)return [];
 return projects.filter(project=>models.has(norm(project.model))&&colors.has(norm(project.color))&&(!season||!norm(project.season)||norm(project.season)===season));
}
function isMrcPost(post) {return !!post.readinessId||readinessProjects.some(p=>p.postId===post.id)||/readiness|型體就緒|sẵn sàng/i.test(post.source||'')||post.stage==='VP Model Readiness';}
function trialTitle(rule){return rule[uiLang==='en'?3:uiLang==='vi'?4:2]}
function trialPending(project){return trialRules.filter(r=>project.trialChecks?.find(i=>i.id===r[0])?.status!=='done')}
function prepareTrialPost(post,mail) {
 const info=trialMailInfo(mail);if(!info)return;
 post.model=post.model||info.model;post.color=post.color||info.color;
}
window.prepareTrialPost=prepareTrialPost;
(() => {
 const directory=document.createElement('section');directory.className='mrcDirectory';directory.hidden=true;document.querySelector('#posts').before(directory);
 const baseRender=render;
 render=()=>{baseRender();directory.hidden=view!=='feed'||feedModes.get(activeUser?.account)!=='mrc'};
 render();
})();

