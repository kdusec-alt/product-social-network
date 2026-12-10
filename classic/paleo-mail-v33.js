function latestMailReply(body) {
  const text = String(body || '').replace(/\r\n?/g, '\n').trim();
  const boundary = /(?:^|\n|[ \t])(?:-{2,}\s*(?:Original Message|原始郵件)\s*-*|(?:寄件者|發件人|发件人|From|Từ)\s*[:：]|本電子郵件及其附件|本电子邮件及其附件|This e-mail, including|This email, including|Best\s*(?:&|and)?\s*Regards\b|Kind Regards\b|Trân trọng\b)|\n\s*>/i;
  const match = boundary.exec(text);
  return (match ? text.slice(0, match.index) : text).replace(/\n{3,}/g, '\n\n').trim();
}

// Keep the source for review, but publish a short, editable issue summary.
function mailIssueSummary(body) {
  let text = latestMailReply(body).replace(/\r/g, '').replace(/\[mailto:[^\]]+\]/gi, '');
  text = text.split(/(?:本電子郵件及其附件|本电子邮件及其附件|This e-?mail, including|寄件者\s*[:：]|發件人\s*[:：]|From\s*:|收件者\s*[:：]|副本\s*[:：])/i)[0];
  text = text.replace(/(?:Best\s*(?:&|and)?\s*Regards|Kind Regards|Trân trọng)[\s\S]*$/i, '');
  text = text.replace(/(?:電話|Mobile|Ext|E-mail)\s*[:：][^\n]*/gi, '').replace(/\s+/g, ' ').trim();
  // Long meeting threads often contain numbered issues. Keep the first issue as
  // a candidate and let the reviewer edit it before publishing.
  const issue = text.match(/(?:問題點|問題|Issue|描述)\s*[:：]\s*([^。；;]{8,300})/i);
  if (issue) text = issue[1].trim();
  return text.length > 320 ? text.slice(0, 320).replace(/[,，、；;\s]+$/, '') + '…' : text;
}

