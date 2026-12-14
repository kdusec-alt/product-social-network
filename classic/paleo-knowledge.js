(() => {
  const area = document.querySelector('#knowledgeArea');
  if (!area) return;
  const lang = () => uiLang === 'en' ? 'en' : uiLang === 'vi' ? 'vi' : 'zh';
  const copy = {
    zh: {
      title:'產品問題知識庫', intro:'依型體與配色串聯 MRC 檢核、Trial 討論、動態牆貼文及關鍵回覆。',
      search:'搜尋型體、配色、檢核內容、貼文、回覆人或關鍵字…', all:'全部紀錄', mrc:'MRC 檢核', trial:'Trial／試作', launch:'上線相關', wall:'其他動態牆',
      products:'產品數', events:'串聯紀錄', mrcItems:'MRC 檢核項目', noResults:'沒有符合條件的產品或討論。', noEvents:'目前尚無已回報的 MRC 項目或動態牆紀錄。', unlinked:'待確認產品關聯', unlinkedDesc:'型體配色不足或與資料庫關聯不一致的貼文會先列在這裡，確認後才納入產品串聯。', assignment:'資料庫原關聯', openDbChecklist:'查看資料庫檢核', loadingData:'正在載入產品與 MRC 資料…',
      exact:'型體與配色相符', sameModel:'同型體其他配色（分開呈現）', mrcGroup:'MRC 檢核項目', mrcLabel:'MRC 檢核', trialLabel:'Trial／試作討論', launchLabel:'上線相關討論', wallLabel:'動態牆討論',
      status:'狀態', author:'回覆者', original:'開啟原始貼文', checklist:'開啟 MRC 檢核', replies:'動態牆回覆', mark:'標記為關鍵訊息', unmark:'取消我的標記', markedBy:'標記者', reason:'關鍵原因',
      prompt:'請簡述這則回覆為什麼重要，方便後續查找。', promptRequired:'請填寫標記原因。', signIn:'請先登入後再標記關鍵訊息。', marked:'已加入關鍵訊息', unmarked:'已取消你的標記', markFail:'標記儲存失敗', stageInfo:'階段依原始內容分類；無法判定的貼文會保留為一般動態牆紀錄。',
      pending:'待回覆', progress:'處理中', done:'已完成', issue:'有問題', na:'不適用',
    },
    en: {
      title:'Product Issue Knowledge Base', intro:'Connect MRC checks, Trial discussions, activity posts, and key replies by model and colorway.',
      search:'Search model, colorway, checklist, post, reply author, or keyword…', all:'All records', mrc:'MRC checks', trial:'Trial', launch:'Launch-related', wall:'Other activity',
      products:'Products', events:'Linked records', mrcItems:'MRC checklist items', noResults:'No matching products or discussions.', noEvents:'No reported MRC items or activity records yet.', unlinked:'Product link needs review', unlinkedDesc:'Posts with missing model/colorway data or conflicting database links are held here until verified.', assignment:'Database assignment', openDbChecklist:'View database checklist', loadingData:'Loading product and MRC records…',
      exact:'Model and colorway match', sameModel:'Same model, different colorway (kept separate)', mrcGroup:'MRC checklist items', mrcLabel:'MRC check', trialLabel:'Trial discussion', launchLabel:'Launch-related discussion', wallLabel:'Activity discussion',
      status:'Status', author:'Reply by', original:'Open original post', checklist:'Open MRC checklist', replies:'Activity replies', mark:'Mark as key message', unmark:'Remove my mark', markedBy:'Marked by', reason:'Why it matters',
      prompt:'Briefly explain why this reply matters so it can be found later.', promptRequired:'Please enter a reason.', signIn:'Sign in to mark a key message.', marked:'Added to key messages', unmarked:'Your mark was removed', markFail:'Could not save the mark', stageInfo:'Stages are classified from source text. Unclear posts remain general activity records.',
      pending:'Pending', progress:'In progress', done:'Completed', issue:'Issue', na:'Not applicable',
    },
    vi: {
      title:'Cơ sở tri thức vấn đề sản phẩm', intro:'Liên kết kiểm tra MRC, thảo luận Trial, bài đăng và phản hồi quan trọng theo mã giày và phối màu.',
      search:'Tìm mã giày, phối màu, nội dung kiểm tra, bài đăng, người phản hồi hoặc từ khóa…', all:'Tất cả hồ sơ', mrc:'Kiểm tra MRC', trial:'Trial／thử nghiệm', launch:'Liên quan lên chuyền', wall:'Hoạt động khác',
      products:'Sản phẩm', events:'Hồ sơ liên kết', mrcItems:'Mục kiểm tra MRC', noResults:'Không tìm thấy sản phẩm hoặc thảo luận phù hợp.', noEvents:'Chưa có mục MRC được báo cáo hoặc hoạt động liên quan.', unlinked:'Cần xác nhận liên kết sản phẩm', unlinkedDesc:'Bài viết thiếu mã giày/phối màu hoặc không khớp với liên kết trong cơ sở dữ liệu sẽ được giữ ở đây để xác minh.', assignment:'Liên kết trong cơ sở dữ liệu', openDbChecklist:'Xem danh sách kiểm tra', loadingData:'Đang tải dữ liệu sản phẩm và MRC…',
      exact:'Khớp mã giày và phối màu', sameModel:'Cùng mã giày, khác phối màu (hiển thị riêng)', mrcGroup:'Mục kiểm tra MRC', mrcLabel:'Kiểm tra MRC', trialLabel:'Thảo luận Trial／thử nghiệm', launchLabel:'Thảo luận liên quan lên chuyền', wallLabel:'Thảo luận trên bảng tin',
      status:'Trạng thái', author:'Người phản hồi', original:'Mở bài đăng gốc', checklist:'Mở mục kiểm tra MRC', replies:'Phản hồi trên bảng tin', mark:'Đánh dấu tin quan trọng', unmark:'Bỏ đánh dấu của tôi', markedBy:'Người đánh dấu', reason:'Lý do quan trọng',
      prompt:'Vui lòng nêu ngắn gọn lý do phản hồi này quan trọng để dễ tìm lại.', promptRequired:'Vui lòng nhập lý do.', signIn:'Vui lòng đăng nhập để đánh dấu tin quan trọng.', marked:'Đã thêm vào tin quan trọng', unmarked:'Đã bỏ đánh dấu của bạn', markFail:'Không thể lưu đánh dấu', stageInfo:'Giai đoạn được phân loại từ nội dung nguồn. Bài chưa rõ được giữ là hoạt động chung.',
      pending:'Chờ phản hồi', progress:'Đang xử lý', done:'Hoàn thành', issue:'Có vấn đề', na:'Không áp dụng',
    }
  };
  const t = key => copy[lang()][key] || key;
  const escHtml = value => esc(String(value ?? ''));
  const norm = value => String(value ?? '').normalize('NFKC').toUpperCase().replace(/[^\p{L}\p{N}]/gu, '');
  const postModel = post => post.model || post.code || post.modelCode || '';
  const postColor = post => post.color || post.colorway || '';
  const projectModel = project => project.model || project.code || '';
  const projectColor = project => project.color || project.colorway || '';
  const productKey = (model,color) => `${norm(model)}|${norm(color)}`;
  const commentName = comment => comment.name || comment.author || comment.display_name || comment.unit || t('author');
  const commentTime = comment => comment.time || comment.created_at || comment.createdAt || '';
  const commentText = comment => comment.text || comment.body || '';
  let marks = [], selectedStage = 'all', searchText = '', loadingMarks = false, lastMarksFetch = 0;
  let knowledgeSnapshot = null, knowledgeLoading = false, lastKnowledgeFetch = 0, unlinkedPosts = [];

  function statusName(status) {
      const names = {pending:'pending',open:'pending',progress:'progress',done:'done',completed:'done',verify:'done',closed:'done',issue:'issue',block:'issue',blocked:'issue',na:'na'};
    return t(names[status] || 'status');
  }
  function phaseOf(post) {
    const text = [post.phase,post.stage,post.title,post.body,post.source].join(' ').toLowerCase();
    if (/trial|試作|试作|中試|中试|打樣|打样|試產|试产/.test(text)) return 'trial';
    if (/上線|上線|量產|量产|launch|production|bulk/.test(text)) return 'launch';
    return 'wall';
  }
  function phaseName(phase) { return t(phase==='trial'?'trialLabel':phase==='launch'?'launchLabel':phase==='mrc'?'mrcLabel':'wallLabel'); }
  function markMatches(postId, comment) {
    const signature = JSON.stringify([commentName(comment),commentTime(comment),commentText(comment)]);
    return marks.filter(mark => mark.postId === postId && JSON.stringify([mark.comment?.name,mark.comment?.time,mark.comment?.text]) === signature);
  }
  function makeEvent(kind, at, by, title, body, sourceId, unit, status, comment, post, sourceKind='project') {
    return {kind,at:String(at||''),by:String(by||''),title:String(title||''),body:String(body||''),sourceId,sourceKind,unit,status,comment,post,phase:kind==='mrc'?'mrc':phaseOf(post||{})};
  }
  function projectEvents(project) {
    const items = typeof projectItems === 'function' ? projectItems(project) : (project.items||[]);
    const events=[];
    for (const item of items) {
      const history=Array.isArray(item.history)?item.history:[];
      if (history.length) {
        for (const entry of history) events.push(makeEvent('mrc',entry.at||entry.time||item.updated,entry.by||entry.updatedBy||item.updatedBy,item.zh||item.title_zh||item.title||item.id,entry.note||entry.response||item.response||item.note||'',project.id,item.unit,entry.progress||entry.status||item.status,null,null,item._sourceKind||'project'));
      } else {
        events.push(makeEvent('mrc',item.updated||item.updatedAt||item.updated_at||project.createdAt||project.created_at,item.updatedBy||item.updated_by||'',item.zh||item.title_zh||item.title||item.id,item.response||item.note||'',project.id,item.unit,item.status,null,null,item._sourceKind||'project'));
      }
    }
    return {items,events};
  }
  function buildProducts() {
    const map = new Map(), unresolved=[];
    const ensure = (model,color) => {
      model=String(model||'').trim();color=String(color||'').trim();if(!model||!color)return null;
      const key=productKey(model,color);if(!map.has(key))map.set(key,{key,model,color,modelId:'',master:null,projects:[],posts:[],items:[],events:[]});
      return map.get(key);
    };
    const itemKey=item=>`${norm(item.unit)}|${norm(item.template_id||item.id||item.title_zh||item.zh||item.title)}`;
    const upsertItem=(product,item,origin,project)=>{
      const key=itemKey(item),existing=product.items.find(row=>itemKey(row)===key);
      const normalized={...item,projectId:project?.id||item.projectId||'',modelId:item.modelId||product.modelId||'',_origin:origin};
      if(!existing){product.items.push(normalized);return}
      const history=[...(existing.history||[]),...(normalized.history||[])];
      const timestamp=item=>Date.parse(item.updated_at||item.updatedAt||item.updated||'')||0;
      const hasProgress=item=>(item.status&&item.status!=='pending')||item.note||item.response;
      const incomingWins=timestamp(normalized)>timestamp(existing)||(timestamp(normalized)===timestamp(existing)&&hasProgress(normalized)&&!hasProgress(existing));
      if(incomingWins)Object.assign(existing,normalized,{history});
      else {existing.history=history;existing.projectId=existing.projectId||normalized.projectId;existing.modelId=existing.modelId||normalized.modelId}
    };
    const addPost=(product,post)=>{
      const existingIndex=post.id==null||String(post.id).trim()===''?-1:product.posts.findIndex(row=>row.id===post.id);
      if(existingIndex>=0){
        // Copies of the same ID may contain different replies. Combine only
        // the displayed replies without changing either source record.
        const existing=product.posts[existingIndex],combined=[...(Array.isArray(existing.comments)?existing.comments:[])],counts=new Map(),incomingCounts=new Map();
        for(const comment of combined){const key=JSON.stringify(comment);counts.set(key,(counts.get(key)||0)+1)}
        for(const comment of (Array.isArray(post.comments)?post.comments:[])){
          const key=JSON.stringify(comment),seen=(incomingCounts.get(key)||0)+1;incomingCounts.set(key,seen);
          if(seen>(counts.get(key)||0))combined.push(comment);
        }
        const merged={...existing,comments:combined};product.posts[existingIndex]=merged;
        const event=product.events.find(row=>row.kind==='post'&&row.post?.id===post.id);if(event)event.post=merged;
        return;
      }
      product.posts.push(post);
      product.events.push(makeEvent('post',post.time||post.createdAt||post.created_at,post.author,post.title,post.body,post.id,'',post.status,null,post));
    };
    for(const row of knowledgeSnapshot?.products||[]){
      const product=ensure(row.code,row.color);if(!product)continue;
      product.modelId=row.id;product.master=row;
      for(const item of row.items||[])upsertItem(product,{...item,zh:item.title_zh,title:item.title_zh,updated:item.updated_at,updatedBy:item.updated_by_name||'',response:item.note||''},'database',null);
    }
    for(const project of readinessProjects||[]){
      const product=ensure(projectModel(project),projectColor(project));if(!product)continue;
      if(!product.projects.some(row=>row.id===project.id))product.projects.push(project);
      product.modelId=product.modelId||project.modelId||'';
      for(const item of (typeof projectItems==='function'?projectItems(project):(project.items||[])))upsertItem(product,item,'project',project);
      for(const check of project.trialChecks||[]){
        const trialItem={...check,id:'TRIAL:'+check.id,template_id:'TRIAL:'+check.id,title:check.title||check.id,title_zh:check.title||check.id,zh:check.title||check.id,unit:check.unit,status:check.status||'pending',note:check.note||'',response:check.note||'',updated_at:check.updatedAt||'',updated:check.updatedAt||'',updated_by_name:check.updatedBy||'',updatedBy:check.updatedBy||'',projectId:project.id,_sourceKind:'trial-check'};
        upsertItem(product,trialItem,'trial-project',project);
      }
    }
    for(const post of posts||[])if(postModel(post)&&postColor(post))ensure(postModel(post),postColor(post));
    const productTokens=[...map.values()].map(product=>({product,model:norm(product.model),color:norm(product.color)}));
    const identifyFromText=post=>{
      const text=String([post.title,post.body,post.tags,post.source].join(' ')).normalize('NFKC').toUpperCase();
      const tokens=new Set((text.match(/[A-Z0-9]+(?:[-_][A-Z0-9]+)+/g)||[]).map(norm));
      return productTokens.filter(row=>tokens.has(row.model)&&tokens.has(row.color));
    };
    const textCodes=post=>String([post.title,post.body,post.tags,post.source].join(' ')).normalize('NFKC').toUpperCase().match(/[A-Z0-9]+(?:[-_][A-Z0-9]+)+/g)||[];
    const textTokens=post=>new Set(textCodes(post).map(norm));
    const attachVerifiedPost=(post,fallbackProduct=null)=>{
      const tokens=textTokens(post),matches=identifyFromText(post);
      const signaled=productTokens.filter(row=>tokens.has(row.model)||tokens.has(row.color));
      const codes=textCodes(post);
      const unknownModels=codes.filter(code=>/^[A-Z]{2,6}-\d{3,4}[A-Z0-9]{0,4}(?:-\d{1,2})?$/.test(code)&&!productTokens.some(row=>row.model===norm(code)));
      const unknownColors=codes.filter(code=>/^[A-Z]{1,4}\d{3,4}-\d{2,4}(?:-\d{2,4})?$/.test(code)&&!productTokens.some(row=>row.color===norm(code)));
      const foreignIdentity=!!fallbackProduct&&unknownModels.some(code=>norm(code)!==norm(fallbackProduct.model))&&unknownColors.some(code=>norm(code)!==norm(fallbackProduct.color));
      const conflicting=!!fallbackProduct&&(signaled.some(row=>row.product.key!==fallbackProduct.key)||foreignIdentity);
      if(matches.length===1&&(!fallbackProduct||matches[0].product.key===fallbackProduct.key)){addPost(matches[0].product,post);return}
      if(fallbackProduct&&!conflicting&&!matches.length){addPost(fallbackProduct,post);return}
      const candidates=matches.length?matches.map(row=>`${row.product.model} · ${row.product.color}`):signaled.map(row=>`${row.product.model} · ${row.product.color}`);
      if(foreignIdentity&&unknownModels.length&&unknownColors.length)candidates.push(`${unknownModels[0]} · ${unknownColors[0]}`);
      unresolved.push({post:{...post,linkedModel:fallbackProduct?.model||post.model||'',linkedColor:fallbackProduct?.color||post.color||''},candidates:[...new Set(candidates)]});
    };
    for(const row of knowledgeSnapshot?.products||[]){
      const product=map.get(productKey(row.code,row.color));
      if(product)for(const post of row.posts||[])attachVerifiedPost(post,product);
    }
    for(const post of posts||[]){
      const model=postModel(post),color=postColor(post),product=model&&color?ensure(model,color):null;
      attachVerifiedPost(post,product);
    }
    for(const post of knowledgeSnapshot?.unmatchedPosts||[]){
      attachVerifiedPost(post);
    }
    for(const product of map.values())for(const item of product.items){
      const history=Array.isArray(item.history)?item.history:[];
      if(history.length){for(const entry of history)product.events.push(makeEvent('mrc',entry.at||entry.time||item.updated||item.updated_at,entry.by||entry.updatedBy||item.updatedBy||item.updated_by_name,item.zh||item.title_zh||item.title||item.id,entry.note||entry.response||item.response||item.note||'',item.projectId||item.modelId||product.modelId,item.unit,entry.progress||entry.status||item.status,null,null,item._sourceKind||(item.projectId?'project':'database')))}
      else product.events.push(makeEvent('mrc',item.updated||item.updated_at||item.updatedAt,item.updatedBy||item.updated_by_name||item.updated_by||'',item.zh||item.title_zh||item.title||item.id,item.response||item.note||'',item.projectId||item.modelId||product.modelId,item.unit,item.status,null,null,item._sourceKind||(item.projectId?'project':'database')));
    }
    unlinkedPosts=unresolved;
    return [...map.values()].sort((a,b)=>a.model.localeCompare(b.model)||a.color.localeCompare(b.color));
  }
  // Quality terms identify candidates. They are never used to merge source records.
  const defectTerms=[
    {id:'debond',label:['脫膠','Delamination','Bong keo'],aliases:['脫膠','脱胶','開膠','开胶','剝離','剥离','debond','debonding','delamination','delaminate','bong keo','bong de']},
    {id:'wrinkle',label:['皺褶','Wrinkles','Nhăn'],aliases:['皺褶','皱褶','皺紋','皱纹','起皺','起皱','wrinkle','wrinkles','wrinkling','crease','creases','nep nhan','bi nhan']},
    {id:'stain',label:['髒污','Stains','Vết bẩn'],aliases:['髒污','脏污','污漬','污渍','沾污','stain','stains','staining','dirty','dirt','vet ban','ban be mat']},
    {id:'scratch',label:['刮傷','Scratches','Trầy xước'],aliases:['刮傷','刮伤','刮痕','擦傷','擦伤','scratch','scratches','scratched','scuff','tray xuoc','vet xuoc']},
    {id:'color',label:['色差','Color mismatch','Lệch màu'],aliases:['色差','顏色不符','颜色不符','變色','变色','color mismatch','colour mismatch','color difference','colour difference','color variation','lech mau','sai mau','khac mau']},
    {id:'crack',label:['裂開','Cracking','Nứt'],aliases:['裂開','裂开','開裂','开裂','龜裂','龟裂','crack','cracks','cracking','fracture','nut be mat','bi nut']},
    {id:'bubble',label:['氣泡','Bubbles','Bọt khí'],aliases:['氣泡','气泡','起泡','氣孔','气孔','麻點','麻点','bubble','bubbles','blister','blisters','air bubble','bot khi','noi bot']},
    {id:'misalign',label:['對位不良','Misalignment','Lệch vị trí'],aliases:['對位不良','对位不良','錯位','错位','跑位','偏位','misalignment','misaligned','out of alignment','lech vi tri','sai vi tri']},
    {id:'peel',label:['脫漆','Peeling','Bong sơn'],aliases:['脫漆','脱漆','掉漆','剝落','剥落','peeling','paint peeling','paint flaking','bong son','troc son']},
    {id:'glue',label:['溢膠','Excess glue','Tràn keo'],aliases:['溢膠','溢胶','膠水外溢','胶水外溢','excess glue','glue overflow','cement bleeding','tran keo','lem keo']},
    {id:'dimension',label:['尺寸不符','Size mismatch','Sai kích thước'],aliases:['尺寸不符','尺寸異常','尺寸异常','尺寸偏差','size mismatch','size deviation','wrong size','sai kich thuoc','lech kich thuoc']}
  ];
  const simFold=value=>String(value??'').normalize('NFKC').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d');
  const qualityWords=text=>' '+text.replace(/[^\p{L}\p{N}]+/gu,' ')+' ';
  const compileTerms=terms=>terms.map(term=>({...term,aliases:term.aliases.map(alias=>{
    const folded=simFold(alias);
    return /\p{Script=Han}/u.test(folded)?{han:folded}:{words:qualityWords(folded).trim()};
  })}));
  const hits=(terms,text,words)=>terms.filter(term=>term.aliases.some(alias=>alias.han?text.includes(alias.han):words.includes(' '+alias.words+' ')));
  const parts=compileTerms([
    {id:'outsole',label:['大底','Outsole','Đế ngoài'],aliases:['大底','外底','橡膠底','鞋底','outsole','outsoles','de ngoai','de giay','de cao su']},
    {id:'midsole',label:['中底','Midsole','Đế giữa'],aliases:['中底','midsole','midsoles','de giua']},
    {id:'upper',label:['鞋面','Upper','Thân giày'],aliases:['鞋面','shoe upper','upper','uppers','than giay','mu giay']},
    {id:'heel',label:['後跟','Heel','Gót'],aliases:['後跟','后跟','鞋跟','heel','heels','got giay','got']},
    {id:'toe',label:['鞋頭','Toe','Mũi giày'],aliases:['鞋頭','鞋头','前掌','toe','toe box','mui giay']},
    {id:'lining',label:['內裡','Lining','Lớp lót'],aliases:['內裡','内里','里布','內襯','lining','lop lot']},
    {id:'sidewall',label:['側牆','Sidewall','Thành đế'],aliases:['側牆','侧墙','側邊','sidewall','thanh de']}
  ]);
  const processes=compileTerms([
    {id:'stockfit',label:['底加','Stock fitting','Gia công đế'],aliases:['底加','stockfit','stockfitting','stock fitting','gia cong de']},
    {id:'assembly',label:['成型','Assembly','Gò ráp'],aliases:['成型','成形','assembly','go rap','go de']},
    {id:'buff',label:['打磨','Buffing','Mài'],aliases:['打磨','粗磨','buffing','abrasion prep','mai be mat']},
    {id:'press',label:['壓合','Pressing','Ép dán'],aliases:['壓合','压合','pressing','ep dan']},
    {id:'paint',label:['噴漆','Painting','Phun sơn'],aliases:['噴漆','喷漆','spray paint','painting','phun son']},
    {id:'mold',label:['射出','Injection molding','Ép phun'],aliases:['射出','注塑','injection molding','injection moulding','ep phun']}
  ]);
  const defects=compileTerms([...defectTerms,
    {id:'adhesion',label:['黏著不良','Poor adhesion','Bám dính kém'],aliases:['黏著不良','粘著不良','黏著不足','黏合不良','貼合不良','貼合異常','poor adhesion','weak adhesion','adhesion failure','adhesion failed','bond failure','bond strength below spec','bam dinh kem','do bam dinh khong dat']},
    {id:'pull',label:['拉力不合格','Failed pull test','Lực kéo không đạt'],aliases:['拉力不足','拉力不合格','拉力未達','拉力低於','拉力不達標','拉力偏低','pull test failed','failed pull test','pull strength below','pull force below','tensile test failed','luc keo khong dat','luc keo duoi']},
    {id:'transfer',label:['移染','Color transfer','Lem màu'],aliases:['移染','染色轉移','掉色沾染','color transfer','colour transfer','dye transfer','dye migration','lem mau','nhiem mau','lan mau']},
    {id:'deform',label:['變形','Deformation','Biến dạng'],aliases:['變形','变形','翹曲','翘曲','deformed','deformation','warping','warped','bien dang','cong venh']}
  ].map(term=>term.id==='stain'?{...term,aliases:[...term.aliases,'髒汙','污染','dinh ban']}:term));
  const materials='transparent rubber|rubber|cao su|透明橡膠|橡膠|橡胶|RB|RS|TPU|PU|EVA|PHYLON|PVC|PET|PA|PE|nylon|尼龍|皮革|leather';
  const interfacePattern=new RegExp('(?<![a-z0-9])('+materials+')\\s*(?:[/／↔–—-]|与|與|和|对|對|to|and|va)\\s*('+materials+')(?![a-z0-9])','gi');
  const materialCode=value=>/^(?:rubber|cao su|橡膠|橡胶)$/.test(value)?'RB':/^(?:transparent rubber|透明橡膠)$/.test(value)?'TRANSPARENT RUBBER':value.toUpperCase();
  const mailBoundary=/^\s*(?:[-_ ]{2,}(?:original message|forwarded message|原始郵件|原始邮件|转发邮件|轉寄郵件|thu goc)[-_ ]*|on .+ wrote:\s*$|vao .+ da viet:\s*$|(?:disclaimer|confidentiality notice|免責聲明|免责声明|tuyen bo mien tru)\s*(?:[:：]|$)|this (?:e-?mail|message).*(?:confidential|privileged)|本電子郵件及其附件|(?:best regards|kind regards|regards|sincerely|thanks|thank you|tks|cam on|tran trong|kinh chao|敬上|此致)\s*[,，!！]?\s*$|--\s*$)/i;
  const senderHeader=/^\s*(?:from|寄件者|寄件人|發件人|发件人|tu)\s*:/i;
  const mailHeader=/^\s*(?:from|sent|date|to|cc|subject|寄件者|寄件人|發件人|发件人|寄件日期|發送日期|收件者|收件人|主旨|副本|tu|ngay gui|den|chu de)\s*:/i;
  function qualityClauses(value){
    const lines=simFold(value).slice(0,12000).replace(/\r\n?/g,'\n').split('\n'),result=[];
    for(const [i,line] of lines.entries()){
      if(mailBoundary.test(line))break;
      if(senderHeader.test(line)&&lines.slice(i+1,i+5).some(next=>mailHeader.test(next)))break;
      if(/^\s*>/.test(line)||mailHeader.test(line)||!line.trim())continue;
      if(/(?:會議|会议|meeting|cuoc hop|hop team|周[一二三四五六日]|週[一二三四五六日])/.test(line)&&!/(?:發現|发现|出現|出现|failed|observed|found|phat hien)/.test(line))continue;
      result.push(...line.split(/[。！？!?；;，,]|\.(?=\s|$)|\s+\b(?:but|however|nhung|tuy nhien)\b\s+|(?:但是|但其|然而)/));
    }
    return result;
  }
  const nonFailure=/(?:未發現|未发现|未見|未见|未出現|未出现|未檢出|未检出|未測|未测|無(?:[^。；]{0,12})?(?:脫膠|開膠|色差|移染|變形|污染|髒污|髒汙)|沒有|没有|無異常|无异常|無開膠|無脫膠|無色差|無變形|無髒|無移染|已通過|已通过|(?<!不)合格(?!率)|正常|(?<!未)(?<!不)[達达][標标]|請|请|要求|安排測試|安排测试|安排復測|安排复测|待確認|待确认|待測|待测|是否|預防|预防|可能|\b(?:no|not observed|not found|not detected|not failed|not present|not reproduced|without|passed|pass|normal|met (?:the )?spec|within spec|please|request(?:ed)?|pending|to be tested|will test|test planned|potential|suspected|kiem tra|khong phat hien|khong co|khong bi|binh thuong|da dat|yeu cau|vui long|can kiem tra|chua kiem tra)\b)/;
  function similarityFeatures(event){
    const post=event.post;
    const mailBody=post?.mailLatest?.body||post?.originalMail;
    const texts=[mailBody||event.body,...(Array.isArray(post?.comments)?post.comments.map(comment=>comment?commentText(comment):''):[])];
    const evidence=[];
    for(const text of texts)for(const clause of qualityClauses(text)){
      if(nonFailure.test(clause))continue;
      const words=qualityWords(clause),modes=hits(defects,clause,words);
      if(!modes.length)continue;
      const testMention=/(?:測試|测试|試驗|试验|檢查|检查|\b(?:test|tests|testing|thu nghiem)\b)/.test(clause);
      const observed=/(?:發現|发现|出現|出现|確認|确认|不合格|不達|不达|低於|低于|失敗|失败|\b(?:observed|found|failed|failure|below|phat hien|khong dat)\b)/.test(clause);
      if(testMention&&!observed&&!modes.some(mode=>mode.id==='pull'||mode.id==='adhesion'))continue;
      const locations=hits(parts,clause,words),steps=hits(processes,clause,words);
      const interfaces=new Set([...clause.matchAll(interfacePattern)]
        .map(match=>[materialCode(match[1]),materialCode(match[2])])
        .filter(([a,b])=>a!==b).map(pair=>pair.sort().join('/')));
      if(!locations.length&&!interfaces.size)continue;
      for(const mode of modes)evidence.push({mode,locations,steps,interfaces});
    }
    return evidence;
  }
  const featureKeys=evidence=>new Set(evidence.flatMap(({mode,locations,interfaces})=>[
    ...locations.map(part=>mode.id+':part:'+part.id),
    ...[...interfaces].map(pair=>mode.id+':interface:'+pair)
  ]));
  function sharedEvidence(a,b,language){
    if(a.mode.id!==b.mode.id)return null;
    const interfaces=[...a.interfaces].filter(pair=>b.interfaces.has(pair));
    const locations=a.locations.filter(part=>b.locations.some(other=>other.id===part.id));
    if(a.interfaces.size&&b.interfaces.size&&!interfaces.length)return null;
    if(a.locations.length&&b.locations.length&&!locations.length)return null;
    if(!interfaces.length&&!locations.length)return null;
    const steps=a.steps.filter(step=>b.steps.some(other=>other.id===step.id));
    const interfaceLabel=['界面','interface','bề mặt tiếp giáp'][language];
    return {score:1+interfaces.length*4+locations.length*2+steps.length,
      reasons:[a.mode.label[language],...interfaces.map(pair=>pair+' '+interfaceLabel),...locations.map(part=>part.label[language]),...steps.map(step=>step.label[language])]};
  }
  function buildSimilarityIndex(products){
    const rows=[],byFeature=new Map(),byIdentity=new Map(),seen=new Set();
    for(const product of products)for(const event of product.events){
      const identity=event.kind==='post'&&event.post?.id?'p:'+event.post.id:
        event.kind==='mrc'?'m:'+event.sourceKind+':'+event.sourceId+':'+event.unit+':'+event.title+':'+event.at:null;
      if(!identity||seen.has(identity))continue;
      seen.add(identity);
      const evidence=similarityFeatures(event),features=featureKeys(evidence);if(!features.size)continue;
      const row={identity,product,event,evidence,features},i=rows.push(row)-1;byIdentity.set(identity,row);
      for(const feature of features){if(!byFeature.has(feature))byFeature.set(feature,[]);byFeature.get(feature).push(i)}
    }
    return {rows,byFeature,byIdentity};
  }
  function similarEvents(product,index){
    if(!index)return [];
    const best=new Map(),language=lang()==='en'?1:lang()==='vi'?2:0;
    for(const event of product.events){
      const source=event.kind==='post'&&event.post?.id?'p:'+event.post.id:
        event.kind==='mrc'?'m:'+event.sourceKind+':'+event.sourceId+':'+event.unit+':'+event.title+':'+event.at:null;
      if(!source)continue;
      const sourceRow=index.byIdentity.get(source);
      const evidence=sourceRow?.evidence||similarityFeatures(event),features=sourceRow?.features||featureKeys(evidence);
      const sourceTime=Date.parse(event.at),candidates=new Set();
      for(const feature of features){
        const rows=index.byFeature.get(feature)||[];
        // Bound very common terms while still considering candidates from both ends.
        const sample=rows.length<=300?rows:[...rows.slice(0,150),...rows.slice(-150)];
        for(const i of sample)candidates.add(i);
      }
      for(const i of candidates){
        const row=index.rows[i];if(row.identity===source)continue;
        const candidateTime=Date.parse(row.event.at);
        if(Number.isFinite(sourceTime)&&Number.isFinite(candidateTime)&&candidateTime>sourceTime)continue;
        for(const observed of evidence)for(const historical of row.evidence){
          const match=sharedEvidence(observed,historical,language);
          if(match&&(!best.has(row.identity)||best.get(row.identity).score<match.score)){
            best.set(row.identity,{...row,...match});
          }
        }
      }
    }
    return [...best.values()].sort((a,b)=>b.score-a.score||String(b.event.at).localeCompare(String(a.event.at))).slice(0,3);
  }
  function renderSimilar(product,index){
    const rows=similarEvents(product,index);if(!rows.length)return '';
    const label=lang()==='en'?'Similar historical issues (reference)':lang()==='vi'?'Vấn đề tương tự trước đây (tham khảo)':'相似歷史問題（僅供參考）';
    const basis=lang()==='en'?'Matching evidence':lang()==='vi'?'Bằng chứng tương đồng':'關聯依據';
    return '<details class="kbRelated"><summary>'+label+' · '+rows.length+'</summary>'+rows.map(row=>{
      const event=row.event,button=event.kind==='post'
        ? '<button class="kbSourceButton" type="button" data-kb-open-post="'+escHtml(event.post.id)+'">'+t('original')+'</button>'
        : '<button class="kbSourceButton" type="button" data-kb-open-checklist="'+escHtml(event.sourceId)+'" data-kb-source-kind="'+escHtml(event.sourceKind||'project')+'" data-kb-unit="'+escHtml(event.unit||'')+'">'+(event.sourceKind==='database'?t('openDbChecklist'):t('checklist'))+'</button>';
      return '<div class="kbRelatedRow"><span>'+escHtml(row.product.model)+' · '+escHtml(row.product.color)+'<br>'+escHtml(event.title||phaseName(event.phase))+(event.at?' · '+escHtml(event.at):'')+'<br>'+basis+'：'+escHtml(row.reasons.join('、'))+'</span>'+button+'</div>';
    }).join('')+'</details>';
  }

  // Only explicit own Message-IDs and direct references establish a link.
  // mailHistory.ids is deliberately excluded because it mixes both categories.
  function messageIdentity(post){
    const history=Array.isArray(post?.mailHistory)?post.mailHistory:[];
    const extract=values=>new Set(values.flatMap(value=>String(value||'').match(/<[^<>\s@]+@[^<>\s@]+>/g)||[]).map(value=>value.toLowerCase()));
    const ownIds=extract([post?.mailMessageId,post?.messageId,...history.map(row=>row?.messageId)]);
    const referenceIds=extract([post?.mailInReplyTo,post?.inReplyTo,post?.mailReferences,post?.references,
      ...history.flatMap(row=>[row?.inReplyTo,row?.references])]);
    return {ownIds,referenceIds};
  }
  function groupThreadEvents(events){
    const identities=events.map(event=>messageIdentity(event.post));
    const parent=events.map((_,i)=>i),owners=new Map();
    function root(i){while(parent[i]!==i){parent[i]=parent[parent[i]];i=parent[i]}return i}
    function join(a,b){a=root(a);b=root(b);if(a!==b)parent[b]=a}
    for(let i=0;i<identities.length;i++)for(const id of identities[i].ownIds){
      if(owners.has(id))join(i,owners.get(id));else owners.set(id,i);
    }
    for(let i=0;i<identities.length;i++){
      // Without an actual Message-ID for this event, do not infer a relation.
      if(!identities[i].ownIds.size)continue;
      for(const id of identities[i].referenceIds)if(owners.has(id))join(i,owners.get(id));
    }
    const groups=new Map();
    for(let i=0;i<events.length;i++){const key=root(i);if(!groups.has(key))groups.set(key,[]);groups.get(key).push(events[i])}
    return [...groups.values()];
  }
  function productSearchText(product) {
    const content=[product.model,product.color,...product.projects.flatMap(p=>[p.season,p.factory,p.phase]),...product.items.flatMap(i=>[i.zh,i.title_zh,i.title,i.vi,i.en,i.unit,i.response,i.note,i.status,...(i.history||[]).flatMap(h=>[h.by,h.progress,h.note])]),...product.posts.flatMap(p=>[p.title,p.body,p.author,p.owner,p.people,p.stage,p.source,...(p.comments||[]).flatMap(c=>[commentName(c),commentTime(c),commentText(c)])])].filter(Boolean).join(' ').toLocaleLowerCase();
    return content;
  }
  function eventMatchesQuery(event,q) {
    if(!q)return true;
    const text=[event.title,event.body,event.by,event.unit,event.status,event.post?.author,event.post?.source,...(event.post?.comments||[]).flatMap(c=>[commentName(c),commentTime(c),commentText(c)])].filter(Boolean).join(' ').toLocaleLowerCase();
    return text.includes(q);
  }
  function matchingProducts(allProducts=buildProducts()) {
    const q=searchText.trim().toLocaleLowerCase();
    return allProducts.map(product=>{
      const identityHit=!!q&&(product.model.toLocaleLowerCase().includes(q)||product.color.toLocaleLowerCase().includes(q));
      const events=product.events.filter(e=>(selectedStage==='all'||e.phase===selectedStage)&&(!q||identityHit||eventMatchesQuery(e,q)));
      const productHit=!q||productSearchText(product).includes(q);
      return {...product,visibleEvents:events,hit:productHit&&(!q||events.length>0||identityHit)};
    }).filter(p=>p.hit);
  }
  function matchingKeyMarks(postId, comments) {
    return (comments||[]).map(comment=>({comment,rows:markMatches(postId,comment)})).filter(x=>x.rows.length);
  }
  function renderPostEvent(event,showTitle=true,identityHit=false) {
    const post=event.post,comments=Array.isArray(post.comments)?post.comments:[],q=searchText.trim().toLocaleLowerCase();
    const displayed=comments.filter(comment=>!q||identityHit||[commentName(comment),commentTime(comment),commentText(comment)].join(' ').toLocaleLowerCase().includes(q));
    const hasCommentHit=displayed.length>0;
    if(q&&!identityHit&&!eventMatchesQuery(event,q)&&!hasCommentHit)return '';
    const titleHit=!q||identityHit||[post.title,post.body,post.author,post.source].join(' ').toLocaleLowerCase().includes(q);
    return `<article class="kbEvent kbPostEvent"><div class="kbEventTop"><span class="kbPhase ${event.phase}">${escHtml(phaseName(event.phase))}</span><span class="kbEventDate">${escHtml(event.at)}</span></div>${showTitle?'<h3>'+escHtml(post.title||t('wallLabel'))+'</h3>':''}<div class="kbMeta">${escHtml(post.author||'')} · ${escHtml(post.source||'')}</div>${post.body&&(!q||titleHit)?`<p class="kbText">${escHtml(post.body)}</p>`:''}${post.stage||post.owner?`<div class="kbMeta">${escHtml(post.owner||'')} ${post.owner&&post.stage?'·':''} ${escHtml(post.stage||'')}</div>`:''}${displayed.length?`<div class="kbReplies"><div class="kbSectionLabel">${t('replies')} · ${comments.length}</div>${displayed.map(comment=>renderComment(post,comment)).join('')}</div>`:''}<button class="kbSourceButton" type="button" data-kb-open-post="${escHtml(post.id)}">${t('original')}</button></article>`;
  }
  function renderComment(post,comment) {
    const existing=markMatches(post.id,comment),mine=existing.find(row=>row.markedById===activeUser?.id),name=commentName(comment),time=commentTime(comment),text=commentText(comment);
    return `<div class="kbReply"><div class="kbReplyHead"><span>${escHtml(name)}</span><time>${escHtml(time)}</time></div><p>${escHtml(text)}</p>${existing.length?`<div class="kbKeyMarks">${existing.map(mark=>`<span class="kbKeyBadge">✦ ${escHtml(mark.markedByName||t('markedBy'))}${mark.reason?` · ${escHtml(mark.reason)}`:''}</span>`).join('')}</div>`:''}<button class="kbMarkButton" type="button" data-kb-mark="${escHtml(post.id)}" data-comment-name="${escHtml(name)}" data-comment-time="${escHtml(time)}" data-comment-text="${escHtml(text)}">${mine?t('unmark'):t('mark')}</button></div>`;
  }
  function renderMrcEvent(event) {
    const title=event.title||t('mrcLabel'),status=statusName(event.status),body=event.body||'';
    return `<article class="kbEvent kbMrcEvent"><div class="kbEventTop"><span class="kbPhase mrc">${t('mrcLabel')}</span><span class="kbEventDate">${escHtml(event.at)}</span></div><h3>${escHtml(title)}</h3><div class="kbMeta">${escHtml(event.unit||'')} · ${t('status')}: ${escHtml(status)}${event.by?` · ${t('author')}: ${escHtml(event.by)}`:''}</div>${body?`<p class="kbText">${escHtml(body)}</p>`:''}<button class="kbSourceButton" type="button" data-kb-open-checklist="${escHtml(event.sourceId)}" data-kb-source-kind="${escHtml(event.sourceKind||'project')}" data-kb-unit="${escHtml(event.unit||'')}">${event.sourceKind==='database'?t('openDbChecklist'):t('checklist')}</button></article>`;
  }
  function renderProduct(product,similarityIndex=null) {
    const others=(posts||[]).filter(post=>norm(postModel(post))===norm(product.model)&&norm(postColor(post))!==norm(product.color)).slice(0,4);
    const exactBadge=product.color?`<span class="kbMatch">${t('exact')}</span>`:'';
    const events=product.visibleEvents.slice().sort((a,b)=>String(b.at).localeCompare(String(a.at)));
    const threads=groupThreadEvents(events.filter(event=>event.kind!=='mrc'));
    const q=searchText.trim().toLocaleLowerCase();
    const identityHit=!!q&&(product.model.toLocaleLowerCase().includes(q)||product.color.toLocaleLowerCase().includes(q));
    const postRows=threads.map(thread=>{
      const content=thread.map(event=>renderPostEvent(event,true,identityHit)).join('');
      const label=lang()==='en'?'Related mail thread':lang()==='vi'?'Chuỗi thư liên quan':'相關郵件討論串';
      return thread.length>1?'<div class="kbThread" aria-label="'+label+'">'+content+'</div>':content;
    }).join('');
    const mrcRows=events.filter(event=>event.kind==='mrc').map(renderMrcEvent).filter(Boolean).join('');
    const mrcOpen=searchText.trim()?' open':'';
    const done=product.items.filter(item=>['done','na'].includes(item.status)).length;
    return `<section class="card kbProduct"><header class="kbProductHead"><div><h2>${escHtml(product.model)}${product.color?` · ${escHtml(product.color)}`:''}</h2><div class="kbMeta">${product.items.length?`${t('mrcItems')} ${done}/${product.items.length}　·　`:''}${t('events')} ${events.length}</div></div>${exactBadge}</header><div class="kbTimeline">${postRows||(!mrcRows?`<p class="kbEmpty">${t('noEvents')}</p>`:'')}</div>${mrcRows?`<details class="kbMrcGroup"${mrcOpen}><summary>${t('mrcGroup')} · ${product.items.length}</summary><div class="kbMrcItems">${mrcRows}</div></details>`:''}${renderSimilar(product,similarityIndex)}${others.length?`<details class="kbRelated"><summary>${t('sameModel')} · ${others.length}</summary>${others.map(post=>`<div class="kbRelatedRow"><span>${escHtml(postColor(post))} · ${escHtml(post.title)}</span><button type="button" data-kb-open-post="${escHtml(post.id)}">${t('original')}</button></div>`).join('')}</details>`:''}</section>`;
  }
  function openDatabaseChecklist(modelId,unit) {
    const product=(knowledgeSnapshot?.products||[]).find(row=>row.id===modelId);if(!product)return;
    const items=(product.items||[]).filter(item=>!unit||item.unit===unit);
    const html=`<div class="notice">${escHtml(product.code)} / ${escHtml(product.color)} · ${escHtml(unit||'MRC')}</div>${items.map(item=>`<article class="kbDbChecklistItem"><b>${escHtml(item.template_id||'')}</b><span>${escHtml(item.title_zh||'')}</span><small>${escHtml(item.unit||'')} · ${t('status')}: ${escHtml(statusName(item.status))}${item.updated_by_name?` · ${escHtml(item.updated_by_name)}`:''}${item.updated_at?` · ${escHtml(item.updated_at)}`:''}</small>${item.note?`<p>${escHtml(item.note)}</p>`:''}</article>`).join('')||`<p>${t('noEvents')}</p>`}`;
    modal(t('openDbChecklist'),html,'knowledge-checklist');
  }
  function draw() {
    if(view!=='knowledge')return;
    const expanded=[...area.querySelectorAll('details')].map(item=>item.open);
    const allProducts=buildProducts();
    const products=matchingProducts(allProducts);
    const similarityIndex=buildSimilarityIndex(allProducts);
    const unlinked=unlinkedPosts.filter(row=>{const p=row.post,text=[p.model,p.color,p.title,p.body,p.author,p.source,...(p.comments||[]).flatMap(c=>[commentName(c),commentText(c)])].join(' ').toLocaleLowerCase();return (!searchText||text.includes(searchText.toLocaleLowerCase()))&&(selectedStage==='all'||phaseOf(p)===selectedStage)});
    area.innerHTML=`<div class="kbIntro"><div><h2>${t('title')}</h2><p>${t('intro')}</p></div><div class="kbCounts"><span>${t('products')} <b>${products.length}</b></span><span>${t('events')} <b>${products.reduce((n,p)=>n+p.visibleEvents.length,0)}</b></span></div></div><div class="kbToolbar"><input id="kbSearch" type="search" value="${escHtml(searchText)}" placeholder="${t('search')}" aria-label="${t('search')}"><div class="kbFilters">${[['all','all'],['mrc','mrc'],['trial','trial'],['launch','launch'],['wall','wall']].map(([key,label])=>`<button type="button" data-kb-stage="${key}" class="${selectedStage===key?'active':''}">${t(label)}</button>`).join('')}</div><p class="kbNote">${t('stageInfo')}</p></div>${knowledgeLoading?`<p class="kbLoading">${t('loadingData')}</p>`:''}${loadingMarks?`<p class="kbLoading">…</p>`:''}${products.length?products.map(product=>renderProduct(product,similarityIndex)).join(''):`<div class="card kbEmpty">${t('noResults')}</div>`}${unlinked.length?`<section class="card kbUnlinked"><h2>${t('unlinked')} · ${unlinked.length}</h2><p>${t('unlinkedDesc')}</p>${unlinked.map(row=>`<article><div class="kbMeta">${escHtml(row.post.model||'')} ${escHtml(row.post.color||'')} · ${escHtml(row.post.source||'')}</div><b>${escHtml(row.post.title||t('wallLabel'))}</b><p>${escHtml(row.post.body||'')}</p>${row.candidates.length?`<small>${row.candidates.map(escHtml).join(' · ')}</small>`:''}<button class="kbSourceButton" type="button" data-kb-open-post="${escHtml(row.post.id)}">${t('original')}</button></article>`).join('')}</section>`:''}`;
    const meetings=(knowledgeSnapshot?.meetings||[]).filter(row=>!searchText||[row.model,row.color,row.meetingType,row.title,row.minutes].join(' ').toLocaleLowerCase().includes(searchText.toLocaleLowerCase()));
    if(meetings.length)area.insertAdjacentHTML('beforeend',`<section class="card kbUnlinked"><h2>${lang()==='en'?'Published meeting decisions':lang()==='vi'?'Quyết định cuộc họp đã phát hành':'已發布會議決議'} · ${meetings.length}</h2><p class="kbNote">${lang()==='en'?'Linked from the MRC model record; original posts remain the source of issue details.':lang()==='vi'?'Liên kết từ hồ sơ MRC; bài viết gốc vẫn là nguồn chi tiết vấn đề.':'由 MRC 型體主檔連結；問題內容仍以原始貼文為準。'}</p>${meetings.map(row=>`<article><div class="kbMeta">${escHtml(row.model)} / ${escHtml(row.color)} · ${escHtml(row.meetingDate)} · ${escHtml(row.meetingType)}</div><b>${escHtml(row.title)}</b><p>${escHtml(row.minutes)}</p><small>${escHtml(row.decision?.status||'')} ${escHtml(row.decision?.reason||'')} · MRC ${escHtml(row.projectId)} · ${escHtml(row.id)}</small><ul>${(row.actions||[]).map(action=>`<li>${escHtml(action.title)} · ${escHtml(action.unit)} · ${escHtml(action.status)}${action.linkedPostId?` <button class="kbSourceButton" type="button" data-kb-open-post="${escHtml(action.linkedPostId)}">${t('original')} ${escHtml(action.linkedPostId)}</button>`:''}</li>`).join('')}</ul></article>`).join('')}</section>`);
    area.querySelectorAll('details').forEach((item,index)=>{if(expanded[index]!==undefined)item.open=expanded[index]});
  }
  async function refreshMarks() {
    if(!activeUser||loadingMarks||Date.now()-lastMarksFetch<15000)return;
    loadingMarks=true;draw();
    try {const response=await fetch('/api/knowledge-marks',{credentials:'same-origin'});if(response.ok){marks=await response.json();lastMarksFetch=Date.now()}}
    catch(error){console.warn('Knowledge marks:',error.message)}
    finally{loadingMarks=false;draw()}
  }
  async function refreshKnowledge() {
    if(!activeUser||knowledgeLoading||Date.now()-lastKnowledgeFetch<20000)return;
    knowledgeLoading=true;draw();
    try {const response=await fetch('/api/knowledge',{credentials:'same-origin'});if(response.ok)knowledgeSnapshot=await response.json()}
    catch(error){console.warn('Knowledge records:',error.message)}
    finally{knowledgeLoading=false;lastKnowledgeFetch=Date.now();draw()}
  }
  function openPost(postId) {
    const post=(posts||[]).find(item=>item.id===postId)||(knowledgeSnapshot?.products||[]).flatMap(row=>row.posts||[]).find(item=>item.id===postId)||(knowledgeSnapshot?.unmatchedPosts||[]).find(item=>item.id===postId);
    if(!post)return;
    view='feed';filter='all';query='';if(activeUser&&feedModes)feedModes.set(activeUser.account,'all');
    const search=document.querySelector('#search');if(search)search.value='';render();
    const button=document.querySelector(`#posts [data-action="detail"][data-id="${CSS.escape(postId)}"]`);
    if(button){button.closest('.post')?.scrollIntoView({block:'center'});button.click();return}
    modal(tx('issueDetail'),`<div class="notice">${escHtml(post.id)} · ${escHtml(post.model)} / ${escHtml(post.color)}</div><h3>${escHtml(post.title)}</h3><p>${escHtml(post.body)}</p>${(post.comments||[]).map(comment=>`<p><b>${escHtml(commentName(comment))} · ${escHtml(commentTime(comment))}</b><br>${escHtml(commentText(comment))}</p>`).join('')}`,'detail');
  }
  area.addEventListener('input',event=>{if(event.target.id==='kbSearch'){searchText=event.target.value;draw();const input=document.querySelector('#kbSearch');input?.focus();input?.setSelectionRange(searchText.length,searchText.length)}});
  area.addEventListener('click',async event=>{
    const stage=event.target.closest('[data-kb-stage]');if(stage){selectedStage=stage.dataset.kbStage;draw();return}
    const postButton=event.target.closest('[data-kb-open-post]');if(postButton){openPost(postButton.dataset.kbOpenPost);return}
    const checklistButton=event.target.closest('[data-kb-open-checklist]');if(checklistButton){if(checklistButton.dataset.kbSourceKind==='database')openDatabaseChecklist(checklistButton.dataset.kbOpenChecklist,checklistButton.dataset.kbUnit||'');else if(checklistButton.dataset.kbSourceKind==='trial-check')window.openMrcProject?.(checklistButton.dataset.kbOpenChecklist,checklistButton.dataset.kbUnit||undefined);else openReadyDetail(checklistButton.dataset.kbOpenChecklist,checklistButton.dataset.kbUnit||undefined);return}
    const markButton=event.target.closest('[data-kb-mark]');if(!markButton)return;
    if(!activeUser){toast(t('signIn'));return}
    const postId=markButton.dataset.kbMark,name=markButton.dataset.commentName,time=markButton.dataset.commentTime,text=markButton.dataset.commentText;
    const existing=markMatches(postId,{name,time,text}).find(row=>row.markedById===activeUser.id);
    try {
      if(existing){const response=await fetch('/api/knowledge-marks/'+encodeURIComponent(existing.id),{method:'DELETE',credentials:'same-origin'});if(!response.ok)throw Error('unmark');marks=marks.filter(mark=>mark.id!==existing.id);toast(t('unmarked'))}
      else {const reason=prompt(t('prompt'));if(!reason?.trim()){toast(t('promptRequired'));return}const response=await fetch('/api/knowledge-marks',{method:'POST',credentials:'same-origin',headers:{'content-type':'application/json'},body:JSON.stringify({postId,commentName:name,commentTime:time,commentText:text,reason:reason.trim()})});if(!response.ok)throw Error('mark');const mark=await response.json();marks=marks.filter(row=>row.id!==mark.id);marks.push(mark);toast(t('marked'))}
      draw();
    } catch(error){toast(t('markFail'))}
  });
  const priorRender=render;
  render=()=>{priorRender();const showing=view==='knowledge',checklistAdmin=view==='checklist-admin',readiness=view==='readiness';area.classList.toggle('show',showing);document.querySelector('#feedArea').style.display=showing||checklistAdmin||readiness||view==='models'||view==='meeting'?'none':'';document.querySelector('#summary').style.display=showing||checklistAdmin||readiness?'none':'';document.querySelector('#newPost').style.display=showing||checklistAdmin||readiness?'none':'';document.querySelector('#legacyArea').classList.toggle('show',view==='legacy');for(const id of ['readinessArea','modelsArea','meetingArea','checklistAdminArea','membersArea']){const panel=document.getElementById(id);if(panel){if(showing)panel.classList.remove('show');panel.style.display=showing?'none':''}}if(showing){document.querySelector('#pageTitle').textContent=t('title');document.querySelector('#pageSub').hidden=true;document.querySelector('#nav').querySelectorAll('[data-view]').forEach(button=>button.classList.toggle('active',button.dataset.view==='knowledge'));draw();refreshMarks();refreshKnowledge()}};
  document.querySelector('#lang')?.addEventListener('change',()=>setTimeout(()=>{if(view==='knowledge')render()},0));
  window.addEventListener('classicPostsChanged',()=>{if(view==='knowledge')draw()});
  window.addEventListener('classicProjectsChanged',()=>{if(view==='knowledge')draw()});
  window.addEventListener('storage',event=>{if(['mrcDemoPosts','mrcReadinessProjects'].includes(event.key)&&view==='knowledge')draw()});
})();


