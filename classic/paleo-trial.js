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
 .mrcCompact{margin:10px 18px;border:1px solid var(--line);border-radius:10px;overflow:hidden}.mrcCompact>summary{padding:12px;cursor:pointer;display:flex;align-items:center;gap:10px;list-style:none}.mrcCompact>summary:after{content:'⌄';margin-left:auto}.mrcCompact[open]>summary:after{content:'⌃'}.mrcCompact small{display:block;color:var(--muted)}.mrcCompact .taskBox{margin:0}.trialStatus{padding:12px;background:var(--soft);border-bottom:1px solid var(--line)}.trialStatus b{color:var(--amber)}.trialItems{padding:0 12px}.trialItem{padding:12px 0;border-bottom:1px solid var(--line);display:flex;gap:10px;align-items:center}.trialItem>div{flex:1}.trialItem p{font-size:12px;margin:4px 0;color:var(--muted)}.trialItem button,.mrcCompact button{border:1px solid var(--line);background:var(--soft);color:var(--ink);border-radius:8px;padding:7px 10px}.mrcDirectory{margin-bottom:14px}.mrcDirectory .mrcCompact{margin:8px 0}.mrcDirectory h3{margin:8px 0}.trialLink{padding:12px;display:flex;gap:8px;flex-wrap:wrap}.trialLink select{max-width:100%;background:var(--soft);color:var(--ink);border:1px solid var(--line);padding:6px}.trialAlert{padding:10px;background:var(--soft);color:var(--ink);border:1px solid var(--line);border-radius:8px}.trialEditor textarea{width:100%;min-height:90px}.trialEditor select{padding:8px}`;document.head.append(style);
 function projectSummary(project){const items=projectItems(project),pending=[...new Set(items.filter(i=>!['done','na'].includes(i.status)).map(i=>i.unit))];return pending.length?tr('尚未完成：','Incomplete: ','Chưa xong: ')+pending.join('、'):tr('所有單位已完成','All teams completed','Tất cả đã xong')}
 function trialCard(post){const t=post.trialReadiness,pending=trialPending(t),project=readinessProjects.find(p=>p.id===post.readinessId);
 return `<details class="mrcCompact" data-mrc-expand="trial-${esc(post.id)}" ${expanded.has('trial-'+post.id)?'open':''}><summary><div><b>${tr('試做前查核','Trial prerequisites','Điều kiện thử làm')} · ${6-pending.length}/6</b><small>${esc(pending.length?tr('暫勿試做・待確認：','Hold trial · pending: ','Tạm dừng · chờ: ')+pending.map(trialTitle).join('、'):tr('六項已確認','Six checks confirmed','Đã xác nhận 6 mục'))}</small></div></summary><div class="trialStatus"><b>${pending.length?tr('缺一即停：未全部確認前不可視為就緒。','Hold until all six prerequisites are confirmed.','Chưa đủ 6 mục: chưa sẵn sàng.'):tr('六項查核完成','Prerequisites completed','Đã hoàn thành')}</b><small>${esc([t.stage,t.time,t.venue].filter(Boolean).join(' · '))}</small></div><div class="trialLink">${project?`<button data-trial-project="${esc(project.id)}">MRC · ${esc(project.model)} / ${esc(project.color)} →</button>`:`<span>${tr('MRC 尚未關聯；請由 PM 建檔或確認對應型體配色。','MRC not linked; ask PM to create or confirm the model/colorway.','Chưa liên kết MRC; PM cần xác nhận mã/phối màu.')}</span><select data-trial-link-select="${esc(post.id)}"><option value="">${tr('選擇相同型體／配色','Select matching model/colorway','Chọn mã/phối màu')}</option>${trialMatches(post.model,post.color).map(p=>`<option value="${esc(p.id)}">${esc(p.model)} / ${esc(p.color)} · ${esc(p.id)}</option>`).join('')}</select><button data-trial-link="${esc(post.id)}">${tr('關聯 MRC','Link MRC','Liên kết MRC')}</button>`}</div><div class="trialItems">${trialRules.map(r=>{const item=t.items.find(i=>i.id===r[0])||{};return `<div class="trialItem"><div><b>${item.status==='done'?'✓':'○'} ${esc(trialTitle(r))} · @${esc(item.unit||r[1])}</b><p>${esc(r[5])}</p><small>${esc(item.note||tr('待確認，尚無完成證據','Pending evidence','Chờ bằng chứng'))}${item.updatedBy?' · '+esc(item.updatedBy):''}</small></div><button data-trial-edit="${esc(post.id)}" data-trial-item="${r[0]}">${tr('回報','Update','Cập nhật')}</button></div>`}).join('')}</div></details>`;
 }
 const basePost=postHtml;
 postHtml=post=>{let html=basePost(post);if(!isMrcPost(post))return html;
 const tpl=document.createElement('template');tpl.innerHTML=html;const card=tpl.content.querySelector('.post');if(!card)return html;
 const box=card.querySelector('.taskBox'),project=readinessProjects.find(p=>p.postId===post.id);
 if(box){const d=document.createElement('details');d.className='mrcCompact';d.dataset.mrcExpand=post.id;d.open=expanded.has(post.id);const tasks=post.assignments||[],pending=tasks.filter(a=>a.status!=='done');d.innerHTML='<summary><div><b>'+tr('單位進度','Team progress','Tiến độ bộ phận')+'</b><small>'+esc(project?projectSummary(project):tr('尚未完成：','Incomplete: ','Chưa xong: ')+pending.map(a=>a.assignee).join('、'))+'</small></div></summary>';box.before(d);d.append(box)}
 if(post.trialReadiness)card.querySelector('.postBody')?.insertAdjacentHTML('afterend',trialCard(post));return tpl.innerHTML;
 };
 document.addEventListener('toggle',e=>{const key=e.target.dataset?.mrcExpand;if(key)e.target.open?expanded.add(key):expanded.delete(key)},true);
 const directory=document.createElement('section');directory.className='mrcDirectory';directory.hidden=true;$('#posts').before(directory);
 const baseRender=render;
 render=()=>{baseRender();directory.hidden=view!=='feed'||feedModes.get(activeUser?.account)!=='mrc';if(directory.hidden)return;
 const q=query.toLowerCase();directory.innerHTML='<h3>MRC · '+tr('型體就緒','Model readiness','Sẵn sàng mẫu')+'</h3>'+readinessProjects.filter(p=>(p.model+' '+p.color+' '+p.pm).toLowerCase().includes(q)).map(p=>`<details class="mrcCompact" data-mrc-expand="project-${esc(p.id)}" ${expanded.has('project-'+p.id)?'open':''}><summary><div><b>${esc(p.model)} / ${esc(p.color)}</b><small>${esc(projectSummary(p))}</small></div></summary><div class="trialLink"><button data-trial-project="${esc(p.id)}">${tr('開啟正式檢核表','Open checklist','Mở danh sách')} →</button><span>${esc(p.factory)} · ${esc(p.season)} · PM ${esc(p.pm)}</span></div>${posts.filter(x=>x.readinessId===p.id&&x.trialReadiness).map(trialCard).join('')}</details>`).join('')};
 async function patch(postId,data){const response=await fetch('../api/classic-trial/'+encodeURIComponent(postId),{method:'PATCH',credentials:'same-origin',headers:{'content-type':'application/json'},body:JSON.stringify(data)});const result=await response.json();if(!response.ok)throw Error(result.error||'儲存失敗');const p=posts.find(x=>x.id===postId);if(p)Object.assign(p,result.data);window.acceptClassicRecord?.(result);localStorage.setItem('mrcDemoPosts',JSON.stringify(posts));render();return result}
 document.addEventListener('click',async e=>{const project=e.target.closest('[data-trial-project]');if(project){openReadyDetail(project.dataset.trialProject);return}
 const link=e.target.closest('[data-trial-link]');if(link){const post=posts.find(p=>p.id===link.dataset.trialLink),select=link.parentElement.querySelector('select');if(!select.value)return toast(tr('請先選擇 MRC','Select MRC first','Chọn MRC'));link.disabled=true;try{await patch(post.id,{readinessId:select.value,revision:post.trialReadiness.revision})}catch(error){toast(error.message);link.disabled=false}return}
 const edit=e.target.closest('[data-trial-edit]');if(!edit)return;const post=posts.find(p=>p.id===edit.dataset.trialEdit),item=post?.trialReadiness.items.find(i=>i.id===edit.dataset.trialItem);if(!item)return;
 const rule=trialRules.find(r=>r[0]===item.id);modal(tr('試做前查核回報','Trial prerequisite update','Cập nhật điều kiện'),`<div class="trialEditor"><h3>${esc(trialTitle(rule))} · @${esc(item.unit)}</h3><p>${esc(rule[5])}</p><select id="trialState"><option value="pending">${tr('待確認','Pending','Chờ')}</option><option value="issue">${tr('未就緒／異常','Not ready / issue','Chưa sẵn sàng')}</option><option value="done">${tr('已完成查核','Verified complete','Đã xác nhận')}</option></select><p>${tr('完成時須填寫證據／簽核或點收紀錄。','Evidence or approval record is required to complete.','Cần bằng chứng để hoàn thành.')}</p><textarea id="trialNote">${esc(item.note||'')}</textarea><button class="primary" id="trialSave">${tr('儲存回報','Save','Lưu')}</button><output id="trialError"></output></div>`,'trial-update');$('#submitModal').hidden=true;$('#trialState').value=item.status;
 $('#trialSave').onclick=async()=>{const button=$('#trialSave');button.disabled=true;try{await patch(post.id,{itemId:item.id,status:$('#trialState').value,note:$('#trialNote').value,revision:post.trialReadiness.revision});close()}catch(error){$('#trialError').textContent=error.message;button.disabled=false}};
 });
 render();
})();