(() => {
const mailLabel = (zh, en, vi) => typeof uiLang === 'undefined' || uiLang === 'zh' ? zh : uiLang === 'en' ? en : uiLang === 'vi' ? vi : zh;
function paleoClassify(mail) {
  const text = String(mail.subject || '') + '\n' + latestMailReply(mail.body);
  const normalized = text.toUpperCase();
  const available = [...entities, ...posts];
  const usableCode = code => typeof code === 'string' && !!code.trim() && code.trim().toUpperCase() !== 'ALL';
  const hasCode = code => usableCode(code) && normalized.split(/[^A-Z0-9-]+/).includes(code.trim().toUpperCase());
  const detectedColors = text.match(/\b[A-Z]{1,3}\d{4}-\d{3}\b/gi) || [];
  const colors = [...new Set([...available.map(x => x.color).filter(hasCode), ...detectedColors.map(x => x.toUpperCase())])];
  const detectedModels = text.match(/\b(?:SWBT|SOB|SWB|JDB|BBB|KDB|PN)[-–]?\d{3,4}(?:[-–]\d|MS|GS)?\b/gi) || [];
  const models = [...new Set([...available.filter(x => hasCode(x.model) || colors.length === 1 && x.color === colors[0]).map(x => x.model).filter(usableCode), ...detectedModels.map(x => x.toUpperCase().replace('–','-'))])];
  const owners = [...new Set(entities.filter(x => x.kind === '單位' && (hasCode(x.name) || text.includes('@' + x.name))).map(x => x.name))];
  return { model: models.length === 1 ? models[0] : '', color: colors.length === 1 ? colors[0] : '',
    owner: owners.length === 1 ? owners[0] : '' };
}
function paleoAttachmentList(attachments) {
  if (!attachments?.length) return '<p class="mailAttachmentEmpty">郵件沒有辨識到附件。</p>';
  const formatSize = bytes => {
    const size = Number(bytes) || 0;
    if (size >= 1024 * 1024) return (size / (1024 * 1024)).toFixed(1) + ' MB';
    if (size >= 1024) return Math.round(size / 1024) + ' KB';
    return size + ' B';
  };
  return '<section class="mailAttachmentList"><strong>郵件附件 · ' + attachments.length + ' 個</strong>' +
    attachments.map((item,index) => '<div class="mailAttachmentItem"><span>📎 ' + esc(item.name) + '</span><small>' +
      esc(item.mime || (item.name.includes('.') ? item.name.split('.').pop().toUpperCase() : '檔案')) + ' · ' + formatSize(item.size) +
      '</small>' + (item.data && item.mime?.startsWith('image/') ? '<button type="button" class="mailImageOpen" data-mail-image="' + index + '">預覽圖片</button>' : '') + '</div>' +
      (item.data && item.mime?.startsWith('image/') ? '<img class="mailImageThumb" data-mail-thumb="' + index + '" alt="' + esc(item.name) + '">' : '')).join('') + '</section>';
}
function paleoImageBlob(item) { return new Blob([item.data], {type:item.mime || 'application/octet-stream'}); }
function paleoMailTitleKey(value) {
  return String(value || '').normalize('NFKC').replace(/^(?:(?:RE|FW|FWD)\s*[:：]\s*)+/i, '').replace(/\s+/g, ' ').trim().toLocaleLowerCase();
}
const ids=x=>String(x||'').match(/<[^<>\s]+@[^<>\s]+>/g)||[];
let queue=Promise.resolve();
function findThread(mail){
  const matches=posts.filter(p=>!p.withdrawn&&(p.mailHash===mail.hash||p.mailPendingHash===mail.hash||
    (p.mailHistory||[]).some(m=>m.hash===mail.hash)||
    [...ids(p.mailMessageId),...(p.mailHistory||[]).flatMap(m=>m.ids||[])].some(id=>mail.ids.includes(id))));
  if(matches.length>1)throw Error('郵件關聯不唯一，請人工確認');
  return matches[0];
}
function paleoMailSameContent(p,m){
  return p.mailHash===m.hash||(p.mailHistory||[]).some(x=>x.hash===m.hash||
    (m.messageId&&x.messageId===m.messageId&&x.body===m.body&&x.files===m.files));
}
function paleoMailMentionUsers(value, users) {
  const names = [...new Set(String(value || '').split(/[,，;；\n]+/).map(x => x.trim().replace(/^@/, '')).filter(Boolean))];
  return names.map(name => {
    const user = users.find(item => [item.name, item.email, item.account].some(value => String(value || '').toLocaleLowerCase() === name.toLocaleLowerCase()));
    return {id:user?.id || '', email:user?.email || (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(name) ? name : ''), name:user?.name || name, unit:user?.unit || ''};
  });
}
function paleoOpenImage(item) {
  const url = URL.createObjectURL(paleoImageBlob(item));
  const layer = document.createElement('div'); layer.className = 'mailImageLightbox'; layer.setAttribute('role','dialog'); layer.setAttribute('aria-label',item.name);
  layer.innerHTML = '<button type="button" aria-label="關閉圖片預覽">×</button><img alt="' + esc(item.name) + '"><span>' + esc(item.name) + '</span>';
  layer.querySelector('img').src = url;
  layer.onclick = event => { if (event.target === layer || event.target.tagName === 'BUTTON') { URL.revokeObjectURL(url); layer.remove(); } };
  document.body.append(layer);
}
function openMailImport() {
  if (!activeUser) return;
  modal('Outlook MSG', '<form id="paleoMailForm"><label>' + mailLabel('選取、拖放或貼上 Outlook .msg 檔案（選取後自動解析）', 'Select, drop or paste Outlook .msg files (parses automatically)', 'Chọn, thả hoặc dán tệp Outlook .msg (tự động phân tích)') + ' <input type="file" accept=".msg" multiple required></label><button type="submit">' + mailLabel('重新解析郵件', 'Re-parse messages', 'Phân tích lại thư') + '</button><span class="mailDropHint">' + mailLabel('也可以將 .msg 檔案拖放到此區，或在此視窗按 Ctrl+V 貼上檔案。','You can also drop .msg files here or paste them with Ctrl+V.','Bạn cũng có thể thả tệp .msg vào đây hoặc nhấn Ctrl+V để dán tệp.') + '</span></form><div id="paleoMailResults" aria-live="polite"></div>', 'paleo-mail');
  const submit = $('#submitModal');
  submit.hidden = true;
  const form=$('#paleoMailForm'),fileInput=form.querySelector('input[type=file]');
  let mentionDirectoryPromise;
  const getMentionDirectory=()=>mentionDirectoryPromise ||= fetch('/api/users',{credentials:'same-origin'}).then(response=>response.ok?response.json():[]).catch(()=>[]);
  const autoParse=()=>form.requestSubmit();
  fileInput.addEventListener('change',autoParse);
  form.addEventListener('dragover',event=>{if(event.dataTransfer.types.includes('Files')){event.preventDefault();form.classList.add('mailDropActive')}});
  form.addEventListener('dragleave',()=>form.classList.remove('mailDropActive'));
  form.addEventListener('drop',event=>{const files=[...event.dataTransfer.files].filter(file=>/\.msg$/i.test(file.name));if(!files.length)return;event.preventDefault();form.classList.remove('mailDropActive');const transfer=new DataTransfer();files.forEach(file=>transfer.items.add(file));fileInput.files=transfer.files;autoParse()});
  if(window._paleoMailPasteHandler)document.removeEventListener('paste',window._paleoMailPasteHandler,true);
  window._paleoMailPasteHandler=event=>{if(!$('#modalBack.show')||!event.clipboardData?.files?.length)return;const files=[...event.clipboardData.files].filter(file=>/\.msg$/i.test(file.name));if(!files.length)return;event.preventDefault();const transfer=new DataTransfer();files.forEach(file=>transfer.items.add(file));fileInput.files=transfer.files;autoParse()};
  document.addEventListener('paste',window._paleoMailPasteHandler,true);
  form.onsubmit = async e => {
    e.preventDefault();
    const results = $('#paleoMailResults');
    const files = [...fileInput.files];
    form.querySelector('button').disabled = true;
    results.replaceChildren();
    const done=new Set();
    const finish=row=>{
      done.add(row);
      if(done.size===files.length&&$('#paleoMailForm')===form&&$('#modalBack.show')){
        toast(mailLabel('郵件處理完成','Mail processed','Đã xử lý thư'));
        close();
        render();
      }
    };
    for (const file of files) {
      const row = document.createElement('section');
      row.className = 'paleoMailRow';
      results.append(row);
      try {
        if (file.size > 25 * 1024 * 1024) throw new Error('檔案超過 25 MB');
        const buffer = await file.arrayBuffer();
        const mail = readPaleoMsg(buffer);
        if (!mail.subject && !mail.body) throw new Error('郵件沒有可讀取的主旨或純文字內文');
        const hash = [...new Uint8Array(await crypto.subtle.digest('SHA-256', buffer))].map(x => x.toString(16).padStart(2,'0')).join('');
        mail.hash = hash;
        const titleKey = paleoMailTitleKey(mail.subject);
        mail.ids=[...ids(mail.messageId),...ids(mail.inReplyTo),...ids(mail.references)];
        for(const item of mail.attachments)if(item.data)item.digest=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',item.data)),x=>x.toString(16).padStart(2,'0')).join('');
        mail.files=JSON.stringify(mail.attachments.map(x=>x.digest||[x.name,x.size]).sort());
        let matchedPost=findThread(mail);
        const sameContent = () => matchedPost && paleoMailSameContent(matchedPost, mail);
        const exists = () => !!matchedPost;
        const values = paleoClassify(mail);
        const trialInfo = window.trialMailInfo?.(mail);
        if(trialInfo){values.model=trialInfo.model||values.model;values.color=trialInfo.color||values.color;values.owner=values.owner||'CM';}
        const mentionListId = 'mail-mentions-' + crypto.randomUUID();
        row.innerHTML = '<strong>' + esc(file.name) + '</strong>' +
          [['subject','主旨',mail.subject],['model','型體',values.model],['color','配色',values.color],['owner','責任單位',values.owner]].map(([key,label,value]) =>
            '<label>' + label + ' <input data-field="' + key + '" value="' + esc(value) + '"></label>').join('') +
          '<label>標註 <input data-field="mentions" list="' + mentionListId + '"></label>' +
          '<label>' + mailLabel('問題摘要（發布前請確認）','Issue summary (review before posting)','Tóm tắt vấn đề (xem lại trước khi đăng)') + '<textarea aria-label="問題摘要" required>' + esc(mailIssueSummary(mail.body)) + '</textarea></label>' +
          paleoAttachmentList(mail.attachments) +
          '<details class="mailCardDetails"><summary>' + mailLabel('查看原始郵件','View source email','Xem thư gốc') + '</summary><div>' + esc(mail.body) + '</div></details>' +
          '<button type="button" data-confirm-mail>' + (exists() ? (sameContent() ? '已匯入' : '更新既有郵件貼文') : mailLabel('確認並建立貼文', 'Confirm and create post', 'Xác nhận và đăng bài')) + '</button><output></output>';
        const options = document.createElement('datalist'); options.id = mentionListId;
        const directory = await getMentionDirectory();
        options.innerHTML = (Array.isArray(directory) ? directory : []).map(user => '<option value="' + esc(user.name || user.email) + '">' + esc([user.email,user.unit].filter(Boolean).join(' · ')) + '</option>' +
          (user.email ? '<option value="' + esc(user.email) + '">' + esc(user.name || user.email) + '</option>' : '')).join('');
        row.append(options);
        if (matchedPost && sameContent()) {
          const notice = row.querySelector('output');
          notice.textContent = '此主旨與郵件內容已導入，內容沒有變更。';
          row.querySelector('[data-confirm-mail]').disabled = true; done.add(row);
        } else if (matchedPost) {
          row.querySelector('output').textContent = '找到相同主旨的既有貼文；郵件內容不同，確認後會更新原貼文。';
        }
        if(trialInfo){const matches=trialMatches(values.model,values.color);const notice=document.createElement('p');notice.className='trialAlert';notice.textContent=matches.length===1?'已辨識試做通知：確認匯入後自動關聯 MRC，啟動六項準備查核。':'已辨識試做通知：目前無唯一相符 MRC，匯入後保留待關聯警訊及六項查核。';row.querySelector('[data-confirm-mail]').before(notice);}
        row.querySelectorAll('[data-mail-thumb]').forEach(image => { const item = mail.attachments[Number(image.dataset.mailThumb)], url=URL.createObjectURL(paleoImageBlob(item)); image.onload=()=>URL.revokeObjectURL(url); image.src=url; });
        row.querySelectorAll('[data-mail-image]').forEach(button => button.onclick = () => paleoOpenImage(mail.attachments[Number(button.dataset.mailImage)]));
        const commitMail = async () => {
          const confirmButton = row.querySelector('[data-confirm-mail]');
          matchedPost=findThread(mail)||matchedPost;
          const wasExisting = !!matchedPost;
          const field = name => row.querySelector('[data-field="' + name + '"]').value.trim();
          const title = field('subject'), model = field('model'), color = field('color'), owner = field('owner');
          if (!activeUser) return;
          if ([model || matchedPost?.model, color || matchedPost?.color].some(value => String(value || '').trim().toUpperCase() === 'ALL')) { confirmButton.disabled=false; row.querySelector('output').textContent = '型體與配色不能使用 ALL，請確認實際代碼'; return; }
          if (!(title || matchedPost?.title) || !(model || matchedPost?.model) || !(color || matchedPost?.color) || !(owner || matchedPost?.owner)) { confirmButton.disabled=false; row.querySelector('output').textContent = '請確認主旨、型體、配色與責任單位'; return; }
          if (wasExisting && sameContent()) { row.querySelector('output').textContent = '此主旨與郵件內容已導入，內容沒有變更。'; confirmButton.disabled = true; finish(row); return; }
          const summary = row.querySelector('textarea').value.trim() || mail.body || matchedPost?.body || '';
          if (!summary) { confirmButton.disabled=false; row.querySelector('output').textContent = '請填寫問題摘要'; return; }
          const receivedAt=mail.sentAt||'';
          const post = matchedPost || {id:'MAIL-' + crypto.randomUUID(), model, color, owner, title, body:summary, originalMail:mail.body,
            status:'progress', td:'待確認', factory:'待確認', season:'待確認', people:'待指定', stage:'待確認',
            launch:'待維護', due:'待確認', author:activeUser.name,
            photo:'尚未附照片', source:'Outlook MSG', comments:[],
            mailAttachments:[],mailPendingHash:hash,mailMessageId:mail.messageId,mailHistory:[],
            mentionedUsers:paleoMailMentionUsers(field('mentions'),await getMentionDirectory()),tagRefs:[]};
          if(!wasExisting)window.prepareTrialPost?.(post,mail);
          const output=row.querySelector('output');
          confirmButton.disabled=true;
          matchedPost=post;
          if(!posts.includes(post)){
            await window.persistClassicPost(post);
            posts.push(post);
          }
          const next=structuredClone(post);
          next.mailAttachments ||= [];
          for(const item of mail.attachments){
            if(item.data&&next.mailAttachments.some(f=>f.contentHash===item.digest&&f.attachmentId))continue;
            const file={name:item.name,size:item.size,mime:item.mime,contentHash:item.digest};
            if(item.data){
              const result=await window.uploadClassicMailImage(post.id,item);
              if(!result?.id)throw Error('附件未完成');
              file.attachmentId=result.id;
            }else if(next.mailAttachments.some(f=>f.name===item.name&&f.size===item.size))continue;
            next.mailAttachments.push(file);
            post.mailAttachments=next.mailAttachments.slice();
          }
          const history=next.mailHistory ||= next.originalMail?[{body:next.originalMail,messageId:next.mailMessageId,hash:next.mailHash,legacyTime:next.mailReceivedAt,operator:next.author}]:[];
          const entry={body:mail.body,subject:mail.subject,messageId:mail.messageId,ids:mail.ids,hash,files:mail.files,senderName:mail.senderName,senderEmail:mail.senderEmail,sentAt:receivedAt,operator:activeUser.name};
          const changed=history.length>0&&!history.some(m=>m.body===entry.body);
          history.push(entry);
          if((!next.mailLatest&&receivedAt)||Date.parse(receivedAt)>(Date.parse(next.mailReceivedAt)||0)){
            next.mailLatest=entry;
            next.mailReceivedAt=receivedAt;
            next.time=receivedAt?new Date(receivedAt).toLocaleString('sv-SE',{timeZone:'Asia/Ho_Chi_Minh'}).replaceAll('-','/'):'—';
            next.body=summary;
            next.mailUpdated=changed;
          }
          next.mailHash=hash;
          next.mailPendingHash='';
          next.changeReason='Outlook MSG';
          const saved=await window.persistClassicPost(next);
          if(saved&&!saved.mailHistory?.some(m=>m.hash===hash))throw Error('郵件更新未獲確認');
          Object.assign(post,next);
          save();
          output.textContent=mailLabel('匯入成功','Imported','Đã nhập');
          finish(row);
        };
        const button=row.querySelector('[data-confirm-mail]');
        button.onclick=()=>{
          button.disabled=true;
          queue=queue.then(commitMail).catch(error=>{row.querySelector('output').textContent=error.message;button.disabled=false;});
          return queue;
        };
      } catch (error) {
        row.textContent = file.name + ' · ' + error.message;
      }
    }
    form.querySelector('button[type="submit"]').disabled = false;
    fileInput.value = '';
    if(files.length&&done.size===files.length)finish([...done][0]);
  };
}
const paleoModal = modal;
modal = (...args) => {
  $('#submitModal').hidden = false;
  paleoModal(...args);
};
const mailButton = document.createElement('button');
mailButton.type = 'button';
mailButton.id = 'paleoLocalMail';
mailButton.textContent = mailLabel('匯入郵件', 'Import mail', 'Nhập thư');
mailButton.onclick = openMailImport;
$('.topRight').prepend(mailButton);
const sideMailButton = $('#mailReview');
if (sideMailButton) {
  sideMailButton.onclick = openMailImport;
  sideMailButton.textContent = mailButton.textContent;
  const sideHelp = sideMailButton.parentElement.querySelectorAll('.help');
  if (sideHelp[0]) sideHelp[0].textContent = '選取電腦中的 Outlook .msg 檔案，解析後可預覽並建立貼文。';
  if (sideHelp[1]) sideHelp[1].textContent = '每封上限 25 MB，可一次選取多封。';
}

})();


