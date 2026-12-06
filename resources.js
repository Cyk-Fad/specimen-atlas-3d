// Student-facing specimen notes, live literature search and encyclopedia lookup.
(() => {
  'use strict';
  const byId = id => document.getElementById(id);
  const subjects = {
    'BL22001': {
      baike: '肺水肿', term: 'pulmonary edema', match: /肺水肿|pulmonary (?:oedema|edema)/i,
      question: '肺泡里的液体会影响什么？',
      lesson: '肺泡内积液会妨碍气体交换。观察这件标本时，可以先描述切面色泽，再对照镜下图中液体所在的位置。湿重、湿润感和挤压后溢液需要检查实物。',
      source: ['阿拉巴马大学伯明翰分校病理实习图谱', 'https://peir.path.uab.edu/index.php?title=IPLab:Lab_4:Pulmonary_Congestion_and_Edema']
    },
    'NS-01': {
      baike: '小细胞肺癌', term: 'small cell lung cancer', match: /小细胞肺癌|燕麦细胞|small.cell lung|oat cell/i,
      question: '“燕麦细胞”这个名字从哪来？',
      lesson: '“燕麦细胞癌”是小细胞癌的旧称，名称来自显微镜下小而偏椭圆的细胞形态。在三维模型上先找颜色不同的区域，到了组织切片上再比较细胞和细胞核。',
      source: ['美国国家癌症研究所术语词典', 'https://www.cancer.gov/publications/dictionaries/cancer-terms/def/oat-cell-cancer']
    },
    'NS-02': {
      baike: '急性肾盂肾炎', term: 'acute pyelonephritis', match: /肾盂肾炎|肾脏感染|pyelonephritis/i,
      question: '肾盂肾炎和尿路有什么关系？',
      lesson: '肾盂肾炎属于上尿路感染。很多肾感染由下尿路感染向上蔓延而来。对照模型和照片时，可以从内侧凹陷向外观察切面的组织；病原体与炎细胞种类要结合其他检查。',
      source: ['美国国家糖尿病、消化和肾脏疾病研究所', 'https://www.niddk.nih.gov/health-information/urologic-diseases/kidney-infection-pyelonephritis/definition-facts']
    },
    'NS-03': {
      baike: '子宫内膜增生', term: 'endometrial hyperplasia', match: /内膜增生|endometrial hyperplasia/i,
      question: '如何判断子宫内膜是否有异型性？',
      lesson: '内膜是子宫腔内的组织。活检取得的组织由病理医师在显微镜下评估有无异型性。观察三维标本时可记录腔面的范围和起伏，保留这两种观察尺度的区别。',
      source: ['英国皇家妇产科医师学院', 'https://www.rcog.org.uk/for-the-public/browse-our-patient-information/endometrial-hyperplasia/']
    },
    'NS-04': {
      baike: '宫颈息肉', term: 'cervical polyp', match: /宫颈炎|宫颈息肉|子宫颈息肉|cervicitis|cervical polyp/i,
      question: '描述息肉时要看哪里？',
      lesson: '息肉可从宫颈黏膜表面突出。描述时分别观察突起顶端、外形和连接部，比较连接部与顶端的相对宽窄。本件模型的端部深度为近似，细小连接处宜回到实拍图核对。',
      source: ['MedlinePlus 宫颈息肉图示', 'https://medlineplus.gov/ency/imagepages/17036.htm']
    },
    'NS-05': {
      baike: '乳头状瘤', term: 'cutaneous papilloma', match: /乳头状瘤|papilloma/i,
      question: '怎样描述乳头状突起？',
      lesson: '从正面观察突起是单个还是成簇，沿侧缘比较高低，再看沟隙是否延续到另一面。记录哪处隆起、哪条沟隙在实拍图上能再次找到。本件标本背面受支架遮挡的部分需要单独注明。',
    },
    'A-02': {
      baike: '病理学', term: 'gross pathology', question: '没有明确器官信息时怎么记录？',
      lesson: '先用上端缺口与渐窄的下端定方向。选择一个圆形区，写出所在面、相对位置和边界，再到背面找对应位置。随件资料尚未核实器官与诊断，请把病名留作待核实信息。'
    },
    'NS-06': {
      baike: '病理学', term: 'gross pathology', question: '怎样比较粗糙面和光滑面？',
      lesson: '沿长轴分出较宽端与较窄端，以它们为参照，比较粗糙区、纵向浅色带和背面的平整区。标记两面的对应位置，再核对实拍图。本件标本的器官及诊断尚待核实。'
    },
    'M220014': {
      baike: '中轴骨', term: 'axial skeleton', match: /中轴骨|axial skeleton/i,
      question: '怎样辨认结构的前后关系？',
      lesson: '先用整体轮廓确定正面，再切到侧面观察前后关系。用结构目录查中英文名称，再回到同一视角尝试独立指出结构。'
    }
  };
  const glossary = [
    [/边界|交界|分界|清楚|渐变/, '选择一处组织颜色或纹理过渡的位置，沿交界追踪一周。用“清楚”“逐渐过渡”或“局部难分”分别记录不同部位，并写明所在面。'],
    [/切片|切割|剖切|内部|ct\b/i, '选择“剖切观察”，调整方向和深度，增加切片宽度可观察一段表面。显示的轮廓来自外表面与平面的交线。辨认内部组织层次需要相应的断层影像或实物切片。'],
    [/测距|厘米|毫米|厚度|大小|尺寸|比例/, '先固定视角，再测两组点并比较相对距离。缺少实物比例尺或标定的重建只支持相对比较，记录时可写“一处约为另一处的两倍”。'],
    [/标签|标注|记录|描述|怎么写/, '按“所在面和部位、范围与轮廓、颜色、表面与边界”的顺序写。比如“正面上段中央见一浅色区，与邻近深色组织逐渐过渡”。在该位置新建标签，就能把文字与观察点对应起来。'],
    [/颜色|光照|浅色|深色|色泽/, '在同一视角和相近光照下比较相邻区域，先写相对深浅与分布，再核对照片的对应位置。固定、拍摄光照和重建纹理都可能影响呈色。'],
    [/隐蔽|遮挡|背面|支架|补全|重建/, '先转到背面，再用正背面实拍或参考图核对同一标志。相邻纹理补全处应标记为“照片遮挡”，避免把平滑纹理写作已确认的观察。'],
    [/大体|镜下|显微镜|组织学|细胞|病理切片/, '大体观察记录肉眼尺度的轮廓、颜色与切面。显微观察记录细胞和组织的排列。可以把同一个问题拆成两栏，分别写在模型能指出的部位和需要镜下核实的特征。'],
    [/旋转|缩放|平移|复位|归位/, '单指拖动旋转，双指捏合缩放，双指同向拖动平移。点“复位视角”重新将整个标本放回框内。'],
  ];
  const searchTopics = [
    [/糖尿病/, 'diabetes'], [/高血压/, 'hypertension'], [/肾小球肾炎/, 'glomerulonephritis'],
    [/肺炎/, 'pneumonia'], [/心衰|心力衰竭/, 'heart failure'], [/坏死/, 'necrosis'], [/炎症/, 'inflammation'],
    [/肺泡/, 'alveoli'], [/气体交换/, 'gas exchange'], [/水肿/, 'edema']
  ];
  const searchQualifiers = [
    [/病理|组织学|镜下|形态|切面|标本|显微镜/, 'pathology'], [/原因|病因|机制|为什么/, 'pathogenesis'],
    [/诊断|鉴别/, 'diagnosis'], [/异型|不典型/, 'atypia'],
    [/感染|致病菌/, 'infection'], [/生长|增殖/, 'proliferation'], [/治疗/, 'treatment'], [/并发症/, 'complications']
  ];
  const externalLink = (label, href) => {
    const link = node('a', label);
    link.href = href; link.target = '_blank'; link.rel = 'noopener noreferrer';
    return link;
  };
  function node(tag, value, className) {
    const element = document.createElement(tag);
    if (value) element.textContent = value;
    if (className) element.className = className;
    return element;
  }
  function button(label, handler) {
    const element = node('button', label);
    element.type = 'button'; element.addEventListener('click', handler);
    return element;
  }
  function localAnswer(q, item) {
    const study = item.study || {};
    const related = Object.values(subjects).find(s => s.match?.test(q));
    const subject = related || subjects[item.code];
    if (/中英文|英文名|发音|叫什么|标本名称/.test(q)) return {text: [item.title,item.subtitle].filter(Boolean).join(' · ')};
    if (/观察什么|看什么|要点|重点|先看|如何观察/.test(q) && study.points?.length)
      return {text: study.points.map((s, i) => (i + 1) + '. ' + s).join('\n')};
    if (/局限|不能判断|哪些需要核实|能确诊|什么器官|诊断是什么/.test(q) && study.limit)
      return {text: study.limit};
    if (subject && (related || q === subject.question || /定义|是什么|为什么|病因|异型性|病名/.test(q) && /这个|本例|本件|该病/.test(q))) {
      const aboutOther = related && related !== subjects[item.code] ? '关于“' + related.baike + '”标本。' : '';
      return {text: aboutOther + subject.lesson, source: subject.source};
    }
    const general = glossary.find(([keywords]) => keywords.test(q));
    if (general) return {text: general[1]};
    if (/这个标本|本件|本例|标本介绍/.test(q) && study.overview) return {text: study.overview};
    return {text:'本地手册暂未收录这个问题。可以联网查文献，也可以问我这件标本的观察要点。'};
  }
  function literatureTerms(question, item) {
    if (!/[\u3400-\u9fff]/u.test(question)) return question;
    const subject = Object.values(subjects).find(s => s.match?.test(question));
    const context = subjects[item.code];
    const matched = dictionary => dictionary.filter(([pattern]) => pattern.test(question)).map(([,term]) => term);
    const terms = matched(searchTopics);
    const refersToItem = context && (question === context.question || /标本|这件|本例|这个|观察|哪些需要核实/.test(question));
    if (subject || refersToItem) terms.unshift((subject || context).term);
    const english = question.match(/[a-z][a-z\s-]*/gi) || [];
    if (!terms.length && !english.length) return question;
    return [...new Set([...terms,...english.map(s => s.trim()),...matched(searchQualifiers)])].join(' ');
  }
  let currentItem, getItem, currentSearch, baikeCheck = 0;
  let assistant, log, input, online, prompts, fallback, baikeButton;
  function append(text, className) {
    const entry = node('div',text,className);
    log.append(entry);
    log.scrollTop = log.scrollHeight;
    return entry;
  }
  async function fetchPapers(url, signal) {
    const response = await fetch(url, {signal, credentials:'omit', referrerPolicy:'no-referrer'});
    if (!response.ok) throw new Error('unavailable');
    return response.json();
  }
  async function europePapers(keywords, signal) {
    const query = new URLSearchParams({query:keywords,format:'json',resultType:'lite',pageSize:'3'});
    const data = await fetchPapers('https://www.ebi.ac.uk/europepmc/webservices/rest/search?' + query,signal);
    const rows = data.resultList?.result;
    if (!Array.isArray(rows)) throw new Error('invalid');
    return {source:'Europe PMC', papers: rows.filter(r => r.title && r.id && /^[A-Z]+$/.test(r.source)).map(r => ({
      title:r.title, url:'https://europepmc.org/article/' + r.source + '/' + encodeURIComponent(r.id),
      journal:r.journalTitle, year:r.pubYear
    }))};
  }
  async function crossrefPapers(keywords, signal) {
    const query = new URLSearchParams({'query.bibliographic':keywords,filter:'type:journal-article',
      rows:'3',select:'DOI,title,container-title,issued'});
    const data = await fetchPapers('https://api.crossref.org/works?' + query,signal);
    const rows = data.message?.items;
    if (!Array.isArray(rows)) throw new Error('invalid');
    return {source:'Crossref', papers:rows.filter(r => r.title?.[0] && /^10\.\d{4,9}\/\S+$/i.test(r.DOI)).map(r => ({
      title:r.title[0], url:'https://doi.org/' + r.DOI.split('/').map(encodeURIComponent).join('/'),
      journal:r['container-title']?.[0], year:r.issued?.['date-parts']?.[0]?.[0]
    }))};
  }
  // Give the biomedical index a head start. A slow campus route can use the independent index.
  function findPapers(keywords, signal) {
    return new Promise((resolve,reject) => {
      let finished = 0, fallbackStarted = false, empty;
      const backup = () => {
        if (fallbackStarted || signal.aborted) return;
        fallbackStarted = true;
        run(crossrefPapers);
      };
      const backupTimer = setTimeout(backup,3000);
      const cancelled = () => { clearTimeout(backupTimer); reject(new Error('cancelled')); };
      signal.addEventListener('abort',cancelled,{once:true});
      async function run(provider) {
        try {
          const result = await provider(keywords,signal);
          if (signal.aborted) return;
          if (result.papers.length) {
            clearTimeout(backupTimer);
            signal.removeEventListener('abort',cancelled);
            resolve(result);
            return;
          }
          empty = result;
        } catch { /* The other index can still answer. */ }
        if (signal.aborted) return;
        finished++;
        if (finished === 2) {
          clearTimeout(backupTimer);
          signal.removeEventListener('abort',cancelled);
          if (empty) resolve(empty); else reject(new Error('unavailable'));
        } else backup();
      }
      run(europePapers);
    });
  }
  async function searchLiterature(question, item) {
    currentSearch?.abort();
    const controller = new AbortController();
    currentSearch = controller;
    const keywords = literatureTerms(question,item);
    const entry = append('', 'literature-result');
    const heading = node('h3','联网文献');
    entry.append(heading, node('small','检索词 · ' + keywords));
    const status = node('p','正在查找相关文献…');
    entry.append(status);
    entry.append(externalLink('用原词查百度学术 ↗','https://xueshu.baidu.com/s?' + new URLSearchParams({wd:question})));
    let timedOut = false;
    const timer = setTimeout(() => { timedOut = true; controller.abort(); }, 20000);
    try {
      if (!navigator.onLine) throw new Error('offline');
      const results = await findPapers(keywords,controller.signal);
      if (currentSearch !== controller) return;
      heading.textContent = '联网文献 · ' + results.source;
      const list = node('ol');
      results.papers.forEach(row => {
        const li = node('li');
        const title = row.title.replace(/<[^>]*>/g,'').trim();
        li.append(externalLink(title,row.url));
        li.append(node('small',[row.journal,row.year].filter(Boolean).join(' · ')));
        list.append(li);
      });
      if (list.childElementCount) status.replaceWith(list);
      else status.textContent = '未找到匹配文献。可换用疾病英文名或缩短检索词。';
    } catch (error) {
      if (controller.signal.aborted && !timedOut) {
        status.textContent = '本次检索已结束。';
        return;
      }
      status.textContent = navigator.onLine ? '文献服务暂时连接不上。可更换网络后重试。' : '当前离线，已显示本地手册。';
      entry.append(button('重新检索', () => { entry.remove(); searchLiterature(question,item); }));
    } finally {
      controller.abort();
      clearTimeout(timer);
      if (currentSearch === controller) currentSearch = null;
    }
    log.scrollTop = log.scrollHeight;
  }
  function ask(question) {
    const item = getItem() || currentItem;
    if (!question || !item) return;
    currentSearch?.abort();
    append(question, 'assistant-question');
    const answer = localAnswer(question, item);
    const box = append('', 'assistant-msg handbook-answer');
    box.append(node('small','本地手册'), node('p',answer.text));
    if (answer.source) box.append(externalLink(answer.source[0],answer.source[1]));
    input.value = '';
    log.scrollTop = log.scrollHeight;
    if (online.checked) searchLiterature(question,item);
  }

  // Baidu returns JSONP without CORS. Only a separate, opaque-origin sandbox executes it.
  // The trusted parent accepts one integer from this frame and constructs the URL itself.
  function resolveLemma(topic, signal) {
    return new Promise((resolve,reject) => {
      const frame = node('iframe');
      frame.hidden = true;
      frame.setAttribute('sandbox','allow-scripts');
      frame.setAttribute('aria-hidden','true');
      frame.referrerPolicy = 'no-referrer';
      const url = new URL('https://baike.baidu.com/api/openapi/BaikeLemmaCardApi');
      url.search = new URLSearchParams({scope:'103',format:'json',appid:'379020',bk_length:'10',bk_key:topic,callback:'lessonCard'});
      const nonce = Array.from(crypto.getRandomValues(new Uint32Array(4)),x => x.toString(16).padStart(8,'0')).join('');
      frame.srcdoc = '<meta name="referrer" content="no-referrer"><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'nonce-' + nonce + '\' https://baike.baidu.com/api/openapi/BaikeLemmaCardApi"><script nonce="' + nonce + '">' +
        'window.lessonCard = card => parent.postMessage({lemma: card && Object.keys(card).length ? Number(card.newLemmaId) : 0},"*");' +
        'const s=document.createElement("script");s.src=' + JSON.stringify(url.href) + ';s.onerror=()=>parent.postMessage({unavailable:true},"*");document.head.append(s);<\/script>';
      const finish = (value,error) => {
        clearTimeout(timer);
        window.removeEventListener('message',receive);
        signal.removeEventListener('abort',cancel);
        frame.remove();
        if (error) reject(new Error('unavailable')); else resolve(value);
      };
      const cancel = () => finish(null,true);
      const receive = event => {
        if (event.origin !== 'null' || event.source !== frame.contentWindow) return;
        const id = event.data?.lemma;
        if (Number.isSafeInteger(id) && id >= 0) finish(id,false);
        else cancel();
      };
      const timer = setTimeout(cancel,12000);
      window.addEventListener('message',receive);
      signal.addEventListener('abort',cancel,{once:true});
      document.body.append(frame);
    });
  }
  let resolver;
  function closeBaike() {
    ++baikeCheck;
    resolver?.abort(); resolver = null;
    if (fallback.open) fallback.close();
  }
  function buildBaikeState(code,title,message,actions) {
    fallback.replaceChildren();
    const frame = node('div','','resource-state');
    frame.append(node('small','百度百科'),node('div',code,'resource-code'),node('h2',title),node('p',message));
    const buttons = node('div','','resource-actions'); buttons.append(...actions);
    frame.append(buttons); fallback.append(frame);
    if (!fallback.open) fallback.showModal();
  }
  async function openBaike() {
    resolver?.abort();
    const ticket = ++baikeCheck;
    const topic = subjects[(getItem() || currentItem)?.code]?.baike;
    const back = button('返回标本',closeBaike);
    if (!topic) {
      buildBaikeState('404','还没有对应词条','这件标本尚未关联百科词条，可返回观察台查看已有资料。',[back]);
      return;
    }
    const url = 'https://bkso.baidu.com/item/' + encodeURIComponent(topic);
    const retry = button('重试',openBaike);
    if (!navigator.onLine) {
      buildBaikeState('404','暂时离线','连上网络后，可以继续阅读“' + topic + '”。',[retry,back]);
      return;
    }
    buildBaikeState('···','正在打开词条',topic,[externalLink('直接访问 ↗',url),back]);
    resolver = new AbortController();
    try {
      const id = await resolveLemma(topic,resolver.signal);
      if (ticket !== baikeCheck) return;
      if (!id) {
        buildBaikeState('404','没有找到这篇词条','百科暂未返回“' + topic + '”的条目。',[retry,back]); return;
      }
      closeBaike();
      window.location.assign(url + '/' + id);
    } catch {
      if (ticket !== baikeCheck) return;
      buildBaikeState('404','词条服务暂未响应','可重试，或直接前往百度百科查看“' + topic + '”。',
        [retry,externalLink('直接访问 ↗',url),back]);
    }
  }
  function render(item) {
    if (!item || item === currentItem && assistant?.dataset.ready) return;
    currentItem = item;
    if (!assistant) return;
    assistant.dataset.ready = 'true';
    closeBaike(); currentSearch?.abort(); currentSearch = null;
    input.value = '';
    const subject = subjects[item.code];
    const topic = subject?.baike;
    baikeButton.textContent = topic ? '百度百科 · ' + topic + ' ↗' : '查看百度百科 ↗';
    baikeButton.href = topic ? 'https://bkso.baidu.com/item/' + encodeURIComponent(topic) : '#baike-resource';
    log.replaceChildren();
    append('正在学习“' + item.title + '”。你想从哪里开始？','assistant-msg');
    prompts.replaceChildren(...['观察什么？', subject?.question || '如何描述切面？', '哪些需要核实？']
      .map(question => button(question, () => ask(question))));
  }
  function init(options) {
    getItem = options.getItem;
    assistant = byId('assistant-dialog'); log = byId('assistant-log'); input = byId('assistant-input');
    const form = byId('assistant-form');
    const label = assistant.querySelector('.dialog-heading small');
    if (label) label.textContent = '标本学习助手';
    const netLabel = node('label','','literature-toggle');
    online = node('input'); online.type='checkbox'; online.checked=true; online.id='assistant-online';
    netLabel.append(online,document.createTextNode('联网查文献'));
    online.addEventListener('change',()=> { if (!online.checked) currentSearch?.abort(); });
    const formBar = node('div','','assistant-search-bar');
    formBar.append(netLabel); form.before(formBar);
    input.setAttribute('aria-label','学习问题或检索词'); input.maxLength=220;
    input.placeholder='输入问题或医学关键词';
    prompts = node('div','','assistant-prompts'); prompts.setAttribute('role','group'); prompts.setAttribute('aria-label','常见问题');
    log.before(prompts);
    byId('assistant-pet').onclick = () => { if (!assistant.open) assistant.showModal(); };
    byId('close-assistant').onclick = () => assistant.close();
    assistant.addEventListener('close',()=>currentSearch?.abort());
    assistant.onclick = event => { if (event.target === assistant) assistant.close(); };
    form.onsubmit = event => { event.preventDefault(); ask(input.value.trim()); };
    fallback = node('dialog','','resource-dialog');
    fallback.id='baike-dialog'; fallback.setAttribute('aria-label','百度百科访问状态');
    document.body.append(fallback);
    fallback.addEventListener('cancel',e => {e.preventDefault(); closeBaike();});
    fallback.addEventListener('click',e => {if (e.target === fallback) closeBaike();});
    baikeButton = node('a','查看百度百科 ↗','baike-entry');
    baikeButton.id='baike-link';
    baikeButton.addEventListener('click',event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault(); openBaike();
    });
    byId('baike-resource').append(baikeButton);
    render(getItem() || currentItem);
  }
  window.SpecimenResources = {init,render};
})();
