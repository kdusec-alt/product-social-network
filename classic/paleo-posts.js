(() => {
const tr = (zh,en,vi) => uiLang === 'en' ? en : uiLang === 'vi' ? vi : zh;
const base = postHtml;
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
    // Keep feed rendering independent of the optional mail importer script.
    const preview = typeof mailIssueSummary === 'function'
      ? mailIssueSummary(post.body || body)
      : String(post.body || body).replace(/\s+/g, ' ').trim().slice(0, 320);
    const mentionedUsers = Array.isArray(post.mentionedUsers) ? post.mentionedUsers : [];
    card = card.replace('<p></p>', () =>
      '<div class="time">'+tr('由 ','Imported by ','Nhập bởi ')+esc(latest?.operator||post.author||'')+tr(' 匯入','','')+'</div>'+
      ((post.mailHistory||[]).length>1?'<details><summary>'+tr('郵件歷程','Email history','Lịch sử thư')+'</summary>'+post.mailHistory.map(m=>'<div>'+esc(sender(m))+' · '+esc(local(m.sentAt)||'—')+'<pre>'+esc(m.body)+'</pre></div>').join('')+'</details>':'')+
      (preview ? '<div class="mailCardPreview">' + esc(preview) + '</div>' : '') +
      (mentionedUsers.length ? '<div class="mailMentionRefs">' + mentionedUsers.map(user => '<span class="tagToken">@' + esc(user.name || user.email) + '</span>').join(' ') + '</div>' : '') +
      (Array.isArray(post.mailAttachments) && post.mailAttachments.length ?
        ('<section class="mailAttachmentList mailGalleryBar"><strong>'+tr('來源郵件附件','Email attachments','Tệp đính kèm')+' · '+post.mailAttachments.length+'</strong><button type="button" class="quick" data-mail-gallery="'+esc(post.id)+'">'+tr('查看附件','View attachments','Xem tệp')+'</button></section>') : '') +
      '<details class="mailCardDetails"><summary>' + tr('查看原始郵件','View source email','Xem thư gốc') +
      '</summary><div>' + esc(body) + '</div></details>');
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

