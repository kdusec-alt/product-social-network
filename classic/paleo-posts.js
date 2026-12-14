(() => {
const tr = (zh,en,vi) => uiLang === 'en' ? en : uiLang === 'vi' ? vi : zh;
const base = postHtml;
// Presentation only: retain all text unless an Outlook header block is complete.
function mailReadingParts(value) {
  const text = String(value || '').replace(/\r\n?/g, '\n');
  const header = /(?:^|\n)(?=(?:寄件者|發件人|发件人|From|Từ)\s*[:：][^\n]+\n(?:寄件日期|發送日期|发送日期|Sent|Date|Ngày gửi)\s*[:：][^\n]+\n(?:收件者|收件人|To|Đến)\s*[:：][^\n]+)/i.exec(text);
  const split = header ? header.index + (text[header.index] === '\n' ? 1 : 0) : text.length;
  return { current: text.slice(0, split), history: text.slice(split) };
}
function mailReadingBody(value) {
  // Only exact, known boilerplate is folded; partial matches stay visible.
  const disclaimers = [
    '本電子郵件及其附件係屬機密且受法律所保障，任何未經許可的使用、散佈或複製行為均應被嚴格禁止。若台端並非適格收件人，則請您立即通知發信人，並將本電子郵件連同其附件以及實體複本全部銷毀。此外，除經合法授權，否則本電子郵件之內容並不代表寶成國際集團暨其關係企業之官方意見或承諾。感謝您的知悉與配合。',
    'This email, including any attachments thereto, is confidential and may be legally privileged. Any unauthorized use, dissemination, or copying of the information is strictly prohibited. If you are not the intended recipient, please immediately notify the sender, then delete the e-mail including its attachments and destroy all hard copies. Furthermore, unless otherwise legally authorized, this e-mail does not represent any official statement/commitment of POU CHEN GROUP or its affiliates. Your cooperation is extremely appreciated.'
  ];
  const escaped = disclaimers.map(s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  const matcher = new RegExp('(' + escaped.join('|') + ')', 'g');
  return String(value || '').split(matcher).map(part => disclaimers.includes(part)
    ? '<details class="mailReadingDisclaimer"><summary>' + tr('查看免責聲明原文','View disclaimer','Xem tuyên bố miễn trừ') + '</summary><div>' + esc(part) + '</div></details>'
    : esc(part)).join('');
}
function canDelete(post) {
  return !!activeUser && !post.withdrawn && !post.readinessId && !/readiness|就緒/i.test(post.source || '') &&
    (activeUser.unit === '管理者' || post.author === activeUser.name || post.author === activeUser.name + ' · ' + activeUser.unit);
}
postHtml = post => {
  const isMail = !!post.mailHash || /outlook|e-?mail|郵件|郵件匯入|\.msg/i.test(String(post.source || '')) || String(post.id).startsWith('MAIL-');
  const history=Array.isArray(post.mailHistory)?post.mailHistory:[];
  const instant=value=>typeof value==='string'&&/(Z|[+-]\d\d:\d\d)$/i.test(value)?Date.parse(value):NaN;
  const latest=history.reduce((best,m)=>m.ids&&instant(m.sentAt)>(instant(best?.sentAt)||0)?m:best,post.mailLatest);
  const local=value=>Number.isFinite(instant(value))?new Date(value).toLocaleString('sv-SE',{timeZone:'Asia/Ho_Chi_Minh'}).replaceAll('-','/'):'';
  const updated=post.mailUpdated===true&&history.some(m=>m.hash!==latest?.hash&&m.body!==latest?.body);

  const sender=m=>[m?.senderName,m?.senderEmail!==m?.senderName?m?.senderEmail:''].filter(Boolean).join(' · ')||tr('寄件者未確認','Unknown sender','Chưa rõ người gửi');
  const stamp=local(latest?.sentAt)||String(post.time||'').replace(/(?:\s*·\s*Outlook MSG)+$/i,'');
  const displayCode=value=>String(value||'').trim().toUpperCase()==='ALL'?'待確認':value;
  const displayTags=Array.isArray(post.tagRefs)?post.tagRefs.filter(tag=>!(String(tag?.marker||'#')==='#'&&String(tag?.name||'').trim().toUpperCase()==='ALL')):post.tagRefs;
  let card = base(isMail ? {...post, model:displayCode(post.model),color:displayCode(post.color),tagRefs:displayTags, body:'',author:sender(latest||post),time:stamp||'—',source:'Outlook MSG'+(updated?' · '+tr('已更新','Updated','Đã cập nhật'):'')} : post);
  if (isMail) {
    card=card.replace('class="person"','class="person" data-msg-sender="1"');
    const body = String(post.originalMail || post.body || '');
    const reading = mailReadingParts(latest?.body || body);
    const trial = typeof trialMailInfo === 'function' && trialMailInfo({subject:post.title, body:latest?.body || body});
    const storedProjects = window.classicPersistedProjects;
    const matches = trial && storedProjects ? trialProjectMatches(trial, [...storedProjects.values()]) : [];
    const mrc = matches.length === 1 ? matches[0] : null;
    const requiredChecks = ['sample','flow','mold','material','chemical','machine'];
    const standalone = post.trialReadiness;
    const checks = Array.isArray(standalone?.items) ? standalone.items : Array.isArray(mrc?.trialChecks) ? mrc.trialChecks : [];
    const validChecks = checks.length === requiredChecks.length && requiredChecks.every(id => checks.some(item => item.id === id));
    const checkCount = checks.filter(item => item.status === 'done').length;
    const status = validChecks && mrc && !standalone && window.mrcProjectReadiness ? window.mrcProjectReadiness(structuredClone(mrc)) : null;
    const viewButton = (label, project) => ' <button type="button" data-trial-mrc="' + esc(project.id) + '">' + label + '</button>';
    let mrcInfo = '';
    if (trial) {
      let mrcText, checkText, state='pending';
      const manage=typeof activeUser!=='undefined'&&(activeUser?.role==='admin'||activeUser?.unit==='PM'||activeUser?.unit==='管理者');
      const missing=(label,action,project='',checks=false)=>'<strong class="trialMissing">'+label+'</strong>'+(manage||checks?' <button type="button" data-trial-create="'+esc(post.id)+'" data-project="'+esc(project)+'" data-checks="'+(checks?'1':'0')+'">'+action+'</button>':'');
      const createChecks=tr('建立六項檢核','Create six checks','Tạo sáu mục kiểm tra');
      const noChecks=tr('尚未建立試做六項檢核','Six pre-trial checks not initialized','Chưa tạo sáu mục kiểm tra trước thử');
      if (!storedProjects || !trial.models.length || !trial.colors.length || matches.length > 1) {
        mrcText = tr('MRC 狀態待確認','MRC status needs review','Cần xác nhận trạng thái MRC');
        checkText = tr('檢核狀態待確認','Checklist status needs review','Cần xác nhận trạng thái kiểm tra');
      } else if (!mrc) {
        state='missing';
        mrcText = missing(tr('尚未建立 MRC','No MRC found','Chưa có MRC'),tr('建立 MRC','Create MRC','Tạo MRC'));
        checkText = missing(noChecks,createChecks,'',true);
      } else {
        state='present';
        mrcText = 'MRC · ' + esc(mrc.model) + ' / ' + esc(mrc.color) + viewButton(tr('查看 MRC','View MRC','Xem MRC'),mrc);
        checkText = validChecks ? tr('試做前六項必查','Six pre-trial checks','Sáu mục kiểm tra trước thử') + ' · ' + checkCount + '/6 · ' + esc(status?.label || tr('待確認','Pending','Chờ xác nhận')) + viewButton(tr('查看檢核','View checks','Xem kiểm tra'),mrc) : missing(noChecks,createChecks,mrc.id,true);
      }
      const checkState=standalone?(validChecks&&checkCount===6?'present':'missing'):state==='present'&&(!validChecks||checkCount<6)?'missing':state;
      if(standalone){
        checkText=tr('試做前六項必查','Six pre-trial checks','Sáu mục kiểm tra trước thử')+' · '+checkCount+'/6 <button type="button" data-trial-check-open="'+esc(post.id)+'">'+tr('查看檢核','View checks','Xem kiểm tra')+'</button>';
      } else if(!mrc && storedProjects && matches.length===0){
        checkText=missing(noChecks,createChecks,'',true);
      }
      const row=(content,type,icon)=>'<div class="trialStatusRow trialStatusRow--'+type+'"><span class="trialStatusIcon" aria-hidden="true">'+icon+'</span><div class="trialStatusContent">'+content+'</div></div>';
      mrcInfo = '<div class="trialStatusPanel">'+row(mrcText,state,state==='missing'?'!':state==='present'?'✓':'?')+row(checkText,checkState,checkState==='missing'?'!':checkState==='present'?'✓':'?')+'</div>';
    }
    const mentionedUsers = Array.isArray(post.mentionedUsers) ? post.mentionedUsers : [];
    card = card.replace('<p></p>', () =>
      '<div class="time">'+tr('由 ','Imported by ','Nhập bởi ')+esc(latest?.operator||post.author||'')+tr(' 匯入','','')+'</div>'+
      '<div class="mailReadingCurrent">' +
      (reading.current ? '<div class="mailReadingText">' + mailReadingBody(reading.current) + '</div>' : '') +
      '<div class="mailReadingActions">' +
      (reading.current ? '<button type="button" class="mailReadingAction mailReadingToggle" data-mail-reading-toggle aria-expanded="false"><span aria-hidden="true">↕</span><span class="mailReadingExpand">' + tr('展開全文','Show full message','Xem toàn bộ') + '</span><span class="mailReadingCollapse">' + tr('收合','Collapse','Thu gọn') + '</span></button>' : '') +
      (body || latest?.body ? '<button type="button" class="mailReadingAction" data-mail-source="'+esc(post.id)+'"><span aria-hidden="true">▣</span><span>'+tr('完整郵件','Full email','Toàn bộ thư')+'</span></button>' : '') +
      (reading.history || history.length > 1 ? '<button type="button" class="mailReadingAction" data-mail-history-toggle aria-expanded="false"><span aria-hidden="true">◷</span><span class="mailHistoryExpand">' + tr('展開歷史郵件','Expand email history','Mở rộng thư trước') + '</span><span class="mailHistoryCollapse">' + tr('收合歷史郵件','Collapse email history','Thu gọn thư trước') + '</span></button>' : '') +
      (Array.isArray(post.mailAttachments) && post.mailAttachments.length ? '<button type="button" class="mailReadingAction" data-mail-gallery="'+esc(post.id)+'"><span aria-hidden="true">📎</span><span>'+tr('查看附件','View attachments','Xem tệp')+' · '+post.mailAttachments.length+'</span></button>' : '') +
      '</div>' + mrcInfo +
      (reading.history || history.length > 1 ? '<div class="mailReadingHistory" hidden>' +
        (reading.history ? '<div class="mailReadingText">' + mailReadingBody(reading.history) + '</div>' : '') +
        (history.length > 1 ? '<details><summary>'+tr('郵件歷程','Email history','Lịch sử thư')+'</summary>'+history.map(m=>'<div>'+esc(sender(m))+' · '+esc(local(m.sentAt)||'—')+'<pre>'+esc(m.body)+'</pre></div>').join('')+'</details>' : '') +
      '</div>' : '') + '</div>' +
      (mentionedUsers.length ? '<div class="mailMentionRefs">' + mentionedUsers.map(user => '<span class="tagToken">@' + esc(user.name || user.email) + '</span>').join(' ') + '</div>' : '') +
      '');
  }
  const incompleteClosure = post.status === 'closed' && Array.isArray(post.assignments) && post.assignments.some(item => !['done','closed'].includes(item.status));
  card = card.replace('</div><div class="postBody">', () =>
    (incompleteClosure ? '<div class="notice">'+tr('結案狀態與待辦回覆不一致，請確認未完成回饋後再結案。','Closure status conflicts with pending feedback. Review outstanding tasks before closing.','Trạng thái đóng chưa khớp phản hồi còn thiếu. Vui lòng kiểm tra việc đang mở trước khi đóng.')+'</div>' : '') +
    (post.withdrawn ? '<div class="postArchiveNotice"><strong>'+tr('已撤下 · 歷史保留','Withdrawn · history retained','Đã rút · lưu lịch sử')+'</strong><span>'+esc(post.withdrawalReason||'')+'</span></div>' : '') +
    (post.withdrawn && (activeUser?.role==='admin'||activeUser?.unit==='管理者') ? '<button type="button" class="quick" data-restore-post="' + esc(post.id) + '">' + tr('管理者恢復','Restore post','Khôi phục bài viết') + '</button>' : '') +
    (canDelete(post) ? '<button type="button" class="postDelete" data-withdraw-post="' + esc(post.id) + '">' +
    tr('撤下貼文','Withdraw post','Rút bài viết') + '</button>' : '') +
    '<button type="button" class="quick postHistoryAction" data-post-history="' + esc(post.id) + '">' +
    tr('修改歷程','Revision history','Lịch sử chỉnh sửa') + '</button></div><div class="postBody">');
  return card;
};
$('#posts').addEventListener('click', async event => {
  const checkOpen=event.target.closest('[data-trial-check-open]');
  const checkCreate=event.target.closest('[data-trial-create][data-checks="1"]');
  if(checkOpen||checkCreate){
    const post=posts.find(item=>item.id===(checkOpen?.dataset.trialCheckOpen||checkCreate?.dataset.trialCreate));
    if(!post)return;
    if(checkCreate && !post.trialReadiness){
      checkCreate.disabled=true;
      try{
        const response=await fetch('../api/classic-trial/'+encodeURIComponent(post.id),{method:'POST'});
        const record=await response.json();if(!response.ok)throw Error(record.error);
        Object.assign(post,record.data);window.acceptClassicRecord?.(record);
      }catch(error){toast(error.message);checkCreate.disabled=false;return}
    }
    const rules=window.MRC_TRIAL_CHECKS||[];
    const draw=()=>{
      const rows=post.trialReadiness.items.map(item=>{
        const rule=rules.find(x=>x[0]===item.id);
        const title=rule?rule[uiLang==='en'?3:uiLang==='vi'?4:2]:item.title;
        const description=item.id==='sample'?tr('PCC 確認鞋外觀與品質，請填寫確認結果或上傳照片；如發現品質缺點，請註明具體缺點內容。','PCC to verify shoe appearance and quality. Please record the inspection results or upload photos. Any quality defects found must be clearly documented.','PCC xác nhận ngoại quan và chất lượng giày. Vui lòng ghi chú kết quả kiểm tra hoặc tải lên hình ảnh. Nếu phát hiện lỗi chất lượng, cần ghi rõ nội dung lỗi.'):(item.rule||rule?.[5]||'');
        const evidence=Array.isArray(item.evidence)?item.evidence:[];
        return '<article class="mrcCheckRow" data-trial-row="'+esc(item.id)+'"><div><label class="mrcCheckTitle"><input type="checkbox" data-check '+(item.status==='done'?'checked':'')+'><span>'+esc(title)+' <small>@'+esc(item.unit)+'</small></span></label><p>'+esc(description)+'</p><textarea class="mrcCheckNote" data-note placeholder="'+tr('補充說明／簽核或點收編號','Notes / approval or receipt reference','Ghi chú / mã phê duyệt hoặc biên nhận')+'">'+esc(item.note||'')+'</textarea><div class="mrcCheckMeta">'+(item.updatedBy?tr('最近回報','Last update','Cập nhật bởi')+'：'+esc(item.updatedBy)+' · '+esc(item.updatedAt||''):tr('尚未回報','Not reported yet','Chưa cập nhật'))+'</div><div class="mrcCheckEvidence">'+evidence.map(file=>'<a href="../api/classic-attachments/'+encodeURIComponent(file.attachmentId)+'" target="_blank" rel="noopener"><img loading="lazy" src="../api/classic-attachments/'+encodeURIComponent(file.attachmentId)+'" alt="'+esc(file.name)+'"><span>'+esc(file.name)+'</span><small>'+esc(file.uploadedBy||'')+' · '+esc(file.uploadedAt||'')+'</small></a>').join('')+'</div></div><div class="mrcCheckTools"><select data-status><option value="pending" '+(item.status==='pending'?'selected':'')+'>'+tr('待確認','Pending','Chờ xác nhận')+'</option><option value="issue" '+(item.status==='issue'?'selected':'')+'>'+tr('未就緒／異常','Issue','Chưa sẵn sàng')+'</option><option value="done" '+(item.status==='done'?'selected':'')+'>'+tr('已確認','Confirmed','Đã xác nhận')+'</option></select><button type="button" data-save-trial="'+esc(item.id)+'">'+tr('儲存紀錄','Save note','Lưu ghi chú')+'</button><label>＋ '+tr('照片','Photo','Ảnh')+'<input type="file" accept="image/png,image/jpeg,image/gif,image/webp,image/bmp" data-upload-trial="'+esc(item.id)+'"></label></div></article>';
      }).join('');
      modal(tr('試做前六項必查','Six pre-trial checks','Sáu mục kiểm tra trước thử'),'<section class="mrcCheckWorkspace">'+rows+'</section>','trial-independent');
      document.querySelector('#submitModal').textContent=tr('關閉','Close','Đóng');
      const content=document.querySelector('#modalContent');
      content.onchange=async e=>{
        const row=e.target.closest('[data-trial-row]');if(!row)return;
        if(e.target.matches('[data-check]'))row.querySelector('[data-status]').value=e.target.checked?'done':'pending';
        if(e.target.matches('[data-status]'))row.querySelector('[data-check]').checked=e.target.value==='done';
        if(!e.target.matches('[data-upload-trial]'))return;
        const file=e.target.files?.[0];if(!file)return;
        const input=e.target;input.disabled=true;
        try{
          const params=new URLSearchParams({post:post.id,trialItem:input.dataset.uploadTrial,name:file.name,mime:file.type});
          const response=await fetch('../api/classic-attachments?'+params,{method:'POST',headers:{'content-type':file.type},body:file});
          const result=await response.json();if(!response.ok)throw Error(result.error);
          const item=post.trialReadiness.items.find(x=>x.id===input.dataset.uploadTrial);
          item.evidence||=[];item.evidence.push({attachmentId:result.id,name:result.name,mime:result.mime,size:result.size,uploadedAt:result.uploadedAt,uploadedBy:result.uploadedBy});post.trialReadiness.revision=result.revision;
          window.acceptClassicRecord?.({id:post.id,data:post});
          const link=document.createElement('a');link.href='../api/classic-attachments/'+encodeURIComponent(result.id);link.target='_blank';link.rel='noopener';
          const img=document.createElement('img');img.src=link.href;img.alt=file.name;link.append(img,document.createTextNode(file.name));row.querySelector('.mrcCheckEvidence').append(link);
          toast(tr('照片已儲存','Photo saved','Đã lưu ảnh'));
        }catch(error){toast(error.message)}finally{input.disabled=false;input.value=''}
      };
      content.onclick=async e=>{
        const button=e.target.closest('[data-save-trial]');if(!button)return;
        const row=button.closest('[data-trial-row]');button.disabled=true;
        try{
          const response=await fetch('../api/classic-trial/'+encodeURIComponent(post.id),{method:'PATCH',headers:{'content-type':'application/json'},body:JSON.stringify({revision:post.trialReadiness.revision,itemId:button.dataset.saveTrial,status:row.querySelector('[data-status]').value,note:row.querySelector('[data-note]').value})});
          const record=await response.json();if(!response.ok)throw Error(record.error);
          Object.assign(post,record.data);window.acceptClassicRecord?.(record);
          const item=post.trialReadiness.items.find(x=>x.id===button.dataset.saveTrial);
          row.querySelector('.mrcCheckMeta').textContent=tr('最近回報','Last update','Cập nhật bởi')+'：'+item.updatedBy+' · '+item.updatedAt;
          render();toast(tr('已儲存','Saved','Đã lưu'));
        }catch(error){toast(error.message)}finally{button.disabled=false}
      };
    };
    draw();return;
  }
  const create=event.target.closest('[data-trial-create]');
  if(create){
    if(create.dataset.project){
      create.disabled=true;
      try{
        const response=await fetch('../api/classic-mrc/'+encodeURIComponent(create.dataset.project)+'/checks',{method:'POST'});
        const record=await response.json();if(!response.ok)throw Error(record.error);
        window.acceptClassicProjectRecord(record);
        const project=readinessProjects.find(p=>p.id===record.id);if(project)Object.assign(project,structuredClone(record.data));
        render();window.openMrcProject(record.id);
      }catch(error){toast(error.message)}finally{create.disabled=false}
    }else{
      const post=posts.find(p=>p.id===create.dataset.trialCreate);
      const info=trialMailInfo({subject:post.title,body:post.mailLatest?.body||post.body});
      openReadyForm();
      if(create.dataset.checks==='1'){
        const content=document.querySelector('#modalContent');
        content.dataset.openTrialChecks='1';
        const note=document.createElement('p');
        note.className='notice';
        note.textContent=tr('六項檢核需依附 MRC，請先確認並建立 MRC。儲存後會直接開啟六項檢核。','Six checks require an MRC. Confirm and create the MRC first. The checks will open after saving.','Sáu mục kiểm tra cần có MRC. Hãy xác nhận và tạo MRC trước. Danh sách sẽ mở sau khi lưu.');
        content.prepend(note);
      }else delete document.querySelector('#modalContent').dataset.openTrialChecks;
      for(const [selector,value] of [['#rModel',info.model],['#rColor',info.color],['#rSeason',info.season]]){
        const field=document.querySelector(selector);if(field&&value)field.value=value;
      }
    }
    return;
  }
  const mrcTrigger = event.target.closest('[data-trial-mrc]');
  if (mrcTrigger) { window.openMrcProject?.(mrcTrigger.dataset.trialMrc); return; }
  const sourceTrigger = event.target.closest('[data-mail-source]');
  if (sourceTrigger) {
    const post = posts.find(item => item.id === sourceTrigger.dataset.mailSource);
    if (!post) return;
    const scrollPosition = { x: window.scrollX, y: window.scrollY };
    const dialog = document.createElement('dialog');
    dialog.className = 'mailGalleryDialog mailFullDialog';
    const title = tr('完整郵件','Full email','Toàn bộ thư');
    dialog.setAttribute('aria-label', title);
    const header = document.createElement('header');
    const heading = document.createElement('strong'); heading.textContent = title;
    const close = document.createElement('button'); close.type = 'button'; close.textContent = '×'; close.setAttribute('aria-label', tr('關閉','Close','Đóng'));
    close.onclick = () => dialog.close();
    header.append(heading, close);
    const content = document.createElement('div'); content.className = 'mailCardDetails';
    const text = document.createElement('div'); text.textContent = String(post.originalMail || post.mailLatest?.body || post.body || '');
    content.append(text); dialog.append(header, content);
    const watermarkName = String(activeUser && window.verifiedWatermarkAccount || '').trim();
    if (watermarkName) {
      const layer = document.createElement('div'); layer.className = 'mailGalleryWatermark'; layer.setAttribute('aria-hidden', 'true');
      for (let i = 0; i < 72; i++) { const label = document.createElement('span'); label.textContent = watermarkName; layer.append(label); }
      dialog.append(layer);
    }
    document.body.append(dialog);
    dialog.onclose = () => { dialog.remove(); sourceTrigger.focus({preventScroll:true}); window.scrollTo(scrollPosition.x, scrollPosition.y); };
    dialog.onclick = event => { if (event.target === dialog) dialog.close(); };
    dialog.showModal();
    return;
  }
  const readingToggle = event.target.closest('[data-mail-reading-toggle]');
  if (readingToggle) {
    const expanded = readingToggle.getAttribute('aria-expanded') !== 'true';
    readingToggle.setAttribute('aria-expanded', String(expanded));
    return;
  }
  const historyToggle = event.target.closest('[data-mail-history-toggle]');
  if (historyToggle) {
    const expanded = historyToggle.getAttribute('aria-expanded') !== 'true';
    const historyPanel = historyToggle.closest('.mailReadingCurrent')?.querySelector('.mailReadingHistory');
    if (historyPanel) { historyPanel.hidden = !expanded; historyToggle.setAttribute('aria-expanded', String(expanded)); }
    return;
  }
  const trigger = event.target.closest('[data-mail-gallery]');
  if (trigger) {
    const post = posts.find(item => item.id === trigger.dataset.mailGallery);
    if (!post) return;
    const dialog = document.createElement('dialog');
    dialog.className = 'mailGalleryDialog';
    const watermarkName = String(activeUser && window.verifiedWatermarkAccount || '').trim();
    const watermark = () => {
      const layer = document.createElement('div');
      layer.className = 'mailGalleryWatermark';
      layer.setAttribute('aria-hidden', 'true');
      for (let i = 0; i < 72; i++) {
        const label = document.createElement('span');
        label.textContent = watermarkName;
        layer.append(label);
      }
      return layer;
    };
    const title = tr('來源郵件附件','Email attachments','Tệp đính kèm') + ' · ' + post.mailAttachments.length;
    dialog.setAttribute('aria-label',title);
    dialog.innerHTML = '<header><strong>'+esc(title)+'</strong><button type="button">'+tr('關閉','Close','Đóng')+'</button></header><div class="mailGalleryGrid">'+post.mailAttachments.map(file=>{
      const caption = '<span>'+esc(file.name)+'</span><small>'+esc(file.mime)+' · '+Math.round((Number(file.size)||0)/1024)+' KB</small>';
      if (!/^[a-zA-Z0-9_-]+$/.test(file.attachmentId||'') || !/^image\//.test(file.mime||'')) return '<div>'+caption+'</div>';
      const url = '../api/classic-attachments/'+encodeURIComponent(file.attachmentId);
      return '<a href="'+url+'" data-mail-photo><img loading="lazy" alt="" src="'+url+'">'+caption+'</a>';
    }).join('')+'</div>';
    if (watermarkName) dialog.append(watermark());
    document.body.append(dialog);
    dialog.querySelector('button').onclick=()=>dialog.close();
    dialog.querySelector('.mailGalleryGrid').addEventListener('click', event => {
      const link = event.target.closest('[data-mail-photo]');
      if (!link || !watermarkName) return;
      event.preventDefault();
      const preview = document.createElement('dialog');
      preview.className = 'mailGalleryDialog mailPhotoPreview';
      const header = document.createElement('header');
      const title = document.createElement('strong');
      title.textContent = link.querySelector('span')?.textContent || '';
      const close = document.createElement('button');
      close.type = 'button';
      close.textContent = tr('關閉','Close','Đóng');
      close.onclick = () => preview.close();
      header.append(title, close);
      const image = document.createElement('img');
      image.src = link.href;
      image.alt = title.textContent;
      preview.append(header, image, watermark());
      document.body.append(preview);
      preview.onclose = () => preview.remove();
      preview.showModal();
    });
    dialog.onclose=()=>{dialog.remove();trigger.focus({preventScroll:true})};
    dialog.showModal();
    return;
  }
  const historyButton = event.target.closest('[data-post-history]');
  if (historyButton) {
    const post = posts.find(item => item.id === historyButton.dataset.postHistory);
    if (!post) return;
    try {
      const response = await fetch('../api/classic-history/posts/'+encodeURIComponent(post.id), {credentials:'same-origin'});
      const rows = await response.json();
      if (!response.ok) throw Error(rows.error || '無法讀取修改歷程');
      const dialog = document.createElement('dialog');
      dialog.className = 'postHistoryDialog';
      const revisions = Array.isArray(rows) ? rows.slice().reverse() : [];
      const fieldNames = {title:'標題',body:'內容',model:'型體',color:'配色',status:'狀態',owner:'主責',department:'部門',category4m:'分類',assignments:'指定回饋'};
      const value = (v) => typeof v === 'string' ? v : JSON.stringify(v ?? '');
      dialog.innerHTML = '<header><strong>'+tr('修改歷程','Revision history','Lịch sử chỉnh sửa')+' · '+esc(post.title||post.model||'')+'</strong><button type="button">'+tr('關閉','Close','Đóng')+'</button></header><div class="postHistoryList">'+
        (revisions.length ? revisions.map(row => {
          const changes = Object.keys(fieldNames).filter(key => JSON.stringify(row.before?.[key]??null)!==JSON.stringify(row.after?.[key]??null));
          return '<article><b>v'+esc(row.revision)+' · '+esc(row.editor||'')+'</b><small>'+esc(row.editedAt||'')+' · '+tr('修改原因','Reason','Lý do')+'：'+esc(row.reason||'')+'</small>'+
            (changes.length ? changes.map(key => '<details><summary>'+fieldNames[key]+'</summary><div><b>'+tr('修改前','Before','Trước')+'</b><pre>'+esc(value(row.before?.[key]))+'</pre><b>'+tr('修改後','After','Sau')+'</b><pre>'+esc(value(row.after?.[key]))+'</pre></details>').join('') : '<p>'+tr('此版本沒有可顯示的內容差異。','No visible content changes.','Không có thay đổi nội dung để hiển thị.')+'</p>')+'</article>';
        }).join('') : '<p>'+tr('目前沒有修改紀錄。','No revisions yet.','Chưa có lịch sử chỉnh sửa.')+'</p>')+'</div>';
      document.body.append(dialog); dialog.querySelector('header button').onclick=()=>dialog.close(); dialog.onclose=()=>dialog.remove(); dialog.showModal();
    } catch (error) { toast(error.message); }
    return;
  }
  const restoreButton=event.target.closest('[data-restore-post]');
  if(restoreButton){
    const post=posts.find(item=>item.id===restoreButton.dataset.restorePost);
    if(!post||!(activeUser?.role==='admin'||activeUser?.unit==='管理者'))return;
    const reason=prompt(tr('管理者恢復貼文，請填寫原因：','Administrator restore: enter a reason:','Quản trị viên khôi phục bài viết, hãy nhập lý do:'))||'';
    if(!reason.trim())return toast(tr('請填寫恢復原因','Enter a restore reason','Vui lòng nhập lý do khôi phục'));
    post.withdrawn=false;post.restoredAt=new Date().toISOString();post.restoredBy=activeUser.name||activePersona;post.changeReason=reason.trim();
    try{save();render();toast(tr('貼文已恢復；撤下與歷程紀錄仍保留','Post restored; withdrawal and revision history retained','Đã khôi phục; vẫn lưu lịch sử rút và chỉnh sửa'))}catch{post.withdrawn=true;toast(tr('無法儲存變更','Could not save the change','Không thể lưu thay đổi'))}
    return;
  }
  const button = event.target.closest('[data-withdraw-post]');
  if (!button) return;
  const post = posts.find(item => item.id === button.dataset.withdrawPost);
  if (!post || !canDelete(post)) return;
  const dialog = document.createElement('dialog');
  dialog.className = 'postWithdrawDialog';
  dialog.innerHTML = '<form method="dialog"><h3>'+tr('撤下貼文','Withdraw post','Rút bài viết')+'</h3><p>'+tr('貼文會保留在公司知識紀錄中，並顯示撤下狀態與原因。','The post stays in company records with its withdrawn status and reason.','Bài viết vẫn được lưu trong hồ sơ công ty cùng trạng thái và lý do rút.')+'</p><label>'+tr('撤下原因（必填）','Reason (required)','Lý do (bắt buộc)')+'<textarea required maxlength="500" name="reason"></textarea></label><div class="actions"><button value="cancel">'+tr('取消','Cancel','Hủy')+'</button><button class="postDelete" value="withdraw">'+tr('確認撤下','Confirm withdrawal','Xác nhận rút')+'</button></div></form>';
  document.body.append(dialog);
  dialog.querySelector('form').addEventListener('submit', event => {
    if (event.submitter?.value !== 'withdraw') return;
    event.preventDefault();
    const reason = dialog.querySelector('[name="reason"]').value.trim();
    if (!reason) { dialog.querySelector('[name="reason"]').focus(); return; }
    post.withdrawn = true; post.withdrawalReason = reason;
    post.withdrawnAt = new Date().toISOString(); post.withdrawnBy = activeUser?.name || activePersona;
    post.changeReason = tr('貼文撤下','Post withdrawal','Rút bài viết');
    try { save(); render(); toast(tr('貼文已撤下；內容與歷程仍保留','Post withdrawn; content and history retained','Đã rút bài viết; nội dung và lịch sử vẫn được lưu')); }
    catch { post.withdrawn = false; toast(tr('無法儲存變更','Could not save the change','Không thể lưu thay đổi')); }
    dialog.close();
  });
  dialog.onclose=()=>dialog.remove(); dialog.showModal();
});
render();
})();

