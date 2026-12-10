(() => {
  const originalNav=document.querySelector('#nav');
  if(!originalNav)return;
  const labels={
    zh:{feed:'動態牆',mine:'待辦',knowledge:'知識庫',members:'成員',models:'型體總覽',meeting:'會議模式','checklist-admin':'MRC 檢核',readiness:'型體就緒',more:'更多',nav:'主要導覽'},
    en:{feed:'Feed',mine:'Tasks',knowledge:'Knowledge',members:'Members',models:'Models',meeting:'Meeting','checklist-admin':'MRC Checklist',readiness:'Readiness',more:'More',nav:'Main navigation'},
    vi:{feed:'Bảng tin',mine:'Việc cần làm',knowledge:'Kiến thức',members:'Thành viên',models:'Mẫu giày',meeting:'Cuộc họp','checklist-admin':'Kiểm tra MRC',readiness:'Sẵn sàng mẫu',more:'Thêm',nav:'Điều hướng chính'}
  };
  const icons={feed:'⌂',mine:'✓',knowledge:'▤',members:'♙',models:'▧',meeting:'▣','checklist-admin':'☑',readiness:'◇',more:'⋯'};
  const main=['feed','mine','knowledge','members'],extra=['models','meeting','checklist-admin','readiness'];
  const mobile=document.createElement('nav');
  mobile.className='pcnMobileNav';
  const menu=document.createElement('div');menu.className='pcnMobileMore';menu.hidden=true;
  document.body.append(mobile,menu);
  let opened=false;
  function language(){return document.querySelector('#lang')?.value||'zh'}
  function target(key){return key==='readiness'?document.querySelector('#paleoReady'):originalNav.querySelector('[data-view="'+key+'"]')}
  function buildButton(key,copy){
    const b=document.createElement('button');b.type='button';b.dataset.mobileView=key;
    const i=document.createElement('span');i.className='pcnMobileIcon';i.setAttribute('aria-hidden','true');i.textContent=icons[key];
    const text=document.createElement('span');text.className='pcnMobileLabel';text.textContent=copy[key];
    b.append(i,text);b.setAttribute('aria-label',copy[key]);
    const source=target(key);if(source?.classList.contains('active'))b.setAttribute('aria-current','page');
    b.disabled=!source;return b;
  }
  function draw(){
    const copy=labels[language()]||labels.zh;
    mobile.setAttribute('aria-label',copy.nav);
    mobile.replaceChildren(...main.map(key=>buildButton(key,copy)));
    const more=document.createElement('button');more.type='button';more.dataset.mobileMore='';more.setAttribute('aria-expanded',String(opened));more.setAttribute('aria-label',copy.more);
    const icon=document.createElement('span');icon.className='pcnMobileIcon';icon.textContent=icons.more;icon.setAttribute('aria-hidden','true');
    const title=document.createElement('span');title.className='pcnMobileLabel';title.textContent=copy.more;more.append(icon,title);
    if(extra.some(key=>target(key)?.classList.contains('active')))more.setAttribute('aria-current','page');
    mobile.append(more);
    menu.replaceChildren(...extra.map(key=>buildButton(key,copy)));menu.hidden=!opened;
  }
  function choose(event){
    const more=event.target.closest('[data-mobile-more]');
    if(more){event.stopPropagation();opened=!opened;draw();return}
    const button=event.target.closest('[data-mobile-view]');if(!button)return;
    const source=target(button.dataset.mobileView);if(!source)return;
    opened=false;source.click();draw();
  }
  mobile.addEventListener('click',choose);menu.addEventListener('click',choose);
  document.addEventListener('click',event=>{if(opened&&!mobile.contains(event.target)&&!menu.contains(event.target)){opened=false;draw()}});
  document.addEventListener('keydown',event=>{if(opened&&event.key==='Escape'){opened=false;draw();mobile.querySelector('[data-mobile-more]')?.focus()}});
  document.querySelector('#lang')?.addEventListener('change',()=>queueMicrotask(draw));
  const observer=new MutationObserver(()=>draw());
  observer.observe(originalNav,{childList:true,subtree:true,attributes:true,attributeFilter:['class','disabled']});
  draw();
  document.body.classList.add('pcnMobileReady');
})();
