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
    "note": "原标本网格配有完整的 4096 × 4096 彩色纹理。正面和背面均从相应表面取色，可旋转或放大观察。"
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
    "note": "以原网格渲染的正、背彩色图和对应深度图重新生成表面。两面的纹理独立采样，两侧轮廓之间的窄缝通过连接边缘闭合。"
  }
];
