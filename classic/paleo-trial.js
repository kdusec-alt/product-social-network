/* Trial readiness is evidence-based and separate for every imported trial notice. */
const trialRules = [
 ['sample','CM','確認鞋','Sample shoes','Giày xác nhận','MST/EST：RFC 確認鞋；FST/FSR：PROD.CFM。CM 於試做前實體點收核對。'],
 ['flow','PED','PFC / BPFC 流程圖','PFC / BPFC flow','Lưu trình PFC / BPFC','各階段獨立 ZZ 版、標記變更、各單位完整簽核；試做前 2 個工作天提交。'],
 ['mold','ME','模具與 E-file 驗證','Mold & E-file','Khuôn & E-file','ME 完成大／中／小或全套 E-file；底加當日確認 A mold；海外級放尺寸與比率須郵件對齊。'],
 ['material','資材','材料 MCS# 與數量','MCS# & quantity','MCS# & số lượng','材料及色號須 MCS# 批准。MST 至少 5 雙（4成+1半）；EST/FST 每尺寸至少 2 雙（1成+1半）。'],
 ['chemical','CE','CSS 化學流程簽核','CSS approval','Phê duyệt CSS','全套底加前完成 CSS 測試；CE 於通過後 1 個工作天內簽核並通知 PMO／CM。'],
 ['machine','IKT','100% 量產標準機台','Production-standard equipment','Thiết bị chuẩn sản xuất','針車、底加、組裝貼合設備、治工具及工裝夾具設定須與日後量產規範 100% 一致。']
];
function trialMailInfo(mail) {
 const raw=String(mail.subject||'')+'\n'+String(mail.body||''),fold=typeof window!=='undefined'&&window.mrcFoldText,text=fold?fold(raw):raw;
 if(!/試[做作]|试[做作]|trial\s+(?:schedule|stage|notification)|thử\s+làm/i.test(text))return null;
 const subject=String(mail.subject||''),normalized=raw.normalize('NFKC').toUpperCase();
 const models=[...new Set((normalized.match(/\b(?:SWBT|SWB|SOB|JDB|BBB|KDB|PN)[-–]?\d{3,5}(?:[-–]\d|[A-Z]{1,2})?\b/g)||[]).map(x=>x.toUpperCase().replace(/[–‐‑]/g,'-')) )];
 const colors=[...new Set((normalized.match(/\b[A-Z]{1,3}[- ]?\d{4}[- ]?\d{3}(?:[-–]\d{3})?\b/g)||[]).map(x=>x.replace(/[–‐‑]/g,'-').replace(/[^A-Z0-9-]/g,'').replace(/^([A-Z]{1,3})[- ]?(\d{4})[- ]?(\d{3})(?:-(\d{3}))?$/,(_,prefix,n1,n2,n3)=>prefix+n1+'-'+n2+(n3?'-'+n3:''))))];
 const time=subject.match(/\b\d{1,2}[\/-]\d{1,2}\s+\d{1,2}:\d{2}\b/)?.[0]||'';
 const stage=raw.match(/\b(?:MST|EST|FST|FSR)\b/i)?.[0]||(/內部全套試[做作]|内部全套试[做作]|thử làm toàn size nội bộ/i.test(raw)?'內部全套試做':'待確認');
 return {model:models.length===1?models[0]:'',color:colors.length===1?colors[0]:'',stage,time,venue:subject.match(/\b[A-Z]\dF\b/i)?.[0]||''};
}
function trialMatches(model,color,projects=readinessProjects) {
 const norm=v=>typeof window!=='undefined'&&window.mrcCode?window.mrcCode(v):String(v||'').normalize('NFKC').trim().toUpperCase().replace(/[^A-Z0-9]/g,'');
 return projects.filter(p=>norm(model)&&norm(color)&&norm(p.model)===norm(model)&&norm(p.color)===norm(color));
}
function isMrcPost(post) {return !!post.trialReadiness||!!post.readinessId||readinessProjects.some(p=>p.postId===post.id)||/readiness|型體就緒|sẵn sàng/i.test(post.source||'')||post.stage==='VP Model Readiness';}
function trialTitle(rule){return rule[uiLang==='en'?3:uiLang==='vi'?4:2]}
function trialPending(t){return trialRules.filter(r=>t.items?.find(i=>i.id===r[0])?.status!=='done')}
function prepareTrialPost(post,mail) {
 const info=trialMailInfo(mail);if(!info||post.trialReadiness)return;
 post.model=post.model||info.model;post.color=post.color||info.color;
 const matches=trialMatches(post.model,post.color);
 post.readinessId=matches.length===1?matches[0].id:null;
 post.trialReadiness={...info,revision:0,items:trialRules.map(r=>({id:r[0],unit:r[1],status:'pending',note:''}))};
 post.tagRefs=[...(post.tagRefs||[]),...['CM','PED','ME','資材','CE','IKT','PM'].map(name=>({marker:'@',category:'單位',name}))];
}
(() => {
 const tr=(z,e,v)=>paleoLabel(z,e,v), expanded=new Set();
 const style=document.createElement('style');style.textContent=`
 .mrcCompact{margin:10px 18px;border:1px solid var(--line);border-radius:10px;overflow:hidden}.mrcCompact>summary{padding:12px;cursor:pointer;display:flex;align-items:center;gap:10px;list-style:none}.mrcCompact>summary:after{content:'⌄';margin-left:auto}.mrcCompact[open]>summary:after{content:'⌃'}.mrcCompact small{display:block;color:var(--muted)}.mrcCompact .taskBox{margin:0}.trialStatus{padding:12px;background:var(--soft);border-bottom:1px solid var(--line)}.trialStatus b{color:var(--amber)}.trialItems{padding:0 12px}.trialItem{padding:12px 0;border-bottom:1px solid var(--line);display:flex;gap:10px;align-items:center}.trialItem>div:first-child{flex:1;min-width:0}.trialItem p{font-size:12px;margin:4px 0;color:var(--muted)}.trialItem button,.mrcCompact button{border:1px solid var(--line);background:var(--soft);color:var(--ink);border-radius:8px;padding:7px 10px}.trialActions{display:flex;gap:6px;align-items:center;flex-wrap:wrap}.trialCheck{white-space:nowrap;display:flex;gap:5px;align-items:center}.trialCheck input{width:18px;height:18px;accent-color:#16845b}.trialUpload{border:1px