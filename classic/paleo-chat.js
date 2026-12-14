(() => {
  const $ = selector => document.querySelector(selector);
  const safe = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const words = {
    zh:{chat:'即時聊天',search:'搜尋成員…',message:'輸入訊息…',send:'傳送',members:'成員名單',membersTitle:'成員名單',searchStart:'搜尋成員，或從下方聊天紀錄繼續對話',history:'聊天紀錄',empty:'目前沒有可顯示的成員',self:'本人',chatAction:'聊天',invited:'已邀請',me:'我',login:'登入後可搜尋並聯絡授權成員。',needLogin:'請先登入後使用聊天',noMessages:'尚無訊息，傳送第一則訊息',photo:'查看照片'},
    en:{chat:'Chat',search:'Search members…',message:'Write a message…',send:'Send',members:'Members',membersTitle:'Member list',searchStart:'Search members or continue a conversation below',history:'Conversations',empty:'No members to display',self:'You',chatAction:'Chat',invited:'Invited',me:'Me',login:'Sign in to search and contact authorized members.',needLogin:'Please sign in to use chat',noMessages:'No messages yet. Send the first one.',photo:'View photo'},
    vi:{chat:'Trò chuyện trực tiếp',search:'Tìm thành viên…',message:'Nhập tin nhắn…',send:'Gửi',members:'Thành viên',membersTitle:'Danh sách thành viên',searchStart:'Tìm thành viên hoặc tiếp tục trò chuyện bên dưới',history:'Lịch sử trò chuyện',empty:'Không có thành viên để hiển thị',self:'Bạn',chatAction:'Trò chuyện',invited:'Đã mời',me:'Tôi',login:'Đăng nhập để tìm và liên hệ thành viên được cấp quyền.',needLogin:'Vui lòng đăng nhập để sử dụng trò chuyện',noMessages:'Chưa có tin nhắn. Hãy gửi tin nhắn đầu tiên.',photo:'Xem ảnh'}
  };
  const text = key => (words[uiLang] || words.zh)[key] || words.zh[key] || key;
  const demoIds = new Set(['demo:tino','demo:tino1','demo:tino2','demo:tino3']);
  let current = null, people = [], selected = null, thread = [], recent = [], busy = false;
  window.paleoMembers = people;
  window.paleoMembers = people;
  async function api(path, options = {}) {
    const response = await fetch(path, {credentials:'same-origin', ...options, headers:{...(options.body ? {'content-type':'application/json'} : {}), ...options.headers}});
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.error || `HTTP ${response.status}`);
    return data;
  }
  function initials(person) { return safe((person.name || '?').trim().slice(0,2).toUpperCase()); }
  function peopleRows(rows, memberOnly = false) {
    return rows.filter(person => person.id && (memberOnly || person.id !== current?.id)).map(person =>
      `<div class="memberRow"><span class="memberAvatar">${person.avatar ? `<img src="${safe(person.avatar)}" alt="" style="width:100%;height:100%;object-fit:cover;border-radius:50%">` : initials(person)}</span><span class="memberIdentity"><b>${safe(person.nickname||person.name)}</b><small>${safe(person.unit)}${person.id === current?.id ? ' · '+text('me') : person.access_status === 'invited' ? ' · '+text('invited') : ''}</small></span>${person.id === current?.id ? `<button class="memberChat" type="button" disabled>${text('self')}</button>` : `<button class="memberChat" type="button" data-chat-person="${safe(person.id)}">${text('chatAction')}</button>`}</div>`
    ).join('') || `<p class="chatEmpty">${text('empty')}</p>`;
  }
  function renderMembers() {
    const query = ($('#memberSearch')?.value || '').trim().toLocaleLowerCase();
    const members = people.filter(person => person.id);
    const visible = members.filter(person => `${person.name} ${person.nickname||''} ${person.unit} ${person.email}`.toLocaleLowerCase().includes(query));
    if ($('#memberList')) $('#memberList').innerHTML = peopleRows(visible, true);
  }
  const bell=$('#notifyBell');
  if(bell)bell.before($('#chatLauncher'));
  let unreadOnly=false;
  const filters=document.createElement('div');filters.className='chatFilters';
  $('#chatContacts').before(filters);
  for(const [i,label] of [paleoLabel('全部','All','Tất cả'),paleoLabel('未讀','Unread','Chưa đọc')].entries()){
    const b=document.createElement('button');b.type='button';b.textContent=label;b.onclick=()=>{unreadOnly=!!i;renderContacts()};filters.append(b)
  }
  function renderContacts() {
    filters.hidden=!!selected;
    [...filters.children].forEach((b,i)=>b.setAttribute('aria-pressed',String(!!i===unreadOnly)));
    const query = ($('#chatSearch')?.value || '').trim().toLocaleLowerCase();
    const visible = people.filter(person => person.id && person.id !== current?.id && person.access_status !== 'invited' && `${person.name} ${person.nickname||''} ${person.unit} ${person.email}`.toLocaleLowerCase().includes(query));
    if ($('#chatContacts')) $('#chatContacts').innerHTML = query ? peopleRows(visible.filter(p=>!unreadOnly||unread.has(p.id))) : `<p class="chatEmpty">${text('searchStart')}</p>${recent.length ? `<h3 class="chatHistoryTitle">${text('history')}</h3>` + recent.filter(m=>!unreadOnly||unread.has(m.sender_id===current.id?m.recipient_id:m.sender_id)).map(message => {
      const id = message.sender_id === current?.id ? message.recipient_id : message.sender_id;
      const person = people.find(item => item.id === id);
      if (!person) return '';
      return `<button class="chatRecent" type="button" data-chat-person="${safe(id)}"><span class="chatPortrait">${person.avatar?`<img src="${safe(person.avatar)}" alt="">`:initials(person)}</span><b>${safe(person.nickname || person.name)} ${unread.get(id)||''}</b><small>${safe(message.body).slice(0,90)}</small><time>${safe(new Date(message.created_at).toLocaleString())}</time></button>`;
    }).join('') : ''}`;
  }
  let audio, initialized=false, lastTyping=0, unread=new Map();
  document.addEventListener('pointerdown',()=>{try{audio ||= new AudioContext();if(audio.state==='suspended')audio.resume().catch(()=>{});}catch{}});
  window.chatChime=()=>{if(audio?.state!=='running')return;const tone=audio.createOscillator(),gain=audio.createGain();tone.connect(gain);gain.connect(audio.destination);gain.gain.setValueAtTime(.1,audio.currentTime);gain.gain.exponentialRampToValueAtTime(.001,audio.currentTime+.22);tone.frequency.value=740;tone.start();tone.stop(audio.currentTime+.22)};
  const signal=(data)=>api('/api/messages/state',{method:'POST',body:JSON.stringify(data)});
  document.addEventListener('input',e=>{if(e.target.id==='chatMessage'&&selected&&Date.now()-lastTyping>2000){lastTyping=Date.now();signal({peer:selected.id,typing:true}).catch(()=>{})}});
  window.openBellChat = openPerson;
  async function refreshRecent() {
    if (!current) return;
    const rows = await api('/api/messages');
    unread=new Map();for(const m of rows)if(m.recipient_id===current.id&&!m.is_read)unread.set(m.sender_id,(unread.get(m.sender_id)||0)+1);
    const total=[...unread.values()].reduce((a,b)=>a+b,0);$('#chatLauncher').dataset.unread=total||'';
    const keys = new Set(notifications.map(n => n.id));
    let added = false;
    for (const message of rows.slice().reverse()) {
      const id = 'dm:' + current.id + ':' + message.id;
      if (message.recipient_id !== current.id || keys.has(id)) continue;
      notifications.unshift({id, recipient:activePersona, actor:message.sender_name, chatSender:message.sender_id,
        title:text('chat'), model:'', color:'', time:new Date(message.created_at).toLocaleString(), read:!!message.is_read});
      added = true;
    }
    if (added){saveNotify();if(initialized)window.chatChime()}initialized=true;
    const seen = new Set();
    recent = rows.filter(message => {
      const id = message.sender_id === current.id ? message.recipient_id : message.sender_id;
      if (seen.has(id)) return false;
      seen.add(id);
      return true;
    });
    if (!selected) renderContacts();
  }
  function showContacts() {
    selected = null;
    $('#chatTitle').textContent = text('chat');
    $('#chatBack').hidden = true;
    $('#chatSearch').hidden = false;
    $('#chatContacts').hidden = false;
    $('#chatThread').hidden = true;
    $('#chatForm').hidden = true;
    renderContacts();
  }
  async function refreshPeople() {
    if (!current) return;
    people = await api('/api/users'); window.paleoMembers = people;
    renderMembers();
    renderContacts();
  }
  async function openPerson(id) {
    const person = people.find(item => item.id === id);
    if (!person || !current) return;
    filters.hidden=true;selected = person; replyId=''; photo.value=''; syncDraft(); lastPerson='';
    $('#chatPanel').hidden = false;
    $('#chatBack').hidden = false;
    $('#chatSearch').hidden = true;
    $('#chatContacts').hidden = true;
    $('#chatThread').hidden = false;
    $('#chatForm').hidden = false;
    $('#chatTitle').textContent = `${text('chat')} · ${person.name}`;
    await refreshThread();
    $('#chatMessage').focus({preventScroll:true});
  }
  async function refreshThread() {
    if (!selected || !current || busy) return;
    try {
      const personId = selected.id;
      const rows = await api('/api/messages?with=' + encodeURIComponent(personId));
      if (selected?.id !== personId) return;
      const pane=$('#chatThread'), oldTop=pane.scrollTop;
      const follow=lastPerson!==personId || pane.scrollHeight-pane.clientHeight-oldTop<32;
      lastPerson=personId;
      thread = rows;
      const markup = rows.length ? rows.map(message => `<div data-mid="${safe(message.id)}" class="chatBubble ${message.sender_id === current.id ? 'mine' : ''}"><small>${safe(message.sender_name)} · ${new Date(message.created_at).toLocaleString()}</small>${displayBody(message)}${message.sender_id===current.id ? '<small>'+ (message.is_read?'已讀':'未讀取')+'</small>':''}${message.body && message.photo_id ? `<a class="chatMedia" href="/api/message-files/${encodeURIComponent(message.photo_id)}" target="_blank" rel="noopener"><img class="chatInline" src="/api/message-files/${encodeURIComponent(message.photo_id)}" alt="${safe(message.photo_name||text('photo'))}"><span hidden>${text('photo')}</span></a>` : ''}</div>`).join('') : `<div class="chatEmpty">${text('noMessages')}</div>`;
      if(pane._markup!==markup){
        const oldImages=new Map([...pane.querySelectorAll('img.chatInline')].map(img=>[img.src,img]));
        const fragment=document.createElement('template');fragment.innerHTML=markup;
        fragment.content.querySelectorAll('img.chatInline').forEach(img=>{const old=oldImages.get(img.src);if(old)img.replaceWith(old)});
        pane.replaceChildren(fragment.content);pane._markup=markup;
      }
      pane.scrollTop=follow?pane.scrollHeight:oldTop;
      const status=await api('/api/messages/typing?with='+encodeURIComponent(personId));
      if(selected?.id!==personId || $('#chatPanel').hidden)return;
      $('#chatTitle').textContent=text('chat')+' · '+selected.name+(status.typing?' · 對方輸入中…':'');
      const incoming=rows.filter(m=>m.recipient_id===current.id&&!m.is_read);
      if(incoming.length&&!document.hidden&&document.hasFocus()){
        await signal({peer:personId,seen:incoming.at(-1).id});
        const ids=new Set(incoming.map(m=>'dm:'+current.id+':'+m.id));notifications.forEach(n=>{if(ids.has(n.id))n.read=true});saveNotify();
      }

    } catch (error) { $('#chatThread').innerHTML = `<div class="chatEmpty">${safe(error.message)}</div>`; }
  }
  function configureStorageButton() {
    let button = document.querySelector('#storageUsageButton');
    if (!button) {
      button = document.createElement('button');button.id = 'storageUsageButton';button.type = 'button';
      document.querySelector('#accountPanel').appendChild(button);
      button.onclick = async () => {
        try {
          const data = await api('/api/storage');
          const dialog = document.createElement('dialog');
          dialog.style.cssText='max-width:480px;width:90%;border:1px solid #dbe4ed;border-radius:12px;padding:24px';
          const title=document.createElement('h3');title.textContent=button.textContent;
          const details=document.createElement('p');details.style.whiteSpace='pre-line';
          const mib=value=>(Number(value)/1048576).toFixed(2)+' MiB';
          const copy=uiLang==='en'?['Stored objects','Database size','Single item limit','Close']:uiLang==='vi'?['Dữ liệu lưu trữ','Dung lượng cơ sở dữ liệu','Giới hạn mỗi mục','Đóng']:['共用物件用量','資料庫用量','單一項目上限','關閉'];
          details.textContent=data.backend==='d1'?`${copy[0]}: ${mib(data.objectBytes)} / ${mib(data.objectBudgetBytes)}\n${copy[1]}: ${mib(data.databaseBytes)}\n${copy[2]}: ${mib(data.objectLimitBytes)}`:'R2';
          const close=document.createElement('button');close.textContent=copy[3];close.onclick=()=>dialog.close();
          dialog.append(title,details,close);dialog.addEventListener('close',()=>dialog.remove());document.body.appendChild(dialog);dialog.showModal();
        } catch(error) {toast(error.message)}
      };
    }
    button.hidden=current?.role!=='admin';
    button.textContent=uiLang==='en'?'Storage usage':uiLang==='vi'?'Dung lượng lưu trữ':'儲存用量';
  }
  async function ensureIdentity() {
    try {
      const data = await api('/api/me');
      current = data.user;
      const account = current.id.startsWith('demo:') ? current.id.slice(5) : current.email;
      const initialsValue = account === 'demo' ? 'TC' : account.startsWith('demo') ? account.slice(-1).toUpperCase().padStart(2, 'T') : (current.name || '?').slice(0,2).toUpperCase();
      window.verifiedWatermarkAccount=account;
      activeUser = {account, verifiedAccount:account, name:current.name, unit:current.unit, initials:initialsValue};
      sessionStorage.setItem('mrcDemoSession', JSON.stringify(activeUser));
      applyAccount();
      configureStorageButton();
      window.dispatchEvent(new Event("profileIdentity"));
      try {
        await refreshPeople();
        await refreshRecent();
      } catch (error) {
        // Member/profile storage failures do not invalidate a verified session.
        const list = $('#memberList');
        if (list) list.textContent = error.message;
        toast(error.message);
      }
    } catch {
      current = null;
      window.verifiedWatermarkAccount='';activeUser = null;
      sessionStorage.removeItem('mrcDemoSession');
      applyAccount();
      $('#memberList').innerHTML = `<p class="help">${text('login')}</p>`;
    }
  }
  window.addEventListener('profileUpdated',()=>refreshPeople().catch(()=>{}));
  $('#memberSearch')?.addEventListener('input', renderMembers);
  $('#chatSearch')?.addEventListener('input', renderContacts);
  document.addEventListener('click', async event => {
    const launch = event.target.closest('#chatLauncher');
    const close = event.target.closest('#chatClose');
    const back = event.target.closest('#chatBack');
    const open = event.target.closest('[data-chat-person]');
    try {
      if (launch) {
        if (!current) return toast(text('needLogin'));
        $('#chatPanel').hidden = !$('#chatPanel').hidden;
        if (!$('#chatPanel').hidden) {
          showContacts();
          $('#chatSearch').focus({preventScroll:true});
          await refreshPeople();
          await refreshRecent();
        }
      } else if (close) $('#chatPanel').hidden = true;
      else if (back) { showContacts(); $('#chatSearch').focus({preventScroll:true}); await refreshRecent(); }
      else if (open) await openPerson(open.dataset.chatPerson);
    } catch (error) { toast(error.message); }
  });
  let lastPerson='',replyId='';
  const form=$('#chatForm'), photo=document.createElement('input'),draft=document.createElement('button');
  photo.type='file';photo.accept='image/*';photo.hidden=true;
  draft.type='button';draft.hidden=true;
  function syncDraft(){draft.textContent=[replyId?'引用回覆':'',photo.files[0]?.name].filter(Boolean).join(' · ')+' ×';draft.hidden=!replyId&&!photo.files.length}
  draft.onclick=()=>{replyId='';photo.value='';syncDraft()};photo.onchange=syncDraft;
  function control(label,action){const b=document.createElement('button');b.type='button';b.textContent=label;b.onclick=action;form.append(b);return b}
  form.append(photo,draft);
  const field=$('#chatMessage'), send=form.querySelector('[type=submit]');
  const entry=document.createElement('div');entry.className='chatEntry';
  const picker=document.createElement('div');picker.className='chatEmojiGrid';picker.hidden=true;
  function icon(button,label,glyph){button.className='chatTool';button.textContent=glyph;button.title=label;button.setAttribute('aria-label',label)}
  const attach=control('',()=>photo.click());icon(attach,'選擇圖片','⊕');
  const emojiGroups=[
    {id:'faces',labels:['表情','Smileys','Cảm xúc'],icon:'😀',items:[
      ['😀','grinning smile 開心 cười'],['😃','happy smile 笑 vui'],['😄','smile 笑 cười'],['😁','grin 開心 cười'],['😆','laugh 大笑 cười'],['😅','sweat smile 苦笑 cười'],['😂','joy 笑哭 cười'],['🤣','rolling laugh 大笑 cười'],['😊','blush 開心 vui'],['🙂','smile 微笑 cười'],
      ['🙃','upside down 顛倒 ngược'],['😉','wink 眨眼 nháy mắt'],['😍','love 喜歡 yêu'],['🥰','love 喜愛 yêu'],['😘','kiss 親吻 hôn'],['😋','delicious 好吃 ngon'],['😎','cool 酷 ngầu'],['🤩','star eyes 崇拜 ngôi sao'],['🥳','party 慶祝 tiệc'],['🤔','thinking 思考 suy nghĩ'],
      ['🤗','hug 擁抱 ôm'],['😐','neutral 平靜 bình thường'],['😏','smirk 得意 cười'],['😴','sleep 睡覺 ngủ'],['😢','sad 哭 buồn'],['😭','cry 大哭 khóc'],['😮','surprised 驚訝 ngạc nhiên'],['😱','shocked 震驚 sốc'],['😤','angry 生氣 giận'],['😷','mask 口罩 khẩu trang']]},
    {id:'hands',labels:['手勢','Gestures','Cử chỉ'],icon:'👍',items:[
      ['👍','thumbs up 讚 đồng ý'],['👎','thumbs down 倒讚 không'],['👌','okay 好 được'],['✌️','victory 勝利 chiến thắng'],['🤞','fingers crossed 祝福 may mắn'],['🤟','love 愛 yêu'],['🤘','rock 搖滾'],['🤙','call 打電話 gọi'],['👋','wave 你好 chào'],['🤚','raised hand 舉手 tay'],
      ['✋','hand stop 停 dừng'],['🖐️','hand 手 bàn tay'],['🖖','vulcan 你好 chào'],['👏','clap 鼓掌 vỗ tay'],['🙌','celebrate 慶祝 ăn mừng'],['🫶','heart hands 愛 yêu'],['🤝','handshake 握手 bắt tay'],['🙏','thanks 謝謝 cảm ơn'],['💪','strong 加油 mạnh'],['👀','eyes 看 mắt'],
      ['👈','left 左 trái'],['👉','right 右 phải'],['👆','up 上 trên'],['👇','down 下 dưới'],['☝️','one 一 một']]},
    {id:'hearts',labels:['愛心','Hearts','Trái tim'],icon:'❤️',items:[
      ['❤️','red heart 愛心 trái tim đỏ'],['🧡','orange heart 愛心 cam'],['💛','yellow heart 黃色 vàng'],['💚','green heart 綠色 xanh lá'],['💙','blue heart 藍色 xanh dương'],['💜','purple heart 紫色 tím'],['🖤','black heart 黑色 đen'],['🤍','white heart 白色 trắng'],['🤎','brown heart 棕色 nâu'],['💔','broken heart 心碎 tan vỡ'],
      ['❣️','heart 愛心 trái tim'],['💕','hearts 愛心 trái tim'],['💞','hearts 愛心 trái tim'],['💓','heartbeat 心跳 nhịp tim'],['💗','growing heart 愛心 trái tim'],['💖','sparkling heart 愛心 trái tim'],['💘','love 愛情 tình yêu'],['💝','gift heart 禮物 quà'],['💟','heart 愛心 trái tim'],['💌','love letter 情書 thư']]},
    {id:'celebration',labels:['慶祝','Celebration','Chúc mừng'],icon:'🎉',items:[
      ['🎉','party 慶祝 chúc mừng'],['🎊','confetti 慶祝 chúc mừng'],['🎈','balloon 氣球 bóng bay'],['🎂','birthday 生日 sinh nhật'],['🍰','cake 蛋糕 bánh'],['🎁','gift 禮物 quà'],['🏆','trophy 冠軍 cúp'],['🥇','gold medal 金牌 huy chương'],['🥈','silver medal 銀牌'],['🥉','bronze medal 銅牌'],
      ['⭐','star 星星 sao'],['🌟','star 星星 sao'],['✨','sparkles 閃亮 lấp lánh'],['🔥','fire 火 lửa'],['💯','hundred 滿分 trăm'],['🎯','target 目標 mục tiêu'],['🎵','music 音樂 nhạc'],['🎶','music 音樂 nhạc'],['🎤','microphone 麥克風'],['🎬','movie 電影 phim']]},
    {id:'work',labels:['工作','Work','Công việc'],icon:'💼',items:[
      ['💼','work briefcase 工作 công việc'],['📌','pin 釘選 ghim'],['📍','location 地點 vị trí'],['📎','attachment 附件 đính kèm'],['📁','folder 資料夾 thư mục'],['📂','open folder 資料夾'],['📄','document 文件 tài liệu'],['📝','memo 筆記 ghi chú'],['📋','clipboard 清單 danh sách'],['📅','calendar 日期 lịch'],
      ['📆','calendar 行事曆 lịch'],['📊','chart 圖表 biểu đồ'],['📈','growth 上升 tăng'],['📉','decrease 下降 giảm'],['📣','announcement 公告 thông báo'],['📢','speaker 廣播 loa'],['🔔','notification 通知 thông báo'],['🔍','search 搜尋 tìm kiếm'],['🔧','wrench 工具 công cụ'],['⚙️','settings 設定 cài đặt'],
      ['💡','idea 想法 ý tưởng'],['💻','computer 電腦 máy tính'],['📱','phone 手機 điện thoại'],['📷','camera 照片 ảnh'],['✉️','mail 郵件 thư']]},
    {id:'symbols',labels:['符號','Symbols','Ký hiệu'],icon:'✅',items:[
      ['✅','check 完成 hoàn thành'],['☑️','check 核取 kiểm tra'],['✔️','check 對 đúng'],['❌','cross 錯 sai'],['❎','cross 取消 hủy'],['⚠️','warning 警告 cảnh báo'],['🚨','alert 警報 cảnh báo'],['❗','important 重要 quan trọng'],['❓','question 問題 câu hỏi'],['‼️','important 重要'],
      ['➕','plus 加 thêm'],['➖','minus 減 trừ'],['➡️','right 右 phải'],['⬅️','left 左 trái'],['⬆️','up 上 trên'],['⬇️','down 下 dưới'],['🔄','refresh 更新 làm mới'],['🔒','lock 鎖 khóa'],['🔓','unlock 解鎖'],['⏰','alarm 時間 giờ'],['⏳','waiting 等待 chờ'],['💬','message 訊息 tin nhắn']]},
    {id:'nature',labels:['自然','Nature','Thiên nhiên'],icon:'🌿',items:[
      ['🌸','flower 花 hoa'],['🌹','rose 玫瑰 hoa hồng'],['🌷','tulip 鬱金香'],['🌻','sunflower 向日葵'],['🌿','leaf 葉子 lá'],['🍀','clover 幸運 may mắn'],['🌱','seedling 發芽 cây'],['🌳','tree 樹 cây'],['☀️','sun 太陽 mặt trời'],['🌤️','sunny 晴 trời nắng'],
      ['☁️','cloud 雲 mây'],['🌧️','rain 雨 mưa'],['🌈','rainbow 彩虹 cầu vồng'],['🌙','moon 月亮 mặt trăng'],['🐶','dog 狗 chó'],['🐱','cat 貓 mèo'],['🐼','panda 熊貓 gấu trúc'],['🐯','tiger 老虎 hổ'],['🦋','butterfly 蝴蝶 bướm'],['🌍','earth 地球 trái đất']]},
    {id:'food',labels:['飲食','Food','Đồ ăn'],icon:'☕',items:[
      ['☕','coffee 咖啡 cà phê'],['🫖','tea 茶 trà'],['🍵','tea 茶 trà'],['🥤','drink 飲料 nước'],['💧','water 水 nước'],['🍎','apple 蘋果 táo'],['🍊','orange 柳橙 cam'],['🍌','banana 香蕉 chuối'],['🍉','watermelon 西瓜 dưa hấu'],['🍇','grapes 葡萄 nho'],
      ['🍓','strawberry 草莓 dâu'],['🍍','pineapple 鳳梨 dứa'],['🍚','rice 飯 cơm'],['🍜','noodle 麵 mì'],['🍲','food 餐點 món ăn'],['🥗','salad 沙拉'],['🍔','burger 漢堡'],['🍕','pizza 披薩'],['🍪','cookie 餅乾 bánh'],['🍫','chocolate 巧克力 sô cô la']]}
  ];
  const emojiCopy={
    zh:{title:'表情符號',search:'搜尋表情',recent:'最近使用',empty:'沒有找到符合的表情',clear:'清除搜尋'},
    en:{title:'Emoji',search:'Search emoji',recent:'Recently used',empty:'No matching emoji',clear:'Clear search'},
    vi:{title:'Biểu tượng cảm xúc',search:'Tìm biểu tượng',recent:'Dùng gần đây',empty:'Không tìm thấy biểu tượng',clear:'Xóa tìm kiếm'}
  };
  const emojiText=()=>emojiCopy[uiLang]||emojiCopy.zh;
  const emojiLang=()=>uiLang==='en'?1:uiLang==='vi'?2:0;
  const emojiItems=emojiGroups.flatMap(group=>group.items.map(([value,keywords])=>({value,keywords,group})));
  const emojiKey=()=> 'vp-chat-emoji-recent:'+(current?.id||'anonymous');
  let emojiCategory='recent',emojiSearch='',emojiStart=0,emojiEnd=0;
  function rememberEmojiSelection(){
    if(typeof field.selectionStart==='number'){emojiStart=field.selectionStart;emojiEnd=field.selectionEnd}
  }
  for(const event of ['select','keyup','click','input','blur'])field.addEventListener(event,rememberEmojiSelection);
  function recentEmoji(){
    try{const value=JSON.parse(localStorage.getItem(emojiKey())||'[]');return Array.isArray(value)?value.filter(x=>emojiItems.some(item=>item.value===x)).slice(0,24):[]}catch{return []}
  }
  function saveEmoji(value){
    try{localStorage.setItem(emojiKey(),JSON.stringify([value,...recentEmoji().filter(x=>x!==value)].slice(0,24)))}catch{}
  }
  const emojiFold=value=>String(value||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLocaleLowerCase().trim();
  function renderEmojiPicker(focusSearch=false){
    const copy=emojiText(),active=emojiCategory,query=emojiFold(emojiSearch),recent=recentEmoji();
    picker.replaceChildren();
    const heading=document.createElement('div');heading.className='emojiHeading';heading.textContent=copy.title;
    const search=document.createElement('input');search.type='search';search.className='emojiSearch';search.placeholder=copy.search;search.setAttribute('aria-label',copy.search);search.value=emojiSearch;
    const categories=document.createElement('div');categories.className='emojiCategories';categories.setAttribute('role','tablist');
    const options=[{id:'recent',icon:'◷',label:copy.recent},...emojiGroups.map(group=>({id:group.id,icon:group.icon,label:group.labels[emojiLang()]}))];
    for(const option of options){
      const tab=document.createElement('button');tab.type='button';tab.textContent=option.icon;tab.title=option.label;tab.setAttribute('aria-label',option.label);tab.setAttribute('role','tab');tab.setAttribute('aria-selected',String(!query&&active===option.id));
      tab.onclick=()=>{emojiCategory=option.id;emojiSearch='';renderEmojiPicker()};categories.append(tab);
    }
    const content=document.createElement('div');content.className='emojiContent';
    const label=document.createElement('div');label.className='emojiSectionLabel';
    label.textContent=query?copy.search:(options.find(x=>x.id===active)?.label||copy.recent);
    const grid=document.createElement('div');grid.className='emojiItems';
    let rows=query?emojiItems.filter(item=>emojiFold(item.value+' '+item.keywords+' '+item.group.labels.join(' ')).includes(query)):
      active==='recent'?recent.map(value=>emojiItems.find(item=>item.value===value)).filter(Boolean):emojiItems.filter(item=>item.group.id===active);
    if(!rows.length){
      const empty=document.createElement('p');empty.className='emojiEmpty';empty.textContent=query?copy.empty:copy.recent;content.append(label,empty);
    }else{
      for(const item of rows){
        const b=document.createElement('button');b.type='button';b.textContent=item.value;b.title=item.keywords;b.setAttribute('aria-label',item.keywords);b.onclick=()=>{
          const start=Math.min(emojiStart,field.value.length),end=Math.min(Math.max(emojiEnd,start),field.value.length);
          field.focus();field.setRangeText(item.value,start,end,'end');rememberEmojiSelection();
          field.dispatchEvent(new Event('input',{bubbles:true}));saveEmoji(item.value);picker.hidden=true;smile.setAttribute('aria-expanded','false');
        };grid.append(b);
      }
      content.append(label,grid);
    }
    search.addEventListener('input',event=>{if(event.isComposing)return;emojiSearch=search.value;renderEmojiPicker(true)});
    search.addEventListener('compositionend',()=>{emojiSearch=search.value;renderEmojiPicker(true)});
    search.addEventListener('keydown',event=>{if(event.key==='Enter')event.preventDefault()});
    picker.append(heading,search,categories,content);
    if(focusSearch){search.focus();search.setSelectionRange(search.value.length,search.value.length)}
  }
  const smile=control('',()=>{
    if(picker.hidden){rememberEmojiSelection();picker.hidden=false;emojiSearch='';if(!recentEmoji().length)emojiCategory='faces';renderEmojiPicker();smile.setAttribute('aria-expanded','true')}
    else{picker.hidden=true;smile.setAttribute('aria-expanded','false');field.focus()}
  });icon(smile,'表情符號','☺');
  smile.setAttribute('aria-haspopup','dialog');smile.setAttribute('aria-expanded','false');picker.setAttribute('role','dialog');picker.setAttribute('aria-label','Emoji');
  document.addEventListener('keydown',event=>{if(event.key==='Escape'&&!$('#chatPanel').hidden&&!picker.hidden){picker.hidden=true;smile.setAttribute('aria-expanded','false');field.focus({preventScroll:true})}});
  function updateSend(){icon(send,text('send'),field.value.trim()||photo.files.length?'➤':'👍')}
  entry.append(field,smile);form.replaceChildren(photo,draft,attach,entry,send,picker);
  draft.className='chatDraft';field.addEventListener('input',updateSend);photo.addEventListener('change',updateSend);updateSend();
  $('#chatThread').addEventListener('error',e=>{if(e.target.matches('img.chatInline')){e.target.hidden=true;e.target.nextElementSibling.hidden=false}},true);
    const prefix=/^↩\[([^\]\n]{1,100})\]\n/;
  function displayBody(m){if(!m.body)return '<i>訊息已收回</i>';const ref=m.body.match(prefix);if(!ref)return safe(m.body);
    const original=thread.find(row=>row.id===ref[1]);return '<blockquote>'+safe(original?.body?.replace(prefix,'').slice(0,90)||'原訊息無法顯示')+'</blockquote>'+safe(m.body.slice(ref[0].length))}
  $('#chatThread').oncontextmenu=async e=>{
    const row=e.target.closest('[data-mid]');if(!row)return;e.preventDefault();
    const m=thread.find(x=>x.id===row.dataset.mid);if(!m?.body)return;
    if(m.sender_id===current.id && Date.now()-Date.parse(m.created_at)<=180000){
      if(confirm('收回這則訊息？')){try{await api('/api/messages/'+encodeURIComponent(m.id)+'/recall',{method:'POST'});await refreshThread();await refreshRecent()}catch(error){toast(error.message)}}return}
    replyId=m.id;syncDraft();$('#chatMessage').focus({preventScroll:true});
  };
  $('#chatForm')?.addEventListener('submit', async event => {
    event.preventDefault();
    const body = $('#chatMessage').value.trim() || (photo.files.length?'':'👍');
    let file=photo.files[0];if ((!body&&!file) || !selected || busy) return;if(file&&file.size>8*1024*1024)return toast('圖片上限 8 MB');
    busy = true;
    try {
      if(file && !['image/jpeg','image/png','image/gif','image/webp','image/avif','image/bmp','image/x-icon','image/vnd.microsoft.icon','image/apng'].includes(file.type)){
        const bitmap=await createImageBitmap(file).catch(()=>{throw Error('此瀏覽器無法解碼這張圖片，請轉成 PNG 或 JPG')});
        const canvas=document.createElement('canvas');canvas.width=bitmap.width;canvas.height=bitmap.height;canvas.getContext('2d').drawImage(bitmap,0,0);bitmap.close();
        const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));if(!blob||blob.size>8388608)throw Error('轉換後圖片超過上限或無法解碼');file=new File([blob],file.name+'.png',{type:'image/png'});
      }
      const created=await api('/api/messages', {method:'POST', body:JSON.stringify({to:selected.id, body:(replyId?'↩['+replyId+']\n':'')+(body||'📷')})});
      if(file){const res=await fetch('/api/messages/'+encodeURIComponent(created.id)+'/photo?name='+encodeURIComponent(file.name),{method:'POST',headers:{'content-type':file.type},body:file});if(!res.ok){await api('/api/messages/'+encodeURIComponent(created.id)+'/recall',{method:'POST'});throw Error('圖片上傳失敗')}}
      replyId='';photo.value='';syncDraft();
      $('#chatMessage').value = '';updateSend();
      busy = false;
      await refreshThread();
      await refreshRecent();
    } catch (error) { toast(error.message); }
    finally { busy = false; }
  });
  if ($('#loginForm')) $('#loginForm').onsubmit = async event => {
    event.preventDefault();
    const account = $('#loginAccount').value.trim().toLowerCase();
    const password = $('#loginPassword').value;
    $('#loginError').textContent = '';
    try {
      await api('/api/login', {method:'POST', body:JSON.stringify({account, password})});
      sessionStorage.removeItem('mrcDemoSession');
      location.reload();
    } catch (error) { $('#loginError').textContent = error.message; }
  };
  if ($('#logoutButton')) $('#logoutButton').onclick = async event => {
    event.preventDefault();
    const button = $('#logoutButton');button.disabled = true;
    try {
      await api('/api/logout', {method:'POST'});
      sessionStorage.removeItem('mrcDemoSession');
      current = null;window.verifiedWatermarkAccount='';activeUser = null;$('#accountPanel').classList.remove('show');
      location.reload();
    } catch (error) { button.disabled = false;toast(error.message); }
  };
  const originalRender = render;
  function applyChatLanguage() {
    const launcher = $('#chatLauncher');
    if (launcher) {
      launcher.innerHTML = '<svg class="chatIcon" viewBox="0 0 24 24" aria-hidden="true"><path d="M4.2 4.5h15.6a1.7 1.7 0 0 1 1.7 1.7v9.1a1.7 1.7 0 0 1-1.7 1.7h-8.1l-4.8 3v-3H4.2a1.7 1.7 0 0 1-1.7-1.7V6.2a1.7 1.7 0 0 1 1.7-1.7Zm1.2 3.2v1.8h13.2V7.7H5.4Zm0 4v1.8h9.2v-1.8H5.4Z"/></svg><span>' + text('chat') + '</span>';
      launcher.setAttribute('aria-label', text('chat'));
    }
    if ($('#chatPanel') && !selected) $('#chatTitle').textContent = text('chat');
    if ($('#chatSearch')) { $('#chatSearch').placeholder = text('search'); $('#chatSearch').setAttribute('aria-label', text('search')); }
    if ($('#chatMessage')) $('#chatMessage').placeholder = text('message');
    updateSend();
    const membersHeading = $('#membersArea h2'); if (membersHeading) membersHeading.textContent = text('membersTitle');
    if ($('#memberSearch')) { $('#memberSearch').placeholder = text('search'); $('#memberSearch').setAttribute('aria-label', text('search')); }
  }
  render = () => {
    originalRender();
    applyChatLanguage();
    const nav = $('#nav');
    if (nav && !nav.querySelector('[data-view="members"]')) {
      const button = document.createElement('button');
      button.dataset.view = 'members';
      button.textContent = (uiLang === 'en' ? '♙　Members' : uiLang === 'vi' ? '♙　Thành viên' : '♙　成員名單');
      nav.insertBefore(button, nav.children[1] || null);
    }
    const memberView = view === 'members';
    document.body.classList.toggle('membersView', memberView);
    $('#membersArea')?.classList.toggle('show', memberView);
    if (memberView) {
      $('#pageTitle').textContent = uiLang === 'en' ? 'Member list' : uiLang === 'vi' ? 'Danh sách thành viên' : '成員名單';
      $('#pageSub').hidden = true;
      $('#summary').style.display = 'none';
      $('#newPost').style.display = 'none';
      $('#feedArea').style.display = 'none';
      $('#legacyArea').classList.remove('show');
      for (const id of ['readinessArea','modelsArea','meetingArea']) { const panel = document.getElementById(id); if (panel) { panel.classList.remove('show'); panel.style.display = 'none'; } }
      nav?.querySelectorAll('[data-view]').forEach(item => item.classList.toggle('active', item.dataset.view === 'members'));
      renderMembers();
    } else {
      $('#summary').style.display = '';
      for (const id of ['readinessArea','modelsArea','meetingArea']) { const panel = document.getElementById(id); if (panel) panel.style.display = ''; }
    }
  };
  render();
  ensureIdentity();
  setInterval(() => { if (current) { refreshPeople().catch(() => {}); refreshRecent().catch(() => {}); if (!$('#chatPanel').hidden) refreshThread(); } }, 5000);
})();

