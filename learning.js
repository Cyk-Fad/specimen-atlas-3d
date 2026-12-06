// Coordinates in the reference image, as percentages of its uncropped width and height.
(() => {
  'use strict';
  const lungViews = [
    [[47,48,'中央浅色分支','从中央浅色区沿一条分支向外追踪，观察管口与周围深色切面的关系。'],
     [34,78,'下部深色切面','在接近下缘处选一块深色区域，与中央浅色分支旁的切面对照。']],
    [[54,47,'背面分叉处','找出背面中央的浅色分叉，再与正面的分支走向对照。'],
     [74,79,'下缘轮廓','沿较窄一端向上追踪外缘，比较附近纹理在两个观察面上的连续性。']]
  ];

  const specimens = {
    'BL22001-4K.glb': {
      views:lungViews,
      source:['肺水肿 · MedlinePlus','https://medlineplus.gov/ency/article/000140.htm'],
      questions:[
        ['肺水肿的“水肿”具体指什么？',['肺间质或肺泡腔内液体积聚','支气管软骨增厚','胸膜腔内气体增多'],0,'液体可积聚在肺间质，也可进入肺泡腔。肺泡内液体增多会影响气体交换。'],
        ['沿图谱正面中央的浅色区域向外追踪，适合记录哪项特征？',['标本重量','分支的走向及周围色泽','组织的含水量'],1,'分支的方向、管口与邻近组织的颜色关系都能从切面观察。'],
        ['要核实实物是否较重，应补做哪项观察？',['调高屏幕亮度','放大纹理','称量标本并参考合适的对照'],2,'屏幕显示形状和颜色。重量需要对实物称量，并结合固定等条件解释。'],
        ['哪项记录便于同学在模型上找到同一处？',['背面中央浅色分叉的下方','颜色不太一样','看起来较复杂'],0,'观察面和稳定的局部参照一起记录，别人才能重现位置。'],
        ['要判断挤压后切面是否有泡沫液溢出，需要哪种资料？',['背面截图','实物检查或当时的大体记录','表面测距结果'],1,'泡沫液是否溢出是实物受压时的表现，表面模型只保存静态外观。']
      ]
    },
    'BL22001-dual-view.glb': {
      views:lungViews,
      questions:[
        ['双面版与原网格版之间是什么关系？',['同一件标本的两种模型','不同病例的两侧肺','同一患者的两个病程阶段'],0,'正背输入图及深度均从同一原网格取得，因此可逐处对照重建效果。'],
        ['做两版的形态对照时，第一步应当怎样选参照？',['任选一个屏幕坐标','先把两版放到不同角度','在同一观察面找到同一浅色分叉'],2,'同一分叉比屏幕位置更稳定，也能帮助对齐观察方向。'],
        ['两种模型的侧缘出现细小差异，先核对什么？',['病例发病日期','原始网格的同处轮廓','模型文件名称长短'],1,'双面重建在侧缘做了补合。与原始网格对照可分辨重建带来的差异。'],
        ['转至背面后，适合用来匹配两版的局部是什么？',['背面浅色分叉和相邻开口','页面背景色','标本框内按钮的位置'],0,'背面纹理独立取样，分叉和开口的位置可用于两版间匹配。'],
        ['两版形态对照能回答哪个问题？',['哪段组织含液最多','两版重建的边缘轮廓是否一致','患者当时的呼吸困难程度'],1,'两版记录的是同一标本表面，能够检查轮廓和纹理在不同重建中的差异。']
      ]
    },
    'A-02': {
      views:[
        [[49,22,'宽端缺口','以宽端中央的缺口辨认方向，再向窄端追踪两条外缘。'],[48,56,'深浅相间的切面','比较邻近圆形或不规则区域的大小、边缘和色泽。']],
        [[53,44,'纵向纹理','从宽端向窄端追踪一条纵向纹理，观察其连续性。'],[60,86,'较窄端','对照正面的下端轮廓，判断翻面后两条边缘如何对应。']]
      ],
      questions:[
        ['如何最快辨认 A-02 的上下方向？',['寻找中央浅色分叉','寻找宽端缺口及渐窄的另一端','根据拍摄背景判断'],1,'宽端的缺口和另一端的渐窄轮廓是可重复找到的参照。'],
        ['哪项描述符合正面切面？',['多个圆形或不规则深浅区域','完整均匀的纵向纹理','只有一条光滑直线'],0,'正面的深浅区域形状不一，可选择相邻两处比较边缘与大小。'],
        ['翻到背面，最合适的观察任务是什么？',['判定肿瘤分期','辨认炎性细胞','沿纵向纹理追踪连续性'],2,'背面较连续的纵向纹理可与正面的块状深浅区域对照。'],
        ['模型侧面看起来有厚度，能怎样使用？',['读取实际毫米数','在同一模型上比较相对厚薄','推算标本重量'],1,'本件依据侧照估算厚度，缺少实物尺寸标定。'],
        ['给 A-02 写大体记录，哪项最合适？',['宽端有缺口，正面见多处深浅区域','已证实为恶性病变','已明确起源于肾脏'],0,'器官与诊断均待核实，应保留观察面、位置和形态这些可核对的信息。']
      ]
    },
    'NS-01': {
      views:[
        [[76,46,'深浅组织交界','沿浅色区域的边缘观察它与深色组织的过渡。记录位置时用标本长轴作参照。'],[50,72,'长轴下段','沿细长的一端追踪外缘，比较这一段与中段的宽度和色泽。']],
        [[43,46,'背面浅色区','比较相邻浅色区域的形状和分布，再与正面的相近高度对照。'],[48,20,'上段纹理','放大宽端附近，比较其表面细节与下段的区别。']]
      ],
      source:['燕麦细胞癌 · 美国国家癌症研究所','https://www.cancer.gov/publications/dictionaries/cancer-terms/def/oat-cell-cancer'],
      questions:[
        ['这件肺标本的瓶签旧称“燕麦细胞癌”，对应现在的哪个名称？',['肺鳞状细胞癌','小细胞肺癌','肺腺癌'],1,'燕麦细胞癌是小细胞癌的旧称，本件瓶签标明器官为肺。'],
        ['记录图谱正面的浅色区，应先描述哪个特征？',['细胞核的大小','它的基因改变','它在长轴上的位置及与深色区的交界'],2,'长轴位置、色泽和边界都能在大体观察中复核。'],
        ['怎样判断深浅交界是清楚还是渐变？',['放大局部并沿交界连续追踪','只读取标本编号','只看相邻器官名称'],0,'沿交界追踪可比较不同位置颜色变化的宽度和连续性。'],
        ['观察肺癌细胞的排列及核形态，需要哪种材料？',['侧缘轮廓图','组织切片显微图像','模型背面的投影'],1,'细胞和细胞核属于显微层面的结构，需在组织切片上观察。'],
        ['正、背面都有浅色区，要记录它们的关系，应怎样做？',['直接记作同一连续病灶','直接记作两个原发灶','分别标出位置，把内部连通性列为待核实'],2,'两张表面图可比较位置和范围，内部的连续性还需要进一步切面资料。']
      ]
    },
    'NS-02': {
      views:[
        [[61,44,'外表面','沿较平滑的外表面寻找颜色和纹理的变化，先记观察面。'],[42,82,'下端轮廓','沿下端的圆弧转向两侧，用外形建立方向。']],
        [[53,48,'切面中央','以中央不规则区域为起点，向周围组织比较颜色和纹理。'],[69,73,'切面外周','选一处外周区域与中央对照，记录可见范围和边界。']]
      ],
      questions:[
        ['NS-02 的瓶签对应哪个器官？',['子宫颈','肺','肾'],2,'“急性肾盂肾炎”为瓶签所记名称，本件用于肾的大体观察。'],
        ['从整体肾形辨认方向，可优先寻找哪两处？',['外侧凸缘与内侧凹陷','长骨骨头与骨干','肺尖与肺底'],0,'肾的凸、凹两侧提供整体轮廓参照，再结合照片辨认外表面与切面。'],
        ['要比较切面中央和外周的纹理，应该选图谱哪一面？',['正面的外表面','背面的切面','只观察下端轮廓'],1,'本图谱背面显示切面。可从中央向外追踪颜色与纹理变化。'],
        ['对一处颜色不同的区域，哪条记录最容易复核？',['比较严重','应该是某种细菌','切面外周、邻近凸缘，边界渐变'],2,'观察面、位置与边界让另一位学生可以重复定位并判断。'],
        ['想鉴别局部浸润的炎性细胞种类，应进一步查看什么？',['组织切片','表面线框','深色背景下的轮廓'],0,'炎性细胞的形态和分布需要显微观察。']
      ]
    },
    'NS-03': {
      views:[
        [[66,44,'腔面起伏','比较腔面向内突出的粗糙区域与周围较平整边缘。'],[42,78,'腔隙下段','沿可见腔隙向下追踪，观察两侧组织的连续轮廓。']],
        [[57,38,'外表面','对照切开面，这一面可用于追踪外轮廓与表面纹理。'],[50,74,'下部边缘','找出外表面向下延续的边缘，再回到正面核对方位。']]
      ],
      source:['子宫内膜增生 · 英国皇家妇产科医师学院','https://www.rcog.org.uk/for-the-public/browse-our-patient-information/endometrial-hyperplasia/'],
      questions:[
        ['“子宫内膜”位于何处？',['子宫腔内衬','宫颈外口周围皮肤','卵巢表面'],0,'子宫内膜覆于子宫腔内表面。观察本件可先辨认腔隙与腔面。'],
        ['哪一面最便于追踪本件腔面起伏？',['背面的外表面','正面的切开面','只看模型顶部'],1,'本件正面暴露腔隙，可沿其边缘比较局部起伏。'],
        ['要描述一处粗糙区，哪项属于大体观察？',['细胞核染色质','腺体的显微密度','粗糙区的色泽、位置与范围'],2,'色泽和表面范围可直接记录，腺体与细胞核需显微观察。'],
        ['判断内膜增生是否伴异型性，需要什么？',['切面亮度','内膜组织的病理切片','外表面的颜色'],1,'有无异型性须依据内膜取材后的组织学检查。'],
        ['没有实物标尺时，怎样记录这件模型的厚度？',['描述同一视角局部相对厚薄','将屏幕像素直接换算成毫米','把显示框的宽度作为子宫长度'],0,'屏幕缩放和重建比例会改变显示大小，实测值需要实物标定。']
      ]
    },
    'NS-04': {
      views:[
        [[51,46,'中央沟隙','以纵向沟隙为参照，沿两侧追踪组织轮廓。'],[36,71,'中央区旁的突起','先描述突起的方向和外缘，再观察它与中央区相接的位置。']],
        [[43,45,'背面中央区','固定上下方向，与正面的宽窄和中央轮廓对照。'],[28,66,'侧缘突起','沿外缘观察突起与中央组织之间的连接，再对照正面照片。']]
      ],
      questions:[
        ['瓶签记录的病变组合是什么？',['子宫内膜增生伴出血','慢性宫颈炎伴息肉','皮肤乳头状瘤伴炎症'],1,'本件标为慢性宫颈炎伴息肉，大体练习关注突起及其附着关系。'],
        ['建立本件方向时，哪个参照较合适？',['宽窄两端及中央沟隙','拍摄支架的玻璃边','屏幕右上角'],0,'用标本自身轮廓和中央沟隙定位，翻面后也能继续核对。'],
        ['要观察突起与周围组织的连接，最合适的操作是什么？',['只看外轮廓投影','把线框当作组织分层','转至斜视角，再查正背原照'],2,'斜视角可减少轮廓重叠，原照可核对重建局部。'],
        ['某个细小分支的模型端部和照片不同，应怎样标注？',['把模型端部定为真实走向','注明端部重建有不确定性','依据轮廓判断切缘阳性'],1,'拍摄遮挡和重建会使本件分支与端部的空间走向只能近似表示。'],
        ['想判断突起内部的组织构成，哪项资料最合适？',['对应部位的组织学切片','背面背景网格','重置视角后的截图'],0,'表面观察可记录附着和外形，内部组织构成需取材后检查。']
      ]
    },
    'NS-05': {
      views:[
        [[55,42,'成簇隆起','选两处相邻隆起，比较大小、形状和表面颗粒。'],[45,66,'隆起之间的沟','沿隆起间的缝隙追踪分叶，观察它与周围隆起的位置关系。']],
        [[27,53,'背面分叶','沿背面左侧的可见隆起追踪表面分叶。'],[58,72,'支架遮挡处','原照中可见支架经过这一带。用邻近暴露区域作对照，将被遮挡的纹理单独注明。']]
      ],
      questions:[
        ['这件标本的正面，最适合用哪组词描述？',['平整光滑、无起伏','多个隆起、其间有沟隙','单一管腔、壁厚均匀'],1,'正面可见成簇隆起与沟隙，可进一步比较各处颗粒和分叶。'],
        ['想描述两个隆起间的关系，应追踪哪个特征？',['两者间沟隙的走向','照片背景的亮度','模型框的尺寸'],0,'沟隙分隔相邻隆起，沿沟隙追踪能描述分叶与连接。'],
        ['背面支架附近纹理比其余区域光滑，第一步做什么？',['认定为光滑型病变','以此处断定病灶深度','与背面实拍对照并注明遮挡范围'],2,'支架遮挡处做过纹理补全，原照可区分暴露和遮挡的区域。'],
        ['哪条记录表达了可直接看到的证据？',['“病灶一定侵及深层”','“正面下部两个隆起间有一条沟”','“已查明病因”'],1,'可见部位和具体形态容易复核，深层累及和病因需要另取证据。'],
        ['要检查隆起内部的组织构造，应选择哪种资料？',['该部位的组织学切片','表面着色后的截图','同一张照片多次放大'],0,'表面照片记录外观，内部组织结构需对应的病理取材与显微观察。']
      ]
    },
    'NS-06': {
      views:[
        [[33,39,'粗糙区','选一处颗粒较明显的区域，比较它与邻近纵向条带的纹理差异。'],[61,67,'纵向浅色带','沿长轴追踪浅色带，在接近窄端处记录其边缘。']],
        [[64,57,'较平整表面','比较这一面与另一面相近高度的纹理，记录变化的位置。'],[33,35,'斜行线状痕迹','从线状痕迹附近向外缘追踪，观察平整表面的连续性。']]
      ],
      questions:[
        ['本件用“长轴切面标本”命名的依据是什么？',['已确认器官','只描述可见外形和观察面','已取得完整病理诊断'],1,'随附瓶签信息不足以确定器官或病变，现名保留可核实的外形特征。'],
        ['正面最有用的对照特征是哪两项？',['粗糙区与纵向浅色带','均匀光滑面与透明背景','两端的支架'],0,'正面的粗糙区域紧邻纵向浅色带，适合记录边界和纹理。'],
        ['与正面相比，背面整体表现如何？',['明显多发分叶','可见同样的纵向浅色带','较为平整'],2,'背面相对平整，可转至侧面对照它与粗糙面的衔接。'],
        ['如何给浅色带写一个便于复核的标签？',['确认是纤维化','正面中下部，浅色带沿长轴延伸','固定组织学类型'],1,'使用观察面、位置与走向可重复定位，并保留组织性质的不确定性。'],
        ['若需核实器官与诊断，优先追溯什么？',['与标本编号对应的原始登记和病理资料','拍照时使用的背景色','模型顶点总数'],0,'编号关联的原始记录和病理资料才能核对来源与诊断。']
      ]
    }
  };

  const getLesson = item => specimens[item.file] || specimens[item.code];
  const element = (tag, className, content) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (content !== undefined) node.textContent = content;
    return node;
  };
  function button(label, className, action) {
    const node = element('button', className, label);
    node.type = 'button';
    node.addEventListener('click', action);
    return node;
  }
  function facts(item) {
    const lesson = getLesson(item);
    if (!lesson || item.local) return [];
    return lesson.views.flatMap((points, side) => points.map(([, , title, body]) => ({
      title:(side ? '背面 · ' : '正面 · ') + title, body
    })));
  }

  function makeAtlas(item, lesson) {
    const root = element('div', 'learn-atlas');
    const bar = element('div', 'learn-plate-bar');
    const sides = element('div', 'learn-switch');
    sides.setAttribute('role','group');
    sides.setAttribute('aria-label','图谱观察面');
    const imageButton = button('查看原图', 'learn-text-button', () =>
      document.getElementById(side ? 'rear-preview' : 'source-preview')?.click());
    bar.append(sides, imageButton);
    const frame = element('figure', 'learn-frame');
    const plate = element('div', 'learn-plate');
    frame.append(plate);
    const choices = element('div', 'learn-landmarks');
    const caption = element('p', 'learn-caption');
    caption.setAttribute('aria-live','polite');
    let side = 0;
    const sideButtons = ['正面','背面'].map((label, index) =>
      button(label, '', () => showSide(index)));
    sides.append(...sideButtons);
    root.append(bar, frame, choices, caption);
    function showSide(index, initialPoint = 0) {
      side = index;
      const points = lesson.views[side];
      sideButtons.forEach((b, i) => b.setAttribute('aria-pressed',String(i === side)));
      const image = element('img');
      image.loading = 'lazy';
      image.alt = item.title + (side ? ' · 背面图谱' : ' · 正面图谱');
      image.src = side ? (item.rearThumbnail || item.rear) : (item.thumbnail || item.image);
      plate.replaceChildren(image);
      choices.replaceChildren();
      const buttons = [];
      function selectPoint(selected) {
        buttons.forEach(([pin, chip], i) => {
          for (const b of [pin, chip]) b.setAttribute('aria-pressed',String(i === selected));
        });
        caption.textContent = points[selected][3];
      }
      points.forEach(([x, y, label], i) => {
        const pin = button(String(i+1), 'learn-pin', () => selectPoint(i));
        pin.setAttribute('aria-label', '观察点 ' + (i+1) + '，' + label);
        pin.style.left = x + '%';
        pin.style.top = y + '%';
        const chip = button((i+1) + ' · ' + label, 'learn-chip', () => selectPoint(i));
        plate.append(pin);
        choices.append(chip);
        buttons.push([pin, chip]);
      });
      selectPoint(initialPoint);
    }
    showSide(0);
    return {root, showSide};
  }

  function makeMap(item, lesson, goToPoint) {
    const root = element('div', 'learn-map');
    root.append(element('h3','learn-map-root',item.title));
    const branches = element('div', 'learn-branches');
    root.append(branches);
    const branch = (label, open) => {
      const details = element('details', 'learn-branch');
      details.open = open;
      details.append(element('summary','',label));
      branches.append(details);
      return details;
    };
    const front = branch('正面定位',true);
    const back = branch('背面对照',false);
    [front, back].forEach((details, side) => {
      lesson.views[side].forEach(([, , title, body], i) => {
        const node = element('div', 'learn-leaf');
        const action = button(title + ' ↗', 'learn-map-jump', () => goToPoint(side,i));
        action.setAttribute('aria-label','在图谱中查看' + title);
        node.append(action, element('p','',body));
        details.append(node);
      });
    });
    const evidence = branch('还能用什么验证',false);
    const leaf = element('div','learn-leaf');
    leaf.append(element('p','',item.study.limit));
    if (lesson.source) {
      const link = element('a','learn-source', lesson.source[0]);
      link.href = lesson.source[1];
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      leaf.append(link);
    }
    evidence.append(leaf);
    return root;
  }

  function makeQuiz(questions) {
    const root = element('div', 'learn-quiz');
    const answers = Array(questions.length).fill(null);
    let index = 0;
    function draw(moveFocus = false) {
      const done = index === questions.length;
      const title = element('h3','learn-quiz-title');
      title.tabIndex = -1;
      root.replaceChildren();
      if (done) {
        const correct = answers.filter((answer, i) => answer === questions[i][2]).length;
        title.textContent = '答对 ' + correct + ' / ' + questions.length + ' 题';
        root.append(title);
        const summary = element('ol','learn-review');
        questions.forEach(([prompt, , key], i) => {
          const entry = element('li');
          const action = button('', '', () => { index = i; draw(true); });
          action.append(element('span',answers[i] === key ? 'learn-right' : 'learn-wrong', answers[i] === key ? '答对' : '答错'),
            element('span','',prompt));
          entry.append(action); summary.append(entry);
        });
        root.append(summary, button('重新自测','learn-next', () => { answers.fill(null); index = 0; draw(true); }));
      } else {
        const [prompt, options, key, why] = questions[index];
        const selected = answers[index];
        const meter = element('div', 'learn-progress');
        meter.append(element('span','','单项选择'),element('span','', (index+1) + ' / ' + questions.length));
        title.textContent = prompt;
        root.append(meter, title);
        const list = element('div','learn-answers');
        list.setAttribute('role','group');
        list.setAttribute('aria-label',prompt);
        options.forEach((option,i) => {
          const b = button('', '', () => { answers[index] = i; draw(); root.querySelector('.learn-feedback').focus({preventScroll:true}); });
          b.append(element('span','learn-letter',String.fromCharCode(65+i)),element('span','',option));
          if (selected !== null) {
            b.disabled = true;
            if (i === key) b.classList.add('learn-correct');
            else if (i === selected) b.classList.add('learn-incorrect');
          }
          list.append(b);
        });
        root.append(list);
        if (selected !== null) {
          const feedback = element('div','learn-feedback');
          feedback.tabIndex = -1;
          feedback.append(element('strong',selected === key ? 'learn-right' : 'learn-wrong',
            selected === key ? '回答正确' : '正确答案为 ' + String.fromCharCode(65+key)),element('p','',why));
          root.append(feedback);
        }
        const nav = element('div','learn-quiz-nav');
        if (index > 0) nav.append(button('上一题','learn-text-button',() => { index--; draw(true); }));
        const next = button(index === questions.length-1 ? '查看成绩' : '下一题','learn-next',() => { index++; draw(true); });
        next.disabled = selected === null;
        nav.append(next); root.append(nav);
      }
      if (moveFocus) title.focus({preventScroll:true});
    }
    draw();
    return root;
  }

  function render(item) {
    const host = document.getElementById('learning-panel');
    if (!host) return;
    const lesson = getLesson(item);
    host.replaceChildren();
    host.hidden = item.local || !lesson;
    if (host.hidden) return;
    host.setAttribute('aria-label','标本学习');
    const nav = element('div','learn-tabs');
    nav.setAttribute('role','tablist');
    nav.setAttribute('aria-label','标本学习');
    const atlas = makeAtlas(item, lesson);
    const map = makeMap(item, lesson, (side, point) => {
      select('atlas',true);
      atlas.showSide(side,point);
    });
    const panels = {atlas:atlas.root, map, quiz:makeQuiz(lesson.questions)};
    const labels = {atlas:'标本图谱', map:'智慧脑图', quiz:'五题自测'};
    const keys = Object.keys(labels);
    const tabs = {};
    for (const [i,key] of keys.entries()) {
      const tab = button(labels[key], '', () => select(key));
      const panel = panels[key];
      tab.id = 'learn-tab-' + key;
      panel.id = 'learn-panel-' + key;
      tab.setAttribute('role','tab');
      tab.setAttribute('aria-controls',panel.id);
      panel.setAttribute('role','tabpanel');
      panel.setAttribute('aria-labelledby',tab.id);
      tab.addEventListener('keydown', event => {
        const shortcuts = {ArrowRight:(i+1)%3,ArrowLeft:(i+2)%3,Home:0,End:2};
        if (!(event.key in shortcuts)) return;
        event.preventDefault();
        select(keys[shortcuts[event.key]],true);
      });
      tabs[key] = tab;
      nav.append(tab);
    }
    function select(key, focus = false) {
      keys.forEach(id => {
        panels[id].hidden = id !== key;
        tabs[id].tabIndex = id === key ? 0 : -1;
        tabs[id].setAttribute('aria-selected',String(id === key));
      });
      if (focus) tabs[key].focus({preventScroll:true});
    }
    host.append(nav,...Object.values(panels));
    select('atlas');
  }
  window.SpecimenLearning = {render, facts};
})();
