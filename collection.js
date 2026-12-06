window.SPECIMEN_COLLECTION = [
  {
    "code": "BL22001",
    "title": "肺水肿",
    "subtitle": "Pulmonary edema",
    "file": "BL22001-4K.glb",
    "buffer": "HD_SPECIMEN_B64",
    "view": "front",
    "link": "hd/specimen.glb",
    "image": "hd/front.png",
    "rear": "hd/back.png",
    "thumbnail": "hd/front-small.webp",
    "rearThumbnail": "hd/back-small.webp",
    "imageTitle": "高清正面图",
    "imageMeta": "1280 × 1920 · 原网格渲染",
    "origin": "原生网格 · 4K 纹理",
    "libraryLabel": "呼吸系统 · 原始标本模型",
    "rearTitle": "背面参考图",
    "study": {
      "system": "呼吸系统 · 肺",
      "overview": "肺水肿指液体过多积聚于肺间质和肺泡腔。本标本用于练习肺切面的大体观察。",
      "points": [
        "观察肺切面的轮廓与色泽，记录深浅分布。",
        "放大浅色分支及其周围组织，比较管腔的形态与走向。",
        "转到背面，在两面找到可相互对照的部位。"
      ],
      "limit": "这是固定标本的表面模型。肺的重量、湿润度及挤压时是否有泡沫液溢出，需在实物上检查。"
    },
    "note": "正、背参考图均由原始数字标本渲染。模型保留原网格及 4096 × 4096 彩色纹理。",
    "entry": "./",
    "audio": "audio/bl22001.mp3"
  },
  {
    "code": "BL22001",
    "title": "肺水肿 · 双面重建",
    "subtitle": "Pulmonary edema",
    "file": "BL22001-dual-view.glb",
    "buffer": "SPECIMEN_B64",
    "view": "front",
    "link": "assets/specimen.glb",
    "image": "hd/front.png",
    "rear": "hd/back.png",
    "thumbnail": "hd/front-small.webp",
    "rearThumbnail": "hd/back-small.webp",
    "imageTitle": "正面输入图",
    "imageMeta": "1280 × 1920 · 彩色与深度",
    "origin": "双视角图像与深度重建",
    "libraryLabel": "呼吸系统 · 同一标本的双面重建",
    "rearTitle": "背面输入图",
    "study": {
      "system": "呼吸系统 · 肺",
      "overview": "与原始肺水肿模型为同一件标本，可用两种模型对照观察切面和边缘。",
      "points": [
        "在两种模型上分别找出浅色分支和邻近的深色组织。",
        "转至背面，观察切面纹理与开口的分布。",
        "将侧缘与原始模型对照，辨认重建差异。"
      ],
      "limit": "本模型根据两个观察面重建，侧缘经过补合。细小凹陷宜与原始模型对照。"
    },
    "note": "正背两张参考图和对应深度均来自原网格渲染，两面的纹理独立取样。",
    "entry": "?model=BL22001-dual-view",
    "audio": "audio/bl22001.mp3"
  },
  {
    "code": "A-02",
    "title": "标本 A-02",
    "subtitle": "Gross specimen A-02",
    "file": "A-02.glb",
    "view": "front",
    "link": "a02/specimen.glb",
    "image": "a02/front.jpg",
    "rear": "a02/back.jpg",
    "thumbnail": "a02/front-small.webp",
    "rearThumbnail": "a02/back-small.webp",
    "imageTitle": "正面实拍图",
    "imageMeta": "切面原照 · 原始像素裁切",
    "origin": "六视图照片重建",
    "libraryLabel": "切面标本 · 六面实拍重建",
    "rearTitle": "背面实拍图",
    "study": {
      "system": "大体形态 · 切面标本",
      "overview": "标本上端较宽，下端渐窄。正面可见多个圆形或不规则的深浅区域，背面有较连续的纵向纹理。",
      "points": [
        "先看上端缺口与下端轮廓，用它们辨认方向。",
        "放大正面，比较各圆形区域的边界、颜色与大小。",
        "转到背面，沿纵向纹理观察连续性，并用实拍图核对。"
      ],
      "limit": "此标本的器官和诊断尚待核实。厚度根据侧面照片估算，测距仅供相对比较。"
    },
    "note": "用六张实拍照片重建两个切面、两条侧缘和两端。正面与背面各有独立纹理。厚度依据侧照轮廓估算，局部起伏为近似重建，未标定实物尺寸。",
    "entry": "a02/",
    "qr": "a02/qr.png",
    "audio": "audio/a-02.mp3"
  },
  {
    "code": "NS-01",
    "title": "肺癌（燕麦细胞癌）",
    "subtitle": "Oat cell carcinoma of lung",
    "file": "NS-01.glb",
    "view": "front",
    "link": "ns01/specimen.glb",
    "image": "ns01/front.jpg",
    "rear": "ns01/back.jpg",
    "thumbnail": "ns01/front-small.webp",
    "rearThumbnail": "ns01/back-small.webp",
    "imageTitle": "正面实拍图",
    "rearTitle": "背面实拍图",
    "imageMeta": "标本局部 · 原图裁切",
    "origin": "六面实拍表面重建",
    "libraryLabel": "呼吸系统 · 肺",
    "annotationModel": "NS-01/six-views-v1",
    "study": {
      "system": "呼吸系统 · 肺",
      "overview": "瓶签使用旧称「燕麦细胞癌」，现归入小细胞肺癌。本例可用于比较切面颜色与组织边界。",
      "points": [
        "沿标本长轴寻找色泽改变的区域，记录它在标本上的位置。",
        "放大深浅组织交界，观察边界是清楚还是渐变。",
        "翻到背面，对照相应区域在两侧的范围。"
      ],
      "limit": "细胞大小、排列与核形态需通过组织切片观察。"
    },
    "note": "六个方向分别取自实拍照片，局部起伏根据图像估计。局部纹理由相邻视角与表面连续性估计，原始照片遮挡处不会代表真实内部结构。标本未标定实物尺寸，测距仅供相对比较。",
    "pronunciation": {
      "zh": "fèi ái，yàn mài xì bāo ái",
      "en": "oʊt sɛl kær-sə-NOH-mə əv lʌŋ"
    },
    "entry": "ns01/",
    "qr": "ns01/qr.png",
    "audio": "audio/ns-01.mp3"
  },
  {
    "code": "NS-02",
    "title": "急性肾盂肾炎",
    "subtitle": "Acute pyelonephritis",
    "file": "NS-02.glb",
    "view": "front",
    "link": "ns02/specimen.glb",
    "image": "ns02/front.jpg",
    "rear": "ns02/back.jpg",
    "thumbnail": "ns02/front-small.webp",
    "rearThumbnail": "ns02/back-small.webp",
    "imageTitle": "正面实拍图",
    "rearTitle": "背面实拍图",
    "imageMeta": "标本局部 · 原图裁切",
    "origin": "六面实拍表面重建",
    "libraryLabel": "泌尿系统 · 肾",
    "annotationModel": "NS-02/six-views-v1",
    "study": {
      "system": "泌尿系统 · 肾",
      "overview": "瓶签记录为急性肾盂肾炎。先辨认肾的外形，再对照外表面与切面。",
      "points": [
        "辨认外侧凸缘和内侧凹陷，建立观察方向。",
        "找到切面中央的区域，向外比较颜色与纹理。",
        "选择一处颜色不同的区域，记录其位置和边界。"
      ],
      "limit": "模型可显示大体形态。炎性细胞种类需通过组织切片辨认。"
    },
    "note": "六个方向分别取自实拍照片，局部起伏根据图像估计。局部纹理由相邻视角与表面连续性估计，原始照片遮挡处不会代表真实内部结构。标本未标定实物尺寸，测距仅供相对比较。",
    "pronunciation": {
      "zh": "jí xìng shèn yú shèn yán",
      "en": "ə-KYOOT pyel-oh-nef-RY-tis"
    },
    "entry": "ns02/",
    "qr": "ns02/qr.png",
    "audio": "audio/ns-02.mp3"
  },
  {
    "code": "NS-03",
    "title": "子宫内膜增生",
    "subtitle": "Endometrial hyperplasia",
    "file": "NS-03.glb",
    "view": "front",
    "link": "ns03/specimen.glb",
    "image": "ns03/front.jpg",
    "rear": "ns03/back.jpg",
    "thumbnail": "ns03/front-small.webp",
    "rearThumbnail": "ns03/back-small.webp",
    "imageTitle": "正面实拍图",
    "rearTitle": "背面实拍图",
    "imageMeta": "标本局部 · 原图裁切",
    "origin": "六面实拍表面重建",
    "libraryLabel": "女性生殖系统 · 子宫",
    "annotationModel": "NS-03/six-views-v1",
    "study": {
      "system": "女性生殖系统 · 子宫",
      "overview": "瓶签记录为子宫内膜增生。对照切开面与外表面，观察腔面轮廓和邻近组织。",
      "points": [
        "先从切开面辨认腔隙，沿连续的边缘观察起伏。",
        "转到侧面，比较腔面与周围较厚组织的位置。",
        "放大一处粗糙区，用自己的语言描述形状与颜色。"
      ],
      "limit": "腺体结构及细胞异型性需结合组织切片，模型无法提供内膜的实测厚度。"
    },
    "note": "六个方向分别取自实拍照片，局部起伏根据图像估计。局部纹理由相邻视角与表面连续性估计，原始照片遮挡处不会代表真实内部结构。标本未标定实物尺寸，测距仅供相对比较。",
    "pronunciation": {
      "zh": "zǐ gōng nèi mó zēng shēng",
      "en": "enˈdɒmɪtriəl haɪpərˈpleɪʒə"
    },
    "entry": "ns03/",
    "qr": "ns03/qr.png",
    "audio": "audio/ns-03.mp3"
  },
  {
    "code": "NS-04",
    "title": "慢性宫颈炎伴息肉",
    "subtitle": "Chronic cervicitis with polyp",
    "file": "NS-04.glb",
    "view": "front",
    "link": "ns04/specimen.glb",
    "image": "ns04/front.jpg",
    "rear": "ns04/back.jpg",
    "thumbnail": "ns04/front-small.webp",
    "rearThumbnail": "ns04/back-small.webp",
    "imageTitle": "正面实拍图",
    "rearTitle": "背面实拍图",
    "imageMeta": "标本局部 · 原图裁切",
    "origin": "六面实拍表面重建",
    "libraryLabel": "女性生殖系统 · 宫颈",
    "annotationModel": "NS-04/six-views-v1",
    "study": {
      "system": "女性生殖系统 · 宫颈",
      "overview": "瓶签记载慢性宫颈炎及息肉。以整体轮廓为参照，观察中央区域、突起与周围组织的关系。",
      "points": [
        "先辨认宽窄两端及中央沟隙，建立方向。",
        "从斜视角比较突出部位的轮廓及其与邻近组织的连接。",
        "在正、背参考照片上核对一处细小突起。"
      ],
      "limit": "分支与两端的深度、空间走向为近似，细节请对照原照。本模型未作实物尺寸标定，不应用作定量或术式路径。"
    },
    "note": "六面实拍表面重建。分支与两端的深度、空间走向为近似，端面有拍摄遮挡，局部纹理由相邻视角与表面连续性估计，原始照片遮挡处不会代表真实内部结构。标本未标定实物尺寸，测距仅供相对比较。",
    "pronunciation": {
      "zh": "màn xìng gōng jǐng yán bàn xī ròu",
      "en": "KRON-ik ser-vuh-SY-tis with POL-ip"
    },
    "entry": "ns04/",
    "qr": "ns04/qr.png",
    "audio": "audio/ns-04.mp3"
  },
  {
    "code": "NS-05",
    "title": "皮肤乳头状瘤",
    "subtitle": "Papilloma of the skin",
    "file": "NS-05.glb",
    "view": "front",
    "link": "ns05/specimen.glb",
    "image": "ns05/front.jpg",
    "rear": "ns05/back.jpg",
    "thumbnail": "ns05/front-small.webp",
    "rearThumbnail": "ns05/back-small.webp",
    "imageTitle": "正面实拍图",
    "rearTitle": "背面实拍图",
    "imageMeta": "标本局部 · 原图裁切",
    "origin": "六面实拍表面重建",
    "libraryLabel": "皮肤 · 大体病理",
    "annotationModel": "NS-05/six-views-v1",
    "study": {
      "system": "皮肤 · 大体病理",
      "overview": "瓶签记录为皮肤乳头状瘤。实拍表面可见多个隆起及其间的沟隙，适合练习描述外生性病变的轮廓。",
      "points": [
        "从正面沿外缘观察分叶，再找出相邻隆起间较深的沟隙。",
        "放大比较两处隆起的表面颗粒与起伏，用标签记录差异。",
        "转向侧面和背面，对照实拍图观察隆起之间的连接。"
      ],
      "limit": "背面局部受支架遮挡，模型对该区域做了连续纹理补全，细节请结合背面实拍图判断。"
    },
    "note": "六个方向分别取自实拍照片，局部起伏根据图像估计。局部纹理由相邻视角与表面连续性估计，原始照片遮挡处不会代表真实内部结构。标本未标定实物尺寸，测距仅供相对比较。",
    "pronunciation": {
      "zh": "pí fū rǔ tóu zhuàng liú",
      "en": "pəˈpɪləmə əv ðə skɪn"
    },
    "entry": "ns05/",
    "qr": "ns05/qr.png",
    "audio": "audio/ns-05.mp3"
  },
  {
    "code": "NS-06",
    "title": "长轴切面标本",
    "subtitle": "Longitudinal section specimen",
    "file": "NS-06.glb",
    "view": "front",
    "link": "ns06/specimen.glb",
    "image": "ns06/front.jpg",
    "rear": "ns06/back.jpg",
    "thumbnail": "ns06/front-small.webp",
    "rearThumbnail": "ns06/back-small.webp",
    "imageTitle": "正面实拍图",
    "rearTitle": "背面实拍图",
    "imageMeta": "标本局部 · 原图裁切",
    "origin": "六面实拍表面重建",
    "libraryLabel": "大体形态 · 切面标本",
    "annotationModel": "NS-06/six-views-v1",
    "study": {
      "system": "大体形态 · 切面标本",
      "overview": "标本呈长条形。一个观察面有明显的粗糙区与纵向浅色带，另一面较平整，可用于切面对照练习。",
      "points": [
        "沿长轴辨认较宽端与较窄端，对照两侧外缘。",
        "放大粗糙区和浅色带的交界，描述边界与纹理。",
        "翻到背面，再转至侧面，核对光滑面的位置和连续性。"
      ],
      "limit": "随附瓶签照片仅能辨认手写标识，器官和诊断尚待核实。"
    },
    "note": "六个方向分别取自实拍照片，局部起伏根据图像估计。局部纹理由相邻视角与表面连续性估计，原始照片遮挡处不会代表真实内部结构。标本未标定实物尺寸，测距仅供相对比较。",
    "pronunciation": {
      "zh": "cháng zhóu qiē miàn biāo běn",
      "en": "long-axis section specimen"
    },
    "entry": "ns06/",
    "qr": "ns06/qr.png",
    "audio": "audio/ns-06.mp3"
  }
];
