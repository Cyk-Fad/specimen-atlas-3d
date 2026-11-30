(() => {
  'use strict';
  const byId = id => document.getElementById(id);
  const icons = {
    brand: '<path d="m12 2 8 4.6v9L12 21l-8-5.4v-9zm0 0v9.2m8-4.6-8 4.6-8-4.6m8 4.6V21"/><path d="m4 11.2 8 4.7 8-4.7M8 4.3l8 4.6v9.5"/>',
    cube: '<path d="m12 2 9 5v10l-9 5-9-5V7zm9 5-9 5-9-5m9 5v10"/>',
    library: '<rect x="3" y="4" width="4" height="16" rx="1"/><rect x="9" y="4" width="4" height="16" rx="1"/><path d="m15 5 4-1 3 15-4 1z"/>',
    upload: '<path d="M12 15V3m-4.5 4.5L12 3l4.5 4.5M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4"/>',
    download: '<path d="M12 3v12m4-4-4 4-4-4m-4 5v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3"/>',
    camera: '<path d="M3 7h4l2-3h6l2 3h4v12H3z"/><circle cx="12" cy="12.5" r="3.2"/>',
    chevron: '<path d="m6 9 6 6 6-6"/>',
    expand: '<path d="M8 3H3v5m13-5h5v5M3 16v5h5m13-5v5h-5"/>',
    fit: '<path d="M8 3H3v5m13-5h5v5M3 16v5h5m13-5v5h-5"/><circle cx="12" cy="12" r="3.6"/>',
    orbit: '<ellipse cx="12" cy="12" rx="10" ry="5.5" transform="rotate(-27 12 12)"/><circle cx="12" cy="12" r="2.5"/><circle cx="20.4" cy="6.9" r="1.5" fill="currentColor"/>',
    minus: '<path d="M5 12h14"/>', plus: '<path d="M5 12h14m-7-7v14"/>',
    mouse: '<rect x="6" y="2" width="12" height="20" rx="6"/><path d="M12 3v7"/>',
    pan: '<path d="M8 12V7a1.5 1.5 0 0 1 3 0v4-7a1.5 1.5 0 0 1 3 0v7-5a1.5 1.5 0 0 1 3 0v6-3a1.5 1.5 0 0 1 3 0v5c0 4-2.5 7-6 7h-2c-2 0-3.6-1-5-3l-3-4a1.5 1.5 0 0 1 2.4-1.8L8 14z"/>',
    scroll: '<rect x="6" y="2" width="12" height="20" rx="6"/><path d="M12 6v4"/>',
    sliders: '<path d="M3 6h7m5 0h6M3 17h3m5 0h10"/><circle cx="12.5" cy="6" r="2.5"/><circle cx="8.5" cy="17" r="2.5"/>',
    solid: '<path d="m12 2 9 5v10l-9 5-9-5V7zm9 5-9 5-9-5m9 5v10"/><path d="m4 8 7 4v8l-7-4z" fill="currentColor" stroke="none" opacity=".4"/>',
    wire: '<path d="m12 2 9 5v10l-9 5-9-5V7zm9 5-9 5-9-5m9 5v10M3 17l9-15 9 15z"/>',
    grid: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M3 15h18M9 3v18m6-18v18"/>',
    info: '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 8h8m-8 4h8m-8 4h4"/>',
    layers: '<path d="m12 3 10 5-10 5L2 8zm-9 9 9 4.7 9-4.7M3 16l9 4.7 9-4.7"/>',
    close: '<path d="m6 6 12 12m0-12L6 18"/>'
  };
  function addIcons(scope) {
    scope.querySelectorAll('[data-icon]').forEach(el => {
      el.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true">' + icons[el.dataset.icon] + '</svg>';
    });
  }
  addIcons(document);

  const items = window.SPECIMEN_COLLECTION;
  if (window.SPECIMEN_EMBEDDED_IMAGES) {
    for (const item of items) {
      for (const field of ['image','rear','thumbnail','rearThumbnail']) {
        if (item[field]) item[field] = window.SPECIMEN_EMBEDDED_IMAGES[item[field]];
      }
    }
  }
  const canvas = byId('viewport');
  const notice = byId('notice');
  const preset = byId('preset');
  const initialView = new Option('标本视角', 'specimen');
  preset.add(initialView, 1);
  let viewer, active, downloadUrl, changing = false, spinning = false;
  const formatNumber = new Intl.NumberFormat('zh-CN');
  const setText = (id, text) => { byId(id).textContent = text; };

  function toast(text) {
    const message = byId('message');
    message.firstElementChild.textContent = text;
    message.hidden = false;
  }
  byId('message').lastElementChild.onclick = () => { byId('message').hidden = true; };
  function section(library) {
    byId('library').hidden = !library;
    byId('studio').hidden = library;
    setText('section-name', library ? '标本库' : '三维观察');
    for (const [id, current] of [['show-library', library], ['show-studio', !library]]) {
      byId(id).classList.toggle('selected',current);
      if (current) byId(id).setAttribute('aria-current','page');
      else byId(id).removeAttribute('aria-current');
    }
    if (library) { setSpin(false); renderCollection(); }
    else if (viewer) viewer.resize();
  }
  byId('show-studio').onclick = () => section(false);
  byId('show-library').onclick = byId('switch-model').onclick = () => section(true);
  function renderCollection() {
    setText('library-count', items.length + ' 个可查看的标本');
    const collection = byId('collection');
    collection.replaceChildren();
    for (const item of items) {
      const card = document.createElement('button');
      card.className = 'spec-card';
      card.innerHTML = '<span class="card-preview"></span><span class="card-content"><span class="eyebrow"></span><strong></strong><small></small></span>';
      const preview = card.firstElementChild;
      if (item.image) {
        const img = document.createElement('img');
        img.src = item.thumbnail || item.image; img.alt = ''; preview.append(img);
      } else {
        preview.innerHTML = '<i data-icon="cube"></i>';
        addIcons(preview);
      }
      card.querySelector('.eyebrow').textContent = item.code;
      card.querySelector('strong').textContent = item.title;
      card.querySelector('small').textContent = item.origin;
      card.onclick = () => openItem(item);
      collection.append(card);
    }
  }
  function setSpin(enabled) {
    spinning = enabled;
    byId('spin').setAttribute('aria-pressed', String(enabled));
    if (viewer) viewer.setAutoRotate(enabled);
    if (enabled) markView('free');
  }
  function markView(direction) {
    preset.value = direction;
    for (const side of ['front','back']) {
      byId('view-' + side).setAttribute('aria-pressed',String(direction === side));
    }
  }
  function chooseView(direction) {
    setSpin(false);
    markView(direction);
    viewer?.setView(direction);
  }
  function setWire(enabled) {
    byId('solid').setAttribute('aria-pressed', String(!enabled));
    byId('wire').setAttribute('aria-pressed', String(enabled));
    if (viewer) viewer.setWireframe(enabled);
  }
  function resetView() {
    if (!viewer || !active) return;
    setSpin(false);
    viewer.reset();
    chooseView(active.view);
  }
  function showDetails(item, info) {
    setText('specimen-code', item.code);
    setText('specimen-variant', item.origin);
    setText('view-id', item.code);
    setText('title', item.title);
    setText('subtitle', item.subtitle);
    setText('vertices', formatNumber.format(info.vertices));
    setText('triangles', formatNumber.format(info.triangles));
    setText('format', item.file.split('.').pop().toUpperCase());
    setText('material', info.textured ? '图像纹理' : '模型着色');
    const sizes = new Set();
    viewer.model.traverse(node => {
      for (const mat of [].concat(node.material || [])) {
        const img = mat.map?.image;
        if (img?.width && img?.height) sizes.add(img.width + ' × ' + img.height);
      }
    });
    byId('texture-row').hidden = sizes.size === 0;
    setText('texture-size', [...sizes].join(' / '));
    setText('source-note', item.note);
    byId('source-preview').hidden = !item.image;
    byId('rear-preview').hidden = !item.rear;
    if (item.rear) byId('rear-image').src = item.rearThumbnail || item.rear;
    const credit = byId('attribution');
    credit.hidden = !item.creditUrl;
    if (item.creditUrl) { credit.href = item.creditUrl; credit.textContent = item.creditLabel || '来源及许可'; }
    if (item.image) {
      byId('source-image').src = item.thumbnail || item.image;
      setText('source-title', item.imageTitle);
      setText('source-meta', item.imageMeta);
    }
    const download = byId('download');
    download.hidden = !item.link;
    if (item.link) { download.href = downloadUrl || item.link; download.download = item.file; }
    byId('open-structures').hidden = !(item.buffer === 'REFERENCE_B64' && window.AXIAL_STRUCTURES?.length);
  }
  async function openItem(item) {
    if (!viewer) { toast('三维画布不可用，请使用已启用 WebGL 的浏览器打开本页。'); return; }
    if (changing) { toast('当前模型正在载入，请稍后再选择。'); return; }
    changing = true;
    section(false);
    notice.hidden = false;
    notice.textContent = '正在载入三维标本…';
    byId('message').hidden = true;
    try {
      let bytes;
      if (item.local) bytes = await item.local.arrayBuffer();
      else if (!window[item.buffer] && /^https?:$/.test(location.protocol)) {
        const resp = await fetch(item.link);
        if (!resp.ok) throw new Error('模型文件下载失败，请刷新重试。');
        bytes = await resp.arrayBuffer();
      }
      else {
        const base64 = window[item.buffer];
        if (!base64) throw new Error('缺少示例数据，请将网页和配套文件放在同一目录。');
        bytes = Uint8Array.fromBase64 ? Uint8Array.fromBase64(base64) :
          Uint8Array.from(atob(base64), char => char.charCodeAt(0));
      }
      const info = await viewer.loadBytes(bytes,item.file,item.companions || []);
      if (item.local && !items.includes(item)) items.push(item);
      active = item;
      if (downloadUrl) URL.revokeObjectURL(downloadUrl);
      downloadUrl = item.link ? URL.createObjectURL(new Blob([bytes], {type:'model/gltf-binary'})) : null;
      showDetails(item,info);
      setWire(false);
      resetView();
      notice.hidden = true;
      document.title = item.title + ' · 形态标本室';
    } catch (error) {
      const reason = '载入失败。' + (error.message || '请检查文件格式。');
      if (active) { notice.hidden = true; toast(reason); }
      else notice.textContent = reason;
    } finally { changing = false; }
  }
  function importFiles(list) {
    const files = Array.from(list);
    if (!files.length) return;
    const models = files.filter(file => /\.(glb|gltf|obj|stl)$/i.test(file.name));
    if (models.length !== 1) {
      toast('每次选择一个 GLB、glTF、OBJ 或 STL 模型。glTF 的资源文件可一同选择。'); return;
    }
    const file = models[0];
    openItem({ code:'LOCAL', title:file.name.replace(/\.[^.]+$/,''), subtitle:'本地导入',
      file:file.name, local:file, companions:files.filter(f => f !== file), view:'front',
      origin:'本地导入', note:'来自本机选择的文件。本次打开页面期间，可在标本库中再次查看。' });
  }
  document.querySelectorAll('[data-import]').forEach(button => { button.onclick = () => byId('files').click(); });
  byId('files').onchange = event => { importFiles(event.target.files); event.target.value = ''; };
  function hasFiles(event) { return [...event.dataTransfer.types].includes('Files'); }
  window.addEventListener('dragover', e => { if (hasFiles(e)) { e.preventDefault(); e.dataTransfer.dropEffect = 'copy'; } });
  window.addEventListener('drop', e => { if (hasFiles(e)) { e.preventDefault(); importFiles(e.dataTransfer.files); } });
  byId('solid').onclick = () => setWire(false);
  byId('wire').onclick = () => setWire(true);
  byId('spin').onclick = () => setSpin(!spinning);
  byId('zoom-out').onclick = () => viewer?.zoom(1 / 1.2);
  byId('zoom-in').onclick = () => viewer?.zoom(1.2);
  byId('fit').onclick = resetView;
  preset.onchange = () => chooseView(preset.value);
  byId('view-front').onclick = () => chooseView('front');
  byId('view-back').onclick = () => chooseView('back');
  let dragOrigin;
  canvas.addEventListener('pointerdown', e => { dragOrigin = [e.clientX, e.clientY]; });
  canvas.addEventListener('pointermove', e => {
    if (dragOrigin && Math.hypot(e.clientX-dragOrigin[0],e.clientY-dragOrigin[1]) > 3) markView('free');
  });
  for (const event of ['pointerup','pointercancel']) window.addEventListener(event, () => { dragOrigin = null; });
  canvas.addEventListener('keydown', e => {
    if (e.key === '+' || e.key === '=') viewer?.zoom(1.2);
    else if (e.key === '-') viewer?.zoom(1 / 1.2);
    else if (e.key === 'Home') resetView();
    else return;
    e.preventDefault();
  });
  byId('grid').onclick = () => {
    const on = byId('stage').classList.toggle('grid-on');
    byId('grid').setAttribute('aria-checked',String(on));
  };
  byId('fullscreen').onclick = async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await byId('stage').requestFullscreen();
    } catch { toast('当前浏览器窗口未提供全屏权限。'); }
  };
  document.addEventListener('fullscreenchange', () => {
    const label = document.fullscreenElement ? '退出全屏' : '全屏观察';
    byId('fullscreen').title = label; byId('fullscreen').setAttribute('aria-label',label);
  });
  function showPhoto(rear) {
    if (!active?.image) return;
    setText('photo-kind', active.code + ' · ' + active.origin);
    const title = rear ? '高清背面图' : active.imageTitle;
    setText('photo-title', title);
    byId('photo-dialog').classList.remove('native-pixels');
    byId('photo-zoom').setAttribute('aria-pressed','false');
    byId('photo-large').onload = e => setText('photo-pixels', e.target.naturalWidth + ' × ' + e.target.naturalHeight + ' px');
    byId('photo-large').src = rear ? active.rear : active.image;
    byId('photo-large').alt = active.title + ' · ' + title;
    setText('photo-caption', active.note);
    byId('photo-dialog').showModal();
  }
  byId('source-preview').onclick = () => showPhoto(false);
  byId('rear-preview').onclick = () => showPhoto(true);
  byId('close-photo').onclick = () => byId('photo-dialog').close();
  byId('photo-zoom').onclick = () => {
    const on = byId('photo-dialog').classList.toggle('native-pixels');
    byId('photo-zoom').setAttribute('aria-pressed',String(on));
    if (on) {
      const box = byId('photo-large').parentElement;
      box.scrollLeft = (box.scrollWidth - box.clientWidth) / 2;
      box.scrollTop = (box.scrollHeight - box.clientHeight) / 2;
    }
  };
  byId('photo-dialog').onclick = e => { if (e.target === byId('photo-dialog')) byId('photo-dialog').close(); };
  function listStructures() {
    const query = byId('structure-search').value.trim().toLowerCase();
    const rows = window.AXIAL_STRUCTURES.filter(row => row.slice(0,2).join(' ').toLowerCase().includes(query));
    setText('structure-count', rows.length + ' 项结构');
    const list = byId('structure-list');
    list.replaceChildren();
    for (const [cn,en,description] of rows) {
      const details = document.createElement('details');
      const heading = document.createElement('summary');
      heading.textContent = cn + ' · ' + en;
      const definition = document.createElement('p');
      definition.textContent = description || '该条目仅包含名称。';
      details.append(heading, definition);
      list.append(details);
    }
  }
  byId('open-structures').onclick = () => {
    byId('structure-search').value = '';
    listStructures();
    byId('structures-dialog').showModal();
    byId('structure-search').focus();
  };
  byId('structure-search').oninput = listStructures;
  byId('close-structures').onclick = () => byId('structures-dialog').close();
  try {
    viewer = new SpecimenViewer(canvas);
    openItem(items[0]).then(() => {
      if (active && location.hash === '#back') chooseView('back');
    });
  } catch {
    notice.textContent = '三维画布未启动。请使用支持 WebGL 的浏览器，并确认已启用图形加速。';
    for (const id of ['solid','wire','spin','zoom-out','zoom-in','fit','preset']) byId(id).disabled = true;
  }
})();
